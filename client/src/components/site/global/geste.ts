// EIN AUSLÖSER FÜR DIE KLEINEN GESTEN DER STARTSEITE (E-698 Teil 2, 01.01.2027)
//
// Maßlinie, Textmarker, Siegel, Jahreszeiger: Jede dieser Gesten dauert rund eine Sekunde und kommt genau einmal. Bisher startete
// sie, sobald ihr ABSCHNITT ins Bild ragte. Bis der Blick beim Gegenstand war, war sie vorbei. Hier wartet sie auf den Gegenstand selbst.
//
// data-geste fehlt  = Endzustand (ohne JavaScript, bei „weniger Bewegung“, auf allen anderen Seiten)
// data-geste="0"    = noch nicht gezeigt
// data-geste="1"    = läuft oder ist gelaufen
import { useLayoutEffect, type RefObject } from "react";
import { nachLadebild, ruhigGewuenscht } from "@/components/site/global/bewegung";
import { useHaus } from "@/components/site/global/hausansicht";

/** `anteil`: so viel vom Gegenstand muss zu sehen sein. `unten`: so weit muss er über dem unteren Rand stehen (Anteil der Fensterhöhe). */
export function useGeste(ref: RefObject<Element | null>, anteil = 0.6, unten = 0.14) {
  const haus = useHaus();
  useLayoutEffect(() => {
    const el = ref.current;
    if (!haus || !el || ruhigGewuenscht() || typeof IntersectionObserver === "undefined") return;
    el.setAttribute("data-geste", "0");
    let io: IntersectionObserver | null = null;
    const los = () => { el.setAttribute("data-geste", "1"); io?.disconnect(); };
    // Alle Meldungen lesen, nicht nur die erste: Nach einem schnellen Sprung kommen „draußen“ und „drin“ gebündelt (E-640).
    const loesen = nachLadebild(() => {
      io = new IntersectionObserver((alle) => { if (alle.some((e) => e.isIntersecting && e.intersectionRatio >= anteil - 0.01)) los(); },
        { threshold: [anteil], rootMargin: `0px 0px -${Math.round(unten * 100)}% 0px` });
      io.observe(el);
    });
    // Drucken zeigt immer das fertige Bild.
    window.addEventListener("beforeprint", los);
    return () => { loesen(); io?.disconnect(); window.removeEventListener("beforeprint", los); };
  }, [haus, ref, anteil, unten]);
}
