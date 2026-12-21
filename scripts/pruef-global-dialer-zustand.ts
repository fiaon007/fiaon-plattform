// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-611 — die Zustandsmaschine der Seite „Leads anrufen“ (21.12.2026)
//
// Ohne Browser, ohne Datenbank: client/src/components/admin/global-anrufen/{zustand,formate}.ts sind rein. Geprüft wird, was
// am Telefon wehtäte — ein Sprung zum nächsten Lead mitten im Gespräch, ein Hotline-Anruf als eigener, eine Notiz beim
// Falschen, eine KI, die Justins Wahl überschreibt. Alle Namen und Nummern sind erfunden.
// Aufruf: npx tsx scripts/pruef-global-dialer-zustand.ts
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import path from "node:path";
import type { AnrufEndeDetail, AnrufStandDetail, DialerAnruf, DialerKi, DialerZeile } from "../shared/fiaon-global-dialer";
import {
  SATZ_FRUEH_AUFGELEGT, SATZ_KEINE_ANTWORT, START, ansichtAus, ergebnisRumpf, formularFehlt, formularFuellen, formularStart, heuteSchonAngerufen,
  naechsterLead, nachlaufOffen, nochFragen, quittungZeilen, reiheFiltern, reiheHalten, reiheOrdnen, rueckrufSchnell, rueckrufZeiten, uebernehmenRumpf,
  wahlAusErgebnis, weiterschalten, type Zustand,
} from "../client/src/components/admin/global-anrufen/zustand";
import { berlinJetzt, dauerWort, leseWort, nummerLesbar, tagWort, webAdresse, zeitWort } from "../client/src/components/admin/global-anrufen/formate";

let gruen = 0, rot = 0;
function ok(name: string, bedingung: boolean, hinweis: unknown = ""): void {
  if (bedingung) { gruen++; console.log(`  ok    ${name}`); }
  else { rot++; console.log(`  ROT   ${name}  → ${typeof hinweis === "string" ? hinweis : JSON.stringify(hinweis)}`); }
}

const T0 = Date.parse("2026-12-21T09:40:00Z"); // Montag, 10:40 in Berlin
const ziel = { key: "k1" as const, firmaId: 1, angebotId: null, titel: "Erika Beispiel", nummer: "+491701110001" };
const ziel2 = { key: "k2" as const, firmaId: 2, angebotId: null, titel: "Max Muster", nummer: "+491701110002" };
const stand = (t: Partial<AnrufStandDetail>): { art: "stand"; detail: AnrufStandDetail; jetzt: number } =>
  ({ art: "stand", jetzt: T0 + 3000, detail: { aktiv: true, personId: null, phase: "waehlt", callId: null, nummer: ziel.nummer, firmaId: 1, quelle: "global-dialer", ...t } });
const ende = (t: Partial<AnrufEndeDetail>): { art: "ende"; detail: AnrufEndeDetail; jetzt: number } =>
  ({ art: "ende", jetzt: T0 + 200_000, detail: { callId: 88, firmaId: 1, angebotId: null, personId: null, nummer: ziel.nummer, dauerSek: 190, verbunden: true, mitAufnahme: true, weg: "browser", quelle: "global-dialer", ...t } });
const kette = (z: Zustand, ...e: Parameters<typeof weiterschalten>[1][]) => e.reduce(weiterschalten, z);

