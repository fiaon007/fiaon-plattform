// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: E-540 · PRÜFVORBEHALT IM KAPITAL-ANGEBOT FASSUNG C (Justin 01.12.2026)
//
// „Er wählt Höhe, Laufzeit und co, macht alles fertig, unterschreibt — aber der Vertrag wird nicht direkt angenommen, sondern
// durch uns geprüft; erst wenn wir annehmen, ist er aktiv.“ Schalter je Angebot: parameter.pruefVorbehalt (nur ein echtes true).
// Der Klick des Kunden ist dann ein verbindliches Angebot (Status „eingereicht“), der Vertrag kommt mit dem Zugang unserer
// Auftragsbestätigung zustande (Ziffer 9 Absatz 1), Bindung: Berliner Eingangstag + sieben Tage.
// Alle Daten sind MUSTER (Repo öffentlich): Max Mustermann, Erika Musterfrau, Muster Partner LLC, *.example.
//
//   A  Rückwärts (Pflicht) — OHNE Schalter ist jede Ausgabe BYTE-GLEICH zum Ausgangsstand (main 96fd37e3, vor E-540)
//      A1 Parameterformen {}, false, „ja“, 1 → kein Schlüssel, JSON gleich
//      A2 3744 Varianten (offen 1152 + eingefroren 2592) — je Teil SHA-256, Gesamt-SHA-256 gegen die FEST eingetragene Grundlinie;
//         gerechnet in einem eigenen Prozess (cwd = Baum, feste Umgebung wie pruef-mit-sperre.sh); alle Parameterformen gleich
//      A3 Hinweis: pruef-kapital-fassung-c.ts (Grundlinien 10a/12a, Wortwand, --lokal) läuft getrennt und unverändert grün
//      A4 „auf altem Server angenommen“: Parameter mit Schalter, Vermerk ohne Prüfung → kein Prüfvorbehalt, Prüfsumme wie ohne
//   B  Parameter: nur true schaltet, ein zweiter Lauf behält ihn, false nimmt ihn weg, neues Angebot, nicht in den Vorgaben
//   C  Vertrag mit Schalter (FT × DK × bestand × Regler × Zahlungsziel × dd × Bundesstaat): Ziffer 9, vierzehn Ziffern, Wortlaut-
//      Tausch, Verweise, Prüfsumme, Unterschriften und Vermerk, Wortwand der neuen Sätze und aller Texte aus Plan Abschnitt 4;
//      C8 feste Grundlinie der Prüf-Fassung (eingereicht/angenommen) — Vertragstexte nur mit neuem Schlüssel ändern (Kritik #3)
//   D  Seitentexte mit Schalter: Satz unter dem Knopf, Übersicht (§ 312j), Informationen (Art. 246c), Fragen, Reisepass, Annahme-
//      Texte, „Fällig mit unserer Auftragsbestätigung“ (Kritik), Kundensicht des Servers
//   E  Zustände und Server (rein, Fake-Zeilen): eingefroren, Bindung, Entscheidung, Liste, Status, Lage, Annahme 409, Bestätigung,
//      Eingangs- und Ablehnungsmail, Eingangsantwort, Schlussmeldung, Teil 2, E-Mail nicht in der Prüfsumme, verlorener Schalter
//      (Kritik #1: Verlauf „an“, Parameter ohne → gesperrt), Verkauf-Mail „Ihr Auftrag liegt uns vor“ (Kritik #11)
//   F  Quelltext-Wachen (Regex): Client, Chefbüro, Routen, Rundgang, Firma-Post, Verkauf, Skript, Crons unverändert, Lauf-Haken,
//      Chefbüro-Beschriftungen wortgleich, Einladung eine Minute später, Leseweg, Sperre im Klick des Kunden
//   N  Nachtrag der Gegenlese (01.12.2026, rein und Quelltext): M1 Chefbüro liest die Kundenmail aus der Akte, M2 nach dem Ende der
//      Bindung kein Vertrag (keine Bestellung/Rechnung, ruhiger Satz), M3 der Kunde erfährt die Annahme erst mit der Auftragsbestätigung,
//      D1–D9 (Bindung vor dem Statuswechsel, E-Mail korrigieren, „Nachholen“, „Mein Auftrag“, Vertragsstand, Garantie-Satz, Verfall-
//      Texte, kein Antwort-Datum, Verfall robust)
//   H  E-553 (08.12.2026): das Angebot aus dem Honorarrechner trägt den Prüfvorbehalt — ein INSERT mit Parameter und Verlauf-Marke,
//      derselbe Zustand wie ein Angebot von Hand (Kundenseite, Liste, Vertrag, Annahme-Texte), Einreichen, Bindung, Stundenlauf, Sperren
//   G  nur mit --lokal: derselbe Weg ECHT gegen eine Prüfstand-Kopie (127.0.0.1) und den lokalen Server (PRUEF_BASIS, gleiches
//      SESSION_SECRET): Einreichen, Eingang, Doppelklick, Eingangsansicht, Sperren, Crons, Annahme, Verfall, Ablehnung, Erinnerung,
//      E-Mail korrigieren, Annahme zu spät (Kritik), Bestand ohne Schalter, verlorener Schalter (G13); Nachtrag: G14 Stand der
//      Auftragsbestätigung (Liste, Kundenseite, Vertragsschluss, Einladung, „Mein Auftrag“), G15 Bindung vorbei ohne Bestätigung
//      (keine Bestellung, keine Rechnung, ruhiger Satz), G16 Verfall nach Abbruch nachgeholt
//
//   sh 10_Nacharbeit/werkzeuge/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-kapital-pruefvorbehalt.ts
//   … --gegen <ausgangsstand>   rechnet A2 zusätzlich im Ausgangsstand und nennt jede abweichende Variante und jeden Teil
//   env -i PATH="$PATH" HOME="$HOME" TZ=Europe/Berlin DATABASE_URL='postgresql://fiaon@127.0.0.1:54329/<kopie>?sslmode=require' \
//     SESSION_SECRET=<wie der Server> PRUEF_BASIS=http://127.0.0.1:5474 PORT=5474 npx tsx scripts/pruef-kapital-pruefvorbehalt.ts --lokal
//   … --laut   zeigt auch jede grüne Prüfung (sonst nur die roten)
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";

for (const k of ["BREVO_API_KEY", "MAKE_WEBHOOK_URL", "OPENAI_API_KEY"]) if (process.env[k]) { console.error(`ABBRUCH: ${k} ist gesetzt.`); process.exit(3); }
const arg = (n: string): string | null => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : null; };
const SKRIPT = fileURLToPath(import.meta.url);
const WURZEL = path.resolve(path.dirname(SKRIPT), "..");
/** SHA-256 eines Teils: Text roh, alles andere als JSON (undefined als eigener Wert). */
const sha = (x: unknown): string => createHash("sha256").update(typeof x === "string" ? x : JSON.stringify(x === undefined ? "__undefined__" : x)).digest("hex");

// ═══ A2 — DIE VARIANTENRECHNUNG (E-540) ═══════════════════════════════════════════════════════════════════
// NIE ÄNDERN — die Grundlinie hängt an jedem Zeichen dieser Rechnung (Daten, Reihenfolge, Teile, Schlüssel). Gerechnet am 01.12.2026
// auf dem Ausgangsstand (main 96fd37e3, vor E-540) mit genau dieser Rechnung, in einem eigenen Prozess mit fester Umgebung.
// Ändert sich der Wert, ändert sich ohne Schalter der Text oder die Antwort eines offenen oder angenommenen Vertrags: Ursache
// suchen (… --gegen <ausgangsstand>), nie still die Zahl tauschen.
// E-590 (17.12.2026): neue Grundlinie — Ursache: die neue Fassung „E-590“ (ITIN als eigene Leistung, KAPITAL_C_TEMPO_FASSUNG). Mit
// --gegen main 50bffbd1 (Grundlinie 32381d1e…) weichen genau 2304 von 3744 Varianten ab, und zwar NUR nie unterschriebene Zeilen:
// offen 1152, abgelaufen 576 (lesen die aktuelle Fassung), zurückgezogen ohne Prüfvermerk 576 (vor dem Einreichen zurückgezogen).
// Alle angenommenen Zeilen („angenommen-e512“, „angenommen-alt“) sind byte-gleich — der unterschriebene Wortlaut bleibt.
// E-594 (18.12.2026): neue Grundlinie — Ursache: die neue Fassung „E-594“ (Hotline statt der toten +41-Nummer in Belehrung und
// „Ihr Vertragspartner“, KAPITAL_C_TEMPO_FASSUNG). Mit --gegen main 1fc0883a (Grundlinie 8a43d436…) weichen genau 2304 von 3744
// Varianten ab, und zwar NUR nie unterschriebene Zeilen: offen 1152, abgelaufen 576, zurückgezogen 576. Alle angenommenen Zeilen
// („angenommen-e512“ 720, „angenommen-alt“ 720) sind byte-gleich.
// E-585 Nachtrag 8 (18.12.2026): neue Grundlinie — Ursache: London-Hotline (+44 20 4538 2727) in „Ihr Vertragspartner“ der Fassung
// E-594, jetzt aus dem festgeschriebenen Stand VERTRAG_HOTLINES["2026-12-18"] statt der Live-Liste. Mit --gegen main 7278ff29
// (Grundlinie de01942b…) weichen genau 2304 von 3744 Varianten ab, und zwar NUR nie unterschriebene Zeilen: offen 1152, abgelaufen
// 576, zurückgezogen 576. Alle angenommenen Zeilen sind byte-gleich. In Produktion hatte bis dahin niemand E-594 angenommen.
// E-686 (31.12.2026): neue Grundlinie — der Stand der Foto-Adresse (?v=…, E-645) zählt nicht mehr (ohneFotoStand). Nur er hatte die Zahl
// geändert: Mit --gegen main c197ebe5 (alte Rechnung dort genau a6693ab3…) sind alle 3744 Varianten byte-gleich.
const A2_GRUNDLINIE = "352633680fc40ee8383c8766ea2111aee98eb1da6a649eec1f6abeec2e7c5065";
const A2_ANZAHL = 3744;
const A2_MARKE = "E540-A2:";
// Die Hausporträts tragen einen Stand in der Adresse (?v=…, E-645). Ein neues Foto ist keine Änderung an Vertrag oder Antwort und zählt nicht.
const ohneFotoStand = (x: unknown): string => (typeof x === "string" ? x : JSON.stringify(x === undefined ? "__undefined__" : x)).replace(/(\/portraits\/[\w-]+\.\w+)\?v=[\w.-]+/g, "$1");
/** Dieselbe Umgebung wie pruef-mit-sperre.sh — Token und Fingerabdrücke hängen am SESSION_SECRET, also immer genau diese. */
const A2_UMGEBUNG: Record<string, string> = {
  HOME: process.env.HOME ?? "", PATH: process.env.PATH ?? "", TZ: "Europe/Berlin", CRONS: "aus", DOTENV_CONFIG_PATH: "/dev/null",
  SESSION_SECRET: "pruefstand", DATABASE_URL: "postgresql://pruef@127.0.0.1:9/keine",
};
const A2_KUNDE_ROH = {
  art: "privat", anrede: "Herr", vorname: "Max", nachname: "Mustermann", geburtsdatum: "1980-01-15", geburtsort: "Musterstadt", staatsangehoerigkeit: "deutsch",
  strasse: "Musterweg 1", plz: "12345", ort: "Musterstadt", land: "DE", email: "max.mustermann@beispiel.example", telefon: "",
  ausweise: [{ art: "reisepass", nummer: "C01X00T47", gueltigBis: "2033-01-01", behoerde: "Stadt Musterstadt" }, { art: "personalausweis", nummer: "T22000129", gueltigBis: "2032-05-05", behoerde: "Stadt Musterstadt" }],
};
const A2_KUNDE_DK_VOLL = { art: "privat", anrede: "Frau", vorname: "Erika", nachname: "Musterfrau", email: "erika.musterfrau@beispiel.example", geburtsdatum: "1985-03-04", geburtsort: "", staatsangehoerigkeit: "deutsch", strasse: "Musterweg 7", plz: "12345", ort: "Musterstadt", land: "DE", telefon: "", ausweise: [] };
const A2_KUNDE_DK_LEER = { art: "privat", anrede: "Frau", vorname: "Erika", nachname: "Musterfrau", email: "erika.musterfrau@beispiel.example" };
const A2_BUERGIN = { name: "Muster Partner LLC", bundesstaat: "Florida", anschrift: "1 Example Way, Miami, FL 33100, USA", registernummer: "L00000000000", vertreter: "Erika Muster", funktion: "Manager" };
const A2_ROH = [
  { buerginAktiv: false, buerginStandAm: "2026-10-19", unterlagen: [{ titel: "Reisepass", am: "2026-10-27" }, { titel: "Kontoauszug Oktober 2026", am: "2026-10-27" }] },
  { zahlungszielTage: 7, ddAbgeschlossen: false, unterlagen: [], buerginAktiv: true, buerginStandAm: "2026-10-30" },
  { staatenFassung: "E-465", bundesstaat: "Delaware", unterlagen: [{ titel: "Reisepass", am: "2026-10-27" }] },
];
const A2_BESTAND = {
  name: "MUSTER HOLDINGS LLC", bundesstaat: "Wyoming", registerNr: "2020-000000000", eingetragenAm: "2020-05-05", registerStatus: "Active", registerStand: "2026-11-10",
  daten: [{ label: "Registered Agent", wert: "Muster Agent LLC" }], gut: ["Gesellschaft im Register aktiv"], ordnung: ["Jahresmeldung 2025 nachholen"],
};
const A2_RAHMEN = { minUsd: 50_000, maxUsd: 250_000, schrittUsd: 5_000, gewaehltUsd: 150_000 };
const A2_FORMEN_OFFEN: Record<string, unknown>[] = [{}, { pruefVorbehalt: false }, { pruefVorbehalt: "ja" }, { pruefVorbehalt: 1 }];
// Eingefrorene Zeilen (angenommen, zurückgezogen, abgelaufen): dazu „auf altem Server angenommen“ — Parameter schon mit dem Schalter.
const A2_FORMEN_FEST: Record<string, unknown>[] = [...A2_FORMEN_OFFEN, { pruefVorbehalt: true }];
const A2_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15";
const A2_KONTEXT = { ip: "198.51.100.7", userAgent: A2_UA, leitung: false };
const A2_UNTERSCHRIFT = { art: "getippt", name: "Max Mustermann", am: "2026-11-30T13:05:00.000Z", ip: "203.0.113.7" };

interface A2Variante { key: string; sha: string; teile?: Record<string, string> }
interface A2Erg { baum: string; gesamt: string; anzahl: number; varianten: A2Variante[] }
/** E-540: alle Varianten OHNE Schalter in einem Baum — nur die Module dieses Baums (cwd = Baum, damit tsx „@shared“ dort auflöst). */
async function a2Varianten(baum: string, mitTeilen: boolean): Promise<A2Erg> {
  const C: any = await import(path.join(baum, "shared/fiaon-global-angebot-kapital-c.ts"));
  const KS: any = await import(path.join(baum, "server/lib/fiaon-global-angebot-kapital-c.ts"));
  const fang = async (f: () => unknown) => { try { return await f(); } catch (e) { return { WIRFT: e instanceof Error ? e.message : String(e) }; } };
  type Variante = { key: string; teile: () => Promise<Record<string, unknown>> };
  const varianten: Variante[] = [];
  for (let ri = 0; ri < A2_ROH.length; ri++) for (const ft of [false, true]) for (const kundeArt of ["voll", "dk-voll", "dk-leer"]) for (const bestand of [false, true])
    for (const rahmen of [false, true]) for (const ziel of [0, 7]) for (const dd of [true, false]) {
      const dk = kundeArt !== "voll";
      const kunde = kundeArt === "voll" ? A2_KUNDE_ROH : kundeArt === "dk-voll" ? A2_KUNDE_DK_VOLL : A2_KUNDE_DK_LEER;
      const basis = { ...C.KAPITAL_C_VORGABEN, ...A2_ROH[ri], fastTrackWahl: ft, datenVomKunden: dk, zahlungszielTage: ziel, ddAbgeschlossen: dd, unterschriftFrei: true,
        ...(bestand ? { bestand: A2_BESTAND } : {}), ...(rahmen ? { rahmenWahl: A2_RAHMEN } : {}) };
      for (let fi = 0; fi < A2_FORMEN_OFFEN.length; fi++) {
        const form = A2_FORMEN_OFFEN[fi];
        const key = `offen|roh${ri}|ft${+ft}|${kundeArt}|best${+bestand}|rahmen${+rahmen}|ziel${ziel}|dd${+dd}|form${fi}`;
        varianten.push({ key, teile: async () => {
          const roh = { ...basis, ...form };
          const zeile = { id: 7, angebot_ref: "FIAON-IA-CMUSTER", fassung: C.KAPITAL_C_FASSUNG, status: "offen", kunde, parameter: roh, buergin: A2_BUERGIN, gueltig_bis: "2099-12-31",
            created_at: "2026-11-20T10:00:00.000Z", updated_at_txt: "2026-11-20 10:00:00+00", schalter: null, erstellt_von: "Prüfstand" };
          const d = KS.kapitalCDatenAus(zeile);
          const par = d.parameter;
          const wahlMit = { llc: { wunsch: "MUSTER VENTURES", alternative1: "B VENTURES", alternative2: "" }, laufzeitJahre: 10, sofortBeginn: true, ...(par.fastTrackWahl ? { fastTrack: true } : {}) };
          const wahlOhne = { ...wahlMit, ...(par.fastTrackWahl ? { fastTrack: false } : {}) };
          const vermerk = (w: any) => ({ am: new Date("2026-11-30T13:05:00Z"), ip: "203.0.113.7", userAgent: "x", hash: "abc", wahl: w, unterschrift: A2_UNTERSCHRIFT });
          const plan = C.kapitalCPlan(par, 10);
          const pureD = { ref: "FIAON-IA-CMUSTER", fassung: C.KAPITAL_C_FASSUNG, kunde: d.kunde, buergin: d.buergin, parameter: C.kapitalCParameterAus(roh), gueltigBis: "2099-12-31" };
          const annahmeBody = (extra: Record<string, unknown>) => ({ laufzeitJahre: 10, llc: { wunsch: "MUSTER VENTURES", alternative1: "", alternative2: "" }, gelesen: true, sofortBeginn: true, ...(par.fastTrackWahl ? { fastTrack: true } : {}), unterschrift: { art: "getippt", name: `${d.kunde.vorname} ${d.kunde.nachname}` }, textHash: KS.kapitalCSichtHash(d), ...extra });
          return {
            parameterJson: JSON.stringify(C.kapitalCParameterAus(roh)),
            neuesAngebotJson: await fang(() => JSON.stringify(C.kapitalCNeuesAngebotParameter(roh))),
            datenJson: JSON.stringify(d),
            textHash: KS.kapitalCTextHash(d), sichtHash: KS.kapitalCSichtHash(d), textHashRein: KS.kapitalCTextHash(pureD),
            rumpf: C.kapitalCRumpfHtml(d, null), rumpfKurz: C.kapitalCRumpfHtml(d, null, { ausweiseGekuerzt: true }),
            rumpfVermerkMit: C.kapitalCRumpfHtml(d, vermerk(wahlMit)), rumpfVermerkOhne: C.kapitalCRumpfHtml(d, vermerk(wahlOhne)),
            ziffern: C.kapitalCZiffern(d), inhalt: C.kapitalCVertragInhalt(d), praeambel: C.kapitalCPraeambel(d), unterzeile: C.kapitalCVertragUnterzeile(d),
            seite: C.kapitalCSeite(d), seiteToken: C.kapitalCSeite(d, "TOKEN"),
            ueb10: C.kapitalCBestellUebersicht(d, 10), uebNull: C.kapitalCBestellUebersicht(d, null), uebMit: C.kapitalCBestellUebersicht(d, 10, true), uebOhne: C.kapitalCBestellUebersicht(d, 10, false),
            annahme: C.kapitalCAnnahmeTexte(d), garantie: C.kapitalCGarantie(par), garantieRoh: C.kapitalCGarantie({ ...par }),
            bestaetigung: [false, true].flatMap((fehlt) => [wahlMit, wahlOhne].map((w) => C.kapitalCBestaetigungAbsaetze(d, { wahl: w, angenommen: "30.11.2026 um 14:05 Uhr", llc: "MUSTER VENTURES LLC", reisepassFehlt: fehlt }))),
            schalterMit: KS.kapitalCSchalterBeiAnnahme(d, wahlMit, plan, A2_UNTERSCHRIFT), schalterOhne: KS.kapitalCSchalterBeiAnnahme(d, wahlOhne, plan, A2_UNTERSCHRIFT),
            pflicht: C.kapitalCPflichtFehlen(d), angabenFehlen: C.kapitalCAngabenFehlen(d),
            kundensicht: await fang(async () => (await KS.kapitalCKundenSicht("TOKEN", zeile)).body),
            kundensichtLeitung: await fang(async () => (await KS.kapitalCKundenSicht("TOKEN", zeile, { leitung: true })).body),
            liste: await fang(() => KS.kapitalCListenEintrag(zeile, { heute: "2026-12-01", aufrufe: null, teile: [] })),
            annehmenOhneLaufzeit: await fang(async () => (await KS.kapitalCAnnehmen(zeile, { ...annahmeBody({}), laufzeitJahre: 99 }, A2_KONTEXT, { zuViel: () => false }))),
            annehmenOhneSofort: await fang(async () => (await KS.kapitalCAnnehmen(zeile, annahmeBody({ sofortBeginn: false }), A2_KONTEXT, { zuViel: () => false }))),
            annehmenAltHash: await fang(async () => (await KS.kapitalCAnnehmen(zeile, annahmeBody({ textHash: "falsch" }), A2_KONTEXT, { zuViel: () => false }))),
            startAufgabe: C.kapitalCStartAufgabe({ angebotRef: "R", name: "Max Mustermann", parameter: par, bezahltAm: "2026-12-02", zweck: "FIAON-X", frist: { beginn: "2026-12-02", ende: "2027-01-27" }, llc: "MUSTER LLC", laufzeitJahre: 10, bestaetigung: { da: true, grund: null } }),
            meinAuftrag: C.kapitalCMeinAuftrag({ parameter: par, angenommenAm: "2026-12-01", teile: [], garantieErfuelltAm: null, erstattungAusgeloest: false, laufzeitJahre: 10 }),
          };
        } });
      }
      // Eingefrorene Zeilen: angenommen (mit/ohne schalter.tempoFassung), zurückgezogen, abgelaufen — nur mit dd aus ROH (weniger Varianten).
      if (!dd) continue;
      for (const art of ["angenommen-e512", "angenommen-alt", "zurueckgezogen", "abgelaufen"]) for (let fi = 0; fi < A2_FORMEN_FEST.length; fi++) {
        // {pruefVorbehalt:true} nur bei angenommenen Zeilen („auf altem Server angenommen“) — eine nie unterschriebene Zeile mit dem
        // Schalter (offen, abgelaufen, vor dem Einreichen zurückgezogen) liest die Prüftexte: so gewollt, kein Bestand.
        if (fi === 4 && !art.startsWith("angenommen")) continue;
        const form = A2_FORMEN_FEST[fi];
        const key = `${art}|roh${ri}|ft${+ft}|${kundeArt}|best${+bestand}|rahmen${+rahmen}|ziel${ziel}|form${fi}`;
        varianten.push({ key, teile: async () => {
          const roh = { ...basis, ...form };
          const angenommen = art.startsWith("angenommen");
          const schalter = angenommen || art === "zurueckgezogen"
            ? { llc: { wunsch: "MUSTER VENTURES LLC", alternative1: "B LLC", alternative2: "" }, laufzeitJahre: 10, sofortBeginn: true, ...(ft && !bestand ? { fastTrack: false } : {}), unterschrift: { art: "getippt", name: "Muster", am: "2026-11-03T09:09:51.575Z" }, ...(art === "angenommen-e512" ? { tempoFassung: "E-512" } : {}) }
            : null;
          const zeile = {
            id: 9, angebot_ref: "FIAON-IA-CMUSTR3", fassung: "IA-KAPITAL-2026-10-27-C", status: angenommen ? "angenommen" : art === "zurueckgezogen" ? "zurueckgezogen" : "offen",
            angenommen_am: angenommen ? "2026-11-03T09:09:51.575Z" : null, text_hash: angenommen ? "abc" : null, ip: angenommen ? "203.0.113.7" : null,
            kunde, parameter: roh, buergin: A2_BUERGIN, gueltig_bis: art === "abgelaufen" ? "2026-11-10" : "2099-12-31", frist_beginn: angenommen ? "2026-11-05" : null, frist_ende: angenommen ? "2026-12-31" : null,
            created_at: "2026-10-28T10:00:00.000Z", updated_at_txt: "x", schalter, auftrag_ref: null,
            zurueckgezogen_am: art === "zurueckgezogen" ? "2026-11-20T10:00:00.000Z" : null, zurueckgezogen_grund: art === "zurueckgezogen" ? "Muster" : null,
            verlauf: [{ am: "2026-11-03T09:10:00.000Z", wer: "System", was: "Muster" }],
          };
          const d = KS.kapitalCDatenAus(zeile); const w = KS.kapitalCWahlAus(zeile); const par = d.parameter;
          const vermerk = w ? { am: new Date(zeile.angenommen_am ?? "2026-11-03T09:09:51.575Z"), ip: "203.0.113.7", userAgent: "x", hash: "abc", wahl: w, unterschrift: w.unterschrift ?? A2_UNTERSCHRIFT } : null;
          return {
            datenJson: JSON.stringify(d), wahlJson: JSON.stringify(w),
            textHash: KS.kapitalCTextHash(d), rumpf: C.kapitalCRumpfHtml(d, null), rumpfVermerk: vermerk ? C.kapitalCRumpfHtml(d, vermerk) : null,
            seite: C.kapitalCSeite(d), ueb: C.kapitalCBestellUebersicht(d, 10), annahme: C.kapitalCAnnahmeTexte(d), garantie: C.kapitalCGarantie(par),
            bestaetigung: [false, true].map((fehlt) => C.kapitalCBestaetigungAbsaetze(d, { wahl: w, angenommen: "03.11.2026 um 10:09 Uhr", llc: "MUSTER VENTURES LLC", reisepassFehlt: fehlt })),
            liste: await fang(() => KS.kapitalCListenEintrag(zeile, { heute: "2026-12-01", aufrufe: null, teile: [] })),
            angenommenAntwort: angenommen ? await fang(async () => KS.kapitalCAngenommenAntwort(zeile)) : null,
            sichtZurAkte: angenommen ? await fang(async () => KS.kapitalCSichtZurAkte(zeile)) : null,
            fristAufgabe: angenommen ? await fang(() => KS.kapitalCFristAufgabeFuer(zeile, { schritt: "warnung14", tageBis: 14 })) : null,
          };
        } });
      }
    }
  const aus: A2Variante[] = [];
  for (const v of varianten) {
    const t = await v.teile();
    const teileSha: Record<string, string> = {};
    for (const [k, x] of Object.entries(t)) teileSha[k] = sha(ohneFotoStand(x));
    aus.push({ key: v.key, sha: sha(teileSha), ...(mitTeilen ? { teile: teileSha } : {}) });
  }
  return { baum, gesamt: sha(aus.map((v) => `${v.key}=${v.sha}`).join("\n")), anzahl: aus.length, varianten: aus };
}
/** E-540: A2 in einem eigenen Prozess — cwd = Baum (tsx löst „@shared“ über das tsconfig im cwd auf), feste Umgebung. */
function a2Rechnen(baum: string, mitTeilen: boolean): A2Erg {
  const tsx = path.join(baum, "node_modules/.bin/tsx");
  if (!existsSync(tsx)) throw new Error(`${baum}: node_modules/.bin/tsx fehlt`);
  const r = spawnSync(tsx, [SKRIPT, "--a2-kind", baum, ...(mitTeilen ? ["--a2-teile"] : [])], { cwd: baum, env: A2_UMGEBUNG, encoding: "utf8", maxBuffer: 512 * 1024 * 1024 });
  const zeile = String(r.stdout ?? "").split("\n").reverse().find((z) => z.startsWith(A2_MARKE));
  if (r.status !== 0 || !zeile) throw new Error(`A2 in ${baum}: Exit ${r.status} — ${String(r.stderr ?? "").slice(-1500)}`);
  return JSON.parse(zeile.slice(A2_MARKE.length)) as A2Erg;
}

// E-540: Kindprozess für A2 (nur von a2Rechnen gestartet) — rechnet, schreibt EINE Zeile mit der Marke und endet.
const A2_KIND = arg("--a2-kind");
if (A2_KIND) {
  globalThis.fetch = (async () => { throw new Error("Prüfstand: kein Netz"); }) as typeof fetch;
  const erg = await a2Varianten(A2_KIND, process.argv.includes("--a2-teile"));
  await new Promise<void>((fertig) => { process.stdout.write(`\n${A2_MARKE}${JSON.stringify(erg)}\n`, () => fertig()); });
  process.exit(0);
}

// ═══ KOPF UND WACHEN (wie pruef-kapital-fassung-c.ts) ═══════════════════════════════════════════════════════
// --lokal fährt Abschnitt G gegen eine Prüfstand-Kopie auf 127.0.0.1 — nie gegen eine fremde Datenbank, Netz nur zu 127.0.0.1.
const LOKAL = process.argv.includes("--lokal");
const GEGEN = arg("--gegen");
if (LOKAL) {
  let host = ""; try { host = new URL(String(process.env.DATABASE_URL)).hostname; } catch { /* unten */ }
  if (!["127.0.0.1", "localhost"].includes(host)) { console.error("ABBRUCH: --lokal läuft nur gegen eine Datenbank auf 127.0.0.1/localhost."); process.exit(2); }
  const echt = globalThis.fetch;
  globalThis.fetch = (async (u: any, i?: any) => {
    if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+\//.test(String(u?.url ?? u))) throw new Error("Prüfstand: Netz nur zu 127.0.0.1");
    return echt(u, i);
  }) as typeof fetch;
  // Die Bestellzeile entsteht über einen Rückruf an den eigenen Server (http://127.0.0.1:$PORT) — ohne PORT der des Prüfstands.
  if (!process.env.PORT) process.env.PORT = new URL(process.env.PRUEF_BASIS ?? "http://127.0.0.1:5474").port;
} else {
  process.env.DATABASE_URL = "postgres://pruefstand:ohne@127.0.0.1:1/keine-datenbank";
  globalThis.fetch = (async () => { throw new Error("Prüfstand: kein Netz"); }) as typeof fetch;
}

let gut = 0; const rot: string[] = [];
let teil = "Kopf"; const jeTeil = new Map<string, { gut: number; rot: number }>();
// E-540: --laut zeigt auch jede grüne Prüfung (Beleg für die Abnahme); ohne nur die roten.
const LAUT = process.argv.includes("--laut");
function ok(bed: unknown, text: string, fund: unknown = ""): void {
  const z = jeTeil.get(teil) ?? { gut: 0, rot: 0 }; jeTeil.set(teil, z);
  if (bed) { gut++; z.gut++; if (LAUT) console.log(`  grün  ${text}`); return; }
  z.rot++; rot.push(`${teil} · ${text}`);
  console.log(`  ROT   ${text}${fund !== "" ? `  →  ${typeof fund === "string" ? fund.slice(0, 700) : String(JSON.stringify(fund)).slice(0, 700)}` : ""}`);
}
const abschnitt = (kurz: string, t: string) => { teil = kurz; console.log(`\n── ${t} ${"─".repeat(Math.max(0, 72 - t.length))}`); };

