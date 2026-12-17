// ═══════════════════════════════════════════════════════════════════════════
// IMPORT: EIN KAPITAL-ANGEBOT FÜR FIRMENKUNDEN AUS PRIVATEN DATEIEN ANLEGEN
// Register E-399 (19.10.2026) — Muster: scripts/angebot-koop-anlegen.ts
//
// Das Repo ist öffentlich (E-242). Deshalb steht hier KEIN Kundendatum: alles kommt aus Dateien AUSSERHALB des Repos:
//   --datei <angebot-daten.json>        { fassung?, gueltigBis?, personId?, kunde, buergin, parameter? }
//   --compliance <compliance-daten.json> Prüfbericht im Schema der Firmenangebote (complianceKundenfassung)
//
// ── AUFRUF ────────────────────────────────────────────────────────────────
//   env -i PATH="$PATH" HOME="$HOME" DATABASE_URL=postgresql://…@127.0.0.1:…/… SESSION_SECRET=… \
//     npx tsx scripts/angebot-kapital-anlegen.ts --datei <privat.json> --compliance <bericht.json>   → Vorschau (nichts geschrieben)
//   … --schreiben                → legt an (nur gegen 127.0.0.1/localhost)
//   … --schreiben --produktion   → gegen die Produktion, NUR mit Justins Go
//   … --vorschau <datei.html>    → wohin die Vorschau des Vertrags geht (Vorgabe: neben der Datei)
//   … --bilder <ordner>          → E-402: die Teamfotos (parameter.team[].foto als Bildname, z. B. team-x.webp) aus dem Ordner prüfen,
//                                   ohne Metadaten an das Angebot binden (fiaon_global_angebot_bilder, nur hinter dem Link).
//                                   Gelesen werden NUR die Dateien, die das Team beim Namen nennt; ein Name, der nach einer
//                                   Unterlage aussieht (Ausweis, Pass, Gehalt, Konto), bricht ab. Fassung A/B und C (E-432).
// Ein zweiter Lauf legt kein zweites Angebot an: Gibt es für dieselbe E-Mail schon ein OFFENES Kapital-Angebot, trägt er
// Kunde, Bürgin, Parameter, Prüfbericht und Gültigkeit dort nach (kapitalAendern). Ein angenommenes fasst er nie an.
//
// ── FASSUNG C — PRIVATPERSONEN (E-432, 27.10.2026) ─────────────────────────
// Trägt die Datei kunde.art „privat“ (oder fassung IA-KAPITAL-…-C), läuft der Weg der Fassung C: Kunde als Privatperson
// (Name, Geburtsdatum/-ort, Staatsangehörigkeit, Anschrift, E-Mail, ausweise[]), parameter nach KapitalCParameter
// (Preise als Endpreise, Finanzierung, Kurs, Konditionen, Unterlagen-Titel; „projekt“ nur noch als Datenfeld — seit Justins Wort vom
// 27.10.2026, 17:40 zeigt kein Kundentext einen Verwendungszweck), buergin wie Fassung B. KEIN Prüfbericht
// (--compliance wird dort nicht gelesen). Die Vorschau schreibt den Vertrag UND die Raten je Laufzeit in die Ausgabe.
// Die Ausweis- und Gehaltsbilder bleiben in der privaten Ablage — dieses Skript lädt sie NIE hoch. Hochgeladen werden nur die
// Teamfotos mit --bilder (Justin 27.10.2026, abends: „Das gesamte Team mit Fotos noch anfügen“): wie A/B, geprüft schon in der
// Vorschau (fehlt ein Bild, bricht der Lauf ab, bevor etwas geschrieben ist); nach dem Anlegen/Nachtragen sagt das Skript, welches
// Teamfoto am Angebot noch fehlt. Das Team steht nur auf der Seite, nie im Vertrag — die Prüfsumme bleibt gleich.
// Runde 2 (27.10.2026): Die Doppel-Suche findet nur offene Angebote der Fassung C (ein Firmen-Kapital-Angebot derselben Adresse
// bleibt unberührt). Mit --schreiben --produktion bricht es ab, wenn SESSION_SECRET fehlt (der Link wäre in der Produktion ungültig)
// oder der Registerstand einer inaktiven Bürgin älter als sieben Tage ist. Der Link für die Mail kommt am sichersten aus dem
// Chefbüro („Link kopieren“, vom Server signiert); das Skript druckt ihn immer absolut.
// E-474 (02.11.2026): zwei Schalter in parameter — "datenVomKunden": true (kunde braucht nur anrede, vorname, nachname, email;
// Geburtsdatum/Anschrift trägt der Kunde selbst ein, den Reisepass lädt er nach der Unterschrift hoch; ein zweiter Lauf überschreibt
// seine Angaben nie) und "fastTrackWahl": true (der Kunde wählt den Fast-Track auf der Seite). Ohne beide: alles wie bisher.
// E-540 (01.12.2026): "pruefVorbehalt": true — der Klick des Kunden schließt den Vertrag NICHT, der Auftrag ist „eingereicht“, ihr
// nehmt im Chefbüro an (sieben Tage ab Eingang). Nur ein echtes true schaltet; false nimmt ihn einem offenen Angebot weg; fehlt der
// Schlüssel, bleibt der Stand. Reihenfolge (Kritik): ERST den Prüfvorbehalt eintragen („unterschriftFrei“: false), prüfen, DANN
// freigeben — kommt er neu dazu und die Datei gibt die Unterschrift frei, bricht --schreiben ab. Nach dem Schreiben liest das Skript
// zurück (fehlt der Vorbehalt, wird die Unterschrift sofort wieder gesperrt). Mit --produktion prüft es vorher, dass die laufende
// Produktion diesen Stand hat (/api/portal/health → build.gitSha, git merge-base). NUR aus dem Deploy-Arbeitsstand starten: ein
// älterer Stand kennt pruefVorbehalt nicht und würfe ihn still weg. Ein eingereichter Auftrag derselben Adresse bricht immer ab.
// E-550 (Justin 07.12.2026): drei weitere Schalter in parameter —
//   "kostenLeise": true      Gründungskosten und Fast-Track ruhiger auf der Seite (Kästchen statt Karten, „Ihr Weg“ ohne Fast-Track-
//                            Betonung, Investition vor dem Vertrag) — Vertrag, Übersicht, Informationen und PDF bleiben unverändert.
//   "pruefAnfrage": true     Prüfung VOR dem Auftrag: Der Kunde reicht zur Prüfung ein (keine Bestellung), ihr gebt im Chefbüro frei oder
//                            lehnt ab; erst nach der Freigabe erteilt er den Auftrag mit dem Knopf „zahlungspflichtig“. Braucht
//                            "datenVomKunden": true und schließt "pruefVorbehalt" aus (sonst Abbruch). Die Unterschrift öffnet NUR
//                            „Freigeben“ — "unterschriftFrei" aus der Datei zählt hier nicht. Darum genügt EIN Lauf (anders als E-540):
//                            Stufe 1 lässt keinen Abschluss zu.
//   "antwortWerktage": 1–7   in wie vielen Werktagen ihr euch meldet (ohne Angabe drei) — nur mit pruefAnfrage (sonst Abbruch).
//   Hat der Kunde schon eingereicht, bricht ein zweiter Lauf ab (das Chefbüro entscheidet). Mit --produktion wie E-540: Schreiben nur, wenn
//   die laufende Produktion genau diesen Stand fährt (produktionKenntStand — generisch: HEAD dieses Arbeitsstands steckt im Live-Stand).
//   Nachbesserung (Gegenprüfung Recht): Schreibt der Kunde nach dem Einreichen, dass eine Angabe falsch ist (Tippfehler im Geburtsdatum),
//   berichtigt  --angaben-berichtigen --schreiben  NUR die Angaben (dieselbe Datei wie beim Anlegen, im Kunden die VOLLSTÄNDIGEN Angaben:
//   Anrede, Name, Geburtsdatum, Geburtsort, Staatsangehörigkeit, Anschrift, E-Mail). Rahmen, Auswahl, Parameter und Bürgin bleiben, wie
//   eingereicht und geprüft — aus der Datei zählt dabei nur der Kunde.
// E-583 (Justin 17.12.2026): zweite Honorar-Staffel für den Regler — "rahmenWahl": { …, "staffel": "E-583" } rechnet das Erfolgshonorar
//   flach mit 1,5 % auf den gesamten gewählten Rahmen (US-$, zum Kurs des Angebots in Euro, volle zehn Euro, mindestens wie E-505);
//   ohne Angabe gilt E-505 (Stufen 5/3/2/1,5 %). Ein zweiter Lauf ohne "staffel" (oder mit einer unbekannten) lässt die Staffel eines
//   offenen Angebots, wie sie ist; nur eine ausdrücklich genannte bekannte Fassung stellt um (die Ausgabe sagt „bleibt“/„wechselt“).
//   Mit --produktion und einer anderen Staffel als E-505 wie E-540: nur, wenn die laufende Produktion genau diesen Stand fährt.
// ═══════════════════════════════════════════════════════════════════════════
import fs from "node:fs";
import path from "node:path";

