// ═══════════════════════════════════════════════════════════════════════════
// DIE EREIGNISSE, DIE WIR META MELDEN — EINE QUELLE (22.09.2026, E-210)
//
// Der Pixel im Browser und der Server melden dasselbe Ereignis mit derselben
// Kennung. Meta zählt beide als EINES. Damit die beiden Seiten nie
// auseinanderlaufen, stehen die Namen nur hier — client/src/lib/werbung.ts und
// server/lib/fiaon-meta-capi.ts holen sie sich von hier.
// ═══════════════════════════════════════════════════════════════════════════

/** Die Ereignisse auf der Website (Pixel + Conversions API). */
export const META_EREIGNIS = {
  antragBegonnen: "InitiateCheckout",
  antragFertig: "CompleteRegistration",
  auftrag: "SubmitApplication",
  zahlung: "Purchase",
  termin: "Schedule",
} as const;
export type MetaEreignis = typeof META_EREIGNIS[keyof typeof META_EREIGNIS];

/**
 * Nur im Browser (24.09.2026, E-239): Paketwechsel im Ergebnis. Stand vorher als
 * zweites „InitiateCheckout" mit eigener Kennung — Meta zählte jeden Wechsel als
 * neuen begonnenen Antrag. „CustomizeProduct" ist das Standardereignis dafür.
 */
export const META_PAKETWECHSEL = "CustomizeProduct" as const;

/**
 * Was gekauft wurde — als `content_category` am Kauf. Damit legt Justin im
 * Events-Manager je Produkt eine eigene Conversion an („Kauf Karte",
 * „Kauf Auskunft") und kann eine Kampagne auf genau EIN Produkt optimieren.
 * Bewusst nur die Produktart: nie Bonität, Score, Schulden oder Beträge einzelner Posten.
 */
export const META_PRODUKT = { karte: "kreditkarte", auskunft: "auskunft", global: "firmenkunde" } as const;
export type MetaProdukt = typeof META_PRODUKT[keyof typeof META_PRODUKT];

/**
 * Die Stufen eines Leads aus einer Lead-Anzeige. Damit lernt Meta, welche
 * Menschen wirklich zahlen — die Grundlage für Kampagnen auf Conversion-Leads.
 */
export const CRM_EREIGNIS = { antragFertig: "qualified_lead", zahlung: "converted_lead" } as const;
export type CrmEreignis = typeof CRM_EREIGNIS[keyof typeof CRM_EREIGNIS];

/**
 * E-668 (30.12.2026): die Stufen eines Global-Leads (Firmenkunden). Eigene Namen, damit Meta Privat und Global nie
 * vermischt; im Events-Manager werden sie zu einem eigenen Trichter. Reihenfolge = Weg des Kunden.
 */
export const GLOBAL_STUFE = {
  eingang: "global_lead_eingegangen",
  gespraech: "global_gespraech_gefuehrt",
  pruefung: "global_pruefung_gestartet",
  vertrag: "global_vertrag_angenommen",
  zahlung: "global_erste_zahlung",
} as const;
export type GlobalStufe = typeof GLOBAL_STUFE[keyof typeof GLOBAL_STUFE];

/** Wie die Ereignisse bei uns heißen — für jede Anzeige im Haus. */
export const EREIGNIS_TEXT: Record<string, string> = {
  [META_EREIGNIS.antragBegonnen]: "Antrag begonnen",
  [META_EREIGNIS.antragFertig]: "Antrag abgeschickt",
  [META_EREIGNIS.auftrag]: "Auftrag erteilt",
  [META_EREIGNIS.zahlung]: "Zahlung gebucht",
  [META_EREIGNIS.termin]: "Startgespräch gebucht",
  [CRM_EREIGNIS.antragFertig]: "Lead hat den Antrag fertig",
  [CRM_EREIGNIS.zahlung]: "Lead hat bezahlt",
  [GLOBAL_STUFE.eingang]: "Global: Lead eingegangen",
  [GLOBAL_STUFE.gespraech]: "Global: Gespräch geführt",
  [GLOBAL_STUFE.pruefung]: "Global: Prüfung gestartet",
  [GLOBAL_STUFE.vertrag]: "Global: Vertrag angenommen",
  [GLOBAL_STUFE.zahlung]: "Global: erste Zahlung",
  [META_PAKETWECHSEL]: "Paket gewechselt",
  PageView: "Seite gesehen",
};

/**
 * Die Kennung eines Ereignisses. Browser und Server bilden sie gleich — das
 * ist die ganze Doppel-Erkennung: gleiche Kennung = ein Ereignis.
 */
export function metaEreignisId(name: string, ref: string): string {
  return `${name}.${ref}`.slice(0, 120);
}
