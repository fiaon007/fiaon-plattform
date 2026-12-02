// ═══════════════════════════════════════════════════════════════════════════
// PORTAL-WACHE (E-544, 02.12.2026) — sagt das Kundenportal die Wahrheit?
//
// Anlass: Ein Kunde las im Portal, wir löschten seine „frühere US-Gesellschaft“ (die er nie hatte), und „Ihre persönliche
// Steuernummer — läuft“, obwohl nichts lief. Diese Datei ist REIN (keine Datenbank, „heute“ als Parameter) und nennt die
// Widersprüche EINER Akte in Sätzen für das Team. Der Server (server/lib/fiaon-global-portal-wache.ts) liest die Akten alle
// sechs Stunden und legt je Akte höchstens EINE Aufgabe an; stimmt alles wieder, schließt er sie selbst.
// Kein Kundentext: Was hier steht, liest nur das Team. Jeder Satz nennt ein DATUM, nie „seit x Tagen“ — sonst wäre derselbe Befund
// jeden Tag ein neuer Text und damit jeden Tag eine neue Meldung.
// ═══════════════════════════════════════════════════════════════════════════
import { GLOBAL_FAHRPLAN, globalJetztStation, globalSchrittTitel } from "./fiaon-global-mandat";
import { istHeimatMeldungSatz } from "./fiaon-global-bereich";

export interface PortalWacheAkte {
  ref: string;
  status: string;
  gestartetAm?: string | null;
  /** Übernahme einer bestehenden Gesellschaft (Angebot mit „bestand“) — keine Neugründung. */
  bestand?: boolean;
  gesellschaft?: { name?: string | null; gegruendetAm?: string | null } | null;
  plus?: { ein?: string | null; aktenzeichen?: string | null; usTelefon?: string | null; usAdresse?: string | null; vorGesellschaft?: string | null } | null;
  schritte: { schluessel: string; status: string; hinweis?: string | null; datum?: string | null; beantragtAm?: string | null; geaendertAm?: string | null }[];
  nachrichten?: { von: string; am: string; gelesenKunde?: string | null; gelesenFiaon?: string | null }[];
  dokumente?: { id?: number; pflichtKey?: string | null; gefordert?: boolean; unterschriebenAm?: string | null; titel?: string | null }[];
  /** Der eigene Satz des Teams unter „Gerade“ (Feld „nächster Schritt“) mit seiner Frist. */
  naechster?: { text?: string | null; bis?: string | null } | null;
  /** Steht beim Kunden ein Ansprechpartner? (undefined = nicht geprüft) */
  ansprechpartner?: boolean;
}

