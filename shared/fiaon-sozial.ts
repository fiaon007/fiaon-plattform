/**
 * Die Social-Profile von FIAON (E-292) — EINE Liste für Fußzeilen, strukturierte Daten (sameAs) und das Social-Studio.
 * Nur Profile, die nachweislich FIAON gehören (06.10.2026 per Graph geprüft: Seite „FIAON“ ↔ Instagram fiaon.ltd).
 * LinkedIn, TikTok und YouTube kommen dazu, sobald die Konten stehen. Nie erfinden.
 * E-700 (01.01.2027): Facebook mit der Adresse, die Facebook selbst als gültig nennt (canonical und og:url der Seite, Prüfung der
 * Profile vom 01.01.2027). Vorher stand hier die Adresse mit der Seiten-Nummer; sie leitet nach derselben Prüfung auf die neue weiter.
 */
export interface SozialesProfil {
  kanal: "instagram" | "facebook";
  name: string;
  handle: string;
  href: string;
}

export const SOZIALE_PROFILE: SozialesProfil[] = [
  { kanal: "instagram", name: "Instagram", handle: "@fiaon.ltd", href: "https://www.instagram.com/fiaon.ltd/" },
  { kanal: "facebook", name: "Facebook", handle: "FIAON", href: "https://www.facebook.com/people/FIAON/61594381902956/" },
];

/**
 * Die Facebook-Adresse bis E-700 (leitet auf die heutige weiter). Sie steht nur noch im Datenblock von /start: Das Vorab-HTML
 * dieser einen Seite bleibt Zeichen für Zeichen, wie es war (server/lib/fiaon-seiten-seo.ts, Option `startSeite`).
 */
export const FACEBOOK_ADRESSE_BIS_E700 = "https://www.facebook.com/1324522150745032";
