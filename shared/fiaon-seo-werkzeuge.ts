// Die zwanzig Werkzeuge der Privat-Welt: Adresse, Name, Frage und Satz, deutsch und englisch. Eine Quelle für die Suchmaschinen-Tabelle
// (shared/fiaon-seo-seiten.ts, reicht beide Listen weiter) und die Seite /werkzeuge (client/src/pages/site/werkzeuge-hub.tsx).
// Eigene Datei seit 01.01.2027 (E-699/E-700): Wer die Liste aus der Tabelle holte, lud im Browser jeden Absatz jeder Seite mit.
/** Die zwanzig Werkzeuge, wie sie auf /werkzeuge stehen. */
export const SEO_WERKZEUGE: { pfad: string; name: string; frage: string; satz: string }[] = [
  { pfad: "/werkzeuge/selbstauskunft", name: "Datenkopie anfordern", frage: "Was steht über mich in den Auskunfteien?", satz: "Erzeugt das fertige Schreiben nach Art. 15 DSGVO — für SCHUFA, KSV und CRIF, kostenlos statt Bezahl-Abo." },
  { pfad: "/werkzeuge/eintrag-pruefen", name: "Ist mein Eintrag angreifbar?", frage: "Kann dieser Eintrag gelöscht werden?", satz: "Fünf Fragen, eine ehrliche Einschätzung nach § 37a BDSG und der Rechtsprechung." },
  { pfad: "/werkzeuge/loeschfrist", name: "Löschfrist-Rechner", frage: "Wann ist mein Eintrag von selbst weg?", satz: "Taggenaues Löschdatum — mit 100-Tage-Regel und Sechs-Monats-Frist nach Insolvenz." },
  { pfad: "/werkzeuge/verjaehrung", name: "Verjährungs-Prüfer", frage: "Muss ich diese alte Forderung noch zahlen?", satz: "Prüft die regelmäßige Verjährung und was sie unterbricht." },
  { pfad: "/werkzeuge/inkassokosten", name: "Inkassokosten-Prüfer", frage: "Darf das Inkasso so viel verlangen?", satz: "Vergleicht die Forderung mit den gesetzlichen Obergrenzen." },
  { pfad: "/werkzeuge/kreditrechner", name: "Kreditrechner", frage: "Was kostet dieser Kredit wirklich?", satz: "Monatsrate, Gesamtkosten, Tilgungsplan — und die Rate beim Zwei-Drittel-Zins." },
  { pfad: "/werkzeuge/umschuldung", name: "Umschuldungsrechner", frage: "Weiterzahlen oder zusammenlegen?", satz: "Alte Kredite und Dispo gegen ein neues Angebot gerechnet — mit Vorfälligkeitsentschädigung." },
  { pfad: "/werkzeuge/schulden-check", name: "Schulden-Check", frage: "Wie ernst ist meine Lage?", satz: "Schuldenquote und freies Einkommen — mit ehrlicher Ampel und den nächsten Schritten." },
  { pfad: "/werkzeuge/spielraum", name: "Spielraum-Rechner", frage: "Wie viel Rate trage ich?", satz: "Haushaltsrechnung, wie eine Bank sie ansetzt." },
  { pfad: "/werkzeuge/karten-check", name: "Karten-Check", frage: "Welche Kreditkarte ist realistisch?", satz: "Debit, Prepaid oder echter Rahmen — was heute geht und was den nächsten Schritt öffnet." },
  // 02.09.2026 (E-080): zehn weitere.
  { pfad: "/werkzeuge/widerspruch", name: "Löschantrag & Widerspruch", frage: "Wie bekomme ich den Eintrag weg?", satz: "Grund wählen, Eckdaten eintragen — zwei fertige Schreiben an Auskunftei und Gläubiger (Art. 17 DSGVO, § 37a BDSG)." },
  { pfad: "/werkzeuge/mahnbescheid", name: "Mahnbescheid-Fristenrechner", frage: "Bis wann muss ich widersprechen?", satz: "Zustelldatum eingeben — der letzte Tag für Widerspruch oder Einspruch, taggenau mit Feiertagen." },
  { pfad: "/werkzeuge/inkasso-antwort", name: "Inkasso-Antwortbrief", frage: "Was antworte ich dem Inkasso?", satz: "Bestreiten, Nachweise nach § 13a RDG verlangen, Kosten zurückweisen oder Verjährung einwenden — als Brief." },
  { pfad: "/werkzeuge/mahngebuehren", name: "Mahngebühren-Prüfer", frage: "Darf die Mahnung so viel kosten?", satz: "Rechnet nach, was ein Gläubiger für Mahnungen verlangen darf — und formuliert die Zurückweisung." },
  { pfad: "/werkzeuge/ratenplan", name: "Ratenplan-Rechner", frage: "Welche Rate nimmt der Gläubiger an?", satz: "Aus Forderung und Spielraum die Rate, die hält — mit dem Angebotsschreiben inklusive Zins- und Meldeverzicht." },
  { pfad: "/werkzeuge/schuldenplan", name: "Schuldenfrei-Plan", frage: "In welcher Reihenfolge werde ich schuldenfrei?", satz: "Lawine oder Schneeball, Monat für Monat simuliert — Datum, Zinsen, Reihenfolge." },
  { pfad: "/werkzeuge/dispo-rechner", name: "Dispo-Rechner", frage: "Was kostet mein Dauer-Dispo?", satz: "Zinsen im Jahr, Ratenkredit zur Ablösung, Abbau in festen Raten — drei Wege nebeneinander." },
  { pfad: "/werkzeuge/pfaendungsrechner", name: "Pfändungsrechner 2026", frage: "Was bleibt mir bei einer Pfändung?", satz: "Freibetrag nach § 850c ZPO und P-Konto-Schutz — Werte ab 1. Juli 2026." },
  { pfad: "/werkzeuge/basiskonto", name: "Basiskonto-Helfer", frage: "Basiskonto abgelehnt oder keine Antwort?", satz: "Zehn-Tage-Frist, zulässige Ablehnungsgründe, Erinnerung an die Bank und der Weg zur BaFin." },
  { pfad: "/werkzeuge/kartenkosten", name: "Kartenkosten-Vergleich", frage: "Kaution, Prepaid oder Debit?", satz: "Drei Kartenwege auf drei Jahre gerechnet — inklusive der Kaution, die stillliegt." },
];

