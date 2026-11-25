// ═══════════════════════════════════════════════════════════════════════════
// WERKZEUG: ESTA, B-1 ODER ARBEITSVISUM? DER PRÜFER FÜR GESCHÄFTSREISEN IN DIE USA (25.11.2026, E-530, FG · 60)
// Seite: /business/wissen/esta-geschaeftsreise-usa · /en/business/knowledge/esta-business-travel-usa.
// Anleitung: ./kern.ts (Kopf), Muster: ./delaware-franchise-tax.ts.
//
// Was es prüft:
//   · Tätigkeiten ankreuzen → je Tätigkeit „üblicherweise Geschäftsbesuch (ESTA oder B-1)“, „Sonderfall: vorab klären“
//     oder „Arbeitsvisum nötig, etwa E-2 oder L-1“, jeweils mit amtlicher Fundstelle (9 FAM 402.2, 22 CFR 41.31).
//   · Dazu der Reiseweg: Pass eines Teilnehmerlandes, mehr als neunzig Tage, ausgeschlossene Länder → ESTA oder B-1-Visum,
//     die amtliche Gebühr, die Höchstdauer und wer entscheidet.
//   · Wer schon eine ESTA hat: rechnerisches Ende (zwei Jahre ab Genehmigung oder Ablauf des Reisepasses, das frühere),
//     Gültigkeit am Einreisetag, Termin als Kalender-Datei.
//   · Immer: Warnung vor Vermittlerseiten mit Aufschlag, keine Zusage (CBP entscheidet an der Grenze, das Konsulat über
//     ein Visum).
//
// Geprüft am 25.11.2026 an den amtlichen Texten:
//   · esta.cbp.dhs.gov/faq (Texte der FAQ, aus der amtlichen Seite gelesen): Gebühr von 40,27 $ auf 40,62 $ erhöht,
//     Umstellung „scheduled to be effective on October 16, 2026“; 10,62 $ Bearbeitung für jeden Antrag, bei Genehmigung
//     30 $ dazu (17 $ travel promotion fee + 13 $ General Fund fee, One Big Beautiful Bill Act, PL 119-21); bei Ablehnung
//     nur 10,62 $; Zahlung per Kredit- oder Debitkarte oder PayPal; gültig zwei Jahre ab Genehmigung oder bis zum Ablauf
//     des Reisepasses, das frühere; neuer Pass, neuer Name, neue Staatsangehörigkeit oder geänderte Antworten → neue
//     ESTA; „If your ESTA expires while in the U.S. it will not affect your departure“; Genehmigung ist keine Zusage der
//     Einreise (CBP-Beamter entscheidet); Visa Waiver Program „for business or pleasure, for stays of 90 days or less“;
//     keine Verlängerung, kein Wechsel des Status, kein Rechtsmittel; Vermittlerseiten verlangen Aufschläge, „CBP cannot
//     refund the money you paid to a third party website“; Ausfüllen im Schnitt 23 Minuten; DHS rät, den Antrag zu
//     stellen, sobald die Reise geplant ist; Kuba seit 12.01.2021.
//   · cbp.gov/travel/international-visitors/esta (Last Modified Nov 19, 2026): e-Passport, Genehmigung ≠ Einreise,
//     Antrag möglichst vor dem Kauf der Flugtickets, Antrag auf esta.cbp.dhs.gov.
//   · cbp.gov … terrorist-travel-prevention-act-faq (Last Modified Nov 23, 2026): Iran, Irak, Sudan, Syrien, Libyen,
//     Somalia, Jemen, Nordkorea ab 01.03.2011; Kuba ab 12.01.2021; Doppelstaatler Iran, Irak, Sudan, Syrien, Nordkorea,
//     Kuba; Ausnahmen (Militärdienst, Regierungsdienst eines Teilnehmerlandes) nicht für Nordkorea, Kuba und Doppelstaatler.
//   · dhs.gov/visa-waiver-program (Last Updated 10/28/2026): 42 Teilnehmerländer, darunter Deutschland, Österreich, Schweiz.
//   · 9 FAM 402.2 (CT:VISA-2193, 19.03.2026): 402.2-5(A) keine Arbeit, Matter of Hira (Arbeit im Wesentlichen außerhalb
//     der USA); (B)(1)–(6) Geschäfte ohne Erwerbstätigkeit, Verträge verhandeln, Gespräche mit Geschäftspartnern,
//     Rechtsstreit, Konferenzen und Messen, eigenständige Recherche; (C)(3) Board of Directors einer US-Corporation;
//     (C)(7) Investor: kein Ausschluss vom B-Visum, aber „precluded from performing productive labor or from actively
//     participating in the management of the business“; (E)(1) Montage, Wartung, Reparatur gekaufter Anlagen nur mit
//     Kaufvertrag, Fachwissen, ohne US-Vergütung, nie Bauarbeiten; (E)(7)(2) Mitarbeiter ausländischer Aussteller
//     „ordinarily are classified B-1“; (F)(1) kein Gehalt aus US-Quelle, nur Kostenersatz.
//   · 9 FAM 402.9 (CT:VISA-2190, 17.02.2026), 402.9-10: Deutschland, Österreich, Schweiz je E-1 und E-2.
//   · 22 CFR 41.31(b)(1): „does not include local employment or labor for hire“; Bauarbeiten = örtliche Beschäftigung.
//   · 8 U.S.C. § 1187(a)(1): Einreise als Besucher im Sinne von § 1101(a)(15)(B), höchstens 90 Tage; (b) Verzicht auf
//     Rechtsmittel. 8 CFR 214.2(b)(1): B-1/B-2 höchstens ein Jahr, Verlängerung je höchstens sechs Monate.
//   · 22 CFR 22.1 Nr. 21(a) 185 $ (B), Nr. 21(c) 315 $ (E), Nr. 23 Ausstellungsgebühr nach Gegenseitigkeit.
//   · 22 CFR 41.102(a): Gespräch beim Konsulat für Antragsteller von 14 bis 79 Jahren, Ausnahmen nach (b)–(d).
//   · USCIS E-2 (08/20/2026): höchstens zwei Jahre je Zulassung, Verlängerungen ohne Obergrenze der Zahl.
//   · USCIS L-1A (08/31/2026): verbundenes Unternehmen, ein Jahr ununterbrochen im Ausland binnen drei Jahren, Führungs-
//     oder Managementaufgabe; neues Büro höchstens ein Jahr zu Beginn; höchstens sieben Jahre; Form I-129 durch den Arbeitgeber.
//   · State Department, Fact Sheet B-1: „Admission with Electronic System for Travel Authorization (ESTA) approval allows for
//     the same activities as contemplated for a B-1 visa holder admitted in that status.“ (Die Seite blockt automatische
//     Abrufe; der Satz ist über den Suchauszug der amtlichen Seite belegt — Grundlage im Gesetz: 8 U.S.C. § 1187(a)(1).)
//   · 8 CFR 217.3(b): Nach einem Abstecher nach Kanada, Mexiko oder auf eine nahe Insel lässt CBP nur „for the balance of
//     his or her original Visa Waiver Program admission period“ wieder ein (die neunzig Tage beginnen nicht neu).
//   · usa.gov/visa-waiver-esta (10.04.2026): Reisepass mindestens für die Dauer des Aufenthalts gültig („for the length
//     of their stay“, sonst sechs Monate über die Ausreise hinaus); die ESTA endet mit dem Pass (FAQ).
//   · ESTA-FAQ (Brunei): seit 06.07.2023 nur ein Jahr Gültigkeit → Option „anderes Teilnehmerland (außer Brunei)“;
//     Kanadier brauchen keine ESTA → Option „anderes Land (nicht Kanada)“; geänderte Ja-Nein-Antworten → neue ESTA,
//     bei Kuba „the ESTA will be revoked“ → mit ausgeschlossenem Land rechnet der Prüfer keine vorhandene ESTA.
//   · 8 U.S.C. § 1806 (Pub. L. 119-21, § 100007): „Visa integrity fee“ bei Ausstellung jedes Nichteinwanderer-Visums;
//     genannt nur als mögliche weitere Gebühr ohne Betrag und ohne Aussage zur Erhebung (die ESTA ist kein Visum).
// NICHT übernommen (nicht amtlich belegt): Betrag und Erhebung der „Visa Integrity Fee“, Pflicht zu Social-Media-Angaben
// (bislang nur ein Vorschlag von CBP; die FAQ nennt die Frage freiwillig), Vorlauf in Stunden, Bearbeitungsdauer, Gebühren
// für den L-1-Antrag, eine Regel zur Arbeit am Laptop (das Handbuch nennt den Fall nicht).
// Jede Zahl steht EINMAL in Z — auch die Texte formatieren sie von dort. Daten als Zahl JJJJMMTT (isoVon).
// Wortwand: Fristen und Dauern als Zahlwort (estaWort), kein „bis zu/up to“ („höchstens/at most“), kein „sofort“, kein
// „kostenlos/free“, kein „guarantee“, keine Paragraphen-Nummer mit drei Stellen nach dem Punkt (DE/EN-Vergleich).
// ═══════════════════════════════════════════════════════════════════════════
import {
  definiereWerkzeug, datumText, tagePlus, usdText, zahlText,
  type WerkzeugErgebnis, type WerkzeugEingabe, type WerkzeugSprache, type Zweisprachig,
} from "./kern";

