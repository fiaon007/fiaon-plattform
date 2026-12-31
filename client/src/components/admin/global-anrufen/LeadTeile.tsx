// ═══════════════════════════════════════════════════════════════════════════
// LEADS ANRUFEN — was über den EINEN Lead dasteht (E-611, 21.12.2026)
//
// Justin: „so, dass ich genau weiß, was der ehemalige Stand ist … und immer Link der Website.“
// Von oben nach unten: Stand · Name · wer ist das? · Website → (Anruf-Karte) → Angebot → Was bisher war → Antworten → Lead-Check.
// Eine vermutete Website heißt immer „vermutlich“ und nennt ihren Grund — als Tatsache steht nur da, was belegt ist.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { ZeichenHaken } from "@/lib/fiaon-zeichen";
import { LAGE_GUELTIGKEIT_MAX_TAGE } from "@shared/fiaon-chef-global-lage";
import { DIALER_GRUPPEN, type DialerAngebot, type DialerEreignis, type DialerGruppe, type DialerLead, type DialerZeile } from "@shared/fiaon-global-dialer";
import { DIENST, holen, senden } from "./netz";
import { titelVon } from "./speicher";
import { kurzProfil } from "./zustand";
import { amTag, berlinJetzt, leseWort, mehrzahl, tagPlus, tagWort, webAdresse, zeitWort } from "./formate";

/** Farbe nur als kleiner Punkt; Rot nur, wo etwas abgelaufen oder gesperrt ist. */
export const GRUPPE_PUNKT: Record<DialerGruppe, string> = {
  rueckruf: "warn", neu: "voll", angebot: "gruen", abgelaufen: "rot", geplatzt: "warn-ring", interesse: "gruen-ring", nicht_erreicht: "still",
  pruefung: "gruen-ring", eingereicht: "warn", termin: "gruen", schriftlich: "still", kunde: "gruen", abgelehnt: "still", falsche_nummer: "rot", gesperrt: "rot",
};
export const gruppenTitel = (g: DialerGruppe): string => DIALER_GRUPPEN.find((x) => x.key === g)?.titel ?? g;

export function Abschnitt({ titel, id, neben, children }: { titel: string; id: string; neben?: ReactNode; children: ReactNode }) {
  return (
    <section className="cga-abschnitt" data-cga={id}>
      <header><h3>{titel}</h3>{neben}</header>
      {children}
    </section>
  );
}

// ── Kopf: Stand, Name, Firma, Website ────────────────────────────────────────
export function LeadKopf({ zeile, lead, kopfRef, onGeaendert }: { zeile: DialerZeile; lead: DialerLead | null; kopfRef: React.RefObject<HTMLHeadingElement>; onGeaendert: () => void }) {
  return (
    <header className="cga-lead-kopf" data-cga="lead-kopf">
      <span className="cga-auge"><i className={`cga-punkt ${GRUPPE_PUNKT[zeile.gruppe]}`} aria-hidden="true" />{gruppenTitel(zeile.gruppe)}{zeile.ruht ? " · ruht" : ""}{zeile.temperatur === "heiss" ? " · heiß" : zeile.temperatur === "warm" ? " · warm" : ""}</span>
      <p className="cga-stand" data-cga="stand" data-volltext>{zeile.stand}{!zeile.dran && zeile.wiederAm ? ` · ${zeile.wiederAm}` : ""}</p>
      <h2 ref={kopfRef} tabIndex={-1}>{titelVon(zeile)}</h2>
      {zeile.name && zeile.firma && zeile.firma !== zeile.name && <p className="cga-firma">{zeile.firma}</p>}
      {/* Der Platz ist von Anfang an da: Kommt die Zeile nach, rutscht darunter nichts. */}
      {(!lead || kurzProfil(lead).length > 0) && <p className="cga-kurz" data-cga="kurz">{lead ? kurzProfil(lead).map((t, i, l) => <span key={i} className="cga-stueck">{t}{i < l.length - 1 ? " · " : ""}</span>) : "\u00a0"}</p>}
      <Website zeile={zeile} lead={lead} onGeaendert={onGeaendert} />
    </header>
  );
}

