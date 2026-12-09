// ═══════════════════════════════════════════════════════════════════════════
// STANDBILD DES OFFICE-RAHMENS (E-567) — Raumwechsel ohne dunklen Blitz
//
// Justin, 09.12.2026: „Design 100 % perfekt … Scrollverhalten, PERFEKTE … Animationen“.
// VORHER: Jeder Raum ist ein eigenes nachgeladenes Code-Stück. Beim Klick auf einen Raum, der noch nicht geladen war,
// ersetzte der Lader (App.tsx, SeiteLaedt) das GANZE Bild durch die dunkle Startbühne — die helle Leiste verschwand,
// es wurde dunkel, dann kam der Raum. Das ist das Gegenteil von „Arbeitsplatz ohne Seitenwechsel“.
// NACHHER: Der neue Rahmen legt nach jedem Zeichnen ein Standbild von Leiste und Handy-Kopf ab (nur im Speicher dieses
// Tabs). Lädt der nächste Raum, zeigt der Lader genau dieses Standbild — dieselbe Leiste, der neue Raum schon markiert,
// rechts eine ruhige, schimmernde Fläche. Ohne Standbild (erster Aufruf, außerhalb des Office) bleibt alles wie bisher.
// Das Standbild ist nicht bedienbar (inert): Es steht nur Augenblicke, bis der Raum da ist.
// Absichtlich OHNE schwere Importe — App.tsx lädt diese Datei in jedes Bündel.
// ═══════════════════════════════════════════════════════════════════════════
import { useLayoutEffect, useRef } from "react";

let rahmenHtml: string | null = null;

/** Der neue Rahmen legt hier sein Standbild ab (Leiste + Handy-Kopf als HTML). `null` löscht es (Abmelden). */
export function standbildMerken(html: string | null) { rahmenHtml = html; }

/** Gibt es ein Standbild für diese Adresse? Nur Office-Räume (nicht die Anmeldung unter /agent). */
export function hatStandbild(pfad: string): boolean {
  return !!rahmenHtml && /^\/agent\/./.test(pfad);
}

/** Baut das Standbild aus den echten Teilen des Rahmens (ohne Inhalt, ohne geöffnete Fenster). */
export function standbildAus(leiste: HTMLElement | null, kopf: HTMLElement | null, eng = false): string | null {
  if (!leiste) return null;
  return `<div class="on on-standbild${eng ? " eng" : ""}" data-fiaon="office-standbild">${leiste.outerHTML}<div style="min-width:0">${kopf ? kopf.outerHTML : ""}`
    + `<main class="on-inhalt"><div class="on-seite" aria-hidden="true">`
    + `<div class="on-skelett" style="height:22px;width:180px;border-radius:8px"></div>`
    + `<div class="on-skelett" style="height:46px;width:min(520px,80%);border-radius:12px"></div>`
    + `<div class="on-skelett" style="height:240px"></div>`
    + `<div class="on-skelett" style="height:160px"></div>`
    + `</div></main></div></div>`;
}

/** Der Lader für Office-Räume: das Standbild, der Raum der neuen Adresse schon als aktiv markiert. */
export function OfficeStandbild({ pfad }: { pfad: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.setAttribute("inert", "");
    const punkte = Array.from(el.querySelectorAll<HTMLAnchorElement>("a.on-punkt"));
    punkte.forEach((a) => a.classList.remove("an"));
    // Längster passender Raum gewinnt (/agent/global/<ref> → „Global“, nicht „Start“).
    const treffer = punkte
      .filter((a) => { const h = a.getAttribute("href") || ""; return h && (pfad === h || pfad.startsWith(h + "/")); })
      .sort((a, b) => (b.getAttribute("href") || "").length - (a.getAttribute("href") || "").length)[0];
    treffer?.classList.add("an");
  }, [pfad]);
  return <div ref={ref} role="status" aria-label="Raum wird geladen" aria-busy="true" style={{ pointerEvents: "none" }}
              dangerouslySetInnerHTML={{ __html: rahmenHtml || "" }} />;
}
