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
//   B  Parameterformen und Ausschlüsse (nur true / 1–7 schaltet, zweiter Lauf behält, false nimmt weg, Bedingungen, Vorgaben)
//   C  Stufe 2 = normales C: Vertrag, Prüfsumme, Informationen, Widerruf, Übersicht, Annahme-Texte byte-gleich; „Kosten leise“ ändert nur
//      Weg, Kästchen und den Schlüssel der Seite
//   D  Texte und Regeln: Werktage-Wortlaut, Fälligkeit (Freitagabend, Feiertag, Jahreswechsel, regional), Stufe 1, Eingang, Mails,
//      Aufgabe, Entwürfe, Chefbüro, Kundensicht je Stand, Einreichen prüfen, Annahme-Sperre, Ablauf und Link, verlorener Schalter
//   E  Wortwand aller neuen Kundentexte (Hausregeln, E-188, die Verbote aus dem Auftrag, Stufe 1 klingt nie verbindlich)
//   F  Quelltext-Wachen (Server, Routen, Läufe, Skript; der Client folgt in Etappe 2 — dort ergänzt Teil F die Seiten-Wachen)
//   G  nur mit --lokal (Etappe 2): der echte Weg gegen eine Prüfstand-Kopie und den lokalen Server
//
//   sh 10_Nacharbeit/werkzeuge/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-kapital-e550.ts
//   … --gegen <ausgangsstand>   rechnet A2 zusätzlich im Ausgangsstand (z. B. ein git-archive von 97aae463 mit Verweis auf node_modules)
//                               und nennt jede abweichende Variante und jeden Teil
//   … --laut                    zeigt auch jede grüne Prüfung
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
const sha = (x: unknown): string => createHash("sha256").update(typeof x === "string" ? x : JSON.stringify(x === undefined ? "__undefined__" : x)).digest("hex");

