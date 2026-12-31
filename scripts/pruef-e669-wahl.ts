/**
 * E-669 — Prüfstand: Bundesstaat, US-Bankkonto/US-Kreditkarte, Konditionen, Fast-Track, Honorar mit der Bürgschaft (14 Tage).
 * Aufruf nur gegen eine Prüfstand-Datenbank: DATABASE_URL=…pruefstand… node_modules/.bin/tsx scripts/pruef-e669-wahl.ts
 */
import * as P from "../shared/fiaon-pruef-phasen";
import * as K from "../shared/fiaon-global-angebot-kapital-c";
import { BUNDESSTAATEN, STAATEN_ANGEBOTEN } from "../shared/fiaon-global-bundesstaaten";
import { verkaufAngebotParameter } from "../shared/fiaon-global-verkauf";
let gut = 0, schlecht = 0;
const ok = (b: unknown, t: string) => { if (b) gut++; else { schlecht++; console.log("FEHLT:", t); } };
if (!/pruefstand/.test(process.env.DATABASE_URL ?? "")) { console.log("Nur gegen eine Prüfstand-Datenbank."); process.exit(1); }

// Staaten
ok(P.PRUEF_STAATEN.map((s) => s.schluessel).sort().join() === [...STAATEN_ANGEBOTEN].sort().join(), "genau die drei angebotenen Bundesstaaten");
ok(P.PRUEF_STAATEN.map((s) => s.name).join() === "Florida,Delaware,Wyoming", "Reihenfolge wie bestellt");
ok(P.pruefStaat("Wyoming")?.schluessel === "wyoming" && P.pruefStaat("florida")?.name === "Florida" && P.pruefStaat("Texas") === null && P.pruefStaat("") === null, "nur die drei werden erkannt");
ok(P.PRUEF_STAATEN.every((s) => s.plus.length >= 1 && (s.minus || s.zeit)) && !/€|\$|Gebühr/.test(JSON.stringify(P.PRUEF_STAATEN)), "Vor- und Nachteile, keine Staatsgebühren");
// E-676: übliche Gründungszeit statt „Kein Büro von uns vor Ort“, wortgleich mit der Quelle; Delaware nennt den Fast-Track nur, weil dort der Express gebucht wird
const zeit = (x: "delaware" | "wyoming") => P.pruefStaat(x)?.zeit ?? "";
ok(!/Büro/.test(JSON.stringify(P.PRUEF_STAATEN)), "kein Hinweis auf ein fehlendes Büro");
ok(zeit("wyoming").endsWith(`: ${BUNDESSTAATEN.wyoming.eintragungKurz.de}`) && zeit("delaware").endsWith(`: ${BUNDESSTAATEN.delaware.eintragungKurz.de.replace("Express", "Fast-Track")}`) && BUNDESSTAATEN.delaware.express.imFastTrack, "Gründungszeit wie in fiaon-global-bundesstaaten.ts");
// E-676: das Vorhaben als Satz, mit allen gewählten Zwecken
const vor = (branche: string, ...zwecke: string[]) => P.vorhabenSatz({ branche, zwecke });
ok(vor("handel", "wachstum") === "Kapital für Wachstum und Ausbau. Ihre Branche: Handel und Onlineshop.", "Vorhaben: ein Zweck");
ok(vor("bau", "maschinen", "team", "betrieb") === "Kapital für Maschinen und Fahrzeuge, neue Mitarbeiter sowie den laufenden Betrieb. Ihre Branche: Bau und Handwerk.", "Vorhaben: alle Zwecke stehen da");
ok(vor("andere", "anderes") === "Kapital für ein eigenes Vorhaben." && vor("it", "start", "anderes") === "Kapital für ein neues Geschäft sowie weitere Zwecke. Ihre Branche: IT und Software.", "Vorhaben: „Andere Branche“ und „Etwas anderes“");
ok(P.PRUEF_ZWECKE.every((z) => z.wert === "anderes" || !/Ihr Vorhaben|undefined/.test(P.vorhabenKurz({ branche: "it", zwecke: [z.wert] }))), "jeder Zweck hat seinen Wortlaut");
// Fast-Track: „am selben Werktag“ nur, wo der Bundesstaat das kann
ok(!/selben/.test(P.pruefFastTrackText("Florida")) && /selben/.test(P.pruefFastTrackText("Delaware")) && /selben/.test(P.pruefFastTrackText("Wyoming")), "Fast-Track-Satz passt zum Bundesstaat");
ok(["Florida", "Delaware", "Wyoming", "?"].every((s) => P.pruefFastTrackText(s).includes("Unser Ziel")), "frühere Auszahlung steht als Ziel da");
// Konditionen aus den Zahlen des Angebots
const est = { an: true, buergin: null, kursUsdJeEur: 1.0711, kursDatum: "2026-12-29", team: [] } as any;
const par = K.kapitalCParameterAus({ ...verkaufAngebotParameter(250_000, est) } as any)!;
const k = P.pruefKonditionen(par, 10);
ok(k[0].wann === "Monat 1 bis 6" && k[1].wann === "Bis Monat 17" && k[2].wann === "Ab Monat 18" && k[2].was.startsWith("1,5"), "6 Monate ohne Raten, ab Monat 18 mit 1,5 %");
ok(k[2].text.includes("0,5 Prozentpunkte") && k[2].text.includes("5,5 %") && P.pruefKonditionen(par, 5)[2].text.includes("3 %"), "Treppe bis zum letzten Jahr der Laufzeit");
ok(par.erfolgBeiBuergschaft === true && par.erfolgZahlungszielTage === 14 && par.umschuldungAngebot === true && K.kapitalCErfolgZielTage(par) === 14 && par.zahlungszielTage === 0, "neue Seiten: Honorar mit der Bürgschaft, 14 Tage, erste Rechnung sofort");
ok(K.kapitalCParameterAus({ ...par, erfolgZahlungszielTage: 45 } as any)?.erfolgZahlungszielTage === undefined, "nur 1 bis 30 Tage möglich");
ok(K.KAPITAL_C_VORGABEN.zinsfreiMonate === 16 && !("erfolgZahlungszielTage" in K.KAPITAL_C_VORGABEN), "Vorgaben für alle anderen Angebote unverändert");
// Kosten
const kosten = { annahme: "2.799 €", leistung: P.pruefLeistungsText({ bestand: false, karte: true, fastTrack: false }), zahlbar: "sofort", honorar: "8.870 €", honorarWann: "mit der Ausstellung der Bürgschaft für Ihre Finanzierung", jahr: "699 €", buergschaft: true, honorarTage: 14 };
ok(kosten.leistung === "Gründung, US-Bankkonto und US-Kreditkarte" && P.pruefLeistungsText({ bestand: false, karte: false, fastTrack: false }) === "Gründung und US-Bankkonto" && P.pruefLeistungsText({ bestand: true, karte: true, fastTrack: false }).startsWith("Übernahme, "), "Preissatz nennt US-Bankkonto und US-Kreditkarte");
ok(/Ausstellung der Bürgschaft für Ihre Finanzierung/.test(P.pruefKostenSatz(kosten)) && /14 Tage Zahlungsziel/.test(P.pruefKostenSatz(kosten)) && !/Eintragung/.test(P.pruefKostenSatz(kosten)), "Honorar mit der Bürgschaft, 14 Tage");
ok(!/14 Tage/.test(P.pruefKostenSatz({ ...kosten, honorarTage: undefined })) && !/Bürgschaft/.test(P.pruefKostenSatz({ ...kosten, buergschaft: false, honorarWann: "mit der Eintragung" })), "ältere Seiten behalten ihren eigenen Satz");

