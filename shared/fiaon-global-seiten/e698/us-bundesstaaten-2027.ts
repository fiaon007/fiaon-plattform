// ═══════════════════════════════════════════════════════════════════════════
// RATGEBER FG · 78 — „US-BUNDESSTAATEN 2027: WAS SICH ÄNDERT“ (E-698, 01.01.2027)
//
// Vorher und nachher für LLCs: Gebühren, Fristen und Steuersätze, die sich zum 1. Januar 2027 ändern. Die Seite erledigt zugleich den
// offenen Punkt aus E-609 (Missouri, Colorado, Nebraska, Texas, Florida im Januar an der amtlichen Quelle nachprüfen).
//
// Abgrenzung: us-gebuehren-fristen-2027 ist die Tabelle für Delaware, Florida, Wyoming und den Bund; /business/bundesstaaten hat zu jedem
// Staat eine eigene Seite. Hier steht nur, was NEU ist, und was das für die Wahl des Staats bedeutet (nichts).
//
// Belege, alle gelesen am 01.01.2027: Delaware Division of Corporations; FTB Kalifornien, Tax News August 2026; RSMo 347.179 und
// 347.740; Pennsylvania DOS und DOR; SDCL 59-11-25; Colorado DOR, DR 1098 (2027) und KPMG vom 14.12.2026 (gilt auch für Corporations,
// Klage gegen Amendment 87 läuft); Büro des Gouverneurs und Secretary of State Nebraska; Senat von Arkansas; Washington DOR;
// Iowa Code § 489.212; Montana SOS; Texas Comptroller; Florida Statutes § 605.0212.
// Bewusst weggelassen, weil die amtliche Seite heute nichts Eindeutiges sagte: Hawaii, New Hampshire, North Carolina.
// Die Rechnung zu Colorado: 25.000 × 3,7 % + 75.000 × 4,2 % + 400.000 × 4,4 % + 250.000 × 7,4 % + 250.000 × 7,9 % = 59.925 $.
// Schwester: en/e698/us-state-changes.ts (gleicher Aufbau, gleiche Zahlen).
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite, GlobalQuelle } from "../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../fiaon-global";
import { satz } from "../../fiaon-global-saetze";
import { EIN_PRODUKT } from "../ein-produkt";
import { QUELLEN_STAATEN, STAAT } from "../fakten";

const S = "2027-01-01";
const P = EIN_PRODUKT.de;
const FL = STAAT.florida;
const WY = STAAT.wyoming;
const DE = STAAT.delaware;

const QUELLEN: Record<string, GlobalQuelle> = {
  ca: { titel: "Franchise Tax Board Kalifornien: Tax News, August 2026", url: "https://www.ftb.ca.gov/about-ftb/newsroom/tax-news/2026/08.html" },
  mo: { titel: "Missouri Revised Statutes § 347.179: Gebühren", url: "https://revisor.mo.gov/main/OneSection.aspx?section=347.179" },
  moZuschlag: { titel: "Missouri Revised Statutes § 347.740: Zuschlag bis 31. Dezember 2026", url: "https://revisor.mo.gov/main/OneSection.aspx?section=347.740" },
  paBericht: { titel: "Pennsylvania Department of State: Annual Reports", url: "https://www.pa.gov/agencies/dos/programs/business/types-of-filings-and-registrations/annual-reports" },
  paGesetz: { titel: "Pennsylvania General Assembly: 15 Pa.C.S. §§ 381 bis 383, Auflösung bei fehlendem Jahresbericht", url: "https://www.palegis.us/statutes/consolidated/view-statute?txtType=HTM&ttl=15&div=0&chpt=3" },
  paSteuer: { titel: "Pennsylvania Department of Revenue: Corporate Net Income Tax", url: "https://www.pa.gov/agencies/revenue/resources/tax-types-and-information/corporation-taxes/corporate-net-income-tax" },
  sd: { titel: "South Dakota Codified Laws § 59-11-25: Frist für den Jahresbericht", url: "https://sdlegislature.gov/Statutes/59-11-25" },
  co: { titel: "Colorado Department of Revenue: DR 1098 (2027), Tabellen zur Lohnsteuer", url: "https://tax.colorado.gov/sites/default/files/2026-11/DR_1098_2027.pdf" },
  coKpmg: { titel: "KPMG: Colorado, neue Steuersätze für 2027 (14. Dezember 2026)", url: "https://kpmg.com/kpmg-us/content/dam/kpmg/pdf/2026/twist-121426-colorado.pdf" },
  neSteuer: { titel: "Gouverneur von Nebraska: Steuersenkungen ab Januar", url: "https://governor.nebraska.gov/gov-pillens-historic-income-tax-cuts-effective-january" },
  neBericht: { titel: "Nebraska Secretary of State: Annual und Biennial Reports", url: "https://sos.nebraska.gov/business-services/annualbiennial-reporting" },
  ar: { titel: "Senat von Arkansas: Steuersenkung ab 2027", url: "https://senate.arkansas.gov/?p=12542" },
  wa: { titel: "Washington Department of Revenue: B&O Tax, Klassen und Sätze", url: "https://dor.wa.gov/taxes-rates/business-occupation-tax/business-occupation-tax-classifications" },
  ia: { titel: "Iowa Code § 489.212: Biennial Report", url: "https://www.legis.iowa.gov/docs/code/489.212.pdf" },
  mt: { titel: "Montana Secretary of State: Jahresbericht 2027 ohne Gebühr, Warnung vor Briefen", url: "https://content.govdelivery.com/accounts/MTSOS/bulletins/42cf2e3" },
  tx: { titel: "Texas Comptroller: Franchise Tax", url: "https://comptroller.texas.gov/taxes/franchise/" },
};

