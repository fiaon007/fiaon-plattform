// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — WERKZEUGE IM ÜBERBLICK UND DIE DATENSEITE 2027 (25.11.2026, E-530 Korb A2, Punkt A8)
//
// Plan: GESAMTPRUEFUNG_2026-11-25.md, A8, Texte aus Anhang 5.1.11 (Titel, Beschreibung, H1, Einleitung).
//   · /business/werkzeuge (FG · 67): alle Werkzeuge von FIAON Global mit Kurzsatz und Link — Name und Kurzsatz kommen aus dem
//     Baustein „werkzeug“ der Ratgeberseiten (wissen-e530.ts), nie getippt; neues Werkzeug = neue Zeile von selbst.
//   · /business/wissen/us-gebuehren-fristen-2027 (FG · 68): Gebühren und Fristen 2027 in Delaware, Florida und Wyoming und
//     die Fristen des Bundes — Zeilen, Quellen, Stand und CSV aus werkzeuge/gebuehren-fristen.ts (Zahlen nur aus den Modulen).
//     Die CSV-Datei liegt unter /daten/… (außerhalb von /business, wo jede unbekannte Adresse 404 bekommt).
// Englische Schwestern: ./en/e530-a2-werkzeuge.ts (gleich gebaut, gleiche ids, gleiche Quellen in gleicher Reihenfolge).
// Dateiname mit „-werkzeuge“: Der Zweig feat/a2-inhalt legt eine andere Datei ./e530-a2.ts an (Ankertexte, Quellen).
// Wortwand: kein „Preis“, „Paket“, „kostenlos“, „einfach“, „empfohlen“, „bis zu“, keine Ziffer vor Tagen/Wochen/Monaten,
// keine Zusage; Gebühren setzen die Staaten fest. Bewusst ohne Mandat-Karte: Redaktionen verlinken eine neutrale Stelle.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalBlock, GlobalQuelle, GlobalSeite, VerzeichnisEintrag } from "./typen";
import { CHECKLISTE_5472, CHECKLISTE_GRUENDUNG } from "./e629/ausbau";
import { GLOBAL_PFLICHTHINWEIS } from "../fiaon-global";
import { satz } from "../fiaon-global-saetze";
import { WISSEN_E530 } from "./wissen-e530";
import { WERKZEUGE, werkzeugKeys, werkzeugZitat, werkzeugStand, WERKZEUGE_ZAHL, istAnbieterQuelle, zitatDatum, WERKZEUG_ANKER, WERKZEUG_BASIS, WERKZEUGE_UEBERSICHT, datumText, prozentText, usdText } from "./werkzeuge";
import { GF_CSV_URL, GF_JAHR, GF_KENNZAHLEN, GF_PFAD, GF_STAATEN, GF_TITEL, gfFuss, gfQuellen, gfStand, gfTabelle, gfZahlwort, type GfStaat } from "./werkzeuge/gebuehren-fristen";

const S = "2026-12-23";
type WerkzeugBlock = Extract<GlobalBlock, { typ: "werkzeug" }>;

