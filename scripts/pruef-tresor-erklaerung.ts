// Prüfstand E-592 (17.12.2026): Erklärungen im Tresor des Kundenportals — jede Art, die echten Titel, Doppelte, Kurztitel, Wortwand.
// Ohne Datenbank: npx tsx scripts/pruef-tresor-erklaerung.ts
import { readFileSync } from "node:fs";
import * as E from "../shared/fiaon-global-tresor-erklaerung";
import { GLOBAL_DOKUMENTARTEN } from "../shared/fiaon-global-bereich";
import { globalWortPruefen } from "../shared/fiaon-global-wortregeln";
let gut = 0; const rot: string[] = [];
const ok = (b: unknown, t: string, f: unknown = "") => { if (b) { gut++; return; } rot.push(t); console.log(`  ROT   ${t}${f !== "" ? `  →  ${JSON.stringify(f).slice(0, 300)}` : ""}`); };

// 1 · Jede Dokumentart hat eine eigene Erklärung (nur „sonstiges“ fällt auf „sonstiges“), in beiden Sprachen.
for (const a of GLOBAL_DOKUMENTARTEN) for (const s of ["de", "en"] as const) {
  const e = E.globalDokumentErklaerung({ art: a.art }, s);
  ok(e.typ && e.was.length > 20 && e.wofuer.length > 20, `Art ${a.art} (${s}) hat Typ, Was und Wofür`, e);
  ok(a.art === "sonstiges" || e.schluessel !== "sonstiges", `Art ${a.art} (${s}) fällt nicht auf „Dokument“ zurück`, e.schluessel);
}

// 2 · Die echten Titel aus den Tresoren (Stand 17.12.2026) landen beim richtigen Dokument.
const FAELLE: [string, string, string, boolean?][] = [
  ["IRS Notice CP 575 – amtliche Bestätigung der EIN (MUSTER VENTURES LLC)", "ein_brief", "cp575"],
  ["IRS-Fax: Erteilung der EIN (MUSTER LABS LLC)", "ein_brief", "ein_fax"],
  ["EIN-Mitteilung der US-Steuerbehörde vom 13. November 2026", "ein_brief", "ein_fax"],
  ["EIN-Bestätigung – MUSTER TRADING LLC", "ein_brief", "ein_blatt"],
  ["Certificate of Formation – MUSTER VENTURES LLC (Delaware, amtlich eingetragen)", "gruendungsurkunde", "certificate"],
  ["Articles of Organization – MUSTER HOLDING LLC (Florida, amtlich eingetragen)", "gruendungsurkunde", "articles"],
  ["Operating Agreement – MUSTER CONSULTING LLC — unterschrieben", "operating_agreement", "oa_unterschrieben"],
  ["Operating Agreement — unterschrieben (Scan)", "operating_agreement", "oa_unterschrieben"],
  ["Operating Agreement – MUSTER EVENTS LLC", "operating_agreement", "oa"],
  ["Muster-Operating-Agreement des Registered Agent – nicht unterzeichnet (MUSTER HOLDING LLC)", "info", "muster_oa", true],
  ["Initial Resolutions des Organizers – Übergabe der Gesellschaft an Sie als Mitglied (MUSTER EVENTS LLC)", "sonstiges", "ir_organizer"],
  ["Initial Resolutions – MUSTER TRADING LLC (Gründungsbeschlüsse, bereits unterzeichnet)", "sonstiges", "ir"],
  ["LLC Membership Certificate – MUSTER EVENTS LLC (Mitgliedschaftsurkunde)", "sonstiges", "membership"],
  ["IRS Form SS-4 – Antrag auf die EIN der MUSTER EVENTS LLC", "steuer", "ss4"],
  ["IRS Form SS-4 (EIN) — unterschrieben (Scan)", "steuer", "ss4"],
  ["Ihre Gründungsmappe – MUSTER EVENTS LLC", "info", "gruendungsmappe"],
  ["Gründungsmappe – Stand 25. November 2026 (ersetzt durch die vollständige Ausgabe)", "info", "ersetzt", true],
  ["Ihre US-Telefonnummer – eSIM (Geschenk)", "sonstiges", "telefon"],
  ["Ergänzung zu Ihrem Auftrag – Ihre Befugnisse für die Gesellschaft", "vollmacht", "befugnisse"],
  ["Brief an die IRS: Berichtigung Ihres Namens – von Ihnen unterschrieben", "steuer", "irs_brief"],
  ["Vollmacht – Vertretung gegenüber dem Steuerberater", "sonstiges", "vollmacht"],
];
for (const [titel, art, soll, archiv] of FAELLE) for (const s of ["de", "en"] as const) {
  const e = E.globalDokumentErklaerung({ art, titel }, s);
  ok(e.schluessel === soll && e.archiv === (archiv === true), `„${titel.slice(0, 60)}…“ (${s}) → ${soll}${archiv ? " (Archiv)" : ""}`, e.schluessel);
}
// Ohne Titel zählt der Dateiname, sonst die Art.
ok(E.globalDokumentErklaerung({ art: "ein_brief", name: "IRS_CP575_EIN_Letter_MUSTER_MEDIA_LLC.pdf" }).schluessel === "cp575", "Dateiname „…CP575…“ ohne Titel → CP 575");
ok(E.globalDokumentErklaerung({ art: "reisepass", name: "IMG_8991.jpg" }).schluessel === "reisepass", "Foto ohne Titel → nach Art (Reisepass)");
ok(E.globalDokumentErklaerung({ art: "unbekannt" }).schluessel === "sonstiges", "unbekannte Art → „Dokument“");
for (const k of ["vertrag", "rechnung", "nachweis"] as const) ok(E.tresorErklaerungFest(k, "en").was.length > 15, `feste Erklärung ${k}`);

