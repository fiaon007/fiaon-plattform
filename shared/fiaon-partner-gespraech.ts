// ═══════════════════════════════════════════════════════════════════════════
// FIAON — DAS GESPRÄCH BEIM PARTNER: THEMEN, PROFIL, ERGEBNIS, TERMINKARTE (E-617, 21.12.2026)
//
// Justin (21.12.2026): Unsere Privatkunden sollen sich auf einer erstklassigen Seite selbst ein Gespräch beim Vorsorge-Partner
// buchen, das Thema wählen (Finanzierung, Absicherung, Sparen …), und der Partner soll jeden Termin sofort und schön sehen.
// Aufgebaut auf der Lieferstrecke (E-386) und der Selbstbuchung (E-487). Diese Datei hält, was Seite, Partnerbereich, Mails und
// Server gemeinsam brauchen — nur reine Regeln und Texte, keine Datenbank.
//
// ── WAS HIER GILT ─────────────────────────────────────────────────────────
//   · FIAON fragt nur das THEMA. Die Sätze unter den Themen sind Fragen des Kunden, keine Empfehlung und kein Produkt.
//   · „Finanzierung“ ist ein Gesprächsthema wie jedes andere: Kein Satz verspricht einen Kredit, keiner verknüpft ihn mit einer
//     Versicherung (§ 492a BGB: Kopplungsverbot, seit 20.11.2026 für alle Verbraucherdarlehen; § 7a Abs. 5 VVG) — geprüft in
//     scripts/pruef-partner-gespraech.ts. Es erscheint nur bei Partnern mit bestätigter Erlaubnis (§ 34k / § 34i GewO).
//   · Name, Foto, Telefon, E-Mail und Büro des Partners stehen NIE im Code, sie kommen aus der Partner-Akte (Chefbüro ›
//     Geschäftspartner) und aus seinem Partnerbereich › Profil. Das Repo ist öffentlich (E-242).
//   · FIAON erfährt vom Partner nur, OB das Gespräch stattgefunden hat — nie, worüber gesprochen wurde.
// ═══════════════════════════════════════════════════════════════════════════

// ── Die Themen ──────────────────────────────────────────────────────────────
export interface GespraechThema {
  key: string;
  /** So heißt das Thema überall: Seite, Partnerbereich, Mails, Akte, Einwilligung. */
  titel: string;
  /** Die Frage, mit der ein Mensch kommt — in seinen Worten. */
  frage: string;
  /** Worum es dann im Gespräch geht (Terminseite, neben der Zeichnung): eine Frage und was man danach weiß. Kein Produkt, kein Versprechen. */
  darum: string;
  /**
   * Themen, zu denen nur sprechen darf, wer die passende Erlaubnis hat: Konsumkredit § 34k GewO, Immobilienkredit § 34i GewO
   * (Rechtslage seit 20.11.2026). Sie erscheinen erst, wenn der Partner das in seinem Profil bestätigt (profil.finanzierungOk) —
   * „Finanzierung“ anzubieten und dann nur über Versicherungen zu sprechen, wäre irreführend (§ 5 UWG).
   */
  erlaubnis?: boolean;
}
export const GESPRAECH_THEMEN: readonly GespraechThema[] = [
  { key: "finanzierung", titel: "Finanzierung", frage: "Ich habe etwas vor. Wie finanziere ich das klug?", darum: "Was haben Sie vor, und was passt gut in Ihren Monat? Sie gehen Wege und Kosten in Ruhe durch.", erlaubnis: true },
  { key: "absicherung", titel: "Absicherung", frage: "Was ist, wenn ich einmal länger ausfalle?", darum: "Krankheit oder Unfall: Was läuft dann weiter, und was nicht? Sie sehen, was heute schon greift und wo etwas fehlt." },
  { key: "sparen", titel: "Sparen", frage: "Wie bleibt am Monatsende mehr für mich übrig?", darum: "Wohin fließt Ihr Geld im Monat, und was soll davon für später bleiben? Auch kleine Beträge sind ein Thema." },
  { key: "altersvorsorge", titel: "Altersvorsorge", frage: "Reicht das später für das Leben, das ich will?", darum: "Was kommt später herein, und wie möchten Sie dann leben? Daraus entsteht Ihr Plan, Schritt für Schritt." },
  { key: "familie", titel: "Familie und Kinder", frage: "Ist für meine Liebsten gut gesorgt?", darum: "Wer verlässt sich auf Sie? Sie gehen durch, was für Kinder und Partner schon geregelt ist und was noch offen ist." },
  { key: "immobilie", titel: "Eigene vier Wände", frage: "Kaufen statt mieten: Ist das für mich drin?", darum: "Mieten oder kaufen? Sie schauen gemeinsam, was heute passt und was später dran ist.", erlaubnis: true },
  { key: "zusatz", titel: "Krankenzusatz", frage: "Zähne, Brille, Klinik: Was zahlt die Kasse nicht?", darum: "Was übernimmt Ihre Kasse, und was zahlen Sie selbst? Danach wissen Sie, ob sich ein Zusatz für Sie lohnt." },
  { key: "ueberblick", titel: "Alles einmal ansehen", frage: "Ich möchte Ordnung in meine Verträge bringen.", darum: "Legen Sie einfach alles auf den Tisch. Danach wissen Sie, was Sie haben, was doppelt ist und was fehlt." },
];
const THEMA_JE_KEY = new Map(GESPRAECH_THEMEN.map((t) => [t.key, t] as const));
export const GESPRAECH_THEMEN_HOECHSTENS = 4;

