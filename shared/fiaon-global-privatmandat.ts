// ═══════════════════════════════════════════════════════════════════════════
// GLOBAL-MANDAT OHNE RECHNUNG — „PRIVATMANDAT“ (E-571, 14.12.2026) — die reinen Regeln
//
// Ein Mandat, das FIAON ohne Rechnung führt: keine Bestellung, keine Rechnungsnummer, kein Betrag, keine Zahlungsmail,
// kein Round-Robin, keine Lead-Konversion. Angelegt wird es NUR über server/lib/fiaon-global-privatmandat.ts (Skript
// scripts/global-privatmandat-anlegen.ts); alle Ansichten (Chefbüro, Office, Portal) lesen es wie jedes andere Mandat.
//
// ── WORAN MAN ES ERKENNT ─────────────────────────────────────────────────────
//   fiaon_global_auftraege.bestaetigungen.ohneRechnung = true (dazu quelle 'privatmandat', firmenangebot = true —
//   das schaltet die Automatik-Mails ab, Wand firmaGlobalMailSperre).
//   fiaon_applications.payment_status = 'ohne_rechnung' — ein Wert, den keine Abfrage als „offen“ (pending, pending_payment,
//   claimed_paid, expired) oder „bezahlt“ (paid) liest: nicht im Umsatz, nicht in Mahnungen, nicht im Zahlungstakt.
//   pack_key 'global_individuell' (Katalog: Kategorie „global“, Betrag aus der Bestellzeile = leer = 0 €), person_id leer.
//
// Diese Datei ist REIN (keine Datenbank, kein Netz) — der Prüfstand scripts/pruef-privatmandat.ts liest sie direkt.
// Wortregeln: kein „kostenlos“, kein „Geschenk“, keine Interna (Provision, Anbieter, bank-tauglich) in Kundentexten.
// ═══════════════════════════════════════════════════════════════════════════
import { usBundesstaatCode } from "./fiaon-global-bereich";
import { landEn } from "./fiaon-global-us-dokumente";

export const PRIVATMANDAT_QUELLE = "privatmandat";
/** Der Zahlungsstand der Bestellzeile: es gibt keine Zahlung — weder offen noch bezahlt. */
export const PRIVATMANDAT_ZAHLSTATUS = "ohne_rechnung";
/** Katalogschlüssel (= ANGEBOT_PAKET_KEY): Kategorie „global“ (alle Global-Wände greifen), Betrag aus der Zeile (leer = 0). */
export const PRIVATMANDAT_PAKET = "global_individuell";
/** Fassung des Mandats (vertrag_version). Ab 2026-10-23 trägt sie die Befugnisse — sie stehen hier in einem eigenen Dokument. */
export const PRIVATMANDAT_FASSUNG = "PRIVATMANDAT-2026-12-14";
export const PRIVATMANDAT_PERSONEN_MAX = 6;

type Sprache = "de" | "en";

/** Ist diese Akte ein Mandat ohne Rechnung? Liest bestaetigungen (Objekt oder JSON-Text, E-238). */
export function istPrivatmandat(bestaetigungen: unknown): boolean {
  let b: unknown = bestaetigungen;
  for (let i = 0; i < 2 && typeof b === "string"; i++) { try { b = JSON.parse(b); } catch { return false; } }
  return !!b && typeof b === "object" && (b as Record<string, unknown>).ohneRechnung === true;
}

/** Die Sätze, die der Kunde liest. Deutsch gesiezt, Englisch britisch. Titel und Text der Befugnisse: shared/fiaon-global-befugnisse.ts. */
export const PRIVATMANDAT_WORTE = {
  de: {
    keineRechnung: "Für diesen Auftrag stellen wir Ihnen keine Rechnung.",
    paketName: "FIAON Global – Ihr Mandat",
    begruessung: "Willkommen bei FIAON Global. Wir begleiten Sie bei der Gründung Ihrer US-Gesellschaft — jeden Schritt sehen Sie hier in Ihrem Portal.",
    seiteVertrag: "Ihr Auftrag und Ihre Vereinbarungen.",
    navVertrag: "Auftrag & Unterlagen",
    vertraegeLeer: "Ihre unterschriebenen Vereinbarungen finden Sie in Ihrem Tresor.",
    gesellschafter: "Gesellschafter",
  },
  en: {
    keineRechnung: "There is no invoice for this engagement.",
    paketName: "FIAON Global – your engagement",
    begruessung: "Welcome to FIAON Global. We are accompanying you in forming your US company — you can follow every step here in your portal.",
    seiteVertrag: "Your engagement and your agreements.",
    navVertrag: "Engagement & documents",
    vertraegeLeer: "You will find your signed agreements in your vault.",
    gesellschafter: "Members",
  },
} as const;

/** Was das Team im Chefbüro liest (deutsch, du). */
export const PRIVATMANDAT_TEAM = {
  marke: "ohne Rechnung",
  zahlung: "entfällt (ohne Rechnung)",
  ablaufQuelle: "entfällt — Mandat ohne Rechnung",
} as const;

