// ═══════════════════════════════════════════════════════════════════════════
// DIE URKUNDE BEWEGEN — OHNE REACT JE BILD (E-542, Kern, 01.12.2026)
//
// Die Uhr der Überfahrt schreibt je Bild direkt in die Urkunde: Aufsteigen (rotateX 62° → 0, Maßstab .95 → 1,
// y 10 → 0 px), Neigen zum Zeiger, Wende zur Rückseite, Tipp-Effekt der Namenszeile mit Caret, Siegel (Maßstab,
// Drehung, Deckkraft, Welle) und den Glanzzug über das Glas. Geschrieben wird nur, was sich ändert.
// Steht die Urkunde ganz still, ist ihr transform „none“ — dann ist die Schrift gestochen scharf.
// ═══════════════════════════════════════════════════════════════════════════

export interface UrkundenTeile {
  wurzel: HTMLElement;
  koerper: HTMLElement;
  /** Die Namenszeile — ihr rechter Rand ist die Schreibmarke (--ue-caret), sie hat kein eigenes Element. */
  name: HTMLElement | null;
  siegel: HTMLElement | null;
  glanz: HTMLElement | null;
  glanzHinten: HTMLElement | null;
}

/** Findet die Teile einer gerenderten <Urkunde> (ihr ref ist die Wurzel). */
export function urkundeTeile(wurzel: HTMLElement): UrkundenTeile {
  const teil = (n: string) => wurzel.querySelector<HTMLElement>(`[data-teil="${n}"]`);
  const koerper = teil("koerper");
  if (!koerper) throw new Error("Urkunde: Teil koerper fehlt");
  return { wurzel, koerper, name: teil("name"), siegel: teil("siegel"), glanz: teil("glanz"), glanzHinten: teil("glanz-hinten") };
}

/** Ein Bild der Urkunde. Fehlende Felder bleiben, wie sie sind. */
export interface UrkundenBild {
  /** Deckkraft des Körpers (Glas und Inhalt zusammen). */
  deckkraft?: number;
  /** Verschiebung nach unten in px. */
  y?: number;
  /** Kippen um die Querachse in Grad (Aufsteigen + Zeiger). */
  kippX?: number;
  /** Kippen um die Hochachse in Grad (Zeiger). */
  kippY?: number;
  /** Wende in Grad: 0 = Vorderseite, 180 = Rückseite. */
  drehung?: number;
  massstab?: number;
  /** Perspektive des Körpers in px (Hero 1100, zweiter Akt 1900). */
  perspektive?: number;
  /** Getippte Zeichen der Namenszeile; null = ganzer Name. */
  zeichen?: number | null;
  /** Caret 0 … 1. */
  caret?: number;
  siegelDeckkraft?: number;
  siegelMassstab?: number;
  /** Drehung des Siegels in Grad. */
  siegelDrehung?: number;
  /** Welle um das Siegel (einmal, CSS). */
  welle?: boolean;
  /** Lage des Glanzzugs in Prozent: −40 = links draußen, 330 … 360 = rechts draußen. */
  glanz?: number;
  glanzHinten?: number;
  /** Wie weit das Blatt aus dem Licht gekippt ist: 0 = steht vor uns, 1 = Kante. Nur die feine Startseite schattiert danach (E-698). */
  schatten?: number;
}

const stand = new WeakMap<HTMLElement, Required<Pick<UrkundenBild, "y" | "kippX" | "kippY" | "drehung" | "massstab" | "perspektive">>>();
const schreibe = (el: HTMLElement, eigenschaft: "transform" | "opacity" | "transition", wert: string) => {
  if (el.style[eigenschaft] !== wert) el.style[eigenschaft] = wert;
};