console.log("\n1. Vom Klick bis zur Nachbereitung");
const waehlt = weiterschalten(START, { art: "anrufen", ziel, jetzt: T0 });
ok("Klick → wählt, mit festgehaltenem Lead", waehlt.phase === "waehlt" && waehlt.ziel?.key === "k1");
const spricht = kette(waehlt, stand({}), stand({ phase: "klingelt", callId: 88 }), stand({ phase: "gespraech", callId: 88 }));
ok("klingelt → Gespräch, die Uhr läuft erst ab dem Abheben", spricht.phase === "gespraech" && spricht.beginn === T0 + 3000 && spricht.callId === 88);
ok("Beim Klingeln läuft keine Uhr", kette(waehlt, stand({ phase: "klingelt" })).beginn === null);
ok("Eine verspätete „klingelt“-Meldung wirft das Gespräch nicht zurück", weiterschalten(spricht, stand({ phase: "klingelt" })).phase === "gespraech");
ok("„aktiv: false“ allein beendet nichts", weiterschalten(spricht, stand({ aktiv: false, phase: "bereit" })).phase === "gespraech");
const nach = weiterschalten({ ...spricht, notiz: "Will Unterlagen" }, ende({}));
ok("Ende → Nachbereitung mit Dauer, die Notiz bleibt", nach.phase === "nachbereitung" && nach.dauerSek === 190 && nach.notiz === "Will Unterlagen" && nach.callId === 88);
ok("Ein zweites Ende ändert nichts", weiterschalten(nach, ende({ dauerSek: 1 })) === nach);
ok("Eine verspätete Stand-Meldung auch nicht", weiterschalten(nach, stand({ phase: "gespraech", callId: 88 })) === nach);
const frei = weiterschalten(nach, { art: "weiter", jetzt: T0 + 210_000 });
ok("Weiter → bereit, die Notiz wandert NICHT zum Nächsten", frei.phase === "bereit" && frei.notiz === "" && frei.ziel === null);
ok("… das verlassene Gespräch steht im Nachlauf", frei.nachlauf.length === 1 && frei.nachlauf[0].callId === 88);
ok("… bis der Server es unter „wartet auf dich“ führt", nachlaufOffen(frei.nachlauf, [{ callId: 88, key: "k1", titel: "x", am: "", ergebnis: null }], T0 + 211_000).length === 0
  && nachlaufOffen(frei.nachlauf, [], T0 + 211_000).length === 1 && nachlaufOffen(frei.nachlauf, [], T0 + 900_000).length === 0);

