// ═══════════════════════════════════════════════════════════════════════════
// ANKUNFT MIT ANKER — wer mit /#gespraech kommt, landet auch dort (E-542, Gesamtprüfung, 02.12.2026)
//
// Ausfall: Am Handy landete ein Teil der Aufrufe mit #gespraech 1.200 bis 2.600 px über dem Ziel — auf der Startseite in 2 von 8,
// auf den Unterseiten in 7 bis 9 von 10 Messungen (Testzugang; vor E-542 genauso). „Gespräch vereinbaren“ im Kopf und im Fuß jeder
// Seite führt über genau diesen Weg.
// Ursache: Es gab EINEN Sprung, 60 bis 80 ms nach dem ersten Bild. Steht das Haupt-Stilblatt da noch nicht (es lädt, ohne zu
// sperren), ist jeder Abschnitt anders hoch; danach rutscht das Ziel weg, und niemand springt nach.
// Fix: springen wie bisher, dann noch einmal genau, wenn das Ladebild geht (bis dahin sieht man die Seite nicht), und HALTEN_MS
// lang jede größere Verschiebung ausgleichen (Schrift, Beiträge von Instagram, Kalender). Sobald der Besucher selbst scrollt, tippt
// oder eine Taste drückt, ist Schluss — die Seite nimmt ihm nie den Bildlauf aus der Hand.
// ═══════════════════════════════════════════════════════════════════════════
import { nachLadebild } from "./bewegung";

/** So lange nach dem Ladebild gleicht die Seite Verschiebungen noch aus. */
const HALTEN_MS = 2500;
/** Kleinere Abweichungen sind Absicht (Inhalte gleiten 30 px herein). */
const SPIEL_PX = 48;

/** Steuert den Abschnitt `anker` („#gespraech“) an und hält ihn kurz fest. Gibt das Abmelden zurück (für useEffect). */
export function ankerAnsteuern(anker: string): () => void {
  if (!/^#[A-Za-z][\w-]*$/.test(anker)) return () => {};
  const ziel = () => document.getElementById(anker.slice(1));
  let aus = false, uhr = 0, schluss = 0, beobachter: ResizeObserver | null = null;
  const springe = () => { if (!aus) ziel()?.scrollIntoView({ behavior: "instant", block: "start" }); };
  const ausgleichen = () => {
    const e = ziel();
    if (aus || !e) return;
    const weg = e.getBoundingClientRect().top - (parseFloat(getComputedStyle(e).scrollMarginTop) || 0);
    // Ganz unten auf der Seite geht es nicht weiter — dann steht das Ziel eben tiefer im Bild.
    const amEnde = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    if (Math.abs(weg) > SPIEL_PX && !(amEnde && weg > 0)) springe();
  };
  const zuhoerer = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
  const fertig = () => {
    aus = true;
    window.clearTimeout(uhr); window.clearTimeout(schluss);
    beobachter?.disconnect();
    zuhoerer.forEach((z) => window.removeEventListener(z, fertig));
  };
  zuhoerer.forEach((z) => window.addEventListener(z, fertig, { passive: true }));
  // Erst nach dem ersten Bild — vorher misst der Browser die Höhe der Seite falsch.
  const bild = requestAnimationFrame(() => { uhr = window.setTimeout(springe, 60); });
  const ladebildWeg = nachLadebild(() => {
    springe();
    schluss = window.setTimeout(fertig, HALTEN_MS);
    if (typeof ResizeObserver === "undefined" || aus) return;
    beobachter = new ResizeObserver(ausgleichen);
    beobachter.observe(document.getElementById("root") ?? document.body);
  });
  return () => { cancelAnimationFrame(bild); ladebildWeg(); fertig(); };
}