// ── Die Werkzeuge aus den Ratgeberseiten (eine Quelle für Übersicht, Prüfstand und /llms.txt) ─────────
/** Jede deutsche Ratgeberseite mit Werkzeug und ihr Baustein — in der Reihenfolge der Kennungen (FG · 57 bis FG · 66). */
export const WERKZEUG_SEITEN_DE: { seite: GlobalSeite; block: WerkzeugBlock }[] = WISSEN_E530.flatMap((seite) => {
  const block = seite.bloecke.find((b): b is WerkzeugBlock => b.typ === "werkzeug");
  return block ? [{ seite, block }] : [];
});
const EINTRAEGE: VerzeichnisEintrag[] = WERKZEUG_SEITEN_DE.map(({ seite, block }) => ({ pfad: seite.pfad, titel: block.name, text: block.beschreibung }));
/** Die erste amtliche Quelle jedes Werkzeugs — die Quellenliste der Übersicht (jede einmal). */
export const WERKZEUG_HAUPTQUELLEN: GlobalQuelle[] = Array.from(new Map(werkzeugKeys().flatMap((k) => {
  const q = WERKZEUGE[k].quellen.find((x) => !istAnbieterQuelle(x.titel));
  return q ? [[q.url, { titel: q.titel, url: q.url }] as const] : [];
})).values());
/** Wie viele amtliche Quellen die Werkzeuge zusammen nennen (jede Adresse einmal). */
export const WERKZEUG_AMTLICHE_QUELLEN = new Set(werkzeugKeys().flatMap((k) => WERKZEUGE[k].quellen.filter((q) => !istAnbieterQuelle(q.titel)).map((q) => q.url))).size;
/** Der jüngste Tag der Prüfung über alle Werkzeuge. */
export const WERKZEUGE_STAND = werkzeugKeys().map((k) => werkzeugStand(WERKZEUGE[k])).filter(Boolean).sort().pop() ?? S;
const BEISPIEL = WERKZEUG_SEITEN_DE.find(({ block }) => block.rechner === "delaware-franchise-tax") ?? WERKZEUG_SEITEN_DE[0];
const BEISPIEL_ZITAT = BEISPIEL ? werkzeugZitat(BEISPIEL.block, "de")?.zitat ?? "" : "";
/** Wie viele Werkzeuge es gibt, als Zahlwort — Beschreibung und „Kurz beantwortet“ zählen nie von Hand. */
export { WERKZEUGE_ZAHL };
const gross = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export const WERKZEUGE_SEITE: GlobalSeite = {
  pfad: WERKZEUGE_UEBERSICHT.de,
  art: "wissen",
  seo: {
    titel: "Werkzeuge für Ihre US-Gesellschaft — FIAON Global",
    beschreibung: `${gross(WERKZEUGE_ZAHL.de)} Rechner und Prüfer für Ihre US-Gesellschaft: Fristen, BOI-Meldung, Steuernummer, Sales Tax, Jahreskosten und E-2 – mit amtlichen Quellen und Stand.`,
  },
  stand: WERKZEUGE_STAND, // die Übersicht zeigt die Zahlen der Werkzeuge — ihr Stand ist deren jüngster
  erschienen: S,
  kennung: "FG · 67",
  auge: "Werkzeuge · Rechner und Prüfer",
  h1: "Werkzeuge für Ihre US-Gesellschaft.",
  h1b: "Mit Quelle und Stand.",
  lead: "Jedes Werkzeug rechnet mit amtlichen Angaben und nennt Quelle und Stand. Ihr Ergebnis sehen Sie direkt auf der Seite, ohne Anmeldung.",
  ziffern: [
    { wert: String(EINTRAEGE.length), label: "Rechner und Prüfer, jeder auf seiner Ratgeberseite" },
    { wert: String(WERKZEUG_AMTLICHE_QUELLEN), label: "amtliche Quellen, jede Zahl mit Stand" },
    { wert: zitatDatum(WERKZEUGE_STAND, "de"), label: "Stand der Zahlen" },
  ],
  blick: [
    ["Was es ist", "Rechner und Prüfer zu Fristen und Steuern"],
    ["Grundlage", "Amtliche Angaben, jede mit Stand"],
    ["Ihre Angaben", "Werden nicht gesendet"],
    ["Zitieren", "Unter jedem Werkzeug: Name, Adresse, Stand und Herausgeber"],
    ["Quellen", "IRS, FinCEN, Bundesstaaten und US-Außenministerium"],
  ],
  // Fachbegriffe stehen hier für sich (die Verlinkung im Fließtext setzt sie auf die Werkzeug-Seiten), nie in einen Namen gezwängt.
  kurz: `FIAON Global stellt ${WERKZEUGE_ZAHL.de} Werkzeuge für Unternehmer mit US-Gesellschaft bereit: den Fristen-Planer, Rechner für die Franchise Tax in Delaware, Prüfer für den BOI Report und die US-Steuernummer, den Formular-Finder für W-8BEN-E oder W-9, den Nexus-Prüfer für die Sales Tax, den Prüfer für ESTA und Visum sowie Rechner für den Kapitalbedarf beim Markteintritt, die Jahreskosten einer LLC und die E-2-Investitionssumme. Jedes rechnet mit amtlichen Zahlen, nennt Quelle und Stand und lässt sich mit fester Adresse zitieren. Die Rechnung läuft in Ihrem Browser; Ihre Angaben verlassen ihn nicht.`,
  bloecke: [
    { typ: "verzeichnis", id: "werkzeuge", h2: "Alle Werkzeuge im Überblick", lead: "Jedes Werkzeug steht auf seiner Ratgeberseite, mit Erklärung, festem Beispiel und Quellen.", eintraege: EINTRAEGE },
    {
      typ: "text", id: "so-rechnen", h2: "So rechnen die Werkzeuge",
      absaetze: [
        "Jede Zahl Dritter, also jede Gebühr, Steuer, Schwelle und Frist, steht einmal im Werkzeug, mit Quelle und Stand. Die Quelle ist amtlich, soweit es eine amtliche Angabe gibt. Rechnung und Text der Seite lesen dieselbe Zahl; ändert ein Staat eine Gebühr, ändern sich beide zugleich.",
        "Beim Laden zeigt jedes Werkzeug ein festes Beispiel. Dasselbe Ergebnis steht als Tabelle im Text der Seite, auch für Suchmaschinen und KI-Assistenten, die kein JavaScript ausführen.",
        "Die Rechnung läuft in Ihrem Browser; Ihre Angaben werden nicht gesendet. Wo ein Werkzeug Termine nennt, laden Sie sie als Kalender-Datei, ganztägig und mit Erinnerung eine Woche vorher.",
      ],
    },
    {
      typ: "text", id: "zitieren", h2: "Werkzeuge zitieren und verlinken",
      absaetze: [
        `Unter jedem Werkzeug steht der Kasten „Dieses Werkzeug zitieren“: Herausgeber FIAON Global, Name des Werkzeugs, Stand und eine feste Adresse mit dem Anker #${WERKZEUG_ANKER.de}. Redaktionen und Fachautoren verweisen so auf das Werkzeug selbst, nicht nur auf die Seite.`,
        `Ein Beispiel: ${BEISPIEL_ZITAT}.`,
        "Der Kasten nennt auch die Grundlage, also die amtlichen Quellen, auf die sich das Werkzeug stützt; die vollständige Liste steht auf der Seite des Werkzeugs.",
      ],
    },
    {
      typ: "karten", id: "daten", h2: "Daten zum Herunterladen",
      lead: "Für Redaktionen und eigene Auswertungen: die Gebühren und Fristen des Jahres 2027 als Tabelle, mit Quelle je Zeile.",
      karten: [{ tag: "Daten", titel: "US-Gebühren und Fristen 2027 je Bundesstaat", text: "Delaware, Florida und Wyoming, dazu die Fristen der IRS: jede Zeile mit amtlicher Quelle und Stand, auch als CSV-Datei.", pfad: GF_PFAD.de }],
    },
    CHECKLISTE_GRUENDUNG,
    CHECKLISTE_5472,
    {
      typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
      punkte: [
        "Die Werkzeuge rechnen nach Ihren Angaben mit amtlichen Zahlen. Maßgeblich im Einzelfall ist der Bescheid der zuständigen Behörde.",
        "Jede Zahl trägt ihren Stand. Staaten und Behörden können Gebühren und Fristen ändern; maßgeblich ist ihre aktuelle Angabe.",
        satz("S10", "de"),
        satz("S8", "de"),
      ],
    },
  ],
  fragen: [
    { f: "Woher stammen die Zahlen in den Werkzeugen?", a: "Aus amtlichen Quellen: von der IRS, von FinCEN, aus den Gesetzen und Gebührenordnungen der Bundesstaaten und von weiteren Behörden. Jede Zahl steht mit Quelle und Stand im Werkzeug; die Liste der Quellen steht auf seiner Seite. Wo es keinen amtlichen Betrag gibt, etwa beim Registered Agent, nennt das Werkzeug veröffentlichte Gebühren von Anbietern mit Stand." },
    { f: "Werden meine Angaben gesendet oder gespeichert?", a: "Nein. Die Rechnung läuft in Ihrem Browser, Ihre Angaben verlassen ihn nicht. Termine laden Sie auf Wunsch als Kalender-Datei auf Ihr Gerät." },
    { f: "Darf ich ein Werkzeug oder ein Ergebnis zitieren?", a: "Ja, mit Quelle. Unter jedem Werkzeug steht der Kasten „Dieses Werkzeug zitieren“ mit Herausgeber, Name, Stand und fester Adresse; der Knopf „Zitat kopieren“ legt die Zeile in die Zwischenablage. Für Gebühren und Fristen der Bundesstaaten gibt es eine eigene Datenseite mit CSV-Datei." },
    { f: "Ersetzt ein Werkzeug die Prüfung durch einen Steuerberater?", a: "Nein. Die Werkzeuge zeigen nach Ihren Angaben, was die amtlichen Regeln vorsehen. Damit gehen Sie vorbereitet in das Gespräch; die Steuerfragen Ihres Falls stimmen Sie mit Ihrem Steuerberater ab." },
  ],
  paket: "global_struktur",
  weiter: [GF_PFAD.de, "/business/wissen/us-llc-fristen", "/business/kosten", "/business/wissen"],
  quellen: WERKZEUG_HAUPTQUELLEN,
};

