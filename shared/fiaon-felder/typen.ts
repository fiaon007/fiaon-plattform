// ═══════════════════════════════════════════════════════════════════════════
// BERATUNGSFELDER — DAS DATENMODELL DER LEISTUNGSSEITEN IM A-STIL (E-633, 23.12.2026)
//
// Eine Seite ist eine Liste von Abschnitten. Reihenfolge, Ton und Form wählt jede Seite selbst —
// so sehen die Seiten verwandt aus, aber nie gleich (Justin: „Unterseiten dürfen nicht alle gleich aussehen“).
// Text steht nur hier (reines TypeScript, vom Server lesbar), das Aussehen in client/src/components/felder.
// Honorare stehen auf diesen Seiten nicht (Justin, 23.12.2026); sie nennt das persönliche Angebot.
// ═══════════════════════════════════════════════════════════════════════════

export type Ton = "nacht" | "tiefe" | "papier";

/** Die Bühne oben. Sechs Formen, damit benachbarte Seiten sich unterscheiden. */
export interface Held {
  form: "weit" | "spalte" | "horizont" | "akte" | "geteilt" | "mitte";
  bild: string;
  /** Alternativtext des Bildes. */
  alt: string;
  /** Bildausschnitt, z. B. "70% 40%". */
  lage?: string;
  /** Eigener Ausschnitt fürs Handy: Dort steht das Bild über dem Text und zeigt nur gut ein Drittel seiner Breite. Ohne Angabe gilt `lage`. */
  lageHandy?: string;
  film?: string;
  /** Weitere Bilder für die Form „geteilt“ (mit Beschriftung). */
  bilder?: { bild: string; name: string; zeile: string; ziel?: string; nachweis?: string }[];
  /** Die Hauptzeile. Kurz: höchstens etwa 34 Zeichen. */
  h1: string;
  /** Zweite Zeile der Hauptzeile, ruhiger gesetzt. */
  h1b?: string;
  lead: string;
  /** Beschriftung des dunklen Feldes unten: führt zum Werkzeug der Seite. */
  werkzeug: { titel: string; zeile: string };
}

/** Ein Baustein auf einem Musterblatt. */
export type BlattTeil =
  | { t: "text"; s: string }
  | { t: "zwischen"; s: string }
  | { t: "liste"; z: string[] }
  | { t: "ampel"; z: [string, "gruen" | "gelb" | "rot"][] }
  | { t: "balken"; z: [string, number, string][] }
  | { t: "tabelle"; kopf?: string[]; z: string[][] }
  | { t: "kurve"; p: number[]; p2?: number[]; von: string; bis: string }
  | { t: "plan"; spalten: string[]; z: [string, number, number][] }
  | { t: "zahl"; w: string; l: string }
  | { t: "haken"; z: [string, boolean][] }
  | { t: "stempel"; s: string };

export interface Blatt { titel: string; unter?: string; teile: BlattTeil[] }

export interface Schritt { titel: string; zeit?: string; text: string; bild?: string }

export type Wer = "fiaon" | "partner" | "sie";