export function setzeUrkunde(t: UrkundenTeile, b: UrkundenBild): void {
  const alt = stand.get(t.koerper) ?? { y: 0, kippX: 0, kippY: 0, drehung: 0, massstab: 1, perspektive: 1100 };
  const s = {
    y: b.y ?? alt.y, kippX: b.kippX ?? alt.kippX, kippY: b.kippY ?? alt.kippY,
    drehung: b.drehung ?? alt.drehung, massstab: b.massstab ?? alt.massstab, perspektive: b.perspektive ?? alt.perspektive,
  };
  stand.set(t.koerper, s);
  if (b.y !== undefined || b.kippX !== undefined || b.kippY !== undefined || b.drehung !== undefined || b.massstab !== undefined || b.perspektive !== undefined) {
    const ry = s.kippY + s.drehung;
    const steht = Math.abs(s.kippX) < 0.01 && Math.abs(ry) < 0.01 && Math.abs(s.y) < 0.01 && Math.abs(s.massstab - 1) < 0.0005;
    // Gesteuert heißt: kein CSS-Übergang dazwischen (sonst liefe jedes Bild 1,35 s nach).
    schreibe(t.koerper, "transition", "none");
    schreibe(t.koerper, "transform", steht ? "none"
      : `perspective(${s.perspektive}px) translate3d(0,${s.y.toFixed(2)}px,0) rotateX(${s.kippX.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) scale(${s.massstab.toFixed(4)})`);
  }
  if (b.deckkraft !== undefined) schreibe(t.koerper, "opacity", b.deckkraft >= 0.999 ? "1" : Math.max(0, b.deckkraft).toFixed(3));
  if (b.zeichen !== undefined && t.name) {
    const voll = t.name.dataset.voll ?? t.name.textContent ?? "";
    if (b.zeichen === null) { delete t.name.dataset.zeichen; if (t.name.textContent !== voll) t.name.textContent = voll; }
    else {
      const n = Math.max(0, Math.min(voll.length, Math.round(b.zeichen)));
      t.name.dataset.zeichen = String(n);
      const text = voll.slice(0, n);
      if (t.name.textContent !== text) t.name.textContent = text;
    }
  }
  if (b.caret !== undefined && t.name) {
    const wert = b.caret.toFixed(3);
    if (t.name.style.getPropertyValue("--ue-caret") !== wert) t.name.style.setProperty("--ue-caret", wert);
  }
  if (t.siegel) {
    if (b.siegelDeckkraft !== undefined) schreibe(t.siegel, "opacity", b.siegelDeckkraft >= 0.999 ? "1" : Math.max(0, b.siegelDeckkraft).toFixed(3));
    if (b.siegelMassstab !== undefined || b.siegelDrehung !== undefined) {
      const sc = b.siegelMassstab ?? 1, rot = b.siegelDrehung ?? 0;
      schreibe(t.siegel, "transform", Math.abs(sc - 1) < 0.0005 && Math.abs(rot) < 0.01 ? "none" : `rotate(${rot.toFixed(3)}deg) scale(${sc.toFixed(4)})`);
    }
    if (b.welle !== undefined) t.siegel.classList.toggle("ue-gesetzt", b.welle);
  }
  if (b.glanz !== undefined && t.glanz) t.glanz.style.setProperty("--ue-glanz", `${b.glanz.toFixed(1)}%`);
  if (b.glanzHinten !== undefined && t.glanzHinten) t.glanzHinten.style.setProperty("--ue-glanz", `${b.glanzHinten.toFixed(1)}%`);
  if (b.schatten !== undefined) for (const g of [t.glanz, t.glanzHinten]) g?.style.setProperty("--ue-schatten", b.schatten.toFixed(3));
}

/**
 * Gibt die Urkunde an das Stilblatt zurück (z. B. danach Wende per Eigenschaft `seite` mit CSS-Übergang).
 * Der Übergang bleibt noch ein Bild lang aus: Die Lage aus der Steuerung und die des Stilblatts sehen gleich aus, sind aber
 * verschieden geschrieben — Chrome fuhr sonst 1,6 s lang von „gleich“ nach „gleich“ und zeichnete das Siegel so lange unscharf
 * (Retina, gemessen am 02.12.2026).
 */
export function loeseUrkunde(t: UrkundenTeile): void {
  stand.delete(t.koerper);
  const el = t.koerper;
  el.style.transition = "none";
  el.style.removeProperty("transform");
  el.style.removeProperty("opacity");
  void el.offsetWidth; // die neue Lage gilt ab hier — ohne Übergang
  if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => { if (!stand.has(el)) el.style.removeProperty("transition"); });
  else el.style.removeProperty("transition");
}
