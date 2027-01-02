// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: DER VERKAUFSMOTOR VON FIAON GLOBAL (Register E-509, 12.11.2026)
//
// Prüft ohne Datenbank und ohne Netz, was Startseite, Konfigurator und Server gemeinsam lesen:
//   1  PREISE       eine Quelle; das Erfolgshonorar ist die Staffel aus E-505 (Beispiele wie im Register)
//   2  REGLER       jeder Rasterpunkt liegt auf dem Raster des Vertragsmotors; alte Paket-Links landen richtig
//   3  WEICHE       Selbstabschluss oder persönlicher Weg — jeder Sonderfall
//   4  EINGABE      Pflichtfelder, Bereinigung, nichts Fremdes in Namen
//   5  VERTRAG      die Parameter des Selbstabschlusses ergeben ein gültiges Angebot der Fassung C; der Vertrag behauptet
//                   keine abgeschlossene Prüfung, die Unterschrift ist frei, Betrag und Honorar folgen dem Regler
//   6  EINSTELLUNG  ohne Einstellung aus; alter Registerstand steht nicht im Vertrag; Grenzen; Probebetrieb („nurLeitung“):
//                   wer selbst abschließen darf (verkaufSperrGrund) und was die Seite je Aufrufer erfährt (verkaufSeitenSicht)
//   7  SCHUTZ       Zeit-Siegel, Bremsen
//   7b PROBEBETRIEB die Weiche in verkaufStarten selbst (Werkbank statt Datenbank): Besucher → Anfrage, Leitung → Angebot,
//                   ohne Schlüssel alles wie bisher
//   7c KLICK-KENNUNG (E-700, 01.01.2027) der Honorarrechner reicht die Kennung der Anzeige weiter (Werkbank statt Datenbank):
//                   geprüft und gekürzt wie beim gebuchten Gespräch, an Angebot und Anfrage, nie in der Antwort an die Seite;
//                   das Speichern läuft nebenher — auch ein Fehler dort hält den Start nicht auf
//   8  TEXTE        deutsch und englisch gleich gebaut; Wortwand (deutsch: Hauswand + E-188, englisch: GLOBAL_SCHAERFER_EN);
//                   kein Paketname, kein alter Preis; Mails
//   9  ÜBERBLICK    „Ihr Vertrag im Überblick“ folgt den Ziffern des Vertrags und gibt keinen Wortlaut öffentlich aus; der Kopf
//                   für Suchmaschinen sagt dasselbe wie die Seite
//  10  LEITPLANKE   „Bürgschaft“ steht auf keiner öffentlichen Fläche des Verkaufsmotors (Texte de/en, Fragen der Startseite,
//                   Kopf und Datenblock für Suchmaschinen, /llms.txt, Karte „Ein Produkt“, Mail vor dem Angebot, Antwort an die
//                   Seite, Quelltext von Startseite und Konfigurator) — im Vertrag selbst steht sie unverändert
//  11  LEITFADEN    (E-510, 13.11.2026) der Kanzlei-Ton auf Startseite und Honorarrechner: die sechs Schritte in Justins
//                   Reihenfolge, EIN Name je Handlung („Angebot anfordern“, „Gespräch vereinbaren“), jeder Betrag aus der
//                   Preisquelle und „mindestens“ statt „ab“, der Kapitalrahmen nie ohne S9 und den Miami-Satz, die zwei
//                   Fassungen des Satzes nach dem Absenden, die vier Antworten der 30-Sekunden-Probe, die neun Fragen mit
//                   ihren festen Sätzen, die Karte „Ein Mandat“ für Österreich und die Schweiz; der Vorab-Text für
//                   Suchmaschinen (START_WORT) wortgleich mit der Seite (E-542, 02.12.2026)
//
// Aufruf: env -i HOME="$HOME" PATH="$PATH" TZ=Europe/Berlin CRONS=aus DOTENV_CONFIG_PATH=/dev/null SESSION_SECRET=pruefstand \
//           DATABASE_URL=postgresql://pruef@127.0.0.1:9/keine node_modules/.bin/tsx scripts/pruef-verkaufsmotor.ts
//         Exit 1 bei Fehlern.
// ═══════════════════════════════════════════════════════════════════════════
import * as V from "../shared/fiaon-global-verkauf";
import * as KC from "../shared/fiaon-global-angebot-kapital-c";
import { wandPruefen } from "../shared/fiaon-wortverbote";
import { GLOBAL_SCHAERFER, globalWortPruefenEn } from "../shared/fiaon-global-wortregeln";
import * as SZ from "../shared/fiaon-global-saetze";
// E-574: der Bürgin-Satz „mit der Annahme“ (shared/fiaon-global-angebot-kapital-c.ts, Ziffer 5) — Anfang wörtlich.
const BUERGIN_MIT_ANNAHME = "Mit der Annahme Ihres Auftrags steht die Bürgin für Sie bereit";

let gut = 0; let schlecht = 0;
function ok(bedingung: unknown, was: string) {
  if (bedingung) gut++; else { schlecht++; console.log(`FEHLER  ${was}`); }
}
const gleich = (a: unknown, b: unknown, was: string) => ok(JSON.stringify(a) === JSON.stringify(b), `${was} — ist ${JSON.stringify(a)}, soll ${JSON.stringify(b)}`);

// ── 1 PREISE ────────────────────────────────────────────────────────────────
gleich(V.VERKAUF_PREISE, { gruendungCents: 279_900, fastTrackCents: 49_900, jahresCents: 69_900 }, "Preise: Gründung 2.799 €, Fast-Track 499 €, Jahresbetreuung 699 €");
const KURS = 1.1165;
for (const [usd, honorar] of [[50_000, 299_000], [100_000, 448_000], [150_000, 582_000], [250_000, 851_000], [500_000, 1_299_000], [750_000, 1_635_000], [950_000, 1_903_000], [1_000_000, 1_970_000]] as const) {
  const p = V.verkaufPreis(usd, KURS);
  gleich(p.erfolgCents, honorar, `Erfolgshonorar bei ${usd} US-$`);
  gleich(p.erfolgCents, KC.kapitalCStaffelHonorarCents(usd, KURS), `Erfolgshonorar ${usd}: dieselbe Funktion wie der Vertrag`);
  gleich(p.erstesJahrCents, 279_900 + honorar, `erstes Jahr bei ${usd} US-$`);
  gleich(p.erstesJahrMitFastTrackCents, 279_900 + 49_900 + honorar, `erstes Jahr mit Fast-Track bei ${usd} US-$`);
  gleich(p.rahmenEurCents, KC.kapitalCRahmenEuroCents(usd, KURS), `Rahmen in Euro bei ${usd}: dieselbe Funktion wie der Vertrag`);
}
gleich(V.verkaufEur(279_900, "de"), "2.799 €", "Euro deutsch");
gleich(V.verkaufEur(279_900, "en"), "€2,799", "Euro englisch");
gleich(V.verkaufUsd(150_000, "de"), "150.000 US-$", "Dollar deutsch");
gleich(V.verkaufUsd(150_000, "en"), "US$150,000", "Dollar englisch");
// Die Staffel selbst darf sich nie ändern (angenommene Verträge würden umgerechnet).
gleich(KC.KAPITAL_C_STAFFEL, { fassung: "E-505", stufen: [{ bisUsd: 100_000, bp: 500 }, { bisUsd: 250_000, bp: 300 }, { bisUsd: 500_000, bp: 200 }, { bisUsd: 1_000_000, bp: 150 }], mindestCents: 299_000, rundungCents: 1_000 }, "Staffel E-505 unverändert");
// Die Vorgaben des Vertragsmotors bleiben unberührt (Rückfall für Bestandsangebote).
gleich([KC.KAPITAL_C_VORGABEN.gruendungCents, KC.KAPITAL_C_VORGABEN.fastTrackCents, KC.KAPITAL_C_VORGABEN.erfolgCents, KC.KAPITAL_C_VORGABEN.jahresCents], [279_000, 49_900, 689_000, 69_900], "KAPITAL_C_VORGABEN unverändert");

// ── 2 REGLER ────────────────────────────────────────────────────────────────
const stopps = V.verkaufStopps();
gleich(stopps[0], 50_000, "Regler beginnt bei 50.000");
gleich(stopps[stopps.length - 1], 1_000_000, "Regler endet bei 1 Mio.");
gleich(stopps.length, 36, "36 Rasterpunkte");
ok(stopps.every((x, i) => i === 0 || x > stopps[i - 1]), "Rasterpunkte steigen");
const raster = { minUsd: V.VERKAUF_RAHMEN.minUsd, maxUsd: V.VERKAUF_RAHMEN.maxUsd, schrittUsd: V.VERKAUF_RAHMEN.schrittUsd };
ok(stopps.every((x) => KC.kapitalCRahmenGueltig(raster, x)), "jeder Rasterpunkt liegt auf dem Raster des Vertragsmotors");
ok(stopps.includes(V.VERKAUF_RAHMEN.startUsd) && stopps.includes(V.VERKAUF_RAHMEN.selbstMaxUsd), "Start und Selbst-Maximum sind Rasterpunkte");
ok(stopps.filter((x) => x > V.VERKAUF_RAHMEN.selbstMaxUsd).length === 1, "über dem Selbst-Maximum liegt nur die Million");
ok(V.verkaufStoppGueltig(150_000) && !V.verkaufStoppGueltig(155_000) && !V.verkaufStoppGueltig("150000") && !V.verkaufStoppGueltig(40_000) && !V.verkaufStoppGueltig(1_050_000), "gültig ist nur ein Rasterpunkt als Zahl");
gleich([V.verkaufUsdAusPaket("global_struktur"), V.verkaufUsdAusPaket("GLOBAL_BANKING"), V.verkaufUsdAusPaket("global_kapital"), V.verkaufUsdAusPaket("global_vip"), V.verkaufUsdAusPaket("pro")], [50_000, 100_000, 250_000, 1_000_000, null], "alte Paket-Links");
gleich([V.verkaufStoppNahe(1), V.verkaufStoppNahe(274_000), V.verkaufStoppNahe(276_000), V.verkaufStoppNahe(9e9)], [50_000, 250_000, 300_000, 1_000_000], "nächster Rasterpunkt");
gleich([V.verkaufPfad("de"), V.verkaufPfad("en"), V.verkaufPfad("de", { rahmen: 250_000 })], ["/business/start", "/en/business/start", "/business/start?rahmen=250000"], "Pfad des Konfigurators");

// ── 3 WEICHE ────────────────────────────────────────────────────────────────
const w = (i: V.VerkaufInteresse[], usd: number, land: V.VerkaufLand, bestand = false) => V.verkaufWeg({ interessen: i, usd, land, bestand });
gleich(w(["kapital"], 150_000, "DE"), "abschluss", "Deutschland mit Kapital: Selbstabschluss");
gleich(w(["kapital", "karten", "konto", "beratung"], 950_000, "CH"), "abschluss", "Schweiz, 950.000: Selbstabschluss");
gleich(w(["kapital"], 1_000_000, "DE"), "miami", "1 Mio.: Miami");
gleich(w(["kapital"], 150_000, "AT"), "abschluss", "Österreich mit Kapital: Selbstabschluss (E-662)");
gleich(w(["kapital"], 150_000, "ANDERES"), "vorhaben", "anderes Land: persönlich");
gleich(w(["karten"], 150_000, "DE"), "ohne_kapital", "ohne Kapital: persönlich");
gleich(w(["karten", "beratung"], 1_000_000, "AT"), "ohne_kapital", "ohne Kapital geht vor Miami und Land");
gleich(w(["kapital"], 150_000, "DE", true), "abschluss", "bestehende Gesellschaft mit Kapital: derselbe Weg in die Prüfung (E-679)");
gleich(w(["kapital"], 1_000_000, "DE", true), "miami", "bestehende Gesellschaft, 1 Mio.: Miami");
gleich(w(["kapital"], 150_000, "ANDERES", true), "vorhaben", "bestehende Gesellschaft, anderes Land: persönlich");
gleich(w(["karten"], 1_000_000, "AT", true), "bestand", "bestehende Gesellschaft ohne Kapital: Anfrage");

// ── 4 EINGABE ───────────────────────────────────────────────────────────────
const basis = { sprache: "de", interessen: ["kapital", "karten"], usd: 150_000, land: "DE", bestand: false, anrede: "Herr", vorname: " Max ", nachname: "Mustermann", email: " Max@Beispiel.Example ", telefon: "+49 170 1234567", nachricht: "  Hallo  \n Welt " };
const e0 = V.verkaufEingabeLesen(basis);
ok(e0.ok, "gültige Eingabe");
if (e0.ok) {
  gleich(e0.eingabe.vorname, "Max", "Vorname bereinigt");
  gleich(e0.eingabe.email, "max@beispiel.example", "E-Mail klein und ohne Rand");
  gleich(e0.eingabe.nachricht, "Hallo Welt", "Nachricht ohne Zeilenumbrüche");
  gleich(e0.eingabe.interessen, ["kapital", "karten"], "Interessen");
}
const feld = (aenderung: Record<string, unknown>) => { const r = V.verkaufEingabeLesen({ ...basis, ...aenderung }); return r.ok ? "ok" : r.feld; };
gleich(feld({ interessen: [] }), "interessen", "ohne Interesse");
gleich(feld({ interessen: ["gold"] }), "interessen", "unbekanntes Interesse");
gleich(feld({ interessen: "kapital" }), "interessen", "Interessen als Text");
gleich(feld({ usd: 155_000 }), "usd", "Rahmen neben dem Raster");
gleich(feld({ usd: "150000" }), "usd", "Rahmen als Text");
gleich(feld({ land: "FR" }), "land", "unbekanntes Land");
gleich(feld({ land: "ch" }), "ok", "Land klein geschrieben");
gleich(feld({ vorname: "" }), "vorname", "Vorname fehlt");
gleich(feld({ vorname: "<script>" }), "vorname", "Zeichen im Vornamen");
gleich(feld({ nachname: "Muster\"mann" }), "nachname", "Anführungszeichen im Nachnamen");
gleich(feld({ nachname: "von der Müller-Lüdenscheidt" }), "ok", "langer Name mit Umlaut und Bindestrich");
gleich(feld({ email: "max@beispiel" }), "email", "E-Mail ohne Endung");
gleich(feld({ email: "max @beispiel.example" }), "email", "E-Mail mit Leerzeichen");
gleich(feld({ telefon: "123" }), "telefon", "Telefon zu kurz");
gleich(feld({ telefon: "+49 170 <b>1234567" }), "telefon", "Zeichen im Telefon");
gleich(feld({ anrede: "Dr." }), "ok", "unbekannte Anrede wird leer");
{ const r = V.verkaufEingabeLesen({ ...basis, anrede: "Dr.", sprache: "EN-gb", bestand: "ja" }); ok(r.ok && r.eingabe.anrede === "" && r.eingabe.sprache === "en" && r.eingabe.bestand === false, "Anrede leer, Sprache englisch, „bestand“ nur als echtes true"); }
{ const r = V.verkaufEingabeLesen({ ...basis, interessen: ["kapital", "kapital", "konto"] }); ok(r.ok && r.eingabe.interessen.length === 2, "doppelte Interessen zählen einmal"); }

// ── 5 VERTRAG ───────────────────────────────────────────────────────────────
const est = { kursUsdJeEur: KURS, kursDatum: "2026-11-06", buerginAktiv: false, buerginStandAm: "", team: [], selbstMaxUsd: V.VERKAUF_RAHMEN.selbstMaxUsd };
for (const usd of [50_000, 150_000, 250_000, 950_000]) {
  const par = KC.kapitalCNeuesAngebotParameter(V.verkaufAngebotParameter(usd, est));
  gleich(KC.kapitalCParameterFehler(par), null, `Parameter bei ${usd}: gültig`);
  ok(par.rahmenWahl && par.rahmenWahl.gewaehltUsd === usd && par.rahmenWahl.minUsd === 50_000 && par.rahmenWahl.maxUsd === 950_000 && par.rahmenWahl.schrittUsd === 10_000, `Regler bei ${usd}: 50.000 bis 950.000 in Zehntausendern`);
  gleich(par.erfolgCents, V.verkaufPreis(usd, KURS).erfolgCents, `Erfolgshonorar im Vertrag = Preis im Konfigurator (${usd})`);
  gleich(par.betragCents, V.verkaufPreis(usd, KURS).rahmenEurCents, `Betrag im Vertrag = Rahmen im Konfigurator (${usd})`);
  gleich([par.gruendungCents, par.fastTrackCents, par.jahresCents, par.zahlungszielTage], [279_900, 49_900, 69_900, 0], `Preise im Vertrag (${usd})`);
  ok(par.unterschriftFrei && par.datenVomKunden && par.fastTrackWahl && !par.ddAbgeschlossen, `Schalter (${usd}): Unterschrift frei, Angaben vom Kunden, Fast-Track wählbar, keine abgeschlossene Prüfung behauptet`)
  // E-553 (Justin 08.12.2026): Jedes Angebot aus dem Honorarrechner trägt den Prüfvorbehalt E-540 — schon in den rohen Parametern (die
  // kapitalCAnlegen in EINEM INSERT mit der Verlauf-Marke schreibt) und nach dem Lesen durch den Vertragsmotor; nie die Prüfung vor dem Auftrag.
  ok(V.verkaufAngebotParameter(usd, est).pruefVorbehalt === true && V.verkaufAngebotParameter(usd, est).unterschriftFrei === true, `E-553 (${usd}): rohe Parameter mit pruefVorbehalt: true und unterschriftFrei: true`);
  ok(par.pruefVorbehalt === true && par.unterschriftFrei === true && !par.pruefAnfrage, `E-553 (${usd}): nach kapitalCNeuesAngebotParameter Prüfvorbehalt an, Unterschrift frei, keine Prüfung vor dem Auftrag`);
  gleich(KC.kapitalCVertragsstand(KC.KAPITAL_C_FASSUNG, par.tempoFassung, par.pruefVorbehalt === true), KC.kapitalCVertragsstand(KC.KAPITAL_C_FASSUNG, par.tempoFassung, true), `E-553 (${usd}): Vertragsstand der Prüf-Fassung`);;
  gleich([par.bundesstaat, par.staatenFassung, par.tempoFassung], ["Delaware", "E-465", KC.KAPITAL_C_TEMPO_FASSUNG], `Bundesstaat und Fassungen (${usd})`);
  ok(!par.bestand && !par.llcVorschlag, `kein Bestand, kein Namensvorschlag (${usd})`);
  const k = KC.kapitalCKundePruefen({ art: "privat", anrede: "Herr", vorname: "Max", nachname: "Mustermann", email: "max@beispiel.example", telefon: "+49 170 1234567", land: "DE" }, { nurKontakt: true });
  ok(k.ok, "Kunde aus dem Konfigurator (nur Kontakt) ist anlegbar");
  if (k.ok) {
    const d = { ref: "FIAON-IA-CMUSTER", fassung: KC.KAPITAL_C_FASSUNG, kunde: k.kunde, parameter: par, gueltigBis: "2026-11-19",
      buergin: { name: "Muster Partner LLC", bundesstaat: "Florida", anschrift: "1 Example Way, Miami, FL 33100, USA", registernummer: "L00000000000", vertreter: "Erika Muster", funktion: "Manager" } };
    const fehlt = KC.kapitalCPflichtFehlen(d);
    ok(fehlt.length === 1 && fehlt[0].startsWith("Auftraggeber:"), `vor den Angaben fehlt nur, was der Kunde selbst einträgt (${usd}) — ${JSON.stringify(fehlt)}`);
    const voll = { ...d, kunde: { ...k.kunde, geburtsdatum: "1980-01-15", strasse: "Musterweg 1", plz: "12345", ort: "Musterstadt" } };
    gleich(KC.kapitalCPflichtFehlen(voll), [], `mit den Angaben ist die Annahme frei (${usd})`);
    const vertrag = KC.kapitalCZiffern(voll).map((z) => z.absaetze.map((a) => (a.art === "p" ? a.text : [a.einleitung ?? "", ...a.zeilen].join(" "))).join(" ")).join(" ");
    ok(!/Due-Diligence-Prüfung des Auftraggebers mit positivem Ergebnis abgeschlossen/.test(vertrag), `Vertrag behauptet keine abgeschlossene Prüfung (${usd})`);
    ok(vertrag.includes(KC.kapitalCEur(par.erfolgCents)) && vertrag.includes(KC.kapitalCEur(par.betragCents)), `Vertrag nennt Honorar und Betrag des Reglers (${usd})`);
    // E-553: der Vertrag ist die Prüf-Fassung — Ziffer 9 „Zustandekommen …“ mit dem Absatz zur Auftragserteilung, kein „Rechnung bei Annahme“.
    ok(KC.kapitalCZiffern(voll).find((z) => z.nr === 9)?.titel === KC.KAPITAL_C_PRUEFUNG.vertrag.z9titel && vertrag.includes(KC.kapitalCUnternehmerTausch(KC.KAPITAL_C_PRUEFUNG.vertrag.z9absatz1).slice(0, 60)) && !vertrag.includes("FIAON stellt die Rechnung bei Annahme dieses Vertrags"), `E-553 (${usd}): Vertrag in der Prüf-Fassung (Ziffer 9, Auftragserteilung, Rechnung mit der Auftragsbestätigung)`);
    // E-574/E-584 (Justin 16./17.12.2026): auch im Honorarrechner der Bürgin-Satz „mit der Annahme“ — nie „derzeit als inaktiv geführt“.
    ok(vertrag.includes(BUERGIN_MIT_ANNAHME) && !vertrag.includes("derzeit als inaktiv geführt"), `E-574 (${usd}): Bürgin „mit der Annahme“, nie „derzeit als inaktiv geführt“`);
    // E-584 (Justin 17.12.2026): der Honorarrechner-Vertrag ist die Unternehmer-Fassung — „Prüfung starten“, nie „zahlungspflichtig“.
    ok(par.unternehmer === true && vertrag.includes(KC.KAPITAL_C_UNTERNEHMER.ziffer1) && vertrag.includes(`„${KC.KAPITAL_C_UNTERNEHMER.knopf}“`) && !vertrag.includes("zahlungspflichtig"),
      `E-584 (${usd}): Vertrag als Unternehmer mit „${KC.KAPITAL_C_UNTERNEHMER.knopf}“, nie „zahlungspflichtig“`);
  }
}
{ // Deckel aus der Einstellung
  const par = KC.kapitalCNeuesAngebotParameter(V.verkaufAngebotParameter(250_000, { ...est, selbstMaxUsd: 250_000 }));
  ok(par.rahmenWahl?.maxUsd === 250_000 && par.rahmenWahl.gewaehltUsd === 250_000, "Deckel 250.000 aus der Einstellung schneidet den Regler ab");
  const zuHoch = KC.kapitalCNeuesAngebotParameter(V.verkaufAngebotParameter(500_000, { ...est, selbstMaxUsd: 250_000 }));
  ok(zuHoch.rahmenWahl?.gewaehltUsd === 250_000, "ein Wert über dem Deckel landet auf dem Deckel");
}

