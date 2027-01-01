// ═══════════════════════════════════════════════════════════════════════════
// DIE BILDER DER PRIVAT-SEITEN: GERECHNETES LICHT (E-699, 01.01.2027)
//
// Justin (01.01.2027): „nichts mehr nach KI … realistischer statt Fotos, bessere Videos“. Vorher lagen hinter jedem Seitenanfang
// dieselben acht KI-Bilder, auf 42 Prozent gedimmt. Jetzt zeigt jede Seite den Gegenstand, um den es geht: die Datenkopie, den
// Inkassobrief, den gelben Umschlag, das Lineal von 100 bis 999, den Abreißkalender. Kein Foto und keine Bild-KI: Jeder Gegenstand ist
// aus Maßen gebaut, und das Licht ist mit einem eigenen Programm Strahl für Strahl gerechnet (~/Desktop/FIAON/10_Nacharbeit/
// werkzeuge/lichtwerk). Alle Motive teilen ein Zimmer, eine Lampe und dasselbe Nachtblau.
//
// DATEIEN (client/public/licht): <motiv>.webp quer, <motiv>-h.webp hochkant fürs Telefon (Gegenstand unten, oben Ruhe für die Schrift),
// <motiv>.mp4 die Bewegung, dazu <motiv>-0.webp, ihr erstes Bild (hochkant immer mit „-h“ am Ende).
// BEWEGUNG: Der Film läuft einmal, sobald das Bild zu sehen ist, und bleibt auf dem letzten Bild stehen. Kein Endlos-Lauf. Bei „weniger
// Bewegung“, Datensparen oder wenn der Browser nicht spielt, steht gleich das fertige Bild da. Für Bildschirmleser ist alles Schmuck.
// Stil: styles/privat-licht.css
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from "react";
import { ruhig } from "@/components/site/privat/rollen";

export type Motiv =
  | "tuer" | "auskunft" | "auskunft-klar" | "auskunft-strich" | "karte" | "brief" | "gelb" | "kalender" | "archiv" | "muenzen" | "treppe"
  | "halle" | "faecher" | "lineal" | "rechner" | "kartei" | "schluessel" | "tassen" | "buecher" | "lampe" | "telefon" | "ringe"
  | "ordner" | "antrag" | "plan" | "auszug" | "laender" | "oesterreich" | "schweiz";

/** Diese Motive bewegen sich. „beide“: auch hochkant fürs Telefon gerechnet. */
const FILM: Partial<Record<Motiv, "beide" | "quer">> = {
  tuer: "beide", auskunft: "beide", karte: "quer", kalender: "quer", lineal: "quer", faecher: "quer", archiv: "quer", kartei: "quer", ordner: "quer", telefon: "quer", lampe: "quer",
};
/** Neue Bilder unter altem Namen: Zahl erhöhen, sonst zeigt der Browser die alten weiter. */
const STAND = 1;
export const lichtPfad = (name: string, art: "webp" | "mp4" = "webp") => `/licht/${name}.${art}?v=${STAND}`;
const TELEFON = "(max-width: 760px)";

export default function LichtBild({ motiv, spaet = false, film = true, className = "" }: {
  motiv: Motiv;
  /** Das Bild liegt weiter unten auf der Seite: erst laden, wenn es näher kommt, und erst spielen, wenn es gut zu sehen ist. */
  spaet?: boolean;
  film?: boolean; className?: string;
}) {
  const art = film ? FILM[motiv] : undefined;
  const kasten = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [adresse, setAdresse] = useState<string | null>(null);
  const [fertig, setFertig] = useState(false);      // der Film geht hier nicht: das fertige Bild zeigen

  useEffect(() => {
    const el = kasten.current;
    if (!art || !el) return;
    const hoch = window.matchMedia(TELEFON).matches;
    const sparen = (navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (ruhig() || sparen || (hoch && art !== "beide")) { setFertig(true); return; }
    let lebt = true;
    const laden = new IntersectionObserver(([e]) => { if (e.isIntersecting) { laden.disconnect(); setAdresse(lichtPfad(motiv + (hoch ? "-h" : ""), "mp4")); } }, { rootMargin: "70% 0px" });
    const spielen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      spielen.disconnect();
      const los = () => { const v = video.current; if (!lebt || !v) return; v.play().catch(() => { if (lebt) setFertig(true); }); };
      const v = video.current;
      if (v && v.readyState >= 3) los(); else { const warte = window.setInterval(() => { const w = video.current; if (!lebt) { window.clearInterval(warte); return; } if (w && w.readyState >= 3) { window.clearInterval(warte); los(); } }, 120); window.setTimeout(() => window.clearInterval(warte), 20000); }
    }, { threshold: spaet ? 0.4 : 0.1 });
    laden.observe(el); spielen.observe(el);
    return () => { lebt = false; laden.disconnect(); spielen.disconnect(); };
  }, [art, motiv, spaet]);

  const ende = lichtPfad(motiv), endeHoch = lichtPfad(`${motiv}-h`);
  const anfang = art && !fertig ? lichtPfad(`${motiv}-0`) : ende, anfangHoch = art === "beide" && !fertig ? lichtPfad(`${motiv}-0-h`) : endeHoch;
  const vorrang = { fetchpriority: spaet ? "low" : "high" } as Record<string, string>;
  return (
    <div ref={kasten} className={`licht-bild${art ? " mit-film" : ""}${className ? ` ${className}` : ""}`} data-motiv={motiv} aria-hidden="true">
      <picture>
        <source media={`${TELEFON} and (prefers-reduced-motion: reduce)`} srcSet={endeHoch} width={1080} height={1350} />
        <source media="(prefers-reduced-motion: reduce)" srcSet={ende} width={2240} height={1260} />
        <source media={TELEFON} srcSet={anfangHoch} width={1080} height={1350} />
        <img src={anfang} alt="" width={2240} height={1260} decoding="async" loading={spaet ? "lazy" : "eager"} {...vorrang} />
      </picture>
      {adresse && !fertig && <video ref={video} src={adresse} muted playsInline preload="auto" tabIndex={-1} onError={() => setFertig(true)} />}
    </div>
  );
}

/** Ein Motiv im Rahmen neben dem Text (hochkant gerechnet). */
export function LichtFeld({ motiv, className = "" }: { motiv: Motiv; className?: string }) {
  return (
    <figure className={`licht-feld${className ? ` ${className}` : ""}`} aria-hidden="true">
      <img src={lichtPfad(`${motiv}-h`)} alt="" width={1080} height={1350} loading="lazy" decoding="async" />
    </figure>
  );
}
