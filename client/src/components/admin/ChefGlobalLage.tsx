// ═══════════════════════════════════════════════════════════════════════════
// CHEFBÜRO › GLOBAL-LAGE — die Startseite des Chefbüros (E-508, 12.11.2026)
//
// Justin: „Ich brauche eine Zusammenfassung der heutigen Woche, am besten jeden Tag — wie ein Live-Feed. Ich möchte
//          immer die wichtigsten Infos wissen: Welchen Auftragswert haben wir draußen, bei wem warten wir, was wurde
//          gesprochen, wie viel brauchen wir, um unsere monatlichen Fixkosten zu decken, was sind die nächsten
//          Schritte pro Mandant? … seriös, Kanzlei-Stil mit guten Animationen … ich will über die Plattform ALLES
//          managen.“
//
// Aufbau von oben nach unten: Auftragswert (die EINE Navy-Fläche) · Fixkosten · Feed der Woche neben „Wir warten auf“,
// den nächsten Gesprächen und den Partner-Aufgaben · der nächste Schritt je Mandant mit Knöpfen · News aus amtlichen
// Quellen mit dem EZB-Kurs EUR/USD (eigene Antwort GET /chef/global-news, shared/fiaon-chef-news.ts).
// Eine Antwort vom Server (GET /chef/global-lage), leise nachgeladen alle 60 Sekunden; gerechnet wird in
// shared/fiaon-chef-global-lage.ts. Kein Knopf hier sendet eine Mail, bucht Geld oder stellt eine Rechnung.
// Gestaltung: chef-global-lage.css (.cgl-), hell auf dem ruhigen Standbild, Serife nur für Überschriften und Zahlen.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { API, Geruest, Fehlermeldung, Hochzaehler, useDaten, ruhig } from "./chef-teile";
import {
  FEED_ART_NAME, FEED_WOCHE_ZAEHLT, LAGE_NOTIZ_MAX, LAGE_WIEDERVORLAGE_TEXT_MAX, tagKurz, tagPlus, tageZwischen,
  type FeedArt, type FeedEintrag, type FeedTag, type LageAntwort, type LageFixkosten, type LageAuftragswert,
  type LagePhase, type LageWartet, type LagePartnerBlock, type LageTermin,
} from "@shared/fiaon-chef-global-lage";
import { whatsappZiel } from "@shared/fiaon-angebot-whatsapp";
import { NEWS_THEMA_NAME, NEWS_THEMEN, NEWS_KI_DECKEL_MAX_USD, type NewsAntwort, type NewsMeldung, type NewsThema, type KursStand, type NewsEinstellungen } from "@shared/fiaon-chef-news";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "@/pages/agent/rundgaenge";
import "@/styles/office-rundgang.css";
import "@/styles/chef-global-lage.css";

type Mandant = LageAntwort["mandanten"][number];
const NACHLADEN_MS = 60_000;

