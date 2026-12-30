/**
 * E-662 — Prüfstand der geführten Prüfung (rein, ohne Datenbank): node_modules/.bin/tsx scripts/pruef-e662-phasen.ts
 */
import * as P from "../shared/fiaon-pruef-phasen";
import * as K from "../shared/fiaon-global-angebot-kapital-c";
import { ohneWiderruf, ohneWiderrufTausch, OHNE_WIDERRUF } from "../shared/fiaon-kapital-ohne-widerruf";
import { parameterMitGesellschaft, pruefPhasenPasst } from "../server/lib/fiaon-pruef-phasen";
let gut = 0, schlecht = 0;
const ok = (b: unknown, t: string) => { if (b) gut++; else { schlecht++; console.log("FEHLT:", t); } };
const heute = "2026-12-29";
// E-667: Verschickte Seiten bleiben, wie sie sind
const S = { an: true, ab: "57", auch: "" };
ok(P.phasenGilt(58, S) && !P.phasenGilt(57, S) && !P.phasenGilt(31, S), "nur Seiten nach dem Einschalten bekommen den neuen Weg");
ok(!P.phasenGilt(58, { ...S, an: false }) && !P.phasenGilt(58, { ...S, ab: "" }), "Schalter aus oder ohne gemerkte Nummer → niemand");
ok(P.phasenGilt(31, { ...S, auch: "31, 33" }) && P.phasenGilt(33, { ...S, auch: "31, 33" }) && !P.phasenGilt(3, { ...S, auch: "31, 33" }), "einzelne ältere Seiten nur ausdrücklich");
// Namen und bestehende Gesellschaft
ok(P.namenPruefen({ wunsch: "MUSTER GLOBAL", ausweich: [] }).ok, "guter Name geht durch");
ok(!P.namenPruefen({ wunsch: "", ausweich: [] }).ok, "leerer Name wird abgelehnt");
ok(!P.namenPruefen({ wunsch: "MUSTER BANK", ausweich: [] }).ok, "geschütztes Wort wird abgelehnt");
const b = P.bestandPruefen({ name: "Muster Trading", bundesstaat: "Wyoming", eingetragenAm: "2024-03" }, heute);
ok(b.ok && b.wahl.eingetragenAm.startsWith("2024-03") && /LLC$/.test(b.wahl.name), "bestehende Gesellschaft mit Zusatz LLC und Monat");
ok(!P.bestandPruefen({ name: "Muster LLC", bundesstaat: "Bayern", eingetragenAm: "2024-03" }, heute).ok, "unbekannter Bundesstaat wird abgelehnt");
ok(!P.bestandPruefen({ name: "Muster LLC", bundesstaat: "Texas", eingetragenAm: "2027-03" }, heute).ok, "Eintragung in der Zukunft wird abgelehnt");
// Haken nur für Geprüftes
const alles = P.ergebnisPerson({ land: "DE", anschrift: true, mail: true }); const halb = P.ergebnisPerson({ land: "DE", anschrift: false, mail: true });
ok(alles.titel === "Ihre Daten wurden bestätigt" && alles.punkte.every((x) => x.stand === "gut"), "alles geprüft → bestätigt");
ok(halb.titel !== alles.titel && halb.punkte.some((x) => x.stand === "persoenlich"), "Anschrift nicht gefunden → kein „bestätigt“, kein Haken");
// Umstellen auf die bestehende Gesellschaft und zurück ergibt dieselben Werte
const basis = { gruendungCents: 279900, fastTrackCents: 49900, fastTrackWahl: true, bundesstaat: "Delaware", pruefVorbehalt: true, unternehmer: true, datenVomKunden: true };
const um = parameterMitGesellschaft(basis as any, { name: "Muster LLC", bundesstaat: "Wyoming", eingetragenAm: "2024-03-01" })! as any;
ok(um.gruendungCents === 209900 && um.fastTrackCents === 0 && um.dueDiligence === true && um.bestand.erfolgBei === "buergschaft", "bestehende Gesellschaft: 2.099 €, ohne Fast-Track");
ok(JSON.stringify(Object.entries(parameterMitGesellschaft(um, null)!).sort()) === JSON.stringify(Object.entries(basis).sort()), "zurück zur neuen Gesellschaft: alle Werte wie vorher");
ok(parameterMitGesellschaft({ ...basis, bestand: { name: "X LLC" } } as any, { name: "Y LLC", bundesstaat: "Texas", eingetragenAm: "2024-03-01" }) === null, "von der Leitung angelegte bestehende Gesellschaft bleibt unberührt");
ok(pruefPhasenPasst(basis as any, basis) && !pruefPhasenPasst({ ...basis, pruefVorbehalt: undefined } as any, {}) && !pruefPhasenPasst({ ...basis, pruefAnfrage: true } as any, {}), "nur Seiten mit Prüfvorbehalt, Unternehmer und eigenen Angaben");
ok(!pruefPhasenPasst({ ...basis, bestand: { name: "X LLC" } } as any, basis) && pruefPhasenPasst(K.kapitalCParameterAus({ ...K.KAPITAL_C_VORGABEN, ...um } as any), um), "von der Leitung angelegte Seite bleibt, vom Kunden gewählte bestehende Gesellschaft bleibt in den Phasen");
// Ohne Widerrufsrecht: schaltet nur zusammen, tauscht jeden Satz, sagt es offen
ok(!ohneWiderruf({ ohneWiderruf: true, unternehmer: true }) && !ohneWiderruf({ unternehmer: true, pruefVorbehalt: true }) && ohneWiderruf({ ohneWiderruf: true, unternehmer: true, pruefVorbehalt: true }), "Schalter nur zusammen mit Unternehmer und Prüfvorbehalt");
const { kapitalCDatenAus } = await import("../server/lib/fiaon-global-angebot-kapital-c");
const d = (ohne: boolean, bestand = false) => kapitalCDatenAus({
  id: 1, status: "offen", schalter: {}, angebot_nr: "FIAON-IA-PRUEF", fassung: K.KAPITAL_C_FASSUNG, gueltig_bis: "2027-01-12",
  kunde: { art: "privat", anrede: "frau", vorname: "Mara", nachname: "Muster", email: "mara@example.org", telefon: "", land: "DE", strasse: "Weg 1", plz: "80331", ort: "München", geburtsdatum: "1990-01-01", geburtsort: "Bonn", staatsangehoerigkeit: "deutsch" },
  parameter: { ...basis, ...(bestand ? um : {}), ...(ohne ? { ohneWiderruf: true } : {}) },
} as any) as any;
const texte = (x: any) => JSON.stringify([K.kapitalCZiffern(x), K.kapitalCSeite(x), K.kapitalCVertragInhalt(x), K.kapitalCRumpfHtml(x), K.kapitalCBestellUebersicht(x, 10, true), K.kapitalCBestellUebersicht(x, 10, false),
  { ...K.kapitalCAnnahmeTexte(x), gelesenLinks: null }, K.kapitalCBestaetigungAbsaetze(x, { wahl: { fastTrack: false }, angenommen: "1.1.", llc: "X LLC", reisepassFehlt: true, pruefEingegangen: "29.12.2026" } as any)]);