/** Sätze, die an einer erledigten Station falsch sind: Aufforderungen und Zukunft. */
export const PORTAL_WACHE_ALT_HINWEIS = /\bbitte\b|liegt[^.]{0,60}bereit|nächste Schritt ist die Einreichung|unterschreib|reichen wir|weitergegeben|stoßen wir|bereiten wir|trägt Ihre Gesellschaft ein|zur Einreichung/i;
const MONATE = ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"];
/** „bis/spätestens … 4. Dezember [2026]“ oder „04.12.2026“ — der versprochene Tag als ISO; ohne Jahr das Jahr von heute. */
export function versprochenerTag(text: string | null | undefined, heute: string): string | null {
  const x = String(text ?? "");
  const m = /(?:\bbis\b|\bspätestens\b)[^.!?]{0,40}?\b(\d{1,2})\.\s?(?:(\d{1,2})\.(\d{4})|([A-Za-zäÄ]{3,9})(?:\s+(\d{4}))?)/i.exec(x);
  if (!m) return null;
  const monat = m[2] ? Number(m[2]) : MONATE.indexOf(m[4].toLowerCase()) + 1;
  if (monat < 1 || monat > 12) return null;
  return `${m[3] ?? m[5] ?? heute.slice(0, 4)}-${String(monat).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
}
const tagDe = (iso: string | null | undefined): string => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : "?"; };
const tageSeit = (iso: string | null | undefined, heute: string): number | null => {
  const t = iso ? Date.parse(`${String(iso).slice(0, 10)}T12:00:00Z`) : NaN;
  return Number.isFinite(t) ? Math.round((Date.parse(`${heute}T12:00:00Z`) - t) / 864e5) : null;
};

export function portalWidersprueche(a: PortalWacheAkte, heute: string): string[] {
  const aus: string[] = [];
  if (!["bezahlt", "gestartet"].includes(a.status)) return aus;
  const stand = new Map(a.schritte.map((s) => [s.schluessel, s]));
  const st = (k: string) => stand.get(k)?.status ?? "offen";
  const titel = (k: string) => globalSchrittTitel(k, "de");
  const fertig = (k: string) => ["erledigt", "entfaellt"].includes(st(k));
  if (stand.has("vorgesellschaft") && st("vorgesellschaft") !== "entfaellt" && !a.plus?.vorGesellschaft) aus.push("„Frühere Gesellschaft“ ist angelegt, aber es ist keine frühere Gesellschaft eingetragen.");
  if (a.plus?.ein && !fertig("ein")) aus.push(`Die EIN ist eingetragen, die Station steht aber auf „${st("ein")}“.`);
  if (!a.plus?.ein && st("ein") === "erledigt") aus.push("Die Station EIN ist erledigt, aber es ist keine EIN eingetragen.");
  if ((a.plus?.aktenzeichen || a.gesellschaft?.gegruendetAm) && !fertig("eingetragen")) aus.push(`Registernummer oder Gründungstag sind da, „${titel("eingetragen")}“ steht aber auf „${st("eingetragen")}“.`);
  if (st("eingetragen") === "erledigt" && !a.plus?.aktenzeichen && !a.bestand) aus.push(`„${titel("eingetragen")}“ ist erledigt, die Registernummer fehlt.`);
  if (a.bestand && ["articles", "eingetragen"].some((k) => !fertig(k))) aus.push("Übernahme einer bestehenden Gesellschaft: „Gründung eingereicht“ und „Gesellschaft eingetragen“ müssen erledigt sein oder entfallen — sonst liest der Kunde „Wir reichen die Gründung ein“.");
  for (const s of a.schritte) if (s.status === "erledigt" && s.hinweis && PORTAL_WACHE_ALT_HINWEIS.test(s.hinweis)) aus.push(`Alter Hinweis an der erledigten Station „${titel(s.schluessel)}“: „${s.hinweis.replace(/\s+/g, " ").slice(0, 90)}…“`);
  for (const s of a.schritte) {
    const t = ["in_arbeit", "beantragt"].includes(s.status) ? tageSeit(s.geaendertAm, heute) : null;
    if (t != null && t > (s.status === "beantragt" ? 60 : 21)) aus.push(`„${titel(s.schluessel)}“ steht seit dem ${tagDe(s.geaendertAm)} unverändert auf „${s.status}“ — stimmt das noch? Wenn ja: frischen Hinweis mit Datum eintragen.`);
  }
  for (const s of a.schritte) if (s.status === "beantragt" && !s.beantragtAm) aus.push(`„${titel(s.schluessel)}“ steht auf „beantragt“, der Tag der Einreichung fehlt.`);
  if (a.plus?.usTelefon && a.plus?.usAdresse && !fertig("adresse")) aus.push(`US-Nummer und US-Adresse sind eingetragen, „${titel("adresse")}“ steht aber auf „${st("adresse")}“.`);
  // Ein versprochener Tag, der vorbei ist — im Hinweis einer offenen Station oder im eigenen Satz unter „Gerade“.
  for (const s of a.schritte) { const v = s.status === "erledigt" || s.status === "entfaellt" ? null : versprochenerTag(s.hinweis, heute); if (v && v < heute) aus.push(`Der Hinweis an „${titel(s.schluessel)}“ nennt den ${tagDe(v)} — der ist vorbei.`); }
  const eigen = a.naechster?.text ? (a.naechster.bis || versprochenerTag(a.naechster.text, heute)) : null;
  if (eigen && String(eigen).slice(0, 10) < heute) aus.push(`Der eigene Satz unter „Gerade“ nennt den ${tagDe(String(eigen))} — der ist vorbei.`);
  if (a.ansprechpartner === false) aus.push("Kein Ansprechpartner eingetragen — der Kunde sieht keinen Namen.");
  const bedarf = new Set(GLOBAL_FAHRPLAN.filter((v) => v.nurBeiBedarf).map((v) => v.schluessel));
  const liste = GLOBAL_FAHRPLAN.filter((v) => !bedarf.has(v.schluessel) || stand.has(v.schluessel)).map((v) => ({ schluessel: v.schluessel, status: st(v.schluessel) }));
  const jetzt = globalJetztStation(liste);
  const gestartet = tageSeit(a.gestartetAm, heute);
  // Ein eigener Satz des Teams unter „Gerade“ (nicht der Finanzamt-Hinweis) geht vor — dann liest der Kunde kein „Als Nächstes“.
  const eigenerSatz = !!a.naechster?.text && !istHeimatMeldungSatz(a.naechster.text);
  if (jetzt && !jetzt.laeuft && !eigenerSatz && (gestartet ?? 0) > 2) aus.push(`Keine Station läuft — der Kunde liest „Als Nächstes: ${titel(jetzt.vorlage.schluessel)}“. Daran arbeitet laut Portal niemand. Bitte wirklich beginnen (zum Beispiel: Gründung bestellen) und erst dann „in Arbeit“ setzen — nie nur den Stand ändern.`);
  // Gespeichert wird +1XXXXXXXXXX, das Portal zeigt sie lesbar (stationTelefonText) — gemeldet wird nur eine unvollständige Nummer.
  if (a.plus?.usTelefon && !/^1\d{10}$/.test(a.plus.usTelefon.replace(/\D/g, ""))) aus.push(`US-Telefonnummer unvollständig: ${a.plus.usTelefon}`);
  const doks = a.dokumente ?? [];
  if (doks.some((d) => d.pflichtKey === "us_operating_agreement" && d.gefordert && d.unterschriebenAm) && !fertig("operating_agreement")) aus.push("Das Operating Agreement ist unterschrieben, die Station ist noch offen.");
  if (doks.some((d) => d.pflichtKey === "irs_ss4" && d.gefordert && d.unterschriebenAm) && ["offen", "in_arbeit"].includes(st("ein"))) aus.push("Das Formular SS-4 ist unterschrieben zurück, die Station EIN steht aber noch auf „zur Unterschrift“.");
  for (const d of doks) if (d.unterschriebenAm && /unterschreiben\b/i.test(d.titel ?? "")) aus.push(`Dokument #${d.id ?? "?"} ist unterschrieben, sein Titel fordert noch dazu auf: „${String(d.titel).slice(0, 80)}“`);
  // Ob der KUNDE eine Antwort gelesen hat, kann das Team nicht lösen — das ist keine Aufgabe. Eine Kundennachricht, die niemand ansah, schon.
  for (const n of a.nachrichten ?? []) if (n.von === "kunde" && !n.gelesenFiaon && (tageSeit(n.am, heute) ?? 0) > 1) aus.push(`Die Nachricht des Kunden vom ${tagDe(n.am)} ist noch nicht als gesehen markiert.`);
  return aus;
}