console.log("\n2. Was nicht passieren darf");
ok("Während des Gesprächs kein zweiter Anruf", weiterschalten(spricht, { art: "anrufen", ziel: ziel2, jetzt: T0 }) === spricht);
ok("… und kein „weiter“", weiterschalten(spricht, { art: "weiter", jetzt: T0 }) === spricht);
const hotline = weiterschalten(START, stand({ quelle: null, firmaId: null, phase: "gespraech" }));
ok("Ein Hotline-Gespräch ist nicht unseres, belegt aber die Leitung", hotline.phase === "bereit" && hotline.fremd);
ok("… solange wählt die Seite nicht", weiterschalten(hotline, { art: "anrufen", ziel, jetzt: T0 }) === hotline);
ok("… danach ist sie wieder frei", weiterschalten(hotline, stand({ quelle: null, aktiv: false, phase: "bereit" })).fremd === false);
ok("Das Ende eines Hotline-Gesprächs öffnet keine Nachbereitung", weiterschalten(hotline, ende({ quelle: null })) === hotline);
ok("Hotline während der Nachbereitung: Nachbereitung bleibt, Leitung belegt", (() => { const z = weiterschalten(nach, stand({ quelle: null, phase: "gespraech" })); return z.phase === "nachbereitung" && z.fremd; })());
const frueh = weiterschalten(waehlt, ende({ callId: null, verbunden: false, dauerSek: 0 }));
ok("Aufgelegt, bevor es klingelte → nichts zum Eintragen, ein Satz dazu", frueh.phase === "bereit" && frueh.hinweis?.text === SATZ_FRUEH_AUFGELEGT);
const nein = weiterschalten(waehlt, { art: "abgelehnt", detail: { grund: "Mikrofon ist gesperrt.", firmaId: 1, angebotId: null, quelle: "global-dialer" } });
ok("Abgelehnt → bereit mit Grund am richtigen Lead", nein.phase === "bereit" && nein.hinweis?.key === "k1" && nein.hinweis.text === "Mikrofon ist gesperrt.");
ok("Abgelehnt mitten im Gespräch → das Gespräch bleibt", weiterschalten(spricht, { art: "abgelehnt", detail: { grund: "belegt", firmaId: 2, angebotId: null, quelle: "global-dialer" } }).phase === "gespraech");
const stumm = weiterschalten(waehlt, { art: "keine-antwort" });
ok("Telefon reagiert nicht → Knopf wieder frei mit Satz", stumm.phase === "bereit" && stumm.hinweis?.text === SATZ_KEINE_ANTWORT);
ok("… hat es sich gemeldet, passiert nichts", (() => { const z = weiterschalten(waehlt, stand({})); return weiterschalten(z, { art: "keine-antwort" }) === z; })());
ok("… meldet es sich doch noch, gehört der Anruf weiter zum selben Lead", weiterschalten(stumm, stand({ phase: "klingelt", callId: 9 })).phase === "klingelt");
ok("Angebot ohne Karte: findet der Server eine Firma zur Nummer, bleibt es unser Anruf", (() => {
  const z = weiterschalten(START, { art: "anrufen", ziel: { ...ziel, key: "a5", firmaId: null, angebotId: 5 }, jetzt: T0 });
  return weiterschalten(z, stand({ firmaId: 77, phase: "klingelt" })).phase === "klingelt";
})());
ok("Derselbe Lead noch einmal: die Notiz bleibt; ein anderer Lead: nie", weiterschalten(nach, { art: "anrufen", ziel, jetzt: T0 }).notiz === "Will Unterlagen" && weiterschalten(nach, { art: "anrufen", ziel: ziel2, jetzt: T0 }).notiz === "");
ok("Eine nicht gespeicherte Notiz bleibt stehen, auch über den nächsten Anruf", weiterschalten(weiterschalten(START, { art: "rettung", wert: { titel: "x", text: "y" } }), { art: "anrufen", ziel, jetzt: T0 }).rettung?.text === "y");
ok("KI schon fertig oder ohne Aufnahme: kein „die KI schreibt noch nach“", weiterschalten(nach, { art: "weiter", jetzt: T0, kiFertig: true }).nachlauf.length === 0
  && weiterschalten(weiterschalten(spricht, ende({ mitAufnahme: false })), { art: "weiter", jetzt: T0 }).nachlauf.length === 0);
ok("Nicht abgenommen: kein „die KI schreibt noch nach“", weiterschalten(weiterschalten(waehlt, ende({ verbunden: false, dauerSek: 0 })), { art: "weiter", jetzt: T0 }).nachlauf.length === 0);
ok("Neuer Anruf aus der Nachbereitung: das alte Gespräch geht in den Nachlauf", weiterschalten(nach, { art: "anrufen", ziel: ziel2, jetzt: T0 }).nachlauf[0]?.callId === 88);

