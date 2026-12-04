// ═══════════════════════════════════════════════════════════════════════════
// DAS GLÄSERNE BLATT (E-542 Bau-3, 03.12.2026) — der gemeinsame Stoff aller Unterlagen
//
// Ein Blatt = Glas, Doppelrahmen und Glanzstreif, dieselben Werte wie die Urkunde der Startseite (.ue-u-koerper). Darauf kommt der
// Inhalt des jeweiligen Gegenstands. Hier steht kein sichtbares Wort und keine Uhr: Jede Bewegung ist CSS
// (styles/global-auftakt-urkunden.css) und hängt an  html .at[data-at="1"]  — der Grundzustand ist das fertige Endbild.
//
// Einzige Ausnahme ist die Namenszeile der Urkunde (useNameTippen): Buchstaben einer Proportionalschrift sind verschieden breit, ein
// CSS-Schnitt in gleichen Stufen träfe sie mitten im Zeichen. Der Haken wartet auf den Beginn der CSS-Bewegung (animationstart).
// Läuft sie nie an, steht der Name einfach da.
// ═══════════════════════════════════════════════════════════════════════════
import { useLayoutEffect, type CSSProperties, type ReactNode, type RefObject } from "react";
import { ruhigGewuenscht } from "../../../bewegung";
import { setzeUrkunde, urkundeTeile } from "../../../ueberfahrt/urkunde-steuerung";

/** CSS-Variablen ohne Umweg über `as string` an jeder Stelle. */
export const werte = (w: Record<`--${string}`, string | number>): CSSProperties => w as CSSProperties;

/** Die Hülle eines Gegenstands: der Maßstab (1 em = Breite / 26,25, wie die Urkunde). `name` = lesbar statt Schmuck. */
export function Huelle({ art, children, name, style, ...rest }: { art: string; children: ReactNode; name?: string; style?: CSSProperties; [daten: `data-${string}`]: string | number | undefined }) {
  return (
    <div className={`at-g at-g-${art}`} {...(name ? { role: "group", "aria-label": name } : { "aria-hidden": true })} {...rest}>
      <div className="at-u ue-schrift" style={style}>{children}</div>
    </div>
  );
}

/** Ein gläsernes Blatt. `rahmen` = der feine Doppelrahmen der Urkunde, `glanz` = der Lichtstreif, der einmal darüberzieht. */
export function Blatt({ className, style, rahmen = true, glanz = false, children }: { className?: string; style?: CSSProperties; rahmen?: boolean; glanz?: boolean; children?: ReactNode }) {
  return (
    <div className={`at-u-blatt${className ? ` ${className}` : ""}`} style={style}>
      {rahmen && <i className="at-u-rahmen" />}
      {children}
      {glanz && <i className="at-u-glanz" />}
    </div>
  );
}

/** Ein Buchstabe der Namenszeile in ms (Startseite: 75 — hier bleibt weniger Zeit), der Abstand zum Beginn des Aufstiegs, das Ende der Schreibmarke. */
const TIPP_MS = 52, TIPP_AB = 480, MARKE_AUS = 350;
/** Kurzfassung: derselbe Takt wie --at-u-s im Stilblatt. */
const KURZ = 0.66;

/** Tippt den Namen der <Urkunde>, sobald ihre CSS-Bewegung „at-u-steig“ anläuft. */
export function useNameTippen(ref: RefObject<HTMLDivElement>, an: boolean, name: string): void {
  useLayoutEffect(() => {
    const wurzel = ref.current;
    if (!an || !wurzel || ruhigGewuenscht()) return;
    const teile = urkundeTeile(wurzel);
    let bild = 0, lief = false;
    const fertig = () => { cancelAnimationFrame(bild); if (lief) setzeUrkunde(teile, { zeichen: null, caret: 0 }); lief = false; };
    const start = (e: AnimationEvent) => {
      if (e.animationName !== "at-u-steig" || e.target !== teile.koerper) return;
      cancelAnimationFrame(bild);
      lief = true;
      const takt = wurzel.closest("[data-at-kurz]") ? KURZ : 1;
      const t0 = performance.now(), ende = name.length * TIPP_MS;
      setzeUrkunde(teile, { zeichen: 0, caret: 0 });
      const schritt = (jetzt: number) => {
        const t = (jetzt - t0) / takt - TIPP_AB;
        if (t >= ende + MARKE_AUS) { fertig(); return; }
        if (t >= 0) setzeUrkunde(teile, { zeichen: Math.min(name.length, Math.floor(t / TIPP_MS) + 1), caret: t < ende ? 1 : 1 - (t - ende) / MARKE_AUS });
        bild = requestAnimationFrame(schritt);
      };
      bild = requestAnimationFrame(schritt);
    };
    wurzel.addEventListener("animationstart", start);
    const abbruch = (e: AnimationEvent) => { if (e.target === teile.koerper) fertig(); };
    wurzel.addEventListener("animationcancel", abbruch);
    window.addEventListener("beforeprint", fertig);
    return () => {
      wurzel.removeEventListener("animationstart", start);
      wurzel.removeEventListener("animationcancel", abbruch);
      window.removeEventListener("beforeprint", fertig);
      fertig();
    };
  }, [ref, an, name]);
}
