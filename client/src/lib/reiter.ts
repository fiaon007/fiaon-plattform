// REITER IN EINER REIHE, DIE MAN ZUR SEITE WISCHT (Kundenportal, E-699, 02.01.2027)
//
// Am Telefon passen nicht alle Reiter nebeneinander. Beim Antippen rückt der gewählte in die Mitte; so zeigt die Reihe von selbst,
// was davor und danach kommt. Die Pfeiltasten gehen wie in jeder Reiterleiste zum Nachbarn.
import type { KeyboardEvent, SyntheticEvent } from "react";

export function reiterZeigen(e: SyntheticEvent<HTMLElement>): void {
  const el = e.currentTarget; const reihe = el.parentElement;
  if (!reihe || reihe.scrollWidth <= reihe.clientWidth) return;
  const links = el.getBoundingClientRect().left - reihe.getBoundingClientRect().left + reihe.scrollLeft;
  const ruhig = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  reihe.scrollTo({ left: links - (reihe.clientWidth - el.offsetWidth) / 2, behavior: ruhig ? "auto" : "smooth" });
}

export function reiterTasten(e: KeyboardEvent<HTMLElement>): void {
  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
  const alle = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]'));
  const i = alle.indexOf(document.activeElement as HTMLElement);
  if (i < 0) return;
  e.preventDefault();
  const ziel = alle[(i + (e.key === "ArrowRight" ? 1 : alle.length - 1)) % alle.length];
  ziel.focus(); ziel.click();
}
