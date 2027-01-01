// ═══════════════════════════════════════════════════════════════════════════
// DER ANFANG DER SEITE „PRIVAT“: EIN FILM IN DREI KAPITELN (E-699, 01.01.2027)
//
// Die drei Sätze gab es schon (23.08.2026, Justin: „lass das Video laufen und animiere den Text so, dass alle Elemente nacheinander
// kommen“). Neu ist, dass der Film sie zeigt, statt auf eine Weltkugel zuzufliegen:
//   1 „Wissen, was über Sie gespeichert ist.“   Die Datenkopie liegt auf dem Tisch, die Schwärzungen verschwinden.
//   2 „Und es ändern.“                          Ein Eintrag wird durchgestrichen.
//   3 „Dann die Tür.“                           Eine Tür geht auf, das Licht fällt herein.
// Gerechnetes Licht, kein Foto und keine Bild-KI (privat/LichtBild.tsx).
//
// BLEIBT: die Worte, die Landwahl (erkannt und umschaltbar, der Antrag liest dieselbe Vorwahl), die Knöpfe stehen von Anfang an, jedes
// Kapitel steht sechs Sekunden. NEU: Nach zwei Runden ruht der Film auf dem ersten Kapitel, und wer ein Kapitel antippt, behält es.
// Alle drei Sätze stehen immer im Dokument; für Bildschirmleser wechselt nichts. Stil: styles/privat-licht.css
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ueberschrift } from "@/lib/ueberschrift";
import { landErkennen, LANDNAME } from "@/lib/land-erkennen";
import { lichtPfad } from "@/components/site/privat/LichtBild";
import { ruhig } from "@/components/site/privat/rollen";

const LAENDER = ["DE", "AT", "CH"] as const;
const AUSKUNFTEI: Record<string, string> = { DE: "SCHUFA", AT: "KSV", CH: "CRIF" };
const DAUER = 6000, RUNDEN = 2;
/** Bis hier sind die Schwärzungen weg, danach kommt der Strich (Anteil des Films „auskunft“). */
const LESBAR = 0.64;
const TELEFON = "(max-width: 760px)";

