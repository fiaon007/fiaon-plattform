// ═══════════════════════════════════════════════════════════════════════════
// E-670 (30.12.2026): DIE ANRUFLISTE IM BACK OFFICE — die reinen Regeln
//
// Justin, 30.12.2026: Das Back Office ruft zu offenen Rechnungen und zu offenen Prüfungen an, und „warten Sie, ich schicke es
// Ihnen noch einmal per E-Mail“ soll EIN Knopf sein.
//
// Eine Zeile der Liste = eine Aufgabe in fiaon_betreiber_todos (zugewiesen an die Person, die anruft). Der Schlüssel sagt, worum es geht:
//   global:anrufliste:rechnung:<Auftrags-Ref>     global:anrufliste:pruefung:<Nummer der Prüfungsseite>
//   global:anrufliste:annahme:<Auftrags-Ref>      E-680: der Glückwunsch-Anruf nach der Annahme (shared/fiaon-annahme-anruf.ts)
// Was zum Kunden zu wissen und zu sagen ist, steht im Text der Aufgabe (nur in der Datenbank — dieses Repo ist öffentlich).
// Das RECHT hängt an der Aufgabe: Wer sie hat, darf zu genau diesem Kunden ein Ergebnis eintragen und die Mail auslösen — sonst nichts.
// Datenbank-Teil: server/lib/fiaon-anrufliste.ts · Seite: client/src/pages/agent/anrufliste.tsx
// ═══════════════════════════════════════════════════════════════════════════
import type { AnnahmeKarte } from "./fiaon-annahme-anruf";

export type AnrufSorte = "rechnung" | "pruefung" | "annahme";
export const ANRUFLISTE_VORNE = "global:anrufliste:";

export function anruflisteSchluessel(sorte: AnrufSorte, ziel: string | number): string { return `${ANRUFLISTE_VORNE}${sorte}:${ziel}`; }
/** Der Schlüssel, in seine Teile zerlegt — null, wenn die Aufgabe nicht zur Anrufliste gehört. */
export function anruflisteSchluesselLesen(roh: unknown): { sorte: AnrufSorte; ref: string | null; angebotId: number | null } | null {
  const s = String(roh ?? "");
  const r = /^global:anrufliste:(rechnung|annahme):(FIAON-[A-Z0-9]{4,12}-[A-Z0-9]{2,8})$/.exec(s);
  if (r) return { sorte: r[1] as AnrufSorte, ref: r[2], angebotId: null };
  const p = /^global:anrufliste:pruefung:([1-9][0-9]{0,8})$/.exec(s);
  return p ? { sorte: "pruefung", ref: null, angebotId: Number(p[1]) } : null;
}

