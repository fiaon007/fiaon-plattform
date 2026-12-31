// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: DAS OFFICE-WERKZEUG FÜR FIAON GLOBAL (17.09.2026, E-188)
//
// REIN: keine Datenbank, kein Netz, kein Browser. Geladen werden nur
// client/src/pages/agent/global-logik.ts (ohne React), die Rundgänge, die
// geteilten Global-Texte und die Wortwand. `heute` wird jeder Rechnung als
// Parameter gereicht.
//
// WAS ER BELEGT
//   1. Die Liste: Reihenfolge (bezahlt-nicht-gestartet zuerst, dann nächste
//      Frist, dann Alter; Beendetes unten), die vier Kopfzahlen, Filter, Suche.
//   2. Das Lesen der Serverantwort: Eine leere, halbe oder falsch getypte
//      Antwort stürzt nicht ab — der Server entstand gleichzeitig in einem
//      anderen Zweig. Und eine vollständige Antwort kommt vollständig an.
//   3. Datum: ISO-Tag bleibt derselbe Tag (kein Zeitzonen-Rutsch), Berliner
//      „heute" an der Mitternachtskante, Tage bis zur Frist über die
//      Zeitumstellung hinweg.
//   4. Die Datei-Prüfung vor dem Hochladen: PDF/JPG/PNG/HEIC bis 15 MB.
//   5. Jeder Satz, den das Werkzeug dem KUNDEN vorschlägt, besteht die Wortwand
//      UND die schärferen Global-Regeln; die englischen Sätze die englischen
//      Verbote. Gegenprobe: Ein verbotener Satz wird erkannt.
//   6. Die schärferen Regeln in shared/fiaon-global-wortregeln.ts sind
//      wortgleich mit denen im Prüfstand scripts/pruef-wortwand-de.ts.
//   7. Der Kasten „Was ich dem Kunden NICHT zusage" findet seine Sätze im
//      Leitfaden — ändert dort jemand den Wortlaut, fällt es hier auf.
//   8. Die Rundgänge zeigen nur auf Stellen, die es in den Seiten gibt.
//   9. Die 50 Bundesstaaten und DC, jedes Kürzel einmal.
//  10. Die Jahresbetreuung (19.09.2026, E-196): Liste und Akte lesen sie nur bei
//      echtem true, die Marke steht EINMAL in global-logik.ts und Liste, Akte
//      und Chefbüro zeigen sie; die Rundgänge erklären sie ohne Scheinwerfer.
//  11. E-556 (08.12.2026, Funde K1, K2, K19): „Wer was tut“ aus drei festen Sätzen;
//      Kasten und Block „Individualangebot“ je nach Vertrag (Individualangebot
//      E-271 Zeichen für Zeichen wie vorher, Kapital ohne Garantie-Sätze, Firmen-
//      angebot/Begleitvertrag ohne Zusage); Etappen-Dialog, Abschluss-Karte und
//      Stationen-Editor ohne Institut- und Paket-Satz.
//  12. E-556 Runde 3 (09.12.2026, Fund K2-4): Der Dialog „Etappe setzen“ belegt den
//      Kundentext nach der Art des Vertrags vor — Kapital-Auftrag und jede andere
//      Angebots-Art leer (kein „Karte ist da“, keine „Bürgin“), Individualangebot
//      (E-271) und Paket-Zeit Zeichen für Zeichen wie vorher; leer speichern geht.
//
//   npx tsx scripts/pruef-global-office.ts
// ═══════════════════════════════════════════════════════════════════════════
import fs from "node:fs";
import path from "node:path";
import {
  zeileLesen, zeilenLesen, akteLesen, sortiere, kopfZahlen, filtere, FILTER_TEXT, STATUS_TEXT,
  isoTagAus, berlinTag, tageBis, tagText, zeitText, fristLage, groesseText, euroText,
  dateiPruefen, UPLOAD_MAX_BYTES, ETAPPEN_TITEL, ETAPPE_KUNDENTEXT, ETAPPE_KUNDENTEXT_EN, KUNDEN_PLATZHALTER, KUNDEN_PLATZHALTER_EN,
  etappeKundentext, etappenImPaket, kundentextHinweise, nichtZusagen, US_STAATEN, staatName, telLink, ART_SONSTIGES,
  JAHRESBETREUUNG_MARKE, VERLAUF_ART,
  ANTRAG_SATZ, angebotArt, angebotFristText, angebotLeitungText,
  // E-556 Runde 3 (09.12.2026, Fund K2-4): die Vorbelegung im Dialog „Etappe setzen“ je nach Vertrag.
  ETAPPE_KUNDENTEXT_INDIVIDUELL, etappeVorbelegung, etappeTextAusVertrag, ETAPPE_TEXT_AUS_VERTRAG_HINWEIS, ETAPPE_TEXT_NEUTRAL_HINWEIS, etappeDialogHinweis,
  type GlobalZeile,
} from "../client/src/pages/agent/global-logik";
import { GLOBAL_SCHAERFER, globalWortPruefen } from "../shared/fiaon-global-wortregeln";
import { GLOBAL_PFLICHTHINWEIS_VERTRAG } from "../shared/fiaon-global";
import { RUNDGAENGE } from "../client/src/pages/agent/rundgaenge";
// E-556 (08.12.2026): die festen Sätze, die Garantie-Sätze des Individualangebots und die Wände für den Kasten je Vertrag.
import { FESTE_SAETZE, WEITERE_SAETZE, GELD_ZURUECK, beleg } from "../shared/fiaon-global-saetze";
import { ANGEBOT_GARANTIE_FEST, ANGEBOT_PFLICHTHINWEIS } from "../shared/fiaon-global-angebot";
import { wandPruefen } from "../shared/fiaon-wortverbote";
import { radarBankVorbehalt } from "../shared/fiaon-radar";

const WURZEL = path.resolve(import.meta.dirname ?? ".", "..");
let gut = 0;
let schlecht = 0;
const log = (s = "") => console.log(s);
function ok(text: string, bedingung: boolean, fund = ""): void {
  if (bedingung) { gut++; log(`  ok    ${text}`); }
  else { schlecht++; log(`  ROT   ${text}${fund ? `  →  ${fund}` : ""}`); }
}
function titel(t: string): void { log(`\n${"─".repeat(74)}\n${t}\n${"─".repeat(74)}`); }

const HEUTE = "2026-09-17";
const zeile = (o: Record<string, unknown>): GlobalZeile => zeileLesen({ firma: "Muster GmbH", paket: "global_struktur", status: "gestartet", ...o })!;

// ── 1. Die Liste ────────────────────────────────────────────────────────────
titel("1. Liste: Reihenfolge, Kopfzahlen, Filter, Suche");
{
  const zeilen = [
    zeile({ ref: "A-ALT", status: "gestartet", alterTage: 40 }),
    zeile({ ref: "B-FRIST-SPAET", status: "gestartet", alterTage: 5, naechsteFrist: { titel: "Annual Report", faelligAm: "2026-12-01" } }),
    zeile({ ref: "C-BEZAHLT", status: "bezahlt", alterTage: 1 }),
    zeile({ ref: "D-FRIST-FRUEH", status: "offen", alterTage: 2, betragCents: 249900, naechsteFrist: { titel: "Form 5472", faelligAm: "2026-10-01" } }),
    zeile({ ref: "E-STORNIERT", status: "storniert", alterTage: 90 }),
    zeile({ ref: "F-FERTIG", status: "abgeschlossen", alterTage: 200 }),
    zeile({ ref: "G-JUNG", status: "offen", alterTage: 3, betragCents: 499900 }),
    zeile({ ref: "H-UEBERFAELLIG", status: "gestartet", alterTage: 9, naechsteFrist: { titel: "Staatsgebühr", faelligAm: "2026-09-10" } }),
  ];
  const folge = sortiere(zeilen).map((z) => z.ref);
  ok("bezahlt-nicht-gestartet steht ganz oben", folge[0] === "C-BEZAHLT", folge.join(" "));
  ok("danach nach nächster Frist: überfällig vor früh vor spät", folge.slice(1, 4).join(",") === "H-UEBERFAELLIG,D-FRIST-FRUEH,B-FRIST-SPAET", folge.join(" "));
  ok("ohne Frist: der ältere Auftrag zuerst", folge.indexOf("A-ALT") < folge.indexOf("G-JUNG"), folge.join(" "));
  ok("Abgeschlossenes und Storniertes ganz unten, storniert zuletzt", folge.slice(-2).join(",") === "F-FERTIG,E-STORNIERT", folge.join(" "));
  ok("sortiere verändert die Eingabe nicht", zeilen[0].ref === "A-ALT");

  const z = kopfZahlen(zeilen, HEUTE);
  ok("offen unbezahlt = 2", z.offen === 2, String(z.offen));
  ok("offener Wert = 2.499 € + 4.999 €", z.offenCents === 749800, String(z.offenCents));
  ok("bezahlt, nicht gestartet = 1", z.bezahlt === 1);
  ok("in Arbeit = 3", z.inArbeit === 3, String(z.inArbeit));
  ok("Fristen in 30 Tagen = 2 (überfällig zählt mit, 01.12. nicht)", z.fristen30 === 2, String(z.fristen30));
  ok("eine Frist an einem stornierten Auftrag zählt nicht", kopfZahlen([zeile({ ref: "X", status: "storniert", naechsteFrist: { titel: "t", faelligAm: "2026-09-20" } })], HEUTE).fristen30 === 0);
  ok("Frist genau in 30 Tagen zählt, in 31 nicht", kopfZahlen([zeile({ ref: "X", naechsteFrist: { titel: "t", faelligAm: "2026-10-17" } })], HEUTE).fristen30 === 1
    && kopfZahlen([zeile({ ref: "X", naechsteFrist: { titel: "t", faelligAm: "2026-10-18" } })], HEUTE).fristen30 === 0);

  ok("Filter „Laufend“ blendet Storniertes und Abgeschlossenes aus", filtere(zeilen, "laufend", "").length === 6);
  ok("Filter „Bezahlt“ zeigt genau den einen", filtere(zeilen, "bezahlt", "").map((x) => x.ref).join() === "C-BEZAHLT");
  ok("Filter „Alle“ zeigt alle", filtere(zeilen, "alle", "").length === zeilen.length);
  ok("Suche findet die Referenz, Groß/klein egal", filtere(zeilen, "alle", "d-frist").length === 1);
  ok("Suche findet die Firma", filtere(zeilen, "alle", "muster").length === zeilen.length);
  ok("Suche ohne Treffer ist leer, kein Absturz", filtere(zeilen, "alle", "gibtesnicht").length === 0);
  ok("jeder Filter hat eine Beschriftung, jeder Stand einen Text", FILTER_TEXT.length === 6 && Object.keys(STATUS_TEXT).length === 5);
}

