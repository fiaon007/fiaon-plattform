// ═══════════════════════════════════════════════════════════════════════════
// „NICHT MEHR KONTAKTIEREN“ — DIE LEISTE IM OFFICE (E-580 Punkt 1, 17.12.2026, Meeting 14.12.)
//
// Steht an der Firmen-Karte (Raum Firmen) und in der Akte. Ohne Sperre: ein ruhiger Knopf „Nicht mehr kontaktieren“, der ein
// Formular mit Pflicht-Grund (Auswahl + Worte) öffnet. Mit Sperre: die deutliche Marke (Grund, seit, von) — und für die Leitung
// „Sperre aufheben“ mit Grund. Kein Browser-Fenster (alert/confirm), Meldungen stehen in der Leiste. Ohne Blau (E-567).
// Regeln und Texte: shared/fiaon-kontakt-sperre.ts; Server: server/routes/fiaon-kontakt-sperre.ts.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useState } from "react";
import { api } from "@/pages/agent/shared";
import { KONTAKT_SPERRE_GRUENDE, KONTAKT_SPERRE_WORTE, SPERRE_TEXT_MIN, AUFHEBEN_TEXT_MIN } from "@shared/fiaon-kontakt-sperre";
import "@/styles/office-kontakt-sperre.css";

interface Sperre { id: number; satz: string; grundWort: string; werbesperreGesetzt: boolean }

