// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DER FOLGEVERTRAG FÜR EINE NEUE US-GESELLSCHAFT: EINE TEXTQUELLE (Register E-646, 28.12.2026)
//
// Wofür: Ein Klient hat schon einen angenommenen Kapital-Vertrag (Fassung C) und eine eingetragene US-Gesellschaft. FIAON und
// der Klient sind sich einig, die Finanzierung über eine NEUE Gesellschaft abzuwickeln: FIAON gründet sie auf eigene Kosten, die
// bisherige Gesellschaft bleibt bestehen, und die Geld-zurück-Garantie des bisherigen Vertrags entfällt dafür.
//
// Muster: der Begleitvertrag (E-312). Eigene Fassung, eigenes Präfix — die Fassungen A/B/C, Firma, Begleit und Kooperation
// bleiben Byte für Byte gleich, ihre Prüfsummen auch.
//
// WAS HIER NICHT GEÄNDERT WERDEN DARF (E-646):
//   · Ziffer 6 trägt eine eigene Überschrift, und bei der Unterschrift steht ein EIGENES, nicht vorangekreuztes Pflicht-Kästchen
//     mit demselben Inhalt. Eine Verbraucherin oder ein Verbraucher verzichtet hier auf einen möglichen Zahlungsanspruch; eine
//     versteckte Klausel hielte nicht (§ 305c BGB) und wäre auch nicht fair. Der Prüfstand hält beides fest.
//   · Bei einem Widerruf gilt der bisherige Vertrag samt Garantie unverändert weiter.
//
// DATENSCHUTZ: Das Repo ist öffentlich (E-242). Kunde, Namen, Beträge und der bisherige Vertrag stehen NUR in der Datenbank
// (fiaon_global_angebote.kunde / .parameter / .buergin) und in einer privaten Datei außerhalb des Repos.
// ═══════════════════════════════════════════════════════════════════════════
import { globalAgentVertrag } from "./fiaon-global";
import { angebotStaatFehler, angebotStaatTexte, staatName, type AngebotStaatTexte } from "./fiaon-global-bundesstaaten";
import { FIAON_FIRMA } from "./fiaon-firma";
import { BEFUGNISSE_TITEL, befugnisseAbsaetze } from "./fiaon-global-befugnisse";
import { globalWiderrufsbelehrung, widerrufTelefonFuerFassung } from "./fiaon-global-widerruf";
import { ANGEBOT_ANSPRECHPARTNER, ANGEBOT_PFLICHTHINWEIS, type AngebotAbsatz, type AngebotZiffer } from "./fiaon-global-angebot";
import { monateWort, zahlwort } from "./fiaon-global-angebot-firma";
import type { FirmaAnnahmeTexte, FirmaPhase, FirmaUnterschriftEingabe } from "./fiaon-global-angebot-firma-typen";
import {
  begleitEur, begleitKundeAnrede, begleitKundeGruss, begleitKundeName, begleitLlcTexte, begleitTag, begleitUsd, escHtml,
  llcNameFehler, llcStamm, llcVollname,
  type BegleitKunde, type BegleitLlcTexte, type BegleitLlcWahl, type BegleitUnterschriftVermerk,
} from "./fiaon-global-angebot-begleit";

export const FOLGE_FASSUNG_PRAEFIX = "IA-FOLGE-";
export const FOLGE_FASSUNG = "IA-FOLGE-2026-12-28";
export const FOLGE_FASSUNGEN = [FOLGE_FASSUNG] as const;
export function istFolgeFassung(fassung: unknown): boolean {
  return String(fassung ?? "").startsWith(FOLGE_FASSUNG_PRAEFIX);
}
export const FOLGE_GUELTIG_TAGE = 14;
/** Für die Gründung wird nichts berechnet — deshalb kein „zahlungspflichtig“ (§ 312j Abs. 3 BGB gilt für Zahlungspflichten). */
export const FOLGE_KNOPF = "Vertrag unterschreiben";
export const FOLGE_MARKE = "Folgevertrag für eine neue Gesellschaft";

export type FolgeKunde = BegleitKunde;
export type FolgeLlcWahl = BegleitLlcWahl;

/** Der bisherige Vertrag, auf den sich der Folgevertrag bezieht — alles aus der Datenbank, nichts im Code. */
export interface FolgeBisher {
  ref: string;
  /** Annahmetag, JJJJ-MM-TT */
  vom: string;
  gesellschaft: string;
  bundesstaat: string;
  eingetragenAm: string;
  posten: { titel: string; cents: number }[];
  gezahltCents: number;
  garantieFristEnde: string;
}
export interface FolgeParameter {
  bundesstaat: string;
  staatenFassung: string;
  /** Vorschläge für die drei Namen (Stamm ohne „LLC“) — auf der Seite änderbar. */
  namen: FolgeLlcWahl;
  gespraechAm: string;
  bisher: FolgeBisher;
  betragCents: number;
  laufzeitJahre: number;
  jahresCents: number;
  begleitMonate: number;
  ansprechpartner: string[];
}
export interface FolgeBuergin {
  name: string; anschrift: string; bundesstaat: string; registernummer: string;
  vertreter: string; funktion: string;
  /** Seit wann das Register sie als aktiv führt, JJJJ-MM-TT */
  aktivSeit: string;
}
export interface FolgeDaten { ref: string; fassung: string; kunde: FolgeKunde; parameter: FolgeParameter; buergin: FolgeBuergin; gueltigBis: string }
export interface FolgeWahl { llc: FolgeLlcWahl; sofortBeginn: boolean }
export interface FolgeAnnahmeVermerk { am: Date; ip: string; userAgent: string; hash: string; wahl: FolgeWahl; unterschrift: BegleitUnterschriftVermerk }
export interface FolgeAnnahmeEingabe {
  textHash: string;
  llc: FolgeLlcWahl;
  sofortBeginn: boolean;
  gelesen: true;
  /** Das eigene Kästchen zu Ziffer 6 — ohne „true“ nimmt der Server den Vertrag nicht an. */
  garantieEntfaellt: true;
  unterschrift: FirmaUnterschriftEingabe;
}

const LAND_NAME: Record<string, string> = { DE: "Deutschland", AT: "Österreich", CH: "Schweiz" };
const anschrift = (k: FolgeKunde): string => `${k.strasse}, ${k.plz} ${k.ort}, ${LAND_NAME[k.land] ?? k.land}`;
const p = (text: string): AngebotAbsatz => ({ art: "p", text });
const liste = (zeilen: string[], einleitung?: string): AngebotAbsatz => (einleitung ? { art: "liste", einleitung, zeilen } : { art: "liste", zeilen });
/** Der Betrag der Garantie — er steht in Ziffer 3, Ziffer 6 und im Kästchen immer gleich. */
export const folgeGezahlt = (par: Pick<FolgeParameter, "bisher">): string => begleitEur(par.bisher.gezahltCents);
const betrag = (par: FolgeParameter): string => begleitEur(par.betragCents);
const staatTexte = (par: Pick<FolgeParameter, "bundesstaat" | "staatenFassung">): AngebotStaatTexte | null => angebotStaatTexte(par.bundesstaat, par.staatenFassung);