/** Tag der Prüfung an den amtlichen Texten. */
const STAND = "2026-11-25";

const Q = {
  estaFaq: { titel: "U.S. Customs and Border Protection — Official ESTA Application Website, Frequently Asked Questions", url: "https://esta.cbp.dhs.gov/faq" },
  esta: { titel: "U.S. Customs and Border Protection — Electronic System for Travel Authorization (ESTA)", url: "https://www.cbp.gov/travel/international-visitors/esta" },
  vwp: { titel: "U.S. Department of Homeland Security — Visa Waiver Program", url: "https://www.dhs.gov/visa-waiver-program" },
  vwpSperre: { titel: "U.S. Customs and Border Protection — Visa Waiver Program Improvement and Terrorist Travel Prevention Act FAQ", url: "https://www.cbp.gov/travel/international-visitors/visa-waiver-program/visa-waiver-program-improvement-and-terrorist-travel-prevention-act-faq" },
  famB: { titel: "U.S. Department of State — 9 FAM 402.2, Tourists and Business Visitors (B Visas)", url: "https://fam.state.gov/fam/09FAM/09FAM040202.html" },
  faktenblatt: { titel: "U.S. Department of State — Fact Sheet: U.S. Business Visas (B-1) and Allowable Uses", url: "https://travel.state.gov/content/travel/en/us-visas/business/b-1-fact-sheet.html" },
  cfr4131: { titel: "22 CFR 41.31 — Temporary visitors for business or pleasure", url: "https://www.law.cornell.edu/cfr/text/22/41.31" },
  usc1187: { titel: "8 U.S. Code § 1187 — Visa waiver program for certain visitors", url: "https://www.law.cornell.edu/uscode/text/8/1187" },
  cfr2173: { titel: "8 CFR 217.3 — Maintenance of status (readmission after a side trip to contiguous territory or adjacent islands)", url: "https://www.law.cornell.edu/cfr/text/8/217.3" },
  usaGov: { titel: "USA.gov — Visa Waiver Program and ESTA (passport validity)", url: "https://www.usa.gov/visa-waiver-esta" },
  cfr2142: { titel: "8 CFR 214.2 — Special requirements for admission, extension, and maintenance of status", url: "https://www.law.cornell.edu/cfr/text/8/214.2" },
  cfr221: { titel: "22 CFR 22.1 — Schedule of fees for consular services", url: "https://www.law.cornell.edu/cfr/text/22/22.1" },
  usc1806: { titel: "8 U.S. Code § 1806 — Visa integrity fee (Pub. L. 119-21)", url: "https://uscode.house.gov/us/usc/t8/s1806/" },
  cfr41102: { titel: "22 CFR 41.102 — Personal appearance and interview of nonimmigrant visa applicants", url: "https://www.law.cornell.edu/cfr/text/22/41.102" },
  famE: { titel: "U.S. Department of State — 9 FAM 402.9, Treaty Traders and Investors (E Visas)", url: "https://fam.state.gov/fam/09FAM/09FAM040209.html" },
  uscisE2: { titel: "USCIS — E-2 Treaty Investors", url: "https://www.uscis.gov/working-in-the-united-states/temporary-workers/e-2-treaty-investors" },
  uscisL1: { titel: "USCIS — L-1A Intracompany Transferee Executive or Manager", url: "https://www.uscis.gov/working-in-the-united-states/temporary-workers/l-1a-intracompany-transferee-executive-or-manager" },
} as const;

/** Die Zahlen Dritter — jede mit Quelle und Stand. Daten als JJJJMMTT. */
const Z = {
  // ESTA-Gebühr (esta.cbp.dhs.gov/faq, Abschnitte „ESTA Fee Increase“ und „Fees and Payment Options“)
  gebuehr: { wert: 40.62, quelle: Q.estaFaq.url, stand: STAND },
  gebuehrAlt: { wert: 40.27, quelle: Q.estaFaq.url, stand: STAND },
  gebuehrSeit: { wert: 20261016, quelle: Q.estaFaq.url, stand: STAND },
  bearbeitung: { wert: 10.62, quelle: Q.estaFaq.url, stand: STAND },
  genehmigung: { wert: 30, quelle: Q.estaFaq.url, stand: STAND },
  reiseFoerderung: { wert: 17, quelle: Q.estaFaq.url, stand: STAND },
  staatsFonds: { wert: 13, quelle: Q.estaFaq.url, stand: STAND },
  ausfuellMinuten: { wert: 23, quelle: Q.estaFaq.url, stand: STAND },
  // Gültigkeit und Aufenthalt (esta.cbp.dhs.gov/faq; 8 U.S.C. § 1187(a)(1))
  gueltigJahre: { wert: 2, quelle: Q.estaFaq.url, stand: STAND },
  hoechstTage: { wert: 90, quelle: Q.usc1187.url, stand: STAND },
  // Teilnehmerländer (dhs.gov) und ausgeschlossene Reisen (CBP, Terrorist Travel Prevention Act FAQ)
  vwpLaender: { wert: 42, quelle: Q.vwp.url, stand: STAND },
  sperreAb: { wert: 20110301, quelle: Q.vwpSperre.url, stand: STAND },
  kubaAb: { wert: 20210112, quelle: Q.vwpSperre.url, stand: STAND },
  // Fassung des Handbuchs 9 FAM 402.2 (CT:VISA-2193), nur auf der Seite genannt
  famFassung: { wert: 20260319, quelle: Q.famB.url, stand: STAND },
  // Visa (22 CFR 22.1; 8 CFR 214.2(b)(1); 22 CFR 41.102)
  b1Gebuehr: { wert: 185, quelle: Q.cfr221.url, stand: STAND },
  e2Gebuehr: { wert: 315, quelle: Q.cfr221.url, stand: STAND },
  b1HoechstJahre: { wert: 1, quelle: Q.cfr2142.url, stand: STAND },
  b1VerlaengerungMonate: { wert: 6, quelle: Q.cfr2142.url, stand: STAND },
  gespraechAb: { wert: 14, quelle: Q.cfr41102.url, stand: STAND },
  gespraechBis: { wert: 79, quelle: Q.cfr41102.url, stand: STAND },
  // E-2 und L-1A (USCIS)
  e2Jahre: { wert: 2, quelle: Q.uscisE2.url, stand: STAND },
  l1VorJahre: { wert: 3, quelle: Q.uscisL1.url, stand: STAND },
  l1BeschaeftigtJahre: { wert: 1, quelle: Q.uscisL1.url, stand: STAND },
  l1NeuJahre: { wert: 1, quelle: Q.uscisL1.url, stand: STAND },
  l1HoechstJahre: { wert: 7, quelle: Q.uscisL1.url, stand: STAND },
} as const;

/** Für die Seiten (DE und EN): dieselben Zahlen und Quellen wie im Werkzeug — nie getippt. */
export { Z as ESTA_ZAHLEN, Q as ESTA_QUELLEN };

