// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — WISSEN: ESTA GESCHÄFTSREISE — WAS GRÜNDER IN DEN USA DÜRFEN (25.11.2026, E-530, FG · 63)
//
// Hauptsuchwort „ESTA Geschäftsreise“ (Titel, H1, Lead, erste H2); daneben „ESTA arbeiten USA“, „ESTA erlaubte
// Tätigkeiten“, „B1 Visum USA Voraussetzungen“, „ESTA Kosten 2026“, „ESTA Gültigkeit“, „ESTA Messe“, „Firma in USA
// gründen Visum“ (Recherche E-530 themen.md, Nr. 7). Werkzeug: ESTA-Prüfer (werkzeuge/esta-b1-e2.ts) als zweiter Baustein.
//
// Abgrenzung (bestand.md): /business/wissen/e2-visum erklärt das Investorenvisum (Voraussetzungen, Antrag, Familie),
// /business/wissen/markteintritt-usa nennt ESTA in einem Satz. Diese Seite ist die eine Seite zur Geschäftsreise mit ESTA:
// erlaubte Tätigkeiten, Grenzfälle, Antrag, Gebühr, Vermittler, B-1 statt ESTA, Übergang zu E-2 und L-1. Beide Nachbarn
// und die neue Seite zur E-2-Investitionssumme stehen unter „Weiterlesen“.
//
// Am 25.11.2026 an den amtlichen Texten geprüft (Einzelheiten im Kopf des Werkzeugs): esta.cbp.dhs.gov/faq, cbp.gov (ESTA,
// Terrorist Travel Prevention Act FAQ), dhs.gov (Visa Waiver Program), 9 FAM 402.2 und 402.9, 22 CFR 41.31, 22.1 und
// 41.102, 8 U.S.C. § 1187, 8 CFR 214.2(b)(1), USCIS (E-2, L-1A). Das Fact Sheet B-1 von travel.state.gov blockt
// automatische Abrufe; sein Satz zu ESTA ist über den Suchauszug belegt und folgt aus 8 U.S.C. § 1187(a)(1).
// Nach den Prüfer-Befunden (25.11.2026) dazu: 8 CFR 217.3(b) (Abstecher nach Kanada/Mexiko), usa.gov (Pass für den ganzen
// Aufenthalt), 8 U.S.C. § 1806 (Visa Integrity Fee nur als mögliche weitere Gebühr, ohne Betrag), cbp.gov (I-94,
// Durchsicht elektronischer Geräte) für den Abschnitt „Bei der Einreise“.
// NICHT übernommen: Betrag und Erhebung der Visa Integrity Fee, Social-Media-Pflicht (nur Vorschlag; im Antrag heute als
// freiwillig gekennzeichnet), Bearbeitungsdauer, Vorlauf in Stunden, L-1-Gebühren, Aussagen zur Arbeit am Laptop über
// „nicht ausdrücklich geregelt“ hinaus, eine jährliche Inflationsanpassung (ohne Federal-Register-Quelle).
// Wortwand: Dauern als Zahlwort (estaWort), kein „bis zu“, kein „sofort“, kein „kostenlos“, kein „Experte“, keine
// Zusage — es entscheiden CBP und das Konsulat. Alle Zahlen aus ESTA_ZAHLEN (eine Quelle mit dem Werkzeug).
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalQuelle, GlobalSeite } from "../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../fiaon-global";
import { EIN_PRODUKT } from "../ein-produkt";
import { SCHRITTE_KOPF, SECHS_SCHRITTE, satz, type Schritt, type SchrittNr } from "../../fiaon-global-saetze";
import { ESTA_QUELLEN as Q, ESTA_ZAHLEN as Z, estaWort, isoVon } from "../werkzeuge/esta-b1-e2";
import { datumText, usdText, zahlText } from "../werkzeuge/kern";

const S = "2026-12-23";
const P = EIN_PRODUKT.de;
/** Schritt 1 der festen Erzählung — Satz und „Ihr Teil“ aus der einen Quelle, nie getippt. */
const schritt = (nr: SchrittNr): Schritt => SECHS_SCHRITTE.de.find((x) => x.nr === nr)!;
const GRUENDUNG = schritt(1);
const TEIL = SCHRITTE_KOPF.de.teile;

const u = (n: number) => usdText(n, "de");
const w = (n: number) => estaWort(n, "de");
const dz = (n: number) => datumText(isoVon(n), "de");

const GEB = u(Z.gebuehr.wert);
const GEB_ALT = u(Z.gebuehrAlt.wert);
const GEB_SEIT = dz(Z.gebuehrSeit.wert);
const BEARB = u(Z.bearbeitung.wert);
const GENEHM = u(Z.genehmigung.wert);
const TAGE = w(Z.hoechstTage.wert);
const JAHRE = w(Z.gueltigJahre.wert);
const LAENDER = zahlText(Z.vwpLaender.wert, "de");
const SPERRE = dz(Z.sperreAb.wert);
const KUBA = dz(Z.kubaAb.wert);
const FAM = dz(Z.famFassung.wert);
const B1 = u(Z.b1Gebuehr.wert);
const E2 = u(Z.e2Gebuehr.wert);
const STAND = datumText(S, "de");

