// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — WISSEN: MARKTEINTRITT USA KOSTEN — MIT RECHNER (25.11.2026, E-530, FG · 64)
//
// Hauptsuchwort „Markteintritt USA Kosten“ (Titel, H1, Lead, Kurz, mehrere H2); daneben „Kapitalbedarf USA“,
// „Lohnnebenkosten USA“ / „Lohnnebenkosten USA Arbeitgeber“ (Themenliste Nr. 11 als Baustein), „Tochtergesellschaft USA
// gründen Kosten“, „Niederlassung USA gründen“. „Markteintritt USA rechtliche Anforderungen“ hält die Nachbarseite
// markteintritt-usa (bestand.md) — hier steht das Wort bewusst in keiner Überschrift.
// Thema Nr. 10 aus E-530 recherche/themen.md.
// Abgrenzung: /business/wissen/markteintritt-usa (FG · 48) bleibt der Weg in zehn Schritten mit Struktur, Steuern und
// Meldungen — hier steht nur das Geld: Kostenblöcke, Lohnnebenkosten 2026/2027, Gehälter nach BLS, Kurs, Puffer und
// Laufzeit, mit dem Werkzeug werkzeuge/kapitalbedarf-usa.ts. Die Staatsgebühren je Bundesstaat stehen in
// bundesstaat-waehlen und /business/kosten, die Jahreskosten der LLC auf der neuen Seite us-llc-laufende-kosten.
// Weiterlesen: markteintritt-usa (Nachbarseite), tochter-oder-zweigniederlassung, /business/tochtergesellschaft-usa und
// die neue Seite us-llc-laufende-kosten dieser Runde.
//
// Geprüft am 25.11.2026 an den amtlichen Texten (selbst abgerufen): siehe Kopf des Werkzeugs (IRS Topic 751 und 759,
// Federal Register 2026-21796, DOL FUTA Credit Reductions, IRS ACA, IRS i5472, BLS ECEC und OOH, USPTO, 37 CFR 2.11, EZB),
// dazu für diese Seite:
//   · BLS Occupational Outlook Handbook: Customer Service Representatives „2025 Median Pay $44,770 per year“ (Seite vom
//     29.10.2026); Software Developers „$135,980 in May 2025“ (27.08.2026); Marketing Managers „$166,790“ im Mai 2025
//     (27.08.2026).
//   · IRS Publication 15 (2026): Form 941 vierteljährlich (30. April, 31. Juli, 31. Oktober, 31. Januar), Form W-2 an jeden
//     Mitarbeiter; 6,2 % / 1,45 %, Grenze 2026 184.500 $.
//   · USCIS Form I-9; Supreme Court, South Dakota v. Wayfair (21.06.2018); § 138 AO.
//   · SSA POMS GN 01701.005 (Stand 17.09.2026): Abkommen über Soziale Sicherheit mit Österreich (1.11.1991), Deutschland
//     (1.12.1979) und der Schweiz (1.11.1980) in Kraft.
//   · IRS, Single member limited liability companies (Stand 27.07.2026): LLC im Alleineigentum einer Corporation „as a
//     division of the corporation“, ohne Wahl nach Form 8832; für Lohnsteuern eigene Einheit.
//   · FinCEN BOI (siehe boi-meldung): Meldung nur noch für ausländische Gesellschaften mit Registrierung in einem
//     Bundesstaat, binnen dreißig Kalendertagen; in den USA gegründete Gesellschaften befreit.
// Zahlen: Alles, was auch das Werkzeug kennt, kommt aus WERKZEUG.zahlen und den Rechenfunktionen des Moduls; das
// Rechenbeispiel aus WERKZEUG.vorgabe (rechne). Die drei weiteren Gehälter stehen einmal in MKK_ZAHLEN (die englische
// Schwester liest sie von hier). Nicht übernommen (amtlich nicht belegt): Marktspannen für Büromieten, Gehaltsstudien
// privater Anbieter, Durchschnittskosten „eines Markteintritts“, Sätze der Arbeitslosenkassen einzelner Staaten.
// Wortwand: keine Ziffer vor Monaten (Laufzeiten als Zahlwort), kein „bis zu“ (Gutschrift „höchstens 5,4 %“), kein „% pro
// Jahr“, kein „empfohlen“ (der Puffer ist „Ihre Wahl“), kein „Preis“, kein „einfach“, kein „schnell“; im Abschnitt zu
// Deutschland, Österreich und der Schweiz kein Wort zu Konto, Karte, Finanzierung oder Kapital.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalQuelle, GlobalSeite } from "../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../fiaon-global";
import { EIN_PRODUKT } from "../ein-produkt";
import { SCHRITTE_KOPF, SECHS_SCHRITTE, satz, type Schritt, type SchrittNr } from "../../fiaon-global-saetze";
import { QUELLEN_WISSEN } from "../fakten";
import { verweis } from "../e530-a2";
import { ECEC_ANTEIL, ECEC_WEITERE, KALIFORNIEN_BETRAG, KALIFORNIEN_SATZ, KURS_DATUM, LAUFZEIT_WORT, WERKZEUG, futa, futaSatzNetto, medicare, socialSecurity } from "../werkzeuge/kapitalbedarf-usa";
import { datumText, prozentText, usdText, zahlText, type WerkzeugEingabe, type WerkzeugSprache } from "../werkzeuge/kern";

const S = "2026-12-23";
const P = EIN_PRODUKT.de;
/** Schritt 1 der festen Erzählung — Satz und „Ihr Teil“ wortgleich aus der einen Quelle (E-510). */
const schritt = (nr: SchrittNr): Schritt => SECHS_SCHRITTE.de.find((x) => x.nr === nr)!;
const GRUENDUNG = schritt(1);
const TEIL = SCHRITTE_KOPF.de.teile;
/** Der Punkt „Pflichtenkalender …“ aus der Liste dessen, was das Mandat im ersten Jahr enthält — importiert, nie getippt. */
const PFLICHTENKALENDER = P.enthalten.find((x) => x.startsWith("Pflichtenkalender"))!;

