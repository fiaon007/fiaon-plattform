// ═══════════════════════════════════════════════════════════════════════════
// /agent/tools/recht — Rechtsrechner (23.08.2026, Plan §4/§11)
//
// Löschfrist, Verjährung und Inkassokosten in einem Werkzeug. Die Rechenlogik
// ist aus den öffentlichen Werkzeugen übernommen und angepasst
// (client/src/pages/site/werkzeuge/loeschfrist.tsx, verjaehrung.tsx,
// inkassokosten.tsx) – nicht importiert, damit die Mitarbeiterseite keine
// Website-Bühne zieht. Jedes Ergebnis endet mit dem Satz, den man dem Kunden
// vorlesen kann (Sie-Form). Nichts wird gespeichert.
//
// E-567 (09.12.2026, neues Office): VORHER dunkle Fläche, farbige Schilder (feste Farben im Code), blaue Reiter;
// beim Wechsel des Rechners waren alle Eingaben weg; Buchstaben in einem Betrag zählten still als 0; Kopier-Fehler
// wurden verschluckt; am Handy stand das Ergebnis weit unten ohne Sprung.
// NACHHER (B): Segment für die drei Rechner (die Eingaben bleiben beim Wechsel stehen — ausgeblendet statt abgebaut),
// links die Angaben, rechts das Ergebnis in seiner Spalte (die eine dunkle Stelle: Marke mit Farbpunkt, Datum oder
// Betrag groß und dünn), darunter „So sagst du es dem Kunden“ mit Kopieren und die Grundlage zum Aufklappen.
// Ein falscher Betrag steht als Hinweis am Feld; am Handy springt die Seite EINMAL sanft zum Ergebnis.
// Die Rechnung selbst ist unverändert.
//
// E-567 Prüfrunde (10.12.2026): VORHER sagte der Hinweis bei „89.50“ „zählt als 0“, gerechnet wurde aber mit 8.950 € —
// und am Handy sprang die Seite zum (falschen) Ergebnis, der Hinweis lag außer Sicht; schon die erste getippte Ziffer
// riss die Seite vom Feld weg; ein späteres Ergebnis (andere Art, neues Datum) lag still unter dem Bild; das Datumsfeld
// markierte blau. NACHHER sagt der Hinweis, womit WIRKLICH gerechnet wird, oben im Ergebnis steht dieselbe Warnung mit
// Sprung zum Feld, gesprungen wird erst nach dem Tippen und nie, solange ein Betrag einen Hinweis hat.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { ChevronLeft, Copy, Check } from "lucide-react";
import { AgentShell } from "../shared";
import { useNeueSeite, useMeldung, Seite, Seitenkopf, Karte, zeigeFehler } from "../office-neu/bausteine";
import { ToolsReiter, WahlKarte, Frage, Betrag, Leerstand, markieren, useErgebnisZeigen, useObenBeiWechsel, nachRollen, frageZeigen, KOPIER_FEHLER } from "./tools-teile";

type Tab = "loeschfrist" | "verjaehrung" | "inkasso";
const fmt = (d: Date) => d.toLocaleDateString("de-DE", { day: "2-digit", month: "long", year: "numeric" });
const parse = (s: string) => (/^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(s + "T12:00:00") : null);
const tage = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / 86400000);
const plusMonate = (d: Date, m: number) => { const x = new Date(d); x.setMonth(x.getMonth() + m); return x; };
const jahresende = (d: Date, plusJahre: number) => new Date(d.getFullYear() + plusJahre, 11, 31, 23, 59, 59);
const euro = (n: number) => n.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
const zahl = (s: string) => { const n = parseFloat(String(s).replace(/\./g, "").replace(",", ".")); return isFinite(n) && n >= 0 ? n : 0; };
/** E-567: Hinweis am Feld, wenn ein Betrag so nicht gemeint sein kann (vorher still). Die Rechnung nutzt weiter zahl().
 *  Prüfrunde: Der Hinweis sagt, womit WIRKLICH gerechnet wird — zahl() liest die Zahl am Anfang („89.50“ zählt 8.950 €,
 *  „70,20 EUR“ zählt 70,20 €); „zählt als 0“ steht nur, wenn es wirklich 0 ist. */
const betragHinweis = (s: string): string | null => {
  const t = s.trim();
  if (!t || /^\d+(?:\.\d{3})*(?:,\d+)?$/.test(t)) return null;
  const n = zahl(t);
  if (/^\d+\.\d{1,2}$/.test(t)) return `So zählt es gerade als ${euro(n)}. Meintest du ${t.replace(".", ",")} €? Dann schreib es mit Komma.`;
  if (n === 0) return "So zählt das Feld als 0 € – bitte nur die Zahl eintragen, zum Beispiel 89,00.";
  return `So zählt es gerade als ${euro(n)} – bitte nur die Zahl mit Komma eintragen (ohne €), zum Beispiel 89,00.`;
};
/** Die feste Farbe des alten Schilds → ein kleiner Farbpunkt (rot = überschritten, grün = kurz, gelb = keine Frist, sonst Graphit). */
const punktVon = (farbe: string) => (farbe === "#b91c1c" ? "rot" : farbe === "#047857" ? "gruen" : farbe === "#b45309" ? "warn" : "blau");

export default function AgentRechtPage() { return <AgentShell><RechtInnen /></AgentShell>; }

