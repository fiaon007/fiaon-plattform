// ═══════════════════════════════════════════════════════════════════════════
// /zahlung/<Verwendungszweck> — DAS KLEINE WÖRTERBUCH DER ZAHLUNGSSEITE
// (17.09.2026, E-188)
//
// Ein Unternehmen, das seinen Auftrag über FIAON Global auf /en/business/start
// unterschrieben hat, bekam Vertrag und Mail englisch — und landete dann auf einer
// deutschen Zahlungsseite. Die Sprache steht in der Auftragsakte und kommt mit
// GET /payment-order/:ref (Feld `sprache`, nur beim Firmenauftrag).
//
// „de" lesen alle: Privatkunden, Monatsraten und Firmenaufträge, immer gesiezt.
// „en" ist britisches Englisch und gilt NUR für den Firmenauftrag;
// alles, was nur die Privatkundenlinie zeigt (Konto aktivieren, Terminkachel),
// steht deshalb nicht hier, sondern weiter deutsch in der Seite. Seit 19.09.2026
// ist die Überweisung der einzige Zahlweg — für die erste Zahlung wie für jede Rate.
//
// Die Datei folgt dem Hausmuster der Wörterbücher (const de / const en: typeof de):
// scripts/seo-wortverbote-en.ts liest die englische Hälfte damit von selbst mit,
// und scripts/pruef-global-querschnitt.ts prüft, dass beide Hälften dieselben
// Schlüssel tragen.
//
// 02.01.2027 (E-699): Beide Seiten zeigen denselben Überweisungszettel (components/zahlung/). Dafür neu: eigene drei Schritte für den
// Rechner (scan1 bis scan3, dort scannt man mit dem Handy und speichert kein Bild), ein Weg aus jeder Sackgasse (nicht gefunden, keine
// Verbindung, Frist vorbei). Häkchen stehen nicht mehr im Text, die Seite zeichnet sie. Nach der Zahlung ist vom „nächsten Schritt“ die
// Rede, nicht von einer „Liste der Unterlagen“ (Regel vom 31.12.2026: zuerst die Zahlung, dann der Reisepass, alles Weitere danach).
// ═══════════════════════════════════════════════════════════════════════════