const arg = (name: string): string | null => { const i = process.argv.indexOf(name); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : null; };
const schreiben = process.argv.includes("--schreiben");
const produktion = process.argv.includes("--produktion");
// E-550 (Nachbesserung): nur die Angaben eines schon eingereichten Angebots berichtigen (siehe oben).
const berichtigen = process.argv.includes("--angaben-berichtigen");
const datei = arg("--datei"); const complianceDatei = arg("--compliance"); const vorschauDatei = arg("--vorschau"); const bilderOrdner = arg("--bilder");
if (!datei) { console.error("ABBRUCH: --datei <angebot-daten.json> fehlt."); process.exit(2); }
const url = String(process.env.DATABASE_URL ?? "");
let host = "";
try { host = new URL(url).hostname; } catch { /* unten */ }
const lokal = ["127.0.0.1", "localhost"].includes(host);
if (!url) { console.error("ABBRUCH: DATABASE_URL fehlt."); process.exit(2); }
if (!lokal && !produktion) { console.error(`ABBRUCH: DATABASE_URL zeigt auf ${host || "?"} — gegen eine fremde Datenbank nur mit --produktion (und Justins Go).`); process.exit(2); }
if (schreiben && lokal && (process.env.BREVO_API_KEY || process.env.MAKE_WEBHOOK_URL)) { console.error("ABBRUCH: Ein Mail-Weg ist gesetzt. Lokal bitte mit env -i starten."); process.exit(2); }

const { sqlPool } = await import("../server/lib/db-pool");
const C = await import("../server/lib/fiaon-global-angebot-kapital");
const S = await import("../shared/fiaon-global-angebot-kapital");
const F = await import("../server/lib/fiaon-global-angebot-firma");
const FS = await import("../shared/fiaon-global-angebot-firma");
const A = await import("../server/lib/fiaon-global-angebot");

const roh = JSON.parse(fs.readFileSync(datei, "utf8"));
if (roh?.kunde?.art === "privat" || /^IA-KAPITAL-.*-C$/.test(String(roh?.fassung ?? ""))) {
  const gut = await fassungC(roh);
  await sqlPool.end();
  process.exit(gut ? 0 : 1);
}
const k = F.firmaKundePruefen(roh.kunde);
if (!k.ok) { console.error(`FEHLER Kunde: ${k.error}`); process.exit(1); }
// E-465 (29.10.2026): neue Angebote mit Staaten-Wahl — „bundesstaat“ in der Datei: Delaware, Florida oder Wyoming (ohne Angabe Delaware).
// Ein schon offenes Angebot behält beim Nachtragen seine Staaten-Fassung (Server) und ohne Angabe seinen Staat.
const SB = await import("../shared/fiaon-global-bundesstaaten");
const parameter = S.kapitalParameterAus(SB.neuesAngebotParameter(roh.parameter));
console.log(`Bundesstaat: ${parameter.bundesstaat} (E-465: ${SB.staatenAufzaehlung()}; ohne Angabe ${SB.STAAT_VORGABE_NAME}) · Zeiten: ${SB.staatEintragungSatz(parameter.bundesstaat)}`);
const pf = S.kapitalParameterFehler(parameter);
if (pf) { console.error(`FEHLER Parameter: ${pf}`); process.exit(1); }
const buergin = C.kapitalBuerginAus(roh.buergin);
const bf = S.kapitalBuerginFehler(buergin);
if (bf) { console.error(`FEHLER Bürgin: ${bf}`); process.exit(1); }
const complianceRoh = complianceDatei ? JSON.parse(fs.readFileSync(complianceDatei, "utf8")) : null;
const compliance = complianceRoh ? FS.complianceKundenfassung(complianceRoh) : null;
if (compliance) console.log(`Prüfbericht: ${compliance.meta.firma} · Gesamtampel ${compliance.gesamt.ampel} · ${compliance.bereiche.length} Bereiche`);

const d = { ref: "FIAON-IA-CVORSCHAU", fassung: String(roh.fassung || S.KAPITAL_FASSUNG), kunde: k.kunde, buergin, parameter, compliance, gueltigBis: String(roh.gueltigBis || "2026-12-31") };
const ziel = vorschauDatei ?? path.join(path.dirname(path.resolve(datei)), "vertrag-vorschau.html");
fs.writeFileSync(ziel, `<!doctype html><meta charset="utf-8"><title>Vorschau</title><body style="max-width:860px;margin:40px auto;font-family:Inter,Arial,sans-serif">${C.kapitalVorschauHtml(d)}</body>`);
console.log(`Vorschau des Vertrags: ${ziel}`);
console.log(`Kunde: ${k.kunde.firma.name} · Prüfsumme der Vorschau ${C.kapitalTextHash(d).slice(0, 16)}…`);
const fehlt = S.kapitalPflichtFehlen(d);
console.log(fehlt.length ? `Für die Annahme fehlt: ${fehlt.join(" · ")}` : "Pflichtfelder vollständig.");

if (!schreiben) { console.log("Nur Vorschau — zum Anlegen --schreiben."); await sqlPool.end(); process.exit(0); }

// E-402: Teamfotos aus dem Ordner (nur Bildnamen aus den Daten) — geprüft und ohne Metadaten (teamBilderLesen, auch für Fassung C)
const bilder = await teamBilderLesen(parameter.team);

