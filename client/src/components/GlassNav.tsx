// ═══════════════════════════════════════════════════════════════════════════
// DER KOPF JEDER SEITE — eine Weiche zwischen den zwei Welten.
//
// 19.09.2026: Im Business-Bereich (/business, /en/business oder ?bereich=business) zeigt jede Seite den Kopf von FIAON Global — ohne
// „Konto eröffnen“, Login und Privatkunden-Themen (Justin: „Business-Kunden sollen nicht auf die Privatkunden-Seite“). Sonst der Kopf
// der Privat-Welt: components/site/privat/PrivatKopf.tsx (E-699, 01.01.2027; vorher stand hier die schwebende Glas-Leiste).
// ═══════════════════════════════════════════════════════════════════════════
import GlobalNav from "@/components/site/GlobalNav";
import PrivatKopf from "@/components/site/privat/PrivatKopf";
import { useBusinessBereich } from "@/lib/bereich";

interface GlassNavProps {
  /** Erzwingt den Rahmen von FIAON Global — z. B. die Zahlungsseite eines Firmenauftrags ohne ?bereich=business. */
  bereich?: "business";
  /** Der Grund der Seite oben: Auf dunklen Seiten ist die Linie nachtblau. */
  grund?: "hell" | "dunkel";
  // 25.09.2026 (E-241): „bonitaetsauskunft" — die Seitenfamilie unter /bonitaetsauskunft hebt ihren Menüpunkt hervor.
  activePage?: "startseite" | "privatkunden" | "business" | "was-ist-fiaon" | "plattform-konzept" | "login" | "investoren" | "karriere" | "presse" | "partner" | "datenraum" | "team" | "demo" | "ratgeber" | "kontakt" | "bonitaetsauskunft";
}

export default function GlassNav({ bereich, ...rest }: GlassNavProps) {
  const business = useBusinessBereich() || bereich === "business";
  return business ? <GlobalNav /> : <PrivatKopf {...rest} />;
}
