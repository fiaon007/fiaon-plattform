// ═══════════════════════════════════════════════════════════════════════════
// E-554 (08.12.2026): BACK OFFICE FÜR FIAON GLOBAL + ERGEBNIS AN OFFENEN ANGEBOTEN — DIE REINEN REGELN
//
// Aus dem Team-Treffen am 08.12.2026:
//   (A) Das Back Office übernimmt die Bestellungen beim US-Gründungspartner (Gründung, Post, Agent-Wechsel,
//       Löschung), die US-Telefonnummern und die Pflege der Kundenportale. Es braucht EINE Office-Seite mit
//       allen laufenden Global-Aufträgen: Stand der Stationen, nächster Schritt, eigene Aufgaben, Links.
//   (B) Wer Angebote nachtelefoniert, will festhalten: erreicht, nicht erreicht, Rückruf, sonstiges.
//
// Wer zum Back Office gehört, steht NIE im Code (das Repo ist öffentlich), sondern in der Einstellung
// `global_backoffice_agent_ids` (fiaon_settings, JSON-Liste von Mitarbeiter-Nummern). Gesetzt wird sie von
// einem Plattform-Lauf, nicht von Hand im Code.
//
// Diese Datei ist REIN: keine Datenbank, kein Netz. Geprüft von scripts/pruef-e554-cockpit.ts.
// Texte intern: du-Form, kurze Sätze.
// ═══════════════════════════════════════════════════════════════════════════
import { GLOBAL_FAHRPLAN_BEDARF } from "./fiaon-global-mandat";

/** Einstellung (fiaon_settings.key): wer gehört zum Back Office? Wert: JSON-Liste, z. B. „[7, 9]“. */
export const BACKOFFICE_SETTING = "global_backoffice_agent_ids";

/**
 * Die Liste aus dem Einstellungswert. Auch doppelt verpackt (JSON-Text in JSON-Text, E-238) und als einzelne Zahl.
 * Alles andere — kaputt, leer, Text, Kommazahl, null, negativ — zählt nicht. Ergebnis ohne Doppelte, aufsteigend.
 */
export function backofficeIdsLesen(roh: unknown): number[] {
  let v: unknown = roh;
  for (let i = 0; i < 3 && typeof v === "string"; i++) {
    const s = v.trim();
    if (!s) return [];
    try { v = JSON.parse(s); } catch { return []; }
  }
  const liste = Array.isArray(v) ? v : typeof v === "number" ? [v] : [];
  const aus = new Set<number>();
  for (const x of liste) {
    const n = typeof x === "number" ? x : typeof x === "string" && /^\d{1,9}$/.test(x.trim()) ? Number(x.trim()) : NaN;
    if (Number.isInteger(n) && n > 0) aus.add(n);
  }
  return Array.from(aus).sort((a, b) => a - b);
}

/**
 * Die Stationen, die das Back Office pflegt (Fahrplan-Schlüssel aus shared/fiaon-global-mandat.ts):
 * Name prüfen, Gründung bestellen, Eintragung nachhalten, Registered Agent, US-Adresse + Telefon, EIN,
 * Löschung einer früheren Gesellschaft (nur bei Bedarf). Konto und Karten gehören (noch) nicht dazu.
 */
export const BACKOFFICE_STATIONEN = ["name", "articles", "eingetragen", "agent", "adresse", "ein", "vorgesellschaft"] as const;

/** „Offen“ und „in Arbeit“ warten auf uns. „Beantragt“ wartet auf die Behörde, „erledigt“/„entfällt“ auf niemanden. */
const WARTET_AUF_UNS = new Set(["offen", "in_arbeit"]);

/**
 * Welche Back-Office-Stationen warten bei dieser Akte auf uns? `stand` = angelegte Stationen ({k, s});
 * eine nie angelegte Station gilt als offen — außer „nur bei Bedarf“ (die gibt es erst, wenn sie angelegt ist).
 */
export function backofficeOffen(stand: ReadonlyArray<{ k: string; s: string }>): string[] {
  const je = new Map(stand.map((x) => [String(x.k), String(x.s || "offen")]));
  return BACKOFFICE_STATIONEN.filter((k) => {
    if (!je.has(k) && GLOBAL_FAHRPLAN_BEDARF.includes(k)) return false;
    return WARTET_AUF_UNS.has(je.get(k) ?? "offen");
  });
}

