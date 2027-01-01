// ═══════════════════════════════════════════════════════════════════════════
// CHECKLISTE ZUM MITNEHMEN (E-629, 23.12.2026)
// Links das Blatt, das sich beim Hineinscrollen Zeile für Zeile abhakt, rechts der Knopf zur PDF. Ohne Formular, ohne E-Mail-Adresse.
// ═══════════════════════════════════════════════════════════════════════════
import { useRef } from "react";
import { CHECKLISTEN_KARTEN, type ChecklistenId } from "@shared/fiaon-global-checklisten-karte";
import { useEinmalSichtbar } from "@/components/site/global/bewegung";
import { werbeEreignis } from "@/lib/werbung";
import { feinstrichIn } from "@/lib/feinstrich";
import "@/styles/global-staaten.css";

export default function ChecklisteKarte({ welche, sprache }: { welche: ChecklistenId; sprache: "de" | "en" }) {
  const k = feinstrichIn(CHECKLISTEN_KARTEN[sprache][welche]);
  const ref = useRef<HTMLDivElement>(null);
  useEinmalSichtbar(ref);
  return (
    <div ref={ref} className="cl">
      <div className="cl-blatt" aria-hidden="true">
        <i className="cl-schatten" />
        <div>
          <b>FIAON</b><em>{k.titel}</em>
          <ul>{k.vorschau.map((v, i) => (
            <li key={v} style={{ ["--i" as string]: i }}><svg viewBox="0 0 20 20" width="15" height="15"><rect x="1.5" y="1.5" width="17" height="17" rx="4.5" /><path d="M5.6 10.4l3 3 5.8-6.4" pathLength="1" /></svg><span>{v}</span></li>
          ))}</ul>
        </div>
      </div>
      <div className="cl-text">
        <p className="cl-titel">{k.titel}</p>
        <p>{k.text}</p>
        <a className="cl-knopf" href={k.pfad} target="_blank" rel="noopener" onClick={() => { try { werbeEreignis("download_checkliste", { liste: k.id, sprache }); } catch { /* Messung ist nie wichtiger als der Klick */ } }}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14" /></svg>
          {sprache === "en" ? "Open the PDF" : "PDF öffnen"}
        </a>
        <small>{k.angaben}</small>
      </div>
    </div>
  );
}