// ═══ A2 — DIE VARIANTENRECHNUNG (E-550) ═══════════════════════════════════════════════════════════════════
// NIE ÄNDERN — die Grundlinie hängt an jedem Zeichen dieser Rechnung (Daten, Reihenfolge, Teile, Schlüssel). Gerechnet am 07.12.2026 auf dem
// Ausgangsstand (main 97aae463, vor E-550) mit genau dieser Rechnung, in einem eigenen Prozess mit fester Umgebung. Ändert sich der Wert,
// ändert sich ohne die neuen Schalter ein Text oder eine Antwort: Ursache suchen (… --gegen <ausgangsstand>), nie still die Zahl tauschen.
const A2_GRUNDLINIE = "b25ec7fca21ecf6699bfd8aca83f6a4d4221e9db8693934780cddb85528080dc";
const A2_ANZAHL = 3840;
const A2_MARKE = "E550-A2:";
const A2_UMGEBUNG: Record<string, string> = {
  HOME: process.env.HOME ?? "", PATH: process.env.PATH ?? "", TZ: "Europe/Berlin", CRONS: "aus", DOTENV_CONFIG_PATH: "/dev/null",
  SESSION_SECRET: "pruefstand", DATABASE_URL: "postgresql://pruef@127.0.0.1:9/keine",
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
interface A2Erg { baum: string; gesamt: string; anzahl: number; varianten: A2Variante[]; wirft?: Record<string, number> }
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
  // Nicht in der Grundlinie: wie oft ein Teil warf (ein Teil, der in beiden Bäumen gleich wirft, prüfte sonst nichts).
  const wirft: Record<string, number> = {};
  for (const v of varianten) {
    const t = await v.teile();
    const teileSha: Record<string, string> = {};
    for (const [k, x] of Object.entries(t)) {
      teileSha[k] = sha(x);
      if (x && typeof x === "object" && "WIRFT" in (x as object) && !String((x as any).WIRFT).startsWith("Laufzeit")) wirft[k] = (wirft[k] ?? 0) + 1;
    }
    aus.push({ key: v.key, sha: sha(teileSha), ...(mitTeilen ? { teile: teileSha } : {}) });
  }
  return { baum, gesamt: sha(aus.map((v) => `${v.key}=${v.sha}`).join("\n")), anzahl: aus.length, varianten: aus, wirft };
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

// ═══ KOPF UND WACHEN ═══════════════════════════════════════════════════════════════════════════════════════
const LOKAL = process.argv.includes("--lokal");
const GEGEN = arg("--gegen");
const LAUT = process.argv.includes("--laut");
process.env.DATABASE_URL = "postgres://pruefstand:ohne@127.0.0.1:1/keine-datenbank";
globalThis.fetch = (async () => { throw new Error("Prüfstand: kein Netz"); }) as typeof fetch;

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
const { KAPITAL_KNOPF } = await import("../shared/fiaon-global-angebot-kapital");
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
    const ohneLeise = (s: any) => ({ ...s, weg: null, fastTrack: s.fastTrack ? { ...s.fastTrack, kaestchen: undefined } : null, kostenLeise: undefined });
    n++; if (sha(ohneLeise(sn)) !== sha(ohneLeise(s2))) abweichend.push(`roh${ri}|ft${+ft}|best${+bestand}|rahmen${+rahmen}|kl${+kl}|ziel${ziel}: Seite außer Weg/Kästchen`);
    n++; if (!kl && sha(sn) !== sha(s2)) abweichend.push(`roh${ri}|ft${+ft}|best${+bestand}|rahmen${+rahmen}|kl0|ziel${ziel}: Seite ohne „Kosten leise“ nicht gleich`);
  }
  ok(abweichend.length === 0, `C1 ${n} Vergleiche: Stufe 2 (pruefAnfrage, freigegeben, mit und ohne „Kosten leise“) = normales C in Vertrag, Prüfsumme, Vermerk, Informationen, Widerruf, Investition, Übersicht, Annahme, Garantie, Schalter`, abweichend.slice(0, 6));
  // Die Kundensicht der Stufe 2: Annahme frei, Texte wie normal, dazu Kopf-Hinweis, Vorbelegung, gesperrter Rahmen.
  const par = { ...E550_BASIS, pruefAnfrage: true, antwortWerktage: 3, kostenLeise: true, unterschriftFrei: true };
  const dPar = KS.kapitalCDatenAus(zeile(par)).parameter;
  const an = anfrageMuster(dPar, { freigegeben: { am: "2026-12-08T09:00:00.000Z", von: "Prüfstand", gueltigBis: "2026-12-20" } });
  const s2 = (await KS.kapitalCKundenSicht("TOKEN", zeile(par, { schalter: { pruefAnfrage: an } }))).body as any;
  const sn = (await KS.kapitalCKundenSicht("TOKEN", zeile({ ...E550_BASIS, unterschriftFrei: true, kostenLeise: true }))).body as any;
  ok(s2.annahmeBereit === true && sha(s2.annahme) === sha(sn.annahme) && s2.annahme.knopf === KAPITAL_KNOPF && s2.textHash === sn.textHash && s2.html === sn.html, "C2 Kundensicht Stufe 2: Annahme frei, Annahme-Texte und Knopf wie normal, Vertrag und Fingerabdruck gleich");
  ok(s2.pruefAnfrage?.stand === "freigegeben" && s2.pruefAnfrage.kopfHinweis === "Ihr Auftrag ist freigegeben. Bitte prüfen Sie Ihre Auswahl und unterschreiben Sie." && flach(s2.pruefAnfrage.rahmenHinweis) === "Freigegeben für 150.000 US-$ — für eine Änderung schreiben Sie uns kurz." && s2.pruefAnfrage.einreichen === "",
    "C2 Stufe 2: Stand freigegeben, Kopf-Hinweis, Rahmen-Hinweis, kein Einreichen", s2.pruefAnfrage);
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
  ok(T3.knopf === "Zur Prüfung einreichen" && CA.KAPITAL_C_ANFRAGE_KNOPF === "Zur Prüfung einreichen" && T3.titel === "Zur Prüfung einreichen", "D2 Knopf und Titel „Zur Prüfung einreichen“");
  ok(T3.satz === "Mit dem Einreichen gehen Sie keine Verpflichtung ein und zahlen nichts. Wir prüfen Ihre Angaben intern und melden uns innerhalb von ein bis drei Werktagen mit unserer Entscheidung. Geben wir Ihren Auftrag frei, erteilen Sie ihn hier mit Ihrer Unterschrift — Ihre Auswahl ist dann schon eingetragen.", "D2 der ruhige Satz am Knopf (drei Werktage)", T3.satz);
  ok(CA.kapitalCAnfrageTexte(1).satz.includes("melden uns innerhalb eines Werktags mit unserer Entscheidung") && CA.kapitalCAnfrageTexte(7).sub.includes("innerhalb von ein bis sieben Werktagen"), "D2 Werktage im Satz (1 und 7)");
  ok(T3.leserKnopf === "Weiter zur Prüfung" && !/zahlungspflichtig/i.test(JSON.stringify(T3)) && !JSON.stringify(T3).includes(KAPITAL_KNOPF), "D2 Sprung des Vertragslesers „Weiter zur Prüfung“, kein KAPITAL_KNOPF in Stufe 1");

  // D3 — Auswahl (Rahmen, Laufzeit, Gesellschaft, Fast-Track, Beträge dieser Wahl) — dieselbe Rechnung wie Regler und Rechner
  const parS1 = KS.kapitalCDatenAus(zeile({ ...E550_BASIS, pruefAnfrage: true })).parameter;
  const basis = CA.kapitalCAuswahlBasis({ parameter: parS1 });
  const aw = CA.kapitalCAnfrageAuswahl(basis, { usd: 200_000, laufzeitJahre: 10, llc: { wunsch: "Muster Ventures", alternative1: "Alpha", alternative2: "" }, fastTrack: true });
  const wert = (l: string) => flach(aw.zeilen.find((z) => z.label === l)?.wert);
  const eur200 = C.kapitalCRahmenEuroCents(200_000, parS1.kursUsdJeEur); const honorar200 = C.kapitalCStaffelHonorarCents(200_000, parS1.kursUsdJeEur);
  ok(aw.titel === "Ihre Auswahl" && wert("Ihr Kapitalrahmen") === flach(`${C.kapitalCUsd(200_000)} · ${C.kapitalCEur(eur200)}`) && wert(C.KAPITAL_C_LAUFZEIT_LABEL) === flach(`zehn Jahre · Monatsrate ${C.kapitalCEurCent(C.kapitalCPlan({ ...parS1, betragCents: eur200 }, 10).monatsrateCents)} (Rechenbeispiel)`),
    "D3 Auswahl: Rahmen in US-$ und Euro, Laufzeit mit Monatsrate (dieselbe Rechnung)", aw);
  ok(wert("Ihre Gesellschaft") === "MUSTER VENTURES LLC · Ausweichnamen: ALPHA LLC" && wert("Fast-Track") === flach(`dazugebucht — einmalig ${C.kapitalCEur(parS1.fastTrackCents)}`) && wert("Fällig erst mit Ihrem Auftrag") === flach(`${C.kapitalCEur(C.kapitalCHeuteCents(parS1, true))} (${C.KAPITAL_C_TEIL1_TITEL})`) && wert("Mit der Eintragung Ihrer Gesellschaft") === flach(`${C.kapitalCEur(honorar200)} Erfolgshonorar einschließlich Bürgschaft`),
    "D3 Auswahl: Gesellschaft, Fast-Track, fällig erst mit dem Auftrag, Erfolgshonorar nach Staffel", aw.zeilen);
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
  ok(neu.fassung === "E-550" && neu.werktage === 3 && neu.faelligAm === "2026-12-16" && neu.erinnerungAm === "2026-12-17" && neu.gueltigBisVorher === "2026-12-14" && neu.heuteCents === C.kapitalCHeuteCents(dS1.parameter, false) && neu.betragCents === dS1.parameter.betragCents,
    "D4 Anfrage: Fassung, Werktage, Fälligkeit (Freitagabend → Mittwoch), Erinnerung, gueltigBisVorher, Beträge dieser Wahl", neu);
  ok(!("gueltigBisVorher" in CA.kapitalCAnfrageNeu({ d: dS1, wahl: okP.wahl, rahmenUsd: 150_000, am: "2026-12-07T09:00:00.000Z", ip: "x", userAgent: "y", gueltigBis: "2026-12-20" })), "D4 gueltigBisVorher nur, wenn gültig bis vor dem zugesagten Tag lag");
  const aus = CA.kapitalCAnfrageAus({ pruefAnfrage: neu });
  const ausText = CA.kapitalCAnfrageAus(JSON.stringify(JSON.stringify({ pruefAnfrage: neu })));
  ok(aus?.faelligAm === "2026-12-16" && ausText?.faelligAm === "2026-12-16" && CA.kapitalCAnfrageAus({ pruefAnfrage: { am: "kaputt" } }) === null && CA.kapitalCAnfrageAus(null) === null, "D4 Anfrage lesen (Objekt, JSON-Text doppelt verpackt wie E-238; kaputt → null)");

  // D5 — Eingangsansicht, Eingangsmail, Aufgabe, Entwürfe
  const dEin = KS.kapitalCDatenAus(zeile({ ...E550_BASIS, pruefAnfrage: true }));
  const anE = anfrageMuster(dEin.parameter);
  const ein = CA.kapitalCAnfrageEingangSicht(dEin, anE);
  ok(ein.titel === "Danke, Frau Musterfrau. Ihre Angaben sind bei uns." && ein.text === "Wir prüfen Ihre Angaben jetzt intern und melden uns innerhalb von ein bis drei Werktagen mit unserer Entscheidung. Bis dahin sind Sie zu nichts verpflichtet und zahlen nichts." && ein.daten[0].wert === "07.12.2026 um 10:00 Uhr" && ein.daten.some((z) => z.label === "Ihr Kapitalrahmen"),
    "D5 Eingangsansicht: Titel, Werktage-Satz, Eingang, Auswahl", ein);
  const mail = CA.kapitalCAnfrageEingangMail({ ref: "FIAON-IA-CMUSTE5", kunde: dEin.kunde, parameter: dEin.parameter, anfrage: anE, ansprech: null });
  ok(mail.betreff === "Ihre Angaben sind bei uns (FIAON-IA-CMUSTE5)" && mail.absaetze[0] === "Sehr geehrte Frau Musterfrau, vielen Dank für Ihre Angaben. Sie sind am 07.12.2026 um 10:00 Uhr bei uns eingegangen."
    && mail.absaetze[1] === "Wir prüfen Ihre Angaben jetzt intern und melden uns innerhalb von ein bis drei Werktagen mit unserer Entscheidung. Bis dahin sind Sie zu nichts verpflichtet und zahlen nichts."
    && mail.absaetze[2] === "Geben wir Ihren Auftrag frei, erteilen Sie ihn auf Ihrer Angebotsseite mit Ihrer Unterschrift — Ihre Auswahl ist dann schon eingetragen." && mail.knopf === "Ihr Angebot ansehen" && mail.fussnote === C.KAPITAL_C_ANNAHME.fertigFuss,
    "D5 Eingangsmail: Betreff, Dank mit Eingang, Werktage, nichts verpflichtet, Freigabe-Satz, Knopf", mail);
  const auf = CA.kapitalCAnfrageAufgabe({ ref: "FIAON-IA-CMUSTE5", d: dEin, anfrage: { ...anE, am: "2026-12-11T20:30:00.000Z", faelligAm: "2026-12-16", erinnerungAm: "2026-12-17" }, link: "https://fiaon.com/chef/x" });
  ok(auf.faelligAm === "2026-12-16" && auf.titel === "Kapital-Angebot FIAON-IA-CMUSTE5: Erika Musterfrau (privat) hat zur Prüfung eingereicht — entscheiden bis 16.12.2026" && auf.text.includes("ZUGESAGT: Entscheidung an den Kunden binnen drei Werktagen — spätestens Mittwoch, 16. Dezember 2026.")
    && auf.text.includes("PRÜFEN: Sanktionslisten") && auf.text.includes("Register und Impressum") && auf.text.includes("Plausibilität des Rahmens") && auf.text.includes("ANGABEN: Name Frau Erika Musterfrau") && auf.text.includes("KEIN Auftrag") && auf.text.includes("https://fiaon.com/chef/x"),
    "D5 Aufgabe: fällig genau am Werktag (Freitagabend → Mittwoch), ZUGESAGT-Zeile, Prüfliste, Angaben, Chefbüro-Link", auf);
  const fr = CA.kapitalCAnfrageFreigabeEntwurf({ ref: "FIAON-IA-CMUSTE5", kunde: dEin.kunde, gueltigBis: "2026-12-15", link: "https://fiaon.com/business/angebot/T" });
  ok(fr.betreff === "Ihr Auftrag ist freigegeben (FIAON-IA-CMUSTE5)" && fr.teile.anrede === "Sehr geehrte Frau Musterfrau," && fr.teile.absaetze[0].startsWith("gute Nachricht:") && fr.teile.absaetze[1].includes("mit Ihrem Auftrag kommt Ihr Vertrag zustande, und Sie erhalten ihn als PDF mit der Rechnung") && fr.teile.absaetze[2] === "Ihre Angebotsseite ist bis einschließlich 15. Dezember 2026 für Sie geöffnet." && fr.text.includes("https://fiaon.com/business/angebot/T"),
    "D5 Entwurf Freigabe: gute Nachricht, Unterschrift = Auftrag, Vertrag als PDF mit Rechnung, offen bis, Link; Text zum Kopieren", fr);
  const ab = CA.kapitalCAnfrageAblehnungEntwurf({ ref: "FIAON-IA-CMUSTE5", kunde: dEin.kunde });
  ok(ab.betreff === "Ihr Angebot bei FIAON Global (FIAON-IA-CMUSTE5)" && ab.teile.absaetze[1].includes("können Ihnen dieses Angebot leider nicht machen") && !/grund/i.test(ab.text), "D5 Entwurf Ablehnung: höflich, ohne Grund", ab);
  ok(A.meldung.abgelehnt === "Vielen Dank für Ihr Interesse. Wir haben Ihre Angaben geprüft und können Ihnen dieses Angebot leider nicht machen. Es ist kein Vertrag entstanden, und es entstehen Ihnen keine Kosten. Bei Fragen erreichen Sie uns unter support@fiaon.com.", "D5 ruhiger Satz nach der Ablehnung");

  // D6 — Kundensicht je Stand (Server, ohne Datenbank)
  const parOffen = { ...E550_BASIS, pruefAnfrage: true, antwortWerktage: 2, kostenLeise: true };
  const sOffen = (await KS.kapitalCKundenSicht("TOK", zeile(parOffen))).body as any;
  ok(sOffen.pruefAnfrage?.stand === "offen" && sOffen.pruefAnfrage.einreichen === "/api/fiaon/global/angebot/TOK/kapital-pruefung" && sOffen.pruefAnfrage.einreichenBereit === true && sOffen.pruefAnfrage.einreichenGesperrt === null && sOffen.pruefAnfrage.werktageSatz === "innerhalb von ein bis zwei Werktagen",
    "D6 Stufe 1 offen: Ziel des Einreichens, frei, Werktage", sOffen.pruefAnfrage);
  ok(sOffen.annahmeBereit === false && sOffen.annahme.leserKnopf === "Weiter zur Prüfung" && sOffen.gesperrtGrund === A.stufe1.unterschriftSpaeter && sOffen.pruefAnfrage.basis?.rahmenWahl?.minUsd === 50_000 && sOffen.pruefAnfrage.auswahl === null,
    "D6 Stufe 1 offen: keine Unterschrift, Sprung „Weiter zur Prüfung“, Basis für „Ihre Auswahl“ live");
  const sLeer = (await KS.kapitalCKundenSicht("TOK", zeile(parOffen, { kunde: KUNDE_DK_LEER }))).body as any;
  ok(sLeer.pruefAnfrage.einreichenBereit === false && sLeer.pruefAnfrage.einreichenGesperrt === A.stufe1.fehltAngaben, "D6 Stufe 1 ohne Angaben: gesperrt mit „Bitte tragen Sie zuerst oben Ihre Angaben ein …“");
  const sLeitung = (await KS.kapitalCKundenSicht("TOK", zeile(parOffen), { leitung: true })).body as any;
  ok(sLeitung.pruefAnfrage.einreichenBereit === false && sLeitung.pruefAnfrage.einreichenGesperrt === A.stufe1.vorschau && sLeitung.fehlt.includes(A.intern.pflichtFreigabe) && !sLeitung.fehlt.some((x: string) => x.startsWith("Freigabe zur Unterschrift")), "D6 Vorschau der Leitung: nicht einreichbar, „Fehlt“ nennt die Freigabe nach der Prüfung");
  const parE = KS.kapitalCDatenAus(zeile(parOffen)).parameter;
  const sEin = (await KS.kapitalCKundenSicht("TOK", zeile(parOffen, { schalter: { pruefAnfrage: anfrageMuster(parE) } }))).body as any;
  ok(sEin.pruefAnfrage.stand === "eingereicht" && sEin.pruefAnfrage.einreichen === "" && sEin.pruefAnfrage.eingang?.titel === "Danke, Frau Musterfrau. Ihre Angaben sind bei uns." && sEin.pruefAnfrage.eingang.text.includes("innerhalb von ein bis zwei Werktagen") && sEin.annahmeBereit === false,
    "D6 eingereicht: Eingangsansicht, kein Einreichen, keine Unterschrift", sEin.pruefAnfrage);
  ok(sEin.angaben?.gesperrt === A.eingang.angaben && sEin.pruefAnfrage.rahmenHinweis === A.eingang.rahmen && sEin.konditionen.laufzeitVorschlagJahre === 12 && sEin.annahme.leserSatz === A.stufe1.leserSatzEingereicht, "D6 eingereicht: Angaben und Rahmen gesperrt, Laufzeit vorbelegt, Lesersatz");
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
    && flach(CA.kapitalCAnfrageAenderSperre(parE, anFrei, "rahmen")) === "Ihr Auftrag ist für 150.000 US-$ freigegeben — für eine Änderung schreiben Sie uns bitte kurz." && CA.kapitalCAnfrageAenderSperre(parE, null, "angaben") === null, "D8 Angaben/Rahmen nach dem Einreichen und nach der Freigabe gesperrt (ruhige Sätze), vorher frei");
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
  ok(lOffen.anfrage?.stand === "offen" && lOffen.knoepfe.anfrageFreigeben === A.chef.nurEingereicht && lOffen.fehlt.includes(A.intern.pflichtFreigabe), "D9 Liste offen: Stand, Knöpfe gesperrt, „Fehlt“ nennt die Freigabe nach der Prüfung", lOffen.anfrage);
  ok(lEin.anfrage?.stand === "eingereicht" && lEin.knoepfe.anfrageFreigeben === null && lEin.knoepfe.anfrageAblehnen === null && lEin.anfrage.zeile === "Prüfung angefragt am 07.12.2026 um 10:00 Uhr · Entscheidung zugesagt bis Mittwoch, 9. Dezember 2026 (noch ein Werktag)"
    && lEin.anfrage.statusText === A.chef.statusEingereicht && lEin.anfrage.angaben?.[0]?.wert === "Frau Erika Musterfrau" && lEin.anfrage.auswahl?.zeilen?.length >= 5, "D9 Liste eingereicht: Freigeben/Ablehnen frei, Zeile „Prüfung angefragt am … · Entscheidung zugesagt bis …“, Angaben, Auswahl", lEin.anfrage);
  ok(lFrei.anfrage?.stand === "freigegeben" && /^Freigegeben am /.test(lFrei.anfrage.freigegeben?.zeile ?? "") && /gute Nachricht/.test(lFrei.anfrage.entwurfText ?? "") && lFrei.knoepfe.anfrageFreigeben?.startsWith("Schon freigegeben") && !lFrei.fehlt.includes(A.intern.pflichtFreigabe), "D9 Liste freigegeben: Zeile, Text zum Kopieren (Entwurf scheiterte), Knöpfe zu");
  ok(!("anfrage" in L(zeile({ ...E550_BASIS }))) && !("anfrageFreigeben" in L(zeile({ ...E550_BASIS })).knoepfe), "D9 ohne Schalter: kein Block, keine Knöpfe (Liste wie bisher)");
  ok(sha(CA.kapitalCAnfrageEntscheidungPruefen({ status: "zurueckgezogen", anfrage: anfrageMuster(parE) })) === sha({ freigeben: A.chef.nichtOffen, ablehnen: A.chef.nichtOffen }), "D9 Entscheidung nur bei offenem Angebot");

  // D10 — „Kosten leise“ auf der Seite
  const dKl = KS.kapitalCDatenAus(zeile({ ...E550_BASIS, kostenLeise: true }));
  const sKl = C.kapitalCSeite(dKl);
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