/** Weitere Quellen dieser Seite (die Quellen des Werkzeugs kommen aus WERKZEUG.quellen). */
export const MKK_QUELLEN = {
  blsService: { titel: "U.S. Bureau of Labor Statistics — Occupational Outlook Handbook, Customer Service Representatives", url: "https://www.bls.gov/ooh/office-and-administrative-support/customer-service-representatives.htm" },
  blsSoftware: { titel: "U.S. Bureau of Labor Statistics — Occupational Outlook Handbook, Software Developers", url: "https://www.bls.gov/ooh/computer-and-information-technology/software-developers.htm" },
  blsMarketing: { titel: "U.S. Bureau of Labor Statistics — Occupational Outlook Handbook, Advertising, Promotions, and Marketing Managers", url: "https://www.bls.gov/ooh/management/advertising-promotions-and-marketing-managers.htm" },
  p15: { titel: "IRS — Publication 15 (2026), Employer’s Tax Guide", url: "https://www.irs.gov/publications/p15" },
  i9: { titel: "USCIS — Form I-9, Employment Eligibility Verification", url: "https://www.uscis.gov/i-9" },
  wayfair: { titel: "Supreme Court — South Dakota v. Wayfair, Inc. (21 June 2018)", url: "https://www.law.cornell.edu/supremecourt/text/17-494" },
  ao138: QUELLEN_WISSEN.ao138,
  abkommen: { titel: "Social Security Administration — POMS GN 01701.005, International Social Security (Totalization) Agreements", url: "https://secure.ssa.gov/poms.nsf/LNX/0201701005" },
  smllc: { titel: "IRS — Single member limited liability companies", url: "https://www.irs.gov/businesses/small-businesses-self-employed/single-member-limited-liability-companies" },
  boi: QUELLEN_WISSEN.boi,
} as const satisfies Record<string, GlobalQuelle>;

/** Gehälter, die das Werkzeug nicht kennt — je mit Quelle und Tag der Prüfung (Median Mai 2025). */
export const MKK_ZAHLEN = {
  blsService: { wert: 44_770, quelle: MKK_QUELLEN.blsService.url, stand: S },
  blsSoftware: { wert: 135_980, quelle: MKK_QUELLEN.blsSoftware.url, stand: S },
  blsMarketing: { wert: 166_790, quelle: MKK_QUELLEN.blsMarketing.url, stand: S },
} as const;

// ── Zahlen aus dem Werkzeug (eine Quelle für Rechner und Text) ─────────────
const Z = WERKZEUG.zahlen;
const V = WERKZEUG.vorgabe;
const u = (n: number) => usdText(n, "de");
const z = (n: number) => zahlText(n, "de");
const p = (n: number) => prozentText(n, "de");
const d = (iso: string) => datumText(iso, "de");
const k = (n: number) => zahlText(n, "de", 4);

const SS_MAX_2026 = socialSecurity(Z.ssGrenze2026.wert, Z.ssGrenze2026.wert);
const SS_MAX_2027 = socialSecurity(Z.ssGrenze2027.wert);
const FUTA_NETTO = futaSatzNetto();
const FUTA_JE_STELLE = futa(Z.futaGrenze.wert);
const abgaben = (g: number) => socialSecurity(g) + medicare(g) + futa(g);

/** Die Gehaltstabelle: Median Mai 2025 laut BLS, dazu die Abgaben des Arbeitgebers 2027 (Rechenwege des Werkzeugs). */
export const MKK_GEHAELTER: { wert: number; de: string; en: string }[] = [
  { wert: MKK_ZAHLEN.blsService.wert, de: "Kundenservice (customer service representatives)", en: "Customer service representatives" },
  { wert: Z.blsVertrieb.wert, de: "Vertrieb, Großhandel und Industrie, ohne technische Produkte", en: "Sales representatives, wholesale and manufacturing, non-technical" },
  { wert: Z.blsVertriebTechnik.wert, de: "Technischer Vertrieb (technical and scientific products)", en: "Sales representatives, technical and scientific products" },
  { wert: MKK_ZAHLEN.blsSoftware.wert, de: "Softwareentwicklung (software developers)", en: "Software developers" },
  { wert: Z.blsVertriebsleitung.wert, de: "Vertriebsleitung (sales managers)", en: "Sales managers" },
  { wert: MKK_ZAHLEN.blsMarketing.wert, de: "Marketingleitung (marketing managers)", en: "Marketing managers" },
];

/** Das Rechenbeispiel, das der Rechner beim Laden zeigt (WERKZEUG.vorgabe), in einer Sprache. */
export function mkkBeispiel(sp: WerkzeugSprache, e: WerkzeugEingabe = V): { summeJahr1: string; summe: string; bedarfUsd: string; bedarfEur: string; jeStelle: string; monat: string; start: string } {
  const r = WERKZEUG.rechne(e, sp);
  const tab = r.tabelle!;
  const zeile = (label: string) => tab.zeilen.find((x) => x[0] === label)!;
  const L = sp === "en"
    ? { summe: "Total without buffer", bedarf: "Capital requirement with buffer", eur: "Capital requirement in euros", stelle: "Employer cost per position per year", monat: "Running costs per month", start: "One-off costs at the start" }
    : { summe: "Summe ohne Puffer", bedarf: "Kapitalbedarf mit Puffer", eur: "Kapitalbedarf in Euro", stelle: "Arbeitgeberkosten je Stelle und Jahr", monat: "Laufende Kosten je Monat", start: "Einmalkosten zum Start" };
  const letzte = tab.kopf.length - 1;
  const wert = (label: string) => r.zeilen!.find((x) => x.label === label)?.wert ?? "";
  return {
    summeJahr1: zeile(L.summe)[1],
    summe: zeile(L.summe)[letzte],
    bedarfUsd: zeile(L.bedarf)[letzte],
    bedarfEur: zeile(L.eur)[letzte],
    // Export und schlanke LLC haben keine Stellen — dann bleibt das Feld leer.
    jeStelle: wert(L.stelle),
    monat: wert(L.monat).split(" · ")[0],
    start: wert(L.start).split(" · ")[0],
  };
}
/** Die drei Wege mit denselben Annahmen wie die Vorgabe des Rechners — nur `modell` ändert sich. Bezeichnung aus dem Feld. */
export const MKK_WEGE = ["export", "llc", "tochter"] as const;
export function mkkWege(sp: WerkzeugSprache): { weg: string; summeJahr1: string; monat: string; start: string; bedarf: string }[] {
  const feld = WERKZEUG.felder.find((f) => f.key === "modell");
  return MKK_WEGE.map((m) => {
    const b = mkkBeispiel(sp, { ...V, modell: m });
    const label = feld && feld.typ === "auswahl" ? feld.optionen.find((o) => o.key === m)?.label[sp] ?? m : m;
    return { weg: label, summeJahr1: b.summeJahr1, monat: b.monat, start: b.start, bedarf: `${b.bedarfUsd} · ${b.bedarfEur}` };
  });
}
/** Der Kurs „um ein Zehntel niedriger“ — dasselbe Beispiel noch einmal gerechnet. */
export const MKK_KURS_TIEF = Math.round(Number(V.kurs) * 0.9 * 10_000) / 10_000;
const B = mkkBeispiel("de");
const B_TIEF = mkkBeispiel("de", { ...V, kurs: MKK_KURS_TIEF });
const WEGE = mkkWege("de");
const LAUFZEIT = LAUFZEIT_WORT.de[Number(V.laufzeit)];

