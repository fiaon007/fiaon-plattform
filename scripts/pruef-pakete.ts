// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: DER PAKETKATALOG UND SEINE LESER (17.09.2026, E-188)
//
// ── WARUM ES IHN GIBT ──────────────────────────────────────────────────────
// Mit FIAON Global stehen zum ersten Mal Einmalpakete über 2.499 € bis
// 35.999 € im Katalog. Der Abo-Motor erkannte „kein Abo" bis dahin am WORT
// schufa und am Betrag 74,00 € — ein bezahltes Global-Paket hätte zwölf
// Monatsraten à 2.499 € samt Dauermahnung bekommen. Den echten Prüfstand des
// Motors (scripts/pruef-abo-motor.ts) darf man dafür nicht starten: Er
// verschickt echte Mahnmails. Dieser hier läuft OHNE Datenbank und OHNE Netz.
//
// Er prüft vier Dinge:
//   1. DER KATALOG — Schlüssel, Preise, abo/art/eingestellt, die Helfer.
//   2. DIE TEXTE — jeder deutsche Kundensatz aus shared/fiaon-global.ts und
//      shared/fiaon-global-vertrieb.ts passiert die Wortwand; dazu die
//      Geist-Prüfung, die kein Regex der Wand abdeckt (bis zu, Banknamen,
//      Fristen mit Ziffer, Zinssatz).
//   3. DIE ABO-SICHERUNG — als Verhalten (istKeinAboPaket, SQL-Ausdruck) UND
//      am Quelltext, gebunden an die FUNKTION, nicht an die Datei: Eine
//      Prüfung, die den Nachbarn findet, prüft nichts (pruef-rueckstand.ts).
//   4. DIE LESER — Firmen-Abschluss, Anlage, Wissen, Wege, Preisseite: keine
//      harte business_*-Liste, kein /business-antrag, Einmalpreis statt Rate.
//
// E-556 (08.12.2026): Abschnitt 4 prüft die Vertriebstexte des EINEN Produkts (Leitfaden, Klappe „Angebot gemeinsam
// öffnen“, jede Info-Mail-Fassung, KI-Anweisung) — durch Hauswand, Bank-Vorbehalt, Global-Regeln, Telefonregeln und die
// Global-Wortwand (scripts/pruef-global-leitfaden.ts --text). Die Paket-Erwartungen an diese Texte sind gelöscht.
//
// E-556 Runde 2 (08.12.2026 abends, Teil N1a): keine Klarnamen mehr im Prüfstand (K12 — statt einer Namensliste: als Personen nur
// „[Gesprächsperson]“, „[Ihr Name]“, Justin Schwarzott); dazu Kaltakquise im Leitfaden und in der KI-Anweisung (K5), die Info-Mail
// ohne „So arbeiten wir: 1.“ für Österreich/unbekannt und mit S10 für ein anderes Land (K16), der Weg zum Angebot nach „macht den
// Antrag“ (K20), die Fassung (K6), die Zeile für die KI-Vorbereitung (T4/K21), der Honorarrechner ohne Vertragsmotor (T10), der
// Copilot statt globalPreisZeile (4g, T6/K11) und Abschnitt 7 auf das neue globalWissen() von Teil N1b.
//
// E-556 Runde 3 (09.12.2026, Teil A): EIN Kaltakquise-Einstieg ohne „Unternehmensberatung“ (K2-2 — die Ausnahme für „beratung“ in der
// Worthygiene ist wieder weg), Österreich nur als Anweisung „keine Kaltakquise“ (K2-1: Leitfaden, KI-Zeile, infoMailAtKalt), die
// Info-Mail an ein anderes Land ohne Konto, Karte und Finanzierungs-Schritt (K2-5), der Weg zum Angebot nur mit Kapital (K2-8,
// leadAngebotImHonorarrechner), die Zeile unter dem Knopf (K2-16, infoMailHinweis), das Land wie die Lead-Lage (landWieLeadLage),
// die Länderregel in der Copilot-Zeile (K2-17) und im Wissen „Wer zuständig ist“ geteilt (K2-3) samt Vertragssatz (K2-10).
//
//   npx tsx scripts/pruef-pakete.ts        (Exit 1 bei ROT)
// ═══════════════════════════════════════════════════════════════════════════
import { existsSync, readFileSync, readdirSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import path from "node:path";
import {
  PAKETE, NICHT_ABO_SCHLUESSEL, PAKET_PREISE_EURO, PAKET_PREISE_CENTS,
  paket, paketPreisCents, istAboPaket, istGlobalPaket, verkaufbarePakete,
} from "../shared/fiaon-pakete";
import {
  GLOBAL_PAKETE, GLOBAL_PFLICHTHINWEIS, GLOBAL_ROLLEN, GLOBAL_GELD_ZURUECK, GLOBAL_KAPITAL_FREI,
  globalPaket, globalKatalog, globalPreisText, globalPlanungText, globalKapitalSpanne,
} from "../shared/fiaon-global";
import { globalStartPfad, globalStartUrl, globalPaketePfad, globalGespraechPfad, globalSeitePfad, GLOBAL_GESPRAECH_URL } from "../shared/fiaon-global-wege";
// E-509 (12.11.2026): der eine Preis des einen Produkts — für die Global-Kachel der Privat-Preisseite.
import { VERKAUF_PREISE, verkaufEur } from "../shared/fiaon-global-verkauf-preise";
// E-556 (08.12.2026): die Vertriebstexte des EINEN Produkts. Vorher kam hier auch globalPreisZeile her (die vier Paketpreise).
// Runde 2 (08.12.2026 abends): dazu die Fassung der Info-Mail (K6), die Zeile für die KI-Vorbereitung (T4/K21, K5) und die
// Zeile für den Copilot (T6/K11, ersetzt globalPreisZeile).
import {
  globalLeitfaden, globalInfoMail, globalVorbereitungSystem, GLOBAL_ANGEBOT_OEFFNEN, GLOBAL_FRAGEN_URL,
  honorarrechnerUrl, infoMailGespraechMit, infoMailLand, infoMailFassung, INFO_MAIL_FASSUNG_WORT, vorbereitungKarteZeile,
  globalCopilotZeile, type InfoMailArt, pruefFassung,
  // E-556 Runde 3: keine Kaltakquise-Mail nach Österreich (K2-1), die Zeile unter dem Knopf (K2-16), der Weg zum Angebot nur mit
  // Kapital (K2-8), das Land einer Anfrage wie die Lead-Lage (T2-8).
  infoMailAtKalt, infoMailHinweis, INFO_MAIL_AT_KALT, INFO_MAIL_AT_KALT_KURZ, leadAngebotImHonorarrechner, landWieLeadLage,
  // E-556 Runde 4 (nach der dritten Gegenprüfung): Österreich gewinnt immer, „erreicht“ heißt sein Ja, der Hinweis auf der Karte.
  landRohWieLeadLage, infoMailKartenLand, infoMailNachJa, KALTAKQUISE_AT_KARTE, kaltakquiseAtHinweis,
} from "../shared/fiaon-global-vertrieb";
import { landKuerzel, terminGespraechSatz } from "../shared/fiaon-global-lead-texte";
import { wandPruefen } from "../shared/fiaon-wortverbote";
// E-556: Bank-Vorbehalt, Global-Regeln und die Telefonregeln für jeden Kundensatz (vorher: ohneBankVorbehalt für die alte Info-Mail).
import { radarBankVorbehalt } from "../shared/fiaon-radar";
import { globalWortPruefen } from "../shared/fiaon-global-wortregeln";
import { telefonRegeln } from "../shared/fiaon-ki-pruefung-regeln";
import { worthygiene } from "../shared/fiaon-onboarding-agenda";
import {
  FESTE_SAETZE, WEITERE_SAETZE, SAETZE_BETRAEGE, GELD_ZURUECK, satz, weitererSatz, beleg, handlung, sechsSchritte, vierSchritte,
  type SatzLand,
} from "../shared/fiaon-global-saetze";
import { verkaufPfad } from "../shared/fiaon-global-verkauf";
import { FIAON_FIRMA } from "../shared/fiaon-firma";
import { GLOBAL_WA_TELEFON_SATZ } from "../shared/fiaon-whatsapp-erlaubnis";
// E-597 (18.12.2026): der Ergebnis-Satz der Prüf-Mail — der Leitfaden tippt ihn (er bindet den Vertragsmotor nicht ein), hier der Vergleich.
import { pruefErgebnisSatz, PRUEF_COMPLIANCE_SATZ } from "../shared/fiaon-global-angebot-office";
import { wissenFakten, globalWissen } from "../shared/fiaon-wissen";
import { seoSeite } from "../shared/fiaon-seo-seiten";
import { istKeinAboPaket, keinAboSql, KEIN_ABO_SQL } from "../server/lib/fiaon-kein-abo";
import { produktkategorie, produktkategorieSql } from "../server/lib/fiaon-produktkategorie";

const WURZEL = path.resolve(import.meta.dirname ?? ".", "..");
const datei = (p: string): string => readFileSync(path.join(WURZEL, p), "utf8");

let gut = 0;
let schlecht = 0;
const log = (s = "") => console.log(s);
function ok(text: string, bedingung: boolean, fund = ""): void {
  if (bedingung) { gut++; log(`  ok    ${text}`); }
  else { schlecht++; log(`  ROT   ${text}${fund ? `  →  ${fund}` : ""}`); }
}
function gleich(text: string, ist: unknown, soll: unknown): void {
  ok(text, JSON.stringify(ist) === JSON.stringify(soll), `ist ${JSON.stringify(ist)}, soll ${JSON.stringify(soll)}`);
}
function titel(t: string): void { log(`\n${"─".repeat(74)}\n${t}\n${"─".repeat(74)}`); }

/**
 * Der Rumpf EINER Funktion — von ihrer Kopfzeile bis zur ersten Klammer, die in
 * Spalte 0 ALLEIN steht. „Allein" ist der Punkt: Ein mehrzeiliger Rückgabetyp
 * endet auf `}> {` — ebenfalls Spalte 0, aber nicht das Ende der Funktion. Der
 * erste Entwurf schnitt dort ab und fand in aboNachziehen nichts.
 */
function funktion(quelltext: string, kopf: string): string {
  const a = quelltext.indexOf(kopf);
  if (a < 0) return "";
  const rest = quelltext.slice(a);
  const m = /\n\}\)?;?[ \t]*(\r?\n|$)/.exec(rest);
  return m ? rest.slice(0, m.index) : rest;
}

const GLOBAL_SOLL: Record<string, number> = {
  global_struktur: 249900, global_banking: 499900, global_kapital: 699900, global_vip: 3599900,
};
const BUSINESS_ALT: Record<string, number> = {
  business_starter: 4999, business_pro: 9999, business_ultra: 14999, business_enterprise: 24999,
};

// ═══════════════════════════════════════════════════════════════════════════
titel("1. DER KATALOG");
for (const [key, cents] of Object.entries(GLOBAL_SOLL)) {
  const p = paket(key);
  ok(`${key} steht im Katalog`, p != null);
  gleich(`${key} kostet exakt ${cents} Cent`, p?.preisCents, cents);
  gleich(`${key} ist KEIN Abo`, p?.abo, false);
  gleich(`${key} hat art „global“`, p?.art, "global");
  ok(`${key} ist nicht eingestellt`, !p?.eingestellt);
  ok(`${key} heißt „FIAON Global …“`, /^FIAON Global /.test(p?.label ?? ""), p?.label);
  ok(`istAboPaket(${key}) ist false`, istAboPaket(key) === false);
  ok(`istGlobalPaket(${key}) ist true`, istGlobalPaket(key) === true);
}
for (const [key, cents] of Object.entries(BUSINESS_ALT)) {
  const p = paket(key);
  gleich(`${key} ist eingestellt`, p?.eingestellt, true);
  // Bestandskunden: Das Paket bleibt ein Abo mit seinem Preis — sonst enden ihre Raten.
  gleich(`${key} bleibt ein Abo (Bestandskunden zahlen weiter)`, p?.abo, true);
  gleich(`${key} behält seinen Preis ${cents}`, p?.preisCents, cents);
  ok(`istGlobalPaket(${key}) ist false`, !istGlobalPaket(key));
}
// 01.10.2026 (E-268): dazu „global_individuell" (Individualangebot, kein Abo). Die drei Auskunft-Preise
// (E-240, abo: false) fehlten hier seit dem 24.09. — die Erwartung kommt jetzt für sie aus dem Katalog.
// 08.10.2026 (E-314): dazu „llc_paket" (Einzelrechnung Unterlagen-Paket, kein Abo).
// 16.10.2026 (E-386): dazu „koop_kontakte" (Monatsrechnung der Partner-Kooperation, kein Abo, Betrag aus dem Vertrag).
// 22.10.2026 (Scheibe 1 „Ihr US-Büro“): dazu die Zusatzdienste global_zusatz_* — kein Abo, auch die monatlichen (erster Zeitraum
// als Einzelrechnung; die laufende Abrechnung ist eine spätere Scheibe). Geprüft im Einzelnen: scripts/pruef-global-zusatz.ts.
gleich("NICHT_ABO_SCHLUESSEL = schufa + Auskunft-Preise + die Global-Schlüssel (vier Pakete + Individualangebot) + LLC-Paket + Kooperationsrechnung + Zusatzdienste",
  [...NICHT_ABO_SCHLUESSEL].sort(),
  ["schufa", ...PAKETE.filter((p) => p.zusatz === "auskunft" && p.key !== "schufa").map((p) => p.key), ...Object.keys(GLOBAL_SOLL), "global_individuell", "llc_paket", "llc_gruendung", "llc_gruendung_halb", "llc_fasttrack", "kapital_fasttrack", "llc_loeschung", "itin_weg", "koop_kontakte", ...PAKETE.filter((p) => p.globalZusatz).map((p) => p.key)].sort());
// E-487 (09.11.2026): Fast-Track als Nachtrag zum Kapital-Angebot C — 499 € laut Vertrag Ziffer 6 Abs. 1, Einzelrechnung, nicht verkaufbar.
{
  const ft = paket("kapital_fasttrack");
  ok("kapital_fasttrack: 499 €, privat, kein Abo, eingestellt, Zahlungsseite global, Text nennt Ziffer 2 Absatz 3", !!ft && ft.preisCents === 49900 && ft.art === "privat" && !ft.abo && ft.eingestellt === true && ft.zahlungsseite === "global" && /Ziffer 2 Absatz 3/.test(String(ft.rechnung?.beschreibung ?? "")));
}
// E-612 (21.12.2026): ITIN-Weg — 259 €, Einzelrechnung, nicht verkaufbar; der Text verspricht weder Erteilung noch Frist.
{
  const it = paket("itin_weg");
  const text = String(it?.rechnung?.beschreibung ?? "");
  ok("itin_weg: 259 €, privat, kein Abo, eingestellt, Zahlungsseite global, nicht verkaufbar", !!it && it.preisCents === 25900 && it.art === "privat" && !it.abo && it.eingestellt === true && it.zahlungsseite === "global" && !istGlobalPaket("itin_weg") && !verkaufbarePakete().some((p) => p.key === "itin_weg"));
  ok("itin_weg: Rechnungstext nennt ITIN und IRS, keine Erteilung, keine Frist", /ITIN/.test(text) && /IRS/.test(text) && !/erteil|garant|Tag|Woche|Stunde/i.test(text));
}
// E-419: Fast-Track der Gründung — Einmalkauf privat, 533,20 € (599 USD zum EZB-Kurs vom 21.10.2026), Zahlungsseite global, nicht verkaufbar.
{
  // E-432 (27.10.2026): Löschung einer früheren US-Gesellschaft — 149,00 USD zum EZB-Kurs = 132,63 €, wie llc_fasttrack.
  const lo = paket("llc_loeschung");
  ok("llc_loeschung: privat, kein Abo, eingestellt, 132,63 €, Zahlungsseite global, Rechnungstext mit USD und Kurs", lo?.art === "privat" && lo.abo === false && lo.eingestellt === true && lo.preisCents === 13263 && lo.zahlungsseite === "global" && /149,00 USD/.test(lo.rechnung?.beschreibung ?? "") && /1,1234/.test(lo.rechnung?.beschreibung ?? "") && !istGlobalPaket("llc_loeschung") && !verkaufbarePakete().some((p) => p.key === "llc_loeschung"));
  const ft = paket("llc_fasttrack");
  ok("llc_fasttrack: privat, kein Abo, eingestellt, 533,20 €, Zahlungsseite global, Rechnungstext mit USD und Kurs", ft?.art === "privat" && ft.abo === false && ft.eingestellt === true && ft.preisCents === 53320 && ft.zahlungsseite === "global" && /599,00 USD/.test(ft.rechnung?.beschreibung ?? "") && /1,1234/.test(ft.rechnung?.beschreibung ?? "") && !istGlobalPaket("llc_fasttrack") && !verkaufbarePakete().some((p) => p.key === "llc_fasttrack"));
}
// E-314: Das LLC-Paket ist ein Einmalkauf der Art „privat“ (nie Global-Start), nie verkaufbar, mit eigenem Rechnungstext.
{
  const llc = paket("llc_paket");
  ok("llc_paket: privat, kein Abo, eingestellt, 169,70 €, eigener Rechnungstext „einmalig“", llc?.art === "privat" && llc.abo === false && llc.eingestellt === true && llc.preisCents === 16970 && llc.rechnung?.zeitraum === "einmalig");
  ok("llc_paket: nicht Global, nicht verkaufbar", !istGlobalPaket("llc_paket") && !verkaufbarePakete().some((p) => p.key === "llc_paket"));
  ok("E-317: beide LLC-Rechnungen zeigen die Zahlungsseite im Global-CI, kein Global-Paket hat das Feld", paket("llc_paket")?.zahlungsseite === "global" && paket("llc_gruendung")?.zahlungsseite === "global" && paket("llc_gruendung_halb")?.zahlungsseite === "global" && paket("llc_gruendung_halb")?.preisCents === 19900 && paket("llc_gruendung_halb")?.abo === false && PAKETE.filter((p) => p.art === "global" && !p.globalZusatz).every((p) => !p.zahlungsseite));
  // 22.10.2026: Die Zusatzdienste sind Global UND Einzelrechnung (nie als Dublette stillgelegt) — genau sie tragen beides.
  ok("Zusatzdienste: art global UND zahlungsseite global, eingestellt, kein Abo", PAKETE.filter((p) => p.globalZusatz).length >= 7 && PAKETE.filter((p) => p.globalZusatz).every((p) => p.art === "global" && p.zahlungsseite === "global" && p.eingestellt === true && p.abo === false));
  const gr = paket("llc_gruendung");
  ok("llc_gruendung (E-316): privat, kein Abo, eingestellt, 398 €, nicht Global, eigener Rechnungstext", gr?.art === "privat" && gr.abo === false && gr.eingestellt === true && gr.preisCents === 39800 && !istGlobalPaket("llc_gruendung") && gr.rechnung?.zeitraum === "einmalig");
}
// E-268: Das Individualangebot ist Global, aber kein Paket — nie verkaufbar, kein Katalogpreis, keine Preisliste.
{
  const ia = paket("global_individuell");
  ok("global_individuell: art global, kein Abo, eingestellt, Preis je Angebot", ia?.art === "global" && ia.abo === false && ia.eingestellt === true && ia.preisJeAngebot === true && ia.preisCents === 0);
  ok("global_individuell: in keiner Preisliste", PAKET_PREISE_EURO.global_individuell === undefined && PAKET_PREISE_CENTS.global_individuell === undefined);
}
gleich("verkaufbarePakete(\"business\") ist leer", verkaufbarePakete("business").map((p) => p.key), []);
gleich("verkaufbarePakete(\"global\") sind genau die vier",
  verkaufbarePakete("global").map((p) => p.key).sort(), Object.keys(GLOBAL_SOLL).sort());
ok("verkaufbarePakete() enthält kein eingestelltes Paket", verkaufbarePakete().every((p) => !p.eingestellt));
gleich("verkaufbarePakete(\"privat\") unverändert",
  verkaufbarePakete("privat").map((p) => p.key).sort(), ["highend", "pro", "schufa", "start", "ultra"]);
ok("Ein unbekannter Schlüssel ist weder Abo noch Global", !istAboPaket("gibtsnicht") && !istGlobalPaket("gibtsnicht"));
ok("Schlüssel werden getrimmt und kleingeschrieben", paket("  GLOBAL_VIP ")?.key === "global_vip");
for (const key of Object.keys(GLOBAL_SOLL)) {
  gleich(`PAKET_PREISE_EURO[${key}] (= PACK_PRICES im Antrag)`, PAKET_PREISE_EURO[key], GLOBAL_SOLL[key] / 100);
  gleich(`PAKET_PREISE_CENTS[${key}]`, PAKET_PREISE_CENTS[key], GLOBAL_SOLL[key]);
}
ok("PAKET_PREISE_EURO führt die Auskunft weiterhin nicht", PAKET_PREISE_EURO.schufa === undefined);
ok("Kein Schlüssel steht zweimal im Katalog", new Set(PAKETE.map((p) => p.key)).size === PAKETE.length);

// ═══════════════════════════════════════════════════════════════════════════
titel("2. KATALOG ↔ LEISTUNGSTEXTE (shared/fiaon-global.ts)");
// E-268: Das Individualangebot hat keine Paketseite und keine Leistungstexte hier — seine Texte stehen in shared/fiaon-global-angebot.ts.
// 22.10.2026: Die Zusatzdienste (global_zusatz_*) haben ihre Texte in shared/fiaon-global-zusatz.ts, nicht hier.
const katalogGlobal = PAKETE.filter((p) => p.art === "global" && !p.preisJeAngebot && !p.globalZusatz).map((p) => p.key).sort();
gleich("Jedes Global-Paket des Katalogs hat Texte — und umgekehrt", GLOBAL_PAKETE.map((g) => g.key).sort(), katalogGlobal);
for (const g of GLOBAL_PAKETE) {
  ok(`${g.key}: globalKatalog() findet den Katalogeintrag`, globalKatalog(g.key)?.key === g.key);
  ok(`${g.key}: globalPaket() findet die Texte`, globalPaket(g.key)?.key === g.key);
  ok(`${g.key}: Planungsgröße ist eine positive Zahl`, Number.isFinite(g.planungUsd) && g.planungUsd > 0);
  ok(`${g.key}: DE und EN haben gleich viele Leistungen`, g.de.leistungen.length === g.en.leistungen.length && g.de.leistungen.length >= 3);
  ok(`${g.key}: Name, für wen, Dauer in beiden Sprachen`, [g.de.name, g.de.fuer, g.de.dauer, g.en.name, g.en.fuer, g.en.dauer].every((t) => String(t).trim().length > 3));
  ok(`${g.key}: Dauer ist ein Erfahrungswert, keine Frist`, /in der Regel|wie Global/i.test(g.de.dauer), g.de.dauer);
}
gleich("globalPreisText: 2.499 € / €2,499", [globalPreisText("global_struktur"), globalPreisText("global_struktur", "en")], ["2.499 €", "€2,499"]);
gleich("globalPreisText: 35.999 €", globalPreisText("global_vip"), "35.999 €");
gleich("globalPlanungText: 50.000 $ / $50,000", [globalPlanungText("global_struktur"), globalPlanungText("global_struktur", "en")], ["50.000 $", "$50,000"]);
// Justin, 18.09.2026 (E-190): „Beim VIP-Paket bis zu 1 Mio. US-Dollar Kapital" — das „bis zu" nur an dieser einen Zahl.
gleich("globalPlanungText VIP: bis zu 1.000.000 $ / up to $1,000,000", [globalPlanungText("global_vip"), globalPlanungText("global_vip", "en")], ["bis zu 1.000.000 $", "up to $1,000,000"]);
gleich("globalKapitalSpanne: 50.000 $ – 1.000.000 $", [globalKapitalSpanne(), globalKapitalSpanne("en")], ["50.000 $ – 1.000.000 $", "$50,000 – $1,000,000"]);
ok("„bis zu“ trägt nur Global VIP", GLOBAL_PAKETE.filter((g) => g.planungBisZu).map((g) => g.key).join() === "global_vip");

