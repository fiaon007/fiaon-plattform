// ═══════════════════════════════════════════════════════════════════════════
// RATGEBER FG · 80 — „GESCHÄFT IN DEN USA ERÖFFNEN“ (E-700, 01.01.2027)
//
// Für Menschen, die in den USA eine Tür aufmachen wollen: Laden, Café, Studio, Büro. Was nach der Gründung kommt: Nutzung der Fläche,
// Mietvertrag nach Fuß und Jahr, Umsatzsteuer, Genehmigungen, Visum.
//
// Abgrenzung: llc-gruenden erklärt die Gründung; markteintritt-usa-kosten rechnet Personal und Kapitalbedarf für Unternehmen;
// us-firma-fahrplan ist der Kalender ohne Räume; /business/miami und /business/florida beschreiben Standort und Staat. Hier geht es um
// den Weg bis zur Eröffnung vor Ort. Florida und Miami-Dade sind das durchgehende Beispiel, weil die Regeln je Ort verschieden sind.
//
// Belege, gelesen am 01.01.2027: SBA (Lizenzen je Bund, Staat, Ort; Zoning), Florida DOR DR-1N (Fassung 01/26: Anmeldung vor Aufnahme des
// Geschäfts, je Standort eine eigene), Miami-Dade County (Local Business Tax Receipt, 1. Oktober bis 30. September; Certificate of Use vor der
// Eröffnung), DBPR Hotels and Restaurants (Plan Review, Abnahme), ADA.gov Primer for Small Business, 9 FAM 402.2 und 402.9.
// Mieten im Beispiel sind angenommen und als Annahme benannt.
// Schwester: en/e700/open-a-business.ts (gleicher Aufbau, gleiche Zahlen).
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite, GlobalQuelle } from "../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../fiaon-global";
import { handlung, satz } from "../../fiaon-global-saetze";
import { EIN_PRODUKT } from "../ein-produkt";
import { QUELLEN_WISSEN as Q, QUELLEN_STAATEN, STAAT, IRS } from "../fakten";

const S = "2027-01-01";
const P = EIN_PRODUKT.de;
const FL = STAAT.florida;

const QUELLEN: Record<string, GlobalQuelle> = {
  sba: { titel: "U.S. Small Business Administration: Lizenzen und Genehmigungen", url: "https://www.sba.gov/business-guide/launch-your-business/apply-licenses-permits" },
  flSteuer: { titel: "Florida Department of Revenue: Anmeldung eines Geschäfts (DR-1N)", url: "https://floridarevenue.com/Forms_library/current/dr1n.pdf" },
  flSales: { titel: "Florida Department of Revenue: Sales and Use Tax", url: "https://floridarevenue.com/taxes/taxesfees/Pages/sales_tax.aspx" },
  mdLbt: { titel: "Miami-Dade County: Local Business Tax Receipt", url: "https://www.miamidade.gov/global/service.page?Mduid_service=ser149979632911111" },
  mdCu: { titel: "Miami-Dade County: Certificate of Occupancy und Certificate of Use", url: "https://www.miamidade.gov/global/economy/building/cert-of-occupancy.page" },
  dbpr: { titel: "Florida DBPR: Plan Review für Gastronomie", url: "https://www2.myfloridalicense.com/hotels-restaurants/licensing/plan-review/" },
  ada: { titel: "ADA.gov: A Primer for Small Business", url: "https://www.ada.gov/resources/title-iii-primer/" },
  famB: { titel: "US-Außenministerium: 9 FAM 402.2, Geschäftsreisende (B-1)", url: "https://fam.state.gov/fam/09fam/09fam040202.html" },
  i9: { titel: "USCIS: Formular I-9 für neue Mitarbeiter", url: "https://www.uscis.gov/i-9-central/complete-correct-form-i-9" },
  famE: { titel: "US-Außenministerium: 9 FAM 402.9, Vertragsinvestoren (E-2)", url: "https://fam.state.gov/fam/09FAM/09FAM040209.html" },
};

