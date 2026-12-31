// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: E-550 · KAPITAL-ANGEBOT FASSUNG C — „KOSTEN LEISE“ UND PRÜFUNG VOR DEM AUFTRAG (Justin 07.12.2026)
//
// „… er schließt den Vertrag nicht ab sondern reicht diesen ein zur Prüfung … wir melden uns in 1-3 Werktagen mit einer Entscheidung“ —
// „doch sowas wie: zur Prüfung einreichen. Nicht Zahlungspflichtig bestellen“. Drei neue Schalter je Angebot: parameter.kostenLeise,
// parameter.pruefAnfrage, parameter.antwortWerktage. Stufe 1 (Einreichen) ist KEINE Bestellung; Stufe 2 nach der Freigabe ist der normale
// Abschluss der Fassung C. Alle Daten sind MUSTER (Repo öffentlich): Max Mustermann, Erika Musterfrau, Muster Partner LLC, *.example.
//
//   A  Rückwärts (Pflicht) — OHNE die neuen Schalter ist jede Ausgabe BYTE-GLEICH zum Ausgangsstand (main 97aae463, vor E-550):
//      A1 Parameterformen, die nicht schalten → kein Schlüssel, JSON gleich
//      A2 Varianten (offen: Grundvarianten × sieben Formen inkl. Prüfvorbehalt; eingefroren: angenommen, zurückgezogen, abgelaufen,
//         eingereicht und abgelehnt nach E-540) — je Teil SHA-256, Gesamt-SHA-256 gegen die FEST eingetragene Grundlinie; gerechnet in
//         einem eigenen Prozess (cwd = Baum, feste Umgebung wie pruef-mit-sperre.sh); alle Formen je Grundvariante gleich
//      A3 Hinweis: pruef-kapital-fassung-c.ts (10a/12a) und pruef-kapital-pruefvorbehalt.ts (A2, C8) laufen getrennt und bleiben grün
//      A4 (Etappe 2) die SEITE selbst: ohne Browser gerendert (esbuild + renderToStaticMarkup) für 96 Kundensichten ohne die neuen
//         Schalter — Gesamt-SHA-256 gegen die FEST eingetragene Grundlinie der Seite von 97aae463 (mit --gegen je Variante verglichen)
//   B  Parameterformen und Ausschlüsse (nur true / 1–7 schaltet, zweiter Lauf behält, false nimmt weg, Bedingungen, Vorgaben)
//   C  Stufe 2 = normales C: Vertrag, Prüfsumme, Informationen, Widerruf, Übersicht, Annahme-Texte byte-gleich; „Kosten leise“ ändert nur
//      Weg, Kästchen und den Schlüssel der Seite
//   D  Texte und Regeln: Werktage-Wortlaut, Fälligkeit (Freitagabend, Feiertag, Jahreswechsel, regional), Stufe 1, Eingang, Mails,
//      Aufgabe, Entwürfe, Chefbüro, Kundensicht je Stand, Einreichen prüfen, Annahme-Sperre, Ablauf und Link, verlorener Schalter
//   E  Wortwand aller neuen Kundentexte (Hausregeln, E-188, die Verbote aus dem Auftrag, Stufe 1 klingt nie verbindlich) — auch die
//      Bedienbeschriftungen der Seite (Etappe 2)
//   F  Quelltext- und Seiten-Wachen: Server, Routen, Läufe, Skript; die Seite gerendert je Stand (Stufe 1: Knopf „Zur Prüfung einreichen“,
//      kein Unterschriftsfeld, kein „sofort beginnen“, kein Knopf „zahlungspflichtig“, Kästchen unangehakt; eingereicht: Eingangsansicht,
//      alles fest; Stufe 2: normaler Abschluss mit KAPITAL_KNOPF; „Kosten leise“: Investition vor dem Vertrag), ruhige Seite nach der
//      Ablehnung, Chefbüro-Block (Wortlaut der Knöpfe, Routen), Rundgang
//   G  nur mit --lokal: der echte Weg gegen eine Prüfstand-Kopie und den lokalen Server — Anlegen über das Skript, Stufe 1, Eingangsmail
//      im Mailprotokoll, Aufgabe und Fälligkeit, Sperren, Ablauf und „gültig halten“, Erinnerung, Chefbüro „Freigeben“ (Entwurf scheitert
//      lokal → Text zum Kopieren), Stufe 2 bis zum Vertrag (Bestellung, Rechnung), „Ablehnen“ mit ruhiger Seite, Abbrüche des Skripts
//
//   sh 10_Nacharbeit/werkzeuge/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-kapital-e550.ts
//   … --gegen <ausgangsstand>   rechnet A2 zusätzlich im Ausgangsstand (z. B. ein git-archive von 97aae463 mit Verweis auf node_modules)
//                               und nennt jede abweichende Variante und jeden Teil
//   … --laut                    zeigt auch jede grüne Prüfung
//   Teil G (nur gegen 127.0.0.1, Netz nur zum lokalen Server):
//   sh 10_Nacharbeit/werkzeuge/pruef-mit-sperre.sh <arbeitskopie> DATABASE_URL='postgresql://fiaon@127.0.0.1:54329/<kopie>?sslmode=require' \
//     SESSION_SECRET=<wie der Server> PRUEF_BASIS=http://127.0.0.1:5550 PORT=5550 scripts/pruef-kapital-e550.ts --lokal
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync, existsSync, writeFileSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import os from "node:os";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";

for (const k of ["BREVO_API_KEY", "MAKE_WEBHOOK_URL", "OPENAI_API_KEY"]) if (process.env[k]) { console.error(`ABBRUCH: ${k} ist gesetzt.`); process.exit(3); }
const arg = (n: string): string | null => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : null; };
const SKRIPT = fileURLToPath(import.meta.url);
const WURZEL = path.resolve(path.dirname(SKRIPT), "..");
const sha = (x: unknown): string => createHash("sha256").update(typeof x === "string" ? x : JSON.stringify(x === undefined ? "__undefined__" : x)).digest("hex");
// Die Hausporträts tragen einen Stand in der Adresse (?v=…, E-645). Ein neues Foto ist keine Änderung an Vertrag oder Antwort und zählt nicht.
const ohneFotoStand = (x: unknown): string => (typeof x === "string" ? x : JSON.stringify(x === undefined ? "__undefined__" : x)).replace(/(\/portraits\/[\w-]+\.\w+)\?v=[\w.-]+/g, "$1");

// ═══ A2 — DIE VARIANTENRECHNUNG (E-550) ═══════════════════════════════════════════════════════════════════
// NIE ÄNDERN — die Grundlinie hängt an jedem Zeichen dieser Rechnung (Daten, Reihenfolge, Teile, Schlüssel). Gerechnet am 07.12.2026 auf dem
// Ausgangsstand (main 97aae463, vor E-550) mit genau dieser Rechnung, in einem eigenen Prozess mit fester Umgebung. Ändert sich der Wert,
// ändert sich ohne die neuen Schalter ein Text oder eine Antwort: Ursache suchen (… --gegen <ausgangsstand>), nie still die Zahl tauschen.
// E-590 (17.12.2026): neue Grundlinie — Ursache: die neue Fassung „E-590“ (ITIN als eigene Leistung). Mit --gegen main 50bffbd1
// (Grundlinie b25ec7fc…) weichen 2400 von 3840 Varianten ab, NUR nie unterschriebene Zeilen: offen 1824, abgelaufen 288, zurückgezogen
// ohne Prüfvermerk 288. Jede angenommene oder eingereichte Zeile ist byte-gleich — der unterschriebene Wortlaut bleibt.
// E-686 (31.12.2026): neue Grundlinie — der Stand der Foto-Adresse zählt nicht mehr (ohneFotoStand); sonst ist die Rechnung gleich. Mit
// --gegen main 67fa65c6 (alte Rechnung dort genau efd1bb08…) weichen 2976 von 3840 Varianten ab, Schritt für Schritt nachgerechnet:
//   E-594 und E-585 Nachtrag 8 (Hotline im Vertrag, neue Fassung): offen 1824, abgelaufen 288, zurückgezogen 288
//   E-597 (Text nach dem Einreichen): eingereicht 288, nur eingereichtAntwort · E-672 (Feld „stand“, hier null): offen 384, nur Kundensicht
//   E-680 (Text der Ablehnung in der Vorschau): eingereicht 288 und abgelehnt 288, nur liste
// Alle 864 angenommenen Zeilen sind byte-gleich; bei eingereichten und abgelehnten sind Vertrag und Prüfsumme gleich.
const A2_GRUNDLINIE = "3c05993a7780771c1f18b9f03421b8ff33dc87c75fdacbe0290bad936b8a40f9";
// E-685 (31.12.2026): der Vertrag für sich — Text, Prüfsummen, Übersicht, Annahme, Bestätigung, Schalter. Diese Zahl schützt den Wortlaut, den
// der Kunde unterschreibt; eine Änderung an Seite, Foto oder Büro-Liste lässt sie stehen. main c197ebe5 (E-585 Nachtrag 8) ergibt dieselbe Zahl.
const A2_VERTRAG_TEILE = ["parameterJson", "neuesAngebotJson", "datenJson", "wahlJson", "textHash", "sichtHash", "rumpf", "rumpfKurz", "rumpfVermerkMit", "rumpfVermerkOhne", "rumpfVermerk",
  "ziffern", "inhalt", "praeambel", "unterzeile", "ueb", "ueb10", "uebNull", "uebMit", "uebOhne", "annahme", "garantie", "bestaetigung", "schalterMit", "schalterOhne", "pflicht", "angabenFehlen", "sichtZurAkte"];
const A2_VERTRAG = "7bcdc6f46cc5ac80a6e7429adad55d775705874c4e0aff17c670d0d0d68547bd";
const A2_ANZAHL = 3840;
const A2_MARKE = "E550-A2:";
// Hier gibt es absichtlich keine Datenbank. Seit E-672 fragt jede Kundensicht nach dem gespeicherten Stand; der Treiber wartet nach jeder
// abgelehnten Verbindung länger (bis 20 s) und A2 stand über zehn Minuten still. PGBACKOFF=0: sofort abgelehnt, sofort weiter. Nur hier.
const OHNE_WARTEN = { PGBACKOFF: "0" };
const A2_UMGEBUNG: Record<string, string> = {
  HOME: process.env.HOME ?? "", PATH: process.env.PATH ?? "", TZ: "Europe/Berlin", CRONS: "aus", DOTENV_CONFIG_PATH: "/dev/null",
  SESSION_SECRET: "pruefstand", DATABASE_URL: "postgresql://pruef@127.0.0.1:9/keine", ...OHNE_WARTEN,
};
const A2_KUNDE_VOLL = {
  art: "privat", anrede: "Herr", vorname: "Max", nachname: "Mustermann", geburtsdatum: "1980-01-15", geburtsort: "Musterstadt", staatsangehoerigkeit: "deutsch",
  strasse: "Musterweg 1", plz: "12345", ort: "Musterstadt", land: "DE", email: "max.mustermann@beispiel.example", telefon: "",
  ausweise: [{ art: "reisepass", nummer: "C01X00T47", gueltigBis: "2033-01-01", behoerde: "Stadt Musterstadt" }],
};
const A2_KUNDE_DK_VOLL = { art: "privat", anrede: "Frau", vorname: "Erika", nachname: "Musterfrau", email: "erika.musterfrau@beispiel.example", geburtsdatum: "1985-03-04", geburtsort: "", staatsangehoerigkeit: "deutsch", strasse: "Musterweg 7", plz: "12345", ort: "Musterstadt", land: "DE", telefon: "", ausweise: [] };
const A2_KUNDE_DK_LEER = { art: "privat", anrede: "Frau", vorname: "Erika", nachname: "Musterfrau", email: "erika.musterfrau@beispiel.example" };
const A2_BUERGIN = { name: "Muster Partner LLC", bundesstaat: "Florida", anschrift: "1 Example Way, Miami, FL 33100, USA", registernummer: "L00000000000", vertreter: "Erika Muster", funktion: "Manager" };
const A2_ROH = [
  { buerginAktiv: false, buerginStandAm: "2026-11-30", unterlagen: [{ titel: "Reisepass", am: "2026-11-27" }] },
  { zahlungszielTage: 7, ddAbgeschlossen: false, unterlagen: [], buerginAktiv: true, buerginStandAm: "2026-12-01" },
  { staatenFassung: "E-465", bundesstaat: "Delaware", unterlagen: [{ titel: "Reisepass", am: "2026-11-27" }] },
];
const A2_BESTAND = {
  name: "MUSTER HOLDINGS LLC", bundesstaat: "Wyoming", registerNr: "2020-000000000", eingetragenAm: "2020-05-05", registerStatus: "Active", registerStand: "2026-11-10",
  daten: [{ label: "Registered Agent", wert: "Muster Agent LLC" }], gut: ["Gesellschaft im Register aktiv"], ordnung: ["Jahresmeldung 2025 nachholen"],
};
const A2_RAHMEN = { minUsd: 50_000, maxUsd: 250_000, schrittUsd: 5_000, gewaehltUsd: 150_000 };
// Offene Zeilen: sieben Formen, die im neuen Stand NICHT schalten dürfen (F4 nur ohne Angaben vom Kunden — pruefAnfrage braucht sie).
const A2_FORMEN: Record<string, unknown>[] = [
  {}, { kostenLeise: false, pruefAnfrage: false }, { kostenLeise: "ja", pruefAnfrage: "ja", antwortWerktage: 3 }, { kostenLeise: 1, pruefAnfrage: 1, antwortWerktage: "2" },
  { pruefAnfrage: true, antwortWerktage: 5 },
  { pruefVorbehalt: true }, { pruefVorbehalt: true, pruefAnfrage: true, antwortWerktage: 5, kostenLeise: false },
];
const A2_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15";
const A2_KONTEXT = { ip: "198.51.100.7", userAgent: A2_UA, leitung: false };
const A2_UNTERSCHRIFT = { art: "getippt", name: "Max Mustermann", am: "2026-12-05T13:05:00.000Z", ip: "203.0.113.7" };
const A2_JETZT = Date.parse("2026-12-07T10:00:00.000Z");

interface A2Variante { key: string; sha: string; teile?: Record<string, string> }
interface A2Erg { baum: string; gesamt: string; vertrag: string; anzahl: number; varianten: A2Variante[]; wirft?: Record<string, number> }
/** Alle Varianten ohne die neuen Schalter in einem Baum — nur Module dieses Baums (cwd = Baum, damit tsx „@shared“ dort auflöst). */
async function a2Varianten(baum: string, mitTeilen: boolean): Promise<A2Erg> {
  const C: any = await import(path.join(baum, "shared/fiaon-global-angebot-kapital-c.ts"));
  const KS: any = await import(path.join(baum, "server/lib/fiaon-global-angebot-kapital-c.ts"));
  const KERN: any = await import(path.join(baum, "server/lib/fiaon-global-angebot.ts"));
  const fang = async (f: () => unknown) => { try { return await f(); } catch (e) { return { WIRFT: e instanceof Error ? e.message : String(e) }; } };
  type Variante = { key: string; teile: () => Promise<Record<string, unknown>> };
  const varianten: Variante[] = [];
  const kundeVon = (art: string) => (art === "voll" ? A2_KUNDE_VOLL : art === "dk-voll" ? A2_KUNDE_DK_VOLL : A2_KUNDE_DK_LEER);
  for (let ri = 0; ri < A2_ROH.length; ri++) for (const ft of [false, true]) for (const kundeArt of ["voll", "dk-voll", "dk-leer"]) for (const bestand of [false, true])
    for (const rahmen of [false, true]) for (const ziel of [0, 7]) for (const dd of [true, false]) {
      const dk = kundeArt !== "voll";
      const kunde = kundeVon(kundeArt);
      const basis = { ...C.KAPITAL_C_VORGABEN, ...A2_ROH[ri], fastTrackWahl: ft, datenVomKunden: dk, zahlungszielTage: ziel, ddAbgeschlossen: dd, unterschriftFrei: true,
        ...(bestand ? { bestand: A2_BESTAND } : {}), ...(rahmen ? { rahmenWahl: A2_RAHMEN } : {}) };
      for (let fi = 0; fi < A2_FORMEN.length; fi++) {
        if (fi === 4 && dk) continue;
        const form = A2_FORMEN[fi];
        const key = `offen|roh${ri}|ft${+ft}|${kundeArt}|best${+bestand}|rahmen${+rahmen}|ziel${ziel}|dd${+dd}|form${fi}`;
        varianten.push({ key, teile: async () => {
          const roh = { ...basis, ...form };
          const zeile = { id: 7, angebot_ref: "FIAON-IA-CMUSTER", fassung: C.KAPITAL_C_FASSUNG, status: "offen", kunde, parameter: roh, buergin: A2_BUERGIN, gueltig_bis: "2099-12-31",
            created_at: "2026-12-01T10:00:00.000Z", updated_at_txt: "2026-12-01 10:00:00+00", schalter: null, erstellt_von: "Prüfstand", verlauf: [{ am: "2026-12-01T10:00:00.000Z", wer: "Prüfstand", was: "angelegt" }] };
          const d = KS.kapitalCDatenAus(zeile);
          const par = d.parameter;
          const wahlMit = { llc: { wunsch: "MUSTER VENTURES", alternative1: "B VENTURES", alternative2: "" }, laufzeitJahre: 10, sofortBeginn: true, ...(par.fastTrackWahl ? { fastTrack: true } : {}) };
          const wahlOhne = { ...wahlMit, ...(par.fastTrackWahl ? { fastTrack: false } : {}) };
          const vermerk = (w: any) => ({ am: new Date("2026-12-05T13:05:00Z"), ip: "203.0.113.7", userAgent: "x", hash: "abc", wahl: w, unterschrift: A2_UNTERSCHRIFT });
          const plan = C.kapitalCPlan(par, 10);
          const annahmeBody = (extra: Record<string, unknown>) => ({ laufzeitJahre: 10, llc: { wunsch: "MUSTER VENTURES", alternative1: "", alternative2: "" }, gelesen: true, sofortBeginn: true, ...(par.fastTrackWahl ? { fastTrack: true } : {}), unterschrift: { art: "getippt", name: `${d.kunde.vorname} ${d.kunde.nachname}` }, textHash: KS.kapitalCSichtHash(d), ...extra });
          const alt = { ...zeile, gueltig_bis: "2026-11-20" };
          return {
            parameterJson: JSON.stringify(C.kapitalCParameterAus(roh)),
            neuesAngebotJson: await fang(() => JSON.stringify(C.kapitalCNeuesAngebotParameter(roh))),
            datenJson: JSON.stringify(d),
            textHash: KS.kapitalCTextHash(d), sichtHash: KS.kapitalCSichtHash(d),
            rumpf: C.kapitalCRumpfHtml(d, null), rumpfKurz: C.kapitalCRumpfHtml(d, null, { ausweiseGekuerzt: true }),
            rumpfVermerkMit: C.kapitalCRumpfHtml(d, vermerk(wahlMit)), rumpfVermerkOhne: C.kapitalCRumpfHtml(d, vermerk(wahlOhne)),
            ziffern: C.kapitalCZiffern(d), inhalt: C.kapitalCVertragInhalt(d), praeambel: C.kapitalCPraeambel(d), unterzeile: C.kapitalCVertragUnterzeile(d),
            seite: C.kapitalCSeite(d), seiteToken: C.kapitalCSeite(d, "TOKEN"),
            ueb10: C.kapitalCBestellUebersicht(d, 10), uebNull: C.kapitalCBestellUebersicht(d, null), uebMit: C.kapitalCBestellUebersicht(d, 10, true), uebOhne: C.kapitalCBestellUebersicht(d, 10, false),
            annahme: C.kapitalCAnnahmeTexte(d), garantie: C.kapitalCGarantie(par),
            bestaetigung: [false, true].flatMap((fehlt) => [wahlMit, wahlOhne].map((w) => C.kapitalCBestaetigungAbsaetze(d, { wahl: w, angenommen: "05.12.2026 um 14:05 Uhr", llc: "MUSTER VENTURES LLC", reisepassFehlt: fehlt }))),
            schalterMit: KS.kapitalCSchalterBeiAnnahme(d, wahlMit, plan, A2_UNTERSCHRIFT), schalterOhne: KS.kapitalCSchalterBeiAnnahme(d, wahlOhne, plan, A2_UNTERSCHRIFT),
            pflicht: C.kapitalCPflichtFehlen(d), angabenFehlen: C.kapitalCAngabenFehlen(d),
            kundensicht: await fang(async () => (await KS.kapitalCKundenSicht("TOKEN", zeile)).body),
            kundensichtLeitung: await fang(async () => (await KS.kapitalCKundenSicht("TOKEN", zeile, { leitung: true })).body),
            liste: await fang(() => KS.kapitalCListenEintrag(zeile, { heute: "2026-12-07", aufrufe: null, teile: [] })),
            annehmenOhneLaufzeit: await fang(async () => (await KS.kapitalCAnnehmen(zeile, { ...annahmeBody({}), laufzeitJahre: 99 }, A2_KONTEXT, { zuViel: () => false }))),
            annehmenAltHash: await fang(async () => (await KS.kapitalCAnnehmen(zeile, annahmeBody({ textHash: "falsch" }), A2_KONTEXT, { zuViel: () => false }))),
            status: [KERN.angebotStatusAus(zeile, "2026-12-07"), KERN.angebotStatusAus(alt, "2026-12-07"), KERN.angebotLinkAbgelaufen(zeile, A2_JETZT), KERN.angebotLinkAbgelaufen(alt, A2_JETZT)],
            schluss: KS.kapitalCSchlussMeldung(zeile),
            startAufgabe: C.kapitalCStartAufgabe({ angebotRef: "R", name: "Max Mustermann", parameter: par, bezahltAm: "2026-12-08", zweck: "FIAON-X", frist: { beginn: "2026-12-08", ende: "2027-02-02" }, llc: "MUSTER LLC", laufzeitJahre: 10, bestaetigung: { da: true, grund: null } }),
          };
        } });
      }
      // Eingefrorene Zeilen — nur mit dd aus ROH (weniger Varianten); Formen F0 und F2, „auf altem Server angenommen“ (F5) nur angenommen.
      if (!dd) continue;
      for (const art of ["angenommen-e512", "angenommen-alt", "zurueckgezogen", "abgelaufen", "eingereicht-e540", "abgelehnt-e540"]) for (const fi of [0, 2, 5]) {
        if (fi === 5 && !art.startsWith("angenommen")) continue;
        const form = A2_FORMEN[fi];
        const key = `${art}|roh${ri}|ft${+ft}|${kundeArt}|best${+bestand}|rahmen${+rahmen}|ziel${ziel}|form${fi}`;
        varianten.push({ key, teile: async () => {
          const roh = { ...basis, ...form, ...(art.endsWith("e540") ? { pruefVorbehalt: true } : {}) };
          const angenommen = art.startsWith("angenommen");
          const mitVermerk = angenommen || art === "zurueckgezogen" || art.endsWith("e540");
          const pruefung = art === "eingereicht-e540" ? { fassung: "E-540", eingereichtAm: "2026-12-05T13:05:00.000Z", bindungBis: "2026-12-12" }
            : art === "abgelehnt-e540" ? { fassung: "E-540", eingereichtAm: "2026-12-05T13:05:00.000Z", bindungBis: "2026-12-12", ergebnis: "abgelehnt", am: "2026-12-06T09:00:00.000Z", von: "Prüfstand", grund: "Muster", mitteilen: false } : null;
          const schalter = mitVermerk
            ? { llc: { wunsch: "MUSTER VENTURES LLC", alternative1: "B LLC", alternative2: "" }, laufzeitJahre: 10, sofortBeginn: true, ...(ft && !bestand ? { fastTrack: false } : {}), unterschrift: { art: "getippt", name: "Muster", am: "2026-12-05T13:05:00.000Z" }, ...(art === "angenommen-e512" || pruefung ? { tempoFassung: "E-512" } : {}), ...(pruefung ? { pruefung } : {}) }
            : null;
          const status = angenommen ? "angenommen" : art === "zurueckgezogen" || art === "abgelehnt-e540" ? "zurueckgezogen" : art === "eingereicht-e540" ? "eingereicht" : "offen";
          const zeile = {
            id: 9, angebot_ref: "FIAON-IA-CMUSTR3", fassung: "IA-KAPITAL-2026-10-27-C", status,
            angenommen_am: angenommen ? "2026-12-05T13:05:00.000Z" : null, text_hash: mitVermerk ? "abc" : null, ip: mitVermerk ? "203.0.113.7" : null,
            kunde, parameter: roh, buergin: A2_BUERGIN, gueltig_bis: art === "abgelaufen" ? "2026-11-20" : "2099-12-31", frist_beginn: angenommen ? "2026-12-07" : null, frist_ende: angenommen ? "2027-02-01" : null,
            created_at: "2026-11-28T10:00:00.000Z", updated_at_txt: "x", schalter, auftrag_ref: null,
            zurueckgezogen_am: status === "zurueckgezogen" ? "2026-12-06T09:00:00.000Z" : null, zurueckgezogen_grund: status === "zurueckgezogen" ? "Muster" : null,
            verlauf: [{ am: "2026-12-05T13:10:00.000Z", wer: "System", was: "Muster" }],
          };
          const d = KS.kapitalCDatenAus(zeile); const w = KS.kapitalCWahlAus(zeile); const par = d.parameter;
          const vermerk = w ? { am: new Date(zeile.angenommen_am ?? "2026-12-05T13:05:00.000Z"), ip: "203.0.113.7", userAgent: "x", hash: "abc", wahl: w, unterschrift: w.unterschrift ?? A2_UNTERSCHRIFT } : null;
          return {
            datenJson: JSON.stringify(d), wahlJson: JSON.stringify(w),
            textHash: KS.kapitalCTextHash(d), rumpf: C.kapitalCRumpfHtml(d, null), rumpfVermerk: vermerk ? C.kapitalCRumpfHtml(d, vermerk) : null,
            seite: C.kapitalCSeite(d), ueb: C.kapitalCBestellUebersicht(d, 10), annahme: C.kapitalCAnnahmeTexte(d), garantie: C.kapitalCGarantie(par),
            bestaetigung: [false, true].map((fehlt) => C.kapitalCBestaetigungAbsaetze(d, { wahl: w, angenommen: "05.12.2026 um 14:05 Uhr", llc: "MUSTER VENTURES LLC", reisepassFehlt: fehlt })),
            liste: await fang(() => KS.kapitalCListenEintrag(zeile, { heute: "2026-12-07", aufrufe: null, teile: [] })),
            angenommenAntwort: angenommen ? await fang(async () => KS.kapitalCAngenommenAntwort(zeile)) : null,
            eingereichtAntwort: art === "eingereicht-e540" ? await fang(async () => KS.kapitalCEingereichtAntwort(zeile)) : null,
            sichtZurAkte: angenommen ? await fang(async () => KS.kapitalCSichtZurAkte(zeile)) : null,
            status: [KERN.angebotStatusAus(zeile, "2026-12-07"), KERN.angebotLinkAbgelaufen(zeile, A2_JETZT)],
            schluss: KS.kapitalCSchlussMeldung(zeile),
          };
        } });
      }
    }
  const aus: A2Variante[] = [];
  const vertrag: string[] = [];
  // Nicht in der Grundlinie: wie oft ein Teil warf (ein Teil, der in beiden Bäumen gleich wirft, prüfte sonst nichts).
  const wirft: Record<string, number> = {};
  for (const v of varianten) {
    const t = await v.teile();
    const teileSha: Record<string, string> = {};
    for (const [k, x] of Object.entries(t)) {
      teileSha[k] = sha(ohneFotoStand(x));
      if (x && typeof x === "object" && "WIRFT" in (x as object) && !String((x as any).WIRFT).startsWith("Laufzeit")) wirft[k] = (wirft[k] ?? 0) + 1;
    }
    aus.push({ key: v.key, sha: sha(teileSha), ...(mitTeilen ? { teile: teileSha } : {}) });
    vertrag.push(`${v.key}=${sha(A2_VERTRAG_TEILE.filter((k) => k in teileSha).map((k) => `${k}:${teileSha[k]}`).join("|"))}`);
  }
  return { baum, gesamt: sha(aus.map((v) => `${v.key}=${v.sha}`).join("\n")), vertrag: sha(vertrag.join("\n")), anzahl: aus.length, varianten: aus, wirft };
}
/** A2 in einem eigenen Prozess — cwd = Baum (tsx löst „@shared“ über das tsconfig im cwd auf), feste Umgebung. */
function a2Rechnen(baum: string, mitTeilen: boolean): A2Erg {
  const tsx = path.join(baum, "node_modules/.bin/tsx");
  if (!existsSync(tsx)) throw new Error(`${baum}: node_modules/.bin/tsx fehlt`);
  const r = spawnSync(tsx, [SKRIPT, "--a2-kind", baum, ...(mitTeilen ? ["--a2-teile"] : [])], { cwd: baum, env: A2_UMGEBUNG, encoding: "utf8", maxBuffer: 512 * 1024 * 1024 });
  const zeile = String(r.stdout ?? "").split("\n").reverse().find((z) => z.startsWith(A2_MARKE));
  if (r.status !== 0 || !zeile) throw new Error(`A2 in ${baum}: Exit ${r.status} — ${String(r.stderr ?? "").slice(-1500)}`);
  return JSON.parse(zeile.slice(A2_MARKE.length)) as A2Erg;
}
const A2_KIND = arg("--a2-kind");
if (A2_KIND) {
  globalThis.fetch = (async () => { throw new Error("Prüfstand: kein Netz"); }) as typeof fetch;
  const erg = await a2Varianten(A2_KIND, process.argv.includes("--a2-teile"));
  await new Promise<void>((fertig) => { process.stdout.write(`\n${A2_MARKE}${JSON.stringify(erg)}\n`, () => fertig()); });
  process.exit(0);
}

