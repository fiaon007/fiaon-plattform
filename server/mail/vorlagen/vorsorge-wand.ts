// ═══════════════════════════════════════════════════════════════════════════
// DIE WORTWAND DER MAIL „IHR VORSORGE-ÜBERBLICK“ (E-487 (09.11.2026)) — rein, für den Prüfstand (scripts/pruef-vorsorge.ts)
//
// Eigene Datei, damit der Mail-Motor (server/mail/motor.ts → vorlagen/vorsorge.ts) die große Ton-Regel (shared/fiaon-mara-ton.ts)
// nicht mitladen muss. Geprüft wird alles, was der Kunde liest: Betreff, Vorschauzeile und Text der gerenderten Mail.
// Zur Laufzeit läuft sie bewusst NICHT über jede Mail: Die Vorlage ist fest, und ein Nachname wie „Du“ hielte sonst einen
// Kunden auf — die Wand gehört an den Text, den wir schreiben.
// ═══════════════════════════════════════════════════════════════════════════
import { wandPruefen } from "@shared/fiaon-wortverbote";
import { BANK_SATZ_MUSTER } from "@shared/fiaon-mara-ton";

/** Jeder Verstoß als Klartext — leer = sauber. */
export function vorsorgeMailWand(text: string): string[] {
  const t = String(text ?? "");
  const funde: string[] = [];
  if (/\bbis zu\b/i.test(t)) funde.push("„bis zu“");
  if (BANK_SATZ_MUSTER.test(t)) funde.push("Bank-Satz");
  if (/finanzierung|\bkredit/i.test(t)) funde.push("Finanzierung oder Kredit");
  if (/\bchance/i.test(t)) funde.push("„Chancen“ (keine Verknüpfung von Absicherung und Finanzierung)");
  if (/absicherung[^.!?]{0,60}\b(erhöh|steiger|verbesser|hilft)/i.test(t)) funde.push("Absicherung als Hebel");
  if (/\bempfehl/i.test(t) || /\bempfiehlt\b(?!\s+keine)/i.test(t)) funde.push("FIAON empfiehlt");
  if (/\bgarantie|\bgarantier/i.test(t)) funde.push("Garantie");
  if (/\bdu\b|\bdein|\bdich\b|\bdir\b/i.test(t)) funde.push("Du-Form");
  for (const w of wandPruefen(t)) if (w.art !== "floskel") funde.push(`Wortwand: ${w.treffer}`);
  return funde;
}

/**
 * E-655 (28.12.2026): Die Wand der Mail „Bonität stärken“ (vorsorge_bonitaet). Kredit und Finanzierung dürfen hier vorkommen — als Wunsch
 * des Lesers, nie als Zusage: Es muss dastehen, dass im Gespräch keine Kredite vermittelt werden, und wer das Gespräch führt.
 * Alles andere bleibt so streng wie oben; Absicherung und Kredit stehen nie in einem Satz (§ 492a BGB, § 7a Abs. 5 VVG).
 */
export function bonitaetMailWand(text: string): string[] {
  const t = String(text ?? "");
  const funde = vorsorgeMailWand(t).filter((f) => f !== "Finanzierung oder Kredit");
  if (!/Kredite werden in diesem Gespräch nicht vermittelt/.test(t)) funde.push("es fehlt: keine Kreditvermittlung");
  if (!/selbstständiger Partner/.test(t)) funde.push("es fehlt: wer das Gespräch führt");
  if (!/festen Betrag je Termin|bekommt dafür keine Provision/.test(t)) funde.push("es fehlt: ob FIAON etwas bekommt");
  for (const satz of t.split(/(?<=[.!?])\s+|\n+/)) {
    if (/kredit|finanzierung/i.test(satz) && /versicherung|absicherung|vorsorge/i.test(satz)) funde.push("Kredit und Absicherung in einem Satz");
  }
  if (/\b(zusage|bewilligt|genehmigt|sofortkredit|ohne schufa|schufa-?frei|sicher(?:er|en)? kredit|wir finanzieren|wir vermitteln)/i.test(t)) funde.push("Kredit-Versprechen");
  if (/(verbessert|steigt|erhöht|stärkt)[^.!?]{0,30}\b(score|bonität)|\b(score|bonität)\b[^.!?]{0,30}\b(steigt|verbessert sich)/i.test(t)) funde.push("Versprechen zur Bonität");
  return funde;
}
