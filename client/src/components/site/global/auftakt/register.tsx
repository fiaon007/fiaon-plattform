// ═══════════════════════════════════════════════════════════════════════════
// AUS DER ART WIRD DER BAUSTEIN — DAS REGISTER DER GEGENSTÄNDE (E-542 Bau-3, A5 Zusammenbau, 03.12.2026)
//
// plan.ts sagt nur, WAS über der Karte schwebt (typen.ts: AuftaktGegenstand). Hier wird daraus der gläserne Baustein einer der drei Werkstätten:
//   Urkunden  urkunde · mandat · nummern · stapel · paar · vertrag · projekte · kasten   → gegenstaende/familie-urkunden.tsx
//   Wege      bahn · ebenen · ring · konto · firmenkarte · marke · dreiwege              → gegenstaende/familie-wege.tsx
//   Menschen  team · register · presse                                                   → gegenstaende/familie-menschen.tsx
// Zwei Gegenstände setzt erst der Zusammenbau zusammen (in den Familien-Dateien):
//   stapel + dann:"konto"  → das gläserne Konto erscheint zum Schluss vor dem Stapel (GStapel dannBild={<GKonto/>}).
//   bahn + ende:"gesicht"  → Justins Porträt am Ende des Fadens, der KI-Hinweis direkt am Bild.
//
// Warum nachgeladen: Jede Seite braucht EINEN Gegenstand. Läge alles im Bündel der Vorlage, trüge jede Unterseite die Stilblätter aller drei
// Werkstätten (≈ 100 KB) vor ihrem ersten Satz. So kommt nur die eine Werkstatt — nach Text und Knöpfen (LCP), in ihren festen Platz (CLS 0).
// Fällt sie aus, bleibt der Platz leer und die Karte trägt das Bild allein (Fehlergrenze; schmuck-laden.ts: kein Neuladen mitten im Lesen).
// ═══════════════════════════════════════════════════════════════════════════
import { Suspense, lazy, type ReactElement } from "react";
import { Fehlergrenze } from "../Fehlergrenze";
import { schmuckLaden } from "../schmuck-laden";
import type { AuftaktGegenstand, AuftaktSprache } from "./typen";

type Werkstatt = "urkunden" | "wege" | "menschen";
const WERKSTATT: Readonly<Record<AuftaktGegenstand["art"], Werkstatt>> = {
  urkunde: "urkunden", mandat: "urkunden", nummern: "urkunden", stapel: "urkunden", paar: "urkunden", vertrag: "urkunden", projekte: "urkunden", kasten: "urkunden",
  bahn: "wege", ebenen: "wege", ring: "wege", konto: "wege", firmenkarte: "wege", marke: "wege", dreiwege: "wege",
  team: "menschen", register: "menschen", presse: "menschen",
};

// Der Name vor dem Abruf ist der Anfang des Dateinamens im Bündel (schmuck-laden.ts erkennt daran einen ausgefallenen Schmuck-Teil).
const LADEN: Readonly<Record<Werkstatt, () => Promise<{ default: (p: { g: AuftaktGegenstand; sp: AuftaktSprache }) => ReactElement | null }>>> = {
  urkunden: () => schmuckLaden("familie-urkunden", () => import("./gegenstaende/familie-urkunden")),
  wege: () => schmuckLaden("familie-wege", () => import("./gegenstaende/familie-wege")),
  menschen: () => schmuckLaden("familie-menschen", () => import("./gegenstaende/familie-menschen")),
};
const BAUSTEIN = { urkunden: lazy(LADEN.urkunden), wege: lazy(LADEN.wege), menschen: lazy(LADEN.menschen) } as const;

/** Der eine Gegenstand einer Seite — sein Wurzel-Element ist das erste Kind von .at-platz (dort misst die Bühne Fuß und Fläche). */
export function AuftaktGegenstandBild({ g, sp }: { g: AuftaktGegenstand; sp: AuftaktSprache }) {
  const Baustein = BAUSTEIN[WERKSTATT[g.art]];
  // Das Konto vor dem Stapel wohnt in der Werkstatt „Wege“: gleich mit anfordern — sonst käme es erst nach den Urkunden an und stiege zu spät auf.
  if (g.art === "stapel" && g.dann === "konto") void LADEN.wege().catch(() => { /* dann bleibt nur der Stapel */ });
  return (
    <Fehlergrenze>
      <Suspense fallback={null}><Baustein g={g} sp={sp} /></Suspense>
    </Fehlergrenze>
  );
}
