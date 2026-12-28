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
import { GLOBAL_FAHRPLAN, GLOBAL_FAHRPLAN_BEDARF } from "./fiaon-global-mandat";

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

/** Ein Stand je Station: Schlüssel, Status und — wenn erledigt — der Tag (JJJJ-MM-TT). */
export type BackofficeStand = { k: string; s: string; d?: string | null };

/**
 * E-554 Nachbesserung (Gegenprüfung): „Gesellschaft eingetragen“ wartet nach der Bestellung auf den Bundesstaat, die EIN
 * beantragt der Gründungspartner nach der Eintragung (der Brief kommt nach rund 6 bis 13 Wochen). Solange diese Stationen nur
 * „offen“ stehen, liegt das NICHT beim Back Office — erst, wenn die übliche Zeit vorbei ist (dann: nachhalten).
 * Tage ab dem Erledigt-Tag der Station davor: eingetragen ← articles (14 Tage), ein ← eingetragen (91 Tage = 13 Wochen).
 */
export const BACKOFFICE_NACHHALTEN: Readonly<Record<string, { nach: string; tage: number }>> = {
  eingetragen: { nach: "articles", tage: 14 },
  ein: { nach: "eingetragen", tage: 91 },
};
/** Bei einer Übernahme (E-506) wird nichts gegründet: Diese Stationen zählen dann nur, wenn jemand sie ausdrücklich „in Arbeit“ hat. */
export const BACKOFFICE_NICHT_BEI_UEBERNAHME = ["name", "articles", "eingetragen", "agent"] as const;

const tageZwischen = (von: string, bis: string): number | null => {
  const a = Date.parse(`${String(von).slice(0, 10)}T12:00:00Z`), b = Date.parse(`${String(bis).slice(0, 10)}T12:00:00Z`);
  return Number.isFinite(a) && Number.isFinite(b) ? Math.round((b - a) / 864e5) : null;
};

/**
 * Welche Back-Office-Stationen warten bei dieser Akte auf uns? `stand` = angelegte Stationen ({k, s, d});
 * eine nie angelegte Station gilt als offen — außer „nur bei Bedarf“ (die gibt es erst, wenn sie angelegt ist).
 * „In Arbeit“ zählt immer (jemand hat es ausdrücklich in der Hand). „Offen“ zählt nicht bei Eintragung und EIN, solange die
 * übliche Zeit läuft (BACKOFFICE_NACHHALTEN — ohne `heute` nie), und bei einer Übernahme nicht für Name/Gründung/Eintragung/Agent.
 * „Beantragt“ wartet auf die Behörde, „erledigt“/„entfällt“ auf niemanden.
 */
export function backofficeOffen(stand: ReadonlyArray<BackofficeStand>, opts: { heute?: string; bestand?: boolean } = {}): string[] {
  const je = new Map(stand.map((x) => [String(x.k), { s: String(x.s || "offen"), d: x.d ? String(x.d).slice(0, 10) : null }]));
  return BACKOFFICE_STATIONEN.filter((k) => {
    if (!je.has(k) && GLOBAL_FAHRPLAN_BEDARF.includes(k)) return false;
    const st = je.get(k)?.s ?? "offen";
    if (st === "in_arbeit") return true;
    if (st !== "offen") return false;
    if (opts.bestand && (BACKOFFICE_NICHT_BEI_UEBERNAHME as readonly string[]).includes(k)) return false;
    const regel = BACKOFFICE_NACHHALTEN[k];
    if (regel) {
      const davor = je.get(regel.nach);
      if (!opts.heute || davor?.s !== "erledigt" || !davor.d) return false;
      const t = tageZwischen(davor.d, opts.heute);
      return t != null && t > regel.tage;
    }
    return true;
  });
}

/** Welche der offenen Stationen sind „nachhalten“ (die übliche Zeit ist vorbei)? Für die Marke in der Zeile. */
export function backofficeNachhalten(offen: ReadonlyArray<string>, stand: ReadonlyArray<BackofficeStand>): string[] {
  const je = new Map(stand.map((x) => [String(x.k), String(x.s || "offen")]));
  return offen.filter((k) => !!BACKOFFICE_NACHHALTEN[k] && (je.get(k) ?? "offen") === "offen");
}

/**
 * Filter „Wartet auf mich“: eine eigene offene Aufgabe zur Akte ODER eine Back-Office-Station, die auf uns wartet.
 * Wartet der Start noch (Widerrufsfrist, Wunsch-Starttag), zählen die Stationen NICHT — dann wird nichts bestellt.
 */