// ── 6 EINSTELLUNG, 7 SCHUTZ (Server-Bausteine, rein) ────────────────────────
const S = await import("../server/lib/fiaon-global-verkauf");
{
  const aus = S.verkaufEinstellungAus(undefined, "2026-11-12");
  ok(!aus.an && aus.buergin === null && aus.grundAus === "Schalter aus", "ohne Einstellung: aus");
  gleich([aus.kursUsdJeEur, aus.kursDatum, aus.tagesGrenze, aus.selbstMaxUsd], [1.1165, "2026-11-06", 25, 950_000], "Vorgaben ohne Einstellung");
  ok(!S.verkaufEinstellungAus("kein json", "2026-11-12").an, "kaputte Einstellung: aus");
  ok(!S.verkaufEinstellungAus(JSON.stringify({ an: true }), "2026-11-12").an, "an, aber ohne Registernummer: aus");
  ok(!S.verkaufEinstellungAus(JSON.stringify({ an: "true", buerginRegister: "L00000000000" }), "2026-11-12").an, "„an“ nur als echtes true");
  const an = S.verkaufEinstellungAus(JSON.stringify({ an: true, buerginRegister: "L00000000000", buerginStandAm: "2026-11-09", kursUsdJeEur: 1.12, kursDatum: "2026-11-11", tagesGrenze: 40, selbstMaxUsd: 250_000 }), "2026-11-12");
  ok(an.an && an.buergin?.registernummer === "L00000000000" && an.buergin.name && an.buergin.anschrift && an.buergin.vertreter && an.buergin.funktion && an.buergin.bundesstaat, "an mit Registernummer: Bürgin vollständig");
  gleich(KC.kapitalCBuerginFehler(an.buergin), null, "Bürgin besteht die Prüfung des Vertragsmotors");
  gleich([an.kursUsdJeEur, an.kursDatum, an.tagesGrenze, an.selbstMaxUsd, an.buerginStandAm, an.buerginAktiv], [1.12, "2026-11-11", 40, 250_000, "2026-11-09", false], "Werte aus der Einstellung");
  gleich(S.verkaufEinstellungAus(JSON.stringify({ an: true, buerginRegister: "L1", buerginStandAm: "2026-11-01" }), "2026-11-12").buerginStandAm, "", "Registerstand älter als sieben Tage steht nicht im Vertrag");
  gleich(S.verkaufEinstellungAus(JSON.stringify({ an: true, buerginRegister: "L1", buerginStandAm: "2026-11-20" }), "2026-11-12").buerginStandAm, "", "Registerstand in der Zukunft zählt nicht");
  gleich(S.verkaufEinstellungAus(JSON.stringify({ an: true, buerginRegister: "L1", selbstMaxUsd: 5_000_000, tagesGrenze: 9999, kursUsdJeEur: 9 }), "2026-11-12").selbstMaxUsd, 950_000, "Deckel über dem Selbst-Maximum zählt nicht");
  gleich(S.verkaufEinstellungAus(JSON.stringify({ an: true, buerginRegister: "<L1>" }), "2026-11-12").buergin?.registernummer, "L1", "Registernummer bereinigt");

  // Probebetrieb: der freiwillige Schlüssel „nurLeitung“ — Vorgabe false, nur das echte true zählt.
  gleich([aus.nurLeitung, an.nurLeitung], [false, false], "ohne den Schlüssel „nurLeitung“: kein Probebetrieb");
  const probe = S.verkaufEinstellungAus(JSON.stringify({ an: true, buerginRegister: "L00000000000", nurLeitung: true }), "2026-11-12");
  ok(probe.an && probe.nurLeitung === true && probe.grundAus === null, "„nurLeitung“: true → Probebetrieb, der Schalter bleibt an");
  gleich([S.verkaufEinstellungAus(JSON.stringify({ an: true, buerginRegister: "L1", nurLeitung: "true" }), "2026-11-12").nurLeitung, S.verkaufEinstellungAus(JSON.stringify({ an: true, buerginRegister: "L1", nurLeitung: 1 }), "2026-11-12").nurLeitung, S.verkaufEinstellungAus(JSON.stringify({ an: true, buerginRegister: "L1", nurLeitung: false }), "2026-11-12").nurLeitung], [false, false, false], "„nurLeitung“ nur als echtes true");
  // Wer darf selbst abschließen? (rein — dieselbe Funktion lesen Seite und Weiche)
  gleich([S.verkaufSperrGrund(an, false), S.verkaufSperrGrund(an, true)], [null, null], "ohne Probebetrieb: Besucher und Leitung schließen selbst ab");
  gleich([S.verkaufSperrGrund(probe, false), S.verkaufSperrGrund(probe, true)], [S.VERKAUF_GRUND_PROBE, null], "Probebetrieb: Besucher → Grund, Leitung → frei");
  gleich(S.VERKAUF_GRUND_PROBE, "Probebetrieb: Selbstabschluss noch nicht für alle freigegeben", "Grund des Probebetriebs im Wortlaut (Meldung an Justin)");
  gleich([S.verkaufSperrGrund(aus, false), S.verkaufSperrGrund(aus, true), S.verkaufSperrGrund({ ...aus, nurLeitung: true }, true)], ["Schalter aus", "Schalter aus", "Schalter aus"], "Notschalter geht vor: auch die Leitung bekommt dann kein Angebot");
  gleich([S.verkaufSperrGrund(an, true, 250_000), S.verkaufSperrGrund(an, true, 260_000), S.verkaufSperrGrund({ ...probe, selbstMaxUsd: 250_000 }, false, 260_000)], [null, "Rahmen über dem Deckel des Selbstabschlusses", S.VERKAUF_GRUND_PROBE], "Deckel gilt für alle; im Probebetrieb nennt die Meldung zuerst den Probebetrieb");
  // Was die Seite beim Laden bekommt — „an“ nur, wenn für DIESEN Aufrufer wirklich ein Angebot entstünde.
  const sicht = (e: typeof an, leitung: boolean) => S.verkaufSeitenSicht(leitung, e) as Record<string, unknown>;
  gleich([sicht(an, false).an, sicht(an, true).an], [true, true], "Seitensicht ohne Probebetrieb: an für alle");
  gleich([sicht(probe, false).an, sicht(probe, true).an], [false, true], "Seitensicht im Probebetrieb: Besucher aus, Leitung an");
  gleich([sicht(aus, false).an, sicht(aus, true).an], [false, false], "Seitensicht mit Notschalter: aus für alle");
  gleich(Object.keys(sicht(probe, false)).sort(), ["an", "kursDatum", "kursUsdJeEur", "ok", "selbstMaxUsd", "siegel"], "Seitensicht: genau diese Felder — kein Grund, kein „nurLeitung“, nichts zur Bürgin");
  gleich(S.verkaufSiegelPruefen(sicht(probe, false).siegel, Date.now() + S.SIEGEL_MIN_MS), "gut", "Seitensicht: das Siegel ist gültig");
  ok(S.verkaufSeitenSicht.length === 0, "Seitensicht: ohne Angabe gilt der Aufrufer als Besucher (Vorgabe leitung = false)");
}
{
  const t0 = 1_800_000_000_000;
  const siegel = S.verkaufSiegel(t0);
  gleich(S.verkaufSiegelPruefen(siegel, t0 + 1_000), "zu_schnell", "Siegel: nach einer Sekunde zu schnell");
  gleich(S.verkaufSiegelPruefen(siegel, t0 + S.SIEGEL_MIN_MS), "gut", "Siegel: nach vier Sekunden gut");
  gleich(S.verkaufSiegelPruefen(siegel, t0 + S.SIEGEL_MAX_MS + 1), "alt", "Siegel: nach sechs Stunden alt");
  gleich(S.verkaufSiegelPruefen(siegel.replace(/.$/, (c) => (c === "0" ? "1" : "0")), t0 + 10_000), "ungueltig", "Siegel: verändert");
  gleich(S.verkaufSiegelPruefen(`${t0 - 60_000}.${siegel.split(".")[1]}`, t0 + 10_000), "ungueltig", "Siegel: fremde Zeit");
  gleich(S.verkaufSiegelPruefen("", t0), "ungueltig", "Siegel: leer");
  gleich(S.verkaufSiegelPruefen(undefined, t0), "ungueltig", "Siegel: fehlt");
}
{
  S.verkaufBremsenLeeren();
  const t0 = 1_800_000_000_000;
  const r = [0, 1, 2, 3, 4].map((i) => S.verkaufZuViel("203.0.113.7", `a${i}@beispiel.example`, t0 + i * 1_000));
  gleich(r, [false, false, false, false, true], "je Anschluss vier Versuche in fünfzehn Minuten");
  ok(!S.verkaufZuViel("203.0.113.8", "b@beispiel.example", t0) && S.verkaufZuViel("203.0.113.9", "b@beispiel.example", t0 + 30_000), "je Adresse ein Versuch in der Minute");
  ok(!S.verkaufZuViel("203.0.113.9", "b@beispiel.example", t0 + 61_000), "nach einer Minute wieder frei");
  S.verkaufBremsenLeeren();
  let zaehler = 0;
  for (let i = 0; i < 20; i++) if (!S.verkaufZuViel("203.0.113.10", `c${i}@beispiel.example`, t0 + i * 16 * 60_000)) zaehler++;
  gleich(zaehler, 12, "je Anschluss zwölf Versuche am Tag");
  S.verkaufBremsenLeeren();
}