/** Quellen dieses Beitrags, selbst abgerufen am 25.11.2026 — dieselben Adressen wie im Werkzeug, deutsche Titel. */
const QUELLEN: Record<string, GlobalQuelle> = {
  estaFaq: { titel: "U.S. Customs and Border Protection — amtliche ESTA-Seite, häufige Fragen (Gebühr, Gültigkeit, Vermittler)", url: Q.estaFaq.url },
  esta: { titel: "U.S. Customs and Border Protection — Electronic System for Travel Authorization (ESTA)", url: Q.esta.url },
  vwp: { titel: "U.S. Department of Homeland Security — Visa Waiver Program, Teilnehmerländer", url: Q.vwp.url },
  vwpSperre: { titel: "U.S. Customs and Border Protection — ausgeschlossene Reisen und Doppelstaatler im Visa Waiver Program", url: Q.vwpSperre.url },
  famB: { titel: "U.S. Department of State — 9 FAM 402.2, Besucher für Geschäft und Urlaub (B-Visa)", url: Q.famB.url },
  faktenblatt: { titel: "U.S. Department of State — Fact Sheet: B-1-Visa und erlaubte Tätigkeiten", url: Q.faktenblatt.url },
  cfr4131: { titel: "22 CFR 41.31 — Besucher für Geschäft oder Vergnügen", url: Q.cfr4131.url },
  usc1187: { titel: "8 U.S. Code § 1187 — Visa Waiver Program", url: Q.usc1187.url },
  cfr2173: { titel: "8 CFR 217.3 — Wiedereinreise nach einem Abstecher nach Kanada, Mexiko oder auf eine nahe Insel", url: Q.cfr2173.url },
  usaGov: { titel: "USA.gov — Visa Waiver Program und ESTA (Gültigkeit des Reisepasses)", url: Q.usaGov.url },
  cbpI94: { titel: "U.S. Customs and Border Protection — Formular I-94 und „Admit Until Date“", url: "https://www.cbp.gov/travel/international-visitors/i-94" },
  cbpGeraete: { titel: "U.S. Customs and Border Protection — Durchsicht elektronischer Geräte an der Grenze", url: "https://www.cbp.gov/travel/cbp-search-authority/border-search-electronic-devices" },
  cfr2142: { titel: "8 CFR 214.2 — Zulassung und Verlängerung für Besucher (B-1/B-2)", url: Q.cfr2142.url },
  cfr221: { titel: "22 CFR 22.1 — Gebührenordnung des US-Außenministeriums", url: Q.cfr221.url },
  usc1806: { titel: "8 U.S. Code § 1806 — Visa Integrity Fee (PL 119-21)", url: Q.usc1806.url },
  cfr41102: { titel: "22 CFR 41.102 — Persönliche Vorsprache beim Konsulat", url: Q.cfr41102.url },
  famE: { titel: "U.S. Department of State — 9 FAM 402.9, Treaty Traders und Investors (E-Visa)", url: Q.famE.url },
  uscisE2: { titel: "USCIS — E-2 Treaty Investors", url: Q.uscisE2.url },
  uscisL1: { titel: "USCIS — L-1A Intracompany Transferee Executive or Manager", url: Q.uscisL1.url },
};