await A.ensureAngebotTabellen();
const [offen] = (await sqlPool`
  SELECT id, angebot_ref FROM fiaon_global_angebote
   WHERE status = 'offen' AND fassung LIKE 'IA-KAPITAL-%' AND lower(kunde->>'email') = ${k.kunde.email.toLowerCase()} ORDER BY id DESC LIMIT 1`) as any[];
if (offen) {
  const erg = await C.kapitalAendern(Number(offen.id), { kunde: k.kunde, buergin, parameter: { ...parameter, bundesstaat: roh.parameter?.bundesstaat ?? undefined } as typeof parameter, ...(complianceRoh ? { compliance: complianceRoh } : {}), ...(roh.gueltigBis ? { gueltigBis: roh.gueltigBis } : {}) }, "Skript angebot-kapital-anlegen");
  if (!erg.ok) { console.error(`FEHLER: ${erg.error}`); await sqlPool.end(); process.exit(1); }
  const z = (await A.angebotLesen({ id: Number(offen.id) }))!;
  const dz = C.kapitalDatenAus(z);
  if (bilder.length) { const bs = await F.firmaBilderSpeichern(Number(offen.id), bilder, "Skript angebot-kapital-anlegen"); console.log(bs.ok ? `Bilder: ${bs.gespeichert} eingespielt` : `FEHLER Bilder: ${bs.error}`); }
  console.log(`Nachgetragen: ${offen.angebot_ref} · Link: ${A.angebotKundenPfad(A.angebotTokenErzeugen(dz.ref, dz.gueltigBis))}`);
} else {
  const erg = await C.kapitalAnlegen({ ...roh, kunde: k.kunde, buergin, parameter, compliance: complianceRoh }, "Skript angebot-kapital-anlegen");
  if (!erg.ok) { console.error(`FEHLER: ${erg.error}`); await sqlPool.end(); process.exit(1); }
  if (bilder.length) { const bs = await F.firmaBilderSpeichern(erg.id, bilder, "Skript angebot-kapital-anlegen"); console.log(bs.ok ? `Bilder: ${bs.gespeichert} eingespielt` : `FEHLER Bilder: ${bs.error}`); }
  console.log(`Angelegt: ${erg.ref} (id ${erg.id}) · Link: ${erg.link}`);
}
await sqlPool.end();
process.exit(0);

