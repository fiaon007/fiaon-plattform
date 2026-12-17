// ═══════════════════════════════════════════════════════════════════════════
// WHATSAPP NACH EINEM NICHT ERREICHTEN ANRUF — DIE REGEL (E-580 Punkt 3, Meeting 16.12.2026, Entscheidung)
//
// „Automatisierte WhatsApp-Nachricht bei nicht abgehobenen Anrufen, um Leads nach erfolglosen Anrufversuchen über WhatsApp zu
// kontaktieren.“ (Im Team kommen per WhatsApp viele Rückmeldungen.)
//
// ── WAS ES SCHON GAB ────────────────────────────────────────────────────────────────────────────────────────
//   · Mara Business, Schritt 4 des Takts (server/lib/fiaon-mara-business.ts): „nicht erreicht“ auf WhatsApp — aber NUR nach einem
//     verpassten GESPRÄCH (Termin) und nur, wenn der Lead „Hier auf WhatsApp“ gewählt hat. Nach einem Anruf aus Raum Firmen,
//     an einem offenen Angebot oder ohne Abnehmen am FIAON-Telefon geschah nichts.
//   · Die passende Vorlage gibt es schon und sie ist bei Meta freigegeben (09.11.2026): fiaon_gl_nicht_erreicht („Wir haben eben
//     versucht, Sie telefonisch zu erreichen – leider ohne Erfolg. Wählen Sie gern eine Zeit, die Ihnen besser passt, oder nennen Sie
//     mir hier Ihren Wunschtermin.“, Knopf „Neue Zeit wählen“ mit seinem persönlichen Link). Darum KEINE neue Vorlage und nichts bei
//     Meta einzureichen — der Takt prüft vor jedem Versand selbst, ob Meta sie (noch) freigibt (vorlageNutzbar).
//
// ── DIE REGEL ──────────────────────────────────────────────────────────────────────────────────────────────
// Wird ein Business-Lead als „nicht erreicht“ erfasst (Raum Firmen: „Nicht erreicht“ oder „Mailbox“; offenes Angebot: „Nicht
// erreicht“; FIAON-Telefon: niemand abgenommen oder besetzt), geht EINMAL diese Vorlage raus — nur wenn ALLES stimmt:
//   · der Schalter im Chefbüro steht an (Standard AUS);
//   · es ist eine Business-Nummer mit seinem Ja zu WhatsApp (fiaon_wa_global mit optin_am oder Weg „WhatsApp“), nicht „Per E-Mail“;
//   · keine Kontakt-Sperre („Nicht mehr kontaktieren“, E-580 Punkt 1), kein STOPP, nicht unzustellbar;
//   · nicht nachts — nur 08:00–20:00 Uhr Berliner Zeit (berlinMinuten, formatToParts — Zeit-Falle 01.09.);
//   · höchstens EINMAL in 24 Stunden an diese Nummer (auch nicht, wenn der Takt eben „nicht erreicht“ zum Gespräch schickte);
//   · kein kommendes Gespräch (dann gibt es nichts neu auszumachen);
//   · offenes 24-Stunden-Fenster → derselbe Satz als Text (wie Schritt 4, Englisch für englische Leads), sonst die Vorlage — nur,
//     wenn Meta sie freigegeben hat und sein persönlicher Link da ist.
// Hier nur Reines (Prüfstand scripts/pruef-wa-anruf-nicht-erreicht-e580.ts); Senden: server/lib/fiaon-mara-business.ts.
// ═══════════════════════════════════════════════════════════════════════════
import { imVersandfenster } from "./fiaon-nicht-erreicht-nachfass";

/** Der Schalter in fiaon_settings — Standard AUS (nur ein ausdrückliches „an“ schaltet ein). */
export const WA_ANRUF_NE_SCHALTER = "wa_anruf_nicht_erreicht_an";
/** Die freigegebene Vorlage (WA_VORLAGEN_GLOBAL in shared/fiaon-lead-texte.ts) — wortgleich, nie umtexten (→ _v2). */
export const WA_ANRUF_NE_VORLAGE = "fiaon_gl_nicht_erreicht";
/** Ergebnisse im Raum Firmen, die „nicht abgehoben“ heißen. */
export const WA_ANRUF_NE_ERGEBNISSE = ["nicht_erreicht", "mailbox"] as const;
/** Twilio-Status (FIAON-Telefon), die „nicht abgehoben“ heißen. */
export const WA_ANRUF_NE_TWILIO = ["no-answer", "busy"] as const;
export const WA_ANRUF_NE_ABSTAND_STUNDEN = 24;

/** Standard AUS: nur 1, an, true, ja, on. Rein. */
export function waAnrufNeSchalterAn(v: unknown): boolean {
  return /^(1|an|true|ja|on)$/i.test(String(v ?? "").trim());
}