/** 20261016 → "2026-10-16". */
export const isoVon = (n: number): string => { const s = String(n); return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`; };

/** Zahlwörter für Fristen und Dauern (keine Ziffer vor Tagen, Wochen oder Monaten — Sprachleitfaden E-510). */
const ZAHLWORT: Record<number, Record<WerkzeugSprache, string>> = {
  1: { de: "ein", en: "one" }, 2: { de: "zwei", en: "two" }, 3: { de: "drei", en: "three" }, 6: { de: "sechs", en: "six" },
  7: { de: "sieben", en: "seven" }, 23: { de: "dreiundzwanzig", en: "twenty-three" }, 90: { de: "neunzig", en: "ninety" },
};
/** Eine Zahl als Wort (für die Seiten exportiert): 90 → „neunzig“ / „ninety“. */
export const estaWort = (n: number, sp: WerkzeugSprache): string => ZAHLWORT[n]?.[sp] ?? zahlText(n, sp);

// ── Die Rechnung (rein, auch einzeln geprüft) ────────────────────────────────
const zwei = (n: number) => String(n).padStart(2, "0");
/** n Jahre auf ein ISO-Datum; der 29. Februar wird im Nicht-Schaltjahr zum 28. Februar. */
export function plusJahre(iso: string, n: number): string {
  const [j, m, t] = iso.split("-").map(Number);
  const letzter = new Date(Date.UTC(j + n, m, 0)).getUTCDate();
  return `${j + n}-${zwei(m)}-${zwei(Math.min(t, letzter))}`;
}
/** Rechnerisches Ende einer ESTA: zwei Jahre ab Genehmigung oder Ablauf des Reisepasses — das frühere. */
export function estaEnde(genehmigt: string, passBis: string): { datum: string; grund: "jahre" | "pass" } {
  const jahre = plusJahre(genehmigt, Z.gueltigJahre.wert);
  return passBis < jahre ? { datum: passBis, grund: "pass" } : { datum: jahre, grund: "jahre" };
}
type Zustand = "gueltig" | "letzter-tag" | "abgelaufen" | "pass-abgelaufen" | "vor-genehmigung" | "pass-vorher";
/** Gilt die ESTA am Einreisetag? Widersprüchliche Daten zuerst. */
export function estaZustand(genehmigt: string, passBis: string, einreise: string): Zustand {
  if (passBis < genehmigt) return "pass-vorher";
  if (einreise < genehmigt) return "vor-genehmigung";
  const ende = estaEnde(genehmigt, passBis);
  if (einreise > ende.datum) return ende.grund === "pass" ? "pass-abgelaufen" : "abgelaufen";
  return einreise === ende.datum ? "letzter-tag" : "gueltig";
}

// ── Die Tätigkeiten: Einordnung und Fundstelle ──────────────────────────────
type Art = "besuch" | "sonderfall" | "arbeit";
interface Taetigkeit { key: string; art: Art; fundstelle: string; label: Zweisprachig; hinweis?: Zweisprachig }
const TAETIGKEITEN: readonly Taetigkeit[] = [
  { key: "meetings", art: "besuch", fundstelle: "9 FAM 402.2-5(B)(3)",
    label: { de: "Gespräche mit Geschäftspartnern, Kunden oder Lieferanten", en: "Meetings with business partners, customers or suppliers" } },
  { key: "verhandeln", art: "besuch", fundstelle: "9 FAM 402.2-5(B)(1) und (B)(2)",
    label: { de: "Verträge verhandeln und abschließen", en: "Negotiating and concluding contracts" } },
  { key: "messe", art: "besuch", fundstelle: "9 FAM 402.2-5(B)(5)",
    label: { de: "Messe, Konferenz oder Seminar besuchen", en: "Attending a trade fair, conference or seminar" } },
  { key: "board", art: "besuch", fundstelle: "9 FAM 402.2-5(C)(3)",
    label: { de: "Sitzung des Board of Directors Ihrer US-Corporation", en: "Board of directors meeting of your US corporation" },
    hinweis: {
      de: "Board of Directors: Die Fundstelle nennt Mitglieder des Board of Directors einer US-Corporation, die zu einer Sitzung oder für Aufgaben aus diesem Amt einreisen.",
      en: "Board of directors: the provision covers members of the board of directors of a US corporation who travel to attend a meeting or to perform duties arising from that position.",
    } },
  { key: "vorbereiten", art: "besuch", fundstelle: "9 FAM 402.2-5(C)(7)",
    label: { de: "Gründung oder Investition vorbereiten: Standorte ansehen, Termine bei Anwalt, Steuerberater, Vermieter oder Bank", en: "Preparing a formation or investment: viewing sites, meetings with lawyers, accountants, landlords or banks" },
    hinweis: {
      de: "Investition vorbereiten: Wer eine Investition sucht oder vorbereitet, auch für ein späteres E-2-Visum, darf im B-Status weder produktiv arbeiten noch die Gesellschaft aktiv leiten.",
      en: "Preparing an investment: if you are seeking or preparing an investment, including for a later E-2 visa, you may neither perform productive work nor actively manage the company while in B status.",
    } },
  { key: "recherche", art: "besuch", fundstelle: "9 FAM 402.2-5(B)(6)",
    label: { de: "Eigenständige Recherche, etwa zum Markt", en: "Independent research, for example into the market" } },
  { key: "messestand", art: "sonderfall", fundstelle: "9 FAM 402.2-5(E)(7)",
    label: { de: "Am Messestand Ihres Unternehmens mitarbeiten (Sitz außerhalb der USA)", en: "Staffing your company’s stand at a trade fair (company based outside the US)" },
    hinweis: {
      de: "Messestand: Mitarbeiter ausländischer Aussteller auf internationalen Messen ordnet das Handbuch in der Regel dem B-1 zu. Ob dafür die ESTA genügt, entscheidet CBP an der Grenze; klären Sie Ihren Fall vor der Reise.",
      en: "Trade fair stand: the manual ordinarily classifies employees of foreign exhibitors at international fairs as B-1. Whether ESTA is enough for this is decided by CBP at the border; clarify your case before you travel.",
    } },
  { key: "montage", art: "sonderfall", fundstelle: "9 FAM 402.2-5(E)(1)",
    label: { de: "Eine im Ausland erworbene Anlage montieren, warten oder reparieren oder US-Personal daran schulen", en: "Installing, servicing or repairing equipment purchased from abroad, or training US staff on it" },
    hinweis: {
      de: "Montage und Service: nur, wenn der Kaufvertrag diese Leistung vom Verkäufer verlangt, Sie unverzichtbares Fachwissen haben und keine Vergütung aus den USA erhalten. Bauarbeiten, auf der Baustelle oder im Werk, sind ausgeschlossen.",
      en: "Installation and servicing: only if the contract of sale requires the seller to provide this service, you hold unique knowledge essential to the task and you receive no remuneration from a US source. Building or construction work, on site or in the plant, is excluded.",
    } },
  { key: "fernarbeit", art: "sonderfall", fundstelle: "keine ausdrückliche Regel; 9 FAM 402.2-5(A)",
    label: { de: "Während der Reise weiter für Ihr Unternehmen zu Hause arbeiten (E-Mails, laufende Aufgaben)", en: "Continuing to work for your company at home during the trip (emails, ongoing tasks)" },
    hinweis: {
      de: "Arbeit am Laptop: Das Handbuch nennt diesen Fall nicht ausdrücklich. Es begründet die meisten erlaubten Fälle damit, dass sie zu einer Arbeit gehören, die im Wesentlichen außerhalb der USA geleistet wird (Matter of Hira); eine ausdrückliche Erlaubnis für Arbeit am Laptop folgt daraus nicht. Der Zweck Ihrer Reise muss ein Geschäftsbesuch oder Urlaub bleiben.",
      en: "Working on a laptop: the manual does not address this case expressly. It explains most permitted cases by the fact that they are incidental to work principally performed outside the US (Matter of Hira); no express permission for laptop work follows from this. The purpose of your trip must remain a business visit or a holiday.",
    } },
  { key: "fuehren", art: "arbeit", fundstelle: "9 FAM 402.2-5(C)(7)",
    label: { de: "Ihre US-Gesellschaft vor Ort leiten und im Tagesgeschäft mitarbeiten", en: "Running your US company on site and working in its day-to-day business" },
    hinweis: {
      de: "Leitung vor Ort: Die aktive Leitung und die Mitarbeit im Tagesgeschäft Ihrer US-Gesellschaft sind im B-Status ausgeschlossen. Für Investoren aus Vertragsstaaten kommt das E-2-Visum in Betracht, für Führungskräfte Ihres Unternehmens im Ausland das L-1-Visum.",
      en: "Managing on site: actively managing your US company and working in its day-to-day business are excluded in B status. Investors from treaty countries may consider the E-2 visa; executives and managers of your company abroad may consider the L-1 visa.",
    } },
  { key: "projekt", art: "arbeit", fundstelle: "22 CFR 41.31(b)(1)",
    label: { de: "Für Kunden in den USA vor Ort Leistungen erbringen, etwa Projekt- oder Bauarbeiten", en: "Delivering services on site for customers in the US, such as project or construction work" },
    hinweis: {
      de: "Leistungen vor Ort: Örtliche Beschäftigung und Arbeit gegen Lohn gehören nicht zum Geschäftsbesuch. Bauarbeiten gelten stets als örtliche Beschäftigung.",
      en: "Services on site: local employment and labour for hire are not part of a business visit. Building or construction work always counts as local employment.",
    } },
  { key: "gehalt", art: "arbeit", fundstelle: "9 FAM 402.2-5(F)(1)",
    label: { de: "Gehalt oder Honorar aus den USA für die Arbeit vor Ort, auch von Ihrer eigenen US-Gesellschaft", en: "Salary or fees from a US source for work on site, including from your own US company" },
    hinweis: {
      de: "Vergütung: Im B-1-Status ist kein Gehalt aus einer US-Quelle erlaubt, auch nicht von Ihrer eigenen US-Gesellschaft. Erstattet werden dürfen angemessene Kosten für Reise, Unterkunft und Verpflegung.",
      en: "Pay: no salary from a US source is permitted in B-1 status, not even from your own US company. Reasonable costs of travel, accommodation and meals may be reimbursed.",
    } },
];

// ── Die Wörter (jede Zahl aus Z) ────────────────────────────────────────────
const fmt = (sp: WerkzeugSprache) => ({
  u: (n: number) => usdText(n, sp), z: (n: number) => zahlText(n, sp), d: (iso: string) => datumText(iso, sp),
  dz: (n: number) => datumText(isoVon(n), sp), w: (n: number) => estaWort(n, sp),
});
const de = fmt("de");
const en = fmt("en");

const T = {
  de: {
    einordnung: { besuch: "üblicherweise Geschäftsbesuch (ESTA oder B-1)", sonderfall: "Sonderfall: vor der Reise klären", arbeit: "Arbeitsvisum nötig, etwa E-2 oder L-1" },
    kopf: ["Tätigkeit", "Einordnung", "Fundstelle"],
    lEinordnung: "Einordnung nach Ihren Angaben",
    wEinordnung: { keine: "noch keine Tätigkeit gewählt", besuch: "üblicherweise Geschäftsbesuch", sonderfall: "Sonderfall: vor der Reise klären", arbeit: "Arbeitsvisum nötig" },
    lWeg: "Reiseweg",
    wWeg: {
      offen: "noch offen",
      esta: "ESTA im Visa Waiver Program; ein B-1-Visum ist ebenso möglich",
      sonderfall: "ESTA oder B-1-Visum, je nach Fall: Mit dem B-1-Visum entscheidet das Konsulat schon vor der Reise",
      "sonderfall-visum": "Visum beim US-Konsulat, etwa B-1; welches passt, klären Sie vorab",
      b1: "B-1-Visum beim US-Konsulat",
      arbeit: "Arbeitsvisum, etwa E-2 (Investor aus einem Vertragsstaat) oder L-1 (Versetzung innerhalb Ihres Unternehmens)",
    },
    lGebuehr: "Amtliche Gebühr",
    wGebuehr: {
      esta: `${de.u(Z.gebuehr.wert)} für die ESTA`,
      b1: `${de.u(Z.b1Gebuehr.wert)} Antragsgebühr für das B-1-Visum`,
      arbeit: `${de.u(Z.e2Gebuehr.wert)} Antragsgebühr für das E-2-Visum`,
    },
    hGebuehr: {
      esta: `${de.u(Z.bearbeitung.wert)} für die Bearbeitung, bei Genehmigung ${de.u(Z.genehmigung.wert)} dazu; nur auf esta.cbp.dhs.gov`,
      b1: "bei Ausstellung des Visums können weitere Gebühren hinzukommen, auch die „Visa Integrity Fee“ nach PL 119-21; maßgeblich ist die Gebührenseite des Konsulats (22 CFR 22.1)",
      arbeit: "bei Ausstellung des Visums können weitere Gebühren hinzukommen; beim L-1 stellt zuerst Ihr Arbeitgeber den Antrag bei USCIS (Form I-129)",
    },
    lDauer: "Höchstdauer",
    hDauer: `ein Abstecher nach Kanada, Mexiko oder auf eine nahe Insel wie die Bahamas beginnt die ${de.w(Z.hoechstTage.wert)} Tage nicht neu (8 CFR 217.3(b))`,
    wDauer: {
      esta: `${de.w(Z.hoechstTage.wert)} Tage je Aufenthalt, keine Verlängerung, kein Wechsel des Status`,
      b1: `Zulassung für höchstens ${de.w(Z.b1HoechstJahre.wert)} Jahr, Verlängerung um jeweils höchstens ${de.w(Z.b1VerlaengerungMonate.wert)} Monate (8 CFR 214.2(b)(1))`,
      arbeit: `E-2: höchstens ${de.w(Z.e2Jahre.wert)} Jahre je Zulassung, Verlängerungen ohne Obergrenze der Zahl; L-1A: neues Büro zuerst höchstens ${de.w(Z.l1NeuJahre.wert)} Jahr, insgesamt höchstens ${de.w(Z.l1HoechstJahre.wert)} Jahre`,
    },
    lEnde: "ESTA gültig bis (rechnerisch)",
    hEnde: { jahre: `${de.w(Z.gueltigJahre.wert)} Jahre ab Genehmigung`, pass: `Ablauf Ihres Reisepasses, vor dem Ende der ${de.w(Z.gueltigJahre.wert)} Jahre` },
    lEinreise: "Am Tag der Einreise",
    wEinreise: {
      "gueltig": "gültig",
      "letzter-tag": "letzter Tag laut Rechnung; maßgeblich ist das Datum auf Ihrer Genehmigung",
      "abgelaufen": "nicht mehr gültig: vor der Reise eine neue ESTA beantragen",
      "pass-abgelaufen": "Reisepass abgelaufen: Mit einem neuen Pass brauchen Sie auch eine neue ESTA",
      "vor-genehmigung": "bitte Daten prüfen: Die Genehmigung liegt nach dem Einreisetag",
      "pass-vorher": "bitte Daten prüfen: Der Reisepass war bei der Genehmigung schon abgelaufen",
    } as Record<Zustand, string>,
    lEntscheid: "Es entscheidet",
    wEntscheid: {
      esta: "CBP: vorab über die ESTA, an der Grenze über die Einreise",
      b1: "das Konsulat über das Visum, CBP an der Grenze über die Einreise",
      arbeit: "das Konsulat über das Visum, beim L-1 zuvor USCIS über den Antrag Ihres Arbeitgebers; CBP an der Grenze über die Einreise",
    },
    ampel: {
      keine: "Wählen Sie mindestens eine Tätigkeit, damit der Prüfer Ihre Reise einordnen kann.",
      arbeit: "Mindestens eine Tätigkeit ist Arbeit in den USA. Dafür reichen weder ESTA noch B-1-Visum; nötig ist ein Arbeitsvisum, etwa E-2 oder L-1.",
      keinVwp: "Ihre Tätigkeiten passen üblicherweise zu einem Geschäftsbesuch. Ohne den Pass eines Teilnehmerlandes ist ESTA nicht möglich; der Weg ist ein B-1-Visum.",
      sperre: "Ihre Tätigkeiten passen üblicherweise zu einem Geschäftsbesuch. Nach Ihren Angaben ist ESTA ausgeschlossen; der Weg ist ein B-1-Visum beim Konsulat.",
      laenger: `Ihre Tätigkeiten passen üblicherweise zu einem Geschäftsbesuch. Für mehr als ${de.w(Z.hoechstTage.wert)} Tage am Stück reicht ESTA nicht; der Weg ist ein B-1-Visum.`,
      sonderfall: "Mindestens eine Tätigkeit ist ein Sonderfall, der an Bedingungen hängt oder nicht ausdrücklich geregelt ist. Klären Sie vor der Reise, ob sie im B-Status erlaubt ist; mit einem B-1-Visum entscheidet das Konsulat schon vor der Reise.",
      sonderfallKeinVwp: "Mindestens eine Tätigkeit ist ein Sonderfall, der an Bedingungen hängt oder nicht ausdrücklich geregelt ist. Ohne den Pass eines Teilnehmerlandes ist ESTA nicht möglich; ob ein B-1-Visum Ihre Tätigkeiten abdeckt, klären Sie vor dem Antrag.",
      sonderfallSperre: "Mindestens eine Tätigkeit ist ein Sonderfall, der an Bedingungen hängt oder nicht ausdrücklich geregelt ist. Nach Ihren Angaben ist ESTA ausgeschlossen; ob ein B-1-Visum Ihre Tätigkeiten abdeckt, klären Sie vor dem Antrag.",
      sonderfallLaenger: `Mindestens eine Tätigkeit ist ein Sonderfall, der an Bedingungen hängt oder nicht ausdrücklich geregelt ist. Für mehr als ${de.w(Z.hoechstTage.wert)} Tage am Stück reicht ESTA nicht; welches Visum passt, klärt vor der Reise ein Anwalt für Einwanderungsrecht.`,
      estaAlt: "Ihre Tätigkeiten passen üblicherweise zu einem Geschäftsbesuch mit ESTA. Nach dieser Rechnung gilt Ihre ESTA am Einreisetag nicht mehr; beantragen Sie vor der Reise eine neue.",
      daten: "Ihre Tätigkeiten passen üblicherweise zu einem Geschäftsbesuch mit ESTA. Ihre Daten zur ESTA widersprechen sich; bitte prüfen Sie sie.",
      passEnde: "Ihre Tätigkeiten passen üblicherweise zu einem Geschäftsbesuch mit ESTA. Ihr Reisepass läuft am Tag der Einreise ab; für den Aufenthalt brauchen Sie vorher einen neuen Pass und damit eine neue ESTA.",
      gruen: "Ihre Tätigkeiten passen üblicherweise zu einem Geschäftsbesuch. Mit dem Pass eines Teilnehmerlandes reisen Sie dafür mit ESTA oder einem B-1-Visum; über die Einreise entscheidet CBP.",
    },
    hinweisKeinVwp: "Ihr Land nimmt nicht am Visa Waiver Program teil. Für einen Geschäftsbesuch beantragen Sie ein B-1-Visum beim US-Konsulat.",
    hinweisSperre: "Nach einer Reise in die genannten Länder oder mit der Staatsangehörigkeit eines dieser Länder neben Ihrer eigenen ist ESTA grundsätzlich ausgeschlossen. Ausnahmen für Militärdienst oder Dienst für die Regierung eines Teilnehmerlandes gelten nicht für Nordkorea, Kuba und Doppelstaatler. Eine schon genehmigte ESTA hilft dann nicht weiter: Ändert sich eine Antwort auf die Ja-Nein-Fragen des Antrags, brauchen Sie eine neue ESTA.",
    hinweisLaenger: `Für mehr als ${de.w(Z.hoechstTage.wert)} Tage am Stück reicht die ESTA nicht; im Visa Waiver Program gibt es keine Verlängerung.`,
    hinweisPass: (d: string) => `Ihr Reisepass läuft am ${d} ab. Er muss mindestens für die ganze Zeit Ihres Aufenthalts gültig sein; reisen Sie länger, brauchen Sie vorher einen neuen Pass und damit eine neue ESTA.`,
    hinweisE2: { vertrag: "Deutschland, Österreich und die Schweiz sind Vertragsstaaten für das E-2-Visum (9 FAM 402.9-10).", sonst: "Das E-2-Visum steht nur Staatsangehörigen eines Vertragsstaats offen; die Liste steht in 9 FAM 402.9-10." },
    hinweisL1: `L-1A: Ihr Unternehmen im Ausland und die US-Gesellschaft müssen verbunden sein, und Sie müssen dort binnen der letzten ${de.w(Z.l1VorJahre.wert)} Jahre ${de.w(Z.l1BeschaeftigtJahre.wert)} Jahr ununterbrochen in leitender Funktion gearbeitet haben.`,
    hinweisVermittler: `Bezahlen Sie die ESTA nur auf esta.cbp.dhs.gov: Die amtliche Gebühr beträgt ${de.u(Z.gebuehr.wert)}. Andere Seiten verlangen Aufschläge; CBP erstattet sie nicht.`,
    hinweisZusage: "Eine Einschätzung nach Ihren Angaben, keine Zusage. Auch mit genehmigter ESTA oder mit einem Visum entscheidet CBP an der Grenze über die Einreise; den Einzelfall klärt ein Anwalt für Einwanderungsrecht.",
    stand: (d: string) => `Stand der Regeln und Gebühren: ${d}, laut CBP, US-Außenministerium (9 FAM) und Bundesrecht.`,
    terminTitel: "ESTA läuft ab",
    terminText: `Rechnerisches Ende Ihrer ESTA: ${de.w(Z.gueltigJahre.wert)} Jahre ab Genehmigung oder Ablauf des Reisepasses, je nachdem, was früher eintritt. Maßgeblich ist das Datum auf Ihrer Genehmigung; eine neue ESTA beantragen Sie nur auf esta.cbp.dhs.gov.`,
  },
  en: {
    einordnung: { besuch: "usually a business visit (ESTA or B-1)", sonderfall: "special case: clarify before travelling", arbeit: "work visa needed, such as E-2 or L-1" },
    kopf: ["Activity", "Classification", "Provision"],
    lEinordnung: "Classification based on your details",
    wEinordnung: { keine: "no activity selected yet", besuch: "usually a business visit", sonderfall: "special case: clarify before travelling", arbeit: "work visa needed" },
    lWeg: "Way to enter",
    wWeg: {
      offen: "still open",
      esta: "ESTA under the Visa Waiver Program; a B-1 visa is equally possible",
      sonderfall: "ESTA or a B-1 visa, depending on the case: with a B-1 visa, the consulate decides before you travel",
      "sonderfall-visum": "a visa at a US consulate, such as B-1; clarify in advance which one fits",
      b1: "B-1 visa at a US consulate",
      arbeit: "work visa, such as E-2 (investor from a treaty country) or L-1 (transfer within your company)",
    },
    lGebuehr: "Official fee",
    wGebuehr: {
      esta: `${en.u(Z.gebuehr.wert)} for the ESTA`,
      b1: `${en.u(Z.b1Gebuehr.wert)} application fee for the B-1 visa`,
      arbeit: `${en.u(Z.e2Gebuehr.wert)} application fee for the E-2 visa`,
    },
    hGebuehr: {
      esta: `${en.u(Z.bearbeitung.wert)} for processing, plus ${en.u(Z.genehmigung.wert)} on approval; only on esta.cbp.dhs.gov`,
      b1: "further fees may be charged when the visa is issued, including the ‘Visa Integrity Fee’ under Public Law 119-21; the consulate’s fee page is decisive (22 CFR 22.1)",
      arbeit: "further fees may be charged when the visa is issued; for the L-1, your employer first files the petition with USCIS (Form I-129)",
    },
    lDauer: "Maximum stay",
    hDauer: `a side trip to Canada, Mexico or a nearby island such as the Bahamas does not restart the ${en.w(Z.hoechstTage.wert)} days (8 CFR 217.3(b))`,
    wDauer: {
      esta: `${en.w(Z.hoechstTage.wert)} days per stay, no extension, no change of status`,
      b1: `admission for at most ${en.w(Z.b1HoechstJahre.wert)} year, extensions of at most ${en.w(Z.b1VerlaengerungMonate.wert)} months each (8 CFR 214.2(b)(1))`,
      arbeit: `E-2: at most ${en.w(Z.e2Jahre.wert)} years per admission, no limit on the number of extensions; L-1A: new office at most ${en.w(Z.l1NeuJahre.wert)} year at first, at most ${en.w(Z.l1HoechstJahre.wert)} years in total`,
    },
    lEnde: "ESTA valid until (calculated)",
    hEnde: { jahre: `${en.w(Z.gueltigJahre.wert)} years from approval`, pass: `expiry of your passport, before the end of the ${en.w(Z.gueltigJahre.wert)} years` },
    lEinreise: "On the day of entry",
    wEinreise: {
      "gueltig": "valid",
      "letzter-tag": "last day by this calculation; the date on your approval is decisive",
      "abgelaufen": "no longer valid: apply for a new ESTA before you travel",
      "pass-abgelaufen": "passport expired: with a new passport you also need a new ESTA",
      "vor-genehmigung": "please check your dates: the approval falls after the day of entry",
      "pass-vorher": "please check your dates: the passport had already expired at approval",
    } as Record<Zustand, string>,
    lEntscheid: "Decided by",
    wEntscheid: {
      esta: "CBP: in advance on the ESTA, at the border on admission",
      b1: "the consulate on the visa, CBP at the border on admission",
      arbeit: "the consulate on the visa, for the L-1 first USCIS on your employer’s petition; CBP at the border on admission",
    },
    ampel: {
      keine: "Select at least one activity so that the checker can classify your trip.",
      arbeit: "At least one activity is work in the US. Neither ESTA nor a B-1 visa covers it; you need a work visa, such as E-2 or L-1.",
      keinVwp: "Your activities usually fit a business visit. Without the passport of a participating country, ESTA is not possible; the way to enter is a B-1 visa.",
      sperre: "Your activities usually fit a business visit. Based on your details, ESTA is ruled out; the way to enter is a B-1 visa from the consulate.",
      laenger: `Your activities usually fit a business visit. ESTA does not cover a stay of more than ${en.w(Z.hoechstTage.wert)} days; the way to enter is a B-1 visa.`,
      sonderfall: "At least one activity is a special case that depends on conditions or is not expressly regulated. Clarify before you travel whether it is permitted in B status; with a B-1 visa, the consulate decides before you travel.",
      sonderfallKeinVwp: "At least one activity is a special case that depends on conditions or is not expressly regulated. Without the passport of a participating country, ESTA is not possible; clarify before you apply whether a B-1 visa covers your activities.",
      sonderfallSperre: "At least one activity is a special case that depends on conditions or is not expressly regulated. Based on your details, ESTA is ruled out; clarify before you apply whether a B-1 visa covers your activities.",
      sonderfallLaenger: `At least one activity is a special case that depends on conditions or is not expressly regulated. ESTA does not cover a stay of more than ${en.w(Z.hoechstTage.wert)} days; an immigration lawyer can clarify before you travel which visa fits.`,
      estaAlt: "Your activities usually fit a business visit with ESTA. By this calculation your ESTA is no longer valid on the day of entry; apply for a new one before you travel.",
      daten: "Your activities usually fit a business visit with ESTA. Your ESTA dates contradict each other; please check them.",
      passEnde: "Your activities usually fit a business visit with ESTA. Your passport expires on the day of entry; for the stay you need a new passport, and therefore a new ESTA, beforehand.",
      gruen: "Your activities usually fit a business visit. With the passport of a participating country you travel with ESTA or a B-1 visa; CBP decides on admission.",
    },
    hinweisKeinVwp: "Your country does not take part in the Visa Waiver Program. For a business visit, apply for a B-1 visa at a US consulate.",
    hinweisSperre: "After travel to the countries named, or as a dual national of one of these countries, you are generally not eligible for ESTA. Exceptions for military service or service for the government of a participating country do not apply to North Korea, Cuba or dual nationals. An ESTA that has already been approved does not help in this case: if an answer to the eligibility questions on the application changes, you need a new ESTA.",
    hinweisLaenger: `ESTA does not cover a stay of more than ${en.w(Z.hoechstTage.wert)} days; there is no extension under the Visa Waiver Program.`,
    hinweisPass: (d: string) => `Your passport expires on ${d}. It must be valid at least for your entire stay; for a longer trip you need a new passport, and therefore a new ESTA, beforehand.`,
    hinweisE2: { vertrag: "Germany, Austria and Switzerland are treaty countries for the E-2 visa (9 FAM 402.9-10).", sonst: "The E-2 visa is open only to nationals of a treaty country; the list is in 9 FAM 402.9-10." },
    hinweisL1: `L-1A: your company abroad and the US company must be related, and you must have worked there in an executive or managerial role for ${en.w(Z.l1BeschaeftigtJahre.wert)} continuous year within the last ${en.w(Z.l1VorJahre.wert)} years.`,
    hinweisVermittler: `Pay for the ESTA only on esta.cbp.dhs.gov: the official fee is ${en.u(Z.gebuehr.wert)}. Other websites add surcharges; CBP does not refund them.`,
    hinweisZusage: "An assessment based on your details, not a commitment. Even with an approved ESTA or a visa, CBP decides on admission at the border; an immigration lawyer clarifies the individual case.",
    stand: (d: string) => `Rules and fees as at ${d}, according to CBP, the US State Department (9 FAM) and federal law.`,
    terminTitel: "ESTA expires",
    terminText: `Calculated end of your ESTA: ${en.w(Z.gueltigJahre.wert)} years from approval or the expiry of your passport, whichever comes first. The date on your approval is decisive; apply for a new ESTA only on esta.cbp.dhs.gov.`,
  },
} as const;

/** Die Fundstelle in der Sprache der Seite („und“/„and“, „keine ausdrückliche Regel“/„no express rule“). */
const fundstelle = (t: Taetigkeit, sp: WerkzeugSprache): string => (sp === "de" ? t.fundstelle
  : t.fundstelle.replace(" und ", " and ").replace("keine ausdrückliche Regel", "no express rule"));

// ── Rechnen ─────────────────────────────────────────────────────────────────
const VWP_PAESSE = ["de", "at", "ch", "anderes-vwp"];
const VERTRAGSSTAATEN = ["de", "at", "ch"];

function rechne(e: WerkzeugEingabe, sp: WerkzeugSprache): WerkzeugErgebnis {
  const t = T[sp];
  const liste = Array.isArray(e.taetigkeiten) ? e.taetigkeiten : [];
  const gewaehlt = TAETIGKEITEN.filter((x) => liste.includes(x.key));
  const arbeit = gewaehlt.filter((x) => x.art === "arbeit");
  const sonder = gewaehlt.filter((x) => x.art === "sonderfall");
  const pass = String(e.pass);
  const vwp = VWP_PAESSE.includes(pass);
  const sperre = vwp && e.hindernis === true;
  const laenger = e.laenger === true;
  const estaWeg = vwp && !sperre && !laenger;

  // ESTA, die schon genehmigt ist: Ende und Gültigkeit am Einreisetag (nur mit Pass eines Teilnehmerlandes sichtbar).
  // Mit ausgeschlossenem Land rechnet der Prüfer keine vorhandene ESTA: Geänderte Ja-Nein-Antworten verlangen eine neue,
  // bei Kuba widerruft CBP sie (ESTA-FAQ). Das Feld ist dann auch ausgeblendet.
  const mitEsta = vwp && !sperre && e.esta === true;
  const genehmigt = String(e.genehmigt);
  const passBis = String(e["pass-bis"]);
  const einreise = String(e.einreise);
  const zustand = mitEsta ? estaZustand(genehmigt, passBis, einreise) : null;
  const widerspruch = zustand === "vor-genehmigung" || zustand === "pass-vorher";
  const ende = mitEsta ? estaEnde(genehmigt, passBis) : null;
  // Reisepass: mindestens für den ganzen Aufenthalt gültig (usa.gov). Läuft er binnen der Höchstdauer nach der Einreise ab,
  // sagt das der Prüfer; läuft er am Einreisetag ab, ist das Gelb.
  const passKnapp = (zustand === "gueltig" || zustand === "letzter-tag") && passBis < tagePlus(einreise, Z.hoechstTage.wert);
  const passEnde = passKnapp && passBis === einreise;

  const art: "keine" | Art = !gewaehlt.length ? "keine" : arbeit.length ? "arbeit" : sonder.length ? "sonderfall" : "besuch";
  const weg: "offen" | "esta" | "sonderfall" | "sonderfall-visum" | "b1" | "arbeit" = art === "keine" ? "offen" : art === "arbeit" ? "arbeit"
    : art === "sonderfall" ? (estaWeg ? "sonderfall" : "sonderfall-visum") : estaWeg ? "esta" : "b1";

  // Einschätzung: keine Wahl → Arbeit → Sonderfall (mit oder ohne ESTA-Weg) → kein ESTA-Weg → Daten der vorhandenen ESTA → grün.
  const ampel: WerkzeugErgebnis["ampel"] = art === "keine" ? { stufe: "gelb", text: t.ampel.keine }
    : art === "arbeit" ? { stufe: "rot", text: t.ampel.arbeit }
    : art === "sonderfall" ? { stufe: "gelb", text: !vwp ? t.ampel.sonderfallKeinVwp : sperre ? t.ampel.sonderfallSperre : laenger ? t.ampel.sonderfallLaenger : t.ampel.sonderfall }
    : !vwp ? { stufe: "gelb", text: t.ampel.keinVwp }
    : sperre ? { stufe: "gelb", text: t.ampel.sperre }
    : laenger ? { stufe: "gelb", text: t.ampel.laenger }
    : zustand === "abgelaufen" || zustand === "pass-abgelaufen" ? { stufe: "gelb", text: t.ampel.estaAlt }
    : widerspruch ? { stufe: "gelb", text: t.ampel.daten }
    : passEnde ? { stufe: "gelb", text: t.ampel.passEnde }
    : { stufe: "gruen", text: t.ampel.gruen };

  // Gebühr, Dauer und „Es entscheidet“: Arbeit → E-2/L-1, sonst ESTA, wenn der ESTA-Weg offen ist, sonst B-1.
  const gebuehrWeg: "esta" | "b1" | "arbeit" = weg === "arbeit" ? "arbeit" : estaWeg ? "esta" : "b1";
  const zeilen: NonNullable<WerkzeugErgebnis["zeilen"]> = [
    { label: t.lEinordnung, wert: t.wEinordnung[art] },
    { label: t.lWeg, wert: t.wWeg[weg] },
    { label: t.lGebuehr, wert: t.wGebuehr[gebuehrWeg], hinweis: t.hGebuehr[gebuehrWeg] },
    { label: t.lDauer, wert: t.wDauer[gebuehrWeg], ...(gebuehrWeg === "esta" ? { hinweis: t.hDauer } : {}) },
    ...(mitEsta && ende && zustand ? [
      { label: t.lEnde, wert: datumText(ende.datum, sp), hinweis: t.hEnde[ende.grund] },
      { label: t.lEinreise, wert: t.wEinreise[zustand] },
    ] : []),
    { label: t.lEntscheid, wert: t.wEntscheid[gebuehrWeg] },
  ];

  // Tabelle: jede gewählte Tätigkeit mit Einordnung und Fundstelle; hervorgehoben die erste, die Arbeit ist (sonst der erste Sonderfall).
  const ersteArbeit = gewaehlt.findIndex((x) => x.art === "arbeit");
  const ersterSonder = gewaehlt.findIndex((x) => x.art === "sonderfall");
  const hervor = ersteArbeit >= 0 ? ersteArbeit : ersterSonder >= 0 ? ersterSonder : undefined;
  const tabelle: WerkzeugErgebnis["tabelle"] = gewaehlt.length
    ? { kopf: [...t.kopf], zeilen: gewaehlt.map((x) => [x.label[sp], t.einordnung[x.art], fundstelle(x, sp)]), ...(hervor === undefined ? {} : { hervor }) }
    : undefined;

  const hinweise: string[] = [
    ...gewaehlt.filter((x) => x.hinweis).map((x) => x.hinweis![sp]),
    ...(!vwp ? [t.hinweisKeinVwp] : []),
    ...(sperre ? [t.hinweisSperre] : []),
    ...(laenger ? [t.hinweisLaenger] : []),
    ...(passKnapp ? [t.hinweisPass(datumText(passBis, sp))] : []),
    ...(art === "arbeit" ? [VERTRAGSSTAATEN.includes(pass) ? t.hinweisE2.vertrag : t.hinweisE2.sonst, t.hinweisL1] : []),
    ...(vwp ? [t.hinweisVermittler] : []),
    t.hinweisZusage,
    t.stand(datumText(STAND, sp)),
  ];

  const termine: WerkzeugErgebnis["termine"] = mitEsta && ende && !widerspruch
    ? [{ titel: t.terminTitel, datum: ende.datum, text: t.terminText, schluessel: "esta-ende" }]
    : undefined;

  return { ampel, zeilen, ...(tabelle ? { tabelle } : {}), hinweise, ...(termine ? { termine } : {}) };
}

// ── Das Werkzeug ────────────────────────────────────────────────────────────
const mitVwpPass = { feld: "pass", ist: VWP_PAESSE };
const mitEstaDaten = [mitVwpPass, { feld: "esta", ist: [true] }];

export const WERKZEUG = definiereWerkzeug({
  key: "esta-b1-e2",
  felder: [
    { key: "pass", typ: "auswahl", label: { de: "Ihr Reisepass", en: "Your passport" },
      hilfe: {
        de: `Die Staatsangehörigkeit des Passes, mit dem Sie reisen. Am Visa Waiver Program nehmen ${de.z(Z.vwpLaender.wert)} Länder teil, darunter Deutschland, Österreich und die Schweiz.`,
        en: `The nationality of the passport you travel on. ${en.z(Z.vwpLaender.wert)} countries take part in the Visa Waiver Program, including Germany, Austria and Switzerland.`,
      },
      optionen: [
        { key: "de", label: { de: "Deutschland", en: "Germany" } },
        { key: "at", label: { de: "Österreich", en: "Austria" } },
        { key: "ch", label: { de: "Schweiz", en: "Switzerland" } },
        { key: "anderes-vwp", label: { de: "anderes Teilnehmerland des Visa Waiver Program (außer Brunei)", en: "another Visa Waiver Program country (except Brunei)" } },
        { key: "kein-vwp", label: { de: "anderes Land (nicht Kanada)", en: "another country (not Canada)" } },
      ] },
    { key: "taetigkeiten", typ: "mehrfach", label: { de: "Was wollen Sie in den USA tun?", en: "What do you plan to do in the US?" },
      hilfe: { de: "Kreuzen Sie alles an, was Sie auf dieser Reise vorhaben.", en: "Tick everything you plan to do on this trip." },
      optionen: TAETIGKEITEN.map((x) => ({ key: x.key, label: x.label })) },
    { key: "laenger", typ: "ja-nein",
      label: { de: `Bleiben Sie länger als ${de.w(Z.hoechstTage.wert)} Tage am Stück?`, en: `Will your stay last longer than ${en.w(Z.hoechstTage.wert)} days?` },
      hilfe: {
        de: `Gemeint ist die Zeit von der Einreise bis zur Ausreise. Ein Abstecher nach Kanada, Mexiko oder auf eine nahe Insel wie die Bahamas unterbricht sie nicht: Danach lässt CBP Sie nur für den Rest der ersten ${de.w(Z.hoechstTage.wert)} Tage wieder ein (8 CFR 217.3(b)).`,
        en: `This means the time from entry to departure. A side trip to Canada, Mexico or a nearby island such as the Bahamas does not interrupt it: CBP then readmits you only for the balance of the original ${en.w(Z.hoechstTage.wert)} days (8 CFR 217.3(b)).`,
      } },
    { key: "hindernis", typ: "ja-nein", zeigeWenn: mitVwpPass,
      label: {
        de: "Waren Sie in Iran, Irak, Kuba oder einem anderen unten genannten Land, oder haben Sie zusätzlich die Staatsangehörigkeit eines der unten genannten Länder?",
        en: "Have you been to Iran, Iraq, Cuba or another country listed below, or do you also hold the nationality of one of the countries listed below?",
      },
      hilfe: {
        de: `Ja, wenn Sie seit dem ${de.dz(Z.sperreAb.wert)} in Iran, Irak, Libyen, Nordkorea, Somalia, Sudan, Syrien oder Jemen oder seit dem ${de.dz(Z.kubaAb.wert)} in Kuba waren, oder wenn Sie zusätzlich die Staatsangehörigkeit von Iran, Irak, Sudan, Syrien, Nordkorea oder Kuba besitzen.`,
        en: `Yes if you have been in Iran, Iraq, Libya, North Korea, Somalia, Sudan, Syria or Yemen since ${en.dz(Z.sperreAb.wert)}, or in Cuba since ${en.dz(Z.kubaAb.wert)}, or if you also hold the nationality of Iran, Iraq, Sudan, Syria, North Korea or Cuba.`,
      } },
    // Mit ausgeschlossenem Land ausgeblendet (und mit ihm die drei Datumsfelder): Eine vorhandene ESTA hilft dann nicht.
    { key: "esta", typ: "ja-nein", zeigeWenn: [mitVwpPass, { feld: "hindernis", ist: [false] }],
      label: { de: "Haben Sie schon eine ESTA-Genehmigung?", en: "Do you already hold an approved ESTA?" },
      hilfe: { de: "Dann rechnet der Prüfer, bis wann sie gilt, und legt einen Termin für Ihren Kalender an.", en: "The checker then calculates how long it is valid and creates a calendar entry." } },
    { key: "genehmigt", typ: "datum", min: "2023-01-01", max: "2030-12-31", zeigeWenn: mitEstaDaten,
      label: { de: "ESTA genehmigt am", en: "ESTA approved on" },
      hilfe: { de: "Steht auf der Bestätigung „Authorization Approved“.", en: "Shown on the “Authorization Approved” confirmation." } },
    { key: "pass-bis", typ: "datum", min: "2024-01-01", max: "2040-12-31", zeigeWenn: mitEstaDaten,
      label: { de: "Reisepass gültig bis", en: "Passport valid until" } },
    { key: "einreise", typ: "datum", min: "2026-01-01", max: "2032-12-31", zeigeWenn: mitEstaDaten,
      label: { de: "Geplanter Tag der Einreise", en: "Planned day of entry" } },
  ],
  // Das Beispiel, das Google liest: Gründerin aus Deutschland, Gespräche, Verhandlungen und Vorbereitung der Gründung, ESTA vorhanden.
  vorgabe: { pass: "de", taetigkeiten: ["meetings", "verhandeln", "vorbereiten"], laenger: false, hindernis: false, esta: true, genehmigt: "2026-03-02", "pass-bis": "2031-06-30", einreise: "2027-01-18" },
  // Zusammen erreichen Vorgabe und Beispiele jeden Textzweig von rechne — sonst sähen die Wortwände ihn nie.
  beispiele: [
    // Österreich: Messe, Recherche, Board — grün, ohne ESTA-Daten.
    { pass: "at", taetigkeiten: ["messe", "recherche", "board"], laenger: false, hindernis: false, esta: false },
    // Schweiz: Messestand und Montage — Sonderfall (gelb).
    { pass: "ch", taetigkeiten: ["messestand", "montage"], laenger: false, hindernis: false, esta: false },
    // Leitung vor Ort und Gehalt — Arbeit (rot); ESTA am Einreisetag abgelaufen.
    { pass: "de", taetigkeiten: ["fuehren", "gehalt", "meetings"], laenger: false, hindernis: false, esta: true, genehmigt: "2024-05-10", "pass-bis": "2030-01-01", einreise: "2026-06-01" },
    // Anderes Teilnehmerland: Projektarbeit und Arbeit am Laptop, länger, ausgeschlossenes Land — rot, E-2 nur für Vertragsstaaten.
    { pass: "anderes-vwp", taetigkeiten: ["projekt", "fernarbeit"], laenger: true, hindernis: true, esta: false },
    // Kein Teilnehmerland: Gespräche — B-1-Visum (gelb); Arbeit ohne Vertragsstaat; Messestand — Sonderfall ohne ESTA-Weg.
    { pass: "kein-vwp", taetigkeiten: ["meetings"], laenger: false },
    { pass: "kein-vwp", taetigkeiten: ["gehalt"], laenger: true },
    { pass: "kein-vwp", taetigkeiten: ["messestand", "meetings"], laenger: false },
    // Sonderfall und ausgeschlossenes Land: ESTA ausgeschlossen, die angegebene ESTA zählt nicht (keine Zeilen, kein Termin).
    { pass: "ch", taetigkeiten: ["montage"], laenger: false, hindernis: true, esta: true, genehmigt: "2026-05-01", "pass-bis": "2032-01-01", einreise: "2026-12-01" },
    // Sonderfall und länger als neunzig Tage: Visum vorab klären.
    { pass: "de", taetigkeiten: ["fernarbeit", "meetings"], laenger: true, hindernis: false, esta: false },
    // Reisepass läuft am Einreisetag ab (Geschäftsbesuch) — gelb; Reisepass läuft kurz nach der Einreise ab — grün mit Hinweis.
    { pass: "de", taetigkeiten: ["meetings"], laenger: false, hindernis: false, esta: true, genehmigt: "2026-01-15", "pass-bis": "2027-04-30", einreise: "2027-04-30" },
    { pass: "at", taetigkeiten: ["messe"], laenger: false, hindernis: false, esta: true, genehmigt: "2026-02-01", "pass-bis": "2027-03-01", einreise: "2027-02-15" },
    // Keine Tätigkeit gewählt.
    { pass: "de", taetigkeiten: [], laenger: false, hindernis: false, esta: false },
    // Pass läuft vor den zwei Jahren ab, Einreise am letzten Tag; Arbeit am Laptop (gelb).
    { pass: "de", taetigkeiten: ["fernarbeit"], laenger: false, hindernis: false, esta: true, genehmigt: "2026-01-15", "pass-bis": "2027-04-30", einreise: "2027-04-30" },
    // Pass am Einreisetag abgelaufen — neue ESTA mit neuem Pass.
    { pass: "at", taetigkeiten: ["verhandeln"], laenger: false, hindernis: false, esta: true, genehmigt: "2026-01-15", "pass-bis": "2026-09-30", einreise: "2026-12-01" },
    // Länger als neunzig Tage — B-1-Visum (gelb).
    { pass: "at", taetigkeiten: ["meetings"], laenger: true, hindernis: false, esta: false },
    // Ausgeschlossenes Land — B-1-Visum (gelb).
    { pass: "ch", taetigkeiten: ["verhandeln"], laenger: false, hindernis: true, esta: false },
    // Widersprüchliche Daten: Genehmigung nach dem Einreisetag; Pass vor der Genehmigung abgelaufen.
    { pass: "de", taetigkeiten: ["messe"], laenger: false, hindernis: false, esta: true, genehmigt: "2027-05-01", "pass-bis": "2029-01-01", einreise: "2027-02-01" },
    { pass: "ch", taetigkeiten: ["board"], laenger: false, hindernis: false, esta: true, genehmigt: "2026-06-01", "pass-bis": "2026-03-01", einreise: "2026-07-01" },
    // Schaltjahr: genehmigt am 29. Februar 2028 → rechnerisch bis 28. Februar 2030.
    { pass: "de", taetigkeiten: ["recherche"], laenger: false, hindernis: false, esta: true, genehmigt: "2028-02-29", "pass-bis": "2035-01-01", einreise: "2029-07-01" },
    // Alle Tätigkeiten zugleich.
    { pass: "de", taetigkeiten: TAETIGKEITEN.map((x) => x.key), laenger: false, hindernis: false, esta: false },
    // Fremde Eingabe: alles außerhalb der Optionen und Grenzen → gesäubert.
    { pass: "xx", taetigkeiten: ["gibt-es-nicht", 5], laenger: "ja", hindernis: 1, esta: "x", genehmigt: "2026-02-30", "pass-bis": "1999-01-01", einreise: 7 } as unknown as WerkzeugEingabe,
  ],
  rechne,
  zahlen: Z,
  quellen: [Q.estaFaq, Q.esta, Q.vwp, Q.vwpSperre, Q.famB, Q.faktenblatt, Q.cfr4131, Q.usc1187, Q.cfr2173, Q.usaGov, Q.cfr2142, Q.cfr221, Q.usc1806, Q.cfr41102, Q.famE, Q.uscisE2, Q.uscisL1],
  // Amtliche Angaben als Selbstprobe — der Prüfstand rechnet sie bei jedem Lauf nach.
  proben: [
    {
      name: "ESTA-FAQ: 10,62 $ Bearbeitung + 30 $ bei Genehmigung (17 $ + 13 $) = 40,62 $",
      pruefe: () => {
        const summe = Math.round((Z.bearbeitung.wert + Z.genehmigung.wert) * 100);
        return summe === Math.round(Z.gebuehr.wert * 100) && Z.reiseFoerderung.wert + Z.staatsFonds.wert === Z.genehmigung.wert ? null : `Summe ${summe / 100}, Teile ${Z.reiseFoerderung.wert}+${Z.staatsFonds.wert}`;
      },
    },
    {
      name: "ESTA-FAQ: gültig zwei Jahre ab Genehmigung oder bis zum Ablauf des Passes, das frühere",
      pruefe: () => {
        const a = estaEnde("2026-03-02", "2031-06-30");
        const b = estaEnde("2026-01-15", "2027-04-30");
        return a.datum === "2028-03-02" && a.grund === "jahre" && b.datum === "2027-04-30" && b.grund === "pass" ? null : `${a.datum}/${a.grund}, ${b.datum}/${b.grund}`;
      },
    },
    { name: "Schaltjahr: genehmigt 29.02.2028 → rechnerisch 28.02.2030", pruefe: () => (plusJahre("2028-02-29", 2) === "2030-02-28" ? null : plusJahre("2028-02-29", 2)) },
    {
      name: "Einreisetag: gültig, letzter Tag, abgelaufen, Pass abgelaufen, widersprüchlich",
      pruefe: () => {
        const r = [
          estaZustand("2026-03-02", "2031-06-30", "2027-01-18"), estaZustand("2026-01-15", "2027-04-30", "2027-04-30"),
          estaZustand("2024-05-10", "2030-01-01", "2026-06-01"), estaZustand("2026-01-15", "2026-09-30", "2026-12-01"),
          estaZustand("2027-05-01", "2029-01-01", "2027-02-01"), estaZustand("2026-06-01", "2026-03-01", "2026-07-01"),
        ].join();
        return r === "gueltig,letzter-tag,abgelaufen,pass-abgelaufen,vor-genehmigung,pass-vorher" ? null : r;
      },
    },
    {
      name: "9 FAM 402.2-5(B): Gespräche, Verhandlungen, Messe mit deutschem Pass → grün (Geschäftsbesuch)",
      pruefe: () => { const s = WERKZEUG.rechne({ pass: "de", taetigkeiten: ["meetings", "verhandeln", "messe"], laenger: false, hindernis: false, esta: false }, "de").ampel?.stufe; return s === "gruen" ? null : String(s); },
    },
    {
      name: "9 FAM 402.2-5(C)(7): Leitung der US-Gesellschaft vor Ort → rot (Arbeitsvisum)",
      pruefe: () => { const s = WERKZEUG.rechne({ pass: "de", taetigkeiten: ["meetings", "fuehren"], esta: false }, "de").ampel?.stufe; return s === "rot" ? null : String(s); },
    },
    {
      name: "9 FAM 402.2-5(E)(1): Montage einer gekauften Anlage → gelb (Sonderfall)",
      pruefe: () => { const s = WERKZEUG.rechne({ pass: "at", taetigkeiten: ["montage"], esta: false }, "de").ampel?.stufe; return s === "gelb" ? null : String(s); },
    },
    {
      name: "8 U.S.C. § 1187(a)(1): mehr als neunzig Tage → kein ESTA-Weg, B-1-Visum",
      pruefe: () => {
        const r = WERKZEUG.rechne({ pass: "ch", taetigkeiten: ["meetings"], laenger: true, esta: false }, "de");
        const weg = r.zeilen?.find((z) => z.label === T.de.lWeg)?.wert;
        return weg === T.de.wWeg.b1 && r.ampel?.stufe === "gelb" ? null : `${weg} / ${r.ampel?.stufe}`;
      },
    },
    {
      name: "9 FAM 402.2-5(A): Sonderfall ohne ESTA-Weg → Sonderfall-Text, nie „passen üblicherweise zu einem Geschäftsbesuch“",
      pruefe: () => {
        const faelle = ([
          { pass: "kein-vwp", taetigkeiten: ["messestand"], laenger: false },
          { pass: "de", taetigkeiten: ["fernarbeit"], laenger: true, hindernis: false, esta: false },
          { pass: "ch", taetigkeiten: ["montage"], laenger: false, hindernis: true, esta: false },
        ] as WerkzeugEingabe[]).map((e) => WERKZEUG.rechne(e, "de"));
        const texte = faelle.map((r) => r.ampel?.text ?? "");
        const wege = faelle.map((r) => r.zeilen?.find((z) => z.label === T.de.lWeg)?.wert);
        return texte.every((x) => x.startsWith("Mindestens eine Tätigkeit ist ein Sonderfall")) && wege.every((x) => x === T.de.wWeg["sonderfall-visum"]) ? null : `${texte.join(" | ")} / ${wege.join(" | ")}`;
      },
    },
    {
      name: "ESTA-FAQ: geänderte Ja-Nein-Antworten → neue ESTA; mit ausgeschlossenem Land kein „gültig“ und kein Termin",
      pruefe: () => {
        const r = WERKZEUG.rechne({ pass: "ch", taetigkeiten: ["verhandeln"], laenger: false, hindernis: true, esta: true, genehmigt: "2026-05-01", "pass-bis": "2032-01-01", einreise: "2026-12-01" }, "de");
        const zeile = r.zeilen?.find((z) => z.label === T.de.lEinreise);
        return !zeile && !r.termine?.length && r.ampel?.text === T.de.ampel.sperre ? null : `${zeile?.wert} / ${r.termine?.length} / ${r.ampel?.text}`;
      },
    },
    {
      name: "usa.gov: Reisepass am Einreisetag abgelaufen → gelb; kurz danach → Hinweis mit Datum",
      pruefe: () => {
        const a = WERKZEUG.rechne({ pass: "de", taetigkeiten: ["meetings"], esta: true, genehmigt: "2026-01-15", "pass-bis": "2027-04-30", einreise: "2027-04-30" }, "de");
        const b = WERKZEUG.rechne({ pass: "at", taetigkeiten: ["messe"], esta: true, genehmigt: "2026-02-01", "pass-bis": "2027-03-01", einreise: "2027-02-15" }, "de");
        const hinweisB = b.hinweise?.includes(T.de.hinweisPass(datumText("2027-03-01", "de")));
        return a.ampel?.stufe === "gelb" && b.ampel?.stufe === "gruen" && hinweisB ? null : `${a.ampel?.stufe} / ${b.ampel?.stufe} / ${hinweisB}`;
      },
    },
  ],
});