// ═══════════════════════════════════════════════════════════════════════════
// FASSUNG C (Privatperson, E-432)
// ═══════════════════════════════════════════════════════════════════════════
async function fassungC(roh: any): Promise<boolean> {
  const KC = await import("../server/lib/fiaon-global-angebot-kapital-c");
  const SC = await import("../shared/fiaon-global-angebot-kapital-c");
  const SB = await import("../shared/fiaon-global-bundesstaaten");
  // E-487 (09.11.2026): dieselbe Quelle wie der Server — Staaten-Wahl (E-465) und die aktuelle Tempo-Fassung (Fast-Track = Vorrang in allen
  // Schritten, keine „72 Stunden“), damit die Vorschau genau den Vertrag zeigt, den der Kunde liest.
  const parameter = SC.kapitalCNeuesAngebotParameter(roh.parameter);
  // E-474: parameter.datenVomKunden = true → beim Anlegen genügen Anrede, Vor-/Nachname und E-Mail (Telefon freiwillig); Geburtsdatum
  // und Anschrift trägt der Kunde auf seiner Seite ein, den Reisepass lädt er nach der Unterschrift hoch. Ohne den Parameter: wie bisher.
  const k = SC.kapitalCKundePruefen(roh.kunde, parameter.datenVomKunden ? { nurKontakt: true } : {});
  if (!k.ok) { console.error(`FEHLER Kunde: ${k.error}${parameter.datenVomKunden ? "" : " (Geburtsdatum, Anschrift und Ausweis trägt der Kunde selbst ein: parameter.datenVomKunden = true)"}`); await sqlPool.end(); process.exit(1); }
  // E-540: mit Prüfvorbehalt kommt der Reisepass erst nach eurer Annahme (Variante a).
  if (parameter.datenVomKunden) console.log(`Angaben vom Kunden (E-474): Geburtsdatum und Anschrift trägt der Kunde auf seiner Seite ein, den Reisepass lädt er ${parameter.pruefVorbehalt ? "nach eurer Annahme" : "nach der Unterschrift"} hoch.`);
  // E-491: Namensvorschlag — vorausgefüllt auf der Seite; ein ungültiger Vorschlag fällt still weg, darum hier sichtbar machen.
  if ((roh as any)?.parameter?.llcVorschlag !== undefined) console.log(parameter.llcVorschlag
    ? `Namensvorschlag (E-491): ${[parameter.llcVorschlag.wunsch, parameter.llcVorschlag.alternative1, parameter.llcVorschlag.alternative2].filter(Boolean).join(" · ")} — die Seite füllt die Felder vor.`
    : "ACHTUNG Namensvorschlag (E-491): ungültig (Wunschname leer, Umlaut, Sonderzeichen oder doppelt) — die Seite bleibt leer.");
  if (parameter.bestand) {
    const b = parameter.bestand;
    console.log(`Bestehende Gesellschaft (E-506): ${b.name}, ${b.bundesstaat}${b.registerNr ? `, Registernummer ${b.registerNr}` : ""}, eingetragen am ${b.eingetragenAm} — übernehmen statt neu gründen: ein Preis ${SC.kapitalCEurCent(SC.kapitalCHeuteCents(parameter))} (kein Fast-Track), Erfolgshonorar ${SC.kapitalCEurCent(parameter.erfolgCents)} bei „übernommen und bankfertig“. Seite: ${b.daten.length} Angabe(n), ${b.gut.length}× „stimmt schon“, ${b.ordnung.length}× „bringen wir in Ordnung“.`);
  } else if ((roh as any)?.parameter?.bestand !== undefined && (roh as any).parameter.bestand !== null) console.log("WARNUNG: bestand in der Datei ist ungültig (Name, Bundesstaat und eingetragenAm als JJJJ-MM-TT sind Pflicht) — das Angebot spricht von einer NEUGRÜNDUNG.");
  // E-583 (Justin 17.12.2026): die Staffel aus der Datei — nur eine bekannte Fassung zählt („E-505“ oder „E-583“ = flach 1,5 %).
  const staffelDatei: unknown = (roh as any)?.parameter?.rahmenWahl?.staffel;
  const staffelGenannt = SC.kapitalCStaffelBekannt(staffelDatei);
  if (parameter.rahmenWahl) {
    const w = parameter.rahmenWahl; const h = (usd: number) => SC.kapitalCEur(SC.kapitalCStaffelHonorarCents(usd, parameter.kursUsdJeEur, w.staffel));
    console.log(`Regler (E-505): der Kunde wählt ${SC.kapitalCUsd(w.minUsd)} bis ${SC.kapitalCUsd(w.maxUsd)} in Schritten von ${SC.kapitalCUsd(w.schrittUsd)}, Stand ${SC.kapitalCUsd(w.gewaehltUsd)} · Erfolgshonorar nach Staffel: ${h(w.minUsd)} (unten) … ${h(w.gewaehltUsd)} (Stand) … ${h(w.maxUsd)} (oben) — Betrag und Honorar der Datei zählen nicht.`);
    const rt = SC.kapitalCRahmenTexte({ ...parameter, rahmenWahl: w });
    console.log(`Honorar-Staffel: ${w.staffel}${staffelGenannt ? " (aus der Datei)" : staffelDatei === undefined ? " (ohne Angabe — ein offenes Angebot behält beim Nachtragen seine Staffel)" : ` — ACHTUNG: „${String(staffelDatei)}“ gibt es nicht (bekannt: ${Object.keys(SC.KAPITAL_C_STAFFELN).join(", ")}); ein offenes Angebot behält seine Staffel`} · Seite: ${rt.staffelZeilen.map((z) => `${z.teil} ${z.satz}`).join(" · ")} · ${rt.staffelFuss}`);
  } else if ((roh as any)?.parameter?.rahmenWahl !== undefined && (roh as any).parameter.rahmenWahl !== null) console.log("WARNUNG: rahmenWahl in der Datei ist ungültig (Grenzen 10.000 bis 1 Mio. US-$, Schritt geht in der Spanne auf) — das Angebot hat KEINEN Regler.");
  if (parameter.fastTrackWahl) console.log(`Fast-Track nach Wahl (E-474): ohne ${SC.kapitalCEurCent(SC.kapitalCHeuteCents(parameter, false))}, mit ${SC.kapitalCEurCent(SC.kapitalCHeuteCents(parameter, true))} — der Kunde wählt auf der Seite.`);
  // E-540: Prüfvorbehalt — nur ein echtes true schaltet; false nimmt ihn weg; alles andere bleibt ohne Wirkung (darum hier sichtbar).
  const prDatei: unknown = (roh as any)?.parameter?.pruefVorbehalt;
  if (parameter.pruefVorbehalt) console.log("Prüfung vor Annahme: an — der Kunde erteilt den Auftrag, ihr nehmt im Chefbüro an (bis sieben Tage nach Eingang).");
  else if (prDatei === false) console.log("Prüfung vor Annahme: aus — die Datei nimmt den Schalter weg (auch einem offenen Angebot, das ihn trägt).");
  else if (prDatei !== undefined) console.log("WARNUNG: pruefVorbehalt in der Datei ist weder true noch false — ohne Wirkung (ein offenes Angebot behält seinen Stand).");
  if (parameter.pruefVorbehalt && parameter.unterschriftFrei) console.log("Hinweis (E-540): Kommt der Prüfvorbehalt mit diesem Lauf neu dazu, bricht --schreiben ab, solange „unterschriftFrei“ true ist — erst mit false eintragen, prüfen, dann freigeben.");
  // E-550 (Justin 07.12.2026): kostenLeise, pruefAnfrage, antwortWerktage — prüfen (klare Abbrüche), je eine Zeile in der Zusammenfassung.
  const SA = await import("../shared/fiaon-global-angebot-kapital-c-anfrage");
  const klDatei: unknown = (roh as any)?.parameter?.kostenLeise;
  const paDatei: unknown = (roh as any)?.parameter?.pruefAnfrage;
  const awDatei: unknown = (roh as any)?.parameter?.antwortWerktage;
  const e550Abbruch = async (satz: string) => { console.error(`ABBRUCH (E-550): ${satz} Nichts geschrieben.`); await sqlPool.end(); process.exit(2); };
  if (paDatei === true && !parameter.datenVomKunden) await e550Abbruch("„pruefAnfrage“ braucht „datenVomKunden“: true — der Kunde trägt seine Angaben auf der Seite ein, die wir dann prüfen.");
  if (paDatei === true && parameter.pruefVorbehalt) await e550Abbruch("„pruefAnfrage“ (Prüfung VOR dem Auftrag) und „pruefVorbehalt“ (Prüfung NACH dem Auftrag, E-540) schließen sich aus — bitte nur einen Schalter setzen.");
  if (paDatei !== undefined && paDatei !== true && paDatei !== false) console.log("WARNUNG: pruefAnfrage in der Datei ist weder true noch false — ohne Wirkung (ein offenes Angebot behält seinen Stand).");
  if (awDatei !== undefined && !(typeof awDatei === "number" && Number.isInteger(awDatei) && awDatei >= 1 && awDatei <= 7)) await e550Abbruch("„antwortWerktage“ ist eine ganze Zahl von 1 bis 7 (ohne Angabe gelten drei Werktage).");
  if (awDatei !== undefined && paDatei !== true) await e550Abbruch("„antwortWerktage“ gilt nur mit „pruefAnfrage“: true.");
  if (parameter.kostenLeise) console.log("Kosten leise (E-550): an — Gründungskosten und Fast-Track ruhiger auf der Seite (Kästchen statt Karten, Investition vor dem Vertrag); Vertrag, Übersicht, Informationen und PDF unverändert.");
  else if (klDatei === false) console.log("Kosten leise (E-550): aus — die Datei nimmt den Schalter weg.");
  else if (klDatei !== undefined) console.log("WARNUNG: kostenLeise in der Datei ist weder true noch false — ohne Wirkung.");
  else console.log("Kosten leise (E-550): aus.");
  console.log(SA.kapitalCAnfrageLaufZeile(parameter));
  if (parameter.pruefAnfrage) console.log(`Antwort zugesagt (E-550): ${SA.kapitalCWerktageSatz(SA.kapitalCAntwortWerktage(parameter))} ${awDatei === undefined ? "(ohne „antwortWerktage“ gelten drei)" : `(„antwortWerktage“: ${String(awDatei)})`} — die Aufgabe an Justin ist genau am zugesagten Werktag fällig.`);
  // Mit Prüfung vor dem Auftrag öffnet NUR „Freigeben“ im Chefbüro die Unterschrift (der Server erzwingt es ebenso).
  if (parameter.pruefAnfrage) {
    if (parameter.unterschriftFrei) console.log("Unterschrift (E-550): bleibt gesperrt bis „Freigeben“ im Chefbüro — „unterschriftFrei“: true aus der Datei zählt hier nicht.");
    parameter.unterschriftFrei = false;
  }
  console.log(`Bundesstaat: ${parameter.bundesstaat} (E-465: ${SB.staatenAufzaehlung()}; ohne Angabe ${SB.STAAT_VORGABE_NAME}) · Zeiten: ${SB.staatEintragungSatz(parameter.bundesstaat)}`);
  const pf = SC.kapitalCParameterFehler(parameter);
  if (pf) { console.error(`FEHLER Parameter: ${pf}`); await sqlPool.end(); process.exit(1); }
  const buergin = C.kapitalBuerginAus(roh.buergin);
  const bf = SC.kapitalCBuerginFehler(buergin);
  if (bf) { console.error(`FEHLER Bürgin: ${bf}`); await sqlPool.end(); process.exit(1); }
  if (complianceDatei) console.log("Hinweis: Fassung C hat keinen Prüfbericht — --compliance wird nicht gelesen.");
  const d = { ref: "FIAON-IA-CVORSCHAU", fassung: SC.KAPITAL_C_FASSUNG, kunde: k.kunde, buergin, parameter, gueltigBis: String(roh.gueltigBis || "2026-12-31") };
  const ziel = vorschauDatei ?? path.join(path.dirname(path.resolve(datei!)), "vertrag-vorschau.html");
  const vorschauHtml = KC.kapitalCVorschauHtml(d);
  fs.writeFileSync(ziel, `<!doctype html><meta charset="utf-8"><title>Vorschau</title><body style="max-width:860px;margin:40px auto;font-family:Inter,Arial,sans-serif">${vorschauHtml}</body>`);
  console.log(`Vorschau des Vertrags: ${ziel}`);
  // E-540: Mit Prüfvorbehalt heißt Ziffer 9 „Zustandekommen, Laufzeit und Ende“ — sonst passt der Vertrag nicht zum Schalter.
  if (parameter.pruefVorbehalt) {
    const z9 = SC.KAPITAL_C_PRUEFUNG.vertrag.z9titel;
    if (vorschauHtml.includes(z9)) console.log(`Vertrag: Ziffer 9 „${z9}“ (Prüf-Fassung E-540).`);
    else { console.error(`ABBRUCH: Prüfvorbehalt an, aber Ziffer 9 heißt nicht „${z9}“ — der Vertrag passt nicht zum Schalter. Nichts geschrieben.`); await sqlPool.end(); process.exit(2); }
  }
  console.log(`Kunde: ${SC.kapitalCName(k.kunde)} (Privatperson) · Prüfsumme der Vorschau ${KC.kapitalCTextHash(d).slice(0, 16)}…`);
  console.log(`Finanzierung ${SC.kapitalCEurCent(parameter.betragCents)} · Kurs ${parameter.kursUsdJeEur} (${parameter.kursDatum}) · heute ${SC.kapitalCEurCent(SC.kapitalCHeuteCents(parameter))}, bei Eintragung ${SC.kapitalCEurCent(parameter.erfolgCents)}, ab Jahr 2 ${SC.kapitalCEurCent(parameter.jahresCents)}`);
  for (const j of SC.kapitalCLaufzeiten(parameter)) {
    const pl = SC.kapitalCPlan(parameter, j);
    console.log(`  ${String(j).padStart(2)} Jahre: Rate ${SC.kapitalCEurCent(pl.monatsrateCents).padStart(12)} (≈ ${SC.kapitalCUsd(pl.usd.monatsrate)}) · Zinsen ${SC.kapitalCEurCent(pl.zinsenCents)} · Rückzahlung ${SC.kapitalCEurCent(pl.rueckzahlungCents)} · Zins zuletzt ${SC.kapitalCProzent(pl.zinsZuletztBp)}`);
  }
  // E-550: mit Prüfung vor dem Auftrag gibt „Freigeben“ im Chefbüro die Unterschrift frei, nicht die Datei — so steht es auch hier.
  const fehlt = SC.kapitalCPflichtFehlen(d).map((x) => (parameter.pruefAnfrage && x.startsWith("Freigabe zur Unterschrift") ? SA.KAPITAL_C_ANFRAGE.intern.pflichtFreigabe : x));
  console.log(fehlt.length ? `Für die Annahme fehlt: ${fehlt.join(" · ")}` : "Pflichtfelder vollständig.");
  // Justin 27.10.2026, abends: das Team mit Fotos (wie A/B). Die Fotos prüft schon die Vorschau — fehlt eines, bricht der Lauf ab,
  // bevor etwas geschrieben ist. Das Team steht nur auf der Seite: Die Prüfsumme oben ist mit und ohne Team dieselbe.
  const teamNamen = teamBildNamen(parameter.team);
  const haus = parameter.team.filter((t) => String(t.foto ?? "").startsWith("haus:")).length;
  console.log(`Team: ${parameter.team.length} Person(en) · ${haus} Porträt(s) des Hauses · ${teamNamen.length} Foto(s) am Angebot · Prüfsumme ohne Team ${KC.kapitalCTextHash({ ...d, parameter: { ...parameter, team: [] } }) === KC.kapitalCTextHash(d) ? "gleich" : "ANDERS"}`);
  const bilder = await teamBilderLesen(parameter.team);
  if (teamNamen.length && !bilderOrdner) console.log(`Hinweis: ${teamNamen.length} Teamfoto(s) als Bildname, aber ohne --bilder — liegen sie noch nicht am Angebot, zeigt die Seite dort Initialen.`);
  // Runde 2: Der Satz „derzeit als inaktiv geführt (Stand …)“ steht im Vertrag — ein alter Stand ist beim Versand falsch oder veraltet.
  const standAlter = parameter.buerginStandAm ? Math.round((Date.parse(`${new Date().toISOString().slice(0, 10)}T12:00:00Z`) - Date.parse(`${parameter.buerginStandAm}T12:00:00Z`)) / 864e5) : null;
  if (!parameter.buerginAktiv && (standAlter == null || standAlter > 7)) {
    const satz = `Registerstand der Bürgin ${standAlter == null ? "ohne Datum" : `älter als 7 Tage (${standAlter} Tage)`} — Sunbiz am Versandtag prüfen und buerginStandAm setzen (bei aktiv: buerginAktiv=true).`;
    if (schreiben && produktion) { console.error(`ABBRUCH: ${satz}`); await sqlPool.end(); process.exit(2); }
    console.log(`WARNUNG: ${satz}`);
  }
  if (!schreiben) { console.log("Nur Vorschau — zum Anlegen --schreiben."); return true; }
  // Der Link wird mit SESSION_SECRET signiert — ohne das Geheimnis der Produktion wäre er dort ungültig (403).
  if (produktion && !process.env.SESSION_SECRET) { console.error("ABBRUCH: --produktion ohne SESSION_SECRET — der gedruckte Link wäre in der Produktion ungültig. Link sonst aus dem Chefbüro („Link kopieren“)."); await sqlPool.end(); process.exit(2); }
  await A.ensureAngebotTabellen();
  // Runde 2 (Technik): NUR Fassung C — ein offenes Firmen-Kapital-Angebot (A/B) derselben Adresse darf hier nie überschrieben werden.
  // E-540: Ein eingereichter Auftrag (Prüfvorbehalt) derselben Adresse geht vor — er wartet auf eure Prüfung, ändern geht nicht mehr.
  const [offen] = (await sqlPool`
    SELECT id, angebot_ref, fassung, status FROM fiaon_global_angebote
     WHERE status IN ('offen', 'eingereicht') AND fassung LIKE 'IA-KAPITAL-%-C' AND lower(kunde->>'email') = ${k.kunde.email.toLowerCase()}
     ORDER BY (status = 'eingereicht') DESC, id DESC LIMIT 1`) as any[];
  if (offen && String(offen.status) === "eingereicht") {
    console.error(`ABBRUCH: ${offen.angebot_ref} ist unterschrieben und wartet auf eure Prüfung (Chefbüro › Global-Aufträge › Individualangebote: „Auftrag annehmen“ oder „Ablehnen“). Ändern geht nicht mehr — nichts geschrieben.`);
    await sqlPool.end(); process.exit(2);
  }
  // E-540: der Prüfvorbehalt vorher (offenes Angebot) und nachher (Datei: true setzt, false nimmt weg, sonst bleibt der Stand).
  const zOffen = offen ? (await A.angebotLesen({ id: Number(offen.id) }))! : null;
  // E-550: Hat der Kunde schon zur Prüfung eingereicht, entscheidet das Chefbüro — ein zweiter Lauf verschöbe, was er eingereicht hat.
  const anfrageOffen = zOffen ? SA.kapitalCAnfrageAus(zOffen.schalter) : null;
  if (offen && anfrageOffen) {
    // Nachbesserung (Gegenprüfung Recht): Eine reine Korrektur der Angaben bleibt möglich — der Server lässt nur den Kunden zu (vollständig).
    if (berichtigen) {
      const erg = await KC.kapitalCAendern(Number(offen.id), { angabenBerichtigen: true, kunde: roh.kunde }, "Skript angebot-kapital-anlegen (Angaben berichtigt)");
      if (!erg.ok) { console.error(`FEHLER (E-550, Korrektur der Angaben): ${erg.error}`); await sqlPool.end(); process.exit(1); }
      console.log(`Angaben berichtigt (E-550): ${offen.angebot_ref} — nur die Angaben; Rahmen, Auswahl und Bedingungen bleiben, wie eingereicht.${anfrageOffen.freigegeben ? " Die Seite des Kunden zeigt den Vertrag mit den neuen Angaben (er lädt sie neu, bevor er unterschreibt)." : ""}`);
      return true;
    }
    console.error(`ABBRUCH (E-550): ${offen.angebot_ref} wurde am ${SC.kapitalCBerlinZeit(anfrageOffen.am)} zur Prüfung eingereicht${anfrageOffen.freigegeben ? " und ist freigegeben" : ""} — ändern geht nicht mehr (Chefbüro › Global-Aufträge › Individualangebote: „Freigeben“ oder „Ablehnen“; für etwas anderes ein neues Angebot). Nur die Angaben berichtigen: mit --angaben-berichtigen und den vollständigen Angaben in der Datei. Nichts geschrieben.`);
    await sqlPool.end(); process.exit(2);
  }
  if (berichtigen) { console.error("ABBRUCH (E-550): --angaben-berichtigen gilt nur für ein Angebot, das der Kunde schon zur Prüfung eingereicht hat — sonst trägt er seine Angaben selbst ein. Nichts geschrieben."); await sqlPool.end(); process.exit(2); }
  const vorher = zOffen ? KC.kapitalCDatenAus(zOffen).parameter : null;
  const prVorher = vorher?.pruefVorbehalt === true;
  const prNachher = parameter.pruefVorbehalt === true || (prDatei !== false && prVorher);
  // E-550: nach dem Lauf (Datei: true setzt, false nimmt weg, sonst bleibt der Stand des offenen Angebots).
  const paNachher = parameter.pruefAnfrage === true || (paDatei !== false && vorher?.pruefAnfrage === true);
  const klNachher = parameter.kostenLeise === true || (klDatei !== false && vorher?.kostenLeise === true);
  if (paNachher && prNachher) { console.error("ABBRUCH (E-550): Das offene Angebot trägt den Prüfvorbehalt (E-540) — die Prüfung vor dem Auftrag schließt ihn aus. Erst „pruefVorbehalt“: false, dann neu starten. Nichts geschrieben."); await sqlPool.end(); process.exit(2); }
  // Kritik: Kommt der Prüfvorbehalt neu dazu, gibt derselbe Lauf die Unterschrift nicht frei — erst eintragen, prüfen, dann freigeben.
  if (parameter.pruefVorbehalt && !prVorher && parameter.unterschriftFrei && vorher?.unterschriftFrei !== true) {
    console.error(`ABBRUCH: Der Prüfvorbehalt kommt mit diesem Lauf neu dazu — dann bleibt die Unterschrift in diesem Lauf gesperrt. Bitte in der Datei "unterschriftFrei": false setzen und neu starten; danach prüfen (ro.mjs: parameter->>'pruefVorbehalt' = 'true'; die Kundenseite zeigt „So kommt Ihr Vertrag zustande“) — erst dann "unterschriftFrei": true und noch einmal. Nichts geschrieben.`);
    await sqlPool.end(); process.exit(2);
  }
  // Ein alter Server liest den Schlüssel nicht und nähme beim Klick sofort an — darum muss die Produktion genau diesen Stand haben.
  if (produktion && prNachher) {
    const st = await produktionKenntStand();
    if (!st.ok) { console.error(`ABBRUCH: Nicht belegt, dass die Produktion den Prüfvorbehalt kennt (${st.grund}) — erst committen und deployen (deploy-warten.sh), dann neu starten. Ein alter Server nähme beim Klick sofort an. Nichts geschrieben.`); await sqlPool.end(); process.exit(2); }
    console.log(`Produktion hat diesen Stand (läuft auf ${st.sha}) — der Prüfvorbehalt wird dort gelesen.`);
  }
  // E-550: dasselbe für die neuen Schalter — ein alter Server kennte weder „Zur Prüfung einreichen“ noch das Kästchen (generisch: HEAD dieses
  // Arbeitsstands muss im Live-Stand stecken, FIAON_LIVE_GIT_SHA vom Läufer oder /api/portal/health, git merge-base wie oben).
  if (produktion && (paNachher || klNachher)) {
    const st = await produktionKenntStand();
    if (!st.ok) { console.error(`ABBRUCH (E-550): Nicht belegt, dass die Produktion ${[paNachher ? "die Prüfung vor dem Auftrag" : null, klNachher ? "„Kosten leise“" : null].filter(Boolean).join(" und ")} kennt (${st.grund}) — erst committen und deployen (deploy-warten.sh), dann neu starten. Nichts geschrieben.`); await sqlPool.end(); process.exit(2); }
    console.log(`Produktion hat diesen Stand (läuft auf ${st.sha}) — die Schalter von E-550 werden dort gelesen.`);
  }
  // E-583: die Staffel nach dem Lauf — eine bekannte aus der Datei gilt; sonst bleibt die des offenen Angebots (ein zweiter Lauf stellt
  // sie nie still um), bei einem neuen Angebot E-505. Ein Wechsel steht hier offen in der Ausgabe.
  const w583 = parameter.rahmenWahl;
  const staffelVorher = vorher?.rahmenWahl?.staffel ?? null;
  const staffelNachher = w583 ? (staffelGenannt || !staffelVorher ? w583.staffel : staffelVorher) : null;
  if (staffelNachher && staffelVorher) console.log(staffelNachher === staffelVorher ? `Honorar-Staffel: bleibt ${staffelVorher}.` : `Honorar-Staffel: wechselt ${staffelVorher} → ${staffelNachher} (aus der Datei).`);
  // Ein älterer Server kennt nur E-505 und rechnete jede andere Staffel still als E-505 — darum wie E-540/E-550 nur mit diesem Stand live.
  if (produktion && staffelNachher && staffelNachher !== SC.KAPITAL_C_STAFFEL.fassung) {
    const st = await produktionKenntStand();
    if (!st.ok) { console.error(`ABBRUCH (E-583): Nicht belegt, dass die Produktion die Staffel ${staffelNachher} kennt (${st.grund}) — erst committen und deployen (deploy-warten.sh), dann neu starten. Ein alter Server rechnete das Erfolgshonorar nach E-505. Nichts geschrieben.`); await sqlPool.end(); process.exit(2); }
    console.log(`Produktion hat diesen Stand (läuft auf ${st.sha}) — die Staffel ${staffelNachher} wird dort gerechnet.`);
  }
  let id: number;
  if (offen) {
    // E-540: false in der Datei nimmt den Prüfvorbehalt ausdrücklich weg (ohne den Schlüssel behielte kapitalCAendern den Stand).
    // E-550: false in der Datei nimmt auch kostenLeise und pruefAnfrage ausdrücklich weg (ohne den Schlüssel bliebe der Stand).
    // E-583: Nennt die Datei keine bekannte Staffel, geht der Regler OHNE Staffel an den Server — dann behält das Angebot seine.
    const rahmenOhneStaffel = w583 && !staffelGenannt ? { rahmenWahl: { minUsd: w583.minUsd, maxUsd: w583.maxUsd, schrittUsd: w583.schrittUsd, gewaehltUsd: w583.gewaehltUsd } } : {};
    const erg = await KC.kapitalCAendern(Number(offen.id), { kunde: k.kunde, buergin, parameter: { ...parameter, bundesstaat: roh.parameter?.bundesstaat ?? undefined, ...(prDatei === false ? { pruefVorbehalt: false } : {}), ...(paDatei === false ? { pruefAnfrage: false } : {}), ...(klDatei === false ? { kostenLeise: false } : {}), ...rahmenOhneStaffel } as typeof parameter, ...(roh.gueltigBis ? { gueltigBis: roh.gueltigBis } : {}) }, "Skript angebot-kapital-anlegen");
    if (!erg.ok) { console.error(`FEHLER: ${erg.error}`); await sqlPool.end(); process.exit(1); }
    id = Number(offen.id);
    const z = (await A.angebotLesen({ id }))!;
    const dz = KC.kapitalCDatenAus(z);
    const { absoluteUrl } = await import("../server/fiaon-base-url");
    console.log(`Nachgetragen: ${offen.angebot_ref} · Link: ${absoluteUrl(A.angebotKundenPfad(A.angebotTokenErzeugen(dz.ref, dz.gueltigBis)))}`);
  } else {
    const erg = await KC.kapitalCAnlegen({ ...roh, kunde: k.kunde, buergin, parameter }, "Skript angebot-kapital-anlegen");
    if (!erg.ok) { console.error(`FEHLER: ${erg.error}`); await sqlPool.end(); process.exit(1); }
    id = erg.id;
    console.log(`Angelegt: ${erg.ref} (id ${erg.id}) · Link: ${erg.link}`);
  }
  // E-540 (Kritik): zurücklesen — soll der Prüfvorbehalt gelten, fehlt aber in der Datenbank, wird die Unterschrift sofort gesperrt.
  if (prNachher || prDatei === false) {
    const p2 = alsObjekt((await A.angebotLesen({ id }))?.parameter);
    if (prNachher && p2.pruefVorbehalt !== true) {
      if (p2.unterschriftFrei === true) {
        const zu = await KC.kapitalCAendern(id, { parameter: { ...p2, unterschriftFrei: false } }, "Skript angebot-kapital-anlegen (E-540: Prüfvorbehalt fehlte nach dem Schreiben)");
        console.error(zu.ok ? "Die Unterschrift ist wieder gesperrt." : `Die Unterschrift ließ sich NICHT sperren (${zu.error}) — sofort im Chefbüro prüfen!`);
      }
      console.error("ABBRUCH: Der Prüfvorbehalt steht nach dem Schreiben NICHT in der Datenbank — bitte der Technik melden.");
      await sqlPool.end(); process.exit(1);
    }
    if (prDatei === false && p2.pruefVorbehalt === true) console.log("WARNUNG: Der Prüfvorbehalt steht noch am Angebot — die Datei wollte ihn wegnehmen.");
    else console.log(`Zurückgelesen: Prüfvorbehalt ${p2.pruefVorbehalt === true ? "an" : "aus"} · Unterschrift ${p2.unterschriftFrei === true ? "frei" : "gesperrt"}.`);
  }
  // E-550: zurücklesen — soll die Prüfung vor dem Auftrag gelten, fehlt aber in der Datenbank (oder ist die Unterschrift offen), sofort sperren.
  if (paNachher || paDatei === false || klNachher || klDatei === false) {
    const p2 = alsObjekt((await A.angebotLesen({ id }))?.parameter);
    if (paNachher && (p2.pruefAnfrage !== true || p2.unterschriftFrei === true)) {
      if (p2.unterschriftFrei === true) {
        const zu = await KC.kapitalCAendern(id, { parameter: { ...p2, unterschriftFrei: false } }, "Skript angebot-kapital-anlegen (E-550: Prüfung vor dem Auftrag fehlte nach dem Schreiben)");
        console.error(zu.ok ? "Die Unterschrift ist wieder gesperrt." : `Die Unterschrift ließ sich NICHT sperren (${zu.error}) — sofort im Chefbüro prüfen!`);
      }
      console.error("ABBRUCH (E-550): Die Prüfung vor dem Auftrag steht nach dem Schreiben NICHT (oder nicht gesperrt) in der Datenbank — bitte der Technik melden.");
      await sqlPool.end(); process.exit(1);
    }
    console.log(`Zurückgelesen (E-550): Prüfung vor dem Auftrag ${p2.pruefAnfrage === true ? `an (Antwort ${SA.kapitalCWerktageSatz(SA.kapitalCAntwortWerktage({ pruefAnfrage: true, antwortWerktage: typeof p2.antwortWerktage === "number" ? p2.antwortWerktage : undefined }))})` : "aus"} · Kosten leise ${p2.kostenLeise === true ? "an" : "aus"} · Unterschrift ${p2.unterschriftFrei === true ? "frei" : "gesperrt"}.`);
  }
  // E-583: zurücklesen — welche Staffel steht jetzt am Angebot, und welches Erfolgshonorar rechnet der Server daraus?
  let gut = true;
  if (staffelNachher) {
    const z2 = await A.angebotLesen({ id });
    const p2 = z2 ? KC.kapitalCDatenAus(z2).parameter : null;
    const st2 = p2?.rahmenWahl?.staffel ?? null;
    if (st2 !== staffelNachher) { console.error(`FEHLER (E-583): Am Angebot steht die Staffel ${st2 ?? "—"}, erwartet ${staffelNachher} — bitte prüfen.`); gut = false; }
    else console.log(`Zurückgelesen: Honorar-Staffel ${st2} · Stand ${SC.kapitalCUsd(p2!.rahmenWahl!.gewaehltUsd)} · Erfolgshonorar ${SC.kapitalCEurCent(p2!.erfolgCents)}.`);
  }
  // Die Teamfotos ans Angebot (wie A/B: firmaBilderSpeichern, nur hinter dem Link) — und sagen, welches dort noch fehlt.
  if (bilder.length) {
    const bs = await F.firmaBilderSpeichern(id, bilder, "Skript angebot-kapital-anlegen");
    if (bs.ok) console.log(`Bilder: ${bs.gespeichert} eingespielt`); else { console.error(`FEHLER Bilder: ${bs.error}`); gut = false; }
  }
  if (teamNamen.length) {
    const da = new Set(await F.firmaBilderNamen(id));
    const fehlen = teamNamen.filter((n) => !da.has(n));
    console.log(fehlen.length ? `WARNUNG: ${fehlen.length} Teamfoto(s) fehlen am Angebot (${fehlen.join(", ")}) — mit --bilder <ordner> nachholen; bis dahin stehen dort Initialen.` : `Teamfotos am Angebot: alle ${teamNamen.length} da.`);
  }
  return gut;
}

