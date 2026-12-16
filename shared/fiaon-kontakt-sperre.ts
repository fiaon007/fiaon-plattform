// ═══════════════════════════════════════════════════════════════════════════
// KONTAKT-SPERRE „NICHT MEHR KONTAKTIEREN“ — DIE REGELN (E-580 Punkt 1, Meeting 14.12.2026, Konsens)
//
// „Bei einer Kundenablehnung eine Sperre für die Zukunft festhalten, mit Ablehnungsgrund (z. B. keine Rückmeldung,
// psychische Probleme), damit abgelehnte Personen nicht fälschlich erneut kontaktiert werden.“
//
// ── WAS ES SCHON GAB (und warum es nicht reichte) ───────────────────────────────────────────────────────────
//   · fiaon_persons.is_blocked (Vertriebssperre): nur Privat-Personen, ohne Grund, viele Setzer (Merge-Wegweiser!).
//   · werbung_gesperrt_am (Werbesperre): „Stopp“ des Menschen — ohne Grund, nur an Personen.
//   · Firmen-Karte „kein Interesse“/„ungültig“: ein Status, den die nächste Anfrage von der Website wieder überschreibt.
//   · Prüfvorbehalt „Ablehnen“ (E-540): sperrt nur den Selbstabschluss im Honorarrechner — Anruflisten, Mara und Mails liefen weiter.
//   Keiner davon hält einen GRUND, ein DATUM und WER fest, und keiner reicht über Person, Firmen-Karte, Angebot und Adresse.
//
// ── DER EINE WEG ────────────────────────────────────────────────────────────────────────────────────────────
// Eine Zeile in fiaon_kontakt_sperren (Migration 139, gleiche DDL zur Laufzeit) mit Pflicht-Grund (Auswahl + Freitext),
// Datum und wer. Sie trifft über Person, Firmen-Karte, E-Mail und Telefon (letzte neun Ziffern). Wirkung:
//   · deutliche Marke in Office (Raum Firmen, Akte) und Chefbüro;
//   · raus aus „Jetzt dran“ (Raum Firmen), Rückruf-Erinnerungen, Lead-Takt (Meldung und Erinnerungsleiter), offene Angebote unten;
//   · keine automatische Mail (Tür darfAnEmpfaenger, wie die Werbesperre) und keine WhatsApp (waSenden);
//   · an der Person zusätzlich Werbesperre (über werbesperreSetzen) und Vertriebssperre — nie bei einem zahlenden Kunden;
//   · Honorarrechner und Angebots-Anlage für diese Adresse gesperrt — Justin bekommt einen Hinweis statt eines Angebots.
// Kein Kunde wird deaktiviert oder gelöscht, Verträge und Zahlungen bleiben unberührt (Grundsatz 02.09.): Es ist eine
// KONTAKT-Sperre. Aufheben nur durch die Leitung, mit Grund — die Zeile bleibt (Protokoll), sie bekommt nur „aufgehoben“.
//
// Hier steht nur Reines (Prüfstand scripts/pruef-kontakt-sperre-e580.ts); Schreiben: server/lib/fiaon-kontakt-sperre.ts.
// ═══════════════════════════════════════════════════════════════════════════
import { mailSchluessel, telefon9Echt } from "./fiaon-global-lead";

export const KONTAKT_SPERRE_GRUENDE = [
  { key: "keine_rueckmeldung", text: "Keine Rückmeldung" },
  { key: "psychische_belastung", text: "Psychische Belastung / gesundheitliche Gründe" },
  { key: "will_keinen_kontakt", text: "Will keinen Kontakt mehr" },
  { key: "abgelehnt_pruefung", text: "Auftrag nach Prüfung abgelehnt" },
  { key: "unserioes", text: "Unseriös / Verdacht auf Missbrauch" },
  { key: "sonstiges", text: "Sonstiges" },
] as const;
export type KontaktSperreGrund = (typeof KONTAKT_SPERRE_GRUENDE)[number]["key"];

