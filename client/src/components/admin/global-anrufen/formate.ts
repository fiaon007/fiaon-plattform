// ═══════════════════════════════════════════════════════════════════════════
// LEADS ANRUFEN — Zeit, Dauer und Nummern in Worten (E-611, 21.12.2026). Rein, geprüft mit zustand.ts.
// Berliner Zeit immer über formatToParts — Number(Intl.format()) liefert „NaN“ (Zeit-Falle vom 01.09.2026).
// ═══════════════════════════════════════════════════════════════════════════
import { tagPlus, tageZwischen, istTag } from "@shared/fiaon-chef-global-lage";
export { tagPlus, tageZwischen, istTag };

const BERLIN = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const WOCHENTAG = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

/** Der Berliner Kalendertag und die Minuten seit Mitternacht. */
export function berlinJetzt(ms: number): { tag: string; minuten: number } {
  const t: Record<string, string> = {};
  for (const p of BERLIN.formatToParts(new Date(ms))) t[p.type] = p.value;
  return { tag: `${t.year}-${t.month}-${t.day}`, minuten: Number(t.hour) * 60 + Number(t.minute) };
}
export const uhrAusMinuten = (m: number): string => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
export function uhrzeit(iso: string): string {
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? "" : uhrAusMinuten(berlinJetzt(ms).minuten);
}

/** „heute“, „morgen“, „gestern“ oder „Do 24.12.“ (mit Jahr, wenn es weit weg ist) — dieselbe Schreibweise wie im Stand-Satz. */
export function tagWort(tag: string | null | undefined, heute: string): string {
  if (!istTag(tag)) return "";
  const d = tageZwischen(heute, tag);
  if (d === 0) return "heute";
  if (d === 1) return "morgen";
  if (d === -1) return "gestern";
  const jahr = tag.slice(0, 4) === heute.slice(0, 4) || Math.abs(d) < 60 ? "" : tag.slice(0, 4);
  return `${WOCHENTAG[new Date(`${tag}T00:00:00Z`).getUTCDay()]} ${tag.slice(8, 10)}.${tag.slice(5, 7)}.${jahr}`;
}

/** „morgen“, aber „am Do 24.12.“ — für ganze Sätze. */
export const amTag = (tag: string | null | undefined, heute: string): string => tagWort(tag, heute).replace(/^(?=[A-Z])/, "am ");

/** Ein Zeitpunkt, wie man ihn sagt: „vor 5 Min.“, „heute 10:42“, „gestern 18:20“, „Do 18.12.“ */
export function zeitWort(iso: string | null | undefined, jetzt: number): string {
  const ms = Date.parse(String(iso ?? ""));
  if (Number.isNaN(ms)) return "";
  const min = Math.floor((jetzt - ms) / 60_000);
  if (min >= 0 && min < 1) return "gerade eben";
  if (min >= 0 && min < 60) return `vor ${min} Min.`;
  const heute = berlinJetzt(jetzt).tag;
  const tag = berlinJetzt(ms).tag;
  const wort = tagWort(tag, heute);
  return wort === "heute" || wort === "gestern" || wort === "morgen" ? `${wort} ${uhrzeit(String(iso))}` : wort;
}

/** „4:12“ — für laufende und beendete Gespräche. */
export function dauerWort(sek: number): string {
  const s = Math.max(0, Math.round(sek));
  return s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
/** „40 Sek.“, „4 Min.“ — für die Lesezeit eines Angebots. */
export function leseWort(sek: number): string {
  return sek < 60 ? `${Math.max(1, Math.round(sek))} Sek.` : `${Math.round(sek / 60)} Min.`;
}
export const mehrzahl = (n: number, eins: string, viele: string): string => `${n.toLocaleString("de-DE")} ${n === 1 ? eins : viele}`;

/** „+49 170 111 2233“ — nur zum Lesen; gewählt wird immer die Nummer vom Server. */
export function nummerLesbar(roh: string | null | undefined): string {
  const s = String(roh ?? "").trim();
  const z = s.replace(/[^\d+]/g, "");
  if (!/^\+\d{7,15}$/.test(z)) return s;
  const vor = /^\+(1|7)/.exec(z)?.[0] ?? /^\+(2[07]|3[0-469]|4[013-9]|5[1-8]|6[0-6]|8[1246]|9[0-58])/.exec(z)?.[0] ?? z.slice(0, 4);
  const rest = z.slice(vor.length);
  const teile = [rest.slice(0, 3)];
  let r = rest.slice(3);
  while (r.length > 4) { teile.push(r.slice(0, 3)); r = r.slice(3); }
  if (r) teile.push(r);
  return `${vor} ${teile.join(" ")}`.trim();
}

/** Nur echte Web-Adressen werden zum Link — nie „javascript:“ und nie eine nackte Domain (die führte ins Chefbüro). */
export function webAdresse(roh: string | null | undefined): string | null {
  const s = String(roh ?? "").trim();
  if (!s) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`);
    return (u.protocol === "https:" || u.protocol === "http:") && u.hostname.includes(".") ? u.href : null;
  } catch { return null; }
}