const C = await import("../shared/fiaon-global-angebot-kapital-c");
const KS = await import("../server/lib/fiaon-global-angebot-kapital-c");
const KERN = await import("../server/lib/fiaon-global-angebot");
const W = await import("../shared/fiaon-global-wortregeln");
const WV = await import("../shared/fiaon-wortverbote");
const LAGE = await import("../shared/fiaon-chef-global-lage");
const { FIAON_FIRMA } = await import("../shared/fiaon-firma");
const P = C.KAPITAL_C_PRUEFUNG;

// ── Musterdaten für B–G (getrennt von A2: die Grundlinie dort hängt an ihren eigenen Daten) ─────────────────
const KUNDE_ROH = { art: "privat", anrede: "Herr", vorname: "Max", nachname: "Mustermann", geburtsdatum: "1980-01-15", geburtsort: "Musterstadt", staatsangehoerigkeit: "deutsch", strasse: "Musterweg 1", plz: "12345", ort: "Musterstadt", land: "DE", email: "max.mustermann@beispiel.example", telefon: "", ausweise: [{ art: "reisepass", nummer: "C01X00T47", gueltigBis: "2033-01-01", behoerde: "Stadt Musterstadt" }] };
const KUNDE_DK = { art: "privat", anrede: "Frau", vorname: "Erika", nachname: "Musterfrau", email: "erika.musterfrau@beispiel.example", geburtsdatum: "1985-03-04", geburtsort: "", staatsangehoerigkeit: "deutsch", strasse: "Musterweg 7", plz: "12345", ort: "Musterstadt", land: "DE", telefon: "", ausweise: [] };
const KUNDE_DK_LEER = { art: "privat", anrede: "Frau", vorname: "Erika", nachname: "Musterfrau", email: "erika.musterfrau@beispiel.example" };
const BUERGIN = { name: "Muster Partner LLC", bundesstaat: "Florida", anschrift: "1 Example Way, Miami, FL 33100, USA", registernummer: "L00000000000", vertreter: "Erika Muster", funktion: "Manager" };
const BESTAND = { name: "MUSTER HOLDINGS LLC", bundesstaat: "Wyoming", registerNr: "2020-000000000", eingetragenAm: "2020-05-05", registerStatus: "Active", registerStand: "2026-11-10", daten: [{ label: "Registered Agent", wert: "Muster Agent LLC" }], gut: ["Gesellschaft im Register aktiv"], ordnung: ["Jahresmeldung 2025 nachholen"] };
const RAHMEN = { minUsd: 50_000, maxUsd: 250_000, schrittUsd: 5_000, gewaehltUsd: 150_000 };
const ROH = [
  { buerginAktiv: false, buerginStandAm: "2026-10-19", unterlagen: [{ titel: "Reisepass", am: "2026-10-27" }] },
  { zahlungszielTage: 7, ddAbgeschlossen: false, unterlagen: [], buerginAktiv: true, buerginStandAm: "2026-10-30" },
  { staatenFassung: "E-465", bundesstaat: "Delaware", unterlagen: [{ titel: "Reisepass", am: "2026-10-27" }] },
];
const UNTERSCHRIFT = { art: "getippt" as const, name: "Max Mustermann", am: "2026-12-01T13:05:00.000Z", ip: "203.0.113.7" };
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_6) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Safari/605.1.15";
const zeileOffen = (parameter: unknown, kunde: unknown = KUNDE_ROH, extra: Record<string, unknown> = {}) => ({ id: 11, angebot_ref: "FIAON-IA-CMUSTER", fassung: C.KAPITAL_C_FASSUNG, status: "offen", kunde, parameter, buergin: BUERGIN, gueltig_bis: "2099-12-31", created_at: "2026-11-20T10:00:00.000Z", updated_at_txt: "x", schalter: null, ...extra }) as any;
/** Leerzeichen glätten — \s trifft auch das geschützte Leerzeichen (U+00A0) zwischen Zahl und Einheit. */
const flach = (s: unknown) => String(s ?? "").replace(/\s+/g, " ");
const ohneHtml = (h: string) => flach(String(h).replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'"));
const absText = (z: { absaetze: { art: string; text?: string; einleitung?: string; zeilen?: string[] }[] }[]) =>
  z.flatMap((x) => x.absaetze.flatMap((a) => (a.art === "p" ? [a.text ?? ""] : [a.einleitung ?? "", ...(a.zeilen ?? [])])));
const saetze = (t: string) => flach(t).split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ„])/).map((s) => s.trim()).filter(Boolean);
/** Alle Texte eines Werts — Funktionen werden mit Musterwerten aufgerufen (mehrere Formen), damit auch ihre Sätze geprüft werden. */
function sammle(wert: unknown, aus: string[] = []): string[] {
  if (typeof wert === "string") { if (wert.trim()) aus.push(wert); }
  else if (typeof wert === "function") {
    const probe = { anrede: "Sehr geehrter Herr Mustermann", eingegangen: "01.12.2026 um 14:05 Uhr", llc: "MUSTER VENTURES LLC", laufzeit: "zehn Jahren", bis: "8. Dezember 2026", datum: "01.12.2026",
      ref: "FIAON-IA-CMUSTER", name: "Max Mustermann", zeit: "01.12.2026 um 14:05 Uhr", gewaehlt: "Finanzierung 223.460 €", link: "https://fiaon.com/chef", bisLang: "8. Dezember 2026", email: "max@beispiel.example",
      mitPass: true, bisKurz: "08.12.", betrag: "3.289 €", wer: "Max Muster", tagKurz: "01.12.", rest: 2, grund: "Muster", satz: "gebounct", unterschriebenAm: "01.12.2026 14:05", ip: "203.0.113.7", hash: "a".repeat(64),
      eingangMailAm: "01.12. 14:06", zustellung: null, am: "01.12.2026", von: "Max Muster", informiert: true, eingang: "01.12.2026 um 14:05 Uhr" };
    for (const args of [[probe], ["Max Mustermann", "8. Dezember 2026"], ["3.289 €", "sofort"], ["Max Muster", "08.12.2026"], [true], [false], ["8. Dezember 2026", true]]) {
      try { sammle((wert as (...a: unknown[]) => unknown)(...args), aus); } catch { /* nicht mit diesen Werten */ }
    }
  }
  else if (Array.isArray(wert)) wert.forEach((x) => sammle(x, aus));
  else if (wert && typeof wert === "object") Object.values(wert).forEach((x) => sammle(x, aus));
  return aus;
}
/** Wortwand (Hausregeln + E-188): „Garantie“ nur als Hauptwort der Geld-zurück-Garantie, Zins-Satz der Ziffer 4 ausgenommen (wie 10j). */
function wandFunde(texte: Iterable<string>): string[] {
  const gebunden = (s: string) => /Geld-zurück-Garantie|Garantiefrist|Garantiefall/.test(s) && !/\bgarantier/i.test(s);
  const funde: string[] = [];
  for (const t of texte) for (const satz of saetze(t)) for (const f of W.globalWortPruefen(satz, ["aufgabe_an_betreuer"])) {
    if (/garant/i.test(f.treffer) && gebunden(satz)) continue;
    if (/verbotene Aussage 1/.test(f.hinweis) && /zinsfrei/.test(satz) && /siebzehnten Monat/.test(satz)) continue;
    funde.push(`„${satz.slice(0, 110)}“ → ${f.hinweis}`);
  }
  return funde;
}
/** Sätze, die es MIT Schalter gibt und ohne nicht — nur sie gehen auf E-540 zurück. */
const neueSaetze = (mit: string[], ohne: string[]) => { const alt = new Set(ohne.flatMap(saetze)); return mit.flatMap(saetze).filter((s) => !alt.has(s)); };

console.log(`E-540 Prüfvorbehalt · Baum ${WURZEL}${LOKAL ? " · --lokal" : ""}${GEGEN ? ` · --gegen ${GEGEN}` : ""}`);

// ═══ A RÜCKWÄRTS ═══════════════════════════════════════════════════════════════════════════════════════════
abschnitt("A", "A Rückwärts — ohne Schalter byte-gleich zum Ausgangsstand (main 96fd37e3)");
{
  // A1 — die vier Formen, die nicht schalten (Skript-Datei, Tippfehler, alte Werkzeuge)
  const leer = JSON.stringify(C.kapitalCParameterAus({}));
  const vorgabe = JSON.stringify(C.kapitalCParameterAus({ ...C.KAPITAL_C_VORGABEN }));
  for (const [name, form] of [["{}", {}], ["false", { pruefVorbehalt: false }], ["„ja“", { pruefVorbehalt: "ja" }], ["1", { pruefVorbehalt: 1 }]] as const) {
    const p = C.kapitalCParameterAus(form as any); const pv = C.kapitalCParameterAus({ ...C.KAPITAL_C_VORGABEN, ...form } as any);
    ok(!("pruefVorbehalt" in p) && JSON.stringify(p) === leer && !("pruefVorbehalt" in pv) && JSON.stringify(pv) === vorgabe, `A1 Parameterform ${name}: kein Schlüssel pruefVorbehalt, JSON gleich`);
  }
  // A2 — alle Varianten ohne Schalter, eigener Prozess, Grundlinie fest
  const t0 = Date.now();
  let neu: A2Erg | null = null;
  try { neu = a2Rechnen(WURZEL, !!GEGEN); } catch (e) { ok(false, "A2 Variantenrechnung lief durch", e instanceof Error ? e.message : String(e)); }
  if (neu) {
    console.log(`  A2 ${neu.anzahl} Varianten in ${Math.round((Date.now() - t0) / 1000)} s · Gesamt-SHA-256 ${neu.gesamt}`);
    ok(neu.anzahl === A2_ANZAHL, `A2 ${A2_ANZAHL} Varianten gerechnet (offen 1152 + eingefroren 2592)`, neu.anzahl);
    ok(neu.gesamt === A2_GRUNDLINIE, "A2 Gesamt-SHA-256 = Grundlinie des Ausgangsstands (Vertrag, Prüfsumme, Seite, Übersicht, Annahme, Bestätigung, Schalter, Kundensicht, Liste, Annahme-Fehlerwege, Aufgaben, „Mein Auftrag“, Antworten)",
      `${neu.gesamt} — Ursache suchen: … --gegen <ausgangsstand>`);
    const jeBasis = new Map<string, Set<string>>();
    for (const v of neu.varianten) { const b = v.key.replace(/\|form\d+$/, ""); const s = jeBasis.get(b) ?? new Set<string>(); s.add(v.sha); jeBasis.set(b, s); }
    const ungleich = [...jeBasis].filter(([, s]) => s.size !== 1).map(([b]) => b);
    ok(ungleich.length === 0 && jeBasis.size === 288 + 144 * 4, `A2 alle Parameterformen je Grundvariante gleich (${jeBasis.size} Grundvarianten; eingefroren mit {pruefVorbehalt:true} = „auf altem Server angenommen“)`, ungleich.slice(0, 5));
    if (GEGEN) {
      let alt: A2Erg | null = null;
      try { alt = a2Rechnen(path.resolve(GEGEN), true); } catch (e) { ok(false, "A2 --gegen: Rechnung im Ausgangsstand lief durch", e instanceof Error ? e.message : String(e)); }
      if (alt) {
        console.log(`  A2 Ausgangsstand ${alt.baum}: Gesamt-SHA-256 ${alt.gesamt} · ${alt.anzahl} Varianten`);
        const neuNach = new Map(neu.varianten.map((v) => [v.key, v]));
        const abw: string[] = [];
        for (const a of alt.varianten) {
          const n = neuNach.get(a.key);
          if (!n) { abw.push(`${a.key}: fehlt`); continue; }
          if (n.sha !== a.sha) abw.push(`${a.key}: ${Object.keys(a.teile ?? {}).filter((k) => a.teile?.[k] !== n.teile?.[k]).join(", ")}`);
        }
        // E-585 Nachtrag 8: je Zustand zählen — so sieht man auf einen Blick, ob ein angenommener Vertrag dabei ist.
        const jeZustand: Record<string, number> = {};
        for (const z of abw) { const k = z.split("|")[0]; jeZustand[k] = (jeZustand[k] ?? 0) + 1; }
        if (abw.length) console.log(`  A2 --gegen abweichend je Zustand: ${JSON.stringify(jeZustand)}`);
        ok(abw.length === 0 && alt.anzahl === neu.anzahl, `A2 --gegen: jede Variante und jeder Teil gleich wie im Ausgangsstand (${abw.length} abweichend)`, abw.slice(0, 8));
        ok(alt.gesamt === A2_GRUNDLINIE, "A2 --gegen: der Ausgangsstand ergibt die eingetragene Grundlinie", alt.gesamt);
      }
    }
  }
  // A3 — der bestehende Prüfstand der Fassung C bleibt, wie er ist (seine Grundlinien prüft er selbst)
  const fc = existsSync(path.join(WURZEL, "scripts/pruef-kapital-fassung-c.ts")) ? readFileSync(path.join(WURZEL, "scripts/pruef-kapital-fassung-c.ts"), "utf8") : "";
  ok(fc.includes('const GRUNDLINIE = "53e6f0498d92939a10b6d7f796b888bd10ace58c41838ecac4cb7c4935c5e85f"') && fc.includes('const GRUNDLINIE_12A = "4c8ca021dac8b410f5b29935b4059e5267b9f1efa88f96cebd3e3f91ea223d13"'),
    "A3 pruef-kapital-fassung-c.ts trägt die Grundlinien 10a (53e6f049…) und 12a (4c8ca021…) unverändert");
  console.log("  A3 Hinweis: pruef-kapital-fassung-c.ts bitte getrennt laufen lassen (rein und --lokal) — er muss unverändert grün sein;");
  console.log("     ohne Schalter nimmt der Klick dort wie heute sofort an.");
  // A4 — auf altem Server angenommen: der Schalter in den Parametern zählt nie, nur der Vermerk
  const rohA4 = { ...C.KAPITAL_C_VORGABEN, fastTrackWahl: true, datenVomKunden: true, unterschriftFrei: true, rahmenWahl: RAHMEN };
  const schalterA4 = { llc: { wunsch: "MUSTER VENTURES", alternative1: "", alternative2: "" }, laufzeitJahre: 10, sofortBeginn: true, fastTrack: true, unterschrift: UNTERSCHRIFT, tempoFassung: "E-512" };
  const zA4 = (parameter: unknown) => zeileOffen(parameter, KUNDE_DK, { status: "angenommen", angenommen_am: "2026-12-02T09:00:00.000Z", text_hash: "abc", ip: "203.0.113.7", schalter: schalterA4 });
  const dMitPar = KS.kapitalCDatenAus(zA4({ ...rohA4, pruefVorbehalt: true })); const dOhnePar = KS.kapitalCDatenAus(zA4(rohA4));
  const wA4 = KS.kapitalCWahlAus(zA4(rohA4))!;
  const vA4 = { am: new Date(UNTERSCHRIFT.am), ip: "203.0.113.7", userAgent: "x", hash: "abc", wahl: wA4, unterschrift: wA4.unterschrift! };
  ok(!("pruefVorbehalt" in dMitPar.parameter) && JSON.stringify(dMitPar) === JSON.stringify(dOhnePar) && KS.kapitalCTextHash(dMitPar) === KS.kapitalCTextHash(dOhnePar),
    "A4 auf altem Server angenommen (Parameter mit Schalter, Vermerk ohne Prüfung): kein Prüfvorbehalt, Daten und Prüfsumme wie ohne Parameter");
  const textA4 = (d: typeof dMitPar) => JSON.stringify([C.kapitalCRumpfHtml(d, vA4), C.kapitalCSeite(d), C.kapitalCBestellUebersicht(d, 10), C.kapitalCAnnahmeTexte(d), C.kapitalCGarantie(d.parameter),
    C.kapitalCBestaetigungAbsaetze(d, { wahl: wA4, angenommen: "02.12.2026 um 10:00 Uhr", llc: "MUSTER VENTURES LLC", reisepassFehlt: true })]);
  ok(textA4(dMitPar) === textA4(dOhnePar) && !/Auftragsbestätigung|Auftragsvermerk/.test(textA4(dMitPar)), "A4 Vertrag mit Vermerk, Seite, Übersicht, Annahme, Garantie, Bestätigung wortgleich — kein Prüftext");
  const antA4m = await KS.kapitalCAngenommenAntwort(zA4({ ...rohA4, pruefVorbehalt: true })); const antA4o = await KS.kapitalCAngenommenAntwort(zA4(rohA4));
  ok(JSON.stringify(antA4m) === JSON.stringify(antA4o) && String(antA4o.fertigZahlung).startsWith("Fällig mit Ihrem Auftrag"), "A4 Fertig-Ansicht wortgleich („Fällig mit Ihrem Auftrag“ wie bisher)", antA4m.fertigZahlung);
  ok(!("pruefung" in KS.kapitalCListenEintrag(zA4({ ...rohA4, pruefVorbehalt: true }), { heute: "2026-12-03", aufrufe: null, teile: [] })), "A4 Liste ohne Prüfblock");
}

// ═══ B PARAMETER ═══════════════════════════════════════════════════════════════════════════════════════════
abschnitt("B", "B Parameter — nur ein echtes true schaltet");
{
  const mit = C.kapitalCParameterAus({ pruefVorbehalt: true } as any);
  ok(mit.pruefVorbehalt === true && JSON.stringify(mit).endsWith(',"pruefVorbehalt":true}'), "B1 true erzeugt den Schlüssel (am Ende des JSON — das Parameter-JSON des Bestands bleibt gleich)");
  const formen = [{}, { pruefVorbehalt: false }, { pruefVorbehalt: "ja" }, { pruefVorbehalt: 1 }, { pruefVorbehalt: null }, { pruefVorbehalt: "true" }, { pruefVorbehalt: [true] }];
  ok(formen.every((f) => !("pruefVorbehalt" in C.kapitalCParameterAus(f as any))), "B1 {}, false, „ja“, 1, null, „true“, [true]: kein Schlüssel");
  ok(C.kapitalCParameterAus({}, mit).pruefVorbehalt === true && C.kapitalCParameterAus({ betragCents: 9_000_000 } as any, mit).pruefVorbehalt === true, "B1 zweiter Skriptlauf ohne den Schlüssel behält ihn (Basis)");
  ok(!("pruefVorbehalt" in C.kapitalCParameterAus({ pruefVorbehalt: false } as any, mit)), "B1 false in der Datei nimmt ihn weg");
  ok(!("pruefVorbehalt" in C.KAPITAL_C_VORGABEN), "B1 nicht in KAPITAL_C_VORGABEN (kapitalCAendern schreibt nie false in den Bestand)");
  const neuMit = C.kapitalCNeuesAngebotParameter({ pruefVorbehalt: true } as any);
  ok(neuMit.pruefVorbehalt === true && !("pruefVorbehalt" in C.kapitalCNeuesAngebotParameter({})), "B2 kapitalCNeuesAngebotParameter({pruefVorbehalt:true}) schaltet; ohne Schlüssel bleibt ein neues Angebot ohne");
  const lokal = C.kapitalCNeuesAngebotParameter({ datenVomKunden: true, fastTrackWahl: true, unterschriftFrei: true, buerginAktiv: true, buerginStandAm: "2026-11-01", rahmenWahl: RAHMEN, pruefVorbehalt: true } as any);
  ok(lokal.pruefVorbehalt === true && C.kapitalCParameterFehler(lokal) === null && !!lokal.rahmenWahl, "B2 Anlage mit Angaben vom Kunden, Fast-Track nach Wahl, Regler und Schalter ist gültig (Parameterprüfung)", C.kapitalCParameterFehler(lokal));
  ok(C.kapitalCParameterAus({ pruefVorbehalt: true, bestand: BESTAND, rahmenWahl: RAHMEN } as any).pruefVorbehalt === true, "B2 mit bestand und Regler bleibt der Schlüssel");
}

// ═══ C VERTRAG MIT SCHALTER ════════════════════════════════════════════════════════════════════════════════
abschnitt("C", "C Vertrag mit Schalter — Ziffer 9, vierzehn Ziffern, Wortlaut, Verweise, Prüfsumme, Vermerk (C1–C7)");
const VERBOTEN_RUMPF = ["bei der Annahme", "vor der Annahme", "nach der Annahme", "mit der Annahme", "Annahmevermerk", "bei Annahme dieses Vertrags", "ab Auftragserteilung"];
// Plan 4.1 mit der Korrektur der Kritik (Zugang der Auftragsbestätigung, § 148 BGB) — wörtlich.
const Z9_KERNSAETZE = [
  "Mit seiner Unterschrift und dem Knopf „Auftrag zahlungspflichtig erteilen“ gibt der Auftraggeber ein verbindliches Angebot zum Abschluss dieses Vertrags ab (Auftragserteilung).",
  "An dieses Angebot ist er sieben Tage ab seinem Eingang bei FIAON gebunden.",
  "FIAON bestätigt ihm den Eingang unverzüglich per E-Mail; diese Eingangsbestätigung ist noch keine Annahme.",
  "Der Vertrag kommt erst zustande, wenn FIAON das Angebot annimmt und dem Auftraggeber die Annahme per E-Mail mitteilt (Auftragsbestätigung).",
  "Fristen, die nach diesem Vertrag mit der Auftragserteilung beginnen, beginnen mit dem Zugang der Auftragsbestätigung.",
  "Geht dem Auftraggeber die Auftragsbestätigung nicht binnen sieben Tagen nach Eingang seines Angebots zu oder lehnt FIAON das Angebot ab, ist er nicht mehr gebunden; Kosten entstehen ihm nicht.",
  "Sein Widerrufsrecht nach Ziffer 10 bleibt unberührt.",
];
const neueVertragsSaetze = new Set<string>();
{
  const fehl = new Map<string, string[]>();
  const pruefe = (name: string, bed: unknown, wo: string, info?: unknown) => { const l = fehl.get(name) ?? []; fehl.set(name, l); if (!bed) l.push(info === undefined ? wo : `${wo} → ${String(JSON.stringify(info)).slice(0, 220)}`); };
  const verweisFehler = (ziffern: { nr: number; absaetze: unknown[] }[]) => {
    const anzahl = new Map(ziffern.map((z) => [z.nr, z.absaetze.length]));
    const aus: string[] = [];
    for (const t of absText(ziffern as any)) for (const m of t.matchAll(/Ziffer (\d+) Absatz (\d+)/g)) { const n = anzahl.get(Number(m[1])); if (!n || Number(m[2]) > n) aus.push(m[0]); }
    return aus;
  };
  // Der Unterschriftenblock steht zwischen der letzten Ziffer und der Anlage (Widerrufsbelehrung) — ohne Marke ein eigener Wert (nie „gleich“).
  const vorSchluss = (h: string) => { const i = h.indexOf('<div class="gv-unterschriften">'); return i >= 0 ? h.slice(0, i) : `FEHLT ${Math.random()}`; };
  const nachVermerk = (h: string) => { const i = h.indexOf('<section class="gv-anlage" id="anlage-widerruf">'); return i >= 0 ? h.slice(i) : `FEHLT ${Math.random()}`; };
  let kombis = 0;
  for (let ri = 0; ri < ROH.length; ri++) for (const ft of [false, true]) for (const kundeArt of ["voll", "dk", "dk-leer"]) for (const bestand of [false, true]) for (const rahmen of [false, true]) for (const ziel of [0, 7]) for (const dd of [true, false]) {
    const dk = kundeArt !== "voll"; const kunde = kundeArt === "voll" ? KUNDE_ROH : kundeArt === "dk" ? KUNDE_DK : KUNDE_DK_LEER;
    const basis = { ...C.KAPITAL_C_VORGABEN, ...ROH[ri], fastTrackWahl: ft, datenVomKunden: dk, zahlungszielTage: ziel, ddAbgeschlossen: dd, unterschriftFrei: true, ...(bestand ? { bestand: BESTAND } : {}), ...(rahmen ? { rahmenWahl: RAHMEN } : {}) };
    const dOhne = KS.kapitalCDatenAus(zeileOffen(basis, kunde));
    const dMit = KS.kapitalCDatenAus(zeileOffen({ ...basis, pruefVorbehalt: true }, kunde));
    const wo = `roh${ri}/ft${+ft}/${kundeArt}/best${+bestand}/rahmen${+rahmen}/ziel${ziel}/dd${+dd}`;
    kombis++;
    const z = C.kapitalCZiffern(dMit); const z9 = z.find((x) => x.nr === 9)!; const zO = C.kapitalCZiffern(dOhne); const zO9 = zO.find((x) => x.nr === 9)!;
    const a0 = z9.absaetze[0] as { text?: string }; const a1 = z9.absaetze[1] as { text?: string };
    pruefe("C1 Schalter gelesen (offene Zeile, Parameter)", dMit.parameter.pruefVorbehalt === true && !("pruefVorbehalt" in dOhne.parameter), wo);
    pruefe("C1 Ziffer 9 Titel „Zustandekommen, Laufzeit und Ende“", z9.titel === "Zustandekommen, Laufzeit und Ende" && z9.titel === P.vertrag.z9titel, wo, z9.titel);
    pruefe("C1 Ziffer 9 Absatz 1 = Klausel, alle Kernsätze wörtlich (Zugang, sieben Tage, keine Kosten, Widerruf)", a0.text === P.vertrag.z9absatz1 && Z9_KERNSAETZE.every((s) => (a0.text ?? "").includes(s)), wo, a0.text?.slice(0, 120));
    pruefe("C1 Ziffer 9 Absatz 2 beginnt mit „Der Vertrag beginnt mit dem Zugang der Auftragsbestätigung.“ (Kritik)", String(a1.text ?? "").startsWith("Der Vertrag beginnt mit dem Zugang der Auftragsbestätigung.") && z9.absaetze.length === zO9.absaetze.length + 1, wo, a1.text?.slice(0, 90));
    pruefe("C2 weiter vierzehn Ziffern, Inhaltsverzeichnis mit dem neuen Titel", z.length === 14 && zO.length === 14 && C.kapitalCVertragInhalt(dMit).find((x) => x.anker === "ziffer-9")?.titel === P.vertrag.z9titel && z.map((x) => x.nr).join() === zO.map((x) => x.nr).join(), wo);
    const rumpf = C.kapitalCRumpfHtml(dMit, null); const rumpfText = ohneHtml(rumpf); const abs = absText(z).join(" ");
    pruefe(`C3 im Rumpf ohne Vermerk und im Text kein ${VERBOTEN_RUMPF.join(" / ")}`, VERBOTEN_RUMPF.every((v) => !rumpfText.includes(v) && !abs.includes(v)), wo, VERBOTEN_RUMPF.filter((v) => rumpfText.includes(v) || abs.includes(v)));
    const zText = (nr: number) => flach(absText(z.filter((x) => x.nr === nr)).join(" "));
    pruefe("C4 Ziffer 6 „FIAON stellt die Rechnung mit der Auftragsbestätigung (Ziffer 9 Absatz 1)“", zText(6).includes("FIAON stellt die Rechnung mit der Auftragsbestätigung (Ziffer 9 Absatz 1)"), wo);
    pruefe("C4 Ziffer 4 Absatz 5 „ab Zugang der Auftragsbestätigung“ (Garantie)", zText(4).includes("Wochen ab Zugang der Auftragsbestätigung ausgezahlt"), wo);
    pruefe("C4 Ziffer 14 „mit der Auftragsbestätigung als PDF“", zText(14).includes("erhält ihn mit der Auftragsbestätigung als PDF per E-Mail"), wo);
    pruefe("C4 Widerrufsbelehrung (Anlage) wörtlich wie ohne Schalter", nachVermerk(rumpf) === nachVermerk(C.kapitalCRumpfHtml(dOhne, null)), wo);
    const vf = [...verweisFehler(z), ...verweisFehler(zO)];
    pruefe("C5 jedes „Ziffer N Absatz M“ zeigt auf einen vorhandenen Absatz (mit und ohne Schalter)", vf.length === 0, wo, vf);
    pruefe("C6 Prüfsumme mit Schalter ≠ ohne", KS.kapitalCTextHash(dMit) !== KS.kapitalCTextHash(dOhne), wo);
    const wahl = { llc: { wunsch: "MUSTER VENTURES", alternative1: "", alternative2: "" }, laufzeitJahre: 10, sofortBeginn: true, ...(dMit.parameter.fastTrackWahl ? { fastTrack: true } : {}) };
    const v0 = { am: new Date(UNTERSCHRIFT.am), ip: "203.0.113.7", userAgent: "x", hash: "abc", wahl, unterschrift: UNTERSCHRIFT };
    const vOffen = C.kapitalCRumpfHtml(dMit, v0); const vAn = C.kapitalCRumpfHtml(dMit, { ...v0, fiaon: { am: new Date("2026-12-03T09:00:00Z") } });
    pruefe("C6 der Vermerk („ausstehend“, „angenommen durch FIAON“) ändert nur den Unterschriftenblock — Präambel, Ziffern und Anlage gleich", vorSchluss(vOffen) === vorSchluss(rumpf) && vorSchluss(vAn) === vorSchluss(rumpf) && nachVermerk(vOffen) === nachVermerk(rumpf) && nachVermerk(vAn) === nachVermerk(rumpf), wo);
    pruefe("C6 Unterschriftenblock ohne Vermerk (zählt zur Prüfsumme): „Annahme durch die FIAON LTD …“, Platzhalter des Auftraggebers", rumpfText.includes(flach(P.vermerk.fiaonOffen(FIAON_FIRMA.director))) && rumpfText.includes("stehen dann hier im Auftragsvermerk") && rumpfText.includes(flach(P.vermerk.auftraggeberOffen(!!dMit.parameter.fastTrackWahl))) && !rumpfText.includes("Angebot der FIAON LTD"), wo);
    const tO = ohneHtml(vOffen); const tA = ohneHtml(vAn);
    pruefe("C6 Vermerk „ausstehend“ (4.2): Auftragsvermerk, Auftrag erteilt am …, Schlusszeile", vOffen.includes("<h3>Auftragsvermerk</h3>") && tO.includes("Auftrag erteilt am 01.12.2026 um 14:05 Uhr (Europe/Berlin) mit dem Knopf „Auftrag zahlungspflichtig erteilen“.") && tO.includes(P.vermerk.ausstehend) && !tO.includes("Angenommen durch"), wo);
    pruefe("C6 Vermerk „angenommen durch FIAON“ (4.2): Auftrags- und Annahmevermerk, FIAON-Spalte mit Tag, Schlusszeile", vAn.includes("<h3>Auftrags- und Annahmevermerk</h3>") && tA.includes("Angenommen durch FIAON am 03.12.2026 um 10:00 Uhr (Europe/Berlin) — mitgeteilt mit der Auftragsbestätigung per E-Mail (Ziffer 9 Absatz 1).") && tA.includes(flach(P.vermerk.fiaonAngenommen(FIAON_FIRMA.director, "03.12.2026"))) && !tA.includes(P.vermerk.ausstehend), wo);
    if (dMit.parameter.fastTrackWahl) pruefe("C6 Vermerk mit Wahl: „fällig mit Vertragsschluss“ (Kritik), nie „fällig mit dem Auftrag“", tO.includes("gewählt — fällig mit Vertragsschluss") && !tO.includes("fällig mit dem Auftrag"), wo);
    for (const s of neueSaetze(absText(z), absText(zO))) neueVertragsSaetze.add(s);
  }
  console.log(`  C ${kombis} Kombinationen · ${fehl.size} Prüfungen je Kombination · ${neueVertragsSaetze.size} neue Vertragssätze`);
  ok(kombis === 288 && fehl.size >= 17 && neueVertragsSaetze.size >= 10, "C Abdeckung: alle 288 Kombinationen, jede Prüfung gelaufen, neue Sätze gefunden", { kombis, pruefungen: fehl.size, saetze: neueVertragsSaetze.size });
  for (const [name, l] of fehl) ok(l.length === 0, `${name} (${kombis} Kombinationen)`, l.slice(0, 4));
}
// C7 — Wortwand: die neuen Sätze des Vertrags und alle Texte aus Plan Abschnitt 4 (Kunde gesiezt; intern ohne die Wortwand der Kunden)
const kundenTexteP = sammle([P.vertrag, P.vermerk, P.seite, P.angabenSub, P.uebersicht, P.annahme, P.eingang, P.eingangMail, P.bestaetigung, P.ablehnung, P.verfallMail, P.meldung]).map(flach);
const internTexteP = sammle([P.intern, P.chef]).map(flach);
{
  const funde = wandFunde([...neueVertragsSaetze, ...kundenTexteP]);
  ok(funde.length === 0, `C7 Wortwand (globalWortPruefen): ${neueVertragsSaetze.size} neue Vertragssätze und ${kundenTexteP.length} Kundentexte ohne Treffer`, funde.slice(0, 6));
  const kopplung = [...kundenTexteP, ...neueVertragsSaetze].map((t) => WV.kopplungFinden(t)).filter(Boolean);
  ok(kopplung.length === 0, "C7 keine Kopplung „Vertrag … an Zahlung“ (kopplungFinden)", kopplung.slice(0, 4));
  const alle = [...kundenTexteP, ...internTexteP, ...neueVertragsSaetze];
  ok(!alle.some((t) => /\bbis zu\b/i.test(t) || /garantier/i.test(t) || /empfehl|berat|Festpreis/i.test(t)), "C7 kein „bis zu“, „garantiert“, „empfehlen“, „Beratung“, „Festpreis“ (Kunde und intern)", alle.filter((t) => /\bbis zu\b|garantier|empfehl|berat|Festpreis/i.test(t)).slice(0, 3));
  const kunde = [...kundenTexteP, ...neueVertragsSaetze];
  ok(!kunde.some((t) => /\b\d+\s*(Tage|Tagen|Wochen|Werktag)/.test(t)), "C7 keine Frist mit Ziffer in Kundentexten („sieben“ als Wort)", kunde.filter((t) => /\b\d+\s*(Tage|Tagen|Wochen)/.test(t)).slice(0, 3));
  ok(!kundenTexteP.some((t) => /\b(du|dich|dir|dein\w*)\b/i.test(t)) && !kunde.some((t) => /(die|das|eine?)\s+(Bank|Institut)\s+entscheidet|entscheidet\s+(die|das)\s+(Bank|Institut)/i.test(t)), "C7 Kunden gesiezt, kein Satz „Bank/Institut entscheidet“ (E-468)");
  ok(!kunde.some((t) => /Vertrag\w*\s+(\S+\s+){0,3}(bestätigt|vorgemerkt)\b/i.test(t) || /meldet sich bei Ihnen/i.test(t)), "C7 kein „Vertrag … bestätigt/vorgemerkt“, kein „meldet sich bei Ihnen“");
  ok(internTexteP.some((t) => /\b(du|dein|deine|euch|eure?)\b/i.test(t)) && !internTexteP.some((t) => /\bSie haben\b/.test(t)), "C7 interne Texte an Justin geduzt");
}
// C8 — Grundlinie der Prüf-Fassung (Kritik #3, Hausregel „Vertragstexte der Fassung C nur mit neuem Schlüssel ändern“): der Vertrag,
// den ein Kunde mit Prüfvorbehalt unterschreibt, und der Vermerk, mit dem FIAON annimmt — eingefrorene Zeilen (Status „eingereicht“,
// Tempo-Fassung „E-512“, Prüf-Fassung „E-540“), alle 288 Kombinationen aus C. Gerechnet am 01.12.2026 auf dem E-540-Stand.
// NIE STILL TAUSCHEN: Ändert sich der Wert, liest sich ein eingereichter Auftrag anders als unterschrieben (die Annahme fiele dann auf das
// unterschriebene PDF zurück). Neuer Wortlaut = neuer Schlüssel (Tempo- oder Prüf-Fassung), alte Schlüssel lesen sich weiter wie heute.
const C8_GRUNDLINIE = "a6958d2dc3dab92b83896dab3dfdf415b60e27cc0256264e195c20c4e52d1d66";
{
  const teile: string[] = [];
  for (let ri = 0; ri < ROH.length; ri++) for (const ft of [false, true]) for (const kundeArt of ["voll", "dk", "dk-leer"]) for (const bestand of [false, true]) for (const rahmen of [false, true]) for (const ziel of [0, 7]) for (const dd of [true, false]) {
    const dk = kundeArt !== "voll"; const kunde = kundeArt === "voll" ? KUNDE_ROH : kundeArt === "dk" ? KUNDE_DK : KUNDE_DK_LEER;
    const basis = { ...C.KAPITAL_C_VORGABEN, ...ROH[ri], fastTrackWahl: ft, datenVomKunden: dk, zahlungszielTage: ziel, ddAbgeschlossen: dd, unterschriftFrei: true, ...(bestand ? { bestand: BESTAND } : {}), ...(rahmen ? { rahmenWahl: RAHMEN } : {}), pruefVorbehalt: true };
    const wahl = { llc: { wunsch: "MUSTER VENTURES", alternative1: "B VENTURES", alternative2: "" }, laufzeitJahre: 10, sofortBeginn: true, ...(ft ? { fastTrack: true } : {}) };
    const schalter = { ...wahl, unterschrift: UNTERSCHRIFT, tempoFassung: "E-512", pruefung: { fassung: "E-540", eingereichtAm: UNTERSCHRIFT.am, bindungBis: "2026-12-08" } };
    const dE = KS.kapitalCDatenAus(zeileOffen(basis, kunde, { status: "eingereicht", schalter, text_hash: "x", ip: "203.0.113.7" }));
    const v0 = { am: new Date(UNTERSCHRIFT.am), ip: "203.0.113.7", userAgent: "x", hash: "abc", wahl, unterschrift: UNTERSCHRIFT };
    teile.push(KS.kapitalCTextHash(dE), sha(C.kapitalCRumpfHtml(dE, v0)), sha(C.kapitalCRumpfHtml(dE, { ...v0, fiaon: { am: new Date("2026-12-03T09:00:00Z") } })));
  }
  const ist = sha(teile);
  console.log(`  C8 Prüf-Fassung E-540: ${teile.length / 3} Kombinationen · SHA-256 ${ist}`);
  ok(teile.length === 288 * 3 && ist === C8_GRUNDLINIE, "C8 Grundlinie der Prüf-Fassung (Kritik #3): Vertrag, Prüfsumme und Vermerk eines eingereichten und eines angenommenen Auftrags unverändert — Vertragstexte nur mit neuem Schlüssel ändern", ist);
}