/** Der freie Text im offenen 24-Stunden-Fenster — derselbe Satz wie Schritt 4 des Takts (gesiezt, ohne Zusage). Rein. */
export function waAnrufNeText(englisch: boolean, link: string | null): string {
  if (englisch) return link
    ? `We tried to reach you by phone just now, unfortunately without success. You can choose a new time here: ${link}`
    : "We tried to reach you by phone just now, unfortunately without success. When would suit you best? Just reply here.";
  return link
    ? `Wir haben eben versucht, Sie telefonisch zu erreichen – leider ohne Erfolg. Eine neue Zeit wählen Sie hier: ${link}`
    : "Wir haben eben versucht, Sie telefonisch zu erreichen – leider ohne Erfolg. Wann passt es Ihnen am besten? Schreiben Sie mir gern hier.";
}

/** Woran der 24-Stunden-Deckel einen schon geschickten „nicht erreicht“-Text erkennt (Takt Schritt 4 und dieser Weg). */
export const WA_ANRUF_NE_TEXT_ANFAENGE = ["Wir haben eben versucht, Sie telefonisch zu erreichen", "We tried to reach you by phone just now"] as const;

export const WA_ANRUF_NE_WORTE = {
  schalter: "„Nicht erreicht“ nach einem Anruf → einmal WhatsApp (Vorlage fiaon_gl_nicht_erreicht, mit Link für eine neue Zeit)",
  hinweisMeta: "Vorlage muss bei Meta freigegeben werden",
  erklaerung: "Wird ein Business-Lead als „nicht erreicht“ erfasst (Raum Firmen „Nicht erreicht“/„Mailbox“, offenes Angebot, FIAON-Telefon "
    + "ohne Abnehmen), schickt Mara einmal die freigegebene Vorlage mit seinem Link für eine neue Zeit — nur mit seinem Ja zu WhatsApp, "
    + "8–20 Uhr (Berliner Zeit), höchstens einmal in 24 Stunden, nie bei „Nicht mehr kontaktieren“, STOPP oder einem schon gebuchten Gespräch. "
    + "Standard: aus.",
} as const;

export interface WaAnrufNeLage {
  schalterAn: boolean;
  waBereit: boolean;
  /** Eine Business-Nummer (fiaon_wa_global + Business-Kontakt) gefunden. */
  businessNummer: boolean;
  optin: boolean;
  weg: string | null;
  /** „Nicht mehr kontaktieren“ — der Grund als Wort, sonst null. */
  gesperrt: string | null;
  /** STOPP, unzustellbar … (waAuslassGrund) — sonst null. */
  auslass: string | null;
  jetzt: Date;
  /** Stunden seit der letzten „nicht erreicht“-WhatsApp an diese Nummer (dieser Weg oder Takt Schritt 4), null = nie. */
  stundenSeitLetzter: number | null;
  /** Ein kommendes Gespräch steht schon. */
  termin: boolean;
  /** Das 24-Stunden-Fenster ist offen (er hat zuletzt selbst geschrieben). */
  fensterOffen: boolean;
  vorlageNutzbar: boolean;
  /** Sein persönlicher Code für den Knopf „Neue Zeit wählen“ (/g/<code>). */
  code: string | null;
}
export type WaAnrufNePlan = { senden: true; art: "vorlage" | "text" } | { senden: false; grund: string };

/** Die Weiche — die erste zutreffende Regel gewinnt. Rein. */
export function waAnrufNePlan(l: WaAnrufNeLage): WaAnrufNePlan {
  if (!l.schalterAn) return { senden: false, grund: "Schalter aus (Chefbüro › Lead-Motor › Mara Business)" };
  if (!l.waBereit) return { senden: false, grund: "WhatsApp ist nicht eingerichtet" };
  if (!l.businessNummer) return { senden: false, grund: "keine Business-Nummer mit Ja zu WhatsApp" };
  if (l.gesperrt) return { senden: false, grund: `Nicht mehr kontaktieren (${l.gesperrt})` };
  if (l.weg === "mail") return { senden: false, grund: "hat „Per E-Mail“ gewählt" };
  if (!l.optin && l.weg !== "whatsapp") return { senden: false, grund: "kein Ja zu WhatsApp" };
  if (l.auslass) return { senden: false, grund: l.auslass };
  if (!imVersandfenster(l.jetzt)) return { senden: false, grund: "Nachtruhe — nur 8–20 Uhr (Berliner Zeit)" };
  if (l.stundenSeitLetzter != null && l.stundenSeitLetzter < WA_ANRUF_NE_ABSTAND_STUNDEN) return { senden: false, grund: "schon in den letzten 24 Stunden geschrieben" };
  if (l.termin) return { senden: false, grund: "es steht schon ein Gespräch" };
  if (l.fensterOffen) return { senden: true, art: "text" };
  if (!l.vorlageNutzbar) return { senden: false, grund: `${WA_ANRUF_NE_WORTE.hinweisMeta} (${WA_ANRUF_NE_VORLAGE})` };
  if (!l.code) return { senden: false, grund: "kein persönlicher Link für die neue Zeit" };
  return { senden: true, art: "vorlage" };
}