/** Mail, Eingang, Zuständigkeit — unter der Anruf-Karte, damit „Anrufen“ auch am Handy ohne Rollen zu sehen ist. */
export function LeadDaten({ zeile, lead }: { zeile: DialerZeile; lead: DialerLead | null }) {
  const jetzt = Date.now();
  const heute = berlinJetzt(jetzt).tag;
  const daten = [
    lead?.email ? <a key="m" href={`mailto:${lead.email}`} className="cga-text sacht">{lead.email}</a> : null,
    <span key="e">Eingang {zeitWort(zeile.eingangAm, jetzt)}</span>,
    zeile.zustaendig ? <span key="z">Zuständig: {zeile.zustaendig}</span> : null,
    lead?.nachfass?.laeuft ? <span key="n">Nachfass-Mail {lead.nachfass.naechsteAm ? `geht ${amTag(berlinJetzt(Date.parse(lead.nachfass.naechsteAm)).tag, heute)} raus` : "läuft"}</span> : null,
    lead?.officeLink ? (lead.officeLink.startsWith("/") ? <Link key="o" href={lead.officeLink} className="cga-text sacht">Karte im Office</Link> : null) : null,
  ].filter(Boolean);
  return <div className="cga-daten" data-cga="daten">{daten}</div>;
}

function Website({ zeile, lead, onGeaendert }: { zeile: DialerZeile; lead: DialerLead | null; onGeaendert: () => void }) {
  // Eine Adresse der Stufe „unbekannt“ (z. B. Mail-Domain ohne Postfach) ist nie der Knopf — sie steht nur unter „Auch möglich“.
  const beste = lead ? lead.website ?? lead.websites[0] ?? null : zeile.website;
  const w = beste && beste.stufe !== "unbekannt" ? beste : null;
  const ziel = webAdresse(w?.url);
  const google = webAdresse(lead?.suche?.google);
  const linkedin = webAdresse(lead?.suche?.linkedin);
  const [feld, setFeld] = useState(false);
  const [adresse, setAdresse] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [meldung, setMeldung] = useState<{ gut: boolean; text: string } | null>(null);
  const melden = async (aktion: "stimmt" | "falsch" | "eintragen", url: string | null) => {
    setLaeuft(true); setMeldung(null);
    const j = await senden(`${DIENST}/lead/${zeile.key}/website`, { aktion, ...(url ? { url } : {}) });
    setLaeuft(false);
    setMeldung({ gut: j.ok, text: j.ok ? j.meldung || (aktion === "falsch" ? "Weg damit." : "Gemerkt.") : j.error || "Das ließ sich nicht speichern." });
    if (j.ok) { setFeld(false); setAdresse(""); onGeaendert(); }
  };
  const andere = (lead?.websites ?? []).filter((x) => x.host !== w?.host).slice(0, 3);
  const sicher = w?.stufe === "bestaetigt";
  const eingabe = webAdresse(adresse);
  return (
    <div className="cga-website" data-cga="website" data-stufe={ziel ? w?.stufe : "unbekannt"}>
      <div className="cga-reihe">
        {ziel && w ? (
          <a className="cga-knopf" href={ziel} target="_blank" rel="noopener noreferrer" title={w.grund} data-cga="website-knopf">
            {sicher && <ZeichenHaken size={14} />}{sicher ? w.host : `Vermutlich ${w.host}`}<span aria-hidden="true">↗</span>
          </a>
        ) : google ? (
          <a className="cga-knopf" href={google} target="_blank" rel="noopener noreferrer" data-cga="website-knopf">Bei Google suchen<span aria-hidden="true">↗</span></a>
        ) : <span className="cga-leise">{lead ? "Website noch nicht bekannt" : "Website lädt …"}</span>}
        {ziel && google && <a className="cga-text sacht" href={google} target="_blank" rel="noopener noreferrer">Google</a>}
        {linkedin && <a className="cga-text sacht" href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>}
        {lead && <button type="button" className="cga-text sacht" aria-expanded={feld} onClick={() => setFeld((v) => !v)}>{sicher ? "Ändern" : "Adresse eintragen"}</button>}
      </div>
      {ziel && w && !sicher && lead && (
        <p className="cga-website-grund">{w.grund}. Stimmt sie?
          <button type="button" className="cga-text" disabled={laeuft} onClick={() => void melden("stimmt", ziel)}>Ja</button>
          <button type="button" className="cga-text" disabled={laeuft} onClick={() => void melden("falsch", ziel)}>Nein</button></p>
      )}
      {ziel && w && sicher && <p className="cga-website-grund">{w.grund}.</p>}
      {andere.length > 0 && (
        <p className="cga-website-grund">Auch möglich: {andere.map((x) => { const u = webAdresse(x.url); return u ? <a key={x.host} className="cga-text sacht" href={u} target="_blank" rel="noopener noreferrer" title={x.grund}>{x.host}</a> : null; })}</p>
      )}
      {feld && (
        <form className="cga-reihe" onSubmit={(e) => { e.preventDefault(); if (eingabe) void melden("eintragen", eingabe); }}>
          <input type="text" inputMode="url" autoCapitalize="none" autoCorrect="off" value={adresse} onChange={(e) => setAdresse(e.target.value)} placeholder="firma.de" aria-label="Website des Leads" />
          <button type="submit" className="cga-knopf" disabled={!eingabe || laeuft}>{laeuft ? "Speichert …" : "Eintragen"}</button>
        </form>
      )}
      {meldung && <p className={meldung.gut ? "cga-leise" : "cga-fehler"} role={meldung.gut ? "status" : "alert"}>{meldung.text}</p>}
    </div>
  );
}

