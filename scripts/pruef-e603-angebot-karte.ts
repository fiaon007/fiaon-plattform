// Prüfstand E-603: die Mail „Angebot geöffnet“ als Live-Karte. Rein — keine Datenbank, keine Mail.
// Alle Menschen, Nummern und Adressen hier sind erfunden.
// npx tsx scripts/pruef-e603-angebot-karte.ts [ausgabe.html]   (schreibt die Beispiel-Mail, wenn ein Pfad kommt)
import fs from "node:fs";
import { angebotKarteBauen, angebotArtText, type KarteRoh } from "../server/lib/fiaon-global-angebot-aufrufe";
import { angebotKarteMail, karteBetreff, karteUrteil, telefonLesbar, wann } from "../server/lib/fiaon-angebot-karte";

let ok = 0, rot = 0;
const pruef = (name: string, wahr: boolean, info?: unknown) => { if (wahr) ok++; else { rot++; console.log("ROT:", name, info ?? ""); } };

const T = (s: string) => new Date(s);
const z = (id: number, am: string, art: any, geraet: string, stadt: string, land: string, extra: any = {}) => ({
  id, am: T(am), art, antwort: 200, ip_gekuerzt: null, geraet, land, region: null, stadt, intern: false, intern_grund: null,
  intern_agent_id: null, roboter: false, gemeldet: false, ...extra,
});
const aufrufe = [
  z(1, "2026-12-18T13:00:00Z", "seite", "Android · Chrome", "Musterstadt", "DE"),
  z(2, "2026-12-18T13:54:00Z", "vertrag_pdf", "Android · Chrome", "Musterstadt", "DE"),
  ...Array.from({ length: 10 }, (_, i) => z(3 + i, `2026-12-18T13:${String(54 + Math.floor(i / 2)).padStart(2, "0")}:${String(10 + i).padStart(2, "0")}Z`, "vertrag_pdf", "Linux · Firefox", "Musterstadt", "DE")),
  z(13, "2026-12-18T14:24:00Z", "seite", "iPhone · Chrome", "Beispielburg", "DE"),
  z(14, "2026-12-19T07:17:00Z", "seite", "iPhone · Chrome", "Bangkok", "TH"),
  z(15, "2026-12-19T07:20:00Z", "seite", "Mac · Safari", "Musterstadt", "DE", { intern: true, intern_grund: "chefbuero" }),
  z(16, "2026-12-19T07:21:00Z", "auswahl", "iPhone · Chrome", "Bangkok", "TH"),
];
const abschnitte = {
  "ihre-finanzierung": { t: "Ihre Finanzierung", o: 0, s: 64 }, "gkc-rechner": { t: "Laufzeit und Rate", o: 1, s: 204 },
  "fragen": { t: "Fragen und Antworten", o: 5, s: 252 }, "vertrag": { t: "Ihr Vertrag", o: 8, s: 25 }, "annahme": { t: "Prüfung starten", o: 10, s: 174 },
};
const roh: KarteRoh = {
  angebot: {
    ref: "FIAON-IA-TEST01", fassung: "IA-KAPITAL-2026-10-27-C", status: "offen", gueltigBis: "2026-12-25", angenommenAm: null,
    erstelltAm: T("2026-12-18T08:49:00Z"), erstelltVon: "Office · Testperson",
    kunde: { vorname: "Lena", nachname: "Probe <b>", telefon: "+4915100000001", email: "lena@beispiel.invalid", anrede: "" },
    parameter: { rahmenWahl: { minUsd: 300000, maxUsd: 800000, gewaehltUsd: 400000 }, laufzeitVorschlagJahre: 10, bundesstaat: "Delaware",
      gruendungCents: 279900, erfolgCents: 1120000, jahresCents: 69900, ansprechpartner: ["justin"], buerginAktiv: true },
  },
  aufrufe: aufrufe as any,
  lesen: [
    { beginn: T("2026-12-18T13:00:05Z"), sekunden: 973, abschnitte, tiefste: 10, anzahl: 11, geraet: "Android · Chrome" },
    { beginn: T("2026-12-18T14:24:10Z"), sekunden: 8, abschnitte: { "ihre-finanzierung": { t: "Ihre Finanzierung", o: 0, s: 1 } }, tiefste: 0, anzahl: 11, geraet: "iPhone · Chrome" },
  ],
  aufrufId: 14,
  jetzt: T("2026-12-19T07:18:00Z"),
};