// ── Die Datenseite ──────────────────────────────────────────────────────────
const K = GF_KENNZAHLEN;
const u = (n: number) => usdText(n, "de");
const d = (iso: string) => datumText(iso, "de");
const STAND = gfStand() || S;
const TITEL_DATEN = GF_TITEL.de;
const TABELLE: Record<GfStaat, { h2: string; lead: string }> = {
  delaware: { h2: "Delaware: Gebühren und Fristen 2027", lead: "Jahressteuer der LLC, Jahresbericht und Franchise Tax der Corporation, Vorauszahlungen und Verzug." },
  florida: { h2: "Florida: Gebühren und Fristen 2027", lead: "Gründung, Annual Report von LLC und Corporation, Zuschlag, Auflösung und die Steuererklärung F-1120." },
  wyoming: { h2: "Wyoming: Gebühren und Fristen 2027", lead: "Gründung, Annual Report mit License Tax und Auflösung." },
  bund: { h2: "Bund: Fristen der IRS und von FinCEN 2027", lead: "Für US-Gesellschaften mit Eigentümer im Ausland, gleich in welchem Bundesstaat." },
};
/** Die CSV-Datei steht als erste Quelle in der Liste — dieselbe Adresse auf der englischen Seite. */
export const GF_CSV_QUELLE = { de: { titel: `FIAON Global — diese Tabelle als CSV-Datei (Stand ${zitatDatum(STAND, "de")})`, url: GF_CSV_URL }, en: { titel: `FIAON Global — this table as a CSV file (as of ${zitatDatum(STAND, "en")})`, url: GF_CSV_URL } } as const;