// ── 2. Die Serverantwort lesen ──────────────────────────────────────────────
titel("2. Serverantwort lesen — nichts stürzt ab, nichts geht verloren");
{
  for (const [name, wert] of [["null", null], ["Zahl", 7], ["Text", "x"], ["leeres Objekt", {}], ["ok ohne auftrag", { ok: true }], ["auftrag ohne ref", { auftrag: { firma: {} } }], ["auftrag als Liste", { auftrag: [] }]] as [string, unknown][]) {
    let geworfen = false; let erg: unknown = "—";
    try { erg = akteLesen(wert); } catch { geworfen = true; }
    ok(`akteLesen(${name}) → null, kein Absturz`, !geworfen && erg === null);
  }
  ok("zeilenLesen ohne zeilen → leere Liste", zeilenLesen({ ok: true }).length === 0 && zeilenLesen(null).length === 0);
  ok("Zeilen ohne ref fallen heraus", zeilenLesen({ zeilen: [{ firma: "X" }, null, 5, { ref: "R1" }] }).length === 1);

  const karg = akteLesen({ auftrag: { ref: "FIA-1" } })!;
  ok("karge Akte: Stand offen, Etappe 0, Zahlung offen", karg.status === "offen" && karg.etappe === 0 && karg.zahlung.status === "offen");
  ok("karge Akte: sechs Etappen mit den Titeln der Schnittstelle", karg.etappen.length === 6 && karg.etappen.map((e) => e.titel).join("|") === ETAPPEN_TITEL.join("|"));
  ok("karge Akte: leere Listen statt undefined", [karg.unterlagen, karg.dokumente, karg.fristen, karg.verlauf, karg.notizen, karg.verlaufAlles].every((l) => Array.isArray(l) && l.length === 0));
  ok("karge Akte: keine Links erfunden", karg.kundenLink === null && karg.vertragUrl === null && karg.rechnungUrl === null);
  ok("karge Akte: Upload bietet wenigstens „sonstiges“ an", karg.dokumentArten.length === 1 && karg.dokumentArten[0].art === ART_SONSTIGES);

  const schief = akteLesen({ auftrag: { ref: "FIA-2", status: "quatsch", etappe: "9", sprache: "fr", firma: "kein Objekt", zahlung: null, etappen: "nein", unterlagen: [null, { art: "" }, { art: "pass", titel: "Reisepass", vorhanden: "ja" }], dokumente: [{ name: "ohne id" }], fristen: [{ id: 3, titel: "ohne Datum" }, { id: "f1", titel: "Report", faelligAm: "2026-11-01T00:00:00.000Z", erledigt: 1 }], gesellschaft: { form: "GmbH", bundesstaat: "de", itinStand: "egal", einVorhanden: "true" }, intern: { notizen: "x", verlaufAlles: [{ text: "" }, { text: "Hallo", sichtbar: "true" }] } } })!;
  ok("unbekannter Stand wird „offen“, Etappe 9 wird 5, Sprache fr wird de", schief.status === "offen" && schief.etappe === 5 && schief.sprache === "de");
  ok("„vorhanden“ zählt nur als echtes true", schief.unterlagen.length === 1 && schief.unterlagen[0].vorhanden === false);
  ok("Dokument ohne id und Frist ohne Datum fallen heraus", schief.dokumente.length === 0 && schief.fristen.length === 1);
  ok("Frist als Mitternacht-UTC bleibt der 01.11.", schief.fristen[0].faelligAm === "2026-11-01" && schief.fristen[0].erledigt === false);
  ok("Gesellschaft: fremde Form leer, Staat groß, ITIN offen, EIN nur bei echtem true", schief.gesellschaft.form === "" && schief.gesellschaft.bundesstaat === "DE" && schief.gesellschaft.itinStand === "offen" && schief.gesellschaft.einVorhanden === false);
  ok("Verlauf: leerer Text fällt heraus, „sichtbar“ nur bei echtem true", schief.verlaufAlles.length === 1 && schief.verlaufAlles[0].sichtbar === false);

  const voll = akteLesen({ ok: true, auftrag: {
    ref: "FIA-3", status: "gestartet", sprache: "en", paket: "global_banking", paketName: "FIAON Global Banking",
    firma: { name: "Beispiel AG", ort: "Wien", land: "AT" }, zahlung: { status: "bezahlt" }, etappe: 2,
    etappen: [{ nr: 1, titel: "Gründung und Dokumente", text: "t", stand: "fertig", seit: "2026-09-01" }, { nr: 2, titel: "Die erste Firmenkarte", text: "t", stand: "jetzt", seit: "2026-09-10" }],
    stichtag: "2026-11-15", naechsterSchritt: { text: "Bitte laden Sie den Adressnachweis hoch.", bis: "2026-09-30" },
    ansprechpartner: { name: "Daniel Stripling", vorname: "Daniel", email: "d@example.org" },
    gesellschaft: { name: "Beispiel Holdings LLC", form: "LLC", bundesstaat: "WY", gegruendetAm: "2026-09-05", einVorhanden: true, itinStand: "beantragt" },
    unterlagen: [{ art: "pass", titel: "Reisepass", hinweis: "farbig", vorhanden: true }, { art: "adresse", titel: "Adressnachweis", hinweis: "", vorhanden: false }],
    dokumente: [{ id: 11, art: "pass", artText: "Reisepass", name: "pass.pdf", groesse: 120000, von: "kunde", am: "2026-09-12T08:00:00Z" }, { id: "12", art: "gruendung", artText: "Gründungsdokument", name: "articles.pdf", groesse: 80000, von: "fiaon", am: "2026-09-13T08:00:00Z", sichtbar: true }],
    fristen: [{ id: 1, titel: "Annual Report Wyoming", faelligAm: "2027-09-01", erledigt: false, hinweis: "Staatsgebühr", regel: true }],
    verlauf: [{ am: "2026-09-10T09:00:00Z", text: "Etappe 2" }], vertragUrl: "/v.pdf", rechnungUrl: "/r.pdf",
    kontakt: { anrede: "Frau", vorname: "Eva", nachname: "Muster", funktion: "Vorstand", email: "eva@example.org", telefon: "+43 1 234567" },
    firmaVoll: { name: "Beispiel AG", rechtsform: "AG", strasse: "Ring 1", plz: "1010", ort: "Wien", land: "AT", leer: "", zahl: 7 }, ustId: "ATU12345678",
    intern: { notizen: [{ id: 1, am: "2026-09-11T10:00:00Z", von: "Daniel", text: "intern", sichtbar: false }], verlaufAlles: [{ am: "2026-09-11T10:00:00Z", art: "notiz", text: "intern", sichtbar: false, von: "Daniel" }] },
    kundenLink: "/business/auftrag/FIA-3?t=abc",
  } })!;
  ok("volle Akte: Sprache en, Stand gestartet, Etappe 2, Stichtag", voll.sprache === "en" && voll.status === "gestartet" && voll.etappe === 2 && voll.stichtag === "2026-11-15");
  ok("volle Akte: Etappen 1/2 vom Server, 0 und 3–5 ergänzt", voll.etappen.length === 6 && voll.etappen[1].stand === "fertig" && voll.etappen[2].seit === "2026-09-10" && voll.etappen[0].stand === "fertig" && voll.etappen[3].stand === "offen");
  ok("volle Akte: Zahl-ids werden Text (für die Adresse der Route)", voll.dokumente[0].id === "11" && voll.fristen[0].id === "1" && voll.fristen[0].regel === true);
  ok("volle Akte: Sichtbarkeit unbekannt = null, bekannt = true", voll.dokumente[0].sichtbar === null && voll.dokumente[1].sichtbar === true);
  ok("volle Akte: Firmenfelder ohne leere, Zahl als Text", voll.firmaVoll.leer === undefined && voll.firmaVoll.zahl === "7" && voll.firmaVoll.strasse === "Ring 1");
  ok("volle Akte: Preis aus dem Katalog, wenn die Antwort keinen nennt", voll.betragCents === 499900, String(voll.betragCents));
  ok("volle Akte: Upload-Arten = Unterlagen + sonstiges", voll.dokumentArten.map((a) => a.art).join() === `pass,adresse,${ART_SONSTIGES}`);
  ok("nennt der Server dokumentArten, gilt seine Liste", akteLesen({ auftrag: { ref: "R", dokumentArten: [{ art: "ein", titel: "EIN-Bestätigung" }], unterlagen: [{ art: "pass", titel: "Pass" }] } })!.dokumentArten.map((a) => a.art).join() === "ein");
  ok("Liste: nächster Schritt als Text ODER als Objekt", zeileLesen({ ref: "R", naechsterSchritt: "Pass hochladen" })?.naechsterSchritt?.text === "Pass hochladen" && zeileLesen({ ref: "R", naechsterSchritt: { text: "x", bis: "2026-10-01" } })?.naechsterSchritt?.bis === "2026-10-01");
  ok("Liste: Betrag aus dem Katalog, wenn er fehlt", zeileLesen({ ref: "R", paket: "global_struktur" })?.betragCents === 249900);
  // E-556: Die Art des Vertrags reist mit (die Weiche für Kasten und Block „Individualangebot“).
  const mitArt = akteLesen({ auftrag: { ref: "R-A", angebot: { art: "kapital", ref: "IA-KAPITAL-1" } } })!;
  const ohneArt = akteLesen({ auftrag: { ref: "R-B", angebot: { ref: "IA-1", art: 7 } } })!;
  ok("E-556: der Angebots-Block liest `art` („kapital“); fehlt sie oder ist sie kein Text, bleibt sie leer bzw. als Text", mitArt.angebot?.art === "kapital" && akteLesen({ auftrag: { ref: "R-C", angebot: { ref: "IA-2" } } })!.angebot?.art === "" && ohneArt.angebot?.art === "7");
  ok("E-556: ohne Angebots-Block kein Block (keine Art erfunden)", akteLesen({ auftrag: { ref: "R-D" } })!.angebot === null && akteLesen({ auftrag: { ref: "R-E", angebot: { art: "kapital" } } })!.angebot === null);
}