// 3 · Doppelte: gleicher Name + gleiche Größe nur einmal, das „wichtigere“ Stück bleibt; nichts anderes fällt weg.
const L = [
  { id: 35, name: "rechnung-muster.pdf", groesse: 353354, von: "kunde", titel: "Adressnachweis – Rechnung (Kopie)" },
  { id: 37, name: "rechnung-muster.pdf", groesse: 353354, von: "kunde", titel: "Adressnachweis – Rechnung" },
  { id: 32, name: "ID Vorderseite.jpg", groesse: 1878211, von: "fiaon", titel: "Identitätskarte – Vorderseite" },
  { id: 45, name: "ID Vorderseite.jpg", groesse: 1878211, von: "kunde", titel: "Identitätskarte – Vorderseite (Kopie)" },
  { id: 72, name: "SS-4.pdf", groesse: 999, von: "kunde", unterschrift: { gefordert: true } },
  { id: 73, name: "SS-4.pdf", groesse: 999, von: "fiaon", titel: "SS-4" },
  { id: 80, name: "a.pdf", groesse: 10, von: "fiaon" }, { id: 81, name: "a.pdf", groesse: 11, von: "fiaon" }, { id: 82, name: "", groesse: 0 },
];
const ohne = E.globalTresorOhneDoppelte(L).map((d) => d.id);
ok(JSON.stringify(ohne) === JSON.stringify([35, 32, 72, 80, 81, 82]), "Doppelte: je Datei eins; Fiaon/Titel vor Kopie, Unterschrift-Vorgang vor allem; Reihenfolge bleibt", ohne);

// 4 · Kurztitel: „(FIRMA LLC)“ am Ende fällt weg, andere Klammern bleiben.
ok(E.tresorKurzTitel("IRS-Fax: Erteilung der EIN (MUSTER LABS LLC)") === "IRS-Fax: Erteilung der EIN", "Kurztitel ohne „(… LLC)“");
ok(E.tresorKurzTitel("Certificate of Formation – MUSTER VENTURES LLC (Delaware, amtlich eingetragen)") === "Certificate of Formation – MUSTER VENTURES LLC (Delaware, amtlich eingetragen)", "andere Klammern bleiben");
ok(E.tresorKurzTitel("(ABC LLC)") === "(ABC LLC)", "nie leer");