// ═══ E WORTWAND ════════════════════════════════════════════════════════════════════════════════════════════
abschnitt("E", "E Wortwand — alle neuen Kundentexte");
{
  const par = C.kapitalCParameterAus({ ...E550_BASIS, pruefAnfrage: true, kostenLeise: true });
  const d = KS.kapitalCDatenAus(zeile(par));
  const an = anfrageMuster(d.parameter);
  const kunden: string[] = [];
  for (const n of [1, 2, 3, 4, 5, 6, 7]) sammle(CA.kapitalCAnfrageTexte(n), kunden);
  sammle([A.stufe1, A.meldung, A.eingang, A.stufe2, A.eingangMail, A.entwurf], kunden);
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
  sammle([CA.kapitalCAnfrageEingangSicht(d, an), A.eingang, A.eingangMail], stufe1);
  const verbindlich = stufe1.filter((t) => /zahlungspflichtig|\bverbindlich\b|\bbestell\w*|kostenpflichtig|\bkaufen\b/i.test(t) || t.includes(KAPITAL_KNOPF));
  ok(verbindlich.length === 0, "E3 Stufe 1 klingt nie verbindlich (kein „zahlungspflichtig“, „verbindlich“, „bestellen“, kein KAPITAL_KNOPF)", verbindlich.slice(0, 5));
  ok(neuText.every((t) => !/\d+\s*(–|-|bis)\s*\d+\s*Werktag/i.test(t) && !/(innerhalb|binnen)\s+(von\s+)?\d+\s*Werktag/i.test(t)), "E4 Werktage nur als Zahlwort (keine Ziffernfrist)");
  ok(neuText.some((t) => t.includes("keine Verpflichtung")) && neuText.some((t) => t.includes("zu nichts verpflichtet und zahlen nichts")), "E5 Stufe 1 sagt ausdrücklich: keine Verpflichtung, nichts zu zahlen");
}

