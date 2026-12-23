// ═══════════════════════════════════════════════════════════════════════════
// /justin-schwarzott · /en/justin-schwarzott — die Personenseite des Gründers (E-530, 25.11.2026)
//
// Für die Suche nach seinem Namen und für KI-Suchen die eine Heimat der Person: Gründer und Director der FIAON LTD.
// Die Seite erscheint in der Vorlage der Business-Unterseiten (global-seite.tsx → GlobalSeitenAnsicht) — wie die Vertrauensseite
// (ist-fiaon-serioes.tsx). Sein Porträt steht seit E-542 als gläserner Gegenstand im Auftakt (auftakt/plan.ts, „team“), mit dem
// sichtbaren Hinweis „Porträt mit KI erstellt“ direkt am Bild.
// Text, Fakten und FAQ: shared/fiaon-gruender-seite.ts (dieselben Sätze stehen im Vorab-HTML, server/lib/fiaon-global-seo.ts).
// Die Presse-Zeile steht im Abschnitt „In der Presse“ — das Vertrauens-Band lässt sie hier weg (je Seite genau einmal).
// ═══════════════════════════════════════════════════════════════════════════
import { useSprache } from "@/i18n/sprache";
import { GlobalSeitenAnsicht } from "@/pages/site/global-seite";
import { GRUENDER_SEITE } from "@shared/fiaon-gruender-seite";
import "@/styles/global-person.css";

export default function JustinSchwarzottSeite() {
  const sp = useSprache() === "en" ? "en" : "de";
  return <GlobalSeitenAnsicht s={GRUENDER_SEITE[sp]} zusatz={{ presseImText: true }} />;
}