const b = angebotKarteBauen(roh);
pruef("Karte gebaut", !!b);
const d = b!.daten;
pruef("Art", d.artText === "Kapital-Angebot" && angebotArtText("IA-FIRMA-2026") === "Firmenangebot");
pruef("Name ohne Anrede", d.kunde.name === "Lena Probe <b>");
pruef("Zahlen: Seite 3×, Besuche 3, Vertrag-PDF 11×", d.zahlen.geoeffnet === 3 && d.zahlen.besuche === 3 && d.zahlen.vertragPdf === 11, d.zahlen);
pruef("Geräte ohne eigene Aufrufe: 3", d.zahlen.geraete === 3, d.zahlen.geraete);
pruef("Lesezeit summiert", d.lesen.sekunden === 981 && d.lesen.abschnitte.find((a) => a.k === "ihre-finanzierung")?.s === 65);
pruef("Abschnitte in Seitenreihenfolge", d.lesen.abschnitte.map((a) => a.o).join(",") === "0,1,5,8,10");
pruef("Ereignis: wieder im Angebot, Bangkok, Ortszeit 14:17", d.ereignis.titel === "wieder im Angebot" && d.ereignis.ort === "Bangkok" && d.ereignis.ortszeit === "14:17", d.ereignis);
const pdf = d.besuche.filter((x) => x.art === "pdf");
pruef("PDF-Abrufe gebündelt: Android allein, dann Laptop mit 10 Abrufen", pdf.length === 1 && /Android · Chrome und Linux · Firefox/.test(pdf[0].zeile) && /11 Abrufe/.test(pdf[0].zeile), pdf);
pruef("neueste zuerst, „Angebot erstellt“ zuletzt", d.besuche[0].neu === true && d.besuche[d.besuche.length - 1].art === "erstellt");
pruef("erster Besuch: 16 Min. bis zum Ende", d.besuche.some((x) => x.titel === "16 Min. gelesen — bis zum Ende"), d.besuche.map((x) => x.titel));
pruef("kurzer Besuch: 8 Sek.", d.besuche.some((x) => x.titel === "Kurz reingeschaut · 8 Sek."));
pruef("erstes Öffnen 4 Std. nach Erstellung", /erstes Öffnen 4 Std\. später/.test(d.besuche[d.besuche.length - 1].zeile));
pruef("Orts-Hinweis: Land springt + Mobilfunk", /Ort springt: Beispielburg → Bangkok/.test(d.ortHinweis ?? "") && /Musterstadt → Beispielburg in \d+ Min\. ist meist das Mobilfunknetz/.test(d.ortHinweis ?? ""), d.ortHinweis);
pruef("Angebot: Rahmen, Laufzeit, Honorar, Frist, Bürgin", JSON.stringify(d.angebot.zeilen).includes("400.000 $ (wählbar 300.000 $–800.000 $)")
  && JSON.stringify(d.angebot.zeilen).includes("10 Jahre") && JSON.stringify(d.angebot.zeilen).includes("Start 2.799 € · bei Eintragung 11.200 € · ab Jahr 2 699 €")
  && JSON.stringify(d.angebot.zeilen).includes("noch 6 Tage") && JSON.stringify(d.angebot.zeilen).includes("Bürgin"), d.angebot.zeilen);

const u = karteUrteil(d);
pruef("Urteil heiß", u.stufe === "heiss", u);
pruef("Satz: vor „Prüfung starten“, nicht geklickt", /vor „Prüfung starten“ — und hat nicht geklickt/.test(u.satz), u.satz);
pruef("Gründe", u.gruende.includes("bis zum Ende gelesen (11 von 11)") && u.gruende.includes("2:54 Min. bei „Prüfung starten“") && u.gruende.includes("Vertrag-PDF auf 2 Geräten") && u.gruende.includes("3. Besuch in 18 Std."), u.gruende);

