// ═══════════════════════════════════════════════════════════════════════════
// WERKZEUG: BOI-PRÜFER — MUSS IHRE GESELLSCHAFT NOCH AN FINCEN MELDEN? (25.11.2026, E-530, FG · 56)
// Seite: /business/wissen/boi-meldung · /en/business/knowledge/boi-report. Anleitung: ./kern.ts (Kopf), Muster:
// ./delaware-franchise-tax.ts.
//
// Was es prüft:
//   · Wo die Gesellschaft gegründet wurde (US-Bundesstaat, Ausland, noch offen), ob eine US-Gesellschaft zusätzlich in
//     einem anderen Bundesstaat registriert ist (für FinCEN unerheblich), ob eine ausländische Gesellschaft selbst in
//     einem Bundesstaat registriert ist (Zweigniederlassung), ob eine Ausnahme greift, wer wirtschaftlich berechtigt ist,
//     und bei einer Zulassung in New York, ob als LLC oder als Corporation.
//   · Ergebnis: keine Meldung / Meldung mit Frist als Datum (Kalender-Datei nur für eine Frist ab dem Stand) / Hinweis
//     zur Regel des Staats New York (nur LLCs) / Pflege einer FinCEN ID / immer die Betrugswarnung von FinCEN.
//
// Geprüft am 25.11.2026 an den amtlichen Texten:
//   · fincen.gov/boi (Hinweis „ALERT [Updated August 11, 2026]“): „U.S. companies are exempt from the Beneficial Ownership
//     Information (BOI) reporting requirements“; endgültige Regel vom 11.08.2026, „effective on August 14, 2026“;
//     Betrugswarnung: keine Gebühr bei FinCEN, keine Zahlungsaufforderungen, „Form 4022“/„Form 5102“ und „US Business
//     Regulations Dept.“ sind Betrug, keine erste Nachricht zu Strafen per E-Mail oder Telefon.
//   · Federal Register 2026-16576 (91 FR 52508, 14.08.2026): übernimmt die vorläufige Regel (IFR) vom 26.03.2025 — seit
//     diesem Tag sind in den USA gegründete Gesellschaften befreit, seit dem 14.08.2026 dauerhaft; die Frist von dreißig
//     Tagen bleibt unverändert; US-Personen als Antragsteller (company applicants) befreit; US-Personen mit FinCEN ID
//     müssen nichts mehr pflegen, Nicht-US-Personen weiterhin.
//   · eCFR 31 CFR 1010.380 (Fassung ab 14.08.2026): (a)(1)(i) dreißig Kalendertage ab dem früheren Tag von Zugang der
//     Bestätigung oder erster öffentlicher Bekanntmachung der Registrierung (für Registrierungen ab 26.03.2025);
//     (a)(1)(ii) vorher: bis 25.04.2025; (a)(1)(iii) dreißig Kalendertage nach Wegfall einer Ausnahme; (a)(2)/(a)(3)
//     Änderungen und Berichtigungen je dreißig Kalendertage; (b)(1)(ii) Angaben zu wirtschaftlich Berechtigten UND
//     Antragstellern; (b)(2)(iv) bei Registrierung vor dem 01.01.2024 keine Antragsteller; (b)(4)(iii)(A) FinCEN ID
//     einer Nicht-US-Person: dreißig Kalendertage; (b)(5) US-Personen werden nicht gemeldet, weder als wirtschaftlich
//     Berechtigte noch als Antragsteller; (c)(1)(ii) meldepflichtig nur Gesellschaften nach ausländischem Recht, die in
//     einem Bundesstaat registriert sind; (c)(2)(xxi) Large Operating Company: mehr als 20 Vollzeitkräfte in den USA, Büro
//     in den USA, EINGEREICHTE US-Steuererklärung des Vorjahres mit mehr als 5.000.000 $ US-Umsatz; (c)(2)(xxiv) jede in
//     einem Bundesstaat gegründete Gesellschaft ausgenommen; (d) 25 % oder maßgebliche Kontrolle; (g)(4)(iii) haften kann
//     auch, wer den Verstoß verursacht, und jede leitende Führungskraft.
//   · eCFR 31 CFR 1010.821: Zivilstrafe nach 31 U.S.C. 5336(h)(3)(A)(i) höchstens 606 $ je Tag (festgesetzt ab 17.01.2025);
//     31 U.S.C. 5336(h)(3)(A)(ii): höchstens 10.000 $, zwei Jahre Haft oder beides; nur bei Vorsatz („willfully“).
//   · FinCEN BOI-FAQ B.4 (keine Gebühr), F.6 (keine jährliche Meldung), K.3 (Haftung), M.6 (Abschalten einer FinCEN ID
//     wird geprüft); FinCEN Q&A zur endgültigen Regel.
//   · New York: LLC Law § 1106(b) („shall only include limited liability companies“), § 102(k) (foreign LLC = „unincorporated
//     organization“); Department of State, FAQ zur Beneficial Ownership Disclosure (seit 01.01.2026): nur LLCs nach
//     ausländischem Recht mit Zulassung in New York; US-LLCs (auch aus anderen Staaten) ausgenommen; Corporations (AG, in
//     der Regel auch GmbH) nicht erfasst; Frist 31.12.2026 für Zulassungen vor dem 01.01.2026, sonst dreißig Tage ab dem
//     Antrag auf Zulassung; jährlich; 25 $ je Meldung. (Abgerufen über den Abruf-Dienst; die Seiten blocken einfache Abrufe.)
// Jede Zahl steht EINMAL in Z — auch die Texte formatieren sie von dort. Daten stehen als Zahl JJJJMMTT (isoVon).
// Wortwand: keine Ziffer vor Tagen (Zahlwort aus `wort`), kein „sofort“, kein „kostenlos/free“ („keine Gebühr“),
// kein „bis zu/up to“ („höchstens“), keine Paragraphen-Nummer mit Punkt im Ergebnis („1010.380“ läse der DE/EN-Vergleich
// als Tausender), kein „stage/order/advice“ im Englischen. Ergebnis ist eine Einschätzung: Es entscheidet FinCEN.
// ═══════════════════════════════════════════════════════════════════════════
import {
  definiereWerkzeug, datumText, prozentText, tagePlus, usdText, zahlText,
  type WerkzeugErgebnis, type WerkzeugEingabe, type WerkzeugSprache,
} from "./kern";

/** Tag der Prüfung an den amtlichen Texten — zugleich die Grenze, ab der eine Frist als Kalender-Termin kommt. */
const STAND = "2026-11-25";

const Q = {
  boi: { titel: "FinCEN — Beneficial Ownership Information Reporting", url: "https://www.fincen.gov/boi" },
  regel: { titel: "Federal Register 2026-16576 — Beneficial Ownership Information Reporting Requirement Revision (final rule, 91 FR 52508)", url: "https://www.federalregister.gov/documents/2026/08/14/2026-16576/beneficial-ownership-information-reporting-requirement-revision" },
  fragen: { titel: "FinCEN — Final Rule: Questions and Answers (August 2026)", url: "https://www.fincen.gov/system/files/2026-08/QAs_BOIFinalRule.pdf" },
  cfr: { titel: "eCFR — 31 CFR 1010.380, Reports of beneficial ownership information", url: "https://www.ecfr.gov/current/title-31/subtitle-B/chapter-X/part-1010/subpart-C/section-1010.380" },
  faq: { titel: "FinCEN — Beneficial Ownership Information FAQs", url: "https://www.fincen.gov/boi-faqs" },
  strafe: { titel: "eCFR — 31 CFR 1010.821, Penalty adjustment and table", url: "https://www.ecfr.gov/current/title-31/subtitle-B/chapter-X/part-1010/subpart-H/section-1010.821" },
  gesetz: { titel: "31 U.S. Code § 5336 — Beneficial ownership information reporting requirements", url: "https://www.law.cornell.edu/uscode/text/31/5336" },
  betrug: { titel: "FinCEN — Recognizing Imposter Scams", url: "https://www.fincen.gov/resources/scams" },
  ny: { titel: "New York Department of State — Beneficial Ownership Disclosure FAQs", url: "https://dos.ny.gov/beneficial-ownership-disclosure-frequently-asked-questions" },
} as const;

