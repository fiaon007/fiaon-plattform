// ═══════════════════════════════════════════════════════════════════════════
// WAS IN DER VORSCHAU STEHT, WENN JEMAND EINEN FIAON-LINK VERSCHICKT (E-631, 23.12.2026)
//
// Justin (23.12.2026): „schau, dass du JEDEN Link von FIAON immer richtig zum Thema anpasst.“
// Drei Quellen, in dieser Reihenfolge:
//   1. Persönliche Links, die ihren Inhalt kennen (Terminseite → Foto und Name des Gesprächspartners): persoenlicherKopf
//   2. Die SEO-Tabelle (shared/fiaon-seo-seiten.ts) für alle öffentlichen Seiten — Bild über bildFuerSeite
//   3. Alles Übrige — Token-Seiten, Anmeldung, Office, Chefbüro: linkKopf unten. Diese Funktion antwortet IMMER; einen
//      Werbesatz als Rückfall gibt es nicht mehr. scripts/pruef-link-vorschau.ts geht jede Adresse aus client/src/App.tsx durch.
// In keiner Vorschau steht etwas über den Empfänger: Ein Link kann weitergeleitet werden.
// ═══════════════════════════════════════════════════════════════════════════
import type { Figur } from "@shared/fiaon-striche-figuren";
import { istBusinessPfad } from "@shared/fiaon-business-grenze";
import { CHEF_NAMEN, CHEF_RAUM_NAMEN, OFFICE_NAMEN, VERWALTUNG_NAMEN, nameAusAdresse } from "@shared/fiaon-link-namen";
import { bildTitel, linkBildUrl, type LinkBild, type LinkWelt } from "./fiaon-link-bild";

export interface LinkKopfVoll { titel: string; beschreibung: string; bild: string; /** Titel im Browser-Tab, falls anders (die App wechselt Seiten, ohne neu zu laden) */ tab?: string; global?: boolean; sprache?: "de" | "en" }