export function FlugHero({ knoepfe }: { knoepfe: ReactNode }) {
  const kasten = useRef<HTMLElement>(null), akte = useRef<HTMLVideoElement>(null), tuer = useRef<HTMLVideoElement>(null);
  const [land, setLand] = useState<string>("DE");
  const [akt, setAkt] = useState(0);
  const [laeuft, setLaeuft] = useState(false);      // die Kapitel wechseln von selbst
  const [film, setFilm] = useState(false);          // die Filme gehen hier
  const [hoch] = useState(() => typeof window !== "undefined" && window.matchMedia(TELEFON).matches);
  const gezaehlt = useRef(0), sichtbar = useRef(true);

  useEffect(() => { landErkennen().then((l) => { if (l && (LAENDER as readonly string[]).includes(l)) setLand(l); }).catch(() => {}); }, []);
  const landWaehlen = (l: string) => { setLand(l); try { sessionStorage.setItem("fiaon_land", l); } catch { /* egal */ } };

  const KAPITEL = [
    { name: "Einsicht", ueber: `Bonität in ${LANDNAME[land]} · Auskunft: ${AUSKUNFTEI[land]}`, h: <>Wissen, was <span className="dk-verlauf">über Sie</span> gespeichert ist.</>, satz: "Ihre Bonität aus Sicht einer Bank – aus Ihren eigenen Kontoauszügen, in Menschensprache erklärt." },
    { name: "Aktion", ueber: "Schicht 2 · Aktion", h: <>Und es <span className="dk-verlauf">ändern.</span></>, satz: "Löschanträge, Widersprüche, Ratenvereinbarungen – vorbereitet, Sie geben frei, wir übermitteln." },
    { name: "Zugang", ueber: "Schicht 3 · Zugang", h: <>Dann die <span className="dk-verlauf">Tür.</span></>, satz: "Girokonto, Karte, Finanzierung – vorbereitet von FIAON, entschieden von der Bank. Antrag in rund fünf Minuten." },
  ];

  // Die Filme: nach dem ersten Bild der Seite, nicht bei „weniger Bewegung“ und nicht beim Datensparen.
  useEffect(() => {
    const sparen = (navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (ruhig() || sparen) return;
    const t = window.setTimeout(() => { setFilm(true); setLaeuft(true); }, 350);
    return () => window.clearTimeout(t);
  }, []);

  // Jedes Kapitel spielt sein Stück Film und bleibt auf dem letzten Bild stehen.
  useEffect(() => {
    const a = akte.current, b = tuer.current;
    if (!film || !a || !b) return;
    const v = akt === 2 ? b : a, von = akt === 1 ? LESBAR : 0, bis = akt === 0 ? LESBAR : 1;
    (akt === 2 ? a : b).pause();
    let bild = 0, lebt = true;
    const los = () => {
      if (!lebt) return;
      const d = v.duration || 0;
      if (Math.abs(v.currentTime - von * d) > 0.12) v.currentTime = von * d;
      if (sichtbar.current) v.play().catch(() => {});
      const schau = () => { if (!lebt) return; if (d && v.currentTime >= bis * d - 0.02) { v.pause(); return; } bild = requestAnimationFrame(schau); };
      bild = requestAnimationFrame(schau);
    };
    if (v.readyState >= 2) los(); else v.addEventListener("loadeddata", los, { once: true });
    // iOS im Stromsparmodus spielt erst nach einer Berührung: Die erste genügt.
    const beruehrt = () => { if (v.paused && v.currentTime < bis * (v.duration || 0) - 0.1) v.play().catch(() => {}); };
    window.addEventListener("touchstart", beruehrt, { passive: true, once: true });
    return () => { lebt = false; cancelAnimationFrame(bild); v.removeEventListener("loadeddata", los); window.removeEventListener("touchstart", beruehrt); };
  }, [akt, film]);

  // Alle sechs Sekunden weiter, solange der Anfang zu sehen ist. Nach zwei Runden Ruhe auf Kapitel 1.
  useEffect(() => {
    const el = kasten.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { sichtbar.current = e.isIntersecting; }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!laeuft) return;
    const t = window.setInterval(() => {
      if (document.hidden || !sichtbar.current) return;
      gezaehlt.current += 1;
      if (gezaehlt.current >= RUNDEN * 3) setLaeuft(false);
      setAkt((m) => (m + 1) % 3);
    }, DAUER);
    return () => window.clearInterval(t);
  }, [laeuft]);
  const springen = (i: number) => { setLaeuft(false); setAkt(i); };

  const x = hoch ? "-h" : "";
  const stand = akt === 2 ? "tuer" : akt === 1 ? "auskunft-strich" : film ? "auskunft" : "auskunft-klar";
  return (
    <section ref={kasten} className="dk-hero lh" data-akt={akt} style={{ "--lh-dauer": `${DAUER}ms` } as CSSProperties}>
      <div className="licht-bild" aria-hidden="true">
        {film
          ? <>
              <picture><img src={lichtPfad(`auskunft-0${x}`)} alt="" decoding="async" /></picture>
              <video ref={akte} className="akte-film" src={lichtPfad(`auskunft${x}`, "mp4")} poster={lichtPfad(`auskunft-0${x}`)} muted playsInline preload="auto" tabIndex={-1} />
              <video ref={tuer} className="tuer-film" src={lichtPfad(`tuer${x}`, "mp4")} poster={lichtPfad(`tuer-0${x}`)} muted playsInline preload="auto" tabIndex={-1} />
            </>
          : <picture>
              <source media="(prefers-reduced-motion: no-preference) and (max-width: 760px)" srcSet={lichtPfad("auskunft-0-h")} />
              <source media="(prefers-reduced-motion: no-preference)" srcSet={lichtPfad("auskunft-0")} />
              <source media={TELEFON} srcSet={lichtPfad(`${stand}-h`)} />
              <img src={lichtPfad(stand)} alt="" width={2240} height={1260} decoding="async" {...({ fetchpriority: "high" } as Record<string, string>)} />
            </picture>}
      </div>

      <div className="dk-rahmen">
        <div className="lh-land" role="group" aria-label="Land wählen">
          {LAENDER.map((l) => <button key={l} type="button" aria-pressed={land === l} onClick={() => landWaehlen(l)}>{LANDNAME[l]}</button>)}
        </div>
        <div className="lh-worte">
          {KAPITEL.map((k, i) => (
            <div key={k.name} className="lh-wort" data-an={i === akt ? "" : undefined}>
              <p className="lh-ueber">{k.ueber}</p>
              {i === 0 ? <h1 className="lh-h">{ueberschrift(k.h)}</h1> : <p className="lh-h">{ueberschrift(k.h)}</p>}
              <p className="lh-satz">{k.satz}</p>
            </div>
          ))}
        </div>
        <div className="dk-knoepfe">{knoepfe}</div>
        <div className="lh-kapitel" role="tablist" aria-label="Kapitel">
          {KAPITEL.map((k, i) => (
            <button key={k.name} type="button" role="tab" aria-selected={i === akt} data-laeuft={laeuft && i === akt ? "" : undefined} onClick={() => springen(i)}><i aria-hidden="true" />{k.name}</button>
          ))}
        </div>
      </div>
    </section>
  );
}
