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

const STAND = "2026-11-25";
const DEFINITION = weitererSatz("DEFINITION");

export const SEITE: GlobalSeite = {
  pfad: "/business/presse",
  art: "partner",
  seo: {
    titel: "FIAON Presse: Pressekontakt und Fakten — FIAON Global",
    beschreibung: "Presse und Medien bei FIAON Global: das Unternehmen in wenigen Sätzen, die prüfbaren Fakten der FIAON LTD, London, und der direkte Weg für Anfragen.",
  },
  stand: "2026-12-23", // E-629: gegengelesen, Zahlen 2027
  erschienen: STAND,
  kennung: "FG · 55",
  auge: "FIAON Global · Presse",
  h1: "Presse und Medien.",
  h1b: "Fakten für Ihre Berichterstattung.",
  lead: "Für Redaktionen, die über FIAON Global berichten: das Unternehmen in wenigen Sätzen, die prüfbaren Fakten und der direkte Weg zu uns. Anfragen beantworten wir schriftlich.",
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
      typ: "text", id: "anfragen", h2: "So erreichen Sie uns",
      absaetze: [
        `Presseanfragen richten Sie an ${F.email} mit dem Betreff „Presse“ — gern mit Ihrem Thema und Ihrem Termin. Wir antworten schriftlich und nennen Ihnen, wer für ein Gespräch zur Verfügung steht.`,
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
    { f: "Ist FIAON eine Bank?", a: `Nein. ${satz("S8")}` },
  ],
  weiter: ["/business/was-ist-fiaon-global", "/business/erfahrungen", "/business/referenzen", "/business/partner"],
  quellen: [
    { titel: `Companies House (England und Wales): ${F.name}, Nr. ${F.companyNo}`, url: `https://find-and-update.company-information.service.gov.uk/company/${F.companyNo}` },
  ],
  schluss: { a: "Ihre Anfrage. ", b: "Unsere Antwort, schriftlich.", text: `Schreiben Sie an ${F.email} — Betreff „Presse“.` },
  prio: 0.5,
};
