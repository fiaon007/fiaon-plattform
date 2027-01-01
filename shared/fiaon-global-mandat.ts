// ═══════════════════════════════════════════════════════════════════════════
// DAS GLOBAL-MANDAT — gemeinsame Bausteine für Kundenportal und Chefbüro
// (E-338, 12.10.2026)
//
// Justin: „Die Firmenkunden brauchen ein PERFEKTES Dashboard … für ihre
//          Verträge, Status zur LLC, Infomaterial, Vollmachten, Unterlagen,
//          Anfragen … UND unser Admin Dashboard braucht eine Global Seite …
//          100 % synchron … und so, dass sich das NICHT vermischt."
//
// Die Akte bleibt `fiaon_global_auftraege` (eine Zeile je Auftrag, Schlüssel
// `ref`). Hier liegen nur die Wörter und Regeln, die Portal und Chefbüro
// teilen — damit beide Seiten dasselbe sagen:
//
//   · der FAHRPLAN in Schritten (unter den Etappen 0–5 aus fiaon-global-bereich),
//   · die KATEGORIEN des Dokumententresors (aus der Dokumentart abgeleitet),
//   · BANKEN & KAPITAL (Konto, Karte, Kreditrahmen, Darlehen) mit Status,
//   · die erweiterten GESELLSCHAFTSDATEN (EIN-Nummer, Registered Agent …).
//
// Bewusst NICHT im Fahrplan: die BOI-Meldung bei FinCEN. Seit der Regel vom
// 21.03.2025 sind in den USA gegründete Gesellschaften davon befreit — ein
// Schritt dafür würde Kunden nur beunruhigen.
//
// Feste Texte hier sind Hausworte: keine Zusagen von Ergebnissen, keine
// Institutsnamen (shared/fiaon-global-wortregeln.ts gilt).
// ═══════════════════════════════════════════════════════════════════════════
import { nachSatzende } from "./fiaon-saetze-teilen";
import type { BereichSprache } from "./fiaon-global-bereich";

type Paar = { de: string; en: string };
const t = (p: Paar, s: BereichSprache) => (s === "en" ? p.en : p.de);

// ── DER FAHRPLAN ─────────────────────────────────────────────────────────────
// 22.10.2026 (Stationen-Editor): „beantragt“ dazu — eine Behörde oder ein Institut hat den Antrag und
// entscheidet in eigener Frist (ITIN, EIN, Konto). Die Datenbank kennt den Wert seit Migration 123.
export type GlobalSchrittStatus = "offen" | "in_arbeit" | "beantragt" | "erledigt" | "entfaellt";
export const GLOBAL_SCHRITT_STATUS: GlobalSchrittStatus[] = ["offen", "in_arbeit", "beantragt", "erledigt", "entfaellt"];
export const GLOBAL_SCHRITT_STATUS_TEXT: Record<GlobalSchrittStatus, Paar> = {
  offen: { de: "Offen", en: "Open" },
  in_arbeit: { de: "In Arbeit", en: "In progress" },
  beantragt: { de: "Beantragt", en: "Applied for" },
  erledigt: { de: "Erledigt", en: "Done" },
  entfaellt: { de: "Entfällt", en: "Not needed" },
};

export interface GlobalSchrittVorlage {
  schluessel: string;
  /** Zu welcher Etappe (0–5) der Schritt gehört — das Portal ordnet ihn dort ein. */
  etappe: 1 | 2 | 3 | 4;
  titel: Paar;
  /** Ein Satz für den Kunden: was dieser Schritt ist. */
  text: Paar;
  /** Wird beim Erledigen ein Wert erfasst (z. B. die EIN)? Dann steht er in den Gesellschaftsdaten. */
  feld?: keyof GlobalGesellschaftPlus;
  /** 22.10.2026: Ein Satz für die Bühne des Portals, solange diese Station die nächste offene ist („Als Nächstes“). */
  naechster?: Paar;
  /** E-544 (02.12.2026): derselbe Satz, wenn der Antrag gestellt ist (Status „beantragt“) — sonst hieß es weiter „Wir bereiten … vor“. */
  beantragt?: Paar;
  /** 27.10.2026: Nur bei Bedarf — der Kunde sieht die Station erst, wenn sie im Mandat angelegt ist (Team oder Abgleich). */
  nurBeiBedarf?: true;
  /**
   * E-544 (02.12.2026, zweite Runde): was unter der Station steht, solange sie OFFEN ist — eine Erklärung, keine Behauptung. Vorher
   * stand dort der Erledigt-Satz: „Die US-Steuerbehörde hat Ihrer Gesellschaft die Steuernummer (EIN) erteilt“ an einer offenen EIN.
   */
  offen: Paar;
  /** E-544: nie „Als Nächstes“, solange sie nur offen ist (ITIN: nur bei eigenem US-Steuergrund, E-538). */
  nieAlsNaechstes?: true;
}

