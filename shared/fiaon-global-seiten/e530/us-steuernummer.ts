// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — WISSEN: US-STEUERNUMMER (TIN) — EIN, ITIN ODER SSN (25.11.2026, E-530, FG · 60)
//
// Hauptsuchwort „US Steuernummer“ (Titel, H1, Lead, Kurz). Nebensuchwörter aus recherche/themen.md Nr. 4 und der
// Search Console (bestand.md): „us steuernummer beantragen“, „us tin beantragen“, „amerikanische tin beantragen“,
// „steuernummer amerika“, „aufbau steuernummer usa“, „us steuernummer format“, „ein nummer usa prüfen“.
// Abgrenzung (VORGABEN, keine Kannibalisierung): /business/wissen/ein-beantragen (Form SS-4 Zeile für Zeile),
// /business/wissen/itin-beantragen (Form W-7, Reisepass) und /business/ein-itin (Leistung) bleiben die Seiten zum
// Antrag. Diese Seite beantwortet „Welche Nummer brauche ich?“: EIN, ITIN und SSN im Vergleich, wer welche bekommt,
// welches Formular, welcher Weg offensteht, und die Formatprüfung (EIN-Vorwahlen laut amtlicher IRS-Liste).
// KEINE EIN-Dauer und keine andere Bearbeitungszeit (Leitfaden E-510, 5.5).
//
// Werkzeug: werkzeuge/us-steuernummer.ts (rechner „us-steuernummer“). Die Vorwahl-Tabelle unten liest dieselbe Liste
// (VORWAHLEN) — nie ein zweites Mal getippt. Die Quellen des Werkzeugs stehen vorn in den Quellen der Seite.
// Am 25.11.2026 an den amtlichen Texten belegt (Fundstellen im Kopf des Werkzeugs): irs.gov/tin, EIN-Vorwahlen
// (Stand 04.11.2026), Instructions for Form SS-4 (12/2026), Employer identification number, Get an EIN, ITIN,
// How to apply, How to renew, Instructions for Form W-7 (12/2024), Instructions for Form W-8BEN (10/2021), IRS-Seite
// zur LLC (Einordnung), SSA POMS RM 10201.035, RM 10211.600, RM 10211.420; nach den Prüfer-Befunden (25.11.2026) dazu
// Instructions for Form W-8BEN-E (Zeile 8/9b), Instructions for Form 5472, About Form W-9, TIN Matching.
// Abgrenzung nach Prüfer-Befund: Die Tabelle „wege“ nennt nur Formular und Weg je Nummer; Telefon, Faxnummern und
// Anschriften stehen im Prüfer (aus EIN_WEG) und auf ein-beantragen — nicht ein zweites Mal als Tabelle.
// Wortwand: kein „sofort“, „einfach“, „kostenlos“, keine Ziffer vor Tagen/Wochen/Monaten, keine Dauer, Österreich und
// Schweiz nie im selben Satz wie Konto, Karte oder Finanzierung, kein Steuerversprechen, kein Bankname.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalQuelle, GlobalSeite } from "../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../fiaon-global";
import { EIN_PRODUKT } from "../ein-produkt";
import { SCHRITTE_KOPF, SECHS_SCHRITTE, satz, type Schritt, type SchrittNr } from "../../fiaon-global-saetze";
import { VORWAHLEN, WERKZEUG } from "../werkzeuge/us-steuernummer";

const S = "2026-12-23";
const P = EIN_PRODUKT.de;
/** Schritt 1 und 2 der festen Erzählung (Leitfaden 2.2) — wortgleich aus der einen Quelle, nie getippt. */
const schritt = (nr: SchrittNr): Schritt => SECHS_SCHRITTE.de.find((x) => x.nr === nr)!;
const GRUENDUNG = schritt(1);
const UNTERLAGEN = schritt(2);
/** Die Namen der festen Teile eines Schritts: „Ihr Teil“, „Bedingung“ (Leitfaden 2.1). */
const TEIL = SCHRITTE_KOPF.de.teile;
/** Zwei Ziffern mit führender Null, wie die IRS die Vorwahlen schreibt. */
const zwei = (n: number) => String(n).padStart(2, "0");