export const SEITE: GlobalSeite = {
  pfad: "/business/wissen/geschaeft-in-den-usa-eroeffnen",
  art: "wissen",
  seo: {
    titel: "Geschäft in den USA eröffnen: Ablauf, Kosten — FIAON Global",
    beschreibung: "Laden, Café oder Büro in den USA: die acht Schritte bis zur Eröffnung, wer welche Genehmigung erteilt und was die Miete nach US-Rechnung wirklich kostet.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 80",
  auge: "Wissen · Eröffnung vor Ort",
  h1: "Ein Geschäft in den USA eröffnen.",
  h1b: "Acht Schritte bis zum ersten Kunden.",
  lead: "Die Firma zu gründen ist der leichte Teil. Wer in den USA eine Tür aufschließen will, braucht danach die richtige Fläche, einen Mietvertrag, die Anmeldung zur Umsatzsteuer und Genehmigungen von Stadt und Staat. Diese Seite zeigt die Reihenfolge, die Ihnen doppelte Miete und gesperrte Türen erspart.",
  ziffern: [
    { wert: "4", label: "Ebenen können mitreden: Bund, Bundesstaat, County und Stadt" },
    { wert: FL.gruendung, label: "kostet in Florida die Eintragung der Firma samt Registered Agent" },
    { wert: "5.200 $", label: "im Monat kostet unser Beispielladen mit 111 Quadratmetern, alles eingerechnet" },
  ],
  blick: [
    ["Zuerst klären", "Dürfen Sie vor Ort selbst arbeiten?"],
    ["Firma", "Im Staat, in dem der Laden liegt"],
    ["Größter Fehler", "Mietvertrag vor der Nutzungsprüfung"],
    ["Vor dem ersten Verkauf", "Anmeldung zur Sales Tax beim Bundesstaat"],
    ["Vor der Eröffnung", "Genehmigung der Stadt oder des County für genau diese Räume"],
    ["Ohne Laden", "Ein Online-Geschäft braucht die Schritte vier, fünf und sieben meist nicht"],
  ],
  kurz: "Sie gründen eine US-Gesellschaft, holen die Steuernummer EIN und das Geschäftskonto, prüfen die Nutzung der Fläche und unterschreiben erst dann den Mietvertrag. Danach melden Sie die Umsatzsteuer an und holen die Genehmigungen der Stadt, des County und des Staats. Eine einzige „Gewerbeanmeldung“ für alles gibt es nicht. Wollen Sie selbst im Laden stehen, gehört das passende Visum an den Anfang des Plans.",
  bloecke: [
    {
      typ: "etappen", id: "schritte", h2: "Business in den USA starten: die acht Schritte",
      lead: "Die Reihenfolge ist der halbe Erfolg. Jeder Schritt braucht ein Ergebnis aus dem vorigen.",
      etappen: [
        { titel: "Aufenthalt klären", text: "Für Gespräche, Besichtigungen und Vertragsverhandlungen reicht meist eine ESTA. Hinter der Theke stehen dürfen Sie damit nicht. Wer den Laden selbst führt, plant ein Arbeitsvisum wie E-2 ein, oder stellt von Anfang an jemanden vor Ort an." },
        { titel: "Gesellschaft gründen", text: `Gründen Sie in dem Bundesstaat, in dem die Tür aufgeht. Eine Firma aus Delaware mit Laden in Florida zahlt in beiden Staaten. In Florida kostet die Eintragung ${FL.gruendung}.` },
        { titel: "Steuernummer und Konto", text: `Ohne EIN gibt es weder Konto noch Genehmigungen. Die IRS bearbeitet den Antrag ${IRS.einDauer}.` },
        { titel: "Fläche und Nutzung prüfen", text: "Jede Stadt legt fest, was wo erlaubt ist. Das heißt Zoning. Fragen Sie das Amt mit der genauen Anschrift, ob Ihre Nutzung dort zulässig ist, und lassen Sie sich die Antwort schriftlich geben." },
        { titel: "Mietvertrag schließen", text: "Erst jetzt. Nehmen Sie eine Klausel auf, nach der Sie zurücktreten können, falls die Genehmigung ausbleibt. Gewerbliche Mietverträge laufen oft mehrere Jahre, und Vermieter verlangen von jungen Firmen häufig eine persönliche Haftung." },
        { titel: "Umsatzsteuer anmelden", text: "Verkaufen Sie Waren, melden Sie sich vor dem ersten Verkauf beim Bundesstaat an. Florida verlangt für jeden Standort eine eigene Anmeldung." },
        { titel: "Genehmigungen holen", text: "Je nach Ort und Branche kommen Betriebserlaubnis, Nutzungsbescheinigung, Brandschutz, Gesundheitsamt und Berufslizenz zusammen. Die Tabelle unten zeigt, wer wofür zuständig ist." },
        { titel: "Personal, Versicherung, Eröffnung", text: "Spätestens am ersten Arbeitstag füllt jeder Mitarbeiter seinen Teil des Formulars I-9 aus. Ihre Firma braucht eine Haftpflicht. Der Vermieter will den Versicherungsnachweis meist schon bei der Schlüsselübergabe sehen." },
      ],
    },
    {
      typ: "tabelle", id: "genehmigungen", h2: "Wer welche Genehmigung erteilt",
      lead: "Die Regeln hängen an der Anschrift. Als Beispiel steht rechts Miami-Dade in Florida; in Texas oder New York heißen die Papiere anders, die Ebenen bleiben gleich.",
      kopf: ["Ebene", "Worum es geht", "Beispiel Miami-Dade"],
      zeilen: [
        ["Bund", "Nur bestimmte Tätigkeiten, etwa Einfuhr und Großhandel von Alkohol, Luftfahrt, Rundfunk", "Für Boutique, Café oder Studio meist nichts"],
        ["Bundesstaat", "Umsatzsteuer, Berufe mit Lizenz, Gastronomie", "Sales Tax beim Department of Revenue; Restaurants brauchen die Lizenz des DBPR mit Abnahme vor der Eröffnung"],
        ["County", "Jährliche Betriebserlaubnis", "Local Business Tax Receipt, gültig vom 1. Oktober bis zum 30. September"],
        ["Stadt", "Nutzung der Räume, Umbau, Brandschutz, oft eine eigene Betriebserlaubnis", "In einer Stadt sind beide Nachweise nötig, der des County und der der Stadt; außerhalb der Städte erteilt das County das Certificate of Use"],
      ],
      fuss: [
        "Wer in Miami-Dade ohne Certificate of Use öffnet, riskiert ein Bußgeld. Es kann auch den Eigentümer des Gebäudes treffen.",
        "Stand: 1. Januar 2027.",
      ],
    },
    {
      typ: "tabelle", id: "miete", h2: "Ein Beispiel mit Zahlen: die Miete nach US-Rechnung",
      lead: "In den USA steht im Inserat ein Preis je Quadratfuß und Jahr, häufig mit dem Zusatz NNN (triple net). Dann kommen Grundsteuer, Gebäudeversicherung und Instandhaltung obendrauf. Wir rechnen einen Laden mit 1.200 Quadratfuß durch, das sind rund 111 Quadratmeter. Die Preise sind angenommen.",
      kopf: ["Posten", "Rechnung", "Im Monat"],
      zeilen: [
        ["Grundmiete", "1.200 Quadratfuß × 40 $ im Jahr = 48.000 $", "4.000 $"],
        ["Nebenkosten (NNN)", "1.200 Quadratfuß × 12 $ im Jahr = 14.400 $", "1.200 $"],
        ["Zusammen", "62.400 $ im Jahr", "5.200 $"],
        ["Kaution, einmalig", "Drei Monate, hier angenommen", "15.600 $"],
      ],
      fuss: [
        "Im Inserat stand „40 $“. Tatsächlich zahlen Sie 30 % mehr als die Grundmiete.",
        "Bis zur Eröffnung nach drei Monaten Umbau fließen in diesem Beispiel 31.200 $ für Miete und Kaution, ohne eine einzige Einnahme.",
        "Florida erhebt seit dem 1. Oktober 2025 keine Sales Tax mehr auf Gewerbemieten. Ältere Rechenbeispiele im Netz enthalten sie noch.",
      ],
    },
    {
      typ: "tabelle", id: "vergleich", h2: "Online, Büro oder Laden: was Sie jeweils brauchen",
      kopf: ["", "Online-Geschäft", "Büro", "Laden oder Café"],
      zeilen: [
        ["Gesellschaft, EIN, Konto", "Ja", "Ja", "Ja"],
        ["Mietvertrag in den USA", "Nein", "Ja, oft auch tageweise", "Ja, meist über Jahre"],
        ["Genehmigung für Räume", "Nein", "Häufig", "Immer prüfen"],
        ["Anmeldung zur Sales Tax", "Wenn Sie Waren verkaufen und die Schwellen erreichen", "Nur bei Warenverkauf", "Vor dem ersten Verkauf"],
        ["Arbeitsvisum für Sie", "Nein, solange Sie von zu Hause arbeiten", "Ja, wenn Sie dort arbeiten", "Ja, wenn Sie dort arbeiten"],
      ],
      fuss: ["Unsere Meinung: Testen Sie Ihr Angebot zuerst online oder auf einer Messe. Ein Laden ist der teuerste Weg, um herauszufinden, ob Amerikaner kaufen."],
    },
    {
      typ: "text", id: "visum", h2: "Darf ich in meinem eigenen Laden arbeiten?",
      absaetze: [
        "Eine US-Firma zu besitzen ist jedem erlaubt. Für sie in den USA zu arbeiten ist eine andere Frage. Mit ESTA oder B-1-Visum dürfen Sie verhandeln, besichtigen und Verträge schließen. Kasse, Küche und Personalführung gehören nicht dazu.",
        "Der übliche Weg für Inhaber aus Deutschland, Österreich und der Schweiz ist das E-2-Visum für Investoren. Das Geld muss dafür gebunden und im Risiko sein, und das Geschäft muss kurz vor dem Start stehen. Standorte anzusehen und Entwürfe zu unterschreiben reicht nicht.",
        "Planen Sie beides zusammen. Geld für Umbau, Einrichtung und Warenlager zählt zur Investition, die Miete in der Regel nur mit dem Betrag eines Monats, es sei denn, sie ist im Voraus bezahlt. Eine Bedingung im Mietvertrag für den Fall, dass das Visum ausbleibt, schützt Sie vor Jahren ohne Nutzung.",
      ],
    },
    {
      typ: "text", id: "fehler", h2: "Fünf Fehler, die Geld kosten",
      absaetze: ["Diese fünf lassen sich mit einer Woche Geduld vermeiden."],
      punkte: [
        "Mietvertrag vor der Nutzungsprüfung: Steht im Zoning „Büro“, dürfen Sie dort kein Café eröffnen. Die Miete läuft trotzdem.",
        "Firma im falschen Staat: Eine LLC in Wyoming spart nichts, wenn der Laden in Florida steht. Sie muss sich dort zusätzlich anmelden und zahlt zweimal.",
        "Erster Verkauf ohne Anmeldung zur Sales Tax: Den Betrag schuldet dann Ihre Firma, auch wenn der Kunde ihn nie bezahlt hat.",
        "Barrierefreiheit vergessen: Läden müssen Hindernisse beseitigen, soweit das ohne großen Aufwand möglich ist. Für Neubau und Umbau gelten feste Maße.",
        "Zu knapp geplant: Drei Monate Umbau sind drei Monate Miete. Rechnen Sie eine Reserve für ein halbes Jahr ein.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "Was FIAON Global dabei übernimmt",
      absaetze: [
        "Wir gründen die Gesellschaft, beantragen die EIN und bereiten das Geschäftskonto vor. Im ersten Jahr stellen wir den Registered Agent und führen den Pflichtenkalender, damit neben Baustelle und Warenbestellung keine Frist untergeht.",
        "Mietvertrag, Visum und örtliche Genehmigungen gehören in die Hände von Fachleuten vor Ort. Wir sagen Ihnen, welche Unterlagen Ihrer Gesellschaft sie brauchen, und liefern sie vollständig.",
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
      punkte: [
        "Genehmigungen sind Sache des Orts. Zwei Läden in derselben Straße können zu verschiedenen Städten gehören und verschiedene Papiere brauchen.",
        "Die Mieten in der Tabelle sind Annahmen zum Mitrechnen und keine Marktpreise.",
        satz("S10", "de"),
        satz("S8", "de"),
        GLOBAL_PFLICHTHINWEIS.de[0],
        GLOBAL_PFLICHTHINWEIS.de[1],
      ],
    },
    {
      typ: "verzeichnis", id: "verwandt", h2: "Zu den einzelnen Schritten",
      eintraege: [
        { pfad: "/business/us-firmengruendung", tag: "Gründung", titel: "Firma in den USA gründen" },
        { pfad: "/business/wissen/e2-visum", tag: "Visum" },
        { pfad: "/business/wissen/sales-tax-usa", tag: "Umsatzsteuer" },
        { pfad: "/business/wissen/markteintritt-usa-kosten", tag: "Budget" },
      ],
    },
  ],
  fragen: [
    { f: "Kann ich als Deutscher ein Geschäft in den USA eröffnen?", a: "Ja. Eine US-Gesellschaft darf Ihnen gehören, ohne dass Sie in den USA wohnen oder einen US-Pass haben. Wollen Sie vor Ort selbst arbeiten, brauchen Sie zusätzlich ein Visum, das Arbeit erlaubt. Für Inhaber ist das häufig das E-2-Visum." },
    { f: "Was kostet es, ein Geschäft in den USA zu eröffnen?", a: `Die Behörden sind der kleinste Posten: In Florida kosten Eintragung ${FL.gruendung} und Jahresbericht ${FL.jahr}. Teuer sind Räume und Umbau. In unserem Beispiel mit 111 Quadratmetern fließen 31.200 $ für Miete und Kaution, bevor der erste Kunde bezahlt.` },
    { f: "Brauche ich eine Gewerbeanmeldung in den USA?", a: "Eine einheitliche Gewerbeanmeldung wie in Deutschland gibt es nicht. Viele Städte und Countys verlangen eine eigene jährliche Betriebserlaubnis, oft Business License oder Business Tax Receipt genannt. Dazu kommen je nach Branche Lizenzen des Bundesstaats." },
    { f: "Welcher Bundesstaat eignet sich für einen Laden?", a: "Der, in dem Ihre Kunden sind. Die Gesellschaft gründen Sie dann am besten dort. Delaware oder Wyoming bringen einem Laden in einem anderen Staat keinen Vorteil, weil er sich am Standort ohnehin anmelden muss." },
    { f: "Was bedeutet NNN im Mietvertrag?", a: "Triple Net: Sie zahlen zur Grundmiete anteilig Grundsteuer, Gebäudeversicherung und Instandhaltung. Fragen Sie nach den Beträgen der letzten zwei Jahre und nach einer Obergrenze für Erhöhungen. Im Inserat steht meist nur die Grundmiete." },
    { f: "Kann ich den Mietvertrag mit ESTA unterschreiben?", a: "Verträge zu verhandeln und zu schließen gehört zu den Tätigkeiten, die für Geschäftsreisende erlaubt sind. Den Laden zu führen gehört nicht dazu. Nehmen Sie bei der Einreise eine Übersicht Ihrer Termine mit, das erleichtert das Gespräch an der Grenze." },
    { f: "Wie lange dauert es bis zur Eröffnung?", a: "Rechnen Sie in Monaten. Die Gesellschaft ist der schnellste Teil. Steuernummer, Konto, Standortsuche, Umbau und Abnahmen folgen nacheinander. Für Gastronomie prüft Florida zuerst die Pläne der Küche und nimmt den Betrieb vor der Eröffnung ab." },
    { f: "Wie fange ich mit FIAON Global an?", a: `Über „${handlung("angebot", "de")}“ auf dieser Seite. Sie nennen Vorhaben, Bundesstaat und Kapitalrahmen und sehen danach Ihr Honorar als Betrag. Nehmen wir Ihre Prüfung an, beginnt mit der Zahlung die Gründung.` },
  ],
  paket: "global_struktur",
  weiter: ["/business/us-firmengruendung", "/business/wissen/markteintritt-usa", "/business/wissen/esta-geschaeftsreise-usa", "/business/wissen/us-firma-fahrplan"],
  quellen: [
    QUELLEN.sba,
    QUELLEN_STAATEN.florida[0],
    QUELLEN_STAATEN.florida[1],
    QUELLEN.flSteuer,
    QUELLEN.flSales,
    QUELLEN.mdLbt,
    QUELLEN.mdCu,
    QUELLEN.dbpr,
    QUELLEN.ada,
    QUELLEN.famB,
    QUELLEN.famE,
    QUELLEN.i9,
    Q.ein,
  ],
};
