// ═══════════════════════════════════════════════════════════════════════════
// DIE BÜHNE DES KUNDENPORTALS (E-699 Teil 9, 02.01.2027): eine Modellstadt am Wasser
//
// Ein Turm in Kobalt steht für die Gesellschaft des Kunden. Das Licht passt zum Gruß: Morgen, Tag oder Abend. Kein Foto und keine
// Bild-KI: ein Modell aus Maßen, das Licht Strahl für Strahl gerechnet (~/Desktop/FIAON/10_Nacharbeit/werkzeuge/lichtwerk, szenen13.swift).
//
// BEWEGUNG: Beim Ankommen gleitet die Kamera heran, morgens und abends gehen die Fenster Haus für Haus an, der eigene Turm als letzter.
// Danach steht das Bild still. Der Film läuft einmal je Besuch und nur, wenn er schon da ist, sobald die Startbühne aufgeht; sonst steht
// gleich das fertige Standbild. Bei „weniger Bewegung“, Datensparen oder langsamer Leitung gibt es keinen Film.
//
// DATEIEN (client/public/buero): stadt-<licht>.webp (breit, bis 2400 px), -s (1440 px), -h (Telefon, 1170 px), -h-s (780 px), dazu
// stadt-<licht>.mp4 und stadt-<licht>-h.mp4. Das letzte Bild des Films ist genau das Standbild.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from "react";
import { ruhig } from "@/components/site/privat/rollen";
import { STADT_FILME, STADT_MASSE, STADT_TELEFON, stadtAuswahl, stadtPfad, type Licht } from "@/lib/stadt";

const sparen = () => { const c = (navigator as unknown as { connection?: { saveData?: boolean; effectiveType?: string } }).connection; return !!c?.saveData || /(^|-)(2g|3g)$/.test(c?.effectiveType ?? ""); };
let filmGezeigt = false;   // einmal je Besuch

/** Die Stadt zwischen Name und Glasfeldern. Ihr Wasserspiegel liegt immer am unteren Rand ihres Platzes, egal wie lang der Name ist. */
export default function Stadt({ licht, offen }: { licht: Licht; offen: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [film, setFilm] = useState<string | null>(null);
  const [stand, setStand] = useState<"bild" | "film" | "fertig">("bild");

  // Der Film wird schon hinter der Startbühne geholt. Ist er beim Aufgehen nicht da, bleibt das Standbild.
  useEffect(() => {
    if (filmGezeigt || !STADT_FILME.includes(licht) || ruhig() || sparen() || offen) return;
    setFilm(stadtPfad(licht, window.matchMedia(STADT_TELEFON).matches ? "-h.mp4" : ".mp4"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!offen || filmGezeigt) return;
    filmGezeigt = true;
    const v = video.current;
    if (!v || v.readyState < 3) { setFilm(null); return; }
    v.play().then(() => setStand("film")).catch(() => setFilm(null));
  }, [offen]);

  return (
    <div className="gp-stadt" data-stand={stand} aria-hidden="true">
      <div className="gp-stadt-bild">
        <picture>
          <source media={STADT_TELEFON} srcSet={stadtAuswahl(licht, true)} sizes="100vw" width={1170} height={1950} />
          <img src={stadtPfad(licht, "-s.webp")} srcSet={stadtAuswahl(licht, false)} sizes={STADT_MASSE} width={2400} height={1500} alt="" decoding="async" fetchPriority="high" />
        </picture>
        {film && <video ref={video} src={film} muted playsInline preload="auto" tabIndex={-1} onEnded={() => setStand("fertig")} onError={() => setFilm(null)} />}
        <i className="gp-funkfeuer" />
      </div>
    </div>
  );
}