export const SEITE: GlobalSeite = {
  pfad: "/business/wissen/esta-geschaeftsreise-usa",
  art: "wissen",
  seo: {
    titel: "ESTA Geschäftsreise USA: Was ist erlaubt? — FIAON Global",
    beschreibung: `ESTA Geschäftsreise in die USA: welche Tätigkeiten erlaubt sind, wann B-1, E-2 oder L-1 nötig ist. Mit Prüfer, amtlicher Gebühr ${GEB} und Quellen.`,
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 63",
  auge: "Wissen · Einreise in die USA",
  h1: "Die ESTA Geschäftsreise in die USA.",
  h1b: "Was Gründer dürfen und wann ein Visum nötig ist.",
  lead: `Eine ESTA Geschäftsreise ist ein kurzer Aufenthalt in den USA ohne Visum: für Gespräche, Verhandlungen, Messen oder die Vorbereitung einer Gründung. Grundlage ist das Visa Waiver Program, an dem Deutschland, Österreich und die Schweiz teilnehmen. Arbeit vor Ort deckt die ESTA nicht ab; wer seine US-Gesellschaft dort leitet, braucht ein Arbeitsvisum wie E-2 oder L-1. Der Prüfer ordnet Ihre Tätigkeiten mit amtlicher Fundstelle ein.`,
  ziffern: [
    { wert: GEB, label: `Amtliche ESTA-Gebühr seit dem ${GEB_SEIT}, davon ${BEARB} für die Bearbeitung` },
    { wert: `${Z.gueltigJahre.wert} Jahre`, label: "Gültigkeit einer ESTA ab Genehmigung, höchstens bis zum Ablauf des Reisepasses" },
    { wert: B1, label: "Antragsgebühr für ein B-1-Visum beim US-Konsulat" },
  ],
  blick: [
    ["Was es ist", "Reise ohne Visum im Visa Waiver Program, mit elektronischer Genehmigung (ESTA)"],
    ["Erlaubt", "Gespräche, Verhandlungen, Messen, Konferenzen, Vorbereitung einer Investition"],
    ["Nicht erlaubt", "Arbeit vor Ort, Leitung der eigenen US-Gesellschaft, Gehalt aus den USA"],
    ["Höchstdauer", `${TAGE.charAt(0).toUpperCase()}${TAGE.slice(1)} Tage je Aufenthalt, keine Verlängerung`],
    ["Amtliche Gebühr", `${GEB}, nur auf esta.cbp.dhs.gov`],
    ["Gültigkeit", `${JAHRE.charAt(0).toUpperCase()}${JAHRE.slice(1)} Jahre oder bis zum Ablauf des Reisepasses`],
    ["Zuständig", "CBP an der Grenze; für ein Visum das Konsulat"],
  ],
  kurz: `Eine ESTA Geschäftsreise in die USA ist erlaubt: Mit einer ESTA-Genehmigung reisen Staatsangehörige von Deutschland, Österreich und der Schweiz für Geschäftsbesuche von höchstens ${TAGE} Tagen ohne Visum ein. Erlaubt sind dieselben Tätigkeiten wie mit einem B-1-Visum: Gespräche mit Geschäftspartnern, Verträge verhandeln, Messen und Konferenzen, die Vorbereitung einer Investition. Nicht erlaubt sind Arbeit vor Ort, die Leitung der eigenen US-Gesellschaft und ein Gehalt aus den USA. Die amtliche Gebühr beträgt ${GEB}; beantragen Sie die ESTA nur auf esta.cbp.dhs.gov.`,
  bloecke: [
    {
      typ: "text", id: "esta-geschaeftsreise", h2: "ESTA Geschäftsreise: was das Visa Waiver Program erlaubt",
      absaetze: [
        `Das Visa Waiver Program erlaubt Staatsangehörigen von ${LAENDER} Ländern, für Geschäftsreisen oder Urlaub ohne Visum in die USA zu reisen, jeweils für höchstens ${TAGE} Tage. Deutschland, Österreich und die Schweiz gehören dazu (Department of Homeland Security). Vor der Reise braucht jeder Reisende eine elektronische Genehmigung über das Electronic System for Travel Authorization, kurz ESTA. Das gilt auch für Kinder und für eine Durchreise durch die USA.`,
        "Rechtlich reisen Sie mit ESTA als Besucher im Sinne des B-Visums ein: Das Gesetz lässt im Visa Waiver Program nur Besucher für Geschäft oder Vergnügen zu (8 U.S.C. § 1187(a)(1)). Damit gelten für die ESTA die Grenzen des B-1-Visums für Geschäftsreisen; so beschreibt es auch das US-Außenministerium. Was „Geschäft“ heißt, bestimmt die Verordnung: Konferenzen, Gespräche und andere rechtmäßige Tätigkeiten geschäftlicher oder beruflicher Art, ausdrücklich nicht örtliche Beschäftigung oder Arbeit gegen Lohn (22 CFR 41.31(b)(1)).",
        "Eine genehmigte ESTA ist kein Visum. Sie bestätigt, dass Sie im Visa Waiver Program reisen dürfen. Die Einreise selbst prüft ein Beamter der Grenzbehörde U.S. Customs and Border Protection (CBP) bei der Ankunft; ein Rechtsmittel sieht das Visa Waiver Program dort nicht vor (8 U.S.C. § 1187(b)). Umso mehr zählt eine gute Vorbereitung. Ein Rück- oder Weiterreiseticket ist Voraussetzung. Unterlagen zum Zweck der Reise stützen Ihre Angaben an der Grenze; was Sie dabeihaben sollten, steht im Abschnitt zur Einreise.",
      ],
    },
    {
      typ: "werkzeug", id: "rechner", h2: "ESTA-Prüfer: Geschäftsbesuch oder Arbeitsvisum?",
      lead: "Kreuzen Sie an, was Sie in den USA vorhaben. Der Prüfer ordnet jede Tätigkeit nach dem Handbuch des US-Außenministeriums (9 FAM 402.2) ein und nennt den Reiseweg, die amtliche Gebühr und, wenn Sie schon eine ESTA haben, ihr rechnerisches Ende als Termin für Ihren Kalender. So reisen Sie mit einer klaren Einordnung Ihres Vorhabens.",
      rechner: "esta-b1-e2",
      name: "ESTA-Prüfer: Geschäftsbesuch, B-1-Visum oder Arbeitsvisum",
      beschreibung: "Ordnet Ihre geplanten Tätigkeiten in den USA nach Ihren Angaben ein: Geschäftsbesuch mit ESTA oder B-1 oder Arbeitsvisum wie E-2 oder L-1, je mit amtlicher Fundstelle.",
    },
    {
      typ: "tabelle", id: "taetigkeiten", h2: "Was mit ESTA erlaubt ist: die Tätigkeiten im Überblick",
      lead: `Die Einordnung folgt dem Handbuch des US-Außenministeriums für Visa (Foreign Affairs Manual, 9 FAM 402.2, Fassung vom ${FAM}). Für die ESTA gelten dieselben Grenzen wie für das B-1-Visum.`,
      kopf: ["Tätigkeit", "Einordnung", "Fundstelle"],
      zeilen: [
        ["Gespräche mit Geschäftspartnern, Kunden und Lieferanten", "Geschäftsbesuch", "9 FAM 402.2-5(B)(3)"],
        ["Verträge verhandeln; Aufträge für Waren entgegennehmen, die im Ausland hergestellt werden", "Geschäftsbesuch", "9 FAM 402.2-5(B)(1), (B)(2)"],
        ["Messen, Konferenzen und Seminare besuchen", "Geschäftsbesuch", "9 FAM 402.2-5(B)(5)"],
        ["Eigenständige Recherche, etwa zum Markt", "Geschäftsbesuch", "9 FAM 402.2-5(B)(6)"],
        ["Als Partei an einem Gerichtsverfahren teilnehmen", "Geschäftsbesuch", "9 FAM 402.2-5(B)(4)"],
        ["Sitzung des Board of Directors einer US-Corporation", "Geschäftsbesuch", "9 FAM 402.2-5(C)(3)"],
        ["Investition suchen und vorbereiten, auch für ein späteres E-2-Visum", "Geschäftsbesuch, ohne produktive Arbeit und ohne aktive Leitung", "9 FAM 402.2-5(C)(7)"],
        ["Am Messestand eines ausländischen Ausstellers arbeiten", "in der Regel B-1; Sonderfall", "9 FAM 402.2-5(E)(7)"],
        ["Im Ausland erworbene Anlagen montieren, warten, reparieren oder US-Personal daran schulen", "B-1 nur unter Bedingungen; nie Bauarbeiten", "9 FAM 402.2-5(E)(1)"],
        ["Die eigene US-Gesellschaft vor Ort leiten oder im Tagesgeschäft mitarbeiten", "Arbeitsvisum nötig, etwa E-2 oder L-1", "9 FAM 402.2-5(C)(7)"],
        ["Leistungen für Kunden vor Ort, Bauarbeiten, Arbeit gegen Lohn", "Arbeitsvisum nötig", "22 CFR 41.31(b)(1)"],
        ["Gehalt aus einer US-Quelle für die Arbeit vor Ort", "nicht erlaubt; nur Ersatz der Kosten", "9 FAM 402.2-5(F)(1)"],
      ],
      fuss: ["Das Handbuch richtet sich an die Konsulate; an der Grenze prüft CBP jeden Fall für sich. Einen Fall vorübergehender Beschäftigung, der zu keinem der genannten Fälle passt, legt das Konsulat der Rechtsabteilung des Außenministeriums zur Stellungnahme vor (9 FAM 402.2-5(A))."],
    },
    {
      typ: "text", id: "gruender", h2: "ESTA für Gründer: US-Firma gründen, vorbereiten, besuchen",
      absaetze: [
        "Für die Gründung einer US-Gesellschaft müssen Sie nicht in die USA reisen: Die Anmeldung beim Bundesstaat verlangt keine persönliche Anwesenheit. Wer trotzdem reist, um Standorte, Partner und Markt kennenzulernen, folgt den Regeln des Geschäftsbesuchs.",
        "Wer eine Gründung vor Ort vorbereitet, reist in der Regel als Besucher. Das Handbuch stellt klar, dass die Suche nach einer Investition ein B-Visum nicht ausschließt, auch wenn sie später zu einem E-2-Visum führen soll. Dazu gehören Standortbesuche, Gespräche mit Anwalt und Steuerberater sowie Termine bei Vermietern, Lieferanten und Banken. Die Grenze zieht derselbe Abschnitt: Im B-Status dürfen Investoren weder produktiv arbeiten noch die Gesellschaft aktiv leiten (9 FAM 402.2-5(C)(7)).",
        "Nach der Gründung bleibt es dabei. Sie dürfen Ihre Gesellschaft besuchen, mit Kunden verhandeln und als Mitglied des Board of Directors an dessen Sitzungen teilnehmen, wenn Ihre Gesellschaft eine Corporation ist (9 FAM 402.2-5(C)(3)). Das Tagesgeschäft vor Ort zu führen oder Aufträge in den USA selbst auszuführen, gehört nicht dazu. Ein Gehalt Ihrer US-Gesellschaft für Arbeit in den USA schließt der B-1-Status aus; erstattet werden dürfen angemessene Kosten für Reise, Unterkunft und Verpflegung (9 FAM 402.2-5(F)(1)).",
        "Den Maßstab dahinter nennt das Handbuch selbst. Es stützt sich auf die Entscheidung Matter of Hira: Eine Tätigkeit in den USA passt zum Geschäftsbesuch, wenn der Hauptort des Geschäfts und der Ort, an dem Gewinne entstehen, im Ausland liegen (9 FAM 402.2-5(A)). Je mehr Ihre Arbeit in den USA selbst stattfindet und dort Erträge bringt, desto näher liegt ein Arbeitsvisum.",
      ],
    },
    {
      typ: "text", id: "grenzfaelle", h2: "Messestand, Montage, Laptop: die Grenzfälle",
      absaetze: [
        "Eine Messe oder Konferenz zu besuchen, ist ein Geschäftsbesuch (9 FAM 402.2-5(B)(5)). Für die Arbeit am Stand nennt das Handbuch einen eigenen Fall: Mitarbeiter ausländischer Aussteller auf internationalen Messen werden in der Regel als B-1 eingestuft, Mitarbeiter von US-Ausstellern dagegen nicht (9 FAM 402.2-5(E)(7)). Ob die ESTA für die Arbeit am Stand genügt, prüft CBP erst an der Grenze. Wer den Fall vorab geklärt haben will, beantragt ein B-1-Visum; dann prüft ihn das Konsulat vor der Reise.",
        "Montage, Wartung und Reparatur einer Anlage, die ein US-Kunde bei einem Unternehmen im Ausland erworben hat, sind nur unter Bedingungen ein B-1-Fall. Der Kaufvertrag muss diese Leistung vom Verkäufer verlangen, Sie haben unverzichtbares Fachwissen, und Sie erhalten keine Vergütung aus den USA. Bauarbeiten sind ausgeschlossen, auf der Baustelle wie im Werk; erlaubt ist nur, Arbeiter dabei anzuleiten oder zu schulen (9 FAM 402.2-5(E)(1)). Die Verordnung zählt Bauarbeiten stets zur örtlichen Beschäftigung (22 CFR 41.31(b)(1)).",
        "Bleibt auf der Reise Arbeit für Ihr Unternehmen zu Hause, etwa E-Mails oder laufende Aufgaben, hilft das Handbuch nur mittelbar: Es nennt diesen Fall nicht ausdrücklich. Das Handbuch begründet die meisten erlaubten Fälle damit, dass sie zu einer Arbeit gehören, die im Wesentlichen außerhalb der USA geleistet wird (Matter of Hira). Eine ausdrückliche Erlaubnis für Arbeit am Laptop folgt daraus nicht. Entscheidend bleibt der Zweck Ihrer Reise; er muss ein Geschäftsbesuch oder Urlaub sein, nicht die Arbeit selbst. Wer längere Zeit aus den USA arbeiten will, auch für ein Unternehmen im Ausland, klärt das vorab mit einem Anwalt für Einwanderungsrecht.",
      ],
    },
    {
      typ: "text", id: "beantragen", h2: "ESTA beantragen: Gebühr, Gültigkeit und Voraussetzungen",
      absaetze: [
        `Die ESTA beantragen Sie online auf esta.cbp.dhs.gov, der Seite der Grenzbehörde CBP. Seit der Umstellung am ${GEB_SEIT} kostet sie ${GEB}; vorher waren es ${GEB_ALT}. Die Gebühr hat zwei Teile: ${BEARB} für die Bearbeitung zahlt jeder Antragsteller, ${GENEHM} kommen bei Genehmigung dazu, davon ${u(Z.reiseFoerderung.wert)} zur Förderung des Reiseverkehrs und ${u(Z.staatsFonds.wert)} für den allgemeinen Haushalt des US-Finanzministeriums. Wird der Antrag abgelehnt, bleibt es bei ${BEARB}. Bezahlt wird online bei der Antragstellung. Für die Bearbeitung und den Anteil für den Haushalt nennt das Gesetz PL 119-21 Mindestbeträge; spätere Anpassungen sind daher möglich.`,
        `Eine genehmigte ESTA gilt ${JAHRE} Jahre ab Genehmigung, höchstens bis zum Ablauf Ihres Reisepasses, und in dieser Zeit für mehrere Reisen. Eine neue ESTA brauchen Sie mit einem neuen Pass, einem neuen Namen, einer neuen Staatsangehörigkeit oder wenn sich eine Antwort auf die Ja-Nein-Fragen des Antrags ändert. Läuft die ESTA während Ihres Aufenthalts ab, berührt das Ihre Ausreise nicht. Ein Abstecher nach Kanada, Mexiko oder auf eine nahe Insel wie die Bahamas beginnt die ${TAGE} Tage nicht neu: Danach lässt CBP Sie nur für den Rest der ersten Zulassung wieder ein (8 CFR 217.3(b)). Das Ausfüllen dauert laut CBP im Schnitt ${w(Z.ausfuellMinuten.wert)} Minuten. Die Behörden raten, den Antrag zu stellen, sobald die Reise geplant ist, möglichst vor dem Kauf der Flugtickets.`,
      ],
      punkte: [
        "Reisepass eines Teilnehmerlandes mit Chip (elektronischer Reisepass), auch für Kinder ein eigener",
        "Rück- oder Weiterreiseticket und Anreise mit einer Flug- oder Schiffsgesellschaft, die am Visa Waiver Program teilnimmt",
        "Angaben zu Person, Reisepass, Arbeitgeber, Kontakt in den USA und eine E-Mail-Adresse, dazu neun Fragen zur Sicherheit; die Frage nach Ihrer Präsenz in sozialen Medien ist als freiwillig gekennzeichnet",
        `Keine Reise nach Iran, Irak, Libyen, Nordkorea, Somalia, Sudan, Syrien oder Jemen seit dem ${SPERRE} und nach Kuba seit dem ${KUBA}, von wenigen Ausnahmen abgesehen`,
        "Keine weitere Staatsangehörigkeit von Iran, Irak, Sudan, Syrien, Nordkorea oder Kuba",
        `Ein Aufenthalt von höchstens ${TAGE} Tagen, auch mit einem Abstecher in ein Nachbarland`,
      ],
    },
    {
      typ: "text", id: "einreise", h2: "Bei der Einreise: Unterlagen und Fragen an der Grenze",
      absaetze: [
        "Alle Reisenden werden an der Grenze von CBP kontrolliert. Rechnen Sie mit Fragen zu Zweck, Dauer und Ort Ihres Aufenthalts, und antworten Sie knapp und passend zu Ihrer Reise: Sie kommen zu Gesprächen, zu einer Messe oder zur Vorbereitung einer Investition. CBP darf dabei auch Mobiltelefon, Laptop und andere elektronische Geräte durchsehen.",
        "Ihre Einreise hält CBP elektronisch im Formular I-94 fest. Das letzte Datum Ihres erlaubten Aufenthalts („Admit Until Date“) sehen Sie auf der I-94-Seite von CBP (i94.cbp.dhs.gov). Ihr Reisepass muss mindestens für die ganze Zeit Ihres Aufenthalts gültig sein. Diese Unterlagen stützen Ihre Angaben an der Grenze:",
      ],
      punkte: [
        "Einladung oder Terminbestätigung Ihres US-Geschäftspartners",
        "Schreiben Ihres Unternehmens zu Zweck und Dauer der Reise, mit dem Satz, dass Ihr Gehalt weiter aus dem Ausland kommt",
        "Rück- oder Weiterreiseticket und Adresse Ihrer Unterkunft",
        "Programm oder Anmeldung der Messe oder Konferenz",
      ],
    },
    {
      typ: "text", id: "vermittler", h2: "Teure ESTA-Vermittler erkennen",
      absaetze: [
        "Wer nach dem Antrag für die ESTA sucht, findet neben der amtlichen Seite viele private Anbieter. Sie reichen den Antrag gegen eine eigene Gebühr für Sie ein. CBP weist selbst darauf hin: Diese Gebühr erstattet CBP nicht, und ob die Angaben, die über eine solche Seite eingehen, stimmen, kann CBP nicht wissen.",
        "Wer über einen Vermittler beantragt hat, prüft den Stand deshalb mit der Antragsnummer auf der amtlichen Seite. Fehlerhafte Angaben fallen sonst womöglich erst bei der Ankunft auf.",
      ],
      punkte: [
        "Die amtliche Seite ist esta.cbp.dhs.gov; dort stellen Sie den Antrag selbst.",
        `Die amtliche Gebühr beträgt ${GEB} (Stand ${STAND}). Jeder höhere Betrag ist ein Aufschlag des Anbieters oder eine Gebühr Ihres Zahlungsdienstes.`,
        "CBP erstattet keine Gebühren, die Sie an eine Vermittlerseite gezahlt haben.",
        "Ihren Status prüfen Sie auf der amtlichen Seite mit Antragsnummer, Passnummer und Geburtsdatum.",
      ],
    },
    {
      typ: "text", id: "b1-visum", h2: "Wann die ESTA nicht reicht: das B-1-Visum",
      absaetze: [
        `Ein B-1-Visum ist der Weg, wenn die ESTA ausscheidet: bei einem Aufenthalt von mehr als ${TAGE} Tagen, nach einer Reise in eines der ausgeschlossenen Länder, mit einer weiteren Staatsangehörigkeit dieser Länder oder nach einer abgelehnten ESTA. CBP nennt zudem den Fall, dass ein Grund der Unzulässigkeit nach dem Einwanderungsgesetz vorliegen könnte (INA § 212(a)), und Reisen mit einem anderen Zweck als kurzem Geschäftsbesuch oder Urlaub.`,
        `Das B-1-Visum beantragen Sie beim US-Konsulat. Die Antragsgebühr beträgt ${B1} (22 CFR 22.1). Bei Ausstellung können weitere Gebühren hinzukommen: je nach Staatsangehörigkeit eine Ausstellungsgebühr und die „Visa Integrity Fee“, die das Gesetz PL 119-21 vorsieht (8 U.S.C. § 1806). Ob und in welcher Höhe Ihr Konsulat sie erhebt, steht auf dessen Gebührenseite; für die ESTA fällt sie nicht an, denn die ESTA ist kein Visum. Antragsteller sprechen in der Regel persönlich beim Konsulat vor (22 CFR 41.102). Seit dem 1. Oktober 2025 gilt das auch für Kinder unter ${Z.gespraechAb.wert} und für Menschen über ${Z.gespraechBis.wert} Jahren (Mitteilung des US-Außenministeriums vom 18. September 2025). Mit Visum kann CBP Sie für höchstens ${w(Z.b1HoechstJahre.wert)} Jahr zulassen; Verlängerungen um jeweils höchstens ${w(Z.b1VerlaengerungMonate.wert)} Monate sind möglich (8 CFR 214.2(b)(1)). Die erlaubten Tätigkeiten erweitert das Visum nicht: Arbeit bleibt auch mit B-1 ausgeschlossen.`,
        "Das Visa Waiver Program hat Nachteile, die CBP selbst nennt: Wer damit einreist, kann seinen Status weder verlängern noch wechseln und hat kein Rechtsmittel gegen eine Ablehnung an der Grenze. Zu einer abgelehnten ESTA geben Botschaften und Konsulate keine Gründe an und können sie nicht aufheben; sie bearbeiten aber einen Antrag auf ein Visum.",
      ],
    },
    {
      typ: "tabelle", id: "vergleich", h2: "ESTA, B-1, E-2 und L-1 im Vergleich",
      lead: "Die vier Wege unterscheiden sich vor allem darin, ob Arbeit vor Ort erlaubt ist und welche Stelle den Antrag bearbeitet.",
      kopf: ["Merkmal", "ESTA", "B-1-Visum", "E-2-Visum", "L-1A-Visum"],
      zeilen: [
        ["Zweck", "Geschäftsbesuch oder Urlaub", "Geschäftsbesuch", "Investor baut sein Unternehmen auf und lenkt es", "Führungskraft wechselt in eine verbundene US-Gesellschaft"],
        ["Arbeit vor Ort", "nein", "nein", "ja, im eigenen Unternehmen", "ja, bei der US-Gesellschaft"],
        ["Aufenthalt", `höchstens ${TAGE} Tage je Aufenthalt`, `Zulassung für höchstens ${w(Z.b1HoechstJahre.wert)} Jahr`, `höchstens ${w(Z.e2Jahre.wert)} Jahre je Zulassung, Verlängerung ohne Obergrenze der Zahl`, `neues Büro zuerst höchstens ${w(Z.l1NeuJahre.wert)} Jahr, insgesamt höchstens ${w(Z.l1HoechstJahre.wert)} Jahre`],
        ["Antrag", "online bei CBP", "beim US-Konsulat", "beim US-Konsulat", "Antrag des Arbeitgebers bei USCIS (Form I-129), danach Visum beim Konsulat"],
        ["Antragsgebühr (amtlich)", GEB, B1, E2, "nach der Gebührenordnung von USCIS und des Konsulats"],
        ["Zuständig", "CBP", "Konsulat; an der Grenze CBP", "Konsulat; an der Grenze CBP", "USCIS, dann Konsulat; an der Grenze CBP"],
      ],
      fuss: [`Quellen: esta.cbp.dhs.gov (ESTA), 22 CFR 22.1 (Gebühren B-1, E-2), 8 CFR 214.2(b)(1) (Dauer B-1), USCIS (E-2, L-1A). Bei Ausstellung eines Visums können weitere Gebühren hinzukommen. Stand: ${STAND}.`],
    },
    {
      typ: "text", id: "arbeitsvisum", h2: "Arbeiten in der eigenen US-Firma: E-2 oder L-1",
      absaetze: [
        `Das E-2-Visum ist für Investoren aus Vertragsstaaten gedacht, die ein Unternehmen in den USA aufbauen und lenken. Deutschland, Österreich und die Schweiz sind Vertragsstaaten (9 FAM 402.9-10). Voraussetzung ist eine erhebliche Investition in ein echtes Unternehmen, schon getätigt oder gerade im Gange (USCIS). Die Zulassung gilt jeweils für höchstens ${w(Z.e2Jahre.wert)} Jahre; die Zahl der Verlängerungen ist nicht begrenzt. Die Antragsgebühr beim Konsulat beträgt ${E2} (22 CFR 22.1). Eine feste Mindestsumme nennt das Handbuch nicht.`,
        `Das L-1A-Visum passt, wenn Ihr Unternehmen im Ausland schon besteht, etwa eine GmbH, und eine verbundene US-Gesellschaft hat oder gründet. Führungskräfte und Manager können in die US-Gesellschaft wechseln, wenn sie in den letzten ${w(Z.l1VorJahre.wert)} Jahren ${w(Z.l1BeschaeftigtJahre.wert)} Jahr ununterbrochen für das Unternehmen im Ausland gearbeitet haben; für ein neues Büro muss es eine Tätigkeit als Führungskraft oder Manager gewesen sein. Den Antrag stellt der Arbeitgeber bei USCIS mit Form I-129. Für ein neues Büro gilt die Zulassung zuerst für höchstens ${w(Z.l1NeuJahre.wert)} Jahr; insgesamt sind höchstens ${w(Z.l1HoechstJahre.wert)} Jahre möglich (USCIS).`,
        "Welches Visum passt, hängt von Eigentum, Investition und Ihrer Rolle im Unternehmen ab. Diese Frage klärt ein Anwalt für Einwanderungsrecht, bevor Sie Verträge unterzeichnen oder Mitarbeiter einstellen. Den Visumantrag stellen Sie beim US-Konsulat; an der Grenze ist CBP zuständig.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "Was FIAON Global dabei übernimmt",
      absaetze: [
        GRUENDUNG.satz,
        "Für die Gründung reisen Sie nicht in die USA. Ihre Reisen dorthin gelten in der Regel als Geschäftsbesuche, solange Sie die Gesellschaft nicht vor Ort leiten.",
      ],
      punkte: [
        `${TEIL.ihrTeil}: ${GRUENDUNG.ihrTeil}`,
        "ESTA und Visum: Diese Anträge sind nicht Teil Ihres Mandats. Fragen des Einwanderungsrechts klären Partner-Anwälte aus unserem Partnernetz, jeweils mit eigener Zulassung.",
        `${TEIL.bedingung}: ${satz("S3", "de")}`,
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
      punkte: [
        "Zuständig für die ESTA und für die Einreise ist CBP, für ein Visum das US-Konsulat. Der Prüfer ordnet Ihre Reise nach Ihren Angaben und dem Handbuch des US-Außenministeriums ein.",
        "Das Handbuch des US-Außenministeriums (9 FAM) richtet sich an die Konsulate. Ob eine Tätigkeit erlaubt ist, hängt von allen Umständen Ihres Falls ab; den Einzelfall klärt ein Anwalt für Einwanderungsrecht.",
        "ESTA und Visa sind nicht Teil Ihres Mandats. FIAON leistet keine Rechtsdienstleistungen, auch nicht im Einwanderungsrecht.",
        `Stand der Regeln und Gebühren: ${STAND}. Gebühren und Voraussetzungen können sich ändern; maßgeblich sind die Angaben auf esta.cbp.dhs.gov und beim Konsulat am Tag Ihres Antrags.`,
        GLOBAL_PFLICHTHINWEIS.de[0],
        GLOBAL_PFLICHTHINWEIS.de[1],
        satz("S8", "de"),
      ],
    },
  ],
  fragen: [
    { f: "Darf ich mit ESTA geschäftlich in die USA reisen?", a: `Ja. Mit ESTA reisen Sie im Visa Waiver Program für Geschäft oder Urlaub ohne Visum ein, höchstens ${TAGE} Tage je Aufenthalt. Erlaubt sind dieselben Tätigkeiten wie mit einem B-1-Visum: Gespräche mit Geschäftspartnern, Verträge verhandeln, Messen, Konferenzen und die Vorbereitung einer Investition. Arbeit vor Ort und ein Gehalt aus den USA sind nicht erlaubt.` },
    { f: "Darf ich mit ESTA in meiner eigenen US-Firma arbeiten?", a: "Nein. Im B-Status, also auch mit ESTA, dürfen Sie weder produktiv arbeiten noch Ihre Gesellschaft aktiv leiten (9 FAM 402.2-5(C)(7)). Besuchen und verhandeln dürfen Sie, als Mitglied des Board of Directors Ihrer Corporation auch an dessen Sitzungen teilnehmen. Wer die Gesellschaft vor Ort führen will, braucht ein Arbeitsvisum, etwa E-2 oder L-1." },
    { f: "Darf ich mit ESTA reisen, um meine US-LLC vorzubereiten?", a: "Ja, als Geschäftsbesuch: Standorte ansehen und Gespräche mit Anwalt, Steuerberater oder Vermieter sind mit ESTA möglich, die Leitung der Gesellschaft vor Ort nicht (9 FAM 402.2-5(C)(7)). Für die Gründung selbst müssen Sie nicht reisen; die Anmeldung beim Bundesstaat verlangt keine persönliche Anwesenheit." },
    { f: "Was kostet eine ESTA?", a: `Seit dem ${GEB_SEIT} beträgt die amtliche Gebühr ${GEB}: ${BEARB} für die Bearbeitung, bei Genehmigung ${GENEHM} dazu. Bei einer Ablehnung zahlen Sie nur ${BEARB}. Beantragen Sie nur auf esta.cbp.dhs.gov; private Seiten verlangen eine eigene Gebühr, die CBP nicht erstattet.` },
    { f: "Wie lange ist eine ESTA gültig?", a: `${JAHRE.charAt(0).toUpperCase()}${JAHRE.slice(1)} Jahre ab Genehmigung oder bis zum Ablauf Ihres Reisepasses, je nachdem, was früher eintritt. In dieser Zeit gilt sie für mehrere Reisen, jede höchstens ${TAGE} Tage. Mit einem neuen Pass, einem neuen Namen oder einer neuen Staatsangehörigkeit brauchen Sie eine neue ESTA. Läuft sie während des Aufenthalts ab, berührt das Ihre Ausreise nicht.` },
    { f: "Darf ich mit ESTA auf einer Messe ausstellen?", a: "Vorab sicher ist das nicht. Eine Messe zu besuchen, ist ein Geschäftsbesuch. Die Arbeit am Stand eines ausländischen Ausstellers ordnet das Handbuch in der Regel dem B-1 zu (9 FAM 402.2-5(E)(7)); ob die ESTA dafür genügt, prüft CBP erst an der Grenze. Wer den Fall vorab geklärt haben will, beantragt ein B-1-Visum. Mitarbeiter von US-Ausstellern sind kein B-1-Fall." },
    { f: "Was ist der Unterschied zwischen ESTA und B-1-Visum?", a: `Beide erlauben dieselben Geschäftstätigkeiten. Die ESTA ist eine Reisegenehmigung im Visa Waiver Program: online beantragt, ${GEB}, höchstens ${TAGE} Tage je Aufenthalt, keine Verlängerung. Das B-1-Visum beantragen Sie beim Konsulat; die Antragsgebühr beträgt ${B1}, bei Ausstellung können weitere Gebühren hinzukommen. CBP kann Sie damit für höchstens ${w(Z.b1HoechstJahre.wert)} Jahr zulassen. Arbeit vor Ort erlaubt keines von beiden.` },
    { f: "Was tun, wenn die ESTA abgelehnt wird?", a: `Sie zahlen dann nur die Bearbeitungsgebühr von ${BEARB}. Botschaften und Konsulate nennen keine Gründe für die Ablehnung und können sie nicht aufheben. Der Weg in die USA ist dann ein Visum: Für eine Geschäftsreise beantragen Sie ein B-1-Visum beim US-Konsulat.` },
  ],
  paket: "global_struktur",
  weiter: ["/business/wissen/e2-visum", "/business/wissen/markteintritt-usa", "/business/wissen/tochter-oder-zweigniederlassung", "/business/wissen/e2-visum-investitionssumme", "/business/businessplan-e2-visum", "/business/wissen/mitarbeiter-usa-entsenden", "/business/wissen/geschaeft-in-den-usa-eroeffnen"],
  quellen: [
    QUELLEN.estaFaq,
    QUELLEN.esta,
    QUELLEN.vwp,
    QUELLEN.vwpSperre,
    QUELLEN.famB,
    QUELLEN.faktenblatt,
    QUELLEN.cfr4131,
    QUELLEN.usc1187,
    QUELLEN.cfr2173,
    QUELLEN.usaGov,
    QUELLEN.cbpI94,
    QUELLEN.cbpGeraete,
    QUELLEN.cfr2142,
    QUELLEN.cfr221,
    QUELLEN.usc1806,
    QUELLEN.cfr41102,
    QUELLEN.famE,
    QUELLEN.uscisE2,
    QUELLEN.uscisL1,
  ],
};
