// ═══════════════════════════════════════════════════════════════════════════
// DER FUSS JEDER SEITE — eine Weiche zwischen den zwei Welten (19.09.2026, siehe GlassNav.tsx).
// Der Fuß der Privat-Welt steht in components/site/privat/PrivatFuss.tsx (E-699, 01.01.2027).
// ═══════════════════════════════════════════════════════════════════════════
import GlobalFuss from "@/components/site/GlobalFuss";
import PrivatFuss from "@/components/site/privat/PrivatFuss";
import { useBusinessBereich } from "@/lib/bereich";

export default function PremiumFooter({ bereich }: { bereich?: "business" } = {}) {
  const business = useBusinessBereich() || bereich === "business";
  return business ? <GlobalFuss /> : <PrivatFuss />;
}