console.log("\n3. Die Reihe");
const zeile = (key: string, t: Partial<DialerZeile>): DialerZeile => ({
  key: key as DialerZeile["key"], firmaId: Number(key.slice(1)), angebotId: null, personId: null, firma: "Muster GmbH", name: "Mia Muster", telefon: "+49170", waehlbar: "+491701110003",
  nummerGrund: null, land: "DE", ortszeit: null, englisch: false, temperatur: null, website: null, eingangAm: "2026-12-20T08:00:00Z", versuche: 0, letzterAnruf: null, zustaendig: null,
  gruppe: "neu", stand: "", dran: true, wiederAm: null, rang: 0, ruht: false, ...t,
});
const zeilen = [
  zeile("k5", { gruppe: "nicht_erreicht", rang: 1 }), zeile("k6", { gruppe: "nicht_erreicht", rang: 0, ruht: true }), zeile("k3", { gruppe: "angebot", rang: 2 }), zeile("k4", { gruppe: "angebot", rang: 1, dran: false, wiederAm: "Wieder dran am 23.12." }),
  zeile("k1", { gruppe: "neu", rang: 2 }), zeile("k2", { gruppe: "neu", rang: 1 }), zeile("k9", { gruppe: "kunde" }), zeile("k7", { gruppe: "rueckruf" }), zeile("k8", { gruppe: "abgelaufen", waehlbar: null }),
];
const reihe = reiheOrdnen(zeilen);
const keys = (l: { zeile: DialerZeile }[]) => l.map((p) => p.zeile.key).join(" ");
ok("Ordnung: Rückruf, Neu, Angebot, Abgelaufen, … wer dran ist zuerst, Ruhende hinten", keys(reihe) === "k7 k2 k1 k3 k4 k8 k5 k6 k9", keys(reihe));
ok("„Alle dran“ zeigt nur Anrufbare, die jetzt dran sind", keys(reiheFiltern(reihe, null)) === "k7 k2 k1 k3 k8 k5 k6", keys(reiheFiltern(reihe, null)));
ok("Ein Filter zeigt die ganze Gruppe, auch „wieder dran am …“", keys(reiheFiltern(reihe, "angebot")) === "k3 k4");
const dran = reiheFiltern(reihe, null);
ok("Nächster nach k2 ist k1", naechsterLead(dran, "k2", new Set()) === "k1");
ok("Übersprungene und nicht wählbare Nummern fallen aus", naechsterLead(dran, "k1", new Set(["k3"])) === "k5");
ok("Am Ende geht es von vorn weiter", naechsterLead(dran, "k6", new Set()) === "k7");
ok("Alle übersprungen → niemand", naechsterLead(dran, "k7", new Set(["k1", "k2", "k3", "k5", "k6"])) === null);
const gehalten = reiheHalten(reihe, zeilen.map((z) => (z.key === "k2" ? { ...z, gruppe: "nicht_erreicht" as const, stand: "neu" } : z)));
ok("Im Gespräch bleibt jeder auf seinem Platz, der Inhalt wird frisch", keys(gehalten) === keys(reihe) && gehalten[1].gruppe === "neu" && gehalten[1].zeile.stand === "neu");
ok("Heute schon angerufen: wann, von wem, wie", heuteSchonAngerufen({ letzterAnruf: { ergebnis: "mailbox", am: "2026-12-21T08:12:00Z", von: "Nora" } }, T0) === "Heute um 09:12 schon angerufen von Nora: Mailbox.",
  heuteSchonAngerufen({ letzterAnruf: { ergebnis: "mailbox", am: "2026-12-21T08:12:00Z", von: "Nora" } }, T0));
ok("… gestern zählt nicht", heuteSchonAngerufen({ letzterAnruf: { ergebnis: "mailbox", am: "2026-12-20T08:12:00Z", von: null } }, T0) === null);
ok("… kurz nach Mitternacht gilt der Berliner Tag", heuteSchonAngerufen({ letzterAnruf: { ergebnis: "mailbox", am: "2026-12-20T23:30:00Z", von: null } }, T0) !== null);