function RechtInnen() {
  useNeueSeite("Tools");
  const [tab, setTab] = useState<Tab>("loeschfrist");
  return (
    <div className="r-tools" data-fiaon="tools-recht" lang="de">
      <Seite className="r-tools-seite">
        <Seitenkopf auge="Tools · Rechtsrechner" titel="Frist, Verjährung, Kosten."
          unter="Drei Fragen, die am Telefon immer wieder kommen – mit Datum, Betrag und dem Satz, den du dem Kunden vorliest. Richtwerte, keine Rechtsprüfung des Einzelfalls."
          tun={<Link href="/agent/tools" className="r-tools-alle"><ChevronLeft size={16} strokeWidth={1.8} aria-hidden="true" />Alle Tools</Link>} />
        <ToolsReiter aktiv="/agent/tools/recht" />
        <div className="r-tools-segment-zeile">
          <div className="on-segment gross r-tools-segment" role="group" aria-label="Rechner wählen">
            {([["loeschfrist", "Löschfrist"], ["verjaehrung", "Verjährung"], ["inkasso", "Inkassokosten"]] as [Tab, string][]).map(([k, l]) => (
              <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>
            ))}
          </div>
          <p>Deine Eingaben bleiben stehen, wenn du den Rechner wechselst.</p>
        </div>
        {/* E-567: ausgeblendet statt abgebaut — so bleiben die Eingaben jedes Rechners beim Wechsel erhalten. */}
        <div className="r-tools-panel" hidden={tab !== "loeschfrist"}><Loeschfrist /></div>
        <div className="r-tools-panel" hidden={tab !== "verjaehrung"}><Verjaehrung /></div>
        <div className="r-tools-panel" hidden={tab !== "inkasso"}><Inkasso /></div>
      </Seite>
    </div>
  );
}

/** Ein Satz zum Vorlesen oder Kopieren. Klappt Kopieren nicht, steht der Hinweis am Knopf und der Text ist markiert. */
function SatzKarte({ titel, text }: { titel: string; text: string }) {
  const melden = useMeldung();
  const [kopiert, setKopiert] = useState(false);
  const [fehler, setFehler] = useState(false);
  const textRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { setFehler(false); }, [text]);
  return (
    <div className="r-tools-satz">
      <div className="r-tools-satz-kopf"><small>{titel}</small></div>
      <p ref={textRef}>{text}</p>
      <div className="r-tools-satz-fuss">
        {fehler && <span className="on-fehlertext" role="alert">{KOPIER_FEHLER}</span>}
        <button type="button" className={`r-tools-kopier${kopiert ? " kopiert" : ""}`} aria-label={`${titel} – kopieren`}
          onClick={async () => { try { await navigator.clipboard.writeText(text); setFehler(false); setKopiert(true); setTimeout(() => setKopiert(false), 1800); melden(`„${titel}“ kopiert – du kannst es jetzt einfügen.`); } catch { setFehler(true); markieren(textRef.current); melden(KOPIER_FEHLER, "fehler"); } }}>
          {kopiert ? <><Check size={14} aria-hidden="true" /> Kopiert</> : <><Copy size={14} strokeWidth={1.75} aria-hidden="true" /> Kopieren</>}
        </button>
      </div>
    </div>
  );
}
function Satz({ text, grundlage }: { text: string; grundlage: string }) {
  return (
    <>
      <SatzKarte titel="So sagst du es dem Kunden" text={text} />
      <details className="r-tools-grundlage" onToggle={nachRollen}><summary><i aria-hidden="true">›</i>Grundlage</summary><p>{grundlage}</p></details>
    </>
  );
}

// ── Löschfrist ────────────────────────────────────────────────────────────
type ArtE = "erledigt" | "offen" | "titel" | "rsb" | "anfrage" | "konto";
const ARTEN: { wert: ArtE; label: string; hinweis: string }[] = [
  { wert: "erledigt", label: "Erledigte Forderung (bezahlt)", hinweis: "Eintrag trägt einen Erledigungsvermerk." },
  { wert: "offen", label: "Offene Forderung", hinweis: "Drei Jahre ab der Meldung, jede neue Meldung startet neu." },
  { wert: "titel", label: "Titulierte Forderung", hinweis: "Mahn- oder Vollstreckungsbescheid." },
  { wert: "rsb", label: "Restschuldbefreiung", hinweis: "Seit März 2023 nur noch sechs Monate." },
  { wert: "anfrage", label: "Kreditanfrage", hinweis: "Keine Negativinformation, aber gespeichert." },
  { wert: "konto", label: "Gekündigtes Konto / Karte", hinweis: "Kündigung durch die Bank wegen Vertragsverstoß." },
];
/** Muss der Sprung zum Ergebnis warten (du tippst gerade), sagt diese Meldung einmal, wo das Ergebnis steht. */
const ERGEBNIS_UNTEN = "Das Ergebnis ist da – es steht unter deinen Angaben.";