// ── 3. Datum ────────────────────────────────────────────────────────────────
titel("3. Datum: derselbe Tag, Berliner Mitternacht, Zeitumstellung");
{
  ok("ISO-Tag bleibt, Mitternacht-UTC bleibt derselbe Tag", isoTagAus("2026-10-01") === "2026-10-01" && isoTagAus("2026-10-01T00:00:00.000Z") === "2026-10-01");
  ok("Zeitstempel 22:30 UTC im Sommer ist in Berlin schon der nächste Tag", isoTagAus("2026-09-17T22:30:00Z") === "2026-09-18");
  ok("Unsinn wird null, kein Absturz", isoTagAus("morgen") === null && isoTagAus(undefined) === null && isoTagAus({}) === null);
  ok("berlinTag an der Mitternachtskante (Sommer +2, Winter +1)", berlinTag(new Date("2026-09-17T21:59:00Z")) === "2026-09-17" && berlinTag(new Date("2026-09-17T22:00:00Z")) === "2026-09-18" && berlinTag(new Date("2026-12-31T23:00:00Z")) === "2027-01-01");
  ok("tagText setzt 01.10.2026 ohne Zeitzonen-Rechnung", tagText("2026-10-01") === "01.10.2026" && tagText(null) === "—");
  ok("zeitText zeigt Berliner Zeit", zeitText("2026-09-17T12:05:00Z").includes("14:05") && zeitText("") === "—");
  ok("tageBis über die Zeitumstellung 25.10.2026 hinweg: 24.→26. = 2", tageBis("2026-10-26", "2026-10-24") === 2);
  ok("tageBis: heute 0, gestern -1, Unsinn null", tageBis(HEUTE, HEUTE) === 0 && tageBis("2026-09-16", HEUTE) === -1 && tageBis("x", HEUTE) === null);
  ok("fristLage: überfällig rot, heute rot, morgen warn, in 30 warn, in 31 still", fristLage("2026-09-10", HEUTE).ton === "rot" && fristLage(HEUTE, HEUTE).text === "heute" && fristLage("2026-09-18", HEUTE).text === "morgen" && fristLage("2026-10-17", HEUTE).ton === "warn" && fristLage("2026-10-18", HEUTE).ton === "still");
  ok("fristLage ohne Datum: leer", fristLage(null, HEUTE).text === "");
  ok("Geld und Größe lesbar", euroText(249900) === "2.499 €" && euroText(62475) === "624,75 €" && euroText("x") === "—" && groesseText(120000) === "117 KB" && groesseText(0) === "");
}

// ── 4. Datei-Prüfung ────────────────────────────────────────────────────────
titel("4. Hochladen: PDF/JPG/PNG/HEIC bis 15 MB — geprüft, bevor etwas gesendet wird");
{
  ok("PDF, JPG, PNG, HEIC gehen", [["a.pdf", "application/pdf"], ["b.JPG", "image/jpeg"], ["c.png", "image/png"], ["d.heic", "image/heic"]].every(([name, type]) => dateiPruefen({ name, size: 1000, type }) === null));
  ok("HEIC ohne Typangabe geht über die Endung", dateiPruefen({ name: "IMG_1.HEIC", size: 1000, type: "" }) === null);
  ok("Word, ZIP, ausführbar: abgelehnt", ["x.docx", "x.zip", "x.exe", "ohneendung"].every((name) => dateiPruefen({ name, size: 1000, type: "" }) !== null));
  ok("falscher Typ trotz richtiger Endung: abgelehnt", dateiPruefen({ name: "x.pdf", size: 1000, type: "text/html" }) !== null);
  ok("genau 15 MB geht, ein Byte mehr nicht", dateiPruefen({ name: "x.pdf", size: UPLOAD_MAX_BYTES, type: "application/pdf" }) === null && dateiPruefen({ name: "x.pdf", size: UPLOAD_MAX_BYTES + 1, type: "application/pdf" }) !== null);
  ok("leere Datei und keine Datei: abgelehnt, in Du-Form", dateiPruefen({ name: "x.pdf", size: 0, type: "application/pdf" }) !== null && /wähl/.test(dateiPruefen(null) ?? ""));
}