// ── Angebote ─────────────────────────────────────────────────────────────────
export function Angebote({ lead, amApparat, onGeaendert }: { lead: DialerLead; /** Er ist gerade am Telefon. */ amApparat: boolean; onGeaendert: () => void }) {
  if (!lead.angebote.length) return null;
  return (
    <Abschnitt titel={lead.angebote.length === 1 ? "Angebot" : "Angebote"} id="angebot">
      {lead.angebote.map((a) => <Angebot key={a.id} a={a} amApparat={amApparat} onGeaendert={onGeaendert} />)}
    </Abschnitt>
  );
}
const ANGEBOT_STAND: Record<DialerAngebot["status"], { text: string; punkt: string }> = {
  offen: { text: "Draußen", punkt: "gruen" }, eingereicht: { text: "Unterschrieben, wartet auf deine Annahme", punkt: "warn" },
  angenommen: { text: "Angenommen", punkt: "gruen" }, abgelaufen: { text: "Abgelaufen", punkt: "rot" },
};
/** „gültig bis Do 24.12. (noch 3 Tage)“ bzw. „galt bis Do 17.12.“ — der Termindruck in einer Zeile. */
export function gueltigWort(a: Pick<DialerAngebot, "status" | "gueltigBis" | "tage">, heute: string): string {
  if (!a.gueltigBis || a.status === "angenommen" || a.status === "eingereicht") return "";
  const t = a.tage;
  if (a.status === "abgelaufen" || (t !== null && t < 0)) return `galt bis ${tagWort(a.gueltigBis, heute)}${t !== null && t < -1 ? ` (vor\u00a0${-t}\u00a0Tagen)` : ""}`;
  return `gültig bis ${tagWort(a.gueltigBis, heute)}${t !== null && t > 1 ? ` (noch\u00a0${t}\u00a0Tage)` : ""}`;
}

