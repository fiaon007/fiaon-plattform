// Danke nach „Ich habe die Überweisung getätigt“, Firmenauftrag von FIAON Global: derselbe Rahmen wie die Anmeldungen, die Tür steht offen.
import Eingang from "@/components/zugang/Eingang";
import type { ZahlungWorte } from "@/i18n/zahlung";

export default function DankeFirma({ w, englisch, zurueck }: { w: ZahlungWorte; englisch: boolean; zurueck: string | null }) {
  const s = englisch ? "en" : "de";
  return (
    <Eingang marke="global" s={s} halt={3} titel={w.reiterFirma} sicher={w.badges.map((t) => t.replace(/ /g, "\u00a0")).join(" · ")}
      recht={[["/impressum?bereich=business", englisch ? "Legal notice" : "Impressum"], ["/datenschutz?bereich=business", englisch ? "Privacy" : "Datenschutz"]]}>
      <div className="ein-schritt">
        <h1>{w.dankeTitel}</h1>
        <p className="ein-lead">{w.dankeFirma}</p>
        {zurueck && <div className="ein-weiter"><p><a href={zurueck}>{w.dankeZurueck}</a></p></div>}
      </div>
    </Eingang>
  );
}
