// ════════════════════════════════════════════════════════════════════════
// E-608 (19.12.2026) — Knopf „Justin-Chat" im Chefbüro
//
// Justin: „Geht es nicht, dass wir wie am Handy dieses Remote einfach in die
// Plattform spiegeln?" — Einbetten geht nicht: claude.ai sendet
// X-Frame-Options SAMEORIGIN (geprüft 19.12.2026), keine fremde Seite darf es
// in einem Rahmen zeigen. Darum öffnet der Knopf den ECHTEN Chat (Claude Code
// im Web; mit Remote Control dieselben Sitzungen wie am Mac) als eigenes
// Fenster rechts neben dem Chefbüro. Am Handy öffnet er einen neuen Tab
// (dort bietet das Telefon die Claude-App an).
//
// Nur für die Stufe „Inhaber": Es ist Justins persönlicher Zugang.
// ════════════════════════════════════════════════════════════════════════

export const JUSTIN_CHAT_URL = "https://claude.ai/code";
export const JUSTIN_CHAT_FENSTER = "fiaon-justin-chat";

export type Bildschirm = { breite: number; hoehe: number; links?: number; oben?: number };

/**
 * Maße für das Seitenfenster: rechts am Bildschirmrand, 40 % der Breite
 * (mindestens 480, höchstens 720 Pixel), volle Höhe. Unter 900 Pixel Breite
 * oder 500 Pixel Höhe kein Seitenfenster (Handy, Tablet) → null = neuer Tab.
 */
export function justinChatFensterMasse(b: Bildschirm): string | null {
  const breite = Number(b.breite), hoehe = Number(b.hoehe);
  if (!Number.isFinite(breite) || !Number.isFinite(hoehe) || breite < 900 || hoehe < 500) return null;
  const w = Math.round(Math.min(720, Math.max(480, breite * 0.4)));
  const h = Math.round(hoehe);
  const links = Number.isFinite(Number(b.links)) ? Number(b.links) : 0;
  const oben = Number.isFinite(Number(b.oben)) ? Number(b.oben) : 0;
  const left = Math.round(links + breite - w);
  return `popup=yes,noopener=yes,width=${w},height=${h},left=${left},top=${Math.round(oben)}`;
}

/** Öffnet den Justin-Chat: am Rechner als Seitenfenster, am Handy als neuer Tab. */
export function justinChatOeffnen(): void {
  if (typeof window === "undefined") return;
  const s = window.screen as (Screen & { availLeft?: number; availTop?: number }) | undefined;
  const masse = justinChatFensterMasse({
    breite: s?.availWidth ?? window.innerWidth,
    hoehe: s?.availHeight ?? window.innerHeight,
    links: s?.availLeft,
    oben: s?.availTop,
  });
  if (masse) window.open(JUSTIN_CHAT_URL, JUSTIN_CHAT_FENSTER, masse);
  else window.open(JUSTIN_CHAT_URL, "_blank", "noopener");
}