// ═══════════════════════════════════════════════════════════════════════════
// TEAMFOTOS (E-402, für Fassung C mit E-432) — NUR die Bilder, die das Team beim Namen nennt
// ═══════════════════════════════════════════════════════════════════════════
/** Die Bildnamen am Angebot, die das Team nennt (ohne „haus:“-Porträts), jeder einmal. */
function teamBildNamen(team: { foto?: string | null }[]): string[] {
  return Array.from(new Set(team.map((t) => String(t.foto ?? "")).filter((n) => FS.FIRMA_BILD_NAME.test(n))));
}
/** Mit --bilder: die genannten Teamfotos aus dem Ordner lesen, prüfen und ohne Metadaten zurückgeben — sonst nichts. */
async function teamBilderLesen(team: { foto?: string | null }[]): Promise<{ name: string; daten: Buffer; typ: "image/webp" | "image/png" | "image/jpeg" }[]> {
  const aus: { name: string; daten: Buffer; typ: "image/webp" | "image/png" | "image/jpeg" }[] = [];
  if (!bilderOrdner) return aus;
  // Ein Name, der nach einer Unterlage aussieht — solche Dateien lädt dieses Skript nie hoch (hier, nicht oben im Modul: die
  // Funktion läuft, bevor der Lauf das Modulende erreicht).
  const UNTERLAGE_NAME = /(ausweis|reisepass|passport|gehalt|lohn|konto|identit|(^|-)pass(-|\.)|(^|-)id(-|\.))/;
  const { bildOhneMetadaten } = await import("../server/lib/fiaon-bild-bereinigen");
  for (const n of teamBildNamen(team)) {
    if (UNTERLAGE_NAME.test(n)) { console.error(`ABBRUCH: „${n}“ sieht nach einer Unterlage aus (Ausweis, Pass, Gehalt, Konto) — Teamfotos tragen einen eigenen Namen (team-….webp).`); await sqlPool.end(); process.exit(2); }
    const pfad = path.join(bilderOrdner, n);
    if (!fs.existsSync(pfad)) { console.error(`FEHLER Bild fehlt: ${n}`); await sqlPool.end(); process.exit(1); }
    try {
      const b = bildOhneMetadaten(fs.readFileSync(pfad), n);
      aus.push({ name: n, daten: b.daten, typ: b.typ });
    } catch (e) { console.error(`FEHLER Bild: ${e instanceof Error ? e.message : String(e)}`); await sqlPool.end(); process.exit(1); }
  }
  console.log(`Teamfotos: ${aus.length} geprüft`);
  return aus;
}