function Loeschfrist() {
  const melden = useMeldung();
  const [art, setArt] = useState<ArtE | "">("");
  const [erledigt, setErledigt] = useState("");
  const [gemeldet, setGemeldet] = useState("");
  const [weitere, setWeitere] = useState<"nein" | "ja" | "">("");
  const heute = useMemo(() => new Date(), []);
  const e = useMemo(() => {
    if (!art) return null;
    const ed = parse(erledigt), m = parse(gemeldet);
    if (art === "offen") return { marke: "3 Jahre ab Meldung", farbe: "#b45309", titel: "Drei Jahre ab der Meldung, und jede neue Meldung startet die Frist neu.", regel: "Solange der Gläubiger den Stand immer wieder meldet, bleibt eine offene Forderung stehen. Nach der Zahlung sind es noch drei Jahre, bei schneller Zahlung 18 Monate. Zuerst prüfen, ob die Meldung zulässig war: mindestens zwei schriftliche Mahnungen, die erste mindestens vier Wochen vor der Meldung, vorher ein Hinweis auf die Auskunftei, Forderung nicht bestritten (§ 37a Abs. 3 BDSG).", satz: "Solange die Forderung offen ist und der Gläubiger sie weiter meldet, bleibt der Eintrag stehen. Zwei Wege: Wir prüfen, ob die Meldung überhaupt zulässig war – oder Sie begleichen die Forderung innerhalb von 100 Tagen nach der Meldung, dann gilt die kurze Frist von 18 Monaten.", datum: null as Date | null };
    if (art === "anfrage") {
      if (!ed) return null;
      const d = plusMonate(ed, 12);
      return { marke: "12 Monate", farbe: "#1d4ed8", titel: `Löschung am ${fmt(d)}`, regel: "Kreditanfragen werden zwölf Monate gespeichert und sind nur zehn Tage für andere Vertragspartner sichtbar. Im SCHUFA-Score seit März 2026 zählen sie nicht mehr. Anfragen für Girokonten und Kreditkarten zählen dagegen mit. Konditionsanfragen sieht nur der Kunde selbst.", satz: `Ihre Kreditanfrage wird am ${fmt(d)} gelöscht. Sie ist kein Negativmerkmal und für andere nur zehn Tage sichtbar. Verlangen Sie bei Vergleichen künftig ausdrücklich eine Konditionsanfrage, die sehen andere Banken nicht.`, datum: d };
    }
    if (art === "rsb") {
      if (!ed) return null;
      const d = plusMonate(ed, 6);
      const ueber = d < heute;
      return { marke: ueber ? "Frist überschritten" : "6 Monate", farbe: ueber ? "#b91c1c" : "#047857", titel: ueber ? `Der Eintrag hätte am ${fmt(d)} gelöscht sein müssen.` : `Löschung am ${fmt(d)}`, regel: "Seit März 2023 speichern die Auskunfteien die Restschuldbefreiung nur noch sechs Monate – so lange wie das Insolvenzportal. Der EuGH hat das am 7. Dezember 2023 bestätigt (C-26/22, C-64/22).", satz: ueber ? `Ihre Restschuldbefreiung hätte spätestens am ${fmt(d)} gelöscht sein müssen – die Frist beträgt seit 2023 nur noch sechs Monate. FIAON verlangt die Löschung nach Art. 17 DSGVO mit Verweis auf das EuGH-Urteil.` : `Ihre Restschuldbefreiung wird am ${fmt(d)} gelöscht – sechs Monate nach dem Beschluss. Danach prüfen wir die Datenkopie, ob der Eintrag wirklich weg ist.`, datum: d };
    }
    if (!ed) return null;
    let monate = 36; let kurz = false;
    let regel = "Erledigte Forderungen, titulierte Forderungen und bankseitige Kündigungen werden drei Jahre nach dem Erledigungsdatum gelöscht – taggenau, nicht mehr zum Jahresende.";
    if (art === "erledigt" && m && weitere === "nein") {
      const frist = tage(m, ed);
      if (frist >= 0 && frist <= 100 && m >= new Date("2024-01-01")) { monate = 18; kurz = true; regel = `Innerhalb von ${frist} Tagen nach der Meldung beglichen, keine weiteren Negativmerkmale: kurze Frist der Verhaltensregeln 2024 – Löschung 18 Monate nach Erledigung statt nach drei Jahren.`; }
      else if (frist > 100) regel += ` Die 100-Tage-Regel greift nicht: Zwischen Meldung und Begleichung lagen ${frist} Tage.`;
    } else if (art === "erledigt" && m && weitere === "ja") regel += " Die 100-Tage-Regel setzt voraus, dass keine weiteren Negativmerkmale vorliegen – deshalb bleibt es bei drei Jahren.";
    const d = plusMonate(ed, monate); const rest = tage(heute, d);
    const ueber = rest < 0;
    return {
      marke: ueber ? "Frist überschritten" : kurz ? "Kurze Frist" : "Reguläre Frist", farbe: ueber ? "#b91c1c" : kurz ? "#047857" : "#1d4ed8",
      titel: ueber ? `Der Eintrag hätte am ${fmt(d)} gelöscht sein müssen.` : `Löschung am ${fmt(d)} – in ${rest} Tagen`, regel, datum: d,
      satz: ueber ? `Nach den Verhaltensregeln der Auskunfteien hätte Ihr Eintrag am ${fmt(d)} gelöscht sein müssen. Eine überschrittene Frist ist ein klarer Löschgrund – FIAON fordert die Datenkopie an und verlangt die Löschung nach Art. 17 DSGVO.`
        : kurz ? `Weil Sie innerhalb von 100 Tagen nach der Meldung beglichen haben und keine weiteren Einträge vorliegen, gilt die kurze Frist: Ihr Eintrag wird am ${fmt(d)} gelöscht, in ${rest} Tagen. Wir weisen die Auskunftei auf die 100-Tage-Regel hin, damit sie auch so rechnet.`
        : `Ihr Eintrag wird am ${fmt(d)} gelöscht, in ${rest} Tagen – drei Jahre taggenau nach der Erledigung. Bis dahin prüfen wir, ob die Meldung damals überhaupt zulässig war; wenn Voraussetzungen fehlen, ist der Eintrag schon vorher angreifbar.`,
    };
  }, [art, erledigt, gemeldet, weitere, heute]);
  const ergebnisRef = useRef<HTMLDivElement>(null);
  // Jedes neue Ergebnis (andere Art, neues Datum) wird gezeigt, wenn es außer Sicht steht — erst nach dem Tippen.
  useErgebnisZeigen(e ? `${art}|${e.titel}` : "", ergebnisRef, false, () => melden(ERGEBNIS_UNTEN));
  useObenBeiWechsel(ergebnisRef, e ? `${art}-${e.marke}` : "");
  // Prüfrunde: Nach der Wahl erscheint darunter die Datumsfrage — steht sie außer Sicht (Handy), rollt die Seite so weit,
  // dass sie zu sehen ist. (Ohne Datumsfrage bei „Offen“ bzw. mit schon gesetztem Datum zeigt die Seite das Ergebnis.)
  const ersteWahl = useRef(true);
  useEffect(() => {
    if (ersteWahl.current) { ersteWahl.current = false; return; }
    if (art && art !== "offen" && !parse(erledigt)) frageZeigen("r-tools-frage-datum");
  }, [art]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="r-tools-spalten">
      <Karte titel="Deine Angaben" hinweis="Art des Eintrags und Datum – das Ergebnis rechnet sofort mit." i={0}>
        <div className="r-tools-fragen">
          <Frage nr={1} titel="Um welchen Eintrag geht es?" fertig={!!art}>
            <div className="r-tools-wahlen r-tools-wahlen-eintrag">{ARTEN.map((a) => <WahlKarte key={a.wert} wert={a.wert} an={art} setzen={setArt} b={a.label} s={a.hinweis} />)}</div>
          </Frage>
          {art && art !== "offen" && (
            <Frage nr={2} anker="r-tools-frage-datum" titel={art === "anfrage" ? "Datum der Anfrage" : art === "rsb" ? "Datum der Restschuldbefreiung (Beschluss)" : "Erledigungsdatum laut Datenkopie"} fertig={!!parse(erledigt)}>
              <label className="on-feld r-tools-datum"><span>Datum</span><input type="date" className="on-eingabe" value={erledigt} onChange={(ev) => setErledigt(ev.target.value)} max="2099-12-31" /></label>
              {art !== "anfrage" && art !== "rsb" && <p>Das Datum, das der Gläubiger als Erledigung gemeldet hat – es steht in der Datenkopie. Weicht es von der Zahlung ab, lohnt sich eine Berichtigung.</p>}
            </Frage>
          )}
          {art === "erledigt" && (
            <Frage nr={3} titel="Für die 100-Tage-Regel: Meldedatum und weitere Einträge" fertig={!!weitere} hinweis="Freiwillig. Mit beiden Angaben prüft der Rechner, ob die kurze Frist von 18 Monaten gilt.">
              <label className="on-feld r-tools-datum"><span>Meldedatum (freiwillig)</span><input type="date" className="on-eingabe" value={gemeldet} onChange={(ev) => setGemeldet(ev.target.value)} /></label>
              <div className="r-tools-wahlen zwei">
                <WahlKarte wert="nein" an={weitere} setzen={setWeitere} b="Keine weiteren Negativeinträge" />
                <WahlKarte wert="ja" an={weitere} setzen={setWeitere} b="Es gibt weitere Einträge" />
              </div>
            </Frage>
          )}
        </div>
      </Karte>
      <Karte className="r-tools-ergebnis r-tools-ergebnis-akte r-tools-klebt" i={1}>
        <div ref={ergebnisRef} className="r-tools-anker" aria-hidden="true" />
        {!e ? <Leerstand titel="Dein Ergebnis" text="Art des Eintrags und Datum eingeben – das Ergebnis erscheint hier." /> : (
          <>
            <div className="r-tools-held" key={e.marke}>
              <span className="r-tools-held-chip"><i className={`on-punkt-farbe ${punktVon(e.farbe)}`} aria-hidden="true" />{e.marke}</span>
              <p className="r-tools-held-gross">{e.datum ? fmt(e.datum) : "Keine Frist"}</p>
              <p className="r-tools-held-text" aria-live="polite">{e.titel}</p>
            </div>
            <p className="r-tools-regel">{e.regel}</p>
            <div className="r-tools-stapel">
              <Satz text={e.satz} grundlage="Grundlage: Verhaltensregeln der Wirtschaftsauskunfteien (Fassung 2024), § 37a BDSG, Art. 17 DSGVO, EuGH C-26/22. Ersetzt keine Prüfung der Datenkopie." />
            </div>
          </>
        )}
      </Karte>
    </div>
  );
}

