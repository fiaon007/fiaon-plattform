// ═══════════════════════════════════════════════════════════════════════════
// EIN REEL ALS FILM IN DER GROSSEN ANSICHT (E-640, 24.12.2026)
//
// Lädt erst, wenn jemand das Reel geöffnet hat — dann startet es von selbst,
// stumm und in Schleife, wie auf Instagram. Ein Tipp aufs Bild hält an, der Ton
// geht nur auf Knopfdruck an. Wer weniger Bewegung wünscht, startet selbst.
// Das Titelbild bleibt stehen, bis der Film läuft; fällt er aus, bleibt es ganz.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from "react";
import type { SozialWoerter } from "@/i18n/sozial";
import { AbspielZeichen, PauseZeichen, TonZeichen } from "./SozialZeichen";

export function SozialFilm({ src, bild, titel, lang, w }: { src: string; bild: string; titel: string; lang?: string; w: SozialWoerter }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [laeuft, setLaeuft] = useState(false);
  const [ton, setTon] = useState(false);
  const [kaputt, setKaputt] = useState(false);

  useEffect(() => {
    const v = ref.current; if (!v) return;
    v.muted = true; // React setzt das Attribut nicht zuverlässig — ohne stumm blockiert der Browser den Start.
    if (!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) v.play().catch(() => {});
    return () => { v.pause(); };
  }, [src]);

  const um = () => { const v = ref.current; if (!v) return; if (v.paused) v.play().catch(() => setKaputt(true)); else v.pause(); };
  const tonUm = () => { const v = ref.current; if (!v) return; v.muted = ton; setTon(!ton); if (!ton && v.paused) v.play().catch(() => {}); };

  return (
    <div className="sz-film">
      <video ref={ref} src={src} poster={bild} aria-label={titel} lang={lang} playsInline loop muted preload="metadata" disablePictureInPicture
             onPlay={() => setLaeuft(true)} onPause={() => setLaeuft(false)} onError={() => setKaputt(true)} onClick={um} />
      {!kaputt && (
        <>
          <button type="button" className={`sz-film-start${laeuft ? " laeuft" : ""}`} onClick={um} aria-label={laeuft ? w.filmAus : w.filmAn}>
            {laeuft ? <PauseZeichen groesse={22} /> : <AbspielZeichen groesse={24} />}
          </button>
          <button type="button" className="sz-film-ton" onClick={tonUm} aria-label={ton ? w.tonAus : w.tonAn}><TonZeichen an={ton} groesse={18} /></button>
        </>
      )}
    </div>
  );
}
