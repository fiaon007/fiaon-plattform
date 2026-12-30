// ═══════════════════════════════════════════════════════════════════════════
// /agent/tools/paketfinder — Paketfinder (23.08.2026, Plan §4/§11)
//
// Im Gespräch: Situation des Kunden (Ziel, Negativeinträge, Dringlichkeit,
// Budget) → passendes Paket aus dem Katalog (shared/fiaon-pakete.ts, nie Preise
// von Hand), Rate, Laufzeit, meine Provision (Satz aus GET /agent/provision-satz,
// Vorgabe 25 % je bankbestätigter Rate) und drei Sätze fürs Gespräch (Sie-Form).
// Wortregeln: FIAON berät nicht und sagt kein Ergebnis zu – hier steht „passt“,
// „zeigt“, „bereitet vor“.
//
// 24.09.2026 (E-240): Die Bonitätsauskunft ist in KEINEM Paket enthalten. Hier
// stand bei Start „Bonitätsauskunft beschafft", und als Ausweg „nur die
// Bonitätsauskunft" mit 74 € — ohne Paket kostet sie aber 149 €
// (shared/fiaon-auskunft.ts). Die Pakete erklären jetzt die Auskunft, die der
// Kunde mitbringt oder dazubestellt; der Ausweg zeigt den Einzelpreis.
//
// 17.09.2026 (E-188): Die Business-Abos sind eingestellt. „Unternehmen“ führt
// nicht mehr durch die Bonitätsfragen (Negativeinträge, Budget im Monat), sondern
// schickt ins Firmen-Cockpit.
// E-556 (08.12.2026): Vorher die vier FIAON-Global-Pakete aus dem Katalog (Einmalpreise)
// und „Zum Firmen-Cockpit: Leitfaden, Pflichtsätze, Auftragslink“ → nachher das eine
// Produkt (E-509/E-510) mit seinen Beträgen aus SAETZE_BETRAEGE, der Weg zum Angebot
// (Honorarrechner oder persönlich) und „Zum Firmen-Cockpit: Leitfaden, Angebot gemeinsam
// öffnen“. Sätze nur aus shared/fiaon-global-saetze.ts, kein Betrag getippt.
// E-576 (17.12.2026): Österreich wie Deutschland — „Woher das Angebot kommt“ nennt das persönliche Angebot (E-578) für
// Deutschland, Österreich und die Schweiz, den Honorarrechner als Zweitweg; der Hinweis „Österreich: keine Beträge“ ist weg.
//
// E-567 (09.12.2026, neues Office): VORHER dunkle Fläche, blaue Antwort-Knöpfe ohne aria-pressed (der Knopf-Baustein
// entstand bei jedem Zeichnen neu → Fokus weg), Ergebnis am Handy weit unten ohne Sprung, Kopier-Fehler und ein
// fehlender Provisionssatz still verschluckt. NACHHER (B): Fragen links (Wahl-Karten mit aria-pressed), rechts der
// Vorschlag in seiner Spalte (die eine dunkle Stelle: Paket, Rate, Laufzeit, Provision), darunter die drei Sätze;
// am Handy springt die Seite EINMAL sanft zum Vorschlag. Kopieren meldet sich immer (Meldung + am Knopf), ein
// fehlender Satz steht als Hinweis da. Rechnung, Preise, Sätze und Abfrage sind unverändert.
//
// E-567 Prüfrunde (10.12.2026): VORHER blieb der Vorschlag am Rechner nicht stehen (die Spalte war fast so hoch wie
// die Fragen; „Budget · ändern“ rollte den Regler in die Mitte und Paket + Rate aus dem Bild); zwischen 900 und 1099 px
// und bei jedem späteren Paketwechsel sprang die Seite nicht zum Vorschlag. NACHHER stehen die „Drei Sätze“ am Rechner
// links unter den Fragen (so bleibt der Vorschlag rechts wirklich stehen; einspaltig bleibt die Reihenfolge Fragen →
// Vorschlag → Sätze), „ändern“ rollt nur so weit wie nötig, und jedes neue Paket wird gezeigt, wenn es außer Sicht ist —
// nie während du den Regler ziehst.
//
// E-567 Prüfung 2 (19.12.2026): VORHER rollte „Budget · ändern“ am Handy den Regler genau unter die Meldung oben (die
// Zahl „80 €“ war verdeckt); die Budget-Zeile stand ganz unten im Vorschlag (am Rechner unter der Meldung, am Handy sah
// man nie, dass die Vorgabe 80 € das Paket senken kann); die Tab-Taste sprang einspaltig vom Regler über den ganzen
// Vorschlag zu den Sätzen. NACHHER: Sprung unter die Meldung; „Budget … (Vorgabe) · ändern“ steht oben im Vorschlag;
// die drei Sätze stehen im Code HINTER dem Vorschlag (am Rechner stellt das Grid sie links unter die Fragen).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { ChevronLeft, Copy, Check, ArrowUpRight } from "lucide-react";
import { AgentShell, api } from "../shared";
import { useNeueSeite, useMeldung, Seite, Seitenkopf, Karte } from "../office-neu/bausteine";
import { PAKETE, type Paket } from "@shared/fiaon-pakete";
import { AUSKUNFT_PREISE_CENTS, auskunftSchluessel, euroText } from "@shared/fiaon-auskunft";
import { FESTE_SAETZE, SAETZE_BETRAEGE, WEITERE_SAETZE } from "@shared/fiaon-global-saetze";
import { globalStartUrl } from "@shared/fiaon-global-wege";
import { ToolsReiter, WahlKarte, Frage, Betrag, Haken, Leerstand, markieren, useErgebnisZeigen, useObenBeiWechsel, rollenUnterMeldungen, KOPIER_FEHLER } from "./tools-teile";