/**
 * Welche Themen ein Partner anbietet: alle, außer er hat welche abgewählt (profil.themenAus), und die Themen mit Erlaubnis nur,
 * wenn er sie bestätigt hat (profil.finanzierungOk). Ohne Profil also alles bis auf „Finanzierung“ und „Eigene vier Wände“.
 */
export function gespraechThemenFuer(profil: unknown): GespraechThema[] {
  const p = (profil && typeof profil === "object" ? profil : {}) as Record<string, unknown>;
  const aus = new Set((Array.isArray(p.themenAus) ? p.themenAus : []).map(String));
  const darf = GESPRAECH_THEMEN.filter((t) => !t.erlaubnis || p.finanzierungOk === true);
  const an = darf.filter((t) => !aus.has(t.key));
  return an.length ? an : darf;
}
/** Vorsorglich beim Thema Kredit (Anhang Nr. 23e zu § 3 Abs. 3 UWG, seit 20.11.2026) — wörtlich, nichts hinzufügen. */
export const GESPRAECH_KREDIT_HINWEIS = "Achtung! Kreditaufnahme kostet Geld.";
export function gespraechMitKredit(keys: readonly string[]): boolean { return keys.some((k) => THEMA_JE_KEY.get(k)?.erlaubnis); }
/** Nur bekannte Themen, jedes einmal, in der Reihenfolge der Liste, höchstens vier. */
export function gespraechThemenAus(roh: unknown, erlaubt: readonly GespraechThema[] = GESPRAECH_THEMEN): string[] {
  const gewaehlt = new Set((Array.isArray(roh) ? roh : []).map((x) => String(x ?? "")));
  return erlaubt.filter((t) => gewaehlt.has(t.key)).map((t) => t.key).slice(0, GESPRAECH_THEMEN_HOECHSTENS);
}
export function gespraechThemaTitel(key: string): string { return THEMA_JE_KEY.get(key)?.titel ?? key; }
export function gespraechThemaDarum(key: string): string { return THEMA_JE_KEY.get(key)?.darum ?? ""; }
/** „Finanzierung, Absicherung“ — für Listen, Betreffzeilen und die Spalte `thema`. */
export function gespraechThemenText(keys: readonly string[]): string { return keys.map(gespraechThemaTitel).join(", "); }
/** „Finanzierung“, „Finanzierung und Sparen“, „Finanzierung, Sparen und Familie und Kinder“ → sauber mit Anführungszeichen. */
export function gespraechThemenImSatz(keys: readonly string[]): string {
  const t = keys.map((k) => `„${gespraechThemaTitel(k)}“`);
  return t.length < 2 ? (t[0] ?? "") : `${t.slice(0, -1).join(", ")} und ${t[t.length - 1]}`;
}