console.log("\n4. Die Nachbereitung");
const ki: DialerKi = {
  ergebnis: "erreicht_interesse", sicher: true, beleg: "Das klingt gut", notiz: "Will im Januar starten.", temperatur: "warm", rueckruf: { tag: "2026-12-23", zeit: "14:00", beleg: "Mittwoch um zwei passt" },
  aufgaben: [{ titel: "Unterlagen schicken", faellig: null, beleg: "Schicken Sie mir das" }, { titel: "Zahlen prüfen", faellig: "2026-12-22", beleg: "Schauen Sie noch mal" }],
  mail: null, whatsapp: null, website: null, keinKontakt: false,
};
const anruf = (t: Partial<DialerAnruf>): DialerAnruf => ({ ok: true, callId: 88, key: "k1", status: "beendet", dauerSek: 190, angenommen: "mensch", transkriptStatus: null, protokoll: null, kiStatus: "wartet", kiHinweis: null, ki: null, ergebnis: null, erledigt: [], uebernommenAm: null, ...t });
const E = { verbunden: true, mitAufnahme: true };
ok("KI läuft → „schreibt“, nach zwei Minuten „später“", ansichtAus(anruf({}), 10, E) === "schreibt" && ansichtAus(anruf({}), 121, E) === "spaeter" && !nochFragen(anruf({}), 121));
ok("KI fertig → Vorschlag, keine weitere Abfrage", ansichtAus(anruf({ kiStatus: "fertig", ki }), 10, E) === "vorschlag" && !nochFragen(anruf({ kiStatus: "fertig", ki }), 10));
ok("Nicht abgenommen → nie „Die KI schreibt mit“", ansichtAus(anruf({}), 1, { verbunden: false, mitAufnahme: false }) === "niemand");
ok("Schon von der Technik gebucht → so gezeigt", ansichtAus(anruf({ ergebnis: { wert: "nicht_erreicht", von: "technik", am: "" } }), 5, { verbunden: false, mitAufnahme: false }) === "technik");
ok("Ohne Aufnahme → gleich die Schnellwahl", ansichtAus(anruf({ kiStatus: "entfaellt" }), 5, E) === "ohne" && ansichtAus(null, 1, { verbunden: true, mitAufnahme: false }) === "ohne");
ok("Übernommen → fertig", ansichtAus(anruf({ uebernommenAm: "x", kiStatus: "fertig", ki }), 5, null) === "fertig");
const leer = formularStart("");
const voll = formularFuellen(leer, anruf({ kiStatus: "fertig", ki }));
ok("Die KI füllt Ergebnis, Notiz, Rückruf und Aufgaben vor", voll.wahl === "rueckruf" && voll.notiz === ki.notiz && voll.rueckruf?.zeit === "14:00" && voll.aufgaben.join() === "0,1");
const hand = formularFuellen({ ...formularStart("Meine Notiz"), wahl: "kein_interesse", hand: { ...leer.hand, wahl: true, notiz: true } }, anruf({ kiStatus: "fertig", ki }));
ok("Justins Wahl und Notiz überschreibt die KI nie", hand.wahl === "kein_interesse" && hand.notiz === "Meine Notiz");
ok("Was schon gebucht ist, geht der KI vor", formularFuellen(leer, anruf({ kiStatus: "fertig", ki: { ...ki, rueckruf: null }, ergebnis: { wert: "mailbox", von: "justin", am: "" } })).wahl === "mailbox");
ok("Unsichere KI ohne Ergebnis → Justin wählt", formularFuellen(leer, anruf({ kiStatus: "fertig", ki: { ...ki, ergebnis: null, sicher: false, rueckruf: null } })).wahl === null);
ok("Übernehmen schickt genau das Gezeigte", JSON.stringify(uebernehmenRumpf(voll)) === JSON.stringify({ ergebnis: "erreicht_interesse", notiz: ki.notiz, rueckrufTag: "2026-12-23", rueckrufZeit: "14:00", aufgaben: [0, 1], nachfassStoppen: false }), uebernehmenRumpf(voll));
ok("Kein Interesse schickt kein Rückruf-Datum mit", !("rueckrufTag" in ergebnisRumpf("kein_interesse", "", { tag: "2026-12-23", zeit: null })));
ok("Rückruf ohne Datum lässt sich nicht übernehmen", uebernehmenRumpf({ ...voll, rueckruf: null }) === null && /wann/i.test(formularFehlt({ ...voll, rueckruf: null }) ?? ""));
ok("Kein Kontakt mehr → Haken „Nachfass stoppen“ ist gesetzt", formularFuellen(leer, anruf({ kiStatus: "fertig", ki: { ...ki, keinKontakt: true } })).nachfassStoppen);
ok("Interesse mit Datum heißt Rückruf, ohne Datum Interesse", wahlAusErgebnis("erreicht_interesse", true) === "rueckruf" && wahlAusErgebnis("erreicht_interesse", false) === "interesse" && wahlAusErgebnis(null, true) === null);
ok("Haken-Zeile: was der Server sagt, sonst was wir geschickt haben", quittungZeilen({ erledigt: ["Interesse eingetragen"] }, ergebnisRumpf("interesse", "", null), "2026-12-21")[0] === "Interesse eingetragen"
  && quittungZeilen({}, ergebnisRumpf("rueckruf", "", { tag: "2026-12-22", zeit: "10:00" }), "2026-12-21").join("|") === "Interesse|Rückruf morgen, 10:00");

