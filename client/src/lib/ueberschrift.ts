// ═════════════════════════════════════════════════════════════════════
// ÜBERSCHRIFTEN OHNE SCHLUSSPUNKT (E-699, 01.01.2027)
//
// Ein Satz als Überschrift endet ohne Punkt, zwei Sätze („Drei Schichten. Ein Weg.“) behalten ihre Punkte. Die Texte der Seiten stehen
// oft in Stücken (Anfang, farbiges Wort, Rest), darum wird hier der ganze Satz gelesen und nur das letzte Stück gekürzt.
// ═════════════════════════════════════════════════════════════════════
import { cloneElement, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import { einSatzMitPunkt, satz } from "./feinstrich";

type MitKindern = ReactElement<{ children?: ReactNode }>;

function text(n: ReactNode): string {
  if (typeof n === "string" || typeof n === "number") return String(n);
  if (Array.isArray(n)) return n.map(text).join("");
  return isValidElement(n) ? text((n as MitKindern).props.children) : "";
}

function kuerzen(n: ReactNode): ReactNode {
  if (typeof n === "string") return n.trimEnd().replace(/\.$/, "");
  if (Array.isArray(n)) {
    let letztes = n.length - 1;
    while (letztes >= 0 && !text(n[letztes]).trim()) letztes--;
    return n.map((k, i) => (i === letztes ? kuerzen(k) : k));
  }
  if (!isValidElement(n)) return n;
  const kinder = kuerzen((n as MitKindern).props.children);
  return Array.isArray(kinder) ? cloneElement(n as MitKindern, undefined, ...kinder) : cloneElement(n as MitKindern, undefined, kinder);
}

/**
 * Ein Text, wie ihn die Bausteine der Bühne zeigen (lib/feinstrich.ts, satz): „700 €“, „US-Gesellschaft“ und „E-Mail“ bleiben in einer
 * Zeile. Nur Text und schlichte Auszeichnung (<b>, <span>, <a>, <>…</>); eigene Bausteine und Listen bleiben, wie sie sind.
 */
export function gesetzt(n: ReactNode): ReactNode {
  if (typeof n === "string") return satz(n);
  if (!isValidElement(n) || (typeof n.type !== "string" && n.type !== Fragment)) return n;
  const k = (n as MitKindern).props.children;
  if (k === undefined || k === null) return n;
  return Array.isArray(k) ? cloneElement(n as MitKindern, undefined, ...k.map(gesetzt)) : cloneElement(n as MitKindern, undefined, gesetzt(k));
}

export function ueberschrift(n: ReactNode): ReactNode {
  const g = gesetzt(n);
  return einSatzMitPunkt(text(g)) ? kuerzen(g) : g;
}
