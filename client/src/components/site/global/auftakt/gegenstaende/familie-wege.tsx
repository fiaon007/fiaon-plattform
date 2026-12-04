// ═══════════════════════════════════════════════════════════════════════════
// FAMILIE „WEGE UND DINGE“ — EIN NACHGELADENER BÜNDEL-TEIL (E-542 Bau-3, A5 Zusammenbau, 03.12.2026)
//
// Bahn, Ebenen, Pflichtenring, Konto, Firmenkarte, Adress-Marke (register.tsx lädt nur die Werkstatt, die eine Seite braucht).
// Die Bahn mit „ende: gesicht“ (/business/ablauf) endet bei den drei echten Menschen und der Zeile „Ein Ansprechpartner“ — wahr, weil einer
// von ihnen es ist (Rollen E-476: Justin oder Florentine beraten, Florentine betreut den Bestand; die Terminvergabe setzt den Ansprechpartner
// selbst ein). A6 (04.12.2026): vorher stand dort nur Justins Gesicht — das versprach einen festen Kontakt, den der Betrieb so nicht vergibt.
// Justins Porträt ist mit KI erstellt: Der Hinweis steht direkt unter seinem Bild (Art. 50 Abs. 4 KI-VO, KI_PORTRAIT_HINWEIS über personen.ts).
// ═══════════════════════════════════════════════════════════════════════════
import { teamFotoMittel } from "@shared/fiaon-global-team";
import type { AuftaktGegenstand, AuftaktSprache } from "../typen";
import { menschen } from "./personen";
import { GBahn, GDreiWege, GEbenen, GFirmenkarte, GKonto, GMarke, GRing } from "./Wege";
import "@/styles/global-auftakt-gesichter.css";

/** Die drei am Ende des Wegs — Justin vorn in der Mitte, sein KI-Hinweis direkt darunter. */
const GESICHTER = ["florentine", "justin", "daniel"] as const;

function Gesichter({ sp }: { sp: AuftaktSprache }) {
  return (
    <ul className="at-w-reihe" role="list">
      {menschen(GESICHTER, sp).map((m) => (
        <li key={m.kuerzel} className="at-w-mensch" data-wer={m.kuerzel}>
          <span className="at-w-foto" data-wer={m.kuerzel}><img src={teamFotoMittel(m.kuerzel)} alt={m.alt} width={344} height={344} decoding="async" draggable={false} /></span>
          {m.ki && <small className="at-w-ki">{m.ki}</small>}
        </li>
      ))}
    </ul>
  );
}

export default function FamilieWege({ g, sp }: { g: AuftaktGegenstand; sp: AuftaktSprache }) {
  switch (g.art) {
    case "bahn": return g.ende === "gesicht"
      ? <GBahn sp={sp} stationen={g.stationen} form={g.form} ende="gesicht" endeBild={<Gesichter sp={sp} />} />
      : <GBahn sp={sp} stationen={g.stationen} form={g.form} ende={g.ende} />;
    case "ebenen": return <GEbenen sp={sp} titel={g.titel} etikett={g.etikett} />;
    case "ring": return <GRing sp={sp} staat={g.staat} fokus={g.fokus} />;
    case "dreiwege": return <GDreiWege sp={sp} wege={g.wege} />;
    case "konto": return <GKonto sp={sp} />;
    case "firmenkarte": return <GFirmenkarte sp={sp} stationen={g.stationen} />;
    case "marke": return <GMarke sp={sp} telefon={g.telefon} />;
    default: return null;
  }
}
