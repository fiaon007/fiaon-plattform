// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DIE KARTE „EIN MANDAT“ UND DER WEG ZUM HONORARRECHNER (01.01.2027, E-699/E-700)
//
// Ausfall:  Jede Unterseite, die Preisseite und die Privat-Startseite zeigen nur diese Karte oder ihren Namen. Sie holten die Sätze aus
//           shared/fiaon-global-verkauf.ts und luden damit den ganzen Vertragsmotor mit (rund 30 KB gepackt), bevor etwas zu sehen war.
// Jetzt:    Die Sätze der Karte stehen hier. fiaon-global-verkauf.ts setzt sie in VERKAUF_TEXTE ein und reicht alles weiter: weiter EINE Quelle.
//           Diese Datei bindet nur Preise und feste Sätze ein, nie fiaon-global-angebot*.ts (Wand: scripts/pruef-schriften.ts).
// ═══════════════════════════════════════════════════════════════════════════
import { SAETZE_BETRAEGE, handlung, hauptHandlung, satz, satzLand, weitererSatz } from "./fiaon-global-saetze";
import type { VerkaufSprache } from "./fiaon-global-verkauf-preise";

export interface VerkaufKarteText { auge: string; titel: string; zeile: string; punkte: string[]; preisLabel: string; knopf: string; fein: string; mitBetrag: boolean; zumGespraech: boolean }

/** Der Satz zum Kapitalrahmen: S9 und der Miami-Satz — die Spanne steht nie ohne ihn (Leitfaden 5.8). */
export const rahmenSatz = (s: VerkaufSprache): string => `${satz("S9", s)} ${weitererSatz("MIAMI", s)}`;
const B = SAETZE_BETRAEGE;

