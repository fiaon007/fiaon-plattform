// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — PRESSE UND MEDIEN (25.11.2026, E-532) · FG · 55
//
// Für Redaktionen (und für alle, die „FIAON Presse“ suchen): das Unternehmen in wenigen Sätzen, die prüfbaren Fakten
// und der Weg zu uns. Die Presse-Zeile („Zitiert in Die Presse …“) steht NICHT im Text — die Vorlage setzt sie genau
// einmal je Seite im Vertrauens-Band (global-seite.tsx → GlobalVertrauen, Leitfaden 6.1 und 6.3).
// Der Definitionssatz (Leitfaden 9.4) ist das Kurzprofil — derselbe Wortlaut wie in Datenblock und /llms.txt.
// Der Registereintrag (3. Juli 2026) steht wie auf /business/was-ist-fiaon-global, selbst nachgeprüft am 25.11.2026:
// FIAON LTD, 17318250, Private limited Company, Active, 128 City Road, London EC1V 2NX.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite } from "../typen";
import { satz, weitererSatz } from "../../fiaon-global-saetze";
import { FIAON_FIRMA as F, hotlinesText, hotlinesSatz } from "../../fiaon-firma";
// E-530 Korb A Teil 2 (25.11.2026): der Name des Gründers als Link auf seine Personenseite (A3) — Karte in „Mehr über FIAON Global“.
import { gruenderKarte } from "../e530-a2";
// E-637 (23.12.2026): Pressemappe für Redaktionen und Podcasts — Vorstellung, Themen, Einstiegsfragen, Bilder und Daten.
// Ohne Herkunft im Text: Die Seite nennt die Finanzierung (Definitionssatz), Österreich steht deshalb nur auf der Personenseite.
import { PRESSE_DATEIEN } from "../../fiaon-presse-dateien";

const STAND = "2026-11-25";
const DEFINITION = weitererSatz("DEFINITION");