// ═══ DIE SEITE OHNE BROWSER (Etappe 2) ════════════════════════════════════════════════════════════════════════
// esbuild (aus node_modules des Baums) bündelt die Angebotsseite mit React; renderToStaticMarkup rendert sie ohne Browser — ohne CSS und ohne
// Effekte, also genau die Startwerte, die der Kunde vor der ersten Bewegung sieht. Geladen über eine data:-Adresse (keine Datei im Baum).
type SeiteModul = { rendern: (sicht: unknown, token?: string) => string; schluss: (s: unknown) => string };
async function seiteBuendeln(baum: string): Promise<SeiteModul> {
  const { build } = await import(path.join(baum, "node_modules/esbuild/lib/main.js"));
  const eintrag = [
    'import { renderToStaticMarkup } from "react-dom/server.browser";',
    'import { createElement } from "react";',
    'import * as M from "./client/src/pages/business-angebot-kapital-c.tsx";',
    'export const rendern = (sicht, token = "TOKEN") => renderToStaticMarkup(createElement(M.default, { sicht, token, onAngenommen: () => {}, onNeuLaden: () => {} }));',
    'export const schluss = (s) => (M.KapitalCSchluss ? renderToStaticMarkup(createElement(M.KapitalCSchluss, { s })) : "");',
  ].join("\n");
  const r = await build({
    stdin: { contents: eintrag, resolveDir: baum, loader: "tsx", sourcefile: "e550-seite.tsx" }, bundle: true, platform: "node", format: "esm", write: false,
    loader: { ".css": "empty", ".png": "empty", ".jpg": "empty", ".webp": "empty", ".svg": "empty" }, jsx: "automatic", logLevel: "error",
    define: { "import.meta.env": "{}", "process.env.NODE_ENV": '"production"' },
  });
  return (await import(`data:text/javascript;base64,${Buffer.from(r.outputFiles[0].text).toString("base64")}`)) as SeiteModul;
}

// ═══ A4 — DIE SEITE OHNE DIE NEUEN SCHALTER (Etappe 2) ══════════════════════════════════════════════════════════
// NIE ÄNDERN — gerechnet am 07.12.2026 mit der Seite des Ausgangsstands (97aae463, client/src/pages/business-angebot-kapital-c.tsx) und
// genau diesen Kundensichten (vom Server dieses Baums — A2 belegt, dass sie ohne die Schalter byte-gleich zum Ausgangsstand sind).
// E-584 (17.12.2026): neue Grundlinie — einzige Änderung gegenüber 97aae463 (30c08e25…): In der Vorschau der Leitung ist der Regler
// beweglich und zeigt den Hinweis „gespeichert wird nichts“ (Justin: „warum kann ich beim Kapitalregler nicht schieben?“). Geprüft am
// 17.12.: mit dem alten Regler ergibt dieselbe Rechnung wieder 30c08e25… (196 grün).
// E-686 (31.12.2026): neue Grundlinie, ohne den Stand der Foto-Adresse. Die alte Zahl galt bis main 50bffbd1; seitdem änderten nur Wortlaute
// der Fassungen die Seite: E-590 (ITIN bei Bedarf, Vertragsstand), E-594 und E-585 Nachtrag 8 (Hotline). Sonst kein Zeichen.
const A4_GRUNDLINIE = "e487f43f8b22095af103097397e4cc3e993f0cb81a1da1a20bab62ea5a41ca21";
const A4_ANZAHL = 96;
async function a4Sichten(KS: any, C: any): Promise<{ key: string; sicht: unknown }[]> {
  const aus: { key: string; sicht: unknown }[] = [];
  for (const ft of [false, true]) for (const kundeArt of ["voll", "dk-voll", "dk-leer"]) for (const bestand of [false, true]) for (const rahmen of [false, true])
    for (const pv of [false, true]) for (const leitung of [false, true]) {
      const kunde = kundeArt === "voll" ? A2_KUNDE_VOLL : kundeArt === "dk-voll" ? A2_KUNDE_DK_VOLL : A2_KUNDE_DK_LEER;
      const parameter = { ...C.KAPITAL_C_VORGABEN, ...A2_ROH[2], fastTrackWahl: ft, datenVomKunden: kundeArt !== "voll", unterschriftFrei: true,
        ...(bestand ? { bestand: A2_BESTAND } : {}), ...(rahmen ? { rahmenWahl: A2_RAHMEN } : {}), ...(pv ? { pruefVorbehalt: true } : {}) };
      const z = { id: 7, angebot_ref: "FIAON-IA-CMUSTER", fassung: C.KAPITAL_C_FASSUNG, status: "offen", kunde, parameter, buergin: A2_BUERGIN, gueltig_bis: "2099-12-31",
        created_at: "2026-12-01T10:00:00.000Z", updated_at_txt: "x", schalter: null, erstellt_von: "Prüfstand", verlauf: [] };
      aus.push({ key: `ft${+ft}|${kundeArt}|best${+bestand}|rahmen${+rahmen}|pv${+pv}|leitung${+leitung}`, sicht: { ...(await KS.kapitalCKundenSicht("TOKEN", z, { leitung })).body, stand: null } }); // ohne gespeicherten Stand, auch mit Datenbank (--lokal)
    }
  return aus;
}

// ═══ KOPF UND WACHEN ═══════════════════════════════════════════════════════════════════════════════════════
const LOKAL = process.argv.includes("--lokal");
const GEGEN = arg("--gegen");
const LAUT = process.argv.includes("--laut");
// --lokal fährt Teil G gegen eine Prüfstand-Kopie auf 127.0.0.1 — nie gegen eine fremde Datenbank, Netz nur zum lokalen Server (wie E-540).
const PRUEF_BASIS = process.env.PRUEF_BASIS ?? "http://127.0.0.1:5550";
if (LOKAL) {
  let host = ""; try { host = new URL(String(process.env.DATABASE_URL)).hostname; } catch { /* unten */ }
  if (!["127.0.0.1", "localhost"].includes(host)) { console.error("ABBRUCH: --lokal läuft nur gegen eine Datenbank auf 127.0.0.1/localhost."); process.exit(2); }
  if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(PRUEF_BASIS)) { console.error("ABBRUCH: PRUEF_BASIS muss http://127.0.0.1:<port> sein."); process.exit(2); }
  const echt = globalThis.fetch;
  globalThis.fetch = (async (u: any, i?: any) => {
    if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+\//.test(String(u?.url ?? u))) throw new Error("Prüfstand: Netz nur zu 127.0.0.1");
    return echt(u, i);
  }) as typeof fetch;
  // Die Bestellzeile entsteht über einen Rückruf an den eigenen Server (http://127.0.0.1:$PORT) — ohne PORT der des lokalen Servers.
  if (!process.env.PORT) process.env.PORT = new URL(PRUEF_BASIS).port;
} else {
  process.env.DATABASE_URL = "postgres://pruefstand:ohne@127.0.0.1:1/keine-datenbank"; Object.assign(process.env, OHNE_WARTEN);
  globalThis.fetch = (async () => { throw new Error("Prüfstand: kein Netz"); }) as typeof fetch;
}

let gut = 0; const rot: string[] = [];
let teil = "Kopf"; const jeTeil = new Map<string, { gut: number; rot: number }>();
function ok(bed: unknown, text: string, fund: unknown = ""): void {
  const z = jeTeil.get(teil) ?? { gut: 0, rot: 0 }; jeTeil.set(teil, z);
  if (bed) { gut++; z.gut++; if (LAUT) console.log(`  grün  ${text}`); return; }
  z.rot++; rot.push(`${teil} · ${text}`);
  console.log(`  ROT   ${text}${fund !== "" ? `  →  ${typeof fund === "string" ? fund.slice(0, 900) : String(JSON.stringify(fund)).slice(0, 900)}` : ""}`);
}
const abschnitt = (kurz: string, t: string) => { teil = kurz; console.log(`\n── ${t} ${"─".repeat(Math.max(0, 72 - t.length))}`); };

const C = await import("../shared/fiaon-global-angebot-kapital-c");
const CA = await import("../shared/fiaon-global-angebot-kapital-c-anfrage");
const KS = await import("../server/lib/fiaon-global-angebot-kapital-c");
const KERN = await import("../server/lib/fiaon-global-angebot");
const W = await import("../shared/fiaon-global-wortregeln");
const { KAPITAL_KNOPF, kapitalTag } = await import("../shared/fiaon-global-angebot-kapital");
const A = CA.KAPITAL_C_ANFRAGE;

// ── Musterdaten für B–F (getrennt von A2: die Grundlinie dort hängt an ihren eigenen Daten) ─────────────────
const KUNDE_VOLL = A2_KUNDE_VOLL; const KUNDE_DK = A2_KUNDE_DK_VOLL; const KUNDE_DK_LEER = A2_KUNDE_DK_LEER; const BUERGIN = A2_BUERGIN; const BESTAND = A2_BESTAND;
const RAHMEN = A2_RAHMEN;
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_6) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Safari/605.1.15";
const KONTEXT = { ip: "198.51.100.7", userAgent: UA, leitung: false };
const E550_BASIS = { ...C.KAPITAL_C_VORGABEN, staatenFassung: "E-465", bundesstaat: "Delaware", tempoFassung: "E-512", fastTrackWahl: true, datenVomKunden: true, unterschriftFrei: false, rahmenWahl: RAHMEN, buerginAktiv: true, buerginStandAm: "2026-12-01" };
const zeile = (parameter: unknown, extra: Record<string, unknown> = {}) => ({
  id: 21, angebot_ref: "FIAON-IA-CMUSTE5", fassung: C.KAPITAL_C_FASSUNG, status: "offen", kunde: KUNDE_DK, parameter, buergin: BUERGIN, gueltig_bis: "2026-12-20",
  created_at: "2026-12-01T10:00:00.000Z", updated_at_txt: "x", schalter: null, erstellt_von: "Prüfstand", verlauf: [], ...extra,
}) as any;
/** Eine eingereichte Anfrage (Montag 07.12.2026, 10:00 Berlin) — wie kapitalCAnfrageNeu sie schreibt. */
const anfrageMuster = (par: any, extra: Record<string, unknown> = {}) => ({
  ...CA.kapitalCAnfrageNeu({ d: { parameter: par }, wahl: { laufzeitJahre: 12, llc: { wunsch: "MUSTER VENTURES LLC", alternative1: "ALPHA MUSTER LLC", alternative2: "" }, ...(par.fastTrackWahl ? { fastTrack: false } : {}) }, rahmenUsd: par.rahmenWahl ? par.rahmenWahl.gewaehltUsd : null, am: "2026-12-07T09:00:00.000Z", ip: "198.51.100.7", userAgent: UA, gueltigBis: "2026-12-20" }),
  ...extra,
});
const flach = (s: unknown) => String(s ?? "").replace(/\s+/g, " ");
const saetze = (t: string) => flach(t).split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ„])/).map((s) => s.trim()).filter(Boolean);
function sammle(wert: unknown, aus: string[] = []): string[] {
  if (typeof wert === "string") { if (wert.trim()) aus.push(wert); }
  else if (typeof wert === "function") {
    const probe = { anrede: "Sehr geehrte Frau Musterfrau", eingegangen: "07.12.2026 um 10:00 Uhr", satz: "innerhalb von ein bis drei Werktagen", offenBis: "15. Dezember 2026", link: "https://fiaon.com/business/angebot/x" };
    for (const args of [[probe], ["innerhalb von ein bis drei Werktagen"], ["Frau Musterfrau"], ["150.000 US-$"], ["FIAON-IA-CMUSTE5"]]) {
      try { sammle((wert as (...a: unknown[]) => unknown)(...args), aus); } catch { /* nicht mit diesen Werten */ }
    }
  }
  else if (Array.isArray(wert)) wert.forEach((x) => sammle(x, aus));
  else if (wert && typeof wert === "object") Object.values(wert).forEach((x) => sammle(x, aus));
  return aus;
}
/** Wortwand (Hausregeln + E-188): „Garantie“ nur als Hauptwort der Geld-zurück-Garantie — wie die anderen Prüfstände der Fassung C. */
function wandFunde(texte: Iterable<string>): string[] {
  const gebunden = (s: string) => /Geld-zurück-Garantie|Garantiefrist|Garantiefall/.test(s) && !/\bgarantier/i.test(s);
  const funde: string[] = [];
  for (const t of texte) for (const satz of saetze(t)) for (const f of W.globalWortPruefen(satz, ["aufgabe_an_betreuer"])) {
    if (/garant/i.test(f.treffer) && gebunden(satz)) continue;
    funde.push(`„${satz.slice(0, 110)}“ → ${f.hinweis}`);
  }
  return funde;
}

console.log(`E-550 Kosten leise · Prüfung vor dem Auftrag · Baum ${WURZEL}${LOKAL ? " · --lokal" : ""}${GEGEN ? ` · --gegen ${GEGEN}` : ""}`);

// ═══ A RÜCKWÄRTS ═══════════════════════════════════════════════════════════════════════════════════════════
abschnitt("A", "A Rückwärts — ohne die neuen Schalter byte-gleich zum Ausgangsstand (main 97aae463)");
{
  const leer = JSON.stringify(C.kapitalCParameterAus({}));
  const vorgabe = JSON.stringify(C.kapitalCParameterAus({ ...C.KAPITAL_C_VORGABEN }));
  const formen: [string, Record<string, unknown>][] = [
    ["{}", {}], ["false", { kostenLeise: false, pruefAnfrage: false }], ["„ja“", { kostenLeise: "ja", pruefAnfrage: "ja" }], ["1", { kostenLeise: 1, pruefAnfrage: 1 }],
    ["antwortWerktage ohne pruefAnfrage", { antwortWerktage: 3 }], ["pruefAnfrage ohne datenVomKunden", { pruefAnfrage: true, antwortWerktage: 2 }],
  ];
  for (const [name, form] of formen) {
    const p = C.kapitalCParameterAus(form as any); const pv = C.kapitalCParameterAus({ ...C.KAPITAL_C_VORGABEN, ...form } as any);
    ok(!("kostenLeise" in p) && !("pruefAnfrage" in p) && !("antwortWerktage" in p) && JSON.stringify(p) === leer && JSON.stringify(pv) === vorgabe, `A1 Parameterform ${name}: kein neuer Schlüssel, JSON gleich`);
  }
  const mitPv = C.kapitalCParameterAus({ datenVomKunden: true, pruefVorbehalt: true, pruefAnfrage: true, antwortWerktage: 4 } as any);
  ok(mitPv.pruefVorbehalt === true && !("pruefAnfrage" in mitPv) && !("antwortWerktage" in mitPv) && JSON.stringify(mitPv) === JSON.stringify(C.kapitalCParameterAus({ datenVomKunden: true, pruefVorbehalt: true } as any)), "A1 mit Prüfvorbehalt: pruefAnfrage fehlt, JSON wie nur mit Prüfvorbehalt");
  const t0 = Date.now();
  let neu: A2Erg | null = null;
  try { neu = a2Rechnen(WURZEL, !!GEGEN); } catch (e) { ok(false, "A2 Variantenrechnung lief durch", e instanceof Error ? e.message : String(e)); }
  if (neu) {
    console.log(`  A2 ${neu.anzahl} Varianten in ${Math.round((Date.now() - t0) / 1000)} s · Gesamt-SHA-256 ${neu.gesamt}`);
    ok(neu.anzahl === A2_ANZAHL, `A2 ${A2_ANZAHL} Varianten gerechnet`, neu.anzahl);
    ok(Object.keys(neu.wirft ?? {}).length === 0, "A2 kein Teil wirft (Kundensicht, Liste, Annahme-Fehlerwege, Antworten rechnen wirklich)", neu.wirft);
    ok(neu.vertrag === A2_VERTRAG, "A2 Vertrag: Wortlaut, Prüfsummen, Übersicht, Annahme, Bestätigung und Schalter = Grundlinie (E-685)", `${neu.vertrag} — Ursache suchen: … --gegen <ausgangsstand>`);
    ok(neu.gesamt === A2_GRUNDLINIE, "A2 Gesamt-SHA-256 = Grundlinie des Ausgangsstands (Vertrag, Prüfsumme, Seite, Übersicht, Annahme, Bestätigung, Schalter, Kundensicht, Liste, Annahme-Fehlerwege, Status und Link, Schlussmeldung, Antworten)",
      `${neu.gesamt} — Ursache suchen: … --gegen <ausgangsstand>`);
    // Je Grundvariante und Gruppe (ohne / mit Prüfvorbehalt) müssen alle Formen gleich sein — keine schaltet.
    const jeBasis = new Map<string, Set<string>>();
    for (const v of neu.varianten) {
      const m = v.key.match(/\|form(\d+)$/); const fi = m ? Number(m[1]) : 0;
      const gruppe = fi >= 5 ? "pv" : "ohne";
      const b = `${v.key.replace(/\|form\d+$/, "")}|${gruppe}`;
      const s = jeBasis.get(b) ?? new Set<string>(); s.add(v.sha); jeBasis.set(b, s);
    }
    const ungleich = [...jeBasis].filter(([, s]) => s.size !== 1).map(([b]) => b);
    ok(ungleich.length === 0, `A2 alle Formen je Grundvariante gleich (${jeBasis.size} Gruppen)`, ungleich.slice(0, 5));
    if (GEGEN) {
      try {
        const alt = a2Rechnen(path.resolve(GEGEN), true);
        console.log(`  A2 --gegen ${alt.anzahl} Varianten · Gesamt-SHA-256 ${alt.gesamt}`);
        ok(alt.gesamt === neu.gesamt, "A2 --gegen: Ausgangsstand und dieser Baum gleich", alt.gesamt);
        const altMap = new Map(alt.varianten.map((v) => [v.key, v]));
        let n = 0;
        for (const v of neu.varianten) {
          const a = altMap.get(v.key);
          if (a && a.sha === v.sha) continue;
          if (n++ < 12) console.log(`    abweichend: ${v.key} · Teile ${a?.teile && v.teile ? Object.keys(v.teile).filter((k) => v.teile![k] !== a.teile![k]).join(", ") : "—"}`);
        }
        ok(n === 0, "A2 --gegen: keine Variante weicht ab", n);
      } catch (e) { ok(false, "A2 --gegen lief durch", e instanceof Error ? e.message : String(e)); }
    }
  }
  console.log("  A3 Hinweis: pruef-kapital-fassung-c.ts (10a/12a) und pruef-kapital-pruefvorbehalt.ts (A2, C8, F8) laufen getrennt und bleiben unverändert grün.");
  // A4 — die SEITE (Etappe 2) ohne die neuen Schlüssel: dieselben Kundensichten, ohne Browser gerendert, byte-gleich zur Seite von 97aae463
  try {
    const t4 = Date.now();
    const sichten = await a4Sichten(KS, C);
    const neuSeite = await seiteBuendeln(WURZEL);
    const neuHtml = sichten.map((x) => ({ key: x.key, html: ohneFotoStand(neuSeite.rendern(x.sicht)) }));
    const gesamt4 = sha(neuHtml.map((x) => `${x.key}=${sha(x.html)}`).join("\n"));
    console.log(`  A4 ${neuHtml.length} Seiten in ${Math.round((Date.now() - t4) / 1000)} s · Gesamt-SHA-256 ${gesamt4}`);
    ok(neuHtml.length === A4_ANZAHL && neuHtml.every((x) => x.html.length > 20_000 && x.html.includes('data-fiaon="angebot-kapital-c"')), `A4 ${A4_ANZAHL} Seiten gerendert (jede mit Hero, Rechner, Vertrag und Auftrag)`, neuHtml.length);
    ok(!neuHtml.some((x) => /kapital-c-pruefung|kapital-c-einreichen|gkc-band|kapital-c-ft-kaestchen|gkc-rahmen-werte-eins|kapital-c-rahmen-fest/.test(x.html)), "A4 ohne die Schalter erscheint kein Teil von E-550 (Bereich, Knopf, Kopf-Hinweis, Kästchen, Regler)");
    ok(gesamt4 === A4_GRUNDLINIE, "A4 Gesamt-SHA-256 der Seite = Grundlinie der Seite von 97aae463 (normal, Angaben, Fast-Track-Karten, Regler, Bestand, Prüfvorbehalt, Vorschau der Leitung)",
      `${gesamt4} — Ursache suchen: … --gegen <ausgangsstand>`);
    if (GEGEN) {
      const altSeite = await seiteBuendeln(path.resolve(GEGEN));
      const abw = neuHtml.filter((x, i) => ohneFotoStand(altSeite.rendern(sichten[i].sicht)) !== x.html).map((x) => x.key);
      const altGesamt = sha(sichten.map((x) => `${x.key}=${sha(ohneFotoStand(altSeite.rendern(x.sicht)))}`).join("\n"));
      console.log(`  A4 --gegen Gesamt-SHA-256 der Seite im Ausgangsstand ${altGesamt}`);
      ok(abw.length === 0 && altGesamt === gesamt4, "A4 --gegen: jede Seite Zeichen für Zeichen gleich der Seite des Ausgangsstands", abw.slice(0, 8));
    }
  } catch (e) { ok(false, "A4 die Seite ließ sich ohne Browser rendern", e instanceof Error ? e.stack?.slice(0, 900) : String(e)); }
}