export const GLOBAL_FAHRPLAN: GlobalSchrittVorlage[] = [
  { schluessel: "name", etappe: 1, titel: { de: "Name geprüft", en: "Name checked" },
    text: { de: "Der Name Ihrer Gesellschaft ist im Register des Bundesstaats geprüft.", en: "Your company name has been checked in the state register." },
    offen: { de: "Hier prüfen wir Ihren Wunschnamen im Register des Bundesstaats.", en: "This is where we check your preferred name in the state register." },
    naechster: { de: "Wir prüfen Ihren Wunschnamen im Register des Bundesstaats.", en: "We check your preferred name in the state register." } },
  { schluessel: "articles", etappe: 1, titel: { de: "Gründung eingereicht", en: "Formation filed" },
    text: { de: "Die Gründungsunterlagen Ihrer Gesellschaft sind beim Bundesstaat eingereicht.", en: "Your company's formation documents have been filed with the state." },
    offen: { de: "Hier reichen wir die Gründungsunterlagen beim Bundesstaat ein.", en: "This is where we file the formation documents with the state." },
    naechster: { de: "Wir reichen die Gründung Ihrer Gesellschaft beim Bundesstaat ein.", en: "We file your company's formation with the state." },
    beantragt: { de: "Die Gründungsunterlagen Ihrer Gesellschaft liegen beim Bundesstaat.", en: "Your company's formation documents are with the state." } },
  { schluessel: "eingetragen", etappe: 1, titel: { de: "Gesellschaft eingetragen", en: "Company registered" },
    text: { de: "Ihre Gesellschaft ist im Register eingetragen und aktiv.", en: "Your company is entered in the register and active." },
    offen: { de: "Hier trägt der Bundesstaat Ihre Gesellschaft in sein Register ein.", en: "This is where the state enters your company in its register." },
    naechster: { de: "Der Bundesstaat trägt Ihre Gesellschaft ein — wir melden uns, sobald sie aktiv ist.", en: "The state registers your company — we will let you know once it is active." }, feld: "aktenzeichen" },
  { schluessel: "agent", etappe: 1, titel: { de: "Registered Agent bestellt", en: "Registered agent appointed" },
    text: { de: "Der Registered Agent nimmt amtliche Post für Ihre Gesellschaft im Bundesstaat entgegen.", en: "The registered agent receives official mail for your company in the state." },
    offen: { de: "Der Registered Agent wird mit der Gründung bestellt und nimmt dann amtliche Post für Ihre Gesellschaft entgegen.", en: "The registered agent is appointed with the formation and then receives official mail for your company." },
    naechster: { de: "Wir bestellen den Registered Agent Ihrer Gesellschaft.", en: "We appoint your company's registered agent." }, feld: "registeredAgent" },
  { schluessel: "adresse", etappe: 1, titel: { de: "US-Adresse und Telefonnummer", en: "US address and phone number" },
    text: { de: "Ihre Gesellschaft hat eine Geschäftsadresse und eine Telefonnummer in den USA.", en: "Your company has a business address and a phone number in the US." },
    offen: { de: "Geschäftsadresse und Telefonnummer Ihrer Gesellschaft in den USA.", en: "Your company's business address and phone number in the US." },
    naechster: { de: "Wir richten US-Adresse und Telefonnummer Ihrer Gesellschaft ein.", en: "We set up your company's US address and phone number." }, feld: "usAdresse" },
  { schluessel: "ein", etappe: 1, titel: { de: "EIN der Gesellschaft", en: "Company EIN" },
    text: { de: "Die US-Steuerbehörde hat Ihrer Gesellschaft die Steuernummer (EIN) erteilt.", en: "The US tax authority has issued your company's tax number (EIN)." },
    offen: { de: "Die Steuernummer Ihrer Gesellschaft. Die US-Steuerbehörde erteilt sie auf Antrag.", en: "Your company's tax number. The US tax authority issues it on application." },
    naechster: { de: "Wir bereiten den Antrag auf die Steuernummer (EIN) Ihrer Gesellschaft vor.", en: "We prepare the application for your company's tax number (EIN)." },
    beantragt: { de: "Der Antrag auf die Steuernummer Ihrer Gesellschaft (EIN) ist gestellt.", en: "The application for your company's tax number (EIN) has been filed." }, feld: "ein" },
  { schluessel: "operating_agreement", etappe: 1, titel: { de: "Operating Agreement unterschrieben", en: "Operating agreement signed" },
    text: { de: "Der Gesellschaftsvertrag Ihrer LLC ist unterschrieben und liegt in Ihrem Tresor.", en: "Your LLC's operating agreement is signed and stored in your vault." },
    offen: { de: "Der Gesellschaftsvertrag Ihrer LLC. Er kommt zur digitalen Unterschrift in Ihren Tresor.", en: "Your LLC's company agreement. It goes to your vault for your digital signature." },
    naechster: { de: "Wir bereiten das Operating Agreement Ihrer LLC zur Unterschrift vor.", en: "We prepare your LLC's operating agreement for signature." } },
  // 27.10.2026: Eine frühere US-Gesellschaft des Kunden kann den ITIN-Antrag blockieren — dann löschen wir sie. Nur bei Bedarf;
  // legt sich selbst an, sobald die Löschungsrechnung (llc_loeschung) bezahlt ist (begleitNamenAbgleich → vorgesellschaftAbgleich).
  { schluessel: "vorgesellschaft", etappe: 1, nurBeiBedarf: true, titel: { de: "Frühere Gesellschaft gelöscht", en: "Previous company dissolved" },
    text: { de: "Ihre frühere US-Gesellschaft ist offiziell gelöscht und ihr Steuerkonto geschlossen.", en: "Your previous US company is officially dissolved and its tax account closed." },
    offen: { de: "Das Datum steht hier, sobald die Löschung Ihrer früheren US-Gesellschaft eingereicht ist.", en: "The date appears here once the dissolution of your previous US company has been filed." },
    naechster: { de: "Wir lassen Ihre frühere US-Gesellschaft löschen und ihr Steuerkonto schließen.", en: "We are dissolving your previous US company and closing its tax account." },
    beantragt: { de: "Die Löschung Ihrer früheren US-Gesellschaft ist beim Bundesstaat eingereicht.", en: "The dissolution of your previous US company has been filed with the state." }, feld: "vorGesellschaft" },
  { schluessel: "itin", nieAlsNaechstes: true, etappe: 1, titel: { de: "ITIN", en: "ITIN" },
    text: { de: "Ihre persönliche US-Steuernummer (ITIN) ist erteilt.", en: "Your personal US tax number (ITIN) has been issued." },
    offen: { de: "Die persönliche US-Steuernummer. Beantragt wird sie, sobald ein US-Steuergrund dafür vorliegt.", en: "The personal US tax number. It is applied for once there is a US tax reason for it." },
    naechster: { de: "Wir bereiten Ihre persönliche US-Steuernummer (ITIN) vor.", en: "We prepare your personal US tax number (ITIN)." },
    beantragt: { de: "Der Antrag auf Ihre persönliche US-Steuernummer (ITIN) ist gestellt.", en: "The application for your personal US tax number (ITIN) has been filed." } },
  { schluessel: "konto", etappe: 1, titel: { de: "US-Geschäftskonto", en: "US business account" },
    text: { de: "Das Geschäftskonto Ihrer Gesellschaft ist eröffnet.", en: "Your company's business account is open." },
    offen: { de: "Das Geschäftskonto Ihrer Gesellschaft: Antrag, Prüfung, Eröffnung.", en: "Your company's business account: application, review, opening." },
    naechster: { de: "Wir bereiten die Eröffnung Ihres US-Geschäftskontos vor.", en: "We prepare the opening of your US business account." },
    beantragt: { de: "Ihr Antrag auf das US-Geschäftskonto ist gestellt.", en: "Your application for the US business account has been filed." } },
  // 22.10.2026 (Stationen-Editor): nach dem Konto, vor den Karten — die Nummer im Firmenverzeichnis.
  { schluessel: "duns", etappe: 1, titel: { de: "D-U-N-S-Nummer", en: "D-U-N-S number" },
    text: { de: "Die Nummer Ihrer Gesellschaft im Firmenverzeichnis — die Grundlage für ein Firmenprofil in den USA.", en: "Your company's number in the business directory — the basis for a company profile in the US." },
    offen: { de: "Die Nummer Ihrer Gesellschaft im Firmenverzeichnis — die Grundlage für ein Firmenprofil in den USA.", en: "Your company's number in the business directory — the basis for a company profile in the US." },
    naechster: { de: "Wir tragen Ihre Gesellschaft ins Firmenverzeichnis ein (D-U-N-S).", en: "We list your company in the business directory (D-U-N-S)." },
    beantragt: { de: "Der Eintrag Ihrer Gesellschaft ins Firmenverzeichnis (D-U-N-S) ist beantragt.", en: "Your company's entry in the business directory (D-U-N-S) has been requested." }, feld: "duns" },
  { schluessel: "karte_1", etappe: 2, titel: { de: "Erste Firmenkarte", en: "First business card" },
    text: { de: "Der erste Kartenantrag Ihrer Gesellschaft ist entschieden.", en: "Your company's first card application has been decided." },
    offen: { de: "Der erste Kartenantrag Ihrer Gesellschaft.", en: "Your company's first card application." },
    naechster: { de: "Wir bereiten den ersten Kartenantrag Ihrer Gesellschaft vor.", en: "We prepare your company's first card application." },
    beantragt: { de: "Der erste Kartenantrag Ihrer Gesellschaft ist gestellt.", en: "Your company's first card application has been filed." } },
  { schluessel: "kartenleiter", etappe: 3, titel: { de: "Weitere Karten", en: "Further cards" },
    text: { de: "Die weiteren Kartenanträge Ihrer Gesellschaft sind entschieden.", en: "Your company's further card applications have been decided." },
    offen: { de: "Die weiteren Kartenanträge in abgestimmter Reihenfolge.", en: "The further card applications in a coordinated order." },
    naechster: { de: "Wir planen die nächsten Kartenanträge in abgestimmter Reihenfolge.", en: "We plan the next card applications in a coordinated order." },
    beantragt: { de: "Die weiteren Kartenanträge Ihrer Gesellschaft sind gestellt.", en: "Your company's further card applications have been filed." } },
  { schluessel: "kreditrahmen", etappe: 4, titel: { de: "Kreditrahmen und Darlehen", en: "Credit line and loan" },
    text: { de: "Die Anträge für Kreditrahmen und Darlehen sind entschieden.", en: "The applications for credit lines and loans have been decided." },
    offen: { de: "Die Anträge für Kreditrahmen und Darlehen Ihrer Gesellschaft.", en: "Your company's applications for credit lines and loans." },
    naechster: { de: "Wir bereiten die Anträge für Kreditrahmen und Darlehen vor.", en: "We prepare the applications for credit lines and loans." },
    beantragt: { de: "Der Finanzierungsantrag Ihrer Gesellschaft ist gestellt.", en: "Your company's financing application has been filed." } },
];
const SCHRITT_NACH_KEY = new Map(GLOBAL_FAHRPLAN.map((s) => [s.schluessel, s]));
/** Die Stationen, die jeder Kunde hat (ohne die „nur bei Bedarf“). */
export const GLOBAL_FAHRPLAN_BEDARF: string[] = GLOBAL_FAHRPLAN.filter((s) => s.nurBeiBedarf).map((s) => s.schluessel);
export function globalSchrittVorlage(schluessel: unknown): GlobalSchrittVorlage | null {
  return SCHRITT_NACH_KEY.get(String(schluessel ?? "")) ?? null;
}
export function globalSchrittStatus(v: unknown): GlobalSchrittStatus | null {
  const s = String(v ?? "").trim();
  return (GLOBAL_SCHRITT_STATUS as string[]).includes(s) ? (s as GlobalSchrittStatus) : null;
}
export function globalSchrittTitel(schluessel: string, s: BereichSprache = "de"): string {
  const v = SCHRITT_NACH_KEY.get(schluessel);
  return v ? t(v.titel, s) : schluessel;
}
export function globalSchrittText(schluessel: string, s: BereichSprache = "de"): string {
  const v = SCHRITT_NACH_KEY.get(schluessel);
  return v ? t(v.text, s) : "";
}
/** E-544: der Satz unter einer Station, passend zu ihrem Stand — nie „erteilt“ an einer offenen Station. Ein Hinweis des Teams geht vor. */
export function globalSchrittSatz(schluessel: string, status: unknown, s: BereichSprache = "de"): string {
  const v = SCHRITT_NACH_KEY.get(schluessel);
  if (!v) return "";
  const st = globalSchrittStatus(status) ?? "offen";
  if (st === "erledigt") return t(v.text, s);
  if (st === "beantragt") return t(v.beantragt ?? v.naechster ?? v.offen, s);
  if (st === "in_arbeit") return t(v.naechster ?? v.offen, s);
  return t(v.offen, s);
}
/**
 * E-544 (02.12.2026, Beschwerde eines Kunden): Die EINE Station, von der das Portal spricht („Gerade“ und „Ihr Weg“).
 * Zuerst die Station, an der wirklich gearbeitet wird (in_arbeit/beantragt), sonst die erste offene (laeuft: false → „als
 * Nächstes“, nie „läuft“; die ITIN nie, solange sie nur offen ist). Stationen „nur bei Bedarf“ (frühere Gesellschaft löschen) gibt es nur, wenn sie in der Liste stehen —
 * vorher zählte eine fehlende als „offen“, und Kunden ohne frühere Gesellschaft lasen „Wir lassen Ihre frühere
 * US-Gesellschaft löschen“. Alles erledigt → null.
 */