// ═══════════════════════════════════════════════════════════════════════════
// DER VERTRAG (Vertragssprache: „der Auftraggeber“, kein Ihr/Sie/wir)
// ═══════════════════════════════════════════════════════════════════════════
export function folgeVertragTitel(): string { return "Vertrag über die Gründung einer neuen US-Gesellschaft"; }
export function folgeVertragUnterzeile(d: Pick<FolgeDaten, "ref" | "fassung" | "gueltigBis">): string {
  return `${FOLGE_MARKE} · Vertragsfassung ${d.fassung} · Angebot ${d.ref} · gültig bis ${begleitTag(d.gueltigBis)}`;
}
export function folgePraeambel(d: FolgeDaten): string[] {
  const b = d.parameter.bisher;
  return [
    `Zwischen FIAON und dem Auftraggeber besteht der Vertrag ${b.ref} vom ${begleitTag(b.vom)} (nachfolgend „bisheriger Vertrag“). Auf seiner Grundlage hat FIAON die ${b.gesellschaft} gegründet; sie ist seit dem ${begleitTag(b.eingetragenAm)} im Register des Bundesstaats ${b.bundesstaat} eingetragen.`,
    `Im Gespräch vom ${begleitTag(d.parameter.gespraechAm)} haben die Parteien besprochen, eine neue Gesellschaft zu gründen und das Vorhaben über sie weiterzuführen. Dieser Vertrag hält fest, was für die neue Gesellschaft gilt, was aus dem bisherigen Vertrag weitergilt und was entfällt.`,
  ];
}

/** Ziffer 6 als eigene Funktion: Prüfstand und Bestätigung lesen genau diesen Text. */
export function folgeGarantieZiffer(d: FolgeDaten): AngebotZiffer {
  const b = d.parameter.bisher; const summe = folgeGezahlt(d.parameter);
  return { nr: 6, titel: "Die Geld-zurück-Garantie entfällt", absaetze: [
    p(`Der bisherige Vertrag enthält in Ziffer 4 Absatz 5 bis 7 eine Geld-zurück-Garantie: Wird die Finanzierung nicht binnen der dort genannten Frist ausgezahlt, erstattet FIAON dem Auftraggeber alle gezahlten Beträge. Die Frist endete am ${begleitTag(b.garantieFristEnde)}; ausgezahlt wurde bis dahin keine Finanzierung.`),
    p(`Mit dem Abschluss dieses Vertrags entfällt diese Garantie vollständig. Der Auftraggeber kann aus ihr keine Erstattung der gezahlten ${summe} mehr verlangen, auch soweit ein Anspruch darauf bereits entstanden ist. Auch die dort zugesagte Auflösung der ${b.gesellschaft} auf Kosten von FIAON entfällt.`),
    p(`Für die neue Gesellschaft gibt es keine Geld-zurück-Garantie. Kommt über sie keine Finanzierung zustande, erstattet FIAON die ${summe} aus diesem Grund nicht.`),
    p("Im Gegenzug gründet FIAON die neue Gesellschaft auf eigene Kosten (Ziffer 3 Absatz 1)."),
    p("Die gesetzlichen Rechte des Auftraggebers bleiben unberührt. Widerruft er diesen Vertrag, gilt der bisherige Vertrag einschließlich der Geld-zurück-Garantie unverändert weiter (Ziffer 10 Absatz 2)."),
  ] };
}