// ═══ B PARAMETERFORMEN UND AUSSCHLÜSSE ═════════════════════════════════════════════════════════════════════
abschnitt("B", "B Parameter — nur true bzw. 1 bis 7 schaltet, Bedingungen, zweiter Lauf, Vorgaben");
{
  const P = (roh: any, basis?: any) => C.kapitalCParameterAus(roh, basis);
  ok(P({ kostenLeise: true }).kostenLeise === true && !("kostenLeise" in P({ kostenLeise: "true" })) && !("kostenLeise" in P({ kostenLeise: 1 })), "B1 kostenLeise: nur ein echtes true schaltet");
  ok(P({ datenVomKunden: true, pruefAnfrage: true }).pruefAnfrage === true && !("pruefAnfrage" in P({ pruefAnfrage: true })) && !("pruefAnfrage" in P({ datenVomKunden: true, pruefAnfrage: "ja" })), "B2 pruefAnfrage: nur true UND datenVomKunden");
  ok(!("pruefAnfrage" in P({ datenVomKunden: true, pruefAnfrage: true, pruefVorbehalt: true })) && P({ datenVomKunden: true, pruefAnfrage: true, pruefVorbehalt: true }).pruefVorbehalt === true, "B3 pruefAnfrage nie zusammen mit pruefVorbehalt (der Prüfvorbehalt bleibt)");
  for (const n of [1, 2, 3, 4, 5, 6, 7]) ok(P({ datenVomKunden: true, pruefAnfrage: true, antwortWerktage: n }).antwortWerktage === n, `B4 antwortWerktage ${n} mit pruefAnfrage → Schlüssel`);
  for (const x of [0, 8, 3.5, "3", -1, null]) ok(!("antwortWerktage" in P({ datenVomKunden: true, pruefAnfrage: true, antwortWerktage: x })), `B4 antwortWerktage ${JSON.stringify(x)} → kein Schlüssel`);
  ok(!("antwortWerktage" in P({ antwortWerktage: 2 })) && !("antwortWerktage" in P({ datenVomKunden: true, antwortWerktage: 2 })), "B4 antwortWerktage ohne pruefAnfrage → kein Schlüssel");
  ok(CA.kapitalCAntwortWerktage(P({ datenVomKunden: true, pruefAnfrage: true })) === 3 && CA.kapitalCAntwortWerktage(P({ datenVomKunden: true, pruefAnfrage: true, antwortWerktage: 1 })) === 1 && CA.kapitalCAntwortWerktage(P({})) === 3, "B5 ohne antwortWerktage gelten drei Werktage");
  const b1 = P({ datenVomKunden: true, pruefAnfrage: true, antwortWerktage: 2, kostenLeise: true });
  const zweiter = P({ datenVomKunden: true }, b1);
  ok(zweiter.pruefAnfrage === true && zweiter.antwortWerktage === 2 && zweiter.kostenLeise === true, "B6 zweiter Lauf ohne die Schlüssel behält alle drei");
  const weg = P({ pruefAnfrage: false, kostenLeise: false }, b1);
  ok(!("pruefAnfrage" in weg) && !("antwortWerktage" in weg) && !("kostenLeise" in weg), "B6 false in der Datei nimmt pruefAnfrage (mit antwortWerktage) und kostenLeise weg");
  const ohneDk = P({ datenVomKunden: false }, b1);
  ok(!("pruefAnfrage" in ohneDk) && !("antwortWerktage" in ohneDk) && ohneDk.kostenLeise === true, "B6 datenVomKunden false nimmt pruefAnfrage weg (kostenLeise bleibt)");
  ok(!("kostenLeise" in C.KAPITAL_C_VORGABEN) && !("pruefAnfrage" in C.KAPITAL_C_VORGABEN) && !("antwortWerktage" in C.KAPITAL_C_VORGABEN), "B7 nicht in KAPITAL_C_VORGABEN");
  const na = C.kapitalCNeuesAngebotParameter({ datenVomKunden: true, pruefAnfrage: true, antwortWerktage: 3, kostenLeise: true } as any);
  ok(na.pruefAnfrage === true && na.antwortWerktage === 3 && na.kostenLeise === true && na.tempoFassung === C.KAPITAL_C_TEMPO_FASSUNG, "B8 neues Angebot (Skript und Server) trägt die Schalter durch");
  const best = P({ datenVomKunden: true, pruefAnfrage: true, bestand: BESTAND });
  ok(best.pruefAnfrage === true && best.fastTrackWahl === false, "B9 auch mit bestehender Gesellschaft (E-506: ohne Fast-Track)");
  // Der Wortlaut der Werktage (Kundentext): 1 → „innerhalb eines Werktags“, n → „innerhalb von ein bis <n> Werktagen“
  const erwartet = ["innerhalb eines Werktags", "innerhalb von ein bis zwei Werktagen", "innerhalb von ein bis drei Werktagen", "innerhalb von ein bis vier Werktagen", "innerhalb von ein bis fünf Werktagen", "innerhalb von ein bis sechs Werktagen", "innerhalb von ein bis sieben Werktagen"];
  ok([1, 2, 3, 4, 5, 6, 7].every((n, i) => CA.kapitalCWerktageSatz(n) === erwartet[i]), "B10 Werktage-Wortlaut 1 bis 7", [1, 2, 3, 4, 5, 6, 7].map(CA.kapitalCWerktageSatz));
  ok(CA.kapitalCWerktageBinnen(1) === "binnen eines Werktags" && CA.kapitalCWerktageBinnen(3) === "binnen drei Werktagen", "B10 intern „binnen drei Werktagen“ / „binnen eines Werktags“");
}

// ═══ C STUFE 2 = NORMALES C ════════════════════════════════════════════════════════════════════════════════
abschnitt("C", "C Stufe 2 — Vertrag, Prüfsumme, Informationen, Widerruf, Übersicht, Annahme wie ein normales C-Angebot");
{
  let n = 0; const abweichend: string[] = [];
  for (let ri = 0; ri < A2_ROH.length; ri++) for (const ft of [false, true]) for (const bestand of [false, true]) for (const rahmen of [false, true]) for (const kl of [false, true]) for (const ziel of [0, 7]) {
    const basis = { ...C.KAPITAL_C_VORGABEN, ...A2_ROH[ri], tempoFassung: "E-512", fastTrackWahl: ft, datenVomKunden: true, zahlungszielTage: ziel, unterschriftFrei: true,
      ...(bestand ? { bestand: BESTAND } : {}), ...(rahmen ? { rahmenWahl: RAHMEN } : {}) };
    const normal = zeile(basis);
    const parNeu = { ...basis, pruefAnfrage: true, antwortWerktage: 3, ...(kl ? { kostenLeise: true } : {}) };
    const dPar = KS.kapitalCDatenAus(zeile(parNeu)).parameter;
    const an = anfrageMuster(dPar, { freigegeben: { am: "2026-12-08T09:00:00.000Z", von: "Prüfstand", gueltigBis: "2026-12-20" } });
    const stufe2 = zeile(parNeu, { schalter: { pruefAnfrage: an } });
    const dn = KS.kapitalCDatenAus(normal); const d2 = KS.kapitalCDatenAus(stufe2);
    const vermerk = (d: any) => ({ am: new Date("2026-12-09T13:05:00Z"), ip: "203.0.113.7", userAgent: "x", hash: "abc", wahl: { llc: { wunsch: "MUSTER VENTURES LLC", alternative1: "", alternative2: "" }, laufzeitJahre: 12, sofortBeginn: true, ...(d.parameter.fastTrackWahl ? { fastTrack: false } : {}) }, unterschrift: A2_UNTERSCHRIFT });
    const teile = (d: any) => ({
      textHash: KS.kapitalCTextHash(d), rumpf: C.kapitalCRumpfHtml(d, null), rumpfKurz: C.kapitalCRumpfHtml(d, null, { ausweiseGekuerzt: true }), rumpfVermerk: C.kapitalCRumpfHtml(d, vermerk(d)),
      ziffern: C.kapitalCZiffern(d), praeambel: C.kapitalCPraeambel(d), inhalt: C.kapitalCVertragInhalt(d), unterzeile: C.kapitalCVertragUnterzeile(d),
      informationen: C.kapitalCSeite(d).informationen, widerruf: C.kapitalCSeite(d).widerruf, vertrag: C.kapitalCSeite(d).vertrag, investition: C.kapitalCSeite(d).investition,
      ueb: [C.kapitalCBestellUebersicht(d, 12), C.kapitalCBestellUebersicht(d, 12, true), C.kapitalCBestellUebersicht(d, 12, false), C.kapitalCBestellUebersicht(d, null)],
      annahme: C.kapitalCAnnahmeTexte(d), garantie: C.kapitalCGarantie(d.parameter), pflicht: C.kapitalCPflichtFehlen(d),
      schalter: KS.kapitalCSchalterBeiAnnahme(d, vermerk(d).wahl, C.kapitalCPlan(d.parameter, 12), A2_UNTERSCHRIFT),
    });
    const tn = teile(dn); const t2 = teile(d2);
    for (const k of Object.keys(tn)) { n++; if (sha((tn as any)[k]) !== sha((t2 as any)[k])) abweichend.push(`roh${ri}|ft${+ft}|best${+bestand}|rahmen${+rahmen}|kl${+kl}|ziel${ziel}: ${k}`); }
    // „Kosten leise“ ändert an der Seite nur Weg, Kästchen und den Schlüssel kostenLeise.
    const sn = C.kapitalCSeite(dn) as any; const s2 = C.kapitalCSeite(d2) as any;
    // Nachbesserung: dazu nennt die Kachel „EIN und ITIN“ mit „Kosten leise“ den Fast-Track nicht mehr (KAPITAL_C_EIN_LEISE).
    const einZeile = (s: any) => JSON.parse(JSON.stringify(s).split(`"${C.KAPITAL_C_EIN_LEISE}"`).join('"EIN-Antrag vollständig vorbereitet — mit Fast-Track am Tag der Eintragung"'));
    const ohneLeise = (s: any) => einZeile({ ...s, weg: null, fastTrack: s.fastTrack ? { ...s.fastTrack, kaestchen: undefined } : null, kostenLeise: undefined });
    n++; if (sha(ohneLeise(sn)) !== sha(ohneLeise(s2))) abweichend.push(`roh${ri}|ft${+ft}|best${+bestand}|rahmen${+rahmen}|kl${+kl}|ziel${ziel}: Seite außer Weg/Kästchen/EIN-Zeile`);
    n++; if (!kl && sha(sn) !== sha(s2)) abweichend.push(`roh${ri}|ft${+ft}|best${+bestand}|rahmen${+rahmen}|kl0|ziel${ziel}: Seite ohne „Kosten leise“ nicht gleich`);
  }
  ok(abweichend.length === 0, `C1 ${n} Vergleiche: Stufe 2 (pruefAnfrage, freigegeben, mit und ohne „Kosten leise“) = normales C in Vertrag, Prüfsumme, Vermerk, Informationen, Widerruf, Investition, Übersicht, Annahme, Garantie, Schalter`, abweichend.slice(0, 6));
  // Die Kundensicht der Stufe 2: Annahme frei, Texte wie normal, dazu Kopf-Hinweis, Vorbelegung, gesperrter Rahmen.
  const par = { ...E550_BASIS, pruefAnfrage: true, antwortWerktage: 3, kostenLeise: true, unterschriftFrei: true };
  const dPar = KS.kapitalCDatenAus(zeile(par)).parameter;
  const an = anfrageMuster(dPar, { freigegeben: { am: "2026-12-08T09:00:00.000Z", von: "Prüfstand", gueltigBis: "2026-12-20" } });
  const s2 = (await KS.kapitalCKundenSicht("TOKEN", zeile(par, { schalter: { pruefAnfrage: an } }))).body as any;
  const sn = (await KS.kapitalCKundenSicht("TOKEN", zeile({ ...E550_BASIS, unterschriftFrei: true, kostenLeise: true }))).body as any;
  // E-584 (17.12.2026, Sichtprüfung): Stufe 2 hat zwei eigene Sätze — „Ihre Auswahl ist freigegeben …“ über der Unterschrift und „… den Auftrag
  // deshalb nicht erteilen“ unter „sofort beginnen“; alles andere (Knopf, Einwilligung, Übersicht, Vertrag, Fingerabdruck) bleibt wie normal.
  const ohneE584 = (a: any) => ({ ...a, sub: undefined, sofortUnter: undefined });
  ok(s2.annahmeBereit === true && sha(ohneE584(s2.annahme)) === sha(ohneE584(sn.annahme)) && s2.annahme.knopf === KAPITAL_KNOPF && s2.textHash === sn.textHash && s2.html === sn.html
    && s2.annahme.sub === CA.KAPITAL_C_ANFRAGE.stufe2.annahmeSub
    && s2.annahme.sofortUnter === String(sn.annahme.sofortUnter).split(CA.KAPITAL_C_ANFRAGE.stufe2.sofortAlt).join(CA.KAPITAL_C_ANFRAGE.stufe2.sofortNeu)
    && String(sn.annahme.sofortUnter).includes(CA.KAPITAL_C_ANFRAGE.stufe2.sofortAlt),
    "C2 Kundensicht Stufe 2: Annahme frei, Knopf und Einwilligung wie normal, Vertrag und Fingerabdruck gleich — nur Untertitel und Satz unter „sofort beginnen“ (E-584)");
  ok(s2.pruefAnfrage?.stand === "freigegeben" && s2.pruefAnfrage.kopfHinweis === "Ihre Auswahl ist freigegeben. Bitte prüfen Sie sie und erteilen Sie Ihren Auftrag mit Ihrer Unterschrift." && s2.pruefAnfrage.kopfKnopf === "Zu Ihrem Auftrag"
    && s2.pruefAnfrage.rahmenHinweis === "Wie eingereicht" && s2.pruefAnfrage.einreichen === "",
    "C2 Stufe 2: Stand freigegeben, Kopf-Hinweis „Ihre Auswahl ist freigegeben …“, Sprung „Zu Ihrem Auftrag“, Marke am Regler, kein Einreichen", s2.pruefAnfrage);
  ok(s2.seite.rahmen?.titel === "Ihr Rahmen." && s2.seite.rahmen?.sub === "Ihre Auswahl ist freigegeben, so wie Sie sie eingereicht haben — für eine Änderung schreiben Sie uns bitte kurz." && s2.seite.hero.knopf === "Laufzeit wählen"
    && s2.angaben?.texte?.titel === C.KAPITAL_C_ANGABEN.titel && s2.angaben?.texte?.gespeichert === C.KAPITAL_C_ANGABEN.gespeichert,
    "C2 Stufe 2: Regler „Ihr Rahmen.“ mit dem Grund, Hero-Knopf „Laufzeit wählen“ (der Rahmen steht fest), Angaben-Texte wie bei jedem C-Angebot", { r: s2.seite.rahmen?.titel, h: s2.seite.hero.knopf });
  ok(s2.konditionen.laufzeitVorschlagJahre === 12 && s2.llcVorschlag?.wunsch === "MUSTER VENTURES" && s2.llcVorschlag?.alternative1 === "ALPHA MUSTER" && s2.pruefAnfrage.vorbelegung?.fastTrack === false && s2.pruefAnfrage.vorbelegung?.laufzeitJahre === 12,
    "C2 Stufe 2: Laufzeit, Namen (ohne „LLC“) und Fast-Track aus der Anfrage vorbelegt", { k: s2.konditionen.laufzeitVorschlagJahre, l: s2.llcVorschlag, v: s2.pruefAnfrage.vorbelegung });
  ok(s2.angaben?.gesperrt === A.stufe2.angabenHinweis && flach(s2.uebersicht.zeilen.find((z: any) => z.label === C.KAPITAL_C_LAUFZEIT_LABEL)?.wert).startsWith("zwölf Jahre"), "C2 Stufe 2: Angaben gesperrt (ruhiger Satz), Übersicht für die eingereichte Laufzeit");
}