const de = {
  zahlen: "de-DE",
  reiterFirma: "Ihre Zahlung — FIAON Global",
  laden: "Ihre Zahlungsdaten werden geladen.",
  fehltTitel: "Diese Bestellung finden wir nicht",
  fehltText: "Bitte öffnen Sie den Link aus unserer E-Mail noch einmal. Klappt es dann nicht, schreiben Sie uns an support@fiaon.com.",
  netzTitel: "Die Verbindung ist unterbrochen",
  netzText: "Ihre Zahlungsdaten sind noch nicht angekommen. Bitte laden Sie die Seite neu.",
  neuLaden: "Seite neu laden",
  bezahltTitel: "Zahlung eingegangen",
  bezahltFirma: (firma: string, paket: string) => `Die Zahlung${firma ? ` von ${firma}` : ""} ist bei uns eingegangen, Ihr Auftrag${paket ? ` ${paket}` : ""} hat begonnen. Ihren Ansprechpartner und den nächsten Schritt finden Sie in unserer E-Mail.`,
  titelFirma: "Ihr Auftrag: Zahlung per Überweisung",
  statusFirma: ["Einmalig ", ", zahlbar bis zum ", ". Mit dem Zahlungseingang beginnen wir."],
  // E-469: Nach einer Teilzahlung nennt die Seite nur noch den Rest.
  statusRest: ["Noch offen ", ", zahlbar bis zum ", ". Vielen Dank für Ihre Teilzahlung."],
  teilZeile: (rechnung: string, bezahlt: string, offen: string) => `Rechnungsbetrag ${rechnung} · bereits bezahlt ${bezahlt} · offen ${offen}`,
  gemeldetRest: "Danke, wir prüfen den Eingang Ihres Restbetrags. Sobald er gebucht ist, erhalten Sie eine E-Mail.",
  gemeldetFirma: "Danke, wir prüfen Ihren Zahlungseingang. Sobald er gebucht ist, erhalten Sie eine E-Mail, und Ihr Auftrag beginnt.",
  abgelaufen: "Die Zahlungsfrist ist abgelaufen. Schreiben Sie uns an support@fiaon.com oder antworten Sie auf unsere E-Mail, dann öffnen wir Ihren Antrag wieder.",
  abgelaufenFirma: "Die Zahlungsfrist ist abgelaufen. Schreiben Sie uns an support@fiaon.com oder antworten Sie auf unsere E-Mail, dann öffnen wir Ihren Auftrag wieder.",
  zuDenDaten: "Zu den Zahlungsdaten",
  boxTitelFirma: "So überweisen Sie",
  // FIAON Global spricht keine Empfehlungen aus (Register E-188): Der Firmenauftrag nennt den Weg beim Namen.
  schnellFirma: "Am schnellsten geht es mit dem QR-Code: Er füllt alle Angaben selbst aus.",
  schritt1: ["Tippen Sie unten auf ", "„QR-Code speichern“", ". Der Code liegt dann bei Ihren Fotos."],
  schritt2: "Öffnen Sie Ihre Banking-App und starten Sie eine neue Überweisung.",
  schritt3: ["Wählen Sie dort ", "„Rechnung fotografieren“", " oder ", "„QR-Code aus Galerie“", " und laden Sie den gespeicherten Code hoch. Alle Angaben sind dann ausgefüllt, auch Ihr persönlicher Code."],
  scan1: ["Öffnen Sie die Banking-App auf Ihrem Handy und starten Sie eine neue Überweisung."],
  scan2: ["Wählen Sie dort ", "„Rechnung fotografieren“", " oder ", "„QR-Code scannen“", " und halten Sie das Handy vor den Code auf dieser Seite."],
  scan3: ["Prüfen Sie die Angaben und geben Sie die Überweisung frei. Empfänger, Betrag und Ihr persönlicher Code sind schon ausgefüllt."],
  alternativ: "Oder von Hand",
  alternativText: ["Kopieren Sie die Angaben einzeln und tragen Sie sie selbst ein. Wichtig ist der Verwendungszweck ", ": Daran erkennen wir Ihre Zahlung."],
  qrText: "Der QR-Code (GiroCode) enthält Empfänger, IBAN, Betrag und Ihren Verwendungszweck.",
  qrSpeichern: "QR-Code speichern",
  qrGespeichert: "QR-Code gespeichert",
  qrGeteilt: "Öffnen Sie jetzt Ihre Banking-App und laden Sie den Code dort hoch.",
  qrGeladen: "Das Bild liegt bei Ihren Downloads oder Fotos. Öffnen Sie jetzt Ihre Banking-App und laden Sie es dort hoch.",
  empfaenger: "Empfänger", betrag: "Betrag", zweck: "Verwendungszweck",
  zweckHinweis: "Ohne diesen Code können wir Ihre Zahlung nicht zuordnen.",
  kopieren: "Kopieren", kopiert: "Kopiert", kopierenLabel: (feld: string) => `${feld} kopieren`,
  ibanHinweis: (bank: string, land: string) => `Ihre Überweisung geht an unser Geschäftskonto bei ${bank} (die IBAN beginnt mit ${land}). Das ist eine ganz normale SEPA-Überweisung: kostenlos und in der Regel innerhalb eines Bankarbeitstages da.`,
  warumTitel: "Warum Überweisung?",
  warumText: " Sie behalten die volle Kontrolle: keine automatischen Kartenabbuchungen, keine gespeicherten Zahlungsdaten. Sie entscheiden bei jeder Zahlung selbst.",
  claim: "Ich habe die Überweisung getätigt", moment: "Einen Moment …",
  claimHinweis: "Bitte erst tippen, wenn Sie die Überweisung in Ihrer Banking-App abgeschickt haben.",
  badges: ["SSL-verschlüsselt", "SEPA-Überweisung", "EU-Konto"],
  dankeTitel: "Danke!",
  dankeFirma: "Wir prüfen Ihren Zahlungseingang. Sobald er gebucht ist, beginnt Ihr Auftrag: Sie erhalten eine E-Mail mit Ihrem Ansprechpartner und dem nächsten Schritt. Mehr ist im Moment nicht zu tun.",
  dankeZurueck: "Zahlungsdaten noch einmal ansehen",
};