export function folgeZiffern(d: FolgeDaten): AngebotZiffer[] {
  const par = d.parameter; const b = par.bisher; const k = d.kunde; const bg = d.buergin;
  const T = staatTexte(par);
  const summe = folgeGezahlt(par);
  const geboren = k.geburtsdatum ? `, geboren am ${begleitTag(k.geburtsdatum)}` : "";
  const posten = b.posten.map((x) => `${begleitEur(x.cents)} für ${x.titel}`);
  const postenSatz = posten.length > 1 ? `${posten.slice(0, -1).join(", ")} und ${posten[posten.length - 1]}` : posten[0] ?? "";
  return [
    { nr: 1, titel: "Vertragsparteien und Gegenstand", absaetze: [
      p(`Vertragsparteien sind die ${FIAON_FIRMA.name}, ${FIAON_FIRMA.strasse}, ${FIAON_FIRMA.ortZeile}, ${FIAON_FIRMA.land}, eingetragen im ${FIAON_FIRMA.register} unter Nr. ${FIAON_FIRMA.companyNo}, vertreten durch ${FIAON_FIRMA.director}, Director (nachfolgend „FIAON“), und ${k.anrede ? `${k.anrede} ` : ""}${begleitKundeName(k)}${geboren}, ${anschrift(k)} (nachfolgend „Auftraggeber“).`),
      p("Gegenstand sind die Gründung einer neuen US-Gesellschaft (Ziffer 2), die Fortführung des bisherigen Vertrags über diese Gesellschaft (Ziffer 3 bis 5) und das Ende der Geld-zurück-Garantie (Ziffer 6). Der Auftraggeber schließt diesen Vertrag als Verbraucher."),
    ] },
    { nr: 2, titel: "Die neue Gesellschaft", absaetze: [
      p(`FIAON gründet für den Auftraggeber eine Limited Liability Company (LLC) nach dem Recht des Bundesstaats ${par.bundesstaat}. Sie gehört allein dem Auftraggeber; FIAON erwirbt an ihr keine Anteile. Den Namen bestimmt der Auftraggeber bei der Annahme (Annahmevermerk). FIAON prüft die Verfügbarkeit im Register und meldet die Gesellschaft unter dem Wunschnamen an, sonst unter dem ersten verfügbaren Ausweichnamen; ist keiner verfügbar, stimmt FIAON einen neuen Namen mit dem Auftraggeber in Textform ab. Bis zur Prüfung im Register ist der Name vorgemerkt.`),
      liste([
        "die Anmeldung beim Bundesstaat (Certificate of Formation) einschließlich der Staatsgebühr",
        "das Operating Agreement und die Gründungsunterlagen in digitaler Form",
        "Registered Agent, US-Geschäftsadresse und eine neue US-Telefonnummer im ersten Jahr",
        "die Assistenz der Gesellschaft im ersten Jahr: Post, Anrufe und Termine",
        "die Beantragung der US-Steuernummer der Gesellschaft (EIN)",
        `der Pflichtenkalender, ${T?.jahrVertrag ?? "die erste Jahresmeldung der Gesellschaft beim Bundesstaat"} einschließlich der Staatsgebühr und die erste jährliche US-Meldung der Gesellschaft durch einen US-CPA aus dem Partnernetz von FIAON`,
      ], "Die Gründung umfasst:"),
      p("Fast-Track: FIAON meldet die Gesellschaft binnen fünf Werktagen beim Bundesstaat an, sobald FIAON nach Ziffer 10 Absatz 3 beginnen darf und die Angaben des Auftraggebers vollständig sind."),
      p("Für die persönliche US-Steuernummer des Auftraggebers (ITIN) bleibt es beim bisherigen Vertrag; sie hängt nicht an der Gesellschaft. Über die Eintragung entscheidet der Bundesstaat, über EIN und ITIN die US-Steuerbehörde. Gegenüber Behörden handelt FIAON nach Ziffer 13."),
    ] },
    { nr: 3, titel: "Kosten der neuen Gesellschaft", absaetze: [
      p("Für die Gründung, den Fast-Track und das Erfolgshonorar der neuen Gesellschaft zahlt der Auftraggeber 0 €. Diese Kosten trägt FIAON."),
      p(`Der Auftraggeber hat nach dem bisherigen Vertrag ${summe} gezahlt: ${postenSatz}. Diese Zahlung gilt für die neue Gesellschaft fort; FIAON berechnet die damit bezahlten Leistungen für die neue Gesellschaft nicht noch einmal.`),
      p(`Ab dem zweiten Jahr nach der Eintragung der neuen Gesellschaft kann der Auftraggeber die Jahresbetreuung für ${begleitEur(par.jahresCents)} je Jahr in Anspruch nehmen. Sie ist freiwillig, umfasst die Leistungen nach Ziffer 6 Absatz 3 des bisherigen Vertrags und verlängert sich nicht von selbst: Mit der Zahlung der Jahresrechnung beginnt das jeweilige Betreuungsjahr. Ohne Jahresbetreuung trägt der Auftraggeber die laufenden Kosten der Gesellschaft ab dem zweiten Jahr selbst.`),
      p("Alle Beträge sind Endpreise; eine etwa anfallende Umsatzsteuer ist darin enthalten. Zinsen und Kosten einer Finanzierung richten sich nach dem Darlehensvertrag des finanzierenden Instituts."),
    ] },
    { nr: 4, titel: `Die bisherige Gesellschaft: ${b.gesellschaft}`, absaetze: [
      p(`Die ${b.gesellschaft} bleibt bestehen und im Register aktiv. Sie gehört weiterhin allein dem Auftraggeber.`),
      p(`Aufgrund der Umstände werden Konto, Karten und Finanzierung über die ${b.gesellschaft} nicht weiterverfolgt. An ihre Stelle tritt die neue Gesellschaft (Ziffer 5).`),
      p(`Die bereits bezahlten Leistungen für das erste Jahr der ${b.gesellschaft} ab ihrer Eintragung am ${begleitTag(b.eingetragenAm)} erbringt FIAON weiter, insbesondere Registered Agent, US-Geschäftsadresse, Pflichtenkalender und die ersten jährlichen Meldungen.`),
      p(`Danach entscheidet der Auftraggeber, ob er die ${b.gesellschaft} weiterführt; für eine Jahresbetreuung gilt Ziffer 6 Absatz 3 des bisherigen Vertrags. Solange die ${b.gesellschaft} besteht, gelten ihre Melde- und Abgabepflichten in den USA fort, auch ohne Umsatz.`),
    ] },
    { nr: 5, titel: "Konto, Karten, Finanzierung und Bürgschaft", absaetze: [
      p(`Konto, Karten, Finanzierung und Bürgschaft laufen über die neue Gesellschaft. Dafür gelten Ziffer 3, Ziffer 4 Absatz 1 bis 4 und Ziffer 5 des bisherigen Vertrags weiter; wo dort von der Gesellschaft die Rede ist, ist die neue Gesellschaft gemeint.`),
      p("FIAON bereitet das Geschäftskonto und die Firmenkreditkarte der neuen Gesellschaft vollständig vor und begleitet die Eröffnung. Über Konto, Karten und deren Rahmen entscheidet das jeweilige Institut."),
      p(`FIAON begleitet die neue Gesellschaft zu einer Finanzierung von ${betrag(par)} mit einer Laufzeit von ${jahreWort(par.laufzeitJahre)} zu den Bedingungen nach Ziffer 4 Absatz 1 bis 4 des bisherigen Vertrags. FIAON schuldet die sorgfältige Vorbereitung und Begleitung; über die Finanzierung entscheidet das finanzierende Institut. Einen festen Tag für die Auszahlung sagt FIAON nicht zu.`),
      p(`Die ${bg.name}, ${bg.anschrift}, eingetragen im Bundesstaat ${bg.bundesstaat} unter ${bg.registernummer} (nachfolgend „Bürgin“), übernimmt die Bürgschaft nach Ziffer 5 des bisherigen Vertrags für die Finanzierung der neuen Gesellschaft; Höchstbetrag, Dauer und Voraussetzungen bleiben gleich. Die Bürgin ist ein mit FIAON verbundenes Unternehmen und wird im Register ihres Bundesstaats seit dem ${begleitTag(bg.aktivSeit)} als aktiv geführt. Sie tritt diesem Vertrag für Ziffer 5 bei.`),
      p("Nimmt das finanzierende Institut die Bürgin in Anspruch, ersetzen die neue Gesellschaft und der Auftraggeber persönlich ihr als Gesamtschuldner den gezahlten Betrag mit den Kosten der Inanspruchnahme. Das entspricht Ziffer 5 Absatz 5 des bisherigen Vertrags."),
    ] },
    folgeGarantieZiffer(d),
    { nr: 7, titel: "Mitwirkung des Auftraggebers", absaetze: [
      p("Die Unterlagen und Angaben, die der Auftraggeber zum bisherigen Vertrag übermittelt hat, verwendet FIAON auch für diesen Vertrag. Verlangen das finanzierende Institut oder eine Behörde weitere Unterlagen, stellt der Auftraggeber sie binnen sieben Tagen bereit, nachdem FIAON sie ihm in Textform genannt hat."),
      p("Der Auftraggeber macht wahre und vollständige Angaben, unterschreibt die vorbereiteten Unterlagen nach Prüfung und teilt Änderungen, die für die Gesellschaft, die Finanzierung oder die Bürgschaft erheblich sind, unverzüglich in Textform mit."),
      p(globalAgentVertrag("nutzung")),
    ] },
    { nr: 8, titel: "Pflichthinweise", absaetze: [
      liste([...ANGEBOT_PFLICHTHINWEIS, "Über Konto, Karten und deren Rahmen entscheidet das jeweilige Institut, über die Finanzierung das finanzierende Institut.", "Der Auftraggeber hält nach der Gründung zwei US-Gesellschaften; Meldepflichten und laufende Kosten entstehen für jede von ihnen."], "Der Auftraggeber nimmt die folgenden Hinweise zur Kenntnis:"),
      p("FIAON reicht keine Unterlagen ein, deren Angaben es für unzutreffend hält. Vor Beginn gleicht FIAON den Auftraggeber mit den Sanktionslisten der Europäischen Union, der Vereinten Nationen, des Vereinigten Königreichs und der USA ab."),
    ] },
    { nr: 9, titel: "Laufzeit und Verhältnis zum bisherigen Vertrag", absaetze: [
      p(`Der Vertrag beginnt mit der Annahme. Die Begleitung endet ${monateWort(par.begleitMonate)} nach der Eintragung der neuen Gesellschaft; die Bürgschaft endet nach Ziffer 5 des bisherigen Vertrags, die Jahresbetreuung nach Ziffer 3 Absatz 3. Der Vertrag verlängert sich nicht von selbst.`),
      p("Soweit dieser Vertrag nichts anderes regelt, gilt der bisherige Vertrag weiter. Weichen beide voneinander ab, geht dieser Vertrag vor."),
      p("Das Recht beider Parteien zur fristlosen Kündigung aus wichtigem Grund bleibt unberührt, insbesondere wenn der Auftraggeber vorsätzlich falsche Angaben macht oder auf einer Sanktionsliste geführt wird. Eine bereits übernommene Bürgschaft und der Rückgriff nach Ziffer 5 Absatz 5 bleiben davon unberührt."),
    ] },
    { nr: 10, titel: "Widerrufsrecht", absaetze: [
      p("Der Auftraggeber kann diesen Vertrag als Verbraucher binnen vierzehn Tagen nach Maßgabe der Widerrufsbelehrung in der Anlage widerrufen; die Anlage enthält auch das Muster-Widerrufsformular."),
      p("Widerruft der Auftraggeber, gilt der bisherige Vertrag einschließlich der Geld-zurück-Garantie unverändert weiter, so als wäre dieser Vertrag nicht geschlossen worden. Für den Widerruf und für bis dahin erbrachte Leistungen berechnet FIAON nichts. Mit dem Widerruf endet auch der Beitritt der Bürgin zu diesem Vertrag."),
      p("Verlangt der Auftraggeber bei der Annahme ausdrücklich, dass FIAON vor Ablauf der Widerrufsfrist beginnt (Annahmevermerk), beginnt FIAON sofort; sein Widerrufsrecht erlischt dann erst, wenn FIAON die Leistungen vollständig erbracht hat. Andernfalls beginnt FIAON nach Ablauf der Widerrufsfrist."),
      p("Eine bis zum Widerruf bereits gegründete neue Gesellschaft bleibt dem Auftraggeber; auf seinen Wunsch löst FIAON sie auf und trägt die Kosten dafür. Bis dahin bestehen ihre US-Meldepflichten nach Ziffer 8 fort."),
    ] },
    { nr: 11, titel: "Haftung", absaetze: [
      p("FIAON haftet unbeschränkt bei Vorsatz und grober Fahrlässigkeit sowie bei der Verletzung von Leben, Körper oder Gesundheit. Bei leicht fahrlässiger Verletzung wesentlicher Vertragspflichten ist die Haftung auf den vertragstypischen, bei Vertragsschluss vorhersehbaren Schaden begrenzt; im Übrigen ist die Haftung für leichte Fahrlässigkeit ausgeschlossen. Für Entscheidungen der Institute und Behörden haftet FIAON nicht. Für die Leistungen der Partner haften diese aus ihrem eigenen Mandat."),
      p(globalAgentVertrag("haftung")),
    ] },
    { nr: 12, titel: "Vertraulichkeit und Datenschutz", absaetze: [
      p("Beide Parteien behandeln nicht öffentliche Informationen der anderen Partei vertraulich, auch nach dem Ende des Vertrags. FIAON gibt Unterlagen nur weiter, soweit es die Leistung erfordert: an Behörden, an den Registered Agent, an die Partner von FIAON, an die Bürgin und an Institute, bei denen ein Antrag gestellt wird."),
      p("FIAON verarbeitet personenbezogene Daten, um diesen Vertrag zu erfüllen, nach der Datenschutzerklärung unter fiaon.com/datenschutz und im Einklang mit der DSGVO. Für Gründung und Anträge gehen Daten in die USA; die Übermittlung stützt sich darauf, dass sie für die Erfüllung dieses Vertrags erforderlich ist."),
    ] },
    { nr: 13, titel: BEFUGNISSE_TITEL.de, absaetze: befugnisseAbsaetze("auftraggeber") },
    { nr: 14, titel: "Schlussbestimmungen", absaetze: [
      p("Weitere Allgemeine Geschäftsbedingungen gelten nicht. Beigefügt ist die Anlage (Widerrufsbelehrung und Muster-Widerrufsformular). Vertragssprache ist Deutsch; FIAON speichert den Vertragstext, und der Auftraggeber erhält ihn nach der Annahme als PDF per E-Mail. Beschwerden richtet der Auftraggeber an support@fiaon.com."),
      p("Änderungen und Ergänzungen bedürfen der Textform. Es gilt das Recht der Bundesrepublik Deutschland unter Ausschluss des UN-Kaufrechts; diese Rechtswahl gilt nur, soweit dem Auftraggeber dadurch nicht der Schutz der zwingenden Bestimmungen des Staates seines gewöhnlichen Aufenthalts entzogen wird. FIAON ist weder bereit noch verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen. Sollten einzelne Bestimmungen unwirksam sein oder werden, bleibt die Gültigkeit im Übrigen unberührt; an die Stelle der unwirksamen Bestimmung treten die gesetzlichen Vorschriften."),
    ] },
  ];
}
function jahreWort(n: number): string { return n === 1 ? "einem Jahr" : `${zahlwort(n)} Jahren`; }