// ═══ D TEXTE UND REGELN ════════════════════════════════════════════════════════════════════════════════════
abschnitt("D", "D Texte und Regeln — Fälligkeit, Stufe 1, Eingang, Mails, Aufgabe, Entwürfe, Chefbüro, Kundensicht, Sperren");
{
  // D1 — die Fälligkeit (Berliner Tag über formatToParts, Mo–Fr ohne bundesweite Feiertage)
  const F = (am: string, n: number) => CA.kapitalCAnfrageFristen(am, n);
  const faelle: [string, string, number, string, string][] = [
    ["Montag 10:00", "2026-12-07T09:00:00.000Z", 3, "2026-12-10", "2026-12-11"],
    ["Freitagabend 21:30", "2026-12-11T20:30:00.000Z", 3, "2026-12-16", "2026-12-17"],
    ["Freitag 23:59 (Berlin)", "2026-12-11T22:59:00.000Z", 3, "2026-12-16", "2026-12-17"],
    ["Samstag 00:30 (Berlin, noch Freitag in UTC)", "2026-12-11T23:30:00.000Z", 3, "2026-12-16", "2026-12-17"],
    ["ein Werktag ab Freitag", "2026-12-11T15:00:00.000Z", 1, "2026-12-14", "2026-12-15"],
    ["sieben Werktage ab Montag", "2026-12-07T09:00:00.000Z", 7, "2026-12-16", "2026-12-17"],
    ["Ostern (Karfreitag und Ostermontag)", "2026-04-02T08:00:00.000Z", 3, "2026-04-09", "2026-04-10"],
    ["Weihnachten (24.12. ist ein Werktag)", "2026-12-23T09:00:00.000Z", 3, "2026-12-29", "2026-12-30"],
    ["Jahreswechsel (Neujahr)", "2026-12-30T09:00:00.000Z", 3, "2027-01-05", "2027-01-06"],
    ["Fronleichnam zählt (regional)", "2026-06-03T09:00:00.000Z", 1, "2026-06-04", "2026-06-05"],
    ["Heilige Drei Könige zählen (regional)", "2027-01-05T09:00:00.000Z", 1, "2027-01-06", "2027-01-07"],
    ["Tag der Deutschen Einheit (bundesweit)", "2027-10-01T09:00:00.000Z", 1, "2027-10-04", "2027-10-05"],
  ];
  for (const [name, am, n, faellig, erinnerung] of faelle) {
    const f = F(am, n);
    ok(f.faelligAm === faellig && f.erinnerungAm === erinnerung, `D1 Fälligkeit ${name}: ${n} Werktag(e) → ${faellig}, Erinnerung ${erinnerung}`, f);
  }
  ok(CA.kapitalCWochentagLang("2026-12-16") === "Mittwoch, 16. Dezember 2026" && CA.kapitalCWochentagLang("2027-01-05") === "Dienstag, 5. Januar 2027", "D1 Wochentag und Datum („Mittwoch, 16. Dezember 2026“)");
  ok(CA.kapitalCFeiertagBundesweit("2026-12-25") && CA.kapitalCFeiertagBundesweit("2027-01-01") && !CA.kapitalCFeiertagBundesweit("2026-12-24") && !CA.kapitalCFeiertagBundesweit("2026-11-01") && !CA.kapitalCFeiertagBundesweit("2026-06-04"), "D1 bundesweite Feiertage (nicht 24.12., Allerheiligen, Fronleichnam)");
  ok(sha(CA.kapitalCAnfrageRest("2026-12-08", "2026-12-10")) === sha({ werktage: 2, ueberfaellig: false }) && CA.kapitalCAnfrageRest("2026-12-10", "2026-12-10").werktage === 0 && CA.kapitalCAnfrageRest("2026-12-11", "2026-12-10").ueberfaellig, "D1 Rest bis zur Zusage (noch zwei, heute, überfällig)");

  // D2 — Stufe 1: Texte, Knopf, Satz am Knopf
  const T3 = CA.kapitalCAnfrageTexte(3);
  // E-584 (17.12.2026): Justin „Prüfung starten oder so, nicht verbindlich bezahlen“ — vorher „Zur Prüfung einreichen“.
  ok(T3.knopf === "Prüfung starten" && CA.KAPITAL_C_ANFRAGE_KNOPF === "Prüfung starten" && T3.titel === "Prüfung starten", "D2 Knopf und Titel „Prüfung starten“ (E-584)");
  ok(T3.satz === "Die Prüfung ist für Sie kostenfrei, und Sie gehen damit keine Verpflichtung ein. Wir prüfen Ihre Angaben persönlich und melden uns innerhalb von ein bis drei Werktagen mit unserer Entscheidung. Geben wir Ihre Auswahl frei, erteilen Sie Ihren Auftrag hier mit Ihrer Unterschrift — alles ist dann schon eingetragen.", "D2 der ruhige Satz am Knopf (drei Werktage; freigegeben wird die AUSWAHL, den Auftrag erteilt er selbst)", T3.satz);
  ok(CA.kapitalCAnfrageTexte(1).satz.includes("melden uns innerhalb eines Werktags mit unserer Entscheidung") && CA.kapitalCAnfrageTexte(7).satz.includes("innerhalb von ein bis sieben Werktagen"), "D2 Werktage im Satz (1 und 7)");
  ok(T3.sub === "Ihre Angaben und Ihre Auswahl — wir prüfen alles persönlich und vertraulich." && !/Werktag/.test(T3.sub), "D2 die Unterzeile ohne Frist (die Frist steht EINMAL — am Knopf)", T3.sub);
  ok(T3.leserKnopf === "Weiter zur Prüfung" && !/zahlungspflichtig/i.test(JSON.stringify(T3)) && !JSON.stringify(T3).includes(KAPITAL_KNOPF), "D2 Sprung des Vertragslesers „Weiter zur Prüfung“, kein KAPITAL_KNOPF in Stufe 1");

  // D3 — Auswahl (Rahmen, Laufzeit, Gesellschaft, Fast-Track, Beträge dieser Wahl) — dieselbe Rechnung wie Regler und Rechner
  const parS1 = KS.kapitalCDatenAus(zeile({ ...E550_BASIS, pruefAnfrage: true })).parameter;
  const basis = CA.kapitalCAuswahlBasis({ parameter: parS1 });
  const aw = CA.kapitalCAnfrageAuswahl(basis, { usd: 200_000, laufzeitJahre: 10, llc: { wunsch: "Muster Ventures", alternative1: "Alpha", alternative2: "" }, fastTrack: true });
  const wert = (l: string) => flach(aw.zeilen.find((z) => z.label === l)?.wert);
  const eur200 = C.kapitalCRahmenEuroCents(200_000, parS1.kursUsdJeEur); const honorar200 = C.kapitalCStaffelHonorarCents(200_000, parS1.kursUsdJeEur);
  ok(aw.titel === "Ihre Auswahl" && wert("Ihr Kapitalrahmen") === flach(`${C.kapitalCUsd(200_000)} · ${C.kapitalCEur(eur200)}`) && wert(C.KAPITAL_C_LAUFZEIT_LABEL) === flach(`zehn Jahre · Monatsrate ${C.kapitalCEurCent(C.kapitalCPlan({ ...parS1, betragCents: eur200 }, 10).monatsrateCents)} (Rechenbeispiel)`),
    "D3 Auswahl: Rahmen in US-$ und Euro, Laufzeit mit Monatsrate (dieselbe Rechnung)", aw);
  ok(wert("Ihre Gesellschaft") === "MUSTER VENTURES LLC · Ausweichnamen: ALPHA LLC" && wert("Fast-Track") === flach(`gewählt — einmalig ${C.kapitalCEur(parS1.fastTrackCents)}`) && wert("Fällig erst mit Ihrem Auftrag") === flach(`${C.kapitalCEur(C.kapitalCHeuteCents(parS1, true))} (${C.KAPITAL_C_TEIL1_TITEL})`) && wert("Mit der Eintragung Ihrer Gesellschaft") === flach(`${C.kapitalCEur(honorar200)} Erfolgshonorar einschließlich Bürgschaft`),
    "D3 Auswahl: Gesellschaft, Fast-Track, fällig erst mit dem Auftrag, Erfolgshonorar nach Staffel", aw.zeilen);
  ok(flach(CA.kapitalCAnfrageAuswahl(basis, { usd: 200_000, laufzeitJahre: 10, llc: null, fastTrack: false }).zeilen.find((z) => z.label === "Fast-Track")?.wert) === "nicht gewählt", "D3 ohne Fast-Track: „nicht gewählt“ (vor dem Auftrag ist nichts gebucht)");
  const awOhne = CA.kapitalCAnfrageAuswahl(basis, { usd: null, laufzeitJahre: null, llc: null, fastTrack: null });
  ok(flach(awOhne.zeilen.find((z) => z.label === "Fast-Track")?.wert) === "bitte wählen" && flach(awOhne.zeilen.find((z) => z.label === C.KAPITAL_C_LAUFZEIT_LABEL)?.wert) === "bitte oben wählen" && /ohne oder .* mit Fast-Track/.test(flach(awOhne.zeilen.find((z) => z.label === "Fällig erst mit Ihrem Auftrag")?.wert)), "D3 Auswahl ohne Wahl: „bitte wählen“, beide Beträge");
  const awBest = CA.kapitalCAnfrageAuswahl(CA.kapitalCAuswahlBasis({ parameter: C.kapitalCParameterAus({ ...E550_BASIS, pruefAnfrage: true, bestand: BESTAND }) }), { laufzeitJahre: 10, llc: null });
  ok(flach(awBest.zeilen.find((z) => z.label === "Ihre Gesellschaft")?.wert) === "MUSTER HOLDINGS LLC" && !awBest.zeilen.some((z) => z.label === "Fast-Track") && awBest.zeilen.some((z) => z.label === "Sobald Ihre Gesellschaft bankfertig ist"), "D3 Auswahl bei bestehender Gesellschaft (Name fest, kein Fast-Track, Übernahme-Zeitpunkt)");

  // D4 — Einreichen prüfen (rein): Wege und Codes
  const dS1 = KS.kapitalCDatenAus(zeile({ ...E550_BASIS, pruefAnfrage: true }));
  const body = { laufzeitJahre: 12, llc: { wunsch: "Muster Ventures", alternative1: "", alternative2: "" }, fastTrack: false, rahmenUsd: 150_000 };
  const P = (d: any, b: any, an: any = null, hashGleich: boolean | null = null) => CA.kapitalCAnfrageEinreichenPruefen({ d, anfrage: an, body: b, hashGleich });
  const okP = P(dS1, body) as any;
  ok(okP.ok && okP.wahl.laufzeitJahre === 12 && okP.wahl.llc.wunsch === "MUSTER VENTURES LLC" && okP.wahl.fastTrack === false && okP.rahmenUsd === 150_000, "D4 gültig: Wahl bereinigt (Vollnamen), Fast-Track false, Rahmen vom Angebot", okP);
  ok((P(dS1, { ...body, laufzeitJahre: 16 }) as any).code === "LAUFZEIT" && (P(dS1, { ...body, llc: { wunsch: "Müller" } }) as any).code === "LLC" && (P(dS1, { ...body, llc: { wunsch: "Müller" } }) as any).feld === "wunsch", "D4 Laufzeit und Namen geprüft (LAUFZEIT, LLC mit Feld)");
  ok((P(dS1, { ...body, fastTrack: undefined }) as any).code === "FASTTRACK" && (P(dS1, { ...body, fastTrack: "ja" }) as any).code === "FASTTRACK", "D4 Fast-Track nur true/false (FASTTRACK)");
  ok((P(dS1, { ...body, rahmenUsd: 155_000 }) as any).code === "GEAENDERT" && (P(dS1, body, null, false) as any).code === "GEAENDERT" && (P(dS1, { ...body, rahmenUsd: undefined }, null, true) as any).ok, "D4 Rahmen oder Fingerabdruck geändert → GEAENDERT; ohne rahmenUsd gilt der Stand");
  const dLeer = KS.kapitalCDatenAus(zeile({ ...E550_BASIS, pruefAnfrage: true }, { kunde: KUNDE_DK_LEER }));
  ok((P(dLeer, body) as any).code === "ANGABEN" && (P(dLeer, body) as any).error === A.stufe1.fehltAngaben, "D4 Angaben fehlen → ANGABEN („Bitte tragen Sie zuerst oben Ihre Angaben ein …“)");
  const dOhneB = KS.kapitalCDatenAus(zeile({ ...E550_BASIS, pruefAnfrage: true }, { buergin: {} }));
  ok((P(dOhneB, body) as any).code === "PFLICHTFELDER", "D4 sonst unvollständig (Bürgin) → PFLICHTFELDER");
  ok((P(KS.kapitalCDatenAus(zeile({ ...E550_BASIS })), body) as any).code === "NICHT_VORGESEHEN", "D4 ohne Schalter → NICHT_VORGESEHEN");
  const anW = anfrageMuster(dS1.parameter);
  ok((P(dS1, body, anW) as any).schon === true && (P(dS1, body, { ...anW, freigegeben: { am: "2026-12-08T09:00:00.000Z", von: "X", gueltigBis: "2026-12-20" } }) as any).code === "ENTSCHIEDEN", "D4 schon eingereicht → schon (Doppelklick); entschieden → ENTSCHIEDEN");
  const dBest = KS.kapitalCDatenAus(zeile({ ...E550_BASIS, pruefAnfrage: true, bestand: BESTAND }));
  const pBest = P(dBest, { laufzeitJahre: 10, llc: { wunsch: "Ganz Anders" } }) as any;
  ok(pBest.ok && pBest.wahl.llc.wunsch === "MUSTER HOLDINGS LLC" && !("fastTrack" in pBest.wahl), "D4 bestehende Gesellschaft: Name aus dem Angebot, kein Fast-Track");
  // Die gespeicherte Anfrage
  const neu = CA.kapitalCAnfrageNeu({ d: dS1, wahl: okP.wahl, rahmenUsd: okP.rahmenUsd, am: "2026-12-11T20:30:00.000Z", ip: "198.51.100.7", userAgent: UA, gueltigBis: "2026-12-14" });
  ok(neu.fassung === "E-584" && neu.werktage === 3 && neu.faelligAm === "2026-12-16" && neu.erinnerungAm === "2026-12-17" && neu.gueltigBisVorher === "2026-12-14" && neu.heuteCents === C.kapitalCHeuteCents(dS1.parameter, false) && neu.betragCents === dS1.parameter.betragCents,
    "D4 Anfrage: Fassung, Werktage, Fälligkeit (Freitagabend → Mittwoch), Erinnerung, gueltigBisVorher, Beträge dieser Wahl", neu);
  ok(!("gueltigBisVorher" in CA.kapitalCAnfrageNeu({ d: dS1, wahl: okP.wahl, rahmenUsd: 150_000, am: "2026-12-07T09:00:00.000Z", ip: "x", userAgent: "y", gueltigBis: "2026-12-20" })), "D4 gueltigBisVorher nur, wenn gültig bis vor dem zugesagten Tag lag");
  const aus = CA.kapitalCAnfrageAus({ pruefAnfrage: neu });
  const ausText = CA.kapitalCAnfrageAus(JSON.stringify(JSON.stringify({ pruefAnfrage: neu })));
  ok(aus?.faelligAm === "2026-12-16" && ausText?.faelligAm === "2026-12-16" && CA.kapitalCAnfrageAus({ pruefAnfrage: { am: "kaputt" } }) === null && CA.kapitalCAnfrageAus(null) === null, "D4 Anfrage lesen (Objekt, JSON-Text doppelt verpackt wie E-238; kaputt → null)");

  // D5 — Eingangsansicht, Eingangsmail, Aufgabe, Entwürfe
  const dEin = KS.kapitalCDatenAus(zeile({ ...E550_BASIS, pruefAnfrage: true }));
  const anE = anfrageMuster(dEin.parameter);
  const ein = CA.kapitalCAnfrageEingangSicht(dEin, anE);
  const EINGANG_SATZ = "Wir prüfen Ihre Angaben jetzt persönlich und melden uns innerhalb von ein bis drei Werktagen mit unserer Entscheidung. Sie sind zu nichts verpflichtet und zahlen nichts — erst Ihre Unterschrift nach unserer Freigabe macht daraus einen Auftrag.";
  ok(ein.titel === "Danke, Frau Musterfrau. Ihre Angaben sind bei uns." && ein.text === EINGANG_SATZ && ein.daten[0].wert === "07.12.2026 um 10:00 Uhr" && ein.daten.some((z) => z.label === "Ihr Kapitalrahmen"),
    "D5 Eingangsansicht: Titel, Werktage-Satz, nie verpflichtet (kein „Bis dahin“), Eingang, Auswahl", ein);
  ok(ein.schritte[0].text === "Persönlich und vertraulich." && ein.schritte[1].text === "Geben wir Ihre Auswahl frei, ist auf Ihrer Angebotsseite schon alles eingetragen." && !ein.schritte.some((x) => /Werktag/.test(x.text)), "D5 Schritte: die Frist nur einmal (im Text oben), „Geben wir Ihre Auswahl frei“", ein.schritte);
  const mail = CA.kapitalCAnfrageEingangMail({ ref: "FIAON-IA-CMUSTE5", kunde: dEin.kunde, parameter: dEin.parameter, anfrage: anE, ansprech: null });
  ok(mail.betreff === "Ihre Angaben sind bei uns (FIAON-IA-CMUSTE5)" && mail.absaetze[0] === "Sehr geehrte Frau Musterfrau, vielen Dank. Ihre Angaben sind am 07.12.2026 um 10:00 Uhr bei uns eingegangen."
    && mail.absaetze[1] === EINGANG_SATZ && mail.absaetze[1] === ein.text
    && mail.absaetze[2] === "Geben wir Ihre Auswahl frei, ist auf Ihrer Angebotsseite schon alles eingetragen." && mail.knopf === "Ihr Angebot ansehen" && mail.fussnote === C.KAPITAL_C_ANNAHME.fertigFuss,
    "D5 Eingangsmail: Betreff, „Ihre Angaben sind am …“ (nicht „Sie sind …“), derselbe Satz wie die Eingangsansicht, Freigabe-Satz, Knopf", mail);
  const auf = CA.kapitalCAnfrageAufgabe({ ref: "FIAON-IA-CMUSTE5", d: dEin, anfrage: { ...anE, am: "2026-12-11T20:30:00.000Z", faelligAm: "2026-12-16", erinnerungAm: "2026-12-17" }, link: "https://fiaon.com/chef/x" });
  ok(auf.faelligAm === "2026-12-16" && auf.titel === "Kapital-Angebot FIAON-IA-CMUSTE5: Erika Musterfrau (privat) hat zur Prüfung eingereicht — entscheiden bis 16.12.2026" && auf.text.includes("ZUGESAGT: Entscheidung an den Kunden binnen drei Werktagen — spätestens Mittwoch, 16. Dezember 2026.")
    && auf.text.includes("PRÜFEN: Sanktionslisten") && auf.text.includes("Register und Impressum") && auf.text.includes("Plausibilität des Rahmens") && auf.text.includes("ANGABEN: Name Frau Erika Musterfrau") && auf.text.includes("KEIN Auftrag") && auf.text.includes("https://fiaon.com/chef/x"),
    "D5 Aufgabe: fällig genau am Werktag (Freitagabend → Mittwoch), ZUGESAGT-Zeile, Prüfliste, Angaben, Chefbüro-Link", auf);
  const fr = CA.kapitalCAnfrageFreigabeEntwurf({ ref: "FIAON-IA-CMUSTE5", kunde: dEin.kunde, gueltigBis: "2026-12-15", link: "https://fiaon.com/business/angebot/T" });
  ok(fr.betreff === "Ihre Auswahl ist freigegeben (FIAON-IA-CMUSTE5)" && fr.teile.anrede === "Sehr geehrte Frau Musterfrau," && fr.teile.absaetze[0] === "gute Nachricht: Wir haben Ihre Angaben geprüft und geben Ihre Auswahl gern frei." && fr.teile.absaetze[1].includes("mit Ihrem Auftrag kommt Ihr Vertrag zustande, und Sie erhalten ihn als PDF mit der Rechnung") && fr.teile.absaetze[2] === "Ihre Angebotsseite ist bis einschließlich 15. Dezember 2026 für Sie geöffnet." && fr.text.includes("https://fiaon.com/business/angebot/T")
    && fr.text.startsWith("Betreff: Ihre Auswahl ist freigegeben (FIAON-IA-CMUSTE5)\n\nSehr geehrte Frau Musterfrau,"),
    "D5 Entwurf Freigabe: „Ihre Auswahl ist freigegeben“, Unterschrift = Auftrag, Vertrag als PDF mit Rechnung, offen bis, Link; Text zum Kopieren beginnt mit dem Betreff", fr);
  const ab = CA.kapitalCAnfrageAblehnungEntwurf({ ref: "FIAON-IA-CMUSTE5", kunde: dEin.kunde });
  ok(ab.betreff === "Ihr Angebot bei FIAON Global (FIAON-IA-CMUSTE5)" && ab.teile.absaetze[1].includes("können Ihnen dieses Angebot leider nicht machen") && !/grund/i.test(ab.text) && ab.text.startsWith("Betreff: Ihr Angebot bei FIAON Global (FIAON-IA-CMUSTE5)\n\n"), "D5 Entwurf Ablehnung: höflich, ohne Grund, Text zum Kopieren mit Betreff", ab);
  // Die Aufgabe „Entscheidung senden“ (nach Freigeben/Ablehnen): Entwurf da bzw. NICHT angelegt mit dem Text zum Kopieren
  const mtDa = A.intern.mitteilenText({ freigegeben: true, betreff: fr.betreff, entwurfDa: true, grund: null, kopie: null, spaetestens: "Mittwoch, 9. Dezember 2026", link: "https://fiaon.com/chef/x" });
  const mtNicht = A.intern.mitteilenText({ freigegeben: false, betreff: ab.betreff, entwurfDa: false, grund: "Gmail ist auf diesem Server nicht eingerichtet", kopie: ab.text, spaetestens: "Mittwoch, 9. Dezember 2026", link: "https://fiaon.com/chef/x" });
  ok(A.intern.mitteilenTitel({ ref: "FIAON-IA-CMUSTE5", name: "Erika Musterfrau", freigegeben: true, bisKurz: "09.12.2026" }) === "Kapital-Angebot FIAON-IA-CMUSTE5: Entscheidung an Erika Musterfrau senden (freigegeben) — zugesagt bis 09.12.2026"
    && mtDa.join("\n").includes("liegt in js@ unter „Entwürfe“") && mtNicht.join("\n").includes("NICHT anlegen (Gmail ist auf diesem Server nicht eingerichtet)") && mtNicht.join("\n").includes(ab.text),
    "D5 Aufgabe „Entscheidung senden“: Titel mit Zusage, Entwurf in js@ — oder NICHT angelegt mit dem Text zum Kopieren (Betreff)", mtNicht);
  ok(A.meldung.abgelehnt === "Vielen Dank für Ihr Interesse. Wir haben Ihre Angaben geprüft und können Ihnen dieses Angebot leider nicht machen. Es ist kein Vertrag entstanden, und es entstehen Ihnen keine Kosten. Bei Fragen erreichen Sie uns unter support@fiaon.com.", "D5 ruhiger Satz nach der Ablehnung");

  // D6 — Kundensicht je Stand (Server, ohne Datenbank)
  const parOffen = { ...E550_BASIS, pruefAnfrage: true, antwortWerktage: 2, kostenLeise: true };
  const sOffen = (await KS.kapitalCKundenSicht("TOK", zeile(parOffen))).body as any;
  ok(sOffen.pruefAnfrage?.stand === "offen" && sOffen.pruefAnfrage.einreichen === "/api/fiaon/global/angebot/TOK/kapital-pruefung" && sOffen.pruefAnfrage.einreichenBereit === true && sOffen.pruefAnfrage.einreichenGesperrt === null && sOffen.pruefAnfrage.werktageSatz === "innerhalb von ein bis zwei Werktagen",
    "D6 Stufe 1 offen: Ziel des Einreichens, frei, Werktage", sOffen.pruefAnfrage);
  ok(sOffen.annahmeBereit === false && sOffen.annahme.leserKnopf === "Weiter zur Prüfung" && sOffen.gesperrtGrund === A.stufe1.unterschriftSpaeter && sOffen.pruefAnfrage.basis?.rahmenWahl?.minUsd === 50_000 && sOffen.pruefAnfrage.auswahl === null,
    "D6 Stufe 1 offen: keine Unterschrift, Sprung „Weiter zur Prüfung“, Basis für „Ihre Auswahl“ live");
  const frageAngaben = (sx: any) => sx.seite.fragen.liste.find((f: any) => f.frage === "Wofür brauchen Sie meine Angaben?")?.antwort?.[0] ?? "";
  ok(sOffen.angaben?.texte?.titel === "Ihre Angaben" && sOffen.angaben.texte.fertig === "Gespeichert" && sOffen.angaben.texte.gespeichert === "Danke — Ihre Angaben sind gespeichert." && sOffen.angaben.texte.datenschutz === A.angaben.datenschutz
    && /Sanktionslisten/.test(sOffen.angaben.texte.datenschutz) && frageAngaben(sOffen) === A.angaben.antwort && !/Vertrag/.test(`${sOffen.angaben.texte.titel} ${sOffen.angaben.texte.fertig} ${sOffen.angaben.texte.gespeichert}`),
    "D6 Stufe 1: Angaben ohne „Vertrag“ (Titel, Marke, Dank) und mit dem Zweck „Prüfung“ (Datenschutz-Satz, Frage „Wofür brauchen Sie meine Angaben?“)", sOffen.angaben?.texte);
  const sLeer = (await KS.kapitalCKundenSicht("TOK", zeile(parOffen, { kunde: KUNDE_DK_LEER }))).body as any;
  ok(sLeer.pruefAnfrage.einreichenBereit === false && sLeer.pruefAnfrage.einreichenGesperrt === A.stufe1.fehltAngaben, "D6 Stufe 1 ohne Angaben: gesperrt mit „Bitte tragen Sie zuerst oben Ihre Angaben ein …“");
  const sLeitung = (await KS.kapitalCKundenSicht("TOK", zeile(parOffen), { leitung: true })).body as any;
  ok(sLeitung.pruefAnfrage.einreichenBereit === false && sLeitung.pruefAnfrage.einreichenGesperrt === A.stufe1.vorschau && sLeitung.fehlt.includes(A.intern.pflichtFreigabe) && !sLeitung.fehlt.some((x: string) => x.startsWith("Freigabe zur Unterschrift")), "D6 Vorschau der Leitung: nicht einreichbar, „Fehlt“ nennt die Freigabe nach der Prüfung");
  const parE = KS.kapitalCDatenAus(zeile(parOffen)).parameter;
  const sEin = (await KS.kapitalCKundenSicht("TOK", zeile(parOffen, { schalter: { pruefAnfrage: anfrageMuster(parE) } }))).body as any;
  ok(sEin.pruefAnfrage.stand === "eingereicht" && sEin.pruefAnfrage.einreichen === "" && sEin.pruefAnfrage.eingang?.titel === "Danke, Frau Musterfrau. Ihre Angaben sind bei uns." && sEin.pruefAnfrage.eingang.text.includes("innerhalb von ein bis zwei Werktagen") && sEin.annahmeBereit === false,
    "D6 eingereicht: Eingangsansicht, kein Einreichen, keine Unterschrift", sEin.pruefAnfrage);
  ok(sEin.angaben?.gesperrt === A.eingang.angaben && sEin.pruefAnfrage.rahmenHinweis === A.eingang.rahmenMarke && sEin.konditionen.laufzeitVorschlagJahre === 12 && sEin.annahme.leserSatz === A.stufe1.leserSatzEingereicht, "D6 eingereicht: Angaben und Rahmen gesperrt, Laufzeit vorbelegt, Lesersatz");
  ok(sEin.seite.rahmen?.titel === "Ihr Rahmen." && sEin.seite.rahmen?.sub === A.eingang.rahmen && sEin.seite.hero.knopf === "So geht es weiter" && sEin.seite.hero.rateKnopf === "Durchrechnen" && sEin.annahme.leserKnopf === "So geht es weiter"
    && sEin.pruefAnfrage.nameHinweis === A.eingang.name && sEin.pruefAnfrage.rechnerHinweis === "Zum Durchrechnen — eingereicht haben Sie zwölf Jahre." && sEin.seite.rechner.titel === "Ihre Laufzeit." && sEin.angaben?.texte?.titel === "Ihre Angaben" && frageAngaben(sEin) === A.angaben.antwort,
    "D6 eingereicht: nichts lädt mehr zum „Wählen“ ein — Regler „Ihr Rahmen.“, Hero „So geht es weiter“, Leser „So geht es weiter“, Name fest, Rechner nur zum Durchrechnen; Angaben ohne „Vertrag“", { r: sEin.seite.rahmen?.titel, h: sEin.seite.hero.knopf, l: sEin.annahme.leserKnopf });
  // Mit unterschriftFrei true (Datenbank von Hand, älteres Skript) bleibt Stufe 1 ohne Unterschrift.
  const sFrei = (await KS.kapitalCKundenSicht("TOK", zeile({ ...parOffen, unterschriftFrei: true }))).body as any;
  ok(sFrei.annahmeBereit === false && sFrei.pruefAnfrage.stand === "offen", "D6 Stufe 1 mit unterschriftFrei true: trotzdem keine Unterschrift (nur „Freigeben“ öffnet sie)");

  // D7 — Annahme-Sperre (Server, ohne Datenbank): ohne Freigabe nie ein Vertrag; Stufe 2 nur mit dem freigegebenen Rahmen
  const annehmen = (z: any, b: any) => KS.kapitalCAnnehmen(z, b, KONTEXT, { zuViel: () => false });
  const dFrei = KS.kapitalCDatenAus(zeile({ ...parOffen, unterschriftFrei: true }));
  const bodyA = (d: any, extra: Record<string, unknown> = {}) => ({ laufzeitJahre: 12, llc: { wunsch: "MUSTER VENTURES", alternative1: "", alternative2: "" }, gelesen: true, sofortBeginn: true, fastTrack: false, unterschrift: { art: "getippt", name: "Erika Musterfrau" }, textHash: KS.kapitalCSichtHash(d), ...extra });
  const r1 = await annehmen(zeile({ ...parOffen, unterschriftFrei: true }), bodyA(dFrei)) as any;
  ok(r1.status === 409 && r1.body.code === "PFLICHTFELDER", "D7 Stufe 1 mit unterschriftFrei true: Annahme 409 (keine Freigabe)", r1.body);
  const r2 = await annehmen(zeile({ ...parOffen, unterschriftFrei: true }, { schalter: { pruefAnfrage: anfrageMuster(parE) } }), bodyA(dFrei)) as any;
  ok(r2.status === 409 && r2.body.code === "PFLICHTFELDER", "D7 eingereicht (nicht freigegeben): Annahme 409");
  const anFrei = anfrageMuster(parE, { freigegeben: { am: "2026-12-08T09:00:00.000Z", von: "Prüfstand", gueltigBis: "2026-12-20" } });
  const r3 = await annehmen(zeile({ ...parOffen, unterschriftFrei: true, rahmenWahl: { ...RAHMEN, gewaehltUsd: 155_000 } }, { schalter: { pruefAnfrage: anFrei } }), bodyA(dFrei)) as any;
  ok(r3.status === 409 && r3.body.code === "GEAENDERT", "D7 Stufe 2 mit anderem Rahmen als freigegeben: 409 GEAENDERT", r3.body);
  const r4 = await annehmen(zeile({ ...parOffen, unterschriftFrei: true }, { schalter: { pruefAnfrage: anFrei } }), bodyA(dFrei, { laufzeitJahre: 99 })) as any;
  ok(r4.status === 400 && r4.body.code === "LAUFZEIT", "D7 Stufe 2 freigegeben: die Sperre lässt durch (die Annahme prüft weiter wie ein normales C — hier die Laufzeit)", r4.body);
  ok(sha(CA.kapitalCAnfrageAnnahmeSperre({ pruefAnfrage: undefined, rahmenWahl: undefined }, null)) === sha(null), "D7 ohne Schalter und ohne Anfrage: keine Sperre");

  // D8 — Sperren für Angaben und Rahmen, Schlussmeldung, Status und Link, Daten, verlorener Schalter
  ok(CA.kapitalCAnfrageAenderSperre(parE, anfrageMuster(parE), "angaben") === A.meldung.angabenEingereicht && CA.kapitalCAnfrageAenderSperre(parE, anfrageMuster(parE), "rahmen") === A.meldung.rahmenEingereicht
    && CA.kapitalCAnfrageAenderSperre(parE, anFrei, "rahmen") === "Ihre Auswahl ist freigegeben, so wie Sie sie eingereicht haben — für eine Änderung schreiben Sie uns bitte kurz." && CA.kapitalCAnfrageAenderSperre(parE, null, "angaben") === null, "D8 Angaben/Rahmen nach dem Einreichen und nach der Freigabe gesperrt (ruhige Sätze), vorher frei");
  ok(KS.kapitalCSchlussMeldung({ status: "zurueckgezogen", schalter: { pruefAnfrage: { ...anfrageMuster(parE), abgelehnt: { am: "2026-12-08T09:00:00.000Z", von: "X" } } } } as any) === A.meldung.abgelehnt
    && KS.kapitalCSchlussMeldung({ status: "zurueckgezogen", schalter: { pruefAnfrage: anfrageMuster(parE) } } as any) === null && KS.kapitalCSchlussMeldung({ status: "zurueckgezogen", schalter: null } as any) === null, "D8 Link nach der Ablehnung: der ruhige Satz (sonst wie bisher)");
  const zWart = zeile(parOffen, { gueltig_bis: "2026-12-01", schalter: { pruefAnfrage: anfrageMuster(parE) } });
  const zFrei = zeile(parOffen, { gueltig_bis: "2026-12-01", schalter: { pruefAnfrage: anFrei } });
  const zOhne = zeile(parOffen, { gueltig_bis: "2026-12-01" });
  const spaet = Date.parse("2026-12-30T10:00:00Z");
  ok(KERN.angebotStatusAus(zWart, "2026-12-29") === "offen" && KERN.angebotStatusAus(zFrei, "2026-12-29") === "abgelaufen" && KERN.angebotStatusAus(zOhne, "2026-12-29") === "abgelaufen", "D8 Status: eine wartende Anfrage läuft nie ab; freigegeben und ohne Anfrage wie bisher");
  ok(KERN.angebotLinkAbgelaufen(zWart, spaet) === false && KERN.angebotLinkAbgelaufen(zFrei, spaet) === true && KERN.angebotLinkAbgelaufen(zOhne, spaet) === true && KERN.angebotLinkAbgelaufen({ gueltig_bis: "2026-12-01" }, spaet) === true, "D8 Link: bleibt offen, solange die Anfrage wartet; sonst wie bisher");
  ok(CA.kapitalCAnfrageWartet({ pruefAnfrage: anfrageMuster(parE) }) && !CA.kapitalCAnfrageWartet({ pruefAnfrage: anFrei }) && !CA.kapitalCAnfrageWartet(null) && !CA.kapitalCAnfrageWartet("kaputt"), "D8 kapitalCAnfrageWartet");
  const dVerloren = KS.kapitalCDatenAus(zeile({ ...E550_BASIS }, { schalter: { pruefAnfrage: anfrageMuster(parE) } }));
  ok(dVerloren.parameter.pruefAnfrage === true, "D8 Anfrage gespeichert, Schalter in den Parametern verloren → kapitalCDatenAus setzt pruefAnfrage (keine Unterschrift ohne Freigabe)");
  const zMarke = zeile({ ...E550_BASIS, unterschriftFrei: true }, { verlauf: [{ am: "2026-12-01T10:00:00.000Z", wer: "Skript", was: A.intern.markeAn, pruefAnfrage: true }] });
  const sMarke = (await KS.kapitalCKundenSicht("TOK", zMarke, { leitung: true })).body as any;
  const rMarke = await annehmen(zMarke, bodyA(KS.kapitalCDatenAus(zMarke))) as any;
  ok(CA.kapitalCAnfrageVerloren(zMarke, KS.kapitalCDatenAus(zMarke).parameter) && sMarke.fehlt.includes(A.intern.verlorenFehlt) && sMarke.annahmeBereit === false && rMarke.status === 409, "D8 verlorener Schalter vor dem Einreichen (Verlauf „an“, Parameter ohne): Unterschrift gesperrt, „Fehlt“ sagt es");
  ok(!CA.kapitalCAnfrageVerloren(zeile({ ...E550_BASIS }, { verlauf: [{ pruefAnfrage: true }, { pruefAnfrage: false }] }), { pruefAnfrage: undefined }), "D8 ausdrücklich entfernt (letzte Marke „aus“) → nicht verloren");
  ok(CA.kapitalCAnfrageLaufZeile(C.kapitalCParameterAus({ datenVomKunden: true, pruefAnfrage: true, antwortWerktage: 2 } as any)).includes("innerhalb von ein bis zwei Werktagen") && CA.kapitalCAnfrageLaufZeile(C.kapitalCParameterAus({})) === "Prüfung vor dem Auftrag (E-550): aus.", "D8 die Zeile der Laufzusammenfassung (Skript)");

  // D9 — Chefbüro (Liste): Block, Zeile, Knöpfe
  const L = (z: any) => KS.kapitalCListenEintrag(z, { heute: "2026-12-08", aufrufe: null, teile: [] }) as any;
  const lOffen = L(zeile(parOffen)); const lEin = L(zeile(parOffen, { schalter: { pruefAnfrage: anfrageMuster(parE) } }));
  const lFrei = L(zeile({ ...parOffen, unterschriftFrei: true }, { schalter: { pruefAnfrage: { ...anFrei, freigegeben: { ...anFrei.freigegeben, entwurf: "nicht angelegt: Gmail ist auf diesem Server nicht eingerichtet" } } } }));
  ok(lOffen.anfrage?.stand === "offen" && lOffen.knoepfe.anfrageFreigeben === A.chef.nurEingereicht && !lOffen.fehlt.includes(A.intern.pflichtFreigabe) && lOffen.annahmeBereit === false && lOffen.anfrage.statusText === "an — wartet darauf, dass der Kunde einreicht",
    "D9 Liste offen: Stand ohne doppelten Vorsatz, Knöpfe gesperrt, der rote „Fehlt“-Satz ohne die Freigabe (der Block sagt es), annahmeBereit bleibt false", { st: lOffen.anfrage?.statusText, f: lOffen.fehlt });
  ok(lEin.anfrage?.stand === "eingereicht" && lEin.knoepfe.anfrageFreigeben === null && lEin.knoepfe.anfrageAblehnen === null && lEin.anfrage.zeile === "Prüfung angefragt am 07.12.2026 um 10:00 Uhr · Entscheidung zugesagt bis Mittwoch, 9. Dezember 2026 (noch ein Werktag)"
    && lEin.anfrage.statusText === A.chef.statusEingereicht && lEin.anfrage.angaben?.[0]?.wert === "Frau Erika Musterfrau" && lEin.anfrage.auswahl?.zeilen?.length >= 5
    && lEin.anfrage.pruefListe === A.chef.pruefListe && sha(lEin.anfrage.ablehnGruende) === sha(A.chef.ablehnGruende) && !lEin.fehlt.includes(A.intern.pflichtFreigabe) && lEin.annahmeBereit === false,
    "D9 Liste eingereicht: Freigeben/Ablehnen frei, Zeile „Prüfung angefragt am … · Entscheidung zugesagt bis …“, Angaben, Auswahl, Prüfliste, sachliche Gründe", lEin.anfrage);
  ok(lFrei.anfrage?.stand === "freigegeben" && /^Freigegeben am /.test(lFrei.anfrage.freigegeben?.zeile ?? "") && /gute Nachricht/.test(lFrei.anfrage.entwurfText ?? "") && String(lFrei.anfrage.entwurfText).startsWith("Betreff: Ihre Auswahl ist freigegeben") && lFrei.knoepfe.anfrageFreigeben?.startsWith("Schon freigegeben") && !lFrei.fehlt.includes(A.intern.pflichtFreigabe), "D9 Liste freigegeben: Zeile, Text zum Kopieren mit Betreff (Entwurf scheiterte), Knöpfe zu");
  // Nach einer Verlängerung nennen Text und Zeile das AKTUELLE „gültig bis“ (nicht das vom Klick auf „Freigeben“)
  const lVerl = L(zeile({ ...parOffen, unterschriftFrei: true }, { gueltig_bis: "2026-12-30", schalter: { pruefAnfrage: { ...anFrei, freigegeben: { ...anFrei.freigegeben, gueltigBis: "2026-12-20", entwurf: "nicht angelegt: X" } } } }));
  ok(String(lVerl.anfrage.freigegeben?.zeile).endsWith("offen bis 30.12.2026") && String(lVerl.anfrage.entwurfText).includes("bis einschließlich 30. Dezember 2026"), "D9 nach einer Verlängerung: Zeile und Text zum Kopieren mit dem aktuellen „gültig bis“", lVerl.anfrage.freigegeben?.zeile);
  // Abgelaufen oder zurückgezogen sagt der Block das — nie „der Kunde kann jetzt unterschreiben“
  const lFreiAb = L(zeile({ ...parOffen, unterschriftFrei: true }, { status: "abgelaufen", gueltig_bis: "2026-12-01", schalter: { pruefAnfrage: anFrei } }));
  const lFreiZu = L(zeile({ ...parOffen, unterschriftFrei: true }, { status: "zurueckgezogen", schalter: { pruefAnfrage: anFrei } }));
  const lEinZu = L(zeile(parOffen, { status: "zurueckgezogen", schalter: { pruefAnfrage: anfrageMuster(parE) } }));
  const lOffenAb = L(zeile(parOffen, { status: "abgelaufen", gueltig_bis: "2026-12-01" }));
  ok(lFreiAb.anfrage.statusText === "Freigegeben — nicht unterschrieben, das Angebot ist abgelaufen" && lFreiZu.anfrage.statusText === "Freigegeben — nicht unterschrieben, das Angebot ist zurückgezogen"
    && lEinZu.anfrage.statusText === "Zur Prüfung eingereicht — das Angebot ist zurückgezogen" && /\(das Angebot ist nicht mehr offen\)$/.test(String(lEinZu.anfrage.zeile)) && lOffenAb.anfrage.statusText === "an — nicht eingereicht, das Angebot ist abgelaufen",
    "D9 Status ehrlich: freigegeben + abgelaufen/zurückgezogen, eingereicht + zurückgezogen (kein „überfällig“), nie eingereicht + abgelaufen", [lFreiAb.anfrage.statusText, lFreiZu.anfrage.statusText, lEinZu.anfrage.statusText, lOffenAb.anfrage.statusText]);
  // Ablehnen nur mit sachlichem Grund (Auswahl; „Sonstiges“ mit Notiz; über die API auch ein freier Grund ab fünf Zeichen)
  const G = CA.kapitalCAnfrageAblehnGrund;
  ok(sha(G({ grundArt: "Treffer auf einer Sanktionsliste" })) === sha({ ok: true, grund: "Treffer auf einer Sanktionsliste" }) && sha(G({ grundArt: "Rahmen passt nicht zur Person", notiz: "  zu hoch  " })) === sha({ ok: true, grund: "Rahmen passt nicht zur Person: zu hoch" })
    && (G({}) as any).error === A.chef.grundFehlt && (G({ grundArt: "Sonstiges" }) as any).error === A.chef.sonstigesFehlt && (G({ grundArt: "Sonstiges", notiz: "Musterfall" }) as any).grund === "Sonstiges: Musterfall"
    && (G({ grundArt: "erfunden" }) as any).error === A.chef.grundFehlt && (G({ grund: "kurz" }) as any).ok === false && (G({ grund: "Prüfstand: Musterfall" }) as any).grund === "Prüfstand: Musterfall",
    "D9 Ablehnen nur mit sachlichem Grund: Auswahl, „Sonstiges“ nur mit Notiz, kein erfundener Grund, freier Grund ab fünf Zeichen");
  ok(!("anfrage" in L(zeile({ ...E550_BASIS }))) && !("anfrageFreigeben" in L(zeile({ ...E550_BASIS })).knoepfe), "D9 ohne Schalter: kein Block, keine Knöpfe (Liste wie bisher)");
  ok(sha(CA.kapitalCAnfrageEntscheidungPruefen({ status: "zurueckgezogen", anfrage: anfrageMuster(parE) })) === sha({ freigeben: A.chef.nichtOffen, ablehnen: A.chef.nichtOffen }), "D9 Entscheidung nur bei offenem Angebot");

  // D10 — „Kosten leise“ auf der Seite
  const dKl = KS.kapitalCDatenAus(zeile({ ...E550_BASIS, kostenLeise: true }));
  const sKl = C.kapitalCSeite(dKl);
  const einDetail = (sx: any) => sx.paket.gruppen.flatMap((g: any) => g.kacheln).find((x: any) => x.schluessel === "steuernummern")?.details?.[0];
  ok(einDetail(sKl) === C.KAPITAL_C_EIN_LEISE && einDetail(C.kapitalCSeite(KS.kapitalCDatenAus(zeile({ ...E550_BASIS })))) === "EIN-Antrag vollständig vorbereitet — mit Fast-Track am Tag der Eintragung",
    "D10 „Kosten leise“: die Kachel „EIN und ITIN“ nennt den Fast-Track nicht (ohne den Schalter wie bisher)", einDetail(sKl));
  ok(sKl.kostenLeise === true && sKl.weg.titel === "Ihr Weg zur Auszahlung." && sKl.weg.sub === "Wir beginnen sofort mit Ihrem Zahlungseingang und bereiten jeden Antrag vollständig vor. Ihre Geld-zurück-Garantie: acht Wochen."
    && sha(sKl.weg.liste.map((x) => x.dauer)) === sha(["Zuerst", "Parallel", "Unser Ziel: binnen acht Wochen", "Danach"]) && !/Fast-Track/.test(JSON.stringify(sKl.weg)), "D10 „Ihr Weg“: Titel, Untertitel mit Garantie (acht Wochen), Dauer ohne Wochenzahl außer der Garantie, kein Fast-Track", sKl.weg);
  ok(flach(sKl.fastTrack?.kaestchen?.text) === flach(`Fast-Track dazubuchen — Vorrang in jedem Schritt, einmalig ${C.kapitalCEur(dKl.parameter.fastTrackCents)}`) && sKl.fastTrack?.kaestchen?.unter === "Ihre Geld-zurück-Garantie gilt mit und ohne Fast-Track: acht Wochen.", "D10 Kästchen: Beschriftung mit Betrag, eine feine Zeile", sKl.fastTrack?.kaestchen);
  const sKlOhneFt = C.kapitalCSeite(KS.kapitalCDatenAus(zeile({ ...E550_BASIS, kostenLeise: true, fastTrackWahl: false })));
  const sOhneFt = C.kapitalCSeite(KS.kapitalCDatenAus(zeile({ ...E550_BASIS, fastTrackWahl: false })));
  ok(sKlOhneFt.kostenLeise === true && sha(sKlOhneFt.weg) === sha(sOhneFt.weg) && sKlOhneFt.fastTrack === null, "D10 ohne Wahl zum Fast-Track (inklusive): Weg wie bisher, kein Kästchen, Schlüssel bleibt (Regler, Investition)");
  const sKlBest = C.kapitalCSeite(KS.kapitalCDatenAus(zeile({ ...E550_BASIS, kostenLeise: true, bestand: BESTAND })));
  ok(sKlBest.kostenLeise === true && sKlBest.weg.titel !== "Ihr Weg zur Auszahlung." && sKlBest.fastTrack === null, "D10 bestehende Gesellschaft: eigener Weg, kein Kästchen");
  const sKlPv = C.kapitalCSeite(KS.kapitalCDatenAus(zeile({ ...E550_BASIS, kostenLeise: true, pruefVorbehalt: true })));
  ok(sKlPv.weg.liste[0].text.includes("Sie laden ihn nach unserer Auftragsbestätigung hoch.") && sKlPv.kostenLeise === true, "D10 mit Prüfvorbehalt (E-540): der Weg läuft durch dieselbe Nachbearbeitung");
}