type AbschnittArt =
  /** Ein großer Satz, der beim Lesen Wort für Wort heller wird. */
  | { art: "satz"; ton: Ton; text: string; dazu?: string }
  /** Das Arbeitsergebnis als Musterblätter. form „stapel“: klebend mit Liste; „tisch“: nebeneinander zum Wischen. */
  | { art: "exponat"; ton: Ton; form: "stapel" | "tisch"; h2: string; lead?: string; bild?: string; vermerk: string; punkte: { titel: string; text: string; blatt: Blatt }[] }
  /** Anlässe. „zeilen“: große Zeilen mit Bild beim Darüberfahren; „streifen“: Bildtafeln zum Wischen; „paar“: zwei Spalten ohne Bild. */
  | { art: "lagen"; ton: Ton; form: "zeilen" | "streifen" | "paar"; h2: string; lead?: string; punkte: { titel: string; text: string; bild?: string }[] }
  /** Das Werkzeug der Seite (Komponente aus client/src/components/felder/werkzeuge/<slug>.tsx). `klartext`: derselbe Inhalt als Text für Suchmaschinen. */
  | { art: "werkzeug"; ton: Ton; h2: string; lead: string; hinweis?: string; klartext: string }
  /** Ablauf. „klebend“: Bild bleibt stehen, Schritte laufen; „linie“: waagerechte Linie; „leiter“: große Zeilen untereinander. */
  | { art: "weg"; ton: Ton; form: "klebend" | "linie" | "leiter"; h2: string; lead?: string; bild?: string; schritte: Schritt[] }
  /** Wer übernimmt was. Aufgaben mit Filter „FIAON / Partner / Sie“. Stehen hinter „partner“ mehrere Berufe, nennt der dritte Wert den,
   *  der diese Aufgabe macht („Zollagent“) — sonst stünde bei jeder Aufgabe die ganze Liste. */
  | { art: "rollen"; ton: Ton; h2: string; lead?: string; partner: string; aufgaben: [string, Wer, string?][] }
  | { art: "vergleich"; ton: Ton; h2: string; lead?: string; kopf: string[]; zeilen: string[][]; betont?: number; fuss?: string }
  /** Rechenbeispiel mit erfundener Firma — immer als solches gekennzeichnet. */
  | { art: "beispiel"; ton: Ton; h2: string; lead: string; zahlen: { wert: string; label: string }[]; text?: string[]; vermerk: string }
  /** Randloses Bild mit einem Satz. */
  | { art: "bildband"; bild: string; alt: string; lage?: string; lageHandy?: string; film?: string; satz: string; zeile?: string }
  /** Fakten Dritter, je mit Quelle. */
  | { art: "fakten"; ton: Ton; h2: string; punkte: { wert: string; label: string; quelle: string; url: string }[] }
  /** `mehr` (E-700): eine Link-Zeile unter den Absätzen, führt auf eine andere Seite des Hauses (`ziel` = Adresse in der Sprache der Seite). */
  | { art: "text"; ton: Ton; h2: string; absaetze: string[]; seite?: { titel: string; punkte: string[] }; mehr?: { text: string; ziel: string } }
  /** Was zur Leistung gehört und was nicht — ohne Beträge (Justin, 23.12.2026: „Keine Honorare“). */
  | { art: "umfang"; h2: string; text: string; stufen?: { name: string; text: string }[]; /** „wahl“: Die Stufen sind Varianten, kein Nacheinander: Punkte statt Ziffern. */ stufenArt?: "wahl"; enthalten: string[]; nicht: string[]; /** Eigene Titel der beiden Listen, wenn sie nur für einen Teil gelten. */ listen?: [string, string] }
  | { art: "grenzen"; ton: Ton; h2: string; punkte: { titel: string; text: string }[] }
  | { art: "fragen"; ton: Ton; h2: string; fragen: { f: string; a: string }[] };
/** Jeder Abschnitt darf eine eigene Augenzeile tragen (kleine Zeile über der Überschrift). Fehlt sie, steht dort das Wort
 *  seiner Art aus worte.ts („Der Ablauf“, „Zum Ausprobieren“ …). Leerer Text: keine Augenzeile. */
export type Abschnitt = AbschnittArt & { auge?: string };

export interface FeldSeite {
  /** Kennung = Dateiname = letzter Teil der Adresse. */
  slug: string;
  seo: { titel: string; beschreibung: string };
  held: Held;
  abschnitte: Abschnitt[];
  /** Drei Kennungen verwandter Leistungen. */
  verwandt: [string, string, string];
  /** Der Schluss: Überschrift und ein Satz über dem Knopf. */
  schluss: { h2: string; text: string; bild: string };
  /** Haupt-Handlung: neue Leistungen „gespraech“, Gründung und Finanzierung „angebot“. */
  handlung?: "gespraech" | "angebot";
  /** Amtliche oder andere Quellen am Seitenende. */
  quellen?: { titel: string; url: string }[];
  /** E-700: Tag der letzten inhaltlichen Änderung dieser einen Seite (JJJJ-MM-TT), wenn er nach FELD_STAND liegt — für Sitemap und Datenblock. */
  geaendert?: string;
}
