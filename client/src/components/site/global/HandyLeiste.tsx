// ═══════════════════════════════════════════════════════════════════════════
// DIE LEISTE AM UNTEREN HANDY-RAND: EIN WEG ZUM GESPRÄCH, EINER ZUM ANGEBOT
//
// Aus, solange Bühne, Honorarrechner, Kalender oder Schlussband im Bild stehen, und solange ein Abschnitt seinen eigenen Knopf zeigt
// (E-698: „Prüfung starten“ stand sonst zweimal übereinander).
// Seit 01.01.2027 ein eigener Baustein. Vorher lag ihr Zustand in der Seite: Jedes Ein- und Ausblenden ließ React die ganze Startseite neu
// rechnen, mitten im Scrollen (am Rechner 30 bis 60 ms, am Telefon ein Mehrfaches). Am Rechner gibt es die Leiste nicht, dort misst sie auch nicht.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from "react";

const EIGENE_KNOEPFE = ".vk-honorar .vk-knopf, .vk-honorar .fg-knopf, .fg-miami .fg-knopf, .fg-jb.band .fg-knopf, .fg-bogen-sek .fg-knopf";

export default function HandyLeiste({ haus, gespraech, angebot, onGespraech, onAngebot }: { haus: boolean; gespraech: string; angebot: string; onGespraech: () => void; onAngebot: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [da, setDa] = useState(false);

  useEffect(() => {
    let bild = 0;
    const messen = () => {
      bild = 0;
      if (!ref.current || getComputedStyle(ref.current).display === "none") return;
      const h = window.innerHeight;
      const rahmen = (sel: string) => document.querySelector(sel)?.getBoundingClientRect() ?? null;
      const imBild = (r: DOMRect | null) => !!r && r.top < h * 0.85 && r.bottom > h * 0.15;
      const buehne = rahmen(".ue-held");
      const schluss = rahmen(".fg-schluss");
      const eigener = Array.from(document.querySelectorAll(EIGENE_KNOEPFE))
        .some((k) => { const r = k.getBoundingClientRect(); return r.height > 0 && r.top < h - 8 && r.bottom > 64; });
      // Feine Fassung: Solange die Urkunde mit dem Honorar mindestens halb im Bild steht, verdeckt die Leiste sie nicht.
      const akt = haus ? rahmen(".ue-akt-buehne") : null, mandatImBild = !!akt && Math.min(h, akt.bottom) - Math.max(0, akt.top) > akt.height / 2;
      setDa(!(!buehne || buehne.bottom >= 80 || mandatImBild || imBild(rahmen("#konfigurator")) || imBild(rahmen("#gespraech")) || eigener || (!!schluss && schluss.top < h)));
    };
    const planen = () => { if (!bild) bild = requestAnimationFrame(messen); };
    messen();
    window.addEventListener("scroll", planen, { passive: true });
    window.addEventListener("resize", planen);
    return () => { window.removeEventListener("scroll", planen); window.removeEventListener("resize", planen); if (bild) cancelAnimationFrame(bild); };
  }, [haus]);

  return (
    <div ref={ref} className={`fg-mobil${da ? " da" : ""}`} aria-hidden={!da}>
      <button type="button" className="hell" onClick={onGespraech} tabIndex={da ? 0 : -1}>{gespraech}</button>
      <button type="button" className="voll" onClick={onAngebot} tabIndex={da ? 0 : -1}>{angebot}</button>
    </div>
  );
}