export const SEITE: GlobalSeite = {
  pfad: "/business/presse",
  art: "partner",
  seo: {
    titel: "FIAON Presse: Interviews, Fakten, Bilder — FIAON Global",
    beschreibung: "Pressemappe von FIAON Global: Justin Schwarzott als Gesprächspartner, Themen für Interviews und Podcasts, Fakten, Daten und Bildmaterial.",
  },
  stand: "2026-12-23", // E-629: gegengelesen, Zahlen 2027
  erschienen: STAND,
  kennung: "FG · 55",
  auge: "FIAON Global · Presse",
  h1: "Presse und Medien.",
  h1b: "Fakten für Ihre Berichterstattung.",
  lead: `Für Redaktionen und Podcasts: ${F.director} als Gesprächspartner, Themen und Einstiegsfragen, die prüfbaren Fakten und Bildmaterial zum Herunterladen.`,
  ziffern: [
    { wert: F.companyNo, label: "Companies House (England und Wales)" },
    { wert: "DE · EN", label: "Anfragen auf Deutsch und Englisch" },
    { wert: "London", label: `Sitz der ${F.name}` },
  ],
  blick: [
    ["Unternehmen", `${F.name}, London — FIAON Global ist ihre Unternehmensberatung für US-Gesellschaften`],
    ["Register", `Companies House (England und Wales), Nr. ${F.companyNo}, Eintrag vom 3. Juli 2026`],
    ["Gründer", `${F.director}, Director der ${F.name}`],
    ["Sitz", `${F.strasse}, ${F.ortZeile}, ${F.land}`],
    ["Pressekontakt", `${F.email}, Betreff „Presse“`],
    ["Telefon", `${hotlinesText("de")}, werktags`],
    ["Sprachen", "Deutsch und Englisch"],
  ],
  kurz: DEFINITION,
  bloecke: [
    {
      typ: "karten", id: "vorstellung", h2: `${F.director} vorstellen`, spalten: 3,
      lead: "Drei fertige Texte zum Übernehmen, für die Anmoderation, die Folgenbeschreibung und den Artikel.",
      karten: [
        { tag: "Ein Satz", titel: "Für die Anmoderation", text: `${F.director} ist Gründer und Director der ${F.name} in London und bringt mit FIAON Global Unternehmer aus dem deutschsprachigen Raum mit einer eigenen Gesellschaft in die USA.` },
        { tag: "Kurz", titel: "Für die Folgenbeschreibung", text: `${F.director} hat im Juli 2026 die ${F.name} in London gegründet. Mit FIAON Global begleitet er Unternehmer aus dem deutschsprachigen Raum von der Wahl des Bundesstaats bis zur laufenden Betreuung ihrer US-Gesellschaft. Er verantwortet den Vergleich aller 50 US-Staaten und die Rechner auf fiaon.com.` },
        { tag: "Ausführlich", titel: "Für den Artikel", text: `${F.director} ist Gründer und Director der ${F.name}, die seit dem 3. Juli 2026 im britischen Register steht (Companies House, Nr. ${F.companyNo}). Unter der Marke FIAON Global gründet und betreut sein Team US-Gesellschaften für Unternehmer aus dem deutschsprachigen Raum. Er verantwortet die Ratgeber und Rechner auf fiaon.com, in denen jede Gebühr und jede Frist ihre amtliche Quelle nennt. Im November 2026 ordnete er für eine Tageszeitung ein, ab wann sich eine eigene US-Gesellschaft rechnet.` },
      ],
    },
    {
      typ: "karten", id: "themen", h2: "Themen für ein Gespräch", spalten: 2,
      lead: `Darüber spricht ${F.director}, auf Deutsch oder Englisch, per Video, am Telefon oder vor Ort.`,
      karten: [
        { tag: "Strategie", titel: "Wann sich eine eigene US-Gesellschaft lohnt", text: "Und wann der Export aus der Heimat die bessere Wahl bleibt." },
        { tag: "Standort", titel: "Der Mythos Delaware", text: "Was eine LLC in den einzelnen Staaten jedes Jahr kostet und warum der bekannteste Staat selten den niedrigsten Unterhalt hat." },
        { tag: "Pflichten", titel: "Die Fristen, die Gründer übersehen", text: "Form 5472, Franchise Tax und Sales Tax, verständlich erklärt." },
        { tag: "Zölle", titel: "Was Exporteure jetzt regeln", text: "Lieferbedingungen, Zollkosten und Verträge mit US-Händlern." },
        { tag: "Aufbau", titel: "Ein junges Unternehmen mit eigener KI", text: "Welche Arbeit die Software übernimmt und wo Menschen das letzte Wort haben." },
        { tag: "Ihr Thema", titel: "Etwas anderes?", text: `Schreiben Sie uns die Frage, die Ihr Publikum beschäftigt: ${F.email}, Betreff „Presse“.` },
      ],
    },
    {
      typ: "text", id: "einstieg", h2: "Sechs Fragen zum Einstieg",
      absaetze: ["Wer das Thema zum ersten Mal behandelt, kommt mit diesen Fragen direkt zum Kern:"],
      punkte: [
        "Braucht ein Unternehmen eine eigene Gesellschaft, um in die USA zu verkaufen?",
        "Woran erkennt man den richtigen Bundesstaat?",
        "Was kostet eine US-Gesellschaft im zweiten Jahr, wenn der Reiz des Neuen vorbei ist?",
        "Welche Meldung wird am häufigsten vergessen, und was passiert dann?",
        "Was ändert sich durch die Zölle an einem ganz normalen Liefervertrag?",
        "Welche Aufgaben gibt ein junges Unternehmen heute an die KI ab?",
      ],
    },
    {
      typ: "text", id: "kurzprofil", h2: "FIAON Global in wenigen Sätzen",
      absaetze: [
        DEFINITION,
        `Die ${F.name} ist eine Private Limited Company nach dem Recht von England und Wales mit Sitz in London. Geschäftsführer (Director) ist der Gründer ${F.director}.`,
        "Wir arbeiten auf Deutsch und auf Englisch, für Unternehmen, Gründer und Privatpersonen, die eine US-Gesellschaft aufbauen.",
      ],
    },
    {
      typ: "tabelle", id: "fakten", h2: "Fakten für Redaktionen",
      lead: "Die Angaben zum Unternehmen — prüfbar im Register und in den Unterlagen, die jeder Klient vor der Unterschrift erhält.",
      kopf: ["Merkmal", "Angabe"],
      zeilen: [
        ["Name", `FIAON Global — die Unternehmensberatung der ${F.name} für US-Gesellschaften`],
        ["Rechtsform", "Private Limited Company, England und Wales"],
        ["Register", `Companies House, Nr. ${F.companyNo}, Eintrag vom 3. Juli 2026`],
        ["Sitz", `${F.strasse}, ${F.ortZeile}, ${F.land}`],
        ["Leitung", `${F.director} (Director), Gründer`],
        ["Tätigkeit", "Gründung von US-Gesellschaften, laufende Betreuung und Begleitung auf dem Weg zur Finanzierung"],
        ["Recht und Steuern", "Partner-Anwälte und US-Steuerberater (CPA) mit eigener Zulassung"],
        ["Zahlung", `Klienten zahlen per Rechnung und Überweisung an die ${F.name}; kein Abo, keine Abbuchung.`],
      ],
    },
    {
      typ: "karten", id: "material", h2: "Bilder und Daten zum Herunterladen", spalten: 2,
      lead: "Frei für die Berichterstattung über FIAON Global und Justin Schwarzott. Ein aktuelles Foto senden wir auf Anfrage.",
      karten: [
        { tag: "Porträt", titel: `${F.director}, 800 × 800 Pixel`, text: "JPG. Dieses Porträt ist mit KI erstellt; bitte so kennzeichnen.", pfad: PRESSE_DATEIEN.portraet },
        { tag: "Wortmarke", titel: "FIAON Global, Navy auf Weiß", text: "PNG für Web und Druck.", pfad: PRESSE_DATEIEN.logoHell },
        { tag: "Wortmarke", titel: "FIAON Global, Weiß auf Navy", text: "PNG für dunkle Flächen.", pfad: PRESSE_DATEIEN.logoDunkel },
        { tag: "Karte und Daten", titel: "LLC-Gebühren in allen US-Staaten", text: "Karte, Tabelle und Einbau-Code mit Quellenangabe.", pfad: "/business/bundesstaaten#verwenden" },
      ],
    },
    {
      typ: "text", id: "anfragen", h2: "So erreichen Sie uns",
      absaetze: [
        `Presseanfragen richten Sie an ${F.email} mit dem Betreff „Presse“ — gern mit Ihrem Thema und Ihrem Termin. Für Interviews und Podcasts nimmt sich ${F.director} persönlich Zeit.`,
        `Telefon: ${hotlinesSatz("de")} (werktags, Deutsch und Englisch). Post: ${F.name}, ${F.strasse}, ${F.ortZeile}, ${F.land}.`,
      ],
    },
    {
      typ: "hinweis", id: "hinweise", h2: "Hinweise für die Berichterstattung",
      punkte: [
        `FIAON schreibt sich F-I-A-O-N. Die Internetadresse ist fiaon.com, Vertragspartner ist die ${F.name} in London.`,
        "FIAON Global ist keine Bank und keine Kanzlei. Das Unternehmen gründet US-Gesellschaften und bereitet die Anträge seiner Klienten vor; Kredite vergibt und vermittelt es nicht. Recht und Steuern liegen bei Partner-Anwälten und US-Steuerberatern (CPA) mit eigener Zulassung.",
        "Klienten nennen wir nur mit ihrer schriftlichen Zustimmung.",
      ],
    },
    {
      typ: "karten", id: "mehr", h2: "Mehr über FIAON Global", spalten: 3,
      karten: [
        { tag: "Profil", titel: "Was ist FIAON Global?", text: "Die Unternehmensberatung, ihre Zuständigkeiten und die Fakten mit Quellen.", pfad: "/business/was-ist-fiaon-global" },
        { tag: "Erfahrungen", titel: "Das Mandat von innen", text: "Erstgespräch, Vertrag, Rechnung, Portal und fester Ansprechpartner.", pfad: "/business/erfahrungen" },
        { tag: "Vertragspartner", titel: "Vertragspartner und Partner", text: `Die ${F.name} in London und wer wofür zuständig ist.`, pfad: "/business/partner" },
        gruenderKarte("de"),
      ],
    },
  ],
  fragen: [
    { f: "Was ist FIAON Global?", a: DEFINITION },
    { f: "Wer steht hinter FIAON?", a: `Die ${F.name} mit Sitz in ${F.strasse}, ${F.ortZeile}, eingetragen im Companies House (England und Wales) unter Nr. ${F.companyNo}. Geschäftsführer (Director) ist der Gründer ${F.director}.` },
    { f: "Wie erreiche ich FIAON für eine Presseanfrage?", a: `Per E-Mail an ${F.email} mit dem Betreff „Presse“ oder telefonisch werktags unter ${hotlinesSatz("de")}. Wir antworten schriftlich, auf Deutsch oder Englisch.` },
    { f: `Kann ich ${F.director} für einen Podcast oder ein Interview anfragen?`, a: `Ja. Schreiben Sie an ${F.email} mit dem Betreff „Presse“ und nennen Sie Format, Thema und Wunschtermin. Das Gespräch führt er auf Deutsch oder Englisch.` },
    { f: "Ist FIAON eine Bank?", a: `Nein. ${satz("S8")}` },
  ],
  weiter: ["/business/was-ist-fiaon-global", "/business/erfahrungen", "/business/referenzen", "/business/partner", "/business/ueber-uns"],
  quellen: [
    { titel: `Companies House (England und Wales): ${F.name}, Nr. ${F.companyNo}`, url: `https://find-and-update.company-information.service.gov.uk/company/${F.companyNo}` },
  ],
  schluss: { a: "Ihre Anfrage. ", b: "Unsere Antwort, schriftlich.", text: `Schreiben Sie an ${F.email} — Betreff „Presse“.` },
  prio: 0.5,
};
