import type { FeldSeite } from "../typen";

const s: FeldSeite = {
  slug: "ueber-uns",
  seo: {
    titel: "Über uns: Unternehmensberatung in London — FIAON Global",
    beschreibung: "FIAON Global ist die internationale Unternehmensberatung der FIAON LTD in London. Wer Ihr Mandat führt, was im Register steht und wie Sie uns prüfen.",
  },
  held: {
    form: "geteilt", bild: "strasse", alt: "Modell einer Londoner Häuserzeile, ein Haus ist blau.",
    bilder: [
      { bild: "p-florentine", name: "Florentine Lombardi", zeile: "Geschäftsführerin", ziel: "#k-anlaesse" },
      { bild: "p-justin", name: "Justin Schwarzott", zeile: "Gründer, Geschäftsführer", nachweis: "Porträt mit KI erstellt", ziel: "#k-anlaesse" },
      { bild: "p-daniel", name: "Daniel Stripling", zeile: "Leitung Vertrieb", ziel: "#k-anlaesse" },
    ],
    h1: "Drei Namen,", h1b: "ein Haus.",
    lead: "FIAON Global ist eine internationale Unternehmensberatung mit Sitz in London. Wir sind jung, wir sind wenige, und Sie wissen, mit wem Sie sprechen.",
    werkzeug: { titel: "Angaben nachprüfen", zeile: "Sechs Punkte, jeder mit Quelle" },
  },
  abschnitte: [
    { art: "satz", ton: "nacht", text: "Wir helfen Unternehmern über Grenzen. Von einem Markt in den nächsten, von einer Generation zur anderen, von der Idee zur Finanzierung.", dazu: "Der Schwerpunkt liegt in den USA: eigene Gesellschaft, Firmenkarten, Kapital. Darum herum ist gewachsen, was Inhaber auf diesem Weg brauchen." },
    {
      art: "lagen", ton: "tiefe", form: "streifen", auge: "Die Menschen", h2: "Wer sich um Ihr Mandat kümmert.",
      punkte: [
        { titel: "Justin Schwarzott", text: "Hat FIAON gegründet und ist als Director im britischen Handelsregister eingetragen. Führt Erstgespräche und verantwortet jedes Mandat. Porträt mit KI erstellt.", bild: "p-justin" },
        { titel: "Florentine Lombardi", text: "Führt Gespräche mit Klienten und begleitet sie nach der Unterschrift weiter. Wer bei uns ein Mandat hat, kennt ihre Stimme.", bild: "p-florentine" },
        { titel: "Daniel Stripling", text: "Nimmt Anfragen auf, hört zu und findet heraus, wer im Haus der Richtige ist. Vereinbart Ihr Erstgespräch.", bild: "p-daniel" },
      ],
    },
    {
      art: "werkzeug", ton: "papier", auge: "Register und Impressum", h2: "Diese Angaben können Sie nachprüfen.", lead: "Sechs Angaben über uns, jede mit der Stelle, an der sie steht: im britischen Handelsregister oder in unserem Impressum.",
      hinweis: "Registerangaben gelesen am 23. Dezember 2026. Das britische Register führt die gemeldeten Angaben, prüft sie aber nicht auf Richtigkeit.",
      klartext: "Firma: FIAON LTD, private limited company. Nummer im Companies House: 17318250. Eingetragen am 3. Juli 2026, Status aktiv. Anschrift: 128 City Road, London EC1V 2NX. Director: Justin Schwarzott. Telefon: +49 89 41434379. Das vollständige Impressum steht auf fiaon.com.",
    },
    {
      art: "text", ton: "tiefe", h2: "Warum es uns gibt.",
      absaetze: [
        "Ein großes Haus schickt Ihnen ein Team und eine Rechnung, die dazu passt. Ein Formulardienst schickt Ihnen einen Link. Dazwischen liegt der Betrieb mit zehn, dreißig oder achtzig Menschen, dessen Inhaber beides nicht gebrauchen kann.",
        "Für ihn arbeiten wir. Mit festem Honorar, mit einem Menschen am Telefon und mit Partnern, die für Recht und Steuern zugelassen sind.",
        "Gegründet wurde die Gesellschaft im Juli 2026. Wir schreiben das hin, weil Sie es ohnehin im Register finden.",
      ],
      seite: { titel: "In Zahlen", punkte: ["Dreiundzwanzig Leistungen in sieben Feldern", "Ein Vertragspartner: FIAON LTD, London", "Rufnummern in München, London und Miami", "Gespräche auf Deutsch und Englisch"] },
    },
    { art: "bildband", bild: "london", film: "london", alt: "Stadtmodell von London mit der Themse und einem blauen Turm.", satz: "London ist unser Sitz. Am Telefon sind wir dort, wo Sie sind.", zeile: "Vertrag und Rechnung kommen von der FIAON LTD, 128 City Road." },
    {
      art: "grenzen", ton: "tiefe", h2: "Was wir anderen überlassen.",
      punkte: [
        { titel: "Recht und Steuern", text: "Dafür gibt es Anwälte und Steuerberater mit eigener Zulassung. Diese beauftragen Sie selbst, und wir arbeiten ihnen zu." },
        { titel: "Geldanlage", text: "Wir vermitteln keine Beteiligungen und verwalten kein Vermögen. Wer Ihnen das am Telefon in unserem Namen anbietet, gehört nicht zu uns." },
        { titel: "Private Darlehen", text: "Unsere Leistungen richten sich an Unternehmen und an Menschen, die eines gründen." },
      ],
    },
    {
      art: "fragen", ton: "nacht", h2: "Fragen zu FIAON Global.",
      fragen: [
        { f: "Wer beantwortet rechtliche und steuerliche Fragen?", a: "Partner mit eigener Zulassung, die Sie selbst beauftragen. Wir sind eine Unternehmensberatung, keine Kanzlei." },
        { f: "Warum eine britische Gesellschaft?", a: "London liegt zwischen Europa und Amerika, und dort arbeiten wir. Das Register ist öffentlich und ohne Anmeldung einsehbar." },
        { f: "Sitzen Sie auch in München oder Miami?", a: "Dort haben wir Rufnummern, keine Büros. Sitz der Gesellschaft ist London. Treffen vereinbaren wir, wo es für Ihr Vorhaben sinnvoll ist." },
        { f: "Sind die Bilder auf dieser Seite echt?", a: "Die Porträts von Florentine Lombardi und Daniel Stripling beruhen auf Fotos, das von Justin Schwarzott entstand mit KI aus Fotos von ihm. Alle drei stehen vor demselben nachtblauen Studio-Hintergrund, der nachträglich eingesetzt wurde. Die Gebäude, Räume und Karten auf unseren Leistungsseiten sind Modelle, am Computer gebaut und beleuchtet." },
      ],
    },
  ],
  verwandt: ["so-arbeiten-wir", "erstgespraech", "us-firmengruendung"],
  schluss: { h2: "Lernen Sie uns kennen.", text: "Sie sprechen mit Justin Schwarzott oder Florentine Lombardi, am Telefon oder per Video.", bild: "strasse" },
  quellen: [{ titel: "Companies House, FIAON LTD, Nummer 17318250", url: "https://find-and-update.company-information.service.gov.uk/company/17318250" }],
};
export default s;
