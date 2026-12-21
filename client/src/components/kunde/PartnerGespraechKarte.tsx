// ═══════════════════════════════════════════════════════════════════════════
// /APP › HEUTE — „EIN GESPRÄCH NUR FÜR IHRE PLÄNE“ (E-386 · E-487 · neu gestaltet mit E-617, 21.12.2026)
//
// Die Karte lädt ein und führt auf die Terminseite (/gespraech/<persönlicher Link>, vom Server signiert) — gebucht, verschoben und
// abgesagt wird dort. Steht ein Termin, zeigt sie die Terminkarte. Der Kundenbereich ist der rechtlich saubere Weg: Der Kunde ist
// selbst da, es ist keine Werbemail (§ 7 UWG).
// Ob sie erscheint, entscheidet der Server (vorsorgeLage): aktiver Vorsorge-Partner, keine Sperre (Werbe-/Vertriebssperre, Global,
// AT/CH …), bezahltes Paket, nicht nach „kein Interesse“. Nie in der Demo.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useState } from "react";
import { api } from "@/pages/app/Bausteine";
import { Terminkarte } from "@/components/gespraech/Terminkarte";
import { VORSORGE_TEXTE, type VorsorgeLage } from "@shared/fiaon-vorsorge";
import { gespraechTagLang, gespraechUhr } from "@shared/fiaon-partner-gespraech";

export function PartnerGespraechKarte({ kundeRef, demo }: { kundeRef: string; demo: boolean }) {
  const [lage, setLage] = useState<VorsorgeLage | null>(null);
  const basis = `/kunde/${encodeURIComponent(kundeRef)}/app/partner-gespraech`;
  useEffect(() => {
    if (demo) return;
    api(basis).then((r) => setLage(r.ok && r.json?.ok && r.json.lage ? (r.json.lage as VorsorgeLage) : null)).catch(() => setLage(null));
  }, [basis, demo]);
  if (demo || !lage?.zeigen || !lage.seite) return null;
  if (lage.termin) {
    return (
      <a className="gk-termin ap-auf v3" href={lage.seite} data-fiaon="heute-partner-gespraech" aria-label="Ihr Gesprächstermin: ansehen, verschieben oder absagen">
        <Terminkarte gebucht kopf="Ihr Gespräch mit" name={lage.termin.profil.name} foto={lage.termin.profil.foto} iso={lage.termin.iso} themen={lage.termin.themen.split(", ").filter(Boolean)} wie="Ansehen oder verschieben" fuss={`${lage.termin.dauerMin} Minuten`} />
      </a>
    );
  }
  const p = lage.partner.find((x) => !x.voll && x.termine.length) ?? null;
  if (!p || !lage.buchbar) return null;
  return (
    <a className="gk ap-auf v3" href={lage.seite} data-fiaon="heute-partner-gespraech">
      {p.profil.foto && <img src={p.profil.foto} alt={p.profil.name} loading="lazy" />}
      <span className="gk-text">
        <b>{VORSORGE_TEXTE.karteTitel}</b>
        <span>{VORSORGE_TEXTE.karteText}</span>
        <small>Nächste freie Zeit: {gespraechTagLang(p.termine[0].iso)}, {gespraechUhr(p.termine[0].iso)} Uhr</small>
        <i>{VORSORGE_TEXTE.karteKnopf}</i>
      </span>
    </a>
  );
}
