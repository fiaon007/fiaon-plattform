// ═══════════════════════════════════════════════════════════════════════════
// /business/auftrag/:ref — „MEIN AUFTRAG" BEI FIAON GLOBAL (17.09.2026, E-188)
//
// Justin: „Mach alles fix fertig, keine Platzhalter." Die Pakete nennen einen
// eigenen Dokumentenraum, einen Pflichtenkalender und einen festen Ansprech-
// partner. Diese Seite IST das: eine Akte je Auftrag, die das Unternehmen
// jederzeit öffnen kann — über den Link aus den Mails, ohne Konto, ohne
// Passwort. Wer den Link nicht mehr hat, fordert mit seiner E-Mail-Adresse
// einen neuen an.
//
//   GET  /api/fiaon/global/mein-auftrag/:ref?t=            alles auf einen Blick
//   POST …/dokument?t=   (FormData: datei, art)            Unterlage hochladen
//   GET  …/dokument/:id?t=                                 Dokument öffnen
//   POST …/nachricht?t=  { text }                          Nachricht an die zuständige Person
//   POST /api/fiaon/global/zugang { email }                neuen Link anfordern
//
// WAS HIER BEWUSST NICHT STEHT: kein Rahmen, kein Limit, keine Prognose. Die
// Seite zeigt, was getan ist und was als Nächstes kommt. Über Konto, Karte
// und Rahmen entscheidet das Institut — der Satz steht in der Seitenkarte.
// Gestaltung: dieselbe Welt wie der Auftrag (global-start.css), Glas nur an
// der Seitenkarte.
//
// 19.09.2026 (E-196): In der Seitenkarte unter „Ihr Auftrag" die Jahresbetreuung —
// gebucht: Titel, Zeile und Bedingungen aus shared/fiaon-global.ts; nicht gebucht:
// eine ruhige Zeile, dass der Ansprechpartner sie später dazunimmt. Keine eigene
// Buchungsstrecke — eine Nachricht an den Ansprechpartner genügt.
// ═══════════════════════════════════════════════════════════════════════════
import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { useRoute } from "wouter";
import { Dunkel } from "@/components/site/DunkleBuehne";
import { useWoerter, useSprache } from "@/i18n/sprache";
import { GLOBAL_AUFTRAG_WOERTER } from "@/i18n/global-auftrag";
import { GLOBAL_JAHRESBETREUUNG, globalPreisText } from "@shared/fiaon-global";
import { ANGEBOT_MEIN_AUFTRAG } from "@shared/fiaon-global-angebot";
// E-423 (22.10.2026): der persönliche Zugang — Leiste „Angemeldet als …“ bzw. Banner „Zugang einrichten“ über dem Portal.
import Eingang from "@/components/zugang/Eingang";
import GlobalKontoLeiste, { zurGlobalAnmeldung } from "@/components/site/GlobalKontoLeiste";
import { GLOBAL_KONTO_WOERTER } from "@/i18n/global-konto";
import { startbuehneHalten } from "@/lib/startbuehne";
import { stadtVorladen } from "@/lib/stadt";
// E-507 (12.11.2026): die Karte „Ihre Partnerschaft“ — nur für Kunden, die zugleich Partner nach E-507 sind.
import { KOOP_PARTNERSCHAFT_PORTAL, koopProzentText, type KoopPartnerschaftPortal } from "@shared/fiaon-koop-partnerschaft";
import "@/styles/global-start.css";
import "@/styles/global-auftrag.css";
import "@/styles/global-apple.css";
// E-338: das neue Portal — nur, wenn der Server `portalNeu` meldet (für diesen Kunden freigeschaltet oder Vorschau der Leitung).
const portalHolen = () => import("./global-portal");
const GlobalPortal = lazy(portalHolen);