// ═══ D SEITENTEXTE MIT SCHALTER ════════════════════════════════════════════════════════════════════════════
abschnitt("D", "D Seitentexte mit Schalter — Knopf, Übersicht (§ 312j), Informationen (Art. 246c), Fragen, Reisepass (D1–D8)");
{
  const fehl = new Map<string, string[]>();
  const pruefe = (name: string, bed: unknown, wo: string, info?: unknown) => { const l = fehl.get(name) ?? []; fehl.set(name, l); if (!bed) l.push(info === undefined ? wo : `${wo} → ${String(JSON.stringify(info)).slice(0, 220)}`); };
  const neueSeitenSaetze = new Set<string>();
  let kombis = 0;
  for (const ft of [false, true]) for (const dk of [false, true]) for (const bestand of [false, true]) for (const ziel of [0, 7]) for (const rahmen of [false, true]) {
    const basis = { ...C.KAPITAL_C_VORGABEN, fastTrackWahl: ft, datenVomKunden: dk, zahlungszielTage: ziel, unterschriftFrei: true, ...(rahmen ? { rahmenWahl: RAHMEN } : {}), ...(bestand ? { bestand: BESTAND } : {}) };
    const kunde = dk ? KUNDE_DK : KUNDE_ROH;
    const d = KS.kapitalCDatenAus(zeileOffen({ ...basis, pruefVorbehalt: true }, kunde)); const dO = KS.kapitalCDatenAus(zeileOffen(basis, kunde));
    const par = d.parameter; const wo = `ft${+ft}/dk${+dk}/best${+bestand}/ziel${ziel}/rahmen${+rahmen}`;
    kombis++;
    const a = C.kapitalCAnnahmeTexte(d); const zahlbar = ziel ? "binnen sieben Tagen" : "sofort";
    const satz = (betrag: string) => `Mit dem Klick erteilen Sie Ihren Auftrag verbindlich. Wir prüfen ihn persönlich und antworten innerhalb von sieben Tagen per E-Mail. Mit unserer Auftragsbestätigung kommt Ihr Vertrag zustande — dann erhalten Sie ihn als PDF und die Rechnung über ${betrag}, zahlbar ${zahlbar} per Überweisung.`;
    pruefe("D1 Satz unter dem Knopf wortgleich (Plan 4.3), Knopf „Auftrag zahlungspflichtig erteilen“ (§ 312j Abs. 3)", flach(a.unterKnopf) === flach(satz(C.kapitalCEur(C.kapitalCHeuteCents(par)))) && a.knopf === "Auftrag zahlungspflichtig erteilen", wo, a.unterKnopf);
    pruefe("D1 Satz ohne Fast-Track nur mit Wahl, mit dem Betrag ohne Fast-Track", par.fastTrackWahl ? flach(a.unterKnopfOhne ?? "") === flach(satz(C.kapitalCEur(C.kapitalCHeuteCents(par, false)))) : a.unterKnopfOhne === undefined, wo);
    for (const [uName, u] of [["10", C.kapitalCBestellUebersicht(d, 10)], ["null", C.kapitalCBestellUebersicht(d, null)], ["mit", C.kapitalCBestellUebersicht(d, 10, true)], ["ohne", C.kapitalCBestellUebersicht(d, 10, false)]] as const) {
      const labels = u.zeilen.map((x) => x.label); const i = labels.indexOf("Fällig mit unserer Auftragsbestätigung");
      pruefe("D2 Übersicht: „Fällig mit unserer Auftragsbestätigung“ (Kritik), direkt dahinter „Vertragsschluss“ (Plan 4.3, wortgleich)", i >= 0 && labels[i + 1] === "Vertragsschluss"
        && u.zeilen[i + 1].wert === "mit unserer Auftragsbestätigung per E-Mail — wir antworten innerhalb von sieben Tagen; vorher zahlen Sie nichts, und nehmen wir Ihren Auftrag nicht an, entstehen Ihnen keine Kosten", `${wo}/${uName}`, labels);
      pruefe("D2 Übersicht: „Rechnung mit unserer Auftragsbestätigung,“, nie „Fällig mit Ihrem Auftrag“ oder „Rechnung mit der Annahme“", i >= 0 && u.zeilen[i].wert.includes("Rechnung mit unserer Auftragsbestätigung,") && !labels.includes("Fällig mit Ihrem Auftrag") && !JSON.stringify(u).includes("Rechnung mit der Annahme"), `${wo}/${uName}`);
      pruefe("D2 Übersicht: Widerruf ab Vertragsschluss, Garantie ab unserer Auftragsbestätigung, jede Zeile einmal", u.zeilen.find((x) => x.label === "Widerruf")?.wert === "vierzehn Tage ab Vertragsschluss, Belehrung und Muster-Widerrufsformular in der Anlage" && /ab unserer Auftragsbestätigung/.test(u.zeilen.find((x) => /Garantie/.test(x.label))?.wert ?? "") && new Set(labels).size === labels.length, `${wo}/${uName}`);
    }
    const s = C.kapitalCSeite(d); const sO = C.kapitalCSeite(dO); const inf = s.informationen.zeilen; const iz = inf.findIndex((x) => x.titel === "Zahlung");
    pruefe("D3 Informationen: „Zahlung“ endet auf „vorher zahlen Sie nichts.“, dahinter „So kommt Ihr Vertrag zustande“ und „Eingaben prüfen und korrigieren“ (Kritik, Art. 246c Nr. 3)", iz >= 0 && inf[iz].text.endsWith("kommt mit unserer Auftragsbestätigung; vorher zahlen Sie nichts.") && inf[iz + 1]?.titel === "So kommt Ihr Vertrag zustande" && inf[iz + 1]?.text === P.seite.zustande.text && inf[iz + 2]?.titel === "Eingaben prüfen und korrigieren", wo, inf.map((x) => x.titel));
    pruefe("D3 „So kommt Ihr Vertrag zustande“: Angebot, Eingangsbestätigung, Zugang, sieben Tage, keine Kosten", /verbindliches Angebot/.test(P.seite.zustande.text) && /den Eingang bestätigen wir Ihnen sofort per E-Mail/.test(P.seite.zustande.text) && /geht Ihnen unsere Auftragsbestätigung in dieser Zeit nicht zu/.test(P.seite.zustande.text) && /sieben Tage/.test(P.seite.zustande.text) && /keine Kosten/.test(P.seite.zustande.text), wo);
    pruefe("D3 Widerrufsrecht und Vertragstext neu (Plan 4.3), Preise und Garantie „mit/ab unserer Auftragsbestätigung“", inf.find((x) => x.titel === "Widerrufsrecht")?.text === "Vierzehn Tage ab Vertragsschluss — also ab dem Zugang unserer Auftragsbestätigung. Belehrung und Muster-Widerrufsformular in der Anlage. Bei einem Widerruf nach Beginn zahlen Sie die bis dahin erbrachten Leistungen anteilig."
      && inf.find((x) => x.titel === "Vertragstext und Sprache")?.text === "Deutsch. Wir speichern den Vertragstext; Sie erhalten ihn mit unserer Auftragsbestätigung als PDF per E-Mail — Ihren unterschriebenen Auftrag schon mit der Eingangsbestätigung."
      && String(inf.find((x) => x.titel === "Die Preise")?.text).startsWith("Mit unserer Auftragsbestätigung fällig") && /ab unserer Auftragsbestätigung/.test(inf.find((x) => x.titel === "Geld-zurück-Garantie")?.text ?? ""), wo);
    const fr = s.fragen.liste; const wid = fr.find((x) => x.frage === "Kann ich widerrufen?");
    pruefe("D4 erste Frage „Wann gilt mein Auftrag?“ wortgleich (Plan 4.3)", fr[0]?.frage === "Wann gilt mein Auftrag?" && fr[0].antwort[0] === "Mit Ihrer Unterschrift erteilen Sie uns Ihren Auftrag verbindlich. Wir prüfen ihn persönlich und antworten innerhalb von sieben Tagen per E-Mail. Mit unserer Auftragsbestätigung kommt Ihr Vertrag zustande; mit ihr erhalten Sie auch die Rechnung."
      && fr[0].antwort[1] === "Vorher zahlen Sie nichts. Nehmen wir Ihren Auftrag nicht an, sind Sie frei, und es entstehen Ihnen keine Kosten." && fr.length === sO.fragen.liste.length + 1, wo);
    pruefe("D4 Widerrufsantwort: „ab Vertragsschluss, also ab unserer Auftragsbestätigung“, „Mit Ihrem Auftrag verlangen Sie“", !!wid && /Ja, binnen vierzehn Tagen ab Vertragsschluss, also ab unserer Auftragsbestätigung —/.test(wid.antwort[0]) && /Mit Ihrem Auftrag verlangen Sie/.test(JSON.stringify(wid)) && !/Mit Ihrer Annahme/.test(JSON.stringify(fr)), wo);
    const kundenSeite = JSON.stringify([s, a, C.kapitalCBestellUebersicht(d, 10), C.kapitalCAngabenTexte(par)]);
    pruefe("D5 kein „direkt nach der Unterschrift“, „vor der Annahme“, „erst danach hoch“, „nach der Unterschrift hoch“, „nach Ihrer Annahme“, „kommt mit der Annahme“ (Kritik)", !/direkt nach der Unterschrift|vor der Annahme|erst danach hoch|nach der Unterschrift hoch|nach Ihrer Annahme|kommt mit der Annahme/.test(kundenSeite), wo, (kundenSeite.match(/[^"]{0,60}(direkt nach der Unterschrift|vor der Annahme|erst danach hoch|nach der Unterschrift hoch|nach Ihrer Annahme|kommt mit der Annahme)[^"]{0,30}/) ?? [""])[0]);
    if (dk) pruefe("D5 Reisepass (Angaben vom Kunden): Unterlagen, Weg Schritt 1, Frage zu den Angaben, Schritt „Ihre Angaben“ — nach unserer Auftragsbestätigung", s.unterlagen.sub === P.seite.unterlagenSub && s.weg.liste[0].text.includes("Sie laden ihn nach unserer Auftragsbestätigung hoch.")
      && (fr.find((x) => x.frage === "Wofür brauchen Sie meine Angaben?")?.antwort[0] ?? "").includes("erst nach unserer Auftragsbestätigung hoch") && C.kapitalCAngabenTexte(par).sub === P.angabenSub, wo);
    pruefe("D6 Annahme-Texte: sub, sofortUnter, Vertragsleser, gesperrt (Plan 4.3)", a.sub.endsWith("— dann prüfen wir Ihren Auftrag und antworten innerhalb von sieben Tagen per E-Mail.") && a.sofortUnter.endsWith("können Sie den Auftrag deshalb nicht erteilen.") && a.leserKnopf === "Zum Auftrag" && a.leserSatz.startsWith("Ihren Auftrag erteilen Sie unten auf der Seite")
      && a.gesperrt === "Dieses Angebot wird gerade vervollständigt. Ihr Ansprechpartner gibt Ihnen Bescheid, sobald Sie Ihren Auftrag erteilen können.", wo, { sub: a.sub, leser: a.leserSatz });
    pruefe("D7 Beträge „mit unserer Auftragsbestätigung“ (Kritik): Investition, Regler, Fast-Track-Karten, Garantie auf der Seite", !/Mit Ihrem Auftrag|Fällig mit Ihrem Auftrag/.test(JSON.stringify([s.investition, s.rahmen ?? null, s.fastTrack ?? null])) && (!s.rahmen || s.rahmen.heuteLabel === "Mit unserer Auftragsbestätigung") && (!s.fastTrack || s.fastTrack.summeLabel === "Fällig mit unserer Auftragsbestätigung")
      && C.kapitalCGarantie(par).seite.includes("ab unserer Auftragsbestätigung") && C.kapitalCGarantie(par).info.includes("ab unserer Auftragsbestätigung") && C.kapitalCGarantie(par).uebersicht.includes("ab unserer Auftragsbestätigung") && C.kapitalCGarantie(par).vertrag === C.kapitalCGarantie(dO.parameter).vertrag, wo);
    const ks = (await KS.kapitalCKundenSicht("T", zeileOffen({ ...basis, pruefVorbehalt: true }, kunde))).body as any; const ksO = (await KS.kapitalCKundenSicht("T", zeileOffen(basis, kunde))).body as any;
    pruefe("D8 Kundensicht des Servers: Übersicht (auch je Wahl) mit „Vertragsschluss“, Angaben-Text, Vertrag mit Ziffer 9 neu, anderer Fingerabdruck", ks.uebersicht.zeilen.some((x: any) => x.label === "Vertragsschluss") && (!par.fastTrackWahl || (ks.uebersichtJe.mit.zeilen.some((x: any) => x.label === "Vertragsschluss") && ks.uebersichtJe.ohne.zeilen.some((x: any) => x.label === "Vertragsschluss")))
      && (!dk || ks.angaben.texte.sub === P.angabenSub) && ohneHtml(ks.html).includes("Zustandekommen, Laufzeit und Ende") && ks.textHash !== ksO.textHash && ks.annahme.knopf === "Auftrag zahlungspflichtig erteilen", wo);
    for (const x of neueSaetze(sammle([s, a, C.kapitalCBestellUebersicht(d, 10), C.kapitalCBestellUebersicht(d, null)]), sammle([sO, C.kapitalCAnnahmeTexte(dO), C.kapitalCBestellUebersicht(dO, 10), C.kapitalCBestellUebersicht(dO, null)]))) neueSeitenSaetze.add(x);
  }
  console.log(`  D ${kombis} Kombinationen · ${fehl.size} Prüfungen · ${neueSeitenSaetze.size} neue Seitensätze · ${kundenTexteP.length} Kundentexte und ${internTexteP.length} interne Texte aus Plan Abschnitt 4`);
  ok(kombis === 32 && fehl.size >= 15 && neueSeitenSaetze.size >= 20 && kundenTexteP.length >= 60 && internTexteP.length >= 40, "D Abdeckung: alle 32 Kombinationen, jede Prüfung gelaufen, neue Sätze gefunden", { kombis, pruefungen: fehl.size, saetze: neueSeitenSaetze.size, kunde: kundenTexteP.length, intern: internTexteP.length });
  for (const [name, l] of fehl) ok(l.length === 0, `${name} (${kombis} Kombinationen)`, l.slice(0, 4));
  const funde = wandFunde(neueSeitenSaetze);
  ok(funde.length === 0, `D Wortwand der ${neueSeitenSaetze.size} neuen Seitensätze ohne Treffer`, funde.slice(0, 6));
  const kopplung = [...neueSeitenSaetze].map((t) => WV.kopplungFinden(t)).filter(Boolean);
  ok(kopplung.length === 0, "D keine Kopplung „Vertrag … an Zahlung“ in den neuen Seitensätzen", kopplung.slice(0, 4));
  ok(![...neueSeitenSaetze].some((t) => /\bbis zu\b|garantier|\b\d+\s*(Tage|Tagen|Wochen)\b|\b(du|dein\w*)\b/i.test(t)), "D kein „bis zu“, kein „garantiert“, keine Frist mit Ziffer, gesiezt", [...neueSeitenSaetze].filter((t) => /\bbis zu\b|garantier|\b\d+\s*(Tage|Tagen|Wochen)\b|\b(du|dein\w*)\b/i.test(t)).slice(0, 3));
}