// ── Welches Zeichen passt? ──────────────────────────────────────────────────
// Von oben nach unten, das erste passende gilt. Gelesen wird Adresse + Titel, deutsch und englisch.
const ZEICHEN: [RegExp, Figur][] = [
  [/danke|thank/i, "haken"], [/\/business\/(konto|account)$|kundenportal|client portal|einstellungen|vorgang|vorgaenge|datenbank|database/i, "ueberblick"],
  [/lead|copilot|assistent/i, "stimme"], [/feedback/i, "brief"],
  [/login|anmeld|sign.?in|passwor|password|zugang|access|sicherheit|security|datenschutz|privacy|cookie|setup|geschützt/i, "schloss"],
  [/schufa-score|score|bonitaet-verbessern|strengthen|\/bonitaetsauskunft(\/ablauf)?$|bonitaet-antrag|bonitaetsauswertung/i, "tacho"],
  [/inkasso|debt-collect|reply-to|mahn(bescheid|gebuehr)|reminder|court-payment|mail|postfach|postmeister|inbox|abmelden|abbestell|events|kontakt$|contact$/i, "brief"],
  [/kreditkarte|credit-card|karte(?!i)|card|kontoabgleich|girokonto|current-account|basiskonto|basic-account|partnerbank|partner-bank|geschäftskonto|\/konto$|\/account$/i, "karte"],
  [/verjaehr|limitation|loeschfrist|deadline|frist|stunde|gespraech(?!shilfe)/i, "uhr"],
  [/auskunft|auskunfteien|bureau|report|eintrag|entry|entries|selbstauskunft|data-copy|deletion|widerspruch|pruef|prüf|check|audit|diagnose|dublett|kartei|akte|nicht gefunden|not found|radar|vergleich|compare|besucher/i, "lupe"],
  [/termin|kalender|calendar|book-a-call|startgespr|arbeitszeit|availability|tagescheck/i, "kalender"],
  [/kredit|loan|umschuldung|consolidation|finanzierung|raten|instalment|schuldenplan|debt-free|fahrplan|onboarding|pipeline|antrag|karriere|careers/i, "finanzierung"],
  [/zahlung|payment|preise|pricing|auszahlung|provision|verbuch|buchhalt|rechnung|abrechnung|geld|finanz|umsatz|verdienst|gehalt|wallet|kosten|costs|spielraum|headroom|dispo|overdraft|pfaendung|attachment|schulden|debt|collections|sparen/i, "sparen"],
  [/vertrag|vertraeg|verträg|agreement|proposal|my order|withdrawal|vereinbarung|unterschr|unterschreib|zustimm|bestätig|angebot|offer|auftrag|agb|terms|widerruf|kuendig|kündig|gründung|gruendung|formation|abschluss|dokument|investor/i, "unterschrift"],
  [/unterlagen|datenraum|data.?room|aufgabe|liste|todo|tagesbericht|checkliste|checklist|backoffice|back office|bestand|tickets|anliegen|impressum/i, "ueberblick"],
  [/telefon|anruf|whatsapp|aras|leads|gesprächshilfe|leitfäden|skripte/i, "stimme"],
  [/ratgeber|glossar|glossary|hilfe|help|academy|schulung|recht|legal|wissen|knowledge|what-is|was-ist|how-|funktioniert|konzept|erfahrungen|serioes|legit|updates|neuigkeiten|changelog|presse|press/i, "buch"],
  [/oesterreich|austria|schweiz|switzerland|bestand/i, "buero"],
  [/team|partner|profil|ueber-uns|about|kunden|firmen|personen|space|flur|mein-bereich|\/app$|privat|personal|mitarbeiter/i, "familie"],
  [/demo|praesentation|präsentation/i, "video"],
  [/status|transparen|leistung|zahlen|lage|dashboard|übersicht|cockpit|rangliste|vertrieb|werkzeug|tools|global/i, "wachstum"],
];
export const zeichenFuer = (adresse: string, titel = ""): Figur => { const p = adresse.split("?")[0].replace(/\/+$/, ""); return ZEICHEN.find(([m]) => m.test(p))?.[1] ?? ZEICHEN.find(([m]) => m.test(titel))?.[1] ?? "uhr"; };