export function globalJetztStation(schritte: ReadonlyArray<{ schluessel?: unknown; status?: unknown }>): { vorlage: GlobalSchrittVorlage; status: GlobalSchrittStatus; laeuft: boolean } | null {
  // Nur Stationen aus der Liste zählen: Der Server schickt jede Station, die für diesen Kunden gilt (fehlt sie, gilt sie nicht).
  const stand = new Map(schritte.map((x) => [String(x.schluessel ?? ""), globalSchrittStatus(x.status) ?? "offen"]));
  const offen = GLOBAL_FAHRPLAN.filter((v) => stand.has(v.schluessel))
    .map((vorlage) => ({ vorlage, status: stand.get(vorlage.schluessel) as GlobalSchrittStatus }))
    .filter((x) => x.status !== "erledigt" && x.status !== "entfaellt");
  const x = offen.find((y) => y.status === "in_arbeit" || y.status === "beantragt") ?? offen.find((y) => !y.vorlage.nieAlsNaechstes);
  return x ? { ...x, laeuft: x.status === "in_arbeit" || x.status === "beantragt" } : null;
}
/** Der erste Satz eines Hinweises — „30. November“ ist kein Satzende. Zu lang oder leer → "". */
export function globalErsterSatz(text: unknown, max = 170): string {
  const x = String(text ?? "").replace(/\s+/g, " ").trim();
  const satz = nachSatzende(x)[0] ?? "";
  return satz.length > 0 && satz.length <= max ? satz : "";
}
/**
 * „Gerade“ auf der Bühne des Portals, wenn das Team keinen eigenen nächsten Schritt eingetragen hat: läuft eine Station, ihr Hinweis
 * (erster Satz) oder ihr Satz für den Status; läuft keine, die nächste offene als „Als Nächstes: …“. Alles erledigt → null.
 */