/** Der Freitext ist Pflicht — ein Grund in Worten, damit in drei Monaten noch jemand versteht, warum. */
export const SPERRE_TEXT_MIN = 10;
export const AUFHEBEN_TEXT_MIN = 10;
export const SPERRE_TEXT_MAX = 1000;

/** Woher die Sperre kam (Spalte quelle). */
export const KONTAKT_SPERRE_QUELLEN = ["office", "chef", "pruefvorbehalt"] as const;
export type KontaktSperreQuelle = (typeof KONTAKT_SPERRE_QUELLEN)[number];

export const KONTAKT_SPERRE_WORTE = {
  knopf: "Nicht mehr kontaktieren",
  marke: "Nicht mehr kontaktieren",
  markeKurz: "gesperrt",
  formTitel: "Nicht mehr kontaktieren — mit Grund",
  formHinweis: "Fällt aus Anruflisten, Rückruf-Erinnerungen und Lead-Takt; keine automatischen Mails und WhatsApp mehr; kein neues Angebot "
    + "über den Honorarrechner (Justin bekommt einen Hinweis). Verträge und Zahlungen bleiben unberührt — niemand wird deaktiviert. "
    + "Aufheben kann nur die Leitung, mit Grund.",
  grundLabel: "Grund",
  textLabel: "In Worten (Pflicht)",
  textPlatzhalter: "Was ist passiert? Zum Beispiel: hat dreimal nicht zurückgerufen, will keine Anrufe mehr …",
  setzen: "Sperre setzen",
  abbrechen: "Abbrechen",
  aufheben: "Sperre aufheben",
  aufhebenTitel: "Sperre aufheben — nur die Leitung, mit Grund",
  aufhebenLabel: "Warum darf wieder Kontakt sein? (Pflicht)",
  aufhebenJa: "Ja, aufheben",
  aufhebenHinweis: "Die Werbesperre an der Person bleibt bestehen — sie hebt nur ein Mensch auf, der wieder Werbung wünscht (Akte).",
  nurLeitung: "Aufheben kann nur die Leitung.",
  pruefVorschlag: "Auch „Nicht mehr kontaktieren“ setzen",
  pruefVorschlagHinweis: "Empfohlen: Dann ruft niemand mehr an, Mara schreibt nicht, und der Honorarrechner erstellt für diese Adresse kein neues Angebot.",
} as const;

export function grundText(key: unknown): string {
  return KONTAKT_SPERRE_GRUENDE.find((g) => g.key === key)?.text ?? "Sonstiges";
}

const sauber = (s: unknown, max: number) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export type SperreEingabe = { ok: true; grundArt: KontaktSperreGrund; grundText: string } | { ok: false; error: string; feld: "grund" | "text" };

/** Grund-Auswahl und Freitext prüfen — beides Pflicht. Rein. */
export function sperreEingabePruefen(ein: { grundArt?: unknown; grundText?: unknown } | null | undefined): SperreEingabe {
  const art = String(ein?.grundArt ?? "").trim();
  if (!KONTAKT_SPERRE_GRUENDE.some((g) => g.key === art)) return { ok: false, error: "Bitte einen Grund auswählen.", feld: "grund" };
  const text = sauber(ein?.grundText, SPERRE_TEXT_MAX);
  if (text.length < SPERRE_TEXT_MIN) return { ok: false, error: `Bitte den Grund in Worten (mindestens ${SPERRE_TEXT_MIN} Zeichen).`, feld: "text" };
  return { ok: true, grundArt: art as KontaktSperreGrund, grundText: text };
}

/** Der Grund fürs Aufheben — Pflicht. Rein. */
export function aufhebenEingabePruefen(grund: unknown): { ok: true; grund: string } | { ok: false; error: string } {
  const g = sauber(grund, SPERRE_TEXT_MAX);
  if (g.length < AUFHEBEN_TEXT_MIN) return { ok: false, error: `Bitte in Worten, warum wieder Kontakt sein darf (mindestens ${AUFHEBEN_TEXT_MIN} Zeichen).` };
  return { ok: true, grund: g };
}

/** Wer darf aufheben? Im Office nur die Leitung (vertriebsleiter, admin). Im Chefbüro prüft die Route die Stufe „leitung“. Rein. */
export function darfAufheben(rolle: unknown): boolean {
  const r = String(rolle ?? "").trim();
  return r === "vertriebsleiter" || r === "admin";
}

