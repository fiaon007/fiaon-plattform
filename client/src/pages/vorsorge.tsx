// ═══════════════════════════════════════════════════════════════════════════
// /gespraech/:token (und /vorsorge/:token) — DIE TERMINSEITE BEIM VORSORGE-PARTNER (E-487; neu gestaltet mit E-617, 21.12.2026)
//
// Justin (21.12.2026): „eine perfekte Seite, wo sie sich einen Termin buchen können … sein Foto soll ebenfalls auf die Seite“.
// Ein persönlicher, signierter Link (30 Tage). Aufbau: Auftakt mit Foto (der Seitengrund trägt die Farbe des Fotohintergrunds,
// deshalb steht der Mensch IM Bild und nicht in einem Kasten) → Themen als Fragen des Kunden → Tag und Uhrzeit → Prüfen und
// buchen → so läuft das Gespräch → Direktkontakt. Rechts schreibt sich die Terminkarte mit.
//
// Wege (server/routes/fiaon-koop.ts): GET <basis> · POST <basis>/ueberblick | /buchen | /verschieben | /absagen | /kein-interesse
// Was gebucht werden darf, entscheidet der Server. Das Kästchen zur Einwilligung ist nie vorangekreuzt; ändert sich der Wortlaut
// (Themen, Nachricht), ist es wieder leer. Keine Finanzdaten, nie im Index, kein Referer.
// Die Vorschau (Chefbüro, Partnerbereich) spielt die Buchung nur auf dem Bildschirm durch — gespeichert wird nichts.
// Alle Partnerdaten kommen vom Server (Partner-Akte und Profil), hier steht kein Name (E-242).
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { FiaonWortmarke } from "@/components/marke/FiaonWortmarke";
import { Terminkarte } from "@/components/gespraech/Terminkarte";
import { Zeitwahl } from "@/components/gespraech/Zeitwahl";
import { VORSORGE_BESTAETIGEN, VORSORGE_TEXTE, vorsorgeEinwilligungText, vorsorgeFiaonSatz, type VorsorgeLage, type VorsorgePartner, type VorsorgeTermin } from "@shared/fiaon-vorsorge";
import {
  GESPRAECH_KREDIT_HINWEIS, GESPRAECH_NACHRICHT_MAX, GESPRAECH_THEMEN_HOECHSTENS, gespraechDauerWort, gespraechMitKredit, gespraechNummerPruefen, gespraechTag, gespraechTagLang,
  gespraechTelefonLink, gespraechThemaTitel, gespraechThemenText, gespraechTerminLang, gespraechUhr, type GespraechProfil,
} from "@shared/fiaon-partner-gespraech";
import "@/styles/gespraech.css";