// ═══ E ZUSTÄNDE UND SERVER (rein, Fake-Zeilen) ═════════════════════════════════════════════════════════════
abschnitt("E", "E Zustände und Server — eingefroren, Bindung, Entscheidung, Liste, Lage, Mails, Antworten (E1–E11)");
{
  const roh = { ...C.KAPITAL_C_VORGABEN, fastTrackWahl: true, datenVomKunden: true, unterschriftFrei: true, rahmenWahl: RAHMEN, pruefVorbehalt: true };
  const { pruefVorbehalt: _schalter, ...rohOhne } = roh;
  const zO = zeileOffen(roh, KUNDE_DK);
  const dO = KS.kapitalCDatenAus(zO); const hO = KS.kapitalCTextHash(dO);
  const wahl = { llc: { wunsch: "MUSTER VENTURES", alternative1: "B VENTURES", alternative2: "" }, laufzeitJahre: 10, sofortBeginn: true, fastTrack: true };
  const sch = KS.kapitalCSchalterBeiAnnahme(dO, wahl, C.kapitalCPlan(dO.parameter, 10), UNTERSCHRIFT) as any;
  ok(sch.pruefung?.fassung === "E-540" && sch.pruefung.eingereichtAm === UNTERSCHRIFT.am && sch.pruefung.bindungBis === "2026-12-08" && sch.tempoFassung === C.KAPITAL_C_TEMPO_FASSUNG && sch.fastTrack === true,
    "E1 Schalter beim Einreichen: Prüfvermerk (Fassung, Eingang = Unterschrift, Bindung bis Eingangstag + sieben) und Tempo-Fassung", sch.pruefung);
  ok(!("pruefung" in (KS.kapitalCSchalterBeiAnnahme(KS.kapitalCDatenAus(zeileOffen(rohOhne, KUNDE_DK)), wahl, C.kapitalCPlan(dO.parameter, 10), UNTERSCHRIFT) as any)), "E1 ohne Schalter kein Prüfvermerk im Schalter (JSON wie bisher)");
  const zE = { ...zO, status: "eingereicht", fassung: dO.fassung, text_hash: hO, ip: "203.0.113.7", user_agent: UA, schalter: sch, gueltig_bis: "2026-11-30" };
  const dE = KS.kapitalCDatenAus(zE);
  ok(dE.parameter.pruefVorbehalt === true && dE.parameter.tempoFassung === C.KAPITAL_C_TEMPO_FASSUNG && KS.kapitalCTextHash(dE) === hO, "E1 eingereicht: Tempo-Fassung und Prüfvorbehalt aus dem Vermerk — Prüfsumme = die beim Einreichen");
  ok(KS.kapitalCDatenAus({ ...zE, schalter: { ...sch, tempoFassung: "E-487" } }).parameter.tempoFassung === "E-487", "E1 eingereicht mit Vermerk „E-487“ bleibt „E-487“ (E-487-Lehre)");
  ok(KS.kapitalCDatenAus({ ...zE, parameter: rohOhne }).parameter.pruefVorbehalt === true && KS.kapitalCTextHash(KS.kapitalCDatenAus({ ...zE, parameter: rohOhne })) === hO, "E1 eingereicht: der Vermerk zählt, auch wenn die Parameter den Schalter nicht (mehr) tragen");
  ok(KS.kapitalCDatenAus({ ...zE, schalter: JSON.stringify(JSON.stringify(sch)) }).parameter.pruefVorbehalt === true, "E1 schalter als JSON-Text im jsonb (Falle E-238) wird gelesen");
  const { pruefung: _p, ...schOhne } = sch;
  ok(!("pruefVorbehalt" in KS.kapitalCDatenAus({ ...zE, schalter: schOhne }).parameter), "E1 eingereicht ohne Prüfvermerk: kein Prüfvorbehalt aus den Parametern");
  // E2 — Bindung nach §§ 187 Abs. 1, 188 Abs. 1 BGB, Berliner Zeit nur über formatToParts
  ok(C.kapitalCBindungBis("2026-12-01T13:05:00Z") === "2026-12-08" && C.kapitalCBindungBis("2026-12-01T23:30:00Z") === "2026-12-09" && C.kapitalCBindungBis("2026-12-28T10:00:00Z") === "2027-01-04", "E2 Bindung bis: Berliner Eingangstag + sieben (über Mitternacht und Jahreswechsel)");
  ok(C.kapitalCBindungBis("2027-03-27T23:30:00Z") === "2027-04-04" && C.kapitalCBerlinTag("2026-03-29T00:30:00Z") === "2026-03-29" && C.kapitalCBerlinMinuten(new Date("2026-12-01T19:00:00Z")) === 20 * 60 && C.kapitalCBerlinMinuten(new Date("2026-07-01T22:30:00Z")) === 30,
    "E2 Berliner Zeit (formatToParts): Sommer- und Winterzeit, Zeitumstellung, Mitternacht");
  ok(C.kapitalCBindungRest("2026-12-08", "2026-12-08") === 0 && C.kapitalCBindungRest("2026-12-06", "2026-12-08") === 2 && C.kapitalCBindungRest("2026-12-09", "2026-12-08") === -1, "E2 Rest der Bindung: 0 = letzter Tag, negativ = vorbei");
  // E3 — wer darf was, wann
  const pr = C.kapitalCPruefungAus(sch)!;
  const E = (heute: string, extra: Record<string, unknown> = {}) => C.kapitalCEntscheidungPruefen({ status: "eingereicht", pruefung: pr, heute, hashGleich: true, ...extra });
  ok(["2026-12-01", "2026-12-04", "2026-12-07"].every((h) => E(h).annehmen === null && E(h).ablehnen === null && E(h).hinweis === null), "E3 Tag 0 bis 6: annehmen und ablehnen frei, kein Hinweis");
  ok(E("2026-12-08").annehmen === null && E("2026-12-08").hinweis === P.chef.letzterTag && E("2026-12-08", { minuten: 20 * 60 }).hinweis === P.chef.letzterTagAbend && E("2026-12-08", { minuten: 19 * 60 + 59 }).hinweis === P.chef.letzterTag, "E3 Tag 7 (letzter Tag): frei mit Hinweis — ab 20:00 der deutliche Hinweis (Kritik)");
  ok(E("2026-12-09").annehmen === P.chef.bindungVorbei("08.12.2026") && E("2026-12-09").ablehnen === null && /sieben Tage sind am 08\.12\.2026 abgelaufen/.test(String(E("2026-12-09").annehmen)), "E3 Tag 8: annehmen gesperrt (§ 150 Abs. 1 BGB), ablehnen frei");
  ok(E("2026-12-03", { hashGleich: false }).annehmen === null && E("2026-12-03", { hashGleich: false }).hinweis === P.chef.textGeaendert, "E3 Prüfsumme anders: frei mit Hinweis — angenommen wird dann der unterschriebene Auftrag (Rückfall, Kritik)");
  ok(C.kapitalCEntscheidungPruefen({ status: "offen", pruefung: pr, heute: "2026-12-02", hashGleich: true }).annehmen === P.chef.nurEingereichtAnnehmen && C.kapitalCEntscheidungPruefen({ status: "angenommen", pruefung: pr, heute: "2026-12-02", hashGleich: true }).ablehnen === P.chef.nurEingereichtAblehnen
    && C.kapitalCEntscheidungPruefen({ status: "eingereicht", pruefung: null, heute: "2026-12-02", hashGleich: true }).annehmen === P.chef.nurEingereichtAnnehmen, "E3 anderer Status oder ohne Prüfvermerk: beide gesperrt");
  ok(C.kapitalCPruefungAus({ pruefung: { eingereichtAm: "kein Datum", bindungBis: "2026-12-08" } }) === null && C.kapitalCPruefungAus({ pruefung: { eingereichtAm: "2026-12-01T13:05:00Z", bindungBis: "08.12.2026" } }) === null && C.kapitalCPruefungAus(null) === null && C.kapitalCPruefungAus({ pruefung: [] }) === null && C.kapitalCPruefungAus({}) === null,
    "E3 Prüfvermerk: kaputte Werte → null (dann gesperrt, Aufgabe an die Technik)");
  // E4 — die Liste der Leitung
  const L = KS.kapitalCListenEintrag(zE, { heute: "2026-12-03", aufrufe: null, teile: [] }) as any;
  ok(L.status === "eingereicht" && typeof L.link === "string" && L.link.includes("/business/angebot/") && L.annahmeBereit === false && L.knoepfe.annehmen === null && L.knoepfe.ablehnen === null && L.knoepfe.aendern === "Nur solange das Angebot offen ist.",
    "E4 Liste bei „eingereicht“: Link, nicht unterschreibbar, Knöpfe frei, „ändern“ gesperrt", L.knoepfe);
  ok(L.pruefung?.bindungBis === "2026-12-08" && L.pruefung.tageRest === 5 && L.pruefung.statusText === "Eingereicht — bitte prüfen" && L.pruefung.email === "erika.musterfrau@beispiel.example"
    && /^Unterschrieben am 01\.12\.2026 14:05 · IP 203\.0\.113\.7 · Prüfsumme [0-9a-f]{16}… · bindend bis 08\.12\.2026 \(noch fünf Tage\) · Eingangsbestätigung noch nicht raus$/.test(L.pruefung.zeile),
  "E4 Prüfblock: Zeile (Plan 4.8), Rest, Status, E-Mail", L.pruefung?.zeile);
  ok(L.pruefung.annehmenHinweis === P.chef.annehmenHinweis("erika.musterfrau@beispiel.example") && L.pruefung.ablehnungBetreff === "Ihr Auftrag bei FIAON Global (FIAON-IA-CMUSTER)" && L.pruefung.ablehnungVorschau.length === 4 /* E-680: später noch einmal */ && !/Grund/.test(JSON.stringify(L.pruefung.ablehnungVorschau)),
    "E4 Formulare: Hinweis zum Annehmen, Vorschau der Ablehnungs-Mail (ohne Grund)");
  ok(KS.kapitalCListenEintrag(zE, { heute: "2026-12-09", aufrufe: null, teile: [] }).knoepfe && (KS.kapitalCListenEintrag(zE, { heute: "2026-12-09", aufrufe: null, teile: [] }) as any).knoepfe.annehmen === P.chef.bindungVorbei("08.12.2026")
    && (KS.kapitalCListenEintrag(zE, { heute: "2026-12-07", aufrufe: null, teile: [] }) as any).pruefung.zeile.includes("(noch ein Tag)"), "E4 nach der Bindung „Auftrag annehmen“ gesperrt; „noch ein Tag“");
  const mitEingang = { ...zE, schalter: { ...sch, pruefung: { ...sch.pruefung, eingangMailAm: "2026-12-01T13:06:00.000Z", eingangZustellung: "gebounct" } } };
  ok(/Eingangsbestätigung raus 01\.12\. 14:06 · NICHT zugestellt \(gebounct\)$/.test((KS.kapitalCListenEintrag(mitEingang, { heute: "2026-12-03", aufrufe: null, teile: [] }) as any).pruefung.zeile), "E4 Zeile zeigt die Zustellung der Eingangsbestätigung (Kritik)");
  // E5 — Status
  ok(KERN.angebotStatusAus(zE, "2026-12-03") === "eingereicht" && KERN.angebotStatusAus({ ...zE, gueltig_bis: "2020-01-01" }, "2026-12-03") === "eingereicht" && KERN.angebotStatusAus({ ...zO, gueltig_bis: "2026-11-30" }, "2026-12-03") === "abgelaufen", "E5 „eingereicht“ wird nie „abgelaufen“ (gueltig_bis vorbei) — „offen“ schon");
  // E6 — die Lage im Chefbüro (Phase „pruefen“)
  {
    const a = LAGE.lageAngebotAus(L)!;
    const heute = "2026-12-03";
    const s0 = LAGE.angebotSchritt(a, heute); const s6 = LAGE.angebotSchritt(a, "2026-12-07"); const s7 = LAGE.angebotSchritt(a, "2026-12-08");
    const m = LAGE.mandantenBauen([a], [], heute);
    ok(LAGE.angebotPhase(a) === ("pruefen" as any) && (a as any).pruefung?.bindungBis === "2026-12-08" && (a as any).pruefung?.eingereichtAm === UNTERSCHRIFT.am, "E6 Lage: Phase „pruefen“, Prüfvermerk aus der Liste", { phase: LAGE.angebotPhase(a), pruefung: (a as any).pruefung });
    ok(!!s0 && s0.ton === "uns" && s0.ueberfaellig === false && /annehmen oder ablehnen/.test(s0.schritt) && s0.bis === "2026-12-08" && !!s6 && s6.ueberfaellig === true && !!s7 && s7.ueberfaellig === true && s7.ton === "uns",
      "E6 Lage: wir sind dran („annehmen oder ablehnen“), überfällig ab Rest ≤ 1", [s0, s6?.ueberfaellig, s7?.schritt]);
    ok(m.length === 1 && m[0].phase === ("pruefen" as any) && m[0].kannVerlaengern === false && LAGE.nachfassArt({ phase: "pruefen" as any, gelesen: a.gelesen, gueltigBis: a.gueltigBis }, heute) === null && LAGE.auftragswertRechnen(m).offen.anzahl === 1,
      "E6 Lage: nicht verlängerbar, kein Nachfass-Entwurf an jemanden, der unterschrieben hat, Auftragswert in „offen“", { kannVerlaengern: m[0]?.kannVerlaengern, offen: LAGE.auftragswertRechnen(m).offen });
  }
  // E7 — die Annahme des Kunden mit Schalter (ohne Datenbank: falscher Fingerabdruck beendet den Weg vor dem PDF)
  const KONTEXT = { ip: "198.51.100.7", userAgent: UA, leitung: false };
  const body = (extra: Record<string, unknown>) => ({ laufzeitJahre: 10, llc: wahl.llc, gelesen: true, fastTrack: true, sofortBeginn: true, unterschrift: { art: "getippt", name: "Erika Musterfrau" }, textHash: KS.kapitalCSichtHash(dO), ...extra });
  const fehltSofort = await KS.kapitalCAnnehmen(zO, body({ sofortBeginn: false }), KONTEXT, { zuViel: () => false });
  const altHash = await KS.kapitalCAnnehmen(zO, body({ textHash: "falsch" }), KONTEXT, { zuViel: () => false });
  ok(fehltSofort.status === 400 && fehltSofort.body.error === P.annahme.fehltSofortWahl && fehltSofort.body.error === "Bitte bestätigen Sie, dass wir sofort — vor Ablauf der Widerrufsfrist — beginnen. Ohne diese Bestätigung können Sie den Auftrag nicht erteilen.", "E7 ohne Haken „sofort“: „… können Sie den Auftrag nicht erteilen.“ (Plan 4.3)", fehltSofort);
  ok(altHash.status === 409 && altHash.body.code === "GEAENDERT", "E7 falscher Fingerabdruck → 409 GEAENDERT vor der Datenbank", altHash);
  const ohneSchalter = await KS.kapitalCAnnehmen(zeileOffen(rohOhne, KUNDE_DK), body({ sofortBeginn: false }), KONTEXT, { zuViel: () => false });
  ok(ohneSchalter.status === 400 && ohneSchalter.body.error === C.KAPITAL_C_ANNAHME.fehltSofortWahl, "E7 ohne Schalter der Satz wie bisher");
  // E8 — die Auftragsbestätigung (§ 312f) ist mit Schalter unsere Annahme
  const best0 = C.kapitalCBestaetigungAbsaetze(dE, { wahl, angenommen: "x", llc: "MUSTER VENTURES LLC", reisepassFehlt: true });
  const best1 = C.kapitalCBestaetigungAbsaetze(dE, { wahl, angenommen: "x", llc: "MUSTER VENTURES LLC", reisepassFehlt: true, pruefEingegangen: "01.12.2026" });
  const best2 = C.kapitalCBestaetigungAbsaetze(dE, { wahl, angenommen: "x", llc: "MUSTER VENTURES LLC", reisepassFehlt: true, pruefEingegangen: "01.12.2026", pruefRueckfall: true });
  ok(best1[0] === "Sehr geehrte Frau Musterfrau, vielen Dank für Ihr Vertrauen. Wir haben Ihren Auftrag vom 01.12.2026 geprüft und nehmen ihn hiermit an — damit ist Ihr Vertrag mit FIAON Global geschlossen, mit Ihrer Gesellschaft MUSTER VENTURES LLC."
    && best1[1].includes("Ihren Vertrag mit Ihrem Auftrag und unserer Annahme") && !best1[1].includes("Annahmevermerk") && best1.length === best0.length && best1.slice(2).join("|") === best0.slice(2).join("|"),
  "E8 mit Prüfvorbehalt: Absatz 1 = die Annahme (Plan 4.5), Absatz 2 „mit Ihrem Auftrag und unserer Annahme“, Rest wie bisher", best1.slice(0, 2));
  ok(best2[1].includes("Ihren Vertrag mit Ihrem Auftrag") && !best2[1].includes("unserer Annahme") && best0[0].includes("den Sie am x angenommen haben") && JSON.stringify(best0) === JSON.stringify(C.kapitalCBestaetigungAbsaetze(dE, { wahl, angenommen: "x", llc: "MUSTER VENTURES LLC", reisepassFehlt: true, pruefEingegangen: "" })),
    "E8 Rückfall: Absatz 2 ohne „unserer Annahme“; ohne Angabe byte-gleich wie bisher (Grundlinie 12a)");
  ok(P.bestaetigung.betreff("FIAON-IA-CMUSTER") === "Ihr Auftrag ist angenommen — Ihr Vertrag mit FIAON Global (FIAON-IA-CMUSTER)" && P.bestaetigung.titel === "Ihre Auftragsbestätigung", "E8 Betreff und Titel der Auftragsbestätigung (Plan 4.5)");
  // E9 — Eingangsbestätigung (§ 312i) und Ablehnung
  const M = C.kapitalCEingangMail({ ref: "FIAON-IA-CMUSTER", kunde: dE.kunde, parameter: dE.parameter, wahl, eingereichtAm: UNTERSCHRIFT.am, bindungBis: "2026-12-08", llc: "MUSTER VENTURES LLC", ansprech: { name: "Max Muster", telefon: "+49 000 000", email: "team@beispiel.example" } });
  // Gegenlese D8: kein Antwort-Datum („spätestens am …“) mehr — die Folge: bis zum Ende der Bindung die Auftragsbestätigung.
  // E-597 (18.12.2026): das Prüf-Erlebnis — Betreff/Titel/Vorzeile neu, ein Absatz zur Compliance dazu; Pflichtsätze unverändert.
  ok(M.betreff === "Ihr Vorhaben ist in der Prüfung — Eingang bestätigt (FIAON-IA-CMUSTER)" && M.titel === "Ihr Vorhaben ist in der Prüfung" && M.preheader === "Ihr Auftrag ist bei uns eingegangen — Ihr Ergebnis meist schon innerhalb weniger Stunden."
    && M.absaetze[0] === "Sehr geehrte Frau Musterfrau, vielen Dank für Ihren Auftrag. Er ist am 01.12.2026 um 14:05 Uhr bei uns eingegangen — mit Ihrer Gesellschaft MUSTER VENTURES LLC und einer Laufzeit von zehn Jahren."
    && M.absaetze[1] === "Ihre Unterlagen liegen jetzt bei unserer Compliance; sie prüft Ihr Vorhaben mit Vorrang, gemeinsam mit unserer Geschäftsführung. Ihr Ergebnis erhalten Sie meist schon innerhalb weniger Stunden, sonst innerhalb von ein bis drei Werktagen — persönlich von Ihrem Ansprechpartner."
    && M.absaetze[2] === "Nehmen wir Ihren Auftrag bis zum 8. Dezember 2026 an, erhalten Sie unsere Auftragsbestätigung per E-Mail — mit ihr kommt Ihr Vertrag zustande, und Sie erhalten Ihren Vertrag als PDF und die Rechnung."
    && M.absaetze[3] === "Vorher zahlen Sie nichts. Nehmen wir Ihren Auftrag nicht an, sind Sie frei, und es entstehen Ihnen keine Kosten."
    && M.absaetze[4] === "Im Anhang finden Sie Ihren unterschriebenen Auftrag als PDF. Diese Nachricht bestätigt den Eingang Ihres Auftrags; sie ist noch keine Annahme.",
  "E9 Eingangsbestätigung: Betreff, Absätze (D8: kein Antwort-Datum), Pflichtsatz „sie ist noch keine Annahme“ (Plan 4.5)", M);
  ok(M.anhang === "FIAON_Global_Auftrag_FIAON-IA-CMUSTER.pdf" && M.knopf === "Ihren Auftrag ansehen" && M.daten.map((x) => x.label).join("|") === "Ihre Prüfung|Eingegangen am|Ihre Gesellschaft|Laufzeit der Finanzierung|Fällig nach unserer Auftragsbestätigung" && /Max Muster/.test(M.fussnote),
    "E9 Eingangsbestätigung: Daten, Knopf, Anhang, Ansprechpartner");
  const AB = C.kapitalCAblehnungMail({ ref: "FIAON-IA-CMUSTER", kunde: dE.kunde, eingereichtAm: UNTERSCHRIFT.am, ansprech: null });
  ok(AB.betreff === "Ihr Auftrag bei FIAON Global (FIAON-IA-CMUSTER)" && AB.absaetze[0] === "Sehr geehrte Frau Musterfrau, vielen Dank für Ihr Vertrauen und Ihren Auftrag vom 01.12.2026."
    && AB.absaetze[1] === "Nach sorgfältiger Prüfung können wir ihn leider nicht annehmen. Ein Vertrag ist damit nicht zustande gekommen; Sie sind an Ihren Auftrag nicht mehr gebunden, und es entstehen Ihnen keine Kosten." && AB.absaetze.length === 3 && AB.absaetze[2].includes("zu einem späteren Zeitpunkt noch einmal") && !/Grund/.test(JSON.stringify(AB)),
  "E9 Ablehnung: höflich, ohne Grund, keine Kosten (Plan 4.6)", AB);
  const VM = C.kapitalCVerfallMail({ ref: "FIAON-IA-CMUSTER", kunde: dE.kunde, eingereichtAm: UNTERSCHRIFT.am, ansprech: { name: "Max Muster", telefon: "+49 000 000", email: "team@beispiel.example" } });
  ok(VM.betreff === "Ihr Auftrag bei FIAON Global (FIAON-IA-CMUSTER)" && VM.absaetze.length === 3 && VM.absaetze[0] === "Sehr geehrte Frau Musterfrau, vielen Dank für Ihr Vertrauen und Ihren Auftrag vom 01.12.2026."
    && VM.absaetze[1].startsWith("Leider konnten wir ihn nicht innerhalb der sieben Tage bestätigen.") && VM.absaetze[1].endsWith("es entstehen Ihnen keine Kosten.")
    && VM.absaetze[2] === "Möchten Sie weitermachen, schreiben Sie uns kurz — wir melden uns persönlich bei Ihnen." && !/neues Angebot/.test(JSON.stringify(VM)) && /Max Muster/.test(VM.fussnote) && !/Grund/.test(JSON.stringify(VM)),
  "E9 Verfall: höfliche Mitteilung, kein Vertrag, keine Kosten — ohne Zusage eines neuen Angebots (Justin 01.12.2026, Gegenlese D7)", VM);
  ok(wandFunde([...M.absaetze, M.preheader, ...AB.absaetze, AB.preheader, ...VM.absaetze, VM.preheader]).length === 0 && [...M.absaetze, ...AB.absaetze, ...VM.absaetze].every((t) => !WV.kopplungFinden(t)), "E9 Wortwand und Kopplung der drei Mails");
  // B4 — die Antwort für einen eingereichten Auftrag (Eingangsansicht der Kundenseite)
  const ant = await KS.kapitalCEingereichtAntwort(zE) as any;
  ok(ant.eingereicht === true && ant.zahlungsseite === null && ant.rechnungUrl === null && ant.meinAuftrag === null && ant.privat.reisepass === null && ant.angenommenAm === null && ant.auftragRef === null && ant.teil1Bezahlt === false
    && ant.bindungBis === "2026-12-08" && ant.eingereichtAm === UNTERSCHRIFT.am && typeof ant.vertragUrl === "string" && /\/vertrag\.pdf$/.test(ant.vertragUrl),
  "B4 Eingangsantwort: keine Zahlungsseite, keine Rechnung, kein „Mein Auftrag“, kein Reisepass; Eingang, Bindung, PDF des Auftrags", ant);
  ok(ant.fertigTitel === "Danke, Frau Musterfrau. Ihr Vorhaben ist jetzt in der Prüfung." && ant.fertigText === "Ihr Auftrag ist bei uns eingegangen und liegt jetzt bei unserer Compliance. Ihr Ergebnis erhalten Sie meist schon innerhalb weniger Stunden, sonst innerhalb von ein bis drei Werktagen — persönlich von Ihrem Ansprechpartner. Nehmen wir Ihren Auftrag bis zum 8. Dezember 2026 an, erhalten Sie unsere Auftragsbestätigung per E-Mail an erika.musterfrau@beispiel.example — mit ihr kommt Ihr Vertrag zustande, und Sie erhalten Ihren Vertrag als PDF und die Rechnung. Sonst sind Sie frei."
    && ant.fertigZahlung === "Vorher zahlen Sie nichts. Nehmen wir Ihren Auftrag nicht an, entstehen Ihnen keine Kosten.", "B4 Titel, Text (D8: kein Antwort-Datum), Zahlsatz (Plan 4.4)", ant.fertigText);
  ok(ant.privat.eingang.schritte.length === 4 && ant.privat.eingang.schritteTitel === "So geht es weiter" && ant.privat.eingang.schritte[0].text === "Mit Vorrang, gemeinsam mit unserer Geschäftsführung — meist schon innerhalb weniger Stunden, sonst innerhalb von ein bis drei Werktagen. Nehmen wir Ihren Auftrag bis zum 8. Dezember 2026 an, erhalten Sie unsere Auftragsbestätigung; sonst sind Sie frei." && ant.privat.dateien.vertrag === "Ihr unterschriebener Auftrag (PDF)" && ant.privat.dateien.rechnung === ""
    && ant.privat.eingang.daten.map((x: any) => x.label).join("|") === "Eingegangen am|Ihre Finanzierung|Laufzeit der Finanzierung|Fast-Track|Fällig nach unserer Auftragsbestätigung" && ant.privat.eingang.hinweis === "Eine Bestätigung des Eingangs schicken wir Ihnen per E-Mail.",
  "B4 Daten und vier Schritte (mit Reisepass, Angaben vom Kunden)", ant.privat?.eingang);
  const antOhnePass = await KS.kapitalCEingereichtAntwort({ ...zE, parameter: { ...roh, datenVomKunden: false }, kunde: KUNDE_ROH }) as any;
  ok(antOhnePass.privat.eingang.schritte.length === 3 && !/Reisepass/.test(JSON.stringify(antOhnePass.privat.eingang.schritte)), "B4 ohne Angaben vom Kunden: drei Schritte, kein Reisepass");
  // Schlussmeldung (Kundenlink 410) und Angaben-Texte
  ok(KS.kapitalCSchlussMeldung({ status: "zurueckgezogen", schalter: { pruefung: { ...pr, ergebnis: "abgelehnt" } } } as any) === "Ihren Auftrag konnten wir leider nicht annehmen. Ein Vertrag ist nicht zustande gekommen, und es entstehen Ihnen keine Kosten. Bei Fragen erreichen Sie uns unter support@fiaon.com."
    && KS.kapitalCSchlussMeldung({ status: "zurueckgezogen", schalter: { pruefung: { ...pr, ergebnis: "verfallen" } } } as any) === "Ihren Auftrag konnten wir nicht innerhalb von sieben Tagen annehmen. Ein Vertrag ist nicht zustande gekommen; Sie sind an Ihren Auftrag nicht mehr gebunden, und es entstehen Ihnen keine Kosten. Bei Fragen erreichen Sie uns unter support@fiaon.com."
    && KS.kapitalCSchlussMeldung({ status: "zurueckgezogen", schalter: {} } as any) === null && KS.kapitalCSchlussMeldung({ status: "offen", schalter: { pruefung: { ...pr, ergebnis: "abgelehnt" } } } as any) === null,
  "B9 Kundenlink nach Ablehnung/Verfall: eigener ruhiger Satz (Plan 4.6); ohne Vermerk wie bisher");
  ok(P.meldung.angaben === "Ihr Auftrag liegt uns zur Prüfung vor — Ihre Angaben lassen sich hier nicht mehr ändern. Hat sich etwas geändert, schreiben Sie uns bitte kurz." && P.meldung.rahmen.startsWith("Ihr Auftrag liegt uns zur Prüfung vor — der Rahmen lässt sich hier nicht mehr ändern.") && P.meldung.reisepass.startsWith("Ihren Reisepass laden Sie hoch, sobald wir Ihren Auftrag angenommen haben"),
    "B9 Meldungen bei „eingereicht“ (Angaben, Rahmen, Reisepass — Plan 4.6)");
  ok(C.kapitalCAngabenTexte({}) === C.KAPITAL_C_ANGABEN && C.kapitalCAngabenTexte({ pruefVorbehalt: true }).sub === P.angabenSub, "Angaben-Texte: ohne Schalter dasselbe Objekt, mit Schalter der Reisepass nach unserer Auftragsbestätigung");
  // nach der Entscheidung: abgelehnt, verfallen, angenommen
  const zZ = { ...zE, status: "zurueckgezogen", schalter: { ...sch, pruefung: { ...sch.pruefung, ergebnis: "abgelehnt", am: "2026-12-03T10:00:00.000Z", von: "Max Muster", grund: "Muster-Grund", mitteilen: true, mitgeteiltAm: "2026-12-03T10:00:05.000Z" } } };
  const LZ = KS.kapitalCListenEintrag(zZ, { heute: "2026-12-03", aufrufe: null, teile: [] }) as any;
  ok(LZ.pruefung?.ergebnisZeile === "Abgelehnt am 03.12.2026 von Max Muster: Muster-Grund · Kunde per E-Mail informiert" && LZ.pruefung.statusText === "Abgelehnt" && !("annehmen" in LZ.knoepfe) && LZ.link === null && KS.kapitalCDatenAus(zZ).parameter.pruefVorbehalt === true && KS.kapitalCTextHash(KS.kapitalCDatenAus(zZ)) === hO,
    "Liste nach der Ablehnung: Zeile (Plan 4.8), keine Knöpfe, kein Link; Daten eingefroren (Prüfsumme wie eingereicht)", LZ.pruefung?.ergebnisZeile);
  const zV = { ...zE, status: "zurueckgezogen", schalter: { ...sch, pruefung: { ...sch.pruefung, ergebnis: "verfallen", am: "2026-12-09T08:00:00.000Z", von: "System" } } };
  ok((KS.kapitalCListenEintrag(zV, { heute: "2026-12-09", aufrufe: null, teile: [] }) as any).pruefung?.ergebnisZeile === "Nicht rechtzeitig angenommen — die Bindung endete am 08.12.2026. Der Kunde ist frei; für einen neuen Anlauf ein neues Angebot anlegen (Skript)." && LZ.pruefung && (KS.kapitalCListenEintrag(zV, { heute: "2026-12-09", aufrufe: null, teile: [] }) as any).pruefung.statusText === "Nicht angenommen (Frist)",
    "Liste nach dem Verfall: Zeile und Status (Plan 4.8)");
  const zAP = { ...zE, status: "angenommen", angenommen_am: "2026-12-03T10:00:00.000Z", parameter: rohOhne, schalter: { ...sch, pruefung: { ...sch.pruefung, ergebnis: "angenommen", am: "2026-12-03T10:00:00.000Z", von: "Max Muster" } } };
  // Gegenlese M3: Ohne Akte (also ohne Auftragsbestätigung) zeigt die Kundenseite weiter die Eingangsansicht — die Fertig-Ansicht
  // „Fällig mit unserer Auftragsbestätigung“ (mit Zahlung und Rechnung) erst nach der Bestätigung: G14 (Datenbank). Bindung hier in
  // der Zukunft, damit der Fall nicht vom Tag des Laufs abhängt (nach dem Ende der Bindung: der ruhige Satz, Teil N).
  const zAPw = { ...zAP, schalter: { ...zAP.schalter, pruefung: { ...zAP.schalter.pruefung, bindungBis: "2099-12-31" } } };
  const dAP = KS.kapitalCDatenAus(zAP); const antAP = await KS.kapitalCAngenommenAntwort(zAPw) as any; const LAP = KS.kapitalCListenEintrag(zAP, { heute: "2026-12-04", aufrufe: null, teile: [] }) as any;
  ok(dAP.parameter.pruefVorbehalt === true && KS.kapitalCTextHash(dAP) === hO && antAP.eingereicht === true && antAP.zahlungsseite === null && antAP.rechnungUrl === null && antAP.fertigZahlung === P.eingang.zahlung && LAP.pruefung?.ergebnis === "angenommen" && !("annehmen" in LAP.knoepfe),
    "angenommen mit Prüfvorbehalt: Vermerk zählt (Prüfsumme = beim Einreichen), ohne Auftragsbestätigung weiter die Eingangsansicht (M3), Liste ohne Knöpfe", antAP.fertigZahlung);
  // E10 — Teil 2 rechnet ab der Annahme durch FIAON (angenommen_am)
  const tz = C.kapitalCTeil2Pruefen({ status: "angenommen", parameter: dE.parameter, angenommenAm: "2026-12-03", heute: "2026-12-10", teil1Bezahlt: true, vorhanden: null } as any, { datum: "2026-12-02" }) as any;
  ok(!tz.ok && /vor der Annahme \(03\.12\.2026\)/.test(tz.error), "E10 Teil 2: ein Datum vor der Annahme durch FIAON wird abgewiesen", tz);
  // E11 — die E-Mail steht nicht im Vertragstext (Kritik: korrigierbar, ohne die Prüfsumme zu ändern)
  const zMail = { ...zE, kunde: { ...KUNDE_DK, email: "erika.neu@beispiel.example" } };
  ok(KS.kapitalCTextHash(KS.kapitalCDatenAus(zMail)) === hO && !C.kapitalCRumpfHtml(dE, null).includes("erika.musterfrau@beispiel.example"), "E11 E-Mail-Adresse steht nicht im Vertragstext — korrigieren ändert die Prüfsumme nicht");
  // E12 — Kritik #1: Ein älterer Arbeitsstand des Skripts verliert den Schalter still (Verlauf „an“, Parameter ohne) → gesperrt, nie ein
  // Sofort-Vertrag. Ohne Marke (alle Angebote vor E-540) und nach „ausdrücklich entfernt“ bleibt alles wie bisher. Die Seite hier nur
  // in der Vorschau der Leitung (sie legt keine Aufgabe an — ohne Datenbank); den Klick selbst prüft F14 (Quelltext) und G13 (--lokal).
  {
    const an12 = { am: "2026-12-01T09:00:00.000Z", wer: "Skript", was: P.intern.markeAn, pruefVorbehalt: true };
    const aus12 = { am: "2026-12-01T10:00:00.000Z", wer: "Skript", was: P.intern.markeAus, pruefVorbehalt: false };
    const alt12 = { am: "2026-12-01T11:00:00.000Z", wer: "Skript angebot-kapital-anlegen", was: "geändert: Parameter, Kunde", alterHash: "x" };
    const mitV = (verlauf: unknown, par: Record<string, unknown> = rohOhne) => zeileOffen(par, KUNDE_DK, { verlauf });
    const weg = (z: any) => KS.kapitalCPruefVorbehaltVerloren(z, KS.kapitalCDatenAus(z).parameter);
    ok(weg(mitV([an12, alt12])) && weg(mitV(JSON.stringify([an12, alt12]))) && !weg(mitV([])) && !weg(mitV(null)) && !weg(mitV([alt12])) && !weg(mitV([an12, aus12, alt12])) && !weg(mitV([an12, alt12], roh))
      && !weg({ ...mitV([an12, alt12]), status: "eingereicht", schalter: sch }) && !weg({ ...mitV([an12, alt12]), status: "zurueckgezogen" }),
    "E12 verloren nur bei: offen, letzte Marke „an“, Parameter ohne Schalter (auch Verlauf als JSON-Text) — nicht ohne Marke, nach „aus“, mit Schalter, nach dem Einreichen");
    const sicht12 = async (z: any) => (await KS.kapitalCKundenSicht("T", z, { leitung: true })).body as any;
    const sV = await sicht12(mitV([an12, alt12])); const s0 = await sicht12(mitV([])); const sA = await sicht12(mitV([an12, aus12, alt12])); const sOhne = await sicht12(zeileOffen(rohOhne, KUNDE_DK));
    ok(sV.annahmeBereit === false && sV.gesperrtGrund === sV.annahme.gesperrt && sV.fehlt.includes(P.intern.verlorenFehlt) && !/Auftrag erteilen Sie|Prüfvorbehalt/.test(sV.gesperrtGrund),
      "E12 Seite bei verlorenem Schalter: gesperrt mit dem ruhigen Satz „wird gerade vervollständigt“, die Leitung sieht den Grund", { grund: sV.gesperrtGrund, fehlt: sV.fehlt });
    ok(JSON.stringify(sA) === JSON.stringify(s0) && JSON.stringify(s0) === JSON.stringify(sOhne) && !s0.fehlt.includes(P.intern.verlorenFehlt), "E12 ohne Marke, mit leerem Verlauf und nach „ausdrücklich entfernt“: Seite byte-gleich wie bisher");
    const liste12 = (z: any) => KS.kapitalCListenEintrag(z, { heute: "2026-12-03", aufrufe: null, teile: [] }) as any;
    const lV = liste12(mitV([an12, alt12])); const l0 = liste12(mitV([])); const lA = liste12(mitV([an12, aus12, alt12]));
    ok(lV.fehlt.includes(P.intern.verlorenFehlt) && lV.annahmeBereit === false && JSON.stringify(l0.fehlt) === JSON.stringify(lA.fehlt) && l0.annahmeBereit === lA.annahmeBereit && !l0.fehlt.includes(P.intern.verlorenFehlt),
      "E12 Liste: „Fehlt für die Annahme: Prüfvorbehalt ging verloren …“, nicht annahmebereit — ohne Marke wie bisher", lV.fehlt);
  }
  // E13 — Kritik #11: die Mail „Ihr Auftrag liegt uns vor“ des Honorarrechners (DE/EN) — Eingang und Frist aus dem Prüfvermerk, Wortwand
  {
    const VK = await import("../server/lib/fiaon-global-verkauf");
    const prV = { eingereichtAm: "2026-12-01T13:05:00Z", bindungBis: "2026-12-08" };
    const de = VK.verkaufAuftragVorhandenTexte("de", { anrede: "Herr", vorname: "Max", nachname: "Mustermann" }, "FIAON-IA-CMUSTER", prV);
    const deOhne = VK.verkaufAuftragVorhandenTexte("de", { anrede: "", vorname: "Erika", nachname: "Musterfrau" }, "FIAON-IA-CMUSTER", null);
    const en = VK.verkaufAuftragVorhandenTexte("en", { anrede: "Frau", vorname: "Erika", nachname: "Musterfrau" }, "FIAON-IA-CMUSTER", prV);
    // Gegenlese D8: die Folge statt eines Antwort-Datums — ohne Prüfvermerk wortgleich wie bisher.
    ok(de.betreff === "Ihr Auftrag liegt uns vor (FIAON-IA-CMUSTER)" && de.absaetze[0] === "Sehr geehrter Herr Mustermann,"
      && de.absaetze[1] === "vielen Dank für Ihre Anfrage. Ihr Auftrag vom 01.12.2026 liegt uns bereits vor — wir prüfen ihn persönlich. Nehmen wir ihn bis zum 8. Dezember 2026 an, erhalten Sie unsere Auftragsbestätigung per E-Mail; sonst sind Sie frei, und es entstehen Ihnen keine Kosten."
      && deOhne.absaetze[1] === "vielen Dank für Ihre Anfrage. Ihr Auftrag liegt uns bereits vor — wir prüfen ihn persönlich und antworten Ihnen per E-Mail."
      && en.absaetze[0] === "Dear Ms Musterfrau," && en.absaetze[1] === "thank you for your enquiry. Your order of 1 December 2026 is already with us — we are reviewing it personally. If we accept it by 8 December 2026, you will receive our order confirmation by email; otherwise you are free, and you will incur no costs."
      && !/at the latest|spätestens/.test(JSON.stringify([de, en])) && !/Angebot wartet|unterschreiben/.test(JSON.stringify(de)),
    "E13 Verkauf „Ihr Auftrag liegt uns vor“: Anrede aus dem Auftrag, Eingang und Bindung aus dem Prüfvermerk (Berliner Tage), kein Antwort-Datum (D8), kein Link „unterschreiben“", { de: de.absaetze, en: en.absaetze });
    const deT = [de, deOhne].flatMap((t) => [t.betreff, t.preheader, t.titel, ...t.absaetze, t.knopf, t.fussnote]);
    const enT = [en.betreff, en.preheader, en.titel, ...en.absaetze, en.knopf, en.fussnote];
    const enFunde = enT.flatMap((t) => W.globalWortPruefenEn(t));
    ok(wandFunde(deT).length === 0 && deT.every((t) => !WV.kopplungFinden(t)) && enFunde.length === 0 && ![...deT, ...enT].some((t) => /\bbis zu\b|garantier|\b\d+\s*(Tage|Tagen|days)\b|\b(du|dich|dir|dein\w*)\b/i.test(t)),
      "E13 Verkauf-Mail: Wortwand DE und EN ohne Treffer, keine Kopplung, keine Frist mit Ziffer, gesiezt", [...wandFunde(deT), ...enFunde].slice(0, 4));
  }
  // Quelltext-Wache des Kerns: die Bestätigung weiter nur über die reine Funktion (wie Prüfstand 12d)
  const quelle = readFileSync(path.join(WURZEL, "server/lib/fiaon-global-angebot-kapital-c.ts"), "utf8");
  ok(/const absaetze = kapitalCBestaetigungAbsaetze\(d, \{ wahl: w, angenommen, llc, reisepassFehlt: /.test(quelle) && !/T\.absaetze\(/.test(quelle), "E8 Quelltext: Bestätigung weiter nur über die reine Funktion");
}

// ═══ F QUELLTEXT-WACHEN ════════════════════════════════════════════════════════════════════════════════════
abschnitt("F", "F Quelltext-Wachen — Client, Chefbüro, Routen, Rundgang, Firma-Post, Verkauf, Skript, Crons (F1–F12)");
{
  const q = (rel: string) => { const p = path.join(WURZEL, rel); return existsSync(p) ? readFileSync(p, "utf8") : ""; };
  const ohneKommentar = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const anzahl = (s: string, re: RegExp) => (s.match(new RegExp(re.source, re.flags.includes("g") ? re.flags : `${re.flags}g`)) ?? []).length;
  // F1 — die Kundenseite zeigt nach dem Laden eines eingereichten Auftrags die Eingangsansicht, nie wieder das Formular
  const seite = ohneKommentar(q("client/src/pages/business-angebot.tsx"));
  ok(seite.split("\n").some((z) => /["']eingereicht["']/.test(z) && /setFertig\(/.test(z)), "F1 business-angebot.tsx: „eingereicht“ geht an setFertig (Eingangsansicht)");
  // F2 — KapitalCFertig rendert privat.eingang
  const kc = q("client/src/pages/business-angebot-kapital-c.tsx");
  ok(/\.eingang\b/.test(kc) && /schritteTitel/.test(kc) && /gkc-fertig-schritte/.test(kc) && /KapitalCEingangSicht/.test(kc) && /\.gkc-fertig-schritte\b/.test(q("client/src/styles/global-angebot-kapital-c.css")),
    "F2 KapitalCFertig rendert eingang (Daten, „So geht es weiter“, Hinweis), Stil .gkc-fertig-schritte");
  // F3 — Chefbüro: Knöpfe nur bei „eingereicht“, Status-Text
  const chef = q("client/src/components/admin/ChefGlobalAngebote.tsx");
  const stellen = (s: string, nadel: string) => { const aus: number[] = []; let i = s.indexOf(nadel); while (i >= 0) { aus.push(i); i = s.indexOf(nadel, i + 1); } return aus; };
  // Der nächste JSX-Block „{a.status === "…"“ vor jeder Stelle muss der Block für „eingereicht“ sein (nicht angenommen/offen).
  const unterEingereicht = (nadel: string) => { const st = stellen(chef, nadel); return st.length > 0 && st.every((i) => { const vor = chef.slice(0, i); const j = vor.lastIndexOf('{a.status === "'); return j >= 0 && vor.startsWith('{a.status === "eingereicht"', j); }); };
  ok(unterEingereicht("/kapital-annehmen") && unterEingereicht("/kapital-ablehnen"), "F3 ChefGlobalAngebote.tsx: Pfade /kapital-annehmen und /kapital-ablehnen nur im Block a.status === \"eingereicht\"");
  ok(/STATUS_TEXT[^\n]*eingereicht\s*:\s*"Eingereicht — bitte prüfen"/.test(chef) || /eingereicht\s*:\s*"Eingereicht — bitte prüfen"/.test(chef), "F3 STATUS_TEXT.eingereicht = „Eingereicht — bitte prüfen“");
  ok(/data-knopf="kapital-annehmen"/.test(chef) && /data-knopf="kapital-ablehnen"/.test(chef) && /kundeInformieren/.test(chef), "F3 Knöpfe „Auftrag annehmen“/„Ablehnen“ (data-knopf) und Häkchen kundeInformieren");
  ok(/\/kapital-email/.test(chef) && unterEingereicht("/kapital-email"), "F3 „E-Mail korrigieren“ (Kritik) nur bei eingereicht");
  // F4 — Routen hinter requireChef(KAPITAL_PRUEF_STUFE), eigener Pfad mit Bindestrich (nicht unter /kapital/:art)
  const routen = ohneKommentar(q("server/routes/fiaon-global-angebot.ts"));
  ok(/const KAPITAL_PRUEF_STUFE\s*=\s*"inhaber"/.test(routen), "F4 Stufe KAPITAL_PRUEF_STUFE = „inhaber“ (Justin 01.12.2026)");
  for (const [pfad, fn] of [["kapital-annehmen", "kapitalCAuftragAnnehmen"], ["kapital-ablehnen", "kapitalCAuftragAblehnen"], ["kapital-email", "kapitalCEmailKorrigieren"]] as const) {
    ok(new RegExp(`router\\.post\\("/admin/global/angebote/:id/${pfad}", requireChef\\(KAPITAL_PRUEF_STUFE\\)`).test(routen) && new RegExp(`${fn}\\(`).test(routen), `F4 POST …/:id/${pfad} mit requireChef(KAPITAL_PRUEF_STUFE) ruft ${fn}`);
  }
  ok(!/\/admin\/global\/angebote\/:id\/kapital\/(annehmen|ablehnen)/.test(routen), "F4 nicht unter /kapital/:art");
  // F5 — Rundgang (Pflicht bei Office-Änderungen)
  const rund = q("client/src/pages/agent/rundgaenge.ts");
  ok(rund.includes("Kapital-Auftrag mit Prüfung: annehmen oder ablehnen.") && rund.includes("Eingereicht — bitte prüfen") && /binnen sieben Tagen ab Eingang/.test(rund), "F5 Rundgang Global-Aufträge: Schritt „Kapital-Auftrag mit Prüfung“ (Plan 4.9)");
  // F6 — Firma-Post: Mara und die Automatik schweigen während und nach der Prüfung
  const post = ohneKommentar(q("server/lib/fiaon-global-firma-post.ts"));
  ok(anzahl(post, /status IN \([^)]*'eingereicht'[^)]*\)/) >= 2, "F6 firma-post: beide Listen enthalten 'eingereicht'", anzahl(post, /status IN \([^)]*'eingereicht'[^)]*\)/));
  ok(anzahl(post, /strpos\(schalter::text, 'pruefung'\)/) >= 2 && !/'"pruefung"'/.test(post), "F6 firma-post: abgelehnt/verfallen über strpos(schalter::text, 'pruefung') — ohne Anführungszeichen (Kritik, E-238)");
  // F7 — keine zweiten Angebote: Doppelsuche in Verkauf und Skript kennt „eingereicht“
  const sqlMit = (s: string, nadel: string) => (s.match(/`[^`]*`/g) ?? []).filter((x) => x.includes(nadel));
  const verkauf = q("server/lib/fiaon-global-verkauf.ts");
  ok(sqlMit(verkauf, "IA-KAPITAL-%-C").some((x) => /'eingereicht'/.test(x)), "F7 Verkauf: Doppelsuche (IA-KAPITAL-%-C) enthält 'eingereicht'");
  ok(/status\)?\s*===\s*"eingereicht"/.test(ohneKommentar(verkauf).replace(/`[^`]*`/g, "")), "F7 Verkauf: eigener Zweig bei „eingereicht“ (kein Angebots-Link per Mail — Kritik)");
  ok(sqlMit(verkauf, "IA-KAPITAL-%-C").some((x) => /status = 'zurueckgezogen'/.test(x) && /strpos\(schalter::text, 'pruefung'\)/.test(x)), "F7 Verkauf: nach Ablehnung oder Verfall kein Selbstabschluss (Kritik)");
  const skript = q("scripts/angebot-kapital-anlegen.ts");
  ok(sqlMit(skript, "IA-KAPITAL-%-C").some((x) => /'eingereicht'/.test(x)) && /wartet auf eure Prüfung/.test(skript), "F7 Skript: Doppelsuche enthält 'eingereicht', Abbruch „… wartet auf eure Prüfung …“ (Plan I)");
  ok(/pruefVorbehalt/.test(skript) && /Prüfung vor Annahme/.test(skript), "F7 Skript: Schalter pruefVorbehalt und Vorschau-Zeile „Prüfung vor Annahme“ (Plan I, Kritik)");
  // F8 — die Crons bleiben, wie sie sind: „eingereicht“ gilt nie als abgelaufen und nie als angenommen
  const kern = q("server/lib/fiaon-global-angebot.ts"); const kap = q("server/lib/fiaon-global-angebot-kapital.ts"); const kapC = q("server/lib/fiaon-global-angebot-kapital-c.ts");
  ok(/UPDATE fiaon_global_angebote SET status = 'abgelaufen', updated_at = NOW\(\) WHERE status = 'offen' AND gueltig_bis < \$\{heute\}::date RETURNING id/.test(kern), "F8 Ablauf-Lauf: WHERE status = 'offen' (unverändert)");
  ok(/WHERE a\.status = 'angenommen' AND a\.fassung LIKE 'IA-KAPITAL-%' AND a\.frist_ende IS NOT NULL AND a\.frist_abgelaufen_am IS NULL/.test(kap), "F8 kapitalFristLauf: status = 'angenommen' (unverändert)");
  ok(/WHERE a\.status = 'angenommen' AND a\.fassung LIKE 'IA-KAPITAL-%-C' AND g\.auftrag_mail_am IS NOT NULL/.test(kapC), "F8 kapitalCZustellungLauf: status = 'angenommen' (unverändert)");
  // F9 — der Stundenlauf ruft den Prüflauf (Erinnerungen, Verfall, Zugang der Annahme)
  const frist = kap.slice(kap.indexOf("export async function kapitalFristLauf"), kap.indexOf("export async function kapitalFristLauf") + 3000);
  ok(/kapitalCPruefLauf\(jetzt\)/.test(frist), "F9 kapitalFristLauf ruft kapitalCPruefLauf(jetzt)");
  // F10 — der Kern: Seite und Annahme kennen „eingereicht“, Schlussmeldung, keine Einladung beim Einreichen
  const kernOhne = ohneKommentar(kern);
  ok(anzahl(kernOhne, /kapitalCEingereichtAntwort\(/) >= 2 && anzahl(kernOhne, /kapitalCSchlussMeldung\(/) >= 1 && /status === "eingereicht"/.test(kernOhne) && /\?\.eingereicht\)/.test(kernOhne),
    "F10 Kern: Kundensicht und Doppelklick bei „eingereicht“ (Eingangsantwort), 410-Satz nach Ablehnung/Verfall, keine Zugangs-Einladung beim Einreichen");
  // F11 — Listen kennen den neuen Zustand
  ok(/a\.status IN \('offen', 'eingereicht', 'angenommen'\)/.test(q("server/lib/fiaon-global-mandat.ts")), "F11 Mandatsliste: status IN ('offen', 'eingereicht', 'angenommen')");
  ok(/eingereicht/.test(q("client/src/components/admin/ChefGlobalKunden.tsx")) && /eingereicht/.test(q("client/src/components/admin/ChefGlobal.tsx")), "F11 ChefGlobalKunden.tsx und ChefGlobal.tsx zeigen „eingereicht“");
  // F12 — Lage: Phase „pruefen“ in Kern und Anzeige
  ok(/export type LagePhase = [^;]*"pruefen"/.test(q("shared/fiaon-chef-global-lage.ts")) && /pruefen\s*:\s*"Unterschrieben · bitte prüfen"/.test(q("client/src/components/admin/ChefGlobalLage.tsx")), "F12 Lage: LagePhase „pruefen“, PHASE_NAME „Unterschrieben · bitte prüfen“");
  // F13 — die Beschriftungen im Chefbüro stehen als PRUEF_WORTE im Client (ohne das große Shared-Modul im Chefbüro-Paket) und müssen
  // wortgleich mit KAPITAL_C_PRUEFUNG bleiben (Plan 4.8) — ändert jemand eine Seite, wird es hier rot.
  {
    const start = chef.indexOf("const PRUEF_WORTE = {"); const block = start >= 0 ? chef.slice(start, chef.indexOf("\n};", start)) : "";
    const wort = (k: string) => (block.match(new RegExp(`\\b${k}: "([^"]*)"`)) ?? [])[1];
    const PC = P.chef as unknown as Record<string, unknown>;
    const anders = ["knopfAnnehmen", "knopfAblehnen", "knopfEmail", "annehmenJa", "abbrechen", "grundLabel", "informieren", "ablehnenHinweis", "ablehnenJa"].filter((k) => wort(k) !== PC[k]);
    ok(block.length > 0 && anders.length === 0 && wort("vermerkFehlt") === P.intern.vermerkFehltText && block.includes(`\`${P.chef.mitteilungNicht("${grund}")}\``)
      && new RegExp(`eingereicht\\s*:\\s*"${P.chef.statusEingereicht}"`).test(chef),
    "F13 Chefbüro: PRUEF_WORTE und STATUS_TEXT.eingereicht wortgleich mit KAPITAL_C_PRUEFUNG (chef, intern.vermerkFehltText)", anders);
  }
  // F14 — Integration: Zugangs-Einladung, Leseweg, Kritik #1 (Sperre bei verlorenem Schalter, Marken im Verlauf)
  const annehmenQ = kapC.slice(kapC.indexOf("export async function kapitalCAuftragAnnehmen"), kapC.indexOf("export async function kapitalCAuftragAblehnen"));
  ok(/\}, 60_000\)\.unref\?\.\(\)/.test(annehmenQ) && !/\}, 20_000\)/.test(annehmenQ) && P.chef.annehmenHinweis("x").includes("eine Minute später") && P.chef.angenommen("x").includes("in einer Minute"),
    "F14 Einladung zum persönlichen Zugang eine Minute nach „Auftrag annehmen“ — so wie Formular und Meldung es sagen");
  // E-689: Die Mail „Angenommen“ ist jetzt die gestaltete Annahme-Mail (fiaon-annahme-mail-justin.ts) und liest den Leseweg selbst.
  ok(/A\.annahmeLeseweg\(ref\)/.test(kapC) && anzahl(kapC, /\.\.\.lese\]/) >= 1 && /A\.annahmeLeseweg\(ref\)/.test(q("server/lib/fiaon-annahme-mail-justin.ts")) && /A\.annahmeMelden\(\{/.test(kapC),
    "F14 Mail „Zur Prüfung“ endet mit „SO HAT ER GELESEN“ (Plan 4.7), die Annahme-Mail (E-689) zeigt „So wurde gelesen“");
  ok(/if \(kapitalCPflichtFehlen\(d\)\.length\) return fehler\(409, texte\.gesperrt, \{ code: "PFLICHTFELDER" \}\);\n\s*\/\/[^\n]*\n\s*if \(kapitalCPruefVorbehaltVerloren\(z, d\.parameter\)\) \{ void kapitalCPruefVerlorenMelden\(z\); return fehler\(409, texte\.gesperrt, \{ code: "PFLICHTFELDER" \}\); \}/.test(kapC),
    "F14 Kritik #1: Der Klick des Kunden sperrt bei verlorenem Prüfvorbehalt, bevor irgendetwas gespeichert wird (Aufgabe an Justin)");
  ok(anzahl(kapC, /KAPITAL_C_PRUEFUNG\.intern\.markeAn/) >= 2 && /KAPITAL_C_PRUEFUNG\.intern\.markeAus/.test(kapC) && /const fehlt = kapitalCPruefVorbehaltVerloren\(z, par\)/.test(kapC) && /const verloren = kapitalCPruefVorbehaltVerloren\(z, par\)/.test(kapC),
    "F14 Kritik #1: Marken „an“/„aus“ beim Anlegen und Ändern, Sperre in Seite und Liste");
}

