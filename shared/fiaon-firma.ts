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
} as const;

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