// ═══════════════════════════════════════════════════════════════════════════
titel("3. DIE WORTWAND — alle deutschen Kundensätze");
const deTexte: [string, string][] = [];
for (const g of GLOBAL_PAKETE) {
  deTexte.push([`${g.key}.name`, g.de.name], [`${g.key}.fuer`, g.de.fuer], [`${g.key}.dauer`, g.de.dauer]);
  g.de.leistungen.forEach((l, i) => deTexte.push([`${g.key}.leistung[${i}]`, l]));
}
GLOBAL_PFLICHTHINWEIS.de.forEach((h, i) => deTexte.push([`pflichthinweis[${i}]`, h]));
deTexte.push(["rollen.fiaon", GLOBAL_ROLLEN.de.fiaon], ["rollen.partner", GLOBAL_ROLLEN.de.partner], ["rollen.kosten", GLOBAL_ROLLEN.de.kosten]);
deTexte.push(["geldZurueck.titel", GLOBAL_GELD_ZURUECK.de.titel], ["geldZurueck.text", GLOBAL_GELD_ZURUECK.de.text], ["geldZurueck.bedingungen", GLOBAL_GELD_ZURUECK.de.bedingungen]);

// Was kein Regex der Wand abdeckt, aber E-188 verbietet (garantie-recht.txt).
const GEIST: [RegExp, string][] = [
  [/\bbis\s+zu\b/i, "„bis zu“"],
  [/\b(capital\s*one|american\s+express|amex|chase|bank\s+of\s+america|boa|wells\s+fargo|citi(bank)?|mercury|brex)\b/i, "Bankname"],
  [/\b\d+\s*(%|prozent)/i, "Zinssatz/Prozent als Zahl"],
  [/\b(innerhalb|binnen)\s+(von\s+)?\d+/i, "Frist mit Ziffer"],
  [/\b\d+\s*(stunden|tage[n]?|werktage[n]?|wochen|monate[n]?)\b/i, "Dauer mit Ziffer"],
  [/\bziel-?(limit|rahmen)\b/i, "Ziel-Limit/Ziel-Rahmen"],
  [/\bempfohlen\b/i, "„empfohlen“"],
  // 27.10.2026 (E-439): „Unternehmensberatung“ ist erlaubt (Justin) — Gruppe bleibt gesperrt.
  [/beratungsgruppe|\bgroup\b|\bgruppe\b/i, "Selbstbezeichnung Gruppe"],
];
function wandUndGeist(name: string, text: string): void {
  const funde = wandPruefen(text);
  ok(`Wand: ${name}`, funde.length === 0, funde.map((f) => `${f.art} „${f.treffer}“`).join("; "));
  const geist = GEIST.filter(([m]) => m.test(text)).map(([, n]) => n);
  ok(`Geist: ${name}`, geist.length === 0, `${geist.join(", ")} in „${text.slice(0, 90)}…“`);
}
for (const [name, text] of deTexte) wandUndGeist(name, text);

// Englisch: dieselben Verbote wie scripts/seo-wortverbote-en.ts, das shared/fiaon-global.ts nicht liest.
const enTexte: string[] = [];
for (const g of GLOBAL_PAKETE) enTexte.push(g.en.name, g.en.fuer, g.en.dauer, ...g.en.leistungen);
enTexte.push(...GLOBAL_PFLICHTHINWEIS.en, GLOBAL_ROLLEN.en.fiaon, GLOBAL_ROLLEN.en.partner, GLOBAL_ROLLEN.en.kosten,
  GLOBAL_GELD_ZURUECK.en.titel, GLOBAL_GELD_ZURUECK.en.text, GLOBAL_GELD_ZURUECK.en.bedingungen);
// „personal guarantee" ist der Fachbegriff für die persönliche Haftung des Inhabers
// (Pflichthinweis) — kein Versprechen von FIAON. Alles andere mit guarantee bleibt verboten.
const EN_VERBOTEN = /(?<!personal )\bguarantee[sd]?\b|\badvice\b|\brecommend\w*|\baffiliate\w*|\bup\s+to\b|\b(capital\s*one|amex|american\s+express|chase|bank\s+of\s+america)\b|\b\d+\s*%/i;
const enTreffer = enTexte.filter((t) => EN_VERBOTEN.test(t));
ok(`Englisch: ${enTexte.length} Sätze ohne guarantee/advice/recommend/up to/Bankname/Prozent`, enTreffer.length === 0, enTreffer.join(" | "));