export const VERKAUF_KARTEN: Record<VerkaufSprache, { /** Der Name des Produkts in einer Zeile. */ kurz: string; karte: VerkaufKarteText; karteLand: { CH: VerkaufKarteText; AT: VerkaufKarteText } }> = {
  de: {
    kurz: "US-Gesellschaft mit aktiver Betreuung",
    karte: {
      auge: "Ein Mandat",
      titel: weitererSatz("PRODUKTNAME", "de"),
      zeile: "Gründung, Steuernummern, US-Büro und vollständig vorbereitete Anträge für Konten, Kreditkarten auf Wunsch und Finanzierung.",
      punkte: [
        "Im ersten Jahr enthalten: acht Bereiche",
        `Ihr Kapitalrahmen: ${B.de.rahmen}. ${rahmenSatz("de")}`,
        "Ein Mandat, ein Vertrag, ein Ansprechpartner.",
      ],
      preisLabel: "Mit Vertragsschluss",
      knopf: handlung("angebot", "de"),
      fein: `Endpreis; eine etwaige Umsatzsteuer ist enthalten. Mit der Absicherung Ihrer Finanzierung: Erfolgshonorar nach Ihrem Kapitalrahmen, mindestens ${B.de.erfolgMin}. Ab dem zweiten Jahr auf Wunsch: Jahresbetreuung für ${B.de.jahresbetreuung} im Jahr.`,
      mitBetrag: true,
      zumGespraech: false,
    },
    karteLand: {
      CH: {
        auge: "Ein Mandat",
        titel: weitererSatz("PRODUKTNAME", "de"),
        zeile: "Gründung, Steuernummern, US-Büro und vollständig vorbereitete Anträge für die Finanzierung.",
        punkte: [
          "Im ersten Jahr enthalten: Gründung, Steuernummern, US-Büro, Pflichten und Fristen",
          `Ihr Kapitalrahmen: ${B.de.rahmen}. ${rahmenSatz("de")}`,
          satz("S1", "de"),
        ],
        preisLabel: "Mit Vertragsschluss",
        knopf: handlung("angebot", "de"),
        fein: `Endpreis; eine etwaige Umsatzsteuer ist enthalten. Mit der Absicherung Ihrer Finanzierung: Erfolgshonorar nach Ihrem Kapitalrahmen, mindestens ${B.de.erfolgMin}. Ab dem zweiten Jahr auf Wunsch: Jahresbetreuung für ${B.de.jahresbetreuung} im Jahr.`,
        mitBetrag: true,
        zumGespraech: false,
      },
      AT: {
        auge: "Ein Mandat",
        titel: weitererSatz("PRODUKTNAME", "de"),
        zeile: "Wir gründen Ihre US-Gesellschaft, holen jede Unterlage ein und übernehmen im ersten Jahr Fristen und Meldungen.",
        punkte: [
          satz("S3", "de", "AT"),
          satz("S17", "de", "AT"),
        ],
        preisLabel: "Ihr Honorar",
        knopf: hauptHandlung("de", "AT"), // seit E-679 „Prüfung starten“ wie überall
        fein: weitererSatz("HONORAR-AT", "de"),
        mitBetrag: false,
        zumGespraech: false, // E-679: auch von der Österreich-Seite führt der Weg in die Prüfung (vorher: nur das Gespräch)
      },
    },
  },
  en: {
    kurz: "US company, formed and administered",
    karte: {
      auge: "One engagement",
      titel: weitererSatz("PRODUKTNAME", "en"),
      zeile: "Formation, tax identification numbers, US office and fully prepared applications for accounts, credit cards on request and financing.",
      punkte: [
        "Included in the first year: eight areas",
        `Your funding target: ${B.en.rahmen}. ${rahmenSatz("en")}`,
        "One engagement, one agreement, one dedicated contact.",
      ],
      preisLabel: "On engagement",
      knopf: handlung("angebot", "en"),
      fein: `Any VAT included. On provision of security for your financing: success fee set by your funding target, at least ${B.en.erfolgMin}. From the second year, on request: annual administration for ${B.en.jahresbetreuung} a year.`,
      mitBetrag: true,
      zumGespraech: false,
    },
    karteLand: {
      CH: {
        auge: "One engagement",
        titel: weitererSatz("PRODUKTNAME", "en"),
        zeile: "Formation, tax identification numbers, US office and fully prepared applications for financing.",
        punkte: [
          "Included in the first year: formation, tax identification numbers, US office, compliance",
          `Your funding target: ${B.en.rahmen}. ${rahmenSatz("en")}`,
          satz("S1", "en"),
        ],
        preisLabel: "On engagement",
        knopf: handlung("angebot", "en"),
        fein: `Any VAT included. On provision of security for your financing: success fee set by your funding target, at least ${B.en.erfolgMin}. From the second year, on request: annual administration for ${B.en.jahresbetreuung} a year.`,
        mitBetrag: true,
        zumGespraech: false,
      },
      AT: {
        auge: "One engagement",
        titel: weitererSatz("PRODUKTNAME", "en"),
        zeile: "We form your US company, assemble its documents in full and handle deadlines and filings in the first year.",
        punkte: [
          satz("S3", "en", "AT"),
          satz("S17", "en", "AT"),
        ],
        preisLabel: "Your fees",
        knopf: hauptHandlung("en", "AT"),
        fein: weitererSatz("HONORAR-AT", "en"),
        mitBetrag: false,
        zumGespraech: false, // E-679: auch von der Österreich-Seite führt der Weg in die Prüfung (vorher: nur das Gespräch)
      },
    },
  },
};

/**
 * Die Karte „Ein Mandat“ für eine Seite: die allgemeine Fassung — oder die der Länderseite (Schweiz ohne Konto und Karten,
 * Österreich nur Gründung und Unterlagen, ohne Betrag, mit dem Knopf zum Erstgespräch). `pfad` ist die Adresse der Seite.
 */
export function verkaufKarte(sprache: VerkaufSprache, pfad: string = ""): VerkaufKarteText {
  const land = satzLand(pfad);
  const T = VERKAUF_KARTEN[sprache];
  return land === "AT" ? T.karteLand.AT : land === "CH" ? T.karteLand.CH : T.karte;
}

/** Der Pfad des Konfigurators als eigene Seite — die alte Auftragsadresse bleibt, damit jeder Link und jede Anzeige ankommt. */
export function verkaufPfad(s: VerkaufSprache = "de", q?: { rahmen?: number }): string {
  const basis = s === "en" ? "/en/business/start" : "/business/start";
  return q?.rahmen ? `${basis}?rahmen=${q.rahmen}` : basis;
}