// ── Dauer in Worten ─────────────────────────────────────────────────────────
/** „Eine Stunde nur für Ihre Pläne.“ — die Länge kommt aus den Zeiten des Partners. */
export function gespraechDauerWort(min: number): string {
  if (min === 60) return "Eine Stunde";
  if (min === 30) return "Eine halbe Stunde";
  if (min === 90) return "Anderthalb Stunden";
  if (min === 120) return "Zwei Stunden";
  return `${min} Minuten`;
}

// ── Das Profil des Partners (was der Kunde von ihm sieht) ───────────────────
export interface GespraechProfil {
  /** „Max Muster“ */
  name: string;
  /** „Herr Muster“ — im Satz und als Anrede. */
  herrFrau: string;
  /** „selbstständiger Vermögensberater, Partner von FIAON“ */
  rolle: string;
  foto: string | null;
  /** Ein Satz von ihm selbst — nur, wenn er ihn in seinem Partnerbereich hinterlegt hat. Wir schreiben ihm nie Worte zu. */
  vorstellung: string | null;
  telefon: string | null;
  email: string | null;
  buero: { strasse: string; plzOrt: string; karte: string } | null;
  /** Seine Pflichtangaben (Status, Register, Vergütung) — von ihm selbst hinterlegt, ganz unten auf der Seite. */
  angaben: string | null;
}
/** Was der Partner selbst pflegt (schalter.profil). */
export interface GespraechProfilEingabe { vorstellung: string; telefon: string; email: string; meldungAn: string; video: string; themenAus: string[]; finanzierungOk: boolean; angaben: string }