// ═══════════════════════════════════════════════════════════════════════════
// E-540: PRÜFVORBEHALT — Rücklesen und „kennt die Produktion diesen Stand?“
// ═══════════════════════════════════════════════════════════════════════════
/** jsonb als Objekt — auch wenn die Zeile es als JSON-Text trägt (Falle E-238). */
function alsObjekt(v: unknown): Record<string, unknown> {
  let x = v;
  for (let i = 0; i < 2 && typeof x === "string"; i++) { try { x = JSON.parse(x); } catch { return {}; } }
  return x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : {};
}
/**
 * Der Stand dieses Skripts (HEAD, ohne ungespeicherte Änderungen in server/, shared/ und diesem Skript) muss in der laufenden
 * Produktion stecken. Quelle des Produktionsstands: der Läufer (10_Nacharbeit/werkzeuge/angebot/kapital-anlegen-prod.py) liest den
 * Commit des Render-Deploys mit Status „live“ und gibt ihn als FIAON_LIVE_GIT_SHA mit — /api/portal/health ist in der Produktion
 * nicht eingehängt (01.12.2026, erster echter Lauf); ohne die Variable bleibt /api/portal/health → build.gitSha. Danach
 * git merge-base --is-ancestor HEAD <sha> (vorher git fetch).
 */