console.log("\n5. Rückruf-Zeiten und Worte");
ok("Heute später = in rund zwei Stunden auf die halbe Stunde", rueckrufSchnell(T0)[0].text === "Heute 13:00" && rueckrufSchnell(T0)[0].tag === "2026-12-21", rueckrufSchnell(T0)[0]);
ok("Morgen 10:00 und in 3 Tagen", rueckrufSchnell(T0)[1].tag === "2026-12-22" && rueckrufSchnell(T0)[2].text === "In 3 Tagen, Do 24.12.", rueckrufSchnell(T0)[2]);
ok("Abends rückt „heute“ an 20:00 heran und entfällt dann", rueckrufSchnell(Date.parse("2026-12-21T18:20:00Z"))[0].text === "Heute 20:00" && rueckrufSchnell(Date.parse("2026-12-21T18:50:00Z"))[0].key === "morgen");
ok("Zeiten 08:00 bis 20:00, heute nur kommende", rueckrufZeiten("2026-12-22", T0)[0] === "08:00" && rueckrufZeiten("2026-12-22", T0).length === 25 && rueckrufZeiten("2026-12-21", T0)[0] === "11:00");
ok("Berliner Zeit im Sommer und Winter", berlinJetzt(Date.parse("2026-07-01T22:30:00Z")).tag === "2026-07-02" && berlinJetzt(T0).minuten === 640);
ok("Tage in Worten", tagWort("2026-12-21", "2026-12-21") === "heute" && tagWort("2026-12-24", "2026-12-21") === "Do 24.12." && tagWort("kaputt", "2026-12-21") === "");
ok("Zeitpunkte in Worten", zeitWort("2026-12-21T09:35:00Z", T0) === "vor 5 Min." && zeitWort("2026-12-20T17:20:00Z", T0) === "gestern 18:20" && zeitWort("2026-12-18T09:00:00Z", T0) === "Fr 18.12." && zeitWort(null, T0) === "");
ok("Dauer und Lesezeit", dauerWort(252) === "4:12" && dauerWort(3700) === "1:01:40" && leseWort(40) === "40 Sek." && leseWort(250) === "4 Min.");
ok("Nummern lesbar, Unlesbares bleibt stehen", nummerLesbar("+491701112223") === "+49 170 111 2223" && nummerLesbar("+17865550100") === "+1 786 555 0100" && nummerLesbar("0170 / 111") === "0170 / 111", nummerLesbar("+491701112223"));
ok("Nur echte Web-Adressen werden zum Link", webAdresse("firma.invalid") === "https://firma.invalid/" && webAdresse("javascript:alert(1)") === null && webAdresse("https://muster.invalid/a") === "https://muster.invalid/a" && webAdresse("") === null);