export function globalNaechsterSchritt(schritte: ReadonlyArray<{ schluessel?: unknown; status?: unknown; hinweis?: unknown }>, s: BereichSprache = "de"): string | null {
  const j = globalJetztStation(schritte);
  if (!j) return null;
  const satz = (j.status === "beantragt" ? j.vorlage.beantragt : undefined) ?? j.vorlage.naechster;
  if (!j.laeuft) return satz ? `${s === "en" ? "Next" : "Als Nächstes"}: ${t(satz, s)}` : null;
  const hinweis = globalErsterSatz(schritte.find((x) => String(x.schluessel ?? "") === j.vorlage.schluessel)?.hinweis);
  return hinweis || (satz ? t(satz, s) : null);
}

// ── DIE GESELLSCHAFT, ERWEITERT ──────────────────────────────────────────────
// Neben `gesellschaft` (Name, Form, Bundesstaat, gegründet, EIN ja/nein, ITIN)
// stehen in `fiaon_global_auftraege.gesellschaft_plus` die Angaben, die ein
// Kunde nachschlagen will: die Nummern und Adressen seiner Gesellschaft.
export interface GlobalGesellschaftPlus {
  /** Document Number / File Number im Register des Bundesstaats (Florida: z. B. L26000123456). */
  aktenzeichen?: string | null;
  /** EIN im Format 12-3456789. */
  ein?: string | null;
  registeredAgent?: string | null;
  usAdresse?: string | null;
  usTelefon?: string | null;
  /** Freier Satz für den Kunden, z. B. „Annual Report bis 1. Mai fällig“. */
  hinweis?: string | null;
  // ── E-606 (19.12.2026): die englische Tätigkeitsbeschreibung für Konto- und Kartenanträge (schreibt die KI, nie ein Mensch) ──
  /** Business description, englisch, 80–300 Zeichen (server/lib/fiaon-global-konto-mail.ts). Nur Team und Konto-Mail — nie im Portal. */
  taetigkeitEn?: string | null;
  /** Woher der Satz kommt: „ki“ oder „vorlage“ (feste Vorlage, wenn die KI pausiert/gebremst/ungültig war). */
  taetigkeitEnQuelle?: string | null;
  /** Wann erzeugt (ISO-Zeitpunkt). */
  taetigkeitEnAm?: string | null;
  // ── Stationen-Editor (22.10.2026) — alles optional, alte Akten bleiben lesbar ──
  /** Datum des Bestätigungsschreibens der IRS zur EIN (CP 575), YYYY-MM-DD. */
  einBriefAm?: string | null;
  /** Anschrift des Registered Agent — NUR die Adresse; der Name des Anbieters steht nie beim Kunden. */
  agentAdresse?: string | null;
  /** Kontaktperson der Gesellschaft im Bundesstaat (Name). */
  kontaktperson?: string | null;
  /** Private US-Adresse des Kunden (mehrzeilig). */
  privatAdresse?: string | null;
  /** ITIN — NUR verschlüsselt (encryptSecret, v1:…). Geht nie an den Kunden oder in eine Liste. */
  itinEnc?: string | null;
  /** Die letzten vier Ziffern der ITIN — für die Maske •••-••-1234 ohne Entschlüsseln. */
  itinEnde?: string | null;
  /** Datum des IRS-Bescheids zur ITIN (CP 565), YYYY-MM-DD. */
  itinBescheidAm?: string | null;
  /** D-U-N-S-Nummer, neun Ziffern, geschrieben 12-345-6789. */
  duns?: string | null;
  /** Institut des Geschäftskontos — NUR intern (der Kunde sieht seine Bank unter `kontoBank`). */
  kontoInstitut?: string | null;
  /** Tag der Kontoeröffnung, YYYY-MM-DD. */
  kontoEroeffnetAm?: string | null;
  // ── E-553 (08.12.2026): die US-Bankverbindung der Gesellschaft — sieht der Kunde in „Banken & Kapital“ ──
  /** Kontoinhaber (in der Regel die Gesellschaft). */
  kontoInhaber?: string | null;
  /** Anschrift des Kontoinhabers, wie bei der Bank hinterlegt (mehrzeilig) — für Überweisungen aus dem Ausland. */
  kontoInhaberAdresse?: string | null;
  /** Die Bank des Kunden (kein Anbieter-Name im Sinne der Wand — es ist seine eigene Bank). */
  kontoBank?: string | null;
  /** Kontonummer — NUR verschlüsselt (encryptSecret, v1:…). Geht nie an den Kunden oder in eine Liste. */
  kontoNummerEnc?: string | null;
  /** Das Ende der Kontonummer (bis zu vier Ziffern, nie mehr als die Hälfte) — für die Maske •••• 1234 ohne Entschlüsseln. */
  kontoNummerEnde?: string | null;
  /** ACH-Routing-Nummer, neun Ziffern (ABA-Prüfsumme). */
  kontoAchRouting?: string | null;
  /** Wire-Routing-Nummer (Fedwire), neun Ziffern (ABA-Prüfsumme). */
  kontoWireRouting?: string | null;
  /** SWIFT/BIC, 8 oder 11 Zeichen. */
  kontoSwift?: string | null;
  /** Kontotyp: „checking“ oder „savings“ (STATION_KONTOARTEN; gezeigt je Sprache). */
  kontoArt?: string | null;
  /** Währung, z. B. USD. */
  kontoWaehrung?: string | null;
  /** Anschrift der Bank (mehrzeilig). */
  kontoBankAdresse?: string | null;
  /** 27.10.2026: frühere US-Gesellschaft, die gelöscht wird (Name · Bundesstaat · Nummer), eine Zeile. */
  vorGesellschaft?: string | null;
}
export const GLOBAL_GESELLSCHAFT_PLUS_FELDER: { feld: keyof GlobalGesellschaftPlus; titel: Paar; max: number }[] = [
  { feld: "aktenzeichen", titel: { de: "Registernummer (Document Number)", en: "Register number (document number)" }, max: 40 },
  { feld: "ein", titel: { de: "EIN (US-Steuernummer der Gesellschaft)", en: "EIN (company tax number)" }, max: 12 },
  { feld: "registeredAgent", titel: { de: "Registered Agent", en: "Registered agent" }, max: 200 },
  { feld: "usAdresse", titel: { de: "US-Geschäftsadresse", en: "US business address" }, max: 300 },
  { feld: "usTelefon", titel: { de: "US-Telefonnummer", en: "US phone number" }, max: 40 },
  { feld: "hinweis", titel: { de: "Hinweis für den Kunden", en: "Note for the client" }, max: 400 },
  // E-606: nur die Konto-Mail schreibt diese drei (globalGesellschaftPlusSetzen ändert nur, was mitgeschickt wird).
  { feld: "taetigkeitEn", titel: { de: "Tätigkeit (englisch, für Konto und Karte)", en: "Business description" }, max: 300 },
  { feld: "taetigkeitEnQuelle", titel: { de: "Tätigkeit englisch — Quelle", en: "Business description — source" }, max: 12 },
  { feld: "taetigkeitEnAm", titel: { de: "Tätigkeit englisch — erzeugt am", en: "Business description — created" }, max: 40 },
];
/** EIN: neun Ziffern, geschrieben 12-3456789. Alles andere → null (Fehler beim Speichern). */
export function globalEinFormat(roh: unknown): string | null {
  const z = String(roh ?? "").replace(/\D/g, "");
  return z.length === 9 ? `${z.slice(0, 2)}-${z.slice(2)}` : null;
}