// ═══ D11 GLOBAL-LAGE (Nachbesserung) ═══════════════════════════════════════════════════════════════════════
{
  teil = "D";
  const LG = await import("../shared/fiaon-chef-global-lage");
  const basisE = { id: 21, ref: "FIAON-IA-CMUSTE5", art: "kapital", status: "offen", kundeName: "Erika Musterfrau (privat)", gesamtCents: 100, teile: [], gebuehren: { vereinbart: true, buergschaftCents: 0, auszahlungCents: 0 }, parameter: {}, gueltigBis: "2026-12-10", erstelltAm: "2026-12-01T10:00:00.000Z", aufrufe: { kundeAufrufe: 3, besuche: 2, kundeZuletzt: { am: "2026-12-07T09:00:00.000Z" } } };
  const ohne = LG.lageAngebotAus(basisE)!; const mit = LG.lageAngebotAus({ ...basisE, anfrage: { stand: "eingereicht", am: "2026-12-07T09:00:00.000Z", faelligAm: "2026-12-10" } })!;
  const nurOffen = LG.lageAngebotAus({ ...basisE, anfrage: { stand: "offen", am: null, faelligAm: null } })!;
  ok(!("anfrage" in ohne) && !("anfrage" in nurOffen) && mit.anfrage?.faelligAm === "2026-12-10", "D11 Lage: die eingereichte Anfrage kommt an (ohne Anfrage fehlt der Schlüssel — die Lage bleibt wie bisher)", mit.anfrage);
  const sMit = LG.angebotSchritt(mit, "2026-12-09")!; const sOhne = LG.angebotSchritt(ohne, "2026-12-09")!;
  ok(sMit.ton === "uns" && sMit.schritt === "Zur Prüfung eingereicht — freigeben oder ablehnen" && sMit.bis === "2026-12-10" && /zugesagt bis 10\.12\./.test(sMit.warum) && /nachfassen/.test(sOhne.schritt),
    "D11 Lage: „Zur Prüfung eingereicht — freigeben oder ablehnen“ statt „Läuft ab — nachfassen“", [sMit.schritt, sOhne.schritt]);
  const mm = LG.mandantenBauen([mit, ohne].map((a, i) => ({ ...a, id: 21 + i })), [], "2026-12-09");
  ok(mm[0].anfrageWartet === true && LG.nachfassArt(mm[0], "2026-12-09") === null && !("anfrageWartet" in mm[1]) && LG.nachfassArt(mm[1], "2026-12-09") === "laeuft_ab",
    "D11 Lage: kein Nachfass-Entwurf an jemanden, der eingereicht hat und auf uns wartet (ohne Anfrage wie bisher)", mm.map((x) => [x.anfrageWartet, LG.nachfassArt(x, "2026-12-09")]));
  ok(LG.angebotSchritt(mit, "2026-12-11")!.ueberfaellig && /überfällig/.test(LG.angebotSchritt(mit, "2026-12-11")!.schritt), "D11 Lage: nach dem zugesagten Tag rot und „überfällig“");
}

// ═══ E WORTWAND ════════════════════════════════════════════════════════════════════════════════════════════
abschnitt("E", "E Wortwand — alle neuen Kundentexte");
{
  const par = C.kapitalCParameterAus({ ...E550_BASIS, pruefAnfrage: true, kostenLeise: true });
  const d = KS.kapitalCDatenAus(zeile(par));
  const an = anfrageMuster(d.parameter);
  const kunden: string[] = [];
  for (const n of [1, 2, 3, 4, 5, 6, 7]) sammle(CA.kapitalCAnfrageTexte(n), kunden);
  sammle([A.stufe1, A.meldung, A.eingang, A.stufe2, A.angaben, A.eingangMail, A.entwurf], kunden);
  sammle(CA.kapitalCAnfrageEingangSicht(d, an), kunden);
  sammle(CA.kapitalCAnfrageEingangMail({ ref: "FIAON-IA-CMUSTE5", kunde: d.kunde, parameter: d.parameter, anfrage: an, ansprech: null }), kunden);
  sammle([CA.kapitalCAnfrageFreigabeEntwurf({ ref: "R", kunde: d.kunde, gueltigBis: "2026-12-15", link: "https://fiaon.com/x" }).teile, CA.kapitalCAnfrageAblehnungEntwurf({ ref: "R", kunde: d.kunde }).teile], kunden);
  sammle(CA.kapitalCAnfrageAuswahl(CA.kapitalCAuswahlBasis(d), { usd: 150_000, laufzeitJahre: 10, llc: { wunsch: "Muster", alternative1: "", alternative2: "" }, fastTrack: true }), kunden);
  const sKl = C.kapitalCSeite(d);
  sammle([sKl.weg, sKl.fastTrack?.kaestchen], kunden);
  const neuText = kunden.filter((t) => !/^https?:/.test(t));
  ok(wandFunde(["Wir garantieren Ihnen die Auszahlung."]).length > 0 && wandFunde(["Wir melden uns innerhalb von 3 Werktagen."]).length > 0, "E0 Gegenprobe: die Wand schlägt bei „garantieren“ und einer Ziffernfrist an");
  const funde = wandFunde(neuText);
  ok(funde.length === 0, `E1 Wortwand (Hausregeln + E-188) über ${neuText.length} neue Kundentexte`, funde.slice(0, 6));
  const VERBOTEN: [RegExp, string][] = [[/\bbis zu\b/i, "„bis zu“"], [/festpreis/i, "„Festpreis“"], [/garantiert/i, "„garantiert“"], [/unverbindlich/i, "„unverbindlich“"], [/keine zusage/i, "„keine Zusage“"], [/\bentscheidet\b/i, "„X entscheidet“"],
    [/\b(airwallex|wise|brevo|dkb|gocardless|northwest|mercury|chase)\b/i, "Anbieter-/Partnername"], [/\b(E-\d{3}|pruefAnfrage|kostenLeise|schalter|chefbüro)\b/i, "Interna"]];
  const verstoesse = neuText.flatMap((t) => VERBOTEN.filter(([m]) => m.test(t)).map(([, g]) => `${g}: „${t.slice(0, 90)}“`));
  ok(verstoesse.length === 0, "E2 die Verbote aus dem Auftrag (bis zu, Festpreis, garantiert, unverbindlich, keine Zusage, „entscheidet“, Anbieter, Interna)", verstoesse.slice(0, 6));
  // Stufe 1 klingt nie nach Verbindlichkeit: Bereich, Eingang, Eingangsmail.
  const stufe1: string[] = [];
  for (const n of [1, 3, 7]) sammle(CA.kapitalCAnfrageTexte(n), stufe1);
  sammle([CA.kapitalCAnfrageEingangSicht(d, an), A.eingang, A.eingangMail, A.angaben], stufe1);
  const verbindlich = stufe1.filter((t) => /zahlungspflichtig|\bverbindlich\b|\bbestell\w*|kostenpflichtig|\bkaufen\b/i.test(t) || t.includes(KAPITAL_KNOPF));
  ok(verbindlich.length === 0, "E3 Stufe 1 klingt nie verbindlich (kein „zahlungspflichtig“, „verbindlich“, „bestellen“, kein KAPITAL_KNOPF)", verbindlich.slice(0, 5));
  ok(neuText.every((t) => !/\d+\s*(–|-|bis)\s*\d+\s*Werktag/i.test(t) && !/(innerhalb|binnen)\s+(von\s+)?\d+\s*Werktag/i.test(t)), "E4 Werktage nur als Zahlwort (keine Ziffernfrist)");
  ok(neuText.some((t) => t.includes("keine Verpflichtung")) && neuText.some((t) => t.includes("zu nichts verpflichtet und zahlen nichts")), "E5 Stufe 1 sagt ausdrücklich: keine Verpflichtung, nichts zu zahlen");
  // E7 (Nachbesserung, Gegenprüfung Recht): keine Lesart „Auftrag unter Vorbehalt unserer Freigabe“ — kein „Bis dahin“ (als wäre er danach
  // gebunden), kein „Ihren Auftrag frei(geben)“ / „Ihr Auftrag ist freigegeben“ (als hätte er ihn schon erteilt), kein „dazugebucht“, und vor
  // dem Vertrag kein „In Ihrem Vertrag“. Geprüft über alle neuen Kundentexte, die Kundensicht vor der Freigabe und die Entwürfe.
  const sOffen7 = (await KS.kapitalCKundenSicht("TOK", zeile(par))).body as any;
  const sEin7 = (await KS.kapitalCKundenSicht("TOK", zeile(par, { schalter: { pruefAnfrage: an } }))).body as any;
  const vorVertrag: string[] = [];
  for (const sx of [sOffen7, sEin7]) sammle([sx.angaben?.texte, sx.pruefAnfrage, sx.annahme?.leserKnopf, sx.annahme?.leserSatz, sx.gesperrtGrund, sx.seite?.rahmen?.titel, sx.seite?.rahmen?.sub, sx.seite?.hero?.knopf, sx.seite?.hero?.rateKnopf,
    sx.seite?.fragen?.liste?.find((f: any) => f.frage === A.angaben.frage)], vorVertrag);
  const VORBEHALT: [RegExp, string][] = [[/\bBis dahin\b/, "„Bis dahin“"], [/Ihren Auftrag (gern )?frei/, "„Ihren Auftrag frei…“"], [/Ihr Auftrag ist (für .* )?freigegeben/, "„Ihr Auftrag ist freigegeben“"], [/dazugebucht/i, "„dazugebucht“"]];
  const vorbehalt = [...neuText, ...vorVertrag].flatMap((t) => VORBEHALT.filter(([m]) => m.test(t)).map(([, g]) => `${g}: „${t.slice(0, 90)}“`));
  ok(vorbehalt.length === 0, `E7 keine Lesart „Auftrag unter Vorbehalt“ (Bis dahin, Ihren Auftrag frei, Ihr Auftrag ist freigegeben, dazugebucht) über ${neuText.length + vorVertrag.length} Texte`, vorbehalt.slice(0, 6));
  const vertragVorher = [sOffen7, sEin7].flatMap((sx) => [sx.angaben?.texte?.titel, sx.angaben?.texte?.fertig, sx.angaben?.texte?.gespeichert, sx.angaben?.texte?.datenschutz, sx.angaben?.texte?.sub]).filter((t) => /In Ihrem Vertrag|stehen jetzt in Ihrem Vertrag|stehen nur in Ihrem Vertrag|für den Vertrag$/.test(String(t)));
  ok(vertragVorher.length === 0 && wandFunde(vorVertrag).length === 0, "E7 vor der Freigabe kein „In Ihrem Vertrag“ in den Angaben — und die Wortwand über die Kundensicht vor der Freigabe", [...vertragVorher, ...wandFunde(vorVertrag)].slice(0, 4));
  // E6 — Etappe 2: die Bedienbeschriftungen der Seite (WORTE_ANFRAGE) und die ruhige Seite nach der Ablehnung. Die Vorschau-Sätze sieht nur die
  // Leitung (sie dürfen das Chefbüro nennen); alles andere sieht der Kunde.
  const clientQ = readFileSync(path.join(WURZEL, "client/src/pages/business-angebot-kapital-c.tsx"), "utf8");
  const waStart = clientQ.indexOf("const WORTE_ANFRAGE = {");
  const waBlock = waStart >= 0 ? clientQ.slice(waStart, clientQ.indexOf("};", waStart)) : "";
  const waPaare = [...waBlock.matchAll(/(\w+):\s*"([^"]+)"/g)].map((m) => ({ k: m[1], t: m[2] }));
  const waKunde = waPaare.filter((x) => !/^vorschau|^fehlt$/.test(x.k)).map((x) => x.t);
  const schlussSicht = CA.kapitalCAnfrageSchlussSicht("FIAON-IA-CMUSTE5");
  const e6 = [...waKunde, schlussSicht.titel, schlussSicht.text, schlussSicht.auge];
  ok(waPaare.length >= 4 && waKunde.length >= 2 && wandFunde(e6).length === 0 && wandFunde(waPaare.map((x) => x.t)).length === 0, "E6 Bedienbeschriftungen der Seite und die ruhige Seite nach der Ablehnung: Wortwand", [...wandFunde(e6), ...wandFunde(waPaare.map((x) => x.t))].slice(0, 4));
  const e6Verstoss = e6.flatMap((t) => VERBOTEN.filter(([m]) => m.test(t)).map(([, g]) => `${g}: „${t.slice(0, 90)}“`));
  ok(e6Verstoss.length === 0 && !e6.some((t) => /zahlungspflichtig|\bverbindlich\b|\bbestell\w*|kostenpflichtig/i.test(t)), "E6 dieselben Verbote (Interna, Anbieter, „bis zu“ …) — und nichts klingt verbindlich", e6Verstoss.slice(0, 4));
  ok(schlussSicht.titel === "Vielen Dank für Ihr Interesse." && `${schlussSicht.titel} ${schlussSicht.text}` === A.meldung.abgelehnt, "E6 die ruhige Seite: Titel und Text sind genau der Satz meldung.abgelehnt (eine Quelle)", schlussSicht);
}