/** Filter „Wartet auf mich“: eine eigene offene Aufgabe zur Akte ODER eine Back-Office-Station, die auf uns wartet. */
export function wartetAufMich(ein: { meineAufgaben: number; stand: ReadonlyArray<{ k: string; s: string }> }): boolean {
  return Number(ein.meineAufgaben) > 0 || backofficeOffen(ein.stand).length > 0;
}

// ── (B) KONTAKT ZU EINEM ANGEBOT ─────────────────────────────────────────────

/**
 * Was die Office-Liste von einem Angebots-Kunden zeigen darf: Name, Firma, E-Mail, Telefon. Mehr nicht.
 * Privat-, Kapital-C-, Begleit- und Individualangebote tragen im Feld `kunde` auch Geburtsdatum, Anschrift und
 * Ausweise — das bleibt im Chefbüro. Doppelt verpackter JSON-Text wird gelesen (E-238).
 */
export function angebotKontakt(kundeRoh: unknown): { name: string; firma: string | null; email: string | null; telefon: string | null } {
  let k: unknown = kundeRoh;
  for (let i = 0; i < 2 && typeof k === "string"; i++) { try { k = JSON.parse(k); } catch { break; } }
  const o = k && typeof k === "object" && !Array.isArray(k) ? (k as Record<string, any>) : {};
  const text = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v).replace(/\s+/g, " ").trim() : "");
  const v = o.vertretung && typeof o.vertretung === "object" ? o.vertretung : null;
  const person = [v?.vorname ?? o.vorname, v?.nachname ?? o.nachname].map(text).filter(Boolean).join(" ") || text(o.name);
  const firma = o.firma && typeof o.firma === "object" ? text(o.firma.name) || text(o.firma.marke) : text(o.firma);
  const email = text(o.email).toLowerCase();
  const telefon = text(o.telefon);
  return {
    name: (person || firma || "—").slice(0, 120),
    firma: firma ? firma.slice(0, 160) : null,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email.slice(0, 200) : null,
    telefon: telefon.replace(/[^0-9+]/g, "").length >= 6 ? telefon.slice(0, 40) : null,
  };
}

/** Die letzten 9 Ziffern einer Nummer (Abgleich wie im Cockpit) — null, wenn es weniger als 7 Ziffern sind. */
export function telefonSchluessel(roh: unknown): string | null {
  const d = String(roh ?? "").replace(/\D/g, "");
  return d.length >= 7 ? d.slice(-9) : null;
}

export const KONTAKT_ERGEBNISSE = ["erreicht", "nicht_erreicht", "rueckruf", "sonstiges"] as const;
export type KontaktErgebnis = (typeof KONTAKT_ERGEBNISSE)[number];

export const KONTAKT_TEXT: Readonly<Record<KontaktErgebnis, string>> = {
  erreicht: "Erreicht",
  nicht_erreicht: "Nicht erreicht",
  rueckruf: "Rückruf vereinbart",
  sonstiges: "Sonstiges",
};

export function kontaktErgebnisLesen(roh: unknown): KontaktErgebnis | null {
  const s = String(roh ?? "").trim();
  return (KONTAKT_ERGEBNISSE as readonly string[]).includes(s) ? (s as KontaktErgebnis) : null;
}

/**
 * Wie ein Ergebnis an der zugeordneten Cockpit-Karte (/agent/firmen) landet — derselbe Weg wie der Ergebnis-Knopf dort,
 * damit der Lead nicht als „nie angerufen“ wieder auftaucht:
 *   erreicht       → Anruf „erreicht_interesse“
 *   nicht_erreicht → Anruf „nicht_erreicht“
 *   rueckruf       → Anruf „erreicht_interesse“ mit Tag (und Uhrzeit) des Rückrufs
 *   sonstiges      → nur eine Notiz an der Karte (kein Anruf)
 */
export function cockpitErgebnisAus(e: KontaktErgebnis): { weg: "anruf"; ergebnis: "erreicht_interesse" | "nicht_erreicht"; mitRueckruf: boolean } | { weg: "notiz" } {
  if (e === "erreicht") return { weg: "anruf", ergebnis: "erreicht_interesse", mitRueckruf: false };
  if (e === "nicht_erreicht") return { weg: "anruf", ergebnis: "nicht_erreicht", mitRueckruf: false };
  if (e === "rueckruf") return { weg: "anruf", ergebnis: "erreicht_interesse", mitRueckruf: true };
  return { weg: "notiz" };
}