// ── DER TRESOR: KATEGORIEN ───────────────────────────────────────────────────
// Die Kategorie folgt aus der Dokumentart — so bleibt jede bestehende Datei
// richtig einsortiert, ohne dass jemand nachträglich etwas ändern muss.
export type GlobalTresorKategorie =
  | "vertrag" | "vollmacht" | "gesellschaft" | "identitaet" | "unternehmen" | "bank" | "kapital" | "steuern" | "post" | "info" | "sonstiges";
export const GLOBAL_TRESOR: { kategorie: GlobalTresorKategorie; titel: Paar; text: Paar }[] = [
  { kategorie: "vertrag", titel: { de: "Vertrag und Rechnungen", en: "Contract and invoices" }, text: { de: "Ihr Auftrag, Anlagen, Rechnungen und Nachweise.", en: "Your order, annexes, invoices and supporting documents." } },
  { kategorie: "vollmacht", titel: { de: "Vollmachten und Unterschriften", en: "Powers of attorney and signatures" }, text: { de: "Was Sie unterschreiben — und was Sie unterschrieben haben.", en: "What you sign — and what you have signed." } },
  { kategorie: "gesellschaft", titel: { de: "Ihre US-Gesellschaft", en: "Your US company" }, text: { de: "Gründungsurkunde, EIN-Bestätigung, Operating Agreement.", en: "Formation certificate, EIN letter, operating agreement." } },
  { kategorie: "bank", titel: { de: "Bank und Konto", en: "Bank and account" }, text: { de: "Kontoauszüge, Kontounterlagen und Verträge mit Banken.", en: "Bank statements, account documents and bank agreements." } },
  { kategorie: "kapital", titel: { de: "Karten und Kapital", en: "Cards and capital" }, text: { de: "Kartenanträge, Zusagen, Einkommensnachweise, Kredit- und Finanzierungsverträge.", en: "Card applications, approvals, proofs of income, credit and financing agreements." } },
  { kategorie: "steuern", titel: { de: "Steuern und Pflichten", en: "Tax and compliance" }, text: { de: "Steuererklärungen, Bescheide, Jahresberichte.", en: "Tax returns, notices, annual reports." } },
  { kategorie: "post", titel: { de: "Eingegangene Post", en: "Incoming mail" }, text: { de: "Zustellungen und Behördenpost — in der Regel innerhalb eines Tages eingescannt; dazu fünf weitere Geschäftsbriefe je Jahr.", en: "Service of process and official mail — usually scanned within one day; five further business letters a year as well." } },
  { kategorie: "identitaet", titel: { de: "Ihre Nachweise", en: "Your identification" }, text: { de: "Reisepass, Personalausweis und Adressnachweis.", en: "Passport, identity card and proof of address." } },
  { kategorie: "unternehmen", titel: { de: "Ihr Unternehmen", en: "Your business" }, text: { de: "Registerauszug, Gesellschafterliste, Beschreibung der Tätigkeit.", en: "Register extract, shareholder list, business description." } },
  { kategorie: "info", titel: { de: "Infomaterial", en: "Information" }, text: { de: "Leitfäden und Erklärungen für Ihre Gesellschaft.", en: "Guides and explanations for your company." } },
  { kategorie: "sonstiges", titel: { de: "Weitere Dokumente", en: "Other documents" }, text: { de: "Alles, was in keine andere Mappe passt.", en: "Everything that fits no other folder." } },
];
const KATEGORIE_NACH_ART: Record<string, GlobalTresorKategorie> = {
  reisepass: "identitaet", adressnachweis: "identitaet", personalausweis: "identitaet",
  registerauszug: "unternehmen", gesellschafterliste: "unternehmen", namenswunsch: "unternehmen", taetigkeitsbeschreibung: "unternehmen",
  gruendungsurkunde: "gesellschaft", ein_brief: "gesellschaft", operating_agreement: "gesellschaft", itin_bescheid: "gesellschaft",
  bank_unterlage: "bank", bank_vertrag: "bank", kontoauszug: "bank",
  vollmacht: "vollmacht", weisung: "vollmacht",
  kapital_vertrag: "kapital", karten_unterlage: "kapital", einkommensnachweis: "kapital",
  steuer: "steuern", jahresbericht: "steuern",
  post: "post", info: "info", sonstiges: "sonstiges",
};
export function globalTresorKategorie(art: unknown): GlobalTresorKategorie {
  return KATEGORIE_NACH_ART[String(art ?? "")] ?? "sonstiges";
}
export function globalTresorTitel(k: GlobalTresorKategorie, s: BereichSprache = "de"): string {
  const e = GLOBAL_TRESOR.find((x) => x.kategorie === k);
  return e ? t(e.titel, s) : k;
}