for (const best of [false, true]) {
  const neu = texte(d(true, best)); const alt = texte(d(false, best));
  ok(!/Widerrufsbelehrung|Widerrufsformular|Widerrufsfrist|als Verbraucher|vierzehn Tagen? (ohne|widerrufen)|freiwillig ein Widerruf/.test(neu), `keine Spur des Widerrufs (bestehende Gesellschaft: ${best})`);
  ok(neu.includes(OHNE_WIDERRUF.ziffer10Titel) && neu.includes("Ein Widerrufsrecht besteht deshalb nicht") && neu.includes(OHNE_WIDERRUF.uebersicht), `das Fehlen steht offen in Vertrag und Übersicht (${best})`);
  ok(alt.includes("Widerrufsbelehrung") && !alt.includes(OHNE_WIDERRUF.ziffer10Titel), `ohne Schalter bleibt der Vertrag wie bisher (${best})`);
  ok(K.kapitalCZiffern(d(true, best)).map((z) => z.nr).join() === K.kapitalCZiffern(d(false, best)).map((z) => z.nr).join(), `die Nummern der Ziffern bleiben (${best})`);
}
ok(K.kapitalCAnnahmeTexte(d(true)).unterKnopf.includes("kommt Ihr Vertrag zustande"), "unter dem Knopf steht, dass unsere Annahme den Vertrag schließt");
ok(ohneWiderrufTausch("Ihre Vollmacht können Sie widerrufen.") === "Ihre Vollmacht können Sie widerrufen.", "fremde Sätze bleiben");
console.log(`E-662: ${gut} gut, ${schlecht} offen`); process.exit(schlecht ? 1 : 0);