// ── DIE EINGABE ──────────────────────────────────────────────────────────────
export interface PrivatAnschrift { strasse: string; plz: string; ort: string; land: string }
export interface PrivatPerson {
  anrede: "Herr" | "Frau" | "";
  vorname: string; nachname: string; email: string; sprache: Sprache;
  telefon: string | null;
  anschrift: PrivatAnschrift | null;
  /** Anteil an der Gesellschaft in Prozent — entweder bei allen Personen oder bei keiner. */
  anteil: number | null;
}
export interface PrivatMandatEingabe {
  sprache: Sprache;
  /** Interner Vermerk, warum ohne Rechnung — steht nur im Chefbüro (Verlauf intern, bestaetigungen.grund). */
  grund: string;
  ansprechpartner: PrivatPerson;
  weitere: PrivatPerson[];
  gesellschaft: { wunschname: string; bundesstaat: string; form: "LLC" | "Corporation"; gegenstand: string | null; zweckEn: string | null };
}
export type PrivatPruefung = { ok: true; daten: PrivatMandatEingabe } | { ok: false; feld: string; error: string };

const knapp = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const nein = (feld: string, error: string): PrivatPruefung => ({ ok: false, feld, error });

function personPruefen(roh: any, feld: string, spracheVorgabe: Sprache): { ok: true; p: PrivatPerson } | { ok: false; feld: string; error: string } {
  if (!roh || typeof roh !== "object") return { ok: false, feld, error: "Die Angaben zur Person fehlen." };
  const vorname = knapp(roh.vorname, 80); const nachname = knapp(roh.nachname, 80);
  if (vorname.length < 1) return { ok: false, feld: `${feld}.vorname`, error: "Vorname fehlt." };
  if (nachname.length < 2) return { ok: false, feld: `${feld}.nachname`, error: "Nachname fehlt." };
  const email = knapp(roh.email, 200).toLowerCase();
  if (!EMAIL.test(email)) return { ok: false, feld: `${feld}.email`, error: "Bitte eine gültige E-Mail-Adresse angeben — dorthin gehört der persönliche Zugang." };
  const anredeRoh = knapp(roh.anrede, 10);
  if (anredeRoh && !["Herr", "Frau"].includes(anredeRoh)) return { ok: false, feld: `${feld}.anrede`, error: "Anrede: „Herr“, „Frau“ oder leer." };
  const spracheRoh = knapp(roh.sprache, 5).toLowerCase();
  if (spracheRoh && spracheRoh !== "de" && spracheRoh !== "en") return { ok: false, feld: `${feld}.sprache`, error: "Sprache: „de“ oder „en“." };
  let anschrift: PrivatAnschrift | null = null;
  if (roh.anschrift != null) {
    const a = roh.anschrift;
    const strasse = knapp(a?.strasse, 160); const plz = knapp(a?.plz, 12); const ort = knapp(a?.ort, 120); const land = knapp(a?.land, 20).toUpperCase();
    if (strasse.length < 3) return { ok: false, feld: `${feld}.anschrift.strasse`, error: "Straße und Hausnummer fehlen." };
    if (!plz) return { ok: false, feld: `${feld}.anschrift.plz`, error: "Postleitzahl fehlt." };
    if (ort.length < 2) return { ok: false, feld: `${feld}.anschrift.ort`, error: "Ort fehlt." };
    if (!/^[A-Z]{2}$/.test(land)) return { ok: false, feld: `${feld}.anschrift.land`, error: "Land als Kürzel mit zwei Buchstaben angeben, z. B. DE, AT, CH." };
    anschrift = { strasse, plz, ort, land };
  }
  let anteil: number | null = null;
  if (roh.anteil != null && roh.anteil !== "") {
    const n = Number(String(roh.anteil).replace(",", "."));
    if (!Number.isFinite(n) || n <= 0 || n > 100 || Math.abs(n * 100 - Math.round(n * 100)) > 1e-6) return { ok: false, feld: `${feld}.anteil`, error: "Anteil in Prozent: größer als 0, höchstens 100, höchstens zwei Nachkommastellen." };
    anteil = Math.round(n * 100) / 100;
  }
  return {
    ok: true,
    p: {
      anrede: anredeRoh as PrivatPerson["anrede"], vorname, nachname, email, sprache: (spracheRoh || spracheVorgabe) as Sprache,
      telefon: knapp(roh.telefon, 40) || null, anschrift, anteil,
    },
  };
}

