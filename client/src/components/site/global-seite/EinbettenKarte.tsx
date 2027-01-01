// ═══════════════════════════════════════════════════════════════════════════
// KARTE UND DATEN VERWENDEN (E-634, 23.12.2026)
// Links die Karte als Bild, rechts Code, Bild und Tabelle. Der Code trägt die Quelle als sichtbaren Verweis unter dem Bild.
// ═══════════════════════════════════════════════════════════════════════════
import { useRef, useState } from "react";
import { EINBETTEN_BILD, EINBETTEN_CSV, EINBETTEN_MASS, EINBETTEN_WORTE, einbettenCode, einbettenZitat } from "@shared/fiaon-global-seiten/us-staaten/einbetten";
import { werbeEreignis } from "@/lib/werbung";
import { feinstrichIn } from "@/lib/feinstrich";
import "@/styles/global-staaten.css";

export default function EinbettenKarte({ sprache }: { sprache: "de" | "en" }) {
  const w = feinstrichIn(EINBETTEN_WORTE[sprache]), code = einbettenCode(sprache);
  const feld = useRef<HTMLTextAreaElement>(null);
  const [stand, setStand] = useState<"" | "kopiert" | "markiert">("");
  const melde = (art: string) => { try { werbeEreignis("daten_verwendet", { art, sprache }); } catch { /* Messung ist nie wichtiger als der Klick */ } };
  const kopiere = async () => {
    try { await navigator.clipboard.writeText(code); setStand("kopiert"); } catch { feld.current?.focus(); feld.current?.select(); setStand("markiert"); }
    melde("code");
    window.setTimeout(() => setStand(""), 3200);
  };
  return (
    <div className="eb">
      <div className="eb-links">
        <a className="eb-bild" href={EINBETTEN_BILD[sprache]} target="_blank" rel="noopener" onClick={() => melde("bild")}>
          <img src={EINBETTEN_BILD[sprache]} alt={w.alt} width={EINBETTEN_MASS.breit} height={EINBETTEN_MASS.hoch} loading="lazy" decoding="async" />
        </a>
        <p className="eb-zitat"><b>{w.zitat}</b> {einbettenZitat(sprache)}</p>
        <small>{w.angaben}</small>
      </div>
      <div className="eb-text">
        <p>{w.text}</p>
        <ul>{w.inhalt.map((x) => <li key={x}>{x}</li>)}</ul>
        <label>
          <span>{w.codeName}</span>
          <textarea ref={feld} readOnly rows={4} spellCheck={false} value={code} onFocus={(e) => e.currentTarget.select()} />
        </label>
        <div className="eb-knoepfe">
          <button type="button" className="cl-knopf" onClick={() => void kopiere()}><span role="status">{stand ? w[stand] : w.kopieren}</span></button>
          <a href={EINBETTEN_BILD[sprache]} target="_blank" rel="noopener" onClick={() => melde("bild")}>{w.bild}</a>
          <a href={EINBETTEN_CSV} download onClick={() => melde("csv")}>{w.tabelle}</a>
        </div>
      </div>
    </div>
  );
}