function Angebot({ a, amApparat, onGeaendert }: { a: DialerAngebot; amApparat: boolean; onGeaendert: () => void }) {
  const jetzt = Date.now();
  const heute = berlinJetzt(jetzt).tag;
  const [form, setForm] = useState<"verlaengern" | "nachfass" | null>(null);
  const [tag, setTag] = useState(tagPlus(heute, 7));
  const [laeuft, setLaeuft] = useState(false);
  const [meldung, setMeldung] = useState<{ gut: boolean; text: string } | null>(null);
  const [vorschau, setVorschau] = useState<{ an: string; betreff: string; text: string } | null>(null);
  const st = ANGEBOT_STAND[a.status];
  const link = a.link && /^(\/|https?:\/\/)/i.test(a.link) ? a.link : null;
  // Ein offenes Angebot ruht, solange er am Telefon ist: Jede Änderung daran hieße für ihn „Bitte neu laden“ — womöglich mitten in der
  // Unterschrift. Ein abgelaufenes kann er nicht unterschreiben; das darf Justin im Gespräch verlängern.
  const ruht = amApparat && a.status === "offen";
  const verlaengerbar = !ruht && (a.status === "offen" || a.status === "abgelaufen");

  const verlaengern = async (bis: string) => {
    setLaeuft(true); setMeldung(null);
    const j = await senden(`/chef/global-lage/angebot/${a.id}/gueltigkeit`, { gueltigBis: bis });
    setLaeuft(false);
    setMeldung({ gut: j.ok, text: j.ok ? j.meldung || `Gilt jetzt bis ${tagWort(bis, heute)}` : j.error || "Das ließ sich nicht speichern." });
    if (j.ok) { setForm(null); onGeaendert(); }
  };
  // Erst lesen, dann ablegen: Die Vorschau kommt vom Server, damit hier genau der Text steht, der im Entwurf landet.
  useEffect(() => {
    if (form !== "nachfass" || vorschau) return;
    let weg = false;
    void holen<{ an: string; betreff: string; text: string }>(`/chef/global-lage/angebot/${a.id}/nachfassen`).then((r) => {
      if (weg) return;
      if (r.ok) setVorschau(r.daten); else { setMeldung({ gut: false, text: r.error }); setForm(null); }
    });
    return () => { weg = true; };
  }, [form, vorschau, a.id]);
  const ablegen = async () => {
    setLaeuft(true); setMeldung(null);
    const j = await senden(`/chef/global-lage/angebot/${a.id}/nachfassen`);
    setLaeuft(false);
    setMeldung({ gut: j.ok, text: j.ok ? j.meldung || "Liegt als Entwurf in js@fiaon.com." : j.error || "Der Entwurf ließ sich nicht anlegen." });
    if (j.ok) { setForm(null); onGeaendert(); }
  };
  const g = a.geoeffnet;
  const teile = [
    !g || g.besuche === 0 ? "Noch nicht geöffnet" : `${g.besuche}× geöffnet${g.zuletzt ? `, zuletzt ${zeitWort(g.zuletzt, jetzt)}` : ""}`,
    g?.besuche && g.lesezeitSek ? `${leseWort(g.lesezeitSek)} gelesen` : "",
    a.erstelltAm ? `erstellt ${zeitWort(a.erstelltAm, jetzt)}` : "",
  ].filter(Boolean);
  return (
    <article className="cga-angebot">
      <div className="cga-angebot-text">
        <b><i className={`cga-punkt ${st.punkt}`} aria-hidden="true" />{st.text}{gueltigWort(a, heute) && <span> · {gueltigWort(a, heute)}</span>}</b>
        <small>{teile.map((t, i) => <span key={t} className="cga-stueck">{t}{i < teile.length - 1 ? " ·" : ""} </span>)}</small>
      </div>
      <div className="cga-reihe">
        {link && <a className="cga-knopf" href={link} target="_blank" rel="noopener noreferrer" title="Deine Ansicht. Zählt nicht als Besuch des Kunden.">Öffnen<span aria-hidden="true">↗</span></a>}
        {verlaengerbar && <button type="button" className="cga-knopf" aria-expanded={form === "verlaengern"} onClick={() => setForm(form === "verlaengern" ? null : "verlaengern")} data-cga="verlaengern">Verlängern</button>}
        {verlaengerbar && <button type="button" className="cga-text sacht" aria-expanded={form === "nachfass"} onClick={() => setForm(form === "nachfass" ? null : "nachfass")}>Nachfass-Mail</button>}
        {ruht && <span className="cga-leise">Ändern geht nach dem Gespräch.</span>}
        {a.status === "eingereicht" && <Link className="cga-knopf" href={`/chef/s/global-auftraege?reiter=angebote&angebot=${encodeURIComponent(a.ref)}`}>Prüfen und annehmen</Link>}
      </div>
      {form === "verlaengern" && (
        <div className="cga-angebot-form">
          <div className="cga-chips">
            {[3, 7, 14].map((n) => <button key={n} type="button" className="cga-chip" disabled={laeuft} onClick={() => void verlaengern(tagPlus(heute, n))}>{mehrzahl(n, "Tag", "Tage")}, bis {tagWort(tagPlus(heute, n), heute)}</button>)}
          </div>
          <div className="cga-rueckruf-frei">
            <label>Oder bis<input type="date" value={tag} min={heute} max={tagPlus(heute, LAGE_GUELTIGKEIT_MAX_TAGE)} onChange={(e) => setTag(e.target.value)} /></label>
            <button type="button" className="cga-knopf" disabled={laeuft || !tag} onClick={() => void verlaengern(tag)}>{laeuft ? "Speichert …" : "Nehmen"}</button>
          </div>
        </div>
      )}
      {form === "nachfass" && (
        <div className="cga-angebot-form">
          {!vorschau ? <p className="cga-leise">Lädt die Vorschau …</p> : (
            <>
              <p className="cga-leise">An {vorschau.an} · {vorschau.betreff}</p>
              <p className="cga-langtext" data-volltext>{vorschau.text}</p>
              <button type="button" className="cga-knopf" disabled={laeuft} onClick={() => void ablegen()}>{laeuft ? "Legt ab …" : "Als Entwurf in Gmail"}</button>
            </>
          )}
        </div>
      )}
      {meldung && <p className={meldung.gut ? "cga-leise" : "cga-fehler"} role={meldung.gut ? "status" : "alert"}>{meldung.text}</p>}
    </article>
  );
}