// ── Verjährung ────────────────────────────────────────────────────────────
function Verjaehrung() {
  const melden = useMeldung();
  const [faellig, setFaellig] = useState("");
  const [titel, setTitel] = useState<"nein" | "ja" | "">("");
  const [anerkannt, setAnerkannt] = useState("");
  const [gehemmt, setGehemmt] = useState<"nein" | "ja" | "">("");
  const heute = useMemo(() => new Date(), []);
  const e = useMemo(() => {
    const f = parse(faellig); if (!f || !titel) return null;
    if (titel === "nein" && !gehemmt) return null;
    const a = parse(anerkannt);
    if (titel === "ja") {
      const d = new Date(f); d.setFullYear(d.getFullYear() + 30);
      return { datum: d, verjaehrt: d < heute, hinweis: "", regel: "Titulierte Forderungen (Vollstreckungsbescheid, Urteil, vollstreckbarer Vergleich) verjähren erst nach 30 Jahren (§ 197 Abs. 1 Nr. 3 BGB). Ein Mahnbescheid allein ist kein Titel – er hemmt die Verjährung nur." };
    }
    let start = f; let regel = "Die regelmäßige Verjährung beträgt drei Jahre und beginnt mit dem Ende des Jahres, in dem die Forderung fällig wurde und der Gläubiger davon wusste (§§ 195, 199 BGB).";
    if (a && a > f) { start = a; regel += ` Durch die Anerkennung am ${fmt(a)} (Teilzahlung, Ratenvereinbarung, Stundungsbitte) hat die Verjährung neu begonnen (§ 212 BGB) – gerechnet ab dem Ende dieses Jahres.`; }
    const d = jahresende(start, 3);
    const hinweis = gehemmt === "ja" ? "Ein zugestellter Mahnbescheid, eine Klage oder laufende Verhandlungen hemmen die Verjährung (§§ 203, 204 BGB): Die Zeit der Hemmung wird nicht mitgerechnet, in der Regel bis sechs Monate nach Ende des Verfahrens. Das Datum verschiebt sich entsprechend – prüfen lassen." : "";
    return { datum: d, verjaehrt: d < heute && gehemmt !== "ja", hinweis, regel };
  }, [faellig, titel, anerkannt, gehemmt, heute]);
  const einrede = e ? `Die geltend gemachte Forderung ist nach meiner Prüfung verjährt (Verjährungseintritt am ${fmt(e.datum)}, §§ 195, 199 BGB). Ich erhebe hiermit ausdrücklich die Einrede der Verjährung und werde keine Zahlung leisten. Bitte bestätigen Sie die Einstellung der Beitreibung. Eine Meldung an Auskunfteien ist unzulässig; sollte eine Meldung erfolgt sein, fordere ich die unverzügliche Rücknahme.` : "";
  const satz = e ? (e.verjaehrt
    ? `Nach den Daten, die Sie mir nennen, ist die Forderung seit dem ${fmt(e.datum)} verjährt. Wichtig: Verjährung wirkt nur, wenn Sie sich darauf berufen – also nichts überweisen, keine Raten vereinbaren, nichts „zur Prüfung“ zusagen. FIAON formuliert die Einrede der Verjährung schriftlich für Sie.`
    : `Die Forderung ist noch nicht verjährt – die Verjährung tritt ${e.hinweis ? "frühestens " : ""}am ${fmt(e.datum)} ein. Bis dahin prüfen wir Forderung und Kosten, fordern die Mahnungen an und klären, ob die Meldung zulässig war.`) : "";
  const ergebnisRef = useRef<HTMLDivElement>(null);
  const marke = e ? (e.verjaehrt ? "Voraussichtlich verjährt" : e.hinweis ? "Prüfung nötig" : "Noch nicht verjährt") : "";
  // Jedes neue Ergebnis (andere Marke, neues Datum) wird gezeigt, wenn es außer Sicht steht — erst nach dem Tippen.
  useErgebnisZeigen(e ? `${marke}|${fmt(e.datum)}` : "", ergebnisRef, false, () => melden(ERGEBNIS_UNTEN));
  useObenBeiWechsel(ergebnisRef, marke);
  // Prüfrunde: „Kein Titel“ öffnet darunter Frage 3 — steht sie außer Sicht (Handy), rollt die Seite so weit, dass sie zu sehen ist.
  useEffect(() => { if (titel === "nein" && !gehemmt) frageZeigen("r-tools-frage-anerkannt"); }, [titel]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="r-tools-spalten">
      <Karte titel="Deine Angaben" hinweis="Fälligkeit und Titel – das Ergebnis rechnet sofort mit." i={0}>
        <div className="r-tools-fragen">
          <Frage nr={1} titel="Wann wurde die Forderung fällig?" fertig={!!parse(faellig)} hinweis="Meist das Datum der Rechnung oder der ersten Mahnung. Irgendein Tag des richtigen Jahres genügt – es zählt das Jahresende.">
            <label className="on-feld r-tools-datum"><span>Fälligkeit</span><input type="date" className="on-eingabe" value={faellig} onChange={(ev) => setFaellig(ev.target.value)} /></label>
          </Frage>
          <Frage nr={2} titel="Gibt es einen Titel?" fertig={!!titel}>
            <div className="r-tools-wahlen zwei">
              <WahlKarte wert="nein" an={titel} setzen={setTitel} b="Nein" s="Nur Mahnungen und Inkassoschreiben" />
              <WahlKarte wert="ja" an={titel} setzen={setTitel} b="Ja" s="Vollstreckungsbescheid, Urteil, Vergleich – ein Mahnbescheid allein ist kein Titel" />
            </div>
          </Frage>
          {titel === "nein" && (
            <Frage nr={3} anker="r-tools-frage-anerkannt" titel="Später anerkannt oder gehemmt?" fertig={!!gehemmt} hinweis="Teilzahlung, Ratenvereinbarung oder Stundungsbitte gilt als Anerkenntnis – die drei Jahre beginnen neu.">
              <label className="on-feld r-tools-datum"><span>Letzte Anerkennung (freiwillig)</span><input type="date" className="on-eingabe" value={anerkannt} onChange={(ev) => setAnerkannt(ev.target.value)} /></label>
              <div className="r-tools-wahlen zwei">
                <WahlKarte wert="nein" an={gehemmt} setzen={setGehemmt} b="Kein Mahnbescheid, keine Klage" />
                <WahlKarte wert="ja" an={gehemmt} setzen={setGehemmt} b="Mahnbescheid oder Klage zugestellt" s="Hemmt die Verjährung." />
              </div>
            </Frage>
          )}
        </div>
      </Karte>
      <Karte className="r-tools-ergebnis r-tools-ergebnis-akte r-tools-klebt" i={1}>
        <div ref={ergebnisRef} className="r-tools-anker" aria-hidden="true" />
        {!e ? <Leerstand titel="Dein Ergebnis" text="Fälligkeit und Titel angeben – das Ergebnis erscheint hier." /> : (
          <>
            <div className="r-tools-held" key={marke}>
              <span className="r-tools-held-chip"><i className={`on-punkt-farbe ${e.verjaehrt ? "gruen" : e.hinweis ? "warn" : "blau"}`} aria-hidden="true" />{marke}</span>
              <p className="r-tools-held-gross">{fmt(e.datum)}</p>
              <p className="r-tools-held-text" aria-live="polite">{e.verjaehrt ? `Verjährt seit dem ${fmt(e.datum)}.` : `Verjährung ${e.hinweis ? "frühestens " : ""}am ${fmt(e.datum)}.`}</p>
            </div>
            <p className="r-tools-regel">{e.regel}</p>
            {e.hinweis && <p className="r-tools-hinweiszeile r-tools-mit-abstand"><i className="on-punkt-farbe warn" aria-hidden="true" /><span>{e.hinweis}</span></p>}
            <div className="r-tools-stapel">
              <Satz text={satz} grundlage="Grundlage: §§ 195, 197, 199, 203, 204, 212 BGB. Richtwerte; Hemmungen und Sonderfristen bildet das Werkzeug nicht vollständig ab." />
              {e.verjaehrt && <SatzKarte titel="Einrede für das Schreiben des Kunden" text={einrede} />}
            </div>
          </>
        )}
      </Karte>
    </div>
  );
}

