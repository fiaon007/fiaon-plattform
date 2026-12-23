// ═══════════════════════════════════════════════════════════════════════════
// STARTSEITE fiaon.com/ und /en — ABSCHNITT „NACH THEMA“ (25.11.2026, E-530 Korb A Teil 2, Punkt A7a)
//
// Befund der Gesamtprüfung (25.11.2026): Die Startseite verlinkte im Text nur sechs Ziele; die stärkste Seite gab kaum Kraft
// an die Fachseiten weiter. Dieser Abschnitt nennt zwölf Fachseiten mit eigenem, beschreibendem Ankertext.
// Wortlaut: Gesamtprüfung, Anhang 5.1.5 (Technik-Prüfer), mit der dort genannten Änderung: Die Zeile
// „US-Geschäftskonto: der Antrag“ fehlt bewusst — im selben Abschnitt stehen Österreich und die Schweiz, und die stehen
// nie neben Konto, Karte oder Finanzierung (Leitfaden 5.12). Die Kontoseite ist über Menü und Fuß verlinkt.
//
// EINE Quelle für die sichtbare Seite (client/src/components/site/global/GlobalThemen.tsx) und den Vorab-Text für
// Suchmaschinen (shared/fiaon-seo-seiten.ts → startAbschnitte). Bewusst ohne Importe: Die SEO-Tabelle lädt jeder Browser.
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 23.12.2026: Der Abschnitt ist fertig, aber auf der Startseite ausgeschaltet — ihr Aussehen wird gerade neu gewählt (E-618) und
 * bleibt bis dahin, wie es ist. EIN Schalter für alle drei Stellen: die sichtbare Seite (business.tsx), den Vorab-Text für
 * Suchmaschinen (shared/fiaon-seo-seiten.ts) und die Prüfstände. Einschalten = true, dann den Stand von „/“ mitziehen.
 */
export const START_THEMEN_SICHTBAR: boolean = false;

export interface StartThemaLink { pfad: string; text: string }

export interface StartThemen {
  auge: string;
  h2: string;
  gruppen: { titel: string; links: StartThemaLink[] }[];
}

export const START_THEMEN: Record<"de" | "en", StartThemen> = {
  de: {
    auge: "Nach Thema",
    h2: "Ihre US-Gesellschaft, Thema für Thema",
    gruppen: [
      {
        titel: "Gründung, Steuernummern, Pflichten",
        links: [
          { pfad: "/business/us-firmengruendung", text: "US-Firma gründen: der Weg zur LLC" },
          { pfad: "/business/ein-itin", text: "EIN und ITIN beantragen" },
          { pfad: "/business/us-pflichten", text: "Form 5472 und US-Pflichten" },
          { pfad: "/business/wissen/us-steuernummer", text: "Welche US-Steuernummer brauche ich?" },
          { pfad: "/business/wissen/us-llc-fristen", text: "US-LLC Fristen im Kalender" },
          { pfad: "/business/wissen/us-llc-laufende-kosten", text: "Jährliche Kosten einer US-LLC" },
        ],
      },
      {
        titel: "Bundesstaat und Herkunft",
        links: [
          { pfad: "/business/delaware", text: "LLC in Delaware" },
          { pfad: "/business/florida", text: "LLC in Florida" },
          { pfad: "/business/wyoming", text: "LLC in Wyoming" },
          { pfad: "/business/aus-deutschland", text: "US-Gesellschaft aus Deutschland" },
          { pfad: "/business/aus-der-schweiz", text: "US-Gesellschaft aus der Schweiz" },
          { pfad: "/business/aus-oesterreich", text: "US-Firma aus Österreich" },
        ],
      },
    ],
  },
  en: {
    auge: "By topic",
    h2: "Your US company, topic by topic",
    gruppen: [
      {
        titel: "Formation, tax IDs, compliance",
        links: [
          { pfad: "/en/business/us-company-formation", text: "US company formation for non-residents" },
          { pfad: "/en/business/ein-itin", text: "Applying for an EIN and ITIN" },
          { pfad: "/en/business/us-compliance", text: "Form 5472 and US compliance" },
          { pfad: "/en/business/knowledge/us-tax-id-number", text: "Which US tax ID do I need?" },
          { pfad: "/en/business/knowledge/us-llc-deadlines", text: "US LLC deadlines in your calendar" },
          { pfad: "/en/business/knowledge/us-llc-annual-costs", text: "Annual costs of a US LLC" },
        ],
      },
      {
        titel: "State and home country",
        links: [
          { pfad: "/en/business/delaware", text: "LLC in Delaware" },
          { pfad: "/en/business/florida", text: "LLC in Florida" },
          { pfad: "/en/business/wyoming", text: "LLC in Wyoming" },
          // Prüfung 25.11.: nicht „From Germany“ (= Menü-Label, sagt nichts über das Thema) — gleichwertig zu „US-Gesellschaft aus …“.
          { pfad: "/en/business/from-germany", text: "A US company from Germany" },
          { pfad: "/en/business/from-switzerland", text: "A US company from Switzerland" },
          { pfad: "/en/business/from-austria", text: "A US company from Austria" },
        ],
      },
    ],
  },
};

/** Augenzeile und Gruppentitel als eine Zeile — der Text des Abschnitts im Vorab-Text (so sieht ihn der Besucher über den Links). */
export const startThemenZeile = (sp: "de" | "en"): string => `${START_THEMEN[sp].auge}: ${START_THEMEN[sp].gruppen.map((g) => g.titel).join(" · ")}`;

/** Alle Links des Abschnitts in der Reihenfolge der Seite — für den Vorab-Text und den Prüfstand. */
export const startThemenLinks = (sp: "de" | "en"): StartThemaLink[] => START_THEMEN[sp].gruppen.flatMap((g) => g.links);