export const SEITE: GlobalSeite = {
  pfad: "/business/wissen/markteintritt-usa-kosten",
  art: "wissen",
  seo: {
    titel: "Markteintritt USA Kosten: Budget berechnen — FIAON Global",
    beschreibung: `Markteintritt USA Kosten: Gehälter mit Arbeitgeberabgaben ${Z.ssGrenzeJahr.wert}, Büro, Reisen, Werbung, Puffer, im Rechner als Budget je Monat in Dollar und Euro.`,
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 64",
  auge: "Wissen · Kosten und Kapitalbedarf",
  h1: "Markteintritt USA: Kosten und Kapitalbedarf.",
  h1b: "Budget je Monat, in Dollar und Euro.",
  lead: `Die Kosten für den Markteintritt in die USA entscheiden sich an drei Stellen: am Weg in den Markt, am Personal und an der Zeit, die das Budget tragen muss, bis der Umsatz die Kosten deckt. Der Rechner verbindet Gehälter mit den amtlichen Arbeitgeberabgaben für ${Z.ssGrenzeJahr.wert}, Büro, Reisen und Werbung zu einem Budget je Monat und zum Kapitalbedarf mit Puffer, in Dollar und in Euro.`,
  ziffern: [
    { wert: p(Z.ssSatz.wert), label: `Social Security des Arbeitgebers auf die ersten ${u(Z.ssGrenze2027.wert)} Gehalt je Stelle (${Z.ssGrenzeJahr.wert})` },
    { wert: p(Z.medicareSatz.wert), label: "Medicare des Arbeitgebers, ohne Grenze" },
    { wert: u(FUTA_JE_STELLE), label: `FUTA je Stelle und Jahr nach voller Gutschrift (${p(FUTA_NETTO)} auf ${u(Z.futaGrenze.wert)})` },
  ],
  blick: [
    ["Hauptposten mit Team", "Personal: Gehalt, Arbeitgeberabgaben und Leistungen wie Krankenversicherung"],
    [`Abgaben ${Z.ssGrenzeJahr.wert}`, `Social Security ${p(Z.ssSatz.wert)} auf die ersten ${u(Z.ssGrenze2027.wert)}, Medicare ${p(Z.medicareSatz.wert)}, FUTA ${p(FUTA_NETTO)} auf die ersten ${u(Z.futaGrenze.wert)}`],
    ["Drei Wege", "Export ohne US-Gesellschaft, schlanke LLC ohne Personal, Tochter mit Team"],
    ["Laufzeit", "zwölf, vierundzwanzig oder sechsunddreißig Monate"],
    ["Kurs", `Referenzkurs der EZB vom ${d(KURS_DATUM)}: 1 € = ${k(Z.kurs.wert)} $`],
    ["Rechtsgrundlage", "Die Abgaben richten sich nach Bundesgesetz und dem Recht der Bundesstaaten; Ihre Planung stimmen Sie mit Ihrem Steuerberater ab"],
  ],
  kurz: `Was ein Markteintritt in den USA kostet, hängt vor allem am Personal. Zum Bruttogehalt zahlt der Arbeitgeber ${Z.ssGrenzeJahr.wert} Social Security von ${p(Z.ssSatz.wert)} auf die ersten ${u(Z.ssGrenze2027.wert)} Gehalt je Stelle, Medicare von ${p(Z.medicareSatz.wert)} ohne Grenze und FUTA von ${p(FUTA_NETTO)} auf die ersten ${u(Z.futaGrenze.wert)}, dazu Krankenversicherung und Abgaben des Staats. Hinzu kommen Büro, Reisen, Werbung, Versicherung, Buchhaltung und die Kosten der Gesellschaft. Im Rechenbeispiel, einer Tochter mit zwei Vertriebsstellen zu je ${u(Number(V.gehalt))} und einem Puffer von ${p(Number(V.puffer))}, ergibt der Rechner für ${LAUFZEIT} ${B.bedarfUsd} Kapitalbedarf, das sind ${B.bedarfEur}. Die Beträge sind Annahmen, die Sie im Rechner ändern.`,
  bloecke: [
    {
      typ: "text", id: "ueberblick", h2: "Markteintritt USA: womit Sie bei den Kosten rechnen",
      absaetze: [
        "Die Gründung einer US-Gesellschaft ist ein fester Posten am Anfang. Was das Budget eines Markteintritts bestimmt, sind die laufenden Kosten: Gehälter und Abgaben, Büro, Reisen und Werbung, Monat für Monat, bis der Umsatz in den USA sie trägt. Wer diese Kosten vorab für eine feste Laufzeit plant, kennt seinen Kapitalbedarf, bevor die erste Rechnung aus den USA kommt.",
        `Sobald Sie in den USA Mitarbeiter anstellen, bestimmt das Personal das Budget. Zu jedem Bruttogehalt zahlt der Arbeitgeber Abgaben an den Bund, Beiträge im Bundesstaat und in der Regel Leistungen wie eine Krankenversicherung. Wie viel das ausmacht, zeigt die Arbeitskostenstatistik des Bureau of Labor Statistics (BLS): Im Juni 2026 kostete eine Arbeitsstunde in der Privatwirtschaft den Arbeitgeber im Durchschnitt ${u(Z.ececStunde.wert)}. Davon entfielen ${u(Z.ececLeistungStunde.wert)} oder ${p(Z.ececLeistungen.wert)} auf Leistungen wie bezahlten Urlaub, Versicherungen, Altersvorsorge und gesetzliche Abgaben.`,
        "Vor jeder Zahl stehen drei Entscheidungen. Erstens der Weg in den Markt: Export aus Europa, eine schlanke US-Gesellschaft ohne Personal oder eine Tochter mit eigenem Team. Zweitens das Personal: wie viele Stellen, mit welchem Gehalt, ab wann. Drittens die Laufzeit: wie lange das Budget die Kosten tragen soll, bis der Umsatz sie deckt. Hinzu kommt die Währung: Die Kosten fallen in Dollar an, geplant wird meist in Euro.",
        "Nicht in diese Rechnung gehören Steuern auf den Gewinn, die Sales Tax der Bundesstaaten, Wareneinsatz, Logistik und Zölle. Sie hängen am Umsatz und am Produkt, nicht am Aufbau der Präsenz in den USA. Wer Waren in die USA liefert, plant sie getrennt mit seinem Steuerberater und seinem Logistiker.",
      ],
    },
    {
      typ: "werkzeug", id: "rechner", h2: "Kapitalbedarf für den Markteintritt USA berechnen",
      lead: `Wählen Sie den Weg in den Markt und tragen Sie Stellen, Gehälter, Büro, Reisen, Werbung, Versicherung und Buchhaltung ein. Der Rechner setzt die Arbeitgeberabgaben des Bundes mit den Werten für ${Z.ssGrenzeJahr.wert} ein, rechnet Reisen und Honorare mit Ihrem Kurs um und zeigt Budget je Monat, Kapitalbedarf mit Puffer und auf Wunsch, wie weit Ihre Mittel reichen. So steht Ihre Planung auf Zahlen, die Sie selbst gesetzt haben.`,
      rechner: "kapitalbedarf-usa",
      name: "Rechner Kapitalbedarf Markteintritt USA",
      beschreibung: `Berechnet die Kosten für den Markteintritt in die USA: Personal mit Arbeitgeberabgaben ${Z.ssGrenzeJahr.wert}, Büro, Reisen, Werbung, Gesellschaft und Puffer, je Monat und gesamt, in Dollar und Euro.`,
    },
    {
      typ: "tabelle", id: "kostenbloecke", h2: "Markteintritt USA Kosten: was feststeht und was Sie schätzen",
      lead: "Die Tabelle trennt, was amtlich feststeht, von dem, was Sie selbst schätzen. Die festen Werte rechnet der Rechner ein; die geschätzten tragen Sie ein.",
      kopf: ["Kostenblock", "Was dazugehört", "Festgelegt durch", "Im Rechner"],
      zeilen: [
        ["Gehälter", "Bruttogehalt je Stelle; Orientierung geben die Medianwerte des BLS je Beruf", "Arbeitsmarkt und Ihre Verträge", "Ihre Angabe"],
        ["Abgaben des Bundes", `Social Security ${p(Z.ssSatz.wert)} auf die ersten ${u(Z.ssGrenze2027.wert)} (${Z.ssGrenzeJahr.wert}), Medicare ${p(Z.medicareSatz.wert)}, FUTA ${p(FUTA_NETTO)} auf die ersten ${u(Z.futaGrenze.wert)}`, "Bundesgesetz; IRS und Social Security Administration", "fest eingerechnet"],
        ["Abgaben und Leistungen im Bundesstaat", "Arbeitslosenversicherung des Staats, Unfallversicherung (Workers’ Compensation), Krankenversicherung, Altersvorsorge", "Bundesstaat, Versicherer und Ihre Zusagen", "Ihre Annahme in Prozent des Gehalts"],
        ["Büro", "Miete oder Coworking, Telefon, Software, Versicherung des Büros", "Markt", "Ihre Angabe je Monat"],
        ["Reisen", "Flüge, Hotel und Aufenthalt aus Europa", "Markt", "Ihre Angabe in Euro"],
        ["Werbung und Vertrieb", "Anzeigen, Messen, Agentur, Vertriebspartner", "Ihr Vertriebsplan", "Ihre Angabe je Monat"],
        ["Versicherung, Buchhaltung und Recht", "Haftpflicht und Produkthaftpflicht, Buchhaltung, Steuererklärungen, Verrechnungspreise, Verträge", "Versicherer, US-Steuerberater und Anwälte", "Ihre Angabe je Jahr"],
        ["Gesellschaft", "Gründung, Registered Agent, Jahresgebühr des Staats, jährliche US-Meldung", "Bundesstaat, IRS und Anbieter", "Honorar FIAON Global oder Ihre Angabe"],
        ["Marke und Verträge", `Anmeldung beim US-Markenamt ${u(Z.markeJeKlasse.wert)} je Klasse, ${u(Z.markeFreitext.wert)} mehr je Klasse bei frei beschriebenen Waren; Anmelder außerhalb der USA brauchen einen in den USA zugelassenen Anwalt`, "USPTO und Anwälte", "Einmalkosten"],
        ["Puffer", "Reserve für Abweichungen bei Gehältern, Kurs und Zeitplan", "Ihre Wahl", `kein Puffer, ${p(10)}, ${p(20)} oder ${p(30)}`],
      ],
      fuss: [
        `Quellen: IRS Topic 751 und 759, Federal Register vom 26. Oktober 2026 (Social Security Administration), BLS, USPTO und 37 CFR 2.11; Stand ${d(S)}.`,
        "Nicht in der Tabelle: Steuern auf den Gewinn, Sales Tax, Wareneinsatz, Logistik und Zölle.",
      ],
    },
    {
      typ: "text", id: "lohnnebenkosten", h2: "Lohnnebenkosten in den USA: was der Arbeitgeber zahlt",
      absaetze: [
        `Social Security ist die Renten-, Hinterbliebenen- und Invalidenversicherung des Bundes (Old-Age, Survivors, and Disability Insurance). Arbeitgeber und Arbeitnehmer zahlen je ${p(Z.ssSatz.wert)} des Gehalts, aber nur bis zur Beitragsgrenze (contribution and benefit base). Sie liegt ${Z.ssGrenzeJahr.wert - 1} bei ${u(Z.ssGrenze2026.wert)} und steigt ${Z.ssGrenzeJahr.wert} auf ${u(Z.ssGrenze2027.wert)}, so die Social Security Administration im Amtsblatt der US-Regierung vom 26. Oktober 2026. Je Stelle zahlt der Arbeitgeber damit ${Z.ssGrenzeJahr.wert - 1} höchstens ${u(SS_MAX_2026)} und ${Z.ssGrenzeJahr.wert} höchstens ${u(SS_MAX_2027)}.`,
        `Für Medicare zahlen Arbeitgeber und Arbeitnehmer je ${p(Z.medicareSatz.wert)}, ohne Grenze nach oben. Auf Löhne über ${u(Z.medicareZusatzAb.wert)} im Kalenderjahr kommt die Additional Medicare Tax von ${p(Z.medicareZusatz.wert)} hinzu. Sie trägt allein der Arbeitnehmer; der Arbeitgeber behält sie nur ein, einen eigenen Anteil gibt es nicht (IRS).`,
        `Eine Ausnahme gilt für Mitarbeiter, die Ihr Unternehmen aus Deutschland, Österreich oder der Schweiz für eine begrenzte Zeit in die USA entsendet. Mit einer Entsendebescheinigung (Certificate of Coverage) bleiben sie in der Sozialversicherung ihres Landes, im Abkommen mit Deutschland höchstens ${z(Z.entsendungJahre.wert)} Jahre lang. Social Security und Medicare fallen dann in den USA nicht an, die Beiträge im Heimatland schon (IRS, Social Security Administration). Der Rechner rechnet jede Stelle mit den US-Abgaben.`,
        `Die Arbeitslosenabgabe des Bundes (FUTA) trägt allein der Arbeitgeber: ${p(Z.futaSatz.wert)} auf die ersten ${u(Z.futaGrenze.wert)} je Arbeitnehmer und Jahr. Für Beiträge an die Arbeitslosenkasse des Staats rechnet er eine Gutschrift von höchstens ${p(Z.futaGutschrift.wert)} an; übrig bleiben ${p(FUTA_NETTO)}, also ${u(FUTA_JE_STELLE)} je Stelle. Hat ein Staat Darlehen des Bundes für seine Arbeitslosenkasse nicht zurückgezahlt, wird die Gutschrift gekürzt. Für ${Z.futaKuerzungJahr.wert} gilt das für Kalifornien mit ${p(Z.futaKuerzungKalifornien.wert)}; die FUTA beträgt dort ${p(KALIFORNIEN_SATZ)} oder ${u(KALIFORNIEN_BETRAG)} je Stelle (US-Arbeitsministerium). Die Kürzung für ${Z.futaKuerzungJahr.wert + 1} steht erst am 10. November ${Z.futaKuerzungJahr.wert + 1} fest; bleibt das Darlehen Kaliforniens offen, steigt sie um mindestens ${k(Z.futaKuerzungSchritt.wert)} Prozentpunkte. Gemeldet wird die FUTA einmal im Jahr mit Form 940, fällig am 31. Januar.`,
        "Hinzu kommen die Beiträge im Bundesstaat: die Arbeitslosenversicherung des Staats (State Unemployment Insurance) mit eigenem Satz und eigener Lohngrenze und die Unfallversicherung für Arbeitsunfälle (Workers’ Compensation) nach dem Recht des Staats. Krankenversicherung und Altersvorsorge sind Leistungen, die der Arbeitgeber mit Versicherern und Anbietern vereinbart. Der Rechner fasst diese Posten in Ihrer Annahme zu den weiteren Arbeitgeberkosten zusammen, in Prozent des Bruttogehalts.",
        `Ab durchschnittlich ${z(Z.acaSchwelle.wert)} Vollzeitstellen im Vorjahr greift die Employer Shared Responsibility des Bundes: Bietet der Arbeitgeber seinen Vollzeitkräften dann keine passende Krankenversicherung an, kann er der IRS eine Zahlung schulden. Als Arbeitgeber meldet die US-Gesellschaft Lohnsteuer und Abgaben in der Regel vierteljährlich mit Form 941, stellt jedem Mitarbeiter Form W-2 aus und prüft bei jeder Einstellung mit Form I-9 Identität und Arbeitserlaubnis (IRS Publication 15, USCIS).`,
      ],
    },
    {
      typ: "tabelle", id: "gehaelter", h2: `Was Mitarbeiter in den USA kosten: Gehälter und Abgaben ${Z.ssGrenzeJahr.wert}`,
      lead: `Die Tabelle nimmt die mittleren Jahresgehälter (Median) des BLS für Stellen, die beim Markteintritt häufig zuerst entstehen, und rechnet die Abgaben des Arbeitgebers für ${Z.ssGrenzeJahr.wert} dazu. Krankenversicherung, Beiträge im Bundesstaat und weitere Leistungen kommen hinzu.`,
      kopf: ["Stelle (Beruf laut BLS)", "Median im Mai 2025", `Social Security, Medicare, FUTA ${Z.ssGrenzeJahr.wert}`, "Arbeitgeberkosten ohne Leistungen"],
      zeilen: MKK_GEHAELTER.map((g) => [g.de, u(g.wert), u(abgaben(g.wert)), u(g.wert + abgaben(g.wert))]),
      fuss: [
        `Quellen: BLS Occupational Outlook Handbook (Median Mai 2025), IRS Topic 751 und 759, Federal Register vom 26. Oktober 2026; Stand ${d(S)}.`,
        "Die Mediane gelten für die ganzen USA. Gehälter unterscheiden sich nach Staat, Stadt, Branche und Erfahrung; Löhne je Bundesstaat und Großraum veröffentlicht das BLS in seiner Lohnstatistik (OEWS). Maßgeblich sind die Angebote, die Sie Bewerbern machen.",
      ],
    },
    {
      typ: "text", id: "drei-wege", h2: "Export, LLC oder Tochter: drei Wege und ihre Kosten",
      absaetze: [
        "Beim Export ohne US-Gesellschaft verkauft Ihr Unternehmen aus Europa an US-Kunden. In den USA fallen dann keine Gründungs- und Jahresgebühren an; die Kosten liegen bei Reisen, Messen, Werbung und Vertriebspartnern. Die Verträge mit US-Kunden schließt Ihr Unternehmen selbst. Auch ohne eigene Gesellschaft kann ein Bundesstaat die Erhebung seiner Sales Tax verlangen, sobald Ihre Verkäufe dort seine Schwelle überschreiten (Supreme Court, South Dakota v. Wayfair, 2018).",
        `Die schlanke LLC ist eine eigene US-Gesellschaft ohne Personal in den USA. Sie wird Vertragspartnerin Ihrer US-Kunden. Zu Reisen und Werbung kommen Gründung, Registered Agent, die Jahresgebühr des Staats und die jährliche Meldung an die US-Steuerbehörde IRS hinzu. Gehört die LLC ganz einer ausländischen Person, reicht sie jedes Jahr Form 5472 mit einer Pro-forma-Form 1120 ein, auch ohne Umsatz. Für eine versäumte Meldung setzt die IRS ${u(Z.strafe5472.wert)} Strafe fest.`,
        `Die Tochter mit Team braucht mehr Budget als die beiden anderen Wege, weil Gehälter, Abgaben und Büro hinzukommen. Gesellschafterin ist Ihre GmbH, AG oder Holding. Auch die Tochter meldet ihre Geschäfte mit der Muttergesellschaft jedes Jahr auf Form 5472, wenn die ausländische Beteiligung mindestens ${p(Z.beteiligung5472.wert)} beträgt oder die LLC ganz Ihrem Unternehmen gehört. Gehört eine LLC ganz Ihrer GmbH oder AG, behandelt die IRS sie bei der Einkommensteuer als Teil dieser Gesellschaft, solange sie nicht mit Form 8832 die Behandlung als Corporation gewählt hat; für die Lohnsteuer ist die LLC eigener Arbeitgeber. Wer die Kosten einer Tochtergesellschaft in den USA plant, rechnet deshalb vom ersten Monat an mit Lohnbüro, Buchhaltung und US-Steuerberater.`,
        "Wer eine Niederlassung in den USA gründen will, steht vor derselben Frage in anderer Form: eigene Tochter oder Zweigniederlassung der GmbH. Die Zweigniederlassung spart die Gründung einer eigenen Gesellschaft. Ihre GmbH wird dann aber selbst in den USA tätig und haftet voll für das US-Geschäft. Die laufenden Kosten für Personal, Büro und Vertrieb sind auf beiden Wegen dieselben. Lässt sich Ihre GmbH dafür in einem Bundesstaat registrieren, meldet sie FinCEN binnen dreißig Kalendertagen ihre wirtschaftlich Berechtigten, die keine US-Personen sind (BOI-Meldung); eine in den USA gegründete Gesellschaft ist davon befreit. Manche Unternehmen stellen die erste Stelle zunächst über einen Dienstleister an, der in den USA als Arbeitgeber auftritt (Employer of Record). Zum Gehalt kommt dann dessen Gebühr; im Rechner tragen Sie sie beim Weg Tochter unter den weiteren Arbeitgeberkosten ein.",
      ],
    },
    {
      typ: "tabelle", id: "wege-vergleich", h2: "Drei Wege im Vergleich: Kosten im Rechenbeispiel",
      lead: `Dieselben Annahmen wie im Rechner, nur der Weg ändert sich: Gehälter und Abgaben fallen nur bei der Tochter an, Büro und Kosten der Gesellschaft bei LLC und Tochter. Reisen, Werbung, Versicherung, Buchhaltung und Einmalkosten zählen auf allen drei Wegen.`,
      kopf: ["Weg", "Laufende Kosten je Monat", "Einmalkosten zum Start", "Erstes Jahr ohne Puffer", `Kapitalbedarf mit Puffer für ${LAUFZEIT}`],
      zeilen: WEGE.map((w) => [w.weg, w.monat, w.start, w.summeJahr1, w.bedarf]),
      fuss: [
        `Rechenbeispiel des Rechners: zwei Stellen zu je ${u(Number(V.gehalt))}, Kurs ${k(Number(V.kurs))} $ je Euro, Puffer ${p(Number(V.puffer))}, Abgaben des Bundes für ${Z.ssGrenzeJahr.wert}. Die Beträge sind Annahmen; Ihre eigenen Werte tragen Sie im Rechner ein.`,
      ],
    },
    {
      typ: "text", id: "kurs-puffer", h2: "Wechselkurs, Puffer und Laufzeit: den Kapitalbedarf planen",
      absaetze: [
        `Die meisten Kosten des Markteintritts fallen in Dollar an, das Budget steht in Euro. Der Rechner nimmt als Vorgabe den Referenzkurs der Europäischen Zentralbank vom ${d(KURS_DATUM)}: 1 € = ${k(Z.kurs.wert)} $. Reisen und Honorare in Euro rechnet er in Dollar um, den Kapitalbedarf zurück in Euro. Den Kurs tragen Sie selbst ein; maßgeblich ist der Kurs, mit dem Sie planen.`,
        `Wie stark der Kurs wirkt, zeigt das Beispiel des Rechners. Bei ${k(Z.kurs.wert)} $ je Euro beträgt der Kapitalbedarf mit Puffer ${B.bedarfEur}. Fällt der Kurs um ein Zehntel auf ${k(MKK_KURS_TIEF)} $, steigt derselbe Bedarf auf ${B_TIEF.bedarfEur}. Jeder Dollar-Posten wird in Euro gerechnet um ein Neuntel teurer; Reisen und Honorare, die in Euro anfallen, bleiben gleich.`,
        "Für den Puffer gibt es keine amtliche Größe. Er deckt, was sich vorab nicht genau planen lässt: höhere Gehälter, einen schwächeren Euro, eine Einstellung, die länger dauert, oder Umsatz, der später kommt. Der Rechner legt den gewählten Puffer auf alle Kosten und zeigt ihn als eigenen Betrag; die Höhe wählen Sie selbst.",
        "Die Laufzeit legt fest, wie lange das Budget reichen soll: zwölf, vierundzwanzig oder sechsunddreißig Monate. Tragen Sie Ihre eigenen Mittel ein, rechnet der Rechner Monat für Monat und zeigt, wie viele Monate sie die geplanten Kosten decken. Einmalkosten zählen im ersten Monat, die Jahreskosten der Gesellschaft jeweils am Beginn eines Planjahres.",
      ],
    },
    {
      typ: "text", id: "anforderungen", h2: "Feste Gebühren und Strafen beim Markteintritt USA",
      absaetze: [
        `Manche Pflichten beim Markteintritt haben eine feste Gebühr, andere eine feste Strafe. Die jährliche Form 5472 kostet die Arbeit eines US-Steuerberaters (CPA); wer sie versäumt, riskiert ${u(Z.strafe5472.wert)} Strafe je Gesellschaft (IRS). Die Anmeldung einer Marke beim US-Patent- und Markenamt (USPTO) kostet ${u(Z.markeJeKlasse.wert)} je Klasse bei elektronischer Anmeldung, dazu ${u(Z.markeFreitext.wert)} je Klasse, wenn Waren und Dienstleistungen frei beschrieben statt aus der Liste des Amts gewählt werden. Anmelder mit Sitz außerhalb der USA müssen sich dabei von einem in den USA zugelassenen Anwalt vertreten lassen (37 CFR 2.11); sein Honorar kommt hinzu.`,
        "Mit dem ersten Mitarbeiter kommen die Pflichten eines Arbeitgebers: Form I-9 bei jeder Einstellung, Lohnsteuer und Abgaben mit Form 941 in der Regel jedes Quartal, Form 940 und Form W-2 jedes Jahr. Dafür planen Sie ein Lohnbüro ein. Mit dem Verkauf an US-Kunden kommt in vielen Fällen die Sales Tax der Bundesstaaten hinzu, mit eigener Anmeldung und eigenen Erklärungen je Staat. Wer die US-Gesellschaft dauerhaft in den USA führen will, braucht ein Visum; dessen Gebühren und das Honorar eines Anwalts für Einwanderungsrecht stehen nicht im Rechner.",
      ],
    },
    {
      typ: "text", id: "dach", h2: "Markteintritt USA aus Deutschland, Österreich und der Schweiz: in Euro oder Franken planen",
      absaetze: [
        "Für Unternehmer aus Deutschland, Österreich und der Schweiz fallen die Kosten des US-Geschäfts in Dollar an, geplant wird in Euro oder Franken. Der Rechner zeigt jede Summe in Dollar und Euro; wer in Franken plant, rechnet den Euro-Betrag mit dem Kurs seiner Wahl weiter. Reisen aus Europa tragen Sie direkt in Euro ein.",
        "Die Steuerpflicht im Wohnsitzland bleibt neben den US-Pflichten bestehen. Wird die US-Gesellschaft aus Deutschland, Österreich oder der Schweiz geführt, bleibt sie dort steuerpflichtig; in Deutschland ist die Gründung oder Beteiligung dem Finanzamt nach § 138 AO mitzuteilen. Wie Gehälter, Honorare und Verrechnungen zwischen Ihrem Unternehmen und der US-Gesellschaft in beiden Ländern zu behandeln sind, klären Sie mit Ihrem Steuerberater, bevor die ersten Kosten anfallen.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "Was FIAON Global dabei übernimmt",
      absaetze: [
        GRUENDUNG.satz,
        "Im Rechner steht unser Honorar als eigener Posten der Gesellschaft; beim Erfolgshonorar setzt er den Mindestbetrag an, den genauen Betrag nennt Ihre Prüfungsseite. Gehälter, Lohnbuchhaltung, Visa und Markenanmeldung sind nicht Teil Ihres Mandats; Fragen zu Lohnsteuer und Arbeitsrecht klären Anwälte und US-Steuerberater (CPA) aus unserem Partnernetz, jeweils mit eigener Zulassung.",
      ],
      punkte: [
        PFLICHTENKALENDER,
        `${TEIL.ihrTeil}: ${GRUENDUNG.ihrTeil}`,
        `${TEIL.bedingung}: ${satz("S3", "de")}`,
      ],
    },
    // E-530 Korb A Teil 2 (25.11.2026): fester Ankertext auf die Seite für Recht und Anforderungen (eine Zielseite je Suchwort).
    verweis("markteintrittRecht", "de", "recht"),
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
      punkte: [
        "Der Rechner arbeitet mit Ihren Annahmen und den amtlichen Sätzen. Die Abgaben richten sich nach Bundesgesetz und dem Recht der Bundesstaaten; Ihre Planung stimmen Sie mit Ihrem Steuerberater ab.",
        `Gehälter, Büro, Reisen, Werbung, Versicherung, Buchhaltung und die weiteren Arbeitgeberkosten sind Ihre Annahmen. Die Abgaben des Bundes rechnet der Rechner für alle Planjahre mit der Beitragsgrenze ${Z.ssGrenzeJahr.wert}; Gehaltserhöhungen und Teuerung sind nicht eingerechnet.`,
        "Prüfen Sie Wechselkurs, Gehälter und Beitragsgrenze noch einmal, bevor Sie Verträge unterschreiben. Die Social Security Administration legt die Grenze jedes Jahr neu fest.",
        GLOBAL_PFLICHTHINWEIS.de[0],
        GLOBAL_PFLICHTHINWEIS.de[1],
        satz("S8", "de"),
        `Stand der Zahlen: ${d(S)}, abgeglichen mit den Seiten von IRS, Social Security Administration, US-Arbeitsministerium, BLS, USPTO und EZB. Beitragsgrenzen, Sätze und Kurse ändern sich. Diese Seite erklärt die Grundlagen. Ihren Einzelfall klären Steuerberater und Anwälte mit eigener Zulassung.`,
      ],
    },
  ],
  fragen: [
    { f: "Was kostet ein Markteintritt in den USA im ersten Jahr?", a: `Das hängt vor allem am Personal. Im Beispiel des Rechners, einer Tochter mit zwei Vertriebsstellen zu je ${u(Number(V.gehalt))} Bruttogehalt, Büro, Reisen und Werbung, ergibt das erste Jahr ${B.summeJahr1} ohne Puffer. Mit denselben Annahmen kommt ein Export ohne US-Gesellschaft auf ${WEGE[0].summeJahr1} und eine schlanke LLC ohne Personal auf ${WEGE[1].summeJahr1}. Den Weg und die Beträge wählen Sie im Rechner selbst.` },
    { f: "Wie viel zahlt ein Arbeitgeber in den USA zusätzlich zum Gehalt?", a: `An den Bund ${Z.ssGrenzeJahr.wert}: Social Security von ${p(Z.ssSatz.wert)} auf die ersten ${u(Z.ssGrenze2027.wert)} Gehalt, Medicare ${p(Z.medicareSatz.wert)} ohne Grenze und FUTA von ${u(FUTA_JE_STELLE)} je Stelle nach voller Gutschrift. Hinzu kommen die Arbeitslosenversicherung des Staats, die Unfallversicherung und Leistungen wie Krankenversicherung und Altersvorsorge. Diese Posten kosteten die Privatwirtschaft zusammen ${u(ECEC_WEITERE)} je Arbeitsstunde, das sind ${p(ECEC_ANTEIL)} der Löhne samt bezahltem Urlaub und Zulagen (BLS, Juni 2026).` },
    { f: `Wie hoch ist die Beitragsgrenze der Social Security ${Z.ssGrenzeJahr.wert}?`, a: `${u(Z.ssGrenze2027.wert)} Jahresgehalt, nach ${u(Z.ssGrenze2026.wert)} im Jahr ${Z.ssGrenzeJahr.wert - 1}. Auf das Gehalt unterhalb dieser Grenze zahlen Arbeitgeber und Arbeitnehmer je ${p(Z.ssSatz.wert)}, je Stelle also höchstens ${u(SS_MAX_2027)}. Die Social Security Administration hat den Wert am 26. Oktober 2026 im Amtsblatt veröffentlicht; sie legt ihn jedes Jahr neu fest.` },
    { f: "Was kostet ein Mitarbeiter in den USA?", a: `Im Vertrieb von Großhandel und Industrie ohne technische Produkte lag das mittlere Jahresgehalt im Mai 2025 bei ${u(Z.blsVertrieb.wert)} (BLS). Mit Social Security, Medicare und FUTA für ${Z.ssGrenzeJahr.wert} kostet die Stelle den Arbeitgeber ${u(Z.blsVertrieb.wert + abgaben(Z.blsVertrieb.wert))} im Jahr. Hinzu kommen Krankenversicherung, Beiträge im Bundesstaat und weitere Leistungen. Mit Ihren eigenen Werten rechnet der Rechner.` },
    { f: "Was kostet eine Tochtergesellschaft in den USA im laufenden Betrieb?", a: `Im Beispiel des Rechners, einer Tochter mit zwei Vertriebsstellen, ergibt das erste Jahr ${B.summeJahr1} ohne Puffer. Den größten Teil machen Gehälter, Abgaben und Büro aus. Auch ohne Personal fallen jedes Jahr an: die Jahresgebühr des Staats, der Registered Agent, die Steuererklärung der Gesellschaft (Form 1120 mit Form 5472), die Erklärungen im Bundesstaat, Buchhaltung und Versicherungen. Die Gründung kommt einmal hinzu. Der Rechner zeigt die Posten getrennt, je Planjahr.` },
    { f: "Mit welchem Wechselkurs plane ich den Markteintritt in die USA?", a: `Ein Ausgangspunkt ist der Referenzkurs der EZB, am ${d(KURS_DATUM)} ${k(Z.kurs.wert)} $ je Euro. Fällt der Kurs um ein Zehntel, wird jeder Dollar-Posten in Euro um ein Neuntel teurer; Beträge in Euro bleiben gleich. Der Rechner nimmt den Kurs, den Sie eintragen, und zeigt den Kapitalbedarf in Dollar und Euro; einen Puffer für Kursänderungen wählen Sie dazu selbst.` },
    { f: "Wie groß sollte der Puffer für den US-Markteintritt sein?", a: `Eine amtliche Größe gibt es nicht. Der Puffer deckt Abweichungen bei Gehältern, Kurs und Zeitplan. Der Rechner bietet vier Stufen: kein Puffer, ${p(10)}, ${p(20)} oder ${p(30)} auf alle Kosten, und zeigt den Betrag getrennt. Wer seine Mittel einträgt, sieht, ob sie die Kosten mit und ohne Puffer decken.` },
    { f: "Kann ich in die USA verkaufen, ohne dort eine Gesellschaft zu gründen?", a: "Ja. Beim Export schließt Ihr Unternehmen die Verträge mit US-Kunden selbst; Gründungs- und Jahresgebühren in den USA fallen nicht an. Ein Bundesstaat kann trotzdem die Erhebung seiner Sales Tax verlangen, sobald Ihre Verkäufe dort seine Schwelle überschreiten. Wer Mitarbeiter in den USA anstellen will, braucht dafür eine eigene US-Gesellschaft, eine Zweigniederlassung seines Unternehmens oder einen Dienstleister, der die Anstellung übernimmt (Employer of Record)." },
  ],
  paket: "global_struktur",
  weiter: ["/business/wissen/markteintritt-usa", "/business/wissen/tochter-oder-zweigniederlassung", "/business/tochtergesellschaft-usa", "/business/wissen/us-llc-laufende-kosten", "/business/industrie", "/business/wissen/geschaeft-in-den-usa-eroeffnen"],
  quellen: [
    ...WERKZEUG.quellen,
    MKK_QUELLEN.blsService,
    MKK_QUELLEN.blsSoftware,
    MKK_QUELLEN.blsMarketing,
    MKK_QUELLEN.p15,
    MKK_QUELLEN.i9,
    MKK_QUELLEN.wayfair,
    MKK_QUELLEN.ao138,
    MKK_QUELLEN.abkommen,
    MKK_QUELLEN.smllc,
    MKK_QUELLEN.boi,
  ],
};