// ═══ F QUELLTEXT-WACHEN ════════════════════════════════════════════════════════════════════════════════════
abschnitt("F", "F Quelltext-Wachen — Server, Routen, Läufe, Skript (die Seiten-Wachen folgen in Etappe 2)");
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
  ok(/export const KAPITAL_C_ANFRAGE_KNOPF = "Zur Prüfung einreichen";/.test(shared), "F7 Konstante KAPITAL_C_ANFRAGE_KNOPF in shared");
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
  const client = q("client/src/pages/business-angebot-kapital-c.tsx");
  if (/pruefAnfrage/.test(client)) console.log("  Hinweis: Der Client kennt pruefAnfrage — Etappe 2 ergänzt hier die Seiten-Wachen (Knopf der Stufe 1, kein Unterschriftsfeld, Kästchen unangehakt).");
  else console.log("  Hinweis: Seiten-Wachen (Client) folgen in Etappe 2.");
}

// ═══ G ═════════════════════════════════════════════════════════════════════════════════════════════════════
if (LOKAL) {
  abschnitt("G", "G Der echte Weg gegen die Prüfstand-Kopie (Etappe 2)");
  ok(false, "G ist noch nicht gebaut — Etappe 2 (Oberfläche, Chefbüro, echter Weg) ergänzt diesen Teil");
}

console.log("\n── Zusammenfassung ─────────────────────────────────────────────────────────");
for (const [t, z] of jeTeil) console.log(`  ${t.padEnd(5)} ${String(z.gut).padStart(4)} grün · ${String(z.rot).padStart(3)} rot`);
console.log(`\n${gut} grün, ${rot.length} rot.`);
if (rot.length) process.exitCode = 1;