// Mit Datenbank: Kunde wählt Bundesstaat und Leistungen, die Leitung stellt einzelne Seiten um
const { sqlPool } = await import("../server/lib/db-pool"); const KS = await import("../server/lib/fiaon-global-angebot-kapital-c"); const A = await import("../server/lib/fiaon-global-angebot"); const PH = await import("../server/lib/fiaon-pruef-phasen");
const wer = "Prüfstand E-669"; 
// E-685: dieselben Feldnamen wie am Angebot (vorher „vertreten, staat, register“) — auf einer leeren Prüfdatenbank schlug das Anlegen sonst fehl.
const buergin = { name: "Prüf Bürgin LLC", bundesstaat: "Florida", anschrift: "1 Test St, Miami, FL 33100, USA", registernummer: "L00000000669", vertreter: "Erika Muster", funktion: "Manager" } as any;
// E-685: Der geführte Weg gilt nur mit Schalter und gemerkter Nummer. In einer frischen Prüfdatenbank fehlt beides — hier an, aber nur für einzeln
// umgestellte Seiten (keine Nummer liegt über 999999999). Am Ende steht alles wieder wie vorher.
const SCHALTER_VORHER = (await sqlPool`SELECT key, value FROM fiaon_settings WHERE key IN (${P.PRUEF_PHASEN_SCHALTER}, ${P.PRUEF_PHASEN_AB})`) as any[];
await sqlPool`INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${P.PRUEF_PHASEN_AB}, '999999999', NOW()) ON CONFLICT (key) DO UPDATE SET value = '999999999'`;
await PH.pruefPhasenSchalten(true);
const [vorher] = (await sqlPool`SELECT buergin FROM fiaon_global_angebote WHERE buergin IS NOT NULL ORDER BY id DESC LIMIT 1`.catch(() => [])) as any[];
const roh = typeof vorher?.buergin === "string" ? JSON.parse(vorher.buergin) : vorher?.buergin;
const erg = await KS.kapitalCAnlegen({ kunde: { art: "privat", anrede: "", vorname: "Mara", nachname: "Prüfwahl", email: `e669-${Date.now()}@example.org`, telefon: "+4915112345678", land: "DE" } as any, buergin: roh ?? buergin, parameter: verkaufAngebotParameter(250_000, est), gueltigBis: new Date(Date.now() + 9 * 864e5).toISOString().slice(0, 10), personId: null } as any, wer);
ok(erg.ok, `Prüfseite angelegt (${(erg as any).error ?? "ok"})`);
if (erg.ok) {
  const id = erg.id; const bis = new Date(Date.now() + 9 * 864e5).toISOString().slice(0, 10); const token = A.angebotTokenErzeugen(erg.ref, bis); const kontext = { ip: "127.0.0.1", userAgent: "Prüfstand" } as any;
  const zeile = async () => (await A.angebotLesen({ id }))!; const llc = { wunsch: "PRUEFWAHL HOLDINGS", alternative1: "", alternative2: "" };
  const u = await PH.pruefPhasenAuch([id, 999999999], wer); ok(u.nicht.length === 1 && u.alle.includes(id), "einzelne Seite umgestellt, unbekannte gemeldet");
  ok(await PH.pruefPhasenFuer(id), "die umgestellte Seite hat den neuen Weg"); ok((await PH.pruefPhasenAuch([id], wer)).dazu.length === 0, "zweites Umstellen ändert nichts");
  const g = async (body: any) => await PH.pruefPhase(token, body, kontext);
  const falsch = await g({ phase: "gesellschaft", art: "neu", llc, bundesstaat: "texas" }); ok(falsch.status === 400 && (falsch.body as any).code === "STAAT", "fremder Bundesstaat wird abgelehnt");
  for (const s of P.PRUEF_STAATEN) {
    const r = await g({ phase: "gesellschaft", art: "neu", llc, bundesstaat: s.schluessel }); const z = await zeile(); const d = KS.kapitalCDatenAus(z);
    ok(r.status === 200 && JSON.stringify(r.body).includes(`Gründung in ${s.name}`), `${s.name}: Prüfung nennt den gewählten Staat`);
    ok(d.parameter.bundesstaat === s.name && K.kapitalCRumpfHtml(d).includes(s.name) && d.parameter.gruendungCents === par.gruendungCents, `${s.name}: steht im Vertrag, Preis gleich`);
    ok(d.parameter.erfolgBeiBuergschaft === true && d.parameter.erfolgZahlungszielTage === 14, `${s.name}: Honorar-Regel bleibt`);
  }
  const l = await g({ phase: "leistungen", karte: false }); const z1 = await zeile(); const { pruefDatenDerZeile, pruefDatenText } = await import("../server/lib/fiaon-pruef-daten");
  ok(l.status === 200 && pruefDatenDerZeile(z1)?.leistungen?.karte === false && pruefDatenDerZeile(z1)?.leistungen?.konto === true && pruefDatenText(z1).some((t) => /Gewünscht: US-Bankkonto \(ohne US-Kreditkarte\)/.test(t)), "nur US-Bankkonto gespeichert und für uns lesbar");
  await g({ phase: "leistungen", karte: true }); ok(pruefDatenText(await zeile()).some((t) => /US-Bankkonto und US-Kreditkarte/.test(t)), "beides gespeichert");
  const sicht = (await KS.kapitalCKundenSicht(token, await zeile()).catch((e: any) => ({ status: 0, body: { e: e.message } }))) as any; ok(sicht.status === 200 && sicht.body?.phasen?.staat === "Wyoming" && sicht.body.phasen.honorarTage === 14 && sicht.body.phasen.leistungen?.karte === true, `Kundensicht liefert Staat, Leistungen, 14 Tage (${sicht.status})`);
  const best = await g({ phase: "gesellschaft", art: "bestand", bestand: { name: "Prüfwahl Trading LLC", bundesstaat: "Texas", eingetragenAm: "2024-03" } }); const db = KS.kapitalCDatenAus(await zeile());
  ok(best.status === 200 && db.parameter.bestand?.erfolgBei === "buergschaft" && /vierzehn Tagen/.test(K.kapitalCRumpfHtml(db)), "bestehende Gesellschaft: Honorar mit der Bürgschaft, vierzehn Tage");
  const zurueck = await g({ phase: "gesellschaft", art: "neu", llc, bundesstaat: "florida" }); const dz = KS.kapitalCDatenAus(await zeile()); ok(zurueck.status === 200 && !dz.parameter.bestand && dz.parameter.bundesstaat === "Florida" && dz.parameter.erfolgBeiBuergschaft === true, "zurück zur neuen Gesellschaft in Florida");
  const teile = (await sqlPool`SELECT nr, betrag_cents FROM fiaon_global_angebot_teile WHERE angebot_id = ${id} ORDER BY nr`) as any[]; ok(Number(teile[0]?.betrag_cents) === K.kapitalCHeuteCents(dz.parameter), "erste Rechnung passt zum Vertrag");
  await sqlPool`UPDATE fiaon_global_angebote SET status = 'zurueckgezogen' WHERE id = ${id}`.catch(() => {});
}
for (const k of [P.PRUEF_PHASEN_SCHALTER, P.PRUEF_PHASEN_AB]) { const alt = SCHALTER_VORHER.find((x) => x.key === k); alt ? await sqlPool`UPDATE fiaon_settings SET value = ${alt.value} WHERE key = ${k}` : await sqlPool`DELETE FROM fiaon_settings WHERE key = ${k}`; }
console.log(`E-669: ${gut} gut, ${schlecht} offen`); process.exit(schlecht ? 1 : 0);