// E-556: das eine Produkt von FIAON Global — Beträge aus der Preisquelle, Sätze aus dem Sprachleitfaden.
const GL_BETRAG = SAETZE_BETRAEGE.de;
/** Der Honorarrechner: ohne Paket-Schlüssel dieselbe Adresse wie verkaufPfad("de") (https://fiaon.com/business/start). */
const GL_RECHNER_URL = globalStartUrl();
const GL_RECHNER_TEXT = GL_RECHNER_URL.replace(/^https:\/\//, "");
/** Konto, Karte und Finanzierung: der erste Satz von S2 (so steht er im Team-Leitfaden). */
const GL_ANTRAG = `${FESTE_SAETZE.S2.de.split(". ")[0]}.`;

type Art = "privat" | "business";
type Ziel = "kreditkarte" | "kredit" | "wohnung" | "unternehmen";
type Negativ = "ja" | "nein" | "unklar";
type Dringlich = "ruhig" | "bald" | "sofort";

const euro = (c: number) => (c / 100).toLocaleString("de-DE", { style: "currency", currency: "EUR" });
const euro0 = (c: number) => (c / 100).toLocaleString("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const BUDGET_MAX = 260;

/** Was in den Paketen steckt (Leistungen, keine Preise — die kommen aus dem Katalog). */
const LEISTUNG: Record<string, { kurz: string; punkte: string[] }> = {
  start: { kurz: "Auskunft erklärt, Finanzauswertung, Schreiben zum Selbstversand", punkte: [`Jeder Eintrag der Auskunft erklärt (Auskunft nicht enthalten: selbst angefordert oder über FIAON für ${euroText(AUSKUNFT_PREISE_CENTS.privat.mitAbo)} mit Paket)`, "Löschfristen und 100-Tage-Regel je Eintrag", "Finanzauswertung aus dem Kontoauszug", "Schreiben an Gläubiger und Auskunfteien – zum Selbstversand", "Fester Ansprechpartner"] },
  pro: { kurz: "FIAON versendet und verfolgt die Schreiben, Girokonto vorbereitet, Karte ab Schwelle", punkte: ["Alles aus Start", "FIAON versendet die Schreiben und verfolgt Fristen und Antworten", "Girokonto vorbereitet", "Kreditkarte vorbereitet, sobald die Schwelle des Kartenpartners erreicht ist"] },
  ultra: { kurz: "Kreditkarte vorbereitet, Vorrang bei Fristen und Rückfragen", punkte: ["Alles aus Pro", "Kreditkarte vorbereitet", "Vorrang bei Fristen und Rückfragen"] },
  highend: { kurz: "alles aus einer Hand mit direkter Durchwahl", punkte: ["Alles aus Ultra", "Direkte Durchwahl, alles aus einer Hand", "Das Maximum an Begleitung"] },
};
const PRIVAT_STUFEN = ["start", "pro", "ultra", "highend"];

interface Vorschlag { paket: Paket; gruende: string[]; budgetHinweis: string | null; alternative: Paket | null; alternativeText: string | null }

function finden(art: Art, ziel: Ziel, negativ: Negativ, dringlich: Dringlich, budgetEuro: number): Vorschlag {
  // `art` ist hier immer „privat": Für Unternehmen rechnet dieses Werkzeug seit
  // E-188 nichts mehr aus (siehe Kopf).
  if (art !== "privat") throw new Error("Der Paketfinder rechnet nur Privatpakete — Unternehmen: FIAON Global.");
  const pakete = PRIVAT_STUFEN.map((k) => PAKETE.find((p) => p.key === k)!).filter(Boolean);
  const gruende: string[] = [];
  let stufe = 0;
  if (ziel === "kreditkarte") { stufe = negativ === "nein" ? 1 : 2; gruende.push(negativ === "nein" ? "Ziel Kreditkarte ohne Negativeinträge – Pro bereitet die Karte vor, sobald die Schwelle erreicht ist." : "Ziel Kreditkarte – ab Ultra ist die Kreditkarte fest Teil des Pakets."); }
  if (ziel === "kredit") { stufe = 2; gruende.push("Ziel Kredit – dafür zählt eine saubere Auskunft und Vorrang bei Fristen (Ultra)."); }
  if (ziel === "wohnung") { stufe = 0; gruende.push(`Ziel Wohnung – der Vermieter will die Auskunft sehen; Start erklärt sie. Die Auskunft selbst mit Paket für ${euroText(AUSKUNFT_PREISE_CENTS.privat.mitAbo)} dazubestellen.`); }
  if (ziel === "unternehmen") { stufe = 1; gruende.push("Ziel Selbstständigkeit – Pro mit Girokonto und verfolgten Schreiben. Für ein Unternehmen mit US-Bezug gibt es FIAON Global (oben „Unternehmen“)."); }
  if (negativ === "ja" && stufe < 1) { stufe = 1; gruende.push("Negativeinträge vorhanden – ab Pro versendet und verfolgt FIAON die Schreiben selbst."); }
  if (negativ === "ja" && dringlich === "sofort") { stufe = 3; gruende.push("Negativeinträge und es eilt – High-End: alles aus einer Hand, direkte Durchwahl."); }
  else if (dringlich === "sofort" && stufe < 2) { stufe = 2; gruende.push("Es eilt – ab Ultra hat der Kunde Vorrang bei Fristen und Rückfragen."); }
  const gewollt = pakete[stufe];
  const budgetCents = Math.round(budgetEuro * 100);
  let paket = gewollt; let budgetHinweis: string | null = null; let alternative: Paket | null = null; let alternativeText: string | null = null;
  if (gewollt.preisCents > budgetCents) {
    const leistbar = pakete.filter((p) => p.preisCents <= budgetCents);
    if (leistbar.length > 0) {
      paket = leistbar[leistbar.length - 1];
      budgetHinweis = `${gewollt.label} (${euro(gewollt.preisCents)}) liegt über dem Budget von ${euro0(budgetCents)} – ${paket.label} passt ins Budget.`;
      alternative = gewollt; alternativeText = "Wenn das Budget es doch zulässt";
    } else {
      paket = pakete[0];
      budgetHinweis = `Kein Paket liegt unter ${euro0(budgetCents)} im Monat. ${paket.label} ist der kleinste Einstieg – oder nur die Bonitätsauskunft einmalig.`;
      // Ohne Paket gilt der Einzelpreis der Auskunft (auskunft_privat), nicht der Kundenpreis.
      alternative = PAKETE.find((p) => p.key === auskunftSchluessel("privat", false)) ?? null; alternativeText = "Ohne Abo";
    }
  } else if (stufe > 0) {
    alternative = pakete[stufe - 1]; alternativeText = "Schmalere Stufe";
  } else if (pakete[1]) {
    alternative = pakete[1]; alternativeText = "Eine Stufe mehr";
  }
  return { paket, gruende, budgetHinweis, alternative, alternativeText };
}

const ZIEL_SATZ: Record<Ziel, string> = {
  kreditkarte: "Ihr Ziel ist die Kreditkarte. Zuerst braucht es Ihre Bonitätsauskunft: FIAON erklärt jeden Eintrag und bereitet den Kartenantrag vor, sobald Ihre Bonität die Schwelle des Kartenpartners erreicht. Über die Karte entscheidet am Ende die Bank – FIAON sorgt dafür, dass Ihre Unterlagen stimmen.",
  kredit: "Ihr Ziel ist ein Kredit. Banken schauen zuerst in die Auskunft – FIAON erklärt sie, zeigt, welche Einträge angreifbar sind, und versendet die Schreiben in Ihrem Namen. Je sauberer die Auskunft, desto besser Ihre Ausgangslage beim Gespräch mit der Bank.",
  wohnung: "Ihr Ziel ist die Wohnung. Der Vermieter will Ihre Auskunft sehen – FIAON erklärt jeden Eintrag und zeigt, was sich vor der Bewerbung noch klären lässt.",
  unternehmen: "Ihr Ziel ist die Selbstständigkeit. FIAON erklärt Ihre Auskunft als Inhaber, zeigt, was Banken dort sehen, und bereitet Girokonto und Karte vor – über Konto, Karte und Rahmen entscheidet die Bank.",
};

export default function AgentPaketfinderPage() { return <AgentShell><PaketfinderInnen /></AgentShell>; }

function PaketfinderInnen() {
  useNeueSeite("Tools");
  const melden = useMeldung();
  const [satz, setSatz] = useState(0.25);
  // E-567: VORHER fiel der Satz bei einem Fehler still auf 25 % zurück — NACHHER steht dann ein Hinweis am Vorschlag.
  const [satzFehlt, setSatzFehlt] = useState(false);
  useEffect(() => { api("/agent/provision-satz").then((r) => { if (r.ok && r.json?.satz) setSatz(Number(r.json.satz)); else setSatzFehlt(true); }).catch(() => { setSatzFehlt(true); }); }, []);
  const [art, setArt] = useState<Art>("privat");
  const [ziel, setZiel] = useState<Ziel | "">("");
  const [negativ, setNegativ] = useState<Negativ | "">("");
  const [dringlich, setDringlich] = useState<Dringlich | "">("");
  const [budget, setBudget] = useState(80);
  const [kopiert, setKopiert] = useState<number | null>(null);
  const [kopierFehler, setKopierFehler] = useState<number | null>(null);
  const satzRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const ergebnisRef = useRef<HTMLDivElement>(null);
  const budgetRef = useRef<HTMLDivElement>(null);
  const reglerRef = useRef<HTMLInputElement>(null);

  const fertig = art === "privat" && !!ziel && !!negativ && !!dringlich;
  const e = useMemo(() => (fertig ? finden(art, ziel as Ziel, negativ as Negativ, dringlich as Dringlich, budget) : null), [art, ziel, negativ, dringlich, budget, fertig]);
  const provisionRate = e ? Math.round(e.paket.preisCents * satz) : 0;
  const laufzeit = e?.paket.abo ? 12 : 1;
  const saetze = e ? [
    { t: "Einstieg", s: `Nach dem, was Sie mir schildern, passt FIAON ${e.paket.label.replace("FIAON ", "").replace(" (Standard)", "")} zu Ihnen: ${LEISTUNG[e.paket.key]?.kurz ?? ""}. ${e.paket.abo ? `Das sind ${euro(e.paket.preisCents)} im Monat, zwölf Raten – danach entscheiden Sie, ob Sie bleiben.` : `Das sind einmalig ${euro(e.paket.preisCents)}, kein Abo.`}` },
    { t: "Nutzen", s: ZIEL_SATZ[ziel as Ziel] },
    { t: "Abschluss", s: e.paket.abo ? `Wenn das für Sie passt, schicke ich Ihnen jetzt die Zahlungsdaten. Mit der ersten Rate ist Ihr Bereich aktiv, und wir buchen direkt Ihr Startgespräch – fünfzehn Minuten, dann weiß Ihre Ansprechpartnerin genau, worum es bei Ihnen geht. Ihre Bonitätsauskunft bekommen Sie mit Paket für ${euroText(AUSKUNFT_PREISE_CENTS.privat.mitAbo)} dazu.` : "Wenn das für Sie passt, schicke ich Ihnen jetzt die Zahlungsdaten. Nach dem Eingang fordert FIAON Ihre Datenkopien bei den Auskunfteien an, und Sie sehen jeden Eintrag erklärt in Ihrem Bereich – mit Handlungsplan." },
  ] : [];
  // E-567: VORHER wurde ein Kopier-Fehler verschluckt („egal“) — NACHHER Meldung + Hinweis am Knopf, der Satz ist markiert.
  const kopieren = async (i: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setKopierFehler(null); setKopiert(i); setTimeout(() => setKopiert(null), 1800);
      // Prüfrunde: mit dem Namen des Satzes — zweimal schnell kopiert standen sonst zwei gleiche Meldungen übereinander.
      melden(`Satz „${saetze[i]?.t ?? ""}“ kopiert – du kannst ihn jetzt einfügen.`);
    } catch {
      setKopierFehler(i); markieren(satzRefs.current[i] ?? null); melden(KOPIER_FEHLER, "fehler");
    }
  };
  // Steht der Vorschlag außer Sicht (einspaltig unter den Fragen), rollt die Seite sanft hin — bei jedem neuen Paket und
  // bei „Unternehmen“, aber nie, während du den Budget-Regler ziehst (dann erst, wenn du ihn loslässt und verlässt).
  useErgebnisZeigen(art === "business" ? "business" : e ? `privat-${e.paket.key}` : "", ergebnisRef, false,
    () => melden(e ? `Neuer Vorschlag: ${e.paket.label} – er steht unter den Fragen.` : "Der Vorschlag steht unter den Fragen."));
  // Am Rechner rollt der Vorschlag in seiner Spalte: Wechselt das Paket oder die Kundenart, steht er wieder oben (Paketname sichtbar).
  useObenBeiWechsel(ergebnisRef, `${art}-${e?.paket.key ?? ""}`);
  // Prüfrunde: VORHER block "center" — der Regler kam in die Mitte, Paket und Rate rutschten oben aus dem Bild.
  // NACHHER nur so weit wie nötig (steht er schon im Bild, rollt nichts).
  // Prüfung 2: unter offene Meldungen (am Handy oben) — sonst lag die Meldung über der Zahl, die du gerade einstellst.
  const budgetAendern = () => {
    rollenUnterMeldungen(budgetRef.current, "nearest");
    window.setTimeout(() => reglerRef.current?.focus({ preventScroll: true }), 250);
  };
  const offen = [!ziel && "Ziel des Kunden", !negativ && "Negativeinträge", !dringlich && "Dringlichkeit"].filter(Boolean) as string[];

  return (
    <div className="r-tools" data-fiaon="tools-paketfinder" lang="de">
      <Seite className="r-tools-seite">
        <Seitenkopf auge="Tools · Paketfinder" titel="Welches Paket passt?"
          unter="Vier Fragen aus dem Gespräch – du siehst das Paket aus dem Katalog, die Rate, deine Provision und drei Sätze, die du dem Kunden sagen kannst."
          tun={<Link href="/agent/tools" className="r-tools-alle"><ChevronLeft size={16} strokeWidth={1.8} aria-hidden="true" />Alle Tools</Link>} />
        <ToolsReiter aktiv="/agent/tools/paketfinder" />

        {/* Prüfrunde: Am Rechner stehen links die Fragen UND die drei Sätze — so ist die linke Spalte länger als der Vorschlag,
            und der Vorschlag bleibt rechts wirklich stehen. Einspaltig: Fragen → Vorschlag → Sätze (so steht es auch im Code). */}
        <div className="r-tools-spalten r-tools-spalten-paket">
          <div className="r-tools-spalte r-tools-spalte-links">
          <Karte titel="Deine Fragen" hinweis={art === "privat" ? "Tipp an, was der Kunde sagt. Der Vorschlag rechnet sofort mit." : "Für Unternehmen gibt es ein Produkt – du siehst es im Vorschlag."} i={0} className="r-tools-karte-fragen">
            <div className="r-tools-fragen">
              <Frage nr={1} titel="Wer ist der Kunde?" fertig>
                <div className="r-tools-wahlen zwei">
                  <WahlKarte wert="privat" an={art} setzen={setArt} b="Privatkunde" s="Start · Pro · Ultra · High-End" />
                  <WahlKarte wert="business" an={art} setzen={setArt} b="Unternehmen" s="FIAON Global · ein Produkt" />
                </div>
              </Frage>
              {art === "privat" && (
                <Frage nr={2} titel="Was will der Kunde erreichen?" fertig={!!ziel}>
                  <div className="r-tools-wahlen">
                    <WahlKarte wert="kreditkarte" an={ziel} setzen={setZiel} b="Kreditkarte" s="Karte trotz Vergangenheit" />
                    <WahlKarte wert="kredit" an={ziel} setzen={setZiel} b="Kredit" s="Finanzierung, Auto, Umschuldung" />
                    <WahlKarte wert="wohnung" an={ziel} setzen={setZiel} b="Wohnung" s="Auskunft für den Vermieter" />
                    <WahlKarte wert="unternehmen" an={ziel} setzen={setZiel} b="Selbstständigkeit" s="Gründung, Konto, erste Karte" />
                  </div>
                </Frage>
              )}
              {art === "business" && (
                <div className="r-tools-global-frage">
                  <p>Die früheren Business-Abos und die vier Global-Pakete werden nicht mehr verkauft. Der Paketfinder rechnet für Unternehmen deshalb nichts aus.</p>
                  <p>Im Vorschlag stehen das eine Produkt, seine Beträge, was du nie zusagst und woher das Angebot kommt. Leitfaden und Sätze liegen im Firmen-Cockpit.</p>
                </div>
              )}
              {art === "privat" && (<>
                <Frage nr={3} titel="Gibt es Negativeinträge?" fertig={!!negativ}>
                  <div className="r-tools-wahlen drei">
                    <WahlKarte wert="ja" an={negativ} setzen={setNegativ} b="Ja" s="Mahnung, Inkasso, Titel, Insolvenz" />
                    <WahlKarte wert="nein" an={negativ} setzen={setNegativ} b="Nein" s="Nur Score oder Anfragen" />
                    <WahlKarte wert="unklar" an={negativ} setzen={setNegativ} b="Weiß er nicht" s="Die Auskunft zeigt es" />
                  </div>
                </Frage>
                <Frage nr={4} titel="Wie dringend ist es?" fertig={!!dringlich}>
                  <div className="r-tools-wahlen drei">
                    <WahlKarte wert="ruhig" an={dringlich} setzen={setDringlich} b="Entspannt" s="Kein Termin im Nacken" />
                    <WahlKarte wert="bald" an={dringlich} setzen={setDringlich} b="In den nächsten Wochen" s="Antrag oder Bewerbung geplant" />
                    <WahlKarte wert="sofort" an={dringlich} setzen={setDringlich} b="Sofort" s="Frist läuft, Brief liegt da" />
                  </div>
                </Frage>
                <Frage titel="Budget im Monat" hinweis="Liegt das passende Paket darüber, schlägt das Werkzeug das größte Paket vor, das ins Budget passt.">
                  <div className="r-tools-budget" ref={budgetRef}>
                    <div className="r-tools-budget-kopf">
                      <span id="r-tools-budget-text">Was der Kunde monatlich tragen kann</span>
                      <b className="r-tools-budget-zahl" aria-hidden="true">{budget}<small>€</small></b>
                    </div>
                    <input ref={reglerRef} type="range" className="r-tools-regler" min={0} max={BUDGET_MAX} step={5} value={budget} onChange={(ev) => setBudget(Number(ev.target.value))}
                      aria-label="Budget im Monat" aria-describedby="r-tools-budget-text" aria-valuetext={`${budget} Euro im Monat`}
                      style={{ ["--wert" as any]: `${(budget / BUDGET_MAX) * 100}%` }} />
                    <div className="r-tools-skala" aria-hidden="true"><span>0 €</span><span>{BUDGET_MAX / 2} €</span><span>{BUDGET_MAX} €</span></div>
                  </div>
                </Frage>
              </>)}
            </div>
          </Karte>
          </div>

          {/* Die Seitenspalte heißt wie im Arbeitsplatz „…-akte“: Sie bleibt am Rechner in ihrer Spalte stehen (Bauanleitung §4). */}
          <Karte className="r-tools-ergebnis r-tools-ergebnis-akte r-tools-klebt" i={1}>
            <div ref={ergebnisRef} className="r-tools-anker" aria-hidden="true" />
            {art === "business" ? (
              <>
                <div className="r-tools-held">
                  <span className="r-tools-held-chip"><i className="on-punkt-farbe still" aria-hidden="true" />FIAON Global · ein Produkt seit 13.11.2026</span>
                  <h2 className="r-tools-held-gross mittel">{WEITERE_SAETZE.PRODUKTNAME.de}</h2>
                  <p className="r-tools-held-text">FIAON gründet die US-Gesellschaft, holt jede Unterlage ein und bereitet die Anträge vor.</p>
                  <ul className="r-tools-held-liste" aria-label="Die Beträge">
                    <li><span>Gründung mit aktiver Betreuung im 1. Jahr</span><b>{GL_BETRAG.honorarAuftrag}</b><small>Fällig mit Vertragsschluss.</small></li>
                    <li><span>Fast-Track auf Wunsch</span><b>{GL_BETRAG.fastTrack}</b><small>Für Vorrang in allen Schritten.</small></li>
                    <li><span>Jahresbetreuung ab dem 2. Jahr</span><b>{GL_BETRAG.jahresbetreuung}</b><small>Im Jahr, auf Wunsch; sie verlängert sich nicht von selbst.</small></li>
                    <li><span>Erfolgshonorar</span><b>mindestens {GL_BETRAG.erfolgMin}</b><small>Fällig mit der Ausstellung der Bürgschaft; es richtet sich nach dem Kapitalrahmen. Den Euro-Betrag nennst du nur aus dem Angebot des Kunden.</small></li>
                  </ul>
                </div>
                <div className="r-tools-details">
                  <section className="r-tools-abschnitt">
                    <h3>Was du nie zusagst</h3>
                    <p>Keine Karte, kein Konto, keinen Rahmen, keinen Zins und keine Frist. Für Konto, Karte und Finanzierung sagst du:</p>
                    <q className="r-tools-zitat">{GL_ANTRAG}</q>
                  </section>
                  {/* E-576 (17.12.2026, Justin 16.12.: „Österreich FMA Regel löschen und behandeln wie jeden Klienten“), vorher → nachher:
                      „Das Angebot fordert der Kunde im Honorarrechner an — Deutschland und Schweiz …“, „Österreich, andere Länder …: Das
                      Angebot kommt persönlich von Justin“ und der Hinweis „Österreich: keine Beträge — dort sagst du HONORAR-AT“ →
                      Deutschland, Österreich und Schweiz bekommen das persönliche Angebot (Knopf E-578), der Honorarrechner ist der
                      Zweitweg für Deutschland und die Schweiz, und Österreich hört dieselben Sätze und Beträge wie Deutschland. */}
                  {/* E-597 (18.12.2026, Team-Meeting), vorher → nachher: „Woher das Angebot kommt … das persönliche Angebot, am besten
                      gemeinsam im Erstgespräch“ → „Wie der Kunde zu seiner Prüfung kommt“: die Prüfungsseite noch im ersten Anruf per
                      E-Mail („Per E-Mail senden“), danach Folgetermin; zum Kunden „Prüfung“, nie „Angebot“. */}
                  <section className="r-tools-abschnitt">
                    <h3>Wie der Kunde zu seiner Prüfung kommt</h3>
                    <p>Deutschland, Österreich und Schweiz, mit Kapital, unter 1 Mio. US-$: die persönliche Prüfungsseite, noch im ersten Anruf. Du legst sie im Raum Firmen mit „Persönliches Angebot erstellen“ an der Karte an (zuständige Person für FIAON Global oder Leitung), schickst sie mit „Per E-Mail senden“ und machst gleich den Folgetermin fest. Zum Kunden sagst du „Prüfung“, nie „Angebot“.</p>
                    <p>Zweitweg, nur Deutschland und Schweiz: Der Kunde fordert sein Angebot im Honorarrechner an. Aus Österreich nimmt der Honorarrechner nur eine Anfrage an.</p>
                    <p>Andere Länder, ab 1 Mio. US-$, eine bestehende LLC oder ohne Kapital: Das Angebot kommt persönlich von Justin.</p>
                  </section>
                  <p className="r-tools-hinweiszeile"><i className="on-punkt-farbe still" aria-hidden="true" /><span><b>Österreich:</b> seit dem 16.12. wie Deutschland — dieselben Sätze, dieselben Beträge.</span></p>
                  <div className="r-tools-knoepfe">
                    <a href={GL_RECHNER_URL} target="_blank" rel="noopener noreferrer" className="on-knopf" title={`Öffnet ${GL_RECHNER_TEXT} in einem neuen Tab`}>Honorarrechner öffnen<ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true" /></a>
                    <Link href="/agent/firmen" className="on-leise-knopf">Zum Firmen-Cockpit</Link>
                  </div>
                  <p className="r-tools-fussnote">Honorarrechner: {GL_RECHNER_TEXT} (neuer Tab). Firmen-Cockpit: Leitfaden, Prüfungsseite („Persönliches Angebot erstellen“), Angebot gemeinsam öffnen.</p>
                </div>
              </>
            ) : !e ? (
              <Leerstand titel="Dein Vorschlag" text="Beantworte die Fragen – der Vorschlag erscheint hier, sobald alles gesetzt ist." offen={offen} />
            ) : (
              <>
                <div className="r-tools-held" key={e.paket.key}>
                  <span className="r-tools-held-chip"><i className="on-punkt-farbe still" aria-hidden="true" />{e.paket.abo ? "Abo · 12 Raten" : "Einmalig"}</span>
                  <h2 className="r-tools-held-gross">{e.paket.label}</h2>
                  <p className="r-tools-held-text">{LEISTUNG[e.paket.key]?.kurz ? `${LEISTUNG[e.paket.key].kurz}.` : "FIAON-Bonitätsauswertung aus Ausweis und Kontoauszug – Bonität aus Sicht einer Bank, mit Ampel, Finanzwert und Plan – ohne Abo."}</p>
                  <div className="r-tools-held-zahlen">
                    <div className="r-tools-held-zahl"><span>Rate</span><b><Betrag cents={e.paket.preisCents} /></b><small>{e.paket.abo ? "im Monat" : "einmalig"}</small></div>
                    <div className="r-tools-held-zahl"><span>Laufzeit</span><b>{laufzeit}<em> {e.paket.abo ? "Raten" : "Zahlung"}</em></b><small>{e.paket.abo ? "dann entscheidet der Kunde" : "kein Abo"}</small></div>
                    <div className="r-tools-held-zahl hervor"><span>Meine Provision</span><b><Betrag cents={provisionRate} /></b><small>je bankbestätigter Rate ({Math.round(satz * 100)}&nbsp;%){e.paket.abo && <span className="r-tools-held-zahl-extra">{euro(provisionRate * 12)} über 12 Raten</span>}</small></div>
                  </div>
                </div>
                <div className="r-tools-details">
                  {/* Prüfung 2: VORHER ganz unten (am Rechner unter der Meldung; am Handy sah man nie, dass die Vorgabe 80 € das
                      Paket senken kann). NACHHER direkt unter dem Vorschlag, mit „(Vorgabe)“, solange niemand es verstellt hat. */}
                  <button type="button" className="r-tools-textknopf r-tools-budget-knopf" onClick={budgetAendern} title="Springt zum Regler „Budget im Monat“ unter den Fragen">Budget {budget} € im Monat{budget === 80 ? " (Vorgabe)" : ""} · ändern</button>
                  {satzFehlt && <p className="r-tools-tipp"><i className="on-punkt-farbe warn" aria-hidden="true" />Provision mit der Vorgabe {Math.round(satz * 100)}&nbsp;% gerechnet – dein persönlicher Satz war gerade nicht abrufbar. Lad die Seite neu, dann versucht das Werkzeug es noch einmal.</p>}
                  {e.budgetHinweis && <p className="r-tools-hinweiszeile"><i className="on-punkt-farbe warn" aria-hidden="true" /><span>{e.budgetHinweis}</span></p>}
                  <section className="r-tools-abschnitt">
                    <h3>Warum dieses Paket</h3>
                    <ul className="r-tools-punkte">{e.gruende.map((g) => <li key={g}><i className="on-punkt-farbe blau" aria-hidden="true" />{g}</li>)}</ul>
                  </section>
                  {LEISTUNG[e.paket.key] && (
                    <section className="r-tools-abschnitt">
                      <h3>Was drin ist</h3>
                      <ul className="r-tools-punkte">{LEISTUNG[e.paket.key].punkte.map((p) => <li key={p}><Haken groesse={14} />{p}</li>)}</ul>
                    </section>
                  )}
                  {e.alternative && (
                    <div className="r-tools-alternative">
                      <div>
                        <small>{e.alternativeText}</small>
                        <b>{e.alternative.label}</b>
                        <span>{e.alternative.abo ? "im Monat" : "einmalig"}, deine Provision {euro(Math.round(e.alternative.preisCents * satz))} je Rate.</span>
                      </div>
                      <em>{euro(e.alternative.preisCents)}</em>
                    </div>
                  )}
                </div>
              </>
            )}
          </Karte>

          {/* Prüfung 2: Die drei Sätze stehen im Code HINTER dem Vorschlag (Tab-Reihenfolge = Bild, auch einspaltig). Am Rechner
              stellt das Grid sie links unter die Fragen — so bleibt der Vorschlag rechts in seiner Spalte stehen. */}
          {e && (
            <Karte titel="Drei Sätze fürs Gespräch" hinweis="Kunde wird gesiezt · zum Vorlesen oder Kopieren" i={2} className="r-tools-karte-saetze">
              <div className="r-tools-saetze">
                {saetze.map((x, i) => (
                  <div key={x.t} className="r-tools-satz" style={{ ["--i" as any]: i }}>
                    <div className="r-tools-satz-kopf"><small>{x.t}</small><span>{i + 1} von 3</span></div>
                    <p ref={(el) => { satzRefs.current[i] = el; }}>{x.s}</p>
                    <div className="r-tools-satz-fuss">
                      {kopierFehler === i && <span className="on-fehlertext" role="alert">{KOPIER_FEHLER}</span>}
                      <button type="button" className={`r-tools-kopier${kopiert === i ? " kopiert" : ""}`} onClick={() => void kopieren(i, x.s)} aria-label={`Satz „${x.t}“ kopieren`}>
                        {kopiert === i ? <><Check size={14} aria-hidden="true" /> Kopiert</> : <><Copy size={14} strokeWidth={1.75} aria-hidden="true" /> Kopieren</>}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <p className="r-tools-fussnote r-tools-fussnote-abstand">Preise kommen aus dem FIAON-Katalog, dein Provisionssatz aus deinen Einstellungen. Über Konto, Karte und Rahmen entscheidet immer die Bank – das sagst du dem Kunden auch so.</p>
            </Karte>
          )}
        </div>
      </Seite>
    </div>
  );
}
