// ═══════════════════════════════════════════════════════════════════════════
// Academy · Kapitel 2 — Die Plattform, Raum für Raum (23.08.2026, Plan §11)
// Quellen: shared/fiaon-wissen.ts, shared/fiaon-pakete.ts (Preise nur von dort),
// client/src/pages/antrag.tsx, mein-bereich.tsx, demo-kundenbereich.tsx,
// OfficeShell.tsx (Räume), Plan §4/§7/§10.4.
// ═══════════════════════════════════════════════════════════════════════════
import { type KapitelInhalt, p, ul, ol, merk, warn, tab, sichten, kacheln, link, frage } from "./typen";
import { PAKETE } from "@shared/fiaon-pakete";
import { AUSKUNFT_PREISE_CENTS, euroText } from "@shared/fiaon-auskunft";
import { FESTE_SAETZE, SAETZE_BETRAEGE, WEITERE_SAETZE } from "@shared/fiaon-global-saetze";
import { FIAON_FIRMA } from "@shared/fiaon-firma";
import { SUPPORT } from "@shared/fiaon-wissen";
import { ANTRAG_NEU_SCHRITTE } from "@shared/fiaon-antrag-neu";

const eur = (c: number) => (c / 100).toFixed(2).replace(".", ",") + " €";
const PRIVAT = PAKETE.filter((x) => x.abo && x.art === "privat" && !x.eingestellt);
// 17.09.2026 (E-188): Die Business-Abos sind eingestellt.
// E-556 (08.12.2026): Vorher „FIAON Global — vier Einmalpreise, Texte aus shared/fiaon-global.ts“ → nachher das eine Produkt
// (E-509/E-510): Beträge aus SAETZE_BETRAEGE (Preisquelle des Honorarrechners), Sätze aus shared/fiaon-global-saetze.ts.
const ALT_BUSINESS = PAKETE.filter((x) => x.abo && x.art === "business" && x.eingestellt);
const GB = SAETZE_BETRAEGE.de;
/** Konto, Karte und Finanzierung bei FIAON Global: der erste Satz von S2 (so steht er im Team-Leitfaden). */
const GLOBAL_ANTRAG = `${FESTE_SAETZE.S2.de.split(". ")[0]}.`;
const preis = (key: string) => eur(PAKETE.find((x) => x.key === key)?.preisCents ?? 0);
// 24.09.2026 (E-240): Die Auskunft hat zwei Preise — einzeln und mit laufendem
// Paket (Kundenpreis). Beide aus shared/fiaon-auskunft.ts, nie aus dem Kopf.
const auskunftEinzeln = euroText(AUSKUNFT_PREISE_CENTS.privat.einzeln);
const auskunftMitPaket = euroText(AUSKUNFT_PREISE_CENTS.privat.mitAbo);
const auskunftFirma = `${euroText(AUSKUNFT_PREISE_CENTS.firma.einzeln)} einzeln, ${euroText(AUSKUNFT_PREISE_CENTS.firma.mitAbo)} mit Paket`;