/** Die zwanzig Werkzeuge auf Englisch (02.09.2026) — gleicher Pfad wie deutsch; die Schwester liefert schwesterPfad(). */
export const SEO_WERKZEUGE_EN: { pfad: string; name: string; frage: string; satz: string }[] = [
  { pfad: "/werkzeuge/selbstauskunft", name: "Request your data copy", frage: "What do the credit bureaus hold about me?", satz: "Generates the finished letter under Article 15 GDPR — for SCHUFA, KSV and CRIF, free instead of a paid subscription." },
  { pfad: "/werkzeuge/eintrag-pruefen", name: "Can my entry be challenged?", frage: "Can this entry be deleted?", satz: "Five questions, one honest assessment under Section 37a BDSG and case law." },
  { pfad: "/werkzeuge/loeschfrist", name: "Deletion deadline calculator", frage: "When is my entry gone by itself?", satz: "Deletion date to the day — with the 100-day rule and the six-month period after insolvency." },
  { pfad: "/werkzeuge/verjaehrung", name: "Limitation check", frage: "Do I still have to pay this old claim?", satz: "Checks the regular limitation period and what interrupts it." },
  { pfad: "/werkzeuge/inkassokosten", name: "Debt collection cost checker", frage: "May the debt collector demand that much?", satz: "Compares the claim with the statutory caps." },
  { pfad: "/werkzeuge/kreditrechner", name: "Loan calculator", frage: "What does this loan really cost?", satz: "Monthly instalment, total cost, repayment schedule — and the instalment at the two-thirds rate." },
  { pfad: "/werkzeuge/umschuldung", name: "Debt consolidation calculator", frage: "Keep paying or consolidate?", satz: "Old loans and overdraft calculated against a new offer — with the early repayment fee." },
  { pfad: "/werkzeuge/schulden-check", name: "Debt check", frage: "How serious is my situation?", satz: "Debt ratio and free income — with an honest traffic light and the next steps." },
  { pfad: "/werkzeuge/spielraum", name: "Monthly headroom calculator", frage: "How much instalment can I carry?", satz: "A household calculation the way a bank does it." },
  { pfad: "/werkzeuge/karten-check", name: "Card check", frage: "Which credit card is realistic?", satz: "Debit, prepaid or a real limit — what works today and what opens the next step." },
  { pfad: "/werkzeuge/widerspruch", name: "Deletion request & objection", frage: "How do I get the entry removed?", satz: "Choose the reason, enter the key facts — two finished letters to the credit bureau and the creditor (Article 17 GDPR, Section 37a BDSG)." },
  { pfad: "/werkzeuge/mahnbescheid", name: "Court payment order deadline calculator", frage: "By when do I have to object?", satz: "Enter the date of service — the last day for objection, to the day including public holidays." },
  { pfad: "/werkzeuge/inkasso-antwort", name: "Reply to the debt collector", frage: "What do I reply to the debt collector?", satz: "Dispute, demand evidence under Section 13a RDG, reject costs or plead limitation — as a letter." },
  { pfad: "/werkzeuge/mahngebuehren", name: "Reminder fee checker", frage: "May the reminder cost that much?", satz: "Recalculates what a creditor may charge for reminders — and drafts the rejection." },
  { pfad: "/werkzeuge/ratenplan", name: "Instalment plan calculator", frage: "Which instalment will the creditor accept?", satz: "From claim and headroom the instalment that holds — with the offer letter including waiver of interest and reporting." },
  { pfad: "/werkzeuge/schuldenplan", name: "Debt-free plan", frage: "In which order do I become debt-free?", satz: "Avalanche or snowball, simulated month by month — date, interest, order." },
  { pfad: "/werkzeuge/dispo-rechner", name: "Overdraft calculator", frage: "What does my permanent overdraft cost?", satz: "Interest per year, an instalment loan to pay it off, reduction in fixed instalments — three routes side by side." },
  { pfad: "/werkzeuge/pfaendungsrechner", name: "Attachment calculator 2026", frage: "What is left to me in an attachment?", satz: "Exempt amount under Section 850c ZPO and P-Konto protection — values from 1 July 2026." },
  { pfad: "/werkzeuge/basiskonto", name: "Basic account helper", frage: "Basic account refused or no reply?", satz: "Ten-day deadline, permissible grounds for refusal, reminder to the bank and the route to BaFin." },
  { pfad: "/werkzeuge/kartenkosten", name: "Card cost comparison", frage: "Deposit, prepaid or debit?", satz: "Three card routes calculated over three years — including the deposit that sits idle." },
];
