// ═══════════════════════════════════════════════════════════════════════════
// DIE TÜR (E-699, 02.01.2027): das Bild neben jeder Anmeldung
//
// Die Tür steht so weit offen, wie der Mensch gekommen ist: einen Spalt beim Passwort, halb beim Code, ganz nach der Anmeldung.
// Kein Foto und keine Bild-KI: ein Modell aus Maßen, das Licht Strahl für Strahl gerechnet (~/Desktop/FIAON/10_Nacharbeit/werkzeuge/lichtwerk,
// tuerfilm.sh). Ein Film mit drei Halten; an jedem Halt steht die Bewegung von selbst still.
//
// DATEIEN (client/public/zugang): tuer-feld (rechte Bildhälfte am Rechner) und tuer-streifen (oben am Telefon), je als .mp4 und als Standbild
// -0 (zu) bis -3 (ganz offen). Der Film kommt erst nach der Seite, das Formular wartet nie auf ihn. Bei „weniger Bewegung“, Datensparen,
// Stromsparen oder langsamer Leitung steht gleich das passende Standbild da.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from "react";
import { ruhig } from "@/components/site/privat/rollen";

/** 1 = ein Spalt, 2 = halb offen, 3 = ganz offen. */
export type Halt = 1 | 2 | 3;
/** Sekunden im Film, an denen die Tür steht (30 Bilder je Sekunde; tuerfilm.sh rechnet 54 + 40 + 48 Bilder). */
const HALTE: Record<Halt, number> = { 1: 1.76, 2: 3.1, 3: 4.7 };
const STAND = 1;   // neue Bilder unter altem Namen: Zahl erhöhen
const TELEFON = "(max-width: 960px)";
const pfad = (form: "feld" | "streifen", was: string) => `/zugang/tuer-${form}${was}?v=${STAND}`;
const sparen = () => !!(navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData;

/** Holt die geschlossene Tür, bevor sie gebraucht wird (Übergabe-Seite: Dort liegen zuerst die Schlüssel). */
export function tuerVorladen() { new Image().src = pfad(window.matchMedia(TELEFON).matches ? "streifen" : "feld", "-0.webp"); }

export default function TuerBild({ halt, film = true }: { halt: Halt; film?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [geht, setGeht] = useState(() => !ruhig() && !sparen());
  const [adresse, setAdresse] = useState<string | null>(null);
  const [da, setDa] = useState(false);                                  // der Film ist zu sehen
  const [bilder, setBilder] = useState<number[]>(() => [geht ? 0 : halt]);
  const zeige = (n: number) => setBilder((b) => (b[b.length - 1] === n ? b : [...b.filter((x) => x !== n), n]));

  useEffect(() => {
    if (!geht || !film) return;
    const los = () => setAdresse(pfad(window.matchMedia(TELEFON).matches ? "streifen" : "feld", ".mp4"));
    if (document.readyState === "complete") { const w = window.setTimeout(los, 60); return () => window.clearTimeout(w); }
    window.addEventListener("load", los, { once: true });
    return () => window.removeEventListener("load", los);
  }, [geht, film]);

  // Ohne Film: das Standbild zum Halt blendet über.
  useEffect(() => { if (!geht) zeige(halt); }, [geht, halt]);

  // Mit Film: bis zum Halt spielen und dort stehen bleiben. Geht es zurück, liegt das Standbild darüber, bis der Film umgestellt ist.
  useEffect(() => {
    const v = video.current;
    if (!v || !adresse || !geht) return;
    let lebt = true, bild = 0;
    const ziel = HALTE[halt];
    const wache = () => { if (!lebt) return; if (v.ended || v.currentTime >= ziel - 0.02) { v.pause(); return; } bild = window.requestAnimationFrame(wache); };
    const spielen = () => {
      if (!lebt) return;
      if (v.currentTime > ziel + 0.1) { zeige(halt); setDa(false); v.pause(); v.currentTime = ziel; return; }
      if (v.currentTime >= ziel - 0.02) return;
      v.play().then(() => { if (lebt) { setDa(true); wache(); } }).catch(() => { if (lebt) setGeht(false); });
    };
    const zulange = window.setTimeout(() => { if (v.readyState < 3) setGeht(false); }, 6000);
    if (v.readyState >= 3) spielen(); else v.addEventListener("canplay", spielen, { once: true });
    return () => { lebt = false; window.clearTimeout(zulange); window.cancelAnimationFrame(bild); v.removeEventListener("canplay", spielen); };
  }, [adresse, halt, geht]);

  return (
    <div className="tuer-bild" data-film={da && geht ? "an" : undefined} aria-hidden="true">
      {bilder.map((n) => (
        <picture key={n}>
          <source media={TELEFON} srcSet={pfad("streifen", `-${n}.webp`)} width={1170} height={788} />
          <img src={pfad("feld", `-${n}.webp`)} alt="" width={1296} height={1464} decoding="async" />
        </picture>
      ))}
      {adresse && geht && <video ref={video} src={adresse} muted playsInline preload="auto" tabIndex={-1} onSeeked={() => setDa(true)} onError={() => setGeht(false)} />}
    </div>
  );
}