const en: typeof de = {
  zahlen: "en-GB",
  reiterFirma: "Your payment — FIAON Global",
  laden: "Loading your payment details.",
  fehltTitel: "We cannot find this order",
  fehltText: "Please open the link in our email again. If that does not help, write to us at support@fiaon.com.",
  netzTitel: "The connection was interrupted",
  netzText: "Your payment details have not arrived yet. Please reload the page.",
  neuLaden: "Reload the page",
  bezahltTitel: "Payment received",
  bezahltFirma: (firma: string, paket: string) => `The payment${firma ? ` from ${firma}` : ""} has arrived and your order${paket ? ` ${paket}` : ""} has started. You will find your contact and the next step in our email.`,
  titelFirma: "Your order: payment by bank transfer",
  statusFirma: ["One-off ", ", payable by ", ". Work begins once your payment has arrived."],
  statusRest: ["Outstanding ", ", payable by ", ". Thank you for your part payment."],
  teilZeile: (rechnung: string, bezahlt: string, offen: string) => `Invoice total ${rechnung} · already paid ${bezahlt} · outstanding ${offen}`,
  gemeldetRest: "Thank you, we are checking for your remaining payment. As soon as it has been recorded you will receive an email.",
  gemeldetFirma: "Thank you, we are checking for your payment. As soon as it has been recorded you will receive an email, and your order begins.",
  abgelaufen: "The payment period has ended. Please write to support@fiaon.com or reply to our email and we will reopen your order.",
  abgelaufenFirma: "The payment period has ended. Write to us at support@fiaon.com or reply to our email and we will reopen your order.",
  zuDenDaten: "Go to the payment details",
  boxTitelFirma: "How to pay",
  schnellFirma: "The QR code is the quickest way: it fills in every detail for you.",
  schritt1: ["Tap ", "“Save QR code”", " below. The code is then in your photos."],
  schritt2: "Open your banking app and start a new transfer.",
  schritt3: ["Choose ", "“Scan an invoice”", " or ", "“QR code from gallery”", " there and upload the saved code. Every detail is then filled in, including your personal reference."],
  scan1: ["Open the banking app on your phone and start a new transfer."],
  scan2: ["Choose ", "“Scan an invoice”", " or ", "“Scan QR code”", " there and point your camera at the code on this page."],
  scan3: ["Check the details and approve the transfer. The recipient, the amount and your personal reference are already filled in."],
  alternativ: "Or by hand",
  alternativText: ["Copy the details one by one and enter them yourself. The payment reference matters most: ", ". It tells us that the payment is yours."],
  qrText: "The QR code (GiroCode) contains the recipient, IBAN, amount and your payment reference.",
  qrSpeichern: "Save QR code",
  qrGespeichert: "QR code saved",
  qrGeteilt: "Now open your banking app and upload the code there.",
  qrGeladen: "The image is in your downloads or photos. Now open your banking app and upload it there.",
  empfaenger: "Recipient", betrag: "Amount", zweck: "Payment reference",
  zweckHinweis: "Without this code we cannot match your payment.",
  kopieren: "Copy", kopiert: "Copied", kopierenLabel: (feld: string) => `Copy ${feld}`,
  ibanHinweis: (bank: string, land: string) => `Your transfer goes to our business account with ${bank} (the IBAN starts with ${land}). It is an ordinary SEPA transfer: free of charge and usually completed within one banking day.`,
  warumTitel: "Why a bank transfer?",
  warumText: " You stay in full control: no automatic card charges, no stored payment details. You decide on every payment yourself.",
  claim: "I have made the transfer", moment: "One moment …",
  claimHinweis: "Please tap only once you have sent the transfer in your banking app.",
  badges: ["SSL encrypted", "SEPA transfer", "EU account"],
  dankeTitel: "Thank you!",
  dankeFirma: "We are checking for your payment. As soon as it has been recorded, your order begins: you will receive an email with your contact and the next step. There is nothing else to do for now.",
  dankeZurueck: "See the payment details again",
};

export const ZAHLUNG_WOERTER = { de, en };
export type ZahlungWorte = typeof de;