type Etappe = { nr: number; titel: string; text?: string; stand: "fertig" | "jetzt" | "offen"; seit?: string };
type Dokument = { id: number | string; art: string; artText?: string; name: string; groesse?: number; von: "kunde" | "fiaon"; am?: string };
type Auftrag = {
  ref: string; status: string; paket: string; paketName: string;
  auftraggeber?: "unternehmen" | "privat";
  /** Nur Privatauftrag (E-191): Ende der Widerrufsfrist, Starttag ohne Wunsch nach sofortigem Beginn. */
  widerruf?: { fristEnde: string; startAb: string; sofortBeginn: boolean } | null;
  /** 19.09.2026 (E-196): Jahresbetreuung ab dem zweiten Jahr im Auftrag angekreuzt. */
  jahresbetreuung?: boolean;
  firma: { name: string; ort?: string; land?: string };
  zahlung?: { status: string; zahlungsseite?: string };
  etappe: number; etappen: Etappe[]; stichtag?: string | null;
  naechsterSchritt?: { text: string; bis?: string | null } | null;
  ansprechpartner?: { name: string; vorname?: string; email?: string; telefon?: string; bild?: string; bildKi?: boolean } | null;
  gesellschaft?: { name?: string; form?: string; bundesstaat?: string; gegruendetAm?: string } | null;
  // E-443 (28.10.2026): „bitte neu“ — der Grund für eine fehlende Unterlage und was zusätzlich neu einzureichen ist.
  unterlagen: { art: string; titel: string; hinweis?: string; vorhanden: boolean; abgelehnt?: { grund: string } }[];
  nachreichen?: { art: string; titel: string; grund: string }[];
  dokumente: Dokument[];
  /** E-332 (12.10.2026): Unterlagen aus dem Individualangebot — Vertrag, Nachweise, Sicherheiten (eine Quelle mit der Angebotsseite). */
  angebotUnterlagen?: { id: number; titel: string; mime: string; groesse: number; reihenfolge: number; url: string }[];
  fristen: { id: number | string; titel: string; faelligAm: string; erledigt: boolean; hinweis?: string }[];
  verlauf: { am: string; text: string }[];
  vertragUrl?: string; rechnungUrl?: string;
  /** E-507: Partnerschaft dieses Kunden (angenommen → Partnerseite, offen → Vereinbarung). */
  partnerschaft?: KoopPartnerschaftPortal | null;
  /** 01.10.2026 (E-268): Auftrag aus einem Individualangebot — Teile, Frist, Bürgin. */
  angebot?: {
    ref: string; fristBeginn: string | null; fristEnde: string | null; buergin: string; erstattungAusgeloest: boolean;
    /** E-271 (Kreditgarantie): erfüllt am — dann kein Garantiefall mehr. */
    garantieErfuelltAm?: string | null;
    teile: { nr: number; titel: string; betragCents: number; stand: string; rechnungsnummer: string | null; rechnungUrl?: string; hinweis?: string | null }[];
    /** E-407: Kapital-Angebot — eigene Sätze statt der Individual-Texte (Garantie Ziffer 4, Seite, Jahresbetreuung, Summe). */
    art?: string; garantieSatz?: string; seiteHinweis?: string; jahresZeile?: string; summeCents?: number;
    /** E-273 (02.10.2026): das vom System gebuchte Startgespräch (startgespraechFuerKunde) — oder der Satz, warum keins da ist. */
    startgespraech?: {
      stand: string; titel: string; zeile: string | null; wie: string | null; satz: string | null;
      kalenderUrl: string | null; googleUrl: string | null; verschiebenUrl: string | null;
      texte: { kalender: string; google: string; verschieben: string };
    } | null;
  } | null;
};

const MAX_BYTES = 15 * 1024 * 1024;
const ERLAUBT = ".pdf,.jpg,.jpeg,.png,.heic,application/pdf,image/jpeg,image/png,image/heic";