// Die Arten selbst stehen in GLOBAL_DOKUMENTARTEN (shared/fiaon-global-bereich.ts) — eine Liste für Office, Chefbüro und Portal.

// ── BANKEN & KAPITAL ─────────────────────────────────────────────────────────
export type GlobalKapitalArt = "konto" | "karte" | "kreditrahmen" | "darlehen" | "sonstiges";
export const GLOBAL_KAPITAL_ARTEN: { art: GlobalKapitalArt; titel: Paar }[] = [
  { art: "konto", titel: { de: "Geschäftskonto", en: "Business account" } },
  { art: "karte", titel: { de: "Firmenkarte", en: "Business card" } },
  { art: "kreditrahmen", titel: { de: "Kreditrahmen", en: "Credit line" } },
  { art: "darlehen", titel: { de: "Darlehen", en: "Loan" } },
  { art: "sonstiges", titel: { de: "Sonstige Finanzierung", en: "Other financing" } },
];
export type GlobalKapitalStatus = "vorbereitung" | "beantragt" | "in_pruefung" | "zugesagt" | "aktiv" | "abgelehnt" | "beendet";
export const GLOBAL_KAPITAL_STATUS: { status: GlobalKapitalStatus; titel: Paar; ton: "leise" | "blau" | "gruen" | "rot" }[] = [
  { status: "vorbereitung", titel: { de: "In Vorbereitung", en: "Being prepared" }, ton: "leise" },
  { status: "beantragt", titel: { de: "Beantragt", en: "Applied for" }, ton: "blau" },
  { status: "in_pruefung", titel: { de: "In Prüfung", en: "Under review" }, ton: "blau" },
  { status: "zugesagt", titel: { de: "Zugesagt", en: "Approved" }, ton: "gruen" },
  { status: "aktiv", titel: { de: "Aktiv", en: "Active" }, ton: "gruen" },
  { status: "abgelehnt", titel: { de: "Abgelehnt", en: "Declined" }, ton: "rot" },
  { status: "beendet", titel: { de: "Beendet", en: "Closed" }, ton: "leise" },
];
export function globalKapitalArt(v: unknown): GlobalKapitalArt | null {
  const s = String(v ?? "");
  return GLOBAL_KAPITAL_ARTEN.some((a) => a.art === s) ? (s as GlobalKapitalArt) : null;
}
export function globalKapitalStatus(v: unknown): GlobalKapitalStatus | null {
  const s = String(v ?? "");
  return GLOBAL_KAPITAL_STATUS.some((a) => a.status === s) ? (s as GlobalKapitalStatus) : null;
}
export function globalKapitalArtTitel(a: string, s: BereichSprache = "de"): string {
  const e = GLOBAL_KAPITAL_ARTEN.find((x) => x.art === a);
  return e ? t(e.titel, s) : a;
}
export function globalKapitalStatusTitel(st: string, s: BereichSprache = "de"): string {
  const e = GLOBAL_KAPITAL_STATUS.find((x) => x.status === st);
  return e ? t(e.titel, s) : st;
}
/** Zählt für „zugesagter Rahmen“: zugesagt oder aktiv, Art Karte/Kreditrahmen/Darlehen. */
export function globalKapitalZaehlt(art: string, status: string): boolean {
  return (status === "zugesagt" || status === "aktiv") && (art === "karte" || art === "kreditrahmen" || art === "darlehen");
}