// ── Inkassokosten ─────────────────────────────────────────────────────────
// RVG Anlage 2 (seit 1.1.2021): Gegenstandswert bis … → 1,0-Gebühr
const TABELLE: [number, number][] = [[500, 49], [1000, 88], [1500, 127], [2000, 166], [3000, 222], [4000, 278], [5000, 334], [6000, 390], [7000, 446], [8000, 502], [9000, 558], [10000, 614], [13000, 666], [16000, 718], [19000, 770], [22000, 822], [25000, 874], [30000, 955], [35000, 1036], [40000, 1117], [45000, 1198], [50000, 1279]];
const gebuehr10 = (wert: number) => { for (const [bis, g] of TABELLE) if (wert <= bis) return g; return 1279 + Math.ceil((wert - 50000) / 15000) * 110; };

/** Ein Betragsfeld mit „€“ und dem Hinweis darunter, wenn die Eingabe so nicht zählt (vorher still 0).
 *  Das „€“ sitzt in einer Hülle um das Feld — so steht es auch bei zweizeiliger Beschriftung mittig im Feld. */
function BetragFeld({ label, hinweis, tipp, id, children }: { label: string; hinweis: string | null; tipp?: string; id: string; children: ReactNode }) {
  return (
    <label className="on-feld r-tools-feld">
      <span>{label}</span>
      <span className="r-tools-feld-huelle">
        {children}
        <span className="r-tools-feld-einheit" aria-hidden="true">€</span>
      </span>
      {hinweis ? <small id={id} className="on-fehlertext" role="alert">{hinweis}</small> : tipp && <small className="r-tools-feld-tipp">{tipp}</small>}
    </label>
  );
}