// ═══════════════════════════════════════════════════════════════════════════
// E-556 (08.12.2026), vorher → nachher: Vorher prüfte dieser Abschnitt Paket-Erwartungen an die Vertriebstexte (alle vier
// Paketpreise im Leitfaden, „einmalig“ je Paket in der Info-Mail, die drei Pflichthinweise im Leitfaden, Paketschlüssel und
// EINMALPREIS in der KI-Anweisung) — die sind gelöscht. Nachher: das EINE Produkt nach dem Team-Leitfaden vom 08.12.2026.
// Jeder Kundensatz (Leitfaden, Klappe „Angebot gemeinsam öffnen“) und jede Info-Mail-Fassung (3 Arten × Lead/Kaltakquise ×
// DE/CH/AT/ANDERES/unbekannt = 30) läuft durch Hauswand, Bank-Vorbehalt, Global-Regeln, Geist, die E-556-Wortliste und die
// Global-Wortwand (scripts/pruef-global-leitfaden.ts --text, je Land die passende Fläche); gesprochene Sätze dazu durch die
// Telefonregeln. Dazu: Länderregeln, die Schnittstellen für Teil A2 und C, der Kasten in global-logik.ts.
titel("4. VERTRIEBSTEXTE (shared/fiaon-global-vertrieb.ts) — E-556, das eine Produkt");
const ohneAnfuehrung = (t: string): string => t.replace(/[„“‚‘]/g, "");
/** Länder-Marken im Leitfaden („[DE/AT/CH]“, „[CH]“ …) und die Hinweise in Klammern — sie liest niemand vor. */
// E-576 (17.12.2026): dazu [DE/AT] (vorher [nur DE]) und [DE/AT/CH] (vorher [DE/CH]); [AT] und [nur DE] bleiben erkannt, damit ein
// Rückfall rot wird (Prüfung „keine [AT]-Marke mehr“ unten) statt still als Platzhalter durchzurutschen.
const MARKEN = /\s*\[(?:DE\/AT\/CH|DE\/AT|DE\/CH|AT|CH|nur DE|bestehende US-LLC|anderes Land)[^\]]*\]\s*/g;
/** Platzhalter wie im Gespräch (wie werkzeuge/leitfaden/leitfaden.mts) — erfundene Menschen, Nullnummer. */
const IM_GESPRAECH: [RegExp, string][] = [
  [/\[Nachname\]/g, "Berger"], [/\[Ihr Name\]/g, "Max Beispiel"], [/\[Gesprächsperson\]/g, "Erika Beispiel"], [/\[Tag\]/g, "Dienstag"],
  [/\[Uhrzeit\]/g, "10"], [/\[Nummer\]/g, "030 0000000"], [/\[gestern Abend\]/g, "gestern Abend"], [/\[so bald wie möglich\]/g, "so bald wie möglich"],
  [/\[Datum aus dem Angebot\]/g, "15.12.2026"], [/\[Datum\]/g, "15.12.2026"], // E-597: „[Datum]“ wie im Team-Wissen
  // E-597 (18.12.2026): Name UND Rolle im Einstieg (im Meeting: die Rolle „ändert alles“).
  [/\[Ihre Rolle\]/g, "Leitung Vertrieb"],
];
/** Ein Kundensatz so, wie er klingt: ohne Marken, ohne Anführung, Platzhalter eingesetzt. */
const vorgelesen = (t: string): string => IM_GESPRAECH.reduce((s, [re, w]) => s.replace(re, w), ohneAnfuehrung(t.replace(MARKEN, " ").replace(/\((?:im Erstanruf|im Erstgespräch)\)\s*/g, ""))).replace(/\s+/g, " ").trim();
/** Bei „„Frage“ [Marke] — „Antwort““ spricht der Mitarbeiter nur die Antwort; sonst den ganzen Satz. */
const gesprochen = (t: string): string => vorgelesen(t.match(/^„[^“]*“[^—]*—\s*(.*)$/)?.[1] ?? t);
/** Was E-556 (Bauplan Regel 2, Team-Leitfaden Abschnitt 9) in Kunden- und Teamtexten verbietet — über die Wände hinaus. */
const E556_WAND: [RegExp, string][] = [
  [/\bbis\s+zu\b/i, "„bis zu“"],
  [/festpreis|einmalpreis/i, "Festpreis/Einmalpreis"],
  [/\bpakete?\b|\bpaketpreis\w*|\bpaketwunsch/i, "Paket"],
  [/global\s+(?:struktur|banking|kapital|vip)\b/i, "alter Paketname"],
  [/garant/i, "Garantie"],
  [/keine\s+zusage|unverbindlich/i, "„keine Zusage“/„unverbindlich“"],
  [/\bberat(?:ung|en|er)\w*/i, "Beratung (→ Erstgespräch)"],
  [/kostenlos/i, "„kostenlos“ (→ kostenfrei)"],
  [/\bexpress\b/i, "„Express“ (→ Fast-Track)"],
  [/team\s+vor\s+ort/i, "„Team vor Ort“"],
  [/kartenleiter/i, "Kartenleiter"],
  [/steuerersparnis|steuern\s+sparen|steuervorteil/i, "Steuerversprechen"],
  [/kein\s+abo|keine\s+abbuchung/i, "„Kein Abo, keine Abbuchung“"],
  [/steuerberater|partner-?anw(?:a|ä)lt|liegen\s+bei\s+partnern/i, "Partner-Fachleute (bis Justin sie bestätigt)"],
  [/\bherr\s+schwarzott\b/i, "„Herr Schwarzott“ allein"],
  [/northwest/i, "Name des US-Gründungspartners"],
  [/(?:bank|institut)\w*\s+entscheidet|entscheidet\s+(?:allein\s+)?(?:die|das|der)\s+(?:bank|institut)/i, "Institut-Satz"],
  [/\b\d+(?:[.,]\d+)?\s?(?:%|prozent)/i, "Prozent als Zahl"],
];
const e556Funde = (t: string): string[] => E556_WAND.filter(([m]) => m.test(t)).map(([, n]) => n);
/** Österreich: kein Wort zu Finanzierung, Auszahlung, Konto, Karte, Kapital, Kredit, kein Betrag, nie „Unternehmensberatung“. */
const AT_WAND = /finanzierung|auszahlung|\bkont(?:o|en)\w*|karte|kapital|kredit|€|us-dollar|unternehmensberatung/i;
// E-556 Runde 2 (Fund K12), vorher → nachher: Hier stand eine Liste mit echten Vor- und Nachnamen von Mitarbeitern (als Wand) —
// neu im öffentlichen Repo. Nachher ohne Klarnamen: Als Personen stehen in Leitfaden, Klappe, KI-Anweisung und Copilot-Zeile nur
// die Platzhalter „[Gesprächsperson]“ und „[Ihr Name]“ sowie „Justin Schwarzott“ (Bauplan Regel 4); in der Info-Mail nur, was die
// Route einsetzt (hier erfundene Menschen). Geprüft an jeder Stelle, an der ein Text einen Menschen nennt, und an jeder Klammer.
/** Die Platzhalter des Leitfadens — jede andere Klammer (außer den Länder-Marken) wäre neu, vielleicht ein Name. */
const PLATZHALTER_ERLAUBT = new Set(["Nachname", "Ihr Name", "Gesprächsperson", "Tag", "Uhrzeit", "Nummer", "gestern Abend", "so bald wie möglich", "Datum aus dem Angebot", "Ihre Rolle", "Datum"]); // E-597: dazu „Ihre Rolle“
const MARKE_ERLAUBT = /^(?:DE\/AT\/CH|DE\/AT|DE\/CH|AT|CH|nur DE|bestehende US-LLC|anderes Land)(?:,|$)/; // E-576: dazu DE/AT/CH und DE/AT
/** Die Stellen, an denen ein Text einen Menschen nennt — und wer dort stehen darf. */
const PERSON_STELLEN: [RegExp, readonly string[]][] = [
  [/hier ist (.+?) von FIAON/g, ["[Ihr Name]"]],
  [/mein Name ist (.+?), /g, ["[Ihr Name]"]], // E-597: „Guten Tag Herr [Nachname], mein Name ist [Ihr Name], [Ihre Rolle] bei FIAON Global.“
  [/zeigt Ihnen (.+?) aus dem Büro/g, ["[Gesprächsperson]"]],
  [/aus dem Büro von (.+?) in dreißig/g, ["Justin Schwarzott"]],
  [/bespricht (.+?) im Erstgespräch/g, ["[Gesprächsperson]"]],
  [/prüft (.+?) Ihren Auftrag/g, ["Justin Schwarzott", "unser Compliance-Team"]], // E-570: geprüft wird von Compliance-Team und Geschäftsführung
  [/Anfrage; (.+?) stimmt den Termin/g, ["Justin Schwarzott"]],
  [/gebe sie an (.+?) weiter/g, ["Justin Schwarzott"]],
  [/\b(?:Herr|Frau) ([^\s,.;:“]+)/g, ["[Nachname]"]],
  [/([\p{L}-]+) Schwarzott/gu, ["Justin"]],
];
/** Personen-Funde in einem Text: unbekannte Klammern und Menschen an den PERSON_STELLEN, die dort nicht stehen dürfen. Rein. */
function personenFunde(roh: string): string[] {
  // „Herr Schwarzott“ steht nur als Verbot in Anführung („„Herr Schwarzott“ allein → …“) — als Verbot erlaubt.
  const t = roh.replace(/„Herr Schwarzott“/g, "");
  const funde: string[] = [];
  // Ein Platzhalter enthält nie ein Anführungszeichen — so bleiben die JSON-Listen der KI-Anweisung („["3 kluge Fragen …"]“) außen vor.
  for (const m of t.matchAll(/\[([^\]"\n]+)\]/g)) if (!PLATZHALTER_ERLAUBT.has(m[1]) && !MARKE_ERLAUBT.test(m[1])) funde.push(`Klammer „[${m[1]}]“`);
  for (const [muster, erlaubt] of PERSON_STELLEN) for (const m of t.matchAll(muster)) if (!erlaubt.includes(m[1])) funde.push(`„${m[0]}“`);
  return funde;
}
// Gegenproben (erfundene Menschen): Die Prüfung fängt einen Namen an jeder Personen-Stelle und in einer Klammer.
gleich("K12 Gegenprobe: personenFunde fängt Namen an den Personen-Stellen und in Klammern, lässt Platzhalter und Justin Schwarzott durch",
  [personenFunde("„Guten Tag Herr [Nachname], hier ist [Ihr Name] von FIAON Global.“").length, personenFunde("„Im Erstgespräch zeigt Ihnen [Gesprächsperson] aus dem Büro von Justin Schwarzott in dreißig Minuten …“").length,
    personenFunde("„Das bespricht Erika Beispiel im Erstgespräch genau mit Ihnen.“").length, personenFunde("hier ist Max Muster von FIAON Global").length,
    personenFunde("Am [Tag] fragt [Erika] nach.").length, personenFunde("„Herr Schwarzott“ allein → „Justin Schwarzott“").length, personenFunde("Beispiel Schwarzott meldet sich").length],
  [0, 0, 1, 1, 1, 0, 1]);
const SIE_FORM = /\b(?:du|dein|deine|deinen|deinem|dir|dich)\b/i;

/** Viele Fälle, eine Zeile je Regel: sammeln, dann auswerten (wie pruef-lead-mails.ts). */
const sammel = new Map<string, string[]>();
const regel = (name: string, bedingung: boolean, fall: string): void => { if (!sammel.has(name)) sammel.set(name, []); if (!bedingung) sammel.get(name)!.push(fall); };
const sammelAus = (n: number): void => {
  sammel.forEach((faelle, name) => ok(`${name} (${n} Fälle)`, faelle.length === 0, `${faelle.length}× z. B. ${faelle.slice(0, 3).join(" | ")}`));
  sammel.clear();
};
/** Die Zeilen für die Global-Wortwand — je Fläche (Österreich und Schweiz haben eigene ORT-Regeln). */
type Flaeche = "unterseite" | "schweiz" | "oesterreich";
const wandZeilen: Record<Flaeche, Set<string>> = { unterseite: new Set(), schweiz: new Set(), oesterreich: new Set() };

// ── 4a. Der Leitfaden (Klappe „Der Leitfaden fürs Firmengespräch“) ──────────
const leitfaden = globalLeitfaden();
// E-597 (18.12.2026, Team-Meeting), vorher → nachher: „Erstanruf: Begrüßung und Bestätigung“, „Erstanruf: Nutzen und Termin“,
// „Erstanruf: Festmachen“, „Erstgespräch: den Weg zeigen“, „Angebot und Abschluss“ (Ziel des Erstanrufs: nur ein Termin) → der Anruf
// ist das Gespräch: Begrüßung und Einstieg, zuhören, den Weg zeigen, Abschluss mit der Prüfungsseite; Rückruf oder Termin nur ohne Zeit.
const BLOECKE_SOLL = ["Vor jedem Anruf", "Der Anruf: Begrüßung und Einstieg", "Der Anruf: zuhören — 90 % er, 10 % du", "Der Anruf: den Weg zeigen",
  "Abschluss: die Prüfung", "Keine Zeit jetzt: Rückruf oder Termin", "Einwände", "Was du nie sagst"];
const ABSCHLUSS_BLOCK = "Abschluss: die Prüfung";
gleich("Leitfaden (E-597): die acht Blöcke des neuen Anrufs, in dieser Reihenfolge", leitfaden.map((b) => b.t), BLOECKE_SOLL);
const kundensaetze = leitfaden.flatMap((b) => b.s.filter((s) => s.kunde).map((s) => ({ block: b.t, text: s.text })));
const anweisungen = leitfaden.flatMap((b) => b.s.filter((s) => !s.kunde).map((s) => ({ block: b.t, text: s.text })));
ok("Leitfaden: Kundensätze UND Anweisungen", kundensaetze.length >= 30 && anweisungen.length >= 20, `${kundensaetze.length} Kundensätze, ${anweisungen.length} Anweisungen`);
ok("Leitfaden: „Was du nie sagst“ hat nur Anweisungen", leitfaden.find((b) => b.t === "Was du nie sagst")!.s.every((s) => !s.kunde));
for (const { block, text } of kundensaetze) {
  const fall = `${block}: „${text.slice(0, 60)}…“`;
  const t = ohneAnfuehrung(text);
  regel("Leitfaden-Kundensätze: Hauswand (wandPruefen) ohne Fund", wandPruefen(t).length === 0, `${fall} → ${wandPruefen(t).map((f) => f.treffer).join(", ")}`);
  regel("Leitfaden-Kundensätze: kein Bank-Vorbehalt", !radarBankVorbehalt(t), `${fall} → ${radarBankVorbehalt(t)}`);
  regel("Leitfaden-Kundensätze: Global-Regeln (globalWortPruefen) ohne Fund", globalWortPruefen(t).length === 0, `${fall} → ${globalWortPruefen(t).map((f) => f.treffer).join(", ")}`);
  regel("Leitfaden-Kundensätze: Geist (bis zu, Bankname, Prozent, Frist mit Ziffer …)", !GEIST.some(([m, n]) => n !== "Dauer mit Ziffer" && m.test(t)), fall);
  regel("Leitfaden-Kundensätze: E-556-Wortliste ohne Fund", e556Funde(t).length === 0, `${fall} → ${e556Funde(t).join(", ")}`);
  regel("Leitfaden-Kundensätze: Sie-Form", !SIE_FORM.test(vorgelesen(text)), fall);
  // Wie der Leitfaden-Prüfer des Teams (werkzeuge/leitfaden/leitfaden.mts): Telefonregeln der Prüf-KI und die Worthygiene.
  const sprech = gesprochen(text);
  // Länder: Geprüft wird, was der Mitarbeiter SAGT (bei Einwänden die Antwort) — die Frage des Kunden („Bekomme ich ein US-Konto …?“)
  // ist nicht unser Satz.
  // E-576 (17.12.2026), vorher → nachher: Vorher hörte ein Kunde aus Österreich [AT] und alles ohne Marke außerhalb des Angebots-Blocks,
  // beides ohne Finanzierung, Konto, Karte, Kapital, Betrag (AT_WAND). Nachher hört er die Sätze für Deutschland ([DE/AT], [DE/AT/CH]);
  // eine [AT]-Marke gibt es nicht mehr. AT_WAND bleibt für Sätze ohne Marke (die hört auch, wessen Land noch unklar ist: „bis dahin
  // nichts zu Konto, Karte und Beträgen“), für die bestehende US-LLC und für ein anderes Land (persönlicher Weg).
  const marke = text.match(/\[(DE\/AT\/CH|DE\/AT|DE\/CH|AT|CH|nur DE|bestehende US-LLC|anderes Land)[^\]]*\]/)?.[1] ?? null;
  regel("Leitfaden-Kundensätze: Telefonregeln (telefonRegeln) ohne Fund", telefonRegeln(sprech).length === 0, `${fall} → ${telefonRegeln(sprech).map((p) => `${p.schwere}:${p.regel}`).join(", ")}`);
  // E-556 Runde 3 (Fund K2-2), vorher → nachher: Runde 2 nahm hier „Unternehmensberatung“ aus der Worthygiene aus (der Kaltakquise-
  // Einstieg [DE/CH] war POSITIONIERUNG wörtlich). Der Einstieg kommt jetzt ohne das Wort aus — die Ausnahme ist wieder weg, jeder
  // gesprochene Satz besteht die Worthygiene wie im Leitfaden-Prüfer des Teams (werkzeuge/leitfaden/leitfaden.mts).
  regel("Leitfaden-Kundensätze: Worthygiene ohne Fund — ohne Ausnahme (K2-2)", worthygiene(sprech).length === 0, `${fall} → ${worthygiene(sprech).join(", ")}`);
  const fuerAlle = marke === null && block !== ABSCHLUSS_BLOCK;
  regel("Leitfaden (E-576): keine Marke [AT] oder [nur DE] mehr — Österreich hört die Sätze für Deutschland ([DE/AT], [DE/AT/CH])", marke !== "AT" && marke !== "nur DE", fall);
  if (fuerAlle || marke === "bestehende US-LLC" || marke === "anderes Land") regel("Leitfaden: Sätze ohne Länder-Marke (Land noch unklar), für die bestehende US-LLC und für ein anderes Land ohne Finanzierung, Konto, Karte, Kapital, Betrag, „Unternehmensberatung“", !AT_WAND.test(sprech), fall);
  if (marke === "CH") regel("Leitfaden: Sätze für die Schweiz ohne Konto- und Kartenwort", !/\bkont(?:o|en)\w*|karte/i.test(sprech), fall);
  // Die Global-Wortwand: Sätze ohne Marke gelten überall; [DE/AT] und [DE/AT/CH] wie Deutschland (Fläche „unterseite“), [DE/AT/CH],
  // [DE/CH] und [CH] dazu in der Schweiz. E-576 (17.12.2026), vorher → nachher: Vorher liefen [AT]-Sätze über die Fläche „oesterreich“
  // (die ORT-Regeln der Österreich-Seite auf fiaon.com) → nachher prüft sie keinen Satz mit Länder-Marke mehr; sie bleibt die strengste
  // Fläche für Sätze ohne Marke, für die bestehende US-LLC und für ein anderes Land (wie AT_WAND oben).
  const z = vorgelesen(text);
  if (marke === null || marke === "DE/AT" || marke === "DE/AT/CH" || marke === "DE/CH" || marke === "bestehende US-LLC" || marke === "anderes Land") wandZeilen.unterseite.add(z);
  if (marke === null || marke === "DE/AT/CH" || marke === "DE/CH" || marke === "CH" || marke === "bestehende US-LLC") wandZeilen.schweiz.add(z);
  if (fuerAlle || marke === "bestehende US-LLC" || marke === "anderes Land") wandZeilen.oesterreich.add(z);
}
sammelAus(kundensaetze.length);
// E-556 Runde 2 (Fund K12): vorher gegen eine Liste echter Namen geprüft → nachher ohne Klarnamen (personenFunde, oben).
for (const { block, text } of [...kundensaetze, ...anweisungen]) regel("Leitfaden: als Personen nur „[Gesprächsperson]“, „[Ihr Name]“ und Justin Schwarzott (keine Klarnamen, Bauplan Regel 4, Fund K12)", personenFunde(text).length === 0, `${block}: ${personenFunde(text).join(", ")}`);
sammelAus(kundensaetze.length + anweisungen.length);
{
  const kundenText = kundensaetze.map((x) => x.text).join("\n");
  const alles = [...kundensaetze, ...anweisungen].map((x) => x.text).join("\n");
  // Die festen Sätze stehen per Import drin — wortgleich (Bauplan Regel 1).
  // E-576 (17.12.2026), vorher → nachher: HONORAR-AT, POSITIONIERUNG-AT (ganz) und S17 waren Pflicht (die Österreich-Fassungen) → sie
  // stehen nicht mehr im Leitfaden (Prüfung „E-576 … Österreich-Sätze“ unten); der Kaltakquise-Einstieg behält den ersten Satz von
  // POSITIONIERUNG-AT (Prüfung K2-2).
  const pflicht: [string, string][] = [
    // E-597 (18.12.2026): S12, honorarVorab, S5-C und UNTERLAGEN-ZUERST in der Prüfungs-Fassung (pruefFassung — nur die „Angebot“-Stelle
    // ersetzt, unten geprüft), vorher die festen Sätze selbst.
    ["Rolle (beleg rolle)", beleg("rolle")], ["S12 (Prüfungs-Fassung)", pruefFassung(satz("S12"))], ["HONORAR-SCHLUSS", weitererSatz("HONORAR-SCHLUSS")],
    ["Honorar vorab (beleg, Prüfungs-Fassung)", pruefFassung(beleg("honorarVorab"))], ["S7 mit der Frist-Zeile", `${satz("S7")} ${GELD_ZURUECK.de.mittel[0]}`], ["S2", satz("S2")],
    ["S5-C (Prüfungs-Fassung)", pruefFassung(satz("S5-C"))], ["KONTO-CH", weitererSatz("KONTO-CH")], ["S10", satz("S10")], ["Für wen nicht (beleg)", beleg("fuerWenNicht")],
    ["LEITSATZ", weitererSatz("LEITSATZ")],
    ["MIAMI", weitererSatz("MIAMI")], ["UNTERLAGEN-ZUERST (Prüfungs-Fassung)", pruefFassung(weitererSatz("UNTERLAGEN-ZUERST"))], ["SCHLUSS", weitererSatz("SCHLUSS")],
    ["Registernummer", `Companies House, Nr. ${FIAON_FIRMA.companyNo}`],
    // E-597: „… Sie wählen ihn in Ihrem Angebot.“ → „… auf Ihrer Prüfungsseite.“
    ["Fast-Track mit Betrag aus SAETZE_BETRAEGE", `Fast-Track auf Wunsch: ${SAETZE_BETRAEGE.de.fastTrack} für Vorrang in allen Schritten. Sie wählen ihn auf Ihrer Prüfungsseite.`],
  ];
  for (const [name, s] of pflicht) regel("Leitfaden: die festen Sätze wortgleich aus shared/fiaon-global-saetze.ts", kundenText.includes(s), name);
  for (const x of sechsSchritte("de", "DE").schritte) regel("Leitfaden: die sechs Schritte für Deutschland, „Was wir tun“ ganz (Satz + Bedingung)", kundenText.includes(`Schritt ${x.nr} · ${x.titel}`) && kundenText.includes(pruefFassung(`${x.satz} ${x.bedingung}`)), `Schritt ${x.nr}`);
  sammelAus(pflicht.length + 6);
  // E-597: Die Prüfungs-Fassung ersetzt in jedem dieser festen Sätze genau die „Angebot“-Stelle — und sonst nichts (Bauplan Regel 1).
  {
    const fest = [satz("S12"), beleg("honorarVorab"), satz("S5-C"), weitererSatz("UNTERLAGEN-ZUERST"), sechsSchritte("de", "DE").schritte.find((x) => x.nr === 5)!.bedingung];
    const ohne = [beleg("rolle"), satz("S2"), satz("S7"), satz("S10"), weitererSatz("HONORAR-SCHLUSS"), weitererSatz("KONTO-CH"), weitererSatz("MIAMI"), weitererSatz("SCHLUSS")];
    const vorne = (a: string, b: string): number => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i; };
    ok("Leitfaden (E-597): pruefFassung trifft S12, honorarVorab, S5-C, UNTERLAGEN-ZUERST und Schritt 5 — danach kein „Angebot“, der Anfang bis zur Ersatzstelle Zeichen für Zeichen",
      fest.every((f) => /Angebot/.test(f) && pruefFassung(f) !== f && !/Angebot/.test(pruefFassung(f)) && vorne(f, pruefFassung(f)) >= f.lastIndexOf(". ", f.indexOf("Angebot")) )
      && ohne.every((f) => pruefFassung(f) === f), fest.map((f) => pruefFassung(f).slice(-70)).join(" | "));
    gleich("Leitfaden (E-597): die Prüfungs-Fassungen wie im Team-Wissen (12_Team/Team-Wissen)",
      [pruefFassung(beleg("honorarVorab")), pruefFassung(satz("S5-C")), pruefFassung(weitererSatz("UNTERLAGEN-ZUERST"))],
      ["Ihr Honorar steht als Betrag auf Ihrer Prüfungsseite, bevor Sie unterschreiben.", "Was FIAON für Ihre Finanzierung einbringt, steht verbindlich auf Ihrer Prüfungsseite und in Ihrem Vertrag.",
        "Wir prüfen zuerst Ihre Unterlagen. Danach melden wir uns persönlich bei Ihnen."]);
  }
  // E-556 Regel 1: WEITERE_SAETZE.ZAHLUNG nur mit dem ersten Satz — „Kein Abo, keine Abbuchung.“ sagt der Team-Leitfaden nicht.
  const zahlung = `Sie zahlen per Rechnung und Überweisung an die ${FIAON_FIRMA.name}.`;
  ok("Leitfaden: Zahlung = der erste Satz von WEITERE_SAETZE.ZAHLUNG, ohne „Kein Abo, keine Abbuchung“", WEITERE_SAETZE.ZAHLUNG.de.startsWith(zahlung) && kundenText.includes(zahlung) && !kundenText.includes(WEITERE_SAETZE.ZAHLUNG.de));
  // E-597 (18.12.2026), vorher → nachher: „Guten Tag Herr [Nachname], hier ist [Ihr Name] von FIAON Global.“ → Name UND Rolle.
  ok("Leitfaden (E-597): Begrüßung wörtlich mit Name und Rolle, Platzhalter statt Namen", kundenText.includes("„Guten Tag Herr [Nachname], mein Name ist [Ihr Name], [Ihre Rolle] bei FIAON Global.“") && kundenText.includes("Passt es gerade für drei Minuten?") && kundenText.includes("In welchem Land haben Sie Ihren Wohnsitz?")
    && !kundenText.includes("hier ist [Ihr Name] von FIAON Global"));
  // E-556 Runde 2 (Fund K5): der Einstieg für die Kaltakquise — nur feste Sätze, nie „Sie hatten sich gemeldet“.
  {
    // E-597 (18.12.2026): der Block heißt „Der Anruf: Begrüßung und Einstieg“; der Lead-Satz ist Justins Einstieg aus dem Meeting.
    const b2 = leitfaden.find((b) => b.t === "Der Anruf: Begrüßung und Einstieg")!.s;
    const stelle = (re: RegExp): number => b2.findIndex((s) => re.test(s.text));
    const leadHinweis = stelle(/^Hat er sich selbst gemeldet/), leadSatz = stelle(/^\[DE\/AT\/CH\] „Herr \[Nachname\], ich habe gesehen, Sie haben sich bei uns gemeldet/);
    // E-556 Runde 3 (Funde K2-1 und K2-2), vorher → nachher: Vorher „[DE/CH] POSITIONIERUNG …“ und „[AT] POSITIONIERUNG-AT …“ als zwei
    // Einstiege, „Land noch unklar: die Fassung für Österreich“. Nachher EIN Einstieg (der erste Satz von POSITIONIERUNG-AT und die
    // Frage) ohne Marke, Österreich als Anweisung „keine Kaltakquise“, Land unklar → zuerst nach dem Wohnsitz fragen.
    // E-597: „nie „Sie hatten sich gemeldet““ → „nie „Sie haben sich gemeldet““ (der Lead-Satz sagt jetzt „Sie haben sich …“).
    const kalt = stelle(/^Kaltakquise \(nur Deutschland und Schweiz\) — er hat sich NICHT gemeldet: nie „Sie haben sich gemeldet“/);
    const ERSTER_SATZ_AT = weitererSatz("POSITIONIERUNG-AT").split(/(?<=\.)\s+/)[0];
    const KALT_EINSTIEG = `„${ERSTER_SATZ_AT} Passt es gerade für drei Minuten?“`;
    const kaltSatz = b2.findIndex((s) => s.kunde && s.text === KALT_EINSTIEG);
    const kaltAt = b2.findIndex((s) => !s.kunde && s.text === "Österreich: keine Kaltakquise — eine Firma aus Österreich rufst du nur an, wenn sie sich selbst gemeldet hat (Business-Lead).");
    const landUnklar = b2.findIndex((s) => !s.kunde && s.text === "Land noch unklar: zuerst nach dem Wohnsitz fragen.");
    ok("Leitfaden (K5, E-597): „Sie haben sich … gemeldet“ nur beim Lead — die Anweisung steht direkt davor", leadHinweis >= 0 && !b2[leadHinweis].kunde && leadSatz === leadHinweis + 1);
    ok("Leitfaden (K2-2): Kaltakquise — Anweisung (nur Deutschland und Schweiz, nie „Sie hatten sich gemeldet“), dann EIN Einstieg: der erste Satz von POSITIONIERUNG-AT und „Passt es gerade für drei Minuten?“",
      kalt > leadSatz && !b2[kalt].kunde && kaltSatz === kalt + 1 && ERSTER_SATZ_AT === "FIAON Global gründet Ihre US-Gesellschaft, holt jede Unterlage ein und übernimmt im ersten Jahr Fristen und Meldungen.", KALT_EINSTIEG);
    ok("Leitfaden (K2-2): der Einstieg nur aus festen Sätzen — ohne „Unternehmensberatung“, ohne Finanzierung, ohne Länder-Marke; POSITIONIERUNG steht nicht mehr in der Klappe",
      !/beratung|finanzierung|\[/i.test(KALT_EINSTIEG) && !kundensaetze.some((x) => x.text.includes(weitererSatz("POSITIONIERUNG"))) && kundensaetze.filter((x) => x.text.includes("Passt es gerade für drei Minuten?")).length === 1); // E-597: vorher 2 (auch der Lead-Satz)
    ok("Leitfaden (K2-1): Österreich — kein Einstieg für die Kaltakquise mehr, nur die Anweisung „keine Kaltakquise … nur, wenn sie sich selbst gemeldet hat“ (direkt nach dem Einstieg)",
      kaltAt === kalt + 2 && !kundensaetze.some((x) => /^\[AT\][^\n]*Passt es gerade/.test(x.text)));
    ok("Leitfaden (K2-2): Land unklar → zuerst nach dem Wohnsitz fragen (nicht mehr „die Fassung für Österreich“)", landUnklar === kalt + 3 && !b2.some((s) => /die Fassung für Österreich/.test(s.text)));
    ok("Leitfaden (K5, E-597): „Sie haben sich … gemeldet“ steht genau einmal (nur der Lead-Satz), „Sie hatten sich gemeldet“ gar nicht mehr", kundensaetze.filter((x) => /haben sich [^“]*gemeldet/.test(x.text)).length === 1 && !kundensaetze.some((x) => /hatten sich [^“]*gemeldet/.test(x.text)));
  }
  // E-576 (17.12.2026), vorher → nachher: zwei Fassungen ([DE/CH] „… den Weg … und was er kostet“, [AT] „… wie wir Ihre US-Gesellschaft
  // gründen“) → EINE für Deutschland, Österreich und die Schweiz.
  ok("Leitfaden (E-576): Nutzen und Termin — EINE Fassung für Deutschland, Österreich und die Schweiz, mit der Gesprächsperson, zwei Zeiten; keine Österreich-Fassung mehr",
    /\[DE\/AT\/CH\] „Im Erstgespräch zeigt Ihnen \[Gesprächsperson\] aus dem Büro von Justin Schwarzott in dreißig Minuten den Weg zu Ihrer US-Gesellschaft und was er kostet\. Am \[Tag\] um \[Uhrzeit\] Uhr oder am \[Tag\] um \[Uhrzeit\] Uhr ist ein Termin frei\./.test(kundenText)
    && !/wie wir Ihre US-Gesellschaft gründen/.test(kundenText) && kundensaetze.filter((x) => /„Im Erstgespräch zeigt Ihnen/.test(x.text)).length === 1);
  ok("Leitfaden: gebucht wird mit „Termin bei Justin eintragen“ — in die freien Zeiten der Gesprächsperson", anweisungen.some((x) => x.text.includes("„Termin bei Justin eintragen“") && x.text.includes("freien Zeiten der Gesprächsperson")));
  ok("Leitfaden: Plattform-Telefon nennt „Zu Beginn sagen“ und „Ohne Aufzeichnung fortsetzen“, zitiert den Aufnahme-Satz aber nicht", anweisungen.some((x) => x.text.includes("„Zu Beginn sagen“") && x.text.includes("„Ohne Aufzeichnung fortsetzen“")) && !/aufgezeichnet|Qualitätssicherung/.test(alles));
  ok("Leitfaden: WhatsApp nur mit dem Satz beim Häkchen (per Import, als Anweisung)", anweisungen.some((x) => x.text.includes(GLOBAL_WA_TELEFON_SATZ.de) && /Häkchen/.test(x.text)) && !kundensaetze.some((x) => x.text.includes(GLOBAL_WA_TELEFON_SATZ.de)));
  ok("Leitfaden: Abschluss — „eingereicht“, nur Justin nimmt an, nie „freigegeben“ beim Selbst-Angebot", anweisungen.some((x) => /„eingereicht“/.test(x.text) && /NUR Justin/.test(x.text) && /nie „freigegeben“/.test(x.text)) && !/freigegeben/.test(kundenText));
  ok("Leitfaden: Geld zurück mit dem Hinweis auf die Verträge ab 16.11. (Fassung E-512)", anweisungen.some((x) => x.text.includes("ab 16.11.") && x.text.includes("E-512")));
  ok("Leitfaden: neue Texte sagen „Justin Schwarzott“, nie „Herr Schwarzott“ allein", !/Herr Schwarzott/.test(kundenText) && /Justin Schwarzott/.test(kundenText));
  // Was nie gesagt wird, steht NUR in „Was du nie sagst“ — als Verbot, mit dem besseren Satz.
  const nie = leitfaden.find((b) => b.t === "Was du nie sagst")!.s.map((s) => s.text).join("\n");
  const ausserhalb = leitfaden.filter((b) => b.t !== "Was du nie sagst").flatMap((b) => b.s.map((s) => s.text)).join("\n");
  ok("Leitfaden: Paket, Festpreis, Einmalpreis, Team vor Ort, Kein Abo, Partner-Steuerberater, Kartenleiter, Express, kostenlos nur in „Was du nie sagst“",
    !/\bpakete?\b|festpreis|einmalpreis|team vor ort|kein abo|steuerberater|kartenleiter|\bexpress\b|kostenlos|global vip|unverbindlich|keine zusage/i.test(ausserhalb));
  const NIE_SOLL = ["„bis zu …“", "„Festpreis“", "„Einmalpreis“", "„Pakete“", "„garantiert“", "„Das Institut entscheidet“", "„entscheidet allein das Institut“",
    "„keine Zusage“", "„unverbindlich“", "„Beratung“", "„Beratungsgespräch“", "„kostenlos“ → „kostenfrei“", "„Express“ → „Fast-Track“", "„Team vor Ort“",
    "„Kartenleiter“", "„Steuerersparnis“", "„Kein Abo, keine Abbuchung“", "„Partner-Steuerberater“", "„Partner-Anwälte“", "„Herr Schwarzott“",
    "Österreich:", "Schweiz:", "Land unbekannt", "Banknamen", "Limits", "Prozente als Zahl", "Visum"];
  for (const w of NIE_SOLL) regel("„Was du nie sagst“: jedes Verbot aus Bauplan Regel 2 und den Länderregeln steht drin", nie.includes(w), w);
  sammelAus(NIE_SOLL.length);
  // ── E-576 (17.12.2026, Justin 16.12.: „Österreich FMA Regel löschen und behandeln wie jeden Klienten“) ─────────────────────────────
  // Vorher → nachher: Österreich hatte eigene Sätze ([AT] POSITIONIERUNG-AT, S17, HONORAR-AT) und das Verbot „nie Finanzierung, Konto,
  // Karte, Beträge“; „Land unbekannt“ hieß „so vorsichtig wie bei Österreich“ → Österreich wie Deutschland. Es bleibt: keine Kaltakquise
  // nach Österreich (E-458, oben K2-1), und der Honorarrechner gilt weiter nur für Deutschland und die Schweiz.
  {
    const marken = [...alles.matchAll(/\[([^\]"\n]+)\]/g)].map((m) => m[1]).filter((m) => MARKE_ERLAUBT.test(m));
    ok("Leitfaden (E-576): keine Marke [AT] und [nur DE] mehr; Konten und Karten [DE/AT], Finanzierung [DE/AT/CH]",
      !marken.some((m) => /^(?:AT|nur DE)(?:,|$)/.test(m)) && marken.includes("DE/AT") && marken.includes("DE/AT/CH"), marken.join(" · "));
    ok("Leitfaden (E-576): die sechs Schritte mit den neuen Marken — 3 und 4 [DE/AT], 5 und 6 [DE/AT/CH], 1 und 2 ohne Marke",
      sechsSchritte("de", "DE").schritte.every((x) => kundenText.includes(`Schritt ${x.nr} · ${x.titel}${x.nr === 3 || x.nr === 4 ? " [DE/AT]" : x.nr >= 5 ? " [DE/AT/CH]" : ""} — „`)));
    ok("Leitfaden (E-576): [DE/CH] nur noch am Honorarrechner — der nimmt aus Österreich nur eine Anfrage an",
      kundensaetze.filter((x) => /\[DE\/CH[\],]/.test(x.text)).every((x) => /Honorarrechner/.test(x.text)) && kundensaetze.some((x) => /^\[DE\/CH\] „Ihr Honorar sehen Sie vorab im Honorarrechner/.test(x.text)));
    ok("Leitfaden (E-576): die Österreich-Sätze POSITIONIERUNG-AT (ganz), S17 und HONORAR-AT stehen nicht mehr drin — der Kaltakquise-Einstieg behält den ersten Satz von POSITIONIERUNG-AT",
      !alles.includes(weitererSatz("POSITIONIERUNG-AT")) && !alles.includes(satz("S17")) && !alles.includes(weitererSatz("HONORAR-AT"))
      && kundenText.includes(`„${weitererSatz("POSITIONIERUNG-AT").split(/(?<=\.)\s+/)[0]} Passt es gerade für drei Minuten?“`));
    ok("Leitfaden (E-576): kein Österreich-Verbot mehr — weder „nur den Termin vereinbaren“ noch „statt der sechs Schritte“ noch „Österreich: nie …“ oder „so vorsichtig wie bei Österreich“",
      !/nur den Termin vereinbaren|statt der sechs Schritte|Österreich: nie|so vorsichtig wie (?:bei )?Österreich/.test(alles));
    ok("Leitfaden (E-576): „Was du nie sagst“ — „Österreich: wie Deutschland — dieselben Sätze, dasselbe Angebot.“ und „Land unbekannt: zuerst nach dem Wohnsitz fragen …“",
      nie.includes("Österreich: wie Deutschland — dieselben Sätze, dasselbe Angebot.") && nie.includes("Land unbekannt: zuerst nach dem Wohnsitz fragen — bis dahin nichts zu Konto, Karte und Beträgen."));
    ok("Leitfaden (E-576): vor jedem Anruf — Länderregel nur noch für +41 (Schweiz); +43 (Österreich) wie Deutschland, aber keine Kaltakquise",
      anweisungen.some((x) => x.block === "Vor jedem Anruf" && x.text.startsWith("Vorwahl +41 (Schweiz)? Dann gilt die Länderregel unten bei „Was du nie sagst“.") && x.text.includes("Vorwahl +43 (Österreich): dieselben Sätze wie für Deutschland — aber keine Kaltakquise.")));
    ok("Leitfaden (E-576): „Ich wohne in Österreich. Geht das?“ — ein klares Ja (vorher POSITIONIERUNG-AT)",
      kundensaetze.some((x) => x.text === "„Ich wohne in Österreich. Geht das?“ — „Ja, sehr gern. Wir begleiten Unternehmer aus Deutschland, Österreich und der Schweiz.“"));
    ok("Leitfaden (E-576): „eingereicht“ gilt sicher nur beim Honorarrechner — die Anweisung sagt es",
      anweisungen.some((x) => x.text.startsWith("Beim Honorarrechner heißt die Unterschrift „eingereicht“")));
  }
  // ── E-597 (18.12.2026, Team-Meeting): Der Anruf IST das Gespräch ─────────────────────────────────────────────────────────────
  // Vorher → nachher: Ziel des Erstanrufs „ein fester Termin fürs Erstgespräch — mehr nicht“, Kosten „bespricht [Gesprächsperson] im
  // Erstgespräch“, Compliance „antwortet innerhalb von sieben Tagen per E-Mail“ → das ganze Gespräch im ersten Anruf, die Prüfungsseite
  // per E-Mail, Folgetermin, Ergebnis „meist innerhalb weniger Stunden, sonst innerhalb von ein bis drei Werktagen — persönlich von mir“.
  {
    const block = (t: string) => leitfaden.find((b) => b.t === t)?.s ?? [];
    const vor = block("Vor jedem Anruf"), ein = block("Der Anruf: Begrüßung und Einstieg"), zu = block("Der Anruf: zuhören — 90 % er, 10 % du");
    ok("Leitfaden (E-597): das Ziel — du führst das ganze Gespräch selbst, Prüfungsseite und Folgetermin im selben Anruf; kein „nur ein Termin“ mehr",
      /^Dein Ziel: Du führst das ganze Gespräch selbst/.test(vor[0]?.text ?? "") && /Prüfungsseite per E-Mail/.test(vor[0]?.text ?? "") && /Folgetermin/.test(vor[0]?.text ?? "")
      && /nie „Das klären wir im nächsten Gespräch“/.test(vor[0]?.text ?? "") && !/Termin fürs Erstgespräch — mehr nicht|spricht die Gesprächsperson im Erstgespräch/.test(alles));
    ok("Leitfaden (E-597): Justins Einstieg wörtlich — persönlich die Zeit nehmen, nicht ins Team abgeben, „Ich schenke Ihnen jetzt zehn Minuten — worum geht es Ihnen?“",
      kundensaetze.some((x) => x.text === "[DE/AT/CH] „Herr [Nachname], ich habe gesehen, Sie haben sich bei uns gemeldet — es ging um Ihre eigene US-Gesellschaft und Kapital. Ich wollte mir unbedingt persönlich die Zeit nehmen und Sie nicht irgendwo ins Team abgeben. Ich schenke Ihnen jetzt zehn Minuten — worum geht es Ihnen?“")
      && anweisungen.some((x) => x.text.startsWith("„und Kapital“ nur, wenn er im Formular Kapital angekreuzt hat")));
    const name = ein.findIndex((x) => x.kunde && x.text.includes("mein Name ist [Ihr Name], [Ihre Rolle] bei FIAON Global"));
    const aufnahme = ein.findIndex((x) => !x.kunde && x.text.includes("„Zu Beginn sagen“"));
    const anliegen = ein.findIndex((x) => x.kunde && x.text.includes("ich habe gesehen, Sie haben sich bei uns gemeldet"));
    ok("Leitfaden (E-597, § 201 StGB): erst Name und Rolle, gleich danach der Aufnahme-Satz („Zu Beginn sagen“), erst dann das Anliegen",
      name === 0 && aufnahme === name + 2 && anliegen > aufnahme && /Rolle/.test(ein[1]?.text ?? "") && /Nie eine Rolle, die du nicht hast/.test(ein[1]?.text ?? ""));
    ok("Leitfaden (E-597): zuhören — 90 % er, 10 % du; das Persönliche aufgreifen; eine Lösung statt „nächstes Gespräch“; nur Fragen als Kundensätze",
      /90 % er, 10 % du/.test(zu[0]?.text ?? "") && zu.some((x) => /Familie, seine Geschichte, der echte Grund für das Kapital/.test(x.text)) && zu.some((x) => /^Sei kompetent: Auf seine Fragen gibst du jetzt eine Lösung/.test(x.text))
      && zu.filter((x) => x.kunde).length >= 4 && zu.filter((x) => x.kunde).every((x) => /\?“$/.test(x.text)));
    // Zum Kunden nie „Angebot“ — außer in den festen Sätzen (Zeichen für Zeichen, Bauplan Regel 1; die Prüfungs-Fassung gibt Justin frei)
    // Auch die festen Sätze (Prüfungs-Fassung, pruefFassung) und der Zweitweg Honorarrechner — der Knopf auf fiaon.com heißt noch
    // „Angebot anfordern“, das nennt nur die Anweisung. Geprüft wird, was der Kunde HÖRT (Platzhalter eingesetzt).
    const mitAngebot = kundensaetze.filter((x) => /angebot/i.test(vorgelesen(x.text)));
    const angebotDarin = (t: string): boolean => /angebot/i.test(t.replace(/„(?:Persönliches Angebot erstellen|Angebot gemeinsam öffnen|Angebot anfordern)“/g, ""));
    ok("Leitfaden (E-597): zum Kunden nie „Angebot“ — kein Kundensatz (auch nicht die festen Sätze, der Honorarrechner oder die Sonderwege)",
      kundensaetze.length >= 30 && mitAngebot.length === 0, mitAngebot.map((x) => x.text.slice(0, 70)).join(" | "));
    ok("Leitfaden (E-597): auch die „besseren Sätze“ in „Was du nie sagst“ (in „…“ hinter „→“) sagen nie „Angebot“",
      nie.split("\n").every((z) => [...(z.split(" → ")[1] ?? "").matchAll(/„[^“]*“/g)].every((m) => !angebotDarin(m[0]))),
      nie.split("\n").filter((z) => [...(z.split(" → ")[1] ?? "").matchAll(/„[^“]*“/g)].some((m) => angebotDarin(m[0]))).join(" | "));
    ok("Leitfaden (E-597): kein Kundensatz sagt „sieben Tagen“ — das Ergebnis kommt „meist innerhalb weniger Stunden, sonst innerhalb von ein bis drei Werktagen“",
      !/sieben Tagen/.test(kundenText) && kundenText.includes(pruefErgebnisSatz("ich")));
    ok("Leitfaden (E-597): die Kosten erklärst du selbst — „Das bespricht [Gesprächsperson] im Erstgespräch …“ und „„Was kostet das?“ (im Erstanruf)“ sind weg",
      !/bespricht \[Gesprächsperson\] im Erstgespräch|\(im Erstanruf\)|\(im Erstgespräch\)/.test(alles) && kundensaetze.filter((x) => /^„Was kostet das\?“/.test(x.text)).length === 1);
    ok("„Was du nie sagst“ (E-597): „Angebot“ → „Prüfung“, „Prüfungsseite“, „Ihr Vorhaben“ und „Das klären wir im nächsten Gespräch“ → jetzt eine Lösung",
      nie.includes("„Angebot“, „Ihr persönliches Angebot“ → „Ihre Prüfung“, „Ihre persönliche Prüfungsseite“, „Ihr Vorhaben“.") && nie.includes("„Das klären wir im nächsten Gespräch“ → jetzt eine Lösung."));
    ok("Leitfaden (E-597): „Schicken Sie mir erst mal Infos.“ — die Prüfungsseite per E-Mail; „nur schriftlich“ bleibt bei der Info-Mail",
      kundensaetze.some((x) => x.text === "„Schicken Sie mir erst mal Infos.“ [DE/AT/CH] — „Gern. Ich schicke Ihnen jetzt Ihre persönliche Prüfungsseite per E-Mail — mit allem, was wir besprochen haben, schwarz auf weiß. Darf ich Sie am [Tag] um [Uhrzeit] Uhr noch einmal anrufen?“")
      && anweisungen.some((x) => x.block === "Einwände" && /„nur schriftlich“/.test(x.text) && /„Info-Mail senden“/.test(x.text)));
    ok("Leitfaden (E-597): keine Zeit jetzt — am liebsten dein eigener Rückruf („Rückruf vereinbart?“), sonst der Termin bei der Gesprächsperson; der WhatsApp-Satz bleibt beim Häkchen",
      anweisungen.some((x) => x.block === "Keine Zeit jetzt: Rückruf oder Termin" && /„Rückruf vereinbart\?“/.test(x.text)) && anweisungen.some((x) => x.block === "Keine Zeit jetzt: Rückruf oder Termin" && x.text.includes(GLOBAL_WA_TELEFON_SATZ.de)));
  }
  // Der Kasten „Was ich dem Kunden NICHT zusage“ (client/src/pages/agent/global-logik.ts, nichtZusagen) sucht genau diese vier Anfänge.
  const nieZu = anweisungen.filter((x) => /^NIE zusagen/.test(x.text)), steuerRecht = anweisungen.filter((x) => /^Steuer und Recht/.test(x.text));
  ok("Kasten in global-logik.ts: genau EINE Anweisung „NIE zusagen …“ (Karte, Rahmen, Zinssatz, Frist, Steuerersparnis, Darlehen, Banknamen) und EINE „Steuer und Recht …“, in dieser Reihenfolge",
    nieZu.length === 1 && steuerRecht.length === 1 && ["Karte", "Rahmen", "Zinssatz", "Frist", "Steuerersparnis", "Darlehen", "Banknamen"].every((w) => nieZu[0].text.includes(w))
    && anweisungen.indexOf(nieZu[0]) < anweisungen.indexOf(steuerRecht[0]));
  ok("Kasten in global-logik.ts: genau EIN Kundensatz „„Bekomme ich dann sicher …“ (S2) und EINER „„Spare ich damit Steuern …“ (S10)",
    kundensaetze.filter((x) => /^„Bekomme ich dann sicher/.test(x.text)).length === 1 && kundensaetze.filter((x) => /^„Spare ich damit Steuern/.test(x.text)).length === 1
    && kundensaetze.some((x) => /^„Bekomme ich dann sicher/.test(x.text) && x.text.includes(satz("S2"))) && kundensaetze.some((x) => /^„Spare ich damit Steuern/.test(x.text) && x.text.includes(satz("S10"))));
}

// ── 4b. Die Klappe „Angebot gemeinsam öffnen“ (GLOBAL_ANGEBOT_OEFFNEN, für Teil A2) ──
{
  const box = GLOBAL_ANGEBOT_OEFFNEN;
  const kunde = box.filter((s) => s.kunde).map((s) => s.text).join("\n");
  // E-576 (17.12.2026), vorher → nachher: zuerst „Nur Deutschland und Schweiz, mit Kapital, unter 1 Mio. US-$ … Österreich, andere
  // Länder …: persönlicher Weg“ → zuerst das persönliche Angebot für Deutschland, Österreich und die Schweiz (Knopf E-578), dann der
  // Honorarrechner als Zweitweg nur für Deutschland und die Schweiz; die Kundensätze danach bleiben Zeichen für Zeichen.
  // E-597 (18.12.2026, Team-Meeting), vorher → nachher: box[1] „Beim persönlichen Angebot füllt der Kunde … „Prüfung starten““, box[2]
  // der Honorarrechner → zuerst die Prüfungsseite im selben Anruf: Justins Abschluss-Satz, „Per E-Mail senden“, „Ist die Mail
  // angekommen?“, Folgetermin, Ergebnis-Satz, „Prüfung starten“ und „Ergebnis melden“, WhatsApp nur als Zweitweg; dann der Honorarrechner.
  const idx = (re: RegExp): number => box.findIndex((s) => re.test(s.text));
  const iAbschluss = idx(/^\[DE\/AT\/CH\] „Ich gebe das jetzt durch unsere Compliance\./), iMail = idx(/› „Per E-Mail senden“/), iAngekommen = idx(/^„Ist die Mail angekommen\?/);
  const iFolge = idx(/„Folgetermin eintragen“/), iFolgeSatz = idx(/^„Ich rufe Sie am \[Tag\] um \[Uhrzeit\] Uhr noch einmal an/), iErgebnis = box.findIndex((s) => s.text === `„${pruefErgebnisSatz("ich")}“`);
  const iStart = idx(/^Auf seiner Prüfungsseite wählt der Kunde, unterschreibt und klickt „Prüfung starten“/), iWa = idx(/^Erst per E-Mail — das wirkt seriös\. WhatsApp nur als Zweitweg/);
  const iZweit = idx(/^Zweitweg, nur Deutschland und Schweiz: der Honorarrechner/);
  ok("Angebot gemeinsam öffnen (E-576/E-597): zuerst die Prüfungsseite für Deutschland, Österreich und Schweiz (Knopf „Persönliches Angebot erstellen“, „Per E-Mail senden“), andere Länder persönlich",
    Array.isArray(box) && box.length >= 15 && !box[0].kunde && box[0].text.startsWith("Deutschland, Österreich und Schweiz, mit Kapital, unter 1 Mio. US-$ — noch im selben Anruf: die Prüfungsseite.")
    && box[0].text.includes("„Persönliches Angebot erstellen“") && box[0].text.includes("„Per E-Mail senden“") && box[0].text.includes("nie „Angebot“")
    && box[0].text.includes("persönlicher Weg (Justin legt das Angebot an)") && !/^Nur Deutschland und Schweiz/.test(box[0].text));
  ok("Angebot gemeinsam öffnen (E-597): die Reihenfolge im Anruf — Abschluss-Satz › „Per E-Mail senden“ › „Ist die Mail angekommen?“ › Folgetermin › Ergebnis-Satz › „Prüfung starten“/„Ergebnis melden“ › WhatsApp als Zweitweg › Honorarrechner",
    iAbschluss > 0 && box[iAbschluss].kunde && iMail === iAbschluss + 1 && !box[iMail].kunde && iAngekommen === iMail + 1 && box[iAngekommen].kunde
    && iFolge === iAngekommen + 1 && iFolgeSatz === iFolge + 1 && box[iFolgeSatz].kunde && iErgebnis === iFolgeSatz + 1 && box[iErgebnis].kunde
    && iStart === iErgebnis + 1 && box[iStart].text.includes("nimmt Justin an, steht der Vertrag") && box[iStart].text.includes("„Ergebnis melden“") && box[iStart].text.includes("persönlich versprochen")
    && iWa > iStart && iZweit > iWa && box[iZweit].text.includes("aus Österreich nimmt er nur eine Anfrage an")
    && box[iZweit + 1]?.kunde && box[iZweit + 1].text.startsWith("„Ihre persönliche Prüfungsseite fordern Sie auf fiaon.com im Honorarrechner an."),
    JSON.stringify({ iAbschluss, iMail, iAngekommen, iFolge, iFolgeSatz, iErgebnis, iStart, iWa, iZweit }));
  ok("Angebot gemeinsam öffnen (E-597): Justins Abschluss-Satz — Compliance, Prüfungsseite gleich per E-Mail, schwarz auf weiß, ‚Prüfung starten‘, eine halbe Stunde am Rechner, mit Vorrang",
    box[iAbschluss]?.text === "[DE/AT/CH] „Ich gebe das jetzt durch unsere Compliance. Ich schicke Ihnen gleich per E-Mail Ihre persönliche Prüfungsseite — dort stehen Kapitalrahmen, Laufzeit und alles, was ich Ihnen erzählt habe, schwarz auf weiß. Sie wählen, unterschreiben und klicken auf ‚Prüfung starten‘. Ich bleibe jetzt noch eine halbe Stunde am Rechner und gebe es dann mit Vorrang an unsere Compliance.“"
    && PRUEF_COMPLIANCE_SATZ.includes("mit Vorrang an unsere Compliance"));
  {
    // Was der Leitfaden nennt, zeigt die Klappe im Office (E-597 Scheibe 1): Knöpfe und die Frage nach der Mail — wortgleich.
    const klappe = datei("client/src/pages/agent/firmen-angebot.tsx");
    const frage = box[iAngekommen]?.text ?? "";
    ok("Angebot gemeinsam öffnen (E-597): „Ist die Mail angekommen? Betreff ‚Ihr Vorhaben zur Prüfung‘ …“ steht wortgleich in der Office-Klappe (firmen-angebot.tsx)",
      frage === "„Ist die Mail angekommen? Betreff ‚Ihr Vorhaben zur Prüfung‘ — sonst schauen Sie bitte kurz in den Spam-Ordner.“" && klappe.includes(frage));
    for (const knopf of ["Prüfungsseite erstellen", "Per E-Mail senden", "Folgetermin eintragen", "Nicht angekommen? Noch einmal senden", "Zweitweg: Link oder WhatsApp-Text kopieren"]) {
      regel("Angebot gemeinsam öffnen (E-597): jeder genannte Knopf steht in der Office-Klappe", box.some((s) => s.text.includes(`„${knopf}“`)) && klappe.includes(knopf), knopf);
    }
    sammelAus(5);
  }
  ok("Angebot gemeinsam öffnen (E-597): der Ergebnis-Satz ist wortgleich mit der Prüf-Mail (pruefErgebnisSatz(\"ich\"), shared/fiaon-global-angebot-office.ts)",
    // E-597 Scheibe 2 (e1cf2687): die Zeit aus KAPITAL_C_ERGEBNIS_ZEIT — „… sonst innerhalb von ein bis drei Werktagen“.
    pruefErgebnisSatz("ich") === "Ihr Ergebnis erhalten Sie meist schon innerhalb weniger Stunden, sonst innerhalb von ein bis drei Werktagen — persönlich von mir." && kunde.includes(pruefErgebnisSatz("ich")));
  ok("Angebot gemeinsam öffnen (E-597): ohne „Persönliches Angebot erstellen“ kein Abschluss-Satz, sondern „Termin bei Justin eintragen“",
    box.some((s) => !s.kunde && /^Siehst du „Persönliches Angebot erstellen“ nicht, sagst du den Abschluss-Satz nicht\./.test(s.text) && s.text.includes("„Termin bei Justin eintragen“")));
  ok("Angebot gemeinsam öffnen: Honorarrechner, Auftrag online, Vertrag mit der Auftragsbestätigung, vorher zahlen Sie nichts",
    // E-597: „Ihr persönliches Angebot …“ → „Ihre persönliche Prüfungsseite …“; „Ihren Auftrag erteilen Sie online“ → „Prüfung starten“.
    kunde.includes(`Ihre persönliche Prüfungsseite fordern Sie auf fiaon.com im Honorarrechner an. ${weitererSatz("SCHLUSS")}`)
    && kunde.includes("Danach öffnet sich Ihre persönliche Prüfungsseite; dort wählen Sie, unterschreiben und klicken auf ‚Prüfung starten‘. Mit unserer Auftragsbestätigung kommt Ihr Vertrag zustande. Vorher zahlen Sie nichts."));
  // E-556 Runde 2 (Fund T10): der Pfad kommt aus globalStartPfad() (fiaon-global-wege.ts) — derselbe wie verkaufPfad("de").
  ok("Angebot gemeinsam öffnen: gemeinsam öffnen mit dem Pfad aus globalStartPfad() (= verkaufPfad, ohne den Vertragsmotor)", kunde.includes(`Dann öffnen Sie bitte fiaon.com${globalStartPfad(undefined, "de")} — ich bleibe am Telefon.`)
    && globalStartPfad(undefined, "de") === "/business/start" && verkaufPfad("de") === globalStartPfad(undefined, "de"));
  ok("Angebot gemeinsam öffnen: so führst du ihn — bis „Angebot anfordern“ (HANDLUNGEN)", box.some((s) => !s.kunde && s.text.includes(`Honorarübersicht › „${handlung("angebot")}“`)));
  // E-597 (18.12.2026), vorher → nachher: „… und antwortet Ihnen innerhalb von sieben Tagen per E-Mail.“ → der Ergebnis-Satz.
  ok("Angebot gemeinsam öffnen (E-597): Selbst-Angebot ohne „freigegeben“; Compliance-Team und Geschäftsführung prüfen, das Ergebnis wie bei der Prüfungsseite",
    kunde.includes("Ihre Prüfungsseite liegt für Sie bereit. Bitte wählen Sie Ihren Rahmen und unterschreiben Sie.")
    && kunde.includes(`Danach prüft unser Compliance-Team Ihren Auftrag gemeinsam mit unserer Geschäftsführung. ${pruefErgebnisSatz("ich")} Mit unserer Auftragsbestätigung kommt Ihr Vertrag zustande. Vorher zahlen Sie nichts.`)
    && !/freigegeben|sieben Tagen/.test(kunde));
  ok("Angebot gemeinsam öffnen: Honorarrechner nur Delaware (E-597: „Ihre Prüfungsseite aus dem Honorarrechner …“)", kunde.includes("Ihre Prüfungsseite aus dem Honorarrechner gilt für Delaware. Florida oder Wyoming wählen Sie im Gespräch mit uns."));
  const block6 = leitfaden.find((b) => b.t === "Abschluss: die Prüfung")!.s;
  ok("Angebot gemeinsam öffnen: steht ganz im Leitfaden-Block „Abschluss: die Prüfung“ (E-597, vorher „Angebot und Abschluss“)", box.every((s) => block6.some((x) => x.text === s.text && x.kunde === s.kunde)));
  for (const s of box.filter((x) => x.kunde)) { wandZeilen.unterseite.add(vorgelesen(s.text)); wandZeilen.schweiz.add(vorgelesen(s.text)); }
}

// ── 4c. Honorarrechner, Gesprächsperson, Land (die Bausteine für Teil A2) ────
gleich("honorarrechnerUrl(): fiaon.com/business/start, englisch /en/business/start — dieselben Pfade wie verkaufPfad()",
  [honorarrechnerUrl(), honorarrechnerUrl("de"), honorarrechnerUrl("en")],
  ["https://fiaon.com/business/start", `https://fiaon.com${verkaufPfad("de")}`, `https://fiaon.com${verkaufPfad("en")}`]);
// E-556 Runde 2 (Fund T10): Die Vertriebstexte binden den Vertragsmotor nicht ein — vorher holte fiaon-global-vertrieb.ts den Pfad
// aus fiaon-global-verkauf.ts, und damit hingen Firmen-Cockpit und Global-Akte am ganzen Vertragsmotor (fiaon-global-angebot*.ts).
{
  const quelle = datei("shared/fiaon-global-vertrieb.ts");
  const importe = quelle.split("\n").filter((z) => /^\s*import\b/.test(z) || /^\s*\} from /.test(z)).join("\n");
  ok("fiaon-global-vertrieb.ts bindet weder fiaon-global-verkauf.ts noch den Vertragsmotor (fiaon-global-angebot*) ein; der Pfad kommt aus fiaon-global-wege.ts",
    !/fiaon-global-verkauf"|fiaon-global-angebot/.test(importe) && /import \{[^}]*\bglobalStartPfad\b[^}]*\} from "\.\/fiaon-global-wege"/.test(quelle), importe);
}
gleich("infoMailGespraechMit: Justin · Name aus dem Team · kein brauchbarer Name",
  [infoMailGespraechMit({ justin: true, name: null }), infoMailGespraechMit({ justin: false, name: "Erika Beispiel" }), infoMailGespraechMit({ justin: false, name: "  Erika   Beispiel " }),
    infoMailGespraechMit({ justin: false, name: null }), infoMailGespraechMit({ justin: false, name: "erika@beispiel.example" }), infoMailGespraechMit({ justin: false, name: "X" })],
  ["unser Gründer Justin Schwarzott", "Erika Beispiel aus unserem Team", "Erika Beispiel aus unserem Team", "ein Mitglied unseres Teams", "ein Mitglied unseres Teams", "ein Mitglied unseres Teams"]);
gleich("infoMailLand: Vorwahl zuerst (DE, AT, CH, sonst ANDERES), dann .de/.at/.ch, sonst null",
  [infoMailLand("+49 151 00000000", null), infoMailLand("0043 664 0000000", null), infoMailLand("+41 44 000 00 00", "x@beispiel.de"), infoMailLand("+44 20 0000 0000", null),
    infoMailLand("+1 305 000 0000", "x@beispiel.de"), infoMailLand("0151 0000000", "x@beispiel.de"), infoMailLand(null, "x@beispiel.co.at"), infoMailLand("", "x@beispiel.ch"),
    infoMailLand(null, "x@beispiel.com"), infoMailLand(null, null), infoMailLand("kaputt", "kein-at-zeichen.de")],
  ["DE", "AT", "CH", "ANDERES", "ANDERES", "DE", "AT", "CH", null, null, null]);

// ── 4d. Die Info-Mail — jede Fassung ─────────────────────────────────────────
{
  const LAENDER: (SatzLand | null)[] = ["DE", "CH", "AT", "ANDERES", null];
  const ARTEN: InfoMailArt[] = ["erreicht", "nicht_erreicht", "neutral"];
  const LINK = "https://fiaon.com/g/AbCdEfGh23";
  const GP_SATZ = "Ihr Erstgespräch führt Max Beispiel aus unserem Team: kostenfrei, etwa dreißig Minuten, am Telefon.";
  const ALTE_SAETZE = [GLOBAL_KAPITAL_FREI.de.satz, GLOBAL_KAPITAL_FREI.de.steuer, GLOBAL_ROLLEN.de.fiaon, GLOBAL_ROLLEN.de.partner, GLOBAL_ROLLEN.de.kosten, GLOBAL_GELD_ZURUECK.de.text, GLOBAL_GELD_ZURUECK.de.bedingungen];
  const KREDIT_SATZ = FESTE_SAETZE.S8.de.split(/(?<=\.)\s+/)[1] ?? "—";
  // E-556 Runde 2 (Fund K20): der Weg zum Angebot — in der Kaltakquise und beim Lead nach „macht den Antrag“ (lead.angebot).
  const WEG_ANGEBOT = `Ihr persönliches Angebot fordern Sie auf fiaon.com im Honorarrechner an. Ihr Honorar sehen Sie, bevor Sie sich festlegen:\n${honorarrechnerUrl()}`;
  const HONORAR_VORAB = `Ihr Honorar sehen Sie vorab im Honorarrechner auf fiaon.com, bevor Sie sich festlegen:\n${honorarrechnerUrl()}`;
  let n = 0;
  // Runde 2: drei Fassungen je Land und Art — Kaltakquise, Lead, Lead nach „macht den Antrag“ (angebot: true) — 5 × 3 × 3 = 45.
  for (const land of LAENDER) for (const lead of [null, "lead", "angebot"] as const) for (const art of ARTEN) {
    n++;
    const m = globalInfoMail({ ansprechpartner: "Frau Beispiel", firma: "Beispiel GmbH", agentName: "Erika Beispiel", art, land,
      lead: lead ? { link: LINK, gespraechMit: infoMailGespraechMit({ justin: false, name: "Max Beispiel" }), ...(lead === "angebot" ? { angebot: true } : {}) } : null });
    const t = m.text;
    const fall = `${land ?? "unbekannt"}·${lead ?? "kalt"}·${art}`;
    const vorsichtig = land === null || land === "AT";
    const dach = land === "DE" || land === "CH";
    // K12: die Menschen, die die Route einsetzt (hier erfunden) — übrig darf an den Personen-Stellen niemand stehen.
    const ohneEingesetzte = t.replace("Guten Tag Frau Beispiel,", "").split("Erika Beispiel").join("").split("Max Beispiel").join("");
    regel("Info-Mail: Hauswand (wandPruefen) ohne Fund", wandPruefen(t).length === 0, `${fall} → ${wandPruefen(t).map((f) => f.treffer).join(", ")}`);
    regel("Info-Mail: kein Bank-Vorbehalt (radarBankVorbehalt)", !radarBankVorbehalt(t), `${fall} → ${radarBankVorbehalt(t)}`);
    regel("Info-Mail: Global-Regeln (globalWortPruefen) ohne Fund", globalWortPruefen(t).length === 0, `${fall} → ${globalWortPruefen(t).map((f) => f.treffer).join(", ")}`);
    regel("Info-Mail: Geist (bis zu, Bankname, Prozent, Frist und Dauer mit Ziffer …)", !GEIST.some(([re]) => re.test(t)), `${fall} → ${GEIST.filter(([re]) => re.test(t)).map(([, x]) => x).join(", ")}`);
    regel("Info-Mail: E-556-Wortliste ohne Fund (kein Paket, Festpreis, Team vor Ort, Institut-Satz, Partner-Satz, kostenlos …)", e556Funde(t).length === 0, `${fall} → ${e556Funde(t).join(", ")}`);
    regel("Info-Mail: Sie-Form; als Personen nur, wen die Route einsetzt (keine Klarnamen im Code, Fund K12)", !SIE_FORM.test(t) && personenFunde(ohneEingesetzte).length === 0, `${fall} → ${personenFunde(ohneEingesetzte).join(", ")}`);
    regel("Info-Mail: kein alter Paketname, kein Paketpreis, kein Paket-Link", !GLOBAL_PAKETE.some((g) => t.includes(g.de.name) || t.includes(globalPreisText(g.key))) && !/#pakete|\?paket=|einmalig/.test(t), fall);
    regel("Info-Mail: kein Satz aus der Paket-Zeit (Kapital für Europa, Partner-Rollen, Geld-zurück der Pakete)", !ALTE_SAETZE.some((s) => t.includes(s)), fall);
    regel("Info-Mail: Anrede, Gruß mit dem Produktnamen, Betreff wie bisher", t.startsWith("Guten Tag Frau Beispiel,\n\n") && t.endsWith(`Freundliche Grüße\nErika Beispiel\nFIAON Global · ${weitererSatz("PRODUKTNAME")}\nfiaon.com`)
      && m.betreff === (art === "erreicht" ? "FIAON Global — die Unterlagen zu unserem Gespräch (Beispiel GmbH)" : "FIAON Global — in Kürze, worum es geht (Beispiel GmbH)"), fall);
    regel("Info-Mail: Einstieg passt zum Anruf (danke nur nach „erreicht“)", art === "erreicht" ? t.includes("danke für das Gespräch eben.")
      : art === "nicht_erreicht" ? t.includes("ich habe heute versucht, Sie zu erreichen") && !t.includes("danke für das Gespräch") : !t.includes("danke für das Gespräch") && !t.includes("versucht"), fall);
    regel("Info-Mail: Positionierung — Österreich und unbekannt POSITIONIERUNG-AT, sonst POSITIONIERUNG", t.includes(weitererSatz(vorsichtig ? "POSITIONIERUNG-AT" : "POSITIONIERUNG")) && !t.includes(weitererSatz(vorsichtig ? "POSITIONIERUNG" : "POSITIONIERUNG-AT")), fall);
    regel("Info-Mail: Österreich und unbekannt ohne Finanzierung, Konto, Karte, Kapital, Kredit, Betrag, „Unternehmensberatung“", !vorsichtig || !AT_WAND.test(t), `${fall} → ${t.match(AT_WAND)?.[0]}`);
    // E-556 Runde 3 (Fund K2-5): ein anderes Land wie die Schweiz — kein Konto- und kein Kartenwort (vorher nur die Schweiz).
    regel("Info-Mail: Schweiz und ein anderes Land ohne Konto- und Kartenwort (K2-5)", (land !== "CH" && land !== "ANDERES") || !/\bkont(?:o|en)\w*|karte/i.test(t), `${fall} → ${t.match(/\bkont(?:o|en)\w*|karte/i)?.[0]}`);
    regel("Info-Mail: Honorarrechner nur für Deutschland und die Schweiz", t.includes(honorarrechnerUrl()) === dach, fall);
    regel("Info-Mail: kein Satz steht zweimal", (() => { const s = t.split(/(?<=[.!?:])\s+/).map((x) => x.trim()).filter((x) => x.length > 25); return new Set(s).size === s.length; })(), fall);
    if (lead) {
      regel("Info-Mail (Lead): Gesprächsperson, kostenfrei, Terminlink, Antwort per Mail", t.includes(GP_SATZ) && t.includes(`Ihren Termin wählen Sie hier, Ihre Angaben sind schon eingetragen:\n${LINK}`) && t.includes("Oder antworten Sie auf diese E-Mail."), fall);
      regel("Info-Mail (Lead): Danach-Satz — Österreich/unbekannt „wie wir sie gründen“, sonst „was es kostet“", vorsichtig
        ? t.includes("ob eine US-Gesellschaft zu Ihrem Vorhaben passt und wie wir sie gründen.") && !t.includes("was es kostet")
        : t.includes("ob eine US-Gesellschaft zu Ihrem Vorhaben passt, wie der Ablauf ist und was es kostet."), fall);
      regel("Info-Mail (Lead): keine Preisliste, kein Geld-zurück, keine Schritte-Liste", !/€/.test(t) && !t.includes(satz("S7")) && !t.includes("So arbeiten wir:") && !t.includes(GLOBAL_GESPRAECH_URL), fall);
      regel("Info-Mail (Lead): „Was Sie wissen sollten“ — Eigentum, S10, Fragen-Seite", t.includes(`Was Sie wissen sollten:\n- ${beleg("eigentum")}\n- ${satz("S10")}\n- Was Sie zu Steuern und Meldepflichten wissen sollten, steht hier: ${GLOBAL_FRAGEN_URL}`), fall);
      // E-556 Runde 2 (Fund K20), vorher → nachher: jeder Lead (DE/CH) bekam nur „Ihr Honorar sehen Sie vorab …“ — auch nach
      // „macht den Antrag“. Nachher dann der Weg zum Angebot; beides nur Deutschland und Schweiz.
      regel("Info-Mail (Lead): Honorar-Hinweis nur DE/CH — ohne „macht den Antrag“", lead !== "lead" || (t.includes(HONORAR_VORAB) === dach && !t.includes(WEG_ANGEBOT)), fall);
      regel("Info-Mail (Lead nach „macht den Antrag“, K20): der Weg zum Angebot im Honorarrechner statt des Hinweises — nur DE/CH", lead !== "angebot" || (t.includes(WEG_ANGEBOT) === dach && !t.includes(HONORAR_VORAB)), fall);
    } else {
      const vier = vierSchritte("de", vorsichtig ? "AT" : land!);
      // E-556 Runde 2 (Fund K16a), vorher → nachher: Österreich/unbekannt bekamen „So arbeiten wir:“ mit nur „1.“ (doppelt zu
      // POSITIONIERUNG-AT) — nachher ohne die Liste.
      // E-556 Runde 3 (Fund K2-5), vorher → nachher: Ein anderes Land bekam alle vier Schritte („2. Konten — Karten …“, „3. Finanzierung
      // …“) → nur Platz 1 (ein Satz, keine Liste mit nur „1.“) und danach der Leitfaden-Satz „Für Ihren Wohnsitz …“.
      const platz1 = vier.schritte.find((x) => x.nr === 1)!;
      regel("Info-Mail (Kaltakquise): „So arbeiten wir“ = vierSchritte für dieses Land, nummeriert — Österreich/unbekannt ohne die Liste (K16), ein anderes Land nur Platz 1 und „Für Ihren Wohnsitz besprechen wir Ihr Vorhaben persönlich.“ (K2-5)", vorsichtig
        ? !t.includes("So arbeiten wir") && !/^1\. /m.test(t)
        : land === "ANDERES"
          ? t.includes(`So arbeiten wir:\n${platz1.titel}: ${platz1.text}\nFür Ihren Wohnsitz besprechen wir Ihr Vorhaben persönlich.\n\n`) && !/^\d\. /m.test(t)
            && vier.schritte.filter((x) => x.nr !== 1).every((x) => !t.includes(`${x.titel}: `) && !t.includes(x.text))
          : t.includes(`So arbeiten wir:\n${vier.schritte.map((x, i) => `${i + 1}. ${x.titel}: ${x.text}`).join("\n")}`) && !t.includes("Für Ihren Wohnsitz"), fall);
      regel("Info-Mail (Kaltakquise): Honorar — DE/CH/ANDERES S12 mit Zahlungssatz, Österreich/unbekannt HONORAR-AT ohne Betrag", vorsichtig
        ? t.includes(weitererSatz("HONORAR-AT")) && !/€/.test(t)
        : t.includes(`${satz("S12")} Sie zahlen per Rechnung und Überweisung an die ${FIAON_FIRMA.name}.`), fall);
      regel("Info-Mail (Kaltakquise): Geld zurück (S7 + Frist-Zeile) nur Deutschland und Schweiz", t.includes(`${satz("S7")}\n${GELD_ZURUECK.de.mittel[0]}`) === dach && (dach || !t.includes(satz("S7"))), fall);
      regel("Info-Mail (Kaltakquise): Angebot im Honorarrechner (DE/CH), das Gespräch für alle", t.includes(WEG_ANGEBOT) === dach
        && t.includes(`Wenn Sie lieber erst Fragen klären: Antworten Sie auf diese E-Mail oder vereinbaren Sie ein Gespräch:\n${GLOBAL_GESPRAECH_URL}`), fall);
      // E-556 Runde 2 (Fund K16b): ein anderes Land bekommt S10 statt des DACH-Satzes (Pflichthinweis 1); die US-Meldepflichten für alle.
      regel("Info-Mail (Kaltakquise): Was Sie wissen sollten — Eigentum, Steuer (anderes Land: S10 statt des DACH-Satzes, K16) und Meldepflicht, nie der Karten-Pflichthinweis der Pakete",
        t.includes(`Was Sie wissen sollten:\n- ${beleg("eigentum")}`) && (land === "ANDERES" ? t.includes(satz("S10")) && !t.includes(GLOBAL_PFLICHTHINWEIS.de[0]) : t.includes(GLOBAL_PFLICHTHINWEIS.de[0]))
        && t.includes(GLOBAL_PFLICHTHINWEIS.de[1]) && !t.includes(GLOBAL_PFLICHTHINWEIS.de[2]), fall);
      regel("Info-Mail (Kaltakquise): Kredit-Satz (Satz 2 von S8) außer Österreich/unbekannt", t.includes(KREDIT_SATZ) === !vorsichtig && !t.includes(FESTE_SAETZE.S8.de), fall);
      // E-556 Runde 3 (Fund K2-5), vorher → nachher: „Deutschland und ANDERES mit S2 und S11“ (die vier Schritte nannten dort Konten und
      // Kreditkarten) → S2 und S11 nur Deutschland; ein anderes Land wie die Schweiz mit KONTO-CH (einmal).
      regel("Info-Mail (Kaltakquise): nur Deutschland mit S2 und S11; Schweiz und ein anderes Land mit KONTO-CH (einmal), Österreich/unbekannt ohne (K2-5)", land === "DE" ? t.includes(satz("S2")) && t.includes(satz("S11"))
        : land === "CH" || land === "ANDERES" ? t.split(weitererSatz("KONTO-CH")).length === 2 && !t.includes(satz("S2")) && !t.includes(satz("S11"))
          : !t.includes(satz("S2")) && !t.includes(satz("S11")) && !t.includes(weitererSatz("KONTO-CH")), fall);
    }
    const zeilen = t.split("\n").map((z) => z.replace(/^- /, "").replace(/^\d+\. /, "").trim()).filter(Boolean);
    for (const z of zeilen) wandZeilen[land === "CH" ? "schweiz" : vorsichtig ? "oesterreich" : "unterseite"].add(z);
    // E-556 Runde 3 (Fund K2-5): ein anderes Land spricht zu Konto und Karte wie die Schweiz — seine Zeilen bestehen darum auch die
    // Fläche „schweiz“ der Global-Wortwand (dort sind Konto und Karte ORT-Treffer).
    if (land === "ANDERES") for (const z of zeilen) wandZeilen.schweiz.add(z);
  }
  sammelAus(n);
  ok("Info-Mail: alter Aufruf ohne Land und ohne Art → „erreicht“, vorsichtige Fassung, neutrale Anrede", (() => {
    const m = globalInfoMail({ firma: "X", agentName: "Y" });
    return m.text.startsWith("Guten Tag,\n\ndanke für das Gespräch eben.") && m.text.includes(weitererSatz("POSITIONIERUNG-AT")) && !/€/.test(m.text);
  })());
  ok("Info-Mail (Lead): ohne brauchbare Gesprächsperson „ein Mitglied unseres Teams“", globalInfoMail({ firma: "X", agentName: "Y", land: "DE", lead: { link: LINK, gespraechMit: "" } }).text.includes("Ihr Erstgespräch führt ein Mitglied unseres Teams: kostenfrei"));
  // E-556 Runde 2 (Fund K20): ohne `angebot` (alter Aufruf) bleibt die Lead-Fassung Zeichen für Zeichen wie in Runde 1.
  ok("Info-Mail (Lead): angebot: false und ohne Feld ergeben denselben Text (alter Aufruf unverändert)", (["DE", "CH", "AT", "ANDERES", null] as const).every((land) =>
    globalInfoMail({ firma: "X", agentName: "Y", land, lead: { link: LINK, gespraechMit: "Max Beispiel aus unserem Team" } }).text
    === globalInfoMail({ firma: "X", agentName: "Y", land, lead: { link: LINK, gespraechMit: "Max Beispiel aus unserem Team", angebot: false } }).text));
  // E-556 Runde 2 (Fund K6): die Fassung, die die Route meldet — das Land, sonst „vorsichtig“; dazu ein Wort fürs Cockpit je Fassung.
  gleich("infoMailFassung: DE, CH, AT, ANDERES bleiben; null, fehlend oder Unsinn → „vorsichtig“",
    [infoMailFassung("DE"), infoMailFassung("CH"), infoMailFassung("AT"), infoMailFassung("ANDERES"), infoMailFassung(null), infoMailFassung(undefined), infoMailFassung("US" as any)],
    ["DE", "CH", "AT", "ANDERES", "vorsichtig", "vorsichtig", "vorsichtig"]);
  ok("INFO_MAIL_FASSUNG_WORT: ein Wort je Fassung, „vorsichtig: Land unklar, ohne Beträge“, ohne verbotenes Wort",
    JSON.stringify(Object.keys(INFO_MAIL_FASSUNG_WORT).sort()) === JSON.stringify(["ANDERES", "AT", "CH", "DE", "vorsichtig"]) && INFO_MAIL_FASSUNG_WORT.vorsichtig === "vorsichtig: Land unklar, ohne Beträge"
    && Object.values(INFO_MAIL_FASSUNG_WORT).every((w) => e556Funde(w).length === 0 && wandPruefen(w).length === 0));

  // ── E-556 Runde 3 (09.12.2026) ────────────────────────────────────────────
  // K2-1: keine Kaltakquise-Mail nach Österreich — EINE Regel für die Route (409) und das Cockpit (Knopf aus).
  const gesperrt: string[] = [];
  for (const land of LAENDER) for (const lead of [false, true]) for (const erreicht of [false, true]) if (infoMailAtKalt({ land, lead, erreicht })) gesperrt.push(`${land ?? "unbekannt"}·${lead ? "Lead" : "kalt"}·${erreicht ? "erreicht" : "nicht erreicht"}`);
  gleich("infoMailAtKalt (K2-1): gesperrt ist NUR Österreich ohne Lead und ohne erreichtes Gespräch (einer von 20 Fällen)", gesperrt, ["AT·kalt·nicht erreicht"]);
  // Runde 4 (Gegenprüfung 3, Fund 3): „nach einem Gespräch“ heißt nach seinem Ja — der Satz sagt es („mit Interesse“).
  ok("INFO_MAIL_AT_KALT (K2-1, Runde 4): der Satz der Route („nur nach einem Gespräch mit Interesse …“) und seine Kurzform unter dem Knopf — ohne verbotenes Wort",
    INFO_MAIL_AT_KALT === "Nach Österreich geht keine Kaltakquise-Mail — nur nach einem Gespräch mit Interesse oder an einen Lead, der sich selbst gemeldet hat."
    && INFO_MAIL_AT_KALT_KURZ === "Nach Österreich geht keine Kaltakquise-Mail." && [INFO_MAIL_AT_KALT, INFO_MAIL_AT_KALT_KURZ].every((w) => e556Funde(w).length === 0 && wandPruefen(w).length === 0));
  // K2-16: die Zeile unter dem Knopf „Info-Mail senden“ — die Fassung dieser Karte, bevor die Mail draußen ist.
  // Runde 4 (Gegenprüfung 3, Fund 6): unklar ohne „erst nach dem Wohnsitz fragen“ — die Karte hat kein Feld für die Antwort.
  gleich("infoMailHinweis (K2-16, Runde 4): je Fassung eine Zeile; unklar mit „(Land unklar)“ — ohne ein Versprechen; Österreich kalt: Knopf aus",
    [infoMailHinweis({ land: "DE", lead: false, erreicht: false }), infoMailHinweis({ land: "CH", lead: true, erreicht: false }), infoMailHinweis({ land: "AT", lead: true, erreicht: false }),
      infoMailHinweis({ land: "AT", lead: false, erreicht: true }), infoMailHinweis({ land: "AT", lead: false, erreicht: false }), infoMailHinweis({ land: "ANDERES", lead: false, erreicht: false }),
      infoMailHinweis({ land: null, lead: false, erreicht: false })],
    [{ text: "Für diese Karte gilt die Fassung Deutschland.", gesperrt: false }, { text: "Für diese Karte gilt die Fassung Schweiz (ohne Konto- und Kartensatz).", gesperrt: false },
      { text: "Für diese Karte gilt die Fassung Österreich (ohne Beträge, ohne Honorarrechner).", gesperrt: false }, { text: "Für diese Karte gilt die Fassung Österreich (ohne Beträge, ohne Honorarrechner).", gesperrt: false },
      { text: "Nach Österreich geht keine Kaltakquise-Mail.", gesperrt: true }, { text: "Für diese Karte gilt die Fassung anderes Land (persönlicher Weg: ohne Konto- und Kartensatz, ohne Honorarrechner).", gesperrt: false },
      { text: "Für diese Karte gilt die vorsichtige Fassung ohne Beträge (Land unklar).", gesperrt: false }]);
  ok("infoMailHinweis (K2-16): jede Zeile nennt für nicht gesperrte Karten das Wort der Fassung aus INFO_MAIL_FASSUNG_WORT (unklar: „vorsichtig“ und „ohne Beträge“), ohne verbotenes Wort",
    (["DE", "CH", "AT", "ANDERES"] as const).every((land) => infoMailHinweis({ land, lead: true, erreicht: true }).text === `Für diese Karte gilt die ${INFO_MAIL_FASSUNG_WORT[land]}.`)
    && /vorsichtige Fassung ohne Beträge/.test(infoMailHinweis({ land: null, lead: true, erreicht: true }).text)
    && LAENDER.every((land) => e556Funde(infoMailHinweis({ land, lead: false, erreicht: false }).text).length === 0));
  // K2-8: der Weg zum Angebot im Honorarrechner nur, wenn seine Antworten Kapital zeigen — und weder ein Rahmen ab 1 Mio. US-$ noch
  // eine bestehende US-Gesellschaft dagegen spricht. Erfundene Antworten (Codes wie im Meta-Formular, Texte wie im Formular).
  {
    const AW = (code: string | null, antwort: string, frage = "Frage?"): { schluessel: string | null; frage: string; antwort: string; code: string | null } =>
      ({ schluessel: code ? code.replace(/_\d+$/, "") : null, frage, antwort, code });
    const KAPITAL = AW("vorhaben_1", "Der Weg zum Kapital"), BEIDES = AW("vorhaben_3", "Beides"), NUR_US = AW("vorhaben_2", "Ein Geschäft in den USA aufbauen");
    const R = (n: number, text: string) => AW(`kapitalrahmen_ziel_${n}`, text, "Welchen Kapitalrahmen planen Sie als Ziel?");
    const FAELLE: [string, ReturnType<typeof AW>[] | null, boolean][] = [
      ["keine Antworten (Website-Anfrage)", [], false], ["null", null, false],
      ["Vorhaben 2 (nur Geschäft in den USA), ohne Rahmen", [NUR_US, AW("wann_starten_1", "So bald wie möglich")], false],
      ["Vorhaben 4 (noch offen)", [AW("vorhaben_4", "Noch offen")], false],
      ["US-Formular (Wofür, Gründung, Rolle)", [AW("wofuer_1", "Kunden oder Partner in den USA"), AW("wann_gruenden_1", "So bald wie möglich"), AW("rolle_1", "Inhaber")], false],
      ["Vorhaben 1, Rahmen noch offen", [KAPITAL, R(4, "Noch offen")], true],
      ["Vorhaben 3, Rahmen 100.000 – 250.000 $", [BEIDES, R(2, "100.000 $ – 250.000 $")], true],
      ["Vorhaben 2, aber Rahmen 250.000 – 1.000.000 $ gewählt", [NUR_US, R(3, "250.000 $ – 1.000.000 $")], true],
      ["Rahmen ohne Formular-Definition (Antwort = Code)", [KAPITAL, R(3, "kapitalrahmen_ziel_3")], true],
      ["Rahmen „über 1.000.000 $“", [KAPITAL, R(5, "über 1.000.000 $")], false],
      ["Rahmen „ab 1 Mio. US-$“", [BEIDES, R(5, "ab 1 Mio. US-$")], false],
      ["Rahmen „1 Mio. $ und mehr“", [KAPITAL, R(5, "1 Mio. $ und mehr")], false],
      ["Rahmen „1,5 Mio. $“", [KAPITAL, R(5, "1,5 Mio. $")], false],
      ["Rahmen englisch „$1m+“", [KAPITAL, R(5, "$1m+")], false],
      ["Rahmen-Frage ohne Code („Kapitalrahmen“ im Fragetext), 2.000.000 $", [KAPITAL, AW(null, "2.000.000 $", "Welchen Kapitalrahmen planen Sie?")], false],
      ["bestehende US-Gesellschaft als Antwort", [BEIDES, AW(null, "Ich habe bereits eine US-Gesellschaft", "Ihre Lage?")], false],
      ["bestehende LLC: Ja auf die Frage danach", [KAPITAL, AW(null, "Ja", "Haben Sie bereits eine US-Gesellschaft?")], false],
      ["bestehende LLC: Nein auf die Frage danach", [KAPITAL, AW(null, "Nein", "Haben Sie bereits eine US-Gesellschaft?")], true],
      ["Tochter für das bestehende Unternehmen (keine US-Gesellschaft)", [KAPITAL, AW("wofuer_2", "Tochtergesellschaft für mein bestehendes Unternehmen")], true],
    ];
    for (const [name, antworten, soll] of FAELLE) regel("leadAngebotImHonorarrechner (K2-8): nur mit Kapital, nicht ab 1 Mio. US-$, nicht mit bestehender US-Gesellschaft", leadAngebotImHonorarrechner(antworten) === soll, `${name} → ${leadAngebotImHonorarrechner(antworten)}, soll ${soll}`);
    sammelAus(FAELLE.length);
  }
  // T2-8/K2-16: das Land einer Anfrage genau wie die Lead-Lage — Spalte (zwei Buchstaben) → Vorwahl → Mail-Endung, über leadLand.
  // Runde 4 (Gegenprüfung 3, Fund 2): Österreich gewinnt immer — der sechste Fall (US-Nummer, Mail-Endung .at) ist jetzt „AT“ (vorher „ANDERES“).
  gleich("landWieLeadLage: Spalte zuerst, dann die Vorwahl, dann .at/.ch/.de — Österreich gewinnt immer; eine unbekannte Auslandsvorwahl entscheidet nichts (dann die Mail-Endung), nichts erkennbar = null",
    [landWieLeadLage({ land: "AT", telefon: "+49 151 00000000", email: "x@beispiel.de" }), landWieLeadLage({ land: " de " }), landWieLeadLage({ land: "LI" }),
      landWieLeadLage({ land: "Österreich", telefon: "+43 664 0000000" }), landWieLeadLage({ telefon: "+41 44 000 00 00", email: "x@beispiel.de" }),
      landWieLeadLage({ telefon: "+1 305 000 0000", email: "x@beispiel.at" }), landWieLeadLage({ telefon: "+82 10 0000 0000", email: "x@beispiel.at" }),
      landWieLeadLage({ telefon: "0151 0000000", email: "x@beispiel.ch" }), landWieLeadLage({ telefon: "0151 0000000", email: "x@beispiel.com" }), landWieLeadLage({}), landWieLeadLage(null)],
    ["AT", "DE", "ANDERES", "AT", "CH", "AT", "AT", "CH", null, null, null]);
  ok("landWieLeadLage gegen infoMailLand: nur die unbekannte Auslandsvorwahl unterscheidet sie (Lead-Lage: Mail-Endung · Karte ohne Anfrage: „ANDERES“) — außer die Mail-Endung sagt Österreich",
    infoMailLand("+82 10 0000 0000", "x@beispiel.de") === "ANDERES" && landWieLeadLage({ telefon: "+82 10 0000 0000", email: "x@beispiel.de" }) === "DE"
    && infoMailLand("+82 10 0000 0000", "x@beispiel.at") === "AT" && landWieLeadLage({ telefon: "+82 10 0000 0000", email: "x@beispiel.at" }) === "AT"
    && (["+49 151 00000000", "0043 664 0000000", "+41 44 000 00 00", "+44 20 0000 0000", "0151 0000000", ""] as const).every((tel) => (["x@beispiel.de", "x@beispiel.co.at", "x@beispiel.com", ""] as const).every((mail) => infoMailLand(tel, mail) === landWieLeadLage({ telefon: tel, email: mail }))));
}

// ── E-556 Runde 4 (09.12.2026, nach der dritten Gegenprüfung) ──────────────────────────────────────────────────────────────
{
  // Fund 2 (FMA/E-488): Österreich gewinnt immer — sagt EINE Quelle Österreich, gilt Österreich.
  gleich("Runde 4 · landWieLeadLage: Österreich gewinnt immer (Spalte „DE“ oder „CH“ schlägt weder +43 noch .at); ohne Österreich bleibt die Reihenfolge",
    [landWieLeadLage({ land: "DE", telefon: "+43 660 0000000", email: "info@beispiel.at" }), landWieLeadLage({ land: "DE", telefon: "+49 151 00000000", email: "x@beispiel.at" }),
      landWieLeadLage({ land: "CH", telefon: "+43 660 0000000" }), landWieLeadLage({ land: "DE", telefon: "+41 44 000 00 00", email: "x@beispiel.ch" }),
      landWieLeadLage({ land: "CH", telefon: "+49 151 00000000", email: "x@beispiel.de" }), landWieLeadLage({ land: "US", telefon: "+49 151 00000000" })],
    ["AT", "AT", "AT", "DE", "CH", "ANDERES"]);
  gleich("Runde 4 · landRohWieLeadLage: das rohe Kürzel für die Lead-Lage (auch ihre Feiertage) — dieselbe Reihenfolge, Österreich gewinnt",
    [landRohWieLeadLage({ land: "US", telefon: "+49 151 00000000" }), landRohWieLeadLage({ telefon: "+33 1 00 00 00 00", email: "x@beispiel.de" }), landRohWieLeadLage({ land: "DE", email: "x@beispiel.at" }),
      landRohWieLeadLage({ telefon: "0151 0000000", email: "x@beispiel.com" }), landRohWieLeadLage(null)],
    ["US", "FR", "AT", null, null]);
  // Technik-Fund 5: ein ausgeschriebenes Land wird gelesen (die Buchung schreibt „Österreich“ als Wort).
  gleich("Runde 4 · landKuerzel: zwei Buchstaben bleiben; Österreich/Austria, Schweiz/Switzerland, Deutschland/Germany werden Kürzel; alles andere leer",
    [landKuerzel("at"), landKuerzel(" Österreich "), landKuerzel("AUSTRIA"), landKuerzel("Schweiz"), landKuerzel("Switzerland"), landKuerzel("Deutschland"), landKuerzel("germany"), landKuerzel("Frankreich"), landKuerzel(""), landKuerzel(null)],
    ["AT", "AT", "AT", "CH", "CH", "DE", "DE", "", "", ""]);
  ok("Runde 4 · ein Lead mit „Österreich“ in der Spalte und deutscher Handynummer ist Österreich (vorher: Deutschland)",
    landWieLeadLage({ land: "Österreich", telefon: "+49 151 00000000", email: "x@beispiel.de" }) === "AT" && landWieLeadLage({ land: "Schweiz", telefon: "+49 151 00000000" }) === "CH");
  gleich("Runde 4 · infoMailLand: Österreich gewinnt auch auf der Karte ohne Anfrage (deutsche Nummer, Mail-Endung .at)",
    [infoMailLand("+49 151 00000000", "x@beispiel.at"), infoMailLand("+41 44 000 00 00", "x@beispiel.at"), infoMailLand("+43 660 0000000", "x@beispiel.de"), infoMailLand("+49 151 00000000", "x@beispiel.de"), infoMailLand("+1 305 000 0000", "x@beispiel.com")],
    ["AT", "AT", "AT", "DE", "ANDERES"]);
  gleich("Runde 4 · infoMailKartenLand: Lead zuerst das Land der Anfrage, sonst die Karte — und Österreich gewinnt immer",
    [infoMailKartenLand("DE", "+43 660 0000000", ""), infoMailKartenLand("AT", "+49 151 00000000", "x@beispiel.de"), infoMailKartenLand("DE", "+49 151 00000000", "x@beispiel.de"),
      infoMailKartenLand(null, "+41 44 000 00 00", ""), infoMailKartenLand(undefined, "0151 0000000", "x@beispiel.com"), infoMailKartenLand("ANDERES", "0151 0000000", "x@beispiel.com"), infoMailKartenLand("CH", "+49 151 00000000", "x@beispiel.at")],
    ["AT", "AT", "DE", "CH", null, "ANDERES", "AT"]);
  // Fund 3: „erreicht“ heißt für die Österreich-Sperre sein Ja.
  gleich("Runde 4 · infoMailNachJa: nur Interesse, Termin, Antrag — „Erreicht — kein Interesse“ ist kein Ja",
    ["erreicht_interesse", "erreicht_termin", "erreicht_antrag", "erreicht_kein_interesse", "nicht_erreicht", "mailbox", "nummer_falsch", "", null, undefined].map((e) => infoMailNachJa(e)),
    [true, true, true, false, false, false, false, false, false, false]);
  ok("Runde 4 · Österreich ohne Anfrage nach „Erreicht — kein Interesse“: gesperrt; nach „Erreicht — Interesse“: frei",
    infoMailAtKalt({ land: "AT", lead: false, erreicht: infoMailNachJa("erreicht_kein_interesse") }) && !infoMailAtKalt({ land: "AT", lead: false, erreicht: infoMailNachJa("erreicht_interesse") }));
  // Fund 4: der Hinweis auf der Karte.
  ok("Runde 4 · KALTAKQUISE_AT_KARTE: ein Satz für die Karte, Du-Form, ohne verbotenes Wort; er steht nur bei Österreich ohne Lead",
    KALTAKQUISE_AT_KARTE === "Österreich: keine Kaltakquise — nur anrufen, wenn die Firma sich selbst gemeldet hat." && e556Funde(KALTAKQUISE_AT_KARTE).length === 0 && wandPruefen(KALTAKQUISE_AT_KARTE).length === 0
    && kaltakquiseAtHinweis({ land: "AT", lead: false }) && !kaltakquiseAtHinweis({ land: "AT", lead: true }) && !kaltakquiseAtHinweis({ land: "DE", lead: false }) && !kaltakquiseAtHinweis({ land: null, lead: false }));
  // Fund 1: der Satz der Terminbestätigung — ohne „Paket“, nach dem Land.
  const KERN_DE = "Wir besprechen, wo Ihr Unternehmen heute steht und was wir für Sie übernehmen";
  // Runde 5 (Gegenprüfung 4): englisch „We will discuss …“ (vorher „We discuss …“ — Gegenwart für ein Gespräch, das noch kommt).
  const KERN_EN = "We will discuss where your company stands today and what we will take on for you";
  gleich("Runde 4 · terminGespraechSatz (deutsch): Deutschland Justins Satz ohne den Paket-Halbsatz · Schweiz und anderes Land mit KONTO-CH · Österreich und unbekannt ohne Bank-Wort",
    [terminGespraechSatz("de", "DE"), terminGespraechSatz("de", "CH"), terminGespraechSatz("de", "ANDERES"), terminGespraechSatz("de", "AT"), terminGespraechSatz("de", null), terminGespraechSatz("de", undefined)],
    [`${KERN_DE} — wir kümmern uns um alles bis zur Unterschrift bei der Bank.`, `${KERN_DE}. ${weitererSatz("KONTO-CH")}`, `${KERN_DE}. ${weitererSatz("KONTO-CH")}`, `${KERN_DE}.`, `${KERN_DE}.`, `${KERN_DE}.`]);
  gleich("Runde 4 · terminGespraechSatz (englisch): dieselben drei Fassungen",
    [terminGespraechSatz("en", "DE"), terminGespraechSatz("en", "CH"), terminGespraechSatz("en", "AT"), terminGespraechSatz("en", null)],
    [`${KERN_EN} — we take care of everything right through to the signature at the bank.`, `${KERN_EN}. ${weitererSatz("KONTO-CH", "en")}`, `${KERN_EN}.`, `${KERN_EN}.`]);
  // Runde 5 (Gegenprüfung 4, Kundensicht-Fund 4): ohne brauchbare Firma („Privatperson · …“) kein „Ihr Unternehmen“ / „your company“.
  gleich("Runde 5 · terminGespraechSatz ohne Firma: „Wir besprechen Ihr Vorhaben …“ / „We will discuss your plans …“ — sonst wie mit Firma",
    [terminGespraechSatz("de", "DE", { ohneFirma: true }), terminGespraechSatz("de", "AT", { ohneFirma: true }), terminGespraechSatz("en", "CH", { ohneFirma: true }), terminGespraechSatz("en", null, { ohneFirma: true })],
    ["Wir besprechen Ihr Vorhaben und was wir für Sie übernehmen — wir kümmern uns um alles bis zur Unterschrift bei der Bank.", "Wir besprechen Ihr Vorhaben und was wir für Sie übernehmen.",
      `We will discuss your plans and what we will take on for you. ${weitererSatz("KONTO-CH", "en")}`, "We will discuss your plans and what we will take on for you."]);
  const alleTerminSaetze = (["de", "en"] as const).flatMap((sp) => (["DE", "CH", "ANDERES", "AT", null] as const).map((land) => ({ sp, land, t: terminGespraechSatz(sp, land) })));
  const ohneFirmaSaetze = (["de", "en"] as const).flatMap((sp) => (["DE", "CH", "ANDERES", "AT", null] as const).map((land) => terminGespraechSatz(sp, land, { ohneFirma: true })));
  ok("Runde 5 · terminGespraechSatz ohne Firma: in keiner Fassung „Ihr Unternehmen heute“ oder „your company stands“", ohneFirmaSaetze.every((t) => !/Ihr Unternehmen heute|your company stands/.test(t)));
  ok("Runde 4 · terminGespraechSatz: in keiner Fassung „Paket“ oder „package“; außerhalb von Deutschland kein Bank-, Konto- oder Kapital-Wort",
    alleTerminSaetze.every((x) => !/paket|package/i.test(x.t)) && alleTerminSaetze.filter((x) => x.land !== "DE").every((x) => !/\bBank\b|\bbank\b|Konto|account|Kapital|capital/.test(x.t)));
  ok("Runde 4 · terminGespraechSatz: Hauswand, Bank-Vorbehalt und Global-Regeln ohne Fund (deutsch)",
    alleTerminSaetze.filter((x) => x.sp === "de").every((x) => wandPruefen(x.t).length === 0 && !radarBankVorbehalt(x.t) && globalWortPruefen(x.t).length === 0),
    alleTerminSaetze.filter((x) => x.sp === "de").map((x) => `${x.land}: ${[...wandPruefen(x.t).map((f: any) => f.treffer ?? f), radarBankVorbehalt(x.t) ?? "", ...globalWortPruefen(x.t).map((f) => f.treffer)].filter(Boolean).join(",")}`).join(" | "));
}

// ── 4e. Die Global-Wortwand über alle Kundensätze und Info-Mail-Zeilen (scripts/pruef-global-leitfaden.ts --text) ──
// Eine Zeile = ein Text; je Fläche ein Lauf (Österreich und Schweiz haben eigene ORT-Regeln). Hart = SPERRE oder ORT.
function globalWortwand(zeilen: Set<string>, flaeche: Flaeche): { ok: boolean; funde: string } {
  const ordner = mkdtempSync(path.join(tmpdir(), "e556-wortwand-"));
  const textDatei = path.join(ordner, `${flaeche}.txt`);
  try {
    writeFileSync(textDatei, `${[...zeilen].join("\n")}\n`);
    execFileSync(path.join(WURZEL, "node_modules/.bin/tsx"), [path.join(WURZEL, "scripts/pruef-global-leitfaden.ts"), "--text", textDatei, "--sprache", "de", "--knapp", "--flaeche", flaeche],
      { cwd: WURZEL, encoding: "utf8", stdio: "pipe", timeout: 240_000 });
    return { ok: true, funde: "" };
  } catch (e: any) {
    const aus = `${e?.stdout ?? ""}${e?.stderr ?? ""}`;
    const harte = aus.split("\n").filter((z: string) => /^(?:SPERRE|ORT) · |GEGENPROBE|LÄDT NICHT/.test(z));
    return { ok: false, funde: (harte.length ? harte : [aus.trim().slice(0, 300) || String(e?.message ?? e)]).slice(0, 8).join(" | ") };
  } finally {
    rmSync(ordner, { recursive: true, force: true });
  }
}
for (const flaeche of ["unterseite", "schweiz", "oesterreich"] as Flaeche[]) {
  const r = globalWortwand(wandZeilen[flaeche], flaeche);
  ok(`Global-Wortwand (Fläche ${flaeche}, ${wandZeilen[flaeche].size} Zeilen): kein Treffer SPERRE oder ORT`, r.ok, r.funde);
}

// ── 4f. Die KI-Vorbereitung ──────────────────────────────────────────────────
{
  const system = globalVorbereitungSystem();
  const zeilen = system.split("\n");
  const ohneVerbote = zeilen.filter((z) => !z.startsWith("NIEMALS")).join("\n");
  // E-576 (17.12.2026), vorher → nachher: „honorarrechner|persoenlich|…“ → „angebot|persoenlich|…“ (das persönliche Angebot E-578 für
  // Deutschland, Österreich und die Schweiz; der Honorarrechner ist dort der Zweitweg). Das Cockpit zeigt „weg“ nur als Text.
  ok("KI-Vorbereitung: JSON wie bisher, aber Feld „weg“ statt „paket“ (angebot|persoenlich|miami|ohne_kapital|bestand — E-576: „angebot“ statt „honorarrechner“)",
    system.includes(`"weg":"angebot|persoenlich|miami|ohne_kapital|bestand mit 1 Satz Begründung — oder: noch offen, weil …"`) && !/"paket"/.test(system)
    && ["kurzlage", "schmerzpunkte", "einstieg", "fragen", "einwand_tipp"].every((f) => system.includes(`"${f}":`)) && /Antworte NUR als JSON/.test(system));
  ok("KI-Vorbereitung: kein Paketschlüssel, kein business_*", !/global_(?:struktur|banking|kapital|vip)|business_(?:starter|pro|ultra|enterprise)/.test(system));
  ok("KI-Vorbereitung: das eine Produkt, die sechs Schritte, S12 als Wissen", system.includes(`„${weitererSatz("PRODUKTNAME")}“`) && system.includes(satz("S12"))
    && sechsSchritte("de", "DE").schritte.every((x) => system.includes(`${x.nr}. ${x.titel}`) && system.includes(x.satz)) && /NUR Hintergrundwissen/.test(system));
  ok("KI-Vorbereitung (E-576): die Weiche — persönliches Angebot für Deutschland, Österreich und Schweiz (Zweitweg Honorarrechner nur Deutschland und Schweiz), persönlich nur noch für ein anderes Land, Miami, ohne Kapital, bestehende LLC",
    // E-597: „… das persönliche Angebot (…), am besten gemeinsam im Erstgespräch“ → „… die Prüfungsseite (…), noch im selben Anruf per E-Mail“.
    system.includes("- angebot: Wohnsitz Deutschland, Österreich oder Schweiz, will Kapital, Kapitalrahmen unter 1 Mio. US-$ — die Prüfungsseite („Persönliches Angebot erstellen“ im Raum Firmen), noch im selben Anruf per E-Mail; Zweitweg nur für Deutschland und die Schweiz: der Honorarrechner auf fiaon.com.")
    && /- persoenlich: Wohnsitz in einem anderen Land — persönliches Angebot von Justin Schwarzott\./.test(system) && !/- honorarrechner:|Wohnsitz Österreich oder ein anderes Land/.test(system)
    && /- miami: will ab 1 Mio\. US-\$/.test(system) && /- ohne_kapital:/.test(system) && /- bestand: hat schon eine US-LLC/.test(system));
  // E-576 (17.12.2026), vorher → nachher: „Österreich: nie Finanzierung, Auszahlung, Konto, Karte, Beträge … Erlaubt sind nur
  // POSITIONIERUNG-AT und HONORAR-AT“, „Land unbekannt: so vorsichtig wie Österreich“, Marken [nur DE]/[DE/CH] → Österreich wie
  // Deutschland (nur keine Kaltakquise), „Land unbekannt: zuerst nach dem Wohnsitz fragen …“, Marken [DE/AT]/[DE/AT/CH]. Die Schweiz bleibt.
  ok("KI-Vorbereitung (E-576): Länderregeln — Österreich wie Deutschland (nur keine Kaltakquise), Schweiz KONTO-CH, Land unbekannt: zuerst nach dem Wohnsitz fragen; keine Österreich-Sätze mehr",
    system.includes("- Österreich (Vorwahl +43, Mail auf .at): wie Deutschland — dieselben Sätze, dasselbe Angebot. Nur keine Kaltakquise (siehe unten).")
    && system.includes(`- Schweiz (Vorwahl +41, Mail auf .ch): Konto und Karte nie zusagen, nur „${weitererSatz("KONTO-CH")}“`)
    && system.includes("- Land unbekannt: zuerst nach dem Wohnsitz fragen — bis dahin nichts zu Konto, Karte und Beträgen.")
    && !system.includes(weitererSatz("POSITIONIERUNG-AT")) && !system.includes(weitererSatz("HONORAR-AT")) && !/so vorsichtig wie Österreich|Österreich[^\n]*: nie Finanzierung/.test(system));
  ok("KI-Vorbereitung (E-576): die Marken der sechs Schritte — [DE/AT] und [DE/AT/CH], erklärt in der Zeile davor; kein [nur DE] und [DE/CH] mehr",
    system.includes("Was FIAON tut, in sechs Schritten ([DE/AT] = Wohnsitz Deutschland oder Österreich, [DE/AT/CH] = Deutschland, Österreich und Schweiz):")
    && sechsSchritte("de", "DE").schritte.every((x) => system.includes(`${x.nr}. ${x.titel}${x.nr === 3 || x.nr === 4 ? " [DE/AT]" : x.nr >= 5 ? " [DE/AT/CH]" : ""}: ${x.satz}`))
    && !/\[nur DE\]|\[DE\/CH\]/.test(system));
  // E-597 (18.12.2026), vorher → nachher: „ZIEL DES ANRUFS: ein fester Termin fürs Erstgespräch … Über Preise, Bank und Kapital spricht erst
  // die Gesprächsperson“ → das ganze Gespräch im ersten Anruf, Prüfungsseite per E-Mail, Folgetermin; Termin nur ohne Zeit.
  ok("KI-Vorbereitung (E-597): Ziel = das ganze Gespräch selbst, Prüfungsseite per E-Mail im selben Anruf, Folgetermin am nächsten Werktag; Termin bei der Gesprächsperson nur ohne Zeit; zum Kunden nie „Angebot“",
    /^ZIEL DES ANRUFS: Der Mitarbeiter führt das ganze Gespräch selbst/m.test(system) && /noch im selben Anruf die Prüfungsseite per E-Mail, danach ein fester Folgetermin am nächsten Werktag/.test(system)
    && /Hat der Kunde gerade keine Zeit: ein fester Rückruf oder ein Termin bei der Gesprächsperson/.test(system) && /nie „Angebot“/.test(system)
    && !/ZIEL DES ANRUFS: ein fester Termin|spricht erst die Gesprächsperson|führt zum Termin fürs Erstgespräch|erklärt die Gesprächsperson im Erstgespräch/.test(system));
  ok("KI-Vorbereitung: verbietet Zusagen, Preise, Banknamen, Institut-Satz, Paket- und Partner-Sätze (Bauplan Regel 2)", /^NIEMALS/m.test(system)
    && ["Banknamen", "Preise oder Beträge", "„bis zu“", "„Festpreis“", "„Einmalpreis“", "„Pakete“", "„Global VIP“", "„garantiert“", "dass eine Bank oder ein Institut entscheidet", "„keine Zusage“",
      "„unverbindlich“", "„Beratung“", "„kostenlos“", "„Express“", "„Team vor Ort“", "„Kartenleiter“", "„Kein Abo, keine Abbuchung“", "Partner-Steuerberater", "„Herr Schwarzott“"].every((w) => system.includes(w)));
  ok("KI-Vorbereitung: außerhalb der Verbots-Zeile kein Paket, Festpreis, Team vor Ort, Partner-Satz, Institut-Satz", e556Funde(ohneVerbote).length === 0 && !radarBankVorbehalt(ohneVerbote), e556Funde(ohneVerbote).join(", ") || String(radarBankVorbehalt(ohneVerbote)));
  ok("KI-Vorbereitung: Einstieg und Einwand-Tipp ohne Preis, ohne Zusage, ohne Bank- oder Institut-Satz", /"einstieg":"[^"]*ohne Preis, ohne Zusage, ohne Kapital-, Bank- oder Institut-Satz"/.test(system) && /"einwand_tipp":"[^"]*ohne Preis, ohne Zusage, ohne Bank- oder Institut-Satz"/.test(system));
  ok("KI-Vorbereitung: als Personen nur Justin Schwarzott (keine Klarnamen, Fund K12), keine Monatsrate", personenFunde(system).length === 0 && !/€\/Monat|monatlich kündbar/.test(system), personenFunde(system).join(", "));
  // E-556 Runde 2 (Funde K5, T4/K21): Lead oder Kaltakquise und das Land stehen in der Nachricht — die Anweisung nennt dieselben Wörter.
  ok("KI-Vorbereitung (K5): Erstanruf beim Lead ODER Kaltakquise — Kaltakquise ohne „Sie hatten sich gemeldet“ und ohne erfundenes Vorhaben",
    /Business-Lead \(er hat sich selbst gemeldet\) oder einen Anruf in der Kaltakquise \(er hat sich NICHT gemeldet\)/.test(zeilen[0]) && !/meist den Erstanruf bei einem Unternehmer, der sich für/.test(system)
    && /^KALTAKQUISE \(Kontakt: Kaltakquise\): Die Firma hat sich NICHT gemeldet\./m.test(system) && /Nie „Sie hatten sich gemeldet“, nie eine Anfrage, ein Vorhaben oder ein Interesse unterstellen/.test(system)
    && /"einstieg":"[^"]*bei Kaltakquise [^"]*nie ‚Sie hatten sich gemeldet‘ und kein erfundenes Vorhaben/.test(system));
  const zLead = vorbereitungKarteZeile({ lead: true, land: "AT" }), zKalt = vorbereitungKarteZeile({ lead: false, land: null }), zCh = vorbereitungKarteZeile({ lead: true, land: "CH" });
  gleich("KI-Vorbereitung (T4/K21): die Zeile der Route — Kontakt und Land in Worten (unbekannt, wenn nichts erkennbar)",
    [zLead, zKalt, zCh, vorbereitungKarteZeile({ lead: false, land: "ANDERES" })],
    ["· Kontakt: Business-Lead (hat sich selbst bei uns gemeldet) · Land laut Anfrage/Vorwahl/Mail-Endung: Österreich",
      "· Kontakt: Kaltakquise (hat sich NICHT bei uns gemeldet) · Land laut Anfrage/Vorwahl/Mail-Endung: unbekannt",
      "· Kontakt: Business-Lead (hat sich selbst bei uns gemeldet) · Land laut Anfrage/Vorwahl/Mail-Endung: Schweiz",
      "· Kontakt: Kaltakquise (hat sich NICHT bei uns gemeldet) · Land laut Anfrage/Vorwahl/Mail-Endung: ein anderes Land (außerhalb von Deutschland, Österreich und der Schweiz)"]);
  // E-576 (17.12.2026): „unbekannt“ heißt nicht mehr „wie Österreich“, sondern „zuerst nach dem Wohnsitz fragen“.
  ok("KI-Vorbereitung (T4/K21, E-576): die Anweisung liest genau diese Wörter („Kontakt“, „Land laut Anfrage/Vorwahl/Mail-Endung“, „unbekannt“: zuerst nach dem Wohnsitz fragen)",
    /unter „Kontakt“/.test(system) && system.includes("LÄNDER (das Land steht in der Nachricht unter „Land laut Anfrage/Vorwahl/Mail-Endung“") && /Land unbekannt: zuerst nach dem Wohnsitz fragen/.test(system));
  // E-556 Runde 3 (Fund K2-1): Österreich OHNE Anfrage — derselbe Hinweis wie in der Leitfaden-Klappe, in der Zeile der Route und in
  // der Anweisung (wortgleich); mit Anfrage (Lead) und für jedes andere Land bleibt die Zeile wie in Runde 2 (oben Zeichen für Zeichen).
  const AT_KALT = "Österreich: keine Kaltakquise — eine Firma aus Österreich rufen wir nur an, wenn sie sich selbst gemeldet hat (Business-Lead).";
  gleich("KI-Vorbereitung (K2-1): die Zeile für Österreich ohne Anfrage trägt den Hinweis „keine Kaltakquise“",
    vorbereitungKarteZeile({ lead: false, land: "AT" }), `· Kontakt: Kaltakquise (hat sich NICHT bei uns gemeldet) · Land laut Anfrage/Vorwahl/Mail-Endung: Österreich · ${AT_KALT}`);
  ok("KI-Vorbereitung (K2-1): der Hinweis steht NUR dort — nicht beim Lead aus Österreich, nicht bei Kaltakquise in ein anderes oder unbekanntes Land",
    (["DE", "CH", "AT", "ANDERES", null] as const).every((land) => [true, false].every((lead) => vorbereitungKarteZeile({ lead, land }).includes("keine Kaltakquise") === (!lead && land === "AT"))));
  ok("KI-Vorbereitung (K2-1): die Anweisung nennt denselben Hinweis und verlangt ihn statt eines Einstiegs fürs Telefon",
    system.includes(`\nÖSTERREICH OHNE ANFRAGE (Kontakt: Kaltakquise und Land: Österreich): ${AT_KALT} Dann gibt es keinen Anruf: Schreib in „einstieg“ nur diesen Hinweis (keinen Satz für das Telefon) und in „weg“ nur „noch offen, weil keine Kaltakquise nach Österreich“.\n`));
}

// ── 4g. Der Copilot: das EINE Produkt statt globalPreisZeile (E-556 Runde 2, Funde T6/K11) ──
// Vorher → nachher: Hier stand „globalPreisZeile (Paketpreise): außer der Quelle bindet sie höchstens noch
// server/routes/fiaon-assistent.ts ein“ — die Copilot-Anweisung nannte die vier Pakete zum Einmalpreis und „Steuerberater und
// Anwälte auf eigenes Mandat“. Nachher ist die Funktion gelöscht; die Anweisung nimmt globalCopilotZeile() mit festen Sätzen.
{
  const code = (p: string): string => datei(p).split("\n").filter((z) => !/^\s*(\/\/|\*|\/\*)/.test(z)).join("\n");
  const leser: string[] = [];
  const durch = (ordner: string): void => {
    for (const e of readdirSync(path.join(WURZEL, ordner), { withFileTypes: true })) {
      const p = `${ordner}/${e.name}`;
      if (e.isDirectory()) { if (e.name !== "node_modules") durch(p); } else if (/\.tsx?$/.test(e.name) && /\bglobalPreisZeile\b/.test(code(p))) leser.push(p);
    }
  };
  for (const o of ["shared", "server", "client/src"]) durch(o);
  ok("globalPreisZeile (die vier Paketpreise) ist gelöscht — kein Export, kein Import, kein Aufruf mehr (Kommentare ausgenommen)", leser.length === 0, leser.join(", "));
  const assistent = code("server/routes/fiaon-assistent.ts");
  ok("Copilot-Anweisung: nimmt globalCopilotZeile() (shared/fiaon-global-vertrieb.ts), keine eigene Paket- oder Mandats-Zeile mehr",
    /import \{ globalCopilotZeile \} from "@shared\/fiaon-global-vertrieb"/.test(assistent) && /^\s*globalCopilotZeile\(\),$/m.test(assistent)
    && !/EINMALPREISE|auf eigenes Mandat|Steuerberatern und Anwälten/.test(assistent));
  const cop = globalCopilotZeile();
  const ohneZitat = cop.replace(/„[^“]*“/g, "");
  // E-576 (17.12.2026), vorher → nachher: „Honorar (Deutschland und Schweiz) … Österreich, ohne Betrag: HONORAR-AT“ → S12 für
  // Deutschland, Österreich und die Schweiz; HONORAR-AT steht nicht mehr in der Zeile.
  ok("Copilot-Zeile (E-576): das eine Produkt, Honorar S12 für Deutschland, Österreich und Schweiz (kein HONORAR-AT mehr), erster Satz von S2, S10, Einzelfragen an Justin Schwarzott",
    cop.includes(`„${weitererSatz("PRODUKTNAME")}“`) && cop.includes(`Honorar (Deutschland, Österreich und Schweiz), nur so: „${satz("S12")}“ `) && !cop.includes(weitererSatz("HONORAR-AT"))
    && cop.includes(`„${satz("S2").split(/(?<=\.)\s+/)[0]}“`) && !cop.includes(satz("S2")) && cop.includes(`„${satz("S10")}“`) && /Einzelfragen zu Steuer und Recht nimmst du auf und gibst sie an Justin Schwarzott/.test(cop));
  ok("Copilot-Zeile (E-576): der Weg zum Angebot — das persönliche Angebot für Deutschland, Österreich und Schweiz, Zweitweg Honorarrechner nur Deutschland und Schweiz, sonst Justin Schwarzott",
    cop.includes(`Ein Kunde aus Deutschland, Österreich oder der Schweiz mit Kapital unter 1 Mio. US-$ bekommt sein persönliches Angebot über „Persönliches Angebot erstellen“ im Raum Firmen; Zweitweg nur für Deutschland und die Schweiz: der Honorarrechner (fiaon.com${globalStartPfad(undefined, "de")}). Sonst legt Justin Schwarzott das Angebot persönlich an. `)
    && !/Ein Kunde aus Deutschland oder der Schweiz/.test(cop));
  ok("Copilot-Zeile: verbotene Wörter nur in „…“ (als Verbot) — außerhalb kein Paket, Festpreis, Partner-Fachleute, Mandat, Institut-Satz, Betrag",
    e556Funde(ohneZitat).length === 0 && !radarBankVorbehalt(ohneZitat) && !/Mandat|€|EINMALIG|Global (?:Struktur|Banking|Kapital|VIP)/i.test(ohneZitat), `${e556Funde(ohneZitat).join(", ")} ${radarBankVorbehalt(ohneZitat) ?? ""}`);
  ok("Copilot-Zeile: kein alter Paketname, kein alter Paketpreis, als Personen nur Justin Schwarzott", !GLOBAL_PAKETE.some((g) => cop.includes(g.de.name) || cop.includes(globalPreisText(g.key))) && personenFunde(cop).length === 0);
  ok("Copilot-Zeile: der Satz „die Entscheidung trifft die Bank“ (Privat-Regel des Copilots) gilt für FIAON Global ausdrücklich nicht", /„die Entscheidung trifft die Bank“, „Das Institut entscheidet“ sagst du bei FIAON Global nie/.test(cop));
  // E-556 Runde 3 (Fund K2-17), vorher → nachher: „Zu Konto, Karte und Finanzierung nur: <S2, erster Satz>“ galt für jedes Land →
  // dazu die Länderregel (Bauplan Regel 3) mit den festen Sätzen per Import.
  // E-576 (17.12.2026), vorher → nachher: „Österreich: kein Wort zu Konto, Karte, Finanzierung oder Beträgen — nur POSITIONIERUNG-AT“
  // → „Österreich: wie Deutschland — nur keine Kaltakquise …“; die Schweiz bleibt bei KONTO-CH.
  ok("Copilot-Zeile (K2-17, E-576): Länderregel — Österreich wie Deutschland (nur keine Kaltakquise), kein POSITIONIERUNG-AT mehr; Schweiz zu Konto und Karte nur KONTO-CH",
    cop.includes(`Österreich: wie Deutschland — nur keine Kaltakquise (kein kalter Anruf, keine kalte Mail). Schweiz: Konto und Karte nur „${weitererSatz("KONTO-CH")}“ `)
    && !cop.includes(weitererSatz("POSITIONIERUNG-AT")) && !/Österreich: kein Wort/.test(cop)
    && cop.indexOf("Österreich: wie Deutschland") > cop.indexOf("Zu Konto, Karte und Finanzierung nur:") && cop.indexOf("Österreich: wie Deutschland") < cop.indexOf("Zu Steuern nur:"));
  // E-556 Runde 4 (Gegenprüfung 3, Fund 10): dazu „Land unbekannt“ und „anderes Land“ (der Leitfaden-Satz).
  // E-576 (17.12.2026), vorher → nachher: „Land unbekannt: wie Österreich.“ → „Land unbekannt: zuerst nach dem Wohnsitz fragen …“.
  ok("Copilot-Zeile (Runde 4, E-576): Land unbekannt — zuerst nach dem Wohnsitz fragen; anderes Land zu Konto, Karte und Finanzierung nur der Leitfaden-Satz — vor „Zu Steuern nur:“",
    cop.includes("Land unbekannt: zuerst nach dem Wohnsitz fragen — bis dahin nichts zu Konto, Karte und Beträgen. Anderes Land: zu Konto, Karte und Finanzierung nur „Für Ihren Wohnsitz besprechen wir Ihr Vorhaben persönlich.“ ")
    && !/wie Österreich/.test(cop)
    && cop.indexOf("Land unbekannt:") > cop.indexOf("Schweiz: Konto und Karte nur") && cop.indexOf("Land unbekannt:") < cop.indexOf("Zu Steuern nur:"));
}

// ═══════════════════════════════════════════════════════════════════════════
titel("5. DIE ABO-SICHERUNG — Verhalten");
for (const key of NICHT_ABO_SCHLUESSEL) ok(`istKeinAboPaket(${key}) ist true`, istKeinAboPaket(key));
for (const key of ["start", "pro", "ultra", "highend", ...Object.keys(BUSINESS_ALT)]) ok(`istKeinAboPaket(${key}) ist false — das Abo läuft`, !istKeinAboPaket(key));
// Der Kern der Regel: Ein UNBEKANNTER oder LEERER Schlüssel ist NICHT „kein Abo".
// Altbestellungen ohne pack_key sind Abos; `!istAboPaket()` hätte sie ausgesperrt.
for (const leer of [null, undefined, "", "  ", "standard", "gibtsnicht"]) ok(`istKeinAboPaket(${JSON.stringify(leer)}) ist false — Altbestellungen bleiben Abos`, !istKeinAboPaket(leer));
ok("istKeinAboPaket trimmt und schreibt klein wie der Katalog", istKeinAboPaket("  Global_Struktur "));
ok("KEIN_ABO_SQL nennt jeden Nicht-Abo-Schlüssel als Literal", NICHT_ABO_SCHLUESSEL.every((k) => KEIN_ABO_SQL.includes(`'${k}'`)));
ok("KEIN_ABO_SQL nennt kein Abo-Paket", PAKETE.filter((p) => p.abo).every((p) => !KEIN_ABO_SQL.includes(`'${p.key}'`)));
ok("KEIN_ABO_SQL ist NULL-fest (COALESCE) und liest pack_key wie paket()", /LOWER\(TRIM\(COALESCE\(a\.pack_key, ''\)\)\) IN \(/.test(KEIN_ABO_SQL));
ok("KEIN_ABO_SQL benutzt kein <> ALL (NULL-Falle)", !/<>\s*ALL/i.test(KEIN_ABO_SQL));
ok("keinAboSql(\"x\") setzt den Alias", keinAboSql("x").includes("x.pack_key") && !keinAboSql("x").includes("a.pack_key"));
ok("keinAboSql lehnt einen Alias mit Sonderzeichen ab", (() => { try { keinAboSql("a; DROP"); return false; } catch { return true; } })());

gleich("Kategorie: Auskunft an der Referenz", produktkategorie({ ref: "FIAON-SCHUFA-ABC", pack_key: "highend" }), "auskunft");
gleich("Kategorie: Auskunft am Typ", produktkategorie({ type: "schufa", ref: "FIAON-X" }), "auskunft");
gleich("Kategorie: Global am Paketschlüssel", produktkategorie({ type: "business", ref: "FIAON-X", pack_key: "global_kapital" }), "global");
gleich("Kategorie: Business-Altbestand ist „konto“", produktkategorie({ type: "business", pack_key: "business_pro" }), "konto");
gleich("Kategorie: Privatpaket ist „konto“", produktkategorie({ type: "private", pack_key: "pro" }), "konto");
gleich("Kategorie: ohne Paket ist „konto“", produktkategorie({}), "konto");
ok("produktkategorieSql nennt die vier Global-Schlüssel und endet nie in NULL", Object.keys(GLOBAL_SOLL).every((k) => produktkategorieSql().includes(`'${k}'`)) && /ELSE 'konto' END/.test(produktkategorieSql()));
ok("produktkategorieSql(\"s\") qualifiziert jede Spalte", ["s.type", "s.ref", "s.pack_key"].every((x) => produktkategorieSql("s").includes(x)));

// ═══════════════════════════════════════════════════════════════════════════
titel("6. DIE ABO-SICHERUNG — am Quelltext, je FUNKTION");
const abo = datei("server/routes/fiaon-abo.ts");
ok("fiaon-abo.ts: der alte Schlüssel-Filter auf 'schufa' allein ist weg", !abo.includes("a.pack_key IS DISTINCT FROM 'schufa'"));
ok("fiaon-abo.ts: die alte Erkennung über Name/Betrag bleibt (Altbestellungen ohne pack_key)", /function istBonitaetsCheck/.test(abo) && /=== 7400/.test(abo));
{
  const f = funktion(abo, "export async function aboBeiZahlungAnlegen");
  const wache = f.indexOf("istKeinAboPaket(app.pack_key)");
  const ersteRate = f.indexOf("INSERT INTO fiaon_abo_raten");
  ok("aboBeiZahlungAnlegen liest pack_key und fragt den Katalog", /SELECT[^`]*pack_key/.test(f) && wache > 0);
  ok("aboBeiZahlungAnlegen: die Katalog-Wache steht VOR dem ersten INSERT (auch keine Rate 1)", wache > 0 && ersteRate > 0 && wache < ersteRate);
}
ok("naechsteRateAnlegen endet für einen Einmalkauf", funktion(abo, "export async function naechsteRateAnlegen").includes("if (istKeinAboPaket(app.pack_key)) return;"));
ok("ketteSicherstellen schließt Einmalkäufe per Katalog-SQL aus", funktion(abo, "export async function ketteSicherstellen").includes("AND NOT ${sqlPool.unsafe(KEIN_ABO_SQL)}"));
{
  const f = funktion(abo, "export async function aboNachziehen");
  ok("aboNachziehen schließt Einmalkäufe per Katalog-SQL aus", f.includes("AND NOT ${sqlPool.unsafe(KEIN_ABO_SQL)}"));
  ok("aboNachziehen prüft je Zeile noch einmal (istEinmalkauf)", f.includes("if (istEinmalkauf(app))"));
}
{
  const f = funktion(abo, "async function ratenFuerHeuteErzeugen");
  ok("ratenFuerHeuteErzeugen (Tageslauf) schließt Einmalkäufe per Katalog-SQL aus", f.includes("AND NOT ${KEIN_ABO_SQL}"));
  ok("ratenFuerHeuteErzeugen prüft je Zeile noch einmal", f.includes("if (istKeinAboPaket(k.pack_key)) continue;"));
}
ok("faelligeRaten mahnt keine Rate an einem Einmalkauf", funktion(abo, "async function faelligeRaten").includes("AND NOT ${sqlPool.unsafe(KEIN_ABO_SQL)}"));
ok("Jede Stelle, die eine Rate anlegt, liegt in einer der geprüften Funktionen",
  // Nicht die Zahl ist die Regel, sondern: KEIN INSERT außerhalb der vier abgesicherten Funktionen.
  (abo.match(/INSERT INTO fiaon_abo_raten/g) ?? []).length
  === ["export async function aboBeiZahlungAnlegen", "export async function naechsteRateAnlegen", "export async function aboNachziehen", "async function ratenFuerHeuteErzeugen"]
    .reduce((n, k) => n + (funktion(abo, k).match(/INSERT INTO fiaon_abo_raten/g) ?? []).length, 0),
  "neue Anlagestelle? Dann hier aufnehmen UND absichern");
const pflicht = datei("server/lib/fiaon-abo-pflicht.ts");
{
  const f = funktion(pflicht, "export async function fehlendeAbos");
  ok("fehlendeAbos: SCHUFA-Ausschluss bleibt NULL-fest", f.includes("NOT COALESCE(${SCHUFA_SQL}, FALSE)"));
  ok("fehlendeAbos: Einmalkäufe des Katalogs sind ausgeschlossen", f.includes("AND NOT ${KEIN_ABO_SQL}") && f.includes("if (istEinmalkauf(z)) return [];"));
}
ok("Gegenprobe (Einmalkauf mit Raten) umfasst FIAON Global", funktion(pflicht, "export async function schufaMitRaten").includes("OR ${KEIN_ABO_SQL}"));
// 19.09.2026 (E-194): GoCardless ist beendet — keine Mandate, keine Abos, keine Einladung mehr.
{
  const ls = datei("server/routes/fiaon-lastschrift.ts");
  ok("GoCardless beendet: kein API-Aufruf, kein Token", !/gocardless\.com\/(billing_requests|subscriptions|payments|mandates)/.test(ls) && !ls.includes("GOCARDLESS_ACCESS_TOKEN") && !ls.includes("fetch("));
  ok("GoCardless beendet: der Webhook bucht keine Rate", !ls.includes("rateBezahltBuchen") && ls.includes("verarbeitet: false"));
  ok("GoCardless beendet: die SEPA-Einladung ist gelöscht", !existsSync(path.join(WURZEL, "server/lib/fiaon-sepa-werbung.ts")));
}
{
  const z = datei("server/routes/fiaon-chef-zahlen.ts");
  ok("Chefbüro: MRR und Vertragsbestand ohne Einmalkäufe (zwei Stellen)", (z.match(/AND NOT \$\{KEIN_ABO_SQL\}/g) ?? []).length === 2);
  ok("Chefbüro: FIAON Global zählt als eigener Einmalerlös zum Umsatz", z.includes("'global'") && z.includes("global_cents") && z.includes("IST_GLOBAL"));
}
ok("Chefbüro-Wahrheitscheck: Einmalkauf ist kein „bezahlt ohne Ratenkette“", (datei("server/routes/fiaon-chef-werkzeuge.ts").match(/AND NOT \$\{KEIN_ABO_SQL\}/g) ?? []).length === 2);
// Mahnung im weiteren Sinn: die drei Erinnerungsmaschinen der Privatlinie (zweimal täglich, seit E-182
// ohne Obergrenze) dürfen eine offene Global-Bestellung nicht anfassen.
ok("Zahlungserinnerung (payment_reminder, Einzel- UND Sammelversand) lässt FIAON Global aus",
  funktion(datei("server/routes/fiaon-antrag.ts"), "async function claimReminderBatch").includes("AND NOT (${sqlPool.unsafe(produktkategorieSql(\"fa\"))} = 'global')")
  && (datei("server/routes/fiaon-antrag.ts").match(/claimReminderBatch\(/g) ?? []).length === 3);
ok("Rückholung (S1–S5, Dauerpflege) lässt FIAON Global aus", funktion(datei("server/lib/fiaon-rueckholung.ts"), "function grundmenge").includes("AND NOT (${sqlPool.unsafe(produktkategorieSql(\"a\"))} = 'global')"));
// Mara-Topsales 08.10.2026: Die Auswahl der Abbruch-Kette steht jetzt in abbrecherSql (der Lauf ruft sie auf).
ok("Abbruch-Erinnerung (antrag_erinnerung) lässt FIAON Global aus", funktion(datei("server/lib/fiaon-antrag-erinnerung.ts"), "export function abbrecherSql").includes("AND NOT (${produktkategorieSql(\"a\")} = 'global')")
  && funktion(datei("server/lib/fiaon-antrag-erinnerung.ts"), "export async function antragErinnerungenLauf").includes("abbrecherSql("));
ok("Stilllegen nur innerhalb der Kategorie (auskunft | global | konto)", funktion(datei("server/routes/fiaon-antrag.ts"), "export async function supersedeSisterOrders").includes("${sqlPool.unsafe(produktkategorieSql())} = ${kategorieSchluessel}::text"));

// ═══════════════════════════════════════════════════════════════════════════
titel("7. DIE LESER");
const firmen = datei("server/routes/fiaon-firmen.ts");
// E-556 (08.12.2026), vorher → nachher: Hier standen die Erwartungen an „Abschluss am Telefon“ (Pakete aus
// verkaufbarePakete("global"), Betrag als Einmalpreis, Auftragslink je Paket, Auswahlfeld „einmalig“). Teil A2 nimmt das
// Paket-Formular heraus (Route antwortet 410, Knöpfe „Angebot gemeinsam öffnen“ und „Honorarrechner-Link kopieren“) — die neuen
// Knöpfe prüft scripts/pruef-e556-cockpit.ts (Teil A2). Hier bleibt, was vorher UND nachher gilt.
ok("Firmen-Route: keine harte business_*-Liste", !/"business_starter"|"business_pro"|"business_ultra"|"business_enterprise"/.test(firmen));
ok("Firmen-Route: nie eine Zustimmung vermerkt, die niemand gegeben hat (kein ag1–ag3: true)", !/ag[123]: true/.test(firmen));
ok("Firmen-Route: Info-Mail und KI-Anweisung aus shared/fiaon-global-vertrieb.ts", firmen.includes("globalInfoMail(") && firmen.includes("globalVorbereitungSystem()") && !firmen.includes("Geschäftspakete ab 39,99"));
const firmenSeite = datei("client/src/pages/agent/firmen.tsx");
ok("Firmen-Cockpit: keine Monatsrate", !firmenSeite.includes("€/Monat") && !firmenSeite.includes("erste Rate"));
ok("Firmen-Cockpit: Leitfaden aus der gemeinsamen Quelle", firmenSeite.includes("globalLeitfaden()") && !firmenSeite.includes("39,99"));
const anlage = datei("server/routes/fiaon-agent-anlage.ts");
ok("Anlage: die alte Typ-Weiche (global → private) steht nirgends mehr als CODE",
  anlage.split("\n").filter((z) => !z.trim().startsWith("//")).every((z) => !/art === "business" \? "business" : "private"/.test(z)));
ok("Anlage: bestellTyp() an allen drei Anlagestellen", (anlage.match(/bestellTyp\(/g) ?? []).length >= 4 && /p\.art === "business" \|\| p\.art === "global"/.test(anlage));
ok("Anlage: eingestellte Pakete werden an allen drei Routen abgelehnt", (anlage.match(/nichtMehrImVerkauf\(/g) ?? []).length >= 4);
ok("Anlage: der Katalog für die Oberfläche zeigt nur Verkaufbares", funktion(anlage, "router.get(\"/agent/katalog\"").includes("verkaufbarePakete().map"));

const wissen = wissenFakten();
// E-556 Runde 2 (08.12.2026, Teil N1b hat globalWissen() auf das EINE Produkt umgestellt), vorher → nachher: Hier erwartete der
// Prüfstand die alte Wissens-Zeile — je Global-Paket „<Name>: <Preis> EINMALIG“, die Business-Abos mit Monatsrate, den Satz
// „entscheidet allein das jeweilige US-Institut“, die Partner „auf eigenes Mandat“, fiaon.com/business#gespraech und alle drei
// Pflichthinweise. Nachher (Erwartungen aus dem Bericht von N1b, gegen den Code von globalWissen() abgeleitet): das eine Produkt mit
// den festen Sätzen, kein Einmalpreis, kein Paket, kein Institut-Satz, kein Mandat der Partner, die Wege Honorarrechner und Erstgespräch.
ok("Wissen: kein „EINMALIG“, kein alter Paketname, kein alter Paketpreis — das eine Produkt mit Honorar S12 (Österreich HONORAR-AT)",
  !/EINMALIG/.test(wissen) && !GLOBAL_PAKETE.some((g) => wissen.includes(g.de.name) || wissen.includes(globalPreisText(g.key)))
  && wissen.includes(weitererSatz("PRODUKTNAME")) && wissen.includes(satz("S12")) && wissen.includes(weitererSatz("HONORAR-AT")));
ok("Wissen: Global nie als Monatsrate", !/FIAON Global [A-Za-z]+[^\n]*im Monat, zwölf/.test(wissen));
ok("Wissen: Business-Abos stehen NICHT mehr in der Verkaufsliste", !/FIAON Business [A-Za-z]+ \(Geschäftskunden\)/.test(wissen));
ok("Wissen: Business-Abos als „nicht mehr im Verkauf“, Bestand läuft weiter — die Namen ja, die Beträge nicht",
  /NICHT MEHR IM VERKAUF/.test(wissen) && Object.keys(BUSINESS_ALT).every((k) => wissen.includes(paket(k)!.label)) && !Object.keys(BUSINESS_ALT).some((k) => wissen.includes(`${paket(k)?.label}: `)));
ok("Wissen: kein Institut-Satz, kein Mandat der Partner; die Wege Honorarrechner (fiaon.com/business/start) und Erstgespräch (fiaon.com/#gespraech); zur Bank S2 und S5-C",
  !/entscheidet allein das jeweilige US-Institut/.test(wissen) && !/auf (eigenes|Ihr) Mandat/.test(wissen) && wissen.includes("fiaon.com/business/start")
  && wissen.includes(`fiaon.com${globalGespraechPfad()}`) && wissen.includes(satz("S2")) && wissen.includes(satz("S5-C")));
ok("Wissen: Steuern und Meldepflichten — Pflichthinweis 1, S10, S11 und der genauere Satz aus dem Team-Leitfaden (Form 5472 mit Form 1120)",
  wissen.includes(GLOBAL_PFLICHTHINWEIS.de[0]) && wissen.includes(satz("S10")) && wissen.includes(satz("S11")) && /bei einer LLC mit einem Gesellschafter Form 5472 mit Form 1120/.test(wissen));
// Strenger als vorher (Vorschlag N1b): Verbotene Wörter nennt globalWissen() NUR in „…“ (Zeile „Wortregeln, wenn es um FIAON Global
// geht“) — außerhalb kein einziges; und jedes Zitat ab vier Wörtern besteht die Hauswand, den Bank-Vorbehalt und die Global-Regeln.
{
  const g = globalWissen();
  const ohneZitat = g.replace(/„[^“]*“/g, "");
  const VERBOTEN_IM_WISSEN = /Team vor Ort|Festpreis|Einmalpreis|\bbis zu\b|garantiert|Garantie|kostenlos|Beratung|\bExpress\b|Partner-Steuerberater|Partner-Anw|entscheidet allein|Kartenleiter|Steuerersparnis|unverbindlich|keine Zusage|Global (Struktur|Banking|Kapital|VIP)/i;
  ok("Wissen (globalWissen): verbotene Wörter nur in „…“ — außerhalb kein Treffer", !VERBOTEN_IM_WISSEN.test(ohneZitat), ohneZitat.match(VERBOTEN_IM_WISSEN)?.[0]);
  const zitate = [...g.matchAll(/„([^“]*)“/g)].map((m) => m[1]).filter((z) => z.trim().split(/\s+/).length >= 4);
  const schlecht = zitate.filter((z) => wandPruefen(z).length || radarBankVorbehalt(z) || globalWortPruefen(z).length);
  ok(`Wissen (globalWissen): jedes Zitat ab vier Wörtern (${zitate.length}) besteht Hauswand, Bank-Vorbehalt und Global-Regeln`, zitate.length >= 30 && schlecht.length === 0, schlecht.slice(0, 3).join(" | "));
}
// E-556 Runde 3 (09.12.2026, Funde K2-3 und K2-10), vorher → nachher: „Wer zuständig ist“ beschrieb für JEDEN Auftrag den Start der
// Paket-Zeit (zuständige Person, Startgespräch, Stichtag) → geteilt in Aufträge aus einem Angebot (kein automatisches Startgespräch,
// kein Stichtag) und Aufträge der Paket-Zeit; „Es gilt der Vertrag (er kommt erst mit der Auftragsbestätigung zustande)“ → nur bei
// Angeboten mit Prüfvorbehalt. Die Wörter „zuständige Person“ und „Startgespräch“ bleiben (pruef-global-querschnitt liest sie).
{
  const g = globalWissen();
  const zustaendig = g.split("\n").find((z) => z.startsWith("Wer zuständig ist: ")) ?? "";
  // E-556 Runde 4 (Gegenprüfung 3, Fund 7), vorher → nachher: Runde 3 teilte nach dem DATUM („aus einem Angebot (seit dem 13.11.2026)“
  // gegen „Paket-Zeit (bis 12.11.2026)“) — Kapital-Angebote gibt es aber seit dem 19.10. und das Individualangebot seit 10/2026; wer so
  // einen Vertrag von vor dem 13.11. hat, fiel in die „Paket-Zeit“ und bekam Startgespräch und Stichtag angekündigt. Nachher nach der ART.
  ok("Wissen (K2-3, Runde 4): „Wer zuständig ist“ nach der ART geteilt — Kapital-Angebot (auch vor dem 13.11.): FIAON meldet sich persönlich zum Start, kein automatisches Startgespräch, kein Stichtag",
    zustaendig.startsWith("Wer zuständig ist: Bei Aufträgen aus einem Kapital-Angebot (seit dem 13.11.2026 das eine Produkt; ebenso bei den Kapital-Angeboten davor) meldet sich FIAON nach dem Zahlungseingang persönlich zum Start — US-Telefonnummer, Reisepass, Gründung; ein automatisches Startgespräch und einen Stichtag gibt es dort nicht. "), zustaendig.slice(0, 200));
  ok("Wissen (Runde 4): Individualangebot (10/2026) mit Startgespräch, ohne Stichtag — zwischen Kapital-Angebot und Paket",
    zustaendig.includes("Bei einem Individualangebot (10/2026) gibt es ein Startgespräch — Tag und Uhrzeit nennt die Bestätigungsmail —, aber keinen Stichtag. ")
    && zustaendig.indexOf("Bei einem Individualangebot") > zustaendig.indexOf("gibt es dort nicht") && zustaendig.indexOf("Bei einem Individualangebot") < zustaendig.indexOf("Bei Aufträgen aus einem Paket"));
  ok("Wissen (K2-3): Aufträge aus einem Paket wie bisher — zuständige Person, Startgespräch, Stichtag in Textform; Fragen gehen an den Ansprechpartner des Auftrags",
    zustaendig.includes("Bei Aufträgen aus einem Paket (bis 12.11.2026) übernimmt mit dem Zahlungseingang eine feste zuständige Person den Auftrag, stellt sich per E-Mail vor und vereinbart das Startgespräch; dort wird der Stichtag für Gesellschaft und EIN gemeinsam festgelegt und danach in Textform bestätigt.")
    && zustaendig.indexOf("Bei Aufträgen aus einem Paket") > zustaendig.indexOf("gibt es dort nicht") && /Fragen zum laufenden Auftrag gehen in jedem Fall an den festen Ansprechpartner des Auftrags — über das Nachrichtenfeld in „Mein Auftrag“/.test(zustaendig)
    && !/^Wer zuständig ist: Mit dem Zahlungseingang übernimmt/.test(zustaendig) && (g.match(/Stichtag/g) ?? []).length === 3);
  ok("Wissen (K2-10): „Es gilt der Vertrag des Kunden — bei Angeboten mit Prüfvorbehalt kommt er erst mit der Auftragsbestätigung zustande.“ (nicht mehr für jeden Vertrag)",
    g.includes("Es gilt der Vertrag des Kunden — bei Angeboten mit Prüfvorbehalt kommt er erst mit der Auftragsbestätigung zustande. Zu Widerruf, Haftung oder Vertragsauslegung sagst du nichts — das klärt die Leitung.")
    && !g.includes("Es gilt der Vertrag (er kommt erst mit der Auftragsbestätigung zustande)"));
}
ok("Wissen: kein /business-antrag, kein alter Zielrahmen", !/business-antrag|Zielrahmen 5\.000/.test(wissen));
ok("Wissen: die Privatpakete stehen unverändert als Abo drin", ["start", "pro", "ultra", "highend"].every((k) => wissen.includes(`${paket(k)?.label} (Privatkunden): `)));
ok("globalWissen() ist Teil von wissenFakten()", wissen.includes(globalWissen()));

gleich("Weg: Direktauftrag mit Paket", globalStartPfad("global_vip"), "/business/start?paket=global_vip");
gleich("Weg: unbekanntes Paket führt in den Auftrag ohne Vorauswahl", globalStartPfad("business_pro"), "/business/start");
gleich("Weg: Englisch führt in den englischen Auftrag", globalStartPfad("global_vip", "en"), "/en/business/start?paket=global_vip");
gleich("Weg: Seite, Pakete, Gespräch", [globalSeitePfad(), globalPaketePfad(), globalGespraechPfad(), globalSeitePfad("en")], ["/", "/#pakete", "/#gespraech", "/en"]); // E-461: die Startseite
gleich("Weg: volle Adresse für Mail und Zwischenablage", globalStartUrl("global_banking"), "https://fiaon.com/business/start?paket=global_banking");

const MEINE_DATEIEN = [
  "client/src/pages/site/preise.tsx", "client/src/pages/site/investoren.tsx", "client/src/pages/site/plattform-konzept.tsx",
  "client/src/pages/fiaon-home.tsx", "client/src/pages/agent/firmen.tsx", "client/src/pages/agent/tools/paketfinder.tsx",
  "client/src/i18n/preise.ts", "client/src/i18n/plattform-konzept.ts", "shared/fiaon-wissen.ts",
  "shared/fiaon-global-vertrieb.ts", "client/src/pages/agent/academy/kapitel-2-plattform.ts",
];
for (const d of MEINE_DATEIEN) {
  const code = datei(d).split("\n").filter((z) => !z.trim().startsWith("//")).join("\n");
  ok(`${d}: kein Link auf /business-antrag, kein harter business_*-Schlüssel`, !/\/business-antrag|business_(starter|pro|ultra|enterprise)/.test(code));
}
{
  const preise = seoSeite("/preise");
  const abschnitt = (preise?.abschnitte ?? []).find((a: any) => /FIAON Global/.test(String(a.h2)));
  ok("/preise (SEO-Tabelle): Abschnitt „FIAON Global“ statt „vier Stufen“", !!abschnitt && !(preise?.abschnitte ?? []).some((a: any) => /Business Starter/.test(String(a.text))));
  // E-509 (12.11.2026): FIAON Global verkauft EIN Produkt — der Abschnitt nennt den einen Preis aus der einen Quelle und kein Paket mehr.
  // (Vorher: „die vier Preise stimmen mit dem Katalog“ — jeder Paketname mit seinem Preis.)
  const globalText = String((abschnitt as any)?.text ?? "");
  ok("/preise (SEO-Tabelle): der eine Preis von FIAON Global aus der einen Quelle", globalText.includes(verkaufEur(VERKAUF_PREISE.gruendungCents, "de")));
  ok("/preise (SEO-Tabelle): kein Paketname und kein alter Paketpreis mehr", !GLOBAL_PAKETE.some((g) => globalText.includes(g.de.name) || globalText.includes(globalPreisText(g.key))));
  const funde = wandPruefen(String((abschnitt as any)?.text ?? ""));
  ok("/preise (SEO-Tabelle): der Abschnitt passiert die Wand", funde.length === 0, funde.map((f) => f.treffer).join("; "));
}
ok("Katalogpreis je Global-Paket > 0 (paketPreisCents)", Object.keys(GLOBAL_SOLL).every((k) => paketPreisCents(k) === GLOBAL_SOLL[k]));

// ═══════════════════════════════════════════════════════════════════════════
// 05.10.2026, E-283 — Justin: „Passe fiaon.com/privatkunden so an, dass die Produkte den gleichen Text
// haben wie bei /start.“ start.tsx bleibt unverändert; der Wortlaut steht dort (PACKS) UND in
// client/src/lib/paket-merkmale.ts. Verglichen wird der Quelltext je Paket, buchstabengetreu — ändert
// jemand nur eine der beiden Stellen, wird es hier rot.
titel("5. /privatkunden trägt den Paket-Wortlaut von /start");
{
  const karten = (q: string): Record<string, string> => {
    const aus: Record<string, string> = {};
    for (const m of q.matchAll(/key: "(\w+)", name: "([^"]+)", sub: "([^"]+)"[^\n]*\n\s*feats: (\(l: Land\) => \[.*\])/g)) aus[m[1]] = `${m[2]} · ${m[3]} · ${m[4]}`;
    return aus;
  };
  const start = karten(datei("client/src/pages/start.tsx"));
  const quelle = karten(datei("client/src/lib/paket-merkmale.ts"));
  gleich("/start und paket-merkmale.ts kennen dieselben vier Pakete", Object.keys(quelle), ["start", "pro", "ultra", "highend"]);
  for (const k of ["start", "pro", "ultra", "highend"]) ok(`${k}: Name, Untertitel und Merkmale wortgleich mit /start`, !!start[k] && start[k] === quelle[k], `start.tsx: ${start[k]} | paket-merkmale.ts: ${quelle[k]}`);
  const seite = datei("client/src/pages/site/privatkunden.tsx");
  ok("/privatkunden liest Name und Merkmale aus dem Wörterbuch (landabhängig), keine eigene Zeile „Ziel: …“", /\{w\.name\}/.test(seite) && /w\.feats\(land\)/.test(seite) && !/t\.ziel\b/.test(seite));
  const { PRIVATKUNDEN_WOERTER } = await import("../client/src/i18n/privatkunden");
  for (const k of ["start", "pro", "ultra", "highend"]) {
    const d = PRIVATKUNDEN_WOERTER.de.pakete[k], e = PRIVATKUNDEN_WOERTER.en.pakete[k];
    ok(`${k}: Englisch mit demselben Namen und gleich vielen Merkmalen`, !!d && !!e && d.name === e.name && (["de", "at", "ch"] as const).every((l) => d.feats(l).length === e.feats(l).length));
  }
  const hoch = PRIVATKUNDEN_WOERTER.de.pakete.highend, hochEn = PRIVATKUNDEN_WOERTER.en.pakete.highend;
  gleich("Merkmale hängen vom Land ab wie auf /start", [hoch.feats("de")[0], hoch.feats("ch")[0], PRIVATKUNDEN_WOERTER.de.pakete.start.feats("at")[2]], ["Ihr 25.000 € Black-Card Setup", "Ihr CHF 25'000 Black-Card Setup", "KSV-neutrale Profil-Prüfung"]);
  gleich("Englisch: Beträge en-GB", [hochEn.feats("de")[0], hochEn.feats("ch")[0]], ["Your €25,000 Black Card set-up", "Your CHF 25,000 Black Card set-up"]);
}

// ═══════════════════════════════════════════════════════════════════════════
log(`\n${"═".repeat(74)}`);
log(schlecht === 0 ? `PAKETE: alle ${gut} Prüfungen grün.` : `PAKETE: ${schlecht} ROT, ${gut} grün.`);
process.exit(schlecht === 0 ? 0 : 1);
