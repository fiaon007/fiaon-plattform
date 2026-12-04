// ═══════════════════════════════════════════════════════════════════════════
// DER AUFTAKT IM SEITENKOPF — HÜLLE DER KARTENBÜHNE UND PLATZ DES GEGENSTANDS (E-542 Bau-3, A1, 03.12.2026)
//
// So hängt man ihn ein (pages/site/global-seite.tsx):
//   const steuer = useAuftakt(kopf);                       // nach useKinoEinstieg(kopf)
//   <header ref={kopf} className="fd-kopf neu at">
//     <KinoBuehne ring={false} scheiben={false} />         // die Lichter bleiben
//     <Auftakt szene={plan.szene} sp={sp} kopf={kopf} steuer={steuer} />
//     <div className="fg-rahmen fd-kopf-raster"> …Text… <AuftaktPlatz>{Gegenstand}</AuftaktPlatz></div>
//
// Die Bühne (Karte, Uhr, Szenen) ist ein eigener Bündel-Teil; der Abruf beginnt beim ersten Zeichnen dieses Bausteins — also noch unter dem
// Ladebild, aber NUR auf Seiten mit Auftakt. A6 (04.12.2026): Vorher stand der Abruf im Modulkopf; die Anzeigen-Landingpages laden dieses Modul
// mit (global-lp.tsx holt „Pfeil“ aus global-seite.tsx) und luden so Bühne und Kartendaten ohne Karte (≈ 55 kB br). Fällt der Teil aus, steht
// die Seite wie ohne Karte (Fehlergrenze) — auf Unterseiten ohne Neuladen (schmuck-laden.ts). Die Stilblätter der Bühne kommen von hier
// aus der Seite, keines aus dem nachgeladenen Teil der Karte. Die Gegenstände bringen ihr Stilblatt in ihrem eigenen Bündel-Teil mit
// (register.tsx): Vite lädt es VOR dem Baustein — fällt es aus, fällt der Baustein mit aus (Fehlergrenze), nie steht er ohne Form da.
// ═══════════════════════════════════════════════════════════════════════════
import { Suspense, lazy, useCallback, useEffect, useState, type MutableRefObject, type ReactNode, type RefObject } from "react";
import { Fehlergrenze } from "../Fehlergrenze";
import { schmuckLaden, schmuckOhneNeuladen } from "../schmuck-laden";
import type { AuftaktSteuer } from "./auftakt-steuer";
import type { AuftaktSprache, AuftaktSzene } from "./typen";
import "@/styles/global-tokens.css";
import "@/styles/global-ueberfahrt-schrift.css";
import "@/styles/global-auftakt.css";

const ladeBuehne = () => schmuckLaden("AuftaktBuehne", () => import("./AuftaktBuehne"));
const AuftaktBuehne = lazy(ladeBuehne);

/** Die Karte hinter dem ganzen Kopf. */
export function Auftakt({ szene, sp, kopf, steuer }: {
  szene: AuftaktSzene; sp: AuftaktSprache; kopf: RefObject<HTMLElement | null>; steuer: MutableRefObject<AuftaktSteuer>;
}) {
  // Im Kontrastmodus (forced-colors) ist die Bühne ausgeblendet (Stilblatt) — dann gar nicht erst laden: Eine Leinwand ohne Fläche rechnete
  // sonst mit 0 Pixeln und warf in der Konsole (A5, gesehen von A4).
  const [ohne, setOhne] = useState(() => typeof window !== "undefined" && !!window.matchMedia?.("(forced-colors: active)").matches);
  // Der Abruf beginnt beim ersten Zeichnen (nicht im Modulkopf) — gleich früh unter dem Ladebild, aber nur auf Seiten mit Auftakt. Vorher meldet
  // sich die Seite bei schmuck-laden.ts an: Ein fehlender Schmuck-Teil lädt sie nie frisch (die Meldung kann vor jedem Effekt kommen).
  useState(() => {
    if (typeof location !== "undefined") schmuckOhneNeuladen(location.pathname);
    if (!ohne) void ladeBuehne().catch(() => { /* die Fehlergrenze zeigt dann die Seite ohne Karte */ });
    return 0;
  });
  useEffect(() => { schmuckOhneNeuladen(location.pathname); return () => schmuckOhneNeuladen(null); }, []);
  const ohneKarte = useCallback(() => { setOhne(true); kopf.current?.setAttribute("data-at-ohne-karte", ""); }, [kopf]);
  if (ohne) return null;
  return (
    <Fehlergrenze beiFehler={ohneKarte}>
      <Suspense fallback={null}>
        <AuftaktBuehne szene={szene} sp={sp} kopf={kopf} steuer={steuer} onOhneKarte={ohneKarte} />
      </Suspense>
    </Fehlergrenze>
  );
}

/**
 * Der Platz des Gegenstands: im Dokumentfluss, feste Fläche von Anfang an (CLS 0). Am Rechner die rechte Spalte, sonst unter den Knöpfen.
 * Ohne Kinder trägt die Karte das Bild allein. Unter der Unterkante des ersten Kinds (oder von [data-at-fuss] darin) beginnt das Lot.
 */
export function AuftaktPlatz({ children }: { children?: ReactNode }) {
  return <div className="at-platz" data-leer={children ? undefined : ""}>{children}</div>;
}