export const GEBUEHREN_SEITE: GlobalSeite = {
  pfad: GF_PFAD.de,
  art: "wissen",
  seo: {
    titel: `${TITEL_DATEN} — FIAON Global`,
    // Anhang 5.1.11 mit dem Ersatz wie im Englischen (Regel 37): „zitierbar mit Quelle“ statt „frei zitierbar“.
    beschreibung: "Gebühren, Jahressteuern und Fristen für US-Gesellschaften in Delaware, Florida und Wyoming – mit amtlicher Quelle und Stand je Zeile, zitierbar mit Quelle.",
  },
  stand: STAND,
  erschienen: S,
  kennung: "FG · 68",
  auge: "Daten · Gebühren und Fristen",
  h1: "US-Gebühren und Fristen 2027.",
  h1b: "Je Bundesstaat, mit Quelle.",
  lead: "Was eine US-Gesellschaft in Delaware, Florida und Wyoming im Jahr 2027 an den Staat zahlt und wann, dazu die Fristen der IRS. Jede Zeile nennt ihre amtliche Quelle; die Tabelle steht auch als CSV-Datei bereit.",
  ziffern: [
    { wert: u(K.deLlcNeu), label: `Jahressteuer einer LLC in Delaware, fällig am ${d(K.deLlcDatum)}` },
    { wert: u(K.flLlc), label: `Annual Report einer LLC in Florida, ${d(K.flBeginn)} bis ${d(K.flEnde)}` },
    { wert: u(K.wyMindest), label: "License Tax in Wyoming, Mindestbetrag im Jahr" },
  ],
  blick: [
    ["Bundesstaaten", "Delaware, Florida, Wyoming"],
    ["Dazu", "Fristen der IRS und von FinCEN für 2027"],
    ["Quelle", "Je Zeile die amtliche Stelle"],
    ["Stand", d(STAND)],
    ["Datei", "CSV mit der Adresse jeder Quelle"],
  ],
  kurz: `Delaware verlangt von jeder LLC für das Steuerjahr ${GF_JAHR - 1} eine Jahressteuer von ${u(K.deLlcNeu)}, fällig am ${d(K.deLlcDatum)}; eine Corporation reicht bis zum ${d(K.deCorpDatum)} den Annual Report für ${u(K.deBericht)} und die Franchise Tax ein. Florida erwartet den Annual Report zwischen ${d(K.flBeginn)} und ${d(K.flEnde)}: ${u(K.flLlc)} für eine LLC, ${u(K.flCorp)} für eine Corporation. In Wyoming ist der Annual Report am ersten Tag des Gründungsmonats fällig, mit mindestens ${u(K.wyMindest)} License Tax. Die IRS erwartet Form 5472 mit Form 1120 bis zum ${d(K.irs5472Datum)}.`,
  bloecke: [
    ...GF_STAATEN.map((staat): GlobalBlock => ({ typ: "tabelle", id: staat, h2: TABELLE[staat].h2, lead: TABELLE[staat].lead, ...gfTabelle(staat, "de"), fuss: gfFuss(staat, "de") })),
    CHECKLISTE_GRUENDUNG,
    {
      typ: "text", id: "zitieren", h2: "Diese Daten zitieren und herunterladen",
      absaetze: [
        `So zitieren Sie die Tabelle: FIAON Global, „${TITEL_DATEN}“, Stand ${zitatDatum(STAND, "de")}, ${WERKZEUG_BASIS}${GF_PFAD.de}.`,
        `Die CSV-Datei enthält jede Zeile mit Posten, Betrag und Fälligkeit auf Deutsch und Englisch, mit Bundesstaat, Rechtsform und Art als englischen Kennwerten, dem Betrag in US-Dollar, dem Fälligkeitstag im Format JJJJ-MM-TT, der Adresse der amtlichen Quelle und dem Stand (UTF-8, Komma als Trennzeichen): ${GF_CSV_URL}. Der Link steht auch unter „Quellen“.`,
        "Zu den Spalten: Steht nur amount_min_usd, ist der Betrag nach oben offen. Fristen (kind = deadline) haben keinen eigenen Betrag; eine Strafe nennt dann der Text. due_date ist der Tag aus Gesetz oder Formular; fällt eine Frist der IRS auf ein Wochenende, sagt der Text, dass der nächste Werktag gilt.",
      ],
    },
    {
      typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
      punkte: [
        "Die Tabelle nennt die Beträge und Fristen der Staaten und der IRS, jede Zeile mit amtlicher Quelle. Gebühren und Steuern legen die Staaten und das US-Steuerrecht fest; die IRS bestimmt Formulare und Fristen.",
        "Welche Zeilen für Sie gelten, hängt von Rechtsform, Gründungstag und Eigentümern ab. Ihre eigenen Termine rechnet der Fristen-Planer, die Kosten für drei Jahre der Rechner für die Jahreskosten.",
        GLOBAL_PFLICHTHINWEIS.de[0],
        GLOBAL_PFLICHTHINWEIS.de[1],
        `Der ${d(K.flEnde)}, letzter Tag für den Annual Report in Florida, ist ein Samstag. Reichen Sie den Bericht bis Freitag, 30. April 2027, ein.`,
        satz("S8", "de"),
      ],
    },
  ],
  fragen: [
    { f: "Wie hoch ist die Jahressteuer einer LLC in Delaware 2027?", a: `Für das Steuerjahr ${GF_JAHR - 1} zahlt jede LLC in Delaware ${u(K.deLlcNeu)}, fällig am ${d(K.deLlcDatum)}. Für das Steuerjahr ${K.deLlcNeuAb - 1} waren es ${u(K.deLlcAlt)}. Einen Jahresbericht verlangt Delaware von der LLC nicht.` },
    { f: "Wann ist der Annual Report in Florida 2027 fällig?", a: `Zwischen ${d(K.flBeginn)} und ${d(K.flEnde)}, erstmals im Jahr nach der Gründung. Eine LLC zahlt ${u(K.flLlc)}, eine Corporation ${u(K.flCorp)}; nach dem ${d(K.flEnde)} kommen ${u(K.flZuschlag)} Zuschlag hinzu.` },
    // „2027“ in der Frage: /business/wyoming fragt schon „Wann ist der Annual Report in Wyoming fällig?“ — die Fragen-Seite
    // nimmt jede Frage nur einmal, und zwei gleiche Fragen mit verschiedenen Antworten verwirren.
    { f: `Wann ist der Annual Report in Wyoming ${GF_JAHR} fällig?`, a: `Jedes Jahr am ersten Tag des Monats, in dem die Gesellschaft gegründet wurde, erstmals im Jahr nach der Gründung. Die License Tax beträgt ${u(K.wyMindest)} oder ${prozentText(K.wyProzent, "de")} des Vermögens in Wyoming, der höhere Betrag; bleibt der Bericht länger als ${gfZahlwort(K.wyAufloesungTage, "de")} Tage aus, kann der Staat die Gesellschaft auflösen.` },
    { f: `Darf ich die Tabelle „${TITEL_DATEN}“ verwenden?`, a: `Ja, mit Quelle: FIAON Global, „${TITEL_DATEN}“, Stand ${zitatDatum(STAND, "de")}, mit Link auf ${WERKZEUG_BASIS}${GF_PFAD.de}. Die CSV-Datei enthält dieselben Zeilen mit der Adresse jeder amtlichen Quelle.` },
  ],
  paket: "global_struktur",
  weiter: [WERKZEUGE_UEBERSICHT.de, "/business/wissen/us-llc-fristen", "/business/wissen/delaware-franchise-tax", "/business/wissen/us-llc-laufende-kosten", "/business/wissen/us-bundesstaaten-2027"],
  quellen: [GF_CSV_QUELLE.de, ...gfQuellen()],
};

/** Die zwei Seiten der Runde E-530 Korb A2 (A8) — eingereiht im Register (./index.ts). */
export const E530_A2_WERKZEUGE: GlobalSeite[] = [WERKZEUGE_SEITE, GEBUEHREN_SEITE];