/** Der Link zur Cockpit-Karte: mit Karte `?firma=`, sonst über die Person `?person=` (das Cockpit sucht dann selbst). */
export function cockpitLink(ein: { firmaId?: number | null; personId?: number | null }): string | null {
  const f = Number(ein.firmaId);
  if (Number.isInteger(f) && f > 0) return `/agent/firmen?firma=${f}`;
  const p = Number(ein.personId);
  if (Number.isInteger(p) && p > 0) return `/agent/firmen?person=${p}`;
  return null;
}

/**
 * Welche Cockpit-Karte gehört zu einem Angebot? Reihenfolge: dieselbe Person (person_id) → dieselbe E-Mail →
 * dieselben letzten 9 Ziffern der Telefonnummer. Gibt es auf einer Stufe mehrere, gewinnt die zuletzt bearbeitete
 * Karte (`updatedAt`). null = keine Karte.
 */
export function karteZuordnen(
  angebot: { personId?: number | null; email?: string | null; telefon?: string | null },
  karten: ReadonlyArray<{ id: number; personId?: number | null; email?: string | null; telefon?: string | null; updatedAt?: string | Date | null }>,
): { firmaId: number; ueber: "person" | "email" | "telefon" } | null {
  const zeit = (k: { updatedAt?: string | Date | null }) => { const t = new Date(String(k.updatedAt ?? "")).getTime(); return Number.isFinite(t) ? t : 0; };
  const neueste = [...karten].filter((k) => Number.isInteger(Number(k.id)) && Number(k.id) > 0).sort((a, b) => zeit(b) - zeit(a));
  const pid = Number(angebot.personId);
  if (Number.isInteger(pid) && pid > 0) {
    const k = neueste.find((x) => Number(x.personId) === pid);
    if (k) return { firmaId: Number(k.id), ueber: "person" };
  }
  const mail = String(angebot.email ?? "").trim().toLowerCase();
  if (mail) {
    const k = neueste.find((x) => String(x.email ?? "").trim().toLowerCase() === mail);
    if (k) return { firmaId: Number(k.id), ueber: "email" };
  }
  const t9 = telefonSchluessel(angebot.telefon);
  if (t9) {
    const k = neueste.find((x) => telefonSchluessel(x.telefon) === t9);
    if (k) return { firmaId: Number(k.id), ueber: "telefon" };
  }
  return null;
}

/** Die Art eines Angebots aus seiner Fassung (wie die Liste im Chefbüro). */
export function angebotArt(fassung: unknown): "firma" | "begleit" | "koop" | "kapital" | "individuell" {
  const f = String(fassung ?? "");
  return f.startsWith("IA-FIRMA") ? "firma" : f.startsWith("IA-BEGLEIT") ? "begleit" : f.startsWith("IA-KOOP") ? "koop" : f.startsWith("IA-KAPITAL") ? "kapital" : "individuell";
}
export const ANGEBOT_ART_TEXT: Readonly<Record<ReturnType<typeof angebotArt>, string>> = {
  firma: "Firmen-Angebot", begleit: "Begleitung", koop: "Kooperation", kapital: "Kapital-Angebot", individuell: "Individualangebot",
};

/**
 * Der Verlauf eines Angebots für die Chefbüro-Sichten: die letzten `vertrag` Einträge OHNE Kontakt-Ergebnisse und dazu
 * die letzten `kontakt` Kontakt-Ergebnisse, in der ursprünglichen Reihenfolge. Vorher zeigte das Chefbüro die letzten
 * 12 Einträge — viele Anrufe hätten dort Vertragsereignisse (Annahme, Meilenstein, Erstattung) verdrängt.
 */
export function verlaufFuerChef<T>(liste: ReadonlyArray<T>, vertrag = 12, kontakt = 4): T[] {
  const istKontakt = (v: T) => !!v && typeof v === "object" && (v as Record<string, unknown>).art === "kontakt";
  const nr = liste.map((v, i) => ({ v, i }));
  const behalten = new Set([
    ...nr.filter((x) => !istKontakt(x.v)).slice(-vertrag).map((x) => x.i),
    ...nr.filter((x) => istKontakt(x.v)).slice(-kontakt).map((x) => x.i),
  ]);
  return nr.filter((x) => behalten.has(x.i)).map((x) => x.v);
}