async function produktionKenntStand(): Promise<{ ok: true; sha: string } | { ok: false; grund: string }> {
  const { spawnSync } = await import("node:child_process");
  const { fileURLToPath } = await import("node:url");
  const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const git = (...a: string[]) => spawnSync("git", a, { cwd: wurzel, encoding: "utf8", timeout: 60_000 });
  const schmutz = git("status", "--porcelain", "--untracked-files=no", "--", "server", "shared", "scripts/angebot-kapital-anlegen.ts");
  if (schmutz.status !== 0) return { ok: false, grund: `git status ging nicht: ${String(schmutz.stderr || schmutz.error?.message || "?").trim().slice(0, 120)}` };
  if (schmutz.stdout.trim()) return { ok: false, grund: "dieser Arbeitsstand hat ungespeicherte Änderungen in server/, shared/ oder diesem Skript" };
  const head = git("rev-parse", "HEAD").stdout.trim();
  if (!/^[0-9a-f]{40}$/.test(head)) return { ok: false, grund: "HEAD dieses Arbeitsstands ist nicht lesbar" };
  const vomLaeufer = String(process.env.FIAON_LIVE_GIT_SHA ?? "").trim();
  let adresse = "der Render-Deploy (Läufer)";
  let sha = "";
  if (/^[0-9a-f]{7,40}$/i.test(vomLaeufer)) sha = vomLaeufer;
  else {
    const { fiaonBaseUrl } = await import("../server/fiaon-base-url");
    adresse = `${fiaonBaseUrl()}/api/portal/health`;
    try {
      const r = await fetch(`${adresse}?t=${Date.now()}`, { headers: { "cache-control": "no-cache" }, signal: AbortSignal.timeout(15_000) });
      const j = (await r.json().catch(() => null)) as { build?: { gitSha?: unknown } } | null;
      sha = String(j?.build?.gitSha ?? "").trim();
    } catch (e) { return { ok: false, grund: `${adresse} antwortet nicht: ${e instanceof Error ? e.message : String(e)}` }; }
  }
  if (!/^[0-9a-f]{7,40}$/i.test(sha)) return { ok: false, grund: `${adresse} meldet keinen Stand (build.gitSha fehlt)` };
  git("fetch", "--quiet", "origin"); // scheitert es, kann der Stand der Produktion trotzdem schon hier sein
  const r = git("merge-base", "--is-ancestor", head, sha);
  if (r.status === 0) return { ok: true, sha };
  if (r.status === 1) return { ok: false, grund: `sie läuft auf ${sha}, dieser Stand (${head.slice(0, 8)}) steckt dort noch nicht` };
  return { ok: false, grund: `der Produktionsstand ${sha} ist in diesem Arbeitsstand unbekannt (git fetch?)` };
}