export default function BusinessAuftrag() {
  const t = useWoerter(GLOBAL_AUFTRAG_WOERTER);
  const sprache = useSprache();
  const s = sprache === "en" ? "en" : "de";
  const [, de] = useRoute("/business/auftrag/:ref?");
  const [, en] = useRoute("/en/business/auftrag/:ref?");
  const ref = (de?.ref || en?.ref || "").trim();
  // E-332: Der Server gibt bei Bedarf einen frischen Link aus (`zugang`) — er ersetzt den alten in der Adresse.
  const [token, setToken] = useState(() => new URLSearchParams(window.location.search).get("t") || "");

  const [auftrag, setAuftrag] = useState<Auftrag | null>(null);
  // E-423: Auch OHNE Link wird geladen — mit der Sitzung des persönlichen Zugangs öffnet der Auftrag ohne ?t=.
  const [stand, setStand] = useState<"laedt" | "da" | "zugang">(ref ? "laedt" : "zugang");
  const [konto, setKonto] = useState<{ email: string; name?: string | null } | null>(null);
  const [zugangEinrichten, setZugangEinrichten] = useState(false);
  // E-699: Die Startbühne bleibt stehen, bis der Bereich wirklich da ist. Daten, Programmteil und Stadtbild laden gleichzeitig.
  const buehneFrei = useRef<() => void>(() => undefined);
  useLayoutEffect(() => { buehneFrei.current = startbuehneHalten(); return () => buehneFrei.current(); }, []);
  useEffect(() => { if (ref) { void portalHolen().catch(() => undefined); if (/^#?(uebersicht)?$/.test(window.location.hash)) stadtVorladen(); } }, [ref]);
  useEffect(() => { if (stand === "zugang" || (auftrag && !(auftrag as any).portalNeu)) buehneFrei.current(); }, [stand, auftrag]);
  const kw = GLOBAL_KONTO_WOERTER[s];
  const basis = `/api/fiaon/global/mein-auftrag/${encodeURIComponent(ref)}`;
  const mitToken = (pfad: string) => `${basis}${pfad}?t=${encodeURIComponent(token)}`;

  const laden = useCallback(async () => {
    if (!ref) return;
    try {
      // E-338: Die Vorschau der Leitung (?vorschau=neu aus dem Chefbüro) reist mit — der Server prüft die Anmeldung.
      const vorschau = new URLSearchParams(window.location.search).get("vorschau");
      const r = await fetch(`${mitToken("")}${vorschau ? `&vorschau=${encodeURIComponent(vorschau)}` : ""}`);
      const j = await r.json().catch(() => ({}));
      // E-423: Zur Akte ist ein persönlicher Zugang eingerichtet → der Link führt zur Anmeldung (Adresse vorbelegt).
      if (r.status === 401 && j?.code === "anmelden") { zurGlobalAnmeldung(s, ref, j.email); return; }
      if (r.ok && j.ok && j.auftrag) {
        setAuftrag(j.auftrag); setStand("da");
        setKonto(j.konto ?? null); setZugangEinrichten(!!j.zugangEinrichten);
        // Angemeldet: ein kurzes Token für die Adressen dieser Seite — nur im Speicher, nie in der Adresszeile.
        if (!token && typeof j.sitzungZugang === "string" && j.sitzungZugang) setToken(j.sitzungZugang);
        if (typeof j.zugang === "string" && j.zugang && j.zugang !== token) {
          try { const u = new URL(window.location.href); u.searchParams.set("t", j.zugang); window.history.replaceState(window.history.state, "", u.toString()); } catch { /* Adresse bleibt */ }
          setToken(j.zugang);
        }
      } else setStand("zugang");
    } catch { setStand("zugang"); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, token]);
  useEffect(() => { laden(); }, [laden]);
  // E-332 (Justin: „immer aktualisiert"): Solange die Seite sichtbar ist, jede Minute frisch — und sofort beim Zurückkehren.
  useEffect(() => {
    if (stand !== "da") return;
    const sichtbar = () => document.visibilityState === "visible";
    const takt = window.setInterval(() => { if (sichtbar()) void laden(); }, 60_000);
    const zurueck = () => { if (sichtbar()) void laden(); };
    document.addEventListener("visibilitychange", zurueck);
    return () => { window.clearInterval(takt); document.removeEventListener("visibilitychange", zurueck); };
  }, [stand, laden]);

  const loc = s === "en" ? "en-GB" : "de-DE";
  const tag = (iso?: string | null) => iso ? new Date(String(iso).slice(0, 10) + "T12:00:00").toLocaleDateString(loc, { day: "numeric", month: "long", year: "numeric" }) : "";
  const tagKurz = (iso?: string | null) => iso ? new Date(String(iso).slice(0, 10) + "T12:00:00").toLocaleDateString(loc, { day: "2-digit", month: "2-digit", year: "numeric" }) : "";
  const kb = (n?: number) => !n ? "" : n > 1024 * 1024 ? `${(n / 1024 / 1024).toLocaleString(loc, { maximumFractionDigits: 1 })} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;

  // ── Hochladen ───────────────────────────────────────────────────────────
  const dateiFeld = useRef<HTMLInputElement>(null);
  const [zielArt, setZielArt] = useState("sonstiges");
  const [laedtHoch, setLaedtHoch] = useState("");
  const [uploadMeldung, setUploadMeldung] = useState("");
  const darfHochladen = auftrag ? ["bezahlt", "gestartet", "abgeschlossen"].includes(auftrag.status) : false;
  const waehleDatei = (art: string) => { setZielArt(art); setUploadMeldung(""); dateiFeld.current?.click(); };
  const hochladen = async (datei: File | undefined) => {
    if (!datei) return;
    if (datei.size > MAX_BYTES) { setUploadMeldung(t.uploadZuGross); return; }
    setLaedtHoch(zielArt); setUploadMeldung("");
    try {
      const fd = new FormData(); fd.append("art", zielArt); fd.append("datei", datei);
      const r = await fetch(mitToken("/dokument"), { method: "POST", body: fd });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) setUploadMeldung(j.error || t.uploadFehler); else await laden();
    } catch { setUploadMeldung(t.uploadFehler); }
    finally { setLaedtHoch(""); if (dateiFeld.current) dateiFeld.current.value = ""; }
  };

  // ── Nachricht ───────────────────────────────────────────────────────────
  const [text, setText] = useState("");
  const [sendet, setSendet] = useState(false);
  const [meldung, setMeldung] = useState<{ gut: boolean; text: string } | null>(null);
  const senden = async (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSendet(true); setMeldung(null);
    try {
      const r = await fetch(mitToken("/nachricht"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: text.trim() }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) { setText(""); setMeldung({ gut: true, text: t.nachrichtOk }); laden(); } else setMeldung({ gut: false, text: j.error || t.nachrichtFehler });
    } catch { setMeldung({ gut: false, text: t.nachrichtFehler }); }
    finally { setSendet(false); }
  };

  // ── Zugang neu anfordern ────────────────────────────────────────────────
  const [email, setEmail] = useState("");
  const [falle, setFalle] = useState("");
  const [zugangStand, setZugangStand] = useState<"" | "sendet" | "ok">("");
  const zugang = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setZugangStand("sendet");
    try { await fetch("/api/fiaon/global/zugang", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim(), falle }) }); } catch { /* die Antwort ist immer dieselbe */ }
    setZugangStand("ok");
  };

  const a = auftrag;
  const J = GLOBAL_JAHRESBETREUUNG[s];

  // E-338: Das neue Portal hat seinen eigenen Rahmen (Leiste, Bühne, Fuß) — ohne die dunkle Seitenbühne.
  if (stand === "da" && a && (a as any).portalNeu) {
    return (
      <Suspense fallback={<div style={{ minHeight: "100vh", background: "#edf3fd" }} />}>
        <GlobalPortal a={a as any} gref={ref} token={token} s={s} t={t as any} laden={laden} onDa={() => buehneFrei.current()}
          konto={<GlobalKontoLeiste s={s} konto={konto} einrichten={zugangEinrichten && token ? { ref, token } : null} />} />
      </Suspense>
    );
  }

  // Laden und „Zugang zu Ihrem Auftrag“ stehen im gemeinsamen Eingang, wie die Anmeldung (E-699).
  if (stand !== "da" || !a) {
    const en = s === "en";
    return (
      <Eingang marke="global" s={s} titel={t.metaTitel} halt={zugangStand === "ok" ? 2 : 1} film={stand === "zugang"} satz={kw.bildSatz} sicher={t.zugangSicher}
        rechts={<a href={`/${en ? "" : "en/"}business/auftrag${ref ? `/${encodeURIComponent(ref)}` : ""}${window.location.search}`} hrefLang={en ? "de" : "en"} lang={en ? "de" : "en"}>{en ? "Deutsch" : "English"}</a>}>
        {stand === "laedt" ? <h1 role="status">{t.laedt}</h1> : zugangStand === "ok" ? (
          <div className="ein-schritt" key="ok">
            <h1>{t.zugangOkTitel}</h1>
            <p className="ein-lead" role="status">{t.zugangOk}</p>
            <div className="ein-form"><button type="button" className="ein-knopf zweit" onClick={() => setZugangStand("")}>{t.zugangAndere}</button></div>
          </div>
        ) : (
          <>
            <h1>{t.zugangTitel}</h1>
            <p className="ein-lead">{ref && token ? t.zugangAbgelaufen : t.zugangOhne}</p>
            <form onSubmit={zugang} className="ein-form" noValidate data-fiaon="global-auftrag-zugang">
              <label className="ein-feld"><span>{t.zugangEmail}</span><input type="email" autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false} value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
              <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={falle} onChange={(e) => setFalle(e.target.value)} style={{ position: "absolute", left: -9999, width: 1, height: 1, opacity: 0 }} />
              <button type="submit" className="ein-knopf" disabled={zugangStand === "sendet" || !email.trim()}>{zugangStand === "sendet" ? t.zugangSendet : t.zugangKnopf}</button>
            </form>
            {/* E-423: Wer seinen persönlichen Zugang eingerichtet hat, meldet sich an — der Link wird dann nicht mehr gebraucht. */}
            <div className="ein-weiter"><p>{kw.mitZugang} <a href={en ? "/en/business/login" : "/business/login"}>{kw.anmelden}</a></p></div>
          </>
        )}
      </Eingang>
    );
  }

  return (
    <Dunkel seite="business" titel={t.metaTitel} beschreibung={t.metaBeschreibung}>
      <GlobalKontoLeiste s={s} konto={konto} einrichten={zugangEinrichten && token ? { ref, token } : null} />
      <div className="gs">
        <div className="dk-rahmen">
          <header className="gs-kopf">
            <span className="gs-auge">{t.pille}</span>
            <h1 className="gs-h1">{a.firma.name}</h1>
            <p className="gs-lead">FIAON {a.paketName.replace(/^FIAON\s+/, "")} · {t.status[a.status] || a.status}</p>
          </header>

          {stand === "da" && a && (
            <div className="gs-rahmen">
              <div className="gs-blatt">
                <input ref={dateiFeld} className="ga-datei" type="file" accept={ERLAUBT} onChange={(e) => hochladen(e.target.files?.[0])} aria-hidden="true" tabIndex={-1} />

                {a.status === "offen" && (
                  <div className="ga-zahlung">
                    <h3>{t.zahlungOffenTitel}</h3>
                    <p>{t.zahlungOffenText}</p>
                    {a.zahlung?.zahlungsseite && <a className="gs-knopf" href={a.zahlung.zahlungsseite}>{t.zurZahlung}</a>}
                  </div>
                )}

                <section className="ga-abschnitt">
                  <h2>{t.wegTitel}</h2>
                  <ol className="ga-weg">
                    {a.etappen.map((e) => (
                      <li key={e.nr} data-stand={e.stand} aria-current={e.stand === "jetzt" ? "step" : undefined}>
                        <b>{e.titel}<small>{t.etappeStand[e.stand]}{e.stand === "jetzt" && e.seit ? ` · ${t.seit(tagKurz(e.seit))}` : ""}</small></b>
                        {e.text && <p>{e.text}</p>}
                      </li>
                    ))}
                  </ol>
                </section>

                {/* E-507: Ihre Partnerschaft — Kontakte eintragen und Provision sehen (führt auf die Partnerseite). */}
                {a.partnerschaft && (() => {
                  const ps = a.partnerschaft; const pw = KOOP_PARTNERSCHAFT_PORTAL[s]; const aktiv = ps.stand === "aktiv";
                  return (
                    <div className="ga-zahlung" data-fiaon="mein-auftrag-partnerschaft">
                      <h3>{pw.auge}: {aktiv ? pw.aktivTitel(ps.empfehlungen) : pw.offenTitel}</h3>
                      <p>{aktiv ? pw.aktivText(koopProzentText(ps.prozent)) : pw.offenText(koopProzentText(ps.prozent))}</p>
                      <a className="gs-knopf" href={ps.link}>{aktiv ? pw.aktivKnopf : pw.offenKnopf}</a>
                    </div>
                  );
                })()}

                <section className="ga-abschnitt">
                  <h2>{t.schrittTitel}</h2>
                  {a.naechsterSchritt?.text
                    ? <div className="ga-schritt"><p>{a.naechsterSchritt.text}</p>{a.naechsterSchritt.bis && <small>{t.schrittBis(tag(a.naechsterSchritt.bis))}</small>}</div>
                    : <p className="ga-leer">{t.schrittLeer}</p>}
                  {a.stichtag && <p className="ga-stichtag">{t.stichtag}: <b>{tag(a.stichtag)}</b></p>}
                  {/* 12.10.2026 (Justin, Fall Hildbrand): Hat der Kunde „sofort starten“ gewählt, steht hier seine Wahl —
                      nicht die Widerrufsfrist (sie steht in seinem Vertrag, Anlage Widerrufsbelehrung). Ohne Sofortstart
                      bleibt die Frist stehen, weil der Start an ihr hängt. */}
                  {a.widerruf && (a.widerruf.sofortBeginn ? (
                    <p className="ga-stichtag" data-fiaon="mein-auftrag-start-sofort">
                      <b>{t.startSofort}</b><br />{a.status === "offen" ? t.startSofortOffen : t.startSofortLaeuft}
                    </p>
                  ) : (
                    <p className="ga-stichtag">
                      {t.widerrufBis}: <b>{tag(a.widerruf.fristEnde)}</b>
                      {(a.status === "offen" || a.status === "bezahlt") && <><br />{t.startNachFrist(tag(a.widerruf.startAb))}</>}
                    </p>
                  ))}
                </section>

                {a.angebot && (
                  <section className="ga-abschnitt" data-fiaon="mein-auftrag-angebot">
                    <h2>{ANGEBOT_MEIN_AUFTRAG.titel} {a.angebot.ref}</h2>
                    <ul className="ga-liste">
                      {a.angebot.teile.map((x) => (
                        <li key={x.nr}>
                          <div><b>{x.titel}</b><span>{(x.betragCents / 100).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €{x.hinweis ? ` — ${x.hinweis}` : x.nr === 2 && x.stand === "noch nicht fällig" ? ` — ${ANGEBOT_MEIN_AUFTRAG.teil2Hinweis}` : ""}</span></div>
                          <div className="ga-rechts">
                            <span className={`ga-marke ${x.stand === "bezahlt" ? "gut" : "offen"}`}>{ANGEBOT_MEIN_AUFTRAG.stand[x.stand] ?? x.stand}</span>
                            {x.rechnungUrl && <a className="ga-knopf" href={x.rechnungUrl} target="_blank" rel="noopener">{ANGEBOT_MEIN_AUFTRAG.rechnung}</a>}
                          </div>
                        </li>
                      ))}
                    </ul>
                    <p className="ga-stichtag">{a.angebot.garantieSatz ? a.angebot.garantieSatz : a.angebot.garantieErfuelltAm ? ANGEBOT_MEIN_AUFTRAG.garantieErfuellt(a.angebot.garantieErfuelltAm) : a.angebot.erstattungAusgeloest ? ANGEBOT_MEIN_AUFTRAG.erstattung : a.angebot.fristBeginn && a.angebot.fristEnde ? ANGEBOT_MEIN_AUFTRAG.frist(a.angebot.fristBeginn, a.angebot.fristEnde) : ANGEBOT_MEIN_AUFTRAG.fristNochNicht}</p>
                    {/* E-273 (02.10.2026): „Ihr Startgespräch" — Tag, Uhrzeit, mit wem; Kalender und Verschieben. */}
                    {a.angebot.startgespraech && (
                      <div className="ga-schritt" data-fiaon="mein-auftrag-startgespraech" data-stand={a.angebot.startgespraech.stand}>
                        <p><b>{a.angebot.startgespraech.titel}{a.angebot.startgespraech.zeile ? `: ${a.angebot.startgespraech.zeile}` : ""}</b></p>
                        <small>{a.angebot.startgespraech.zeile ? a.angebot.startgespraech.wie : a.angebot.startgespraech.satz}</small>
                        {a.angebot.startgespraech.zeile && (
                          <div className="ga-rechts ga-start-wege">
                            {a.angebot.startgespraech.kalenderUrl && <a className="ga-knopf" href={a.angebot.startgespraech.kalenderUrl}>{a.angebot.startgespraech.texte.kalender}</a>}
                            {a.angebot.startgespraech.googleUrl && <a className="ga-knopf" href={a.angebot.startgespraech.googleUrl} target="_blank" rel="noopener">{a.angebot.startgespraech.texte.google}</a>}
                            {a.angebot.startgespraech.verschiebenUrl && <a className="ga-knopf" href={a.angebot.startgespraech.verschiebenUrl}>{a.angebot.startgespraech.texte.verschieben}</a>}
                          </div>
                        )}
                      </div>
                    )}
                  </section>
                )}

                <section className="ga-abschnitt">
                  <h2>{t.unterlagenTitel}</h2>
                  <p className="lead">{darfHochladen ? t.unterlagenLead : t.uploadGesperrt}</p>
                  <ul className="ga-liste">
                    {a.unterlagen.map((u) => (
                      <li key={u.art}>
                        <div><b>{u.titel}</b>{!u.vorhanden && u.abgelehnt?.grund ? <span>{s === "en" ? "Needed again" : "Bitte neu"}: {u.abgelehnt.grund}</span> : u.hinweis && <span>{u.hinweis}</span>}</div>
                        <div className="ga-rechts">
                          <span className={`ga-marke ${u.vorhanden ? "gut" : "offen"}`}>{u.vorhanden ? t.vorhanden : t.fehlt}</span>
                          <button type="button" className={`ga-knopf${u.vorhanden ? "" : " blau"}`} disabled={!darfHochladen || !!laedtHoch} onClick={() => waehleDatei(u.art)}>{laedtHoch === u.art ? t.laedtHoch : t.hochladen}</button>
                        </div>
                      </li>
                    ))}
                    {/* E-443 (28.10.2026): zusätzlich neu einzureichen (z. B. ein abgelehntes „Sonstiges Dokument“) — mit Grund. */}
                    {(a.nachreichen ?? []).map((x) => (
                      <li key={`n-${x.art}`}>
                        <div><b>{s === "en" ? `Please submit again: ${x.titel}` : `Bitte neu einreichen: ${x.titel}`}</b>{x.grund && <span>{x.grund}</span>}</div>
                        <div className="ga-rechts">
                          <span className="ga-marke offen">{t.fehlt}</span>
                          <button type="button" className="ga-knopf blau" disabled={!darfHochladen || !!laedtHoch} onClick={() => waehleDatei(x.art)}>{laedtHoch === x.art ? t.laedtHoch : t.hochladen}</button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  {uploadMeldung && <p className="ga-meldung schlecht" role="alert">{uploadMeldung}</p>}
                </section>

                {a.angebotUnterlagen && a.angebotUnterlagen.length > 0 && (
                  <section className="ga-abschnitt" data-fiaon="mein-auftrag-nachweise" id="nachweise">
                    <h2>{s === "en" ? "Evidence and guarantees" : "Nachweise und Sicherheiten"}</h2>
                    <p className="lead">{s === "en"
                      ? "Your contract, the guarantee commitment and the documents of FIAON LTD — in order, to open and save."
                      : "Ihr Vertrag, die Bürgschaftszusage und die Unterlagen der FIAON LTD — geordnet, zum Öffnen und Speichern."}</p>
                    <ul className="ga-liste">
                      {a.angebotUnterlagen.map((u) => (
                        <li key={u.id}>
                          <div><b>{u.titel}</b><span>{[t.vonFiaon, u.mime === "application/pdf" ? "PDF" : (s === "en" ? "Image" : "Bild"), kb(u.groesse)].filter(Boolean).join(" · ")}</span></div>
                          <div className="ga-rechts"><a className="ga-knopf" href={u.url} target="_blank" rel="noopener">{t.oeffnen}</a></div>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                <section className="ga-abschnitt">
                  <h2>{t.raumTitel}</h2>
                  <p className="lead">{t.raumLead}</p>
                  <ul className="ga-liste">
                    {a.vertragUrl && <li><div><b>{t.vertragPdf}</b><span>{t.vonFiaon}</span></div><div className="ga-rechts"><a className="ga-knopf" href={a.vertragUrl} target="_blank" rel="noopener">{t.oeffnen}</a></div></li>}
                    {a.rechnungUrl && <li><div><b>{t.rechnungPdf}</b><span>{t.vonFiaon}</span></div><div className="ga-rechts"><a className="ga-knopf" href={a.rechnungUrl} target="_blank" rel="noopener">{t.oeffnen}</a></div></li>}
                    {a.dokumente.map((d) => (
                      <li key={d.id}>
                        <div><b>{d.artText || d.name}</b><span>{[d.artText ? d.name : "", d.von === "kunde" ? t.vonIhnen : t.vonFiaon, tagKurz(d.am), kb(d.groesse)].filter(Boolean).join(" · ")}</span></div>
                        <div className="ga-rechts"><a className="ga-knopf" href={mitToken(`/dokument/${encodeURIComponent(String(d.id))}`)} target="_blank" rel="noopener">{t.oeffnen}</a></div>
                      </li>
                    ))}
                  </ul>
                  <div className="ga-fuss"><button type="button" className="ga-knopf" disabled={!darfHochladen || !!laedtHoch} onClick={() => waehleDatei("sonstiges")}>{laedtHoch === "sonstiges" ? t.laedtHoch : t.weitereDatei}</button></div>
                </section>

                <section className="ga-abschnitt">
                  <h2>{t.fristenTitel}</h2>
                  <p className="lead">{t.fristenLead}</p>
                  {a.fristen.length === 0 ? <p className="ga-leer">{t.fristenLeer}</p> : (
                    <ul className="ga-liste">
                      {a.fristen.map((f) => (
                        <li key={f.id} data-erledigt={f.erledigt ? "1" : undefined}>
                          <div><b>{f.titel}</b>{f.hinweis && <span>{f.hinweis}</span>}</div>
                          <div className="ga-rechts">{f.erledigt && <span className="ga-marke gut">{t.erledigt}</span>}<span className="ga-frist-datum">{tagKurz(f.faelligAm)}</span></div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section className="ga-abschnitt">
                  <h2>{t.verlaufTitel}</h2>
                  {a.verlauf.length === 0 ? <p className="ga-leer">{t.verlaufLeer}</p> : (
                    <ol className="ga-verlauf">{a.verlauf.map((v, i) => <li key={i}><time dateTime={v.am}>{tagKurz(v.am)}</time><span>{v.text}</span></li>)}</ol>
                  )}
                </section>

                <section className="ga-abschnitt ga-nachricht">
                  <h2>{t.nachrichtTitel}</h2>
                  <form onSubmit={senden}>
                    <textarea value={text} maxLength={2000} placeholder={t.nachrichtPlatz} onChange={(e) => setText(e.target.value)} aria-label={t.nachrichtTitel} />
                    {meldung && <p className={`ga-meldung ${meldung.gut ? "gut" : "schlecht"}`} role="status">{meldung.text}</p>}
                    <div className="ga-fuss"><button type="submit" className="ga-knopf blau" disabled={sendet || !text.trim()}>{sendet ? t.nachrichtSendet : t.nachrichtSenden}</button></div>
                  </form>
                </section>
              </div>

              <aside className="gs-seite ga-seite" aria-label={t.seiteAnsprech}>
                <h2>{t.seiteAnsprech}</h2>
                {a.ansprechpartner ? (
                  <div className="ga-person">
                    {a.ansprechpartner.bild ? <img src={a.ansprechpartner.bild} alt="" /> : <span className="mono" aria-hidden="true">{(a.ansprechpartner.vorname || a.ansprechpartner.name || "F").slice(0, 1)}</span>}
                    <div>
                      <b>{a.ansprechpartner.name}</b>
                      {a.ansprechpartner.email && <a className="ga-kontakt" href={`mailto:${a.ansprechpartner.email}`}>{a.ansprechpartner.email}</a>}
                      {a.ansprechpartner.telefon && <a className="ga-kontakt" href={`tel:${a.ansprechpartner.telefon.replace(/\s/g, "")}`}>{a.ansprechpartner.telefon}</a>}
                    </div>
                  </div>
                ) : <p className="klein" style={{ marginTop: 12 }}>{a.status === "offen" ? t.seiteAnsprechLeer : t.seiteAnsprechTeam}</p>}

                <h2 style={{ marginTop: 26 }}>{t.seiteAuftrag}</h2>
                <p className="name">{a.paketName}</p>
                {/* E-268: Das Individualangebot hat keinen Katalogpreis — es zeigt die Summe seiner Teile (Stand oben im Block „Ihr Angebot"). */}
                <p className="preis" style={{ fontSize: 24 }}>{a.angebot
                  ? `${((a.angebot.summeCents ?? a.angebot.teile.reduce((summe, x) => summe + x.betragCents, 0)) / 100).toLocaleString("de-DE")} €`
                  : globalPreisText(a.paket, s)}</p>
                <div className="ga-zeilen">
                  <div><span>{t.seiteReferenz}</span><b>{a.ref}</b></div>
                </div>
                {/* E-196: Jahresbetreuung — gebucht mit Bedingungen, sonst die ruhige Zeile (keine Buchungsstrecke). */}
                {/* E-407: Beim Kapital-Angebot gilt die Jahresbetreuung aus Ziffer 6 (verlängert sich, kündbar zum Jahresende) — nicht der Paket-Satz. */}
                {a.angebot?.jahresZeile ? (
                  <div className="ga-jahr">
                    <h2>{J.titel}</h2>
                    <p className="klein">{a.angebot.jahresZeile}</p>
                  </div>
                ) : a.jahresbetreuung ? (
                  <div className="ga-jahr">
                    <h2>{J.titel}</h2>
                    <p className="ga-jahr-zeile">{J.gebucht}</p>
                    <p className="klein">{J.bedingungen}</p>
                  </div>
                ) : a.status !== "storniert" && <p className="klein">{t.jahrSpaeter(J.titel, J.preisZeile)}</p>}

                {a.gesellschaft && (a.gesellschaft.name || a.gesellschaft.bundesstaat) && (
                  <>
                    <h2 style={{ marginTop: 26 }}>{t.seiteGesellschaft}</h2>
                    <div className="ga-zeilen">
                      {a.gesellschaft.name && <div><b>{a.gesellschaft.name}{a.gesellschaft.form ? ` · ${a.gesellschaft.form}` : ""}</b></div>}
                      {a.gesellschaft.bundesstaat && <div><b>{a.gesellschaft.bundesstaat}{a.gesellschaft.gegruendetAm ? ` · ${tagKurz(a.gesellschaft.gegruendetAm)}` : ""}</b></div>}
                    </div>
                  </>
                )}
                {/* E-271: Beim Individualangebot gilt die Kreditgarantie — dort nicht der allgemeine Institut-Satz der Pakete. */}
                <p className="klein">{a.angebot ? (a.angebot.seiteHinweis ?? ANGEBOT_MEIN_AUFTRAG.seiteHinweis) : t.seiteHinweis}</p>
              </aside>
            </div>
          )}
        </div>
      </div>
    </Dunkel>
  );
}