export function KontaktSperreLeiste({ firmaId, personId, onGeaendert }: { firmaId?: number | null; personId?: number | null; onGeaendert?: () => void }) {
  const [sperre, setSperre] = useState<Sperre | null>(null);
  const [darfAufheben, setDarfAufheben] = useState(false);
  const [geladen, setGeladen] = useState(false);
  const [modus, setModus] = useState<null | "setzen" | "aufheben">(null);
  const [grundArt, setGrundArt] = useState("");
  const [grundText, setGrundText] = useState("");
  const [aufGrund, setAufGrund] = useState("");
  const [busy, setBusy] = useState(false);
  const [meldung, setMeldung] = useState<{ gut: boolean; text: string } | null>(null);

  const frage = firmaId ? `firma=${firmaId}` : personId ? `person=${personId}` : null;
  const laden = useCallback(async () => {
    if (!frage) return;
    const r = await api(`/agent/kontakt-sperre?${frage}`).catch(() => ({ ok: false, json: null }));
    if (r.ok) { setSperre(r.json?.sperre ?? null); setDarfAufheben(!!r.json?.darfAufheben); }
    setGeladen(true);
  }, [frage]);
  useEffect(() => { setModus(null); setMeldung(null); setGrundArt(""); setGrundText(""); setAufGrund(""); void laden(); }, [laden]);

  if (!frage || !geladen) return null;

  const setzen = async () => {
    setBusy(true); setMeldung(null);
    const r = await api("/agent/kontakt-sperre", { method: "POST", body: JSON.stringify({ ...(firmaId ? { firmaId } : { personId }), grundArt, grundText: grundText.trim() }) });
    setBusy(false);
    if (r.ok) { setModus(null); setMeldung({ gut: true, text: r.json?.meldung || "Gesperrt." }); await laden(); onGeaendert?.(); }
    else setMeldung({ gut: false, text: r.json?.error || "Die Sperre ließ sich nicht setzen." });
  };
  const aufheben = async () => {
    if (!sperre) return;
    setBusy(true); setMeldung(null);
    const r = await api(`/agent/kontakt-sperre/${sperre.id}/aufheben`, { method: "POST", body: JSON.stringify({ grund: aufGrund.trim() }) });
    setBusy(false);
    if (r.ok) { setModus(null); setAufGrund(""); setMeldung({ gut: true, text: r.json?.meldung || "Aufgehoben." }); await laden(); onGeaendert?.(); }
    else setMeldung({ gut: false, text: r.json?.error || "Die Sperre ließ sich nicht aufheben." });
  };
  const bereit = !!grundArt && grundText.trim().length >= SPERRE_TEXT_MIN;

  return (
    <div className={`ks${sperre ? " ks-an" : ""}`} data-fiaon="kontakt-sperre">
      {sperre ? (
        <p className="ks-marke" role="note">
          <b>{KONTAKT_SPERRE_WORTE.marke}</b>
          <span>{sperre.satz}</span>
        </p>
      ) : modus !== "setzen" && (
        <button type="button" className="ks-knopf still" data-fiaon="kontakt-sperre-knopf" onClick={() => { setModus("setzen"); setMeldung(null); }}>{KONTAKT_SPERRE_WORTE.knopf}</button>
      )}
      {sperre && modus !== "aufheben" && (darfAufheben
        ? <button type="button" className="ks-knopf still" onClick={() => { setModus("aufheben"); setMeldung(null); }}>{KONTAKT_SPERRE_WORTE.aufheben}</button>
        : <small className="ks-fein">{KONTAKT_SPERRE_WORTE.nurLeitung}</small>)}

      {!sperre && modus === "setzen" && (
        <div className="ks-form" data-fiaon="kontakt-sperre-form">
          <b>{KONTAKT_SPERRE_WORTE.formTitel}</b>
          <label>{KONTAKT_SPERRE_WORTE.grundLabel}
            <select value={grundArt} onChange={(e) => setGrundArt(e.target.value)}>
              <option value="">Bitte wählen …</option>
              {KONTAKT_SPERRE_GRUENDE.map((g) => <option key={g.key} value={g.key}>{g.text}</option>)}
            </select>
          </label>
          <label>{KONTAKT_SPERRE_WORTE.textLabel}
            <textarea rows={2} value={grundText} placeholder={KONTAKT_SPERRE_WORTE.textPlatzhalter} onChange={(e) => setGrundText(e.target.value)} />
          </label>
          <small className="ks-fein">{KONTAKT_SPERRE_WORTE.formHinweis}</small>
          <div className="ks-knoepfe">
            <button type="button" className="ks-knopf rot" disabled={!bereit || busy} onClick={() => void setzen()}>{busy ? "Speichert …" : KONTAKT_SPERRE_WORTE.setzen}</button>
            <button type="button" className="ks-knopf still" onClick={() => setModus(null)}>{KONTAKT_SPERRE_WORTE.abbrechen}</button>
            {!bereit && <small className="ks-fein">{!grundArt ? "Bitte einen Grund wählen." : `Noch ${SPERRE_TEXT_MIN - grundText.trim().length} Zeichen in Worten.`}</small>}
          </div>
        </div>
      )}

      {sperre && modus === "aufheben" && (
        <div className="ks-form" data-fiaon="kontakt-sperre-aufheben">
          <b>{KONTAKT_SPERRE_WORTE.aufhebenTitel}</b>
          <label>{KONTAKT_SPERRE_WORTE.aufhebenLabel}
            <textarea rows={2} value={aufGrund} onChange={(e) => setAufGrund(e.target.value)} />
          </label>
          {sperre.werbesperreGesetzt && <small className="ks-fein">{KONTAKT_SPERRE_WORTE.aufhebenHinweis}</small>}
          <div className="ks-knoepfe">
            <button type="button" className="ks-knopf" disabled={aufGrund.trim().length < AUFHEBEN_TEXT_MIN || busy} onClick={() => void aufheben()}>{busy ? "Hebt auf …" : KONTAKT_SPERRE_WORTE.aufhebenJa}</button>
            <button type="button" className="ks-knopf still" onClick={() => setModus(null)}>{KONTAKT_SPERRE_WORTE.abbrechen}</button>
          </div>
        </div>
      )}
      {meldung && <p className={`ks-meldung${meldung.gut ? "" : " fehler"}`} role={meldung.gut ? "status" : "alert"}>{meldung.text}</p>}
    </div>
  );
}
