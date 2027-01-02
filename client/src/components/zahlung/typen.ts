// Was GET /api/fiaon/payment-order/:ref der Zahlungsseite gibt — und was die beiden Körper der Seite (privat, Firma) von ihr bekommen.
import type { ZahlungAuftragKontext } from "@shared/fiaon-zahlung-auftrag";
import type { AuskunftSicht } from "@/i18n/zahlung-auskunft";
import type { ZahlungWorte } from "@/i18n/zahlung";

export interface PaymentOrder {
  /** 02.09.2026: Bestellung ODER Monatsrate — dieselbe Seite, derselbe QR-Code. */
  art?: "bestellung" | "rate";
  rateNr?: number;
  ratenVon?: number;
  // 19.09.2026 (E-194): sofortUrl/sofortVorrang sind weg — die Sofortzahlung per
  // Bank-App lief über GoCardless und ist beendet. Bezahlt wird per Überweisung.
  paymentReference: string;
  status: string;
  dueDate: string;
  amountDue: string;
  currency: string;
  firstName: string;
  packName: string;
  /**
   * E-188 (17.09.2026): Firmenauftrag über FIAON Global — Einmalpreis von 2.499 bis 35.999 €.
   * Die Seite spricht dann das Unternehmen an und lässt weg, was nur für das Privatpaket
   * stimmt: „Konto aktivieren", „Karte", Startgespräch-Kachel.
   */
  firmenauftrag?: boolean;
  firmenName?: string;
  /** E-469: Teilzahlungen — amountDue ist dann der Rest; hier Rechnungsbetrag und was schon bezahlt ist. */
  teilzahlung?: { rechnungsbetrag: string; bezahlt: string; offen: string; zahlungen: { am: string; betrag: string }[] };
  /** E-318: Rechnung zu einem Begleitvertrag — vom Server gebaut (shared/fiaon-zahlung-auftrag.ts). */
  auftrag?: ZahlungAuftragKontext | null;
  /** Nur beim Firmenauftrag: die Sprache des Auftrags (/en/business/start → "en"). */
  sprache?: "de" | "en";
  /**
   * E-243 (26.09.2026): eine Bonitätsauskunft — Einmalkauf, kein Konto, das „aktiviert"
   * wird, keine Karte „unterwegs", kein Startgespräch. Die Seite spricht dann nur von der
   * Auskunft (Sätze in client/src/i18n/zahlung-auskunft.ts); Bankdaten, GiroCode und
   * Verwendungszweck bleiben dieselben (eine Quelle: shared/fiaon-bank.ts).
   */
  produkt?: "auskunft";
  auskunftArt?: "privat" | "firma";
  land?: "DE" | "AT" | "CH";
  auskunfteien?: string;
  /** Läuft heute ein bezahltes Paket? Nur ohne Paket zeigt die Dankeseite „Ihr nächster Schritt zur Karte". */
  mitAbo?: boolean;
  kundenpreis?: boolean;
  beginnAb?: string;
  /** Gegenlese E-243: Welcher Hinweis zur Karte auf der Dankeseite — null = keiner (Server, dieselbe Regel wie „Ihre Auskunft ist da"). */
  paketSchritt?: "neu" | "antrag" | null;
  bank: { recipient: string; iban: string; ibanDisplay: string; bic: string };
}

/** „fehlt“: Diese Bestellung gibt es nicht. „netz“: Die Antwort kam nicht an, ein neuer Versuch hilft. */
export type Fehlerart = "fehlt" | "netz";

/** Was beide Körper der Zahlungsseite bekommen. */
export interface KoerperEigenschaften {
  order: PaymentOrder | null;
  laedt: boolean;
  fehler: Fehlerart | null;
  w: ZahlungWorte;
  englisch: boolean;
  /** „2.799,00“, ohne Währung. */
  betragText: string;
  faellig: string;
}

/** Die Sicht der Auskunft-Sätze aus der Antwort des Servers — null, wenn es keine Auskunft ist. */
export function auskunftSicht(o: Partial<PaymentOrder> | null | undefined): AuskunftSicht | null {
  if (!o || o.produkt !== "auskunft") return null;
  return { art: o.auskunftArt === "firma" ? "firma" : "privat", auskunfteien: o.auskunfteien ?? null, beginnAb: o.beginnAb ?? null };
}