console.log("\n6. Quelltext und Gestaltung");
{
  const lies = (p: string) => readFileSync(path.resolve(p), "utf8");
  const ordner = "client/src/components/admin/global-anrufen/";
  const teile = ["zustand.ts", "formate.ts", "netz.ts", "speicher.ts", "AnrufKarte.tsx", "Nachbereitung.tsx", "LeadTeile.tsx", "Reihe.tsx"].map((n) => lies(ordner + n)).concat(lies("client/src/components/admin/ChefGlobalAnrufen.tsx"));
  const css = lies("client/src/styles/chef-global-anrufen.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const seiten = lies("client/src/components/admin/chef-seiten.tsx");
  const z = seiten.split("\n").find((l) => l.includes('slug: "global-anrufen"')) ?? "";
  ok("Seite steht im Raum global, nur Inhaber, eigenes Design, ruhig, volltext — nie vollflaeche", /raum: "global"/.test(z) && /mindest: "inhaber"/.test(z) && /eigenesDesign: true/.test(z) && /ruhig: true/.test(z) && /volltext: true/.test(z) && !/vollflaeche/.test(z));
  ok("… vor dem Firmen-Radar", seiten.indexOf('slug: "global-anrufen"') < seiten.indexOf('slug: "firmen-radar"'));
  ok("Wegweiser in der Global-Lage", /ziel: "\/chef\/s\/global-anrufen"/.test(lies("client/src/components/admin/ChefGlobalLage.tsx")));
  const rundgang = lies("client/src/pages/agent/rundgaenge.ts");
  const schritte = rundgang.slice(rundgang.indexOf("RUNDGANG_GLOBAL_ANRUFEN: "), rundgang.indexOf("// ── /chef/s/gruendungsboegen"));
  const ziele = Array.from(schritte.matchAll(/\[data-cga='([a-z-]+)'\]/g)).map((m) => m[1]);
  ok("Rundgang: jedes Ziel gibt es auf der Seite", ziele.length >= 5 && ziele.every((n) => teile.some((t) => t.includes(`data-cga="${n}"`) || (t.includes("data-cga={id}") && t.includes(`id="${n}"`)))), ziele);
  const farben = Array.from(css.matchAll(/#([0-9a-f]{3}|[0-9a-f]{6})\b/gi)).map((m) => m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1])
    .map((h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))).concat(Array.from(css.matchAll(/rgba?\((\d+), (\d+), (\d+)/g)).map((m) => [Number(m[1]), Number(m[2]), Number(m[3])]));
  ok("Kein Blau in der Gestaltung", farben.length > 40 && farben.every(([r, g, b]) => b - Math.max(r, g) <= 12), farben.filter(([r, g, b]) => b - Math.max(r, g) > 12));
  ok("Keine fette Schrift (nie 600+)", !/font(-weight)?:\s*(6|7|8|9)00/.test(css) && !/\bbold\b/.test(css));
  ok("Kein backdrop-filter über dem Standbild", !/backdrop-filter/.test(css));
  ok("Einblendungen nur „backwards“, im Gespräch ganz aus", !/animation:[^;]*\bboth\b/.test(css) && /data-gespraech="1"\] \.cga \*/.test(css));
  ok("Nur eigene Klassen (.cga)", css.split("}").map((b) => b.split("{")[0]).filter((s) => /\.[a-z]/.test(s) && !/@/.test(s)).every((s) => s.includes(".cga")));
  const klassen = new Set(Array.from(css.matchAll(/\.(cga-[a-z0-9-]+)/g)).map((m) => m[1]));
  const benutzt = new Set(teile.flatMap((t) => Array.from(t.matchAll(/\bcga-[a-z0-9]+(?:-[a-z0-9]+)*/g)).map((m) => m[0])));
  const ohne = Array.from(klassen).filter((k) => !benutzt.has(k) && !["cga-hoch", "cga-schimmer"].includes(k));
  ok("Keine Klasse ohne Verwendung", ohne.length === 0, ohne);
  ok("Links nach außen öffnen neu und ohne Rückverweis", teile.every((t) => (t.match(/target="_blank"/g) ?? []).length === (t.match(/rel="noopener noreferrer"/g) ?? []).length));
  ok("Nichts sendet: nur Entwurf, Ergebnis, Website, Gültigkeit", teile.every((t) => !/\/senden["'`]|mail-senden|whatsapp\/senden/.test(t)));
  ok("Keine nackte Berliner Zeit (toLocaleTimeString)", teile.every((t) => !/toLocale(Time|Date)String/.test(t)));
}

console.log(`\n${rot === 0 ? "GRÜN" : "ROT"} — ${gruen} ok, ${rot} rot`);
process.exit(rot === 0 ? 0 : 1);