/** Kleine Zeile über dem Titel: wozu die Seite gehört. */
function auge(p: string): string | undefined {
  if (/^\/(en\/)?(werkzeuge|tools)\//.test(p)) return p.startsWith("/en") ? "Free tool" : "Kostenloses Werkzeug";
  if (/^\/ratgeber\/./.test(p)) return "Ratgeber";
  if (/^\/(en\/)?(partnernetzwerk|partner-network)\//.test(p)) return p.startsWith("/en") ? "Partner network" : "Partner-Netzwerk";
  if (/^\/en\/business\/knowledge\/./.test(p)) return "Knowledge";
  if (/^\/business\/wissen\/./.test(p)) return "Wissen";
  return undefined;
}
/** Das Bild zu einer öffentlichen Seite: ihr Titel, ihr Zeichen, ihre Welt. */
export function bildFuerSeite(adresse: string, titel: string, opt: { global?: boolean } = {}): string {
  const p = adresse.replace(/^https?:\/\/[^/]+/, "").split("?")[0].replace(/\/+$/, "") || "/";
  const global = opt.global ?? istBusinessPfad(p);
  if (/^\/(justin|termin\/justin)$/i.test(p)) return linkBildUrl({ titel: "Termin mit Justin Schwarzott", figur: "uhr", welt: "global", auge: "Gründer von FIAON", foto: "justin" });
  return linkBildUrl({ titel, figur: zeichenFuer(p, titel), welt: global ? "global" : "fiaon", auge: auge(p) });
}

// ── Seiten ohne Eintrag in der SEO-Tabelle ──────────────────────────────────
type Zeile = [RegExp, string, string, Figur?, string?];
const GESCHUETZT = "Interner Bereich von FIAON. Zugang nur mit Anmeldung.";
/** Persönliche Links an Kunden, Partner und Team — Titel, ein Satz, was man dort tut. */
const PERSOENLICH: Zeile[] = [
  [/^\/(gespraech|vorsorge)(\/|$)/i, "Ihr persönliches Gespräch — FIAON", "Suchen Sie sich Ihr Thema und Ihre Zeit aus. Das Gespräch ist kostenlos.", "uhr"],
  [/^\/termin\/absagen\//i, "Termin absagen oder verschieben — FIAON", "Passt die Zeit nicht mehr? Mit einem Klick verschieben oder absagen.", "kalender"],
  [/^\/termin\/./i, "Ihr Termin — FIAON", "Suchen Sie sich eine Zeit aus, die Ihnen passt. Verschieben geht jederzeit auf derselben Seite.", "kalender"],
  [/^\/unterlagen(\/|$)/i, "Ihre Unterlagen hochladen — FIAON", "Unterlagen direkt vom Handy oder Computer an FIAON übermitteln. Ein Foto genügt.", "ueberblick"],
  [/^\/vertrag-bestaetigen(\/|$)/i, "Ihren Vertrag bestätigen — FIAON", "Ihr Vertrag in Ruhe zum Nachlesen und Bestätigen, alles auf einer Seite.", "unterschrift"],
  [/^\/zahlung\/[^/]+\/danke/i, "Vielen Dank — FIAON", "So geht es jetzt weiter.", "haken"],
  [/^\/zahlung(\/|$)/i, "Ihre Zahlung — FIAON", "Betrag, Verwendungszweck und Bankverbindung auf einer Seite.", "sparen"],
  [/^\/zugang\/uebergabe/i, "Ihr Zugang — FIAON", "Ihr persönlicher Zugang, sicher übergeben.", "schloss"],
  [/^\/zugang(\/|$)/i, "Ihren Zugang einrichten — FIAON", "Legen Sie Ihr Passwort fest. Danach ist Ihr Bereich offen.", "schloss"],
  [/^\/zustimmung(\/|$)/i, "Ihre Zustimmung — FIAON", "Kurz lesen, bestätigen, fertig.", "unterschrift"],
  [/^\/abmelden(\/|$)/i, "E-Mails abbestellen — FIAON", "Mit einem Klick bekommen Sie keine Werbe-E-Mails mehr von FIAON.", "brief"],
  [/^\/app\/unterschrift(\/|$)/i, "Dokument unterschreiben — FIAON", "Lesen und direkt am Handy oder Computer unterschreiben.", "unterschrift"],
  [/^\/app(\/|$)/i, "Mein FIAON", "Ihr persönlicher Kundenbereich: Stand, Dokumente, Nachrichten.", "familie"],
  [/^\/dashboard/i, "Mein Bereich — FIAON", "Ihr persönlicher Kundenbereich: Stand, Dokumente, Nachrichten.", "familie"],
  [/^\/nummer-aktualisieren/i, "Ihre Telefonnummer aktualisieren — FIAON", "Neue Nummer eintragen, fertig. So erreichen wir Sie.", "stimme"],
  [/^\/mitarbeiter\/abschluss(\/|$)/i, "Abschluss Ihrer Zusammenarbeit — FIAON", "Alles zum Abschluss auf einer Seite.", "unterschrift", "Team"],
  [/^\/datenraum\/(zugang|raum)/i, "Datenraum — FIAON", "Vertraulicher Zugang mit persönlicher Einladung.", "schloss"],
  [/^\/auszahlung-ausfuehren(\/|$)/i, "Auszahlung bestätigen — FIAON", "Bestätigungsseite für die Buchhaltung.", "sparen", "Buchhaltung"],
];
/** FIAON Global: Seiten hinter Anmeldung oder persönlichem Link (die bekannten Angebotsseiten stehen in fiaon-seiten-seo.ts). */
const GLOBAL_SEITEN_OHNE_EINTRAG: Zeile[] = [
  [/^\/business\/login$/i, "Anmelden — FIAON Global", "Ihr persönlicher Zugang zu Ihrer US-Gesellschaft."], [/^\/en\/business\/login$/i, "Sign in — FIAON Global", "Your personal access to your US company."],
  [/^\/business\/passwort-vergessen$/i, "Passwort zurücksetzen — FIAON Global", "Neues Passwort festlegen, in einer Minute."], [/^\/en\/business\/forgot-password$/i, "Reset your password — FIAON Global", "Set a new password in a minute."],
  [/^\/business\/zugang$/i, "Ihren Zugang einrichten — FIAON Global", "Passwort festlegen, dann ist Ihr Kundenportal offen."], [/^\/en\/business\/access$/i, "Set up your access — FIAON Global", "Set your password and your client portal is open."],
  [/^\/business\/konto$/i, "Ihr Kundenportal — FIAON Global", "Alles zu Ihrer US-Gesellschaft an einem Ort."], [/^\/en\/business\/account$/i, "Your client portal — FIAON Global", "Everything about your US company in one place."],
  [/^\/business\/bereit$/i, "Ihre Prüfungsseite wird vorbereitet — FIAON Global", "Gleich geht es weiter."],
];
export function globalLinkKopf(pfad: string): { titel: string; beschreibung: string } | null { const z = GLOBAL_SEITEN_OHNE_EINTRAG.find(([m]) => m.test(pfad)); return z ? { titel: z[1], beschreibung: z[2] } : null; }

function intern(p: string): { name: string; bereich: string } | null {
  const m = p.match(/^\/(chef|agent|admin|akte|buchhaltung|auszahlungsplan)(?:\/(.*))?$/i); if (!m) return null;
  const [w, rest] = [m[1].toLowerCase(), (m[2] ?? "").replace(/\/+$/, "")]; const erst = rest.split("/")[0].replace(/-alt$/, ""), zwei = rest.split("/").slice(0, 2).join("/");
  if (w === "chef") { const slug = rest.match(/^s\/([^/]+)/)?.[1]; return { bereich: "Chefbüro", name: slug ? CHEF_NAMEN[slug] ?? nameAusAdresse(slug) : rest ? CHEF_RAUM_NAMEN[erst] ?? nameAusAdresse(erst) : "Chefbüro" }; }
  if (w === "agent") return { bereich: "Office", name: rest ? OFFICE_NAMEN[zwei] ?? OFFICE_NAMEN[erst] ?? nameAusAdresse(erst) : "Office" };
  if (w === "admin") return { bereich: "Verwaltung", name: rest ? VERWALTUNG_NAMEN[erst] ?? nameAusAdresse(erst) : "Verwaltung" };
  return w === "akte" ? { bereich: "Office", name: "Kundenakte" } : { bereich: "Buchhaltung", name: w === "buchhaltung" ? "Buchhaltung" : "Auszahlungsplan" };
}

/** Kopf für jede Adresse ohne Tabelleneintrag — antwortet immer. */
export function linkKopf(pfad: string): LinkKopfVoll {
  const p = pfad.split("?")[0].replace(/\/{2,}/g, "/").replace(/\/+$/, "") || "/";
  const bild = (titel: string, figur: Figur | undefined, welt: LinkWelt, a?: string) => linkBildUrl({ titel, figur: figur ?? zeichenFuer(p, titel), welt, auge: a });
  const z = PERSOENLICH.find(([m]) => m.test(p));
  if (z) return { titel: z[1], beschreibung: z[2], bild: bild(z[1], z[3], "fiaon", z[4]) };
  const i = intern(p);
  if (i) { const haus = i.bereich === "Verwaltung" ? "FIAON Verwaltung" : i.bereich === "Buchhaltung" ? "FIAON Buchhaltung" : `FIAON ${i.bereich}`; const start = i.name === i.bereich; return { titel: start ? haus : `${i.name} — ${haus}`, beschreibung: GESCHUETZT, tab: haus, bild: bild(start ? haus : i.name, undefined, "intern", start ? undefined : i.bereich) }; }
  if (istBusinessPfad(p)) return { titel: "FIAON Global", beschreibung: "Gründung und laufende Betreuung Ihrer US-Gesellschaft.", global: true, bild: bild("Ihre US-Gesellschaft, von hier aus betreut", "unterschrift", "global") };
  return { titel: "FIAON", beschreibung: "Alles zu Ihrem Anliegen bei FIAON an einem Ort.", bild: bild("Willkommen bei FIAON", "uhr", "fiaon") };
}

// ── Persönliche Links, die ihren Inhalt kennen ──────────────────────────────
const merker = new Map<string, { bis: number; kopf: LinkKopfVoll | null }>();
/**
 * Terminseite (/gespraech, /vorsorge) → Foto und Name des Gesprächspartners; Partnerbereich → „Ihr Terminbuch“ bzw. „Ihr Partnerbereich“.
 * Nur mit gültiger Unterschrift im Link. Name und Foto kommen aus der Partner-Akte, nie aus dem Code (E-242). Der Kunde wird nie genannt.
 */
export async function persoenlicherKopf(pfad: string): Promise<LinkKopfVoll | null> {
  const p = decodeURIComponent(pfad.split("?")[0]).replace(/\/+$/, ""); const m = p.match(/^\/(gespraech|vorsorge|partner)\/([^/]{8,200})$/i); if (!m) return null;
  const da = merker.get(p); if (da && da.bis > Date.now()) return da.kopf;
  let kopf: LinkKopfVoll | null = null;
  try {
    if (m[1].toLowerCase() === "partner") {
      const L = await import("./fiaon-koop-lieferung"); const { koopDatenAus } = await import("./fiaon-global-angebot-koop"); const z = await L.koopAngebotAusToken(m[2]);
      if (z && (koopDatenAus(z).parameter as { bereich?: string }).bereich === "vorsorge") kopf = { titel: "Ihr Terminbuch — FIAON", beschreibung: "Ihre Termine, Ihre Zeiten und Ihr Profil an einem Ort.", bild: linkBildUrl({ titel: "Ihr Terminbuch", figur: "kalender", welt: "fiaon", auge: "Partnerbereich" }) };
    } else {
      const V = await import("./fiaon-vorsorge"); const t = V.vorsorgeTokenPruefen(m[2]);
      if (t) {
        const alle = await (await import("./fiaon-koop-lieferung")).koopVorsorgePartner(new Date()); const z = alle.length === 1 ? alle[0] : null; // mehrere Partner: der Name wäre geraten
        const pr = z ? (await (await import("./fiaon-partner-gespraech")).gespraechProfil(z)).profil : null; const fotoId = pr?.foto?.match(/\/foto\/(\d+)\./)?.[1];
        if (pr) kopf = { titel: `Ihr Gespräch mit ${pr.name}`, beschreibung: `${pr.rolle.charAt(0).toUpperCase()}${pr.rolle.slice(1)}. Ihr Thema und Ihre Zeit suchen Sie selbst aus, kostenlos.`, bild: linkBildUrl({ titel: `Ihr Gespräch mit ${pr.name}`, figur: "uhr", welt: "fiaon", auge: pr.rolle, foto: fotoId }) };
      }
    }
  } catch (e) { console.error("[LINK-VORSCHAU]", m[1], String(e).slice(0, 160)); }
  if (merker.size > 500) merker.clear(); merker.set(p, { bis: Date.now() + 5 * 60_000, kopf }); return kopf;
}
export { bildTitel }; export type { LinkBild };