export const SEITE: GlobalSeite = {
  pfad: "/business/wissen/us-bundesstaaten-2027",
  art: "wissen",
  seo: {
    titel: "US-Bundesstaaten 2027: Was sich ändert — FIAON Global",
    beschreibung: "Neue Gebühren, Fristen und Steuersätze für LLCs in den US-Bundesstaaten ab 2027, mit Vorher und Nachher, Rechenbeispiel und amtlichen Quellen.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 78",
  auge: "Wissen · Bundesstaaten",
  h1: "US-Bundesstaaten 2027.",
  h1b: "Was sich für LLCs ändert.",
  lead: "Zum Jahreswechsel haben mehrere US-Bundesstaaten Gebühren, Fristen und Steuersätze geändert. Wir haben die Angaben am 1. Januar 2027 an den amtlichen Seiten geprüft und stellen alt neben neu. Am Ende steht unsere Meinung dazu, ob Sie deshalb den Bundesstaat wechseln sollten.",
  ziffern: [
    { wert: "9", label: "Bundesstaaten mit geprüften Änderungen stehen in der Übersicht" },
    { wert: DE.jahr, label: "kostet die Jahressteuer in Delaware erstmals, fällig am 1. Juni 2027" },
    { wert: "45 $", label: "kostet die Online-Eintragung in Missouri, fünf Dollar weniger als 2026" },
  ],
  blick: [
    ["Gestiegen", "Delaware bei der Jahressteuer, Colorado bei hohen Gewinnen, Washington bei den Einnahmen"],
    ["Gesunken", "Missouri, Kalifornien im ersten Jahr, Nebraska, Pennsylvania, Arkansas"],
    ["Strenger", "Pennsylvania kann LLCs ohne Jahresbericht ab dem Bericht für 2027 auflösen"],
    ["Flexibler", "South Dakota lässt Sie die Frist für den Jahresbericht wählen"],
    ["Unverändert", `Florida mit ${FL.gruendung} für die Eintragung, Wyoming mit ${WY.gruendung}, Texas bei der Umsatzgrenze`],
  ],
  kurz: "Für eine kleine LLC ändert sich 2027 wenig, und es geht meist um zweistellige Beträge. Spürbar sind vier Punkte: Delaware verlangt am 1. Juni erstmals 400 $ statt 300 $. Kalifornien halbiert die Jahressteuer im ersten Jahr auf 400 $. Pennsylvania kann Gesellschaften auflösen, deren Bericht fehlt. Colorado besteuert Gewinne über 500.000 $ deutlich höher. Den Bundesstaat zu wechseln lohnt sich deswegen fast nie.",
  bloecke: [
    {
      typ: "tabelle", id: "gebuehren", h2: "Gebühren und Regeln beim Register",
      lead: "Diese Änderungen betreffen jede LLC im jeweiligen Staat, auch eine ohne Gewinn.",
      kopf: ["Bundesstaat", "Bisher", "Neu"],
      zeilen: [
        ["Delaware", "300 $ Jahressteuer, zuletzt am 1. Juni 2026 für das Jahr 2025", `${DE.jahr} Jahressteuer, erstmals am 1. Juni 2027 für das Jahr 2026`],
        ["Kalifornien", "800 $ Jahressteuer schon im ersten Jahr", "400 $ im ersten Jahr, wenn das erste Steuerjahr 2027, 2028 oder 2029 beginnt; danach 800 $"],
        ["Missouri", "Eintragung online 50 $, auf Papier 105 $", "Online 45 $, auf Papier 100 $; der Zuschlag von 5 $ ist Ende 2026 ausgelaufen"],
        ["Pennsylvania", "Fehlender Jahresbericht blieb ohne Auflösung", "Sechs Monate nach der Frist darf die Behörde das Verfahren beginnen, nach ihrem Brief bleiben 60 Tage; erstmals beim Bericht für 2027"],
        ["South Dakota", "Jahresbericht im Monat der Gründung", "Sie wählen: Monat der Gründung oder 31. Januar"],
      ],
      fuss: ["Stand: 1. Januar 2027. Die Übersicht ist eine Auswahl; weitere Staaten finden Sie auf unseren Staatenseiten."],
    },
    {
      typ: "tabelle", id: "steuern", h2: "Steuersätze",
      lead: "Diese Sätze zählen, wenn Ihre Firma im jeweiligen Staat tatsächlich Geschäft macht. Eine Eintragung allein löst sie in der Regel nicht aus.",
      kopf: ["Bundesstaat", "2026", "2027"],
      zeilen: [
        ["Arkansas, Corporations", "Höchstens 4,3 %", "Höchstens 4,1 %"],
        ["Colorado, Personen und Corporations", "Einheitlich 4,4 %", "Sechs Stufen von 3,7 % bis 8,4 %"],
        ["Nebraska, Personen und Corporations", "Höchstens 4,55 %", "Höchstens 3,99 %"],
        ["Pennsylvania, Corporations", "7,49 %", "6,99 %"],
        ["Washington, Steuer auf Einnahmen im Einzelhandel", "0,471 %", "0,5 %"],
      ],
      fuss: [
        "Gegen die neuen Stufen in Colorado läuft laut KPMG eine Klage (Stand: 14. Dezember 2026). Planen Sie mit den neuen Sätzen und prüfen Sie sie vor der Steuererklärung noch einmal.",
        "Für eine LLC ohne andere Steuerwahl zählt der Satz für Personen, weil ihr Gewinn beim Inhaber versteuert wird.",
      ],
    },
    {
      typ: "tabelle", id: "colorado", h2: "Ein Beispiel mit Zahlen: Colorado",
      lead: "Colorado ist die größte Änderung des Jahres. Die Tabelle rechnet die neuen Stufen für drei Gewinne aus. Es sind Rechenbeispiele vor Abzügen und Gutschriften.",
      kopf: ["Steuerpflichtiger Gewinn", "Steuer 2026", "Steuer 2027", "Unterschied"],
      zeilen: [
        ["80.000 $", "3.520 $", "3.235 $", "285 $ weniger"],
        ["500.000 $", "22.000 $", "21.675 $", "325 $ weniger"],
        ["1.000.000 $", "44.000 $", "59.925 $", "15.925 $ mehr"],
      ],
      fuss: ["Die Grenze liegt bei rund 511.000 $ Gewinn. Darunter zahlen Sie 2027 weniger als 2026, darüber mehr."],
    },
    {
      typ: "tabelle", id: "termine", h2: "Termine beim Register im Jahr 2027",
      lead: "In Nebraska und Iowa ist nur in ungeraden Jahren ein Bericht fällig. Wer 2025 zuletzt dran war, muss also jetzt wieder ran.",
      kopf: ["Termin 2027", "Bundesstaat", "Was fällig ist"],
      zeilen: [
        ["1. April", "Iowa", "Biennial Report, möglich seit dem 1. Januar"],
        ["1. April", "Nebraska", "Biennial Report, online 25 $, auf Papier 30 $"],
        ["15. April", "Montana", "Annual Report ohne Gebühr, danach 35 $"],
        ["30. April", "Florida", `Annual Report für ${FL.jahr}; die Frist endet am Samstag, den 1. Mai`],
        ["17. Mai", "Texas", "Franchise Tax Report; der 15. Mai ist ein Samstag"],
        ["1. Juni", "Delaware", `Jahressteuer: ${DE.jahr}`],
        ["30. September", "Pennsylvania", "Annual Report, 7 $"],
      ],
      fuss: [
        "Montana warnt vor privaten Briefen, die für den kostenlosen Bericht 150 $ verlangen. Reichen Sie nur über die Seite des Staats ein.",
        `In Wyoming richtet sich der Termin nach dem Monat der Gründung, die Gebühr beträgt ${WY.jahr}.`,
      ],
    },
    {
      typ: "text", id: "texas", h2: "Was gleich geblieben ist",
      absaetze: [
        "In Texas fällt die Franchise Tax auch 2027 erst ab einem Jahresumsatz von mehr als 2.650.000 $ an. Der Satz beträgt 0,375 % der Marge im Handel und 0,75 % in den übrigen Branchen.",
        `Florida verlangt weiter ${FL.gruendung} für die Eintragung samt Registered Agent und ${FL.jahr} für den Jahresbericht. In Wyoming bleiben es ${WY.gruendung} und ${WY.jahr}.`,
      ],
    },
    {
      typ: "text", id: "meinung", h2: "Sollten Sie deshalb den Bundesstaat wechseln?",
      absaetze: [
        "Nein. Ein Umzug der Gesellschaft kostet mehr, als Ihnen eine Gebührenänderung bringt. Sie brauchen neue Urkunden, müssen Konto und Verträge anpassen und melden sich im alten Staat ab. Hundert Dollar mehr Jahressteuer in Delaware sind dafür kein Grund.",
        "Auch der Steuersatz führt leicht in die Irre. Besteuert wird dort, wo gearbeitet, gelagert oder verkauft wird. Eine LLC aus Wyoming mit einem Lager in Colorado zahlt in Colorado.",
        "Wählen Sie den Staat nach Ihrem Geschäft: nach den Kunden, nach dem Standort und danach, ob Sie Investoren aufnehmen wollen. Die Gebühr steht am Ende der Liste.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "Was FIAON Global dabei übernimmt",
      absaetze: [
        "Wir gründen in Delaware, Florida und Wyoming und prüfen vorher, welcher der drei Staaten zu Ihrem Vorhaben passt. Nach der Gründung führen wir den Pflichtenkalender Ihrer Gesellschaft. Ändert ein Staat Gebühr oder Frist, steht der neue Wert dort, bevor die Zahlung fällig ist.",
        "Im ersten Jahr sind die Jahresmeldung beim Bundesstaat und die Staatsgebühr dafür enthalten. Sie beginnen mit der Prüfung auf unserer Website und sehen dort Ihr Honorar.",
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
      punkte: [
        "Die Beträge sind staatliche Gebühren und Steuersätze. Registered Agent, Buchhaltung und Steuerberater kommen hinzu. Staaten können ihre Werte im Lauf des Jahres ändern.",
        satz("S10", "de"),
        satz("S8", "de"),
        GLOBAL_PFLICHTHINWEIS.de[0],
        GLOBAL_PFLICHTHINWEIS.de[1],
      ],
    },
    {
      typ: "verzeichnis", id: "verwandt", h2: "Den passenden Staat finden",
      eintraege: [
        { pfad: "/business/bundesstaaten", tag: "Alle Staaten" },
        { pfad: "/business/wissen/bundesstaat-waehlen", tag: "Auswahl" },
        { pfad: "/business/wissen/us-gebuehren-fristen-2027", tag: "Daten" },
        { pfad: "/business/wissen/delaware-franchise-tax", tag: "Delaware" },
      ],
    },
  ],
  fragen: [
    { f: "Was kostet die Jahressteuer für eine LLC in Delaware 2027?", a: `${DE.jahr}, fällig am 1. Juni 2027. Die Zahlung gilt für das Jahr 2026. Bis zum Steuerjahr 2025 waren es 300 $. Wer zu spät zahlt, schuldet zusätzlich 200 $ und einen monatlichen Aufschlag.` },
    { f: "Was ändert sich 2027 für neue LLCs in Kalifornien?", a: "Die Jahressteuer sinkt im ersten Steuerjahr von 800 $ auf 400 $. Das gilt für LLCs, deren erstes Steuerjahr 2027, 2028 oder 2029 beginnt und die nicht wie eine Corporation besteuert werden. Ab dem zweiten Jahr sind wieder 800 $ fällig." },
    { f: "Wie hoch ist die Steuer in Colorado ab 2027?", a: "Statt einheitlich 4,4 % gelten sechs Stufen: 3,7 % auf die ersten 25.000 $, 4,2 % bis 100.000 $, 4,4 % bis 500.000 $, 7,4 % bis 750.000 $, 7,9 % bis 1 Million $ und 8,4 % darüber. Jede Stufe gilt nur für den Teil des Gewinns, der in sie fällt." },
    { f: "Welche Staaten verlangen 2027 einen Bericht, obwohl 2026 keiner fällig war?", a: "Nebraska und Iowa. Beide verlangen ihn von LLCs nur in ungeraden Jahren, jeweils bis zum 1. April. In Nebraska gilt der Bericht ab dem 16. Juni als überfällig, danach droht die Auflösung." },
    { f: "Was kostet die Gründung in Missouri 2027?", a: "45 $ online und 100 $ auf Papier. Der Zuschlag von 5 $ war gesetzlich bis zum 31. Dezember 2026 befristet. Einen Jahresbericht verlangt Missouri von LLCs nicht, ein Registered Agent im Staat ist trotzdem Pflicht." },
    { f: "Was passiert, wenn ich in Pennsylvania den Jahresbericht vergesse?", a: "Beim Bericht für 2027 endet die Frist für LLCs am 30. September 2027. Fehlt er sechs Monate später immer noch, darf die Behörde ein Verfahren beginnen. Sie schreibt zuerst die Gesellschaft an, danach bleiben 60 Tage für den Bericht. Erst dann wird die LLC aufgelöst, und ihr Name wird frei. Sie lässt sich später wieder eintragen, online für 35 $ und 15 $ je fehlendem Bericht. Der Bericht selbst kostet 7 $." },
    { f: "Betreffen mich die Steuersätze, wenn ich in Deutschland wohne?", a: "Nur, wenn Ihre Firma in dem Staat tatsächlich tätig ist, zum Beispiel mit Lager, Büro oder Personal. Eine Eintragung allein löst die Einkommensteuer des Staats in der Regel nicht aus. In Deutschland bleibt Ihr Gewinn steuerpflichtig, wenn Sie hier leben." },
    { f: "In welchen Staaten gründet FIAON Global?", a: "In Delaware, Florida und Wyoming. Welcher Staat passt, klären wir in der Prüfung anhand Ihres Vorhabens. Wenn Sie in einem anderen Staat tätig werden, kommt dort eine Registrierung als auswärtige Gesellschaft hinzu." },
  ],
  paket: "global_struktur",
  weiter: ["/business/wissen/us-gebuehren-fristen-2027", "/business/wissen/bundesstaat-waehlen", "/business/wissen/us-llc-fristen", "/business/wissen/us-firma-fahrplan"],
  quellen: [
    QUELLEN_STAATEN.delaware[1],
    QUELLEN_STAATEN.delaware[2],
    QUELLEN_STAATEN.florida[1],
    QUELLEN_STAATEN.wyoming[0],
    QUELLEN.ca,
    QUELLEN.mo,
    QUELLEN.moZuschlag,
    QUELLEN.paBericht,
    QUELLEN.paGesetz,
    QUELLEN.paSteuer,
    QUELLEN.sd,
    QUELLEN.co,
    QUELLEN.coKpmg,
    QUELLEN.neSteuer,
    QUELLEN.neBericht,
    QUELLEN.ar,
    QUELLEN.wa,
    QUELLEN.ia,
    QUELLEN.mt,
    QUELLEN.tx,
  ],
};
