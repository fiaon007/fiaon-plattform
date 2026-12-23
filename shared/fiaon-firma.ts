// ═══════════════════════════════════════════════════════════════════════════
// DER VERTRAGSPARTNER — FIAON LTD (18.09.2026, E-188)
//
// Name, Sitz und Registernummer standen bisher nur im Server (fiaon-invoice.ts,
// FIAON_ENTITY). Seit die Seite /business den Vertragspartner zeigt — so, wie
// eine Bank oder Kanzlei ihn im Kopf jeder Seite nennt —, braucht ihn auch die
// Oberfläche. Eine Quelle: Rechnung, Vertrag und Seite lesen von hier.
// ═══════════════════════════════════════════════════════════════════════════

export const FIAON_FIRMA = {
  name: "FIAON LTD",
  strasse: "128 City Road",
  ortZeile: "London, EC1V 2NX",
  land: "United Kingdom",
  companyNo: "17318250",
  register: "Companies House (England and Wales)",
  director: "Justin Schwarzott",
  email: "support@fiaon.com",
  // 19.09.2026: Die Support-Nummer stand nur in shared/fiaon-wissen.ts (SUPPORT) — seitdem sie in die
  // Widerrufsbelehrung gehört (Pflichtangabe seit 2022) und die Business-Welt sie zeigt, steht sie hier.
  telefon: "+41 44 244 93 01",
  telefonTel: "+41442449301",
  // E-585 (18.12.2026): Die +41-Nummer oben ist seit 02.11. TOT und steht nur noch, wo angenommene Verträge
  // wortgleich bleiben müssen. Überall sonst gilt die Hotline — die erste aus FIAON_HOTLINES.
  hotline: "+49 89 41434379",
  hotlineTel: "+498941434379",
} as const;

// ═══════════════════════════════════════════════════════════════════════════
// DIE FIAON-HOTLINES (E-585 Nachtrag 5, 18.12.2026)
//
// Justin: „Auf JEDER Seite, wo eine Nummer steht, muss die neue Nummer stehen — so viele Nummern wie möglich,
// nur eine Nummer ist blöd.“ Jede Nummer hier ist eine echte FIAON-Hotline bei Twilio (Ansage, Sprachwahl
// 1 Deutsch / 2 English, Warteschleife, Team, Mailbox). Eine neue Nummer = eine Zeile hier + Twilio-Nummer
// auf /api/fiaon/telefon/eingehend zeigen lassen (Notfall-Weg + Status-Rückmeldung wie bei der 089).
// Reihenfolge = Anzeige-Reihenfolge; die erste ist die Hauptnummer.
// ═══════════════════════════════════════════════════════════════════════════
export interface FiaonHotline {
  /** ISO-Land der Nummer. */
  land: string;
  /** Land zum Anzeigen. */
  landDe: string;
  landEn: string;
  /** Zum Lesen (mit Leerzeichen). */
  anzeige: string;
  /** Für tel:-Links (E.164). */
  tel: string;
}

export const FIAON_HOTLINES: readonly FiaonHotline[] = [
  { land: "DE", landDe: "Deutschland", landEn: "Germany", anzeige: "+49 89 41434379", tel: "+498941434379" },
  // 18.12.2026 20:55: London gekauft (Justins Ja, 1,15 $/Monat), nachdem Twilio den Firmennachweis der FIAON LTD
  // freigegeben hat — die Nummer am Sitz der Gesellschaft. Englische Ansage, Sprachwahl wie alle anderen.
  { land: "GB", landDe: "UK · London", landEn: "UK · London", anzeige: "+44 20 4538 2727", tel: "+442045382727" },
  // 18.12.2026: Miami gekauft (Justins Ja, 1,15 $/Monat) — passt zu den Florida-Gesellschaften; erste US-Nummer (SS-4, Absender USA).
  { land: "US", landDe: "USA · Miami", landEn: "USA · Miami", anzeige: "+1 786 422 5549", tel: "+17864225549" },
  { land: "US", landDe: "USA · Kalifornien", landEn: "USA · California", anzeige: "+1 951 618 2692", tel: "+19516182692" },
] as const;

/** Alle Hotlines als eine Zeile: „+49 89 41434379 (Deutschland) · +1 951 618 2692 (USA)“. */
export function hotlinesText(sprache: "de" | "en" = "de", trenner = " · "): string {
  return FIAON_HOTLINES.map((h) => `${h.anzeige} (${sprache === "en" ? h.landEn : h.landDe})`).join(trenner);
}

/** Alle Hotlines im Satz: „+49 89 41434379 (Deutschland) oder +1 951 618 2692 (USA)“ — bei drei und mehr mit Kommas. */
export function hotlinesSatz(sprache: "de" | "en" = "de"): string {
  const teile = FIAON_HOTLINES.map((h) => `${h.anzeige} (${sprache === "en" ? h.landEn : h.landDe})`);
  const oder = sprache === "en" ? " or " : " oder ";
  return teile.length <= 1 ? (teile[0] ?? "") : `${teile.slice(0, -1).join(", ")}${oder}${teile[teile.length - 1]}`;
}

/** Nur die Nummern: „+49 89 41434379 · +1 951 618 2692“ — für knappe Stellen (Signatur, Brief). */
export function hotlinesNummern(trenner = " · "): string {
  return FIAON_HOTLINES.map((h) => h.anzeige).join(trenner);
}