export function wartetAufMich(ein: { meineAufgaben: number; stand: ReadonlyArray<BackofficeStand>; heute?: string; bestand?: boolean; startWartet?: boolean }): boolean {
  if (Number(ein.meineAufgaben) > 0) return true;
  if (ein.startWartet) return false;
  return backofficeOffen(ein.stand, { heute: ein.heute, bestand: ein.bestand }).length > 0;
}

/**
 * „Als Nächstes“ für die Back-Office-Zeile — dieselbe Reihenfolge wie die Chefbüro-Logik (naechsteStation), aber eine Station
 * mit `nieAlsNaechstes` (ITIN: nur mit US-Steuergrund, E-538/E-544) wird übersprungen, solange sie nur „offen“ steht. So sagt
 * die Zeile dasselbe wie das Kundenportal (globalJetztStation).
 */
export function ohneNieAlsNaechstes<S extends { schluessel: string; status?: string }>(schritte: ReadonlyArray<S>): S[] {
  const nie = new Set(GLOBAL_FAHRPLAN.filter((v) => v.nieAlsNaechstes).map((v) => v.schluessel));
  return schritte.filter((s) => !(nie.has(s.schluessel) && (s.status ?? "offen") === "offen"));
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

/**
 * E-554 Nachbesserung 2: Karten, die schon WEITER sind als ein Anruf-Ergebnis — Termin steht, Antrag läuft, ist Kunde. Ein
 * Anruf über firmaAnrufSpeichern schriebe sie zurück auf „in Arbeit“/„Wiedervorlage“ (der Status hängt dort nur am Ergebnis).
 * An solchen Karten landet das Ergebnis deshalb nur als Notiz; ein Rückruf wird dann eine Aufgabe (wie ohne Karte).
 */
export const KARTE_NUR_NOTIZ = ["termin", "antrag", "kunde"] as const;
/** Der Weg an der Karte — wie cockpitErgebnisAus, aber an einer Karte aus KARTE_NUR_NOTIZ immer nur „notiz“. */
export function cockpitWegFuerKarte(e: KontaktErgebnis, kartenStatus: unknown): ReturnType<typeof cockpitErgebnisAus> {
  if ((KARTE_NUR_NOTIZ as readonly string[]).includes(String(kartenStatus ?? "").trim().toLowerCase())) return { weg: "notiz" };
  return cockpitErgebnisAus(e);
}

/**
 * Der Link zur Cockpit-Karte — nur mit zugeordneter Karte. E-554 Nachbesserung: Vorher gab es ohne Karte `?person=`; das
 * Cockpit sucht dort genau nach dieser person_id — und die Zuordnung hatte schon keine Karte gefunden. Der Link lief immer ins Leere.
 */
export function cockpitLink(ein: { firmaId?: number | null }): string | null {
  const f = Number(ein.firmaId);
  return Number.isInteger(f) && f > 0 ? `/agent/firmen?firma=${f}` : null;
}

/**
 * Welche Cockpit-Karte gehört zu einem Angebot? Reihenfolge: dieselbe Person (person_id) → dieselbe E-Mail →
 * dieselben letzten 9 Ziffern der Telefonnummer. null = keine Karte (dann bleibt das Ergebnis nur am Angebot, ein Rückruf
 * wird eine Aufgabe).
 * E-554 Nachbesserung 2 (Sicherheitsprüfung): Über E-Mail und Telefon nur Karten OHNE Person oder mit DERSELBEN Person wie das
 * Angebot — eine Karte, die einer anderen Person gehört, ist nie „dieselbe“. Über das Telefon (nur die letzten 9 Ziffern,
 * Zentralen und Familien teilen Nummern) nur bei GENAU EINEM Treffer, und nur, wenn die Karte keine andere E-Mail trägt.
 * Vorher gewann bei mehreren die neueste — und das Ergebnis schrieb fremde Karten um (Status, Zuständigkeit, Anruf-Auftrag).
 * Bei Person und E-Mail gewinnt unter mehreren die zuletzt bearbeitete Karte (`updatedAt`).
 */
export function karteZuordnen(
  angebot: { personId?: number | null; email?: string | null; telefon?: string | null },
  karten: ReadonlyArray<{ id: number; personId?: number | null; email?: string | null; telefon?: string | null; updatedAt?: string | Date | null }>,
): { firmaId: number; ueber: "person" | "email" | "telefon" } | null {
  const zeit = (k: { updatedAt?: string | Date | null }) => { const t = new Date(String(k.updatedAt ?? "")).getTime(); return Number.isFinite(t) ? t : 0; };
  const neueste = [...karten].filter((k) => Number.isInteger(Number(k.id)) && Number(k.id) > 0).sort((a, b) => zeit(b) - zeit(a));
  const pid = Number(angebot.personId);
  const hatPid = Number.isInteger(pid) && pid > 0;
  if (hatPid) {
    const k = neueste.find((x) => Number(x.personId) === pid);
    if (k) return { firmaId: Number(k.id), ueber: "person" };
  }
  // Ab hier nur Karten ohne Person oder mit derselben Person.
  const frei = neueste.filter((x) => {
    const kp = Number(x.personId);
    const ohne = x.personId == null || !(Number.isInteger(kp) && kp > 0);
    return ohne || (hatPid && kp === pid);
  });
  const mail = String(angebot.email ?? "").trim().toLowerCase();
  if (mail) {
    const k = frei.find((x) => String(x.email ?? "").trim().toLowerCase() === mail);
    if (k) return { firmaId: Number(k.id), ueber: "email" };
  }
  const t9 = telefonSchluessel(angebot.telefon);
  if (t9) {
    const treffer = frei.filter((x) => telefonSchluessel(x.telefon) === t9);
    if (treffer.length === 1) {
      const kMail = String(treffer[0].email ?? "").trim().toLowerCase();
      if (!kMail || !mail || kMail === mail) return { firmaId: Number(treffer[0].id), ueber: "telefon" };
    }
  }
  return null;
}

/**
 * Die Zeile „was“ im Verlauf des Angebots — so, dass die Leitung im Chefbüro sieht, was beim Anruf war: bei „Rückruf“ der Tag
 * in Worten (rueckrufSatz), sonst die Notiz gekürzt auf 140 Zeichen. `rueckrufText` = fertiger Satz von rueckrufSatz().
 */
export function kontaktWas(e: KontaktErgebnis, notiz: string, rueckrufText: string | null): string {
  const n = String(notiz ?? "").replace(/\s+/g, " ").trim();
  const kurz = n.length > 140 ? `${n.slice(0, 139)}…` : n;
  const kopf = e === "rueckruf" && rueckrufText ? `Kontakt: ${rueckrufText}` : `Kontakt: ${KONTAKT_TEXT[e]}`;
  return kurz ? `${kopf} – ${kurz}` : kopf;
}

/** Ist ein vereinbarter Rückruf („JJJJ-MM-TT“ oder „JJJJ-MM-TT HH:MM“) heute oder schon vorbei? Sonst null. */
export function rueckrufLage(rueckrufUm: string | null | undefined, heute: string): "heute" | "ueberfaellig" | null {
  const tag = /^\d{4}-\d{2}-\d{2}/.exec(String(rueckrufUm ?? ""))?.[0];
  if (!tag || !/^\d{4}-\d{2}-\d{2}$/.test(String(heute))) return null;
  return tag < heute ? "ueberfaellig" : tag === heute ? "heute" : null;
}

/**
 * Reihenfolge der Liste (B): erst fällige Rückrufe (überfällig vor heute), dann die noch gültigen Angebote (Gültig-bis
 * aufsteigend — was bald abläuft, zuerst), zuletzt die abgelaufenen (die zuletzt abgelaufenen zuerst). Vorher standen seit
 * Wochen abgelaufene Angebote ganz oben.
 */
export function angeboteSortieren<Z extends { abgelaufen: boolean; gueltigBis: string | null; rueckruf: "heute" | "ueberfaellig" | null; id: number }>(zeilen: ReadonlyArray<Z>): Z[] {
  const rang = (z: Z) => (z.rueckruf === "ueberfaellig" ? 0 : z.rueckruf === "heute" ? 1 : z.abgelaufen ? 3 : 2);
  const tag = (z: Z) => String(z.gueltigBis ?? "9999-12-31");
  return [...zeilen].sort((a, b) => rang(a) - rang(b)
    || (rang(a) === 3 ? tag(b).localeCompare(tag(a)) : tag(a).localeCompare(tag(b)))
    || b.id - a.id);
}

/** Die Art eines Angebots aus seiner Fassung (wie die Liste im Chefbüro). */
export function angebotArt(fassung: unknown): "firma" | "begleit" | "folge" | "koop" | "kapital" | "individuell" {
  const f = String(fassung ?? "");
  return f.startsWith("IA-FIRMA") ? "firma" : f.startsWith("IA-BEGLEIT") ? "begleit" : f.startsWith("IA-FOLGE") ? "folge" : f.startsWith("IA-KOOP") ? "koop" : f.startsWith("IA-KAPITAL") ? "kapital" : "individuell";
}
export const ANGEBOT_ART_TEXT: Readonly<Record<ReturnType<typeof angebotArt>, string>> = {
  firma: "Firmen-Angebot", begleit: "Begleitung", folge: "Folgevertrag", koop: "Kooperation", kapital: "Kapital-Angebot", individuell: "Individualangebot",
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