/** Weitere Quellen der Seite (neben den Quellen des Werkzeugs), selbst abgerufen am 25.11.2026. */
const QUELLEN: Record<string, GlobalQuelle> = {
  einAntrag: { titel: "IRS — Get an Employer Identification Number", url: "https://www.irs.gov/businesses/small-businesses-self-employed/get-an-employer-identification-number" },
  llc: { titel: "IRS — Limited Liability Company (LLC)", url: "https://www.irs.gov/businesses/small-businesses-self-employed/limited-liability-company-llc" },
  arbeit: { titel: "SSA — POMS RM 10211.420, Employment Authorization for Non-immigrants", url: "https://secure.ssa.gov/POMS.NSF/lnx/0110211420" },
};

export const SEITE: GlobalSeite = {
  pfad: "/business/wissen/us-steuernummer",
  art: "wissen",
  seo: {
    titel: "US-Steuernummer (TIN): EIN, ITIN oder SSN? — FIAON Global",
    // E-530 Korb A Teil 2 (25.11.2026): Beschreibung aus der Gesamtprüfung (Anhang 5.1.4); der Titel behält „(TIN)“ — diese Seite
    // ist die eine Zielseite für „US-Steuernummer“ und „TIN“. ein-itin, ein-beantragen und itin-beantragen verlinken sie mit festem Ankertext.
    beschreibung: "Welche US-Steuernummer brauchen Sie: EIN für die Firma, ITIN für Sie persönlich oder SSN? Vier Fragen, der passende Antrag und die amtlichen Wege.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 60",
  auge: "Wissen · Steuernummern USA",
  h1: "Die US-Steuernummer.",
  h1b: "EIN, ITIN oder SSN — welche Sie brauchen.",
  lead: "Die US-Steuernummer heißt bei der US-Steuerbehörde IRS Taxpayer Identification Number, kurz TIN. Auch wer von der amerikanischen Steuernummer oder US-Steuer-ID spricht, meint sie. Für Gründer gibt es sie in drei Formen: die EIN für die Gesellschaft, die ITIN für Personen ohne Anspruch auf eine Sozialversicherungsnummer und die SSN selbst. Welche passt, hängt davon ab, wer die Nummer trägt und wofür. Der Prüfer auf dieser Seite führt zur passenden Nummer und gleicht eine EIN-Vorwahl mit der amtlichen Liste ab.",
  ziffern: [
    { wert: "5 Arten", label: "von Steuernummern kennt die IRS: SSN, EIN, ITIN, ATIN und PTIN" },
    { wert: "9 Ziffern", label: "haben EIN, ITIN und SSN; die ITIN beginnt immer mit einer 9" },
    { wert: "83 Vorwahlen", label: "führt die IRS als gültige EIN-Vorwahlen (Stand der IRS-Seite 4. November 2026)" },
  ],
  blick: [
    ["Oberbegriff", "Taxpayer Identification Number (TIN) der IRS"],
    ["Für Ihre Gesellschaft", "EIN, Antrag mit Form SS-4"],
    ["Für Sie ohne Arbeitserlaubnis", "ITIN mit Form W-7, nur mit steuerlichem Grund"],
    ["Für Sie mit Arbeitserlaubnis", "SSN mit Form SS-5 bei der SSA"],
    ["Gebühr", "Für die EIN verlangt die IRS nie eine Gebühr"],
    ["Zuständig", "Die IRS für EIN und ITIN, die SSA für die SSN"],
  ],
  kurz: "Welche US-Steuernummer Sie brauchen, hängt vom Träger ab. Ihre US-Gesellschaft braucht eine EIN, beantragt mit Form SS-4. Für Sie persönlich gilt: Dürfen Sie in den USA arbeiten, ist es die SSN, beantragt mit Form SS-5 bei der Sozialversicherungsbehörde SSA. Sonst ist es die ITIN, beantragt mit Form W-7 und nur mit steuerlichem Grund. Für die EIN Ihrer Gesellschaft brauchen Sie keine ITIN: Ohne SSN und ITIN steht in Zeile 7d der Form SS-4 „foreign“ oder „N/A“.",
  bloecke: [
    {
      typ: "text", id: "tin", h2: "US-Steuernummer: was die IRS unter einer TIN versteht",
      absaetze: [
        "Eine einzige US-Steuernummer für alle Zwecke gibt es nicht. Die IRS spricht von der Taxpayer Identification Number (TIN), einer Nummer, mit der sie das Steuerrecht verwaltet. Sie kennt fünf Arten. Die Social Security Number (SSN) vergibt die Sozialversicherungsbehörde SSA. Alle anderen vergibt die IRS selbst: die Employer Identification Number (EIN), die Individual Taxpayer Identification Number (ITIN), die ATIN für laufende Adoptionen und die PTIN für bezahlte Ersteller von Steuererklärungen.",
        "Gefragt wird die TIN auf Steuererklärungen, Meldungen und anderen Unterlagen zur Steuer. Die IRS nennt als Beispiele die eigene Erklärung und den Antrag auf Vorteile aus einem Doppelbesteuerungsabkommen. Auch auf einer Bescheinigung für den Steuerabzug muss sie stehen, wenn der wirtschaftlich Berechtigte solche Vorteile geltend macht; auf Form W-8BEN und W-8BEN-E kann dafür nach den Anleitungen der IRS auch die Steuernummer des Wohnsitz- oder Sitzstaats stehen. Ausgenommen sind Erträge aus marktgängigen Wertpapieren (marketable securities).",
        "Für Gründer aus Deutschland, Österreich und der Schweiz zählen drei dieser Nummern. Die EIN gehört der Gesellschaft. ITIN und SSN gehören Personen, und niemand hat beide zugleich. ATIN und PTIN betreffen Sonderfälle und spielen bei der Gründung keine Rolle.",
      ],
    },
    {
      typ: "werkzeug", id: "rechner", h2: "Welche US-Steuernummer brauche ich? Der Prüfer",
      lead: "Vier Fragen führen zur passenden Nummer, zum Formular und zum Weg, den die IRS für Ihren Fall vorsieht. Unter „Format einer Nummer prüfen“ gleichen Sie die Vorwahl einer EIN mit der amtlichen Liste ab oder prüfen den Aufbau von ITIN und SSN. So geht Ihr Antrag gleich mit dem richtigen Formular auf den Weg.",
      rechner: "us-steuernummer",
      name: "Prüfer US-Steuernummer: EIN, ITIN oder SSN",
      beschreibung: "Ermittelt nach Ihren Angaben die passende US-Steuernummer (EIN, ITIN oder SSN), Formular und Antragsweg und prüft das Format von EIN-Vorwahl, ITIN und SSN.",
    },
    {
      typ: "tabelle", id: "vergleich", h2: "EIN, ITIN und SSN im Vergleich",
      lead: "Die drei Nummern unterscheiden sich nach Träger, Behörde und Voraussetzung. Die Tabelle folgt den Angaben von IRS und SSA.",
      kopf: ["", "EIN", "ITIN", "SSN"],
      zeilen: [
        ["Für wen", "Gesellschaften, Einzelunternehmer, Trusts und Nachlässe", "Personen mit steuerlichem Grund, die keine SSN bekommen können", "US-Bürger und Personen, die zur Arbeit oder auf Dauer zugelassen sind"],
        ["Vergibt", "IRS", "IRS", "Sozialversicherungsbehörde SSA"],
        ["Formular", "SS-4", "W-7, in der Regel mit US-Steuererklärung", "SS-5"],
        ["Format", "12-3456789, die ersten zwei Ziffern sind die Vorwahl", "wie eine SSN, beginnt immer mit 9", "NNN-NN-NNNN"],
        ["Voraussetzung", "bei US-Gesellschaften: erst beim Bundesstaat gegründet; sonst ein Anlass im US-Steuerrecht", "ein Zweck des Bundessteuerrechts", "in der Regel Arbeitserlaubnis oder dauerhafter Aufenthalt"],
        ["Wege", "online, Fax, Post; Telefon nur für Gesellschaften, die außerhalb der USA gegründet sind", "per Post oder persönlich, auch über Acceptance Agents", "Antrag bei der SSA"],
        ["Gebühr", "keine bei der IRS", "keine im Taxpayer Assistance Center; Acceptance Agents berechnen eigene Gebühren", "Formular SS-5 telefonisch oder im Büro der SSA laut IRS ohne Gebühr"],
        ["Arbeit", "sagt nichts über eine Arbeitserlaubnis", "die ITIN erlaubt keine Arbeit", "folgt der Arbeitserlaubnis, begründet sie aber nicht"],
        ["Verfall", "—", "nach drei Steuerjahren ohne Erklärung, am 31. Dezember danach", "—"],
      ],
      fuss: [
        "Quellen: IRS (Taxpayer Identification Numbers, Instructions for Form SS-4, ITIN, Instructions for Form W-7, How to renew an ITIN) und SSA (POMS); Stand 23. Dezember 2026.",
        "Wer eine SSN bekommen kann, beantragt keine ITIN. Nach der Anleitung zu Form W-7 kann eine SSN bekommen, wer US-Bürger ist oder zur Arbeit oder auf Dauer in die USA zugelassen wurde.",
      ],
    },
    {
      typ: "text", id: "ausland", h2: "Brauchen Sie überhaupt eine US-Steuernummer? Form W-8BEN und W-8BEN-E",
      absaetze: [
        "Ihre Steuernummer aus Deutschland, Österreich oder der Schweiz ist keine US-Steuernummer. Die IRS nennt sie foreign TIN. Auf Form W-8BEN, der Bescheinigung des ausländischen Status für den US-Steuerabzug, hat sie eine eigene Zeile: Zeile 5 fragt nach SSN oder ITIN, Zeile 6a nach der Steuernummer des Wohnsitzlands. Für bestimmte Abkommensvorteile genügt nach der Anleitung der IRS entweder die US-Nummer in Zeile 5 oder die ausländische Nummer in Zeile 6. Erhalten Sie als Privatperson Einnahmen aus den USA, etwa Lizenzen, brauchen Sie für dieses Formular also nicht zwingend eine ITIN. Es geht an den Zahler, der es anfordert, nicht an die IRS.",
        "Für Gesellschaften gilt Form W-8BEN-E. Auch dort genügt für den Satz laut Abkommen nach der Anleitung der IRS die Steuernummer des Sitzstaats in Zeile 9b; eine EIN in Zeile 8 verlangt sie nur ohne diese Angabe. Die Einzelheiten stehen in unserem Beitrag zu diesem Formular.",
        "Eine US-Steuernummer brauchen Sie dagegen, sobald Sie selbst eine US-Steuererklärung abgeben müssen, dann die ITIN, oder sobald Ihre US-Gesellschaft gegründet ist, dann die EIN. Für bestimmte Erträge aus börsengehandelten Wertpapieren verlangen die Anleitungen der IRS für den Satz laut Abkommen gar keine Steuernummer.",
      ],
    },
    {
      typ: "text", id: "ein", h2: "EIN: die Steuernummer Ihrer Gesellschaft",
      absaetze: [
        "Die EIN kennzeichnet ein Unternehmen, keine Person. Die IRS vergibt sie an Einzelunternehmer, Corporations, Partnerships, Trusts, Nachlässe und andere Einheiten. Jede LLC und jede Corporation braucht eine. Eine LLC mit einem Gesellschafter wird für die Einkommensteuer zwar ihrem Eigentümer zugerechnet (disregarded entity). Gehört sie vollständig einer ausländischen Person, gibt sie dennoch für jedes Jahr mit meldepflichtigen Vorgängen, in der Praxis fast jedes Jahr, unter eigenem Namen und mit eigener EIN Form 5472 ab. Im Antrag kreuzt sie in Zeile 9a „Other“ an und vermerkt „Foreign-owned U.S. disregarded entity-Form 5472“.",
        "Eine LLC mit mehreren Gesellschaftern gilt ohne Wahl als Partnership und kreuzt in Zeile 9a „Partnership“ an. Eine Corporation kreuzt „Corporation“ an und nennt die Nummer ihrer Erklärung, in der Regel Form 1120. Wer mit Form 8832 eine andere steuerliche Einordnung wählt, gibt das schon im Antrag an. Beantragt wird die EIN erst, wenn der Bundesstaat die Gesellschaft eingetragen hat.",
        "Im Antrag nennt die Gesellschaft die verantwortliche Person (responsible party), also die natürliche Person, die sie letztlich besitzt oder lenkt. Hat diese Person weder SSN noch ITIN und kann sie keine bekommen, steht in Zeile 7d „foreign“ oder „N/A“. Für die EIN Ihrer Gesellschaft brauchen Sie also keine ITIN. Wie Sie die übrigen Zeilen der Form SS-4 ausfüllen, zeigt unser Beitrag „EIN beantragen aus dem Ausland“.",
        "Auch eine Gesellschaft außerhalb der USA, etwa eine GmbH, kann eine EIN brauchen: für eine US-Steuererklärung, für Mitarbeiter in den USA oder für den Steuerabzug auf Zahlungen an Ausländer. Für Form W-8BEN-E braucht sie dagegen nicht zwingend eine EIN: Für den Satz laut Abkommen genügt die Steuernummer ihres Sitzstaats in Zeile 9b. Beantragt sie die Nummer nur für solche Abkommensvorteile, kreuzt sie in Zeile 10 „Other“ an und vermerkt etwa „For W-8BEN Purposes Only“. Die Zeilen 11 bis 17 erhalten dann „N/A“. Kommt später eine Pflicht zur Erklärung hinzu, nutzt die Gesellschaft dieselbe EIN weiter.",
      ],
    },
    {
      typ: "tabelle", id: "wege", h2: "US-Steuernummer beantragen: Formular und Weg je Nummer",
      lead: "Jede der drei Nummern hat ihr eigenes Formular und ihren eigenen Weg. Für EIN und ITIN gibt es je einen eigenen Beitrag mit allen Einzelheiten; die Faxnummern und Anschriften für Ihren Fall zeigt der Prüfer oben.",
      kopf: ["Nummer", "Formular", "Einreichen", "Ausführlich"],
      zeilen: [
        ["EIN", "Form SS-4", "online nur für US-Gesellschaften mit Hauptgeschäftsort in den USA und SSN oder ITIN der verantwortlichen Person; sonst per Fax oder Post; per Telefon nur, wenn die Gesellschaft außerhalb der USA gegründet ist", "Beitrag „EIN beantragen aus dem Ausland“"],
        ["ITIN", "Form W-7 mit Steuererklärung oder Nachweis der Ausnahme", "per Post an die IRS in Austin, persönlich in einem Taxpayer Assistance Center (nur in den USA) oder über einen Acceptance Agent", "Beitrag „ITIN beantragen aus Deutschland“"],
        ["SSN", "Form SS-5", "bei der SSA, mit Nachweisen zu Identität, Alter und Aufenthaltsstatus", "Abschnitt zur SSN auf dieser Seite"],
      ],
      fuss: [
        "Nach den Instructions for Form SS-4 (Fassung Dezember 2026), den Seiten der IRS zu EIN und ITIN und der Anleitung zu Form W-7; Stand 23. Dezember 2026. Eine Bearbeitungszeit nennt diese Tabelle nicht; sie bestimmt die Behörde.",
        "Wählen Sie für eine Gesellschaft nur einen Weg zur EIN; je verantwortlicher Person vergibt die IRS eine EIN am Tag. Für die EIN verlangt die IRS nie eine Gebühr.",
      ],
    },
    {
      typ: "text", id: "itin", h2: "ITIN: Ihre persönliche Steuernummer ohne SSN",
      absaetze: [
        "Die ITIN vergibt die IRS an Personen, die eine US-Steuernummer für Zwecke des Bundessteuerrechts brauchen, aber keine SSN bekommen können. Einen solchen Zweck haben Sie, wenn Sie eine US-Steuererklärung abgeben müssen, über eine Erklärung eine Erstattung verlangen, als Ehepartner oder Angehöriger für eine zulässige Steuervergünstigung geltend gemacht werden oder eine Steuernummer für einen anderen Zweck des Bundessteuerrechts angeben müssen. Wer eine Arbeitserlaubnis für die USA oder eine Green Card hat, braucht keine ITIN; er kann eine SSN bekommen.",
        "Ein häufiger Fall bei Gründern: Sie sind an einer LLC mit mehreren Gesellschaftern beteiligt, die in den USA ein Geschäft betreibt. Dann geben Sie in der Regel selbst eine US-Erklärung ab und brauchen dafür eine ITIN. Der einzige Gesellschafter einer LLC braucht sie dagegen nicht für die EIN der Gesellschaft.",
        "Den Antrag stellen Sie mit Form W-7, im Regelfall zusammen mit der Steuererklärung, etwa Form 1040-NR. Ohne Erklärung geht es nur, wenn eine der Ausnahmen aus der Anleitung zu Form W-7 greift. Der Reisepass ist das einzige Dokument, das allein genügt, bei bestimmten Angehörigen nur mit Datum der Einreise in die USA. Einreichen können Sie per Post, persönlich in einem Taxpayer Assistance Center in den USA ohne Gebühr oder über einen Acceptance Agent, auch im Ausland; Acceptance Agents berechnen eigene Gebühren. Wie Sie Form W-7 Schritt für Schritt ausfüllen, zeigt unser Beitrag „ITIN beantragen aus Deutschland“.",
        "Die ITIN dient nur dem Steuerrecht. Sie erlaubt keine Arbeit, ändert keinen Aufenthaltsstatus und gilt außerhalb des Bundessteuerrechts nicht als Ausweis. Steht sie drei Steuerjahre in Folge auf keiner Bundessteuererklärung, verfällt sie am 31. Dezember danach. Erneuern können Sie sie mit Form W-7, sobald sie wieder auf einer Erklärung stehen soll. Auf Meldungen Dritter, etwa Form 1099, darf auch eine verfallene ITIN stehen.",
      ],
    },
    {
      typ: "text", id: "ssn", h2: "SSN: die Nummer mit Arbeitserlaubnis",
      absaetze: [
        "Die SSN vergibt die Sozialversicherungsbehörde SSA, nicht die IRS. Den Antrag stellen Sie mit Form SS-5 und weisen dabei Identität, Alter und Ihren Aufenthaltsstatus nach. Ausländern vergibt die SSA eine SSN in der Regel nur mit einer Arbeitserlaubnis; zuständig für die Arbeitserlaubnis ist die US-Heimatschutzbehörde DHS. Ohne Arbeitserlaubnis vergibt die SSA eine SSN nur, wenn ein Bundes- oder Landesgesetz sie für eine öffentliche Leistung verlangt, auf die bereits ein Anspruch besteht.",
        "Ein Kontoantrag oder ein Kartenantrag ist nach diesen Regeln kein Grund für eine SSN. Für Gründer, die in Europa wohnen und die Gesellschaft von dort führen, ist die SSN deshalb selten die passende Nummer.",
        "Wer eine SSN erhält und zuvor eine ITIN hatte, verwendet die ITIN nicht weiter und teilt der IRS die SSN mit. Die IRS führt dann alle Unterlagen unter der SSN. Solange ein Antrag auf eine SSN läuft, stellen Sie keinen Antrag auf eine ITIN. Lehnt die SSA ab, legen Sie ihr Ablehnungsschreiben dem Antrag mit Form W-7 bei.",
      ],
    },
    {
      typ: "tabelle", id: "format", h2: "Aufbau der US-Steuernummer: die EIN-Vorwahlen der IRS",
      lead: "Die ersten zwei Ziffern einer EIN zeigen, welche Stelle der IRS die Nummer vergeben hat oder ob sie online beantragt wurde. Die IRS veröffentlicht dazu eine Liste. Eine Vorwahl, die dort fehlt, ist nach dieser Liste keine gültige EIN-Vorwahl.",
      kopf: ["Stelle der IRS", "Gültige Vorwahlen"],
      zeilen: VORWAHLEN.map((v) => [v.ort.de, v.liste.map(zwei).join(", ")]),
      fuss: [
        "Quelle: IRS, „How EINs are assigned and valid EIN prefixes“, Stand der Seite 4. November 2026. Nicht in der Liste stehen 00, 07, 08, 09, 17, 18, 19, 28, 29, 49, 69, 70, 78, 79, 89, 96 und 97.",
        "ITIN und SSN haben neun Ziffern im Format NNN-NN-NNNN. Die ITIN beginnt immer mit einer 9. Eine SSN beginnt nach den Regeln der SSA nie mit 000, 666 oder 900 bis 999, hat nie 00 in der Mitte und nie 0000 am Ende.",
      ],
    },
    {
      typ: "text", id: "pruefen", h2: "EIN-Nummer prüfen: was das Format zeigt",
      absaetze: [
        "Eine passende Vorwahl zeigt nur, dass die Nummer so aufgebaut ist wie eine EIN. Ob die IRS sie vergeben hat und zu welcher Gesellschaft sie gehört, sagt sie nicht. Für Ihre eigene EIN nennt die IRS drei Bestätigungen: einen Auszug des Steuerkontos (Entity transcript), das digitale Schreiben CP 575 im Business Tax Account oder, auf telefonische Anfrage, den Letter 147C.",
        "Eine Nummer, die mit 9 beginnt, ist keine SSN. Steht sie im Feld für SSN oder ITIN einer Person, ist es eine ITIN oder ein Tippfehler; im Format NN-NNNNNNN kann es auch die EIN eines Einzelunternehmers sein, denn eine EIN kann mit 9 beginnen: Die IRS führt die Vorwahlen 90 bis 95, 98 und 99 als gültig.",
        "Die EIN eines Vertragspartners erfahren Sie von ihm selbst: US-Personen geben ihre Steuernummer auf Form W-9 an, wenn ein Zahler eine Meldung an die IRS abgeben muss. Ob Name und Nummer zusammenpassen, prüft die IRS über ihr TIN Matching. Das steht nur Zahlern und ihren Beauftragten offen, die Meldungen (information returns) wie Form 1099 abgeben. Die Formatprüfung oben ersetzt diesen Abgleich nicht.",
        "Auf den Formularen Ihrer US-Vertragspartner gibt die Gesellschaft ihre EIN an, Sie persönlich SSN oder ITIN. Die EIN verwenden Sie nie anstelle Ihrer persönlichen Nummer; so steht es in der Anleitung zu Form SS-4.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "Was FIAON Global dabei übernimmt",
      absaetze: [
        `${GRUENDUNG.satz} ${UNTERLAGEN.satz}`,
        "Welche Nummer Ihr Fall braucht, klären wir vor dem ersten Antrag mit Ihnen. Form SS-4 legen wir Ihnen unterschriftsreif vor.",
      ],
      punkte: [
        `${TEIL.ihrTeil}: ${UNTERLAGEN.ihrTeil}`,
        `${TEIL.bedingung}: ${satz("S3", "de")}`,
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
      punkte: [
        "Zuständig für EIN und ITIN ist die US-Steuerbehörde IRS, für die SSN die Sozialversicherungsbehörde SSA, für die Arbeitserlaubnis die Heimatschutzbehörde DHS. Der Prüfer auf dieser Seite folgt Ihren Angaben und den Regeln der IRS.",
        "Die Formatprüfung bestätigt keine Nummer. Ob eine EIN vergeben ist und wem sie gehört, bestätigt allein die IRS.",
        "Für die EIN verlangt die IRS keine Gebühr. Kosten entstehen nur, wenn Sie einen Dienstleister mit dem Antrag beauftragen.",
        GLOBAL_PFLICHTHINWEIS.de[0],
        GLOBAL_PFLICHTHINWEIS.de[1],
        satz("S10", "de"),
        satz("S8", "de"),
        "Stand der Angaben: 23. Dezember 2026. Formulare, Nummern und Anschriften der Behörden können sich ändern. Diese Seite erklärt die Grundlagen. Ihren Einzelfall klären Steuerberater und Anwälte mit eigener Zulassung; steuerliche Fragen stimmen Sie mit Ihrem Steuerberater ab.",
      ],
    },
  ],
  fragen: [
    { f: "Was ist eine US-Steuernummer?", a: "Der Oberbegriff der IRS ist Taxpayer Identification Number (TIN). Es gibt fünf Arten: SSN, EIN, ITIN, ATIN und PTIN. Die SSN vergibt die Sozialversicherungsbehörde SSA, alle anderen vergibt die IRS. Für Gründer zählen die EIN der Gesellschaft und, je nach Fall, ITIN oder SSN der Person." },
    { f: "Welche US-Steuernummer braucht meine LLC?", a: "Die EIN. Jede LLC braucht eine, auch eine LLC mit einem einzigen ausländischen Gesellschafter: Sie gibt für jedes Jahr mit meldepflichtigen Vorgängen Form 5472 unter eigenem Namen und mit eigener EIN ab. Beantragt wird die EIN mit Form SS-4, nachdem der Bundesstaat die LLC eingetragen hat." },
    { f: "Ist die EIN dasselbe wie eine TIN?", a: "Die EIN ist eine von fünf Arten der TIN, nämlich die Nummer für Unternehmen. Die IRS nennt sie auch federal tax identification number. Personen verwenden statt der EIN ihre SSN oder ITIN; die EIN darf diese nie ersetzen." },
    { f: "Kann man ITIN und SSN gleichzeitig haben?", a: "Nein. Wer eine SSN bekommen kann, beantragt keine ITIN. Erhalten Sie später eine SSN, verwenden Sie die ITIN nicht weiter und teilen der IRS die SSN mit. Die IRS führt Ihre Unterlagen dann unter der SSN." },
    { f: "Woran erkenne ich, ob eine EIN gültig ist?", a: "Am Format nur zum Teil. Die ersten zwei Ziffern müssen in der Liste der gültigen EIN-Vorwahlen der IRS stehen; 07 oder 96 etwa stehen dort nicht. Ob die Nummer vergeben ist und zu wem sie gehört, bestätigt nur die IRS, für Ihre eigene EIN etwa mit Letter 147C." },
    { f: "Wie erfahre ich die EIN einer US-Firma?", a: "Vom Vertragspartner selbst: US-Personen geben ihre Steuernummer auf Form W-9 an. Ob Name und Nummer zusammenpassen, prüft die IRS über ihr TIN Matching, das nur Zahlern offensteht, die Meldungen wie Form 1099 abgeben. Die Vorwahl zeigt nur, ob das Format passt." },
    { f: "Ist meine deutsche Steuer-ID eine US-Steuernummer?", a: "Nein. Sie ist eine ausländische Steuernummer (foreign TIN). Auf Form W-8BEN hat sie eine eigene Zeile, 6a; die US-Nummer gehört in Zeile 5. Für bestimmte Abkommensvorteile genügt nach der Anleitung der IRS die eine oder die andere." },
    { f: "Brauche ich für Form W-8BEN eine ITIN?", a: "Nicht unbedingt. Für bestimmte Abkommensvorteile genügt nach der Anleitung der IRS die Steuernummer Ihres Wohnsitzlands in Zeile 6a statt SSN oder ITIN in Zeile 5. Eine ITIN brauchen Sie, wenn Sie eine US-Steuererklärung abgeben müssen; dann beantragen Sie sie mit Form W-7." },
  ],
  paket: "global_struktur",
  weiter: ["/business/wissen/ein-beantragen", "/business/wissen/itin-beantragen", "/business/ein-itin", "/business/wissen/w-8ben-e-formular"],
  quellen: [
    ...WERKZEUG.quellen,
    QUELLEN.einAntrag,
    QUELLEN.llc,
    QUELLEN.arbeit,
  ],
};