/** Prüft die Eingabe des Skripts — erst alles, dann wird geschrieben. */
export function privatMandatPruefen(roh: unknown): PrivatPruefung {
  const r = (roh && typeof roh === "object" ? roh : {}) as Record<string, any>;
  const spracheRoh = knapp(r.sprache, 5).toLowerCase() || "de";
  if (spracheRoh !== "de" && spracheRoh !== "en") return nein("sprache", "Sprache des Mandats: „de“ oder „en“.");
  const sprache = spracheRoh as Sprache;
  const grund = knapp(r.grund, 500);
  if (grund.length < 5) return nein("grund", "Bitte einen kurzen internen Grund angeben, warum das Mandat ohne Rechnung läuft (nur im Chefbüro sichtbar).");
  const ap = personPruefen(r.ansprechpartner, "ansprechpartner", sprache);
  if (!ap.ok) return nein(ap.feld, ap.error);
  const weitereRoh = r.weitere == null ? [] : r.weitere;
  if (!Array.isArray(weitereRoh)) return nein("weitere", "„weitere“ ist eine Liste von Personen.");
  if (weitereRoh.length > PRIVATMANDAT_PERSONEN_MAX - 1) return nein("weitere", `Höchstens ${PRIVATMANDAT_PERSONEN_MAX} Personen je Mandat.`);
  const weitere: PrivatPerson[] = [];
  for (let i = 0; i < weitereRoh.length; i++) {
    const p = personPruefen(weitereRoh[i], `weitere.${i}`, sprache);
    if (!p.ok) return nein(p.feld, p.error);
    weitere.push(p.p);
  }
  const alle = [ap.p, ...weitere];
  const adressen = new Set<string>();
  for (let i = 0; i < alle.length; i++) {
    const p = alle[i];
    if (adressen.has(p.email)) return nein(i === 0 ? "ansprechpartner.email" : `weitere.${i - 1}.email`, "Jede Person braucht eine eigene E-Mail-Adresse — sonst wären Zugang und Unterschrift nicht zu trennen.");
    adressen.add(p.email);
  }
  const mitAnteil = alle.filter((p) => p.anteil != null).length;
  if (mitAnteil > 0 && mitAnteil < alle.length) return nein("anteil", "Anteile entweder bei allen Personen angeben oder bei keiner.");
  if (mitAnteil > 0) {
    const summe = alle.reduce((s, p) => s + Math.round((p.anteil ?? 0) * 100), 0);
    if (summe !== 10000) return nein("anteil", `Die Anteile ergeben ${summe / 100} % — es müssen genau 100 % sein.`);
  }
  const g = (r.gesellschaft && typeof r.gesellschaft === "object" ? r.gesellschaft : {}) as Record<string, any>;
  const wunschname = knapp(g.wunschname, 120).replace(/[,\s]*\b(L\.?L\.?C\.?|Corp(oration)?\.?|Inc\.?)\s*$/i, "").trim();
  if (wunschname.length < 2) return nein("gesellschaft.wunschname", "Wunschname der Gesellschaft fehlt (ohne „LLC“).");
  const bundesstaat = usBundesstaatCode(g.bundesstaat);
  if (!bundesstaat) return nein("gesellschaft.bundesstaat", "US-Bundesstaat unbekannt — Kürzel (z. B. FL) oder englischer Name (z. B. Florida).");
  const formRoh = knapp(g.form, 20).toLowerCase() || "llc";
  if (formRoh !== "llc" && formRoh !== "corporation") return nein("gesellschaft.form", "Rechtsform: „LLC“ oder „Corporation“.");
  return {
    ok: true,
    daten: {
      sprache, grund, ansprechpartner: ap.p, weitere,
      gesellschaft: { wunschname, bundesstaat, form: formRoh === "llc" ? "LLC" : "Corporation", gegenstand: knapp(g.gegenstand, 500) || null, zweckEn: knapp(g.zweckEn, 500) || null },
    },
  };
}

// ── HELFER ───────────────────────────────────────────────────────────────────
export function privatName(p: Pick<PrivatPerson, "vorname" | "nachname">): string {
  return [p.vorname, p.nachname].map((x) => String(x ?? "").trim()).filter(Boolean).join(" ");
}
/** Die Anschrift in einer Zeile, Land englisch (wie die US-Dokumente sie brauchen) — leer ohne Anschrift. */
export function privatAnschriftZeile(a: PrivatAnschrift | null | undefined): string {
  if (!a) return "";
  return [a.strasse, [a.plz, a.ort].filter(Boolean).join(" "), landEn(a.land)].map((x) => String(x ?? "").trim()).filter(Boolean).join(", ");
}
/** Die Mitglieder für fiaon_global_auftraege.formular_angaben (Operating Agreement, Statement of Organizer) — nur mit Anteilen. */
export function privatMitglieder(personen: PrivatPerson[]): { name: string; anschrift: string; anteil: number; email: string; telefon: string | null }[] | null {
  if (!personen.length || personen.some((p) => p.anteil == null)) return null;
  return personen.map((p) => ({ name: privatName(p), anschrift: privatAnschriftZeile(p.anschrift), anteil: Number(p.anteil), email: p.email, telefon: p.telefon }));
}
/** „50 %“ / „50%“ — die Anzeige eines Anteils. */
export function privatAnteilText(anteil: number, sprache: Sprache): string {
  const zahl = Number(anteil).toLocaleString(sprache === "en" ? "en-GB" : "de-DE", { maximumFractionDigits: 2 });
  return sprache === "en" ? `${zahl}%` : `${zahl} %`;
}