/** Die Schlüssel einer Adresse: Mail klein (nur gültig), Telefon = letzte neun Ziffern (keine Fantasienummer). Rein. */
export function sperreSchluessel(k: { email?: unknown; telefon?: unknown }): { emailNorm: string | null; telefonNorm: string | null } {
  const m = mailSchluessel(k.email);
  const t = telefon9Echt(k.telefon);
  return { emailNorm: m || null, telefonNorm: t || null };
}

export interface KontaktSperreTreffer {
  personId?: number | null; firmaId?: number | null; emailNorm?: string | null; telefonNorm?: string | null;
}

/** Trifft eine Sperre diesen Kontakt? Person, Firmen-Karte, Mail oder Telefon — leere Felder verbinden nie. Rein. */
export function sperreTrifft(s: KontaktSperreTreffer, k: { personIds?: (number | null | undefined)[]; firmaId?: number | null; email?: unknown; telefon?: unknown }): boolean {
  const ids = (k.personIds ?? []).filter((n): n is number => Number.isInteger(n) && Number(n) > 0);
  if (s.personId && ids.includes(Number(s.personId))) return true;
  if (s.firmaId && k.firmaId && Number(s.firmaId) === Number(k.firmaId)) return true;
  const { emailNorm, telefonNorm } = sperreSchluessel({ email: k.email, telefon: k.telefon });
  if (s.emailNorm && emailNorm && s.emailNorm === emailNorm) return true;
  if (s.telefonNorm && telefonNorm && s.telefonNorm === telefonNorm) return true;
  return false;
}

const tag = (iso: unknown) => {
  const d = new Date(String(iso ?? ""));
  if (Number.isNaN(d.getTime())) return "—";
  const t = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }).formatToParts(d);
  const v = (x: string) => t.find((p) => p.type === x)?.value ?? "";
  return `${v("day")}.${v("month")}.${v("year")}`;
};

/** Die eine Zeile, die überall an der Marke steht: Grund, Worte, seit wann, von wem. Rein. */
export function sperreSatz(s: { grundArt: unknown; grundText: unknown; gesetztAm: unknown; gesetztVonName: unknown }): string {
  const worte = sauber(s.grundText, 300);
  return `${grundText(s.grundArt)}${worte ? ` — „${worte}“` : ""} · seit ${tag(s.gesetztAm)} · von ${sauber(s.gesetztVonName, 80) || "—"}`;
}

/** Die Zeile nach dem Aufheben (Protokoll). Rein. */
export function aufhebenSatz(s: { aufgehobenAm: unknown; aufgehobenVonName: unknown; aufhebeGrund: unknown }): string {
  return `Aufgehoben am ${tag(s.aufgehobenAm)} von ${sauber(s.aufgehobenVonName, 80) || "—"} — „${sauber(s.aufhebeGrund, 300)}“`;
}

/**
 * Was ein Besucher mit „Nicht mehr kontaktieren“ nach dem Honorarrechner liest — ein neutraler Dank: kein Wort über die Sperre und
 * kein Versprechen (der übliche Satz „Ihr persönliches Angebot erhalten Sie von uns per E-Mail“ wäre hier unwahr). Gesiezt.
 */
export const HONORARRECHNER_DANKE_NEUTRAL: Readonly<Record<"de" | "en", string>> = {
  de: "Vielen Dank. Ihre Angaben sind bei uns eingegangen.",
  en: "Thank you. Your details have reached us.",
};

/** Was die Angebots-Anlage antwortet, wenn zur Adresse „Nicht mehr kontaktieren“ steht (Chefbüro, Skript). Rein. */
export function angebotGesperrtSatz(satz: string): string {
  return `Für diese Adresse steht „${KONTAKT_SPERRE_WORTE.marke}“ (${satz}). Kein Angebot angelegt — erst die Sperre aufheben `
    + "(Chefbüro › Global-Aufträge › Kontakt-Sperren, mit Grund), dann das Angebot anlegen.";
}