// ═══ N NACHTRAG DER GEGENLESE (01.12.2026) — rein und Quelltext; die Datenbank-Fälle stehen in G14–G16 ══════════════════════
abschnitt("N", "N Nachtrag der Gegenlese — Auftragsbestätigung im Chefbüro, Kundenseite vor und nach der Annahme, Bindung, Texte (M1–M3, D1–D9)");
{
  const roh = { ...C.KAPITAL_C_VORGABEN, fastTrackWahl: true, datenVomKunden: true, unterschriftFrei: true, rahmenWahl: RAHMEN, pruefVorbehalt: true };
  const { pruefVorbehalt: _s, ...rohOhne } = roh;
  const zO = zeileOffen(roh, KUNDE_DK);
  const dO = KS.kapitalCDatenAus(zO);
  const wahl = { llc: { wunsch: "MUSTER VENTURES", alternative1: "B VENTURES", alternative2: "" }, laufzeitJahre: 10, sofortBeginn: true, fastTrack: true };
  const sch = KS.kapitalCSchalterBeiAnnahme(dO, wahl, C.kapitalCPlan(dO.parameter, 10), UNTERSCHRIFT) as any;
  const zE = { ...zO, status: "eingereicht", fassung: dO.fassung, text_hash: KS.kapitalCTextHash(dO), ip: "203.0.113.7", user_agent: UA, schalter: sch, gueltig_bis: "2026-11-30" };
  const dE = KS.kapitalCDatenAus(zE);
  const zA = { ...zE, status: "angenommen", angenommen_am: "2026-12-03T10:00:00.000Z", parameter: rohOhne, schalter: { ...sch, pruefung: { ...sch.pruefung, ergebnis: "angenommen", am: "2026-12-03T10:00:00.000Z", von: "Max Muster" } } };
  const mitPr = (z: any, extra: Record<string, unknown>) => ({ ...z, schalter: { ...z.schalter, pruefung: { ...z.schalter.pruefung, ...extra } } });
  const q = (rel: string) => readFileSync(path.join(WURZEL, rel), "utf8");
  const kapC = q("server/lib/fiaon-global-angebot-kapital-c.ts");
  const chef = q("client/src/components/admin/ChefGlobalAngebote.tsx");
  const stueck = (s: string, von: string, bis: string) => { const i = s.indexOf(von); const j = s.indexOf(bis, i + von.length); return i >= 0 && j > i ? s.slice(i, j) : ""; };

  // M1 — die Zeile im Chefbüro liest die Kundenmail aus der Akte (auftrag_mail_am/-fehler), nie bestaetigung_mail_am (Marke der Mail an js@)
  const L0 = KS.kapitalCListenEintrag({ ...zA, bestaetigung_mail_am: "2026-12-03T10:01:00.000Z" }, { heute: "2026-12-04", aufrufe: null, teile: [], akteMail: { am: null, fehler: "BREVO_API_KEY ist nicht gesetzt." } }) as any;
  const L1 = KS.kapitalCListenEintrag(zA, { heute: "2026-12-04", aufrufe: null, teile: [], akteMail: { am: "2026-12-03T10:00:30.000Z", fehler: null } }) as any;
  const L2 = KS.kapitalCListenEintrag(zA, { heute: "2026-12-04", aufrufe: null, teile: [] }) as any;
  const L3 = KS.kapitalCListenEintrag(mitPr(zA, { zuSpaetAm: "2026-12-09T00:10:00.000Z" }), { heute: "2026-12-09", aufrufe: null, teile: [], akteMail: { am: null, fehler: null } }) as any;
  ok(L0.bestaetigungMailAm === "2026-12-03T10:01:00.000Z" && L0.pruefung?.auftragMailAm === null && L0.pruefung.auftragMailFehler === "BREVO_API_KEY ist nicht gesetzt."
    && L1.pruefung?.auftragMailAm === "2026-12-03T10:00:30.000Z" && L1.pruefung.auftragMailFehler === null && L2.pruefung?.auftragMailAm === null && L2.pruefung.zuSpaetAm === null && L3.pruefung?.zuSpaetAm === "2026-12-09T00:10:00.000Z",
  "M1 Liste: Prüfblock mit auftragMailAm/-Fehler aus der Akte und zuSpaetAm — die js@-Marke bestaetigungMailAm steht daneben, zählt aber nicht", { L0: L0.pruefung, L1: L1.pruefung?.auftragMailAm });
  const zBestand = { ...zeileOffen(rohOhne, KUNDE_DK), status: "angenommen", angenommen_am: "2026-12-02T09:00:00.000Z", text_hash: "abc", ip: "203.0.113.7", schalter: { llc: wahl.llc, laufzeitJahre: 10, sofortBeginn: true, fastTrack: true, unterschrift: UNTERSCHRIFT, tempoFassung: "E-512" } };
  ok(JSON.stringify(KS.kapitalCListenEintrag(zBestand, { heute: "2026-12-04", aufrufe: null, teile: [], akteMail: { am: null, fehler: "x" } })) === JSON.stringify(KS.kapitalCListenEintrag(zBestand, { heute: "2026-12-04", aufrufe: null, teile: [] })),
    "M1 ohne Prüfvermerk: der Stand der Akte ändert die Liste nicht (byte-gleich)");
  const kBlock = stueck(chef, "function KapitalAngebotBlock", "const STATUS_TEXT");
  const blockAng = stueck(kBlock, "{a.status === \"angenommen\" && (", "<div className=\"cm-tab-halter\">");
  ok(/data-kapital-pruefung="angenommen"/.test(blockAng) && /pr\.auftragMailAm/.test(blockAng) && /pr\.zuSpaetAm/.test(blockAng) && !/a\.bestaetigungMailAm/.test(blockAng) && /!pr\.auftragMailAm \|\| pr\.zuSpaetAm \|\| pr\.rueckfall \? " cg-rot"/.test(blockAng),
    "M1 Chefbüro: die Zeile „Auftragsbestätigung …“ liest pr.auftragMailAm (rot ohne sie, bei „zu spät“ und Rückfall), nie a.bestaetigungMailAm");
  const angebotQ = q("server/lib/fiaon-global-angebot.ts");
  ok(/SELECT ref, status, auftrag_mail_am, auftrag_mail_fehler FROM fiaon_global_auftraege WHERE ref = ANY\(\$\{aktenRefs\}\)/.test(angebotQ) && /akteMail: z\.auftrag_ref \? aktenMail\.get\(String\(z\.auftrag_ref\)\) \?\? null : null/.test(angebotQ),
    "M1 angebotListe: dieselbe Akten-Abfrage liest auftrag_mail_am/-fehler und gibt sie nur dem Kapital-Eintrag der Fassung C");

  // M2/M3 — was der Kunde zu einem angenommenen Prüf-Auftrag sieht (rein; „frei“ mit Akte prüft G14)
  const PKS = C.kapitalCPruefKundenStand;
  ok(PKS({ pruefung: { bindungBis: "2026-12-08" }, heute: "2026-12-05", auftragMailAm: null }) === "wartet" && PKS({ pruefung: { bindungBis: "2026-12-08" }, heute: "2026-12-08", auftragMailAm: null }) === "wartet"
    && PKS({ pruefung: { bindungBis: "2026-12-08" }, heute: "2026-12-09", auftragMailAm: null }) === "zuSpaet" && PKS({ pruefung: { bindungBis: "2026-12-08" }, heute: "2026-12-09", auftragMailAm: "2026-12-08T18:00:00.000Z" }) === "frei"
    && PKS({ pruefung: { bindungBis: "2026-12-08" }, heute: "2026-12-05", auftragMailAm: "2026-12-04T10:00:00.000Z" }) === "frei" && PKS({ pruefung: { bindungBis: "2026-12-08", zuSpaetAm: "2026-12-09T00:10:00.000Z" }, heute: "2026-12-09", auftragMailAm: "2026-12-08T18:00:00.000Z" }) === "zuSpaet",
  "M2/M3 Stand für die Kundenseite: „wartet“ (Bindung läuft, Bestätigung nicht raus), „frei“ (Bestätigung raus), „zuSpaet“ (Bindung vorbei ohne Bestätigung oder als zu spät gemeldet)");
  const antW = await KS.kapitalCAngenommenAntwort(mitPr(zA, { bindungBis: "2099-12-31" })) as any;
  ok(antW.eingereicht === true && antW.privat?.eingang?.schritte?.length === 4 && antW.zahlungsseite === null && antW.rechnungUrl === null && antW.meinAuftrag === null && antW.vertragUrl === null
    && antW.privat?.reisepass === null && antW.privat?.zweck === null && antW.angenommenAm === null && antW.fertigTitel === "Danke, Frau Musterfrau. Ihr Vorhaben ist jetzt in der Prüfung." && !/Willkommen|Ihr Auftrag steht|Angenommen durch/.test(JSON.stringify(antW)),
  "M3 (1) angenommen, Auftragsbestätigung noch nicht raus: weiter die Eingangsansicht — keine Zahlungsseite, keine Rechnung, kein „Mein Auftrag“, kein Vertrags-PDF mit Vermerk", { zs: antW.zahlungsseite, v: antW.vertragUrl, t: antW.fertigTitel });
  const antZ = await KS.kapitalCAngenommenAntwort(mitPr(zA, { bindungBis: "2020-01-08" })) as any;
  const antZm = await KS.kapitalCAngenommenAntwort(mitPr(zA, { bindungBis: "2099-12-31", zuSpaetAm: "2026-12-09T00:10:00.000Z" })) as any;
  ok(antZ.zuSpaet === true && antZ.fertigText === P.meldung.zuSpaet && antZ.fertigTitel === P.meldung.zuSpaetTitel("Frau Musterfrau") && antZ.zahlungsseite === null && antZ.rechnungUrl === null && antZ.meinAuftrag === null && antZ.vertragUrl === null
    && !antZ.fertigZahlung && antZ.privat?.eingang === null && antZ.privat?.reisepass === null && antZ.privat?.zweck === null && antZ.llc === null && JSON.stringify(antZm) === JSON.stringify(antZ),
  "M2 Bindung vorbei ohne Auftragsbestätigung (oder als „zu spät“ gemeldet): der ruhige Satz — keine Zahlung, keine Rechnung, kein PDF, keine Gesellschaft", { t: antZ.fertigText, zs: antZ.zahlungsseite });
  ok(P.meldung.zuSpaet === "Ihren Auftrag konnten wir nicht rechtzeitig bestätigen. Ein Vertrag ist nicht zustande gekommen; Sie sind an Ihren Auftrag nicht mehr gebunden, und es entstehen Ihnen keine Kosten. Bei Fragen erreichen Sie uns unter support@fiaon.com."
    && P.meldung.zuSpaetTitel("Frau Musterfrau") === "Vielen Dank für Ihr Vertrauen, Frau Musterfrau." && wandFunde([P.meldung.zuSpaet, P.meldung.zuSpaetTitel("Frau Musterfrau")]).length === 0 && !WV.kopplungFinden(P.meldung.zuSpaet),
  "M2 der Satz: nicht rechtzeitig bestätigt, kein Vertrag, nicht mehr gebunden, keine Kosten, support@fiaon.com — Wortwand ohne Treffer");
  const fertigQ = stueck(kapC, "export async function kapitalCFertigstellen", "\n}\n");
  ok(/const prF = kapitalCPruefungAus\(sch\);/.test(fertigQ) && fertigQ.indexOf("kapitalCZuSpaetMelden(z, prF,") > 0 && fertigQ.indexOf("kapitalCZuSpaetMelden(z, prF,") < fertigQ.indexOf("bestellzeilePrivat(") && fertigQ.indexOf("kapitalCZuSpaetMelden(z, prF,") < fertigQ.indexOf("bestellungFuerAntrag"),
    "M2 Quelltext: kapitalCFertigstellen prüft Bindung und Bestätigung VOR Bestellzeile und Rechnung und meldet einmal „zu spät“");
  const passQ = stueck(kapC, "export async function kapitalCReisepassZutritt", "\n}\n");
  ok(/const pk = await kapitalCPruefKundenStandLesen\(z\);/.test(passQ) && /KAPITAL_C_PRUEFUNG\.meldung\.zuSpaet : KAPITAL_C_PRUEFUNG\.meldung\.reisepass/.test(passQ) && passQ.indexOf("kapitalCPruefKundenStandLesen(z)") < passQ.indexOf("kapitalCFertigstellen("),
    "M2/M3 Reisepass: vor der Auftragsbestätigung wie „eingereicht“, nach dem Ende der Bindung der ruhige Satz — vor jedem Fertigstellen");

  // M3 (2)/(3) und D1 — Einladung nur nach erfolgreicher Auftragsbestätigung, Vertragsschluss = Versand, Bindung vor dem Statuswechsel
  const annehmenQ = stueck(kapC, "export async function kapitalCAuftragAnnehmen", "export async function kapitalCAuftragAblehnen");
  ok(/if \(f\.ok && best\?\.ok\) \{/.test(annehmenQ) && !/if \(f\.ok\) \{/.test(annehmenQ) && /einladungImAufrufer: true/.test(annehmenQ) && /\}, 60_000\)\.unref\?\.\(\)/.test(annehmenQ),
    "M3 (2) Quelltext: die Zugangs-Einladung (eine Minute später) nur bei Fertigstellen ok UND erfolgreicher Auftragsbestätigung; die Bestätigung lädt dann nicht selbst ein");
  const iPdf = annehmenQ.indexOf("pdf = await kapitalCVertragPdf("); const iRe = annehmenQ.indexOf("if (berlinToday() > pr.bindungBis) return nein(C.bindungVorbei(kapitalTag(pr.bindungBis)), 409);"); const iUpd = annehmenQ.indexOf("SET status = 'angenommen'");
  ok(iPdf > 0 && iRe > iPdf && iUpd > iRe, "D1 Quelltext: die Bindung wird nach dem PDF und direkt vor dem Statuswechsel noch einmal geprüft (409 wie bindungVorbei)", { iPdf, iRe, iUpd });
  const bestQ = stueck(kapC, "export async function kapitalCVertragsbestaetigung", "export async function kapitalCNachAuftragsbestaetigung");
  const okZweig = stueck(bestQ, "if (erg.ok) {", "} else {");
  ok(okZweig.includes("if (pr) await kapitalCNachAuftragsbestaetigung(id, ref1, { einladung: !opt.einladungImAufrufer });") && !stueck(bestQ, "} else {", "mailProtokoll").includes("kapitalCNachAuftragsbestaetigung"),
    "M3 (3) Quelltext: nach ERFOLGREICHER Auftragsbestätigung eines Prüf-Auftrags (auch beim Nachholen) Vertragsschluss und Einladung — außer der Annahme-Weg plant sie; nie nach einem Fehlschlag");
  const nachQ = stueck(kapC, "export async function kapitalCNachAuftragsbestaetigung", "\n}\n");
  ok(/SET unterschrieben_am = NOW\(\)/.test(nachQ) && /globalKontoNachAnnahme\(\{ angebotRef: String\(a\.angebot_ref\) \}\)/.test(nachQ) && /if \(!opt\.einladung\) return/.test(nachQ),
    "M3 (3) Quelltext: unterschrieben_am der Akte = Versand der Auftragsbestätigung (Widerruf ab Zugang), danach globalKontoNachAnnahme");

  // D2 — „E-Mail korrigieren“ nach dem Ende der Bindung gesperrt (Liste, Knopf, Route)
  const LE5 = KS.kapitalCListenEintrag(zE, { heute: "2026-12-05", aufrufe: null, teile: [] }) as any;
  const LE9 = KS.kapitalCListenEintrag(zE, { heute: "2026-12-09", aufrufe: null, teile: [] }) as any;
  ok(LE5.knoepfe.email === null && LE9.knoepfe.email === P.chef.emailBindungVorbei("08.12.2026") && /^Die sieben Tage sind am 08\.12\.2026 abgelaufen — die E-Mail-Adresse lässt sich hier nicht mehr korrigieren/.test(LE9.knoepfe.email),
    "D2 Liste: „E-Mail korrigieren“ frei, solange die Bindung läuft — danach gesperrt mit Grund", LE9.knoepfe);
  ok(/disabled=\{!pr \|\| !!a\.knoepfe\.email\}/.test(chef) && /entscheid === "email" && pr && !a\.knoepfe\.email/.test(chef), "D2 Chefbüro: Knopf und Formular „E-Mail korrigieren“ gesperrt, wenn der Server einen Grund schickt");
  const emailQ = stueck(kapC, "export async function kapitalCEmailKorrigieren", "\n}\n");
  ok(/if \(prE && berlinToday\(\) > prE\.bindungBis\) return nein\(C\.emailBindungVorbei\(kapitalTag\(prE\.bindungBis\)\), 409\);/.test(emailQ) && emailQ.indexOf("emailBindungVorbei") < emailQ.indexOf("UPDATE fiaon_global_angebote"),
    "D2 Route: nach dem Ende der Bindung 409, bevor etwas gespeichert oder gesendet wird");

  // D3 — die Meldung „Akte hängt“ verweist auf einen Knopf, den es gibt
  ok(P.chef.angenommenHaengt("x", "08.12.2026").includes("hier am Auftrag „Nachholen“ drücken") && /data-knopf="kapital-nachholen"/.test(kBlock) && kBlock.includes("/admin/global/angebote/${a.id}/nachholen`")
    && /„Nachholen“ am Auftrag/.test(q("client/src/pages/agent/rundgaenge.ts")),
  "D3 „Akte hängt“ verweist auf „Nachholen“ — den Knopf gibt es jetzt am Kapital-Auftrag (dieselbe Route wie am Firmenangebot), der Rundgang sagt es");

  // D4 — „Mein Auftrag“: die Zeile „Auftrag erteilt und unterschrieben“ am Tag der Unterschrift
  const BER = await import("../server/lib/fiaon-global-bereich");
  const akteP = { unterschrieben_am: "2026-12-04T09:00:05.000Z", created_at: "2026-12-04T09:00:00.000Z", bestaetigungen: { kapitalangebot: true, kapitalPrivat: true, pruefVorbehalt: true, eingereichtAm: "2026-12-01T13:05:00.000Z" } };
  const akteO = { ...akteP, bestaetigungen: { kapitalangebot: true, kapitalPrivat: true } };
  ok(BER.globalAuftragErteiltAm(akteP) === "2026-12-01T13:05:00.000Z" && BER.globalAuftragErteiltAm({ ...akteP, bestaetigungen: JSON.stringify(akteP.bestaetigungen) }) === "2026-12-01T13:05:00.000Z"
    && BER.globalAuftragErteiltAm({ ...akteP, bestaetigungen: JSON.stringify(JSON.stringify(akteP.bestaetigungen)) }) === "2026-12-01T13:05:00.000Z"
    && BER.globalAuftragErteiltAm(akteO) === "2026-12-04T09:00:05.000Z" && BER.globalAuftragErteiltAm({ ...akteO, unterschrieben_am: null }) === "2026-12-04T09:00:00.000Z"
    && BER.globalAuftragErteiltAm({ ...akteP, bestaetigungen: { ...akteP.bestaetigungen, eingereichtAm: "kein Datum" } }) === "2026-12-04T09:00:05.000Z",
  "D4 „Mein Auftrag“: mit Prüfvermerk der Tag der Unterschrift (eingereichtAm, auch als JSON-Text), ohne wie bisher (unterschrieben_am, sonst created_at)");

  // D5 — der eigene Vertragsstand der Prüf-Fassung (Unterzeile und PDF-Fuß — nicht in der Prüfsumme, C8 bleibt)
  // E-590 (17.12.2026): die neue Fassung hat den Stand 17.12.2026 — später als die Prüf-Fassung, also vorn (mit und ohne Schalter).
  ok(C.kapitalCVertragsstand(C.KAPITAL_C_FASSUNG, "E-512", true) === "01.12.2026" && C.kapitalCVertragsstand(C.KAPITAL_C_FASSUNG, "E-512") === "13.11.2026" && C.kapitalCVertragsstand(C.KAPITAL_C_FASSUNG, "E-512", false) === "13.11.2026"
    && C.kapitalCVertragsstand(C.KAPITAL_C_FASSUNG, "E-590", true) === "17.12.2026" && C.kapitalCVertragsstand(C.KAPITAL_C_FASSUNG, "E-590") === "17.12.2026"
    && C.kapitalCVertragsstand(C.KAPITAL_C_FASSUNG, "E-594", true) === "18.12.2026" && C.kapitalCVertragsstand(C.KAPITAL_C_FASSUNG, "E-594") === "18.12.2026"
    && C.kapitalCVertragsstand(C.KAPITAL_C_FASSUNG, "") === "27.10.2026" && C.kapitalCVertragsstand("IA-KAPITAL-2027-01-15-C", "E-512", true) === "15.01.2027" && C.KAPITAL_C_PRUEF_STAND === "2026-12-01",
  "D5 Vertragsstand: Prüf-Fassung mindestens 01.12.2026, ohne Schalter wie bisher (13.11.2026, 27.10.2026), eine spätere Fassung bleibt vorn");
  const dBestand = KS.kapitalCDatenAus(zeileOffen(rohOhne, KUNDE_DK));
  // E-594: offene Angebote lesen jetzt die Fassung vom 18.12.2026.
  ok(C.kapitalCVertragUnterzeile(dE).endsWith(" · Vertragsstand 18.12.2026") && C.kapitalCVertragUnterzeile(dBestand).endsWith(" · Vertragsstand 18.12.2026") && C.kapitalCSeite(dE).vertrag.unterzeile.endsWith("Vertragsstand 18.12.2026")
    && C.kapitalCVertragUnterzeile({ ...dE, parameter: { ...dE.parameter, tempoFassung: "E-590" } }).endsWith(" · Vertragsstand 17.12.2026")
    && C.kapitalCVertragUnterzeile({ ...dE, parameter: { ...dE.parameter, tempoFassung: "E-512" } }).endsWith(" · Vertragsstand 01.12.2026") && C.kapitalCVertragUnterzeile({ ...dBestand, parameter: { ...dBestand.parameter, tempoFassung: "E-512" } }).endsWith(" · Vertragsstand 13.11.2026")
    && /const stand = kapitalCVertragsstand\(d\.fassung, d\.parameter\.tempoFassung\);/.test(kapC) && /const standFuss = d\.parameter\.pruefVorbehalt === true \? kapitalCVertragsstand\(d\.fassung, d\.parameter\.tempoFassung, true\) : stand;/.test(kapC) && /Vertragsstand \$\{standFuss\}/.test(kapC),
  "D5 Unterzeile (Seite, Vorschau, PDF-Titel) und PDF-Fuß: offen 18.12.2026 (E-594), unter E-590 17.12.2026; unter E-512 Prüf-Fassung 01.12.2026, ohne Schalter 13.11.2026", C.kapitalCVertragUnterzeile(dE));

  // D6 — Informationen vor Vertragsschluss (Garantie): „solange die Rechnung zu unserer Auftragsbestätigung nicht bezahlt ist“
  const d6: string[] = [];
  for (const ft of [false, true]) for (const best of [false, true]) for (const tempo of ["E-512", "E-487"]) {
    const par = { ...C.KAPITAL_C_VORGABEN, fastTrackWahl: ft, ...(best ? { bestand: BESTAND } : {}), tempoFassung: tempo };
    const mit = C.kapitalCGarantie({ ...par, pruefVorbehalt: true }); const ohne = C.kapitalCGarantie(par);
    const erwartet = ft || best ? "die Rechnung zu unserer Auftragsbestätigung nicht bezahlt ist" : "Gründung und Fast-Track nicht bezahlt sind";
    if (!mit.info.includes(`solange ${erwartet}`) || /mit Ihrem Auftrag/.test(mit.info) || mit.vertrag !== ohne.vertrag) d6.push(`ft${+ft}/best${+best}/${tempo}`);
    if ((ft || best) && !ohne.info.includes("solange die Vergütung mit Ihrem Auftrag nicht bezahlt ist")) d6.push(`ohne ft${+ft}/best${+best}/${tempo}`);
  }
  const infG = C.kapitalCSeite(dE).informationen.zeilen.find((x) => x.titel === "Geld-zurück-Garantie")?.text ?? "";
  ok(d6.length === 0 && infG.includes("solange die Rechnung zu unserer Auftragsbestätigung nicht bezahlt ist") && !/mit Ihrem Auftrag nicht bezahlt/.test(JSON.stringify(C.kapitalCSeite(dE))),
    "D6 Garantie-Satz in den Informationen: mit Prüfvorbehalt „die Rechnung zu unserer Auftragsbestätigung“, ohne wie bisher; Vertragstext gleich", d6);

  // D7 — Verfall-Mail und js@-Entwurf ohne Zusage eines neuen Angebots
  const VM = C.kapitalCVerfallMail({ ref: "FIAON-IA-CMUSTER", kunde: dE.kunde, eingereichtAm: UNTERSCHRIFT.am, ansprech: null });
  const VE = P.intern.verfallEntwurf({ anrede: "Sehr geehrte Frau Musterfrau", datum: "01.12.2026" });
  ok(VM.absaetze[2] === "Möchten Sie weitermachen, schreiben Sie uns kurz — wir melden uns persönlich bei Ihnen." && VE.frage === "Möchten Sie weitermachen, schreiben Sie mir kurz — ich melde mich persönlich bei Ihnen."
    && !/neues Angebot/.test(JSON.stringify([VM, VE, P.intern.verfallMitgeteilt("x@beispiel.example")])) && wandFunde([...VM.absaetze, VE.frage]).length === 0,
  "D7 Verfall-Mail und js@-Entwurf: „schreiben Sie uns/mir kurz — wir melden uns / ich melde mich persönlich bei Ihnen“, keine Zusage eines neuen Angebots");

  // D8 — kein Antwort-Datum (Eingangsansicht, Schritt „Wir prüfen Ihren Auftrag“, Eingangsbestätigung, Verkauf-Mail DE/EN)
  const ant = await KS.kapitalCEingereichtAntwort(zE) as any;
  const M8 = C.kapitalCEingangMail({ ref: "FIAON-IA-CMUSTER", kunde: dE.kunde, parameter: dE.parameter, wahl, eingereichtAm: UNTERSCHRIFT.am, bindungBis: "2026-12-08", llc: "MUSTER VENTURES LLC", ansprech: null });
  const VK = await import("../server/lib/fiaon-global-verkauf");
  const prV = { eingereichtAm: UNTERSCHRIFT.am, bindungBis: "2026-12-08" };
  const de8 = VK.verkaufAuftragVorhandenTexte("de", { anrede: "Frau", vorname: "Erika", nachname: "Musterfrau" }, "FIAON-IA-CMUSTER", prV);
  const en8 = VK.verkaufAuftragVorhandenTexte("en", { anrede: "Frau", vorname: "Erika", nachname: "Musterfrau" }, "FIAON-IA-CMUSTER", prV);
  const t8 = [ant.fertigText, ...ant.privat.eingang.schritte.map((x: any) => x.text), ...M8.absaetze, ...de8.absaetze, ...en8.absaetze];
  ok(!t8.some((t) => /spätestens am|at the latest|antworten Ihnen spätestens/.test(t)) && t8.filter((t) => /bis zum 8\. Dezember 2026 an|by 8 December 2026/.test(t)).length === 5
    && M8.absaetze[4].endsWith("sie ist noch keine Annahme.") && wandFunde([ant.fertigText, ...ant.privat.eingang.schritte.map((x: any) => x.text), ...M8.absaetze, ...de8.absaetze]).length === 0 && en8.absaetze.flatMap((t) => W.globalWortPruefenEn(t)).length === 0,
  "D8 kein Antwort-Datum mehr — überall die Folge („Nehmen wir ihn bis zum … an, erhalten Sie unsere Auftragsbestätigung“); „noch keine Annahme“ bleibt; Wortwand DE/EN", t8.filter((t) => /spätestens|latest/.test(t)));

  // D9 — Verfall robust: Marke beim Statuswechsel, Nachholen im Stundenlauf, Entwurf und js@-Mail je einmal (Ablauf: G8, G16)
  const verfallQ = stueck(kapC, "async function kapitalCVerfallen(", "\n}\n");
  const meldenQ = stueck(kapC, "export async function kapitalCVerfallMelden", "\n}\n");
  const laufQ = stueck(kapC, "export async function kapitalCPruefLauf", "\n}\n");
  ok(/AND strpos\(COALESCE\(schalter::text, ''\), 'zuSpaetAm'\) = 0 LIMIT 20/.test(angebotQ), "M2 Stundenlauf „haengend“: ein als „zu spät“ gemeldeter Prüf-Auftrag belegt keinen der zwanzig Plätze mehr (nie mehr fertigzustellen)");
  // Gegenlese 2 — Nacharbeit nachholen, Knopf nur mit Prüfvermerk, Vertrags-PDF vor der Auftragsbestätigung gesperrt
  ok(/const pruefOhneNacharbeit = /.test(angebotQ) && /bestaetigung_mail_am IS NULL AND auftrag_ref IS NOT NULL AND nacharbeit_fehler IS NULL/.test(angebotQ) && /if \(!kapitalCPruefungAus\(h\.schalter\)\) continue;/.test(angebotQ),
    "N Gegenlese 2: Stundenlauf holt die Nacharbeit eines Prüf-Auftrags nach, wenn nur die Akte repariert wurde (nur mit echtem Prüfvermerk)");
  ok(/\{pr && \(a\.nacharbeitFehler \|\| !a\.auftragRef\) && !pr\.zuSpaetAm && \(/.test(kBlock), "N Gegenlese 2: „Nachholen“ nur am Prüf-Auftrag — ohne Prüfvermerk bleibt die Kapital-Karte wie vorher");
  ok(/kapitalCKundenPdfSperre\(z\)/.test(angebotQ) && typeof (P.meldung as any).vertragFolgt === "string" && wandFunde([(P.meldung as any).vertragFolgt]).length === 0,
    "N Gegenlese 2: Vertrags-PDF über den Kundenlink vor der Auftragsbestätigung gesperrt (ruhiger Satz, Wortwand)");
  ok(/verfallMeldungOffen: true/.test(verfallQ) && /await kapitalCVerfallMelden\(id\);/.test(verfallQ) && /pruefMarke\(id, "verfallEntwurfAm"/.test(meldenQ) && /pruefMarke\(id, "verfallJustinMailAm"/.test(meldenQ)
    && /pruefSetzen\(id, \{ verfallGemeldetAm:/.test(meldenQ) && /strpos\(schalter::text, 'verfallMeldungOffen'\) > 0 AND strpos\(schalter::text, 'verfallGemeldetAm'\) = 0/.test(laufQ) && /kapitalCVerfallMelden\(Number\(r\.id\)\)/.test(laufQ),
  "D9 Quelltext: Statuswechsel mit Marke, die Meldung wiederholbar (Entwurf und js@-Mail je einmal, zuletzt verfallGemeldetAm), der Stundenlauf holt nach");
}

// ═══ H E-553 — DAS ANGEBOT AUS DEM HONORARRECHNER TRÄGT DEN PRÜFVORBEHALT ═══════════════════════════════════
// Justin 08.12.2026 („Ja, mit Prüfvorbehalt“): Der Honorarrechner schließt für alle selbst ab — jedes Angebot entsteht mit pruefVorbehalt UND
// unterschriftFrei. Beweis: (H1) die Parameter tragen beide Schalter, (H2) kapitalCAnlegen schreibt Parameter und Verlauf-Marke in EINEM
// INSERT (kein Fenster ohne Prüfvorbehalt — die Regel „zwei Läufe“ gilt nur fürs Nachrüsten per Skript), (H3) die Zeile ist im selben Zustand
// wie ein Angebot von Hand mit Prüfvorbehalt (nichts liest erstellt_von), (H4) die Unterschrift führt in den Einreichen-Weg mit Bindung von
// sieben Tagen, Chefbüro-Knöpfen und Stundenlauf (Verfall), (H5) die Verkauf-Sperre nach Ablehnung oder Verfall bleibt.
abschnitt("H", "H E-553 — Honorarrechner mit Prüfvorbehalt: ein INSERT, derselbe Zustand wie von Hand (H1–H5)");
{
  const VG = await import("../shared/fiaon-global-verkauf");
  const est = { kursUsdJeEur: 1.1165, kursDatum: "2026-11-06", buerginAktiv: false, buerginStandAm: "", team: [], selbstMaxUsd: VG.VERKAUF_RAHMEN.selbstMaxUsd };
  const rohV = VG.verkaufAngebotParameter(150_000, est);
  const pV = C.kapitalCNeuesAngebotParameter(rohV);
  // H1 — beide Schalter, gültig, nie die Prüfung vor dem Auftrag (E-550 schlösse sich mit pruefVorbehalt aus)
  ok(rohV.pruefVorbehalt === true && rohV.unterschriftFrei === true && pV.pruefVorbehalt === true && pV.unterschriftFrei === true && !pV.pruefAnfrage && C.kapitalCParameterFehler(pV) === null,
    "H1 verkaufAngebotParameter → kapitalCNeuesAngebotParameter: pruefVorbehalt und unterschriftFrei an, keine pruefAnfrage, Parameter gültig", { pruef: pV.pruefVorbehalt, frei: pV.unterschriftFrei });
  // H2 — EIN INSERT: Parameter mit Schalter und Verlauf mit Marke „an“ entstehen zusammen; danach ändert kapitalCAnlegen nichts mehr an der Zeile
  const kapC = readFileSync(path.join(WURZEL, "server/lib/fiaon-global-angebot-kapital-c.ts"), "utf8");
  const vk = readFileSync(path.join(WURZEL, "server/lib/fiaon-global-verkauf.ts"), "utf8");
  const stueckH = (q: string, von: string, bis: string) => { const i = q.indexOf(von); const j = q.indexOf(bis, i + von.length); return i >= 0 && j > i ? q.slice(i, j) : ""; };
  const anlegen = stueckH(kapC, "export async function kapitalCAnlegen(", "\n}\n");
  ok(anlegen.length > 500 && /const parameter = kapitalCNeuesAngebotParameter\(ein\?\.parameter\);/.test(anlegen)
    && /const verlauf0 = \[\{ am: am0, wer, was: "Kapital-Angebot \(Fassung C, Privatperson\) angelegt" \}, \.\.\.\(parameter\.pruefVorbehalt \? \[\{ am: am0, wer, was: KAPITAL_C_PRUEFUNG\.intern\.markeAn, pruefVorbehalt: true \}\] : \[\]\)/.test(anlegen)
    && (anlegen.match(/INSERT INTO fiaon_global_angebote /g) ?? []).length === 1 && /VALUES \([\s\S]*?\$\{jsonb\(parameter\)\}[\s\S]*?\$\{jsonb\(verlauf0\)\}\)/.test(anlegen)
    && !/UPDATE fiaon_global_angebote/.test(anlegen) && !/parameter\.pruefVorbehalt\s*=/.test(anlegen) && !/delete parameter/.test(anlegen),
    "H2 kapitalCAnlegen: Parameter (mit Schalter) und Verlauf (mit Marke „an“) in EINEM INSERT, keine spätere Änderung der Zeile — kein Fenster ohne Prüfvorbehalt");
  ok(/const parameter = verkaufAngebotParameter\(e\.usd, est\);[\s\S]{0,400}?kapitalCAnlegen\(\{[\s\S]{0,300}?\n\s*parameter,\n[\s\S]{0,80}?\}, VERKAUF_WER\)/.test(vk) && !/pruefVorbehalt:\s*false/.test(vk),
    "H2 Honorarrechner: genau diese Parameter gehen an kapitalCAnlegen (nichts nimmt den Schalter weg)");
  // H3 — derselbe Zustand wie von Hand: Marke im Verlauf, nicht „verloren“, Vertragsstand und Annahme-Texte der Prüf-Fassung; erstellt_von zählt nicht
  const verlaufV = [{ am: "2026-12-08T09:00:00.000Z", wer: "Konfigurator (Selbstabschluss)", was: "Kapital-Angebot (Fassung C, Privatperson) angelegt" }, { am: "2026-12-08T09:00:00.000Z", wer: "Konfigurator (Selbstabschluss)", was: P.intern.markeAn, pruefVorbehalt: true }];
  const zV = { ...zeileOffen(pV, KUNDE_DK, { verlauf: verlaufV }), erstellt_von: "Konfigurator (Selbstabschluss)" };
  const zH = { ...zV, erstellt_von: "Skript angebot-kapital-anlegen", verlauf: verlaufV.map((x) => ({ ...x, wer: "Skript angebot-kapital-anlegen" })) };
  const dV = KS.kapitalCDatenAus(zV);
  // Die Marke selbst liest kapitalCPruefVorbehaltVerloren: ohne Schalter in den Parametern meldete sie „verloren“ — also steht sie im Verlauf.
  ok(KS.kapitalCPruefVorbehaltVerloren(zV as any, {}) === true && KS.kapitalCPruefVorbehaltVerloren(zV as any, dV.parameter) === false, "H3 Verlauf-Marke „an“ steht, der Schalter gilt als gesetzt (nicht „verloren“)");
  ok(C.kapitalCVertragsstand(dV.fassung, dV.parameter.tempoFassung, true) === C.kapitalCVertragsstand(dV.fassung, dV.parameter.tempoFassung, dV.parameter.pruefVorbehalt === true)
    && C.kapitalCVertragUnterzeile(dV).includes(C.kapitalCVertragsstand(dV.fassung, dV.parameter.tempoFassung, true)) && C.kapitalCZiffern(dV).find((z) => z.nr === 9)?.titel === P.vertrag.z9titel,
    "H3 Vertrag: Vertragsstand der Prüf-Fassung und Ziffer 9 „Zustandekommen, Laufzeit und Ende“", C.kapitalCVertragUnterzeile(dV));
  const at = C.kapitalCAnnahmeTexte(dV);
  // E-584 (Justin 17.12.2026): Der Honorarrechner trägt jetzt auch den Schalter unternehmer — Knopf „Prüfung starten“, der Satz unter dem
  // Knopf sagt „zur Prüfung ein … Nehmen wir ihn an“; „Zum Auftrag“ (leserKnopf) bleibt, damit die Seite den Prüf-Modus erkennt.
  const U = C.KAPITAL_C_UNTERNEHMER;
  ok(dV.parameter.unternehmer === true && at.knopf === U.knopf && at.unterKnopf.startsWith("Mit Ihrer Unterschrift reichen Sie Ihren Auftrag zur Prüfung ein.") && at.unterKnopf.includes("Nehmen wir ihn an, kommt Ihr Vertrag zustande")
    && at.gesperrt === P.annahme.gesperrt.split(U.gesperrtAlt).join(U.gesperrtNeu) && at.leserKnopf === P.annahme.leserKnopf
    && C.kapitalCAngabenTexte(dV.parameter).sub === P.angabenSub, "H3 Annahme-Texte der Prüf-Fassung als Unternehmer (Knopf „Prüfung starten“, Satz unter dem Knopf, „Zum Auftrag“, Reisepass erst nach der Auftragsbestätigung)", JSON.stringify({ knopf: at.knopf, unter: at.unterKnopf.slice(0, 80) }));
  const sichtV = (await KS.kapitalCKundenSicht("T", zV as any, { leitung: true })).body as any;
  const sichtH = (await KS.kapitalCKundenSicht("T", zH as any, { leitung: true })).body as any;
  const unterschiede = (a: any, b: any) => Object.keys({ ...a, ...b }).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
  // Vorschau der Leitung (sie meldet nichts, ohne Datenbank): „annahmeBereit“ ist dort immer false — für den Kunden zählt „fehlt“ leer.
  ok(Array.isArray(sichtV.fehlt) && sichtV.fehlt.length === 0 && JSON.stringify(sichtV) === JSON.stringify(sichtH), "H3 Kundenseite: für den Kunden unterschreibbar und byte-gleich zum Angebot von Hand mit denselben Parametern (erstellt_von zählt nicht)", { bereit: sichtV.annahmeBereit, fehlt: sichtV.fehlt, anders: unterschiede(sichtV, sichtH) });
  const lV = KS.kapitalCListenEintrag(zV as any, { heute: "2026-12-08", aufrufe: null, teile: [] }) as any;
  const lH = KS.kapitalCListenEintrag(zH as any, { heute: "2026-12-08", aufrufe: null, teile: [] }) as any;
  ok(JSON.stringify({ ...lV, erstelltVon: null, verlauf: null }) === JSON.stringify({ ...lH, erstelltVon: null, verlauf: null }) && lV.annahmeBereit === true, "H3 Chefbüro-Liste: gleich bis auf „erstellt von“ und den Namen im Verlauf", { bereit: lV.annahmeBereit, anders: unterschiede(lV, lH) });
  // H4 — die Unterschrift: Einreichen-Weg (Status „eingereicht“, Bindung sieben Tage), Knöpfe im Chefbüro, Stundenlauf und Verfall ohne Herkunftsfilter
  ok(/if \(d\.parameter\.pruefVorbehalt\) return kapitalCEinreichen\(z, d, /.test(kapC) && /SET status = 'eingereicht'/.test(stueckH(kapC, "async function kapitalCEinreichen(", "\n}\n")),
    "H4 Klick des Kunden: mit Prüfvorbehalt kapitalCEinreichen (Status „eingereicht“, kein Vertrag, keine Rechnung)");
  const wahlH = { llc: { wunsch: "MUSTER VENTURES", alternative1: "B VENTURES", alternative2: "" }, laufzeitJahre: 10, sofortBeginn: true, fastTrack: false };
  const schH = KS.kapitalCSchalterBeiAnnahme(dV, wahlH, C.kapitalCPlan(dV.parameter, 10), UNTERSCHRIFT) as any;
  const zE = { ...zV, status: "eingereicht", text_hash: KS.kapitalCTextHash(dV), ip: "203.0.113.7", user_agent: UA, schalter: schH };
  const prH = C.kapitalCPruefungAus(schH);
  ok(prH?.fassung === C.KAPITAL_C_PRUEF_FASSUNG && prH.bindungBis === C.kapitalCBindungBis(UNTERSCHRIFT.am) && prH.bindungBis === "2026-12-08", "H4 Prüfvermerk beim Einreichen: Fassung E-540, Bindung Eingangstag + sieben Tage", prH);
  const LE = KS.kapitalCListenEintrag(zE as any, { heute: "2026-12-03", aufrufe: null, teile: [] }) as any;
  ok(LE.status === "eingereicht" && LE.knoepfe.annehmen === null && LE.knoepfe.ablehnen === null && LE.pruefung?.statusText === "Eingereicht — bitte prüfen", "H4 Chefbüro › Individualangebote: „Auftrag annehmen“ und „Ablehnen“ frei, Status „Eingereicht — bitte prüfen“");
  ok((KS.kapitalCListenEintrag(zE as any, { heute: "2026-12-09", aufrufe: null, teile: [] }) as any).knoepfe.annehmen === P.chef.bindungVorbei("08.12.2026"), "H4 nach den sieben Tagen: „Auftrag annehmen“ gesperrt (Verfall)");
  const lauf = stueckH(kapC, "export async function kapitalCPruefLauf", "\n}\n");
  // E-599: einzige erlaubte Stelle — hat ein Lead selbst gestartet, kommt nach Eingangsmail und Aufgabe ein Vorrang-Anruf DAZU. Kein Auftrag fällt heraus.
  const LEAD_ANRUF = 'if (z.erstellt_von === "Lead (Selbst-Prüfung)") await import("./fiaon-lead-selbst-pruefung").then((m) => m.selbstNachEingang(id))';
  ok(/WHERE status = 'eingereicht' AND fassung LIKE 'IA-KAPITAL-%-C'/.test(lauf) && !/erstellt_von/.test(lauf) && !/erstellt_von\s*(=|<>|LIKE|IN)/.test(kapC.replace(LEAD_ANRUF, "")) && !/Konfigurator/.test(kapC.replace(/\/\/[^\n]*/g, "")),
    "H4 Stundenlauf (Aufgabe, Erinnerungen, Verfall) nimmt jeden eingereichten Auftrag — kein Filter auf die Herkunft");
  // H5 — unverändert: die Sperre nach Ablehnung oder Verfall und der Zweig „Auftrag liegt vor“ im Honorarrechner
  ok(/if \(offen && String\(offen\.status\) === "eingereicht"\) return verkaufAuftragLiegtVor\(/.test(vk) && /strpos\(schalter::text, 'pruefung'\) > 0 OR strpos\(schalter::text, 'pruefAnfrage'\) > 0/.test(vk),
    "H5 Honorarrechner: „Auftrag liegt vor“ und die Sperre nach Ablehnung oder Verfall bleiben");
}

// ═══ G LOKAL: derselbe Weg ECHT — Prüfstand-DB auf 127.0.0.1 + lokaler Server ═══════════════════════════════
if (LOKAL) lokal: {
  abschnitt("G", "G E-540 lokal — Einreichen, Eingang, Annahme, Verfall, Ablehnung, Erinnerung (Prüfstand-Kopie + lokaler Server)");
  const A = KERN;
  const KK = await import("../server/lib/fiaon-global-angebot-kapital");
  const { sqlPool } = await import("../server/lib/db-pool");
  const { pdfText } = await import("../server/lib/fiaon-pdf-lesen");
  const { berlinToday } = await import("../server/lib/fiaon-time");
  const BASIS = process.env.PRUEF_BASIS ?? "http://127.0.0.1:5474";
  // Roboter-Wand: Anschluss = eine echte öffentliche Adresse (öffentliche DNS-Resolver — nie eine Kundenadresse), dazu ein normaler
  // Browser. Je Fall eine andere Adresse: Die Drossel des Servers zählt je Anschluss (acht Versuche in fünfzehn Minuten).
  const ANSCHLUESSE = ["9.9.9.9", "1.1.1.1", "8.8.8.8", "208.67.222.222", "149.112.112.112", "1.0.0.1", "8.8.4.4", "208.67.220.220"];
  let anschlussNr = Math.floor(Math.random() * ANSCHLUESSE.length);
  const naechsterAnschluss = () => ANSCHLUESSE[anschlussNr++ % ANSCHLUESSE.length];
  const http = async (pfad: string, ip: string, init: RequestInit = {}) => {
    const r = await fetch(`${BASIS}${pfad}`, { ...init, headers: { "X-Forwarded-For": ip, "User-Agent": UA, ...((init.headers as Record<string, string>) ?? {}) } });
    const roh = Buffer.from(await r.arrayBuffer());
    let j: any = null; try { j = JSON.parse(roh.toString("utf8")); } catch { /* PDF oder leer */ }
    return { status: r.status, j, roh };
  };
  const post = (pfad: string, body: unknown, ip: string) => http(pfad, ip, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const warte = (ms: number) => new Promise((r) => setTimeout(r, ms));
  async function bis<T>(holen: () => Promise<T>, fertig: (x: T) => boolean, ms = 30_000): Promise<T> { const ende = Date.now() + ms; let x = await holen(); while (!fertig(x) && Date.now() < ende) { await warte(500); x = await holen(); } return x; }
  const objekt = (v: unknown): any => { if (v && typeof v === "object" && !Buffer.isBuffer(v)) return v; try { const x = JSON.parse(String(v ?? "")); return typeof x === "string" ? JSON.parse(x) : x; } catch { return {}; } };
  const zeileDb = async (id: number) => { const [z] = (await sqlPool`SELECT id, angebot_ref, status, angenommen_am, text_hash, vertrag_pdf, schalter, kunde, auftrag_ref, bestaetigung_mail_am, gueltig_bis, zurueckgezogen_von, zurueckgezogen_grund, verlauf, frist_warnung_14_am, frist_warnung_3_am, frist_abgelaufen_am FROM fiaon_global_angebote WHERE id = ${id}`) as any[]; return { ...z, schalter: objekt(z?.schalter), kunde: objekt(z?.kunde), verlauf: objekt(z?.verlauf) }; };
  const aufgabe = async (schluessel: string) => { const [t] = (await sqlPool`SELECT status, ergebnis, titel FROM fiaon_betreiber_todos WHERE schluessel = ${schluessel} ORDER BY id DESC LIMIT 1`) as any[]; return t ?? null; };
  const aufgabenZahl = async (schluessel: string) => Number(((await sqlPool`SELECT count(*)::int AS n FROM fiaon_betreiber_todos WHERE schluessel = ${schluessel}`) as any[])[0]?.n ?? 0);
  const mails = async (event: string, ref: string) => (await sqlPool`SELECT status, grund FROM fiaon_mail_log WHERE event = ${event} AND strpos(payload::text, ${ref}) > 0 ORDER BY created_at`) as any[];
  const tagPlus = (iso: string, n: number) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const heute = berlinToday();
  /** Der Augenblick „heute um hh:mm Berliner Zeit“ — über formatToParts gesucht (Sommer- und Winterzeit). */
  const berlinUm = (tag: string, minuten: number) => { for (let h = -3; h <= 3; h++) { const d = new Date(Date.parse(`${tag}T00:00:00Z`) + (minuten - h * 60) * 60_000); if (C.kapitalCBerlinTag(d) === tag && C.kapitalCBerlinMinuten(d) === minuten) return d; } throw new Error(`berlinUm ${tag} ${minuten}`); };
  /** Wartet, bis die Nacharbeit des Eingangs auf dem Server durch ist (Eingangsbestätigung mit Protokoll, Aufgabe, Mail an js@). */
  const eingangAbwarten = (id: number, ref: string) => bis(async () => ({ p: (await zeileDb(id)).schalter?.pruefung ?? {}, ml: await mails("global_kapital_c_eingang", ref) }),
    (x) => (Number(x.p.eingangVersuche ?? 0) >= 1 || !!x.p.eingangMailAm) && x.ml.length >= 1 && !!x.p.aufgabeAm && (Number(x.p.pruefMailVersuche ?? 0) >= 1 || !!x.p.pruefMailAm));
  /** Eingang nach hinten verlegen (Bindung = Berliner Eingangstag + sieben) — nur in der Prüfstand-Kopie. */
  const eingangVerlegen = async (id: number, eingang: Date) => {
    const iso = eingang.toISOString(); const bindung = C.kapitalCBindungBis(iso);
    await sqlPool`UPDATE fiaon_global_angebote SET schalter = jsonb_set(jsonb_set(schalter, '{pruefung,eingereichtAm}', to_jsonb(${iso}::text)), '{pruefung,bindungBis}', to_jsonb(${bindung}::text)), updated_at = NOW() WHERE id = ${id}`;
    return bindung;
  };
  const stempel = Date.now().toString(36);
  const RAHMEN_L = { minUsd: 50_000, maxUsd: 250_000, schrittUsd: 5_000, gewaehltUsd: 150_000 };
  const PAR_L = { datenVomKunden: true, fastTrackWahl: true, unterschriftFrei: true, buerginAktiv: true, buerginStandAm: "2026-11-01", rahmenWahl: RAHMEN_L, pruefVorbehalt: true };
  const GUT_L = { vorname: "Erika", nachname: "Musterfrau", geburtsdatum: "1985-03-04", geburtsort: "", staatsangehoerigkeit: "deutsch", strasse: "Musterweg 7", plz: "12345", ort: "Musterstadt", land: "DE" };
  const WER = "Prüfstand E-540";
  /** Anlegen (Skript-Weg), Angaben, Regler, Einreichen über die echten Routen — wie der Kunde. */
  async function einreichen(fall: string, par: Record<string, unknown> = PAR_L) {
    const ip = naechsterAnschluss();
    const mail = `e540-${fall}-${stempel}@beispiel.example`;
    const an = await KS.kapitalCAnlegen({ kunde: { art: "privat", anrede: "Frau", vorname: "Erika", nachname: "Musterfrau", email: mail }, buergin: BUERGIN, parameter: par }, WER);
    if (!an.ok) { ok(false, `[${fall}] Anlage über kapitalCAnlegen`, an); return null; }
    const z0 = (await A.angebotLesen({ id: an.id }))!;
    const token = A.angebotTokenErzeugen(an.ref, String(z0.gueltig_bis instanceof Date ? z0.gueltig_bis.toISOString().slice(0, 10) : z0.gueltig_bis).slice(0, 10));
    const T = encodeURIComponent(token);
    const g0 = await http(`/api/fiaon/global/angebot/${T}`, ip);
    const rahmen = par.rahmenWahl ? await post(`/api/fiaon/global/angebot/${T}/kapital-rahmen`, { usd: 200_000 }, ip) : null;
    const angaben = await post(`/api/fiaon/global/angebot/${T}/kapital-angaben`, GUT_L, ip);
    const g1 = await http(`/api/fiaon/global/angebot/${T}`, ip);
    const body = { laufzeitJahre: 10, llc: { wunsch: "MUSTER VENTURES", alternative1: "B VENTURES", alternative2: "" }, gelesen: true, fastTrack: true, sofortBeginn: true, unterschrift: { art: "getippt", name: "Erika Musterfrau" }, textHash: g1.j?.textHash };
    const r = await post(`/api/fiaon/global/angebot/${T}/annehmen`, body, ip);
    return { id: an.id, ref: an.ref, token, T, mail, ip, g0, rahmen, angaben, g1, body, r };
  }

  // G0 — Vorbedingungen: Prüfstand-Datenbank, lokaler Server, dasselbe SESSION_SECRET (ein gültig signierter Link ohne Angebot → 404,
  // ein fremd signierter → 403). Fehlt etwas, endet G hier mit einem roten Punkt statt mit einem Absturz.
  let bereit = !!process.env.SESSION_SECRET;
  ok(bereit, "G0 SESSION_SECRET gesetzt (wie beim lokalen Server)");
  try { await sqlPool`SELECT 1`; } catch (e) { bereit = false; ok(false, "G0 Prüfstand-Datenbank auf 127.0.0.1 erreichbar", e instanceof Error ? e.message : String(e)); }
  // E-540: Die Vorlage der Kopie ist älter als die Produktion — dort hat ein Prozess die Spalten der Akte längst nachgezogen
  // (u. a. person_id, ensureGlobalMandat). Ohne sie hängt das Fertigstellen nach jeder Annahme („column person_id does not exist“).
  if (bereit) {
    try { await (await import("../server/lib/fiaon-global-mandat")).ensureGlobalMandat(); ok(true, "G0 Schema der Kopie wie in der Produktion (ensureGlobalMandat, idempotent)"); }
    catch (e) { bereit = false; ok(false, "G0 Schema der Kopie wie in der Produktion (ensureGlobalMandat)", e instanceof Error ? e.message : String(e)); }
  }
  try {
    const leer = await http(`/api/fiaon/global/angebot/${encodeURIComponent(A.angebotTokenErzeugen("FIAON-IA-CPRUEF0", tagPlus(heute, 30)))}`, naechsterAnschluss());
    ok(leer.status === 404, "G0 lokaler Server antwortet, Links passen (gleiches SESSION_SECRET: gültig signiert, kein Angebot → 404)", leer.status);
    if (leer.status !== 404) bereit = false;
  } catch (e) { bereit = false; ok(false, `G0 lokaler Server erreichbar (${BASIS})`, e instanceof Error ? e.message : String(e)); }
  if (!bereit) { console.log("  G übersprungen — Vorbedingungen fehlen (siehe G0)."); await sqlPool.end().catch(() => {}); break lokal; }

  // G1 — Anlegen (Angaben vom Kunden + Fast-Track nach Wahl + Regler + Schalter + unterschriftFrei) → Angaben → Prüftexte → Einreichen
  const f1 = await einreichen("g1");
  if (f1) {
    ok(f1.g0.status === 200 && f1.g0.j?.angaben?.fehlen === true && f1.g0.j.annahmeBereit === false, "G1 Seite vor den Angaben: Angaben fehlen, Unterschrift gesperrt", f1.g0.j?.error ?? f1.g0.status);
    ok(f1.rahmen?.status === 200 && f1.angaben.status === 200 && f1.angaben.j?.annahmeBereit === true, "G1 Regler und Angaben über die Routen gespeichert", [f1.rahmen?.status, f1.angaben.j?.error ?? f1.angaben.status]);
    ok(String(f1.g1.j?.annahme?.unterKnopf ?? "").startsWith("Mit dem Klick erteilen Sie Ihren Auftrag verbindlich.") && (f1.g1.j?.uebersicht?.zeilen ?? []).some((x: any) => x.label === "Vertragsschluss")
      && (f1.g1.j?.seite?.informationen?.zeilen ?? []).some((x: any) => x.titel === "So kommt Ihr Vertrag zustande") && f1.g1.j?.seite?.fragen?.liste?.[0]?.frage === "Wann gilt mein Auftrag?" && ohneHtml(String(f1.g1.j?.html ?? "")).includes("Zustandekommen, Laufzeit und Ende"),
    "G1 die Seite zeigt die Prüftexte (Knopf-Satz, Vertragsschluss, Zustandekommen, erste Frage, Ziffer 9)");
    const j = f1.r.j ?? {};
    ok(f1.r.status === 200 && j.ok === true && j.status === "eingereicht" && j.eingereicht === true, "G1 POST annehmen → 200, status „eingereicht“, eingereicht:true", j.error ?? f1.r.status);
    ok(j.zahlungsseite === null && j.rechnungUrl === null && j.meinAuftrag === null && j.privat?.reisepass === null && typeof j.vertragUrl === "string" && j.privat?.eingang?.schritte?.length === 4 && j.bindungBis === C.kapitalCBindungBis(String(j.eingereichtAm)),
      "G1 Antwort: keine Zahlungsseite, keine Rechnung, kein „Mein Auftrag“, kein Reisepass, PDF des Auftrags, vier Schritte, Bindung", { zs: j.zahlungsseite, r: j.rechnungUrl, m: j.meinAuftrag, b: j.bindungBis });

    // G2 — in der Datenbank: eingereicht, kein Vertrag, keine Bestellung, keine Akte; Eingang (Aufgabe, Mailprotokoll) läuft
    const z = await zeileDb(f1.id); const p = z.schalter?.pruefung ?? {};
    ok(z.status === "eingereicht" && z.angenommen_am === null && /^[0-9a-f]{64}$/.test(String(z.text_hash)) && !!z.vertrag_pdf && Buffer.from(z.vertrag_pdf).subarray(0, 4).toString() === "%PDF",
      "G2 status „eingereicht“, angenommen_am NULL, Prüfsumme und unterschriebenes PDF gespeichert", { status: z.status, am: z.angenommen_am });
    ok(p.fassung === "E-540" && p.bindungBis === C.kapitalCBindungBis(String(p.eingereichtAm)) && p.eingereichtAm === z.schalter?.unterschrift?.am && z.schalter?.tempoFassung === C.KAPITAL_C_TEMPO_FASSUNG && z.schalter?.fastTrack === true,
      "G2 schalter.pruefung (Fassung, Eingang = Unterschrift, Bindung = Eingangstag + sieben) und schalter.tempoFassung", p);
    const [t1] = (await sqlPool`SELECT bestell_ref FROM fiaon_global_angebot_teile WHERE angebot_id = ${f1.id} AND nr = 1`) as any[];
    const [akten] = (await sqlPool`SELECT count(*)::int AS n FROM fiaon_global_auftraege WHERE angebot_id = ${f1.id}`) as any[];
    const [antraege] = (await sqlPool`SELECT count(*)::int AS n FROM fiaon_applications WHERE lower(email) = ${f1.mail} OR lower(contact_email) = ${f1.mail}`) as any[];
    ok(z.auftrag_ref === null && t1 && t1.bestell_ref === null && Number(akten.n) === 0 && Number(antraege.n) === 0 && z.bestaetigung_mail_am === null,
      "G2 kein auftrag_ref, Teil 1 ohne bestell_ref, keine Akte, keine Zeile in fiaon_applications, keine Vertragsbestätigung", { auftrag: z.auftrag_ref, t1, akten: akten.n, antraege: antraege.n });
    const { p: pz, ml } = await eingangAbwarten(f1.id, f1.ref);
    const auf = await aufgabe(`global:${f1.ref}:kapital-pruefen`);
    ok(!!auf && auf.status !== "erledigt" && String(auf.titel ?? "").startsWith(`Kapital-Auftrag ${f1.ref} prüfen:`), "G2 Aufgabe global:<Ref>:kapital-pruefen angelegt (Plan 4.7)", auf);
    ok(ml.length === 1 && ml[0].status === "fehlgeschlagen" && Number(pz.eingangVersuche) === 1 && !pz.eingangMailAm && !!pz.eingangFehler, "G2 Mailprotokoll global_kapital_c_eingang „fehlgeschlagen“ (ohne Brevo), eingangVersuche = 1, Marke zurückgenommen", { ml, pz });
    ok(Number(pz.pruefMailVersuche ?? 0) === 1 && !pz.pruefMailAm, "G2 Mail „Zur Prüfung“ an js@ ohne Brevo nicht raus — Versuch gezählt, Marke zurück", pz);

    // G3 — Doppelklick: dieselbe Antwort, nichts doppelt
    const r2 = await post(`/api/fiaon/global/angebot/${f1.T}/annehmen`, f1.body, f1.ip);
    const ohneSchon = (x: any) => { const { schon: _s, ...rest } = x ?? {}; return JSON.stringify(rest); };
    const verlauf2 = (await zeileDb(f1.id)).verlauf as any[];
    ok(r2.status === 200 && r2.j?.schon === true && r2.j?.status === "eingereicht" && ohneSchon(r2.j) === ohneSchon(f1.r.j), "G3 zweiter POST → 200 schon:true, gleiche Antwort", r2.j?.error ?? r2.status);
    ok(verlauf2.filter((v) => String(v?.was ?? "").startsWith("Auftrag erteilt (")).length === 1, "G3 genau ein Verlaufseintrag „Auftrag erteilt“");

    // G4 — die Seite zeigt die Eingangsansicht; das PDF über den Link ist der unterschriebene Auftrag (Bytes aus vertrag_pdf)
    const g4 = await http(`/api/fiaon/global/angebot/${f1.T}`, f1.ip);
    ok(g4.status === 200 && g4.j?.status === "eingereicht" && g4.j?.eingereicht === true && g4.j?.privat?.eingang?.schritte?.length === 4 && g4.j?.fertigTitel === "Danke, Frau Musterfrau. Ihr Auftrag ist bei uns." && !g4.j?.annahme,
      "G4 GET → Eingangsansicht (nie wieder das Formular)", g4.j?.error ?? g4.status);
    const pdf4 = await http(`/api/fiaon/global/angebot/${f1.T}/vertrag.pdf`, f1.ip);
    const db4 = await zeileDb(f1.id);
    const text4 = pdf4.status === 200 ? flach(await pdfText(pdf4.roh).catch(() => "")) : "";
    ok(pdf4.status === 200 && Buffer.compare(pdf4.roh, Buffer.from(db4.vertrag_pdf)) === 0, "G4 PDF über den Token = Bytes aus vertrag_pdf", pdf4.status);
    ok(/Annahme durch FIAON ausstehend/.test(text4) && /Auftragsvermerk/.test(text4) && !/Angebot\s*[—-]\s*nicht angenommen/.test(text4) && !/Entwurf\s*·\s*Kennung/.test(text4),
      "G4 PDF: Auftragsvermerk „Annahme durch FIAON ausstehend“, kein Wasserzeichen „Angebot — nicht angenommen“, kein Entwurf", text4.slice(0, 200));
    ok(/Vertragsstand 01\.12\.2026/.test(text4) && !/Vertragsstand 13\.11\.2026/.test(text4), "G4 D5 PDF: Vertragsstand der Prüf-Fassung 01.12.2026 (Unterzeile und Fuß)", (text4.match(/Vertragsstand [0-9.]+/g) ?? []).join(", "));

    // G5 — Angaben, Rahmen und Reisepass sind gesperrt, mit den neuen Sätzen
    const g5a = await post(`/api/fiaon/global/angebot/${f1.T}/kapital-angaben`, { ...GUT_L, ort: "Anderswo" }, f1.ip);
    const g5r = await post(`/api/fiaon/global/angebot/${f1.T}/kapital-rahmen`, { usd: 100_000 }, f1.ip);
    const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(200, 7)]);
    const fd = new FormData(); fd.append("datei", new Blob([png]), "pass.png");
    const g5p = await http(`/api/fiaon/global/angebot/${f1.T}/reisepass`, f1.ip, { method: "POST", body: fd });
    ok(g5a.status === 409 && g5a.j?.code === "NICHT_OFFEN" && g5a.j?.error === P.meldung.angaben, "G5 Angaben → 409 „Ihr Auftrag liegt uns zur Prüfung vor …“", g5a.j);
    ok(g5r.status === 409 && g5r.j?.code === "NICHT_OFFEN" && g5r.j?.error === P.meldung.rahmen, "G5 Rahmen → 409 mit neuem Satz", g5r.j);
    ok(g5p.status === 409 && g5p.j?.code === "NICHT_ANGENOMMEN" && g5p.j?.error === P.meldung.reisepass, "G5 Reisepass → 409 „… sobald wir Ihren Auftrag angenommen haben …“", g5p.j);

    // G6 — Crons: Ablauf und Fristlauf fassen „eingereicht“ nicht an
    await sqlPool`UPDATE fiaon_global_angebote SET gueltig_bis = ${tagPlus(heute, -1)}::date WHERE id = ${f1.id}`;
    await A.globalAngebotLauf();
    await KK.kapitalFristLauf();
    const z6 = await zeileDb(f1.id);
    ok(z6.status === "eingereicht", "G6 globalAngebotLauf mit gueltig_bis gestern: bleibt „eingereicht“", z6.status);
    ok(!z6.frist_warnung_14_am && !z6.frist_warnung_3_am && !z6.frist_abgelaufen_am && (await aufgabenZahl(`global:${f1.ref}:kapital-frist-14`)) + (await aufgabenZahl(`global:${f1.ref}:kapital-frist-3`)) + (await aufgabenZahl(`global:${f1.ref}:kapital-fristende`)) === 0,
      "G6 kapitalFristLauf: keine Fristwarnung, keine Frist-Aufgabe");

    // G7 — Annahme nach gueltig_bis (zählt nicht), Eingang vor drei Tagen: der Vertrag entsteht erst jetzt
    await eingangVerlegen(f1.id, berlinUm(tagPlus(heute, -3), 10 * 60));
    const vor7 = await zeileDb(f1.id);
    // Gegenlese M3 (2): Welche Timer plant „Auftrag annehmen“? Die Einladung zum persönlichen Zugang (eine Minute später) darf es nur
    // nach einer ERFOLGREICHEN Auftragsbestätigung geben — hier geht sie ohne Brevo nicht raus.
    const geplant7: number[] = []; const echterTimer = globalThis.setTimeout;
    (globalThis as any).setTimeout = (fn: any, ms?: number, ...rest: any[]) => { if (ms === 60_000 && /globalKontoNachAnnahme/.test(String(fn))) geplant7.push(ms); return (echterTimer as any)(fn, ms, ...rest); };
    let a7: any;
    try { a7 = await KS.kapitalCAuftragAnnehmen(f1.id, WER) as any; } finally { globalThis.setTimeout = echterTimer; }
    const z7 = await zeileDb(f1.id); const p7 = z7.schalter?.pruefung ?? {};
    ok(a7.ok === true && /ging NICHT raus/.test(String(a7.meldung)) && /spätestens bis/.test(String(a7.meldung)), "G7 kapitalCAuftragAnnehmen ok — die Meldung sagt ehrlich: Auftragsbestätigung ging NICHT raus (ohne Brevo)", a7);
    ok(geplant7.length === 0, "G7 M3 (2) Auftragsbestätigung NICHT raus → keine Zugangs-Einladung geplant (vorher kam sie eine Minute später trotzdem)", geplant7);
    ok(z7.status === "angenommen" && Math.abs(new Date(z7.angenommen_am).getTime() - Date.now()) < 5 * 60_000 && z7.text_hash === vor7.text_hash && p7.ergebnis === "angenommen" && p7.von === WER && !p7.rueckfall,
      "G7 angenommen, angenommen_am ≈ jetzt, Prüfsumme unverändert, ergebnis „angenommen“, kein Rückfall", { status: z7.status, am: z7.angenommen_am, p7 });
    const text7 = flach(await pdfText(Buffer.from(z7.vertrag_pdf)).catch(() => ""));
    ok(Buffer.compare(Buffer.from(z7.vertrag_pdf), Buffer.from(vor7.vertrag_pdf)) !== 0 && /Angenommen durch FIAON am/.test(text7) && /Auftrags- und Annahmevermerk/.test(text7), "G7 neues PDF mit „Angenommen durch FIAON“ (Auftrags- und Annahmevermerk)", text7.slice(0, 160));
    const [t7] = (await sqlPool`SELECT bestell_ref FROM fiaon_global_angebot_teile WHERE angebot_id = ${f1.id} AND nr = 1`) as any[];
    const [akte7] = t7?.bestell_ref ? (await sqlPool`SELECT unterschrieben_am, bestaetigungen FROM fiaon_global_auftraege WHERE ref = ${String(t7.bestell_ref)}`) as any[] : [null];
    const [app7] = t7?.bestell_ref ? (await sqlPool`SELECT payment_reference FROM fiaon_applications WHERE ref = ${String(t7.bestell_ref)}`) as any[] : [null];
    ok(!!t7?.bestell_ref && z7.auftrag_ref === t7.bestell_ref && !!akte7 && new Date(akte7.unterschrieben_am).getTime() === new Date(z7.angenommen_am).getTime() && objekt(akte7.bestaetigungen).pruefVorbehalt === true && !!app7?.payment_reference,
      "G7 Akte mit unterschrieben_am = angenommen_am (und Prüfvermerk), Bestellzeile, Rechnung (Verwendungszweck)", { t7, akte7: akte7?.unterschrieben_am, app7 });
    const ml7 = await mails("global_kapital_c_vertrag", f1.ref);
    ok(ml7.length >= 1 && ml7.every((m) => m.status === "fehlgeschlagen"), "G7 Mailprotokoll global_kapital_c_vertrag versucht (ohne Brevo fehlgeschlagen)", ml7);
    const auf7 = await aufgabe(`global:${f1.ref}:kapital-pruefen`);
    ok(auf7?.status === "erledigt" && /Angenommen im Chefbüro/.test(String(auf7?.ergebnis ?? "")), "G7 Prüf-Aufgabe erledigt („Angenommen im Chefbüro …“)", auf7);
    const a7b = await KS.kapitalCAuftragAnnehmen(f1.id, WER) as any;
    ok(a7b.ok === true && a7b.schon === true && /^Schon angenommen am /.test(String(a7b.meldung)), "G7 zweiter Klick → „schon“, nichts doppelt", a7b);

    // G14 — Gegenlese M1/M3/D4: der Stand der Auftragsbestätigung nach der Annahme (sie ging ohne Brevo NICHT raus) — Liste, Kundenseite,
    // Reisepass; danach ihr Erfolg nachgestellt (nur in der Prüfstand-Kopie): Vertragsschluss, Einladung, Fertig-Ansicht, „Mein Auftrag“.
    if (z7.auftrag_ref) {
      const ref1 = String(z7.auftrag_ref);
      const e14 = (await A.angebotListe()).find((x: any) => Number(x.id) === f1.id) as any;
      ok(!!e14?.bestaetigungMailAm && e14.pruefung?.auftragMailAm === null && !!e14.pruefung?.auftragMailFehler, "G14 M1 Liste: die js@-Marke bestaetigungMailAm steht, pruefung.auftragMailAm aber leer mit Grund — das Chefbüro zeigt „NICHT raus“ (rot)",
        { b: e14?.bestaetigungMailAm, am: e14?.pruefung?.auftragMailAm, f: e14?.pruefung?.auftragMailFehler });
      const g14 = await http(`/api/fiaon/global/angebot/${f1.T}`, f1.ip);
      ok(g14.status === 200 && g14.j?.status === "angenommen" && g14.j?.eingereicht === true && g14.j?.privat?.eingang?.schritte?.length === 4 && g14.j?.zahlungsseite === null && g14.j?.rechnungUrl === null
        && g14.j?.meinAuftrag === null && g14.j?.vertragUrl === null && g14.j?.privat?.reisepass === null && !/Willkommen|Ihr Auftrag steht/.test(JSON.stringify(g14.j ?? {})),
      "G14 M3 Kundenlink nach der Annahme, Auftragsbestätigung nicht raus: weiter die Eingangsansicht — keine Zahlungsseite, keine Rechnung, kein „Mein Auftrag“, kein Vertrags-PDF", g14.j?.error ?? { zs: g14.j?.zahlungsseite, r: g14.j?.rechnungUrl, v: g14.j?.vertragUrl });
      const fd14 = new FormData(); fd14.append("datei", new Blob([png]), "pass.png");
      const p14 = await http(`/api/fiaon/global/angebot/${f1.T}/reisepass`, f1.ip, { method: "POST", body: fd14 });
      ok(p14.status === 409 && p14.j?.code === "NICHT_ANGENOMMEN" && p14.j?.error === P.meldung.reisepass, "G14 M3 Reisepass vor der Auftragsbestätigung → 409 wie „eingereicht“", p14.j);
      const [vor14] = (await sqlPool`SELECT unterschrieben_am FROM fiaon_global_auftraege WHERE ref = ${ref1}`) as any[];
      await sqlPool`UPDATE fiaon_global_auftraege SET auftrag_mail_am = NOW(), auftrag_mail_fehler = NULL WHERE ref = ${ref1}`;
      const n14 = await KS.kapitalCNachAuftragsbestaetigung(f1.id, ref1, { einladung: true });
      const [nach14] = (await sqlPool`SELECT unterschrieben_am FROM fiaon_global_auftraege WHERE ref = ${ref1}`) as any[];
      const [konto14] = (await sqlPool`SELECT quelle FROM fiaon_global_konten WHERE email = ${f1.mail}`.catch(() => [])) as any[];
      ok(n14.unterschrieben && new Date(nach14.unterschrieben_am).getTime() > new Date(vor14.unterschrieben_am).getTime() && Math.abs(new Date(nach14.unterschrieben_am).getTime() - Date.now()) < 5 * 60_000
        && ["eingeladen", "fehler"].includes(n14.einladung) && konto14?.quelle === "annahme_angebot",
      "G14 M3 (3) nach erfolgreicher Auftragsbestätigung: unterschrieben_am = jetzt (Widerruf ab Zugang), Einladung zum persönlichen Zugang ausgelöst (Konto angelegt; ohne Brevo geht ihre Mail nicht raus)",
        { n14, vor: vor14?.unterschrieben_am, nach: nach14?.unterschrieben_am, konto14 });
      const g14b = await http(`/api/fiaon/global/angebot/${f1.T}`, f1.ip);
      ok(g14b.status === 200 && !g14b.j?.eingereicht && !!g14b.j?.zahlungsseite && !!g14b.j?.rechnungUrl && !!g14b.j?.meinAuftrag && typeof g14b.j?.vertragUrl === "string"
        && String(g14b.j?.fertigZahlung).startsWith("Fällig mit unserer Auftragsbestätigung") && /^Willkommen bei FIAON Global/.test(String(g14b.j?.fertigTitel)),
      "G14 M3 nach der Auftragsbestätigung: die Fertig-Ansicht mit Zahlungsseite, Rechnung, „Mein Auftrag“ und Vertrag — „Fällig mit unserer Auftragsbestätigung“", g14b.j?.error ?? { zs: g14b.j?.zahlungsseite, fz: g14b.j?.fertigZahlung });
      const e14b = (await A.angebotListe()).find((x: any) => Number(x.id) === f1.id) as any;
      ok(!!e14b?.pruefung?.auftragMailAm && e14b.pruefung.auftragMailFehler === null, "G14 M1 Liste nach der Auftragsbestätigung: pruefung.auftragMailAm gesetzt (grün „raus …“)", e14b?.pruefung);
      const BER = await import("../server/lib/fiaon-global-bereich");
      const off14 = await BER.globalBereichOfficeSicht(ref1).catch((e) => ({ fehler: e instanceof Error ? e.message : String(e) })) as any;
      const zeile14 = ((off14?.intern?.verlaufAlles ?? []) as any[]).find((v) => v.art === "auftrag");
      ok(!!zeile14 && zeile14.am === new Date(String(p7.eingereichtAm)).toISOString() && zeile14.am !== new Date(nach14.unterschrieben_am).toISOString(),
        "G14 D4 „Mein Auftrag“ (dieselbe Akte): „Auftrag erteilt und unterschrieben“ am Tag der Unterschrift, nicht am Tag des Vertragsschlusses", { zeile: zeile14?.am, eingang: p7.eingereichtAm, fehler: off14?.fehler });
      // zurück für G12: die Auftragsbestätigung gilt wieder als nicht raus
      await sqlPool`UPDATE fiaon_global_auftraege SET auftrag_mail_am = NULL, auftrag_mail_fehler = 'Prüfstand: zurückgesetzt' WHERE ref = ${ref1}`;
    } else ok(false, "G14 Akte nach der Annahme vorhanden", z7.auftrag_ref);

    // G12 — Kritik: Kam die Annahme bis zum Ende der Bindung nicht an, kein automatisches Nachholen, eine dringende Aufgabe
    await eingangVerlegen(f1.id, berlinUm(tagPlus(heute, -9), 10 * 60));
    const b12 = await KS.kapitalCVertragsbestaetigung(f1.id, WER) as any;
    const z12 = await zeileDb(f1.id);
    ok(b12.ok === false && /nicht mehr automatisch/.test(String(b12.grund)) && !!z12.schalter?.pruefung?.zuSpaetAm && (await aufgabenZahl(`global:${f1.ref}:kapital-annahme-zu-spaet`)) >= 1, "G12 Bindung vorbei: die Auftragsbestätigung geht nicht mehr automatisch raus — Aufgabe „Annahme kam nicht rechtzeitig an“ (Kritik)", b12);
    await KS.kapitalCPruefLauf();
    const z12b = await zeileDb(f1.id);
    ok(!!z12b.schalter?.pruefung?.zugangGeprueftAm && (await aufgabenZahl(`global:${f1.ref}:kapital-annahme-zu-spaet`)) === 1, "G12 Prüflauf: Zugang geprüft, genau eine Aufgabe (keine doppelte)");
    // Gegenlese M2/M1: Die Rechnung steht schon (G7) — trotzdem zeigt der Kundenlink keine Zahlung mehr, sondern den ruhigen Satz.
    const g12 = await http(`/api/fiaon/global/angebot/${f1.T}`, f1.ip);
    ok(g12.status === 200 && g12.j?.zuSpaet === true && g12.j?.fertigText === P.meldung.zuSpaet && g12.j?.zahlungsseite === null && g12.j?.rechnungUrl === null && g12.j?.vertragUrl === null && g12.j?.meinAuftrag === null && !g12.j?.fertigZahlung,
      "G12 M2 Kundenlink nach dem Ende der Bindung ohne Auftragsbestätigung: der ruhige Satz — keine Zahlung, keine Rechnung (obwohl sie schon steht)", g12.j?.error ?? { t: g12.j?.fertigText, zs: g12.j?.zahlungsseite });
    const e12 = (await A.angebotListe()).find((x: any) => Number(x.id) === f1.id) as any;
    ok(!!e12?.pruefung?.zuSpaetAm && e12.pruefung.auftragMailAm === null, "G12 M1 Liste: zuSpaetAm im Prüfblock (rot „kam NICHT bis … an — kein Vertrag“)", e12?.pruefung);
  }

  // G8 — Bindefrist vorbei: Annehmen gesperrt, der Prüflauf schließt den Auftrag (Verfall) und schreibt dem Kunden genau einmal
  const f8 = await einreichen("g8");
  if (f8) {
    ok(f8.r.status === 200 && f8.r.j?.status === "eingereicht", "G8 zweiter Auftrag eingereicht", f8.r.j?.error ?? f8.r.status);
    await eingangAbwarten(f8.id, f8.ref);
    const bis8 = await eingangVerlegen(f8.id, berlinUm(tagPlus(heute, -8), 10 * 60));
    const a8 = await KS.kapitalCAuftragAnnehmen(f8.id, WER) as any;
    ok(a8.ok === false && a8.status === 409 && a8.error === P.chef.bindungVorbei(`${bis8.slice(8, 10)}.${bis8.slice(5, 7)}.${bis8.slice(0, 4)}`), "G8 eingereichtAm vor acht Tagen → Annehmen 409 „Die sieben Tage sind am … abgelaufen …“", a8);
    // Gegenlese D2: der Stundenlauf hat noch nicht geschlossen — „E-Mail korrigieren“ ist trotzdem gesperrt (keine Eingangsbestätigung mit vergangener Frist).
    const eing8 = (await mails("global_kapital_c_eingang", f8.ref)).length;
    const e8 = await KS.kapitalCEmailKorrigieren(f8.id, { email: `e540-g8-neu-${stempel}@beispiel.example` }, WER) as any;
    const z8vor = await zeileDb(f8.id);
    ok(e8.ok === false && e8.status === 409 && e8.error === P.chef.emailBindungVorbei(`${bis8.slice(8, 10)}.${bis8.slice(5, 7)}.${bis8.slice(0, 4)}`) && z8vor.kunde?.email === f8.mail && !z8vor.schalter?.pruefung?.emailKorrigiertAm
      && (await mails("global_kapital_c_eingang", f8.ref)).length === eing8, "G8 D2 E-Mail korrigieren nach dem Ende der Bindung → 409, Adresse unverändert, keine neue Eingangsbestätigung", e8);
    const l8 = (await A.angebotListe()).find((x: any) => Number(x.id) === f8.id) as any;
    ok(l8?.knoepfe?.email === e8.error, "G8 D2 Liste: Knopf „E-Mail korrigieren“ gesperrt mit demselben Grund", l8?.knoepfe);
    const vorher8 = (await mails("global_kapital_c_eingang", f8.ref)).length;
    await KS.kapitalCPruefLauf();
    const z8 = await zeileDb(f8.id);
    ok(z8.status === "zurueckgezogen" && z8.schalter?.pruefung?.ergebnis === "verfallen" && z8.zurueckgezogen_von === "System" && z8.zurueckgezogen_grund === P.intern.verfallGrund, "G8 kapitalCPruefLauf → zurueckgezogen, ergebnis „verfallen“, von „System“", { status: z8.status, p: z8.schalter?.pruefung?.ergebnis, von: z8.zurueckgezogen_von });
    const g8 = await http(`/api/fiaon/global/angebot/${f8.T}`, f8.ip);
    ok(g8.status === 410 && g8.j?.error === P.meldung.verfallen, "G8 GET → 410 mit dem Verfall-Satz (Plan 4.6)", g8.j);
    const mv8 = await mails("global_kapital_c_verfall", f8.ref);
    ok(!!(await aufgabe(`global:${f8.ref}:kapital-verfallen`)) && (await mails("global_kapital_c_eingang", f8.ref)).length === vorher8 && (await mails("global_kapital_c_ablehnung", f8.ref)).length === 0 && mv8.length === 1,
      "G8 Aufgabe global:<Ref>:kapital-verfallen; genau ein Versuch der Verfall-Mitteilung (Mailprotokoll global_kapital_c_verfall), keine Ablehnungs-Mail", { mv8 });
    const p8 = z8.schalter?.pruefung ?? {};
    ok(p8.verfallMeldungOffen === true && !!p8.verfallGemeldetAm && !!p8.verfallJustinMailAm && (p8.mitgeteiltAm ? true : !!p8.verfallEntwurfAm),
      "G8 D9 Verfall: Marke beim Statuswechsel, Meldung zu Ende (verfallGemeldetAm), Mail an js@ genau einmal beansprucht, ohne Mitteilung der Entwurf versucht", p8);
    await KS.kapitalCPruefLauf();
    const satz8 = ((await zeileDb(f8.id)).verlauf as any[]).filter((x) => /^Nicht binnen sieben Tagen angenommen/.test(String(x?.was ?? ""))).length;
    ok((await mails("global_kapital_c_verfall", f8.ref)).length === 1 && satz8 === 1 && (await aufgabenZahl(`global:${f8.ref}:kapital-verfallen`)) === 1, "G8 zweiter Prüflauf: keine zweite Verfall-Mitteilung, ein Verlaufssatz, eine Aufgabe");
  }

  // G9 — Ablehnen: Grund Pflicht, Häkchen vorbelegt → kurze Mitteilung (ohne Brevo ehrlich „ging NICHT raus“), Link 410
  const f9 = await einreichen("g9");
  if (f9) {
    ok(f9.r.status === 200 && f9.r.j?.status === "eingereicht", "G9 drittes Angebot eingereicht", f9.r.j?.error ?? f9.r.status);
    await eingangAbwarten(f9.id, f9.ref);
    const kurz = await KS.kapitalCAuftragAblehnen(f9.id, { grund: "kurz" }, WER) as any;
    ok(kurz.ok === false && kurz.status === 400 && kurz.error === P.chef.grundFehlt, "G9 Grund „kurz“ → 400 „Bitte einen Grund angeben …“", kurz);
    const grund = "Prüfstand: Unterlagen passen nicht";
    const a9 = await KS.kapitalCAuftragAblehnen(f9.id, { grund, kundeInformieren: true }, WER) as any;
    const z9 = await zeileDb(f9.id); const p9 = z9.schalter?.pruefung ?? {};
    ok(a9.ok === true && String(a9.meldung).startsWith("Abgelehnt. Kein Vertrag, keine Rechnung.") && /ging NICHT raus/.test(String(a9.meldung)), "G9 Ablehnung ok — Meldung ehrlich (Mitteilung ohne Brevo nicht raus)", a9);
    ok(z9.status === "zurueckgezogen" && p9.ergebnis === "abgelehnt" && p9.grund === grund && p9.mitteilen === true && !p9.mitgeteiltAm && !!p9.mitteilungFehler && z9.zurueckgezogen_grund === `Abgelehnt nach Prüfung: ${grund}` && z9.auftrag_ref === null,
      "G9 zurueckgezogen, ergebnis „abgelehnt“, Grund intern gespeichert, Mitteilung versucht", p9);
    const [t9] = (await sqlPool`SELECT bestell_ref FROM fiaon_global_angebot_teile WHERE angebot_id = ${f9.id} AND nr = 1`) as any[];
    const ml9 = await mails("global_kapital_c_ablehnung", f9.ref);
    ok(t9 && t9.bestell_ref === null && ml9.length === 1 && ml9[0].status === "fehlgeschlagen" && (await aufgabe(`global:${f9.ref}:kapital-pruefen`))?.status === "erledigt", "G9 keine Bestellzeile, Mailprotokoll global_kapital_c_ablehnung, Prüf-Aufgabe erledigt", { t9, ml9 });
    const g9 = await http(`/api/fiaon/global/angebot/${f9.T}`, f9.ip); const p9pdf = await http(`/api/fiaon/global/angebot/${f9.T}/vertrag.pdf`, f9.ip); const u9 = await http(`/api/fiaon/global/angebot/${f9.T}/unterlagen`, f9.ip);
    ok(g9.status === 410 && g9.j?.error === P.meldung.abgelehnt && p9pdf.status === 410 && u9.status === 410, "G9 GET (Satz „… konnten wir leider nicht annehmen …“), PDF und Unterlagen über den Token → 410", [g9.status, g9.j?.error, p9pdf.status, u9.status]);
    const a9b = await KS.kapitalCAuftragAblehnen(f9.id, { grund, kundeInformieren: true }, WER) as any;
    ok(a9b.ok === true && a9b.schon === true, "G9 zweiter Klick → „schon abgelehnt“, nichts doppelt", a9b);
    const e9 = await KS.kapitalCEmailKorrigieren(f9.id, { email: "erika.neu@beispiel.example" }, WER) as any;
    ok(e9.ok === false && e9.status === 409 && e9.error === P.chef.emailNurEingereicht, "G9 E-Mail korrigieren nach der Ablehnung → 409 (nur bei eingereicht)", e9);
  }

  // G10 — Erinnerung zwei Tage vorher (ab 08:00 Uhr), genau einmal; danach E-Mail korrigieren (Kritik)
  const f10 = await einreichen("g10");
  if (f10) {
    ok(f10.r.status === 200 && f10.r.j?.status === "eingereicht", "G10 viertes Angebot eingereicht", f10.r.j?.error ?? f10.r.status);
    await eingangAbwarten(f10.id, f10.ref);
    const vor5 = berlinUm(tagPlus(heute, -5), 10 * 60);
    const bis10 = await eingangVerlegen(f10.id, vor5);
    const um9 = berlinUm(heute, 9 * 60);
    await KS.kapitalCPruefLauf(um9);
    const m1 = (await zeileDb(f10.id)).schalter?.pruefung ?? {};
    await KS.kapitalCPruefLauf(um9);
    const m2 = (await zeileDb(f10.id)).schalter?.pruefung ?? {};
    ok(bis10 === tagPlus(heute, 2) && !!m1.erinnertZweiTageAm && m2.erinnertZweiTageAm === m1.erinnertZweiTageAm && !m2.erinnertLetzterTagAm && (await zeileDb(f10.id)).status === "eingereicht",
      "G10 Bindung bis heute + 2, Lauf um 09:00 → Marke „zwei Tage“ genau einmal (zweiter Lauf: nichts), kein „letzter Tag“", { bis10, m1: m1.erinnertZweiTageAm, m2: m2.erinnertZweiTageAm });
    const hashVor = (await zeileDb(f10.id)).text_hash; const eingVor = (await mails("global_kapital_c_eingang", f10.ref)).length;
    const falsch = await KS.kapitalCEmailKorrigieren(f10.id, { email: "kein-at-zeichen" }, WER) as any;
    const gleich = await KS.kapitalCEmailKorrigieren(f10.id, { email: f10.mail }, WER) as any;
    const e10 = await KS.kapitalCEmailKorrigieren(f10.id, { email: `e540-neu-${stempel}@beispiel.example` }, WER) as any;
    const z10 = await zeileDb(f10.id); const p10 = z10.schalter?.pruefung ?? {};
    ok(falsch.ok === false && falsch.status === 400 && gleich.ok === false && gleich.status === 409 && e10.ok === true && /ging NICHT raus/.test(String(e10.meldung)), "G10 E-Mail korrigieren: ungültig 400, gleich 409, neu ok (Eingangsbestätigung ohne Brevo ehrlich nicht raus)", [falsch, gleich, e10]);
    ok(z10.kunde?.email === `e540-neu-${stempel}@beispiel.example` && z10.text_hash === hashVor && KS.kapitalCTextHash(KS.kapitalCDatenAus((await A.angebotLesen({ id: f10.id }))!)) === z10.text_hash && !!p10.emailKorrigiertAm && Number(p10.eingangVersuche) === 1
      && (await mails("global_kapital_c_eingang", f10.ref)).length === eingVor + 1, "G10 neue Adresse gespeichert, Prüfsumme unverändert, Eingangsbestätigung neu versucht (Zähler von vorn)", p10);
  }

  // G11 — Bestand: ohne Schalter nimmt der Klick wie heute sofort an (dazu pruef-kapital-fassung-c.ts --lokal getrennt laufen lassen)
  const { pruefVorbehalt: _ohne, ...parOhne } = PAR_L;
  const f11 = await einreichen("g11", parOhne);
  if (f11) {
    const z11 = await zeileDb(f11.id);
    ok(f11.r.status === 200 && f11.r.j?.ok === true && f11.r.j?.status !== "eingereicht" && !f11.r.j?.eingereicht && z11.status === "angenommen" && !!z11.angenommen_am && !z11.schalter?.pruefung && !("pruefVorbehalt" in (objekt((await A.angebotLesen({ id: f11.id }))?.parameter) ?? {})),
      "G11 ohne Schalter: Klick → sofort angenommen, kein Prüfvermerk, kein Schlüssel in den Parametern", { status: z11.status, j: f11.r.j?.status });
    // E-540: das Fertigstellen auf dem Server (vor der Antwort) — sein Fehler bliebe sonst still (nur nacharbeit_fehler).
    const [n11] = (await sqlPool`SELECT auftrag_ref, nacharbeit_fehler FROM fiaon_global_angebote WHERE id = ${f11.id}`) as any[];
    const [akte11] = n11?.auftrag_ref ? (await sqlPool`SELECT unterschrieben_am, bestaetigungen FROM fiaon_global_auftraege WHERE ref = ${String(n11.auftrag_ref)}`) as any[] : [null];
    ok(!!n11?.auftrag_ref && n11.nacharbeit_fehler === null && !!akte11 && new Date(akte11.unterschrieben_am).getTime() === new Date(z11.angenommen_am).getTime() && objekt(akte11.bestaetigungen).pruefVorbehalt === undefined,
      "G11 ohne Schalter: Akte und Rechnung wie heute (kein Nacharbeitsfehler, unterschrieben_am = Annahme, kein Prüfvermerk)", { n11, akte: akte11?.unterschrieben_am ?? null });
    ok(!/Mit dem Klick erteilen Sie Ihren Auftrag verbindlich/.test(String(f11.g1.j?.annahme?.unterKnopf ?? "")) && !(f11.g1.j?.uebersicht?.zeilen ?? []).some((x: any) => x.label === "Vertragsschluss"), "G11 ohne Schalter: Seite ohne Prüftexte");
  }
  console.log("  G11 Hinweis: dazu pruef-kapital-fassung-c.ts --lokal (lauf ohne/mit Fast-Track) getrennt laufen lassen — muss grün sein.");

  // G13 — Kritik #1: Ein älterer Arbeitsstand des Skripts schreibt die Parameter ohne den Schalter (hier nachgestellt: der Schlüssel
  // fällt aus parameter, der Verlauf bleibt) → Seite gesperrt, der Klick schließt KEINEN Vertrag, Aufgabe an Justin; ein Lauf ohne den
  // Schlüssel hebt die Sperre nicht auf, „pruefVorbehalt“: true setzt ihn neu (Aufgabe erledigt), danach reicht der Klick wieder ein.
  {
    const ip13 = naechsterAnschluss(); const mail13 = `e540-g13-${stempel}@beispiel.example`;
    const an13 = await KS.kapitalCAnlegen({ kunde: { art: "privat", anrede: "Frau", vorname: "Erika", nachname: "Musterfrau", email: mail13 }, buergin: BUERGIN, parameter: PAR_L }, WER);
    if (!an13.ok) ok(false, "G13 Anlage über kapitalCAnlegen", an13);
    else {
      const z13 = await zeileDb(an13.id);
      ok((z13.verlauf as any[]).some((v) => v?.pruefVorbehalt === true && v?.was === P.intern.markeAn), "G13 Anlage mit Schalter: Marke „an“ im Verlauf");
      await sqlPool`UPDATE fiaon_global_angebote SET parameter = parameter - 'pruefVorbehalt', updated_at = NOW() WHERE id = ${an13.id}`;
      const T13 = encodeURIComponent(A.angebotTokenErzeugen(an13.ref, String(z13.gueltig_bis instanceof Date ? z13.gueltig_bis.toISOString().slice(0, 10) : z13.gueltig_bis).slice(0, 10)));
      await post(`/api/fiaon/global/angebot/${T13}/kapital-angaben`, GUT_L, ip13);
      const g13 = await http(`/api/fiaon/global/angebot/${T13}`, ip13);
      ok(g13.status === 200 && g13.j?.annahmeBereit === false && g13.j?.gesperrtGrund === g13.j?.annahme?.gesperrt, "G13 Seite nach dem verlorenen Schalter: Unterschrift gesperrt („wird gerade vervollständigt“)", g13.j?.gesperrtGrund ?? g13.status);
      const body13 = { laufzeitJahre: 10, llc: { wunsch: "MUSTER VENTURES", alternative1: "", alternative2: "" }, gelesen: true, fastTrack: true, sofortBeginn: true, unterschrift: { art: "getippt", name: "Erika Musterfrau" }, textHash: g13.j?.textHash };
      const r13 = await post(`/api/fiaon/global/angebot/${T13}/annehmen`, body13, ip13);
      const n13 = await zeileDb(an13.id);
      ok(r13.status === 409 && r13.j?.code === "PFLICHTFELDER" && n13.status === "offen" && n13.angenommen_am === null && !n13.text_hash, "G13 Klick → 409, KEIN Vertrag (offen, nichts gespeichert)", { status: r13.status, db: n13.status });
      const t13 = await bis(() => aufgabe(`global:${an13.ref}:kapital-pruefvorbehalt-verloren`), (x) => !!x, 15_000);
      ok(!!t13 && t13.status !== "erledigt" && String(t13.titel ?? "").includes("Prüfvorbehalt ging verloren"), "G13 dringende Aufgabe „Prüfvorbehalt ging verloren“", t13);
      const e1 = await KS.kapitalCAendern(an13.id, { gueltigBis: tagPlus(heute, 12) }, WER) as any;
      ok(e1.ok && e1.fehlt.includes(P.intern.verlorenFehlt) && (await http(`/api/fiaon/global/angebot/${T13}`, ip13)).j?.annahmeBereit === false, "G13 ein Lauf ohne den Schlüssel hebt die Sperre nicht auf", e1);
      const e2 = await KS.kapitalCAendern(an13.id, { parameter: { pruefVorbehalt: true } }, WER) as any;
      const t13b = await aufgabe(`global:${an13.ref}:kapital-pruefvorbehalt-verloren`);
      const g13b = await http(`/api/fiaon/global/angebot/${T13}`, ip13);
      ok(e2.ok && !e2.fehlt.includes(P.intern.verlorenFehlt) && t13b?.status === "erledigt" && g13b.j?.annahmeBereit === true && (g13b.j?.uebersicht?.zeilen ?? []).some((x: any) => x.label === "Vertragsschluss"),
        "G13 „pruefVorbehalt“: true setzt ihn neu — Sperre weg, Aufgabe erledigt, die Seite zeigt wieder die Prüftexte", { e2, t: t13b?.status, bereit: g13b.j?.annahmeBereit });
      const r13b = await post(`/api/fiaon/global/angebot/${T13}/annehmen`, { ...body13, textHash: g13b.j?.textHash }, naechsterAnschluss());
      ok(r13b.status === 200 && r13b.j?.status === "eingereicht", "G13 danach reicht der Klick den Auftrag wieder nur ein (eingereicht)", r13b.j?.error ?? r13b.status);
    }
  }
  // G15 — Gegenlese M2: „Auftrag annehmen“ hat gespeichert, das Fertigstellen hing, und erst nach dem Ende der Bindung holt es jemand nach
  // (Stundenlauf, Kundenlink, „Nachholen“, Reisepass): KEINE Bestellung, KEINE Rechnung, EINMAL „zu spät“, die Kundenseite zeigt den
  // ruhigen Satz — und keiner der Wege stürzt ab.
  const f15 = await einreichen("g15");
  if (f15) {
    ok(f15.r.status === 200 && f15.r.j?.status === "eingereicht", "G15 Auftrag eingereicht", f15.r.j?.error ?? f15.r.status);
    await eingangAbwarten(f15.id, f15.ref);
    // nachgestellt (nur in der Prüfstand-Kopie): angenommen und gespeichert, das Fertigstellen hing — dann ist die Bindung vorbei.
    await sqlPool`UPDATE fiaon_global_angebote SET status = 'angenommen', angenommen_am = NOW(), nacharbeit_fehler = 'Prüfstand: Fertigstellen hing',
                    schalter = jsonb_set(schalter, '{pruefung}', (schalter->'pruefung') || ${sqlPool.json({ ergebnis: "angenommen", am: new Date().toISOString(), von: WER } as any)}), updated_at = NOW()
                  WHERE id = ${f15.id} AND status = 'eingereicht'`;
    const bis15 = await eingangVerlegen(f15.id, berlinUm(tagPlus(heute, -9), 10 * 60));
    const tag15 = `${bis15.slice(8, 10)}.${bis15.slice(5, 7)}.${bis15.slice(0, 4)}`;
    const stand15 = async () => {
      const [t] = (await sqlPool`SELECT bestell_ref FROM fiaon_global_angebot_teile WHERE angebot_id = ${f15.id} AND nr = 1`) as any[];
      const [app] = (await sqlPool`SELECT count(*)::int AS n FROM fiaon_applications WHERE lower(email) = ${f15.mail} OR lower(contact_email) = ${f15.mail}`) as any[];
      const [akten] = (await sqlPool`SELECT count(*)::int AS n FROM fiaon_global_auftraege WHERE angebot_id = ${f15.id}`) as any[];
      const z = await zeileDb(f15.id);
      return { z, t, app: Number(app?.n), akten: Number(akten?.n), aufgaben: await aufgabenZahl(`global:${f15.ref}:kapital-annahme-zu-spaet`) };
    };
    // Zuerst der Stundenlauf „haengend“ (er findet den Auftrag: angenommen, ohne Akte, Fehler vermerkt) — dann jeder Weg einzeln.
    await A.globalAngebotLauf();
    const s15 = await stand15();
    ok(s15.z.status === "angenommen" && s15.z.auftrag_ref === null && s15.t?.bestell_ref === null && s15.app === 0 && s15.akten === 0 && !!s15.z.schalter?.pruefung?.zuSpaetAm && s15.aufgaben === 1,
      "G15 M2 Stundenlauf „haengend“ nach dem Ende der Bindung: kein Absturz — keine Bestellung, keine Akte, keine Rechnung, EINE Aufgabe „zu spät“", { auftrag: s15.z.auftrag_ref, t: s15.t, app: s15.app, akten: s15.akten, aufgaben: s15.aufgaben });
    const fs15 = await KS.kapitalCFertigstellen(f15.id) as any;
    await A.globalAngebotLauf();
    const s15b = await stand15();
    ok(fs15.ok === false && fs15.grund === P.intern.zuSpaetGrund(tag15) && s15b.z.auftrag_ref === null && s15b.t?.bestell_ref === null && s15b.app === 0 && s15b.aufgaben === 1,
      "G15 M2 kapitalCFertigstellen direkt und ein zweiter Stundenlauf: ok:false „zu spät“, weiter nichts angelegt, keine zweite Aufgabe", { fs15, aufgaben: s15b.aufgaben });
    const nh15 = await A.angebotFertigstellen(f15.id) as any;
    ok(nh15.ok === false && /nicht mehr automatisch/.test(String(nh15.grund)), "G15 M2 „Nachholen“ (angebotFertigstellen): ok:false mit dem Grund, kein Absturz", nh15);
    const g15 = await http(`/api/fiaon/global/angebot/${f15.T}`, f15.ip);
    ok(g15.status === 200 && g15.j?.zuSpaet === true && g15.j?.fertigText === P.meldung.zuSpaet && g15.j?.zahlungsseite === null && g15.j?.rechnungUrl === null && g15.j?.vertragUrl === null && g15.j?.meinAuftrag === null && !g15.j?.fertigZahlung,
      "G15 M2 Kundenlink: der ruhige Satz (nicht rechtzeitig bestätigt, kein Vertrag, keine Kosten) — keine Zahlung, keine Rechnung", g15.j?.error ?? g15.j?.fertigText);
    const fd15 = new FormData(); fd15.append("datei", new Blob([Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(200, 7)])]), "pass.png");
    const p15 = await http(`/api/fiaon/global/angebot/${f15.T}/reisepass`, f15.ip, { method: "POST", body: fd15 });
    ok(p15.status === 409 && p15.j?.code === "NICHT_ANGENOMMEN" && p15.j?.error === P.meldung.zuSpaet, "G15 M2 Reisepass → 409 mit dem ruhigen Satz (nicht „wird gerade angelegt“)", p15.j);
    await KS.kapitalCPruefLauf();
    const e15 = (await A.angebotListe()).find((x: any) => Number(x.id) === f15.id) as any;
    ok((await aufgabenZahl(`global:${f15.ref}:kapital-annahme-zu-spaet`)) === 1 && !!e15?.pruefung?.zuSpaetAm && e15.pruefung.auftragMailAm === null && (await zeileDb(f15.id)).auftrag_ref === null,
      "G15 M2 Prüflauf: keine zweite Aufgabe, weiter keine Bestellung; Liste mit zuSpaetAm (rot im Chefbüro)", e15?.pruefung);
  }

  // G16 — Gegenlese D9: Der Verfall bricht nach dem Statuswechsel ab (nachgestellt) — der nächste Stundenlauf holt Mitteilung, Aufgabe,
  // Verlauf und Mail an js@ nach, genau einmal.
  const f16 = await einreichen("g16");
  if (f16) {
    ok(f16.r.status === 200 && f16.r.j?.status === "eingereicht", "G16 Auftrag eingereicht", f16.r.j?.error ?? f16.r.status);
    await eingangAbwarten(f16.id, f16.ref);
    await eingangVerlegen(f16.id, berlinUm(tagPlus(heute, -8), 10 * 60));
    // nachgestellt: nur der erste Schritt von kapitalCVerfallen (Statuswechsel mit Marke), dann „Absturz“ — vor zehn Minuten
    await sqlPool`UPDATE fiaon_global_angebote SET status = 'zurueckgezogen', zurueckgezogen_am = NOW() - interval '10 minutes', zurueckgezogen_von = 'System', zurueckgezogen_grund = ${P.intern.verfallGrund},
                    schalter = jsonb_set(schalter, '{pruefung}', (schalter->'pruefung') || ${sqlPool.json({ ergebnis: "verfallen", am: new Date(Date.now() - 600_000).toISOString(), von: "System", verfallMeldungOffen: true } as any)}), updated_at = NOW()
                  WHERE id = ${f16.id} AND status = 'eingereicht'`;
    const satz16 = (v: any[]) => (Array.isArray(v) ? v : []).filter((x) => /^Nicht binnen sieben Tagen angenommen/.test(String(x?.was ?? ""))).length;
    const z16a = await zeileDb(f16.id);
    ok(z16a.status === "zurueckgezogen" && (await mails("global_kapital_c_verfall", f16.ref)).length === 0 && !(await aufgabe(`global:${f16.ref}:kapital-verfallen`)) && satz16(z16a.verlauf) === 0,
      "G16 Ausgangslage: Status gewechselt, aber keine Mitteilung, keine Aufgabe, kein Verlaufssatz (Lauf abgebrochen)");
    const r16 = await KS.kapitalCPruefLauf();
    const z16 = await zeileDb(f16.id); const p16 = z16.schalter?.pruefung ?? {};
    ok(r16.verfallNachgeholt >= 1 && (await mails("global_kapital_c_verfall", f16.ref)).length === 1 && !!(await aufgabe(`global:${f16.ref}:kapital-verfallen`)) && satz16(z16.verlauf) === 1
      && !!p16.verfallGemeldetAm && !!p16.verfallJustinMailAm && !!p16.verfallEntwurfAm && /^nicht angelegt/.test(String(p16.verfallEntwurf ?? "")) && (await aufgabe(`global:${f16.ref}:kapital-pruefen`))?.status === "erledigt",
    "G16 D9 Stundenlauf holt nach: ein Versuch der Mitteilung, Aufgabe, ein Verlaufssatz, Prüf-Aufgabe erledigt, js@-Mail und Entwurf (ohne Gmail nicht angelegt) je beansprucht, verfallGemeldetAm", { r16, p16 });
    await KS.kapitalCPruefLauf();
    const z16b = await zeileDb(f16.id);
    ok((await mails("global_kapital_c_verfall", f16.ref)).length === 1 && satz16(z16b.verlauf) === 1 && (await aufgabenZahl(`global:${f16.ref}:kapital-verfallen`)) === 1 && z16b.schalter?.pruefung?.verfallGemeldetAm === p16.verfallGemeldetAm,
      "G16 D9 zweiter Lauf: nichts doppelt (Mitteilung, Verlauf, Aufgabe, Marke)");
    const g16 = await http(`/api/fiaon/global/angebot/${f16.T}`, f16.ip);
    ok(g16.status === 410 && g16.j?.error === P.meldung.verfallen, "G16 Kundenlink → 410 mit dem Verfall-Satz", g16.j);
  }

  // Die Routen der Leitung gibt es und sie sind geschützt (ohne Anmeldung kein Zutritt, nie 404)
  for (const pfad of ["kapital-annehmen", "kapital-ablehnen", "kapital-email"]) {
    const r = await post(`/api/fiaon/admin/global/angebote/1/${pfad}`, {}, naechsterAnschluss());
    ok(r.status === 401 || r.status === 403, `G Route …/${pfad} ohne Anmeldung → 401/403 (gibt es, ist geschützt)`, r.status);
  }
  await sqlPool.end();
}

// ═══ ERGEBNIS ═══════════════════════════════════════════════════════════════════════════════════════════════
console.log("\n── Ergebnis je Teil " + "─".repeat(54));
for (const [k, v] of jeTeil) console.log(`  ${k.padEnd(4)} ${String(v.gut).padStart(4)} grün · ${String(v.rot).padStart(3)} rot`);
console.log(`\n${gut} grün, ${rot.length} rot.`);
if (rot.length) { console.log(rot.map((r) => `  · ${r}`).join("\n")); process.exit(1); }
process.exit(0);