/** Die Hotline eines Landes (z. B. "US" für das SS-4 der IRS), sonst die Hauptnummer. */
export function hotlineFuer(land: string): FiaonHotline {
  return FIAON_HOTLINES.find((h) => h.land === land) ?? FIAON_HOTLINES[0];
}

// ═══════════════════════════════════════════════════════════════════════════
// E-585 NACHTRAG 8 (18.12.2026): DIE HOTLINES EINER VERTRAGSFASSUNG — FESTGESCHRIEBEN
// Verträge, die nach der Annahme aus der Vorlage neu erzeugt werden (Kapital C), müssen wortgleich bleiben — auch
// wenn später eine Nummer dazukommt oder wegfällt. Darum liest ein Vertrag NIE FIAON_HOTLINES live, sondern den
// Stand seiner Fassung (bewusst ausgeschrieben, keine Verweise). Stand 2026-12-18 = mit London: als London gekauft
// war (20:55), hatte noch niemand eine Fassung mit Hotline-Liste angenommen (Produktion lesend geprüft).
// Eine neue Nummer kommt erst mit einer neuen Vertragsfassung in den Vertrag.
// ═══════════════════════════════════════════════════════════════════════════
export const VERTRAG_HOTLINES = {
  "2026-12-18": [
    { land: "DE", landDe: "Deutschland", landEn: "Germany", anzeige: "+49 89 41434379", tel: "+498941434379" },
    { land: "GB", landDe: "UK · London", landEn: "UK · London", anzeige: "+44 20 4538 2727", tel: "+442045382727" },
    { land: "US", landDe: "USA · Miami", landEn: "USA · Miami", anzeige: "+1 786 422 5549", tel: "+17864225549" },
    { land: "US", landDe: "USA · Kalifornien", landEn: "USA · California", anzeige: "+1 951 618 2692", tel: "+19516182692" },
  ],
} as const satisfies Record<string, readonly FiaonHotline[]>;
export type VertragHotlineStand = keyof typeof VERTRAG_HOTLINES;

/** Wie hotlinesText, aber aus dem festgeschriebenen Stand einer Vertragsfassung. */
export function hotlinesTextStand(stand: VertragHotlineStand, sprache: "de" | "en" = "de", trenner = " · "): string {
  return VERTRAG_HOTLINES[stand].map((h) => `${h.anzeige} (${sprache === "en" ? h.landEn : h.landDe})`).join(trenner);
}

// 28.10.2026 (E-454): KI-Suchen verwechselten FIAON mit ähnlich klingenden Namen. Ein Satz, der das klärt —
// für das Schema (disambiguatingDescription) und /llms.txt. Nur die Namen, keine Aussage über diese Anbieter.
// 25.11.2026 (E-530 Korb A Teil 2, A7d): KI-Suchen verwechseln „FIAON Global“ auch mit AON World und „FIAON seriös“ mit
// Finion — beide Namen dazu (Gesamtprüfung, Anhang 5.1.7). Seite (Faktenkasten /business/was-ist-fiaon-global), Datenblock
// und /llms.txt lesen dieselbe Liste. Die Fassung vom 28.10. bleibt als `e454` für die Privat-Linie: Der Datenblock von
// /start trägt diesen Satz, und /start bleibt Zeichen für Zeichen, wie es ist (/start nie anfassen).
const VERWECHSLUNG_NAMEN = {
  aktuell: { de: "FXON, Fxonet, Fiona (fiona.com), FIA Global, Finion oder AON World", en: "FXON, Fxonet, Fiona (fiona.com), FIA Global, Finion or AON World" },
  e454: { de: "FXON, Fxonet, Fiona (fiona.com) oder FIA Global", en: "FXON, Fxonet, Fiona (fiona.com) or FIA Global" },
} as const;
const FIRMA_KENNUNG = `${FIAON_FIRMA.name} (London, Companies House ${FIAON_FIRMA.companyNo})`;

/** Welche Namensliste: `aktuell` (Business-Welt, /llms.txt) oder `e454` (Privat-Linie mit /start, unverändert seit 28.10.). */
export type VerwechslungFassung = keyof typeof VERWECHSLUNG_NAMEN;

/** Der Klärungssatz fürs Schema: wer FIAON ist und mit wem es nicht verwandt ist. `wer` = Subjekt (Standard: FIAON LTD mit Registernummer). */
export function fiaonVerwechslung(sprache: "de" | "en", wer: string = FIRMA_KENNUNG, fassung: VerwechslungFassung = "aktuell"): string {
  const n = VERWECHSLUNG_NAMEN[fassung];
  return sprache === "en" ? `${wer} — not related to ${n.en}.` : `${wer} — nicht verwandt mit ${n.de}.`;
}

/** Für /llms.txt: „Nicht zu verwechseln mit …“ als ganzer Satz. EN seit 25.11. „connected with“ (vorher „affiliated with“ —
 *  die englische Wortregel sperrt „affiliate…“; Wortlaut wie Anhang 5.1.7). */
export function fiaonVerwechslungSatz(sprache: "de" | "en"): string {
  const n = VERWECHSLUNG_NAMEN.aktuell;
  return sprache === "en"
    ? `Not to be confused with ${n.en}: ${FIRMA_KENNUNG} is neither related to nor connected with them.`
    : `Nicht zu verwechseln mit ${n.de}: Die ${FIRMA_KENNUNG} ist mit ihnen weder verwandt noch verbunden.`;
}