const T = VORSORGE_TEXTE;
async function senden(pfad: string, body: unknown): Promise<{ ok: boolean; json: any }> {
  const r = await fetch(`/api/fiaon${pfad}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) }).catch(() => null);
  const json = r ? await r.json().catch(() => null) : null;
  return { ok: !!r?.ok && json?.ok === true, json };
}
/** „Am Telefon“, „Per Video“, „Im Büro“ — so spricht der Kunde darüber. */
const artWort = (key: string) => (key === "video" ? "Per Video" : key === "vor_ort" ? "Im Büro" : "Am Telefon");
function gruss(): string { const h = Number(gespraechUhr(new Date()).slice(0, 2)); return h < 11 ? "Guten Morgen" : h < 18 ? "Guten Tag" : "Guten Abend"; }
function naechsteWorte(iso: string): string {
  const tag = gespraechTag(iso); const morgen = gespraechTag(new Date(Date.now() + 864e5));
  return `${tag === morgen ? "morgen" : gespraechTagLang(iso)}, ${gespraechUhr(iso)} Uhr`;
}
const ruhig = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const hin = (el: HTMLElement | null) => el?.scrollIntoView({ behavior: ruhig() ? "auto" : "smooth", block: "start" });

export default function VorsorgePage() {
  // Zwei Adressen, eine Seite: /gespraech/<Link> (seit E-617) und /vorsorge/<Link> (alte Mails).
  const [ort] = useLocation();
  const token = decodeURIComponent(ort.split("/")[2] ?? "");
  const [lage, setLage] = useState<VorsorgeLage | null>(null);
  const [fehler, setFehler] = useState<{ text: string; code?: string } | null>(null);
  const basis = `/koop/vorsorge/${encodeURIComponent(token)}`;
  const laden = useCallback(async () => {
    const r = await fetch(`/api/fiaon${basis}`, { credentials: "include" }).catch(() => null);
    const j = r ? await r.json().catch(() => null) : null;
    if (j?.ok && j.lage) { setLage(j.lage as VorsorgeLage); setFehler(null); }
    else setFehler({ text: j?.error || T.fehler, code: j?.code });
  }, [basis]);
  useEffect(() => {
    document.title = `${T.titel} · FIAON`;
    const robots = document.createElement("meta"); robots.name = "robots"; robots.content = "noindex, nofollow";
    const referrer = document.createElement("meta"); referrer.name = "referrer"; referrer.content = "no-referrer";
    document.head.appendChild(robots); document.head.appendChild(referrer);
    void laden();
    return () => { robots.remove(); referrer.remove(); };
  }, [laden]);

  if (lage && lage.zeigen && (lage.partner.length || lage.termin)) return <Terminseite basis={basis} lage={lage} setLage={setLage} />;
  return (
    <main className="gs gs-still" data-fiaon="terminseite">
      <FiaonWortmarke dekorativ hoehe={22} />
      {!lage && !fehler ? <p className="gs-laedt" role="status">Einen Moment, Ihre Seite kommt.</p> : (
        <div>
          <h1>{fehler?.code === "abgelaufen" ? "Dieser Link ist abgelaufen" : fehler ? "Dieser Link funktioniert nicht" : "Gerade ist hier nichts frei"}</h1>
          <p>{fehler?.text ?? lage?.hinweis ?? T.nichtMoeglich}</p>
          <a className="gs-knopf" href="/app">Zum Kundenbereich</a>
        </div>
      )}
      <Fusszeile />
    </main>
  );
}
function Fusszeile() {
  return <nav className="gs-recht" aria-label="Rechtliches"><a href="/datenschutz#vorsorge">Datenschutz</a><a href="/impressum">Impressum</a></nav>;
}

function Terminseite({ basis, lage, setLage }: { basis: string; lage: VorsorgeLage; setLage: (l: VorsorgeLage) => void }) {
  const liste = useMemo(() => lage.partner.filter((x) => !x.voll && x.termine.length > 0), [lage.partner]);
  const [angebotId, setAngebotId] = useState<number | null>(null);
  const p: VorsorgePartner | null = liste.find((x) => x.angebotId === angebotId) ?? liste[0] ?? lage.partner[0] ?? null;
  const profil: GespraechProfil | null = lage.termin?.profil ?? p?.profil ?? null;
  const [meldung, setMeldung] = useState<{ text: string; gut: boolean } | null>(null);
  const buchung = useRef<HTMLElement>(null);
  const oben = useRef<HTMLDivElement>(null);
  const [wunsch, setWunsch] = useState<string | null>(null);
  const [ende, setEnde] = useState(false);
  if (!profil) return null;
  const dauer = lage.termin?.dauerMin ?? p?.dauerMin ?? 60;
  const erste = p && lage.buchbar ? p.termine[0] : null;
  const themenText = p ? p.themen.slice(0, 3).map((t) => t.titel) : [];

  async function handlung(pfad: string, body: unknown): Promise<boolean> {
    setMeldung(null);
    if (lage.vorschau) return vorschauHandlung(pfad, body as any);
    const r = await senden(`${basis}/${pfad}`, body);
    if (r.json?.lage) setLage(r.json.lage as VorsorgeLage);
    setMeldung({ text: r.ok ? (r.json?.meldung ?? "") : (r.json?.error ?? T.fehler), gut: r.ok });
    return r.ok;
  }
  /** Die Vorschau spielt alles nur auf dem Bildschirm durch. */
  function vorschauHandlung(pfad: string, b: any): boolean {
    if (!p) return false;
    if (pfad === "buchen" || pfad === "verschieben") {
      const alt = lage.termin;
      const termin: VorsorgeTermin = {
        id: 0, angebotId: p.angebotId, iso: b.termin, dauerMin: p.dauerMin, text: gespraechTerminLang(b.termin), art: artWort(b.art ?? alt?.artKey ?? "telefon"), artKey: b.art ?? alt?.artKey ?? "telefon",
        themen: pfad === "buchen" ? gespraechThemenText(b.themen) : alt?.themen ?? "", profil: p.profil, ics: "#", google: "#", verschiebbar: true, nachricht: b.nachricht || null, video: null,
      };
      setLage({ ...lage, termin, stand: "termin", buchbar: false });
      setMeldung({ text: pfad === "buchen" ? T.gebuchtText : T.verschoben, gut: true });
    } else if (pfad === "absagen") { setLage({ ...lage, termin: null, stand: "frage", buchbar: true }); setMeldung({ text: T.abgesagt, gut: true }); }
    else setMeldung({ text: pfad === "ueberblick" ? T.gespeichert : T.keinInteresseDanke, gut: true });
    return true;
  }

  return (
    <main className="gs" data-fiaon="terminseite">
      {lage.vorschau && <p className="gs-vorschau" role="note">{T.vorschau}</p>}
      <header className={`gs-auftakt${lage.termin ? " gs-gebucht" : ""}${profil.foto ? "" : " ohne-foto"}`} ref={oben}>
        {profil.foto && <div className="gs-bild"><img src={profil.foto} alt={profil.name} width={601} height={900} fetchPriority="high" /></div>}
        <div className="gs-worte">
          <span className="gs-marke"><FiaonWortmarke dekorativ hoehe={20} /></span>
          {lage.termin ? (
            <Gebucht lage={lage} termin={lage.termin} partner={p} handlung={handlung} meldung={meldung} />
          ) : (
            <div className="gs-text">
              <p className="gs-gruss">{gruss()}{lage.vorname ? `, ${lage.name}` : ""}.</p>
              <h1>{gespraechDauerWort(dauer)} nur für&nbsp;Ihre&nbsp;Pläne.</h1>
              <p className="gs-lead">
                {profil.name} nimmt sich Zeit für Ihre Fragen{themenText.length ? <> zu {themenText.slice(0, -1).join(", ")}{themenText.length > 1 ? " und " : ""}{themenText[themenText.length - 1]}</> : null}. Kostenlos, und ohne dass Sie etwas vorbereiten müssen.
              </p>
              {lage.buchbar && p ? (
                <div className="gs-tun">
                  <button type="button" className="gs-knopf" onClick={() => hin(buchung.current)}>Termin aussuchen</button>
                  {erste && <button type="button" className="gs-naechste" onClick={() => { setWunsch(erste.iso); hin(buchung.current); }}><span>Nächste freie Zeit</span>{naechsteWorte(erste.iso)}</button>}
                </div>
              ) : <p className="gs-hinweis">{lage.hinweis}</p>}
              {meldung && !lage.buchbar && <p className={`gs-meldung ${meldung.gut ? "gut" : "schlecht"}`} role="status">{meldung.text}</p>}
            </div>
          )}
          <p className="gs-wer"><b>{profil.name}</b><span>{profil.rolle}</span></p>
        </div>
      </header>

      {/* Der Satz des Partners steht gleich unter dem Auftakt, vor der Buchung. */}
      {profil.vorstellung && <blockquote className="gs-satz"><p>{profil.vorstellung}</p><cite>{profil.name}</cite></blockquote>}

      {!lage.termin && lage.buchbar && p && (
        <section className="gs-buchung" ref={buchung} aria-label="Termin buchen">
          <Buchen key={`${p.angebotId}`} lage={lage} p={p} liste={liste} setAngebotId={setAngebotId} wunsch={wunsch} handlung={handlung} meldung={meldung}
            fertig={() => window.setTimeout(() => hin(oben.current), 60)} />
        </section>
      )}

      <section className="gs-ablauf" aria-label="So läuft das Gespräch">
        <div><h2>Erst wird zugehört</h2><p>Sie erzählen, was gerade ansteht und was Sie sich wünschen. Mehr braucht es zum Start nicht.</p></div>
        <div><h2>Dann wird es klar</h2><p>Sie sehen, was Sie schon haben, was fehlt und welche Wege es gibt.</p></div>
        <div><h2>Sie bestimmen das Tempo</h2><p>Ob und wie es weitergeht, entscheiden Sie in Ruhe nach dem Gespräch.</p></div>
      </section>

      <section className="gs-direkt" aria-label="Direkter Kontakt">
        <h2>Lieber gleich persönlich?</h2>
        <div className="gs-wege">
          {profil.telefon && <a href={gespraechTelefonLink(profil.telefon)}><small>Anrufen</small><b>{profil.telefon}</b></a>}
          {profil.email && <a href={`mailto:${profil.email}`}><small>Schreiben</small><b>{profil.email}</b></a>}
          {profil.buero && <a href={profil.buero.karte} target="_blank" rel="noreferrer"><small>Vorbeikommen</small><b>{profil.buero.strasse}<br />{profil.buero.plzOrt}</b></a>}
        </div>
      </section>

      <footer className="gs-fuss">
        <p>{vorsorgeFiaonSatz(!!p?.verguetet)}</p>
        {profil.angaben && <p>Angaben zu {profil.herrFrau.replace(/^Herr /, "Herrn ")}: {profil.angaben}</p>}
        {!lage.termin && lage.stand !== "abgelehnt" && !ende && (
          <button type="button" className="gs-leise" onClick={() => void handlung("kein-interesse", {}).then((ok) => ok && setEnde(true))}>{T.keinInteresse}</button>
        )}
        {ende && <p role="status">{T.keinInteresseDanke}</p>}
        <Fusszeile />
      </footer>
    </main>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// BUCHEN
// ═══════════════════════════════════════════════════════════════════════════
function Buchen({ lage, p, liste, setAngebotId, wunsch, handlung, meldung, fertig }: {
  lage: VorsorgeLage; p: VorsorgePartner; liste: VorsorgePartner[]; setAngebotId: (n: number) => void; wunsch: string | null;
  handlung: (pfad: string, body: unknown) => Promise<boolean>; meldung: { text: string; gut: boolean } | null; fertig: () => void;
}) {
  const [themen, setThemen] = useState<string[]>(() => lage.ueberblick.themen.filter((t) => p.themen.some((x) => x.key === t)));
  const [art, setArt] = useState(p.arten[0]?.key ?? "telefon");
  const [tag, setTag] = useState(p.termine[0]?.tag ?? "");
  const [slot, setSlot] = useState("");
  const [ja, setJa] = useState(false);
  const [bestaetigt, setBestaetigt] = useState<string[]>([]);
  const [nachrichtAn, setNachrichtAn] = useState(false);
  const [nachricht, setNachricht] = useState("");
  const [nummerAn, setNummerAn] = useState(false);
  const [nummer, setNummer] = useState("");
  const [laeuft, setLaeuft] = useState<string | null>(null);
  const [versucht, setVersucht] = useState(false);
  const zeitRef = useRef<HTMLDivElement>(null); const pruefRef = useRef<HTMLDivElement>(null);
  const mitNachricht = nachricht.trim().length > 0;
  const wortlaut = themen.length ? vorsorgeEinwilligungText(p.partnerFuerText, themen, { rolle: p.rolleRoh, nachricht: mitNachricht }) : "";
  // Das Ja gilt genau für diesen Wortlaut — ändert er sich, ist das Kästchen wieder leer.
  useEffect(() => { setJa(false); }, [wortlaut]);
  // „Nächste freie Zeit“ im Auftakt: Zeit schon eingetragen, es fehlt nur das Thema.
  useEffect(() => { const s = wunsch ? p.termine.find((x) => x.iso === wunsch) : null; if (s) { setTag(s.tag); setSlot(s.iso); } }, [wunsch]); // eslint-disable-line react-hooks/exhaustive-deps

  const nummerOk = !nummerAn || (gespraechNummerPruefen(nummer).ok && nummer.trim().length > 0);
  const fehlt = !themen.length ? "Wählen Sie oben noch ein Thema." : !slot ? "Wählen Sie noch eine Uhrzeit." : !nummerOk ? "Prüfen Sie bitte die Telefonnummer."
    : lage.bestaetigen.some((b) => !bestaetigt.includes(b)) || !ja ? "Setzen Sie bitte noch das Häkchen." : null;
  const gemerkt = lage.ueberblick.am !== null && lage.ueberblick.themen.join() === themen.join();
  const themaKlick = (k: string) => setThemen((a) => (a.includes(k) ? a.filter((x) => x !== k) : a.length >= GESPRAECH_THEMEN_HOECHSTENS ? a : p.themen.filter((t) => t.key === k || a.includes(t.key)).map((t) => t.key)));

  async function buchen() {
    setVersucht(true);
    if (fehlt) return;
    setLaeuft("buchen");
    const ok = await handlung("buchen", { angebotId: p.angebotId, themen, termin: slot, art, einwilligung: ja, bestaetigt, nachricht: nachricht.trim(), telefon: nummerAn ? nummer : "" });
    setLaeuft(null);
    if (ok) fertig(); else setSlot("");
  }
  const orte = p.profil.buero ? p.profil.buero.plzOrt.replace(/^\d{4,5}\s*/, "") : "";
  const karte = (
    <Terminkarte kopf="Ihr Gespräch mit" name={p.profil.name} foto={p.profil.foto} iso={slot || null} tag={slot ? null : null} themen={themen.map(gespraechThemaTitel)}
      wie={artWort(art)} fuss={`${p.dauerMin} Minuten, kostenlos`} />
  );
  return (
    <div className="gs-innen">
      <div className="gs-schritte">
        {liste.length > 1 && (
          <div className="gs-arten" role="group" aria-label="Gesprächspartner">
            {liste.map((x) => <button key={x.angebotId} type="button" aria-pressed={x.angebotId === p.angebotId} className={x.angebotId === p.angebotId ? "an" : ""} onClick={() => setAngebotId(x.angebotId)}>{x.profil.name}</button>)}
          </div>
        )}
        <div className="gs-schritt" data-gespraech="themen">
          <h2>{T.schritt1}</h2>
          <p className="gs-fein">{T.schritt1Hinweis}</p>
          <div className="gs-fragen" role="group" aria-label={T.schritt1}>
            {p.themen.map((t) => {
              const an = themen.includes(t.key);
              return (
                <button key={t.key} type="button" aria-pressed={an} className={an ? "an" : ""} disabled={!an && themen.length >= GESPRAECH_THEMEN_HOECHSTENS} onClick={() => themaKlick(t.key)}>
                  <Haken /><span className="gs-frage">{t.frage}</span><span className="gs-thema">{t.titel}</span>
                </button>
              );
            })}
          </div>
          {gespraechMitKredit(themen) && <p className="gs-kredit">{GESPRAECH_KREDIT_HINWEIS}</p>}
          <div className="gs-tun">
            <button type="button" className="gs-knopf" disabled={!themen.length} onClick={() => hin(slot ? pruefRef.current : zeitRef.current)}>{slot ? "Weiter" : "Weiter zur Zeit"}</button>
            {themen.length > 0 && <button type="button" className="gs-leise" disabled={gemerkt || laeuft === "merken"} onClick={() => { setLaeuft("merken"); void handlung("ueberblick", { themen }).then(() => setLaeuft(null)); }}>{gemerkt ? T.gemerkt : T.merken}</button>}
          </div>
        </div>

        <div className="gs-schritt" ref={zeitRef} data-gespraech="zeit">
          <h2>{T.zeitFrage}</h2>
          {p.arten.length > 1 && (
            <div className="gs-arten" role="radiogroup" aria-label={T.artFrage}>
              {p.arten.map((a) => <button key={a.key} type="button" role="radio" aria-checked={art === a.key} className={art === a.key ? "an" : ""} onClick={() => setArt(a.key)}>{artWort(a.key)}{a.key === "vor_ort" && orte ? <small>{orte}</small> : null}</button>)}
            </div>
          )}
          <Zeitwahl slots={p.termine} tag={tag} setTag={setTag} wert={slot} setWert={(iso) => { setSlot(iso); if (iso && themen.length) window.setTimeout(() => hin(pruefRef.current), 420); }} />
        </div>

        <div className={`gs-schritt${slot && themen.length ? "" : " wartet"}`} ref={pruefRef} data-gespraech="pruefen">
          <h2>{T.letzterSchritt}</h2>
          <div className="gs-karte-handy">{karte}</div>
          {art === "telefon" && (
            <div className="gs-feld">
              <p>{p.profil.herrFrau} ruft Sie an{lage.telefonMaske && !nummerAn ? <>, unter der Nummer mit der Endung <b>{lage.telefonMaske.replace(/^•+\s*/, "")}</b></> : ""}.</p>
              {!nummerAn && <button type="button" className="gs-leise" onClick={() => setNummerAn(true)}>Andere Nummer angeben</button>}
              {nummerAn && <label>Ihre Telefonnummer für diesen Termin<input type="tel" inputMode="tel" autoComplete="tel" value={nummer} onChange={(e) => setNummer(e.target.value)} aria-invalid={versucht && !nummerOk} autoFocus /></label>}
            </div>
          )}
          <div className="gs-feld">
            {!nachrichtAn ? <button type="button" className="gs-leise" onClick={() => setNachrichtAn(true)}>{p.profil.herrFrau} vorab etwas mitgeben</button> : (
              <label>Ihre Nachricht (freiwillig)
                <textarea rows={3} maxLength={GESPRAECH_NACHRICHT_MAX} value={nachricht} onChange={(e) => setNachricht(e.target.value)} placeholder="Zum Beispiel: Wir bekommen im Frühjahr unser zweites Kind." autoFocus />
                <small>Bitte nichts zu Gesundheit, Einkommen oder Schulden. Das besprechen Sie persönlich.</small>
              </label>
            )}
          </div>
          {wortlaut && (
            <div className="gs-ja">
              <p>{wortlaut}</p>
              <label><input type="checkbox" checked={ja} onChange={(e) => setJa(e.target.checked)} /><span>{T.einwilligungKaestchen}</span></label>
              {lage.bestaetigen.map((b) => (
                <label key={b}><input type="checkbox" checked={bestaetigt.includes(b)} onChange={(e) => setBestaetigt((x) => (e.target.checked ? [...x, b] : x.filter((y) => y !== b)))} /><span>{VORSORGE_BESTAETIGEN[b]}</span></label>
              ))}
            </div>
          )}
          <button type="button" className="gs-knopf breit" disabled={laeuft === "buchen"} onClick={() => void buchen()}>{laeuft === "buchen" ? T.bucht : slot ? `${T.knopf}: ${naechsteWorte(slot)}` : T.knopf}</button>
          {versucht && fehlt && <p className="gs-meldung schlecht" role="alert">{fehlt}</p>}
          {meldung && <p className={`gs-meldung ${meldung.gut ? "gut" : "schlecht"}`} role="status">{meldung.text}</p>}
        </div>
      </div>
      <aside className="gs-karte-seite" aria-hidden="true">{karte}</aside>
    </div>
  );
}
function Haken() {
  return <svg viewBox="0 0 28 28" width="28" height="28" fill="none" aria-hidden="true"><circle cx="14" cy="14" r="13" stroke="currentColor" strokeWidth="1.2" /><path d="M8.6 14.4l3.7 3.7 7-7.8" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" pathLength={100} /></svg>;
}

// ═══════════════════════════════════════════════════════════════════════════
// GEBUCHT — ansehen, in den Kalender, verschieben, absagen
// ═══════════════════════════════════════════════════════════════════════════
function Gebucht({ lage, termin, partner, handlung, meldung }: { lage: VorsorgeLage; termin: VorsorgeTermin; partner: VorsorgePartner | null; handlung: (pfad: string, body: unknown) => Promise<boolean>; meldung: { text: string; gut: boolean } | null }) {
  const [modus, setModus] = useState<"ansehen" | "verschieben" | "absagen">("ansehen");
  const [tag, setTag] = useState(""); const [slot, setSlot] = useState(""); const [laeuft, setLaeuft] = useState(false);
  const pr = termin.profil;
  const slots = partner && partner.angebotId === termin.angebotId ? partner.termine : [];
  const wie = termin.artKey === "telefon" ? `${pr.herrFrau} ruft Sie an` : termin.artKey === "video" ? "Per Video" : pr.buero ? pr.buero.strasse : "Im Büro";
  const tun = async (pfad: string, body: unknown) => { setLaeuft(true); const ok = await handlung(pfad, body); setLaeuft(false); if (ok) { setModus("ansehen"); setSlot(""); setTag(""); } };
  return (
    <div className="gs-text">
      <h1>{T.gebuchtTitel}</h1>
      {meldung?.text ? <p className={meldung.gut ? "gs-lead" : "gs-meldung schlecht"} role="status">{meldung.text}</p> : <p className="gs-lead">Wir freuen uns auf Ihr Gespräch{lage.vorname ? `, ${lage.name}` : ""}.</p>}
      <Terminkarte gross gebucht kopf="Ihr Gespräch mit" name={pr.name} iso={termin.iso} themen={termin.themen.split(", ").filter(Boolean)} wie={wie} fuss={`${termin.dauerMin} Minuten, kostenlos`} />
      {modus === "ansehen" && (
        <>
          <div className="gs-tun">
            <a className="gs-knopf" href={termin.ics} onClick={(e) => { if (lage.vorschau) e.preventDefault(); }}>In den Kalender</a>
            <a className="gs-knopf still" href={termin.google} target="_blank" rel="noreferrer" onClick={(e) => { if (lage.vorschau) e.preventDefault(); }}>Google Kalender</a>
          </div>
          <div className="gs-tun leise">
            {termin.verschiebbar && slots.length > 0 && <button type="button" className="gs-leise" onClick={() => { setModus("verschieben"); setTag(slots[0].tag); }}>{T.verschieben}</button>}
            <button type="button" className="gs-leise" onClick={() => setModus("absagen")}>{T.absagen}</button>
          </div>
        </>
      )}
      {modus === "verschieben" && (
        <div className="gs-blatt">
          <Zeitwahl slots={slots} tag={tag} setTag={setTag} wert={slot} setWert={setSlot} ohne={termin.iso} />
          <div className="gs-tun">
            <button type="button" className="gs-knopf" disabled={!slot || laeuft} onClick={() => void tun("verschieben", { termin: slot, art: termin.artKey })}>{laeuft ? "Einen Moment …" : slot ? `Verschieben auf ${naechsteWorte(slot)}` : "Neue Zeit wählen"}</button>
            <button type="button" className="gs-leise" onClick={() => { setModus("ansehen"); setSlot(""); }}>Doch nicht</button>
          </div>
        </div>
      )}
      {modus === "absagen" && (
        <div className="gs-blatt">
          <p>Möchten Sie den Termin wirklich absagen? {pr.herrFrau} bekommt sofort Bescheid, und Ihre Einwilligung endet.</p>
          <div className="gs-tun">
            <button type="button" className="gs-knopf" disabled={laeuft} onClick={() => void tun("absagen", {})}>{laeuft ? "Einen Moment …" : "Ja, absagen"}</button>
            <button type="button" className="gs-leise" onClick={() => setModus("ansehen")}>Termin behalten</button>
          </div>
        </div>
      )}
    </div>
  );
}
