// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — NACH DEM DANKE-KNOPF: „IHRE PRÜFUNGSSEITE WIRD VORBEREITET“ (Register E-599, 18.12.2026)
//
// /gb (Danke-Knopf der Meta-Formulare) führt hierher, wenn die Selbst-Prüfung an ist. Die Seite fragt den Server
// (GET /api/fiaon/global/selbst-pruefung/bereit, liest nur das gestempelte Danke-Cookie) und öffnet den Prüfungsraum des Leads —
// oder, wenn er nicht passt oder nach zwanzig Sekunden nichts da ist, wie bisher den Kalender (/#gespraech).
// Drei Häkchen erscheinen nacheinander, während die Seite im Hintergrund entsteht (ruhige Bewegung: sofort).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useState } from "react";
import "@/styles/business-pruefung.css";

const SCHRITTE = ["Ihre Angaben sind angekommen", "Ihr Kapitalrahmen wird eingetragen", "Ihre Prüfungsseite wird für Sie reserviert"];
const KALENDER = "/#gespraech";

export default function BusinessBereitPage() {
  const [sichtbar, setSichtbar] = useState(0);
  const [zuLange, setZuLange] = useState(false);

  useEffect(() => {
    document.title = "Ihre Prüfungsseite — FIAON Global";
    const ruhig = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const takt = ruhig ? [0, 0, 0] : [300, 1000, 1700];
    const uhren = takt.map((ms, i) => window.setTimeout(() => setSichtbar((n) => Math.max(n, i + 1)), ms));
    const start = Date.now();
    let aus = false;
    const fragen = async (): Promise<void> => {
      if (aus) return;
      try {
        const r = await fetch("/api/fiaon/global/selbst-pruefung/bereit", { credentials: "include", cache: "no-store" });
        const j = await r.json().catch(() => null);
        if (aus) return;
        if (j?.art === "pruefung" && typeof j.pfad === "string" && j.pfad.startsWith("/business/pruefung/")) {
          // Die Häkchen dürfen kurz stehen — dann der Prüfungsraum.
          const rest = Math.max(0, (ruhig ? 0 : 2200) - (Date.now() - start));
          window.setTimeout(() => { if (!aus) window.location.replace(j.pfad); }, rest);
          return;
        }
        if (j?.art === "kalender") { window.location.replace(KALENDER); return; }
      } catch { /* gleich noch einmal */ }
      if (Date.now() - start > 20_000) { setZuLange(true); return; }
      window.setTimeout(() => { void fragen(); }, 1500);
    };
    void fragen();
    return () => { aus = true; uhren.forEach((u) => window.clearTimeout(u)); };
  }, []);

  return (
    <main className="pr-seite pr-warten" aria-live="polite">
      <div className="pr-licht" aria-hidden="true"><span /><span /><span /></div>
      <div className="pr-warten-karte">
        <p className="pr-marke">FIAON <i>Global</i></p>
        <h1>{zuLange ? "Danke. Ihre E-Mail ist unterwegs." : "Danke. Ihre persönliche Prüfungsseite wird vorbereitet."}</h1>
        {!zuLange && (
          <ul className="pr-haken pr-haken-bereit">
            {SCHRITTE.map((t, i) => (
              <li key={t} className={i < sichtbar ? "da" : ""}><span className="pr-haken-zeichen" aria-hidden="true" />{t}</li>
            ))}
          </ul>
        )}
        {zuLange && <p className="pr-text">In wenigen Minuten bekommen Sie eine E-Mail von uns mit allem Weiteren.</p>}
        <p className="pr-klein">Lieber erst sprechen? <a className="pr-link" href={KALENDER}>Termin wählen</a></p>
      </div>
    </main>
  );
}