/** Betrag in US-Cent → „$ 25.000“ (de) / „$25,000“ (en). */
export function globalUsd(cents: number | null | undefined, s: BereichSprache = "de"): string {
  const n = Math.round(Number(cents || 0) / 100);
  return s === "en" ? `$${n.toLocaleString("en-GB")}` : `$ ${n.toLocaleString("de-DE")}`;
}

// ── DER NAME EINES ANGEBOTS-KUNDEN (22.10.2026) ──────────────────────────────
// Die Angebote speichern `kunde` je Art verschieden: Individual-/Begleitangebot mit vorname/nachname, Firmen- und
// Kapitalangebot mit `firma: { name, marke }` und `vertretung: { anrede, vorname, nachname }`, die Kooperation mit
// `firma` als Text — und ältere Zeilen als doppelt kodierten JSON-Text. Die Leiste „Angebote in Arbeit“ schrieb
// String(k.firma) und zeigte „[object Object]“. Hier die EINE Auflösung: Person (Name) und Firma (Text).
export function globalAngebotKundeAnzeige(roh: unknown): { name: string; firma: string | null } {
  let k: unknown = roh;
  for (let i = 0; i < 2 && typeof k === "string"; i++) { try { k = JSON.parse(k); } catch { break; } }
  const o = k && typeof k === "object" ? (k as Record<string, any>) : {};
  const text = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v).replace(/\s+/g, " ").trim() : "");
  const v = o.vertretung && typeof o.vertretung === "object" ? o.vertretung : null;
  const person = [v?.vorname ?? o.vorname, v?.nachname ?? o.nachname].map(text).filter(Boolean).join(" ") || text(o.name);
  const firma = o.firma && typeof o.firma === "object" ? text(o.firma.name) || text(o.firma.marke) : text(o.firma);
  return { name: person || firma || "—", firma: firma || null };
}