// ── 5. Kundensätze ──────────────────────────────────────────────────────────
titel("5. Jeder vorgeschlagene Kundensatz besteht Wortwand und Global-Regeln");
{
  const deutsch: [string, string][] = [
    ...ETAPPE_KUNDENTEXT.map((t, i) => [`Etappe ${i}`, t] as [string, string]),
    ...Object.entries(KUNDEN_PLATZHALTER).map(([k, t]) => [`Platzhalter ${k}`, t] as [string, string]),
  ];
  for (const [wo, satz] of deutsch) {
    const funde = globalWortPruefen(satz);
    ok(`${wo}: keine Treffer`, funde.length === 0, funde.map((f) => `${f.treffer} (${f.hinweis})`).join("; "));
    ok(`${wo}: Sie-Form, kein Du`, !/\b(du|dein|deine|dir|dich)\b/i.test(satz), satz);
  }
  ok("sechs deutsche und sechs englische Etappen-Texte", ETAPPE_KUNDENTEXT.length === 6 && ETAPPE_KUNDENTEXT_EN.length === 6);
  ok("Etappen 2–4 nennen, WER entscheidet (Institut bzw. Bank)", [2, 3, 4].every((i) => /entscheidet/.test(ETAPPE_KUNDENTEXT[i]) && /(Institut|Bank)/.test(ETAPPE_KUNDENTEXT[i])));
  ok("englisch ebenso", [2, 3, 4].every((i) => /decide/.test(ETAPPE_KUNDENTEXT_EN[i]) && /(institution|bank)/i.test(ETAPPE_KUNDENTEXT_EN[i])));
  const EN_VERBOTEN = /\b(guarantee[sd]?|advice|recommend\w*|affiliate\w*|up to|within \d+ (days|weeks|months))\b|\b(capital one|american express|amex|bank of america|chase|mercury|brex|ramp)\b/i;
  for (const [wo, satz] of [...ETAPPE_KUNDENTEXT_EN.map((t, i) => [`Stage ${i}`, t]), ...Object.entries(KUNDEN_PLATZHALTER_EN).map(([k, t]) => [`Placeholder ${k}`, t])] as [string, string][]) {
    ok(`${wo}: keine englischen Verbotswörter, keine deutsche Wand`, !EN_VERBOTEN.test(satz) && globalWortPruefen(satz).length === 0, satz);
  }
  ok("etappeKundentext wählt die Sprache und klemmt die Nummer", etappeKundentext(2, "en") === ETAPPE_KUNDENTEXT_EN[2] && etappeKundentext(99, "de") === ETAPPE_KUNDENTEXT[5] && etappeKundentext(-3, "de") === ETAPPE_KUNDENTEXT[0]);

  // Gegenprobe: Die Prüfung KANN rot werden.
  const boese: [string, string][] = [
    ["Garantie", "Wir garantieren Ihnen die Karte."], ["bis zu", "Sie erhalten einen Rahmen bis zu 50.000 Dollar."],
    ["Frist mit Ziffer", "Die EIN liegt innerhalb von 4 Wochen vor."], ["Bankname", "Ihr Antrag bei Chase wird sicher bewilligt."],
    ["Steuerversprechen", "Damit können Sie Steuern sparen."], ["Empfehlung", "Wir empfehlen Ihnen Wyoming."], ["ohne Sicherheiten", "Die Karte kommt ohne Sicherheiten."],
  ];
  for (const [wo, satz] of boese) ok(`Gegenprobe ${wo}: wird erkannt`, kundentextHinweise(satz).length > 0, satz);
  ok("gedeckt: „meldet sich bei Ihnen“ schlägt im Werkzeug nicht an (die Person schreibt selbst)", kundentextHinweise("Ihr Ansprechpartner meldet sich bei Ihnen.").length === 0);
  ok("ungedeckt schlägt derselbe Satz an", globalWortPruefen("Ihr Ansprechpartner meldet sich bei Ihnen.").length === 1);
  ok("leerer Text: keine Hinweise", kundentextHinweise("   ").length === 0);
}