/** Die Zahlen Dritter — jede mit Quelle und Stand. Daten als JJJJMMTT. */
const Z = {
  // Endgültige Regel (Federal Register 2026-16576)
  regelErlassen: { wert: 20260811, quelle: Q.boi.url, stand: STAND },
  regelInKraft: { wert: 20260814, quelle: Q.regel.url, stand: STAND },
  // Fristen (31 CFR 1010.380(a), (b)(4)(iii)); 26.03.2025 = vorläufige Regel, seitdem sind US-Gesellschaften befreit
  fristTage: { wert: 30, quelle: Q.cfr.url, stand: STAND },
  stichtagIfr: { wert: 20250326, quelle: Q.cfr.url, stand: STAND },
  altFrist: { wert: 20250425, quelle: Q.cfr.url, stand: STAND },
  aenderungTage: { wert: 30, quelle: Q.cfr.url, stand: STAND },
  fincenIdTage: { wert: 30, quelle: Q.cfr.url, stand: STAND },
  // Antragsteller nur bei Registrierung ab diesem Tag (31 CFR 1010.380(b)(2)(iv))
  antragstellerAb: { wert: 20240101, quelle: Q.cfr.url, stand: STAND },
  // Wer wirtschaftlich berechtigt ist (d) und die Ausnahme „Large Operating Company“ (c)(2)(xxi)
  anteil: { wert: 25, quelle: Q.cfr.url, stand: STAND },
  grossMitarbeiter: { wert: 20, quelle: Q.cfr.url, stand: STAND },
  grossUmsatz: { wert: 5_000_000, quelle: Q.cfr.url, stand: STAND },
  // Strafen (31 CFR 1010.821, 31 U.S.C. 5336(h)(3))
  strafeTag: { wert: 606, quelle: Q.strafe.url, stand: STAND },
  strafeAb: { wert: 20250117, quelle: Q.strafe.url, stand: STAND },
  strafeGeld: { wert: 10_000, quelle: Q.gesetz.url, stand: STAND },
  strafeHaftJahre: { wert: 2, quelle: Q.gesetz.url, stand: STAND },
  // New York (Department of State, FAQ Q4, Q12, Q13, Q16)
  nyAb: { wert: 20260101, quelle: Q.ny.url, stand: STAND },
  nyAltFrist: { wert: 20261231, quelle: Q.ny.url, stand: STAND },
  nyFristTage: { wert: 30, quelle: Q.ny.url, stand: STAND },
  nyGebuehr: { wert: 25, quelle: Q.ny.url, stand: STAND },
  // Nur auf der Seite (Text), mit derselben Quelle: Gesetzeswert vor der Anpassung, Schutz bei Berichtigung (5336(h)(3)(C)),
  // Geldbuße in New York (FAQ Q21).
  strafeGesetz: { wert: 500, quelle: Q.gesetz.url, stand: STAND },
  berichtigungTage: { wert: 90, quelle: Q.gesetz.url, stand: STAND },
  nyBussgeld: { wert: 500, quelle: Q.ny.url, stand: STAND },
} as const;

/** Für die Seiten (DE und EN): dieselben Zahlen und Quellen wie im Werkzeug — nie getippt. */
export { Z as BOI_ZAHLEN, Q as BOI_QUELLEN };