function Inkasso() {
  const melden = useMeldung();
  const [haupt, setHaupt] = useState("");
  const [kosten, setKosten] = useState("");
  const [auslagen, setAuslagen] = useState("");
  const [sonst, setSonst] = useState("");
  const [lage, setLage] = useState<"erstes" | "weiter" | "">("");
  const e = useMemo(() => {
    const h = zahl(haupt); if (!h || !lage) return null;
    const satz = lage === "erstes" ? 0.5 : 0.9;
    let geb = Math.round(gebuehr10(h) * satz * 100) / 100; let deckel = "";
    if (h <= 50) { const max = Math.round(gebuehr10(h) * 0.5 * 100) / 100; if (geb > max) { geb = max; deckel = "Bei Hauptforderungen bis 50 Euro ist nach § 13e Abs. 1 RDG höchstens eine 0,5-Geschäftsgebühr erstattungsfähig (24,50 Euro)."; } }
    const ausl = Math.min(20, Math.round(geb * 0.2 * 100) / 100);
    const gef = zahl(kosten) + zahl(auslagen) + zahl(sonst);
    const zul = geb + ausl; const diff = Math.round((gef - zul) * 100) / 100;
    return { h, satz, geb, ausl, zul, gef, diff, deckel, sonst: zahl(sonst) };
  }, [haupt, kosten, auslagen, sonst, lage]);
  const schreiben = e ? `Die Hauptforderung in Höhe von ${euro(e.h)} sowie Inkassokosten in gesetzlich zulässiger Höhe (${e.satz.toFixed(1).replace(".", ",")}-Geschäftsgebühr nach RVG: ${euro(e.geb)}, zuzüglich Auslagenpauschale ${euro(e.ausl)}) werde ich begleichen. Die darüber hinaus geforderten Kosten in Höhe von ${euro(Math.max(0, e.diff))} weise ich zurück; sie übersteigen die nach § 13e RDG in Verbindung mit dem RVG erstattungsfähige Vergütung.${e.sonst ? " Posten wie „Kontoführung“ oder „Adressermittlung“ sind ohne Nachweis nicht erstattungsfähig." : ""} Bitte legen Sie die Berechnung der Gebühren im Einzelnen dar oder bestätigen Sie die Erledigung mit Zahlung des genannten Betrags.` : "";
  const satz = e ? (e.diff > 5
    ? `Zulässig sind bei einer Hauptforderung von ${euro(e.h)} rund ${euro(e.zul)} Inkassokosten – gefordert werden ${euro(e.gef)}. Die Differenz von ${euro(e.diff)} weisen wir zurück; seit 2021 gelten gesetzliche Obergrenzen nach RVG und § 13e RDG. FIAON formuliert die Zurückweisung für Sie.`
    : `Die geforderten Kosten von ${euro(e.gef)} liegen im zulässigen Rahmen von rund ${euro(e.zul)}. Vor der Zahlung prüfen wir, ob die Forderung selbst besteht und nicht verjährt ist – und nach der Zahlung fordern wir die Erledigungsmeldung an die Auskunfteien ein.`) : "";
  const ergebnisRef = useRef<HTMLDivElement>(null);
  // Prüfrunde: Welche Beträge zählen gerade anders, als sie aussehen? (Feld-Hinweis + dieselbe Warnung oben im Ergebnis)
  const zuPruefen = ([
    { label: "Hauptforderung", wert: haupt, feld: "r-tools-haupt-feld" },
    { label: "Geforderte Inkassogebühr", wert: kosten, feld: "r-tools-kosten-feld" },
    { label: "Auslagen / Pauschalen", wert: auslagen, feld: "r-tools-auslagen-feld" },
    { label: "Sonstige Posten", wert: sonst, feld: "r-tools-sonst-feld" },
  ]).filter((f) => betragHinweis(f.wert));
  // Gezeigt wird ein neues Ergebnis erst, wenn kein Betrag mehr einen Hinweis hat und du nicht mehr tippst.
  useErgebnisZeigen(e ? `${e.diff > 5 ? "hoch" : "ok"}|${e.zul}|${e.gef}` : "", ergebnisRef, zuPruefen.length > 0, () => melden(ERGEBNIS_UNTEN));
  const offen = [!zahl(haupt) && "Hauptforderung", !lage && "Lage des Kunden"].filter(Boolean) as string[];
  useObenBeiWechsel(ergebnisRef, e ? (e.diff > 5 ? "hoch" : "ok") : "");

  return (
    <div className="r-tools-spalten">
      <Karte titel="Deine Angaben" hinweis="Beträge aus dem Inkassoschreiben – mit Komma, zum Beispiel 89,00." i={0}>
        <div className="r-tools-fragen">
          <Frage nr={1} titel="Was steht im Inkassoschreiben?" fertig={zahl(haupt) > 0} hinweis="Verzugszinsen nicht eintragen – sie sind gesondert geschuldet (fünf Prozentpunkte über dem Basiszins).">
            <div className="r-tools-felder">
              <BetragFeld label="Hauptforderung" id="r-tools-haupt-hinweis" hinweis={betragHinweis(haupt)}>
                <input id="r-tools-haupt-feld" inputMode="decimal" className="on-eingabe" placeholder="z. B. 89,00" value={haupt} onChange={(ev) => setHaupt(ev.target.value)} aria-invalid={betragHinweis(haupt) ? true : undefined} aria-describedby={betragHinweis(haupt) ? "r-tools-haupt-hinweis" : undefined} />
              </BetragFeld>
              <BetragFeld label="Geforderte Inkassogebühr" id="r-tools-kosten-hinweis" hinweis={betragHinweis(kosten)}>
                <input id="r-tools-kosten-feld" inputMode="decimal" className="on-eingabe" placeholder="z. B. 70,20" value={kosten} onChange={(ev) => setKosten(ev.target.value)} aria-invalid={betragHinweis(kosten) ? true : undefined} aria-describedby={betragHinweis(kosten) ? "r-tools-kosten-hinweis" : undefined} />
              </BetragFeld>
              <BetragFeld label="Auslagen / Pauschalen" id="r-tools-auslagen-hinweis" hinweis={betragHinweis(auslagen)}>
                <input id="r-tools-auslagen-feld" inputMode="decimal" className="on-eingabe" placeholder="z. B. 20,00" value={auslagen} onChange={(ev) => setAuslagen(ev.target.value)} aria-invalid={betragHinweis(auslagen) ? true : undefined} aria-describedby={betragHinweis(auslagen) ? "r-tools-auslagen-hinweis" : undefined} />
              </BetragFeld>
              <BetragFeld label="Sonstige Posten" tipp="Zum Beispiel Kontoführung oder Adressermittlung." id="r-tools-sonst-hinweis" hinweis={betragHinweis(sonst)}>
                <input id="r-tools-sonst-feld" inputMode="decimal" className="on-eingabe" placeholder="z. B. 15,00" value={sonst} onChange={(ev) => setSonst(ev.target.value)} aria-invalid={betragHinweis(sonst) ? true : undefined} aria-describedby={betragHinweis(sonst) ? "r-tools-sonst-hinweis" : undefined} />
              </BetragFeld>
            </div>
          </Frage>
          <Frage nr={2} titel="In welcher Lage ist der Kunde?" fertig={!!lage}>
            <div className="r-tools-wahlen zwei">
              <WahlKarte wert="erstes" an={lage} setzen={setLage} b="Erstes Schreiben, Forderung unstreitig" s="Zahlt jetzt – in der Regel 0,5-Gebühr." />
              <WahlKarte wert="weiter" an={lage} setzen={setLage} b="Mehrere Schreiben oder Ratenvereinbarung" s="Regelgebühr 0,9. Höher (bis 1,3) nur bei umfangreicher Sache." />
            </div>
          </Frage>
        </div>
      </Karte>
      <Karte className="r-tools-ergebnis r-tools-ergebnis-akte r-tools-klebt" i={1}>
        <div ref={ergebnisRef} className="r-tools-anker" aria-hidden="true" />
        {/* Prüfrunde: Zählt ein Betrag anders, als er aussieht („89.50“ = 8.950 €), steht das HIER oben — wer aufs Ergebnis
            schaut, sieht es sofort; „Zum Feld“ springt hin und setzt den Fokus ins Feld. */}
        {zuPruefen.length > 0 && (
          <div className="r-tools-pruefen">
            {zuPruefen.map((f) => (
              <p key={f.feld} className="r-tools-pruefen-zeile">
                <i className="on-punkt-farbe rot" aria-hidden="true" />
                <span><b>{f.label}</b> zählt gerade als {euro(zahl(f.wert))} – bitte oben prüfen.</span>
                <button type="button" className="r-tools-textknopf" onClick={() => zeigeFehler(document.getElementById(f.feld))} aria-label={`Zum Feld ${f.label}`}>Zum Feld</button>
              </p>
            ))}
          </div>
        )}
        {!e ? <Leerstand titel="Dein Ergebnis" text="Hauptforderung und Lage angeben – das Ergebnis erscheint hier." offen={offen} /> : (
          <>
            <div className="r-tools-held" key={e.diff > 5 ? "hoch" : "ok"}>
              <span className="r-tools-held-chip"><i className={`on-punkt-farbe ${e.diff > 5 ? "rot" : "gruen"}`} aria-hidden="true" />{e.diff > 5 ? `Um ${euro(e.diff)} überhöht` : "Im Rahmen"}</span>
              <p className="r-tools-held-gross"><Betrag cents={e.zul * 100} /></p>
              <p className="r-tools-held-zweit">zulässig · gefordert werden <b><Betrag cents={e.gef * 100} /></b></p>
              <p className="r-tools-held-text" aria-live="polite">{e.diff > 5 ? `Zulässig sind rund ${euro(e.zul)} – gefordert werden ${euro(e.gef)}.` : `${euro(e.gef)} liegen im zulässigen Rahmen (rund ${euro(e.zul)}).`}</p>
            </div>
            <table className="r-tools-tabelle"><tbody>
              <tr><td>Geschäftsgebühr {e.satz.toFixed(1).replace(".", ",")} (Gegenstandswert {euro(e.h)})</td><td>{euro(e.geb)}</td></tr>
              <tr><td>Auslagenpauschale (20&nbsp;%, höchstens 20&nbsp;€)</td><td>{euro(e.ausl)}</td></tr>
              <tr><td>Sonstige Posten ohne Nachweis</td><td>0,00 €</td></tr>
              <tr className="summe"><td>Zulässige Inkassokosten (ohne Zinsen)</td><td>{euro(e.zul)}</td></tr>
            </tbody></table>
            {e.deckel && <p className="r-tools-hinweiszeile r-tools-mit-abstand"><i className="on-punkt-farbe warn" aria-hidden="true" /><span>{e.deckel}</span></p>}
            <div className="r-tools-stapel">
              <Satz text={satz} grundlage="Grundlage: § 13e RDG, RVG mit Anlage 2 (Stand 2021). Richtwerte; im Einzelfall kann eine höhere Gebühr gerechtfertigt sein." />
              {e.diff > 5 && <SatzKarte titel="Zurückweisung für das Schreiben des Kunden" text={schreiben} />}
            </div>
          </>
        )}
      </Karte>
    </div>
  );
}