// ── 6. Eine Definition ──────────────────────────────────────────────────────
titel("6. Die schärferen Regeln sind wortgleich mit scripts/pruef-wortwand-de.ts");
{
  const pruefstand = fs.readFileSync(path.join(WURZEL, "scripts/pruef-wortwand-de.ts"), "utf8");
  const block = pruefstand.slice(pruefstand.indexOf("const SCHAERFER"), pruefstand.indexOf("];", pruefstand.indexOf("const SCHAERFER")));
  ok("der Prüfstand hat seine Liste noch (oder importiert sie von hier)", block.length > 0 || /fiaon-global-wortregeln/.test(pruefstand));
  if (block.length > 0) {
    for (const r of GLOBAL_SCHAERFER) ok(`Regel ${String(r.muster).slice(0, 48)} steht dort wortgleich`, block.includes(`muster: ${String(r.muster)},`));
    const dort = (block.match(/\{ muster: \//g) ?? []).length; // nur Zeilen mit einem Muster — nicht die Typangabe der Liste
    ok(`gleiche Anzahl Regeln (${dort} dort, ${GLOBAL_SCHAERFER.length} hier)`, dort === GLOBAL_SCHAERFER.length);
  }
}

// ── 7. Der Kasten ───────────────────────────────────────────────────────────
titel("7. „Was ich dem Kunden NICHT zusage“ — aus dem Leitfaden, nichts erfunden");
{
  const n = nichtZusagen();
  ok("zwei Anweisungen an den Mitarbeiter gefunden", n.verbote.length === 2, String(n.verbote.length));
  ok("die erste nennt Karte, Rahmen, Zinssatz, Frist, Steuerersparnis, Darlehen, Banknamen", ["Karte", "Rahmen", "Zinssatz", "Frist", "Steuerersparnis", "Darlehen", "Banknamen"].every((w) => n.verbote[0]?.includes(w)));
  ok("zwei Kundensätze (Karte/Rahmen und Steuern) gefunden", n.saetze.length === 2, String(n.saetze.length));
  ok("die Kundensätze bestehen die Wand", n.saetze.every((s) => globalWortPruefen(s).length === 0), n.saetze.map((s) => globalWortPruefen(s).map((f) => f.treffer).join()).join(" | "));
  ok("drei Pflichthinweise, wörtlich aus shared/fiaon-global.ts", n.pflicht.length === 3 && n.pflicht.every((s, i) => s === GLOBAL_PFLICHTHINWEIS_VERTRAG.de[i]));
  ok("drei Rollen-Sätze", n.rollen.length === 3 && n.rollen.every((s) => s.length > 40));
  ok("Paket-Reichweite: Struktur 2, Banking 3, Kapital 4, VIP 4, Unbekanntes 4", etappenImPaket("global_struktur") === 2 && etappenImPaket("global_banking") === 3 && etappenImPaket("global_kapital") === 4 && etappenImPaket("global_vip") === 4 && etappenImPaket("") === 4);

  // ── E-556 (08.12.2026), Fund K1: „Wer was tut“ — drei feste Sätze statt GLOBAL_ROLLEN (Paket, Festpreis, Partner-Fachleute, „vor Ort“).
  const ROLLEN = [beleg("rolle"), WEITERE_SAETZE["UEBERGANG-EINREICHUNG"].de, FESTE_SAETZE.S10.de];
  ok("K1 „Wer was tut“ = beleg(„rolle“), UEBERGANG-EINREICHUNG, S10 — wörtlich, in dieser Reihenfolge", JSON.stringify(n.rollen) === JSON.stringify(ROLLEN), n.rollen.join(" | "));
  ok("K1 „Wer was tut“ ohne Paket, Festpreis, Partner-Fachleute, Mandat der Partner, „vor Ort“", !/Paket|Festpreis|Einmalpreis|Steuerberater|Anwält|CPA|Ihr Mandat|vor Ort/i.test(n.rollen.join(" ")), n.rollen.join(" | "));
  ok("K1 „Wer was tut“ besteht Hauswand, Global-Regeln und die Bank-Satz-Wand", n.rollen.every((s) => !wandPruefen(s).length && !globalWortPruefen(s).length && !radarBankVorbehalt(s)));

  // ── E-556, Fund K2: der Kasten je nach Vertrag hinter dem Angebots-Block (angebotArt).
  ok("K2 angebotArt: leer = Individualangebot (E-271), „kapital“ = Kapital, jede andere Art = anderes, ohne Block null",
    angebotArt({ art: "" }) === "individual" && angebotArt({}) === "individual" && angebotArt({ art: "kapital" }) === "kapital"
    && angebotArt({ art: "firma" }) === "anderes" && angebotArt({ art: "begleit" }) === "anderes" && angebotArt({ art: "neu" }) === "anderes" && angebotArt(null) === null);
  // Individualangebot (E-271): wie vorher — ohne `art` und mit leerer `art` derselbe Kasten.
  const e271 = nichtZusagen({ angebot: true });
  ok("K2 Individualangebot (E-271): Garantie-Verbot und -Satz aus ANGEBOT_GARANTIE_FEST, dazu Steuer und Recht aus dem Leitfaden",
    e271.verbote.length === 2 && e271.verbote[0] === ANGEBOT_GARANTIE_FEST.officeVerbot && e271.verbote[1] === n.verbote[1]
    && e271.saetze.length === 2 && e271.saetze[0] === ANGEBOT_GARANTIE_FEST.officeSatz && e271.saetze[1] === n.saetze[1]);
  ok("K2 Individualangebot: Pflichthinweise des Angebots, „Wer was tut“ wie überall", JSON.stringify(e271.pflicht) === JSON.stringify([...ANGEBOT_PFLICHTHINWEIS]) && JSON.stringify(e271.rollen) === JSON.stringify(ROLLEN));
  ok("K2 Individualangebot: `art` leer oder null = derselbe Kasten (alter Aufruf ohne `art` bleibt gültig)", [{ angebot: true, art: "" }, { angebot: true, art: null }].every((o) => JSON.stringify(nichtZusagen(o)) === JSON.stringify(e271)));
  // Kapital (Honorarrechner/Justin, seit 13.11.): keine Garantie-Sätze, Konto und Karten nie, Geld zurück nur für die Finanzierung.
  const kap = nichtZusagen({ angebot: true, art: "kapital" });
  ok("K2 Kapital: keine Garantie-Sätze des Individualangebots, nirgends „garant…“", !kap.verbote.includes(ANGEBOT_GARANTIE_FEST.officeVerbot) && !kap.saetze.includes(ANGEBOT_GARANTIE_FEST.officeSatz) && !/garant/i.test([...kap.verbote, ...kap.saetze, ...kap.pflicht, ...kap.rollen].join(" ")));
  ok("K2 Kapital: Verbot = die „NIE zusagen“-Zeile aus dem Leitfaden, dann „Für Konten und Karten gilt die Geld-zurück-Regel nicht.“ (Team-Leitfaden 6), die Frist-Zeile nur ab 16.11., Steuer und Recht",
    kap.verbote.length === 4 && kap.verbote[0] === n.verbote[0] && /^NIE zusagen/.test(kap.verbote[0]) && kap.verbote[1] === "Für Konten und Karten gilt die Geld-zurück-Regel nicht."
    && /^Die Frist-Zeile gilt nur für Verträge ab 16\.11\./.test(kap.verbote[2]) && /Justin fragen/.test(kap.verbote[2]) && kap.verbote[3] === n.verbote[1], kap.verbote.join(" | "));
  const s2Erster = FESTE_SAETZE.S2.de.slice(0, FESTE_SAETZE.S2.de.indexOf(". ") + 1);
  ok("K2 der erste Satz von S2 ist geholt, nicht getippt (ANTRAG_SATZ)", ANTRAG_SATZ === s2Erster && FESTE_SAETZE.S2.de.startsWith(`${ANTRAG_SATZ} `) && /Sie stellen ihn selbst\.$/.test(ANTRAG_SATZ), ANTRAG_SATZ);
  // E-576 (17.12.2026), vorher → nachher: Marke [DE/CH] („Österreich bekommt keinen Satz zu Anträgen bei Instituten“) → [DE/AT/CH]:
  // Österreich wie Deutschland, dieselbe Marke wie im Leitfaden.
  ok("K2 Kapital (E-576): Kundensätze = [DE/AT/CH] erster Satz von S2, [DE/AT/CH] S7 mit der Frist-Zeile (GELD_ZURUECK.de.mittel[0]), S10",
    kap.saetze.length === 3 && kap.saetze[0] === `[DE/AT/CH] „${ANTRAG_SATZ}“`
    && kap.saetze[1].includes("[DE/AT/CH]") && kap.saetze[1].includes(FESTE_SAETZE.S7.de) && kap.saetze[1].includes(GELD_ZURUECK.de.mittel[0])
    && /^„Spare ich damit Steuern/.test(kap.saetze[2]) && kap.saetze[2].includes(FESTE_SAETZE.S10.de) && !/\[DE\/CH\]|\[nur DE\]/.test(kap.saetze.join(" ")), kap.saetze.join(" | "));
  ok("K2 Kapital: die Kundensätze bestehen Hauswand, Global-Regeln und die Bank-Satz-Wand", kap.saetze.every((s) => !wandPruefen(s).length && !globalWortPruefen(s).length && !radarBankVorbehalt(s)),
    kap.saetze.map((s) => [...wandPruefen(s).map((f) => f.treffer), ...globalWortPruefen(s).map((f) => f.treffer), radarBankVorbehalt(s) ?? ""].join(",")).join(" | "));
  ok("K2 Kapital: kein Institut-Satz, keine Kreditrahmen-und-Karten-Zusage", !/entscheidet|Kreditrahmen und (die )?(vereinbarten )?Karten/i.test([...kap.verbote, ...kap.saetze].join(" ")));
  ok("K2 Kapital: Pflichthinweise ohne Institut-Satz (ANGEBOT_PFLICHTHINWEIS), „Wer was tut“ wie überall", JSON.stringify(kap.pflicht) === JSON.stringify([...ANGEBOT_PFLICHTHINWEIS]) && !/entscheidet/.test(kap.pflicht.join(" ")) && JSON.stringify(kap.rollen) === JSON.stringify(ROLLEN));
  // Firmenangebot, Begleitvertrag, eine neue Art: nichts zusagen — der Kasten wie ohne Angebot.
  for (const art of ["firma", "begleit", "neu"]) {
    ok(`K2 „${art}“: der Kasten wie ohne Angebot (keine Garantie-Sätze, nichts zusagen)`, JSON.stringify(nichtZusagen({ angebot: true, art })) === JSON.stringify(n));
  }
  ok("K2 ohne Angebot zählt `art` nicht", JSON.stringify(nichtZusagen({ angebot: false, art: "kapital" })) === JSON.stringify(n) && JSON.stringify(nichtZusagen({ art: "kapital" })) === JSON.stringify(n));
}

// ── 8. Rundgänge ────────────────────────────────────────────────────────────
titel("8. Die Rundgänge zeigen nur auf Stellen, die es gibt");
{
  // E-690 (31.12.2026): Die Konto-Hilfe ist ein eigenes Bauteil in der Akte (auch im Chefbüro) und trägt ihr Kennzeichen selbst.
  const quellen = ["client/src/pages/agent/global.tsx", "client/src/pages/agent/global-akte.tsx", "client/src/components/global/KontoHilfe.tsx"].map((p) => fs.readFileSync(path.join(WURZEL, p), "utf8")).join("\n");
  for (const schluessel of ["global", "globalAkte"]) {
    const r = RUNDGAENGE[schluessel];
    ok(`Rundgang „${schluessel}“ ist eingetragen und hat Schritte`, !!r && r.schritte.length >= 4);
    for (const s of r?.schritte ?? []) {
      if (!s.ziel) continue;
      // E-567 (10.12.2026): Ein Ziel darf eine Wähler-Liste sein („a, b“ — der Rundgang nimmt das erste SICHTBARE Element).
      // Jeder Teil muss in den Seiten vorkommen.
      const teilDa = (z: string) => {
        const klasse = z.match(/^\.([a-z0-9-]+)$/i)?.[1];
        const reiter = z.match(/^\[data-reiter="([a-z]+)"\]$/)?.[1];
        // 22.10.2026: auch Kennzeichen (data-fiaon="…", AGENTS.md „Ein Bauteil, das ein Browsertest prüft, braucht ein Kennzeichen“).
        const kennzeichen = z.match(/^\[data-fiaon="([a-z0-9-]+)"\]$/)?.[1];
        return klasse ? new RegExp(`["\` ]${klasse}["\` $]`).test(quellen) : reiter ? quellen.includes(`["${reiter}", `) && quellen.includes("data-reiter={k}")
          : kennzeichen ? quellen.includes(`data-fiaon="${kennzeichen}"`) : false;
      };
      const da = s.ziel.split(",").map((t) => t.trim()).filter(Boolean).every(teilDa);
      ok(`Ziel ${s.ziel} kommt in den Seiten vor`, da);
    }
    ok(`Rundgang „${schluessel}“: Du-Form, kein „Sie“ an den Mitarbeiter`, (r?.schritte ?? []).every((s) => !/\bSie (können|müssen|sehen|finden)\b/.test(`${s.text} ${s.tipp ?? ""}`)));
  }
  const seiten = fs.readFileSync(path.join(WURZEL, "client/src/App.tsx"), "utf8");
  ok("beide Routen stehen in App.tsx", seiten.includes('path="/agent/global"') && seiten.includes('path="/agent/global/:ref"'));
  const leiste = fs.readFileSync(path.join(WURZEL, "client/src/pages/agent/OfficeShell.tsx"), "utf8");
  ok("der Raum steht in der Leiste und hängt am Zugriff", /href: "\/agent\/global"[^\n]*nurMitZugriff: "global"/.test(leiste));
  const verzeichnis = fs.readFileSync(path.join(WURZEL, "client/src/components/admin/ChefSeitenverzeichnis.tsx"), "utf8");
  ok("das Seitenverzeichnis kennt /agent/global", verzeichnis.includes('"/agent/global"'));

  // Jede Route, die die Akte ruft, gehört zur vereinbarten Schnittstelle.
  const akte = fs.readFileSync(path.join(WURZEL, "client/src/pages/agent/global-akte.tsx"), "utf8");
  const gerufen = [...akte.matchAll(/(?:tun\([^,]+,\s*|\$\{basis\})[`"](\/[a-z-]+)/g)].map((m) => m[1]);
  // E-487 (09.11.2026, 213a15b7): „Telefon eintragen/ändern“ in der Karte Kontakt — POST /agent/global/auftraege/:ref/telefon.
  const erlaubt = ["/etappe", "/naechster-schritt", "/gesellschaft", "/frist", "/dokument", "/notiz", "/stichtag", "/zugang-senden", "/abschliessen", "/telefon"];
  ok(`die Akte ruft nur vereinbarte Wege (${[...new Set(gerufen)].join(" ")})`, gerufen.length >= 9 && gerufen.every((g) => erlaubt.includes(g)), gerufen.filter((g) => !erlaubt.includes(g)).join());
  ok("jeder vereinbarte Weg hat einen Knopf in der Akte", erlaubt.every((e) => gerufen.includes(e)), erlaubt.filter((e) => !gerufen.includes(e)).join());
}

// ── 9. Bundesstaaten ────────────────────────────────────────────────────────
titel("9. 50 Bundesstaaten und der District of Columbia");
{
  ok("51 Einträge", US_STAATEN.length === 51, String(US_STAATEN.length));
  ok("jedes Kürzel einmal, zwei Großbuchstaben", new Set(US_STAATEN.map(([k]) => k)).size === 51 && US_STAATEN.every(([k]) => /^[A-Z]{2}$/.test(k)));
  ok("DC, Delaware, Wyoming, Florida sind dabei", ["DC", "DE", "WY", "FL"].every((k) => US_STAATEN.some(([x]) => x === k)));
  ok("staatName kennt das Kürzel und lässt Unbekanntes stehen", staatName("WY") === "Wyoming" && staatName("XX") === "XX");
  ok("telLink lässt nur Ziffern und +", telLink("+43 (1) 234-567") === "tel:+431234567");
}

// ── 10. Jahresbetreuung ─────────────────────────────────────────────────────
titel("10. Jahresbetreuung: gelesen nur bei echtem true, eine Marke, drei Anzeigen");
{
  ok("Liste: jahresbetreuung true wird gelesen", zeileLesen({ ref: "R", jahresbetreuung: true })?.jahresbetreuung === true);
  ok("Liste: fehlt, „true“ als Text, 1 oder null → nicht gebucht", [undefined, "true", 1, null].every((w) => zeileLesen({ ref: "R", jahresbetreuung: w })?.jahresbetreuung === false));
  const mit = akteLesen({ auftrag: { ref: "FIA-J", jahresbetreuung: true, jahresbetreuungPreisCents: 69900, jahresbetreuungJahrestag: "2027-10-01", jahresbetreuungRechnungAb: "2027-09-01", jahresbetreuungBasis: "gruendung" } })!;
  ok("Akte: gebucht mit Preis, Jahrestag, Rechnungstag und Grundlage", JSON.stringify(mit.jahresbetreuung) === JSON.stringify({ gebucht: true, preisCents: 69900, jahrestag: "2027-10-01", rechnungAb: "2027-09-01", basis: "gruendung" }), JSON.stringify(mit.jahresbetreuung));
  const karg = akteLesen({ auftrag: { ref: "FIA-K" } })!;
  ok("karge Akte: nicht gebucht, nichts erfunden", JSON.stringify(karg.jahresbetreuung) === JSON.stringify({ gebucht: false, preisCents: null, jahrestag: null, rechnungAb: null, basis: null }), JSON.stringify(karg.jahresbetreuung));
  const halb = akteLesen({ auftrag: { ref: "FIA-H", jahresbetreuung: "ja", jahresbetreuungPreisCents: 69900, jahresbetreuungRechnungAb: "2027-09-01" } })!;
  ok("nicht gebucht, aber Felder da: alles leer (die Marke hängt nur am echten true)", halb.jahresbetreuung.gebucht === false && halb.jahresbetreuung.preisCents === null && halb.jahresbetreuung.rechnungAb === null);
  const schief = akteLesen({ auftrag: { ref: "FIA-S", jahresbetreuung: true, jahresbetreuungPreisCents: "x", jahresbetreuungRechnungAb: "morgen", jahresbetreuungBasis: "irgendwas" } })!;
  ok("gebucht mit kaputten Feldern: gebucht, der Rest leer", schief.jahresbetreuung.gebucht === true && schief.jahresbetreuung.preisCents === null && schief.jahresbetreuung.rechnungAb === null && schief.jahresbetreuung.basis === null);
  ok("die Marke lautet „Jahresbetreuung gebucht (ab Jahr 2)“", JAHRESBETREUUNG_MARKE === "Jahresbetreuung gebucht (ab Jahr 2)");
  ok("der Verlauf kennt die Art „jahresbetreuung“", VERLAUF_ART.jahresbetreuung === "Jahresbetreuung");
  for (const datei of ["client/src/pages/agent/global.tsx", "client/src/pages/agent/global-akte.tsx", "client/src/components/admin/ChefGlobalAuftraege.tsx"]) {
    const q = fs.readFileSync(path.join(WURZEL, datei), "utf8");
    ok(`${datei}: zeigt die Marke aus global-logik.ts (keine eigene Fassung)`, q.includes("{JAHRESBETREUUNG_MARKE}") && !q.includes("\"Jahresbetreuung gebucht (ab Jahr 2)\""));
  }
  for (const schluessel of ["global", "globalAkte", "globalAuftraege"]) {
    const s = (RUNDGAENGE[schluessel]?.schritte ?? []).find((x) => /Jahresbetreuung/.test(`${x.titel} ${x.text}`));
    ok(`Rundgang „${schluessel}“ erklärt die Jahresbetreuung — ohne Scheinwerfer (die Marke steht nicht an jedem Auftrag)`, !!s && !s.ziel);
  }
}

// ── 11. E-556: Block „Individualangebot“, Kasten-Überschrift, Etappen-Dialog, Stationen-Editor ──
titel("11. E-556: Block „Individualangebot“ je nach Vertrag — und die Seiten ohne Institut-, Paket- und Partner-Satz");
{
  const block = (o: Record<string, unknown>) => akteLesen({ auftrag: { ref: "R", angebot: { ref: "IA-2026-0001", buergin: "Bürgin Probe", ...o } } })!.angebot!;
  // Individualangebot (E-271): Zeichen für Zeichen der Wortlaut von vor E-556 (Schnappschuss aus global-akte.tsx, Stand cafa551a).
  const ALT = {
    erfuellt: "Garantie erfüllt am 01.03.2027 — Kreditrahmen und Karten liegen vor.",
    erstattung: "Frist abgelaufen, Garantieziel nicht erreicht — die Erstattung (alles Gezahlte) ist vorgemerkt; eine offene Teil-2-Rechnung entfällt.",
    frist: "Frist bis 01.03.2027: FIAON garantiert bis dahin Kreditrahmen von 50.000 € und drei Business-Kreditkarten für die Gesellschaft — sonst erstattet FIAON alles Gezahlte.",
    fristOhneZiel: "Frist bis 01.03.2027: FIAON garantiert bis dahin den Kreditrahmen und die Karten aus dem Angebot für die Gesellschaft — sonst erstattet FIAON alles Gezahlte.",
    start: "Die Frist beginnt mit dem Start (Zahlung Teil 1; ohne sofortigen Beginn nach der Widerrufsfrist).",
    leitung: "Bürgin: Bürgin Probe. Ist das erste Kapital ausgezahlt oder die erste Karte freigeschaltet, sag es der Leitung — sie trägt den Meilenstein ein, dann geht die Rechnung über Teil 2 raus. Sind Kreditrahmen und Karten vollständig da, ebenfalls der Leitung sagen („Garantie erfüllt“). Fehlt eine Mitwirkung des Kunden, fordere sie schriftlich an (mindestens sieben Tage Frist) und gib der Leitung Bescheid.",
  };
  const ziel = "Kreditrahmen von 50.000 € und drei Business-Kreditkarten";
  ok("Individualangebot: Frist-Zeile in allen vier Ständen byte-gleich wie vorher",
    angebotFristText(block({ garantieErfuelltAm: "2027-03-01" })) === ALT.erfuellt && angebotFristText(block({ erstattungAusgeloest: true })) === ALT.erstattung
    && angebotFristText(block({ fristEnde: "2027-03-01", garantieZiel: ziel })) === ALT.frist && angebotFristText(block({ fristEnde: "2027-03-01" })) === ALT.fristOhneZiel
    && angebotFristText(block({})) === ALT.start);
  ok("Individualangebot: der Hinweis darunter byte-gleich wie vorher", angebotLeitungText(block({})) === ALT.leitung, angebotLeitungText(block({})));

  // Kapital: Geld zurück nach Ziffer 4 nur für die Finanzierung — nie „garantiert … Kreditrahmen und Karten“, nie die erste Karte als Meilenstein.
  const k = (o: Record<string, unknown> = {}) => block({ art: "kapital", ...o });
  const kFrist = [angebotFristText(k({ garantieErfuelltAm: "2027-03-01" })), angebotFristText(k({ erstattungAusgeloest: true })), angebotFristText(k({ fristEnde: "2027-03-01", garantieZiel: "Geld-zurück-Garantie: …" })), angebotFristText(k())];
  const kLeitung = [angebotLeitungText(k()), angebotLeitungText(k({ buergin: "" }))];
  ok("Kapital: kein „garant…“, keine Kreditrahmen-und-Karten-Zusage, keine erste Karte, kein Institut-Satz, kein Paket", [...kFrist, ...kLeitung].every((t) => !/garant|Kreditrahmen und (die )?Karten|erste Karte|entscheidet|Paket|Festpreis/i.test(t)), [...kFrist, ...kLeitung].join(" | "));
  ok("Kapital: Frist mit Tag und Ziffer 4, die Erstattung hängt an der Finanzierung", kFrist[2] === "Frist bis 01.03.2027 (Ziffer 4): Ist die Finanzierung bis dahin nicht ausgezahlt, erstattet FIAON alles Gezahlte. Ruhezeiten verschieben den Tag.", kFrist[2]);
  ok("Kapital: ausgezahlt, abgelaufen und „noch kein Start“ eigens benannt", /^Finanzierung ausgezahlt am 01\.03\.2027/.test(kFrist[0]) && /^Frist abgelaufen, die Finanzierung ist nicht ausgezahlt/.test(kFrist[1]) && /beginnt mit der Zahlung von Teil 1/.test(kFrist[3]));
  ok("Kapital: Bürgin nur mit dem Leitfaden-Satz „… nennst du nie von dir aus“; ohne Bürgin kein „Bürgin:“", kLeitung[0].startsWith("Bürgin: Bürgin Probe — die Bürgschaft nennst du nie von dir aus. ") && !/Bürgin/.test(kLeitung[1]), kLeitung.join(" | "));
  ok("Kapital: Meilensteine und Rechnungen über die Leitung, fehlende Mitwirkung per E-Mail anfordern", kLeitung.every((t) => /Leitung im Chefbüro/.test(t) && /eingetragen oder die Finanzierung ausgezahlt/.test(t) && /fordere sie per E-Mail an/.test(t)));

  // Firmenangebot, Begleitvertrag, neue Art: nichts zusagen, Fragen an Justin.
  for (const art of ["firma", "begleit", "neu"]) {
    const t = [angebotFristText(block({ art, garantieErfuelltAm: "2027-03-01" })), angebotFristText(block({ art, erstattungAusgeloest: true })), angebotFristText(block({ art, fristEnde: "2027-03-01", garantieZiel: "erste Runde über 250.000 $ für die US-Gesellschaft" })), angebotFristText(block({ art })), angebotLeitungText(block({ art })), angebotLeitungText(block({ art, buergin: "" }))];
    ok(`„${art}“: keine Garantie-Sätze, kein „garant…“, kein Institut-Satz, kein Paket`, t.every((x) => !/garant|Kreditrahmen und (die )?Karten|entscheidet|Paket|Festpreis/i.test(x)), t.join(" | "));
    ok(`„${art}“: Frist mit Tag, Einzelheiten im Vertrag, Fragen an Justin`, /^Frist bis 01\.03\.2027 — /.test(t[2]) && /Fragen dazu gibst du an Justin\.$/.test(t[2]) && /Fragen dazu gibst du an Justin\.$/.test(t[3]) && !/Bürgin/.test(t[5]));
  }
  // Alle Sätze des Blocks sind Anweisungen an den Mitarbeiter: Du-Form, kein „Sie“.
  const alleNeu = [...kFrist, ...kLeitung, ...["firma"].flatMap((art) => [angebotFristText(block({ art, fristEnde: "2027-03-01" })), angebotLeitungText(block({ art }))])];
  ok("Block-Sätze an den Mitarbeiter: kein „Sie“ (Du-Form oder neutral)", alleNeu.every((t) => !/\bSie\b|\bIhr(e|en|er)?\b/.test(t)), alleNeu.join(" | "));

  // Die Seiten selbst (Quelltext ohne Kommentare).
  const ohneKommentare = (q: string) => q.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
  const akteQ = ohneKommentare(fs.readFileSync(path.join(WURZEL, "client/src/pages/agent/global-akte.tsx"), "utf8"));
  ok("Akte (K1): die Klappe heißt „Wer was tut“ — ohne „FIAON und die Partner“", akteQ.includes("<summary>Wer was tut</summary>") && !/und die Partner/.test(akteQ));
  ok("Akte (K2): der Kasten bekommt die Art des Vertrags", /nichtZusagen\(\{ angebot: !!akte\.angebot, art: akte\.angebot\?\.art(, aufgehoben: angebotAufgehoben\(akte\.angebot\))? \}\)/.test(akteQ));
  ok("Akte (K2): der Block „Individualangebot“ nimmt seine Sätze aus global-logik.ts — kein getipptes „garant…“ mehr in der Seite", /\{angebotFristText\(a\)\}/.test(akteQ) && /\{angebotLeitungText\(a\)\}/.test(akteQ) && !/garant/i.test(akteQ));
  ok("Akte: Etappen-Dialog ohne Institut-Satz, mit dem ersten Satz von S2", !/entscheidet (allein )?das Institut/.test(akteQ) && akteQ.includes("Für Konto, Karte und Finanzierung: „{ANTRAG_SATZ}“"));
  ok("Akte: Abschluss-Karte „aus dem Auftrag“ statt „aus dem Paket“", akteQ.includes("Wenn alles aus dem Auftrag geliefert ist") && !akteQ.includes("aus dem Paket geliefert"));
  ok("Akte: keine Partner-Fachleute „auf eigenes Mandat“ — Steuerfragen gehen an Justin", !/auf eigenes Mandat/.test(akteQ) && /ist eine Steuerfrage — die beantwortest du nicht: Notier sie und gib sie an Justin\./.test(akteQ));
  ok("Akte: Kopf bei einem Auftrag aus einem Angebot mit Teil 1 „Teil 1: …“ statt „… einmalig“", /akte\.angebot\?\.teile\.some\(\(t\) => t\.nr === 1\) \? `Teil 1: \$\{euroText\(akte\.betragCents\)\}`/.test(akteQ));
  const gstQ = ohneKommentare(fs.readFileSync(path.join(WURZEL, "client/src/components/global/GlobalStationen.tsx"), "utf8"));
  ok("Stationen-Editor (K19): Hinweis unter „Kreditrahmen und Darlehen“ ohne Institut-Satz, mit dem ersten Satz von S2 (geholt)",
    !/entscheidet (allein )?das Institut/.test(gstQ) && gstQ.includes("Der Kunde sieht einen Betrag erst ab „Genehmigt“ — nie Institut oder Produkt. Für Konto, Karte und Finanzierung: „{ANTRAG_SATZ}“") && /\(FESTE_SAETZE\.S2\.de\)/.test(gstQ));
  ok("Stationen-Editor: sichtbar kein „Kartenleiter“ (die Station heißt „Weitere Karten“)", !/Kartenleiter/.test(gstQ) && gstQ.includes("alle weiteren zu „Weitere Karten“"));
}

// ── 12. E-556 Runde 3: Dialog „Etappe setzen“ — Vorbelegung je nach Vertrag (Fund K2-4) ──
// Vorher: `etappeKundentext(nr, akte.sprache, !!akte.angebot)` — JEDE Akte mit Angebots-Block bekam den Wortlaut des Individualangebots
// von 10/2026 vorbelegt, auch der Kapital-Auftrag aus dem Honorarrechner („Die erste Karte ist da …“, „… mit der Bürgin an Ihrer Seite …“).
// Nachher: etappeVorbelegung(nr, sprache, akte.angebot) — Kapital und jede andere Angebots-Art leer, der Rest Zeichen für Zeichen wie vorher.
titel("12. E-556 Runde 3: Dialog „Etappe setzen“ — Kapital-Akte ohne vorbelegten Text, Individualangebot und Paket-Zeit wie vorher");
{
  const NR = [0, 1, 2, 3, 4, 5];
  const kapitalAkte = akteLesen({ auftrag: { ref: "R-K", sprache: "de", angebot: { art: "kapital", ref: "IA-KAPITAL-2026-0001", buergin: "Bürgin Probe" } } })!;
  const kapitalAkteEn = akteLesen({ auftrag: { ref: "R-KE", sprache: "en", angebot: { art: "kapital", ref: "IA-KAPITAL-2026-0002" } } })!;
  const kapVor = [kapitalAkte, kapitalAkteEn].flatMap((a) => NR.map((nr) => etappeVorbelegung(nr, a.sprache, a.angebot)));
  ok("Gegenprobe: der alte Aufruf hätte bei der Kapital-Akte „Die erste Karte ist da“ (Etappe 3) und die „Bürgin“ (Etappe 4) vorbelegt",
    /Karte ist da/.test(etappeKundentext(3, "de", !!kapitalAkte.angebot)) && /Bürgin/.test(etappeKundentext(4, "de", !!kapitalAkte.angebot)));
  ok("Kapital-Akte: in keiner Etappe „Karte ist da“ und keine „Bürgin“ in der Vorbelegung (deutsch und englisch, Etappe 0 bis 5)",
    kapVor.length === 12 && kapVor.every((t) => !/Karte ist da|Bürgin/i.test(t)), kapVor.filter(Boolean).join(" | "));
  ok("Kapital-Akte: die Vorbelegung ist in jeder Etappe leer — kein zweiter Text neben dem Etappen-Text des Vertrags, kein Institut-Satz, keine Karte",
    kapVor.every((t) => t === ""), kapVor.filter(Boolean).join(" | "));
  for (const art of ["firma", "begleit", "neu"]) {
    ok(`„${art}“: ebenfalls leer in jeder Etappe (deutsch und englisch)`, NR.every((nr) => etappeVorbelegung(nr, "de", { art }) === "" && etappeVorbelegung(nr, "en", { art }) === ""));
  }
  // Individualangebot von 10/2026 (E-271): der Server schickt dort kein `art` — der Dialog bleibt Zeichen für Zeichen, wie er war.
  ok("Individualangebot (E-271): deutsch Zeichen für Zeichen wie vor Runde 3 (ETAPPE_KUNDENTEXT_INDIVIDUELL = etappeKundentext(nr, „de“, true))",
    NR.every((nr) => etappeVorbelegung(nr, "de", { art: "" }) === ETAPPE_KUNDENTEXT_INDIVIDUELL[nr] && etappeVorbelegung(nr, "de", {}) === etappeKundentext(nr, "de", true) && etappeVorbelegung(nr, "de", { art: null }) === etappeKundentext(nr, "de", true)));
  ok("Individualangebot: die beiden Sätze aus dem Fund stehen dort weiter (Etappe 3 „Die erste Karte ist da.“, Etappe 4 „… mit der Bürgin an Ihrer Seite …“)",
    etappeVorbelegung(3, "de", { art: "" }).startsWith("Die erste Karte ist da.") && /mit der Bürgin an Ihrer Seite/.test(etappeVorbelegung(4, "de", { art: "" })));
  ok("Individualangebot englisch: wie vorher die englischen Etappen-Texte", NR.every((nr) => etappeVorbelegung(nr, "en", { art: "" }) === ETAPPE_KUNDENTEXT_EN[nr] && etappeVorbelegung(nr, "en", {}) === etappeKundentext(nr, "en", true)));
  const e271Akte = akteLesen({ auftrag: { ref: "R-I", angebot: { ref: "IA-2026-0001", buergin: "Bürgin Probe" } } })!;
  ok("Individualangebot über die gelesene Akte (Block ohne `art`): vorbelegt wie vorher", NR.every((nr) => etappeVorbelegung(nr, e271Akte.sprache, e271Akte.angebot) === etappeKundentext(nr, "de", !!e271Akte.angebot)));
  // Ohne Angebot = Auftrag aus der Paket-Zeit (Bauplan Teil 8: nicht diese Runde) — wie vorher.
  const paketAkte = akteLesen({ auftrag: { ref: "R-P", paket: "global_banking" } })!;
  ok("ohne Angebot (Paket-Zeit): wie vorher ETAPPE_KUNDENTEXT bzw. ETAPPE_KUNDENTEXT_EN",
    paketAkte.angebot === null && NR.every((nr) => etappeVorbelegung(nr, "de", paketAkte.angebot) === ETAPPE_KUNDENTEXT[nr] && etappeVorbelegung(nr, "de", undefined) === etappeKundentext(nr, "de", false) && etappeVorbelegung(nr, "en", null) === ETAPPE_KUNDENTEXT_EN[nr]));
  ok("die Nummer wird geklemmt wie bei etappeKundentext", etappeVorbelegung(99, "de", null) === ETAPPE_KUNDENTEXT[5] && etappeVorbelegung(-3, "de", { art: "" }) === ETAPPE_KUNDENTEXT_INDIVIDUELL[0] && etappeVorbelegung(99, "de", { art: "kapital" }) === "");
  ok("etappeTextAusVertrag: wahr nur bei Kapital und den anderen Angebots-Arten — nie ohne Angebot, nie beim Individualangebot",
    etappeTextAusVertrag({ art: "kapital" }) && etappeTextAusVertrag({ art: "firma" }) && etappeTextAusVertrag({ art: "begleit" }) && etappeTextAusVertrag({ art: "neu" })
    && !etappeTextAusVertrag(null) && !etappeTextAusVertrag(undefined) && !etappeTextAusVertrag({}) && !etappeTextAusVertrag({ art: "" }) && !etappeTextAusVertrag({ art: null }));
  ok("Hinweis bei leerer Vorbelegung: Wortlaut aus dem Plan, an den Mitarbeiter (kein „Sie“), kein Institut-Satz",
    ETAPPE_TEXT_AUS_VERTRAG_HINWEIS === "Der Kunde bekommt den Etappen-Text aus seinem Vertrag; hier nur ergänzen, was FIAON gerade tut."
    && !/\bSie\b|\bIhr(e|en|er)?\b|entscheidet/.test(ETAPPE_TEXT_AUS_VERTRAG_HINWEIS), ETAPPE_TEXT_AUS_VERTRAG_HINWEIS);

  // Die Seite selbst (Quelltext ohne Kommentare).
  const ohneKommentare = (q: string) => q.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
  const akteQ = ohneKommentare(fs.readFileSync(path.join(WURZEL, "client/src/pages/agent/global-akte.tsx"), "utf8"));
  ok("Akte: der Dialog belegt an beiden Stellen (Öffnen und Etappe wechseln) über etappeVorbelegung vor — der alte Schalter `!!akte.angebot` ist weg",
    (akteQ.match(/etappeVorbelegung\(nr, akte\.sprache, akte\.angebot\)/g) ?? []).length === 2 && !/etappeKundentext\(nr, akte\.sprache/.test(akteQ));
  ok("Akte: der Hinweis steht im Dialog — und nur, wenn nichts vorbelegt ist",
    /const ausVertrag = etappeTextAusVertrag\(akte\.angebot\);/.test(akteQ) && akteQ.includes("{ausVertrag && <p data-fiaon=\"office-etappe-aus-vertrag\">{etappeDialogHinweis(akte.angebot)}</p>}"));
  // E-556 Runde 4 (Gegenprüfung 3, Fund 8): Beim Firmenangebot (und jeder neuen Art) wählt der Server noch die Fassung des
  // Individualangebots — dort steht der Hinweis OHNE die Aussage über den Vertragstext. Kapital und Begleitvertrag: der volle Satz.
  ok("Runde 4: etappeDialogHinweis — Kapital und Begleitvertrag der volle Satz, Firmenangebot und neue Art neutral, sonst nichts",
    etappeDialogHinweis({ art: "kapital" }) === ETAPPE_TEXT_AUS_VERTRAG_HINWEIS && etappeDialogHinweis({ art: "begleit" }) === ETAPPE_TEXT_AUS_VERTRAG_HINWEIS
    && etappeDialogHinweis({ art: "firma" }) === ETAPPE_TEXT_NEUTRAL_HINWEIS && etappeDialogHinweis({ art: "neu" }) === ETAPPE_TEXT_NEUTRAL_HINWEIS
    && etappeDialogHinweis(null) === null && etappeDialogHinweis({ art: "" }) === null && etappeDialogHinweis({}) === null);
  ok("Runde 4: der neutrale Hinweis behauptet nichts über den Vertragstext, an den Mitarbeiter (kein „Sie“)",
    ETAPPE_TEXT_NEUTRAL_HINWEIS === "Hier nur ergänzen, was FIAON gerade tut." && !/Vertrag|\bSie\b|\bIhr(e|en|er)?\b|entscheidet/.test(ETAPPE_TEXT_NEUTRAL_HINWEIS));
  ok("Akte: ein leerer Text wird nicht gesendet (text.trim() || undefined), und die Zeile unter dem Dialog sagt dann „ohne eigenen Text von dir“",
    akteQ.includes("body: { etappe, text: text.trim() || undefined, mitteilen }") && akteQ.includes("Der Kunde bekommt eine E-Mail zur neuen Etappe — ohne eigenen Text von dir.") && akteQ.includes("consequence={folge}"));
  // Leer speichern geht: Der Server prüft nur einen vorhandenen Text, und die Etappen-Mail trägt den Etappen-Text des Vertrags selbst.
  const bereichQ = fs.readFileSync(path.join(WURZEL, "server/lib/fiaon-global-bereich.ts"), "utf8");
  const setzenQ = bereichQ.slice(bereichQ.indexOf("export async function globalEtappeSetzen"), bereichQ.indexOf("export async function globalNaechsterSchrittSetzen"));
  ok("Server (nur gelesen): `text` ist beim Setzen einer Etappe freiwillig — geprüft wird nur ein vorhandener Text",
    setzenQ.length > 500 && /const text = absatz\(ein\.text, 1000\);\s*if \(text\) \{ const f = kundensatz\(text\); if \(f\) return nein\(400, f\); \}/.test(setzenQ));
  ok("Server (nur gelesen): die Etappen-Mail trägt den Etappen-Text des Vertrags (etappeTextFuerAkte) und kommt ohne persönlichen Satz aus",
    setzenQ.includes("const e = etappeTextFuerAkte(l.akte, nr, l.sprache);") && setzenQ.includes("etappe_text: escapeHtml(e.text)")
    && /etappe_weiter: \[persoenlich \? /.test(setzenQ) && setzenQ.includes(": null, schritt].filter(Boolean)"));
}

log(`\n${"═".repeat(74)}\n${gut + schlecht} Prüfungen — ${gut} grün, ${schlecht} rot.`);
if (schlecht) process.exitCode = 1;