// ── Die Ergebnisse eines Anrufs ─────────────────────────────────────────────
export const ANRUF_ERGEBNISSE = ["zusage", "nicht_erreicht", "rueckruf", "frage", "nein"] as const;
export type AnrufErgebnis = (typeof ANRUF_ERGEBNISSE)[number];
export interface AnrufWahl { key: AnrufErgebnis; text: string; hinweis: string; tag: string | null; notizPflicht: boolean }
/** Was zur Wahl steht. Bei einer Rechnung gibt es kein „möchte nicht“: Der Vertrag steht, jede Unklarheit ist eine Frage. */
export function anrufWahlen(sorte: AnrufSorte, helfer: string): AnrufWahl[] {
  const wer = helfer.trim() || "Der Vertrieb";
  const re = sorte === "rechnung";
  // E-680: „Erreicht …“ steht vorne im Satz — daran erkennt der Server, dass gratuliert wurde (ANNAHME_ERREICHT_VORNE).
  if (sorte === "annahme") return [
    { key: "zusage", text: "Erreicht, überweist", tag: "Bis wann überweist der Kunde?", notizPflicht: false, hinweis: "Großartig. Kommt das Geld bis dahin nicht, steht die Zeile an diesem Tag wieder oben." },
    { key: "nicht_erreicht", text: "Nicht erreicht", tag: null, notizPflicht: false, hinweis: "Versuch es in 30 Minuten noch einmal. Die Zeile bleibt oben, bis du gratuliert hast." },
    { key: "rueckruf", text: "Rückruf vereinbart", tag: "Wann rufst du wieder an?", notizPflicht: false, hinweis: "Die Zeile kommt an diesem Tag von selbst wieder nach oben." },
    { key: "frage", text: "Erreicht, hat eine Frage", tag: null, notizPflicht: true, hinweis: `Schreib die Frage in die Notiz. ${wer} bekommt sie sofort als Aufgabe.` },
  ];
  const alle: AnrufWahl[] = [
    { key: "zusage", text: re ? "Überweist" : "Macht die Prüfung", tag: re ? "Bis wann überweist der Kunde?" : "Bis wann macht der Kunde die Prüfung?", notizPflicht: false,
      hinweis: "Die Zeile kommt an diesem Tag von selbst wieder nach oben. Dann fragst du kurz nach." },
    { key: "nicht_erreicht", text: "Nicht erreicht", tag: null, notizPflicht: false, hinweis: "Die Zeile rutscht nach unten. Morgen steht sie wieder oben." },
    { key: "rueckruf", text: "Rückruf vereinbart", tag: "Wann rufst du wieder an?", notizPflicht: false, hinweis: "Die Zeile kommt an diesem Tag von selbst wieder nach oben." },
    { key: "frage", text: "Hat eine Frage", tag: null, notizPflicht: true, hinweis: `Schreib die Frage in die Notiz. ${wer} bekommt sie sofort als Aufgabe und ruft den Kunden an.` },
    { key: "nein", text: "Möchte nicht", tag: null, notizPflicht: false, hinweis: "Bedank dich freundlich. Schreib den Grund dazu, wenn der Kunde einen nennt. Danach ist die Zeile weg." },
  ];
  return alle.filter((w) => !(re && w.key === "nein"));
}
export function anrufErgebnisLesen(roh: unknown, sorte: AnrufSorte): AnrufErgebnis | null {
  const s = String(roh ?? "").trim();
  return anrufWahlen(sorte, "").some((w) => w.key === s) ? (s as AnrufErgebnis) : null;
}
const WT = ["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."];
/** „Do., 31.12.“ aus JJJJ-MM-TT. */
export function anrufTag(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : `${WT[d.getUTCDay()]}, ${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
}
/** Der eine Satz für Verlauf und Aufgabe: „Überweist bis Do., 31.12. Notiz: …“. */
export function anrufSatz(sorte: AnrufSorte, e: AnrufErgebnis, tag: string | null, zeit: string | null, notiz: string): string {
  const wort = anrufWahlen(sorte, "").find((w) => w.key === e)?.text ?? e;
  const wann = tag ? (e === "zusage" ? ` bis ${anrufTag(tag)}` : `: ${anrufTag(tag)}${zeit ? ` um ${zeit} Uhr` : ""}`) : "";
  const n = notiz.trim();
  const kopf = `${wort}${wann}`;
  return `${kopf}${/[.!?]$/.test(kopf) ? "" : "."}${n ? ` Notiz: ${n}` : ""}`;
}

// ── Der Text der Aufgabe: was man wissen und sagen soll ──────────────────────
export interface AnrufText { wissen: string[]; sagen: string[]; achtung: string | null }
const KOPF = { wissen: "DAS MUSST DU WISSEN", sagen: "DAS SAGST DU", achtung: "WICHTIG" } as const;
export function anrufTextBauen(t: AnrufText): string {
  return [
    ...(t.achtung ? [KOPF.achtung, t.achtung, ""] : []),
    KOPF.wissen, ...t.wissen.map((x) => `- ${x}`), "", KOPF.sagen, ...t.sagen.map((x) => `- ${x}`),
  ].join("\n");
}
/** Zurück in Teile. Ohne die Überschriften (jemand hat den Text von Hand geändert) steht alles unter „wissen“ — nichts geht verloren. */
export function anrufTextLesen(roh: unknown): AnrufText {
  const aus: AnrufText = { wissen: [], sagen: [], achtung: null };
  let wo: "wissen" | "sagen" | "achtung" = "wissen";
  for (const zeile of String(roh ?? "").split(/\r?\n/)) {
    const z = zeile.trim();
    if (!z) continue;
    if (z === KOPF.wissen) { wo = "wissen"; continue; }
    if (z === KOPF.sagen) { wo = "sagen"; continue; }
    if (z === KOPF.achtung) { wo = "achtung"; continue; }
    const t = z.replace(/^- /, "");
    if (wo === "achtung") aus.achtung = aus.achtung ? `${aus.achtung} ${t}` : t; else aus[wo].push(t);
  }
  return aus;
}

// ── Reihenfolge und Marke ────────────────────────────────────────────────────
export interface AnrufStand { id: number; faelligAm: string | null; heuteVersucht: boolean }
/** Erst was heute dran ist, dann was heute schon versucht wurde, dann was später dran ist (nach Tag). Sonst: wie angelegt. */
export function anrufOrdnen<T extends AnrufStand>(liste: ReadonlyArray<T>, heute: string, /** E-680: die Liste kommt schon nach Frist sortiert — diese Reihenfolge bleibt. */ sortiert = false): T[] {
  const rang = (x: AnrufStand) => (x.faelligAm && x.faelligAm > heute ? 2 : x.heuteVersucht ? 1 : 0);
  return [...liste].sort((a, b) => rang(a) - rang(b) || (rang(a) === 2 ? String(a.faelligAm).localeCompare(String(b.faelligAm)) : 0) || (sortiert ? 0 : a.id - b.id));
}
/** Zählt die Zeile für „heute dran“? */
export const anrufIstDran = (x: AnrufStand, heute: string): boolean => !x.heuteVersucht && !(x.faelligAm && x.faelligAm > heute);

/** Was die Seite zu einer Zeile der Anrufliste braucht (hängt an StartZeile.anruf). */
export interface AnrufKarte {
  todoId: number; sorte: AnrufSorte; name: string; telefon: string | null; helfer: string;
  /** Was das Telefon mitbekommt, damit der Anruf beim richtigen Kunden steht (Person; bei Prüfungen Karte oder Prüfungsseite). */
  personId: number | null; firmaId: number | null; angebotId: number | null;
  wissen: string[]; sagen: string[]; achtung: string | null;
  /** Der Mail-Knopf: an welche Adresse, wann zuletzt. null = es gibt hier keinen Knopf. */
  mail: { an: string; zuletzt: string | null } | null;
  /** Was zuletzt eingetragen wurde (neueste zuerst, höchstens drei). */
  verlauf: string[];
  /** E-680: Frist, Leitfaden, Portal-Stand und WhatsApp-Gruppe — nur bei der Sorte „annahme“. */
  annahme?: AnnahmeKarte;
}

export const ANRUF_TEXT = {
  annahme: { titel: "Glückwunsch-Anrufe", hinweis: "Neue Kunden: gratulieren, zur Rechnung führen, WhatsApp-Gruppe erstellen. Spätestens zwei Stunden nach der Annahme.", leer: "Kein Glückwunsch-Anruf offen." },
  rechnung: { titel: "Anrufen: offene Rechnungen", hinweis: "Fang hier an. Oben beginnen, nach jedem Anruf das Ergebnis eintragen.", leer: "Keine Rechnung offen." },
  pruefung: { titel: "Anrufen: offene Prüfungen", hinweis: "Frag freundlich, wie weit der Kunde mit seiner Prüfung ist. Danach das Ergebnis eintragen.", leer: "Keine Prüfung offen." },
  schritt: { lesen: "Lesen", anrufen: "Anrufen", mail: "Noch einmal per E-Mail senden", eintragen: "Ergebnis eintragen", leitfaden: "Lesen: Das ist der Kunde", gruppe: "WhatsApp-Gruppe erstellen" },
  mailKnopf: { rechnung: "Rechnung noch einmal senden", pruefung: "Prüfung noch einmal senden", annahme: "Rechnung noch einmal senden" },
  mailHinweis: {
    rechnung: "Der Kunde findet die Rechnung nicht? Sag: „Warten Sie, ich schicke sie Ihnen gleich noch einmal per E-Mail.“ Dann drück diesen Knopf.",
    annahme: "Der Kunde findet die Rechnung nicht? Sag: „Warten Sie, ich schicke sie Ihnen gleich noch einmal per E-Mail.“ Dann drück diesen Knopf.",
    pruefung: "Der Kunde findet die E-Mail nicht? Sag: „Warten Sie, ich schicke sie Ihnen gleich noch einmal per E-Mail.“ Dann drück diesen Knopf.",
  },
} as const;

// ── Die Mail „Ihre Rechnung noch einmal“ (hinter dem Schalter anrufliste_rechnung_mail_an, Vorgabe aus) ─────────────
export const RECHNUNG_MAIL_SCHALTER = "anrufliste_rechnung_mail_an";
export interface RechnungMail { betreff: string; preheader: string; titel: string; absaetze: string[]; knopf: string; gruss: string; text: string }
export function rechnungNochmalMail(k: { anrede: string; name: string }, a: { rechnung: string; zweck: string; zahlungsseite: string }, absender: string): RechnungMail {
  const nach = k.name.trim().split(/\s+/).slice(-1)[0] ?? "";
  const brief = k.anrede === "Herr" && nach ? `Sehr geehrter Herr ${nach}` : k.anrede === "Frau" && nach ? `Sehr geehrte Frau ${nach}` : `Guten Tag ${k.name.trim()}`;
  const absaetze = [
    `${brief}, vielen Dank für das freundliche Telefonat. Wie besprochen erhalten Sie hier Ihre Rechnung ${a.rechnung} noch einmal als PDF im Anhang.`,
    `Den Betrag und unsere Bankverbindung finden Sie auf der Rechnung. Bitte geben Sie bei der Überweisung genau diesen Verwendungszweck an: ${a.zweck}. So ordnen wir Ihre Zahlung sofort Ihrem Auftrag zu.`,
    "Bei Fragen antworten Sie einfach auf diese E-Mail. Wir sind gern für Sie da.",
  ];
  const gruss = `Herzliche Grüße\n${absender}\nBuchhaltung · FIAON Global`;
  return {
    betreff: `Ihre Rechnung ${a.rechnung} (FIAON Global)`, preheader: "Wie besprochen: Ihre Rechnung noch einmal als PDF.", titel: "Ihre Rechnung",
    absaetze, knopf: "Zahlungsdaten ansehen", gruss, text: [...absaetze, a.zahlungsseite, gruss].join("\n\n"),
  };
}