// 5 · Wortwand und Sprache: kein Anbietername, nie „garantiert“, kein „bis zu“, gesiezt; Englisch ohne deutsche Wörter.
for (const r of E.tresorErklaerungAlle()) {
  const de = r.de.join(" "); const en = r.en.join(" ");
  ok(!/northwest|\bmara\b|brevo|\bbis zu\b|garant|\bdu\b|\bdein|\bdich\b/i.test(de), `DE ${r.schluessel}: Wortwand/gesiezt`, de);
  ok(!/northwest|\bmara\b|brevo|guarantee|[äöüß]/i.test(en), `EN ${r.schluessel}: kein Anbieter, keine Garantie, keine Umlaute`, en);
  const funde = globalWortPruefen(de);
  ok(funde.length === 0, `DE ${r.schluessel}: Hauswortwand`, funde);
  ok(r.de.every((x) => x.length <= 240) && r.en.every((x) => x.length <= 240), `${r.schluessel}: kurz (≤ 240 Zeichen je Satz)`);
}

// 5b · Gruppen: Gründungspapiere zusammen unter „Ihre US-Gesellschaft“, Archiv bleibt in seiner Mappe, sonst die Mappe nach Art.
ok(E.globalTresorGruppe({ art: "sonstiges", kategorie: "sonstiges", titel: "Initial Resolutions – MUSTER TRADING LLC (Gründungsbeschlüsse)" }) === "gesellschaft"
  && E.globalTresorGruppe({ art: "info", kategorie: "info", titel: "Ihre Gründungsmappe – X LLC" }) === "gesellschaft"
  && E.globalTresorGruppe({ art: "sonstiges", kategorie: "sonstiges", titel: "Ihre US-Telefonnummer – eSIM" }) === "gesellschaft"
  && E.globalTresorGruppe({ art: "info", kategorie: "info", titel: "Muster-Operating-Agreement des Registered Agent – nicht unterzeichnet (X LLC)" }) === "info"
  && E.globalTresorGruppe({ art: "steuer", kategorie: "steuern", titel: "IRS Form SS-4 – Antrag auf die EIN der X LLC" }) === "steuern"
  && E.globalTresorGruppe({ art: "reisepass", kategorie: "identitaet" }) === "identitaet" && E.globalTresorGruppe({ art: "x" }) === "sonstiges",
  "Gruppen: Gründungspapiere bei der Gesellschaft, Archiv und Steuern bleiben, Rest nach Mappe");

// 6 · Quelltext-Wachen: Seite nutzt die Karten, Doppelte nur einmal, Reiter in derselben Reihenfolge; Bewegung abschaltbar.
const seite = readFileSync(new URL("../client/src/pages/global-portal.tsx", import.meta.url), "utf8");
const karten = readFileSync(new URL("../client/src/components/global/TresorKarten.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../client/src/styles/global-portal-tresor.css", import.meta.url), "utf8");
ok(/<TresorKarten key=\{mappe\}/.test(seite) && /globalTresorOhneDoppelte(<T>)?\(doks\.filter/.test(seite) && /for \(const key of TRESOR_REIHENFOLGE\)/.test(seite) && /gruppe: globalTresorGruppe\(d\) \}\)\)/.test(seite) && /d\.gruppe === key/.test(seite), "Seite: Karten, Doppelte, Reihenfolge der Reiter, Gruppen für Reiter und Karten");
ok(/role="tooltip"/.test(karten) && /aria-expanded=\{offen\}/.test(karten) && /e\.key === "Escape"/.test(karten) && /\(hover: hover\) and \(pointer: fine\)/.test(karten), "Karten: Tooltip barrierearm, Escape, Hover nur mit feinem Zeiger (Telefon: Tippen)");
ok(/prefers-reduced-motion: reduce/.test(css) && /@keyframes tk-hoch/.test(css), "CSS: Animation und „weniger Bewegung“");

console.log(`\n${gut} grün, ${rot.length} rot.`);
if (rot.length) { console.log(rot.map((r) => `  · ${r}`).join("\n")); process.exit(1); }