// ═══ F QUELLTEXT-WACHEN ════════════════════════════════════════════════════════════════════════════════════
abschnitt("F", "F Quelltext- und Seiten-Wachen — Server, Routen, Läufe, Skript, Seite je Stand, Chefbüro, Rundgang");
{
  const q = (p: string) => readFileSync(path.join(WURZEL, p), "utf8");
  const ohneKommentar = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
  const routen = ohneKommentar(q("server/routes/fiaon-global-angebot.ts"));
  ok(/router\.post\("\/global\/angebot\/:token\/kapital-pruefung"/.test(routen) && /kapitalCAnfrageEinreichen\(/.test(routen), "F1 Route POST /global/angebot/:token/kapital-pruefung ruft kapitalCAnfrageEinreichen");
  for (const [pfad, fn] of [["kapital-anfrage-freigeben", "kapitalCAnfrageFreigeben"], ["kapital-anfrage-ablehnen", "kapitalCAnfrageAblehnen"]] as const) {
    ok(new RegExp(`router\\.post\\("/admin/global/angebote/:id/${pfad}", requireChef\\(KAPITAL_PRUEF_STUFE\\)`).test(routen) && new RegExp(`${fn}\\(`).test(routen), `F1 POST …/:id/${pfad} mit requireChef(KAPITAL_PRUEF_STUFE) ruft ${fn}`);
  }
  const anfrageLib = q("server/lib/fiaon-global-angebot-kapital-c-anfrage.ts");
  const einreichenFn = anfrageLib.slice(anfrageLib.indexOf("async function einreichen("), anfrageLib.indexOf("export async function kapitalCAnfrageNacharbeit"));
  ok(einreichenFn.length > 500 && !/\bunterschrift\b/i.test(ohneKommentar(einreichenFn)) && !/VertragPdf|firmaUnterschriftPruefen|sofortBeginn|gelesen/.test(einreichenFn) && /istRoboterUnterschrift/.test(einreichenFn) && /gebremst\(/.test(einreichenFn) && /updated_at::text/.test(einreichenFn),
    "F2 Stufe 1 (einreichen): keine Unterschrift, kein Vertrags-PDF, kein „sofort beginnen“/„gelesen“ — aber Roboter-Wand, Bremse, Sperre über updated_at");
  ok(!/freitextSenden|eigeneMailSenden/.test(anfrageLib.slice(anfrageLib.indexOf("export async function kapitalCAnfrageFreigeben"), anfrageLib.indexOf("// DER STUNDENLAUF"))) && /neueMailEntwurf\(/.test(anfrageLib), "F3 Freigeben/Ablehnen: nur Entwürfe in js@ (neueMailEntwurf), keine automatische Kundenmail");
  const kapC = q("server/lib/fiaon-global-angebot-kapital-c.ts");
  const annehmenFn = kapC.slice(kapC.indexOf("export async function kapitalCAnnehmen("), kapC.indexOf("async function kapitalCEinreichen("));
  ok(annehmenFn.indexOf("kapitalCAnfrageAnnahmeSperre(") > 0 && annehmenFn.indexOf("kapitalCAnfrageAnnahmeSperre(") < annehmenFn.indexOf("kapitalCVertragPdf("), "F4 Annahme: die Sperre der Stufe 2 kommt vor dem Vertrags-PDF");
  ok(/pruefAnfrage: anfrageRoh/.test(annehmenFn), "F4 Annahme: die Anfrage bleibt am angenommenen Vertrag (schalter.pruefAnfrage)");
  const kern = q("server/lib/fiaon-global-angebot.ts");
  ok(/UPDATE fiaon_global_angebote SET status = 'abgelaufen', updated_at = NOW\(\) WHERE status = 'offen' AND gueltig_bis < \$\{heute\}::date RETURNING id/.test(kern), "F5 der allgemeine Ablauf bleibt Zeichen für Zeichen (E-540 F8)");
  const lauf = kern.slice(kern.indexOf("export async function globalAngebotLauf"));
  ok(lauf.indexOf("kapitalCAnfrageGueltigHalten(heute)") > 0 && lauf.indexOf("kapitalCAnfrageGueltigHalten(heute)") < lauf.indexOf("SET status = 'abgelaufen'"), "F5 vor dem Ablauf: kapitalCAnfrageGueltigHalten (wartende Anfragen laufen nie ab)");
  const kap = q("server/lib/fiaon-global-angebot-kapital.ts");
  const frist = kap.slice(kap.indexOf("export async function kapitalFristLauf"), kap.indexOf("export async function kapitalFristLauf") + 4000);
  ok(/kapitalCAnfrageLauf\(jetzt\)/.test(frist) && /kapitalCPruefLauf\(jetzt\)/.test(frist), "F6 kapitalFristLauf ruft kapitalCAnfrageLauf(jetzt) (neben dem Prüflauf E-540)");
  const shared = q("shared/fiaon-global-angebot-kapital-c-anfrage.ts");
  ok(/export const KAPITAL_C_ANFRAGE_KNOPF = "Prüfung starten";/.test(shared), "F7 Konstante KAPITAL_C_ANFRAGE_KNOPF in shared");
  const stufe1Block = shared.slice(shared.indexOf("  stufe1: {"), shared.indexOf("  // ── Meldungen der Route"));
  ok(stufe1Block.length > 200 && !/KAPITAL_KNOPF\b|zahlungspflichtig/.test(stufe1Block), "F7 der Bereich der Stufe 1 kennt den Knopf „zahlungspflichtig“ nicht");
  const sharedC = q("shared/fiaon-global-angebot-kapital-c.ts");
  ok(/kaestchen\?: \{ text: string; unter: string \}/.test(sharedC) && /startet NICHT angehakt/.test(sharedC), "F8 Kästchen ohne Zustand in den Texten (startet nicht angehakt, § 312a Abs. 3 BGB) — die Seite setzt es in Etappe 2 auf false");
  ok(/import type \{ KapitalCAnfrageSicht \}/.test(sharedC) && !/^import \{[^}]*\} from "\.\/fiaon-global-angebot-kapital-c-anfrage"/m.test(sharedC), "F9 die Hauptdatei importiert aus der Anfrage-Datei nur den Typ (kein Kreis zur Laufzeit)");
  const aendernFn = kapC.slice(kapC.indexOf("export async function kapitalCAendern("), kapC.indexOf("export async function kapitalCKundenSicht("));
  ok(/if \(anfrageAlt && \(ein\?\.parameter \|\| ein\?\.kunde \|\| ein\?\.buergin\)\) return nein\(/.test(aendernFn) && /unterschriftFrei && !anfrageAlt\?\.freigegeben\)/.test(aendernFn), "F4 Ändern nach dem Einreichen gesperrt (nur „gültig bis“ allein bleibt), die Freigabe hält die Unterschrift offen");
  const eingangFn = anfrageLib.slice(anfrageLib.indexOf("export async function kapitalCAnfrageEingangsmail("), anfrageLib.indexOf("// DIE ENTSCHEIDUNG IM CHEFBÜRO"));
  ok(/freitextSenden\(/.test(eingangFn) && !/globalMailSenden/.test(eingangFn) && /absender: "welcome"/.test(eingangFn) && /global_kapital_c_anfrage_eingang/.test(eingangFn) && /brevoSperreAufhebenBefund/.test(eingangFn) && /anfrageMarke\(id, "eingangMailAm"/.test(eingangFn),
    "F11 Eingangsmail wie die Eingangsbestätigung E-540: welcome@, freitextSenden (an der Automatik-Sperre vorbei), Marke zuerst, Brevo-Sperre aufheben, Mailprotokoll");
  const verkauf = ohneKommentar(q("server/lib/fiaon-global-verkauf.ts")); const post = ohneKommentar(q("server/lib/fiaon-global-firma-post.ts"));
  ok(/status = 'zurueckgezogen'[^`]*strpos\(schalter::text, 'pruefAnfrage'\) > 0/.test(verkauf) && /kapitalCAnfrageAus\(geprueft\.schalter\)/.test(verkauf), "F12 Konfigurator: nach einer abgelehnten Anfrage kein Selbstabschluss (die Prüfung lässt sich nicht umgehen)");
  ok((post.match(/strpos\(schalter::text, 'pruefAnfrage'\) > 0/g) ?? []).length === 2 && (post.match(/strpos\(schalter::text, 'pruefung'\) > 0/g) ?? []).length === 2, "F12 Mara und die Automatik schweigen auch nach einer abgelehnten Anfrage (beide Listen, E-540 unverändert)");
  const skript = q("scripts/angebot-kapital-anlegen.ts");
  ok(/„pruefAnfrage“ braucht „datenVomKunden“/.test(skript) && /schließen sich aus/.test(skript) && /„antwortWerktage“ gilt nur mit „pruefAnfrage“/.test(skript) && /zur Prüfung eingereicht/.test(skript) && /produktion && \(paNachher \|\| klNachher\)/.test(skript),
    "F10 Skript: Bedingungen, Abbruch nach dem Einreichen, Produktion muss den Stand fahren");
  ok(/kapitalCAnfrageLaufZeile/.test(skript) && /Kosten leise \(E-550\)/.test(skript), "F10 Skript: je eine Zeile in der Laufzusammenfassung");
  // ── Etappe 2: die Seite je Stand, ohne Browser gerendert (Startwerte) — und im Quelltext ──────────────────────────────────────────
  const client = q("client/src/pages/business-angebot-kapital-c.tsx");
  const bereich = (h: string, id: string) => (h.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`)) ?? [""])[0];
  const tag = (h: string, merkmal: string) => (h.match(new RegExp(`<input[^>]*${merkmal}[^>]*>`)) ?? [""])[0];
  let seite: SeiteModul | null = null;
  try { seite = await seiteBuendeln(WURZEL); } catch (e) { ok(false, "F13 die Seite ließ sich ohne Browser bündeln", e instanceof Error ? e.message : String(e)); }
  if (seite) {
    const parS = { ...E550_BASIS, pruefAnfrage: true, antwortWerktage: 3, kostenLeise: true };
    const dS = KS.kapitalCDatenAus(zeile(parS));
    const hOffen = seite.rendern((await KS.kapitalCKundenSicht("TOK", zeile(parS))).body);
    const aOffen = bereich(hOffen, "annahme");
    ok(aOffen.includes('data-fiaon="kapital-c-pruefung"') && new RegExp(`data-fiaon="kapital-c-einreichen"[^>]*><span>${CA.KAPITAL_C_ANFRAGE_KNOPF}</span>`).test(aOffen) && aOffen.includes(">Prüfung starten</h2>"),
      "F13 Stufe 1 (gerendert): der Bereich „Prüfung starten“ mit dem Knopf KAPITAL_C_ANFRAGE_KNOPF", aOffen.slice(0, 400));
    ok(aOffen.length > 2000 && !aOffen.includes('data-fiaon="firma-unterschrift"') && !aOffen.includes('id="gkc-sofort"') && !aOffen.includes('data-fiaon="kapital-c-annehmen"') && !aOffen.includes(KAPITAL_KNOPF) && !/zahlungspflichtig/i.test(aOffen) && !aOffen.includes("Ihr Auftrag im Überblick"),
      "F14 Stufe 1 (gerendert): kein Unterschriftsfeld, kein „sofort beginnen“, kein Knopf „zahlungspflichtig“, keine Übersicht der Bestellung");
    ok(aOffen.includes('data-fiaon="kapital-c-auswahl"') && aOffen.includes(">Ihre Auswahl</h3>") && aOffen.includes(CA.kapitalCAnfrageTexte(3).satz) && aOffen.includes('data-fiaon="kapital-c-angaben"'),
      "F14 Stufe 1 (gerendert): „Ihre Auswahl“, der ruhige Satz am Knopf und die Angaben im Bereich");
    const kOffen = tag(aOffen, 'data-fiaon="kapital-c-ft-kaestchen"');
    ok(kOffen.includes('type="checkbox"') && !/\bchecked\b/.test(kOffen) && !aOffen.includes('data-fiaon="kapital-c-ft-mit"'), "F15 „Kosten leise“: EIN Kästchen statt der Karten — es beginnt NICHT angehakt (§ 312a Abs. 3 BGB)", kOffen);
    ok(/aria-labelledby="gkc-ft-text"/.test(kOffen) && /aria-describedby="gkc-ft-unter"/.test(kOffen) && /<span id="gkc-ft-text">/.test(aOffen), "F15 Kästchen: Name = der Hauptsatz, Beschreibung = die feine Zeile (der Vorleser liest sie nur einmal)", kOffen);
    ok(aOffen.includes(">Ihre Angaben</h3>") && !/In Ihrem Vertrag|stehen jetzt in Ihrem Vertrag|Ihre Angaben für den Vertrag/.test(aOffen), "F14 Stufe 1 (gerendert): der Angaben-Block heißt „Ihre Angaben“ — kein „Vertrag“ vor dem Vertrag");
    // E-672: Startwert ist die Wahl aus dem eigenen gespeicherten Entwurf des Kunden (sonst null) — nie eine Vorauswahl von uns.
    ok(/const \[ft, setFt\] = useState<boolean \| null>\(E\.ft \?\? null\);/.test(client) && /const E = useMemo<PruefEntwurf>\(\(\) => SD\?\.entwurf \?\? \{\}, \[\]\);/.test(client) && /const ftVorgabe = sichtVomServer\.pruefAnfrage\?\.vorbelegung\?\.fastTrack \?\? \(sichtVomServer\.seite\.fastTrack\?\.kaestchen \? false : null\);/.test(client)
      && /checked=\{ft === true\} onChange=\{\(e\) => setFt\(e\.target\.checked\)\}/.test(client),
      "F15 Quelltext: das Kästchen startet bei false (angehakt nur mit der eigenen früheren Wahl des Kunden in Stufe 2)");
    // E-685: dasselbe gerendert — sein eigener gespeicherter Haken kommt zurück, ein gespeicherter Stand ohne Wahl hakt nichts an.
    const mitStand = async (entwurf: Record<string, unknown>) => tag(bereich(seite!.rendern({ ...(await KS.kapitalCKundenSicht("TOK", zeile(parS))).body as any, stand: { da: true, stelle: null, schritt: null, lage: {}, entwurf, codeOffen: false } }), "annahme"), 'data-fiaon="kapital-c-ft-kaestchen"');
    const kJa = await mitStand({ ft: true }), kNein = await mitStand({ ft: false }), kLeer = await mitStand({ jahre: 10 });
    ok(/\bchecked\b/.test(kJa) && [kNein, kLeer].every((x) => x.includes('type="checkbox"') && !/\bchecked\b/.test(x)), "F15 gerendert: nur der eigene gespeicherte Haken kommt zurück; ohne eigene Wahl bleibt das Kästchen leer", { kJa, kNein, kLeer });
    const iInv = hOffen.indexOf('id="investition"'); const iVer = hOffen.indexOf('id="vertrag"'); const iAnsp = hOffen.indexOf('id="ansprechpartner"'); const iWeg = hOffen.indexOf('id="weg"');
    const invStart = hOffen.lastIndexOf("<section", iInv); const verStart = hOffen.lastIndexOf("<section", iVer);
    ok(iAnsp > 0 && iInv > iAnsp && iVer > iInv && hOffen.indexOf("<section", invStart + 1) === verStart && /<section[^>]*id="investition"[^>]*aria-label="Ihre Investition"/.test(hOffen),
      "F16 „Kosten leise“: „Ihre Investition“ steht direkt vor „Ihr Vertrag“ (aria-label bleibt)", { iWeg, iAnsp, iInv, iVer });
    const hNorm = seite.rendern((await KS.kapitalCKundenSicht("TOK", zeile({ ...E550_BASIS, unterschriftFrei: true }))).body);
    const nInv = hNorm.indexOf('id="investition"');
    ok(nInv > hNorm.indexOf('id="weg"') && nInv < hNorm.indexOf('id="fragen"') && bereich(hNorm, "gkc-rechner").includes("Mit Ihrem Auftrag") && !bereich(hOffen, "gkc-rechner").includes("Mit Ihrem Auftrag") && hOffen.includes("Ihr Weg zur Auszahlung."),
      "F16 ohne „Kosten leise“ wie bisher (Investition nach dem Weg, Regler mit „Mit Ihrem Auftrag“); mit: Regler ohne die Zeile, „Ihr Weg zur Auszahlung.“");
    // eingereicht: die Eingangsansicht, alles fest
    const anE = anfrageMuster(dS.parameter);
    const hEin = seite.rendern((await KS.kapitalCKundenSicht("TOK", zeile(parS, { schalter: { pruefAnfrage: anE } }))).body);
    const aEin = bereich(hEin, "annahme");
    ok(aEin.includes('data-fiaon="kapital-c-anfrage-eingang"') && aEin.includes("Danke, Frau Musterfrau. Ihre Angaben sind bei uns.") && hEin.includes('data-fiaon="kapital-c-band-eingereicht"') && aEin.includes(A.eingang.angaben),
      "F17 eingereicht (gerendert): Eingangsansicht im Bereich, Kopf-Hinweis oben, Angaben fest mit ruhigem Satz");
    ok(!aEin.includes('data-fiaon="kapital-c-einreichen"') && !aEin.includes('data-fiaon="kapital-c-annehmen"') && !aEin.includes('data-fiaon="firma-unterschrift"') && !aEin.includes(KAPITAL_KNOPF) && !/>ändern</.test(aEin),
      "F17 eingereicht (gerendert): kein Knopf, keine Unterschrift, nichts zu ändern");
    const nEin = bereich(hEin, "gkc-name");
    ok(nEin.includes('data-fiaon="kapital-c-name-fest"') && nEin.includes(">MUSTER VENTURES LLC<") && !/<input[^>]*id="gkc-oben-wunsch"/.test(nEin) && !nEin.includes("gkc-ausweich-knopf") && nEin.includes(A.eingang.name) && !nEin.includes("Tippen Sie"),
      "F17 eingereicht (gerendert): der Name als ruhiger Text (keine Felder, kein Knopf „Ausweichnamen“), der Satz „Ihr Name liegt uns zur Prüfung vor …“", nEin.slice(0, 400));
    ok(/disabled=""/.test(tag(hEin, 'id="gkc-rahmen-regler"')) && hEin.includes('data-fiaon="kapital-c-rahmen-fest"') && hEin.includes(A.eingang.rahmen) && hEin.includes(">Ihr Rahmen.</h2>") && !hEin.includes("Wählen Sie Ihren Rahmen."),
      "F17 eingereicht (gerendert): Regler fest — „Ihr Rahmen.“ mit dem Satz „Ihre Auswahl liegt uns zur Prüfung vor …“ (kein „Wählen Sie …“)");
    ok(hEin.includes('data-fiaon="kapital-c-rechner-hinweis"') && hEin.includes("Zum Durchrechnen — eingereicht haben Sie zwölf Jahre.") && /class="gkp-knopf"[^>]*>So geht es weiter/.test(hEin) && !hEin.includes("Rahmen und Laufzeit wählen") && hEin.includes(">Ihre Laufzeit.</h2>") && !hEin.includes("Wählen Sie Ihre Laufzeit."),
      "F17 eingereicht (gerendert): Hero „So geht es weiter“ (kein „Rahmen und Laufzeit wählen“), der Rechner nur zum Durchrechnen");
    // Stufe 2: der normale Abschluss — vorbelegt (hier mit Fast-Track aus der Anfrage), Rahmen fest, KAPITAL_KNOPF
    const anF = anfrageMuster(dS.parameter, { wahl: { ...anE.wahl, fastTrack: true }, freigegeben: { am: "2026-12-08T09:00:00.000Z", von: "Prüfstand", gueltigBis: "2026-12-20" } });
    const hFrei = seite.rendern((await KS.kapitalCKundenSicht("TOK", zeile({ ...parS, unterschriftFrei: true }, { schalter: { pruefAnfrage: anF } }))).body);
    const aFrei = bereich(hFrei, "annahme");
    ok(new RegExp(`data-fiaon="kapital-c-annehmen"[^>]*><span>${KAPITAL_KNOPF}</span>`).test(aFrei) && aFrei.includes('data-fiaon="firma-unterschrift"') && aFrei.includes('id="gkc-sofort"') && aFrei.includes("Ihr Auftrag im Überblick") && !aFrei.includes('data-fiaon="kapital-c-einreichen"'),
      "F18 Stufe 2 (gerendert): Übersicht, „sofort beginnen“, Unterschrift und der Knopf KAPITAL_KNOPF — kein Knopf der Stufe 1");
    ok(hFrei.includes('data-fiaon="kapital-c-band-freigegeben"') && hFrei.includes(A.stufe2.kopfHinweis) && /\bchecked=""/.test(tag(aFrei, 'data-fiaon="kapital-c-ft-kaestchen"')) && /disabled=""/.test(tag(hFrei, 'id="gkc-rahmen-regler"')) && hFrei.includes(A.stufe2.rahmenHinweis) && !hFrei.includes("Freigegeben für"),
      "F18 Stufe 2 (gerendert): Kopf-Hinweis, Fast-Track aus seiner Anfrage vorbelegt (änderbar), Regler fest auf dem freigegebenen Rahmen");
    ok(/class="gkc-band-knopf"[^>]*><span>Zu Ihrem Auftrag<\/span>/.test(hFrei) && /class="gkp-knopf"[^>]*>Laufzeit wählen/.test(hFrei) && hFrei.includes(">Ihr Rahmen.</h2>") && !hFrei.includes("Wählen Sie Ihren Rahmen."),
      "F18 Stufe 2 (gerendert): Sprung „Zu Ihrem Auftrag“, Hero „Laufzeit wählen“, Regler „Ihr Rahmen.“ (der Rahmen steht fest)");
    // Nach der Ablehnung: die ruhige Seite
    const hSchluss = seite.schluss(CA.kapitalCAnfrageSchlussSicht("FIAON-IA-CMUSTE5"));
    ok(hSchluss.includes("Vielen Dank für Ihr Interesse.</h1>") && hSchluss.includes('href="mailto:support@fiaon.com?subject=Angebot%20FIAON-IA-CMUSTE5"') && hSchluss.includes("Es ist kein Vertrag entstanden") && !/Erneut laden|lässt sich nicht öffnen/.test(hSchluss),
      "F19 ruhige Seite nach der Ablehnung (gerendert): Titel, Satz, Adresse als Verweis — kein „lässt sich nicht öffnen“", hSchluss.slice(0, 300));
  }
  // Quelltext: Stufe 1 kennt weder Unterschrift noch „sofort beginnen“ noch den Knopf „zahlungspflichtig“; die Route und der Knopf
  const s1Start = client.indexOf("{stufe1 && PA && PT && (");
  const s1 = s1Start >= 0 ? client.slice(s1Start, client.indexOf("{eingereicht && PA?.eingang && (", s1Start)) : "";
  ok(s1.length > 1500 && /KAPITAL_C_ANFRAGE_KNOPF/.test(s1) && /onClick=\{einreichen\}/.test(s1) && !/UnterschriftFeld|A\.knopf|setSofort|gkc-sofort|KAPITAL_KNOPF\b|absenden/.test(s1),
    "F20 Quelltext Stufe 1: Knopf KAPITAL_C_ANFRAGE_KNOPF → einreichen; kein UnterschriftFeld, kein A.knopf, kein „sofort beginnen“");
  const einFn = client.slice(client.indexOf("const einreichen = async () => {"), client.indexOf("const sprungZiel = "));
  ok(/fetch\(PA\.einreichen/.test(einFn) && /setSichtNeu\(j as KapitalCKundenSicht\)/.test(einFn) && !/onAngenommen|unterschrift|sofortBeginn|gelesen/.test(einFn),
    "F20 Quelltext: Einreichen schickt nur die Auswahl an PA.einreichen und zeigt die neue Sicht (nie die Fertig-Ansicht einer Annahme)");
  const parent = q("client/src/pages/business-angebot.tsx");
  ok(/j\?\.code === "ANFRAGE_ABGELEHNT"/.test(parent) && /<KapitalCSchluss s=\{schluss\} \/>/.test(parent) && /kapitalCAnfrageSchluss\(z\)/.test(q("server/lib/fiaon-global-angebot.ts")),
    "F21 der Link nach der Ablehnung: Server liefert code ANFRAGE_ABGELEHNT mit den Daten, die Seite zeigt KapitalCSchluss");
  // Chefbüro: Wortlaut der Knöpfe wie KAPITAL_C_ANFRAGE.chef, die Routen, der Text zum Kopieren
  const chef = q("client/src/components/admin/ChefGlobalAngebote.tsx");
  const cw = chef.slice(chef.indexOf("const ANFRAGE_WORTE = {"), chef.indexOf("};", chef.indexOf("const ANFRAGE_WORTE = {")));
  const wert = (k: string) => (cw.match(new RegExp(`${k}: "([^"]+)"`)) ?? [])[1];
  ok(wert("knopfFreigeben") === A.chef.knopfFreigeben && wert("knopfAblehnen") === A.chef.knopfAblehnen && wert("freigebenJa") === A.chef.freigebenJa && wert("ablehnenJa") === A.chef.ablehnenJa && wert("abbrechen") === A.chef.abbrechen && wert("grundLabel") === A.chef.grundLabel
    && wert("grundWaehlen") === A.chef.grundWaehlen && wert("notizLabel") === A.chef.notizLabel,
    "F22 Chefbüro: Knöpfe wortgleich mit KAPITAL_C_ANFRAGE.chef (Freigeben, Ablehnen, Ja …, Abbrechen, sachlicher Grund, Notiz)", { f: wert("knopfFreigeben"), a: wert("knopfAblehnen"), g: wert("grundLabel") });
  ok((chef.match(/cg-knopf cg-knopf-haupt cg-bg-haupt/g) ?? []).length === 2 && (chef.match(/cg-knopf cg-knopf-storno cg-bg-storno/g) ?? []).length === 2 && /\.cg-knopf\.cg-bg-haupt \{/.test(q("client/src/styles/chef-global.css")) && /\.cg-knopf\.cg-bg-storno \{/.test(q("client/src/styles/chef-global.css")),
    "F22 Chefbüro: „Freigeben“/„Ja, freigeben“ blau und „Ablehnen“/„Ja, ablehnen“ leise rot (Klasse mit „bg-“ — die Glas-Regel der Hülle lässt sie aus)");
  ok(/<select value=\{anfrageGrundArt\}/.test(chef) && /disabled=\{busy === `kafablehnen\$\{a\.id\}` \|\| !grundBereit\}/.test(chef) && /an\.ablehnGruende/.test(chef) && /grundArt: anfrageGrundArt, notiz: anfrageGrund\.trim\(\)/.test(chef),
    "F22 Chefbüro: „Ablehnen“ nur mit sachlichem Grund aus der Auswahl (bei „Sonstiges“ mit Notiz) — der Knopf bleibt sonst gesperrt");
  ok(/an && a\.status === "offen" && an\.stand !== "offen"/.test(chef) && /data-anfrage-pruefliste/.test(chef), "F22 Chefbüro: die Marke zeigt den Stand der Prüfung nur bei offenem Angebot; die Prüfliste steht über den Knöpfen");
  ok(/\/admin\/global\/angebote\/\$\{a\.id\}\/kapital-anfrage-\$\{art\}/.test(chef) && /data-knopf="kapital-anfrage-freigeben"/.test(chef) && /data-knopf="kapital-anfrage-ablehnen"/.test(chef) && /an\.stand === "eingereicht"/.test(chef) && /data-anfrage-kopie/.test(chef) && /an\.freigebenHinweis/.test(chef) && /an\.ablehnenHinweis/.test(chef),
    "F22 Chefbüro: Knöpfe nur bei eingereichter Anfrage, Routen …/kapital-anfrage-freigeben|ablehnen, Hinweise vom Server, Text zum Kopieren");
  const rg = q("client/src/pages/agent/rundgaenge.ts");
  const rgStart = rg.indexOf('titel: "Prüfung vor dem Auftrag: freigeben oder ablehnen."');
  const rgSchritt = rgStart >= 0 ? rg.slice(rg.lastIndexOf("{", rgStart), rg.indexOf("\n  },", rgStart)) : "";
  ok(rgSchritt.length > 200 && !/\bziel:/.test(rgSchritt) && /„Prüfung starten“ die Prüfung/.test(rgSchritt) && /Freigeben/.test(rgSchritt) && /Ablehnen/.test(rgSchritt) && /sachlichen Grund/.test(rgSchritt) && /Entscheidung senden/.test(rgSchritt) && rg.indexOf("Kapital-Auftrag mit Prüfung: annehmen oder ablehnen.") < rgStart,
    "F23 Rundgang des Chefbüros: Schritt „Prüfung vor dem Auftrag: freigeben oder ablehnen.“ neben E-540 (mit sachlichem Grund und „Entscheidung senden“), ohne Scheinwerfer");
  // F24 (Nachbesserung): die Läufe wählen nur UNENTSCHIEDENE Anfragen (sonst belegen freigegeben-abgelaufene Zeilen das LIMIT), „gültig bis“ =
  // morgen; Freigeben/Ablehnen legen die Aufgabe „Entscheidung senden“ an; Zurückziehen sperrt eine wartende Anfrage; Lage ohne Nachfassen.
  const halten = anfrageLib.slice(anfrageLib.indexOf("export async function kapitalCAnfrageGueltigHalten"));
  const laufFn = anfrageLib.slice(anfrageLib.indexOf("export async function kapitalCAnfrageLauf"), anfrageLib.indexOf("export async function kapitalCAnfrageVerlorenMelden"));
  ok(/AND \$\{unentschiedenSql\(\)\}/.test(halten) && /AND \$\{unentschiedenSql\(\)\}/.test(laufFn) && /gueltig_bis <= \$\{heute\}::date/.test(halten) && /gueltig_bis = \$\{morgen\}::date/.test(halten)
    && /schalter->'pruefAnfrage'->'freigegeben' IS NULL AND schalter->'pruefAnfrage'->'abgelehnt' IS NULL/.test(anfrageLib) && !/::jsonb/.test(anfrageLib.slice(anfrageLib.indexOf("const UNENTSCHIEDEN_SQL"), anfrageLib.indexOf("const unentschiedenSql"))),
    "F24 Läufe: nur unentschiedene Anfragen (ohne Umwandlung in jsonb), „gültig bis“ wird auf MORGEN gehalten (kein Fenster nach Mitternacht)");
  const freiFn = anfrageLib.slice(anfrageLib.indexOf("export async function kapitalCAnfrageFreigeben"), anfrageLib.indexOf("export async function kapitalCAnfrageAblehnen"));
  const ablFn = anfrageLib.slice(anfrageLib.indexOf("export async function kapitalCAnfrageAblehnen"), anfrageLib.indexOf("// DER STUNDENLAUF"));
  ok(/mitteilenAufgabe\(z, a, true, ent, E\)/.test(freiFn) && /mitteilenAufgabe\(z, a, false, ent, E\)/.test(ablFn) && /kapitalCAnfrageAblehnGrund\(ein\)/.test(ablFn) && ablFn.indexOf("kapitalCAnfrageAblehnGrund(ein)") < ablFn.indexOf("UPDATE fiaon_global_angebote"),
    "F24 Freigeben/Ablehnen: die Aufgabe „Entscheidung senden“ (auch mit Text zum Kopieren); Ablehnen prüft den sachlichen Grund VOR dem Schreiben");
  const zurueck = kern.slice(kern.indexOf("export async function angebotZurueckziehen"), kern.indexOf("export async function angebotZurueckziehen") + 1400);
  ok(/istKapitalCFassung\(vor\.fassung\) && kapitalCAnfrageWartet\(vor\.schalter\)/.test(zurueck) && /zurueckziehenNicht, 409/.test(zurueck), "F24 Zurückziehen (Stufe Leitung) sperrt eine wartende Anfrage — schließen geht nur über „Ablehnen“ (Inhaber)");
  const lageQ = q("shared/fiaon-chef-global-lage.ts");
  ok(/if \(m\.anfrageWartet\) return null;/.test(lageQ) && /phase === "angebot" && a\.anfrage/.test(lageQ) && /ANFRAGE_PHASE/.test(q("client/src/components/admin/ChefGlobalLage.tsx")), "F24 Global-Lage: eingereicht = wir sind dran, kein Nachfass-Entwurf");
  const priv = q("client/src/pages/privacy.tsx");
  ok(/id="pruefung-vor-dem-auftrag"/.test(priv) && /Sanktionslisten/.test(priv) && /Art\. 22 DSGVO findet nicht statt/.test(priv) && /LEGAL REVIEW REQUIRED: Rechtsgrundlage des Sanktionslisten-Abgleichs/.test(priv), "F24 Datenschutzerklärung VII a Nr. 7: Prüfung vor dem Auftrag (Zweck, Quellen, Mensch entscheidet, Rechtsgrundlagen, Aufbewahrung) — zur anwaltlichen Durchsicht markiert");
  const aendern = kapC.slice(kapC.indexOf("async function kapitalCAngabenBerichtigen("), kapC.indexOf("// E-505 (Justin 12.11.2026): DER KUNDE WÄHLT"));
  ok(/if \(anfrageAlt && ein\?\.angabenBerichtigen === true\) return kapitalCAngabenBerichtigen\(/.test(kapC) && /kapitalCKundePruefen\(kundeRoh, \{ ohneAusweis: true \}\)/.test(aendern) && !/parameter =|buergin =/.test(aendern) && /--angaben-berichtigen/.test(skript),
    "F24 Korrektur der Angaben nach dem Einreichen: nur der Kunde, vollständig (Skript --angaben-berichtigen) — Parameter und Bürgin bleiben");
}

// ═══ G LOKAL: der echte Weg — Prüfstand-Kopie auf 127.0.0.1 + lokaler Server (PRUEF_BASIS) ════════════════════════════════════════
if (LOKAL) lokal: {
  abschnitt("G", "G Der echte Weg — Skript, Stufe 1, Eingang, Sperren, Ablauf, Erinnerung, Freigeben, Stufe 2, Ablehnen");
  const { sqlPool } = await import("../server/lib/db-pool");
  const { berlinToday } = await import("../server/lib/fiaon-time");
  const { pdfText } = await import("../server/lib/fiaon-pdf-lesen");
  const KA = await import("../server/lib/fiaon-global-angebot-kapital-c-anfrage");
  const BASIS = PRUEF_BASIS;
  // Roboter-Wand: Anschluss = eine echte öffentliche Adresse (öffentliche DNS-Resolver — nie eine Kundenadresse), dazu ein normaler Browser.
  // Je Fall eine andere Adresse: Die Bremse des Servers zählt je Anschluss (Einreichen acht, Angaben zwölf in fünfzehn Minuten).
  const ANSCHLUESSE = ["9.9.9.9", "1.1.1.1", "8.8.8.8", "208.67.222.222", "149.112.112.112", "1.0.0.1", "8.8.4.4", "208.67.220.220"];
  let anschlussNr = Math.floor(Math.random() * ANSCHLUESSE.length);
  const naechsterAnschluss = () => ANSCHLUESSE[anschlussNr++ % ANSCHLUESSE.length];
  let keks = "";
  const http = async (pfad: string, ip: string, init: RequestInit = {}, mitKeks = false) => {
    const r = await fetch(`${BASIS}${pfad}`, { ...init, headers: { "X-Forwarded-For": ip, "User-Agent": UA, ...(mitKeks && keks ? { Cookie: keks } : {}), ...((init.headers as Record<string, string>) ?? {}) } });
    const roh = Buffer.from(await r.arrayBuffer());
    let j: any = null; try { j = JSON.parse(roh.toString("utf8")); } catch { /* PDF oder leer */ }
    return { status: r.status, j, roh, kopf: r.headers };
  };
  const post = (pfad: string, body: unknown, ip: string, mitKeks = false) => http(pfad, ip, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }, mitKeks);
  const warte = (ms: number) => new Promise((r) => setTimeout(r, ms));
  async function bis<T>(holen: () => Promise<T>, fertig: (x: T) => boolean, ms = 30_000): Promise<T> { const ende = Date.now() + ms; let x = await holen(); while (!fertig(x) && Date.now() < ende) { await warte(500); x = await holen(); } return x; }
  const objekt = (v: unknown): any => { if (v && typeof v === "object" && !Buffer.isBuffer(v)) return v; try { const x = JSON.parse(String(v ?? "")); return typeof x === "string" ? JSON.parse(x) : x; } catch { return {}; } };
  const tagIso = (v: unknown) => (v instanceof Date ? berlinToday(v) : String(v ?? "").slice(0, 10));
  const zeileDb = async (id: number) => {
    const [z] = (await sqlPool`SELECT id, angebot_ref, status, angenommen_am, text_hash, vertrag_pdf, schalter, parameter, kunde, auftrag_ref, gueltig_bis, verlauf, zurueckgezogen_grund FROM fiaon_global_angebote WHERE id = ${id}`) as any[];
    return { ...z, schalter: objekt(z?.schalter), parameter: objekt(z?.parameter), kunde: objekt(z?.kunde), verlauf: objekt(z?.verlauf) as any[], gueltig_bis: tagIso(z?.gueltig_bis) };
  };
  const aufgabe = async (schluessel: string) => { const [t] = (await sqlPool`SELECT status, ergebnis, titel, text, faellig_am FROM fiaon_betreiber_todos WHERE schluessel = ${schluessel} ORDER BY id DESC LIMIT 1`) as any[]; return t ? { ...t, faellig_am: tagIso(t.faellig_am) } : null; };
  const mails = async (event: string, ref: string) => (await sqlPool`SELECT status, grund, payload FROM fiaon_mail_log WHERE event = ${event} AND strpos(payload::text, ${ref}) > 0 ORDER BY created_at`) as any[];
  const tagPlus = (iso: string, n: number) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const heute = berlinToday();
  /** Der Augenblick „Tag um hh:mm Berliner Zeit“ — über formatToParts gesucht (Sommer- und Winterzeit). */
  const berlinUm = (tag: string, minuten: number) => { for (let h = -3; h <= 3; h++) { const d = new Date(Date.parse(`${tag}T00:00:00Z`) + (minuten - h * 60) * 60_000); if (C.kapitalCBerlinTag(d) === tag && C.kapitalCBerlinMinuten(d) === minuten) return d; } throw new Error(`berlinUm ${tag} ${minuten}`); };
  const stempel = Date.now().toString(36);
  const RAHMEN_G = { minUsd: 50_000, maxUsd: 250_000, schrittUsd: 5_000, gewaehltUsd: 150_000 };
  const PAR_G = { datenVomKunden: true, fastTrackWahl: true, buerginAktiv: true, buerginStandAm: "2026-12-01", rahmenWahl: RAHMEN_G, kostenLeise: true, pruefAnfrage: true, antwortWerktage: 3 };
  const ANGABEN_G = { vorname: "Erika", nachname: "Musterfrau", geburtsdatum: "1985-03-04", geburtsort: "Musterstadt", staatsangehoerigkeit: "deutsch", strasse: "Musterweg 7", plz: "12345", ort: "Musterstadt", land: "DE" };
  const kundeG = (fall: string) => ({ art: "privat", anrede: "Frau", vorname: "Erika", nachname: "Musterfrau", email: `e550-${fall}-${stempel}@beispiel.example` });
  const WER = "Prüfstand E-550";
  /** Das Anlege-Skript als eigener Prozess (der echte Weg) — Datei nur kurz im Temp-Ordner, gleich danach gelöscht. */
  const skript = (daten: unknown, schreiben: boolean) => {
    const datei = path.join(os.tmpdir(), `e550-g-${stempel}-${Math.random().toString(36).slice(2)}.json`);
    const vorschau = `${datei}.html`;
    writeFileSync(datei, JSON.stringify(daten));
    try {
      const r = spawnSync(path.join(WURZEL, "node_modules/.bin/tsx"), ["scripts/angebot-kapital-anlegen.ts", "--datei", datei, "--vorschau", vorschau, ...(schreiben ? ["--schreiben"] : [])], {
        cwd: WURZEL, encoding: "utf8", maxBuffer: 64 * 1024 * 1024,
        env: { PATH: process.env.PATH ?? "", HOME: process.env.HOME ?? "", TZ: "Europe/Berlin", CRONS: "aus", DATABASE_URL: String(process.env.DATABASE_URL), SESSION_SECRET: String(process.env.SESSION_SECRET ?? ""), APP_BASE_URL: BASIS },
      });
      return { status: r.status, aus: `${r.stdout ?? ""}\n${r.stderr ?? ""}` };
    } finally { rmSync(datei, { force: true }); rmSync(vorschau, { force: true }); }
  };
  /** Wie skript(), mit zusätzlichen Schaltern (z. B. --angaben-berichtigen) — immer mit --schreiben. */
  const skriptMit = (daten: unknown, extra: string[]) => {
    const datei = path.join(os.tmpdir(), `e550-g-${stempel}-${Math.random().toString(36).slice(2)}.json`);
    const vorschau = `${datei}.html`;
    writeFileSync(datei, JSON.stringify(daten));
    try {
      const r = spawnSync(path.join(WURZEL, "node_modules/.bin/tsx"), ["scripts/angebot-kapital-anlegen.ts", "--datei", datei, "--vorschau", vorschau, "--schreiben", ...extra], {
        cwd: WURZEL, encoding: "utf8", maxBuffer: 64 * 1024 * 1024,
        env: { PATH: process.env.PATH ?? "", HOME: process.env.HOME ?? "", TZ: "Europe/Berlin", CRONS: "aus", DATABASE_URL: String(process.env.DATABASE_URL), SESSION_SECRET: String(process.env.SESSION_SECRET ?? ""), APP_BASE_URL: BASIS },
      });
      return { status: r.status, aus: `${r.stdout ?? ""}\n${r.stderr ?? ""}` };
    } finally { rmSync(datei, { force: true }); rmSync(vorschau, { force: true }); }
  };
  const tokenFuer = async (id: number) => { const z = await zeileDb(id); return encodeURIComponent(KERN.angebotTokenErzeugen(String(z.angebot_ref), z.gueltig_bis)); };

  // G0 — Vorbedingungen: Prüfstand-Datenbank, lokaler Server, dasselbe SESSION_SECRET (gültig signierter Link ohne Angebot → 404).
  let bereit = !!process.env.SESSION_SECRET && process.env.SESSION_SECRET !== "pruefstand";
  ok(bereit, "G0 SESSION_SECRET gesetzt (wie beim lokalen Server, nicht die Vorgabe des Prüfstands)");
  try { await sqlPool`SELECT 1`; } catch (e) { bereit = false; ok(false, "G0 Prüfstand-Datenbank auf 127.0.0.1 erreichbar", e instanceof Error ? e.message : String(e)); }
  if (bereit) {
    try { await (await import("../server/lib/fiaon-global-mandat")).ensureGlobalMandat(); await KERN.ensureAngebotTabellen(); ok(true, "G0 Schema der Kopie wie in der Produktion (idempotent)"); }
    catch (e) { bereit = false; ok(false, "G0 Schema der Kopie (ensureGlobalMandat, ensureAngebotTabellen)", e instanceof Error ? e.message : String(e)); }
  }
  try {
    const leer = await http(`/api/fiaon/global/angebot/${encodeURIComponent(KERN.angebotTokenErzeugen("FIAON-IA-CPRUEF0", tagPlus(heute, 30)))}`, naechsterAnschluss());
    ok(leer.status === 404, "G0 lokaler Server antwortet, Links passen (gleiches SESSION_SECRET: gültig signiert, kein Angebot → 404)", leer.status);
    if (leer.status !== 404) bereit = false;
  } catch (e) { bereit = false; ok(false, `G0 lokaler Server erreichbar (${BASIS})`, e instanceof Error ? e.message : String(e)); }
  // Das Chefbüro wie in der Produktion: der Chef-Code öffnet die Tür (Inhaber, Stufe von „Freigeben“/„Ablehnen“).
  if (bereit) {
    const code = process.env.ADMIN_ACCESS_CODE || ((readFileSync(path.join(WURZEL, "server/routes/fiaon-admin-zugang.ts"), "utf8").match(/ADMIN_ACCESS_CODE \|\| "(\d{8})"/) ?? [])[1] ?? "");
    const zu = await fetch(`${BASIS}/api/fiaon/zugang/oeffnen`, { method: "POST", headers: { "Content-Type": "application/json", "X-Forwarded-For": "9.9.9.9", "User-Agent": UA }, body: JSON.stringify({ code }) });
    keks = ((zu.headers as any).getSetCookie?.() ?? [String(zu.headers.get("set-cookie") ?? "")]).map((c: string) => c.split(";")[0]).find((c: string) => c.startsWith("fiaon_admin=")) ?? "";
    ok(zu.status === 200 && !!keks, "G0 Chefbüro-Tür lokal geöffnet (POST /api/fiaon/zugang/oeffnen, wie in der Produktion)", zu.status);
    if (!keks) bereit = false;
  }
  if (!bereit) { console.log("  G übersprungen — Vorbedingungen fehlen (siehe G0)."); await sqlPool.end().catch(() => {}); break lokal; }

  // G1 — Anlegen über das Skript (pruefAnfrage + kostenLeise + antwortWerktage 3 + Regler 50.000–250.000 US-$; unterschriftFrei aus der Datei zählt nicht)
  const daten1 = { kunde: kundeG("g1"), buergin: BUERGIN, parameter: { ...PAR_G, unterschriftFrei: true } };
  const s1 = skript(daten1, true);
  const m1 = s1.aus.match(/Angelegt: (FIAON-IA-C[0-9A-F]+) \(id (\d+)\)/);
  ok(s1.status === 0 && !!m1, "G1 Skript --schreiben legt an (exit 0, „Angelegt: … (id …)“)", s1.aus.slice(-600));
  ok(/Kosten leise \(E-550\): an/.test(s1.aus) && /Prüfung vor dem Auftrag \(E-550\): an — der Kunde reicht zur Prüfung ein/.test(s1.aus) && /Antwort zugesagt \(E-550\): innerhalb von ein bis drei Werktagen/.test(s1.aus)
    && /Unterschrift \(E-550\): bleibt gesperrt bis „Freigeben“/.test(s1.aus) && /Zurückgelesen \(E-550\): Prüfung vor dem Auftrag an \(Antwort innerhalb von ein bis drei Werktagen\) · Kosten leise an · Unterschrift gesperrt\./.test(s1.aus),
    "G1 Laufzusammenfassung: je eine Zeile für „Kosten leise“, Prüfung vor dem Auftrag, Werktage; Unterschrift gesperrt; zurückgelesen");
  if (!m1) { await sqlPool.end().catch(() => {}); break lokal; }
  const id1 = Number(m1[2]); const ref1 = m1[1]; const ip1 = naechsterAnschluss();
  const z1 = await zeileDb(id1);
  ok(z1.status === "offen" && z1.parameter.pruefAnfrage === true && z1.parameter.kostenLeise === true && z1.parameter.antwortWerktage === 3 && z1.parameter.unterschriftFrei === false && z1.parameter.rahmenWahl?.maxUsd === 250_000
    && (z1.verlauf ?? []).some((v: any) => v?.pruefAnfrage === true), "G1 in der Datenbank: Schalter gesetzt, Unterschrift gesperrt, Regler 50.000–250.000 US-$, Marke „an“ im Verlauf", z1.parameter);
  const T1 = await tokenFuer(id1);

  // G2 — Stufe 1 vor den Angaben
  const g2 = await http(`/api/fiaon/global/angebot/${T1}`, ip1);
  ok(g2.status === 200 && g2.j?.pruefAnfrage?.stand === "offen" && g2.j.pruefAnfrage.einreichenBereit === false && g2.j.pruefAnfrage.einreichenGesperrt === A.stufe1.fehltAngaben && g2.j.annahmeBereit === false,
    "G2 Stufe 1 ohne Angaben: Stand „offen“, Einreichen gesperrt mit „Bitte tragen Sie zuerst oben Ihre Angaben ein …“, keine Unterschrift", g2.j?.error ?? g2.j?.pruefAnfrage);
  ok(g2.j?.seite?.kostenLeise === true && String(g2.j?.seite?.fastTrack?.kaestchen?.text ?? "").startsWith("Fast-Track dazubuchen") && g2.j?.seite?.weg?.titel === "Ihr Weg zur Auszahlung." && g2.j?.rahmen?.minUsd === 50_000 && g2.j?.rahmen?.maxUsd === 250_000,
    "G2 „Kosten leise“ auf der Seite (Schlüssel, Kästchen, „Ihr Weg zur Auszahlung.“) und der Regler 50.000–250.000 US-$");

  // G3 — Regler und Angaben über die echten Routen
  const g3r = await post(`/api/fiaon/global/angebot/${T1}/kapital-rahmen`, { usd: 200_000 }, ip1);
  const g3a = await post(`/api/fiaon/global/angebot/${T1}/kapital-angaben`, ANGABEN_G, ip1);
  const g3 = await http(`/api/fiaon/global/angebot/${T1}`, ip1);
  ok(g3r.status === 200 && g3a.status === 200 && g3.j?.pruefAnfrage?.einreichenBereit === true && g3.j?.rahmen?.gewaehltUsd === 200_000 && g3.j?.annahmeBereit === false,
    "G3 Rahmen 200.000 US-$ und Angaben gespeichert → Einreichen frei, Unterschrift weiter gesperrt", [g3r.j?.error ?? g3r.status, g3a.j?.error ?? g3a.status]);

  // G4 — in Stufe 1 schließt kein Klick einen Vertrag
  const g4 = await post(`/api/fiaon/global/angebot/${T1}/annehmen`, { laufzeitJahre: 12, llc: { wunsch: "MUSTER VENTURES", alternative1: "", alternative2: "" }, gelesen: true, sofortBeginn: true, fastTrack: true, unterschrift: { art: "getippt", name: "Erika Musterfrau" }, textHash: g3.j?.textHash }, ip1);
  ok(g4.status === 409 && (await zeileDb(id1)).status === "offen", "G4 Stufe 1: POST annehmen → 409, das Angebot bleibt offen (kein Vertrag)", g4.j);

  // G5 — Zur Prüfung einreichen (mit falschem Rahmen erst 409, dann richtig)
  const body5 = { laufzeitJahre: 12, llc: { wunsch: "Muster Ventures", alternative1: "Alpha Muster", alternative2: "" }, fastTrack: true, rahmenUsd: 200_000, textHash: g3.j?.textHash, falle: "" };
  const g5x = await post(`/api/fiaon/global/angebot/${T1}/kapital-pruefung`, { ...body5, rahmenUsd: 155_000 }, ip1);
  ok(g5x.status === 409 && g5x.j?.code === "GEAENDERT", "G5 anderer Rahmen als am Angebot → 409 GEAENDERT (eingereicht wird genau, was der Kunde sieht)", g5x.j);
  const vorEin = Date.now();
  const g5 = await post(`/api/fiaon/global/angebot/${T1}/kapital-pruefung`, body5, ip1);
  ok(g5.status === 200 && g5.j?.ok === true && g5.j?.eingereicht === true && g5.j?.pruefAnfrage?.stand === "eingereicht" && g5.j?.pruefAnfrage?.eingang?.titel === "Danke, Frau Musterfrau. Ihre Angaben sind bei uns.",
    "G5 POST kapital-pruefung → 200, Stand „eingereicht“, Eingangsansicht in der Antwort", g5.j?.error ?? g5.status);
  const z5 = await zeileDb(id1); const a5 = z5.schalter?.pruefAnfrage ?? {};
  const f5 = CA.kapitalCAnfrageFristen(String(a5.am), 3);
  ok(z5.status === "offen" && a5.wahl?.laufzeitJahre === 12 && a5.wahl?.llc?.wunsch === "MUSTER VENTURES LLC" && a5.wahl?.llc?.alternative1 === "ALPHA MUSTER LLC" && a5.wahl?.fastTrack === true && a5.rahmenUsd === 200_000
    && a5.faelligAm === f5.faelligAm && a5.erinnerungAm === f5.erinnerungAm && Date.parse(a5.am) >= vorEin - 5000 && a5.ip === ip1 && z5.gueltig_bis >= a5.faelligAm,
    "G5 schalter.pruefAnfrage: Auswahl (Vollnamen), Fast-Track, Rahmen, zugesagter Werktag; Status bleibt „offen“; gültig mindestens bis zum zugesagten Tag", a5);
  const [teile5] = (await sqlPool`SELECT count(*)::int AS n, count(bestell_ref)::int AS b FROM fiaon_global_angebot_teile WHERE angebot_id = ${id1}`) as any[];
  const [akten5] = (await sqlPool`SELECT count(*)::int AS n FROM fiaon_global_auftraege WHERE angebot_id = ${id1}`) as any[];
  ok(z5.angenommen_am === null && z5.auftrag_ref === null && !z5.vertrag_pdf && Number(teile5.b) === 0 && Number(akten5.n) === 0, "G5 kein Vertrag: kein angenommen_am, kein Vertrags-PDF, keine Bestellung, keine Akte", { teile5, akten5 });

  // G6 — Doppelklick: dieselbe Antwort, nichts doppelt
  const g6 = await post(`/api/fiaon/global/angebot/${T1}/kapital-pruefung`, body5, ip1);
  const v6 = (await zeileDb(id1)).verlauf ?? [];
  ok(g6.status === 200 && g6.j?.schon === true && g6.j?.pruefAnfrage?.stand === "eingereicht" && v6.filter((v: any) => String(v?.was ?? "").startsWith("Zur Prüfung eingereicht")).length === 1,
    "G6 zweiter Klick → 200 schon:true, genau ein Verlaufseintrag „Zur Prüfung eingereicht“", g6.j?.error ?? g6.status);

  // G7 — Nacharbeit: Eingangsmail (ohne Brevo „fehlgeschlagen“, im Mailprotokoll), Aufgabe fällig am zugesagten Werktag, Mail an js@ versucht
  const n7 = await bis(async () => ({ a: (await zeileDb(id1)).schalter?.pruefAnfrage ?? {}, ml: await mails("global_kapital_c_anfrage_eingang", ref1) }),
    (x) => x.ml.length >= 1 && !!x.a.aufgabeAm && Number(x.a.pruefMailVersuche ?? 0) >= 1);
  const ml7 = n7.ml[0] ? { ...n7.ml[0], payload: objekt(n7.ml[0].payload) } : null;
  ok(n7.ml.length === 1 && ml7?.status === "fehlgeschlagen" && ml7.payload?.angebot === ref1 && ml7.payload?.betreff === `Ihre Angaben sind bei uns (${ref1})` && !/https?:/.test(JSON.stringify(ml7.payload)) && Number(n7.a.eingangVersuche) === 1 && !n7.a.eingangMailAm,
    "G7 Mailprotokoll global_kapital_c_anfrage_eingang „fehlgeschlagen“ (ohne Brevo), Betreff „Ihre Angaben sind bei uns (<Ref>)“, kein Link im Protokoll, Versuch 1, Marke zurück", { ml7, a: n7.a });
  const mail7 = CA.kapitalCAnfrageEingangMail({ ref: ref1, kunde: z5.kunde, parameter: KS.kapitalCDatenAus(await KERN.angebotLesen({ id: id1 }) as any).parameter, anfrage: CA.kapitalCAnfrageAus(z5.schalter)!, ansprech: null });
  ok(mail7.absaetze[1] === "Wir prüfen Ihre Angaben jetzt intern und melden uns innerhalb von ein bis drei Werktagen mit unserer Entscheidung. Sie sind zu nichts verpflichtet und zahlen nichts — erst Ihre Unterschrift nach unserer Freigabe macht daraus einen Auftrag." && mail7.knopf === "Ihr Angebot ansehen",
    "G7 die Eingangsmail dieser Anfrage: Werktage-Satz, „zu nichts verpflichtet und zahlen nichts“ (kein „Bis dahin“), Knopf „Ihr Angebot ansehen“", mail7.absaetze);
  const auf7 = await aufgabe(`global:${ref1}:kapital-anfrage`);
  ok(!!auf7 && auf7.status !== "erledigt" && auf7.faellig_am === f5.faelligAm && String(auf7.titel).endsWith(`entscheiden bis ${kapitalTag(f5.faelligAm)}`)
    && String(auf7.text).includes(`ZUGESAGT: Entscheidung an den Kunden binnen drei Werktagen — spätestens ${CA.kapitalCWochentagLang(f5.faelligAm)}.`) && String(auf7.text).includes("PRÜFEN: Sanktionslisten"),
    "G7 Aufgabe global:<Ref>:kapital-anfrage — fällig GENAU am zugesagten Werktag, ZUGESAGT-Zeile mit Wochentag, Prüfliste", auf7);
  ok(Number(n7.a.pruefMailVersuche) === 1 && !n7.a.pruefMailAm, "G7 Mail „Zur Prüfung (vor dem Auftrag)“ an js@ ohne Brevo nicht raus — Versuch gezählt, Marke zurück", n7.a);
  const l7 = await http("/api/fiaon/admin/global/angebote", ip1, {}, true);
  const e7 = (l7.j?.angebote ?? []).find((x: any) => x.ref === ref1);
  ok(l7.status === 200 && e7?.anfrage?.stand === "eingereicht" && String(e7.anfrage.zeile).startsWith("Prüfung angefragt am") && String(e7.anfrage.zeile).includes(`Entscheidung zugesagt bis ${CA.kapitalCWochentagLang(f5.faelligAm)}`)
    && e7.knoepfe?.anfrageFreigeben === null && e7.knoepfe?.anfrageAblehnen === null && e7.anfrage.angaben?.[0]?.wert === "Frau Erika Musterfrau" && e7.anfrage.auswahl?.zeilen?.some((z: any) => String(z.wert).startsWith("200.000")),
    "G7 Chefbüro-Liste (GET /admin/global/angebote): Block „eingereicht“, Zeile mit Zusage, Angaben, Auswahl, Freigeben/Ablehnen frei", e7?.anfrage ?? l7.status);

  // G8 — Sperren nach dem Einreichen (409 mit ruhigen Sätzen), die Seite zeigt die Eingangsansicht
  const g8a = await post(`/api/fiaon/global/angebot/${T1}/kapital-angaben`, { ...ANGABEN_G, ort: "Anderswo" }, ip1);
  const g8r = await post(`/api/fiaon/global/angebot/${T1}/kapital-rahmen`, { usd: 100_000 }, ip1);
  ok(g8a.status === 409 && g8a.j?.code === "ANFRAGE" && g8a.j?.error === A.meldung.angabenEingereicht && g8r.status === 409 && g8r.j?.code === "ANFRAGE" && g8r.j?.error === A.meldung.rahmenEingereicht,
    "G8 Angaben und Rahmen → 409 ANFRAGE („… liegt uns zur Prüfung vor … schreiben Sie uns bitte kurz“)", [g8a.j, g8r.j]);
  const g8 = await http(`/api/fiaon/global/angebot/${T1}`, ip1);
  ok(g8.j?.pruefAnfrage?.stand === "eingereicht" && g8.j?.annahmeBereit === false && g8.j?.angaben?.gesperrt === A.eingang.angaben && g8.j?.konditionen?.laufzeitVorschlagJahre === 12 && g8.j?.llcVorschlag?.wunsch === "MUSTER VENTURES",
    "G8 die Seite: Eingangsansicht, keine Unterschrift, Angaben fest, Laufzeit und Name aus der Anfrage", g8.j?.pruefAnfrage?.stand);

  // G9 — Ablauf: eine wartende Anfrage läuft nicht ab (Status, Link, „gültig halten“ vor dem Ablauf-Lauf); eine nicht eingereichte schon
  await sqlPool`UPDATE fiaon_global_angebote SET gueltig_bis = ${tagPlus(heute, -30)}::date WHERE id = ${id1}`;
  const g9 = await http(`/api/fiaon/global/angebot/${T1}`, ip1);
  ok(g9.status === 200 && g9.j?.pruefAnfrage?.stand === "eingereicht" && KERN.angebotStatusAus(await KERN.angebotLesen({ id: id1 }) as any) === "offen", "G9 „gültig bis“ vor 30 Tagen: Link offen (200), Status „offen“ — die Anfrage wartet", g9.status);
  const id3 = (await KS.kapitalCAnlegen({ kunde: kundeG("g9"), buergin: BUERGIN, parameter: PAR_G }, WER) as any).id as number;
  await sqlPool`UPDATE fiaon_global_angebote SET gueltig_bis = ${tagPlus(heute, -1)}::date WHERE id = ${id3}`;
  const gehalten = await KA.kapitalCAnfrageGueltigHalten(heute);
  const z9 = await zeileDb(id1);
  ok(gehalten >= 1 && z9.gueltig_bis === tagPlus(heute, 1) && (z9.verlauf ?? []).some((v: any) => /wird gehalten, solange die Anfrage auf die Entscheidung wartet/.test(String(v?.was ?? ""))), "G9 kapitalCAnfrageGueltigHalten: „gültig bis“ = MORGEN (kein Fenster nach Mitternacht), ein Satz im Verlauf", { gehalten, g: z9.gueltig_bis });
  // G9b (Nachbesserung, Gegenprüfung Code): 105 freigegebene, nie unterschriebene, abgelaufene Angebote mit KLEINERER id (negativ, nur in der
  // Kopie, gleich wieder weg) dürfen die wartende Anfrage nicht aus dem LIMIT drängen — „gültig halten“ und der Stundenlauf wählen schon in SQL.
  const vorlage = await zeileDb(id1);
  const lockvogel = { ...vorlage.schalter, pruefAnfrage: { ...vorlage.schalter.pruefAnfrage, freigegeben: { am: "2026-11-01T09:00:00.000Z", von: WER, gueltigBis: "2026-11-08" } } };
  try {
    await sqlPool`
      INSERT INTO fiaon_global_angebote (id, angebot_ref, person_id, fassung, kunde, parameter, buergin, pruefbericht, status, gueltig_bis, erstellt_von, verlauf, schalter)
      SELECT -900000 - g, 'FIAON-IA-CLOCK' || g, NULL, fassung, kunde, parameter, buergin, pruefbericht, 'abgelaufen', ${tagPlus(heute, -20)}::date, ${WER}, '[]'::jsonb, ${sqlPool.json(lockvogel as any)}
        FROM fiaon_global_angebote, generate_series(1, 105) AS g WHERE id = ${id1}`;
    await sqlPool`UPDATE fiaon_global_angebote SET gueltig_bis = ${tagPlus(heute, -2)}::date WHERE id = ${id1}`;
    const [n9] = (await sqlPool`SELECT count(*)::int AS n FROM fiaon_global_angebote WHERE id <= -900001 AND id >= -900105`) as any[];
    await KA.kapitalCAnfrageGueltigHalten(heute);
    ok(Number(n9?.n) === 105 && (await zeileDb(id1)).gueltig_bis === tagPlus(heute, 1), "G9b 105 freigegeben-abgelaufene Zeilen mit kleinerer id davor: die wartende Anfrage wird trotzdem gehalten (Auswahl schon in SQL)", { n: n9?.n, g: (await zeileDb(id1)).gueltig_bis });
  } finally {
    await sqlPool`DELETE FROM fiaon_global_angebote WHERE id <= -900001 AND id >= -900105 AND erstellt_von = ${WER}`;
  }
  await KERN.globalAngebotLauf();
  ok((await zeileDb(id1)).status === "offen" && (await zeileDb(id3)).status === "abgelaufen", "G9 globalAngebotLauf: die wartende Anfrage bleibt offen — ein nicht eingereichtes Angebot läuft wie bisher ab", [(await zeileDb(id1)).status, (await zeileDb(id3)).status]);

  // G10 — EINE Erinnerung an Justin am Werktag nach der Zusage (Zusage hier in der Kopie auf gestern verlegt — nur dieses Angebot)
  await sqlPool`UPDATE fiaon_global_angebote SET schalter = jsonb_set(jsonb_set(schalter, '{pruefAnfrage,faelligAm}', to_jsonb(${tagPlus(heute, -1)}::text)), '{pruefAnfrage,erinnerungAm}', to_jsonb(${heute}::text)) WHERE id = ${id1}`;
  const jetzt10 = berlinUm(heute, 9 * 60);
  await KA.kapitalCAnfrageLauf(jetzt10);
  const z10 = await zeileDb(id1); const auf10 = await aufgabe(`global:${ref1}:kapital-anfrage`);
  await KA.kapitalCAnfrageLauf(jetzt10);
  const z10b = await zeileDb(id1);
  ok(!!z10.schalter?.pruefAnfrage?.erinnertAm && /ERINNERUNG: Erinnerung: Erika Musterfrau wartet auf deine Entscheidung/.test(String(auf10?.text ?? "")) && z10b.schalter?.pruefAnfrage?.erinnertAm === z10.schalter?.pruefAnfrage?.erinnertAm
    && (z10b.verlauf ?? []).filter((v: any) => /^Erinnerung an Justin/.test(String(v?.was ?? ""))).length === 1, "G10 kapitalCAnfrageLauf: genau eine Erinnerung (Marke, Satz in der Aufgabe, ein Verlaufseintrag) — der zweite Lauf erinnert nicht noch einmal", { e: z10.schalter?.pruefAnfrage?.erinnertAm, t: String(auf10?.text ?? "").slice(-160) });

  // G11 — Chefbüro „Freigeben“ (Entwurf scheitert lokal → Text zum Kopieren), Unterschrift offen, gültig ≥ heute + 7
  const g11 = await post(`/api/fiaon/admin/global/angebote/${id1}/kapital-anfrage-freigeben`, {}, ip1, true);
  const z11 = await zeileDb(id1); const fg = z11.schalter?.pruefAnfrage?.freigegeben ?? {};
  ok(g11.status === 200 && g11.j?.ok === true && g11.j?.entwurf?.ok === false && g11.j?.entwurf?.grund === "Gmail ist auf diesem Server nicht eingerichtet" && /^Betreff: Ihre Auswahl ist freigegeben \(FIAON-IA-C[0-9A-F]+\)\n\nSehr geehrte Frau Musterfrau,\n\ngute Nachricht:/.test(String(g11.j?.entwurf?.text ?? ""))
    && String(g11.j?.entwurf?.text).includes(`${BASIS}/business/angebot/`) && /^Freigegeben — der Kunde kann jetzt unterschreiben/.test(String(g11.j?.meldung)), "G11 POST …/kapital-anfrage-freigeben → ok, Entwurf in js@ scheitert lokal → Text zum Kopieren (gute Nachricht, Link)", g11.j);
  ok(z11.parameter.unterschriftFrei === true && !!fg.am && fg.gueltigBis >= tagPlus(heute, 7) && z11.gueltig_bis === fg.gueltigBis && /^nicht angelegt: Gmail/.test(String(fg.entwurf ?? "")) && (await aufgabe(`global:${ref1}:kapital-anfrage`))?.status === "erledigt",
    "G11 in der Datenbank: Unterschrift offen, freigegeben {am, von, gültig bis ≥ heute + 7}, Stand des Entwurfs, Aufgabe der Entscheidung erledigt", { fg, g: z11.gueltig_bis });
  const mit11 = await aufgabe(`global:${ref1}:kapital-anfrage-mitteilen`);
  ok(!!mit11 && mit11.status !== "erledigt" && mit11.faellig_am === heute && String(mit11.titel).includes("Entscheidung an Erika Musterfrau senden (freigegeben)") && String(mit11.text).includes("NICHT anlegen (Gmail ist auf diesem Server nicht eingerichtet)")
    && String(mit11.text).includes("Betreff: Ihre Auswahl ist freigegeben") && String(mit11.text).includes("gute Nachricht:"),
    "G11 Aufgabe „Entscheidung senden“: offen, fällig heute (die Zusage war gestern), mit dem Text zum Kopieren samt Betreff — der Kunde erfährt es nur über Justins Mail", mit11);
  const g11b = await post(`/api/fiaon/admin/global/angebote/${id1}/kapital-anfrage-freigeben`, {}, ip1, true);
  const l11 = await http("/api/fiaon/admin/global/angebote", ip1, {}, true);
  const e11 = (l11.j?.angebote ?? []).find((x: any) => x.ref === ref1);
  ok(g11b.status === 200 && g11b.j?.schon === true && e11?.anfrage?.stand === "freigegeben" && /gute Nachricht/.test(String(e11.anfrage.entwurfText ?? "")) && String(e11.knoepfe?.anfrageFreigeben ?? "").startsWith("Schon freigegeben"),
    "G11 zweiter Klick → schon; Liste: Stand „freigegeben“, Text zum Kopieren am Angebot, Knöpfe zu", e11?.anfrage?.stand);

  // G12 — Stufe 2: normaler Abschluss, vorbelegt, Rahmen fest auf dem freigegebenen Wert
  const T1b = await tokenFuer(id1);
  const g12 = await http(`/api/fiaon/global/angebot/${T1b}`, ip1);
  const dNormal = KS.kapitalCDatenAus({ ...(await KERN.angebotLesen({ id: id1 }) as any), parameter: (() => { const p = { ...z11.parameter }; delete p.pruefAnfrage; delete p.antwortWerktage; delete p.kostenLeise; return p; })(), schalter: null });
  ok(g12.status === 200 && g12.j?.pruefAnfrage?.stand === "freigegeben" && g12.j?.annahmeBereit === true && g12.j?.annahme?.knopf === KAPITAL_KNOPF && g12.j?.pruefAnfrage?.kopfHinweis === A.stufe2.kopfHinweis
    && g12.j?.pruefAnfrage?.vorbelegung?.fastTrack === true && g12.j?.konditionen?.laufzeitVorschlagJahre === 12 && g12.j?.rahmen?.gewaehltUsd === 200_000 && g12.j?.textHash === KS.kapitalCSichtHash(dNormal),
    "G12 Stufe 2: Unterschrift frei, Knopf KAPITAL_KNOPF, Kopf-Hinweis, vorbelegt (Laufzeit, Fast-Track), Fingerabdruck = normales C mit denselben Parametern", g12.j?.error ?? g12.j?.pruefAnfrage?.stand);
  const g12r = await post(`/api/fiaon/global/angebot/${T1b}/kapital-rahmen`, { usd: 250_000 }, ip1);
  const g12a = await post(`/api/fiaon/global/angebot/${T1b}/kapital-angaben`, ANGABEN_G, ip1);
  ok(g12r.status === 409 && g12r.j?.code === "ANFRAGE" && g12r.j?.error === A.meldung.rahmenFreigegeben && g12a.status === 409 && g12a.j?.error === A.meldung.angabenFreigegeben,
    "G12 Rahmen und Angaben nach der Freigabe fest (409: „Ihre Auswahl ist freigegeben, so wie Sie sie eingereicht haben …“)", [g12r.j, g12a.j]);

  // G13 — Stufe 2 annehmen: der Klick schließt den Vertrag sofort, wie bei einem normalen C (Bestellung, Rechnung, Akte, Vertragsbestätigung)
  const ip13 = naechsterAnschluss();
  const g13 = await post(`/api/fiaon/global/angebot/${T1b}/annehmen`, { laufzeitJahre: 12, llc: { wunsch: "MUSTER VENTURES", alternative1: "ALPHA MUSTER", alternative2: "" }, gelesen: true, sofortBeginn: true, fastTrack: true, unterschrift: { art: "getippt", name: "Erika Musterfrau" }, textHash: g12.j?.textHash, falle: "" }, ip13);
  const z13 = await zeileDb(id1);
  ok(g13.status === 200 && g13.j?.ok === true && !g13.j?.eingereicht && !!g13.j?.privat && typeof g13.j?.vertragUrl === "string" && z13.status === "angenommen" && Math.abs(new Date(z13.angenommen_am).getTime() - Date.now()) < 5 * 60_000,
    "G13 POST annehmen in Stufe 2 → 200 mit der Fertig-Ansicht (Vertrag als PDF); in der Datenbank „angenommen“ — der Vertrag ist geschlossen", g13.j?.error ?? { s: g13.status, k: Object.keys(g13.j ?? {}).slice(0, 12) });
  ok(z13.text_hash === KS.kapitalCTextHash(dNormal) && !!z13.schalter?.pruefAnfrage?.freigegeben && z13.schalter?.laufzeitJahre === 12 && z13.schalter?.fastTrack === true && !!z13.vertrag_pdf && Buffer.from(z13.vertrag_pdf).subarray(0, 4).toString() === "%PDF",
    "G13 Prüfsumme = normales C mit denselben Parametern; die Anfrage bleibt am Vertrag (schalter.pruefAnfrage), Wahl gespeichert, Vertrags-PDF", { h: z13.text_hash?.slice(0, 12), n: KS.kapitalCTextHash(dNormal).slice(0, 12) });
  const t13 = await bis(async () => { const [t] = (await sqlPool`SELECT bestell_ref FROM fiaon_global_angebot_teile WHERE angebot_id = ${id1} AND nr = 1`) as any[]; const z = await zeileDb(id1); return { t, auftrag: z.auftrag_ref }; }, (x) => !!x.t?.bestell_ref && !!x.auftrag, 45_000);
  const [akte13] = t13.t?.bestell_ref ? (await sqlPool`SELECT ref FROM fiaon_global_auftraege WHERE ref = ${String(t13.t.bestell_ref)}`) as any[] : [null];
  const [app13] = t13.t?.bestell_ref ? (await sqlPool`SELECT payment_reference FROM fiaon_applications WHERE ref = ${String(t13.t.bestell_ref)}`) as any[] : [null];
  ok(!!t13.t?.bestell_ref && t13.auftrag === t13.t.bestell_ref && !!akte13 && !!app13?.payment_reference, "G13 wie ein normales C: Bestellzeile (Teil 1), Akte, Rechnung mit Verwendungszweck", { t13, app13 });
  const ml13 = await bis(() => mails("global_kapital_c_vertrag", ref1), (x) => x.length >= 1, 20_000);
  const text13 = flach(await pdfText(Buffer.from(z13.vertrag_pdf)).catch(() => ""));
  ok(ml13.length >= 1 && ml13.every((m: any) => m.status === "fehlgeschlagen") && /Erika Musterfrau/.test(text13) && /MUSTER VENTURES LLC/.test(text13) && !/Zur Prüfung einreichen|Prüfung vor dem Auftrag/.test(text13),
    "G13 Vertragsbestätigung versucht (ohne Brevo fehlgeschlagen); das PDF trägt Name und Gesellschaft — die Vorprüfung steht nicht im Vertrag", ml13);
  const g13s = await http(`/api/fiaon/global/angebot/${T1b}`, ip13);
  ok(g13s.status === 200 && g13s.j?.status === "angenommen" && !!g13s.j?.privat && !g13s.j?.pruefAnfrage, "G13 der Link danach: die Fertig-Ansicht nach der Annahme (kein Formular mehr)", g13s.j?.error ?? g13s.status);

  // G14 — zweites Angebot: Abbruch des Skripts nach dem Einreichen, dann „Ablehnen“ → ruhige Seite, nichts mehr möglich
  const an14 = await KS.kapitalCAnlegen({ kunde: kundeG("g14"), buergin: BUERGIN, parameter: PAR_G }, WER) as any;
  const id14 = Number(an14.id); const ref14 = String(an14.ref); const ip14 = naechsterAnschluss();
  const T14 = await tokenFuer(id14);
  await post(`/api/fiaon/global/angebot/${T14}/kapital-angaben`, ANGABEN_G, ip14);
  const g14e = await post(`/api/fiaon/global/angebot/${T14}/kapital-pruefung`, { laufzeitJahre: 10, llc: { wunsch: "Muster Horizon", alternative1: "", alternative2: "" }, fastTrack: false, rahmenUsd: 150_000 }, ip14);
  ok(g14e.status === 200 && g14e.j?.pruefAnfrage?.stand === "eingereicht", "G14 zweites Angebot eingereicht (ohne Fast-Track)", g14e.j?.error ?? g14e.status);
  const s14 = skript({ kunde: kundeG("g14"), buergin: BUERGIN, parameter: PAR_G }, true);
  ok(s14.status === 2 && /ABBRUCH \(E-550\): FIAON-IA-C[0-9A-F]+ wurde am .* zur Prüfung eingereicht/.test(s14.aus) && (await zeileDb(id14)).schalter?.pruefAnfrage?.wahl?.laufzeitJahre === 10,
    "G14 Skript nach dem Einreichen: Abbruch (exit 2, „… zur Prüfung eingereicht …“), nichts geschrieben", s14.aus.slice(-400));
  // Zurückziehen (Stufe Leitung) sperrt die wartende Anfrage — schließen geht nur über „Ablehnen“
  const g14z = await post(`/api/fiaon/admin/global/angebote/${id14}/zurueckziehen`, { grund: "Prüfstand: nicht über diesen Weg" }, ip14, true);
  ok(g14z.status === 409 && g14z.j?.error === A.chef.zurueckziehenNicht && (await zeileDb(id14)).status === "offen", "G14 Zurückziehen einer wartenden Anfrage → 409 (nur „Ablehnen“ schließt sie, mit ruhigem Satz und Entwurf)", g14z.j);
  // Die Global-Lage: wir sind dran, kein Nachfass-Entwurf
  const lage14 = await http("/api/fiaon/chef/global-lage", ip14, {}, true);
  const m14 = (lage14.j?.mandanten ?? []).find((m: any) => m.angebotRef === ref14);
  ok(lage14.status === 200 && m14?.anfrageWartet === true && m14?.nachfass === null && /^Zur Prüfung eingereicht/.test(String(m14?.schritt?.schritt)), "G14 Global-Lage: „Zur Prüfung eingereicht — …“, kein Nachfass-Entwurf", m14 ? { s: m14.schritt?.schritt, n: m14.nachfass } : lage14.status);
  // Korrektur der Angaben nach dem Einreichen (Skript --angaben-berichtigen): nur der Kunde, vollständig; Rahmen und Auswahl bleiben
  const s14k = skriptMit({ kunde: { ...kundeG("g14"), ...ANGABEN_G, geburtsort: "Musterhausen" }, buergin: BUERGIN, parameter: PAR_G }, ["--angaben-berichtigen"]);
  const z14k = await zeileDb(id14);
  ok(s14k.status === 0 && /Angaben berichtigt \(E-550\)/.test(s14k.aus) && z14k.kunde?.geburtsort === "Musterhausen" && z14k.schalter?.pruefAnfrage?.wahl?.laufzeitJahre === 10 && z14k.parameter?.rahmenWahl?.gewaehltUsd === 150_000
    && (z14k.verlauf ?? []).some((v: any) => /^Angaben berichtigt nach dem Einreichen \([^)]*geburtsort[^)]*\)/.test(String(v?.was ?? "")) && !/Musterhausen/.test(String(v?.was ?? ""))),
    "G14 Korrektur der Angaben nach dem Einreichen (--angaben-berichtigen): Geburtsort berichtigt, Auswahl und Rahmen wie eingereicht, Verlauf nennt nur das Feld", s14k.aus.slice(-300));
  const s14x = skriptMit({ kunde: kundeG("g14"), buergin: BUERGIN, parameter: PAR_G }, ["--angaben-berichtigen"]);
  ok(s14x.status === 1 && /Korrektur der Angaben — bitte vollständig/.test(s14x.aus), "G14 Korrektur nur vollständig (ohne Geburtsdatum und Anschrift: Fehler, nichts geschrieben)", s14x.aus.slice(-200));
  // Ablehnen nur mit sachlichem Grund
  const g14o = await post(`/api/fiaon/admin/global/angebote/${id14}/kapital-anfrage-ablehnen`, {}, ip14, true);
  const g14s0 = await post(`/api/fiaon/admin/global/angebote/${id14}/kapital-anfrage-ablehnen`, { grundArt: "Sonstiges", notiz: "" }, ip14, true);
  ok(g14o.status === 400 && g14o.j?.error === A.chef.grundFehlt && g14s0.status === 400 && g14s0.j?.error === A.chef.sonstigesFehlt && (await zeileDb(id14)).status === "offen", "G14 Ablehnen ohne Grund → 400; „Sonstiges“ ohne Notiz → 400; das Angebot bleibt offen", [g14o.j?.error, g14s0.j?.error]);
  const g14 = await post(`/api/fiaon/admin/global/angebote/${id14}/kapital-anfrage-ablehnen`, { grundArt: "Sonstiges", notiz: "Prüfstand: Musterfall" }, ip14, true);
  const z14 = await zeileDb(id14);
  ok(g14.status === 200 && g14.j?.ok === true && g14.j?.entwurf?.ok === false && /vielen Dank für Ihr Interesse und Ihre Angaben/.test(String(g14.j?.entwurf?.text ?? "")) && !/Musterfall/.test(String(g14.j?.entwurf?.text ?? ""))
    && z14.status === "zurueckgezogen" && z14.schalter?.pruefAnfrage?.abgelehnt?.grund === "Sonstiges: Prüfstand: Musterfall" && z14.gueltig_bis >= heute && (await aufgabe(`global:${ref14}:kapital-anfrage`))?.status === "erledigt",
    "G14 POST …/kapital-anfrage-ablehnen (sachlicher Grund) → zurückgezogen, Grund nur intern, höflicher Entwurf ohne Grund (lokal als Text), Aufgabe der Entscheidung erledigt", g14.j);
  const mit14 = await aufgabe(`global:${ref14}:kapital-anfrage-mitteilen`);
  ok(!!mit14 && mit14.status !== "erledigt" && String(mit14.titel).includes("(abgelehnt)") && String(mit14.text).includes("Betreff: Ihr Angebot bei FIAON Global") && !String(mit14.text).includes("Musterfall"),
    "G14 Aufgabe „Entscheidung senden“ nach dem Ablehnen: offen, mit dem höflichen Text (ohne Grund) zum Kopieren", mit14?.titel);
  const g14s = await http(`/api/fiaon/global/angebot/${T14}`, ip14);
  ok(g14s.status === 410 && g14s.j?.code === "ANFRAGE_ABGELEHNT" && g14s.j?.error === A.meldung.abgelehnt && g14s.j?.schluss?.titel === "Vielen Dank für Ihr Interesse." && g14s.j?.schluss?.ref === ref14,
    "G14 der Link: 410 mit dem ruhigen Satz und den Daten der ruhigen Seite (code ANFRAGE_ABGELEHNT)", g14s.j);
  const g14b = await post(`/api/fiaon/admin/global/angebote/${id14}/kapital-anfrage-ablehnen`, {}, ip14, true);
  const g14f = await post(`/api/fiaon/admin/global/angebote/${id14}/kapital-anfrage-freigeben`, {}, ip14, true);
  const g14p = await post(`/api/fiaon/global/angebot/${T14}/kapital-pruefung`, { laufzeitJahre: 10, llc: { wunsch: "Muster Horizon" }, fastTrack: false }, ip14);
  ok(g14b.status === 200 && g14b.j?.schon === true && g14f.status === 409 && g14p.status === 410 && g14p.j?.error === A.meldung.abgelehnt, "G14 danach: zweites Ablehnen → schon; Freigeben → 409; Einreichen → 410 mit dem ruhigen Satz", [g14b.j?.meldung, g14f.j?.error, g14p.j?.error]);

  // G15 — klare Abbrüche des Skripts (nur Vorschau, nichts geschrieben)
  const s15a = skript({ kunde: { ...KUNDE_VOLL, email: `e550-g15a-${stempel}@beispiel.example` }, buergin: BUERGIN, parameter: { ...PAR_G, datenVomKunden: false } }, false);
  const s15b = skript({ kunde: kundeG("g15b"), buergin: BUERGIN, parameter: { ...PAR_G, pruefAnfrage: false } }, false);
  ok(s15a.status === 2 && /„pruefAnfrage“ braucht „datenVomKunden“/.test(s15a.aus) && s15b.status === 2 && /„antwortWerktage“ gilt nur mit „pruefAnfrage“/.test(s15b.aus), "G15 Skript bricht klar ab: pruefAnfrage ohne Angaben vom Kunden, antwortWerktage ohne pruefAnfrage", [s15a.aus.slice(-200), s15b.aus.slice(-200)]);
  await sqlPool.end().catch(() => {});
}

console.log("\n── Zusammenfassung ─────────────────────────────────────────────────────────");
for (const [t, z] of jeTeil) console.log(`  ${t.padEnd(5)} ${String(z.gut).padStart(4)} grün · ${String(z.rot).padStart(3)} rot`);
console.log(`\n${gut} grün, ${rot.length} rot.`);
if (rot.length) process.exitCode = 1;