// ── Was bisher war ───────────────────────────────────────────────────────────
const ZUERST = 6;
export function Verlauf({ eintraege }: { eintraege: DialerEreignis[] }) {
  const [alle, setAlle] = useState(false);
  const jetzt = Date.now();
  const sichtbar = alle ? eintraege : eintraege.slice(0, ZUERST);
  return (
    <Abschnitt titel="Was bisher war" id="verlauf">
      {eintraege.length === 0 ? <p className="cga-leise">Noch nichts. Du bist der Erste, der anruft.</p> : (
        <ol className="cga-zeitleiste">
          {sichtbar.map((e, i) => <Eintrag key={`${e.am}-${i}`} e={e} jetzt={jetzt} />)}
        </ol>
      )}
      {eintraege.length > ZUERST && <button type="button" className="cga-text" onClick={() => setAlle((v) => !v)}>{alle ? "Weniger zeigen" : `Alle ${eintraege.length} zeigen`}</button>}
    </Abschnitt>
  );
}
function Eintrag({ e, jetzt }: { e: DialerEreignis; jetzt: number }) {
  // Protokolle und lange Texte klappen auf — sonst schiebt ein Gespräch alles andere aus dem Bild.
  const lang = !!e.text && (e.art === "gespraech" || e.text.length > 160);
  const kopf = <><b>{e.titel}</b>{e.von && <span className="cga-von">{e.von}</span>}</>;
  return (
    <li className={e.art}>
      <i className="cga-punkt" aria-hidden="true" />
      <div>
        {lang ? (
          <details><summary>{kopf}</summary><p className="cga-langtext" data-volltext>{e.text}</p></details>
        ) : <>{<p className="cga-zeitleiste-kopf">{kopf}</p>}{e.text && <p className="cga-langtext" data-volltext>{e.text}</p>}</>}
      </div>
      <time dateTime={e.am}>{zeitWort(e.am, jetzt)}</time>
    </li>
  );
}

// ── Antworten aus dem Formular und Lead-Check ────────────────────────────────
export function Antworten({ lead }: { lead: DialerLead }) {
  if (!lead.antworten.length && !lead.wunschzeit && !lead.erzaehlt) return null;
  return (
    <Abschnitt titel="Was er uns gesagt hat" id="antworten">
      {lead.erzaehlt && <p className="cga-langtext" data-volltext>{lead.erzaehlt}</p>}
      <dl className="cga-antworten">
        {lead.wunschzeit && <div><dt>Erreichbar</dt><dd>{lead.wunschzeit}</dd></div>}
        {lead.antworten.map((a, i) => <div key={`${i}-${a.frage}`}><dt>{a.frage}</dt><dd>{a.antwort}</dd></div>)}
      </dl>
    </Abschnitt>
  );
}
export function LeadCheck({ lead }: { lead: DialerLead }) {
  const c = lead.check;
  if (!c || (!c.firma && !c.person && !c.auffaellig.length)) return null;
  return (
    <Abschnitt titel="Lead-Check" id="check">
      {c.firma && <p className="cga-langtext" data-volltext>{c.firma}</p>}
      {c.person && <p className="cga-langtext" data-volltext>{c.person}</p>}
      {c.auffaellig.length > 0 && <ul className="cga-auffaellig">{c.auffaellig.map((x, i) => <li key={i}><i className="cga-punkt warn" aria-hidden="true" />{x}</li>)}</ul>}
    </Abschnitt>
  );
}

/** Springt beim Lead-Wechsel an den Anfang des Blatts (dort steht auch „wartet auf dich“) und gibt der Überschrift den Fokus — dann ruft Enter an, statt den alten Knopf zu drücken. */
export function useAnfang(key: string | null, wurzel: React.RefObject<HTMLElement>, kopf: React.RefObject<HTMLHeadingElement>) {
  const erster = useRef(true);
  useEffect(() => {
    const beimOeffnen = erster.current;
    erster.current = false;
    if (!key || beimOeffnen) return;
    // scrollIntoView statt window.scrollTo: Je nach Hülle rollt nicht das Fenster, sondern ein Kasten darin.
    if ((wurzel.current?.getBoundingClientRect().top ?? 0) < 0) wurzel.current?.scrollIntoView({ block: "start", behavior: "auto" });
    kopf.current?.focus({ preventScroll: true });
  }, [key, wurzel, kopf]);
}