// ═══════════════════════════════════════════════════════════════════════════
// RUMPF, UNTERSCHRIFTEN, ANLAGE — derselbe Text auf Seite und im PDF
// ═══════════════════════════════════════════════════════════════════════════
function ziffernHtml(ziffern: AngebotZiffer[]): string {
  return ziffern.map((z) => {
    const mehrere = z.absaetze.length > 1;
    const bloecke = z.absaetze.map((a, i) => {
      const nr = mehrere ? `<span class="gv-abs">(${i + 1})</span> ` : "";
      if (a.art === "p") return `<p>${nr}${escHtml(a.text)}</p>`;
      const kopf = a.einleitung ? `<p>${nr}${escHtml(a.einleitung)}</p>` : "";
      return `${kopf}<ul>${a.zeilen.map((x) => `<li>${escHtml(x)}</li>`).join("")}</ul>`;
    });
    const [erster, ...rest] = bloecke.join("").match(/<(p|ul)\b[\s\S]*?<\/\1>/g) ?? [];
    return `<section class="gv-ziffer" id="ziffer-${z.nr}"><div class="gv-anfang"><h2><span class="gv-nr">${z.nr}</span>${escHtml(z.titel)}</h2>${erster ?? ""}</div>${rest.join("")}</section>`;
  }).join("\n");
}
function tagText(am: Date): string { return am.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Berlin" }); }
function zeitText(am: Date): string {
  return `${tagText(am)} um ${am.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" })} Uhr (Europe/Berlin)`;
}
function unterschriftHtml(u: BegleitUnterschriftVermerk): string {
  const m = String(u.png ?? "").match(/^data:image\/png;base64,([A-Za-z0-9+/=]{100,})$/);
  const art = u.art === "gezeichnet" ? "von Hand gezeichnet" : `Name getippt: ${escHtml(u.name ?? "")}`;
  const zeichen = m
    ? `<img class="gv-unterschrift-bild" src="data:image/png;base64,${m[1]}" alt="Unterschrift" style="display:block;max-width:240px;max-height:80px;margin:4px 0 2px" />`
    : `<span class="gv-unterschrift-getippt" style="display:block;font-family:'Mrs Saint Delafield','Snell Roundhand','Apple Chancery','Dancing Script',cursive;font-size:30px;line-height:1.1;color:#1b3866;margin:4px 0 2px">${escHtml(u.name ?? "")}</span>`;
  return `${zeichen}<span class="gv-leise" style="font-size:8pt">Unterschrift (${art})</span>`;
}
/** Das Kästchen zu Ziffer 6: EIN Text für Seite, Annahmevermerk und Prüfstand. */
export function folgeGarantieKaestchen(par: FolgeParameter): string {
  const summe = folgeGezahlt(par);
  return `Ich habe verstanden: Mit diesem Vertrag entfällt die Geld-zurück-Garantie aus meinem bisherigen Vertrag vom ${begleitTag(par.bisher.vom)} (Ziffer 6). Ich kann daraus keine Erstattung der gezahlten ${summe} mehr verlangen, und für die neue Gesellschaft gibt es keine Geld-zurück-Garantie. Im Gegenzug gründet FIAON die neue Gesellschaft auf eigene Kosten.`;
}
export const FOLGE_SOFORT_BEGINN =
  "Ich verlange ausdrücklich, dass FIAON vor Ablauf der Widerrufsfrist mit der Gründung beginnt. Mir ist bekannt, dass mein Widerrufsrecht erlischt, wenn FIAON den Vertrag vollständig erfüllt hat.";
export const FOLGE_GELESEN = "Ich habe den Vertrag mit der Widerrufsbelehrung gelesen und bin einverstanden.";

function annahmeBlock(d: FolgeDaten, a: FolgeAnnahmeVermerk | null): string {
  const name = escHtml(begleitKundeName(d.kunde)); const bg = d.buergin;
  const feld = a
    ? unterschriftHtml(a.unterschrift)
    : `<span class="gv-leise">Annahme mit dem Knopf „${FOLGE_KNOPF}“ — Name der Gesellschaft, Bestätigungen und Unterschrift stehen dann hier im Annahmevermerk.</span>`;
  const spalten = `<div class="gv-unterschriften">
<div class="sig-col"><div class="gv-sig-kopf">Für FIAON</div><div class="gv-sig-feld"><span class="gv-leise">Angebot der ${escHtml(FIAON_FIRMA.name)}, vertreten durch ${escHtml(FIAON_FIRMA.director)}, Director</span></div><div class="sig-line">${escHtml(FIAON_FIRMA.name)}</div></div>
<div class="sig-col"><div class="gv-sig-kopf">Für die Bürgin (Ziffer 5)</div><div class="gv-sig-feld"><span class="gv-leise">Beitritt der ${escHtml(bg.name)}, vertreten durch ${escHtml(bg.vertreter)}, ${escHtml(bg.funktion)}</span></div><div class="sig-line">${escHtml(bg.name)}</div></div>
<div class="sig-col"><div class="gv-sig-kopf">Für den Auftraggeber</div><div class="gv-sig-feld">${feld}</div><div class="sig-line">${name}${a ? `, ${escHtml(d.kunde.ort)}, ${tagText(a.am)}` : ""}</div></div>
</div>`;
  if (!a) return spalten;
  const w = a.wahl.llc; const ausweich = [w.alternative1, w.alternative2].filter(Boolean);
  return `${spalten}
<div class="gv-annahme"><h3>Annahmevermerk</h3><p>Angenommen am ${zeitText(a.am)} mit dem Knopf „${FOLGE_KNOPF}“.</p><ul>
<li>Name der neuen Gesellschaft: ${escHtml(w.wunsch)}${ausweich.length ? ` — Ausweichnamen in dieser Reihenfolge: ${ausweich.map(escHtml).join(", ")}` : " — ohne Ausweichnamen"}</li>
<li>Gesondert angekreuzt (Ziffer 6): „${escHtml(folgeGarantieKaestchen(d.parameter))}“</li>
<li>Angekreuzt: „${escHtml(FOLGE_GELESEN)}“</li>
<li>${a.wahl.sofortBeginn ? `Angekreuzt: „${escHtml(FOLGE_SOFORT_BEGINN)}“` : "Beginn nach Ablauf der Widerrufsfrist (kein früherer Beginn verlangt)"}</li>
</ul><p class="gv-leise">IP-Adresse ${escHtml(a.ip)} · Prüfsumme des Vertragstextes (SHA-256): <span class="hash">${escHtml(a.hash)}</span></p></div>`;
}
function anlageHtml(fassung: string): string {
  const b = globalWiderrufsbelehrung("de", widerrufTelefonFuerFassung(fassung));
  return `<section class="gv-anlage" id="anlage" lang="de"><h2>${escHtml(b.titel)}</h2><p class="gv-leise">${escHtml(b.gilt)}</p>
${b.abschnitte.map((x) => `<h3>${escHtml(x.h)}</h3>${x.absaetze.map((t) => `<p>${escHtml(t)}</p>`).join("")}`).join("\n")}
<div class="gv-formular"><h3>${escHtml(b.formular.titel)}</h3><p class="gv-leise">${escHtml(b.formular.hinweis)}</p><ul><li><span>${escHtml(b.formular.an)}</span></li>${b.formular.zeilen.map((t) => `<li><span>${escHtml(t)}</span><i aria-hidden="true"></i></li>`).join("")}</ul><p class="gv-leise">${escHtml(b.formular.fuss)}</p></div></section>`;
}
/** Der Rumpf. Die Prüfsumme läuft über den Rumpf OHNE Annahmevermerk. */
export function folgeRumpfHtml(d: FolgeDaten, annahme: FolgeAnnahmeVermerk | null = null): string {
  const ziffern = ziffernHtml(folgeZiffern(d)).split("\n");
  const letzte = ziffern.pop() ?? "";
  return `<div class="gv" lang="de"><section class="gia-praeambel" id="praeambel"><h2>Präambel</h2>${folgePraeambel(d).map((x) => `<p>${escHtml(x)}</p>`).join("")}</section>
${ziffern.join("\n")}
<div class="gv-schluss">${letzte}${annahmeBlock(d, annahme)}</div>
${anlageHtml(d.fassung)}</div>`;
}
export function folgeHashEingabe(d: Pick<FolgeDaten, "ref" | "fassung">, rumpfOhneAnnahme: string): string {
  return `global-angebot-folge|${d.ref}|${d.fassung}|${rumpfOhneAnnahme}`;
}
export function folgeVertragInhalt(d: FolgeDaten): { anker: string; marke: string; titel: string }[] {
  return [
    { anker: "praeambel", marke: "", titel: "Präambel" },
    ...folgeZiffern(d).map((z) => ({ anker: `ziffer-${z.nr}`, marke: String(z.nr), titel: z.titel })),
    { anker: "anlage", marke: "A", titel: "Widerrufsbelehrung und Muster-Widerrufsformular" },
  ];
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE SEITE — wenig Text, geführt: Begrüßung · Name · So geht es weiter · Investition · Vertrag · Unterschrift
// Die Geld-zurück-Garantie ist hier kein Thema der Gestaltung (Justin 28.12.2026: nur im Vertrag); sie steht in Ziffer 6 und im
// Kästchen bei der Unterschrift. Der Satz im Vertragsabschnitt führt zu Ziffer 4 bis 6.
// ═══════════════════════════════════════════════════════════════════════════
export interface FolgeSeite {
  hero: { auge: string; titel: string; lead: string; punkte: string[]; knopf: string; staat: string };
  llc: BegleitLlcTexte & { auge: string; unterlage: string; tauschen: string };
  weg: { auge: string; titel: string; liste: FirmaPhase[] };
  investition: { auge: string; betrag: string; titel: string; saetze: string[] };
  bisherige: { titel: string; satz: string };
  vertrag: { titel: string; sub: string; dokument: string; unterzeile: string; inhalt: { anker: string; marke: string; titel: string }[] };
  pdfNeu: string; pdfBisher: string;
  ansprechpartner: { titel: string };
  pflicht: string[];
}
export function folgeSeite(d: FolgeDaten): FolgeSeite {
  const par = d.parameter; const T = staatTexte(par);
  const llc = begleitLlcTexte(T);
  return {
    hero: {
      auge: `Für ${begleitKundeGruss(d.kunde)}`,
      titel: "Ihre neue US-Gesellschaft",
      lead: `Wie am ${tagOhneJahr(par.gespraechAm)} besprochen: Wir gründen für Sie eine neue Gesellschaft und führen Ihr Vorhaben mit ihr weiter.`,
      punkte: [`LLC in ${par.bundesstaat}, sie gehört allein Ihnen`, "Mit neuer US-Telefonnummer, Adresse und Steuernummer", "Die Kosten der Gründung tragen wir"],
      knopf: "Namen wählen",
      staat: `State of ${par.bundesstaat}`,
    },
    llc: {
      ...llc,
      auge: "Schritt eins",
      titel: "Wie soll sie heißen?",
      sub: "Drei Vorschläge stehen schon da. Übernehmen Sie sie oder tippen Sie Ihren eigenen Namen.",
      wunsch: "Ihre erste Wahl",
      alternativen: "Falls der Name vergeben ist",
      alternativenSub: "Dann nehmen wir den nächsten freien aus dieser Reihenfolge.",
      alternative1: "Zweite Wahl",
      alternative2: "Dritte Wahl",
      vorschauFuss: "vorgemerkt bis zur Prüfung im Register",
      unterlage: "Certificate of Formation",
      tauschen: "Als erste Wahl",
    },
    weg: {
      auge: "So geht es weiter",
      titel: "Vier Schritte, wir gehen sie mit Ihnen",
      liste: [
        { nr: 1, titel: "Gründung", dauer: "Nach Ihrer Unterschrift", text: `Wir prüfen den Namen und melden Ihre Gesellschaft an.${T ? ` ${T.eintragungSatz}` : ""}` },
        { nr: 2, titel: "Steuernummer und Telefon", dauer: "Nach der Eintragung", text: "Wir beantragen die Steuernummer (EIN) und richten Ihre neue US-Telefonnummer ein. Sie unterschreiben nur den Antrag." },
        { nr: 3, titel: "Konto und Karten", dauer: "Mit der Steuernummer", text: "Wir bereiten Geschäftskonto und Firmenkarte vor und begleiten Sie bis zur Eröffnung." },
        { nr: 4, titel: "Finanzierung", dauer: "Im Anschluss", text: `Wir bereiten den Antrag über ${betrag(par)} vor. Die Bürgschaft der ${d.buergin.name} läuft über Ihre neue Gesellschaft.` },
      ],
    },
    investition: {
      auge: "Ihre Investition",
      betrag: "0 €",
      titel: "Gründung, Fast-Track und Erfolgshonorar tragen wir.",
      saetze: [`Ihre gezahlten ${folgeGezahlt(par)} gelten für die neue Gesellschaft weiter.`, `Ab dem zweiten Jahr können Sie die Jahresbetreuung für ${begleitEur(par.jahresCents)} im Jahr nutzen. Sie ist freiwillig.`],
    },
    bisherige: { titel: par.bisher.gesellschaft, satz: "Sie bleibt bestehen und gehört weiter Ihnen. Konto, Karten und Finanzierung laufen ab jetzt über die neue Gesellschaft." },
    vertrag: {
      titel: "Ihr Vertrag",
      sub: "Bitte lesen Sie besonders Ziffer 4 bis 6. Dort steht, was aus Ihrem bisherigen Vertrag weitergilt und was nicht.",
      dokument: folgeVertragTitel(),
      unterzeile: folgeVertragUnterzeile(d),
      inhalt: folgeVertragInhalt(d),
    },
    pdfNeu: "Neuer Vertrag mit Widerrufsbelehrung",
    pdfBisher: `Bisheriger Vertrag vom ${begleitTag(par.bisher.vom)}`,
    ansprechpartner: { titel: "Fragen? Wir sind für Sie da." },
    pflicht: [...ANGEBOT_PFLICHTHINWEIS, "Über Konto, Karten und Finanzierung entscheidet das jeweilige Institut."],
  };
}
function tagOhneJahr(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
  const monate = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  return m ? `${Number(m[3])}. ${monate[Number(m[2]) - 1]}` : "";
}

export function folgeUebersicht(d: FolgeDaten): { titel: string; zeilen: { label: string; wert: string }[] } {
  const par = d.parameter;
  return {
    titel: "Auf einen Blick",
    zeilen: [
      { label: "Vertragspartner", wert: `${FIAON_FIRMA.name}, ${FIAON_FIRMA.strasse}, ${FIAON_FIRMA.ortZeile}, ${FIAON_FIRMA.land}` },
      { label: "Leistung", wert: `Gründung einer LLC in ${par.bundesstaat} mit Fast-Track, Konto, Karten und Begleitung zur Finanzierung über die neue Gesellschaft` },
      { label: "Kosten", wert: "0 €, die Gründung trägt FIAON" },
      { label: "Jahresbetreuung", wert: `freiwillig ab dem zweiten Jahr, ${begleitEur(par.jahresCents)} im Jahr` },
      { label: "Laufzeit", wert: `${monateWort(par.begleitMonate)} ab Eintragung der neuen Gesellschaft` },
      { label: "Widerruf", wert: "vierzehn Tage ab der Unterschrift (Belehrung in der Anlage)" },
    ],
  };
}
export interface FolgeAnnahmeTexte {
  titel: string; sub: string;
  garantieTitel: string; garantie: string;
  gelesen: string;
  sofortBeginn: string; sofortBeginnUnter: string;
  unterschrift: FirmaAnnahmeTexte["unterschrift"];
  knopf: string; unterKnopf: string; gesperrt: string;
}
export function folgeAnnahmeTexte(d: FolgeDaten): FolgeAnnahmeTexte {
  const name = begleitKundeName(d.kunde);
  return {
    titel: "Unterschreiben",
    sub: "Namen prüfen, bestätigen, unterschreiben.",
    garantieTitel: "Zu Ziffer 6: Die Geld-zurück-Garantie entfällt",
    garantie: folgeGarantieKaestchen(d.parameter),
    gelesen: FOLGE_GELESEN,
    sofortBeginn: FOLGE_SOFORT_BEGINN,
    sofortBeginnUnter: "Freiwillig. Ohne diesen Haken beginnen wir nach der vierzehntägigen Widerrufsfrist.",
    unterschrift: {
      titel: "Ihre Unterschrift",
      sub: "Zeichnen Sie mit Finger oder Maus, oder tippen Sie Ihren Namen.",
      zeichnen: "Zeichnen", tippen: "Namen tippen", neu: "Neu", platz: "Hier unterschreiben",
      tippenFeld: "Ihr Name", tippenHinweis: `Vor- und Nachname, wie im Vertrag: ${name}`,
      vorschau: "So steht Ihre Unterschrift im Vertrag",
      fehlt: FOLGE_ANNAHME.fehltUnterschrift,
      fehltName: `Bitte tippen Sie Ihren Namen mit Nachnamen (${String(d.kunde.nachname ?? "").trim()}).`,
    },
    knopf: FOLGE_KNOPF,
    unterKnopf: `Mit dem Klick nehmen Sie den Vertrag an. Es wird nichts berechnet. Den Vertrag schicken wir Ihnen als PDF an ${d.kunde.email}.`,
    gesperrt: "Dieser Vertrag wird gerade vervollständigt. Ihr Ansprechpartner gibt Ihnen Bescheid, sobald Sie ihn unterschreiben können.",
  };
}
export const FOLGE_ANNAHME = {
  fehltGarantie: "Bitte bestätigen Sie den Punkt zu Ziffer 6.",
  fehltGelesen: "Bitte bestätigen Sie, dass Sie den Vertrag gelesen haben.",
  fehltUnterschrift: "Bitte unterschreiben Sie: zeichnen oder Namen tippen.",
  neuLaden: "Der Vertrag wurde inzwischen geändert. Bitte laden Sie die Seite neu und lesen Sie die aktuelle Fassung.",
  fertigTitel: "Vielen Dank, Ihr Vertrag steht.",
  fertigText: (email: string, llc: string): string => `Wir prüfen jetzt den Namen ${llc} und melden Ihre Gesellschaft an. Ihren Vertrag schicken wir Ihnen an ${email}.`,
  fertigTextWartet: (email: string, llc: string, ab: string): string => `Wir merken den Namen ${llc} vor und beginnen am ${ab}, nach Ablauf der Widerrufsfrist. Ihren Vertrag schicken wir Ihnen an ${email}.`,
  fertigZahlung: "Es ist nichts zu zahlen.",
  fertigFuss: "Sie finden die neue Gesellschaft und den Vertrag auch in Ihrem Kundenbereich. Fragen? Schreiben Sie uns an support@fiaon.com.",
} as const;

/** Die Vertragsbestätigung per Mail (§ 312f BGB): Vertrag mit Annahmevermerk und Widerrufsbelehrung als PDF. Genau einmal. */
export const FOLGE_BESTAETIGUNG = {
  betreff: (ref: string): string => `Ihr Vertrag für die neue Gesellschaft: Bestätigung (${ref})`,
  preheader: "Ihr Vertrag als PDF, mit Widerrufsbelehrung und Muster-Widerrufsformular.",
  titel: "Ihre Vertragsbestätigung",
  absaetze: (ein: { anrede: string; angenommen: string; llc: string; wartetBis: string | null }): string[] => [
    `${ein.anrede}, vielen Dank. Hiermit bestätigen wir Ihren Vertrag über die Gründung Ihrer neuen Gesellschaft, den Sie am ${ein.angenommen} unterschrieben haben.`,
    "Im Anhang finden Sie den Vertrag mit Ihrer Unterschrift, der Widerrufsbelehrung und dem Muster-Widerrufsformular. In Ziffer 3 bis 6 steht, was für die neue Gesellschaft gilt und was aus Ihrem bisherigen Vertrag weitergilt oder entfällt.",
    ein.wartetBis
      ? `Wir haben den Namen ${ein.llc} vorgemerkt und beginnen am ${ein.wartetBis}, nach Ablauf der Widerrufsfrist.`
      : `Wir prüfen jetzt den Namen ${ein.llc} im Register und melden Ihre Gesellschaft an. Jeden Schritt sehen Sie in Ihrem Kundenbereich.`,
    "Sie können den Vertrag binnen vierzehn Tagen ohne Angabe von Gründen widerrufen; die Einzelheiten stehen in der Widerrufsbelehrung im Anhang.",
  ],
  daten: (ein: { ref: string; llc: string }): { label: string; wert: string }[] => [
    { label: "Vertrag", wert: ein.ref },
    { label: "Ihre neue Gesellschaft", wert: ein.llc },
    { label: "Kosten der Gründung", wert: "0 €" },
  ],
  knopf: "Zu Ihrem Kundenbereich",
  fussnote: "Fragen? Antworten Sie einfach auf diese E-Mail.",
} as const;

// ═══════════════════════════════════════════════════════════════════════════
// ANSPRECHPARTNER, PARAMETER, PFLICHTFELDER
// ═══════════════════════════════════════════════════════════════════════════
export function folgeAnsprechpartner(par: Pick<FolgeParameter, "ansprechpartner">): { kuerzel: string; name: string; rolle: string; email: string; telefon: string }[] {
  const aus = par.ansprechpartner.map((kz) => ANGEBOT_ANSPRECHPARTNER.find((x) => x.kuerzel === kz)).filter(Boolean) as { kuerzel: string; name: string; rolle: string; email: string; telefon: string }[];
  return aus.length ? aus : ANGEBOT_ANSPRECHPARTNER.filter((x) => x.kuerzel === "florentine" || x.kuerzel === "justin");
}
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const satz = (v: unknown, max: number): string => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const tag = (v: unknown): string => (ISO.test(String(v ?? "")) ? String(v) : "");
const ganz = (v: unknown, min: number, max: number): number => { const n = Number(v); return Number.isInteger(n) && n >= min && n <= max ? n : 0; };
export function folgeParameterAus(roh: unknown): FolgeParameter {
  const r = (roh && typeof roh === "object" ? roh : {}) as Record<string, any>;
  const b = (r.bisher && typeof r.bisher === "object" ? r.bisher : {}) as Record<string, any>;
  const n = (r.namen && typeof r.namen === "object" ? r.namen : {}) as Record<string, any>;
  return {
    bundesstaat: staatName(satz(r.bundesstaat, 40)),
    staatenFassung: satz(r.staatenFassung, 20),
    namen: { wunsch: satz(n.wunsch, 90), alternative1: satz(n.alternative1, 90), alternative2: satz(n.alternative2, 90) },
    gespraechAm: tag(r.gespraechAm),
    bisher: {
      ref: satz(b.ref, 40), vom: tag(b.vom), gesellschaft: satz(b.gesellschaft, 120), bundesstaat: staatName(satz(b.bundesstaat, 40)), eingetragenAm: tag(b.eingetragenAm),
      posten: (Array.isArray(b.posten) ? b.posten : []).slice(0, 6).map((x: any) => ({ titel: satz(x?.titel, 160), cents: ganz(x?.cents, 1, 100_000_000) })).filter((x: { titel: string; cents: number }) => x.titel && x.cents),
      gezahltCents: ganz(b.gezahltCents, 1, 100_000_000), garantieFristEnde: tag(b.garantieFristEnde),
    },
    betragCents: ganz(r.betragCents, 100, 10_000_000_00),
    laufzeitJahre: ganz(r.laufzeitJahre, 1, 40),
    jahresCents: ganz(r.jahresCents, 100, 10_000_00),
    begleitMonate: ganz(r.begleitMonate, 6, 60),
    ansprechpartner: (Array.isArray(r.ansprechpartner) ? r.ansprechpartner : []).map(String).filter((kz: string) => ANGEBOT_ANSPRECHPARTNER.some((x) => x.kuerzel === kz)).slice(0, 3),
  };
}
export function folgeParameterFehler(par: FolgeParameter): string | null {
  const b = par.bisher;
  if (!par.bundesstaat) return "Bundesstaat fehlt.";
  const sf = angebotStaatFehler(par.bundesstaat, par.staatenFassung);
  if (sf) return sf;
  if (!staatTexte(par)) return "Staaten-Fassung fehlt (E-465).";
  if (!par.gespraechAm) return "Tag des Gesprächs fehlt.";
  if (!b.ref || !b.vom || !b.gesellschaft || !b.bundesstaat || !b.eingetragenAm) return "Der bisherige Vertrag ist unvollständig (Nummer, Tag, Gesellschaft, Bundesstaat, Eintragung).";
  if (!b.garantieFristEnde) return "Das Fristende der Garantie fehlt.";
  if (!b.posten.length || !b.gezahltCents) return "Die gezahlten Posten fehlen.";
  if (b.posten.reduce((s, x) => s + x.cents, 0) !== b.gezahltCents) return "Die Posten ergeben nicht die gezahlte Summe.";
  if (!par.betragCents || !par.laufzeitJahre || !par.jahresCents || !par.begleitMonate) return "Betrag, Laufzeit, Jahresbetreuung oder Dauer der Begleitung fehlt.";
  for (const [f, pflicht] of [["wunsch", true], ["alternative1", false], ["alternative2", false]] as const) {
    const e = llcNameFehler(par.namen[f], pflicht);
    if (e) return `Namensvorschlag: ${e}`;
  }
  const namen = [par.namen.wunsch, par.namen.alternative1, par.namen.alternative2].map(llcVollname).filter(Boolean);
  if (new Set(namen).size !== namen.length) return "Zwei Namensvorschläge sind gleich.";
  if (namen.includes(llcVollname(b.gesellschaft))) return "Der Name der bisherigen Gesellschaft steht unter den Vorschlägen.";
  return null;
}
export function folgeBuerginAus(roh: unknown): FolgeBuergin {
  const r = (roh && typeof roh === "object" ? roh : {}) as Record<string, any>;
  return { name: satz(r.name, 160), anschrift: satz(r.anschrift, 200), bundesstaat: satz(r.bundesstaat, 40), registernummer: satz(r.registernummer, 40), vertreter: satz(r.vertreter, 120), funktion: satz(r.funktion, 160), aktivSeit: tag(r.aktivSeit) };
}
export function folgeBuerginFehler(b: FolgeBuergin): string | null {
  return Object.values(b).some((v) => !v) ? "Bürgin: Name, Anschrift, Bundesstaat, Registernummer, Vertretung, Funktion oder „aktiv seit“ fehlt." : null;
}
export function folgePflichtFehlen(d: Pick<FolgeDaten, "kunde" | "parameter" | "buergin">): string[] {
  const k = d.kunde; const fehlt: string[] = [];
  if (!k.vorname || !k.nachname) fehlt.push("Name des Kunden");
  if (!k.strasse || !k.plz || !k.ort) fehlt.push("Anschrift des Kunden");
  if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(String(k.email ?? ""))) fehlt.push("E-Mail-Adresse des Kunden");
  const pf = folgeParameterFehler(d.parameter); if (pf) fehlt.push(pf);
  const bf = folgeBuerginFehler(d.buergin); if (bf) fehlt.push(bf);
  return fehlt;
}
/** Texte aus der privaten Datei stehen in der Vertragssprache: kein Ihr/Sie/wir/unser. */
export function folgeAnspracheFehler(par: FolgeParameter): string | null {
  const m = par.bisher.posten.map((x) => x.titel).join(" | ").match(/\b(Ihr\w*|Sie|wir|uns|unser\w*)\b/);
  return m ? `Posten: „${m[0]}“ steht dann im Vertrag — bitte neutral formulieren.` : null;
}
export { begleitKundeAnrede as folgeKundeAnrede, begleitKundeName as folgeKundeName, begleitUsd as folgeUsd, begleitTag as folgeTag, begleitEur as folgeEur, llcStamm, llcVollname, llcNameFehler };

// ═══════════════════════════════════════════════════════════════════════════
// DIE KUNDENSICHT (GET /api/fiaon/global/angebot/:token, solange offen)
// ═══════════════════════════════════════════════════════════════════════════
export interface FolgeKundenSicht {
  ok: true; status: "offen"; art: "folge";
  ref: string; fassung: string; gueltigBis: string;
  kunde: { anrede: string; vorname: string; nachname: string; email: string };
  kundeAnrede: string;
  namen: FolgeLlcWahl;
  seite: FolgeSeite;
  ansprechpartner: { kuerzel: string; name: string; rolle: string; email: string; telefon: string; portrait: string }[];
  uebersicht: { titel: string; zeilen: { label: string; wert: string }[] };
  annahme: FolgeAnnahmeTexte;
  annahmeBereit: boolean;
  gesperrtGrund: string | null;
  vorschauLeitung?: boolean;
  fehlt?: string[];
  html: string;
  textHash: string;
  vertragPdf: string;
  bisherigerVertragPdf: string | null;
}
/** Die Antwort nach der Unterschrift — auch beim späteren Öffnen des Links. */
export interface FolgeFertig {
  ok: true; status?: "angenommen"; art: "folge"; ref: string; llc: string;
  fertigTitel: string; fertigText: string; fertigZahlung: string; fertigFuss: string;
  vertragUrl: string; meinAuftrag: string | null;
}

// ═══════════════════════════════════════════════════════════════════════════
// IM PORTAL UND IM BÜRO
// ═══════════════════════════════════════════════════════════════════════════
export const FOLGE_PORTAL = {
  name: { de: "Folgevertrag", en: "Follow-on agreement" },
  titel: "Ihr Vertrag für die neue Gesellschaft",
  etappen: {
    1: { titel: "Ihre neue Gesellschaft", text: "Name, Anmeldung, Registered Agent, US-Adresse, neue US-Telefonnummer und Steuernummer (EIN)." },
    2: { titel: "Konto und Karten", text: "Wir bereiten Geschäftskonto und Firmenkarte vor und begleiten Sie bis zur Eröffnung." },
    3: { titel: "Unterlagen für die Finanzierung", text: "Wir stellen den Antrag Ihrer neuen Gesellschaft vollständig zusammen. Sie prüfen und unterschreiben ihn." },
    4: { titel: "Finanzierung", text: "Wir begleiten den Antrag bis zur Entscheidung des finanzierenden Instituts." },
  } as Record<1 | 2 | 3 | 4, { titel: string; text: string }>,
  satz: (par: Pick<FolgeParameter, "begleitMonate" | "jahresCents">): string =>
    `Begleitung ${monateWort(par.begleitMonate)} ab der Eintragung Ihrer neuen Gesellschaft. Für die Gründung zahlen Sie nichts; die Jahresbetreuung ab dem zweiten Jahr (${begleitEur(par.jahresCents)} im Jahr) ist freiwillig.`,
  fussnote: "Über Konto, Karten und Finanzierung entscheidet das jeweilige Institut (Ziffer 5 Ihres Vertrags).",
  begruessung: "Hier entsteht Ihre neue Gesellschaft. Jeden Schritt sehen Sie in Ihrem Kundenbereich.",
  begruessungWartet: (ab: string): string => `Ihre neue Gesellschaft ist vorgemerkt. Wir beginnen am ${ab}, nach Ablauf der Widerrufsfrist. Jeden Schritt sehen Sie dann hier.`,
  seiteHinweis: "Ihr Vertrag liegt als PDF unter „Verträge und Vereinbarungen“.",
} as const;

/**
 * Der Vermerk am BISHERIGEN Angebot (Spalte schalter, Schlüssel garantieAufgehoben) — gesetzt erst mit der Unterschrift.
 * Ohne ihn bleibt am bisherigen Vertrag alles Byte für Byte wie zuvor.
 */
export interface GarantieAufgehoben { am: string; durch: string }
export function garantieAufgehobenAus(schalter: unknown): GarantieAufgehoben | null {
  let s: any = schalter;
  for (let i = 0; i < 2 && typeof s === "string"; i++) { try { s = JSON.parse(s); } catch { return null; } }
  const g = s && typeof s === "object" ? s.garantieAufgehoben : null;
  return g && typeof g === "object" && g.durch ? { am: String(g.am ?? ""), durch: String(g.durch) } : null;
}
/** Die Sätze am bisherigen Vertrag, sobald der Vermerk steht (Portal des Kunden und Büro). */
export const GARANTIE_AUFGEHOBEN_TEXTE = {
  kunde: (g: GarantieAufgehoben): string => `Die Geld-zurück-Garantie aus diesem Vertrag ist durch Ihren Folgevertrag ${g.durch} vom ${begleitTag(g.am.slice(0, 10))} entfallen (dort Ziffer 6). Konto, Karten und Finanzierung laufen über Ihre neue Gesellschaft.`,
  buero: (g: GarantieAufgehoben): string => `Garantie aufgehoben durch Folgevertrag ${g.durch} vom ${begleitTag(g.am.slice(0, 10))}`,
} as const;
