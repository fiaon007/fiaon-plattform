// ═══════════════════════════════════════════════════════════════════════════
// SECHS FELDER, EIN CODE (E-423, seit E-699 an einem Ort): Anmeldung von FIAON Global und Übergabe eines Zugangs
//
// Einfügen und Auto-Ausfüllen (iOS, Android) verteilen sich auf die Felder, die Rücktaste springt zurück, die Pfeiltasten gehen hin und her.
// Nach der sechsten Ziffer meldet sich `fertig` von selbst. Ist der Code falsch, zittert die Reihe kurz und der Cursor steht wieder vorn.
// Stil: .gko-code in styles/eingang.css.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef } from "react";

export const LEER6 = ["", "", "", "", "", ""];

export default function CodeFelder({ werte, setzen, fertig, falsch, aus, label, ziffer }: {
  werte: string[]; setzen: (w: string[]) => void; fertig: (code: string) => void; falsch: boolean; aus: boolean; label: string; ziffer: (n: number) => string;
}) {
  const felder = useRef<(HTMLInputElement | null)[]>([]);
  useEffect(() => { felder.current[0]?.focus(); }, []);
  useEffect(() => { if (falsch && !aus) felder.current[0]?.focus(); }, [falsch, aus]);
  const verteilen = (start: number, text: string) => {
    const ziffern = text.replace(/\D/g, "").slice(0, 6).split("");
    if (!ziffern.length) return;
    // Ein ganzer Code (Einfügen, Auto-Ausfüllen) gilt immer ab dem ersten Feld.
    const ab = ziffern.length === 6 ? 0 : start;
    const neu = [...werte];
    ziffern.slice(0, 6 - ab).forEach((z, i) => { neu[ab + i] = z; });
    setzen(neu);
    felder.current[Math.min(ab + ziffern.length, 5)]?.focus();
    if (neu.every(Boolean)) fertig(neu.join(""));
  };
  return (
    <div className={`gko-code${falsch ? " falsch" : ""}`} role="group" aria-label={label}>
      {werte.map((w, i) => (
        <input key={i} ref={(el) => { felder.current[i] = el; }} value={w} disabled={aus} className={w ? "voll" : ""}
          inputMode="numeric" pattern="[0-9]*" maxLength={6} autoComplete={i === 0 ? "one-time-code" : "off"} aria-label={ziffer(i + 1)}
          onFocus={(e) => e.currentTarget.select()}
          onPaste={(e) => { e.preventDefault(); verteilen(i, e.clipboardData.getData("text")); }}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "");
            if (!v) { const n = [...werte]; n[i] = ""; setzen(n); return; }
            verteilen(i, v.length > 1 && w ? v.replace(w, "") || v : v);
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !werte[i] && i > 0) { e.preventDefault(); const n = [...werte]; n[i - 1] = ""; setzen(n); felder.current[i - 1]?.focus(); }
            else if (e.key === "ArrowLeft" && i > 0) felder.current[i - 1]?.focus();
            else if (e.key === "ArrowRight" && i < 5) felder.current[i + 1]?.focus();
          }} />
      ))}
    </div>
  );
}