/** 20260814 → "2026-08-14". */
export const isoVon = (n: number): string => { const s = String(n); return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`; };

/** Zahlwörter für Fristen und Dauern (keine Ziffer vor Tagen — Sprachleitfaden E-510). */
const ZAHLWORT: Record<number, Record<WerkzeugSprache, string>> = { 2: { de: "zwei", en: "two" }, 30: { de: "dreißig", en: "thirty" } };
const wort = (n: number, sp: WerkzeugSprache): string => ZAHLWORT[n]?.[sp] ?? zahlText(n, sp);

// ── Die Fristen (rein, auch einzeln geprüft) ────────────────────────────────
/** Erstmeldung einer meldepflichtigen Gesellschaft: ab 26.03.2025 dreißig Kalendertage, vorher einheitlich 25.04.2025. */
export function boiFrist(registriertAm: string): string {
  return registriertAm < isoVon(Z.stichtagIfr.wert) ? isoVon(Z.altFrist.wert) : tagePlus(registriertAm, Z.fristTage.wert);
}
/** New York: Zulassung vor dem 01.01.2026 → 31.12.2026, sonst dreißig Tage ab dem Antrag auf Zulassung. */
export function nyFrist(antragAm: string): string {
  return antragAm < isoVon(Z.nyAb.wert) ? isoVon(Z.nyAltFrist.wert) : tagePlus(antragAm, Z.nyFristTage.wert);
}

// ── Die Wörter (jede Zahl aus Z) ────────────────────────────────────────────
const fmt = (sp: WerkzeugSprache) => ({
  u: (n: number) => usdText(n, sp), z: (n: number) => zahlText(n, sp), p: (n: number) => prozentText(n, sp),
  d: (iso: string) => datumText(iso, sp), dz: (n: number) => datumText(isoVon(n), sp), w: (n: number) => wort(n, sp),
});
const de = fmt("de");
const en = fmt("en");

const T = {
  de: {
    // Zeilen
    lBoi: "BOI Report an FinCEN",
    lFrist: "Frist",
    lInhalt: "Zu melden",
    lGebuehr: "Gebühr bei FinCEN",
    lNy: "New York",
    lId: "FinCEN ID",
    keine: "keine Meldung",
    keineUsa: "in einem US-Bundesstaat gegründet und damit befreit",
    keineAusland: "nicht selbst in einem US-Bundesstaat registriert",
    keineAusnahme: "keine Meldung, solange die Ausnahme greift",
    noetig: "Meldung nötig",
    offen: "hängt vom Weg ab",
    pruefen: "bitte Angaben prüfen",
    fristKeine: "keine",
    fristAusnahme: `${de.w(Z.fristTage.wert)} Kalendertage nach Wegfall der Ausnahme`,
    fristOffen: `bei einer Zweigniederlassung ${de.w(Z.fristTage.wert)} Kalendertage ab der Registrierung`,
    fristHinweis: (ab: string) => `${de.w(Z.fristTage.wert)} Kalendertage ab dem ${ab}`,
    fristAltHinweis: `einheitliche Frist für Registrierungen vor dem ${de.dz(Z.stichtagIfr.wert)}`,
    inhaltLeer: "—",
    // ohne = Registrierung vor dem 01.01.2024: keine Antragsteller (31 CFR 1010.380(b)(2)(iv))
    inhaltOhneUs: (ohne: boolean) => ohne ? "Angaben zur Gesellschaft und zu jeder wirtschaftlich berechtigten Nicht-US-Person"
      : "Angaben zur Gesellschaft, zu jeder wirtschaftlich berechtigten Nicht-US-Person und zu den Antragstellern, die keine US-Personen sind",
    inhaltGemischt: (ohne: boolean) => ohne ? "Angaben zur Gesellschaft und nur zu den wirtschaftlich Berechtigten, die keine US-Personen sind; US-Personen trägt die Meldung nicht ein"
      : "Angaben zur Gesellschaft und nur zu den Nicht-US-Personen unter den wirtschaftlich Berechtigten und Antragstellern; US-Personen trägt die Meldung nicht ein",
    inhaltNurUs: (ohne: boolean) => ohne ? "nur die Angaben zur Gesellschaft; US-Personen trägt die Meldung nicht ein"
      : "Angaben zur Gesellschaft und zu Antragstellern, die keine US-Personen sind; die wirtschaftlich Berechtigten sind US-Personen und stehen nicht in der Meldung",
    inhaltOffen: "bei einer Zweigniederlassung: die Gesellschaft und die Nicht-US-Personen",
    gebuehr: "keine",
    gebuehrHinweis: "Wer im Namen von FinCEN eine Zahlung verlangt, ist nicht FinCEN.",
    nyNicht: "nicht betroffen",
    nyUsa: "keine Meldung: Gesellschaften aus einem US-Bundesstaat sind ausgenommen",
    nyMeldung: (f: string) => `Meldung bis ${f}, Gebühr ${de.u(Z.nyGebuehr.wert)}, danach jährlich`,
    nyKorp: "keine Meldung: Die Regel in New York erfasst nur LLCs",
    nyOffen: "eigene Meldung, wenn eine ausländische LLC in New York zugelassen wird",
    idNein: "keine — nichts zu tun",
    idUs: "keine Pflege mehr nötig: US-Personen sind befreit",
    idAusland: `Änderungen binnen ${de.w(Z.fincenIdTage.wert)} Kalendertagen melden`,
    idAuslandHinweis: "etwa eine neue Anschrift oder ein neuer Reisepass",
    // Tabelle
    kopf: ["Fall", "BOI Report", "Frist"],
    tUsa: "US-Gesellschaft (LLC oder Inc.), auch mit Zweitregistrierung in einem anderen Bundesstaat",
    tTochter: "US-Tochter einer GmbH oder AG",
    tTochterWert: "keine Meldung — die Tochter ist eine US-Gesellschaft",
    tAusland: "Ausländische Gesellschaft ohne Registrierung in einem Bundesstaat",
    tZweig: "Ausländische Gesellschaft mit Registrierung (Zweigniederlassung)",
    tZweigWert: "Meldung an FinCEN",
    tZweigFrist: `${de.w(Z.fristTage.wert)} Kalendertage ab der Registrierung`,
    tAusnahme: "Ausländische Gesellschaft mit Ausnahme, etwa „large operating company“",
    tAusnahmeFrist: `${de.w(Z.fristTage.wert)} Kalendertage nach Wegfall der Ausnahme`,
    strich: "—",
    // Einschätzung
    aUsa: `Nach Ihren Angaben gibt Ihre Gesellschaft keinen BOI Report ab. In den USA gegründete Gesellschaften sind seit dem ${de.dz(Z.stichtagIfr.wert)} befreit, seit dem ${de.dz(Z.regelInKraft.wert)} dauerhaft, auch wenn alle Eigentümer im Ausland leben.`,
    aAusland: "Nach Ihren Angaben besteht keine Meldepflicht. Eine ausländische Gesellschaft meldet erst, wenn sie sich selbst in einem US-Bundesstaat registriert.",
    aAusnahme: `Nach Ihren Angaben greift eine Ausnahme, und es ist keine Meldung fällig. Fällt eine Voraussetzung weg, beginnt eine Frist von ${de.w(Z.fristTage.wert)} Kalendertagen.`,
    aNurUs: (f: string) => `Die Gesellschaft bleibt meldepflichtig; ihre wirtschaftlich Berechtigten sind US-Personen und stehen nicht in der Meldung. Frist nach Ihren Angaben: ${f}.`,
    aRot: (f: string) => `Nach Ihren Angaben ist ein BOI Report an FinCEN fällig. Frist: ${f}.`,
    aVorbei: (f: string) => `Nach Ihren Angaben ist die Gesellschaft meldepflichtig. Die Erstmeldung war bis ${f} fällig.`,
    aOffen: `Der Weg entscheidet: Eine US-Tochter meldet nicht. Eine Zweigniederlassung der GmbH oder AG meldet binnen ${de.w(Z.fristTage.wert)} Kalendertagen nach der Registrierung.`,
    aWiderspruch: "Bitte prüfen: Eine Zulassung in New York ist eine Registrierung in einem US-Bundesstaat. Ist die Gesellschaft dort zugelassen, wählen Sie bei der Registrierung „Ja“.",
    // Hinweise
    hBetrug: "FinCEN erhebt für den BOI Report keine Gebühr und verschickt keine Zahlungsaufforderungen. Schreiben mit „Form 4022“, „Form 5102“ oder dem Absender „US Business Regulations Dept.“ sind Betrug; FinCEN meldet sich zu Strafen nie zuerst per E-Mail oder Telefon.",
    hUsa: "Andere Pflichten bleiben: bei einer LLC mit einem ausländischen Eigentümer Form 5472 mit Form 1120 an die IRS, der Jahresbericht beim Bundesstaat und der Registered Agent.",
    hZweit: "„Foreign“ heißt im Recht der Bundesstaaten: außerhalb dieses Staats gegründet. Bei Ihrer LLC ist das ein anderer Bundesstaat; für FinCEN bleibt sie eine in den USA gegründete Gesellschaft.",
    hTochter: "Gründet die GmbH oder AG eine eigene US-Tochter, ist diese eine US-Gesellschaft und meldet nicht. Registriert sich die ausländische Gesellschaft selbst in einem Bundesstaat, beginnt die Frist.",
    hAusnahme: `Large Operating Company heißt: mehr als ${de.z(Z.grossMitarbeiter.wert)} Vollzeitkräfte in den USA, ein Büro in den USA und eine eingereichte US-Steuererklärung des Vorjahres mit mehr als ${de.u(Z.grossUmsatz.wert)} Umsatz aus US-Quellen. Ohne diese Steuererklärung greift die Ausnahme nicht, bei einer neuen Zweigniederlassung also in der Regel noch nicht. Die Regel nennt weitere Ausnahmen, etwa für Banken.`,
    hInhalt: "Gemeldet werden Name, Anschrift in den USA, Gründungsland, der Bundesstaat der ersten Registrierung und die EIN der Gesellschaft (ohne EIN die ausländische Steuernummer), dazu je Person Name, Geburtsdatum, Anschrift, Ausweisnummer und ein Bild des Dokuments.",
    hAenderung: `Ändert sich eine gemeldete Angabe, folgt binnen ${de.w(Z.aenderungTage.wert)} Kalendertagen eine aktualisierte Meldung; ein Fehler wird binnen ${de.w(Z.aenderungTage.wert)} Kalendertagen ab Kenntnis berichtigt.`,
    hStrafe: `Bei vorsätzlichem Verstoß: zivilrechtlich höchstens ${de.u(Z.strafeTag.wert)} je Tag (festgesetzt ab dem ${de.dz(Z.strafeAb.wert)}), strafrechtlich höchstens ${de.u(Z.strafeGeld.wert)}, ${de.w(Z.strafeHaftJahre.wert)} Jahre Haft oder beides. Haften kann neben der Gesellschaft auch, wer den Verstoß verursacht, und jede leitende Führungskraft, auch als US-Person.`,
    hAlt: `Für Registrierungen vor dem ${de.dz(Z.stichtagIfr.wert)} galt einheitlich der ${de.dz(Z.altFrist.wert)}.`,
    hVorbei: `Diese Frist ist abgelaufen. Fehlt die Erstmeldung, ist sie nachzuholen; liegt sie vor, folgen nur noch Aktualisierungen und Berichtigungen, je binnen ${de.w(Z.aenderungTage.wert)} Kalendertagen.`,
    hVor2024: `Für Registrierungen vor dem ${de.dz(Z.antragstellerAb.wert)} meldet die Gesellschaft keine Antragsteller; sie gibt nur an, dass die Registrierung davor lag.`,
    hNurUs: (ohne: boolean) => ohne ? "Nach dem Wortlaut der Regel gibt die Gesellschaft die Erstmeldung mit ihren eigenen Angaben ab; US-Personen trägt sie nicht ein."
      : "Nach dem Wortlaut der Regel gibt die Gesellschaft die Erstmeldung mit ihren eigenen Angaben ab, dazu Antragsteller, die keine US-Personen sind; US-Personen trägt sie nicht ein.",
    hOffenTochter: "US-Tochter (LLC oder Inc.): eine eigene Gesellschaft nach US-Recht, damit von der Meldung befreit.",
    hOffenZweig: "Zweigniederlassung: Die GmbH oder AG selbst wird in einem Bundesstaat registriert und ist damit meldepflichtig.",
    hNy: (alt: boolean) => `New York: jährliche Meldung beim Department of State. Wer mehr als ${de.w(Z.nyFristTage.wert)} Tage zu spät ist, wird dort als „past due“ geführt.${alt ? ` Die Frist ${de.dz(Z.nyAltFrist.wert)} gilt, wenn die Zulassung vor dem ${de.dz(Z.nyAb.wert)} vorlag.` : ""}`,
    hNyKorp: "Die Regel in New York erfasst nur LLCs, nicht Corporations wie eine AG. Ob eine GmbH dort ausnahmsweise als LLC gilt, klärt ein Anwalt in New York.",
    hId: "Eine nicht mehr benötigte FinCEN ID lässt sich derzeit nicht abschalten; FinCEN prüft das. Bis dahin gilt die Pflicht zur Pflege.",
    hStand: (d: string) => `Stand der Regeln: ${d}, laut FinCEN (endgültige Regel vom ${de.dz(Z.regelErlassen.wert)}) und Department of State New York. Eine Einschätzung nach Ihren Angaben, keine Auskunft im Einzelfall; es entscheidet FinCEN.`,
    // Termine
    terminBoi: "BOI Report an FinCEN: Erstmeldung",
    terminBoiText: "Erstmeldung der Gesellschaft über das BOI E-Filing System von FinCEN; FinCEN erhebt dafür keine Gebühr.",
    terminNy: "New York: Meldung der wirtschaftlich Berechtigten",
    terminNyText: `Beneficial Ownership Disclosure oder Attestation of Exemption beim Department of State New York, Gebühr ${de.u(Z.nyGebuehr.wert)}; danach jährlich.`,
  },
  en: {
    lBoi: "BOI report to FinCEN",
    lFrist: "Deadline",
    lInhalt: "What is reported",
    lGebuehr: "FinCEN fee",
    lNy: "New York",
    lId: "FinCEN ID",
    keine: "no report",
    keineUsa: "formed in a US state and therefore exempt",
    keineAusland: "not itself registered in a US state",
    keineAusnahme: "no report while the exemption applies",
    noetig: "report required",
    offen: "depends on the structure",
    pruefen: "please check your details",
    fristKeine: "none",
    fristAusnahme: `${en.w(Z.fristTage.wert)} calendar days after the exemption ceases to apply`,
    fristOffen: `for a branch, ${en.w(Z.fristTage.wert)} calendar days from registration`,
    fristHinweis: (ab: string) => `${en.w(Z.fristTage.wert)} calendar days from ${ab}`,
    fristAltHinweis: `single deadline for registrations before ${en.dz(Z.stichtagIfr.wert)}`,
    inhaltLeer: "—",
    inhaltOhneUs: (ohne: boolean) => ohne ? "Details of the company and of every beneficial owner who is not a US person"
      : "Details of the company, of every beneficial owner who is not a US person and of company applicants who are not US persons",
    inhaltGemischt: (ohne: boolean) => ohne ? "Details of the company and only of beneficial owners who are not US persons; the report does not include US persons"
      : "Details of the company and only of the beneficial owners and company applicants who are not US persons; the report does not include US persons",
    inhaltNurUs: (ohne: boolean) => ohne ? "only the company’s own details; the report does not include US persons"
      : "Details of the company and of company applicants who are not US persons; the report does not include the beneficial owners, as they are US persons",
    inhaltOffen: "for a branch: the company and individuals who are not US persons",
    gebuehr: "none",
    gebuehrHinweis: "Anyone demanding payment in FinCEN’s name is not FinCEN.",
    nyNicht: "not affected",
    nyUsa: "no filing: companies formed in a US state are exempt",
    nyMeldung: (f: string) => `filing by ${f}, fee ${en.u(Z.nyGebuehr.wert)}, then every year`,
    nyKorp: "no filing: the New York rule only covers LLCs",
    nyOffen: "a separate filing if a foreign LLC is authorised in New York",
    idNein: "none — nothing to do",
    idUs: "no further updates needed: US persons are exempt",
    idAusland: `report changes within ${en.w(Z.fincenIdTage.wert)} calendar days`,
    idAuslandHinweis: "for example a new address or a new passport",
    kopf: ["Case", "BOI report", "Deadline"],
    tUsa: "US company (LLC or Inc.), including one also registered in another state",
    tTochter: "US subsidiary of a GmbH or AG",
    tTochterWert: "no report — the subsidiary is a US company",
    tAusland: "Foreign company not registered in any US state",
    tZweig: "Foreign company registered in a US state (branch)",
    tZweigWert: "report to FinCEN",
    tZweigFrist: `${en.w(Z.fristTage.wert)} calendar days from registration`,
    tAusnahme: "Foreign company that meets an exemption, such as “large operating company”",
    tAusnahmeFrist: `${en.w(Z.fristTage.wert)} calendar days after the exemption ceases to apply`,
    strich: "—",
    aUsa: `Based on your details, your company does not file a BOI report. Companies formed in the US have been exempt since ${en.dz(Z.stichtagIfr.wert)}, and permanently so since ${en.dz(Z.regelInKraft.wert)}, even if all owners live abroad.`,
    aAusland: "Based on your details, there is no duty to report. A foreign company only reports once it registers itself in a US state.",
    aAusnahme: `Based on your details, an exemption applies and no report is due. If one of its conditions ceases to apply, a deadline of ${en.w(Z.fristTage.wert)} calendar days begins.`,
    aNurUs: (f: string) => `The company remains a reporting company but does not include its beneficial owners, as they are US persons. Deadline based on your details: ${f}.`,
    aRot: (f: string) => `Based on your details, a BOI report to FinCEN is due. Deadline: ${f}.`,
    aVorbei: (f: string) => `Based on your details, the company is a reporting company. The initial report was due by ${f}.`,
    aOffen: `The structure decides: a US subsidiary does not report. A branch of the GmbH or AG reports within ${en.w(Z.fristTage.wert)} calendar days of registration.`,
    aWiderspruch: "Please check: authorisation in New York is a registration in a US state. If the company is authorised there, select “Yes” for registration.",
    hBetrug: "FinCEN charges no fee for a BOI report and sends no requests for payment. Letters that mention “Form 4022”, “Form 5102” or a sender called “US Business Regulations Dept.” are fraudulent; FinCEN never makes first contact about penalties by email or telephone.",
    hUsa: "Other duties remain: for an LLC with one foreign owner, Form 5472 with Form 1120 to the IRS, the annual report to the state and the registered agent.",
    hZweit: "In state law, “foreign” means formed outside that state. For your LLC, that is another US state; for FinCEN, it remains a company formed in the US.",
    hTochter: "If the GmbH or AG forms its own US subsidiary, that subsidiary is a US company and does not report. If the foreign company registers itself in a state, the deadline begins.",
    hAusnahme: `Large operating company means: more than ${en.z(Z.grossMitarbeiter.wert)} full-time employees in the US, an office in the US and a US tax return filed for the previous year showing more than ${en.u(Z.grossUmsatz.wert)} in US-source revenue. Without that tax return, the exemption does not apply, so a new branch usually does not yet qualify. The rule lists further exemptions, for example for banks.`,
    hInhalt: "The report covers the company’s name, US address, country of formation, the state where it first registered and its EIN (without an EIN, the foreign tax number), and for each individual the name, date of birth, address, identity document number and an image of the document.",
    hAenderung: `If reported information changes, an updated report follows within ${en.w(Z.aenderungTage.wert)} calendar days; an error is corrected within ${en.w(Z.aenderungTage.wert)} calendar days of becoming aware of it.`,
    hStrafe: `If wilful: a civil penalty of at most ${en.u(Z.strafeTag.wert)} a day (as assessed from ${en.dz(Z.strafeAb.wert)}), and criminal penalties of a fine of at most ${en.u(Z.strafeGeld.wert)}, ${en.w(Z.strafeHaftJahre.wert)} years’ imprisonment, or both. Besides the company, liability can extend to anyone who causes the violation and to every senior officer, even one who is a US person.`,
    hAlt: `For registrations before ${en.dz(Z.stichtagIfr.wert)}, the single deadline was ${en.dz(Z.altFrist.wert)}.`,
    hVorbei: `This deadline has passed. If the initial report is missing, it should be filed now; if it was filed, only updates and corrections follow, each within ${en.w(Z.aenderungTage.wert)} calendar days.`,
    hVor2024: `For registrations before ${en.dz(Z.antragstellerAb.wert)}, the company does not report company applicants; it only states that it was registered before that date.`,
    hNurUs: (ohne: boolean) => ohne ? "On the wording of the rule, the company files the initial report with its own details; it does not include US persons."
      : "On the wording of the rule, the company files the initial report with its own details, plus any company applicants who are not US persons; it does not include US persons.",
    hOffenTochter: "US subsidiary (LLC or Inc.): a separate company under US law, and therefore exempt from reporting.",
    hOffenZweig: "Branch: the GmbH or AG itself is registered in a state and therefore becomes a reporting company.",
    hNy: (alt: boolean) => `New York: annual filing with the Department of State. A filing more than ${en.w(Z.nyFristTage.wert)} days late is shown there as “past due”.${alt ? ` The deadline of ${en.dz(Z.nyAltFrist.wert)} applies if authorisation was granted before ${en.dz(Z.nyAb.wert)}.` : ""}`,
    hNyKorp: "The New York rule only covers LLCs, not corporations such as an AG. Whether a GmbH counts as an LLC there is a question for a New York lawyer.",
    hId: "A FinCEN ID that is no longer needed cannot currently be deactivated; FinCEN is looking into this. Until then, the duty to update it applies.",
    hStand: (d: string) => `Rules as at ${d}, according to FinCEN (final rule of ${en.dz(Z.regelErlassen.wert)}) and the New York Department of State. An assessment based on your details, not a ruling on your case; FinCEN decides.`,
    terminBoi: "BOI report to FinCEN: initial report",
    terminBoiText: "Initial report of the company through FinCEN’s BOI E-Filing System; FinCEN charges no fee for it.",
    terminNy: "New York: beneficial ownership disclosure",
    terminNyText: `Beneficial ownership disclosure or attestation of exemption with the New York Department of State, fee ${en.u(Z.nyGebuehr.wert)}; then every year.`,
  },
} as const;

// ── Rechnen ─────────────────────────────────────────────────────────────────
type Fall = "usa" | "ausland-frei" | "ausnahme" | "meldung" | "offen";

function rechne(e: WerkzeugEingabe, sp: WerkzeugSprache): WerkzeugErgebnis {
  const t = T[sp];
  const d = (iso: string) => datumText(iso, sp);
  const g = String(e.gruendung);
  const reg = g === "ausland" && e.registriert === true;
  const ausnahme = reg && e.ausnahme === true;
  const ny = (g === "usa" || g === "ausland") && e["new-york"] === true;
  const widerspruch = g === "ausland" && !reg && ny;
  const ber = String(e.berechtigte);
  const regAm = String(e["registriert-am"]);
  const antrag = String(e["ny-antrag"]);
  const nyLlc = String(e["ny-rechtsform"]) === "llc";
  const fid = String(e["fincen-id"]);
  const fall: Fall = g === "usa" ? "usa" : g === "offen" ? "offen" : !reg ? "ausland-frei" : ausnahme ? "ausnahme" : "meldung";
  const frist = boiFrist(regAm);
  const alt = regAm < isoVon(Z.stichtagIfr.wert);
  const ohneAntrag = regAm < isoVon(Z.antragstellerAb.wert);
  /** Die Frist liegt vor dem Stand: kein Kalender-Termin, dafür der Hinweis zum Nachholen. */
  const vorbei = frist < STAND;
  // New York nur bei stimmigen Angaben einer ausländischen Gesellschaft — die Regel des Staats gilt nur für LLCs.
  const nyAusland = g === "ausland" && ny && !widerspruch;
  const nyF = nyFrist(antrag);
  const nyAlt = antrag < isoVon(Z.nyAb.wert);

  // Zeilen — immer dieselben sechs, in jeder Sprache gleich gebaut.
  const boiZeile = fall === "usa" ? { label: t.lBoi, wert: t.keine, hinweis: t.keineUsa }
    : fall === "ausland-frei" ? { label: t.lBoi, wert: widerspruch ? t.pruefen : t.keine, hinweis: t.keineAusland }
    : fall === "ausnahme" ? { label: t.lBoi, wert: t.keineAusnahme }
    : fall === "meldung" ? { label: t.lBoi, wert: t.noetig }
    : { label: t.lBoi, wert: t.offen };
  const fristZeile = fall === "meldung" ? { label: t.lFrist, wert: d(frist), hinweis: alt ? t.fristAltHinweis : t.fristHinweis(d(regAm)) }
    : fall === "ausnahme" ? { label: t.lFrist, wert: t.fristAusnahme }
    : fall === "offen" ? { label: t.lFrist, wert: t.fristOffen }
    : { label: t.lFrist, wert: t.fristKeine };
  const inhaltWert = fall === "meldung" ? (ber === "nur-us" ? t.inhaltNurUs(ohneAntrag) : ber === "gemischt" ? t.inhaltGemischt(ohneAntrag) : t.inhaltOhneUs(ohneAntrag))
    : fall === "offen" ? t.inhaltOffen : t.inhaltLeer;
  const nyWert = g === "offen" ? t.nyOffen : !ny ? t.nyNicht : g === "usa" ? t.nyUsa : widerspruch ? t.pruefen : nyLlc ? t.nyMeldung(d(nyF)) : t.nyKorp;
  const idZeile = fid === "ja-ausland" ? { label: t.lId, wert: t.idAusland, hinweis: t.idAuslandHinweis }
    : fid === "ja-us" ? { label: t.lId, wert: t.idUs } : { label: t.lId, wert: t.idNein };
  const zeilen: NonNullable<WerkzeugErgebnis["zeilen"]> = [
    boiZeile,
    fristZeile,
    { label: t.lInhalt, wert: inhaltWert },
    { label: t.lGebuehr, wert: t.gebuehr, hinweis: t.gebuehrHinweis },
    { label: t.lNy, wert: nyWert },
    idZeile,
  ];

  // Einschätzung: zuerst widersprüchliche Angaben, dann der Fall. Eine abgelaufene Frist ist gelb: Die Meldung kann
  // längst abgegeben sein.
  const ampel: WerkzeugErgebnis["ampel"] = widerspruch ? { stufe: "gelb", text: t.aWiderspruch }
    : fall === "usa" ? { stufe: "gruen", text: t.aUsa }
    : fall === "ausland-frei" ? { stufe: "gruen", text: t.aAusland }
    : fall === "ausnahme" ? { stufe: "gelb", text: t.aAusnahme }
    : fall === "offen" ? { stufe: "gelb", text: t.aOffen }
    : vorbei ? { stufe: "gelb", text: t.aVorbei(d(frist)) }
    : ber === "nur-us" ? { stufe: "gelb", text: t.aNurUs(d(frist)) }
    : { stufe: "rot", text: t.aRot(d(frist)) };

  // Tabelle: die fünf Fälle, Ihr Fall hervorgehoben (bei „noch offen“ keiner).
  const tabelle: NonNullable<WerkzeugErgebnis["tabelle"]> = {
    kopf: [...t.kopf],
    zeilen: [
      [t.tUsa, t.keine, t.strich],
      [t.tTochter, t.tTochterWert, t.strich],
      [t.tAusland, t.keine, t.strich],
      [t.tZweig, t.tZweigWert, t.tZweigFrist],
      [t.tAusnahme, t.keineAusnahme, t.tAusnahmeFrist],
    ],
  };
  const hervor = fall === "usa" ? 0 : fall === "ausland-frei" ? 2 : fall === "meldung" ? 3 : fall === "ausnahme" ? 4 : undefined;
  if (hervor !== undefined) tabelle.hervor = hervor;

  // Hinweise: Betrugswarnung zuerst, Stand zuletzt — dazwischen, was zum Fall gehört.
  const hinweise: string[] = [t.hBetrug];
  if (fall === "usa") { hinweise.push(t.hUsa); if (e.zweitstaat === true) hinweise.push(t.hZweit); }
  if (fall === "ausland-frei") hinweise.push(t.hTochter);
  if (fall === "ausnahme") hinweise.push(t.hAusnahme);
  if (fall === "meldung") {
    hinweise.push(t.hInhalt, t.hAenderung, t.hStrafe);
    if (ber === "nur-us") hinweise.push(t.hNurUs(ohneAntrag));
    if (ohneAntrag) hinweise.push(t.hVor2024);
    if (alt) hinweise.push(t.hAlt);
    if (vorbei) hinweise.push(t.hVorbei);
  }
  if (fall === "offen") hinweise.push(t.hOffenTochter, t.hOffenZweig);
  if (nyAusland) hinweise.push(nyLlc ? t.hNy(nyAlt) : t.hNyKorp);
  if (fid === "ja-ausland") hinweise.push(t.hId);
  hinweise.push(t.hStand(d(STAND)));

  // Termine: nur Fristen ab dem Stand — die Erstmeldung und, für eine LLC mit Zulassung in New York, die Meldung dort.
  const termine: NonNullable<WerkzeugErgebnis["termine"]> = [];
  if (fall === "meldung" && !vorbei) termine.push({ titel: t.terminBoi, datum: frist, text: t.terminBoiText, schluessel: "boi" });
  if (nyAusland && nyLlc && nyF >= STAND) termine.push({ titel: t.terminNy, datum: nyF, text: t.terminNyText, schluessel: "ny" });

  return { ampel, zeilen, tabelle, hinweise, ...(termine.length ? { termine } : {}) };
}

// ── Das Werkzeug ────────────────────────────────────────────────────────────
const nurAusland = { feld: "gruendung", ist: ["ausland"] };
const nurRegistriert = [nurAusland, { feld: "registriert", ist: [true] }];
const nurNewYork = [nurAusland, { feld: "new-york", ist: [true] }];

export const WERKZEUG = definiereWerkzeug({
  key: "boi-meldung",
  felder: [
    { key: "gruendung", typ: "auswahl", label: { de: "Wo wurde die Gesellschaft gegründet?", en: "Where was the company formed?" },
      hilfe: { de: "Maßgeblich ist das Recht, nach dem die Gesellschaft entstanden ist, nicht Ihr Wohnsitz.", en: "What counts is the law under which the company was formed, not where you live." },
      optionen: [
        { key: "usa", label: { de: "In einem US-Bundesstaat (LLC oder Inc.)", en: "In a US state (LLC or Inc.)" } },
        { key: "ausland", label: { de: "Im Ausland (etwa GmbH oder AG)", en: "Outside the US (such as a GmbH or AG)" } },
        { key: "offen", label: { de: "Noch offen: Tochter oder Zweigniederlassung", en: "Not yet decided: subsidiary or branch" } },
      ] },
    { key: "zweitstaat", typ: "ja-nein", zeigeWenn: { feld: "gruendung", ist: ["usa"] },
      label: { de: "Zusätzlich in einem anderen Bundesstaat registriert (foreign qualification)?", en: "Also registered in another US state (foreign qualification)?" },
      hilfe: { de: "Etwa eine Wyoming-LLC, die sich in Florida als „foreign LLC“ anmeldet.", en: "For example, a Wyoming LLC that registers in Florida as a “foreign LLC”." } },
    { key: "registriert", typ: "ja-nein", zeigeWenn: nurAusland,
      label: { de: "Ist die ausländische Gesellschaft selbst in einem US-Bundesstaat registriert?", en: "Is the foreign company itself registered in a US state?" },
      hilfe: { de: "Ja bei einer Zweigniederlassung: Die GmbH oder AG selbst ist beim Secretary of State eines Bundesstaats angemeldet. Eine eigene US-Tochter zählt hier nicht.", en: "Yes for a branch: the GmbH or AG itself is registered with a state’s secretary of state. A separate US subsidiary does not count here." } },
    { key: "registriert-am", typ: "datum", min: "1900-01-01", max: "2027-12-31", zeigeWenn: nurRegistriert,
      label: { de: "Tag der Registrierung im Bundesstaat", en: "Date of registration in the state" },
      hilfe: { de: "Es zählt der frühere Tag: Zugang der Bestätigung oder erste öffentliche Bekanntmachung, etwa im Register des Bundesstaats.", en: "The earlier date counts: receipt of the confirmation or the first public notice, for example in the state’s register." } },
    { key: "ausnahme", typ: "ja-nein", zeigeWenn: nurRegistriert,
      label: { de: "Erfüllt die Gesellschaft eine Ausnahme der Regel, etwa „large operating company“?", en: "Does the company meet an exemption under the rule, such as “large operating company”?" },
      hilfe: {
        de: `Diese Ausnahme verlangt alle drei Punkte: mehr als ${de.z(Z.grossMitarbeiter.wert)} Vollzeitkräfte in den USA, ein Büro in den USA und eine eingereichte US-Steuererklärung des Vorjahres mit mehr als ${de.u(Z.grossUmsatz.wert)} US-Umsatz. Eine neue Zweigniederlassung erfüllt sie deshalb in der Regel noch nicht.`,
        en: `This exemption requires all three: more than ${en.z(Z.grossMitarbeiter.wert)} full-time employees in the US, an office in the US and a US tax return filed for the previous year showing more than ${en.u(Z.grossUmsatz.wert)} in US revenue. A new branch therefore usually does not yet qualify.`,
      } },
    { key: "berechtigte", typ: "auswahl", zeigeWenn: nurRegistriert,
      label: { de: "Wer ist wirtschaftlich berechtigt?", en: "Who are the beneficial owners?" },
      hilfe: {
        de: `Jede Person mit mindestens ${de.p(Z.anteil.wert)} der Anteile oder maßgeblicher Kontrolle. US-Person ist, wer US-Staatsbürger ist, eine Green Card hat oder durch längeren Aufenthalt den Substantial Presence Test der IRS erfüllt. Ein Visum allein, etwa E-2, macht noch nicht zur US-Person.`,
        en: `Every individual with at least ${en.p(Z.anteil.wert)} of the ownership interests or substantial control. A US person is a US citizen, a Green Card holder or anyone who meets the IRS substantial presence test through time spent in the US. A visa alone, such as an E-2, does not make you a US person.`,
      },
      optionen: [
        { key: "ohne-us", label: { de: "Nur Nicht-US-Personen", en: "Only individuals who are not US persons" } },
        { key: "gemischt", label: { de: "Teils US-Personen, teils nicht", en: "Some US persons, some not" } },
        { key: "nur-us", label: { de: "Nur US-Personen", en: "Only US persons" } },
      ] },
    { key: "new-york", typ: "ja-nein", zeigeWenn: { feld: "gruendung", ist: ["usa", "ausland"] },
      label: { de: "Ist die Gesellschaft in New York zugelassen oder soll sie es werden?", en: "Is the company authorised to do business in New York, or will it be?" },
      hilfe: { de: `New York verlangt seit dem ${de.dz(Z.nyAb.wert)} eine eigene Meldung von LLCs, die nach ausländischem Recht gegründet wurden; Corporations erfasst diese Regel nicht.`, en: `Since ${en.dz(Z.nyAb.wert)}, New York has required its own filing from LLCs formed under the law of a foreign country; the rule does not cover corporations.` } },
    { key: "ny-rechtsform", typ: "auswahl", zeigeWenn: nurNewYork,
      label: { de: "Als was ist die Gesellschaft in New York zugelassen oder soll sie es werden?", en: "In which form is the company authorised in New York, or will it be?" },
      hilfe: { de: "Eine AG wird in New York als Corporation zugelassen, eine GmbH in der Regel ebenso. Als LLC zugelassen wird nur eine ausländische Gesellschaft, die eine LLC ist (foreign limited liability company).", en: "An AG is authorised in New York as a corporation, and a GmbH usually is too. Only a foreign company that is an LLC is authorised as one (foreign limited liability company)." },
      optionen: [
        { key: "corp", label: { de: "Als Corporation (etwa AG oder GmbH)", en: "As a corporation (such as an AG or GmbH)" } },
        { key: "llc", label: { de: "Als LLC nach ausländischem Recht", en: "As an LLC formed under foreign law" } },
      ] },
    { key: "ny-antrag", typ: "datum", min: "1900-01-01", max: "2027-12-31", zeigeWenn: [...nurNewYork, { feld: "ny-rechtsform", ist: ["llc"] }],
      label: { de: "Tag des Antrags auf Zulassung in New York (application for authority)", en: "Date of the application for authority in New York" },
      hilfe: { de: `War die Gesellschaft schon vor dem ${de.dz(Z.nyAb.wert)} zugelassen, gilt der ${de.dz(Z.nyAltFrist.wert)}.`, en: `If the company was already authorised before ${en.dz(Z.nyAb.wert)}, the deadline is ${en.dz(Z.nyAltFrist.wert)}.` } },
    { key: "fincen-id", typ: "auswahl",
      label: { de: "Haben Sie eine FinCEN ID (FinCEN identifier)?", en: "Do you hold a FinCEN ID (FinCEN identifier)?" },
      hilfe: { de: "Eine persönliche Kennnummer bei FinCEN, die manche Gründer für frühere Meldungen beantragt haben.", en: "A personal identifier issued by FinCEN that some founders applied for when filing earlier reports." },
      optionen: [
        { key: "nein", label: { de: "Nein", en: "No" } },
        { key: "ja-ausland", label: { de: "Ja, ich bin keine US-Person", en: "Yes, and I am not a US person" } },
        { key: "ja-us", label: { de: "Ja, ich bin US-Person", en: "Yes, and I am a US person" } },
      ] },
  ],
  // Das Beispiel, das Google liest: die US-LLC eines Gründers aus Deutschland, Österreich oder der Schweiz.
  vorgabe: { gruendung: "usa", zweitstaat: false, registriert: false, "registriert-am": "2026-11-02", ausnahme: false, berechtigte: "ohne-us", "new-york": false, "ny-rechtsform": "corp", "ny-antrag": "2026-11-02", "fincen-id": "nein" },
  // Zusammen erreichen Vorgabe und Beispiele jeden Textzweig von rechne — sonst sähen die Wortwände ihn nie.
  beispiele: [
    // US-LLC mit Zweitregistrierung, in New York zugelassen, ohne FinCEN ID.
    { gruendung: "usa", zweitstaat: true, "new-york": true, "fincen-id": "nein" },
    // US-LLC, Inhaber ist keine US-Person und hat eine FinCEN ID aus einer früheren Meldung.
    { gruendung: "usa", zweitstaat: false, "new-york": false, "fincen-id": "ja-ausland" },
    // GmbH ohne Registrierung in den USA (z. B. mit US-Tochter), Inhaber mit FinCEN ID als US-Person.
    { gruendung: "ausland", registriert: false, "new-york": false, "fincen-id": "ja-us" },
    // Zweigniederlassung, registriert am 02.11.2026, Eigentümer keine US-Personen → Frist 02.12.2026 (rot, Termin).
    { gruendung: "ausland", registriert: true, "registriert-am": "2026-11-02", ausnahme: false, berechtigte: "ohne-us", "new-york": false, "fincen-id": "nein" },
    // Zweigniederlassung mit gemischten Eigentümern, als LLC in New York beantragt (Antrag 01.10.2026 → 31.10.2026,
    // abgelaufen: kein NY-Termin); Erstmeldung 14.11.2026, abgelaufen → gelb, Hinweis zum Nachholen.
    { gruendung: "ausland", registriert: true, "registriert-am": "2026-10-15", ausnahme: false, berechtigte: "gemischt", "new-york": true, "ny-rechtsform": "llc", "ny-antrag": "2026-10-01", "fincen-id": "ja-ausland" },
    // Registrierung vor dem 26.03.2025, nur US-Personen, als LLC in New York vor 2026 zugelassen → 25.04.2025 und
    // 31.12.2026 (NY-Termin).
    { gruendung: "ausland", registriert: true, "registriert-am": "2025-02-10", ausnahme: false, berechtigte: "nur-us", "new-york": true, "ny-rechtsform": "llc", "ny-antrag": "2025-01-20", "fincen-id": "nein" },
    // Grenze: Registrierung genau am 26.03.2025 → 25.04.2025; AG in New York als Corporation → keine Meldung dort.
    { gruendung: "ausland", registriert: true, "registriert-am": "2025-03-26", ausnahme: false, berechtigte: "ohne-us", "new-york": true, "ny-rechtsform": "corp", "ny-antrag": "2026-01-01", "fincen-id": "nein" },
    // Grenze New York: Antrag genau am 01.01.2026 → 31.01.2026; Zweigniederlassung mit Frist nach dem Stand.
    { gruendung: "ausland", registriert: true, "registriert-am": "2026-11-25", ausnahme: false, berechtigte: "nur-us", "new-york": true, "ny-rechtsform": "llc", "ny-antrag": "2026-01-01", "fincen-id": "nein" },
    // Höchstwert: Registrierung am 31.12.2027 → 30.01.2028.
    { gruendung: "ausland", registriert: true, "registriert-am": "2027-12-31", ausnahme: false, berechtigte: "gemischt", "new-york": false, "fincen-id": "ja-us" },
    // Registrierung vor 2024 (alte Zweigniederlassung): keine Antragsteller — je Eigentümer-Fall einmal.
    { gruendung: "ausland", registriert: true, "registriert-am": "2019-05-01", ausnahme: false, berechtigte: "ohne-us", "new-york": false, "fincen-id": "nein" },
    { gruendung: "ausland", registriert: true, "registriert-am": "2023-12-31", ausnahme: false, berechtigte: "gemischt", "new-york": false, "fincen-id": "nein" },
    { gruendung: "ausland", registriert: true, "registriert-am": "1900-01-01", ausnahme: false, berechtigte: "nur-us", "new-york": false, "fincen-id": "nein" },
    // Ausnahme „large operating company“.
    { gruendung: "ausland", registriert: true, "registriert-am": "2026-06-01", ausnahme: true, berechtigte: "ohne-us", "new-york": false, "fincen-id": "nein" },
    // Noch offen: Tochter oder Zweigniederlassung.
    { gruendung: "offen", "fincen-id": "nein" },
    // Widersprüchlich: nicht registriert, aber in New York als LLC zugelassen → keine NY-Frist, kein Termin.
    { gruendung: "ausland", registriert: false, "new-york": true, "ny-rechtsform": "llc", "ny-antrag": "2026-12-15", "fincen-id": "nein" },
    // Fremde Eingabe: alles außerhalb der Grenzen → gesäubert.
    { gruendung: "mars", zweitstaat: "ja", registriert: 1, "registriert-am": "2026-02-30", berechtigte: 7, "new-york": "x", "ny-rechtsform": 5, "ny-antrag": "1899-12-31", "fincen-id": null } as unknown as WerkzeugEingabe,
  ],
  rechne,
  zahlen: Z,
  quellen: [Q.boi, Q.regel, Q.fragen, Q.cfr, Q.faq, Q.strafe, Q.gesetz, Q.betrug, Q.ny],
  // Proben an den amtlichen Texten — der Prüfstand rechnet sie bei jedem Lauf nach.
  proben: [
    { name: "31 CFR 1010.380(a)(1)(i): Registrierung am 02.11.2026 → Frist 02.12.2026 (dreißig Kalendertage)", pruefe: () => (boiFrist("2026-11-02") === "2026-12-02" ? null : boiFrist("2026-11-02")) },
    { name: "31 CFR 1010.380(a)(1)(ii): Registrierung vor dem 26.03.2025 → 25.04.2025", pruefe: () => (boiFrist("2024-07-01") === "2025-04-25" && boiFrist("2025-03-25") === "2025-04-25" ? null : `${boiFrist("2024-07-01")}/${boiFrist("2025-03-25")}`) },
    { name: "Grenze 26.03.2025 → 25.04.2025; Jahreswechsel 31.12.2027 → 30.01.2028", pruefe: () => (boiFrist("2025-03-26") === "2025-04-25" && boiFrist("2027-12-31") === "2028-01-30" ? null : `${boiFrist("2025-03-26")}/${boiFrist("2027-12-31")}`) },
    { name: "NY DOS FAQ Q12: Zulassung vor 2026 → 31.12.2026; Antrag am 01.01.2026 → 31.01.2026; am 01.10.2026 → 31.10.2026", pruefe: () => { const r = [nyFrist("2025-06-30"), nyFrist("2026-01-01"), nyFrist("2026-10-01")].join(); return r === "2026-12-31,2026-01-31,2026-10-31" ? null : r; } },
    {
      name: "fincen.gov/boi: US-Gesellschaft → keine Meldung (grün), auch mit Zweitregistrierung und New York",
      pruefe: () => {
        const a = WERKZEUG.rechne({ gruendung: "usa" }, "de");
        const b = WERKZEUG.rechne({ gruendung: "usa", zweitstaat: true, "new-york": true }, "de");
        return a.ampel?.stufe === "gruen" && b.ampel?.stufe === "gruen" && !a.termine && !b.termine && a.zeilen?.[0].wert === T.de.keine ? null : `${a.ampel?.stufe}/${b.ampel?.stufe}`;
      },
    },
    {
      name: "31 CFR 1010.380(c)(1)(ii): registrierte ausländische Gesellschaft ohne Ausnahme → rot, Termin am Fristende",
      pruefe: () => {
        const r = WERKZEUG.rechne({ gruendung: "ausland", registriert: true, "registriert-am": "2026-11-02", berechtigte: "ohne-us" }, "en");
        return r.ampel?.stufe === "rot" && r.termine?.[0]?.datum === "2026-12-02" && r.termine[0].schluessel === "boi" ? null : `${r.ampel?.stufe} ${r.termine?.[0]?.datum}`;
      },
    },
    {
      name: "Frist vor dem Stand (Registrierung 01.06.2026 → 01.07.2026) → gelb, kein Termin, Hinweis zum Nachholen",
      pruefe: () => {
        const r = WERKZEUG.rechne({ gruendung: "ausland", registriert: true, "registriert-am": "2026-06-01", berechtigte: "ohne-us" }, "de");
        return r.ampel?.stufe === "gelb" && !r.termine && (r.hinweise ?? []).includes(T.de.hVorbei) ? null : `${r.ampel?.stufe} ${r.termine?.length ?? 0}`;
      },
    },
    {
      name: "31 CFR 1010.380(b)(1)(ii), (b)(5): nur US-Personen als Berechtigte → Antragsteller, die keine US-Personen sind, bleiben in der Meldung",
      pruefe: () => {
        const r = WERKZEUG.rechne({ gruendung: "ausland", registriert: true, "registriert-am": "2026-11-20", berechtigte: "nur-us" }, "de");
        return r.zeilen?.[2]?.wert === T.de.inhaltNurUs(false) && r.ampel?.stufe === "gelb" ? null : r.zeilen?.[2]?.wert ?? "Zeile fehlt";
      },
    },
    {
      name: "31 CFR 1010.380(b)(2)(iv): Registrierung vor dem 01.01.2024 → keine Antragsteller, Frist 25.04.2025",
      pruefe: () => {
        const r = WERKZEUG.rechne({ gruendung: "ausland", registriert: true, "registriert-am": "2019-05-01", berechtigte: "ohne-us" }, "de");
        return r.zeilen?.[2]?.wert === T.de.inhaltOhneUs(true) && r.zeilen?.[1]?.wert === datumText("2025-04-25", "de") && (r.hinweise ?? []).includes(T.de.hVor2024) ? null : `${r.zeilen?.[1]?.wert} | ${r.zeilen?.[2]?.wert}`;
      },
    },
    {
      name: "NY LLC Law § 1106(b): AG als Corporation in New York zugelassen → keine Meldung dort, kein NY-Termin",
      pruefe: () => {
        const r = WERKZEUG.rechne({ gruendung: "ausland", registriert: true, "registriert-am": "2026-11-20", berechtigte: "ohne-us", "new-york": true, "ny-rechtsform": "corp", "ny-antrag": "2026-11-20" }, "de");
        const nyTermin = (r.termine ?? []).some((x) => x.schluessel === "ny");
        return r.zeilen?.[4]?.wert === T.de.nyKorp && !nyTermin && (r.hinweise ?? []).includes(T.de.hNyKorp) ? null : `${r.zeilen?.[4]?.wert} / NY-Termin ${nyTermin}`;
      },
    },
    {
      name: "NY DOS FAQ Q12: LLC nach ausländischem Recht, Antrag 20.11.2026 → Meldung bis 20.12.2026 mit Termin; widersprüchliche Angaben → kein Termin",
      pruefe: () => {
        const a = WERKZEUG.rechne({ gruendung: "ausland", registriert: true, "registriert-am": "2026-11-20", berechtigte: "ohne-us", "new-york": true, "ny-rechtsform": "llc", "ny-antrag": "2026-11-20" }, "de");
        const b = WERKZEUG.rechne({ gruendung: "ausland", registriert: false, "new-york": true, "ny-rechtsform": "llc", "ny-antrag": "2026-11-20" }, "de");
        const ok = (a.termine ?? []).some((x) => x.schluessel === "ny" && x.datum === "2026-12-20") && !b.termine && b.zeilen?.[4]?.wert === T.de.pruefen;
        return ok ? null : `${JSON.stringify(a.termine)} / ${b.zeilen?.[4]?.wert}`;
      },
    },
    {
      name: "Ausnahme greift → gelb, keine Frist als Datum, kein Termin",
      pruefe: () => { const r = WERKZEUG.rechne({ gruendung: "ausland", registriert: true, ausnahme: true }, "de"); return r.ampel?.stufe === "gelb" && !r.termine ? null : `${r.ampel?.stufe}`; },
    },
    {
      name: "31 CFR 1010.821: 606 $ je Tag; 31 U.S.C. 5336(h)(3)(A)(ii): 10.000 $ — im Hinweis wie in Z",
      pruefe: () => {
        const r = WERKZEUG.rechne({ gruendung: "ausland", registriert: true, "registriert-am": "2026-11-02" }, "de");
        const h = (r.hinweise ?? []).find((x) => x.startsWith("Bei vorsätzlichem")) ?? "";
        return h.includes("606 $") && h.includes("10.000 $") ? null : h || "Hinweis fehlt";
      },
    },
  ],
});