// ── Formate ──────────────────────────────────────────────────────────────────
/** Geld ohne Nachkommastellen, wenn es glatte Euro sind („2.799 €“, „1.234,50 €“). */
const geld = (cents: number) => `${(cents / 100).toLocaleString("de-DE", { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 })} €`;
const mehrzahl = (n: number, eins: string, viele: string) => `${n.toLocaleString("de-DE")} ${n === 1 ? eins : viele}`;
const uhrzeit = (iso: string) => new Date(iso).toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
const langerTag = (tag: string) => new Date(`${tag}T12:00:00Z`).toLocaleDateString("de-DE", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" });
/** „seit 3 Tagen“ aus einem Zeitpunkt oder Tag. */
function seitText(wann: string | null, heute: string): string {
  if (!wann) return "—";
  const tag = wann.length > 10 ? new Date(wann).toLocaleDateString("en-CA", { timeZone: "Europe/Berlin" }) : wann;
  const d = tageZwischen(tag, heute);
  return d <= 0 ? "heute" : d === 1 ? "gestern" : `${d} Tagen`;
}
/** „bis 19.11. (in 7 Tagen)“ */
function bisText(bis: string | null, heute: string): string {
  if (!bis) return "—";
  const d = tageZwischen(heute, bis);
  return `${tagKurz(bis)}${d === 0 ? " · heute" : d === 1 ? " · morgen" : d > 1 ? ` · in ${d} Tagen` : ` · seit ${-d} ${d === -1 ? "Tag" : "Tagen"}`}`;
}

async function senden(pfad: string, body?: unknown): Promise<{ ok: boolean; meldung?: string; error?: string; [k: string]: unknown }> {
  try {
    const r = await fetch(`${API}${pfad}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j?.ok) return { ok: false, error: j?.error || (r.status === 403 ? "Dafür reicht deine Stufe nicht." : `Fehler ${r.status}`) };
    return j;
  } catch { return { ok: false, error: "Keine Verbindung zum Server — nichts gespeichert." }; }
}

// E-540: „pruefen“ — der Kunde hat mit Prüfvorbehalt unterschrieben, wir nehmen an oder lehnen ab.
/** E-550: eine eingereichte Anfrage (Prüfung vor dem Auftrag) — das Angebot ist offen, aber der Kunde wartet auf uns. */
const ANFRAGE_PHASE = "Zur Prüfung eingereicht";
const PHASE_NAME: Record<LagePhase, string> = { angebot: "Angebot offen", abgelaufen: "Angebot abgelaufen", zahlung: "Angenommen · Zahlung offen", arbeit: "Mandat läuft", fertig: "Abgeschlossen", pruefen: "Unterschrieben · bitte prüfen" };
const WOCHE_WORT: Partial<Record<FeedArt, [string, string]>> = {
  anfrage: ["Anfrage", "Anfragen"], gespraech: ["Gespräch", "Gespräche"], angebot: ["Angebot angelegt", "Angebote angelegt"],
  gelesen: ["Angebot gelesen", "Angebote gelesen"], annahme: ["Annahme", "Annahmen"], zahlung: ["Zahlung", "Zahlungen"], unterlage: ["Unterlage", "Unterlagen"],
};

/** Ein Abschnitt mit Augenzeile, Titel und einer Haarlinie — überall derselbe Kopf. */
function Abschnitt({ id, auge, titel, zahl, rechts, children, klasse = "" }: { id: string; auge: string; titel: string; zahl?: number | string; rechts?: ReactNode; children: ReactNode; klasse?: string }) {
  return (
    <section className={`cgl-abschnitt ${klasse}`} id={`cgl-${id}`} data-cgl={id}>
      <header className="cgl-abschnitt-kopf">
        <div>
          <span className="cgl-auge">{auge}</span>
          <h2>{titel}{zahl !== undefined && <em>{zahl}</em>}</h2>
        </div>
        {rechts}
      </header>
      {children}
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 1 · AUFTRAGSWERT — die eine Navy-Fläche
// ═══════════════════════════════════════════════════════════════════════════
function Auftragswert({ a }: { a: LageAuftragswert }) {
  const spalten: { titel: string; anzahl: string; z1: [string, number]; z2: [string, number]; summe?: number; hinweis?: string }[] = [
    { titel: "Wartet auf Annahme", anzahl: mehrzahl(a.offen.anzahl, "Angebot", "Angebote"), z1: ["Start-Betrag", a.offen.startCents], z2: ["Erfolgshonorar", a.offen.erfolgCents], summe: a.offen.startCents + a.offen.erfolgCents },
    { titel: "Zahlung offen", anzahl: mehrzahl(a.angenommen.anzahl, "Mandant", "Mandanten"), z1: ["Start-Betrag", a.angenommen.startCents], z2: ["Erfolgshonorar", a.angenommen.erfolgCents], summe: a.angenommen.startCents + a.angenommen.erfolgCents },
    {
      titel: "Mandat läuft", anzahl: mehrzahl(a.bezahlt.anzahl, "Mandant", "Mandanten"), z1: ["Start bezahlt", a.bezahlt.startCents], z2: ["Honorar offen", a.bezahlt.erfolgCents],
      hinweis: a.bezahlt.erfolgGestelltCents > 0 ? `davon ${geld(a.bezahlt.erfolgGestelltCents)} schon in Rechnung gestellt` : undefined,
    },
  ];
  return (
    <section className="cgl-wert" data-cgl="auftragswert" aria-label="Auftragswert draußen">
      <div className="cgl-wert-kopf">
        <span className="cgl-auge hell">Auftragswert draußen</span>
        <p className="cgl-wert-zahl"><Hochzaehler ziel={a.draussenCents} formatieren={geld} /></p>
        <p className="cgl-wert-satz">
          Alles, was noch nicht bezahlt ist. Davon schon zugesagt: <b>{geld(a.zugesagtCents)}</b>.
          {a.nachErgebnis > 0 && <> Dazu {mehrzahl(a.nachErgebnis, "Mandant", "Mandanten")} mit Honorar nach Ergebnis.</>}
        </p>
      </div>
      <div className="cgl-wert-spalten">
        {spalten.map((s) => (
          <div key={s.titel} className="cgl-wert-spalte">
            <span className="cgl-auge hell">{s.titel}</span>
            <b>{s.anzahl}</b>
            <dl>
              <div><dt>{s.z1[0]}</dt><dd>{geld(s.z1[1])}</dd></div>
              <div><dt>{s.z2[0]}</dt><dd>{geld(s.z2[1])}</dd></div>
              {s.summe !== undefined && <div className="summe"><dt>zusammen</dt><dd>{geld(s.summe)}</dd></div>}
            </dl>
            {s.hinweis && <small>{s.hinweis}</small>}
          </div>
        ))}
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 2 · FIXKOSTEN — eine ruhige Anzeige
// ═══════════════════════════════════════════════════════════════════════════
function Fixkosten({ f, heute, darfSetzen, neu }: { f: LageFixkosten; heute: string; darfSetzen: boolean; neu: () => void }) {
  const [offen, setOffen] = useState(false);
  const [wert, setWert] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  // Der Balken wächst einmal von 0 auf seinen Wert — danach steht er.
  const [gezeichnet, setGezeichnet] = useState(ruhig());
  useEffect(() => { const t = window.setTimeout(() => setGezeichnet(true), 120); return () => window.clearTimeout(t); }, []);
  const monat = new Date(`${heute}T12:00:00Z`).toLocaleDateString("de-DE", { timeZone: "UTC", month: "long" });
  const deckung = Math.min(100, f.deckungProzent ?? 0);
  const mit = Math.min(100, f.mitZugesagtProzent ?? 0);
  const speichern = async () => {
    setLaeuft(true); setFehler(null);
    const j = await senden("/chef/global-lage/fixkosten", { betrag: wert });
    setLaeuft(false);
    if (!j.ok) { setFehler(j.error || "Nicht gespeichert."); return; }
    setOffen(false); neu();
  };
  const stand = f.stand === "gedeckt" ? "Der Monat ist gedeckt."
    : f.stand === "zugesagt" ? `Es fehlen noch ${geld(f.fehltCents)}. Die Zusagen decken das, sobald sie bezahlt sind.`
    : `Es fehlen noch ${geld(f.fehltCents)}.${f.abschluesseNoetig ? ` Das sind etwa ${mehrzahl(f.abschluesseNoetig, "Abschluss", "Abschlüsse")} zum Schnitt der offenen Angebote.` : ""}`;
  return (
    <section className="cgl-fix" data-cgl="fixkosten" aria-label="Deckung der Fixkosten">
      <header>
        <span className="cgl-auge">Fixkosten im {monat}</span>
        {darfSetzen && !offen && <button type="button" className="cgl-link" onClick={() => { setWert((f.fixCents / 100).toLocaleString("de-DE")); setOffen(true); }} data-cgl="fixkosten-aendern">Ändern</button>}
      </header>
      {offen ? (
        <form className="cgl-fix-form" onSubmit={(e) => { e.preventDefault(); void speichern(); }}>
          <label htmlFor="cgl-fixwert">Fixkosten je Monat in Euro</label>
          <div>
            <input id="cgl-fixwert" inputMode="decimal" autoFocus value={wert} onChange={(e) => setWert(e.target.value)} placeholder="19.000" />
            <button type="submit" className="cgl-knopf voll" disabled={laeuft}>{laeuft ? "Speichert …" : "Speichern"}</button>
            <button type="button" className="cgl-knopf" onClick={() => setOffen(false)}>Abbrechen</button>
          </div>
          {fehler && <p className="cgl-fehler" role="alert">{fehler}</p>}
        </form>
      ) : (
        <p className="cgl-fix-zahl">
          <b>{f.deckungProzent ?? 0} %</b>
          <span>von {geld(f.fixCents)} gedeckt{f.vorgabe ? " (Startwert — bitte prüfen)" : ""}</span>
        </p>
      )}
      <div className="cgl-balken" role="img" aria-label={`${f.deckungProzent ?? 0} Prozent gedeckt, mit Zusagen ${f.mitZugesagtProzent ?? 0} Prozent; ${f.monatVorbeiProzent} Prozent des Monats sind vorbei`}>
        <i className="zugesagt" style={{ width: `${gezeichnet ? mit : 0}%` }} />
        <i className="gedeckt" style={{ width: `${gezeichnet ? deckung : 0}%` }} />
        <u style={{ left: `${Math.min(100, f.monatVorbeiProzent)}%` }} title={`${f.monatVorbeiProzent} % des Monats sind vorbei`} />
      </div>
      <p className="cgl-fix-stand">{stand}</p>
      <dl className="cgl-fix-liste">
        <div><dt>Eingegangen im {monat}</dt><dd>{geld(f.monatCents)}</dd></div>
        <div><dt>davon FIAON Global</dt><dd>{geld(f.globalMonatCents)}</dd></div>
        <div><dt>Zugesagt, noch nicht bezahlt</dt><dd>{geld(f.zugesagtCents)}</dd></div>
      </dl>
      <small className="cgl-fix-fuss">Der Strich zeigt, wie viel vom Monat vorbei ist ({f.monatVorbeiProzent} %).</small>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 3 · WIR WARTEN AUF
// ═══════════════════════════════════════════════════════════════════════════
const WARTET_ART: Record<LageWartet["art"], string> = { kunde: "Kunde", amt: "Behörde", partner: "Partner", wiedervorlage: "Wiedervorlage" };

function WartetZeile({ w, heute, erledigen, zuMandant }: { w: LageWartet; heute: string; erledigen?: (id: number) => void; zuMandant?: (schluessel: string) => void }) {
  return (
    <li className={`cgl-wartet-zeile${w.ueberfaellig ? " rot" : ""}`}>
      <span className={`cgl-punkt ${w.art}`} aria-hidden="true" />
      <div className="cgl-wartet-wer">
        {w.mandant && zuMandant ? <button type="button" className="cgl-name" onClick={() => zuMandant(w.mandant!)}>{w.wer}</button>
          : w.ziel ? <Link href={w.ziel} className="cgl-name">{w.wer}</Link> : <span className="cgl-name">{w.wer}</span>}
        <span>{w.worauf}</span>
      </div>
      <dl>
        <div><dt>{WARTET_ART[w.art]} · seit</dt><dd>{seitText(w.seit, heute)}</dd></div>
        <div><dt>bis</dt><dd className={w.ueberfaellig ? "rot" : ""}>{bisText(w.bis, heute)}</dd></div>
      </dl>
      {w.notizId != null && erledigen && <button type="button" className="cgl-knopf klein" onClick={() => erledigen(w.notizId!)}>Erledigt</button>}
    </li>
  );
}

function Wartet({ liste, heute, neu, zuMandant }: { liste: LageWartet[]; heute: string; neu: () => void; zuMandant: (s: string) => void }) {
  const [fehler, setFehler] = useState<string | null>(null);
  const erledigen = async (id: number) => {
    const j = await senden(`/chef/global-lage/wiedervorlage/${id}/erledigt`);
    if (!j.ok) setFehler(j.error || "Nicht gespeichert."); else { setFehler(null); neu(); }
  };
  return (
    <Abschnitt id="wartet" auge="Bei wem warten wir" titel="Wir warten auf" zahl={liste.length}>
      {fehler && <p className="cgl-fehler" role="alert">{fehler}</p>}
      {liste.length === 0 ? <p className="cgl-leer">Gerade wartet niemand auf niemanden.</p> : (
        <ul className="cgl-wartet">{liste.map((w) => <WartetZeile key={w.schluessel} w={w} heute={heute} erledigen={erledigen} zuMandant={zuMandant} />)}</ul>
      )}
    </Abschnitt>
  );
}

function Termine({ liste, heute }: { liste: LageTermin[]; heute: string }) {
  if (!liste.length) return null;
  return (
    <Abschnitt id="termine" auge="Die nächsten zehn Tage" titel="Gespräche" zahl={liste.length}
               rechts={<Link href="/chef/global-kunden" className="cgl-link">Ergebnis eintragen</Link>}>
      <ul className="cgl-termine">
        {liste.map((t) => {
          const d = tageZwischen(heute, t.tag);
          return (
            <li key={t.id}>
              <time dateTime={`${t.tag}T${t.uhr}`}><b>{d === 0 ? "Heute" : d === 1 ? "Morgen" : tagKurz(t.tag)}</b>{t.uhr}</time>
              <div><span className="cgl-name">{t.name}</span><span>{[t.mit ? `mit ${t.mit}` : "", t.thema ?? ""].filter(Boolean).join(" · ") || "Gespräch"}</span></div>
            </li>
          );
        })}
      </ul>
    </Abschnitt>
  );
}

function Partner({ p, heute }: { p: LagePartnerBlock; heute: string }) {
  if (!p.gesamt) return null;
  return (
    <Abschnitt id="partner" auge="Partner und Behörden" titel="Aufgaben fällig" zahl={p.gesamt}
               rechts={<Link href="/chef/s/geschaeftspartner?reiter=partner" className="cgl-link">Alle im Partner-CRM</Link>}>
      {p.ueberfaellig > 0 && <p className="cgl-hinweis">{mehrzahl(p.ueberfaellig, "Aufgabe ist", "Aufgaben sind")} überfällig — die jüngsten stehen oben.</p>}
      <ul className="cgl-wartet schmal">{p.liste.map((w) => <WartetZeile key={w.schluessel} w={w} heute={heute} />)}</ul>
    </Abschnitt>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 4 · DER FEED DER WOCHE
// ═══════════════════════════════════════════════════════════════════════════
const TAG_ZEILEN = 9;

function FeedZeile({ e, neu }: { e: FeedEintrag; neu: boolean }) {
  const [auf, setAuf] = useState(false);
  const lang = (e.text?.length ?? 0) > 150;
  return (
    <li className={`cgl-feed-zeile ${e.art}${e.laut ? "" : " leise"}${neu ? " neu" : ""}`}>
      <time>{e.uhr}</time>
      <span className="cgl-feed-punkt" aria-hidden="true" />
      <div className="cgl-feed-inhalt">
        <p className="cgl-feed-kopf">
          <span className="cgl-feed-art">{FEED_ART_NAME[e.art]}</span>
          <span className="cgl-name">{e.wer}</span>
          <span className="cgl-feed-titel">{e.titel}</span>
          {e.betragCents != null && e.betragCents > 0 && <b className="cgl-feed-betrag">{geld(e.betragCents)}</b>}
        </p>
        {e.text && (
          <p className={`cgl-feed-text${auf || !lang ? " auf" : ""}`} onClick={lang ? () => setAuf((v) => !v) : undefined} title={lang ? (auf ? "Kürzer" : "Ganzer Text") : undefined} data-volltext>
            {e.text}
          </p>
        )}
      </div>
      {e.ziel && <Link href={e.ziel} className="cgl-feed-ziel" aria-label={`Öffnen: ${e.wer}`}>Öffnen</Link>}
    </li>
  );
}

function FeedTagBlock({ t, alles, neueIds }: { t: FeedTag; alles: boolean; neueIds: Set<string> }) {
  const [ganz, setGanz] = useState(false);
  const liste = alles ? t.eintraege : t.eintraege.filter((e) => e.laut);
  const sichtbar = ganz ? liste : liste.slice(0, TAG_ZEILEN);
  const leise = t.eintraege.length - t.eintraege.filter((e) => e.laut).length;
  return (
    <div className="cgl-feed-tag" data-cgl-tag={t.tag}>
      <header>
        <h3>{t.name}</h3>
        <span>{liste.length === 0 ? "nichts" : mehrzahl(liste.length, "Eintrag", "Einträge")}{!alles && leise > 0 ? ` · ${leise} leise ausgeblendet` : ""}</span>
      </header>
      {liste.length === 0 ? <p className="cgl-leer">{t.eintraege.length ? "Nur leise Einträge (Mails, Änderungen) — unter „Alles“ sichtbar." : "An diesem Tag ist nichts passiert."}</p> : (
        <ol className="cgl-feed-liste">{sichtbar.map((e) => <FeedZeile key={e.id} e={e} neu={neueIds.has(e.id)} />)}</ol>
      )}
      {liste.length > TAG_ZEILEN && (
        <button type="button" className="cgl-link mehr" onClick={() => setGanz((v) => !v)}>{ganz ? "Weniger zeigen" : `Alle ${liste.length} zeigen`}</button>
      )}
    </div>
  );
}

function Feed({ l, setWoche, neueIds, neu }: { l: LageAntwort; setWoche: (w: string | null) => void; neueIds: Set<string>; neu: () => void }) {
  const [alles, setAlles] = useState<boolean>(() => { try { return window.localStorage.getItem("cgl-feed-alles") === "1"; } catch { return false; } });
  const umschalten = (v: boolean) => { setAlles(v); try { window.localStorage.setItem("cgl-feed-alles", v ? "1" : "0"); } catch { /* egal */ } };
  const [notizAuf, setNotizAuf] = useState(false);
  const w = l.woche;
  const zahlen = FEED_WOCHE_ZAEHLT.filter((a) => (w.zahlen[a] ?? 0) > 0);
  return (
    <Abschnitt id="feed" auge={w.istDieseWoche ? "Diese Woche · lädt jede Minute nach" : "Rückblick"} titel={w.name} klasse="cgl-feed"
               rechts={(
                 <div className="cgl-feed-nav" role="group" aria-label="Woche wählen">
                   <button type="button" className="cgl-knopf klein" onClick={() => setWoche(w.vorher)} data-cgl="woche-davor">‹ Woche davor</button>
                   {!w.istDieseWoche && <button type="button" className="cgl-knopf klein" onClick={() => setWoche(w.nachher)}>Woche danach ›</button>}
                   {!w.istDieseWoche && <button type="button" className="cgl-knopf klein voll" onClick={() => setWoche(null)}>Diese Woche</button>}
                 </div>
               )}>
      <div className="cgl-feed-leiste">
        <ul className="cgl-feed-zahlen" aria-label="Die Woche in Zahlen">
          {zahlen.length === 0 ? <li>Noch nichts in dieser Woche.</li> : zahlen.map((a) => (
            <li key={a}><b>{a === "zahlung" ? geld(w.zahlungCents) : w.zahlen[a]}</b>{a === "zahlung" ? "eingegangen" : WOCHE_WORT[a]![(w.zahlen[a] ?? 0) === 1 ? 0 : 1]}</li>
          ))}
        </ul>
        <div className="cgl-feed-wahl">
          <div className="cgl-schalter" role="group" aria-label="Was der Feed zeigt">
            <button type="button" aria-pressed={!alles} className={!alles ? "an" : ""} onClick={() => umschalten(false)}>Wichtiges</button>
            <button type="button" aria-pressed={alles} className={alles ? "an" : ""} onClick={() => umschalten(true)}>Alles</button>
          </div>
          <button type="button" className="cgl-knopf klein" onClick={() => setNotizAuf((v) => !v)} data-cgl="notiz-frei">{notizAuf ? "Schließen" : "Notiz festhalten"}</button>
        </div>
      </div>
      {notizAuf && <NotizForm bezugArt="frei" bezugId="" name="Allgemein" heute={l.heute} fertig={() => { setNotizAuf(false); neu(); }} abbrechen={() => setNotizAuf(false)} />}
      {w.tage.map((t) => <FeedTagBlock key={t.tag} t={t} alles={alles} neueIds={neueIds} />)}
    </Abschnitt>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 5 · DER NÄCHSTE SCHRITT JE MANDANT
// ═══════════════════════════════════════════════════════════════════════════
function NotizForm({ bezugArt, bezugId, name, heute, fertig, abbrechen }: { bezugArt: string; bezugId: string; name: string; heute: string; fertig: (meldung: string) => void; abbrechen: () => void }) {
  const [text, setText] = useState("");
  const [am, setAm] = useState("");
  const [stichwort, setStichwort] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const speichern = async () => {
    setLaeuft(true); setFehler(null);
    const j = await senden("/chef/global-lage/notiz", { bezugArt, bezugId, art: "gespraech", text, wiedervorlageAm: am || null, wiedervorlageText: stichwort || null });
    setLaeuft(false);
    if (!j.ok) { setFehler(j.error || "Nicht gespeichert."); return; }
    fertig(String(j.meldung || "Gespeichert."));
  };
  return (
    <form className="cgl-form" onSubmit={(e) => { e.preventDefault(); void speichern(); }} data-cgl="notiz-form">
      <label>
        <span>Was wurde gesprochen? <i>{name}</i></span>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={LAGE_NOTIZ_MAX} autoFocus placeholder="Kurz in eigenen Worten — steht danach im Feed und an der Karte." />
      </label>
      <div className="cgl-form-zeile">
        <label>
          <span>Wiedervorlage am</span>
          <input type="date" value={am} min={heute} onChange={(e) => setAm(e.target.value)} />
        </label>
        <label className="breit">
          <span>Stichwort dazu</span>
          <input type="text" value={stichwort} maxLength={LAGE_WIEDERVORLAGE_TEXT_MAX} onChange={(e) => setStichwort(e.target.value)} placeholder="z. B. anrufen, Angebot besprechen" disabled={!am} />
        </label>
      </div>
      <div className="cgl-form-fuss">
        <div className="cgl-schnell" aria-label="Schnellwahl Wiedervorlage">
          {[1, 3, 7].map((n) => <button key={n} type="button" onClick={() => setAm(tagPlus(heute, n))}>{n === 1 ? "morgen" : `in ${n} Tagen`}</button>)}
        </div>
        <button type="button" className="cgl-knopf" onClick={abbrechen}>Abbrechen</button>
        <button type="submit" className="cgl-knopf voll" disabled={laeuft || (!text.trim() && !am)}>{laeuft ? "Speichert …" : "Festhalten"}</button>
      </div>
      {fehler && <p className="cgl-fehler" role="alert">{fehler}</p>}
    </form>
  );
}

function VerlaengernForm({ m, heute, fertig, abbrechen }: { m: Mandant; heute: string; fertig: (meldung: string) => void; abbrechen: () => void }) {
  const basis = m.gueltigBis && m.gueltigBis > heute ? m.gueltigBis : heute;
  const [bis, setBis] = useState(tagPlus(basis, 7));
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const speichern = async () => {
    setLaeuft(true); setFehler(null);
    const j = await senden(`/chef/global-lage/angebot/${m.angebotId}/gueltigkeit`, { gueltigBis: bis });
    setLaeuft(false);
    if (!j.ok) { setFehler(j.error || "Nicht gespeichert."); return; }
    fertig(String(j.meldung || "Verlängert."));
  };
  return (
    <form className="cgl-form" onSubmit={(e) => { e.preventDefault(); void speichern(); }} data-cgl="verlaengern-form">
      <div className="cgl-form-zeile">
        <label>
          <span>Neu gültig bis <i>bisher {tagKurz(m.gueltigBis)}</i></span>
          <input type="date" value={bis} min={heute} max={tagPlus(heute, 60)} onChange={(e) => setBis(e.target.value)} autoFocus />
        </label>
      </div>
      <p className="cgl-form-hinweis">Ändert nur das Datum — kein Preis, kein Text, keine Mail an den Kunden.</p>
      <div className="cgl-form-fuss">
        <div className="cgl-schnell" aria-label="Schnellwahl">
          {[7, 14].map((n) => <button key={n} type="button" onClick={() => setBis(tagPlus(heute, n))}>{n} Tage ab heute</button>)}
        </div>
        <button type="button" className="cgl-knopf" onClick={abbrechen}>Abbrechen</button>
        <button type="submit" className="cgl-knopf voll" disabled={laeuft}>{laeuft ? "Speichert …" : "Verlängern"}</button>
      </div>
      {fehler && <p className="cgl-fehler" role="alert">{fehler}</p>}
    </form>
  );
}

/** Nachfassen: erst die Vorschau lesen, dann als ENTWURF in js@ ablegen. Gesendet wird hier nie. */
function NachfassForm({ m, fertig, abbrechen }: { m: Mandant; fertig: (meldung: string) => void; abbrechen: () => void }) {
  const [v, setV] = useState<{ an: string; betreff: string; text: string; artName: string; postfach: string } | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [laeuft, setLaeuft] = useState(false);
  useEffect(() => {
    let weg = false;
    fetch(`${API}/chef/global-lage/angebot/${m.angebotId}/nachfassen`, { credentials: "include" })
      .then(async (r) => { const j = await r.json().catch(() => null); if (weg) return; if (r.ok && j?.ok) setV(j); else setFehler(j?.error || "Die Vorschau ließ sich nicht laden."); })
      .catch(() => { if (!weg) setFehler("Keine Verbindung zum Server."); });
    return () => { weg = true; };
  }, [m.angebotId]);
  const ablegen = async () => {
    setLaeuft(true); setFehler(null);
    const j = await senden(`/chef/global-lage/angebot/${m.angebotId}/nachfassen`);
    setLaeuft(false);
    if (!j.ok) { setFehler(j.error || "Der Entwurf ließ sich nicht anlegen."); return; }
    fertig(String(j.meldung || "Der Entwurf liegt in js@."));
  };
  return (
    <div className="cgl-form" data-cgl="nachfass-form">
      {!v && !fehler && <p className="cgl-form-hinweis">Lädt die Vorschau …</p>}
      {v && (
        <>
          <dl className="cgl-mail">
            <div><dt>Entwurf</dt><dd>{v.artName}</dd></div>
            <div><dt>An</dt><dd>{v.an}</dd></div>
            <div><dt>Betreff</dt><dd>{v.betreff}</dd></div>
          </dl>
          <pre className="cgl-mail-text" data-volltext>{v.text}</pre>
          <p className="cgl-form-hinweis">Der Entwurf landet mit deiner Signatur in {v.postfach} unter „Entwürfe“. Gesendet wird nichts — du liest, passt an und sendest selbst.</p>
        </>
      )}
      {fehler && <p className="cgl-fehler" role="alert">{fehler}</p>}
      <div className="cgl-form-fuss">
        <span className="cgl-schnell" />
        <button type="button" className="cgl-knopf" onClick={abbrechen}>Abbrechen</button>
        <button type="button" className="cgl-knopf voll" disabled={!v || laeuft} onClick={() => void ablegen()}>{laeuft ? "Legt ab …" : "Als Entwurf in js@ ablegen"}</button>
      </div>
    </div>
  );
}

/**
 * Per WhatsApp (E-615): den fertigen Text lesen und ändern, dann öffnet der Knopf Justins eigenes WhatsApp mit dem Chat des Kunden.
 * Ein echter Link (kein window.open nach dem Warten) — sonst hält der Browser das Fenster für Werbung und blockt es.
 */
function WhatsappForm({ m, fertig, abbrechen }: { m: Mandant; fertig: (meldung: string) => void; abbrechen: () => void }) {
  const [v, setV] = useState<{ name: string; nummer: string | null; nummerText: string | null; text: string } | null>(null);
  const [text, setText] = useState("");
  const [fehler, setFehler] = useState<string | null>(null);
  useEffect(() => {
    let weg = false;
    fetch(`${API}/chef/global-lage/angebot/${m.angebotId}/whatsapp`, { credentials: "include" })
      .then(async (r) => { const j = await r.json().catch(() => null); if (weg) return; if (r.ok && j?.ok) { setV(j); setText(String(j.text)); } else setFehler(j?.error || "Der Text ließ sich nicht laden."); })
      .catch(() => { if (!weg) setFehler("Keine Verbindung zum Server."); });
    return () => { weg = true; };
  }, [m.angebotId]);
  const geoeffnet = async () => {
    const j = await senden(`/chef/global-lage/angebot/${m.angebotId}/whatsapp`);
    // Der Chat ist da schon offen — ein Fehler beim Vermerk ändert daran nichts, er wird nur gesagt.
    fertig(j.ok ? String(j.meldung) : "WhatsApp ist geöffnet. Der Vermerk am Angebot ließ sich nicht speichern.");
  };
  return (
    <div className="cgl-form" data-cgl="whatsapp-form">
      {!v && !fehler && <p className="cgl-form-hinweis">Lädt den Text …</p>}
      {v && (
        <>
          <dl className="cgl-mail"><div><dt>An</dt><dd>{v.name}{v.nummerText ? ` · ${v.nummerText}` : ""}</dd></div></dl>
          <label className="cgl-wa-feld"><span>Deine Nachricht<i>du kannst alles ändern</i></span>
            <textarea rows={14} value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          <p className="cgl-form-hinweis">{v.nummer ? "Der Knopf öffnet dein eigenes WhatsApp mit seinem Chat. Senden tippst du dort selbst." : "Am Angebot steht keine Nummer. WhatsApp fragt dich gleich, an wen die Nachricht gehen soll."}</p>
        </>
      )}
      {fehler && <p className="cgl-fehler" role="alert">{fehler}</p>}
      <div className="cgl-form-fuss">
        <span className="cgl-schnell" />
        <button type="button" className="cgl-knopf" onClick={abbrechen}>Abbrechen</button>
        {v && text.trim() !== "" && <a className="cgl-knopf voll" data-cgl="whatsapp-oeffnen" href={whatsappZiel(v.nummer, text.trim())} target="_blank" rel="noopener noreferrer" onClick={() => void geoeffnet()}>In WhatsApp öffnen</a>}
      </div>
    </div>
  );
}

/** E-568: auch die Startseite „Heute“ (ChefHeute) öffnet diese Karte — dieselben Knöpfe, dieselben Wege. */
export function MandantKarte({ m, heute, darfVerlaengern, neu, markiert }: { m: Mandant; heute: string; darfVerlaengern: boolean; neu: () => void; markiert: boolean }) {
  const [form, setForm] = useState<"notiz" | "verlaengern" | "nachfass" | "whatsapp" | null>(null);
  const [meldung, setMeldung] = useState<string | null>(null);
  const [kopiert, setKopiert] = useState(false);
  const w = m.wert;
  const [bezugArt, bezugId] = m.schluessel.split(":") as [string, string];
  const kopieren = async () => {
    if (!m.link) return;
    try { await navigator.clipboard.writeText(m.link); }
    catch {
      const t = document.createElement("textarea"); t.value = m.link; t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch { /* egal */ } t.remove();
    }
    setKopiert(true); window.setTimeout(() => setKopiert(false), 2200);
  };
  const fertig = (text: string) => { setForm(null); setMeldung(text); neu(); };
  const geldZeile = [
    w.startCents > 0 ? `Start ${geld(w.startCents)}${w.startBezahlt ? " · bezahlt" : w.startOffenCents < w.startCents ? ` · offen ${geld(w.startOffenCents)}` : ""}` : "",
    w.erfolgNachErgebnis ? "Erfolgshonorar nach Ergebnis" : w.erfolgCents > 0 ? `Erfolgshonorar ${geld(w.erfolgCents)}${w.erfolgStand === "bezahlt" ? " · bezahlt" : w.erfolgStand === "gestellt" ? " · Rechnung gestellt" : ""}` : "",
  ].filter(Boolean);
  const letzte = m.notizen[0];
  return (
    <article className={`cgl-karte ${m.schritt.ton}${m.schritt.ueberfaellig ? " rot" : ""}${markiert ? " markiert" : ""}`} id={`cgl-m-${m.schluessel.replace(/[^A-Za-z0-9-]/g, "-")}`} data-cgl-mandant={m.schluessel}>
      <header>
        <span className={`cgl-punkt ${m.schritt.ton}`} aria-hidden="true" />
        <h3>{m.name}</h3>
        {/* E-550: eine eingereichte Anfrage (Prüfung vor dem Auftrag) heißt so — wir sind dran, nicht der Kunde. */}
        <span className="cgl-phase">{m.anfrageWartet ? ANFRAGE_PHASE : PHASE_NAME[m.phase]}{m.phase === "angebot" && m.gueltigBis && !m.anfrageWartet ? ` · bis ${tagKurz(m.gueltigBis)}` : ""}{m.phase === "pruefen" && m.schritt.bis ? ` · bindend bis ${tagKurz(m.schritt.bis)}` : ""}</span>
      </header>
      <p className="cgl-schritt">{m.schritt.schritt}</p>
      <p className="cgl-warum">{m.schritt.warum}</p>
      {geldZeile.length > 0 && <p className="cgl-geld">{geldZeile.join(" · ")}</p>}
      {letzte && (
        <blockquote className="cgl-notiz" data-volltext>
          <span>{letzte.text || (letzte.wiedervorlageAm ? `Wiedervorlage ${tagKurz(letzte.wiedervorlageAm)}${letzte.wiedervorlageText ? `: ${letzte.wiedervorlageText}` : ""}` : "")}</span>
          <cite>{tagKurz(letzte.tag)}{letzte.von ? ` · ${letzte.von}` : ""}{letzte.text && letzte.wiedervorlageAm && !letzte.erledigt ? ` · Wiedervorlage ${tagKurz(letzte.wiedervorlageAm)}` : ""}</cite>
        </blockquote>
      )}
      {meldung && <p className="cgl-ok" role="status">{meldung}</p>}
      <div className="cgl-knoepfe">
        {m.nachfass && <button type="button" className="cgl-knopf haupt" aria-expanded={form === "nachfass"} onClick={() => setForm(form === "nachfass" ? null : "nachfass")}>Nachfassen</button>}
        {/* E-615: derselbe Kreis wie „Nachfassen“ — nur der Inhaber, nur solange das Angebot offen oder gerade abgelaufen ist. */}
        {m.nachfass && <button type="button" className="cgl-knopf" data-cgl="whatsapp" aria-expanded={form === "whatsapp"} onClick={() => setForm(form === "whatsapp" ? null : "whatsapp")}>Per WhatsApp</button>}
        {m.link && <a className="cgl-knopf" href={m.link} target="_blank" rel="noopener noreferrer">Angebot ansehen</a>}
        {m.link && <button type="button" className="cgl-knopf" onClick={() => void kopieren()}>{kopiert ? "Kopiert" : "Link kopieren"}</button>}
        {m.kannVerlaengern && darfVerlaengern && <button type="button" className="cgl-knopf" aria-expanded={form === "verlaengern"} onClick={() => setForm(form === "verlaengern" ? null : "verlaengern")}>Verlängern</button>}
        <button type="button" className="cgl-knopf" aria-expanded={form === "notiz"} onClick={() => setForm(form === "notiz" ? null : "notiz")}>Notiz &amp; Wiedervorlage</button>
        {m.ziele.akte && <Link href={m.ziele.akte} className="cgl-knopf">Akte &amp; Unterlagen</Link>}
        {/* E-540: Bei einem unterschriebenen Auftrag in Prüfung sagt der Knopf den einen nächsten Schritt — „Auftrag annehmen“ und
            „Ablehnen“ stehen im Angebot (Global-Aufträge › Individualangebote). */}
        {!m.ziele.akte && m.ziele.angebot && <Link href={m.ziele.angebot} className="cgl-knopf" data-cgl={m.phase === "pruefen" ? "pruefen" : m.anfrageWartet ? "anfrage" : undefined}>{m.phase === "pruefen" ? "Annehmen oder ablehnen" : m.anfrageWartet ? "Freigeben oder ablehnen" : "Angebot verwalten"}</Link>}
      </div>
      {form === "notiz" && <NotizForm bezugArt={bezugArt} bezugId={bezugId} name={m.name} heute={heute} fertig={fertig} abbrechen={() => setForm(null)} />}
      {form === "verlaengern" && <VerlaengernForm m={m} heute={heute} fertig={fertig} abbrechen={() => setForm(null)} />}
      {form === "nachfass" && <NachfassForm m={m} fertig={fertig} abbrechen={() => setForm(null)} />}
      {form === "whatsapp" && <WhatsappForm m={m} fertig={fertig} abbrechen={() => setForm(null)} />}
      {m.meilensteinOffen && m.ziele.angebot && (
        <p className="cgl-meilenstein">
          <b>Achtung, Rechnung:</b> {m.meilensteinKnopf ? `Der Knopf „${m.meilensteinKnopf}“` : "Der Meilenstein-Knopf"} im Angebot stellt sofort die Rechnung
          für das Erfolgshonorar ({geld(w.erfolgCents)}) — nur mit Justins Wort. <Link href={m.ziele.angebot}>Zum Knopf im Angebot</Link>
        </p>
      )}
    </article>
  );
}

function Mandanten({ l, neu, markiert }: { l: LageAntwort; neu: () => void; markiert: string | null }) {
  const uns = l.mandanten.filter((m) => m.schritt.ton === "uns");
  const wartet = l.mandanten.filter((m) => m.schritt.ton === "kunde" || m.schritt.ton === "amt");
  const ruhe = l.mandanten.filter((m) => m.schritt.ton === "ruhe");
  const darfVerlaengern = l.stufe !== "leitung";
  const gruppe = (titel: string, satz: string, liste: Mandant[], schluessel: string) => liste.length > 0 && (
    <div className="cgl-gruppe" data-cgl-gruppe={schluessel}>
      <header><h3>{titel}<em>{liste.length}</em></h3><span>{satz}</span></header>
      <div className="cgl-karten">{liste.map((m) => <MandantKarte key={m.schluessel} m={m} heute={l.heute} darfVerlaengern={darfVerlaengern} neu={neu} markiert={markiert === m.schluessel} />)}</div>
    </div>
  );
  return (
    <Abschnitt id="mandanten" auge="Jeder Mandant, ein Schritt" titel="Nächster Schritt je Mandant" zahl={l.mandanten.length}
               rechts={<Link href="/chef/global-kunden" className="cgl-link">Alle Akten</Link>}>
      {l.mandanten.length === 0 && <p className="cgl-leer">Noch kein Angebot und keine Akte.</p>}
      {gruppe("Wir sind dran", "Nachfassen, verlängern, Neues ansehen.", uns, "uns")}
      {gruppe("Wartet", "Der Kunde oder eine Behörde ist am Zug.", wartet, "wartet")}
      {gruppe("Ruhig", "Nichts offen.", ruhe, "ruhe")}
    </Abschnitt>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 6 · NEWS — amtliche Meldungen mit deutscher Kurzfassung, dazu der EZB-Kurs EUR/USD
// ═══════════════════════════════════════════════════════════════════════════
const NEWS_NACHLADEN_MS = 10 * 60_000;
const zahlDe = (n: number, stellen: number) => n.toLocaleString("de-DE", { minimumFractionDigits: stellen, maximumFractionDigits: stellen });

/** Der Verlauf als feine Linie — selbst gezeichnet, ohne Bibliothek. */
function KursLinie({ k }: { k: KursStand }) {
  const w = 280; const h = 64; const v = k.verlauf;
  if (v.length < 2) return null;
  const min = Math.min(...v.map((x) => x.kurs)); const max = Math.max(...v.map((x) => x.kurs)); const spanne = max - min || 1;
  const punkt = (x: { kurs: number }, i: number) => `${((i / (v.length - 1)) * w).toFixed(1)},${(h - 6 - ((x.kurs - min) / spanne) * (h - 12)).toFixed(1)}`;
  const linie = v.map(punkt).join(" ");
  const [lx, ly] = punkt(v[v.length - 1], v.length - 1).split(",");
  return (
    <svg className="cgl-kurs-linie" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label={`Verlauf EUR/USD seit ${tagKurz(v[0].tag)}: von ${zahlDe(v[0].kurs, 4)} auf ${zahlDe(k.kurs, 4)}`}>
      <polyline points={`0,${h} ${linie} ${w},${h}`} className="flaeche" />
      <polyline points={linie} className="strich" />
      <circle cx={lx} cy={ly} r="3" className="punkt" />
    </svg>
  );
}

function Kurs({ k }: { k: KursStand | null }) {
  if (!k) return <aside className="cgl-kurs leer"><span className="cgl-auge">EUR / USD</span><p className="cgl-leer">Der Kurs kommt mit dem nächsten Abruf.</p></aside>;
  const d = k.veraenderungProzent;
  const seit30 = k.vor30 ? Math.round(((k.kurs - k.vor30.kurs) / k.vor30.kurs) * 10_000) / 100 : null;
  const vz = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : "±"}${zahlDe(Math.abs(n), 2)} %`;
  return (
    <aside className="cgl-kurs" data-cgl="kurs" aria-label="EZB-Referenzkurs Euro zu US-Dollar">
      <span className="cgl-auge">EUR / USD · EZB-Referenzkurs</span>
      <p className="cgl-kurs-zahl">{zahlDe(k.kurs, 4)}</p>
      <p className="cgl-kurs-satz">1 € = {zahlDe(k.kurs, 4)} US-$ · Stand {tagKurz(k.tag)}</p>
      <KursLinie k={k} />
      <dl>
        {d != null && <div><dt>zum Vortag</dt><dd>{vz(d)}</dd></div>}
        {seit30 != null && <div><dt>in 30 Tagen</dt><dd>{vz(seit30)}</dd></div>}
        <div><dt>100.000 US-$</dt><dd>≈ {geld(Math.round(100_000 / k.kurs) * 100)}</dd></div>
      </dl>
      <small>Quelle: Europäische Zentralbank. Ein Richtwert, kein Kurs für eine Rechnung.</small>
    </aside>
  );
}

function NewsZeile({ m, darf, ausblenden }: { m: NewsMeldung; darf: boolean; ausblenden: (id: number) => void }) {
  return (
    <li className={`cgl-news-zeile${m.relevanz === 3 ? " wichtig" : ""}`}>
      <p className="cgl-news-kopf">
        <time>{tagKurz(m.tag)}</time>
        <span>{m.quelleName}</span>
        <span className="cgl-feed-art">{NEWS_THEMA_NAME[m.thema]}</span>
        {m.relevanz === 3 && <em>betrifft Mandanten direkt</em>}
      </p>
      <h4><a href={m.link} target="_blank" rel="noopener noreferrer" lang={m.sprache}>{m.titel}</a></h4>
      {m.kurz ? <p className="cgl-news-kurz">{m.kurz}</p> : m.text ? <p className="cgl-news-kurz original" lang={m.sprache}>{m.text}</p> : null}
      {m.bedeutung && <p className="cgl-news-bedeutung"><b>Für unsere Mandanten</b>{m.bedeutung}</p>}
      <p className="cgl-news-fuss">
        <a href={m.link} target="_blank" rel="noopener noreferrer" className="cgl-link">Zur Quelle</a>
        {!m.kurz && <span>Original — die deutsche Kurzfassung folgt.</span>}
        {darf && <button type="button" className="cgl-link leise" onClick={() => ausblenden(m.id)}>Ausblenden</button>}
      </p>
    </li>
  );
}

function News() {
  const { daten, laedt, fehler, neu } = useDaten<NewsAntwort>("/chef/global-news", [], NEWS_NACHLADEN_MS);
  const [thema, setThema] = useState<NewsThema | "alle">("alle");
  const [meldung, setMeldung] = useState<{ gut: boolean; text: string } | null>(null);
  const [laeuft, setLaeuft] = useState(false);
  const abrufen = async () => {
    setLaeuft(true); setMeldung(null);
    const j = await senden("/chef/global-news/abrufen");
    setLaeuft(false);
    setMeldung(j.ok ? { gut: true, text: `Abgerufen: ${j.meldung}` } : { gut: false, text: j.error || "Der Abruf hat nicht geklappt." });
    if (j.ok) neu();
  };
  const ausblenden = async (id: number) => {
    const j = await senden(`/chef/global-news/${id}/ausblenden`);
    if (!j.ok) setMeldung({ gut: false, text: j.error || "Nicht gespeichert." }); else neu();
  };
  const liste = (daten?.meldungen ?? []).filter((m) => thema === "alle" || m.thema === thema);
  const zahl = (t: NewsThema) => (daten?.meldungen ?? []).filter((m) => m.thema === t).length;
  return (
    <Abschnitt id="news" auge="Amtliche Quellen · mit Link und Datum" titel="News" zahl={daten?.meldungen.length}
               rechts={daten && (
                 <div className="cgl-news-kopfrechts">
                   <span className="cgl-stand">{daten.abrufAm ? `Abgerufen ${new Date(daten.abrufAm).toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })} Uhr` : "Noch nicht abgerufen"}</span>
                   {daten.darfSteuern && <button type="button" className="cgl-knopf klein" onClick={() => void abrufen()} disabled={laeuft} data-cgl="news-abrufen">{laeuft ? "Ruft ab …" : "Jetzt abrufen"}</button>}
                 </div>
               )}>
      {laedt && !daten && <Geruest zeilen={4} />}
      {fehler && !daten && <Fehlermeldung text={fehler} erneut={neu} />}
      {meldung && <p className={meldung.gut ? "cgl-ok" : "cgl-fehler"} role="status">{meldung.text}</p>}
      {daten && (
        <div className="cgl-news">
          <Kurs k={daten.kurs} />
          <div className="cgl-news-liste">
            <div className="cgl-news-filter" role="group" aria-label="Thema wählen">
              <button type="button" aria-pressed={thema === "alle"} className={thema === "alle" ? "an" : ""} onClick={() => setThema("alle")}>Alle<em>{daten.meldungen.length}</em></button>
              {NEWS_THEMEN.filter((t) => zahl(t) > 0).map((t) => (
                <button key={t} type="button" aria-pressed={thema === t} className={thema === t ? "an" : ""} onClick={() => setThema(t)}>{NEWS_THEMA_NAME[t]}<em>{zahl(t)}</em></button>
              ))}
            </div>
            {daten.ki.ohneKurzfassung > 0 && !daten.ki.an && daten.ki.grund && (
              <p className="cgl-hinweis">{mehrzahl(daten.ki.ohneKurzfassung, "Meldung steht", "Meldungen stehen")} noch im Original: {daten.ki.grund}</p>
            )}
            {liste.length === 0 ? (
              <p className="cgl-leer">{daten.meldungen.length ? "Zu diesem Thema gibt es gerade nichts." : "Noch keine Meldungen — der erste Abruf läuft wenige Minuten nach dem Start von selbst."}</p>
            ) : (
              <ul>{liste.map((m) => <NewsZeile key={m.id} m={m} darf={daten.darfSteuern} ausblenden={ausblenden} />)}</ul>
            )}
            <p className="cgl-news-quellen">Quellen: {daten.quellen.map((q) => q.name).join(" · ")}. Nichts davon geht an Kunden.</p>
          </div>
        </div>
      )}
    </Abschnitt>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 7 · STEUERUNG — was diese Seite einstellt, und wo der Rest steht (E-508 Scheibe 4)
// ═══════════════════════════════════════════════════════════════════════════
/** Wo man für FIAON Global was einstellt — jede Zeile führt an die Stelle, an der es heute bedienbar ist. */
const STEUER_WEGE: { titel: string; satz: string; ziel: string }[] = [
  // E-611 (21.12.2026): Justins Anrufseite — ganz oben, weil /chef hier landet.
  { titel: "Leads anrufen", satz: "Neue Leads, Angebote, Rückrufe. Der Reihe nach, mit einem Klick.", ziel: "/chef/s/global-anrufen" },
  { titel: "Angebote", satz: "Anlegen, zurückziehen, Meilensteine, Unterlagen zum Angebot.", ziel: "/chef/s/global-auftraege?reiter=angebote" },
  { titel: "Akten der Mandanten", satz: "Fahrplan, Dokumente, Nachrichten, Fristen, Zugang zum Portal.", ziel: "/chef/global-kunden" },
  // E-526 (17.11.2026): Gründungsbögen — gemeinsam gründen, jeder Gesellschafter unterschreibt selbst.
  { titel: "Gründungsbögen", satz: "Mehrere Gesellschafter gründen gemeinsam — anlegen, Angaben und Unterschriften je Person.", ziel: "/chef/s/gruendungsboegen" },
  { titel: "Gespräche und Kalender", satz: "Wer die Gespräche führt, wie viele am Tag, Vertretung.", ziel: "/chef/global-regeln" },
  { titel: "Anfragen und Lead-Mails", satz: "Dossier an dich, Willkommens- und Nachfass-Mails, KI-Hintergrund.", ziel: "/chef/s/lead-motor" },
  { titel: "Partner und Empfehlungen", satz: "Partner-Akten, Aufgaben, Kooperationen, Provision.", ziel: "/chef/s/geschaeftspartner?reiter=partner" },
  { titel: "Firmen-Radar", satz: "Persönliche Mails an Firmen und Partner — Automatik und Tagesmenge.", ziel: "/chef/s/firmen-radar" },
  { titel: "KI: Schalter und Kasse", satz: "Jeder KI-Schalter, Pause, Deckel und Kosten je Dienst.", ziel: "/chef/s/ki-einstellungen" },
];
/** Ehrlich getrennt von dem, was bedienbar ist: Das geht heute noch nicht per Knopf. */
const STEUER_IM_BAU = [
  "Kapital-Angebot im Chefbüro anlegen und bearbeiten",
  "Unterschrift eines Angebots per Knopf freigeben",
  "Kapitalrahmen-Regler und Team je Angebot einstellen",
  "Meilenstein mit doppelter Rückfrage direkt aus der Lage",
];

function Steuerung({ l, zuFixkosten }: { l: LageAntwort; zuFixkosten: () => void }) {
  const darfSehen = l.stufe !== "leitung"; const darfSetzen = l.stufe === "inhaber";
  const { daten, neu } = useDaten<NewsEinstellungen & { ok: true }>(darfSehen ? "/chef/global-news/einstellungen" : null);
  const [deckel, setDeckel] = useState<string | null>(null);
  const [meldung, setMeldung] = useState<{ gut: boolean; text: string } | null>(null);
  const [laeuft, setLaeuft] = useState(false);
  const setzen = async (body: Record<string, unknown>) => {
    setLaeuft(true); setMeldung(null);
    const j = await senden("/chef/global-news/einstellungen", body);
    setLaeuft(false);
    setMeldung(j.ok ? { gut: true, text: String(j.meldung || "Gespeichert.") } : { gut: false, text: j.error || "Nicht gespeichert." });
    if (j.ok) { setDeckel(null); neu(); }
  };
  return (
    <Abschnitt id="steuerung" auge="Einstellen und weitergehen" titel="Steuerung">
      <div className="cgl-steuerung">
        {darfSehen && (
          <div className="cgl-steuer-karte" data-cgl="steuer-einstellungen">
            <span className="cgl-auge">Diese Seite</span>
            <dl>
              <div>
                <dt>Fixkosten je Monat<small>Maßstab für die Deckung oben.</small></dt>
                <dd>{l.fixkosten ? geld(l.fixkosten.fixCents) : "—"}{darfSetzen && <button type="button" className="cgl-link" onClick={zuFixkosten}>Ändern</button>}</dd>
              </div>
              <div>
                <dt>Deutsche Kurzfassungen der News<small>Schreibt die KI. Aus: Meldungen bleiben im Original.</small></dt>
                <dd>
                  {daten ? (
                    <div className="cgl-schalter" role="group" aria-label="Kurzfassungen an oder aus">
                      <button type="button" aria-pressed={daten.kiAn} className={daten.kiAn ? "an" : ""} disabled={!darfSetzen || laeuft} onClick={() => !daten.kiAn && void setzen({ kiAn: true })}>An</button>
                      <button type="button" aria-pressed={!daten.kiAn} className={!daten.kiAn ? "an" : ""} disabled={!darfSetzen || laeuft} onClick={() => daten.kiAn && void setzen({ kiAn: false })}>Aus</button>
                    </div>
                  ) : "…"}
                </dd>
              </div>
              <div>
                <dt>Tagesdeckel der Kurzfassungen<small>{daten ? `Heute verbraucht: ${zahlDe(daten.kiHeuteUsd, 2)} $.` : "In US-Dollar."}</small></dt>
                <dd>
                  {daten && deckel === null && <>{zahlDe(daten.kiDeckelUsd, 2)} ${darfSetzen && <button type="button" className="cgl-link" onClick={() => setDeckel(zahlDe(daten.kiDeckelUsd, 2))} data-cgl="deckel-aendern">Ändern</button>}</>}
                  {daten && deckel !== null && (
                    <form className="cgl-steuer-form" onSubmit={(e) => { e.preventDefault(); void setzen({ kiDeckelUsd: deckel }); }}>
                      <input inputMode="decimal" value={deckel} onChange={(e) => setDeckel(e.target.value)} aria-label={`Tagesdeckel in Dollar, höchstens ${NEWS_KI_DECKEL_MAX_USD}`} autoFocus />
                      <button type="submit" className="cgl-knopf klein voll" disabled={laeuft}>Speichern</button>
                      <button type="button" className="cgl-knopf klein" onClick={() => setDeckel(null)}>Abbrechen</button>
                    </form>
                  )}
                </dd>
              </div>
            </dl>
            {daten?.kiGrund && daten.kiAn && <p className="cgl-hinweis">Gerade keine neuen Kurzfassungen: {daten.kiGrund}</p>}
            {meldung && <p className={meldung.gut ? "cgl-ok" : "cgl-fehler"} role="status">{meldung.text}</p>}
          </div>
        )}
        <div className="cgl-steuer-wege">
          <span className="cgl-auge">Wo du was einstellst</span>
          <ul>
            {STEUER_WEGE.map((w) => (
              <li key={w.ziel}><Link href={w.ziel}><b>{w.titel}</b><span>{w.satz}</span><i aria-hidden="true">→</i></Link></li>
            ))}
          </ul>
          <p className="cgl-steuer-bau"><b>Noch nicht per Knopf (im Bau):</b> {STEUER_IM_BAU.join(" · ")}.</p>
        </div>
      </div>
    </Abschnitt>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE SEITE
// ═══════════════════════════════════════════════════════════════════════════
export default function ChefGlobalLage() {
  const [woche, setWoche] = useState<string | null>(null);
  const { daten, laedt, fehler, neu, leise } = useDaten<LageAntwort>(`/chef/global-lage${woche ? `?woche=${woche}` : ""}`, [], NACHLADEN_MS);
  const rundgangStart = useRef<(() => void) | null>(null);
  // Was beim leisen Nachladen NEU dazukommt, leuchtet einmal kurz auf — beim ersten Laden und beim Wochenwechsel nichts.
  const bekannt = useRef<{ woche: string; ids: Set<string> } | null>(null);
  const [neueIds, setNeueIds] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!daten) return;
    const ids = new Set(daten.woche.tage.flatMap((t) => t.eintraege.map((e) => e.id)));
    const vorher = bekannt.current;
    if (vorher && vorher.woche === daten.woche.montag) {
      const frisch = new Set(Array.from(ids).filter((id) => !vorher.ids.has(id)));
      if (frisch.size) { setNeueIds(frisch); const t = window.setTimeout(() => setNeueIds(new Set()), 6000); bekannt.current = { woche: daten.woche.montag, ids }; return () => window.clearTimeout(t); }
    }
    bekannt.current = { woche: daten.woche.montag, ids };
  }, [daten]);
  // Von „Wir warten auf“ zur Karte des Mandanten springen (und sie kurz markieren).
  const [markiert, setMarkiert] = useState<string | null>(null);
  const zuMandant = (schluessel: string) => {
    setMarkiert(schluessel);
    const el = document.getElementById(`cgl-m-${schluessel.replace(/[^A-Za-z0-9-]/g, "-")}`);
    el?.scrollIntoView({ behavior: ruhig() ? "auto" : "smooth", block: "center" });
    window.setTimeout(() => setMarkiert((v) => (v === schluessel ? null : v)), 2600);
  };
  const springen = (id: string) => document.getElementById(`cgl-${id}`)?.scrollIntoView({ behavior: ruhig() ? "auto" : "smooth", block: "start" });
  const wege = useMemo(() => daten ? [
    { id: "feed", text: "Feed" }, { id: "wartet", text: `Wir warten auf · ${daten.wartet.length}` },
    { id: "mandanten", text: `Mandanten · ${daten.mandanten.length}` }, ...(daten.termine.length ? [{ id: "termine", text: `Gespräche · ${daten.termine.length}` }] : []),
    { id: "news", text: "News" }, { id: "steuerung", text: "Steuerung" },
  ] : [], [daten]);

  return (
    <div className="cgl">
      <Rundgang raum="chef-global-lage" titel="Global-Lage" schritte={RUNDGAENGE.chefGlobalLage.schritte} knopf="keiner" startRef={rundgangStart} />
      <div className="cgl-blatt">
        <header className="cgl-kopf">
          <div>
            <span className="cgl-auge">Chefbüro · FIAON Global</span>
            <h1>Lage</h1>
            <p>{daten ? langerTag(daten.heute) : " "}</p>
          </div>
          <div className="cgl-kopf-rechts">
            {daten && <span className="cgl-stand" title="Die Seite lädt jede Minute leise nach, solange der Tab offen ist."><i aria-hidden="true" />Stand {uhrzeit(daten.stand)} Uhr</span>}
            <button type="button" className="cgl-link" onClick={() => leise()} data-cgl="aktualisieren">Aktualisieren</button>
            <button type="button" className="cgl-link" onClick={() => rundgangStart.current?.()} data-cgl="rundgang">Rundgang</button>
          </div>
        </header>

        {laedt && !daten && <div className="cgl-laedt"><Geruest zeilen={7} /></div>}
        {fehler && !daten && <div className="cgl-laedt"><Fehlermeldung text={fehler} erneut={neu} /></div>}

        {daten && (
          <>
            {daten.luecken.length > 0 && (
              <p className="cgl-luecke" role="status"><b>Nicht alles ließ sich laden:</b> {daten.luecken.join(", ")}. Die übrigen Angaben stimmen. <button type="button" className="cgl-link" onClick={neu}>Nochmal versuchen</button></p>
            )}
            <nav className="cgl-wege" aria-label="Abschnitte der Lage">
              {wege.map((x) => <button key={x.id} type="button" onClick={() => springen(x.id)}>{x.text}</button>)}
            </nav>
            <div className={`cgl-oben${daten.fixkosten ? "" : " allein"}`}>
              <Auftragswert a={daten.auftragswert} />
              {daten.fixkosten && <Fixkosten f={daten.fixkosten} heute={daten.heute} darfSetzen={daten.stufe === "inhaber"} neu={neu} />}
            </div>
            <div className="cgl-mitte">
              <Feed l={daten} setWoche={setWoche} neueIds={neueIds} neu={neu} />
              <div className="cgl-seite">
                <Wartet liste={daten.wartet} heute={daten.heute} neu={neu} zuMandant={zuMandant} />
                <Termine liste={daten.termine} heute={daten.heute} />
                <Partner p={daten.partner} heute={daten.heute} />
              </div>
            </div>
            <Mandanten l={daten} neu={neu} markiert={markiert} />
            <News />
            <Steuerung l={daten} zuFixkosten={() => { document.querySelector("[data-cgl='fixkosten']")?.scrollIntoView({ behavior: ruhig() ? "auto" : "smooth", block: "center" }); document.querySelector<HTMLButtonElement>("[data-cgl='fixkosten-aendern']")?.click(); }} />
            <footer className="cgl-fuss">
              <span>Hier sendet nichts von allein. Mails gehen nur als Entwurf, Rechnungen nur mit deinem Wort.</span>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