// ── 7b PROBEBETRIEB: DIE WEICHE IN verkaufStarten (Werkbank statt Datenbank und Mail) ─────────────────────────────────
{
  type Ruf = { was: "angebot" | "anfrage" | "zaehlen" | "vorhanden"; weg?: string; grundAus?: string | null; leitung?: boolean };
  const einst = (extra: Record<string, unknown> = {}) => S.verkaufEinstellungAus(JSON.stringify({ an: true, buerginRegister: "L00000000000", ...extra }), "2026-11-12");
  let lauf = 0;
  // E-553 (Gegenprüfung): `vorhanden` = was die Suche nach Bestehendem zu dieser Adresse liefert (null = nichts; sonst ihre Antwort).
  async function starten(est: ReturnType<typeof einst>, o: { leitung?: boolean; usd?: number; land?: string; sprache?: string; heute?: number; vorhanden?: "mail" | "persoenlich" } = {}) {
    const rufe: Ruf[] = [];
    const werk: import("../server/lib/fiaon-global-verkauf").VerkaufWerk = {
      einstellung: () => est,
      heuteAngelegt: async () => { rufe.push({ was: "zaehlen" }); return o.heute ?? 0; },
      vorhanden: async () => {
        rufe.push({ was: "vorhanden" });
        if (o.vorhanden === "mail") return { status: 200, body: { ok: true, art: "mail", titel: "Link per Mail" } };
        if (o.vorhanden === "persoenlich") return { status: 200, body: { ok: true, art: "anfrage", weg: "abschluss", aus: true, grund: "angenommener Auftrag" } };
        return null;
      },
      angebot: async (_e, _est, k) => { rufe.push({ was: "angebot", leitung: k.leitung }); return { status: 200, body: { ok: true, art: "angebot", url: "/business/angebot/muster" } }; },
      anfrage: async (_e, weg, _est, k, grundAus) => { rufe.push({ was: "anfrage", weg, grundAus, leitung: k.leitung }); return { status: 200, body: { ok: true, art: "anfrage", weg, danke: "persönlicher Weg", messRef: "global-anfrage-0" } }; },
    };
    lauf++;
    S.verkaufBremsenLeeren();
    const koerper = { ...basis, sprache: o.sprache ?? "de", usd: o.usd ?? 150_000, land: o.land ?? "DE", email: `probe${lauf}@beispiel.example`, siegel: S.verkaufSiegel(Date.now() - S.SIEGEL_MIN_MS - 1_000) };
    const antwort = await S.verkaufStarten(koerper, { ip: `198.51.100.${lauf}`, userAgent: "pruefstand", ...(o.leitung === undefined ? {} : { leitung: o.leitung }) }, werk);
    return { antwort, rufe };
  }
  const K = V.VERKAUF_TEXTE.de.konfig;
  const probe = einst({ nurLeitung: true });

  { // Besucher im Probebetrieb → Anfrage über den persönlichen Weg, mit dem Schlusstext des Notschalters; Justin liest den Grund.
    const { antwort, rufe } = await starten(probe);
    gleich(rufe, [{ was: "vorhanden" }, { was: "anfrage", weg: "abschluss", grundAus: S.VERKAUF_GRUND_PROBE }], "Probebetrieb, Besucher: nach der Suche nach Bestehendem eine Anfrage — kein Angebot, kein Blick auf die Tagesgrenze");
    gleich([antwort.status, antwort.body.ok, antwort.body.art, antwort.body.aus, antwort.body.danke, antwort.body.titel], [200, true, "anfrage", true, K.fehler.aus, K.persoenlich.titel], "Probebetrieb, Besucher: derselbe freundliche Schluss wie beim Notschalter");
    ok(!/probe|leitung|freigegeben|chef/i.test(JSON.stringify(antwort.body)), "Probebetrieb, Besucher: die Antwort verrät nichts vom Probebetrieb");
  }
  { // derselbe Besucher mit leitung: false ausdrücklich
    const { rufe } = await starten(probe, { leitung: false });
    gleich(rufe.map((r) => r.was), ["vorhanden", "anfrage"], "Probebetrieb, leitung = false: Anfrage");
  }
  { // Leitung im Probebetrieb → Angebot
    const { antwort, rufe } = await starten(probe, { leitung: true });
    gleich(rufe, [{ was: "vorhanden" }, { was: "zaehlen" }, { was: "angebot", leitung: true }], "Probebetrieb, Leitung: das Angebot entsteht (nach der Suche und dem Blick auf die Tagesgrenze)");
    gleich([antwort.body.art, antwort.body.aus], ["angebot", undefined], "Probebetrieb, Leitung: Antwort ist das Angebot");
  }
  { // ohne den Schlüssel: alles wie bisher
    const ohne = einst();
    const besucher = await starten(ohne);
    gleich(besucher.rufe.map((r) => r.was), ["vorhanden", "zaehlen", "angebot"], "ohne „nurLeitung“, Besucher: Angebot wie bisher");
    const leitung = await starten(ohne, { leitung: true });
    gleich(leitung.rufe.map((r) => r.was), ["vorhanden", "zaehlen", "angebot"], "ohne „nurLeitung“, Leitung: Angebot wie bisher");
    const falsch = await starten(einst({ nurLeitung: "ja" }));
    gleich(falsch.rufe.map((r) => r.was), ["vorhanden", "zaehlen", "angebot"], "„nurLeitung“: \"ja\" ist kein Probebetrieb");
  }
  { // Notschalter geht vor — auch für die Leitung
    const aus = S.verkaufEinstellungAus(JSON.stringify({ an: false, buerginRegister: "L00000000000", nurLeitung: true }), "2026-11-12");
    const { antwort, rufe } = await starten(aus, { leitung: true });
    gleich(rufe, [{ was: "vorhanden" }, { was: "anfrage", weg: "abschluss", grundAus: "Schalter aus", leitung: true }], "Notschalter im Probebetrieb: auch die Leitung schickt eine Anfrage");
    gleich([antwort.body.aus, antwort.body.danke], [true, K.fehler.aus], "Notschalter: Schlusstext");
  }
  { // die persönlichen Wege bleiben, was sie sind (kein „aus“, kein Grund)
    const miami = await starten(probe, { usd: 1_000_000 });
    gleich(miami.rufe, [{ was: "anfrage", weg: "miami", grundAus: null }], "Probebetrieb, 1 Mio.: der Miami-Weg wie immer");
    gleich(miami.antwort.body.aus, undefined, "Miami-Weg: kein „aus“ in der Antwort");
    const at = await starten(probe, { land: "ANDERES", leitung: true });
    gleich(at.rufe, [{ was: "anfrage", weg: "vorhaben", grundAus: null, leitung: true }], "Probebetrieb, anderes Land: persönlicher Weg — auch für die Leitung");
  }
  { // Tagesgrenze und Deckel gelten weiter (für die Leitung im Probebetrieb und für alle ohne ihn)
    const voll = await starten(probe, { leitung: true, heute: 25 });
    gleich(voll.rufe, [{ was: "vorhanden" }, { was: "zaehlen" }, { was: "anfrage", weg: "abschluss", grundAus: "Tagesgrenze 25 erreicht", leitung: true }], "Tagesgrenze erreicht: Anfrage");
    const deckel = await starten(einst({ selbstMaxUsd: 250_000 }), { usd: 500_000 });
    gleich(deckel.rufe, [{ was: "vorhanden" }, { was: "anfrage", weg: "abschluss", grundAus: "Rahmen über dem Deckel des Selbstabschlusses" }], "Rahmen über dem Deckel: Anfrage, ohne Blick auf die Tagesgrenze");
  }
  { // E-553 (Gegenprüfung): Bestehendes zu dieser Adresse geht vor Grenze, Deckel, Probebetrieb und Notschalter — keine neue Anfrage.
    const ohne = einst();
    const grenze = await starten(ohne, { heute: 25, vorhanden: "mail" });
    gleich([grenze.rufe.map((r) => r.was), grenze.antwort.body.art], [["vorhanden"], "mail"], "E-553 Grenze erreicht + offenes Angebot/eingereichter Auftrag: Link bzw. Hinweis per Mail, keine neue Anfrage");
    const deckel = await starten(einst({ selbstMaxUsd: 250_000 }), { usd: 500_000, vorhanden: "mail" });
    gleich(deckel.rufe.map((r) => r.was), ["vorhanden"], "E-553 über dem Deckel + bestehender Auftrag: keine neue Anfrage mit „Deckel“ als Grund");
    const probeBesuch = await starten(probe, { vorhanden: "persoenlich" });
    gleich([probeBesuch.rufe.map((r) => r.was), probeBesuch.antwort.body.grund], [["vorhanden"], "angenommener Auftrag"], "E-553 Probebetrieb + angenommener/abgelehnter Auftrag: der Grund aus der Suche, nicht „Probebetrieb“");
    const aus = await starten(S.verkaufEinstellungAus(JSON.stringify({ an: false, buerginRegister: "L00000000000" }), "2026-11-12"), { vorhanden: "mail" });
    gleich(aus.rufe.map((r) => r.was), ["vorhanden"], "E-553 Notschalter + offenes Angebot: der Link zum bestehenden Angebot statt einer neuen Anfrage");
    const miami = await starten(ohne, { usd: 1_000_000, vorhanden: "mail" });
    gleich(miami.rufe.map((r) => r.was), ["anfrage"], "E-553 persönliche Wege (1 Mio.) suchen nicht — dort entsteht ohnehin kein Angebot");
  }
  { // englisch: derselbe Weg, englischer Schluss
    const { antwort } = await starten(probe, { sprache: "en" });
    gleich([antwort.body.danke, antwort.body.titel], [V.VERKAUF_TEXTE.en.konfig.fehler.aus, V.VERKAUF_TEXTE.en.konfig.persoenlich.titel], "Probebetrieb, englisch: Schlusstext englisch");
  }
  S.verkaufBremsenLeeren();
  // Die Route reicht die Leitung an BEIDE Stellen weiter: an die Sicht beim Laden und an das Absenden.
  const fs = await import("fs"); const pfad = await import("path");
  const route = fs.readFileSync(pfad.resolve(import.meta.dirname, "../server/routes/fiaon-global-verkauf.ts"), "utf8");
  ok(/verkaufSeitenSicht\(istLeitung\(req\)\)/.test(route) && /leitung: istLeitung\(req\)/.test(route), "Route: istLeitung(req) geht an verkaufSeitenSicht und an verkaufStarten");
  ok(/Cache-Control", "private, no-store"/.test(route), "Route: die Antworten stehen nie im Zwischenspeicher (sonst sähe ein Besucher die Sicht der Leitung)");
}

// ── 7c KLICK-KENNUNG DER ANZEIGE AM HONORARRECHNER (E-700, 01.01.2027) — Werkbank statt Datenbank ─────────────────────
// Befund: Der Rechner schickte „kampagne“ seit E-191 mit, verkaufStarten las das Feld nie. Jetzt reist es geprüft im Kontext
// mit, und verkaufZuordnungMerken hängt es an Angebot oder Anfrage. Hier ohne Datenbank: Das Speichern selbst ist vertauscht.
{
  const W = await import("../server/lib/fiaon-werbung");
  type Gesehen = { was: "vorhanden" | "angebot" | "anfrage"; kampagne: unknown };
  const einst = (extra: Record<string, unknown> = {}) => S.verkaufEinstellungAus(JSON.stringify({ an: true, buerginRegister: "L00000000000", ...extra }), "2026-11-12");
  let lauf = 0;
  async function starten(kampagne: unknown, o: { est?: ReturnType<typeof einst>; usd?: number; falle?: string; ohneFeld?: boolean } = {}) {
    const gesehen: Gesehen[] = [];
    const werk: import("../server/lib/fiaon-global-verkauf").VerkaufWerk = {
      einstellung: () => o.est ?? einst(),
      heuteAngelegt: async () => 0,
      vorhanden: async (_e, _est, k) => { gesehen.push({ was: "vorhanden", kampagne: k.kampagne }); return null; },
      angebot: async (_e, _est, k) => { gesehen.push({ was: "angebot", kampagne: k.kampagne }); return { status: 200, body: { ok: true, art: "angebot", url: "/business/angebot/muster" } }; },
      anfrage: async (_e, weg, _est, k) => { gesehen.push({ was: "anfrage", kampagne: k.kampagne }); return { status: 200, body: { ok: true, art: "anfrage", weg, danke: "persönlicher Weg", messRef: "global-anfrage-0" } }; },
    };
    lauf++;
    S.verkaufBremsenLeeren();
    const koerper: Record<string, unknown> = { ...basis, usd: o.usd ?? 150_000, email: `kennung${lauf}@beispiel.example`, siegel: S.verkaufSiegel(Date.now() - S.SIEGEL_MIN_MS - 1_000), ...(o.falle ? { falle: o.falle } : {}), ...(o.ohneFeld ? {} : { kampagne }) };
    const antwort = await S.verkaufStarten(koerper, { ip: `198.51.100.${100 + lauf}`, userAgent: "pruefstand" }, werk);
    return { antwort, gesehen };
  }
  // Was der Browser wirklich schickt (client/src/lib/werbung.ts, kampagne()): Kennungen, utm, Ankunftsseite — dazu fbclid und dessen Zeit.
  const ausBrowser = { gclid: "Cj0KCQiA-pruefstand", utm_source: "google", utm_medium: "cpc", utm_campaign: "us-llc-de", utm_term: "firma usa gründen", landing: "/business/start", fbclid: "IwAR0pruefstand", fbclid_zeit: "1798761600000" };
  const sauber = { gclid: "Cj0KCQiA-pruefstand", gbraid: null, wbraid: null, utm_source: "google", utm_medium: "cpc", utm_campaign: "us-llc-de", utm_term: "firma usa gründen", utm_content: null, landing: "/business/start" };
  gleich(W.kampagneLesen(ausBrowser), sauber, "E-700 Prüfregel des Gesprächs (kampagneLesen): nur die bekannten Felder — fbclid und seine Zeit gehören nicht dazu");

  { // Selbstabschluss: Suche und Angebot bekommen die geprüfte Kennung; die Seite bekommt sie nicht zurück.
    const { antwort, gesehen } = await starten(ausBrowser);
    gleich(gesehen, [{ was: "vorhanden", kampagne: sauber }, { was: "angebot", kampagne: sauber }], "E-700 Selbstabschluss: die Kennung reist geprüft zu Suche und Angebot");
    ok(antwort.body.art === "angebot" && !/Cj0KCQiA|utm_|us-llc-de|kampagne/.test(JSON.stringify(antwort)), "E-700 Selbstabschluss: die Antwort an die Seite trägt nichts von der Kennung");
  }
  { // persönliche Wege: 1 Mio. (Miami), Probebetrieb und Notschalter — jedes Mal an die Anfrage.
    const miami = await starten(ausBrowser, { usd: 1_000_000 });
    gleich(miami.gesehen, [{ was: "anfrage", kampagne: sauber }], "E-700 Miami-Weg: die Kennung reist zur Anfrage");
    const probe = await starten(ausBrowser, { est: einst({ nurLeitung: true }) });
    gleich(probe.gesehen.map((g) => [g.was, g.kampagne]), [["vorhanden", sauber], ["anfrage", sauber]], "E-700 Probebetrieb: die Kennung reist zur Anfrage");
    const aus = await starten(ausBrowser, { est: S.verkaufEinstellungAus(JSON.stringify({ an: false, buerginRegister: "L00000000000" }), "2026-11-12") });
    gleich(aus.gesehen.map((g) => [g.was, g.kampagne]), [["vorhanden", sauber], ["anfrage", sauber]], "E-700 Notschalter: die Kennung reist zur Anfrage");
  }
  { // nichts mitgeschickt oder nichts Brauchbares → null, der Start läuft wie immer.
    for (const [was, roh] of [["Feld fehlt", undefined], ["null", null], ["Text statt Objekt", "gclid=abc"], ["Zahl", 7], ["leeres Objekt", {}], ["nur die Ankunftsseite", { landing: "/business/start" }], ["nur fbclid (Meta)", { fbclid: "IwAR0pruefstand", fbclid_zeit: "1798761600000" }], ["nur leere Werte", { gclid: "  ", utm_source: "" }], ["unbekannte Felder", { msclkid: "abc", quelle: "x" }]] as const) {
      const r = await starten(roh, { ohneFeld: roh === undefined });
      gleich([r.antwort.body.art, r.gesehen.map((g) => g.kampagne)], ["angebot", [null, null]], `E-700 ohne Kennung (${was}): nichts zum Speichern, das Angebot entsteht wie bisher`);
    }
  }
  { // gekürzt und gesäubert wie beim Gespräch: 300 Zeichen je Kennung, 120 je Quelle, keine Steuer- und Sonderzeichen.
    const r = await starten({ gclid: "g".repeat(900), wbraid: " w<b>\"r'a\u0060i\u0000d ", utm_source: "s".repeat(400), utm_campaign: "c".repeat(400), landing: "/".repeat(900) });
    const k = r.gesehen[1]?.kampagne as Record<string, string | null> | null;
    gleich([k?.gclid?.length, k?.wbraid, k?.utm_source?.length, k?.utm_campaign?.length, k?.landing?.length, k?.gbraid], [300, "wbraid", 120, 200, 300, null], "E-700 Kürzung und Säuberung: dieselben Grenzen wie beim gebuchten Gespräch");
  }
  // Fängt nur die Zeilen dieses Abschnitts; was andere Bausteine nebenher melden (Datenbank im Prüfstand nicht da), geht unverändert durch.
  const fang = () => {
    const still = console.error; const laut: string[] = [];
    console.error = (...a: unknown[]) => { const z = a.map(String).join(" "); if (z.includes("[FIAON-VERKAUF] Klick-Kennung")) laut.push(z); else still(...a); };
    return { laut, ende: () => { console.error = still; } };
  };
  { // ein Feld, das sich nicht lesen lässt (kein Text draus zu machen): kein Abbruch, keine Kennung — die Prüfung startet.
    const { laut, ende } = fang();
    let r: Awaited<ReturnType<typeof starten>> | null = null;
    try { r = await starten({ gclid: { toString: 1, valueOf: 1 }, utm_source: "google" }); } finally { ende(); }
    gleich([r?.antwort.status, r?.antwort.body.art, r?.gesehen.map((g) => g.kampagne)], [200, "angebot", [null, null]], "E-700 unlesbares Feld: der Start bricht nicht ab, es wird nichts gespeichert");
    ok(laut.length === 1 && laut[0].includes("[FIAON-VERKAUF] Klick-Kennung nicht lesbar"), `E-700 unlesbares Feld: genau eine Zeile im Protokoll — ${JSON.stringify(laut)}`);
  }
  { // Honigtopf: freundliches Ja, keine Werkbank — also auch keine Kennung.
    const r = await starten(ausBrowser, { falle: "ich bin ein Roboter" });
    gleich([r.antwort.body.ok, r.gesehen.length], [true, 0], "E-700 Honigtopf: nichts geschieht, nichts wird gespeichert");
  }
  { // verkaufZuordnungMerken: ruft das Speichern mit Art, Bezug und Kennung; wartet nie; ein Fehler steht nur im Protokoll.
    const rufe: unknown[][] = [];
    const speichern = (async (...a: unknown[]) => { rufe.push(a); }) as typeof W.kampagneSpeichern;
    const k = { ip: "198.51.100.1", userAgent: "pruefstand", kampagne: sauber };
    S.verkaufZuordnungMerken("angebot", "FIAON-IA-PRUEF1", k, speichern);
    S.verkaufZuordnungMerken("anfrage", 4711, k, speichern);
    gleich(rufe, [["angebot", "FIAON-IA-PRUEF1", sauber], ["anfrage", 4711, sauber]], "E-700 Merken: Art „angebot“ mit der Angebotsnummer, Art „anfrage“ mit der Nummer der Anfrage, dazu die Kennung");
    rufe.length = 0;
    S.verkaufZuordnungMerken("angebot", "FIAON-IA-PRUEF1", { ip: "198.51.100.1", userAgent: "pruefstand" }, speichern);
    S.verkaufZuordnungMerken("angebot", "FIAON-IA-PRUEF1", { ip: "198.51.100.1", userAgent: "pruefstand", kampagne: null }, speichern);
    S.verkaufZuordnungMerken("angebot", "", k, speichern);
    S.verkaufZuordnungMerken("anfrage", null, k, speichern);
    gleich(rufe, [], "E-700 Merken: ohne Kennung oder ohne Bezug wird nichts gespeichert");
    // Das Speichern scheitert (Datenbank weg) oder hängt: Der Aufruf kehrt sofort zurück, nichts bleibt unbehandelt, eine Zeile je Fehler.
    const { laut, ende } = fang();
    let unbehandelt = 0; const zaehle = () => { unbehandelt++; }; process.on("unhandledRejection", zaehle);
    let geworfen = false;
    try {
      S.verkaufZuordnungMerken("angebot", "FIAON-IA-PRUEF2", k, (async () => { throw new Error("Datenbank nicht erreichbar"); }) as typeof W.kampagneSpeichern);
      S.verkaufZuordnungMerken("anfrage", 4712, k, (() => { throw new Error("wirft sofort"); }) as unknown as typeof W.kampagneSpeichern);
      S.verkaufZuordnungMerken("angebot", "FIAON-IA-PRUEF3", k, (() => new Promise<void>(() => { /* hängt für immer */ })) as typeof W.kampagneSpeichern);
    } catch { geworfen = true; }
    await new Promise((r) => setTimeout(r, 30));
    process.off("unhandledRejection", zaehle); ende();
    ok(!geworfen && unbehandelt === 0, `E-700 Merken: ein Fehler oder ein hängendes Speichern hält nichts auf (geworfen ${geworfen}, unbehandelt ${unbehandelt})`);
    ok(laut.length === 2 && laut.every((z) => z.includes("[FIAON-VERKAUF] Klick-Kennung zu")) && laut.some((z) => z.includes("angebot FIAON-IA-PRUEF2")) && laut.some((z) => z.includes("anfrage 4712")), `E-700 Merken: jeder Fehler steht mit Art und Bezug im Protokoll — ${JSON.stringify(laut)}`);
  }
  S.verkaufBremsenLeeren();
  // Quelltext: Gemerkt wird genau dort, wo Angebot und Anfrage entstehen — nach dem Anlegen, ohne await; Tabelle und Route bleiben, wie sie sind.
  const fs = await import("fs"); const pfad = await import("path");
  const lies = (d: string) => fs.readFileSync(pfad.resolve(import.meta.dirname, "..", d), "utf8");
  const nurCode = (x: string) => x.split("\n").filter((z) => !/^\s*(\/\/|\*|\/\*)/.test(z)).join("\n");
  const srv = nurCode(lies("server/lib/fiaon-global-verkauf.ts"));
  const angebot = srv.slice(srv.indexOf("async function verkaufAngebot("), srv.indexOf("function alsObjekt"));
  const anfrage = srv.slice(srv.indexOf("async function verkaufAnfrage("), srv.indexOf("const escape = "));
  ok(angebot.indexOf("if (!erg.ok) {") > 0 && angebot.indexOf('verkaufZuordnungMerken("angebot", erg.ref, kontext);') > angebot.indexOf("if (!erg.ok) {") && (angebot.match(/verkaufZuordnungMerken\(/g) ?? []).length === 1, "E-700 verkaufAngebot: merkt die Kennung am angelegten Angebot (nach der Fehlerweiche, genau einmal)");
  ok(anfrage.indexOf('verkaufZuordnungMerken("anfrage", erg.anfrageId, kontext);') > anfrage.indexOf("globalAnfrageAnnehmen({") && (anfrage.match(/verkaufZuordnungMerken\(/g) ?? []).length === 1, "E-700 verkaufAnfrage: merkt die Kennung an der angenommenen Anfrage (genau einmal)");
  ok(!/await\s+verkaufZuordnungMerken|await\s+kampagneSpeichern|await\s+speichern\(/.test(srv), "E-700: auf das Speichern wartet im Verkaufsmotor niemand");
  const start = srv.slice(srv.indexOf("export async function verkaufStarten"), srv.indexOf("async function verkaufVorhanden"));
  ok(/const mit: VerkaufKontext = \{ \.\.\.kontext, kampagne: verkaufKampagneLesen\(body\?\.kampagne\) \};/.test(start) && !/werk\.(vorhanden|angebot|anfrage)\([^\n]*\bkontext\b/.test(start), "E-700 verkaufStarten: Suche, Angebot und Anfrage bekommen den Kontext MIT der Kennung");
  ok(/verkaufStarten\(req\.body \|\| \{\}, /.test(lies("server/routes/fiaon-global-verkauf.ts")), "E-700 Route: der ganze Körper der Anfrage geht an verkaufStarten (das Feld „kampagne“ kommt an)");
  ok(/kampagne: kampagne\(\)/.test(lies("client/src/components/site/global/VerkaufKonfigurator.tsx")), "E-700 Rechner: schickt weiter, was kampagne() nach der Regel der Einwilligung hergibt — unverändert");
  const werbung = nurCode(lies("server/lib/fiaon-werbung.ts"));
  ok(/art: "termin" \| "anfrage" \| "angebot" \| "auftrag"/.test(werbung) && /art VARCHAR\(20\) NOT NULL,\s*\n\s*bezug VARCHAR\(80\) NOT NULL,/.test(werbung) && !/ALTER TABLE/.test(werbung), "E-700 Tabelle: die Art „angebot“ passt ohne Änderung am Schema (VARCHAR(20), keine Liste, kein ALTER)");
}

// ── 8 TEXTE ─────────────────────────────────────────────────────────────────
function sammle(wert: unknown, pfad: string, aus: [string, string][]) {
  if (typeof wert === "string") { if (wert.trim()) aus.push([pfad, wert]); return; }
  if (typeof wert === "function") { try { sammle((wert as (...a: string[]) => unknown)("2.799 €", "06.11.2026"), `${pfad}()`, aus); } catch { /* nicht aufrufbar */ } return; }
  if (Array.isArray(wert)) { wert.forEach((x, i) => sammle(x, `${pfad}[${i}]`, aus)); return; }
  if (wert && typeof wert === "object") for (const [k, v] of Object.entries(wert)) sammle(v, `${pfad}.${k}`, aus);
}
function gestalt(wert: unknown): unknown {
  if (Array.isArray(wert)) return wert.map(gestalt);
  if (typeof wert === "function") return "fn";
  if (wert && typeof wert === "object") return Object.fromEntries(Object.entries(wert).map(([k, v]) => [k, gestalt(v)]));
  return wert === null ? "null" : typeof wert;
}
{
  // Deutsch und Englisch sind gleich gebaut (bis auf den einen Satz zur Vertragssprache, den nur Englisch trägt).
  const de = gestalt(V.VERKAUF_TEXTE.de) as any; const en = gestalt(V.VERKAUF_TEXTE.en) as any;
  de.konfig.form.vertragssprache = "x"; en.konfig.form.vertragssprache = "x";
  gleich(de, en, "deutsche und englische Texte haben dieselbe Gestalt");
  ok(V.VERKAUF_TEXTE.de.konfig.form.vertragssprache === null && !!V.VERKAUF_TEXTE.en.konfig.form.vertragssprache, "Satz zur Vertragssprache nur auf Englisch");
  gleich(V.VERKAUF_TEXTE.de.produkt.bereiche.map((b) => b.nr), ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"], "acht Bereiche, römisch gezählt");
  // E-510 (13.11.2026) — vorher: „vier Schritte“ (gleich(…schritte.length, 4)). Nachher: die sechs Schritte des Sprachleitfadens
  // in Justins Reihenfolge; die Einzelheiten prüft Abschnitt 11.
  gleich(V.VERKAUF_TEXTE.de.ablauf.schritte.map((x) => x.titel), ["Gründung", "Unterlagen", "Konten", "Kreditkarten auf Wunsch", "Finanzierung", "Umschuldung und Aufstockung"], "sechs Schritte in Justins Reihenfolge");
}
const mailBeispiel = { anrede: "Herr" as const, vorname: "Max", nachname: "Mustermann", usd: 150_000, sprache: "de" as const };
const meldung = e0.ok ? (["abschluss", "miami", "bestand", "vorhaben", "ohne_kapital"] as const).map((x) => V.verkaufMeldungZeilen(e0.eingabe, x, KURS)) : [];
{
  const texte: [string, string][] = [];
  sammle(V.VERKAUF_TEXTE.de, "verkauf", texte);
  sammle(S.verkaufKundenMailTexte(mailBeispiel, "FIAON-IA-CMUSTER", "2026-11-19", false, KURS), "verkauf/mail", texte);
  sammle(S.verkaufKundenMailTexte({ ...mailBeispiel, anrede: "" }, "FIAON-IA-CMUSTER", "2026-11-19", true, KURS), "verkauf/mail-erneut", texte);
  // E-553: dieselben Mails mit Prüfvorbehalt (der neue Absatz und der Name des ersten Betrags).
  sammle(S.verkaufKundenMailTexte(mailBeispiel, "FIAON-IA-CMUSTER", "2026-11-19", false, KURS, true), "verkauf/mail-pruef", texte);
  sammle(S.verkaufKundenMailTexte({ ...mailBeispiel, anrede: "" }, "FIAON-IA-CMUSTER", "2026-11-19", true, KURS, true), "verkauf/mail-pruef-erneut", texte);
  let treffer = 0;
  for (const [pfad, text] of texte) {
    for (const t of wandPruefen(text, ["aufgabe_an_betreuer"])) {
      // „Garantie“ nur als Name der vertraglichen Geld-zurück-Garantie — nie „garantiert“ (wie bei Fassung C).
      if (/garant/i.test(t.treffer) && /Geld-zurück-Garantie/.test(text) && !/\bgarantier/i.test(text)) continue;
      treffer++; console.log(`WAND   ${pfad}: „${text.slice(0, 100)}“ → ${t.hinweis}`);
    }
    for (const r of GLOBAL_SCHAERFER) if (r.muster.test(text)) { treffer++; console.log(`E-188  ${pfad}: „${text.slice(0, 100)}“ → ${r.grund}`); }
    if (/\bPaket\w*\b/.test(text) && !/Keine Pakete/.test(text)) { treffer++; console.log(`PAKET  ${pfad}: „${text.slice(0, 100)}“`); }
    if (/Global (Struktur|Banking|Kapital|VIP)|2\.499|4\.999|6\.999|35\.999/.test(text)) { treffer++; console.log(`ALT    ${pfad}: „${text.slice(0, 100)}“`); }
    if (/\bFunding\b|Affiliate|\bgarantiert/i.test(text)) { treffer++; console.log(`WORT   ${pfad}: „${text.slice(0, 100)}“`); }
  }
  gleich(treffer, 0, `${texte.length} deutsche Texte: Wortwand`);
  ok(texte.length > 150, `deutsche Texte gesammelt (${texte.length})`);
}
{
  const texte: [string, string][] = [];
  sammle(V.VERKAUF_TEXTE.en, "verkauf", texte);
  sammle(S.verkaufKundenMailTexte({ ...mailBeispiel, sprache: "en" }, "FIAON-IA-CMUSTER", "2026-11-19", false, KURS), "verkauf/mail", texte);
  sammle(S.verkaufKundenMailTexte({ ...mailBeispiel, sprache: "en", anrede: "" }, "FIAON-IA-CMUSTER", "2026-11-19", true, KURS), "verkauf/mail-erneut", texte);
  sammle(S.verkaufKundenMailTexte({ ...mailBeispiel, sprache: "en" }, "FIAON-IA-CMUSTER", "2026-11-19", false, KURS, true), "verkauf/mail-pruef", texte);
  sammle(S.verkaufKundenMailTexte({ ...mailBeispiel, sprache: "en", anrede: "" }, "FIAON-IA-CMUSTER", "2026-11-19", true, KURS, true), "verkauf/mail-pruef-erneut", texte);
  let treffer = 0;
  for (const [pfad, text] of texte) {
    for (const t of globalWortPruefenEn(text)) { treffer++; console.log(`EN     ${pfad}: “${text.slice(0, 100)}” → ${t.hinweis}`); }
    if (/[äöüÄÖÜß]|\b(und|oder|nicht|mit|für|Ihre|Ihr)\b/.test(text)) { treffer++; console.log(`DEUTSCH ${pfad}: “${text.slice(0, 100)}”`); }
    if (/\bpackages?\b/i.test(text) && !/No packages/.test(text)) { treffer++; console.log(`PAKET  ${pfad}: “${text.slice(0, 100)}”`); }
    if (/\b(organiz|color|center\b|license\b|program\b)/i.test(text)) { treffer++; console.log(`US     ${pfad}: “${text.slice(0, 100)}”`); }
  }
  gleich(treffer, 0, `${texte.length} englische Texte: Wortregeln`);
}
{
  // Die Meldung an Justin: jeder Weg hat seinen Satz, Kontakt und Rahmen stehen drin; kein Kundentext.
  ok(meldung.length === 5 && meldung.every((z) => z.length >= 5 && z.some((x) => x.includes("max@beispiel.example")) && z.some((x) => x.includes("150.000 US-$"))), "Meldung an Justin: Kontakt und Rahmen in jedem Weg");
  ok(new Set(meldung.map((z) => z[0])).size === 5, "Meldung an Justin: jeder Weg mit eigenem ersten Satz");
  const mail = S.verkaufKundenMailTexte(mailBeispiel, "FIAON-IA-CMUSTER", "2026-11-19", false, KURS);
  ok(mail.absaetze[0] === "Sehr geehrter Herr Mustermann," && mail.daten.some((d) => d.wert.replace(/\s/g, " ") === "5.820 €") && mail.daten.some((d) => d.wert === "19.11.2026"), "Kundenmail: Anrede, Honorar, Gültigkeit");
  const mailEn = S.verkaufKundenMailTexte({ ...mailBeispiel, sprache: "en" }, "FIAON-IA-CMUSTER", "2026-11-19", false, KURS);
  ok(mailEn.absaetze[0] === "Dear Mr Mustermann," && mailEn.daten.some((d) => d.wert === "€5,820"), "Kundenmail englisch: Anrede, Honorar");
}
{
  // ── 8b E-553 (Justin 08.12.2026): Selbstabschluss mit Prüfvorbehalt — Mail, Honorarrechner und Meldung an Justin ──
  const KERN = "Mit unserer Auftragsbestätigung kommt Ihr Vertrag zustande. Vorher zahlen Sie nichts.";
  const KERN_EN = "Your agreement is concluded when we confirm your instruction. You pay nothing before then.";
  // Was vor Justins Annahme nie dastehen darf (Gegenprüfung E-540) — und die Angst-, Bank- und Preis-Wörter der Hausregeln.
  const NIE = /angenommen|ist geschlossen|Vertrag ist zustande gekommen|unverbindlich|keine Zusage|entscheidet|bis zu|Festpreis|B[üu]rg|\bBank\b|accepted|is concluded now|non-binding|up to|fixed price|guarant(or|ee\b)|decides/i;
  for (const sprache of ["de", "en"] as const) for (const erneut of [false, true]) {
    const mit = S.verkaufKundenMailTexte({ ...mailBeispiel, sprache }, "FIAON-IA-CMUSTER", "2026-11-19", erneut, KURS, true);
    const ohne = S.verkaufKundenMailTexte({ ...mailBeispiel, sprache }, "FIAON-IA-CMUSTER", "2026-11-19", erneut, KURS);
    const ohneAlt = S.verkaufKundenMailTexte({ ...mailBeispiel, sprache }, "FIAON-IA-CMUSTER", "2026-11-19", erneut, KURS, false);
    const tag = `${sprache}${erneut ? ", erneut" : ""}`;
    ok(mit.absaetze.some((a) => a.includes(sprache === "de" ? KERN : KERN_EN)), `E-553 Kundenmail mit Prüfvorbehalt (${tag}): der Kern „Auftragsbestätigung … vorher zahlen Sie nichts“`);
    ok(mit.daten[1].label === (sprache === "de" ? KC.KAPITAL_C_PRUEFUNG.seite.mitNeu : "On our confirmation") && mit.daten[1].wert === ohne.daten[1].wert, `E-553 Kundenmail mit Prüfvorbehalt (${tag}): erster Betrag heißt wie auf der Angebotsseite, Betrag gleich`);
    ok(!mit.daten.some((d) => /Mit Ihrem Auftrag|With your order/.test(d.label)), `E-553 Kundenmail mit Prüfvorbehalt (${tag}): kein „Mit Ihrem Auftrag“ neben „vorher zahlen Sie nichts“`);
    ok(![mit.betreff, mit.preheader, mit.titel, ...mit.absaetze, ...mit.daten.map((d) => d.label), mit.knopf, mit.fussnote].some((x) => NIE.test(x)), `E-553 Kundenmail mit Prüfvorbehalt (${tag}): kein „angenommen/geschlossen“, kein Angst-, Bank- oder Preiswort`);
    gleich(JSON.stringify(ohne), JSON.stringify(ohneAlt), `E-553 Kundenmail ohne Prüfvorbehalt (${tag}): Vorgabe = ohne`);
    ok(!ohne.absaetze.some((a) => a.includes(sprache === "de" ? KERN : KERN_EN)) && ohne.daten[1].label === (sprache === "de" ? "Mit Ihrem Auftrag" : "With your order"), `E-553 Kundenmail ohne Prüfvorbehalt (${tag}): wortgleich wie bisher (ältere Angebote von Hand)`);
  }
  for (const sp of ["de", "en"] as const) {
    const K = V.VERKAUF_TEXTE[sp].konfig;
    ok(K.leadB.includes(sp === "de" ? KERN : KERN_EN), `E-553 Honorarrechner (${sp}): leadB sagt, wann der Vertrag zustande kommt — mit „vorher zahlen Sie nichts“`);
    // Gegenprüfung: „vorher zahlen Sie nichts“ nur, weil leadA den ersten Betrag nicht mehr „mit Ihrem Auftrag“ nennt (sondern „mit Vertragsschluss“).
    ok(!NIE.test(K.leadB) && !/mit Ihrem Auftrag|ab Ihrem Auftrag/i.test(K.leadA) && (sp === "en" || K.leadA.includes("mit Vertragsschluss")), `E-553 Honorarrechner (${sp}): leadB ohne „angenommen“, leadA ohne „mit Ihrem Auftrag“ daneben`);
    ok(!/unterzeichnen können Sie online|you may sign online/.test(K.leadB) && /unterzeichnen können Sie online|you may sign online/.test(K.persoenlich.leadB), `E-553 Honorarrechner (${sp}): nur der Selbstabschluss-Satz geändert, der persönliche Weg unverändert`);
  }
  // Meldung an Justin: mit Prüfvorbehalt sagt sie, dass der Kunde nach der Unterschrift auf die Annahme wartet — Frist und Klickweg.
  if (e0.ok) {
    const a = { ref: "FIAON-IA-CMUSTER", link: "https://www.fiaon.com/x", gueltigBis: "2026-11-19" };
    const mit = S.verkaufMeldungTexte(e0.eingabe, "abschluss", KURS, { ...a, pruef: true });
    ok(/wartet auf deine Annahme/.test(mit.text) && mit.text.includes(`binnen ${KC.KAPITAL_C_BINDUNG_TAGE} Tagen`) && mit.text.includes("Chefbüro › Global-Aufträge › Individualangebote") && mit.text.includes("„Auftrag annehmen“"), "E-553 Meldung an Justin: wartet auf deine Annahme, binnen 7 Tagen, Chefbüro › Global-Aufträge › Individualangebote › „Auftrag annehmen“");
    ok(/NOCH NICHT geschlossen/.test(mit.text) && /Auftragsbestätigung und Rechnung automatisch/.test(mit.text) && /verfällt/.test(mit.text) && /Nach deiner Annahme: Rechnung/.test(mit.text) && !/Mit dem Auftrag \d/.test(mit.text), "E-553 Meldung an Justin: kein Vertrag vor der Annahme, danach Bestätigung und Rechnung, sonst Verfall");
    ok(mit.titel.includes("(Prüfvorbehalt)") && mit.text.includes("Selbstabschluss mit Prüfvorbehalt"), "E-553 Meldung an Justin: Titel und Weg-Zeile nennen den Prüfvorbehalt");
    const probe = S.verkaufMeldungTexte(e0.eingabe, "abschluss", KURS, { ...a, pruef: true }, "HINWEIS: aus einem Chefbüro-Browser abgeschickt — vermutlich ein Probelauf.");
    ok(probe.text.includes("vermutlich ein Probelauf") && /wartet auf deine Annahme/.test(probe.text), "E-553 Meldung an Justin: der Probelauf-Hinweis bleibt");
    const ohne = S.verkaufMeldungTexte(e0.eingabe, "abschluss", KURS, { ...a, pruef: false });
    // Gegenprüfung: vorher nur „PRÜFVORBEHALT“ in Großbuchstaben gesucht — die Weg-Zeile „… gilt erst mit deiner Annahme“ rutschte durch.
    ok(!/Prüfvorbehalt|deiner Annahme/i.test(ohne.text + ohne.titel) && /Mit dem Auftrag/.test(ohne.text) && ohne.text.includes("Selbstabschluss — das Angebot ist angelegt, die Unterschrift ist frei."), "E-553 Meldung an Justin ohne Prüfvorbehalt: kein Wort vom Prüfvorbehalt, die alte Weg-Zeile");
    ok(mit.text.includes(`binnen ${KC.KAPITAL_C_BINDUNG_TAGE} Tagen ab der Unterschrift`) && mit.text.includes("„Kapital-Auftrag … prüfen“"), "E-553 Meldung an Justin: die sieben Tage laufen ab der Unterschrift, das Datum steht in der Prüf-Aufgabe");
    gleich([V.verkaufMeldungZeilen(e0.eingabe, "abschluss", KURS)[0], V.verkaufMeldungZeilen(e0.eingabe, "abschluss", KURS, true)[0]], ["Selbstabschluss — das Angebot ist angelegt, die Unterschrift ist frei.", "Selbstabschluss mit Prüfvorbehalt — das Angebot ist angelegt, die Unterschrift ist frei; der Vertrag gilt erst mit deiner Annahme."], "E-553 Weg-Zeile: mit Schalter der Prüfvorbehalt, ohne der Satz von vorher");
    const anfrage = S.verkaufMeldungTexte(e0.eingabe, "abschluss", KURS, null, S.VERKAUF_GRUND_PROBE);
    ok(anfrage.text.includes("Selbstabschluss war nicht möglich") && !anfrage.text.includes("das Angebot ist angelegt") && !/wartet auf deine Annahme/.test(anfrage.text), "E-553 Meldung an Justin (Anfrage statt Angebot): der Grund ersetzt die Zeile „Angebot angelegt“");
  }
  // ── 8c E-553 (Gegenprüfung): öffentliche Sätze, Suche nach Bestehendem, Aufgabe an Justin, Stundenlauf ──
  {
    const fs8 = await import("fs"); const pf8 = await import("path");
    const q8 = (d: string) => fs8.readFileSync(pf8.resolve(import.meta.dirname, "..", d), "utf8");
    const ohneK = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, " ").split("\n").filter((z) => !/^\s*\/\//.test(z)).map((z) => z.replace(/\s\/\/\s.*$/, "")).join("\n");
    // Solange der Honorarrechner jedes Angebot mit Prüfvorbehalt anlegt, kommt der Vertrag erst mit der Auftragsbestätigung zustande
    // (Ziffer 4 Absatz 5, Ziffer 6, Ziffer 9 Absatz 1 der Prüf-Fassung). Kein öffentlicher Global-Text nennt dann „mit/ab Ihrem Auftrag“
    // als Zeitpunkt für Honorar oder Garantiefrist (§ 5 Abs. 2 Nr. 7 UWG) — es heißt „mit/ab Vertragsschluss“ (Leitfaden, Nachtrag 08.12.2026).
    const oeffentlich = [
      "shared/fiaon-global-saetze.ts", "shared/fiaon-global-verkauf.ts", "client/src/i18n/global.ts", "client/src/components/site/GlobalNav.tsx",
      "client/src/i18n/plattform-konzept.ts", "client/src/i18n/preise.ts", "client/src/pages/fiaon-home.tsx", "shared/fiaon-serioes-seite.ts",
      "shared/fiaon-seo-seiten.ts", "shared/fiaon-seo-fragen.ts", "server/lib/fiaon-seiten-seo.ts", "server/lib/fiaon-llms.ts",
      ...fs8.readdirSync(pf8.resolve(import.meta.dirname, "../shared/fiaon-global-seiten"), { recursive: true }).map(String).filter((f) => f.endsWith(".ts")).map((f) => `shared/fiaon-global-seiten/${f}`),
    ];
    if (V.verkaufAngebotParameter(V.VERKAUF_RAHMEN.startUsd, est).pruefVorbehalt === true) {
      const fund = oeffentlich.flatMap((d) => ohneK(q8(d)).split("\n").filter((z) => /\b(mit|ab) Ihrem Auftrag\b/i.test(z)).map((z) => `${d}: ${z.trim().slice(0, 90)}`));
      if (fund.length) console.log(fund.join("\n"));
      gleich(fund.length, 0, `E-553 Prüfvorbehalt an: kein öffentlicher Global-Text nennt „mit/ab Ihrem Auftrag“ als Zeitpunkt (${oeffentlich.length} Dateien)`);
      const S7 = (await import("../shared/fiaon-global-saetze")) as any;
      ok(JSON.stringify(S7).includes("binnen acht Wochen ab Vertragsschluss"), "E-553 Geld-zurück-Frist: „binnen acht Wochen ab Vertragsschluss“ (stimmt für beide Vertragsfassungen)");
    }
    gleich(V.VERKAUF_TEXTE.de.vertrag.punkte.find((x) => x.nr === "6")?.text.startsWith("Das Honorar mit Vertragsschluss"), true, "E-553 Überblick Ziffer 6: „mit Vertragsschluss“ — kein Widerspruch mehr zu Ziffer 9 auf derselben Seite");
    const srv = ohneK(q8("server/lib/fiaon-global-verkauf.ts"));
    const vorh = srv.slice(srv.indexOf("async function verkaufVorhanden"), srv.indexOf("async function verkaufAngebot("));
    ok(/status = 'eingereicht'/.test(vorh) && /status = 'offen'/.test(vorh) && /status = 'angenommen'/.test(vorh) && /fiaon_global_auftraege/.test(vorh) && /status = 'zurueckgezogen'/.test(vorh), "E-553 Suche nach Bestehendem: kennt eingereicht, offen, angenommen, Global-Akte und abgelehnt/verfallen");
    ok(!/status = 'angenommen'|status = 'zurueckgezogen'|status = 'eingereicht'/.test(srv.slice(srv.indexOf("async function verkaufAngebot("), srv.indexOf("function alsObjekt"))), "E-553 verkaufAngebot legt nur noch an — die Suche läuft vorher (verkaufVorhanden)");
    const start = srv.slice(srv.indexOf("export async function verkaufStarten"), srv.indexOf("async function verkaufVorhanden"));
    ok(start.indexOf("werk.vorhanden(") > 0 && start.indexOf("werk.vorhanden(") < start.indexOf("verkaufSperrGrund(") && start.indexOf("werk.vorhanden(") < start.indexOf("werk.heuteAngelegt("), "E-553 verkaufStarten: die Suche nach Bestehendem läuft vor Sperrgrund, Deckel und Tagesgrenze");
    const melden = srv.slice(srv.indexOf("async function verkaufMelden"));
    ok(/if \(angebot && !angebot\.pruef\)/.test(melden) && melden.indexOf("if (angebot && !angebot.pruef)") < melden.indexOf("verkauf-neu"), "E-553 Meldung mit Prüfvorbehalt: nur die Mail, keine Aufgabe „verkauf-neu“ (handeln erst bei „Kapital-Auftrag … prüfen“)");
    const lauf = ohneK(q8("server/lib/fiaon-global-angebot-kapital-c.ts"));
    const pl = lauf.slice(lauf.indexOf("export async function kapitalCPruefLauf"), lauf.indexOf("for (const r of zeilen)", lauf.indexOf("export async function kapitalCPruefLauf")));
    ok(/'pruefung'->>'bindungBis'\) NULLS FIRST, id/.test(pl) && /LIMIT 50/.test(pl), "E-553 Stundenlauf: die 50 dringendsten eingereichten zuerst (Ende der Bindung), nicht die kleinsten ids");
  }
}

// ── 9 „IHR VERTRAG IM ÜBERBLICK“ UND SUCHMASCHINEN-KOPF ─────────────────────
// Bis 12.11.2026 stand hier der öffentliche Mustervertrag im Wortlaut. Der Wortlaut steht nur noch im persönlichen Angebot;
// öffentlich zeigt /business/mustervertrag den AUFBAU des Vertrags. Geprüft wird: Der Überblick folgt den Ziffern des Vertrags
// (damit er nie etwas anderes behauptet als der Vertrag), er gibt sich nicht als Wortlaut aus, und der Server gibt den Vertrag
// nicht mehr öffentlich aus.
const fsP = await import("fs"); const pfadP = await import("path");
const quelle = (datei: string) => fsP.readFileSync(pfadP.resolve(import.meta.dirname, "..", datei), "utf8");
/** Quelltext ohne Kommentare — für Proben, die nur gelten, was im Browser ankommt. */
const ohneKommentar = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, " ").split("\n").filter((z) => !/^\s*\/\//.test(z)).join("\n");
const musterDaten = (() => {
  const par = KC.kapitalCNeuesAngebotParameter(V.verkaufAngebotParameter(V.VERKAUF_RAHMEN.startUsd, est));
  const k = KC.kapitalCKundePruefen({ art: "privat", anrede: "Herr", vorname: "Max", nachname: "Mustermann", geburtsdatum: "1980-01-15", strasse: "Musterweg 1", plz: "12345", ort: "Musterstadt", land: "DE", email: "max@beispiel.example", telefon: "+49 170 1234567" }, { ohneAusweis: true });
  if (!k.ok) throw new Error(`Musterkunde: ${k.error}`);
  return { ref: "FIAON-IA-CMUSTER", fassung: KC.KAPITAL_C_FASSUNG, kunde: k.kunde, parameter: par, gueltigBis: "2026-11-19",
    buergin: { name: "Muster Partner LLC", bundesstaat: "Florida", anschrift: "1 Example Way, Miami, FL 33100, USA", registernummer: "L00000000000", vertreter: "Erika Muster", funktion: "Manager" } };
})();
{
  const ziffern = KC.kapitalCZiffern(musterDaten);
  gleich(ziffern.map((z) => z.nr), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], "Vertrag der Fassung C: vierzehn Ziffern");
  for (const sp of ["de", "en"] as const) {
    const T = V.VERKAUF_TEXTE[sp].vertrag;
    const nummern = T.punkte.filter((x) => x.nr !== "A").flatMap((x) => x.nr.split(/\D+/).filter(Boolean).map(Number));
    gleich(nummern, ziffern.map((z) => z.nr), `Überblick (${sp}): jede Ziffer des Vertrags kommt genau einmal vor`);
    gleich(T.punkte[T.punkte.length - 1].nr, "A", `Überblick (${sp}): am Ende die Anlage`);
    ok(T.punkte.every((x) => x.titel.trim() && x.text.trim().length >= 30), `Überblick (${sp}): jeder Punkt hat Titel und Satz`);
  }
  // Deutsch: Die Titel sind die des Vertrags (Ziffer 4 und 5 stehen als ein Punkt unter dem Titel der Ziffer 4).
  for (const x of V.VERKAUF_TEXTE.de.vertrag.punkte) {
    if (x.nr === "A") { ok(KC.kapitalCVertragInhalt(musterDaten).some((i) => i.marke === "A" && i.titel.endsWith(x.titel)), `Überblick: Titel der Anlage wie im Vertrag („${x.titel}“)`); continue; }
    const erste = Number(x.nr.split(/\D+/)[0]);
    gleich(x.titel, ziffern.find((z) => z.nr === erste)?.titel, `Überblick: Titel von Ziffer ${x.nr} wie im Vertrag`);
  }
  const de = V.VERKAUF_TEXTE.de.vertrag; const en = V.VERKAUF_TEXTE.en.vertrag;
  // E-510 — vorher: „bevor Sie unterschreiben“ und “personal offer”. Nachher (Leitfaden 3.2 und 4.1): ein Wort je Sache —
  // „unterzeichnen“; das eigene Papier heißt englisch “proposal”.
  ok(/nicht im Wortlaut/.test(de.lead) && /auf Ihrer Prüfungsseite/.test(de.lead) && /bevor Sie unterzeichnen/.test(de.lead), "Überblick: der Lead sagt, dass dies nicht der Wortlaut ist und wo der vollständige Vertrag steht");
  ok(/not word for word/.test(en.lead) && /assessment page/.test(en.lead) && /before you sign/.test(en.lead) && /in German/.test(en.lead), "Überblick englisch: dasselbe, dazu die Vertragssprache");
  ok(/Wort für Wort/.test(de.vollText) && /lesen Sie ihn ganz/.test(de.vollText) && /word for word/.test(en.vollText) && /in full/.test(en.vollText), "Überblick: der Hinweis auf den vollständigen Vertrag im Angebot (beide Sprachen)");
  // Der Vertrag selbst wird nirgends öffentlich ausgegeben: keine Route, kein Baustein, kein Abruf auf der Seite.
  ok(!("verkaufMustervertragHtml" in S) && !("MUSTER_KONDITIONEN" in S), "Server: kein Baustein mehr, der den Vertrag mit Musterdaten öffentlich baut");
  const route = ohneKommentar(quelle("server/routes/fiaon-global-verkauf.ts"));
  ok(!/mustervertrag|VorschauHtml|kapitalC/i.test(route), "Route: gibt keinen Vertragstext öffentlich aus");
  const seite = ohneKommentar(quelle("client/src/pages/site/global-recht.tsx"));
  const ueberblick = seite.slice(seite.indexOf("export function GlobalMustervertragSeite"));
  ok(ueberblick.length > 500 && !/fetch\(|dangerouslySetInnerHTML|\/api\//.test(ueberblick) && /VERKAUF_TEXTE\[s\]\.vertrag/.test(ueberblick), "Seite: der Überblick lädt keinen Vertrag nach — er zeigt nur VERKAUF_TEXTE.vertrag");
  // Die Links nennen die Seite beim Namen (kein „Mustervertrag“ mehr, der einen Wortlaut verspräche).
  const { GLOBAL_FUSS_WOERTER, GLOBAL_WOERTER } = await import("../client/src/i18n/global");
  gleich([GLOBAL_FUSS_WOERTER.de.recht.find((r) => r.pfad === "/business/mustervertrag")?.text, GLOBAL_FUSS_WOERTER.en.recht.find((r) => r.pfad === "/en/business/mustervertrag")?.text], [de.linkName, en.linkName], "Fußzeile: der Link heißt wie die Seite (beide Sprachen)");
  // E-510 — vorher: die Vertrauensleiste aus dem Wörterbuch (GLOBAL_WOERTER.*.vertrauensleiste). Nachher: das Vertrauens-Band
  // aus den festen Sätzen (vier Tatsachen mit Verweis, Leitfaden 6.1) — sichtbarer Text und Text des Verweises.
  const band = (["de", "en"] as const).flatMap((sp) => SZ.vertrauensBand(sp).flatMap((z) => [z.text, z.verweisText ?? ""]));
  const oeffentlich = [JSON.stringify(V.VERKAUF_TEXTE), JSON.stringify(GLOBAL_WOERTER.de.fragen), JSON.stringify(GLOBAL_WOERTER.en.fragen), JSON.stringify(band), JSON.stringify(GLOBAL_FUSS_WOERTER)].join(" ");
  // (Die Adresse /business/mustervertrag bleibt, damit alte Links ankommen — gemeint ist das Wort im Text.)
  ok(!/(?<!\/business\/)Mustervertrag|model contract|sample contract/i.test(oeffentlich), "Startseite, Fragen, Fußzeile: kein „Mustervertrag“ mehr im Text");
}
{
  const { SEO_SEITEN } = await import("../shared/fiaon-seo-seiten");
  const start = (SEO_SEITEN as Record<string, any>)["/"];
  ok(!!start, "SEO: Eintrag „/“ da");
  gleich([start.titel, start.beschreibung], [V.VERKAUF_TEXTE.de.seo.titel, V.VERKAUF_TEXTE.de.seo.beschreibung], "SEO „/“ deutsch = Kopf der Seite");
  gleich([start.en.titel, start.en.beschreibung], [V.VERKAUF_TEXTE.en.seo.titel, V.VERKAUF_TEXTE.en.seo.beschreibung], "SEO „/en“ = Kopf der Seite");
  const alles = JSON.stringify(start);
  ok(!/2\.499|4\.999|6\.999|35\.999|2,499|4,999|6,999|35,999|Global (Struktur|Banking|Kapital|VIP|Structure|Capital)/.test(alles), "SEO „/“: kein alter Preis, kein Paketname");
  ok(alles.includes("2.799 €") && alles.includes("€2,799") && alles.includes("699 €") && alles.includes("€699"), "SEO „/“: der eine Preis und die Jahresbetreuung aus der einen Quelle");
  ok(start.titel.length <= 60 && start.en.titel.length <= 60 && start.beschreibung.length >= 110 && start.beschreibung.length <= 155 && start.en.beschreibung.length >= 110 && start.en.beschreibung.length <= 155, "SEO „/“: Längen von Titel und Beschreibung");
  const konfig = (SEO_SEITEN as Record<string, any>)["/business/start"];
  ok(konfig && !/Paket|package/i.test(JSON.stringify(konfig)), "SEO „/business/start“: ohne Paket");
  // Der Kopf verspricht nichts, was im persönlichen Weg (Notschalter, Probebetrieb) nicht stimmt.
  ok(!/öffnet sich|ohne Wartezeit|no waiting|offer opens/i.test(JSON.stringify([start, konfig])), "SEO „/“ und „/business/start“: kein „öffnet sich sofort“, kein „ohne Wartezeit“ (gilt nicht für jeden Besucher)");
  // E-542 (Hero „Die Überfahrt“): Vorab-HTML und Seite sagen dasselbe — H1 = kleiner erster Teil (Suchwort) + die zwei Zeilen,
  // Einleitung = Unterzeile des Heros. (Bis E-542 stand der Spiegel nur als Kommentar in shared/fiaon-seo-seiten.ts.)
  for (const sp of ["de", "en"] as const) {
    const e = sp === "de" ? start : start.en, b = V.VERKAUF_TEXTE[sp].buehne;
    gleich([e?.h1, e?.lead], [`${b.h1a}. ${b.h1b} ${b.h1c}`, b.lead], `SEO „${sp === "de" ? "/" : "/en"}“: H1 und Einleitung = Überschrift und Unterzeile des Heros`);
  }
  const ueber = (SEO_SEITEN as Record<string, any>)["/business/mustervertrag"];
  const vt = V.VERKAUF_TEXTE;
  gleich([ueber?.titel, ueber?.beschreibung, ueber?.h1, ueber?.lead], [vt.de.vertrag.seo.titel, vt.de.vertrag.seo.beschreibung, `${vt.de.vertrag.h1a} ${vt.de.vertrag.h1b}`, vt.de.vertrag.lead], "SEO „/business/mustervertrag“ deutsch = Kopf der Seite");
  gleich([ueber?.en?.titel, ueber?.en?.beschreibung, ueber?.en?.h1, ueber?.en?.lead], [vt.en.vertrag.seo.titel, vt.en.vertrag.seo.beschreibung, `${vt.en.vertrag.h1a} ${vt.en.vertrag.h1b}`, vt.en.vertrag.lead], "SEO „/en/business/mustervertrag“ = Kopf der Seite");
  ok(/noindex/.test(String(ueber?.robots)) && ueber.titel.length <= 60 && ueber.en.titel.length <= 60 && [ueber.beschreibung, ueber.en.beschreibung].every((x: string) => x.length >= 110 && x.length <= 155), "SEO „/business/mustervertrag“: noindex, Längen von Titel und Beschreibung");
}

// ── 10 LEITPLANKE: „BÜRGSCHAFT“ STEHT NICHT AUF ÖFFENTLICHEN SEITEN ─────────
// Regel der Firma (30.10.2026, gilt weiter): Die Bürgschaft der US-Partnergesellschaft wird öffentlich nicht beworben. Sie steht
// nur dort, wo sie Vertragsinhalt ist — im persönlichen Angebot hinter dem privaten Link (/business/angebot/<Link>, Vertrag der
// Fassung C mit allen Hinweisen). Diese Wand liest jede öffentliche Fläche des Verkaufsmotors. Auf den übrigen Unterseiten
// (Wissens-Artikel erklären das Wort allgemein) hält scripts/pruef-global-seiten.ts die Wand Satz für Satz.
{
  const WAND = /b(ü|ue)rg|guarantor|surety|guaranty/i;
  // Der Hinweis zum Registerstand gehört zur Bürgschaft — und „Partnergesellschaft“ steht im Verkaufsmotor nur im Vertrag.
  const REGISTER = /inaktiv|inactive|als aktiv geführt|listed as active/i;
  const PARTNERGES = /Partnergesellschaft|partner company/i;
  const funde: string[] = [];
  const lies = (wert: unknown, ort: string, streng = false) => {
    const texte: [string, string][] = [];
    sammle(wert, ort, texte);
    for (const [pfad, text] of texte) {
      const m = text.match(WAND) ?? text.match(REGISTER) ?? (streng ? text.match(PARTNERGES) : null);
      if (m) funde.push(`${pfad}: „${m[0]}“ in „${text.slice(Math.max(0, (m.index ?? 0) - 50), (m.index ?? 0) + 60).replace(/\s+/g, " ")}“`);
    }
    return texte.length;
  };
  let n = 0;
  // 1 Jeder Satz von Startseite, Konfigurator, Karte, Überblick — deutsch und englisch, ganz.
  n += lies(V.VERKAUF_TEXTE.de, "verkauf/de", true);
  n += lies(V.VERKAUF_TEXTE.en, "verkauf/en", true);
  // 2 Die Sätze des einen Produkts auf den Unterseiten (Karte „Ein Produkt“, Preis, Erfolgshonorar).
  const { EIN_PRODUKT } = await import("../shared/fiaon-global-seiten/ein-produkt");
  n += lies(EIN_PRODUKT, "ein-produkt", true);
  // 3 Die Fragen der Startseite — sichtbar (Wörterbuch) und als Markup für Suchmaschinen.
  const { GLOBAL_WOERTER, GLOBAL_FUSS_WOERTER } = await import("../client/src/i18n/global");
  const { SEO_SEITEN, seoFragen } = await import("../shared/fiaon-seo-seiten");
  n += lies([GLOBAL_WOERTER.de.fragen, GLOBAL_WOERTER.en.fragen], "startseite/fragen", true);
  n += lies([seoFragen("/"), seoFragen("/en"), seoFragen("/business/privatpersonen"), seoFragen("/en/business/private-individuals")], "startseite/faq-markup", true);
  // E-510 — vorher: mindestens zehn Fragen im FAQ-Markup (die Startseite trug vierzehn). Nachher: die Startseite trägt die neun
  // Fragen des Leitfadens (8.5); acht davon sind reine Zeichenketten und stehen im Markup — die Honorar-Frage setzt ihre Beträge
  // aus der Preisquelle ein (kein Betrag wird getippt) und steht deshalb sichtbar auf der Seite, aber nicht im Markup.
  ok(seoFragen("/").length >= 8 && seoFragen("/en").length >= 8, `Fragen der Startseite gelesen (${seoFragen("/").length} deutsch, ${seoFragen("/en").length} englisch)`);
  // 4 Kopf der Startseite, des Konfigurators und des Überblicks in der SEO-Tabelle.
  for (const pfad of ["/", "/business/start", "/business/mustervertrag", "/business/privatpersonen"]) n += lies((SEO_SEITEN as Record<string, unknown>)[pfad], `seo${pfad}`, true);
  // 5 Fußzeile und Menü.
  const { GLOBAL_MENUE } = await import("../shared/fiaon-global-menue");
  n += lies([GLOBAL_FUSS_WOERTER, GLOBAL_MENUE], "fuss-und-menue", true);
  // 6 Die Mail an den Kunden VOR dem Öffnen des Angebots (mit dem Link) — alle vier Fassungen.
  for (const sprache of ["de", "en"] as const) for (const erneut of [false, true]) n += lies(S.verkaufKundenMailTexte({ ...mailBeispiel, sprache }, "FIAON-IA-CMUSTER", "2026-11-19", erneut, KURS), `mail/${sprache}${erneut ? "/erneut" : ""}`, true);
  // 7 Die Antwort an die Seite (GET /api/fiaon/global/verkauf) — für Besucher und Leitung, mit und ohne Probebetrieb.
  const mitBuergin = S.verkaufEinstellungAus(JSON.stringify({ an: true, buerginRegister: "L00000000000", buerginAktiv: true, buerginStandAm: "2026-11-11", nurLeitung: true }), "2026-11-12");
  for (const leitung of [false, true]) n += lies(JSON.stringify(S.verkaufSeitenSicht(leitung, mitBuergin)), `sicht/${leitung ? "leitung" : "besucher"}`, true);
  gleich(funde, [], `Leitplanke: ${n} öffentliche Texte des Verkaufsmotors ohne „Bürgschaft“, Registerstand und Partnergesellschaft`);
  ok(n > 600, `Leitplanke: genug Texte gelesen (${n})`);

  // 8 Was Suchmaschinen und Assistenten wirklich bekommen: Vorab-HTML mit Datenblock (JSON-LD) und /llms.txt.
  await import("../server/lib/fiaon-global-seo");
  const { seitenHtml } = await import("../server/lib/fiaon-seiten-seo");
  const { llmsTxt } = await import("../server/lib/fiaon-llms");
  for (const pfad of ["/", "/en", "/business/start", "/en/business/start", "/business/mustervertrag", "/en/business/mustervertrag", "/business/privatpersonen", "/en/business/private-individuals", "/business/kosten", "/en/business/costs", "/business/ablauf"]) {
    const html = (seitenHtml(pfad) ?? "").replace(/<style[\s\S]*?<\/style>/g, " ");
    ok(html.length > 2000, `${pfad}: Vorab-HTML da`);
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((x) => x[1]).join(" ");
    ok(ld.length > 200, `${pfad}: Datenblock (JSON-LD) da`);
    const m = html.match(WAND) ?? html.match(REGISTER);
    ok(!m, `${pfad}: Vorab-HTML oder Datenblock nennt „${m?.[0]}“ bei „…${m ? html.slice(Math.max(0, m.index! - 80), m.index! + 40).replace(/\s+/g, " ") : ""}…“`);
  }
  const llmsGlobal = llmsTxt().split("## FIAON Bonität")[0];
  const lm = llmsGlobal.match(WAND) ?? llmsGlobal.match(REGISTER) ?? llmsGlobal.match(PARTNERGES);
  ok(llmsGlobal.length > 800 && !lm, `/llms.txt (FIAON Global): „${lm?.[0]}“ bei „…${lm ? llmsGlobal.slice(Math.max(0, lm.index! - 80), lm.index! + 40).replace(/\s+/g, " ") : ""}…“`);
  ok(llmsGlobal.includes(V.VERKAUF_TEXTE.de.produkt.preisFein) && llmsGlobal.includes(V.VERKAUF_TEXTE.de.produkt.bereiche[6].zeile), "/llms.txt: Preiszeile und Kapital-Zeile kommen aus VERKAUF_TEXTE (eine Quelle)");

  // 9 Der Quelltext, der im Browser ankommt: kein fest getippter Satz, kein Feld, keine Klasse mit dem Wort.
  for (const datei of ["client/src/components/site/global/VerkaufKonfigurator.tsx", "client/src/components/site/global/VerkaufProdukt.tsx", "client/src/lib/verkauf.ts",
    "client/src/pages/site/global-konfigurator.tsx", "client/src/pages/site/business.tsx", "client/src/pages/site/global-recht.tsx", "client/src/pages/site/global-seite.tsx",
    "client/src/components/site/GlobalNav.tsx", "client/src/components/site/GlobalFuss.tsx",
    // E-542 Bau-3 (03.12.2026): die Auftakte der Unterseiten — jeder Gegenstand, seine Wörter, Platte und Team-Leiste.
    ...((function auftaktDateien(dir: string): string[] {
      return fsP.readdirSync(pfadP.resolve(import.meta.dirname, "..", dir), { withFileTypes: true })
        .flatMap((e) => (e.isDirectory() ? auftaktDateien(`${dir}/${e.name}`) : /\.tsx?$/.test(e.name) ? [`${dir}/${e.name}`] : []));
    })("client/src/components/site/global/auftakt")),
    ...["buehne", "urkunden", "wege", "menschen", "plan"].map((t) => `client/src/i18n/global-auftakt-${t}.ts`),
    "client/src/components/site/global-seite/BlickPlatte.tsx", "client/src/components/site/global-seite/TeamLeiste.tsx"]) {
    const m = ohneKommentar(quelle(datei)).match(WAND);
    ok(!m, `${datei}: „${m?.[0]}“ im Quelltext (ohne Kommentare)`);
  }
  const css = quelle("client/src/styles/global-verkauf.css").replace(/\/\*[\s\S]*?\*\//g, " ");
  ok(!WAND.test(css), `global-verkauf.css: Klasse mit „${css.match(WAND)?.[0]}“`);

  // 10 Im Vertrag selbst steht sie unverändert — die Wand gilt den öffentlichen Seiten, nicht dem Angebot.
  const z5 = KC.kapitalCZiffern(musterDaten).find((z) => z.nr === 5);
  // E-574/E-584: im Honorarrechner mit dem Satz „mit der Annahme“ (Bedingung bleibt genannt) statt „derzeit als inaktiv geführt“.
  ok(z5?.titel === "Bürgschaft der US-Partnergesellschaft" && JSON.stringify(z5).includes(BUERGIN_MIT_ANNAHME) && JSON.stringify(z5).includes("als aktiv geführt wird"), "Vertrag der Fassung C: Ziffer 5 mit Bürgschaft und Registerstand (E-574 „mit der Annahme“) steht im Angebot");
  // Der Konfigurator zeigt statt der alten Frage zur Bürgschaft die Frage nach dem Angebot — dessen Antwort führt zum vollständigen Vertrag.
  // E-510 — vorher: „bevor Sie unterschreiben“. Nachher: „bevor Sie unterzeichnen“ (ein Wort je Sache, Leitfaden 3.2).
  ok(/vollständigen Vertrag/.test(V.VERKAUF_TEXTE.de.konfig.angebotFrage.antwort) && /bevor Sie unterzeichnen/.test(V.VERKAUF_TEXTE.de.konfig.angebotFrage.antwort) && /complete agreement/.test(V.VERKAUF_TEXTE.en.konfig.angebotFrage.antwort) && /before you sign/.test(V.VERKAUF_TEXTE.en.konfig.angebotFrage.antwort), "Honorarrechner: „Was steht in meinem Angebot?“ — die Antwort nennt den vollständigen Vertrag vor der Unterschrift");
}

// ── 11 LEITFADEN: DER KANZLEI-TON AUF STARTSEITE UND HONORARRECHNER (E-510, 13.11.2026) ─────────────────────────────
// Sprachleitfaden FIAON Global (verbindliche Endfassung vom 13.11.2026). Geprüft wird hier, was Startseite und Honorarrechner
// gemeinsam halten müssen; die Wörter selbst liest scripts/pruef-global-leitfaden.ts.
{
  const { GLOBAL_WOERTER, GLOBAL_FUSS_WOERTER, GLOBAL_BUEHNE_WOERTER } = await import("../client/src/i18n/global");
  const { EIN_PRODUKT } = await import("../shared/fiaon-global-seiten/ein-produkt");
  const { SEO_SEITEN } = await import("../shared/fiaon-seo-seiten");
  const alle = (wert: unknown): string[] => { const aus: [string, string][] = []; sammle(wert, "x", aus); return aus.map((x) => x[1]); };
  const woerter = (text: string) => text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

  for (const sp of ["de", "en"] as const) {
    const T = V.VERKAUF_TEXTE[sp]; const W = GLOBAL_WOERTER[sp]; const Bt = SZ.SAETZE_BETRAEGE[sp];

    // 11.1 Die sechs Schritte: aus der einen Quelle, in Justins Reihenfolge, jeder Satz mit seiner Bedingung im selben Text.
    const sechs = SZ.sechsSchritte(sp).schritte;
    gleich(sechs.map((x) => x.nr), [1, 2, 3, 4, 5, 6], `sechs Schritte (${sp}): nummeriert 1 bis 6`);
    gleich(T.ablauf.schritte.map((x) => [x.nr, x.titel]), sechs.map((x) => [String(x.nr), x.titel]), `sechs Schritte (${sp}): Titel und Nummern der Seite = feste Sätze`);
    ok(T.ablauf.schritte.every((x, i) => x.text.includes(sechs[i].satz) && x.text.includes(sechs[i].bedingung)), `sechs Schritte (${sp}): jeder Satz steht mit seiner Bedingung im selben Text`);
    ok(sechs.every((x) => x.satz && x.bedingung && x.ihrTeil && x.ihrErgebnis && x.entscheidet), `sechs Schritte (${sp}): jeder Schritt hat Satz, „Gut zu wissen“ (bedingung), Ihr Teil, Ihr Ergebnis und „Ihre Wahl“ (entscheidet)`);
    gleich(`${T.ablauf.h2a} ${T.ablauf.h2b}`, SZ.SCHRITTE_KOPF[sp].h2, `sechs Schritte (${sp}): Überschrift aus den festen Sätzen`);
    ok(sechs.filter((x) => x.ausbleiben).map((x) => x.nr).join() === "5", `sechs Schritte (${sp}): der Satz „wenn die Finanzierung ausbleibt“ steht bei Schritt 5 und nur dort`);
    // Solange es den Prüfschritt im Selbstabschluss nicht gibt (V1), heißt Schritt 5 nur „Finanzierung“ — ohne „Prüfung“ / “due diligence”.
    ok(!SZ.SAETZE_VORBEHALTE.V1 && !/Prüfung|Due Diligence/i.test(JSON.stringify([sechs[4].titel, sechs[4].satz, T.ablauf.schritte[4], T.produkt.bereiche[6], T.buehne, T.blick]).replace(/Prüfung starten|auf Ihrer Prüfungsseite/g, "")), `Schritt 5 (${sp}): die Fassung „heute“ — kein „nach positiver Prüfung“`);
    ok(!SZ.SAETZE_VORBEHALTE.V3 && !SZ.SAETZE_VORBEHALTE.V4, "Vorbehalte V3 und V4 stehen auf „nein“ (Erklär-Satz S16 und Lang-Form der Garantie sind nicht eingebaut)");
    gleich(GLOBAL_BUEHNE_WOERTER[sp].bogenEtappenKurz, [...SZ.kurzwoerter(sp, "DE", 4)], `Kurzwörter der vier Plätze (${sp}): aus den festen Sätzen — ohne das alte Bildwort`);

    // 11.2 EIN Name je Handlung: die Haupt-Handlung heißt überall gleich, die zweite auch; kein Betrag in einem Knopf.
    const haupt = SZ.handlung("angebot", sp); const zweite = SZ.handlung("gespraech", sp);
    gleich([T.karteLand.AT.knopf, T.buehne.knopf, T.produkt.knopf, T.konfig.weiter, T.konfig.form.absenden, T.konfig.persoenlich.absenden, T.karte.knopf, T.karteLand.CH.knopf, T.leiste.zusammenstellen("2.799 €"), GLOBAL_FUSS_WOERTER[sp].beauftragen],
      Array(10).fill(haupt), `Haupt-Handlung (${sp}): auf jedem Knopf „${haupt}“ — Bühne, Urkunde, Honorarblatt, Formular (beide Betriebsarten), Karte, Leiste, Fuß`);
    gleich([T.buehne.knopfGespraech, W.knopfGespraech, GLOBAL_FUSS_WOERTER[sp].gespraech], Array(3).fill(zweite), `Zweite Handlung (${sp}): überall „${zweite}“`);
    ok(!/\d/.test(T.leiste.zusammenstellen("2.799 €")), `Leiste am Handy (${sp}): kein Betrag im Knopf`);
    const alt = sp === "de" ? /Angebot anfordern|Ihr(?:em|es)? (?:persönliche[ns]? )?Angebot|Angebot zusammenstellen|selbst zusammen|Mein Angebot öffnen|Erst sprechen|Jetzt beauftragen|Weiter zu Ihren Angaben/ : /Request your proposal|personal proposal|Build your offer|Put it together|Open my offer|Talk first|Order now|Prepare your proposal|Continue to your details/;
    const flaeche = [...alle(T), ...alle(W), ...alle(GLOBAL_FUSS_WOERTER[sp])];
    ok(!flaeche.some((x) => alt.test(x)), `Handlungen (${sp}): kein alter Name mehr („${flaeche.find((x) => alt.test(x))?.slice(0, 60) ?? ""}“)`);

    // 11.3 Beträge: jeder aus der Preisquelle; „mindestens“ statt „ab“; das Honorar nie nur mit dem ersten Betrag.
    gleich([Bt.honorarAuftrag, Bt.fastTrack, Bt.jahresbetreuung, Bt.erfolgMin], [V.verkaufEur(V.VERKAUF_PREISE.gruendungCents, sp), V.verkaufEur(V.VERKAUF_PREISE.fastTrackCents, sp), V.verkaufEur(V.VERKAUF_PREISE.jahresCents, sp), V.verkaufEur(KC.KAPITAL_C_STAFFEL.mindestCents, sp)], `Beträge der festen Sätze (${sp}) = Preisquelle und Mindestbetrag der Staffel`);
    const dreiZeilen = [T.blick.punkte[1].antwort, W.fragen[1].a, SZ.satz("S12", sp), EIN_PRODUKT[sp].preisSatz];
    ok(dreiZeilen.every((x) => x.includes(Bt.honorarAuftrag) && x.includes(Bt.erfolgMin) && x.includes(Bt.jahresbetreuung)), `Honorar in drei Zeilen (${sp}): Blick-Kasten, Honorar-Frage, S12 und die Unterseiten nennen alle drei Beträge`);
    ok([T.buehne.honorarZeile, T.produkt.preisFein, T.karte.fein, T.karteLand.CH.fein].every((x) => x.includes(Bt.erfolgMin) && /mindestens|at least/.test(x)), `Erfolgshonorar (${sp}): an der Zahl der Bühne, an der Urkunde und auf der Karte mit seinem Mindestbetrag — „mindestens“`);
    const euro = /\d{1,3}(?:[.,]\d{3})*\s?€|€\s?\d{1,3}(?:[.,]\d{3})*/g;
    // „2.799 €“ ist zugleich der Platzhalter, mit dem sammle() Sätze mit einer Lücke füllt (etwa den Satz zum Fast-Track).
    const erlaubt = new Set([Bt.honorarAuftrag, Bt.fastTrack, Bt.jahresbetreuung, Bt.erfolgMin, "2.799 €"].map((x) => x.replace(/\s/g, "")));
    // Der Platzhalter „1 € = … US-$“ im Kurs-Satz ist kein Honorar.
    const fremd = [...alle({ ...T, vertrag: null }), ...alle(W), ...alle(EIN_PRODUKT[sp])].flatMap((x) => (x.replace(/1\s€\s=|€1\s=/g, "").match(euro) ?? []).map((m) => m.replace(/\s/g, ""))).filter((m) => !erlaubt.has(m));
    gleich(fremd, [], `Euro-Beträge (${sp}): auf Startseite, Honorarrechner, Fragen und in den Sätzen der Unterseiten steht kein Betrag außerhalb der Preisquelle`);
    const abBetrag = sp === "de" ? /\b(?:schon\s+)?ab\s+\d[\d.]*\s?€|\bnur\s+\d[\d.]*\s?€/i : /\bfrom\s+(?:just\s+)?€\s?\d|\bonly\s+€\s?\d/i;
    ok(![...alle(T), ...alle(W), ...alle(EIN_PRODUKT[sp])].some((x) => abBetrag.test(x)), `Honorar (${sp}): nie „ab“ oder „nur“ vor einem Betrag`);

    // 11.4 Der Kapitalrahmen steht nie ohne S9 („Ihren Kapitalrahmen wählen Sie selbst“, E-542) und den Miami-Satz im selben Text.
    const mitSpanne = [...alle(T), ...alle(W), ...alle(EIN_PRODUKT[sp])].filter((x) => x.includes(Bt.rahmen) && x !== Bt.rahmen);
    ok(mitSpanne.length >= 4 && mitSpanne.every((x) => x.includes(SZ.satz("S9", sp)) && x.includes(SZ.weitererSatz("MIAMI", sp))), `Kapitalrahmen (${sp}): ${mitSpanne.length} Texte mit der Spanne — jeder mit S9 und dem Miami-Satz`);
    ok(T.buehne.kapitalSatz.includes(SZ.satz("S9", sp)) && T.buehne.kapitalSatz.includes(SZ.weitererSatz("MIAMI", sp)), `Kapitalrahmen im Kasten „Auf einen Blick“ (${sp}): S9 und Miami-Satz`);
    ok(T.konfig.rahmenInstitut === `${SZ.satz("S9", sp)} ${SZ.satz("S1", sp)}` && T.konfig.rahmenHinweis === SZ.weitererSatz("MIAMI", sp), `Am Regler (${sp}): S9, S1 und der Miami-Satz`);
    ok(![...alle(T), ...alle(W)].some((x) => /und mehr|and more/.test(x)), `Kapitalrahmen (${sp}): nie „und mehr“ (nach oben offen)`);

    // 11.5 Zwei Betriebsarten: Der Satz nach dem Absenden verspricht „öffnet sich“ nur dort, wo es für diesen Besucher stimmt.
    const oeffnet = sp === "de" ? /öffnet sich/ : /\bopens\b/;
    ok(oeffnet.test(T.konfig.leadB) && oeffnet.test(T.konfig.form.sub), `Betriebsart Selbstabschluss (${sp}): leadB und der Satz am Formular sagen, dass sich das Angebot öffnet`);
    const geteilt = [T.konfig.leadA, T.konfig.persoenlich.leadB, T.konfig.persoenlich.sub, T.konfig.persoenlich.titel, T.konfig.fehler.aus, T.konfig.weiter, T.konfig.form.titel, ...alle(T.konfig.wege), ...alle(T.buehne), ...alle(T.produkt), ...alle(T.karte), ...alle(T.karteLand), ...alle(T.seo), ...alle(T.blick), T.vertrag.weiter];
    ok(!geteilt.some((x) => oeffnet.test(x)), `Betriebsart persönlich und geteilte Flächen (${sp}): kein Satz verspricht, dass sich das Angebot öffnet`);
    ok(/E-Mail|email/.test(T.konfig.persoenlich.leadB) && /E-Mail|email/.test(T.konfig.fehler.aus), `Betriebsart persönlich (${sp}): das Angebot kommt per E-Mail`);
    ok(T.konfig.form.register.includes("FIAON LTD") && T.konfig.form.register.includes("17318250"), `Am Absende-Knopf (${sp}): Vertragspartner mit Registernummer`);
    ok(T.konfig.blatt.finanzierung === SZ.satz("S5-C", sp) && T.konfig.blatt.garantie === SZ.GELD_ZURUECK[sp].kurzMitNamen && T.konfig.blatt.endpreise === SZ.weitererSatz("HONORAR-SCHLUSS", sp), `Honorarblatt (${sp}): S5-C, Geld-zurück in der Kurz-Form mit Namen, Schluss-Zeile`);

    // 11.6 Die 30-Sekunden-Probe (Fassung A, Zeile „heute“): vier Antworten im Kasten direkt unter der Bühne.
    gleich(T.blick.punkte.length, 4, `30-Sekunden-Probe (${sp}): vier Fragen`);
    const [was, kostet, selbst, ausbleibt] = T.blick.punkte.map((x) => x.antwort);
    // E-542 (01.12.2026): selbstbewusst und wahr — die Wahl des Klienten und unser Tun statt „X entscheidet“; die Erstattung
    // bleibt öffentlich, aber nur mit ihrer Grenze (Konten und Karten).
    ok(sp === "de" ? /Bundesstaat/.test(was) && /gründen/.test(was) && /Reisepass/.test(selbst) && /stellen Sie selbst/.test(selbst) && /acht Wochen ab Vertragsschluss/.test(ausbleibt) && /Ziffer 4/.test(ausbleibt) && /Konten und Karten/.test(ausbleibt)
      : /choose the state/.test(was) && /form your US company/.test(was) && /passport/.test(selbst) && /yourself/.test(selbst) && /eight weeks of your engagement/.test(ausbleibt) && /clause 4/.test(ausbleibt) && /accounts and cards/.test(ausbleibt),
      `30-Sekunden-Probe (${sp}): was geschieht (Wahl des Bundesstaats, Gründung) · was ich selbst tue · Erstattung (Frist mit Beginn, Ziffer 4, Grenze Konten/Karten)`);
    ok(!/entscheidet|Entscheidung des|rests? with|decides|lender’s decision/.test([was, selbst, ausbleibt].join(" ")), `30-Sekunden-Probe (${sp}): kein Satz, dass ein Dritter entscheidet`);
    ok(kostet.includes(Bt.honorarAuftrag), `30-Sekunden-Probe (${sp}): was es kostet — und wann`);
    ok(woerter(T.buehne.lead) <= (sp === "de" ? 40 : 45), `Bühne (${sp}): Einleitung höchstens ${sp === "de" ? 40 : 45} Wörter (ist ${woerter(T.buehne.lead)})`);

    // 11.7 Die neun Fragen (Leitfaden 8.5) mit ihren festen Sätzen.
    // Neun Fragen des Leitfadens (8.5) und die Kapital-Frage (Justin, 19.09.2026: überall nennen — wortgleich aus GLOBAL_KAPITAL_FREI).
    gleich(W.fragen.length, 10, `Fragen der Startseite (${sp}): neun und die Kapital-Frage`);
    ok(W.fragen.every((x) => woerter(x.f) <= 12 && woerter(x.a) <= (sp === "de" ? 60 : 70)), `Fragen (${sp}): Frage höchstens zwölf Wörter, Antwort höchstens ${sp === "de" ? 60 : 70} (längste: ${Math.max(...W.fragen.map((x) => woerter(x.a)))})`);
    const s6 = SZ.satz("S6", sp).split(/(?<=\.)\s+/)[0]; const s10 = SZ.satz("S10", sp).split(/(?<=\.)\s+/);
    ok(W.fragen[7].a.startsWith(s6) && W.fragen[5].a.includes(SZ.satz("S11", sp)) && W.fragen[8].a.includes(SZ.weitererSatz("MIAMI", sp))
      && W.fragen[6].a.includes(s10[0].replace(/\.$/, "")) && W.fragen[4].a.includes(SZ.beleg("fuerWenNicht", sp).split(/(?<=\.)\s+/)[1]),
      `Fragen (${sp}): S6, S10, S11, der Miami-Satz und „für wen es nicht passt“ stehen wortgleich mit den festen Sätzen`);
    ok(W.fragen[2].a.startsWith(SZ.satz("S9", sp)) && (sp === "de" ? /Wir bereiten jeden Antrag vollständig vor/ : /We prepare every application in full/).test(W.fragen[2].a) && /auf Ihrer Prüfungsseite|assessment page/.test(W.fragen[2].a)
      && !/^(Nein|No)\b/.test(W.fragen[2].a) && !/entscheidet|rests? with|decides/.test(W.fragen[2].a),
      `Frage „Wie begleitet FIAON die Finanzierung?“ (${sp}): S9, vollständig vorbereitete Anträge, Verweis auf die Prüfungsseite — kein „Nein“, kein „X entscheidet“`);
    ok((sp === "de" ? /acht Wochen ab Vertragsschluss/ : /eight weeks of your engagement/).test(W.fragen[3].a) && (sp === "de" ? /Ziffer 4/ : /clause 4/).test(W.fragen[3].a), `Frage „wenn die Finanzierung ausbleibt“ (${sp}): Frist mit Beginn und Ziffer 4`);
    ok(!W.fragen.some((x) => /Werktag|business day|rund zwei Wochen|around two weeks/.test(x.a)), `Fragen (${sp}): keine Dauer auf der Startseite`);

    // 11.8 Kopf für Suchmaschinen und Schluss-Satz: eine Fassung an zwei Stellen.
    gleich([W.metaTitel, W.metaBeschreibung], [T.seo.titel, T.seo.beschreibung], `Wörterbuch (${sp}): Titel und Beschreibung der Startseite = VERKAUF_TEXTE.seo`);
    ok(T.seo.titel.length <= 60 && T.seo.beschreibung.length <= 155 && T.vertrag.seo.titel.length <= 60 && T.vertrag.seo.beschreibung.length <= 155, `Kopf (${sp}): Titel höchstens 60, Beschreibung höchstens 155 Zeichen`);
    ok(!/Bürg|garantier|Garantie|guarantee|Umschuldung|refinanc|bis zu|up to|\d+\s?%|Kanzlei|law firm/i.test(JSON.stringify([T.seo, T.buehne.h1a, T.buehne.h1b, T.buehne.h1c])), `Kopf (${sp}): Titel, Beschreibung und H1 ohne die Wörter aus Leitfaden 9.1 Nr. 5`);
    // E-542 (Justin: „erst überzeugen, dann Preis“): Im Hero steht kein Betrag — weder in der Überschrift noch in der Unterzeile.
    ok(![T.buehne.h1a, T.buehne.h1b, T.buehne.h1c, T.buehne.lead].some((x) => /€|\d/.test(x)), `Hero (${sp}): kein Betrag und keine Zahl in Überschrift und Unterzeile`);
    gleich(`${W.schlussA}${W.schlussB}`, SZ.weitererSatz("SCHLUSS", sp), `Schluss-Satz (${sp}): aus den festen Sätzen`);
    ok(/gründen|Form your US company/.test(T.buehne.h1a), `H1 (${sp}): trägt das Suchwort sichtbar`);

    // 11.9 „Geld zurück nach Ziffer 4“ (E-542; vorher „Wenn die Finanzierung ausbleibt“): Name als Überschrift, Kurz-Form mit Fristbeginn, drei Zeilen, Ziffer 4.
    const G = T.garantie; const s7 = SZ.satz("S7", sp).split(/(?<=\.)\s+/);
    ok(G.auge === SZ.GELD_ZURUECK[sp].auge && G.h2 === `${SZ.GELD_ZURUECK[sp].name}.` && G.text.startsWith(s7[0]) && G.fein === s7[1] && G.mittel.length === 3 && G.mittel.join("|") === SZ.GELD_ZURUECK[sp].mittel.join("|"),
      `Garantie-Abschnitt (${sp}): Augenzeile, Name, Kurz-Form mit Fristbeginn, Mittel-Form, Ziffer 4 — alles aus den festen Sätzen`);

    // 11.10 Die Karte „Ein Mandat“ der Unterseiten: eigene Fassung für Österreich und die Schweiz (Leitfaden 5.12).
    const at = alle(T.karteLand.AT).join(" \n "); const ch = alle(T.karteLand.CH).join(" \n ");
    ok(!/Konto|Konten|Karte|Finanzierung|Kapitalrahmen|Geld-zurück|Unternehmensberat|account|card|financing|funding|money-back|consultan/i.test(at) && !/\d\s?€|€\s?\d/.test(at) && !T.karteLand.AT.mitBetrag && !T.karteLand.AT.zumGespraech,
      `Karte Österreich (${sp}): kein Konto, keine Karte, keine Finanzierung, kein Betrag, nicht „Unternehmensberatung“ — der Knopf führt in die Prüfung (E-679)`);
    ok(at.includes(SZ.satz("S17", sp)) && T.karteLand.AT.fein === SZ.weitererSatz("HONORAR-AT", sp), `Karte Österreich (${sp}): S17 und der Honorar-Satz ohne Betrag`);
    ok(!/Konto|Konten|Kreditkarte|Karte|account|card/i.test(ch) && T.karteLand.CH.mitBetrag && ch.includes(SZ.satz("S1", sp)), `Karte Schweiz (${sp}): ohne Konto und Karten, mit S1 (auf dem Weg zur Finanzierung)`);
    gleich([V.verkaufKarte(sp, sp === "de" ? "/business/aus-oesterreich" : "/en/business/from-austria") === T.karteLand.AT, V.verkaufKarte(sp, sp === "de" ? "/business/aus-der-schweiz" : "/en/business/from-switzerland") === T.karteLand.CH, V.verkaufKarte(sp, "/business/kosten") === T.karte, V.verkaufKarte(sp) === T.karte], [true, true, true, true], `Karte (${sp}): die Länderseiten bekommen ihre Fassung, alle anderen die allgemeine`);
    ok(alle(T.karte).join(" ").includes(SZ.satz("S9", sp)) && /vollständig vorbereitete Anträge|fully prepared applications/.test(alle(T.karte).join(" "))
      && !/entscheidet|rests? with|decides/.test(alle(T.karte).join(" ")),
      `Karte allgemein (${sp}): Konto, Karte und Finanzierung nur mit „vollständig vorbereitet“ und S9 — kein „X entscheidet“`);

    // 11.11 Rollen: der Rollen-Satz statt „auf Ihr Mandat“; Recht und Steuern nie als Leistung von FIAON.
    ok(T.partnerSatz === SZ.weitererSatz("ROLLEN", sp) && EIN_PRODUKT[sp].partner === SZ.weitererSatz("ROLLEN", sp) && GLOBAL_FUSS_WOERTER[sp].keineBank === SZ.satz("S8", sp) && GLOBAL_FUSS_WOERTER[sp].keineBankAT === SZ.satz("S8", sp, "AT"), `Rollen (${sp}): Rollen-Satz und S8 (Österreich: S8-AT) aus den festen Sätzen`);
    ok(![...alle(T), ...alle(W), ...alle(GLOBAL_FUSS_WOERTER[sp]), ...alle(EIN_PRODUKT[sp])].some((x) => /auf Ihr Mandat|im eigenen Mandat|Rechtsberatung|Steuerberatung|under your engagement|under their own mandate|legal advice|tax advice/.test(x)), `Rollen (${sp}): kein „auf Ihr Mandat“, keine „Rechtsberatung“ oder „Steuerberatung“ als Leistung`);
    gleich(T.rolle.punkte.length, 4, `„Was FIAON ist — und was nicht“ (${sp}): vier Abgrenzungen`);
    // E-542 (Nachtrag, 02.12.2026): „Ihre Finanzierung“ endet mit der Entscheidung des Klienten (Vertrag Ziffer 4 Absatz 1) statt mit S9, das
    // auf der Seite schon mehrfach steht; „Ihre Steuern“ sagt zuerst, was im ersten Jahr enthalten ist (Ziffer 2), dann S10.
    ok(T.rolle.punkte[1].text.startsWith(SZ.satz("S8", sp).split(/(?<=\.)\s+/)[1]) && (sp === "de" ? /entscheidet Ihre Gesellschaft allein\.$/ : /Your company alone decides on any financing offer\.$/).test(T.rolle.punkte[1].text)
      && T.rolle.punkte[2].text.endsWith(SZ.satz("S10", sp)) && (sp === "de" ? /erste jährliche US-Meldung ist im ersten Jahr enthalten/ : /first annual US filing is included in the first year/).test(T.rolle.punkte[2].text)
      && T.rolle.punkte[3].text === SZ.weitererSatz("ROLLEN", sp), `„Was FIAON für Sie tut“ (${sp}): die Sätze kommen aus den festen Sätzen; Finanzierung endet mit der Wahl des Klienten, Steuern nennen die enthaltene US-Meldung`);
    // Der Vorab-Text für Suchmaschinen (shared/fiaon-seo-seiten.ts, START_WORT) trägt Sätze der Startseite ein zweites Mal, weil er die
    // Verkaufsdatei nicht einbinden darf. Bis 02.12.2026 prüfte das niemand: Ein geänderter Satz blieb dort still im alten Wortlaut stehen.
    const korpus = ((sp === "de" ? SEO_SEITEN["/"] : SEO_SEITEN["/"]?.en)?.abschnitte ?? []) as { h2: string; text: string; punkte?: string[] }[];
    const abschnittMit = (h2: string): string[] => korpus.find((x) => x.h2.replace(/\.$/, "") === h2.replace(/\.$/, ""))?.punkte ?? [];
    gleich(abschnittMit(T.blick.titel), T.blick.punkte.map((x) => `${x.frage} ${x.antwort}`), `Vorab-Text (${sp}): „Auf einen Blick“ wortgleich mit der Seite`);
    gleich(abschnittMit(`${T.produkt.h2a} ${T.produkt.h2b}`), T.produkt.bereiche.map((x) => `${x.titel}: ${x.zeile}`), `Vorab-Text (${sp}): die acht Bereiche wortgleich mit der Seite`);
    gleich(abschnittMit(T.rolle.h2), T.rolle.punkte.map((x) => `${x.titel}: ${x.text}`), `Vorab-Text (${sp}): „Was FIAON für Sie tut“ wortgleich mit der Seite`);
  }
  // 11.12 Die Seite zeigt, was die Texte sagen — seit E-542 (01.12.2026) mit dem Hero „Die Überfahrt“: kein Betrag im ersten
  // Bild, das Suchwort klein in der H1, das Honorar erst im zweiten Akt (die Urkunde wendet sich zum Mandat), dort die Zahl nie
  // ohne die Zeile zum Erfolgshonorar, eine Urkunde je Seite; Tipp-Zeile, Kacheln und „Auf einen Blick“ ziehen mit (E-521).
  // Vorher (17.11.): die Glas-Bühne HeroGlas mit Zahl, Tipp-Zeile in der H1 und den Kacheln darunter.
  const seite = ohneKommentar(quelle("client/src/pages/site/business.tsx"));
  const schritte = ohneKommentar(quelle("client/src/components/site/global/GlobalSchritte.tsx"));
  const held = ohneKommentar(quelle("client/src/components/site/global/ueberfahrt/HeldUeberfahrt.tsx"));
  const heldBuehne = ohneKommentar(quelle("client/src/components/site/global/ueberfahrt/HeldBuehne.tsx"));
  // Die Rückseite (Mandat.tsx) steht seit 02.12.2026 in eigener Datei — beide Dateien zusammen sind der zweite Akt.
  const mandatQuelle = ohneKommentar(quelle("client/src/components/site/global/ueberfahrt/Mandat.tsx"));
  const wende = ohneKommentar(quelle("client/src/components/site/global/ueberfahrt/UrkundenWende.tsx")) + mandatQuelle;
  const produkt = ohneKommentar(quelle("client/src/components/site/global/VerkaufProdukt.tsx"));
  const aufEinenBlick = ohneKommentar(quelle("client/src/components/site/global/AufEinenBlick.tsx"));
  const tippQuelle = ohneKommentar(quelle("client/src/components/site/global/ueberfahrt/TippZeile.tsx"));
  const heldStil = quelle("client/src/styles/global-ueberfahrt.css");
  const ewStil = quelle("client/src/styles/einwilligung.css");
  ok(/<GlobalSchritte /.test(seite) && /sechsSchritte\(sprache, land\)/.test(schritte) && /<ol /.test(schritte) && /<h3>/.test(schritte) && /s\.bedingung/.test(schritte) && /s\.ihrTeil/.test(schritte) && /s\.ihrErgebnis/.test(schritte) && /s\.entscheidet/.test(schritte),
    "Startseite: die sechs Schritte stehen als geordnete Liste mit Satz, Bedingung, Ihr Teil, Ihr Ergebnis und dem, der entscheidet");
  // Der Hero: EINE h1 mit dem kleinen ersten Teil (Suchwort) und den zwei Zeilen — sichtbar, nicht nur für Suchmaschinen.
  ok(/<h1 className="ue-titel" id="ue-titel">/.test(held) && /className="ue-titel-auge">\{augeKurz\}/.test(held) && /className="ue-z1"/.test(held) && /className="ue-z2-innen" ref=\{zeile2\}>\{t\.zeile2\}/.test(held)
    && /titelAuge: V\.buehne\.h1a, zeile1: V\.buehne\.h1b, zeile2: V\.buehne\.h1c/.test(seite) && (held.match(/<h1 /g) ?? []).length === 1,
    "Hero: eine h1 mit dem kleinen ersten Teil (Suchwort) und beiden Zeilen aus VERKAUF_TEXTE.buehne (h1a, h1b, h1c)");
  // Kein Betrag und keine Presse-Zeile im ersten Bild (Justin, E-542) — weder im Baustein noch in dem, was die Seite ihm gibt.
  const heldAufruf = seite.slice(seite.indexOf("<HeldUeberfahrt "), seite.indexOf("<VerkaufProdukt "));
  ok(heldAufruf.length > 40 && ![held, heldBuehne, heldAufruf].some((q) => /verkaufEur|VERKAUF_PREISE|SAETZE_BETRAEGE|honorar|betrag|preis|presseZeile|PRESSE_ZEILE|Die Presse/i.test(q)),
    "Hero: kein Betrag und keine Presse-Zeile im ersten Bild (Baustein und Aufruf)");
  // Große Texte stehen nie ganz unsichtbar (LCP, E-533): vor dem Ladebild zart (30 %), Zeile 2 mit Maske statt clip-path.
  ok(/\.ue-held\[data-kino="0"\] \.ue-w \{ opacity: \.3;/.test(heldStil) && /\.ue-held\[data-kino="0"\] \.ue-unter \{ opacity: \.3;/.test(heldStil) && !/clip-path: inset\(0 100%/.test(heldStil),
    "Hero: Überschrift und Unterzeile stehen vor dem Ladebild zart da (nie ganz unsichtbar, LCP)");
  // Die Seite wählt nie selbst den Bundesstaat; der Hauptknopf führt für jeden Staat zum Honorarrechner und in die Prüfung (E-679).
  ok(/useState<KartenStaat \| null>\(null\)/.test(seite) && /aria-pressed=\{wahl === k\}/.test(heldBuehne) && /onAngebot=\{heldAngebot\}/.test(seite)
    && !/staat === "florida"/.test(seite) && /setThema\(V\.buehne\.themaStaat\(name\)\)/.test(seite) && /heldAngebot = zumKonfigurator\("buehne"\)/.test(seite) && /<GlobalGespraech paket=\{null\} thema=\{thema\}/.test(seite),
    "Hero: kein Staat vorgewählt; Hauptknopf → Honorarrechner für jeden Bundesstaat (E-679)");
  // Das Drehbuch „lang“ (Justin: „die Animation kann ruhig ein wenig länger sein“): fertig 8,8 s am Rechner, ≈ 7,9 s am Handy,
  // Knöpfe bei 1,30 s zu mindestens 85 %, Zeile 2 früh; am Ende setzt die Bühne data-hero-fertig.
  {
    const D = await import("../client/src/components/site/global/ueberfahrt/drehbuch");
    const Kv = await import("../client/src/components/site/global/ueberfahrt/kurven");
    const knopf = (i: number) => Kv.glas(Math.min(1, Math.max(0, (1.3 - (D.TEXT_SPUR.knopf.ab + i * D.TEXT_SPUR.knopf.staffel)) / D.TEXT_SPUR.knopf.dauer)));
    const letzte = Math.max(...D.heldDrehbuch(false, 14).filter((x) => !/^(schimmer|puls)/.test(x.zahl)).map((x) => x.ab + x.dauer));
    ok(D.HELD.FERTIG === 8.8 && Math.abs(letzte - D.HELD.FERTIG) < 0.15 && Math.abs(D.HELD.FERTIG / D.heldTempo(true, false) - 7.92) < 0.01 && D.TEXT_SPUR.zeile2.ab <= 0.6 && knopf(0) >= 0.85 && knopf(1) >= 0.85
      && /setAttribute\("data-hero-fertig", ""\)/.test(heldBuehne) && Math.abs((D.HELD.FERTIG - D.HELD.KURZ_AB) / D.heldTempo(false, true) - 3.76) < 0.01,
      `Drehbuch „lang“: fertig 8,8 s (letzte Spur ${letzte.toFixed(2)} s), Handy ${(D.HELD.FERTIG / D.heldTempo(true, false)).toFixed(2)} s, Wiederkehrer ${((D.HELD.FERTIG - D.HELD.KURZ_AB) / D.heldTempo(false, true)).toFixed(2)} s, Knöpfe bei 1,30 s ${(knopf(0) * 100).toFixed(0)} / ${(knopf(1) * 100).toFixed(0)} %`);
  }
  // Nie eine Linie durch die Schrift (02.12.2026, held-schild.ts): Das Schild „Frankfurt · München · Zürich“ und die drei
  // Staatennamen liegen in keinem Augenblick auf Flugbogen oder Bodenspur — nachgerechnet je 1/30 s des Drehbuchs, für jede
  // Bildschirmgröße und jeden Staat. Maße aus dem Browser (bau/hero-pruefung/masse.cjs): Breite, Höhe, hochkant, Textblock
  // (rechts, unten), Kopfleiste, Schild DE.
  {
    const D = await import("../client/src/components/site/global/ueberfahrt/drehbuch");
    const Dk = await import("../client/src/components/site/global/ueberfahrt/drehbuch-kurven");
    const Zl = await import("../client/src/components/site/global/ueberfahrt/zeitleiste");
    const Sch = await import("../client/src/components/site/global/ueberfahrt/held-schild");
    const Pj = await import("../client/src/components/site/global/karte/projektion");
    const Vl = await import("../client/src/components/site/global/karte/ueberfahrt-vorlage");
    const Kd = await import("../client/src/components/site/global/karte/daten");
    const GROESSEN: [string, number, number, boolean, number, number, number, number][] = [
      ["PC 1440×900", 1440, 900, false, 740, 606, 54, 196], ["Laptop 1280×720", 1280, 720, false, 616, 509, 54, 196],
      ["PC 1920×1080", 1920, 1080, false, 980, 699, 54, 196], ["Tablet quer 1024×768", 1024, 768, false, 481, 534, 50, 196],
      ["Groß 2560×1440", 2560, 1440, false, 1300, 879, 54, 196], ["Tablet 820×1180", 820, 1180, true, 610, 432, 50, 196],
      ["Handy 390×844", 390, 844, true, 370, 370, 50, 196], ["Handy 375×667", 375, 700, true, 355, 367, 50, 196],
      ["Handy 430×932", 430, 932, true, 410, 378, 50, 196], ["Handy 360×780", 360, 780, true, 340, 364, 50, 196],
    ];
    const HOCH = Vl.UEBERFAHRT_BOGENHOEHE, funde: string[] = [];
    let bilder = 0, raender = 0, ohneSchild = 0;
    for (const [name, vw, vh, mobil, textRechts, textUnten, kopf, breite] of GROESSEN) {
      const b = Pj.buehneMessen(vw, vh, mobil), l = Vl.ueberfahrtLage(b, { textRechts, textUnten, kopf, randvermerkBreite: breite });
      const frei = (wo: string, r: { x0: number; y0: number; x1: number; y1: number }, bahn: { bogen: number[]; boden: number[] }, luftBogen: number, luftBoden: number) => {
        if (Sch.kreuzt(bahn.bogen, r, luftBogen)) funde.push(`${wo}: Flugbogen`);
        if (Sch.kreuzt(bahn.boden, r, luftBoden)) funde.push(`${wo}: Bodenspur`);
        if (r.x0 < 12 || r.x1 > vw - 12 || r.y0 < kopf || r.y1 > vh - 12) funde.push(`${wo}: nicht ganz im Bild`);
      };
      const kr = Sch.ruheKamera(b, l), NAMEN = mobil ? [58, 43, 58] : [63, 46, 63];
      const versatzDe = Sch.namenVersaetze(b, kr, l, 0, Vl.UEBERFAHRT_WEGE.delaware, HOCH, NAMEN);
      // Beide Fassungen des Flugs (E-698): das Drehbuch der normalen Ansicht und das dichtere der feinen, kurzer und langer Name.
      for (const [fassung, drehbuch, ende] of [["", D.heldDrehbuch(mobil, 14), D.HELD.ENDE], [" (fein)", D.heldDrehbuchFein(mobil, 14), D.HELD_FEIN.ENDE], [" (fein, EN)", D.heldDrehbuchFein(mobil, 16), D.HELD_FEIN.ENDE]] as const) {
      const zl = Zl.baueZeitleiste(D.HELD_START, Dk.mitKurven(drehbuch), ende);
      for (let i = 0; i <= ende * 30; i++) {
        const S = zl.zustandBei(i / 30);
        // Die Staatennamen erscheinen, während die Kamera noch ausläuft — auch dann liegt die Bahn nicht im Wort.
        if (S.st0 > 0.05 && S.k2 < 1) {
          const k = Pj.kameraSetzen(b, Pj.neueKamera(), Pj.entlang([l.K1, l.K2, l.K3], [S.k1, S.k2]), S.neig), bahn = Sch.bahnImBild(b, k, Vl.UEBERFAHRT_WEGE.delaware, HOCH, S.p);
          [S.st0, S.st1, S.st2].forEach((o, j) => {
            if (o <= 0.05) return;
            const r = Sch.namensRahmen(j, b, k, l, NAMEN[j]), v = versatzDe[j], rv = { x0: r.x0 + v[0], x1: r.x1 + v[0], y0: r.y0 + v[1], y1: r.y1 + v[1] };
            if (Sch.kreuzt(bahn.bogen, rv, 0.5) || Sch.kreuzt(bahn.boden, rv, 0.5)) funde.push(`${name}${fassung}, Landung bei ${(i / 30).toFixed(2)} s: durch den Namen ${Kd.KARTEN_STAATEN[j]}`);
          });
        }
        if (S.notiz > 0.01) {
          const k = Pj.kameraSetzen(b, Pj.neueKamera(), Pj.entlang([l.K1, l.K2, l.K3], [S.k1, S.k2]), S.neig);
          const r = Sch.schildRechteck(Sch.schildInDerTotale(b, k, breite), breite);
          bilder++;
          frei(`${name}${fassung}, Schild bei ${(i / 30).toFixed(2)} s`, r, Sch.bahnImBild(b, k, Vl.UEBERFAHRT_WEGE.delaware, HOCH, S.p), 6, 4);
        }
        if (S.schild > 0.01 && (S.k1 < 1 || S.k2 < 1)) funde.push(`${name}${fassung}: Schild am Rand, solange die Kamera noch fährt (${(i / 30).toFixed(2)} s)`);
      }
      }
      for (const st of Kd.KARTEN_STAATEN) {
        const bahn = Sch.bahnImBild(b, kr, Vl.UEBERFAHRT_WEGE[st], HOCH);
        if (!mobil) {
          const sperren = Sch.schildSperren(b, kr, l, NAMEN), o = Sch.schildAmRand(b, kr, Vl.UEBERFAHRT_WEGE[st], HOCH, breite, kopf, sperren);
          raender++;
          // Auf dem Tablet quer ist die Urkunde zu nah am Rand — dort steht kein Schild; ab 1280 px immer.
          if (!o) { if (vw >= 1280) funde.push(`${name}, ${st}: kein Platz für das Schild am Rand`); else ohneSchild++; }
          else {
            const r = Sch.schildRechteck(o, breite);
            frei(`${name}, ${st}, Schild am Rand`, r, bahn, 10, 6);
            if (sperren.some((q) => r.x1 > q.x0 && r.x0 < q.x1 && r.y1 > q.y0 && r.y0 < q.y1)) funde.push(`${name}, ${st}: Schild liegt auf Urkunde, Name oder „Atlantik“`);
          }
        }
        const si = Kd.KARTEN_STAATEN.indexOf(st), versaetze = Sch.namenVersaetze(b, kr, l, si, Vl.UEBERFAHRT_WEGE[st], HOCH, NAMEN);
        const zq = Pj.projiziere(b, kr, Vl.UEBERFAHRT_ZIELE[st][0], Vl.UEBERFAHRT_ZIELE[st][1], 0, [0, 0, 1]), leit = Sch.leitLinie(l, zq[0], zq[1]);
        const at = Vl.atlantikPunkt(b, kr, [0, 0, 1]), meer = Sch.verschoben(Sch.meerRahmen(at[0], at[1], mobil), versaetze[3]);
        Kd.KARTEN_STAATEN.forEach((wer, j) => {
          if (Sch.zuNah(meer, Sch.verschoben(Sch.namensRahmen(j, b, kr, l, NAMEN[j]), versaetze[j]), Sch.MEER_LUFT - 2)) funde.push(`${name}, Bahn nach ${st}: „Atlantik“ klebt am Namen ${wer}`);
        });
        [...Kd.KARTEN_STAATEN, "Atlantik"].forEach((wer, j) => {
          const r = j < 3 ? Sch.namensRahmen(j, b, kr, l, NAMEN[j]) : Sch.meerRahmen(at[0], at[1], mobil), v = versaetze[j];
          const rv = { x0: r.x0 + v[0], x1: r.x1 + v[0], y0: r.y0 + v[1], y1: r.y1 + v[1] };
          if ([bahn.bogen, bahn.boden, leit].some((z) => Sch.kreuzt(z, rv, 0.5))) funde.push(`${name}, Bahn nach ${st}: durch den Namen ${wer}`);
          if (rv.x0 < 8 || rv.x1 > vw - 8 || rv.y1 > vh - 8) funde.push(`${name}, Bahn nach ${st}: der Name ${wer} ist nicht ganz im Bild`);
        });
      }
    }
    ok(bilder > 300 && raender === 15 && ohneSchild <= 3 && funde.length === 0, `Nie eine Linie durch die Schrift: Schild, Staatennamen und „Atlantik“ frei von Flugbogen, Bodenspur und Hinweislinie (${GROESSEN.length} Größen, ${bilder} Bilder der Totale, ${raender - ohneSchild} Plätze am Rand)${funde.length ? ` — ${funde.length} Funde, z. B. ${funde.slice(0, 4).join(" · ")}` : ""}`);
  }
  // Glas-Regel E-346: Auf keinem Vorfahren der gläsernen Urkunde (.ue-buehne, .ue-held) liegt eine Deckkraft-, Filter- oder
  // Masken-Regel — auch nicht in der Tiefe beim Scrollen (dann liefen die Küsten scharf durchs Glas, gemessen am 02.12.2026).
  {
    const tiefe = heldStil.match(/@keyframes ue-tiefe \{([^}]*\})/)?.[1] ?? "";
    const vorfahren = [...heldStil.matchAll(/(?:^|[}\n])\s*\.(ue-buehne|ue-held|ue-u-ort|ue-u-buehne)\s*\{([^}]*)\}/g)].map((m) => `${m[1]}{${m[2]}}`);
    ok(/translate3d\(0, 30%, 0\)/.test(tiefe) && !/opacity|filter/.test(tiefe) && vorfahren.length >= 4 && !vorfahren.some((v) => /(?:^|[;{\s])(?:opacity|filter|mask-image|-webkit-mask-image|clip-path|mix-blend-mode)\s*:/.test(v)),
      "Hero: kein Vorfahr der gläsernen Urkunde trägt Deckkraft, Filter oder Maske (Glas-Regel E-346) — auch nicht die Tiefe beim Scrollen");
  }
  // Tastatur: Der allgemeine Ring (html .fg.fg :focus-visible, 6 px Ecken) machte aus den Pillen Rechtecke und setzte um den
  // 0 × 0 px großen Staaten-Knopf ein Quadrat; der Ring um den Namen lief durch die Vorschau darunter (gesehen am 02.12.2026).
  ok(/html \.fg\.fg \.ue-staat:focus-visible \{ outline: none; \}/.test(heldStil)
    && /html \.fg\.fg :is\(\.ue-knopf, \.ue-weiter, \.ue-wende button\):focus-visible \{ border-radius: var\(--g-r-pille\); \}/.test(heldStil)
    && /\.ue-staat:focus-visible \.ue-name::before \{[^}]*inset: 8px 1px;[^}]*outline: 2px solid var\(--g-fokus\)/.test(heldStil)
    && /\.ue-staat:focus-visible \.ue-vorschau \{[^}]*top: calc\(100% - 2px\)/.test(heldStil) && /\[data-seite="oben"\]:focus-visible \.ue-vorschau \{[^}]*bottom: calc\(100% - 2px\)/.test(heldStil),
    "Hero: Tastatur-Ring rund um runde Knöpfe, um den Namen des Staats — durch keine Schrift und ohne Quadrat um den Punkt");
  // Kontrastmodus von Windows: Die deckende Platte hinter der großen Zahl verdeckte die Zeile zum Erfolgshonorar.
  {
    const kontrast = heldStil.slice(heldStil.lastIndexOf("@media (forced-colors: active)"));
    ok(/\.ue-m \.ue-m-zahl, \.ue-m \.ue-m-zahl\[data-glanz\] \{ forced-color-adjust: none; background: none; color: CanvasText;/.test(kontrast) && /\.ue-tun \.ue-knopf, [^{]*\{ border: 1px solid ButtonText; \}/.test(kontrast),
      "Kontrastmodus: die Zeile zum Erfolgshonorar bleibt neben der großen Zahl lesbar, die Knöpfe haben einen Rand");
  }
  // Die Schreibmarke der Namenszeile ist ein Hintergrund, kein Element, das mit jedem Buchstaben wandert (CLS, D11).
  {
    const urkundeQuelle = ohneKommentar(quelle("client/src/components/site/global/ueberfahrt/Urkunde.tsx"));
    ok(!/ue-u-caret|data-teil="caret"/.test(urkundeQuelle) && /--ue-caret/.test(quelle("client/src/styles/global-ueberfahrt-urkunde.css")) && /style=\{\{ margin: 0, \.\.\.style \}\}/.test(quelle("client/src/components/ui/toast.tsx")),
      "Hero: Schreibmarke ohne eigenes Element und Meldungsliste ohne Browser-Rand (beides zählte als Layout-Verschiebung)");
  }
  // Ruhige Zonen: Unter Überschrift, Unterzeile und Knöpfen ist die Grundkarte ganz weg, weiter weg unberührt (karte/nebel.ts).
  {
    const N = await import("../client/src/components/site/global/karte/nebel");
    const zonen = [{ x0: 108, y0: 254, x1: 664, y1: 441 }, { x0: 108, y0: 453, x1: 600, y1: 528 }];
    ok(N.nebelDeckung(zonen, 400, 330) === 1 && N.nebelDeckung(zonen, 590, 520) === 1 && N.nebelDeckung(zonen, 664 + N.NEBEL_RAND + 1, 330) === 0 && N.nebelDeckung(zonen, 664 + N.NEBEL_RAND / 2, 330) > 0.3 && N.nebelDeckung(zonen, 664 + N.NEBEL_RAND / 2, 330) < 0.7
      && /k\.setzeBild\(\{ nebel: nebelBauen\(zonen/.test(heldBuehne) && /globalCompositeOperation = "destination-out"/.test(quelle("client/src/components/site/global/karte/zeichnen.ts")),
      "Hero: unter den Textblöcken ist die Grundkarte ganz ausgeblendet, zum Rand hin weich");
  }
  // Der zweite Akt: an der Zahl steht immer die Zeile zum Erfolgshonorar (Pflicht, Leitfaden 5.6), der Glanz über der Zahl zieht
  // mit (E-442), jeder Betrag kommt als Eigenschaft aus SAETZE_BETRAEGE — im Baustein steht keiner.
  ok(/className="ue-m-zahl"[\s\S]{0,500}className="ue-m-satz"[^>]*>\{sauber\(m\.honorarZeile\)\}/.test(wende) && /honorarZeile: V\.buehne\.honorarZeile/.test(seite)
    && /betrag: SAETZE_BETRAEGE\[s\]\.honorarAuftrag/.test(seite) && /label: V\.buehne\.label/.test(seite) && /data-glanz/.test(wende) && !/\d[\d.,]*\s?€|€\s?\d/.test(wende),
    "Zweiter Akt: an der Zahl steht immer die Zeile zum Erfolgshonorar; Glanz über der Zahl; Beträge aus SAETZE_BETRAEGE");
  // Nie eine weiße Seite: Kam der Bündel-Teil des zweiten Akts nicht an, nahm React die ganze Startseite weg (gefunden am
  // 02.12.2026). Jeder nachgeladene Teil steht in einer Fehlergrenze; im zweiten Akt steht dann das Mandat als ruhige Karte.
  ok(/<Fehlergrenze ersatz=\{<MandatStill m=\{mandat\} \/>\}>\s*<Suspense fallback=\{<WendePlatzhalter \/>\}>\s*<UrkundenWende [^>]*m=\{mandat\} \/>\s*<\/Suspense>\s*<\/Fehlergrenze>/.test(seite)
    && /<Fehlergrenze beiFehler=\{ohne\}>\s*<Suspense/.test(held) && /className="ue-m-still"><Mandat m=\{m\}/.test(mandatQuelle) && /\.ue-m-still \{/.test(heldStil)
    && /getDerivedStateFromError\(\) \{ return \{ kaputt: true \}; \}/.test(quelle("client/src/components/site/global/Fehlergrenze.tsx")),
    "Hero und zweiter Akt: jeder nachgeladene Teil in einer Fehlergrenze — ohne Wende steht das Mandat als ruhige Karte da, nie eine weiße Seite");
  // Wegen Schmuck lädt die Seite nur in den ersten Sekunden frisch (E-291 hilft beim Deploy), nie mitten im Lesen oder im Funkloch.
  {
    const L = await import("../client/src/components/site/global/schmuck-laden");
    let fertigMelden: () => void = () => {};
    const lauf = L.schmuckLaden("ueberfahrt-daten", () => new Promise<void>((f) => { fertigMelden = f; }));
    const zweiter = L.schmuckLaden("HeldBuehne", () => Promise.reject(new Error("weg"))).catch(() => "weg");
    const unser = "TypeError: Failed to fetch dynamically imported module: https://x/assets/ueberfahrt-daten-Ab1.js", fremd = "TypeError: Failed to fetch dynamically imported module: https://x/assets/kontakt-Ab1.js";
    const waehrend = [L.bleibtStehen(unser, 8000, true), L.bleibtStehen(unser, 900, false), L.bleibtStehen("TypeError: Importing a module script failed.", 8000, true), !L.bleibtStehen(unser, 900, true), !L.bleibtStehen(fremd, 8000, true), !L.bleibtStehen(fremd, 900, false)];
    const abgelehnt = await zweiter;
    fertigMelden(); await lauf;
    const danach = !L.bleibtStehen(unser, 8000, true) && !L.bleibtStehen("TypeError: Importing a module script failed.", 8000, true);
    const start = ohneKommentar(quelle("client/src/main.tsx"));
    ok(waehrend.every(Boolean) && abgelehnt === "weg" && danach && L.JUNG_MS === 6000 && /if \(bleibtStehen\(String\([^;]*\)\)\) return;\s*if \(frischLaden\(\)\) e\.preventDefault\(\);/.test(start)
      && /schmuckLaden\("HeldBuehne", \(\) => import\("\.\/HeldBuehne"\)\)/.test(held) && /schmuckLaden\("UrkundenWende"/.test(seite) && /schmuckLaden\("ueberfahrt-daten"/.test(quelle("client/src/components/site/global/karte/daten.ts")),
      "Schmuck laden: ein fehlender Teil lädt die Seite nur in den ersten 6 s und nur mit Netz frisch — andere Bündel-Teile wie bisher (E-291)");
  }
  // Erster Besuch (Gesamtprüfung, 02.12.2026): Der Einwilligungs-Hinweis lag hochkant über dem ganzen Flug, quer über der Landung und am
  // iPhone mit Browserleisten über „Angebot anfordern“. Seither wartet der Flug hochkant auf die Wahl, quer liegt der Hinweis flach unten.
  ok(/const hinweisLiegtDrueber = \(\) => karte\.buehne\.mobil && document\.querySelector\("\.ew-karte"\) !== null;/.test(heldBuehne)
    && /if \(hinweisLiegtDrueber\(\)\) \{ gewartet = true; return; \}/.test(heldBuehne) && /uhr\.halt\(\); gewartet = true;/.test(heldBuehne) && /hinweisWache\?\.disconnect\(\); sichtWeg\(\);/.test(heldBuehne)
    && !/\.ew-karte/.test(ohneKommentar(heldStil)) && /left: max\(var\(--ew-a\), calc\(50% - 600px\)\); right: max\(var\(--ew-a\), calc\(50% - 600px\)\);/.test(ewStil) && /#ew:not\(\[data-ganz\], \[data-wahl\]\) p \{ max-height: 4\.65em; overflow-y: auto;/.test(ewStil),
    "Hero: Einwilligungs-Hinweis beim ersten Besuch — hochkant wartet der Flug auf die Wahl, quer liegt der Hinweis flach unter Landung und Urkunde (seit E-699 eine Form für alle Seiten: einwilligung.css)");
  // Wer mit /#gespraech ankommt, landet dort: springen, wenn das Ladebild geht, und kurz festhalten (Startseite und alle Unterseiten).
  ok(/return ankerAnsteuern\(alt\[window\.location\.hash\] \?\? window\.location\.hash\);/.test(seite) && /ankerAnsteuern\(window\.location\.hash\)/.test(ohneKommentar(quelle("client/src/pages/site/global-seite.tsx")))
    && /nachLadebild\(\(\) => \{\s*springe\(\);/.test(ohneKommentar(quelle("client/src/components/site/global/anker.ts"))),
    "Ankunft mit Anker: Startseite und Unterseiten steuern über anker.ts an (nach dem Ladebild noch einmal genau)");
  // Eine Urkunde je Seite: Mit Bild zeigt „Ein Mandat“ die Sätze zum Honorar ohne zweiten Betrag (die Zahl steht auf der Urkunde).
  const honorarSpalte = produkt.slice(produkt.indexOf('className="vk-honorar"'), produkt.indexOf(") : ("));
  ok(/<VerkaufProdukt [\s\S]{0,200}bild=\{/.test(seite) && /<UrkundenWende /.test(seite) && honorarSpalte.length > 40 && !/verkaufEur|vk-urkunde-preis/.test(honorarSpalte) && /T\.preisSatz/.test(honorarSpalte) && /T\.preisFein/.test(honorarSpalte) && /V\.buehne\.mikro/.test(honorarSpalte),
    "„Ein Mandat“: die Urkunde, die sich wendet, ist das Bild — daneben die Sätze zum Honorar ohne zweiten Betrag");
  // Die Tipp-Zeile (E-442, abgenommen): aria-hidden, außerhalb jeder Überschrift, unter der h2 von „Ein Mandat“ (nicht für Privatpersonen).
  ok(/className=\{`ue-tipp\$\{className \? ` \$\{className\}` : ""\}`\} aria-hidden="true"/.test(tippQuelle) && /tipp=\{privat \? undefined : <TippZeile saetze=\{st\.wechsel\}/.test(seite) && /<\/h2>\{tipp\}/.test(produkt),
    "Tipp-Zeile: aria-hidden außerhalb der Überschrift, unter der h2 des zweiten Akts");
  // „Auf einen Blick“: die drei Kacheln mit Fußnoten (Kapital, KI-Hinweis wörtlich) und die vier Antworten — der Anker bleibt.
  ok(/id="auf-einen-blick"/.test(aufEinenBlick) && /<GlobalBlick /.test(aufEinenBlick) && /<TeamKachel /.test(aufEinenBlick) && /\{W\(t\.teamHinweis\)\}/.test(aufEinenBlick) && /\{W\(t\.fussnote\)\}/.test(aufEinenBlick)
    && /blick: V\.blick\.punkte/.test(seite) && /teamHinweis: st\.teamHinweis/.test(seite),
    "Auf einen Blick: Kacheln mit Fußnoten und die vier Antworten der 30-Sekunden-Probe — Anker #auf-einen-blick");
  const folge = ["<HeldUeberfahrt ", "<VerkaufProdukt ", "<AufEinenBlick ", "<GlobalPresse ", "<GlobalMiami ", "<GlobalSchritte ", "<VerkaufKonfigurator ", "<VerkaufGarantie ", "<GlobalJahresbetreuung ", "<SozialFenster ", "<SternZentrale ", "<VerkaufRolle ", "<GlobalBogen ", "<GlobalGespraech ", "<Fragen ", 'className="fg-schluss'].map((x) => seite.indexOf(x));
  ok(folge.every((x, i) => x > 0 && (i === 0 || x > folge[i - 1])), `Startseite: Aufbau seit E-542 (Hero, Mandat mit Urkunde, Auf einen Blick, Presse, Miami, sechs Schritte, Honorarrechner, Garantie, Jahresbetreuung, Instagram, Stern, Rolle, Bogen, Erstgespräch, Fragen, Schluss) — ${folge.join(",")}`);
  ok(!/<GlobalVertrauen /.test(seite) && (seite.match(/<GlobalPresse /g) ?? []).length === 1 && /presseZeile\(sprache\)/.test(ohneKommentar(quelle("client/src/components/site/global/GlobalPresse.tsx"))),
    "Startseite: die Presse-Zeile steht genau einmal — in der Presse-Bühne, aus PRESSE_ZEILE");

  // 11.13 E-542 Nachtrag 1 (03.12.2026): die Funde der Gegenprüfung — damit keiner davon still zurückkommt.
  {
    const hinweis = ohneKommentar(quelle("client/src/components/site/EinwilligungsHinweis.tsx"));
    const rahmenStil = quelle("client/src/styles/global-rahmen.css");
    // Impressum, Datenschutz, Widerruf im Fuß liegen frei, solange der Hinweis offen ist; die Karte ist nie höher als das Fenster.
    ok(/setProperty\("--ew-h"/.test(hinweis) && /removeProperty\("--ew-h"\)/.test(hinweis) && /^html\.fg-dokument:has\(\.ew-karte\) \.gf \{ padding-bottom:calc\(var\(--ew-h/m.test(rahmenStil) && /html:has\(\.ew-karte\) \.pri-fuss \{ padding-bottom: calc\(var\(--ew-h/.test(quelle("client/src/styles/privat-rahmen.css"))
      && /max-height: calc\(100dvh - 2 \* var\(--ew-a\)/.test(ewStil) && /position: sticky; bottom: -5px;/.test(ewStil) && /position: sticky; top: 0; bottom: auto; grid-column: 3;/.test(ewStil),
      "Einwilligungs-Hinweis: Platz im Fuß (--ew-h), Karte nie höher als das Fenster, beide Knöpfe immer im Bild");
    // Der ganze Text ist am Handy mit einem Tipp da; Wortlaut und die zwei gleichen Knöpfe bleiben. Seit E-699 auch auf den Privat-Seiten; auf /start ändert sich nichts.
    ok(/\{!aufStart && !ganz && <button type="button" className="ew-text ew-mehr" onClick=\{\(\) => setGanz\(true\)\}>\{t\.ganz\}<\/button>\}/.test(hinweis) && /\{!aufStart && <div className="ew-fest">/.test(hinweis) && /\{!aufStart && <style>/.test(hinweis) && (hinweis.match(/className="ew-knopf"/g) ?? []).length === 3
      && /const START = \/\^\\\/\(start\|karte-sichern\)/.test(hinweis) && /const eineForm = !aufStart && !feldAusPfad\(pfadJetzt\);/.test(hinweis) && !/\.ew-knopf:(first|last|nth)/.test(ewStil),
      "Einwilligungs-Hinweis: „Ganzen Text zeigen“ und die feste Zeile überall außer auf /start, die zwei Knöpfe gleich");
    // E-645 (25.12.2026): Der Wortlaut steht je Sprache in WORTE. Deutsch bleibt Zeichen für Zeichen, Englisch nennt dieselben Empfänger und Zwecke.
    {
      const roh = quelle("client/src/components/site/EinwilligungsHinweis.tsx"); const ab = roh.indexOf("const WORTE = {"); const bis = roh.indexOf("} as const;", ab);
      const W = ab > 0 && bis > ab ? new Function(`return ${roh.slice(ab + "const WORTE = ".length, bis + 1)};`)() as Record<"de" | "en", Record<string, string>> : null;
      ok(!!W && W.de.titel === "Ihre Wahl zu Cookies" && W.de.ganz === "Ganzen Text zeigen" && W.de.nurNotwendige === "Nur notwendige" && W.de.alle === "Alle erlauben" && W.de.speichern === "Auswahl speichern" && W.de.einzeln === "Einzeln auswählen"
        && W.de.text === "Nur mit Ihrer Einwilligung messen wir, welche Seiten gelesen werden (Microsoft Clarity, Google Analytics), und ob ein Antrag, Gespräch oder Kauf aus einer Anzeige bei Google, Facebook oder Instagram kam, um unsere Anzeigen zu optimieren (Google Ads, Meta). Dafür gehen Daten an diese Anbieter, auch in die USA, an Meta auch Ihre Kontaktdaten aus Antrag oder Buchung in gehashter Form. Ohne Einwilligung funktioniert fiaon.com genauso. Einzelheiten stehen in den "
        && W.de.marketingText === "Google Ads und Meta (Facebook, Instagram): ob ein Antrag, Gespräch oder Kauf aus einer Anzeige kam, und die Optimierung unserer Anzeigen. Meta Platforms Ireland erhält dafür auch Ihre Kontaktdaten aus Antrag oder Buchung, gehasht (SHA-256); Übermittlung auch in die USA.",
        "Einwilligungs-Hinweis: der deutsche Wortlaut ist unverändert (Fassung 2)");
      const EMPFAENGER = ["Microsoft Clarity", "Google Analytics", "Google Ads", "Meta", "Facebook", "Instagram", "USA"];
      ok(!!W && Object.keys(W.de).join() === Object.keys(W.en).join() && Object.values(W.en).every((x) => x.length > 1 && !/[äöüß]/i.test(x)) && EMPFAENGER.every((x) => W.de.text.includes(x) && W.en.text.includes(x)) && ["Google Ads", "Meta Platforms Ireland", "SHA-256", "USA"].every((x) => W.de.marketingText.includes(x) && W.en.marketingText.includes(x))
        && /^Only with your consent /.test(W.en.text) && /Without your consent, fiaon\.com works just the same\./.test(W.en.text) && /const t = \/\^\\\/en\(\\\/\|\$\)\/\.test\(pfadJetzt\) \? WORTE\.en : WORTE\.de;/.test(roh),
        "Einwilligungs-Hinweis: unter /en/ englisch, mit denselben Empfängern, Zwecken und Knöpfen wie die deutsche Fassung");
      // Leistungsseiten: Die Karte liegt auf dem rechten Feld der Bühne, nie über der Überschrift; Platz im Fuß; Kennung für gekürzten Text; beide Knöpfe eine Regel.
      const feldStil = quelle("client/src/styles/felder-einwilligung.css"); const K = "html\\.fg-dokument:has\\(\\.fl\\) \\.ew-karte"; const hat = (x: string) => new RegExp(x).test(feldStil);
      ok(/import "@\/styles\/felder-einwilligung\.css";/.test(quelle("client/src/pages/site/feld-seite.tsx")) && /el\.toggleAttribute\("data-kurz", !!text && text\.scrollHeight > text\.clientHeight \+ 2\)/.test(roh) && hat(`${K}\\{left:calc\\(50% \\+ \\.5\\*var\\(--fuge\\)\\)`) && hat("max-height:calc\\(100dvh - 2\\*var\\(--fuge\\)")
        && hat(`${K}\\[data-kurz\\] \\.ew-mehr\\{display:inline-block`) && hat(`${K}\\[data-kurz\\] \\.ew-fest\\{display:block`) && hat("html\\.fg-dokument:has\\(\\.fl\\):has\\(\\.ew-karte\\) \\.gf\\{padding-bottom:calc\\(var\\(--ew-h") && !/\.ew-knopf:(first|last|nth)/.test(feldStil)
        && /e\.key !== "Tab" \|\| e\.shiftKey \|\| document\.activeElement !== document\.body \|\| !k \|\| !document\.querySelector\("\.fl"\)/.test(roh),
        "Einwilligungs-Hinweis auf den Leistungsseiten: auf dem rechten Feld der Bühne, höchstens fensterhoch, Fuß frei, beide Knöpfe mit derselben Regel, mit dem ersten Tab erreichbar (nur dort)");
    }
    // Nichts liegt vor der Wahl auf dem Gerät; die Kurzfassung hängt an Modul, Navigationsart und Herkunft.
    ok(!/sessionStorage|localStorage|document\.cookie/.test(heldBuehne) && /art === "reload" \|\| art === "back_forward"/.test(heldBuehne), "Hero: kein Eintrag im Browser-Speicher (Kurzfassung ohne Speicher)");
    // Stil der Urkunde im Startseiten-Stilblatt; ein Neulade-Versuch je Seitenaufruf; der Staat reist mit jeder Wahl ins Gespräch.
    ok(/import "@\/styles\/global-ueberfahrt-urkunde\.css";/.test(held) && /let geplant = false;[\s\S]{0,80}if \(geplant\) return true;/.test(ohneKommentar(quelle("client/src/main.tsx"))) && /onWahl=\{\(k, name\) => \{[^}]*setThema\(V\.buehne\.themaStaat\(name\)\)/.test(seite),
      "Hero: Urkunden-Stil im Startseiten-Stilblatt, höchstens ein Neuladen je Aufruf, die Wahl des Staats setzt das Thema des Gesprächs");
    // Zweiter Akt: erscheint früh, wendet sich später (keine Leerfläche); Klick in der Wende; flache Fenster; Karte und Wörter erholen sich.
    const Dr = await import("../client/src/components/site/global/ueberfahrt/drehbuch");
    ok(Dr.AKT.ZEIGEN <= 0.15 && Dr.AKT.WARTE <= Dr.AKT.WENDE_AB && Dr.AKT.SCHWELLE === 0.55 && Dr.AKT.ENDE === 3.7 && /!wendeFrei && t >= AKT\.WARTE/.test(wende) && /0\.8 \* window\.innerHeight/.test(wende) && /st\.ende\(\);\s*urkunde\.current\?\.setAttribute\("data-seite", s\);/.test(wende)
      && /addEventListener\("contextrestored", markiere\)/.test(quelle("client/src/components/site/global/karte/karte.ts")) && /weg = true; raus\.cancel\(\);/.test(quelle("client/src/components/site/global/ueberfahrt/Urkunde.tsx")),
      "Zweiter Akt: Urkunde erscheint ab 12 %, wendet sich ab 55 % (flache Fenster: was hineinpasst); Schalter in der Wende, Grafikspeicher und schnelle Wahl abgesichert");
    // Ein Blau für alle Knöpfe; kein „Endpreis.“ ohne Betrag; „Ihr Honorar“ über dem zweiten Akt; KI-Hinweis am Bild.
    ok(/\.ue-knopf \{[^}]*background: var\(--g-knopf\);/.test(heldStil) && /\.hg-w-knopf \{[^}]*background: var\(--g-knopf\);/.test(quelle("client/src/styles/global-auf-einen-blick.css")) && /bild \? V\.akt\.auge : T\.auge/.test(produkt)
      && /p\.ki \? SYMBOLBILD_HINWEIS\[sp\]/.test(aufEinenBlick), "Gestaltung: ein Verlauf für Hero-, Kopf- und Team-Knopf, „Ihr Honorar“ über dem zweiten Akt, KI-Hinweis auch an den Symbolbildern");
    for (const sp of ["de", "en"] as const) {
      const T = V.VERKAUF_TEXTE[sp], W = GLOBAL_WOERTER[sp];
      const warten = sp === "de" ? "Wartezeiten bei Behörden und auf Ihre Unterlagen zählen nicht mit." : "Waiting times at authorities and for your documents are not counted.";
      ok([T.blick.punkte[3].antwort, T.garantie.mittel[0], W.fragen[3].a].every((x) => x.includes(warten)), `Erstattung (${sp}): der Satz des Angebots zu den Wartezeiten steht in „Auf einen Blick“, in der Garantie und in der Frage`);
      ok(/im Jahr · |a year · /.test(T.akt.jahrWas) && !/Endpreis\.|nothing is added/.test(T.produkt.preisSatz) && !/sinnvoll|makes sense/.test(W.fragen[8].a), `Texte (${sp}): Jahresbetreuung mit „im Jahr“, Honorarsatz ohne „Endpreis.“ ohne Betrag, Reise: manche Institute verlangen einen Termin vor Ort`);
    }
  }
}

console.log(`\n${gut} Prüfungen grün, ${schlecht} rot.`);
if (schlecht) process.exitCode = 1;