export const KAPITEL_2: KapitelInhalt = {
  inhalte: {
    // 05.10.2026 (E-283): Seit dem Umschalten führt jeder Link auf /antrag in den neuen Antrag
    // (client/src/pages/antrag-neu, server/routes/fiaon-antrag-neu.ts) — die Tabelle zeigt dessen
    // Schritte; die Zählung „Schritt n von …“ kommt aus shared/fiaon-antrag-neu.ts.
    antrag: {
      einleitung: `fiaon.com/antrag: die Angaben in etwa fünf Minuten, dann Prüfung, persönliche PIN, Paket und Vertrag mit Unterschrift – ${ANTRAG_NEU_SCHRITTE} gezählte Schritte, dazu Prüfung, Ergebnis und Danke. Du musst wissen, was der Kunde dort sieht – weil du am Telefon oft daneben sitzt.`,
      bloecke: [
        tab(["Schritt", "Was der Kunde sieht", "Was im System steht"],
          ["1–3 · Sie", "Name, Kontakt (E-Mail, Mobilnummer), Geburtsdatum. Ein Paket aus dem Link ist nur vorgewählt.", "Nach dem Kontakt ist der Antrag angelegt: „personal_data“ (Schritt 1) – ab hier kann die Abbruch-Erinnerung greifen"],
          ["4–7 · Profil", "Anschrift (füllt sich beim Tippen aus), Beruf, Einkommen und Wohnen, negative Einträge", "„personal_data“ / „finances“ (Schritt 1–2)"],
          ["Prüfung", "Acht Punkte laufen sichtbar durch: Angaben, Anschrift, Telefon, E-Mail, Einkommen, Ausgangslage, kein Doppelvertrag, Profil – ohne Abfrage bei einer Auskunftei", "„verifying“ (Schritt 4). Läuft schon ein bezahltes Paket, hält der Antrag hier an – mit Vermerk in der Akte"],
          ["Ergebnis", "„Ihr Antrag ist bestätigt“ – bestätigt die Angaben, keine Zusage von Karte oder Limit", "„approved“ (Schritt 5)"],
          ["8 · PIN", "Persönliche FIAON-PIN, vier Ziffern – zum Erkennen am Telefon, keine Karten-PIN", "In der Akte „PIN festgelegt“; prüfen mit „PIN prüfen“ (gilt ab der ersten Zahlung)"],
          ["9–10 · Ziel", "Paket (die Karte trägt schon den Namen), Ziel-Limit und Nutzung", "„approved“ (Schritt 5)"],
          ["11–12 · Vertrag", "Vertrag lesen, Haken, Unterschrift am Bildschirm, Knopf „Zahlungspflichtig annehmen“ – erst dieser Klick schließt den Vertrag", "„contract“ (Schritt 6), mit der Annahme „submitted“ (Schritt 8) – Vertrag, Bestellung und Rechnung entstehen"],
          [`${ANTRAG_NEU_SCHRITTE} · Zahlung`, "Zahlungsdaten der ersten Monatsrate mit QR-Code, „Ich habe überwiesen“, Rückruf vor der Überweisung", "Bestellung mit Verwendungszweck; „Ich habe überwiesen“ meldet die Zahlung"],
          ["Danke", "Startgespräch (ab Pro, nach Zahlungseingang), Bonitätsauskunft dazubestellen, Bereich öffnen", "–"],
        ),
        p("Direkt nach der Unterschrift stehen die Zahlungsdaten der ersten Monatsrate mit QR-Code. Hat der Kunde vorher noch Fragen, wählt er eine Zeit, und wir rufen ihn an. Danach öffnet er seinen Bereich; später meldet er sich mit seiner E-Mail-Adresse über einen Anmelde-Link an. Wer im früheren Antrag (vor dem 05.10.2026) begonnen hat, macht dort weiter – über den Link aus seiner Erinnerungsmail."),
        p("Abbruch-Erinnerungen: Wer den Antrag nach Schritt 1 liegen lässt, bekommt drei Stufen Erinnerung (nach 10 Minuten, dann in Tages-Slots). Seit dem Office-Umbau enthalten sie einen Terminlink statt einer Zahlungsaufforderung – ein Gespräch mit dir schließt mehr ab als eine Mahnung."),
        merk("Der Antrag ist kein Formular, das du erklärst. Er ist die Strecke, an deren Ende dein Kunde steht. Geh sie selbst einmal durch: fiaon.com/antrag – und brich vor der Unterschrift ab: „Zahlungspflichtig annehmen“ schließt einen echten Vertrag."),
        link("/antrag", "Antragsstrecke öffnen"),
      ],
    },
    pakete: {
      einleitung: "Preise kommen aus dem Paketkatalog bzw. – bei FIAON Global – aus der Preisquelle des Honorarrechners, nie aus dem Kopf. Diese Tabellen werden aus denselben Quellen erzeugt, die Antrag, Angebot und Rechnung benutzen.",
      bloecke: [
        tab(["Paket (Privat)", "Monat", "Deine Provision je Rate (25 %)"], ...PRIVAT.map((x) => [x.label, eur(x.preisCents), eur(Math.round(x.preisCents * 0.25))])),
        // E-556 (08.12.2026): Vorher die Tabelle der vier Global-Pakete mit Einmalpreis → nachher das eine Produkt, Beträge aus der Preisquelle.
        tab([`FIAON Global · ${WEITERE_SAETZE.PRODUKTNAME.de}`, "Honorar", "Wann"],
          ["Gründung mit aktiver Betreuung im 1. Jahr", GB.honorarAuftrag, "mit Vertragsschluss; die Staatsgebühr ist enthalten"],
          // E-597 (18.12.2026): „… wählt ihn in seinem Angebot“ → „… auf seiner Prüfungsseite“ (zum Kunden nie „Angebot“).
          ["Fast-Track auf Wunsch", GB.fastTrack, "Vorrang in allen Schritten; der Kunde wählt ihn auf seiner Prüfungsseite"],
          ["Jahresbetreuung ab dem 2. Jahr", `${GB.jahresbetreuung} im Jahr`, "auf Wunsch; sie verlängert sich nicht von selbst"],
          ["Erfolgshonorar", `mindestens ${GB.erfolgMin}`, "mit der Eintragung der Gesellschaft; es richtet sich nach dem Kapitalrahmen und steht als Betrag im Angebot"],
        ),
        // E-556: Vorher „mit einem Team vor Ort … Es ist ein EINMALPREIS – kein Abo …“ und GLOBAL_ROLLEN.de.partner → nachher der Weg
        // zum Angebot laut Team-Leitfaden (Abschnitt 1 und 3) und die Sätze aus shared/fiaon-global-saetze.ts.
        p(`FIAON Global verkauft seit dem 13.11.2026 ein Produkt: „${WEITERE_SAETZE.PRODUKTNAME.de}“. FIAON gründet die US-Gesellschaft, holt jede Unterlage ein (EIN, ITIN nach dem ITIN-Check, Adresse, Telefonnummer, Dokumentenraum) und bereitet die Anträge für Konten, auf Wunsch Kreditkarten und Finanzierung vor. ${WEITERE_SAETZE["UEBERGANG-EINREICHUNG"].de} Den Euro-Betrag des Erfolgshonorars nennst du nur aus dem Angebot des Kunden. Bezahlt wird per Rechnung und Überweisung an die ${FIAON_FIRMA.name}.`),
        // E-556 Runde 2 (08.12.2026, Fund K18): Vorher „Nach dem Erstgespräch fordert er es … an – … am besten gemeinsam im Gespräch“
        // (widersprach sich) → nachher „Am besten im Erstgespräch … gemeinsam“ (Team-Leitfaden Abschnitt 1 Schritt 6 und Abschnitt 3).
        // E-576 (17.12.2026, Justin 16.12.: „Österreich FMA Regel löschen und behandeln wie jeden Klienten“), vorher → nachher: „im
        // Honorarrechner … für Deutschland und die Schweiz … Österreich, andere Länder …: persönlich von Justin“ → Deutschland, Österreich
        // und Schweiz bekommen das persönliche Angebot (Knopf E-578); der Honorarrechner ist der Zweitweg für Deutschland und die Schweiz.
        // „Mit der Unterschrift ist der Auftrag eingereicht“ gilt sicher nur beim Honorarrechner — darum steht es jetzt dort.
        // E-597 (18.12.2026, Team-Meeting), vorher → nachher: „das persönliche Angebot, am besten im Erstgespräch … dann öffnet ihr die
        // Seite gemeinsam“ → die Prüfungsseite noch im ersten Anruf: zuhören, Weg zeigen, „Per E-Mail senden“, Mail angekommen?,
        // Folgetermin; zum Kunden „Prüfung“ statt „Angebot“; das Ergebnis meist in Stunden, sonst in ein bis drei Werktagen.
        p("So kommt der Kunde zu seiner Prüfung – für Deutschland, Österreich und die Schweiz, mit Kapital, unter 1 Mio. US-$: die persönliche Prüfungsseite, noch im ersten Anruf. Du führst das ganze Gespräch selbst: zuhören (90 % er, 10 % du), den Weg zeigen, abschließen. Dann legst du die Seite im Raum Firmen mit „Persönliches Angebot erstellen“ an der Karte an (zuständige Person für FIAON Global oder Leitung), schickst sie mit „Per E-Mail senden“ (Betreff „Ihr Vorhaben zur Prüfung“), fragst, ob die Mail angekommen ist, und trägst den Folgetermin ein – am besten am nächsten Werktag. Zum Kunden sagst du nie „Angebot“, sondern „Prüfung“, „Prüfungsseite“ oder „Ihr Vorhaben“. Sein Ergebnis bekommt er meist innerhalb weniger Stunden, sonst innerhalb von ein bis drei Werktagen – und du rufst ihn damit an (Auftrag „Ergebnis melden“). Zweitweg, nur für Deutschland und die Schweiz: Der Kunde fordert es selbst im Honorarrechner auf fiaon.com/business/start an – aus Österreich nimmt der Honorarrechner nur eine Anfrage an. Andere Länder, ab 1 Mio. US-$, eine bestehende LLC oder ohne Kapital: Das Angebot kommt persönlich von Justin. Beim Honorarrechner ist der Auftrag mit der Unterschrift „eingereicht“ – noch kein Vertrag und keine Rechnung. Erst Justins Auftragsbestätigung macht den Vertrag."),
        // E-556: Vorher „Über Konto, Karte und Rahmen entscheidet allein das Institut … Steuerberater und Anwälte auf eigenes Mandat“ →
        // nachher S2 (erster Satz), S10, die Länderregeln und der Weg zu Justin.
        // E-556 Runde 2 (Fund K18): Vorher nur der bessere Satz → nachher steht ausdrücklich dabei, dass „Das Institut/Die Bank
        // entscheidet“ und Partner-Fachleute nicht mehr gesagt werden; zur Finanzierung [DE/CH] S5-C wie im Team-Leitfaden (Abschnitt 5 „Bank“, Abschnitt 9).
        // E-576 (17.12.2026), vorher → nachher: „Bei der Finanzierung (nur Deutschland und Schweiz)“ und „Österreich: nie Konto, Karte,
        // Finanzierung oder Beträge“ → Finanzierung für Deutschland, Österreich und Schweiz; Österreich wie Deutschland (wie im Rundgang).
        warn(`Bei FIAON Global sagst du nie einen Rahmen, eine Karte, ein Konto, einen Zinssatz oder eine Frist zu, und du nennst keine Bank. Für Konto, Karte und Finanzierung sagst du: „${GLOBAL_ANTRAG}“ Bei der Finanzierung (Deutschland, Österreich und Schweiz) dazu: „${FESTE_SAETZE["S5-C"].de}“ „Das Institut entscheidet“ oder „Die Bank entscheidet“ sagst du bei FIAON Global nicht mehr – genau dafür sind diese Sätze da. Den Kapitalrahmen wählt der Kunde selbst – als Ziel, nicht als Ergebnis. Zu Steuern: „${FESTE_SAETZE.S10.de}“ Jede weitere Steuer- oder Rechtsfrage notierst du und gibst sie an Justin. Partner-Steuerberater oder Partner-Anwälte nennst du nicht, bis Justin bestätigt, welche Partner unter Vertrag sind. Klienten aus Österreich behandelst du wie Klienten aus Deutschland – dieselben Sätze, dasselbe Angebot. Schweiz: Konto und Karte nie zusagen.`),
        p(`Die früheren Business-Abos (${ALT_BUSINESS.map((x) => `${x.label} ${eur(x.preisCents)}`).join(", ")} im Monat) werden nicht mehr verkauft. Bestandskunden laufen unverändert weiter – gleiche Rate, gleiche Provision. Die Provision für Global-Abschlüsse ist eine eigene Einstellung der Geschäftsführung; nenne keinen Satz, den du nicht im Office gesehen hast.`),
        link("/", "FIAON Global ansehen"),
        p(`Die FIAON-Bonitätsauswertung (seit E-353/E-365) ist der Bericht aus Ausweis und Kontoauszug: Bonität aus Sicht einer Bank, jede Ausgabe im Detail, Ampel, Finanzwert und Plan — keine Auskunft einer Auskunftei, FIAON fordert nichts an. Preis: ${auskunftEinzeln} einzeln, ${auskunftMitPaket} für Kunden mit laufendem Paket (Unternehmen ${auskunftFirma}). Einmalig, kein Abo, erzeugt nie eine Rate. Wartet der Kartenlink eines zahlenden Paketkunden auf die Bonität, ist sie IM PAKET ENTHALTEN — dann verkaufst du nichts, sondern forderst Ausweis und Kontoauszug an. Fragt jemand nach der kostenlosen Datenkopie: ehrlich ja — die steht ihm zu; die Auswertung ist etwas anderes, und eine hochgeladene Datenkopie fließt mit ein.`),
        ul(
          "Zwölf Raten, jede per Überweisung mit Zahlungsreferenz – die erste wie alle weiteren (QR-Code im Bereich, Bankverbindung und Verwendungszweck in jeder Zahlungsmail). Das Geld landet direkt auf dem Geschäftskonto der FIAON LTD.",
          "Nach der zwölften Rate entscheidet der Kunde, ob er bleibt. Deine Provision läuft auch in der Verlängerung.",
          "Paketwechsel ist im Antrag und im Startgespräch möglich. Ein Upgrade wird dezent angeboten, nie gedrückt.",
          `Der Provisionssatz ist eine Einstellung der Geschäftsführung (Standard 25 %); Zertifizierte Bonitätsmanager erhalten 5 Prozentpunkte mehr.`,
        ),
        warn(`Ein Fehler, der Geld und Vertrauen gekostet hat: Zwei Preislisten im Code widersprachen sich (Ultra ${preis("ultra")} im Antrag, ein anderer Wert in der Rechnung). Seit dem 16.08.2026 gibt es genau eine Quelle. Wenn du einen Preis nennst, nimm ihn aus dem Office – nie aus der Erinnerung.`),
      ],
    },
    kundenbereich: {
      einleitung: "fiaon.com/login → „Mein Bereich“. Drei Gruppen, wie die drei Schichten: Einsicht, Aktion, Zugang – dazu das Konto.",
      bloecke: [
        tab(["Bereich", "Gruppe", "Was der Kunde dort tut"],
          ["Übersicht mit Fahrplan", "–", "Etappen: Startgespräch, Unterlagen, Bonitätsauskunft, Analyse, Schreiben, Girokonto, Kreditkarte. Was sich seit dem letzten Besuch getan hat. Ansprechpartner mit Namen."],
          ["Meine Bonität", "Einsicht", "Die Auskunft als Einträge, jeder erklärt: Gläubiger, Betrag, Meldedatum, Bewertung, Stand."],
          ["Konto verbinden", "Einsicht", "Kontoanbindung (wird freigeschaltet) – bis dahin Kontoauszug als Datei unter Unterlagen."],
          ["Meine Finanzen", "Einsicht", "Auswertung des Kontoauszugs: Einnahmen, Fixkosten, Spielraum."],
          ["Meine Schreiben", "Aktion", "Jedes Schreiben mit Datum, Empfänger, Weg (Einschreiben), Frist, Stand. Freigabe per Klick."],
          ["Unterlagen", "Aktion", "Kontoauszug der letzten drei Monate, Ausweis – Handyfoto genügt. Das Fehlen ist der häufigste Grund, warum es nicht weitergeht."],
          ["Meine Vorteile", "Zugang", "Girokonto, Karte, Partnerangebote – vorbereitet, die Bank entscheidet."],
          ["Mein Konto", "Konto", "Daten, Passwort & Sicherheit."],
          ["Abo & Zahlungen", "Konto", "Raten, Zahlungskalender, Zahlungsdaten, Abo kündigen."],
          ["Hilfe", "Konto", "Anliegen an die Ansprechpartnerin – als Datensatz mit Zustand, landet bei dir unter Tickets."],
        ),
        p("Bis zum bezahlten Paket und zum geführten Startgespräch bleibt der Bereich geschlossen: Der Kunde sieht die zwei Karten (aktivieren / sprechen) und danach die Terminbuchung. Das ist gewollt – ein Bereich ohne Gespräch erzeugt Fragen, die niemand beantwortet."),
        sichten(
          "Einen Fahrplan mit Etappen, seine Einträge erklärt, seine Schreiben mit Fristen, seine Raten – und einen Menschen mit Namen.",
          "Dieselbe Akte von der anderen Seite: Pipeline → Akte. Dazu das, was der Kunde nicht sieht: Verlauf, Ergebnisse, Rückrufe, Provision.",
          "Abo-Motor (Raten), Mahnstufen, Mail-Log (fiaon_mail_log), Kontaktprotokoll (fiaon_contact_log), Tickets an das Back-Office.",
        ),
        merk("Wenn ein Kunde etwas nicht findet: Du öffnest das Demo-Konto und gehst mit ihm durch. Nie raten, was er sieht."),
        link("/login", "Kundenlogin öffnen"),
      ],
    },
    rundgang: {
      einleitung: "FIAON-DEMO ist ein festes Demo-Konto ohne Datenbank – Max Mustermann, Platzhalterdaten, 15 Stationen. Geh sie alle durch. Das Fenster unten zeigt das echte Demo; jede Station springt an die passende Stelle.",
      uebung: { art: "rundgang", stationen: [
        { anker: "kb-kopf", titel: "Ankunft", kunde: "Sieht beim Eintreten, was sich seit dem letzten Besuch getan hat – und seine Ansprechpartnerin mit Namen.", mitarbeiter: "Das bist du. Dein Name steht hier. Jede Nachricht, die du schreibst, landet in diesem Verlauf." },
        { anker: "kb-ziel", titel: "Das Ziel: Karten-Readiness", kunde: "Wie weit er von der Karte entfernt ist – in Prozent, mit Meilensteinen.", mitarbeiter: "Das Ziel ist die Karte, nicht „bessere Bonität“. Wer den Balken steigen sieht, kündigt nicht." },
        { anker: "kb-verlauf", titel: "Der Verlauf", kunde: "Eine Kurve mit Gründen: Eintrag gelöscht, Kontoanbindung aktiv.", mitarbeiter: "Jeden Monat ein Beweis – das ist das Abo-Argument im Startgespräch." },
        { anker: "kb-eintraege", titel: "Die Akte", kunde: "Einträge als Daten: falsch, verjährt, bezahlt-aber-nicht-gelöscht, angreifbar, berechtigt – mit Erfolgsaussicht.", mitarbeiter: "Du prüfst die Einschätzung, bevor der Kunde sie sieht. Aus tausend Akten lernt FIAON, welche Gläubiger löschen." },
        { anker: "kb-schreiben", titel: "Die Schreiben", kunde: "Briefe aus geprüften Vorlagen, per Einschreiben, mit Frist und Antwort.", mitarbeiter: "Du beauftragst das Schreiben als Ticket an das Back-Office; der Stand kommt in die Akte zurück." },
        { anker: "kb-freigabe", titel: "Ein Klick", kunde: "Der nächste Schritt liegt bereit – Beschwerde bei der Datenschutzbehörde, wartet auf Freigabe.", mitarbeiter: "Die Hürde war nie das Recht, sondern der Aufwand. Das ist der Satz für skeptische Kunden." },
        { anker: "kb-finanzen", titel: "Die Finanzen", kunde: "Gehalt, Fixkosten, Spielraum – 525 € im Monat – und Warnung vor Rücklastschriften.", mitarbeiter: "Dieselben Zahlen sind später die Vorqualifizierung für Karte und Finanzierung, ohne Anfrage, die den Wert senkt." },
        { anker: "kb-einigung", titel: "Die Einigung", kunde: "Ratenvereinbarungen und Vergleiche für berechtigte Forderungen – aus dem Bereich heraus.", mitarbeiter: "Nicht jeder Eintrag ist angreifbar. Der Erledigungsvermerk ist das Ziel – und die 100-Tage-Regel die Uhr." },
        { anker: "kb-nachrichten", titel: "Der Mensch", kunde: "Jede Frage landet bei der Person, die die Akte kennt – im Bereich und per WhatsApp.", mitarbeiter: "WhatsApp in der Akte kommt über Twilio (Plan §10.4). Bis dahin: Tickets und Telefon." },
        { anker: "kb-tresor", titel: "Der Tresor", kunde: "Auskunft, Datenkopie, Rückscheine, Antworten, Verträge – verschlüsselt in der EU.", mitarbeiter: "Eine fotografierte Mahnung wird erkannt und dem Eintrag zugeordnet. Bitte Kunden um Fotos, nicht um Beschreibungen." },
        { anker: "kb-zugang", titel: "Die Tür", kunde: "Konto eröffnet, Karte mit Termin, Finanzierung wartet – vorqualifiziert.", mitarbeiter: "Hier verdient FIAON das zweite Mal (Partnerprovision) – und der Kunde bekommt, weswegen er kam. Die Bank entscheidet." },
        { anker: "kb-simulator", titel: "Der Simulator", kunde: "Was passiert, wenn … – Hebel umlegen, Wirkung sehen.", mitarbeiter: "Aus Ratlosigkeit wird ein Plan. Zeig ihn im Startgespräch, wenn der Kunde fragt, „was bringt das?“." },
        { anker: "kb-wissen", titel: "Der Burggraben", kunde: "Worauf seine Erfolgsaussicht beruht: anonymisiertes Wissen aus allen Akten.", mitarbeiter: "Das ist die Investoren-Geschichte: Jede Akte macht die nächste besser." },
        { anker: "kb-abo", titel: "Warum das trägt", kunde: `${preis("pro")} im Monat per Überweisung – und in jedem Monat steht, was dafür passiert ist.`, mitarbeiter: "Nach der zwölften Rate fragt FIAON, ob er bleibt. Die Kurve beantwortet das – und deine Provision läuft weiter." },
        { anker: "kb-stufen", titel: "Der Plan", kunde: "Drei Stufen, zehn Funktionen, zwölf Monate – priorisiert.", mitarbeiter: "Was du dem Kunden zeigst, ist teils Plan (Stufe 2/3). Sag ehrlich, was heute live ist und was kommt." },
      ] },
    },
    ratgeber: {
      einleitung: "fiaon.com/ratgeber und fiaon.com/werkzeuge: kostenlose Werkzeuge, die Interessenten zu uns bringen – und die du im Gespräch benutzt.",
      bloecke: [
        kacheln(
          ["Eintrag prüfen", "/werkzeuge/eintrag-pruefen – fünf Fragen → Einschätzung, ob ein Eintrag angreifbar ist (§ 37a BDSG)."],
          ["Selbstauskunft", "/werkzeuge/selbstauskunft – fertiger Brief für die kostenlose Datenkopie (SCHUFA, KSV1870, CRIF, Intrum)."],
          ["Löschfrist", "/werkzeuge/loeschfrist – taggenaues Löschdatum, 100-Tage-Regel, Restschuldbefreiung."],
          ["Inkassokosten", "/werkzeuge/inkassokosten – zulässige Gebühren nach RVG/§ 13e RDG, Formulierung zur Zurückweisung."],
          ["Verjährung", "/werkzeuge/verjaehrung – Datum nach BGB, Einrede zum Kopieren."],
          ["Karten-Check", "/werkzeuge/karten-check – welche Karte realistisch ist."],
          ["Spielraum", "/werkzeuge/spielraum – Einnahmen, Fixkosten, Richtwert Kartenrahmen."],
          ["Ratgeber", "/ratgeber – Artikel zu Einträgen, Datenkopie, Score, Inkasso, Basiskonto, Österreich, Schweiz. Autorin: Johanna Brecht (Redaktion)."],
        ),
        p("Die Rechner für Löschfrist, Verjährung und Inkassokosten findest du in Kapitel 5 noch einmal – eingebettet, damit du sie im Gespräch benutzen kannst. Sie rechnen deutsche Regeln; für Österreich und die Schweiz gelten andere Fristen (Kapitel 7 und 8)."),
        merk("Ein Werkzeug-Link ist ein gutes Gesprächsende für Interessenten, die noch nicht kaufen: „Rechnen Sie es in Ruhe nach – und wenn Sie wollen, dass wir es übernehmen, wissen Sie, wo wir sind.“"),
      ],
    },
    kontakt: {
      einleitung: "fiaon.com/kontakt: Telefon, E-Mail, ein KI-Assistent, der die Plattform kennt – und „Dringend melden“.",
      bloecke: [
        ul(
          `Support: ${SUPPORT.telefon} · ${SUPPORT.email}. Die Nummern stehen auch im Kundenbereich und im Kundenportal von FIAON Global.`,
          "KI-Assistent: Antwortet Interessenten und Kunden auf Fragen zu FIAON und Bonität – mit demselben Wissen, das dieser Academy zugrunde liegt (shared/fiaon-wissen.ts). Er hat keinen Zugriff auf Kundendaten und sagt das auch.",
          "„Dringend melden“: Erzeugt sofort eine Aufgabe mit Priorität „heute“ in der Liste der Geschäftsführung – oder, wenn der Kunde eingeloggt ist und „Ansprechpartner“ wählt, direkt bei dir unter Tasks.",
          "Anliegen aus dem Kundenbereich (Hilfe) landen unter Tickets – eigene Kunden zuerst, dann der Pool.",
        ),
        merk("Wenn ein Kunde dich nicht erreicht, erreicht er FIAON trotzdem. Deine Aufgabe: das, was ankommt, am selben Tag beantworten."),
      ],
    },
    office: {
      einleitung: "Dein Arbeitsplatz: das FIAON Office. Englische Raumnamen, deutsche Inhalte, per Du. Drei Gruppen: Workspace · Team · Me.",
      bloecke: [
        tab(["Raum", "Was drin ist", "Womit du arbeitest"],
          ["Dashboard", "Heute: Termine, Rückrufe, offene Raten deiner Kunden, Aufgaben, Leads seit gestern; Tagesziel; Live-Uhr", "Ein-Klick-Anruf, Akte, „Nächster Kunde“"],
          ["Pipeline", "Alle deine Kunden nach Phase: Interessent · wartet auf Zahlung · Startgespräch · aktiv · Rate offen · Karte beantragt · pausiert", "Filter, Suche, Akte (Verlauf, Auskunft, Raten, Schreiben), KI-Erklärer"],
          ["Calendar", "Deine Termine (Startgespräche, Rückrufe) in Europe/Berlin", "Buchen nach Verfügbarkeit, Erinnerungen 24 h und 1 h laufen automatisch"],
          ["Tasks", "Aufgaben von der Geschäftsführung und aus „Dringend melden“", "Übernehmen, erledigen, zurückmelden"],
          ["Inbox", "Mails deiner Kunden", "Antworten mit Vorlagen"],
          ["Tickets", "Anliegen der Kunden aus „Hilfe“ und deine Aufträge an das Back-Office", "Status, Antwort, Übergabe"],
          ["Collections", "Offene Raten im eigenen Stamm, Mahnstufen", "Zahlungsvereinbarung, Ergebnis klicken"],
          ["Team", "Wer ist Online / Pause / Offline, Stand-up, Ansagen", "Status setzen, Kurznachricht"],
          ["Feed", "Plattform-Updates, Erfolge, Kundenstimmen, Ansagen", "Lesebestätigung"],
          ["Academy", "Diese Ausbildung", "Kapitel, Übungen, Prüfung, Urkunde"],
          ["Wallet", "Dein Verdienst live: je Rate, Boni, nächste Auszahlung", "Nur bankbestätigte Eingänge"],
          ["Earnings", "Gehaltsrechner: Abschlüsse pro Tag → Monat 1 bis 12", "Paketmix, Haltequote"],
          ["Availability", "Dein Wochenplan (Pflicht, mindestens 15 h)", "Ohne Plan keine Leads und Termine; Erinnerung alle 5 Minuten"],
        ),
        ul(
          "Status in der Kopfzeile: Online oder Pause. Abgemeldet = Offline. Nach vier Minuten ohne Bewegung fragt das Office „Bist du noch da?“ (60-Sekunden-Ring); ohne Antwort → Pause, keine Anrufe, keine neuen Kunden.",
          "Am Handy: Räume in der Schublade (Menü oben links). Alles ist handytauglich – viele arbeiten unterwegs.",
        ),
        merk("Das Office ist für Arbeit gebaut: wenig Text, große Zahlen, ein Klick. Wenn du etwas nicht findest, ist das ein Fehler im Office – melde ihn über Feedback."),
      ],
    },
    hintergrund: {
      einleitung: "Was läuft, während du telefonierst: die Maschine hinter FIAON. Du musst sie nicht bedienen – aber kennen, um dem Kunden zu erklären, warum etwas passiert.",
      bloecke: [
        tab(["Baustein", "Aufgabe", "Was du davon merkst"],
          ["Make + Brevo", "Alle E-Mail- und Nachrichten-Events: Antrag-Erinnerungen, Zahlungsbestätigung, Terminbestätigung/-erinnerung, Raten-Erinnerungen, Mahnungen, Zugangslinks", "Mail-Log in der Akte: was wann an den Kunden ging"],
          ["Facebook → Make „FIAON Lead #1“", "Lead landet per POST /api/leads/intake bei uns; Vorab-Nachricht mit deinem Namen, Foto und Buchungslink", "Neuer Lead im Dashboard, Speed-to-Lead ≤ 5 Minuten"],
          ["Twilio", "Telefonie (DE/AT-Nummern, Aufzeichnung), SMS, künftig WhatsApp in der Akte", "Softphone im Office, Gesprächsblatt, KI-Zusammenfassung"],
          ["Banking Circle (Geschäftskonto)", "Jede Zahlung per Überweisung mit Referenz – die erste wie jede Rate (QR/EPC, Zahlungsdaten per Mail); seit 19.09.2026 der einzige Zahlweg, kein Stripe mehr (E-037)", "Zahlungsdaten im Bereich; „bezahlt“ erst nach Kontoabgleich"],
          ["Kontoabgleich", "Täglich durch das Back-Office: Kontoauszug (Banking Circle) einspielen, Zuordnungen bestätigen", "Status springt von „Kunde meldet Zahlung“ auf „Bezahlt“; deine Provision entsteht"],
          ["Abo-Motor + Mahnstufen", "Erzeugt jede Rate, erinnert Tag 0/3/7, mahnt Tag 14/21", "Collections zeigt dir, wer an Tag 14 deinen Anruf braucht"],
          ["OpenAI (gpt-4.1-mini)", "KI-Assistent auf /kontakt, KI-Erklärer in der Akte, Gesprächszusammenfassung, dieser Simulator", "Erklärungen in drei Sätzen – prüfen, nicht blind weitergeben"],
          ["Datenbank (Render, Frankfurt)", "Alles, was Kunden betrifft – Produktion, verschlüsselt, EU", "Jeder Klick ist ein Datensatz. Nichts „mal eben“ ändern."],
        ),
        warn("Zahlungen werden nie geglaubt, nur bestätigt. Ein Screenshot ist ein Hinweis, der Kontoabgleich ist die Wahrheit."),
      ],
    },
  },
  test: [
    frage("Was sieht der Kunde direkt nach der Unterschrift im Antrag?", ["Die Startseite", "Die Zahlungsdaten seiner ersten Monatsrate mit QR-Code", "Die Bonitätsauskunft", "Ein Kreditangebot"], 1, "Betrag, Bankdaten, Verwendungszweck und QR-Code – dazu „Ich habe überwiesen“ und ein Rückruf, falls er vor der Überweisung Fragen hat."),
    frage(`Was kostet FIAON Start im Monat?`, [preis("start"), preis("pro"), preis("ultra"), preis("highend")], 0, "Preise kommen aus dem Paketkatalog."),
    frage("Die Bonitätsauskunft ohne Paket …", ["ist ein Abo", `kostet ${auskunftEinzeln} einmalig und erzeugt nie eine Rate`, "ist in jedem Paket enthalten", "gibt es nur für Geschäftskunden"], 1, `Einmalkauf, kein Abo. Mit laufendem Paket kostet sie ${auskunftMitPaket}.`),
    frage("Welche Unterlagen braucht der Kunde im Bereich?", ["Steuerbescheid", "Kontoauszug der letzten drei Monate und Ausweis – Handyfoto genügt", "Arbeitsvertrag", "Mietvertrag"], 1, "Fehlende Unterlagen sind der häufigste Grund, warum es nicht weitergeht."),
    frage("Wo landet ein Anliegen aus „Hilfe“ im Kundenbereich?", ["In deiner privaten Mail", "Unter Tickets im Office – eigene Kunden zuerst", "Bei der SCHUFA", "Nirgends"], 1, "Anliegen sind Datensätze mit Zustand, keine Mails ins Nirgendwo."),
    frage("Was ist FIAON-DEMO?", ["Ein echter Kunde", "Ein Prüfkonto mit echten Zahlungen", "Ein festes Demo-Konto mit Platzhalterdaten – nie ein Datensatz", "Die Admin-Ansicht"], 2, "Feste Referenz ohne Datenbank, für Präsentationen und diesen Rundgang."),
    frage("Wie wird die erste Rate bezahlt?", ["Bar beim Startgespräch", "Immer direkt per Überweisung mit Zahlungsreferenz – genau wie jede weitere Rate", "Stripe", "PayPal"], 1, "Stripe ist komplett entfernt; jede Zahlung ist eine Überweisung."),
    frage("Was passiert nach vier Minuten ohne Maus oder Tastatur im Office?", ["Nichts", "„Bist du noch da?“ mit 60-Sekunden-Ring – ohne Antwort Pause", "Automatische Abmeldung", "Der Kunde wird angerufen"], 1, "Pause heißt: keine Anrufe, keine neuen Kunden."),
  ],
};