const betreff = karteBetreff(d, b!.rahmen);
pruef("Betreff fest je Angebot", betreff === "Angebot · Lena Probe <b> · Kapital 400.000 $", betreff);
const m = angebotKarteMail(d, { jetzt: roh.jetzt, betreff });
pruef("HTML maskiert den Namen", m.html.includes("Lena Probe &lt;b&gt;") && !m.html.includes("Probe <b>"));
pruef("Anrufen-Knopf (tel:) und WhatsApp", m.html.includes('href="tel:+4915100000001"') && m.html.includes("https://wa.me/4915100000001") && m.html.includes("+49 151 00000001"));
pruef("Mail-Link", m.html.includes('href="mailto:lena@beispiel.invalid"'));
pruef("kein Skript, keine IP, unter 100 KB", !/<script/i.test(m.html) && !/ip_gekuerzt|\d+\.\d+\.\d+\.\d+/.test(m.html) && m.html.length < 100_000, m.html.length);
pruef("Vorschau nennt NEU und heiß", /^NEU 08:17 · wieder im Angebot \(3\. Besuch\) · iPhone, Bangkok · heiß/.test(m.vorschau), m.vorschau);
pruef("„Prüfung starten“ orange markiert", m.html.includes("nicht geklickt</span>"));
pruef("Einstieg verrät das Mitlesen nicht", !/gesehen|gelesen haben|mitgelesen/i.test(m.html.split("Einstieg")[1]?.slice(0, 300) ?? ""));
pruef("Text-Teil vollständig", m.text.includes("Telefon: +49 151 00000001") && m.text.includes("Was gelesen wurde:") && m.text.includes("Prüfung starten"));
pruef("Kacheln: Besuche, Lesezeit 16:21, Geräte, Prüfung offen", m.html.includes(">16:21<") && m.html.includes(">Prüfung<") && m.html.includes(">offen<"));

// Andere Stufen
const warm = karteUrteil({ ...d, zahlen: { ...d.zahlen, vertragPdf: 0, besuche: 2 }, lesen: { sekunden: 200, abschnitte: [], tiefste: 3, anzahl: 11 }, besuche: [] });
pruef("Urteil warm", warm.stufe === "warm", warm);
const neu = karteUrteil({ ...d, zahlen: { ...d.zahlen, vertragPdf: 0, besuche: 1 }, lesen: { sekunden: 20, abschnitte: [], tiefste: 0, anzahl: 11 }, besuche: [] });
pruef("Urteil erster Blick", neu.stufe === "erster_blick", neu);
const an = karteUrteil({ ...d, angebot: { ...d.angebot, status: "angenommen", angenommenAm: T("2026-12-19T09:00:00Z") } });
pruef("Urteil angenommen", an.stufe === "angenommen");

// Ohne Lesezeilen, ohne Telefon, ohne Kundenaufruf
const ohne = angebotKarteBauen({ ...roh, lesen: [], angebot: { ...roh.angebot, kunde: { vorname: "Max", nachname: "Beispiel" } } })!;
const mo = angebotKarteMail(ohne.daten, { jetzt: roh.jetzt, betreff: "x" });
pruef("ohne Telefon kein tel:-Link", !mo.html.includes("tel:") && !mo.html.includes("wa.me"));
pruef("ohne Lesezeilen ein ehrlicher Satz", mo.html.includes("Noch kein Abschnitt lange genug"));
pruef("nur eigene Aufrufe → keine Karte", angebotKarteBauen({ ...roh, aufrufe: [aufrufe[aufrufe.length - 2]] as any }) === null);

// Kleinkram
pruef("telefonLesbar", telefonLesbar("+43 664 1234567") === "+43 664 1234567" && telefonLesbar("+1 (786) 422-5549") === "+17864225549");
pruef("wann: heute nur Uhrzeit", wann(T("2026-12-19T07:17:00Z"), roh.jetzt) === "08:17");
pruef("wann: gestern mit Tag", /^Fr\.? 14:00$/.test(wann(T("2026-12-18T13:00:00Z"), roh.jetzt)), wann(T("2026-12-18T13:00:00Z"), roh.jetzt));

if (process.argv[2]) { fs.writeFileSync(process.argv[2], m.html); console.log("Beispiel geschrieben:", process.argv[2]); }
console.log(`${ok} ok, ${rot} rot`);
process.exit(rot ? 1 : 0);