const zeile = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
export function gespraechProfilPruefen(roh: unknown): { ok: true; wert: GespraechProfilEingabe } | { ok: false; error: string } {
  const r = (roh ?? {}) as Record<string, unknown>;
  const vorstellung = zeile(r.vorstellung, 280);
  const telefon = zeile(r.telefon, 40);
  const email = zeile(r.email, 160);
  const meldungAn = zeile(r.meldungAn, 160).toLowerCase();
  const video = zeile(r.video, 300);
  const angaben = zeile(r.angaben, 600);
  if (/<|>/.test(angaben)) return { ok: false, error: "Bitte bei den Pflichtangaben nur Text." };
  // Wer an eine Gesellschaft gebunden ist, ist nicht unabhängig — das Wort führt Kunden in die Irre (§ 5 UWG).
  if (/unabhängig|neutraler? /i.test(`${vorstellung} ${String(r.rolle ?? "")}`)) return { ok: false, error: "Das Wort „unabhängig“ passt nur zu Beratern ohne Bindung an eine Gesellschaft. Bitte anders formulieren." };
  if (/https?:|www\.|<|>/i.test(vorstellung)) return { ok: false, error: "Bitte nur Text, ohne Links." };
  if (telefon && (telefon.replace(/\D/g, "").length < 6 || !/^[+0-9 ()/.-]+$/.test(telefon))) return { ok: false, error: "Bitte prüfen Sie die Telefonnummer." };
  if (email && !/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(email)) return { ok: false, error: "Bitte prüfen Sie die E-Mail-Adresse für Ihre Kunden." };
  if (meldungAn && !/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(meldungAn)) return { ok: false, error: "Bitte prüfen Sie die zweite Adresse für neue Termine." };
  if (video && !/^https:\/\/[^\s<>"']+$/i.test(video)) return { ok: false, error: "Der Video-Link beginnt mit https:// (zum Beispiel aus Teams oder Zoom)." };
  const themenAus = (Array.isArray(r.themenAus) ? r.themenAus : []).map(String).filter((k) => THEMA_JE_KEY.has(k));
  if (themenAus.length >= GESPRAECH_THEMEN.length) return { ok: false, error: "Bitte bieten Sie mindestens ein Thema an." };
  return { ok: true, wert: { vorstellung, telefon, email, meldungAn, video, themenAus: Array.from(new Set(themenAus)), finanzierungOk: r.finanzierungOk === true, angaben } };
}
/** Telefonnummer zum Anwählen: „0157/8058…“ → „+49157…“ (deutsche Nummern ohne Landesvorwahl). */
export function gespraechTelefonLink(nummer: string): string {
  const roh = String(nummer ?? "").replace(/[^\d+]/g, "");
  if (roh.startsWith("+")) return `tel:${roh}`;
  if (roh.startsWith("00")) return `tel:+${roh.slice(2)}`;
  return `tel:${roh.startsWith("0") ? `+49${roh.slice(1)}` : roh}`;
}
/** „+4915712345678“ → „0157 12345678“ — lesbar für Kunden in Deutschland; alles andere bleibt, wie es ist. */
export function gespraechTelefonText(nummer: string): string {
  const n = String(nummer ?? "").trim();
  const d = n.replace(/[^\d+]/g, "");
  const m = d.match(/^(?:\+49|0049)(1[5-7]\d)(\d{6,9})$/) ?? d.match(/^0(1[5-7]\d)(\d{6,9})$/);
  return m ? `0${m[1]} ${m[2]}` : n;
}
/** Damit der Kunde sieht, unter welcher Nummer er angerufen wird, ohne dass ein weitergegebener Link sie verrät. */
export function gespraechTelefonMaske(nummer: string | null | undefined): string {
  const d = String(nummer ?? "").replace(/\D/g, "");
  return d.length < 6 ? "" : `•••• ${d.slice(-4)}`;
}
/** Eine vom Kunden berichtigte Nummer: nur Ziffern und Trennzeichen, 7 bis 15 Ziffern. Leer = keine Änderung. */
export function gespraechNummerPruefen(roh: unknown): { ok: true; nummer: string | null } | { ok: false } {
  const s = zeile(roh, 40);
  if (!s) return { ok: true, nummer: null };
  const d = s.replace(/\D/g, "");
  if (d.length < 7 || d.length > 15 || !/^[+0-9 ()/.-]+$/.test(s)) return { ok: false };
  const link = gespraechTelefonLink(s).slice(4);
  return { ok: true, nummer: link };
}

// ── Das Ergebnis (der Partner trägt es ein — nur OB, nie WORÜBER) ───────────
export type GespraechErgebnis = "gefuehrt" | "folgetermin" | "nicht_erreicht";
export const GESPRAECH_ERGEBNISSE: { key: GespraechErgebnis; text: string; kurz: string }[] = [
  { key: "gefuehrt", text: "Gespräch geführt", kurz: "geführt" },
  { key: "folgetermin", text: "Geführt, wir sprechen weiter", kurz: "geht weiter" },
  { key: "nicht_erreicht", text: "Nicht erreicht", kurz: "nicht erreicht" },
];
export function gespraechErgebnisText(k: unknown): string { return GESPRAECH_ERGEBNISSE.find((e) => e.key === k)?.text ?? ""; }

/**
 * Der Stand eines Termins im Partnerbereich — EINE Regel für Liste, Kalender und Zählung.
 *   abgesagt    der Kunde (oder der Partner) hat abgesagt bzw. die Einwilligung widerrufen
 *   erledigt    Ergebnis eingetragen
 *   offen       der Termin ist vorbei, das Ergebnis fehlt noch
 *   kommt       steht bevor (oder läuft gerade)
 */
export type GespraechStand = "kommt" | "offen" | "erledigt" | "abgesagt";
export function gespraechStand(k: { termin: string | Date; dauerMin: number; abgesagt: boolean; ergebnis: string | null }, jetzt: Date = new Date()): GespraechStand {
  if (k.abgesagt) return "abgesagt";
  if (k.ergebnis) return "erledigt";
  return new Date(k.termin).getTime() + Math.max(5, k.dauerMin) * 60_000 <= jetzt.getTime() ? "offen" : "kommt";
}

// ── Nachricht des Kunden an den Partner ─────────────────────────────────────
export const GESPRAECH_NACHRICHT_MAX = 300;

// ── Die Terminkarte: was Kalender (ICS, Google) und Mails zeigen ────────────
export interface GespraechTerminWorte { titel: string; beschreibung: string; ort: string }
/** Der Kalendereintrag für den KUNDEN. */
export function gespraechKalenderKunde(ein: { partner: string; rolle: string; themen: string; art: string; telefonKunde: string | null; telefonPartner: string | null; emailPartner: string | null; buero: string | null; video: string | null; seite: string | null }): GespraechTerminWorte {
  const wie = ein.art === "telefon" ? `${ein.partner} ruft Sie an${ein.telefonKunde ? ` (${ein.telefonKunde})` : ""}.`
    : ein.art === "video" ? (ein.video ? `Videogespräch: ${ein.video}` : "Der Link zum Videogespräch kommt vorher per E-Mail.")
      : ein.buero ? `Im Büro: ${ein.buero}` : "Persönlich vor Ort.";
  return {
    titel: `Gespräch mit ${ein.partner}`,
    beschreibung: [`Thema: ${ein.themen}`, wie, [ein.telefonPartner ? `Telefon: ${ein.telefonPartner}` : "", ein.emailPartner ? `E-Mail: ${ein.emailPartner}` : ""].filter(Boolean).join("\n"),
      ein.seite ? `Ansehen, verschieben oder absagen: ${ein.seite}` : ""].filter(Boolean).join("\n\n"),
    ort: ein.art === "telefon" ? "Telefon" : ein.art === "video" ? (ein.video ?? "Video") : ein.buero ?? "Büro",
  };
}
/** Der Kalendereintrag für den PARTNER. */
export function gespraechKalenderPartner(ein: { kunde: string; themen: string; art: string; telefon: string | null; email: string | null; nachricht: string | null; buero: string | null; video: string | null; bereich: string | null }): GespraechTerminWorte {
  return {
    titel: `${ein.kunde} · ${ein.themen}`,
    beschreibung: [
      [ein.telefon ? `Telefon: ${ein.telefon}` : "", ein.email ? `E-Mail: ${ein.email}` : ""].filter(Boolean).join("\n"),
      ein.nachricht ? `Nachricht: ${ein.nachricht}` : "", ein.bereich ? `Partnerbereich: ${ein.bereich}` : "",
    ].filter(Boolean).join("\n\n"),
    ort: ein.art === "telefon" ? (ein.telefon ? `Telefon ${ein.telefon}` : "Telefon") : ein.art === "video" ? (ein.video ?? "Video") : ein.buero ?? "Büro",
  };
}
/** Googles „Termin speichern“ — Zeiten in UTC. */
export function gespraechGoogleLink(w: GespraechTerminWorte, beginn: Date, ende: Date): string {
  const z = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const p = new URLSearchParams({ action: "TEMPLATE", text: w.titel, dates: `${z(beginn)}/${z(ende)}`, details: w.beschreibung, location: w.ort });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

// ── Termin in Worten (Europe/Berlin, über formatToParts) ────────────────────
function berlinTeile(d: Date, opt: Intl.DateTimeFormatOptions): Record<string, string> {
  return Object.fromEntries(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", ...opt }).formatToParts(d).map((p) => [p.type, p.value]));
}
/** „10:00“ */
export function gespraechUhr(d: Date | string): string {
  const t = berlinTeile(new Date(d), { hour: "2-digit", minute: "2-digit", hour12: false });
  return `${String(Number(t.hour) % 24).padStart(2, "0")}:${t.minute}`;
}
/** „JJJJ-MM-TT“ in Berlin */
export function gespraechTag(d: Date | string): string {
  const t = berlinTeile(new Date(d), { year: "numeric", month: "2-digit", day: "2-digit" });
  return `${t.year}-${t.month}-${t.day}`;
}
/** „Dienstag, 22. Dezember“ */
export function gespraechTagLang(d: Date | string): string {
  const t = berlinTeile(new Date(d), { weekday: "long", day: "numeric", month: "long" });
  return `${t.weekday}, ${t.day}. ${t.month}`;
}
/** „Dienstag, 22. Dezember, 10:00 Uhr“ */
export function gespraechTerminLang(d: Date | string): string { return `${gespraechTagLang(d)}, ${gespraechUhr(d)} Uhr`; }
