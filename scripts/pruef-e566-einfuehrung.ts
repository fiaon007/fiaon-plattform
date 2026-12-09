// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-566 (09.12.2026, Nachtrag zu E-561): DIE GROSSE EINFÜHRUNG FÜR FIAON GLOBAL
//
// Ohne Datenbank, ohne Netz, ohne Schlüssel (Vorbild: scripts/pruef-e561-startansicht.ts, dieselben Wortregeln):
//   A  Nur Räume der Leiste: für jede Rollen-Mischung führt jeder Schritt nur in einen Raum, den die Leiste dann zeigt
//      (Leiste nachgerechnet wie in OfficeShell: RAEUME + startRaumSichtbar + Zugriffs-Proben)
//   B  Das Dashboard je Ansicht: „eine Liste für heute“, die Blöcke der Ansicht, der Schalter „Alte Ansicht“, „Ich sehe:“
//   C  Wochenplan nur für die Gesprächsperson (startArbeitszeitenPflicht) — kein „ohne Plan keine Kunden“, kein „alle 5 Minuten“
//   D  Back Office besonders einfach: wenige Schritte, kurze Sätze, jedes Fachwort beim ersten Auftreten erklärt
//   E  Kein Privatkunden-Wort, kein Name, keine verbotenen Wörter, du-Form, kurze Texte
//   F  Quelltext: Weiche in Einfuehrung.tsx, alte Schritte unverändert da, Props aus der OfficeShell, kein Import-Kreis
//   env -i PATH="$PATH" HOME="$HOME" TZ=Europe/Berlin node_modules/.bin/tsx scripts/pruef-e566-einfuehrung.ts
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

for (const k of ["BREVO_API_KEY", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "TWILIO_AUTH_TOKEN", "AIRWALLEX_API_KEY"]) {
  if (process.env[k]) { console.error(`ABBRUCH: ${k} ist gesetzt — dieser Prüfstand läuft ohne Schlüssel.`); process.exit(2); }
}
globalThis.fetch = (async () => { throw new Error("Prüfstand: kein Netz"); }) as typeof fetch;

let gut = 0; const rot: string[] = [];
const ok = (bed: unknown, text: string, fund?: unknown) => {
  if (bed) { gut++; console.log(`  ok    ${text}`); } else { rot.push(text); console.log(`  ROT   ${text}${fund !== undefined ? `  →  ${JSON.stringify(fund).slice(0, 600)}` : ""}`); }
};
const gleich = (a: unknown, b: unknown, text: string) => ok(JSON.stringify(a) === JSON.stringify(b), text, { ist: a, soll: b });
const datei = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

const S = await import("../shared/fiaon-global-start");
const E = await import("../shared/fiaon-global-einfuehrung");
type Ansicht = import("../shared/fiaon-global-start").StartAnsicht;
type Schritt = import("../shared/fiaon-global-einfuehrung").EinfuehrungSchritt;

// ── Die Leiste nachrechnen — wie OfficeShell sie zeigt ─────────────────────────────────────────────────────────────
const shell = datei("client/src/pages/agent/OfficeShell.tsx");
const raeume = Array.from(shell.matchAll(/\{ href: "(\/agent\/[a-z-]+)", label: "([^"]+)"[^\n]*/g)).map((m) => ({
  href: m[1], label: m[2],
  nurRolle: /nurRolle: "([a-z_]+)"/.exec(m[0])?.[1] ?? null,
  zugriff: /nurMitZugriff: "([a-z]+)"/.exec(m[0])?.[1] ?? null,
}));
/** Die Räume der neuen Ansicht für eine Person — wie `sichtbar` in OfficeShell bei start.stand === "global". */
function leiste(ansichten: Ansicht[], o: { rolle?: string; global?: boolean; backoffice?: boolean } = {}): string[] {
  return raeume.filter((r) => (!r.nurRolle || r.nurRolle === (o.rolle ?? "agent"))
    && (r.zugriff !== "global" || !!o.global) && (r.zugriff !== "backoffice" || !!o.backoffice)
    && S.startRaumSichtbar(r.href, ansichten)).map((r) => r.href);
}
const text = (l: Schritt[]) => l.flatMap((x) => [x.titel, ...x.absaetze]).join(" ");
const koerper = (l: Schritt[]) => l.flatMap((x) => x.absaetze).join(" ");
const schluessel = (l: Schritt[]) => l.map((x) => x.key);

// Die Personen: Rollen wie in den Chefbüro-Einstellungen (nie ein Name) → Ansichten (startAnsichten) → Leiste.
const keine = { leitung: false, gespraeche: false, vertretung: false, zustaendig: false, backoffice: false };
const FAELLE: { name: string; rollen: typeof keine; rolle?: string; global?: boolean; backoffice?: boolean }[] = [
  { name: "Vertrieb (zuständige Person, mit Raum Global)", rollen: { ...keine, zustaendig: true }, global: true },
  { name: "Vertrieb ohne Raum Global (Probe noch offen)", rollen: { ...keine, zustaendig: true }, global: false },
  { name: "Gespräche", rollen: { ...keine, gespraeche: true } },
  { name: "Vertretung", rollen: { ...keine, vertretung: true } },
  { name: "Back Office", rollen: { ...keine, backoffice: true }, backoffice: true },
  { name: "Back Office ohne Raum (Probe noch offen)", rollen: { ...keine, backoffice: true }, backoffice: false },
  { name: "Leitung + Gespräche (Vertriebsleitung)", rollen: { ...keine, leitung: true, gespraeche: true, vertretung: true }, rolle: "vertriebsleiter", global: true, backoffice: true },
  { name: "Leitung ohne Einstellung", rollen: { ...keine, leitung: true }, rolle: "vertriebsleiter", global: true, backoffice: true },
  { name: "zuständig + Back Office", rollen: { ...keine, zustaendig: true, backoffice: true }, global: true, backoffice: true },
  { name: "Back Office mit Raum Global", rollen: { ...keine, backoffice: true }, backoffice: true, global: true },
];
const lauf = FAELLE.map((f) => {
  const { ansichten, vorgabe } = S.startAnsichten(f.rollen);
  const r = leiste(ansichten, f);
  return { ...f, ansichten, vorgabe: vorgabe!, raeume: r, schritte: E.globalEinfuehrung({ vorgabe: vorgabe!, ansichten, raeume: r }) };
});

// ── A ───────────────────────────────────────────────────────────────────────
console.log("\n── A  Nur Räume, die die Leiste zeigt");
ok(raeume.length >= 20, `OfficeShell kennt ${raeume.length} Räume (gelesen aus RAEUME)`);
for (const [k, href] of Object.entries(E.EINFUEHRUNG_RAEUME)) ok(raeume.some((r) => r.href === href), `Ziel „${k}“ (${href}) ist ein Raum der Leiste`);
for (const x of lauf) {
  const fremd = x.schritte.filter((s) => s.ziel && !x.raeume.includes(s.ziel)).map((s) => `${s.key} → ${s.ziel}`);
  gleich(fremd, [], `${x.name}: kein Schritt führt in einen Raum außerhalb der Leiste`);
  ok(x.schritte[0].key === "willkommen" && x.schritte[x.schritte.length - 1].key === "fertig", `${x.name}: beginnt mit „Willkommen“, endet mit „Das war der Rundgang“`);
  ok(new Set(schluessel(x.schritte)).size === x.schritte.length, `${x.name}: jeder Schritt-Schlüssel nur einmal (die Einführung findet ihren Platz)`);
  ok(x.schritte.every((s) => (s.lage === "mitte") === !s.ziel || s.key === "status"), `${x.name}: Raum-Schritte am Rand, Anfang und Ende in der Mitte`);
}
const PRIVAT_RAEUME = ["/agent/pipeline", "/agent/onboarding", "/agent/bestand", "/agent/collections", "/agent/tagesbericht", "/agent/anliegen", "/agent/tools", "/agent/assistent", "/agent/gehalt"];
ok(lauf.every((x) => x.schritte.every((s) => !s.ziel || !PRIVAT_RAEUME.some((p) => s.ziel === p || s.ziel!.startsWith(`${p}/`)))), "kein Schritt führt in einen Privat-Raum (Pipeline, Bestand, Collections, Tools …)");
const vt = lauf[0], vtOhne = lauf[1], ge = lauf[2], vtr = lauf[3], bo = lauf[4], boOhne = lauf[5], lt = lauf[6], ltOhne = lauf[7], zb = lauf[8], boGl = lauf[9];
gleich(schluessel(boGl.schritte), ["willkommen", "status", "dashboard", "backoffice", "global", "aufgaben", "team", "wallet", "fertig"], "Back Office mit Raum Global: sein eigener Raum zuerst, dann Global");
ok(!/Offene Angebote/.test(text(boGl.schritte)) && /Offene Angebote/.test(text(vt.schritte)), "Back Office: kein Satz zu offenen Angeboten (gehört nicht zu seiner Arbeit), Vertrieb schon");
ok(schluessel(vtr.schritte).includes("zeiten") && vtr.vorgabe === "gespraeche", "Vertretung: eigene Ansicht Gespräche — mit Zeiten-Schritt");
gleich(schluessel(vt.schritte), ["willkommen", "status", "dashboard", "firmen", "kalender", "global", "aufgaben", "team", "academy", "wallet", "fertig"], "Vertrieb: Reihenfolge des Tages");
ok(!schluessel(vtOhne.schritte).includes("global"), "Vertrieb ohne Raum Global in der Leiste: kein Schritt „Global“");
gleich(schluessel(ge.schritte), ["willkommen", "status", "zeiten", "dashboard", "firmen", "kalender", "aufgaben", "team", "academy", "wallet", "fertig"], "Gespräche: zuerst die Zeiten, dann der Tag");
gleich(schluessel(bo.schritte), ["willkommen", "status", "dashboard", "backoffice", "aufgaben", "team", "wallet", "fertig"], "Back Office: acht Schritte, ohne Firmen, Calendar, Zeiten, Academy");
ok(!schluessel(boOhne.schritte).includes("backoffice"), "Back Office ohne Raum in der Leiste: kein Schritt „Back Office“");
ok(["firmen", "kalender", "zeiten"].every((k) => !schluessel(bo.schritte).includes(k)), "Back Office: Firmen, Calendar und Availability zeigt seine Leiste nicht — die Einführung auch nicht");
ok(schluessel(lt.schritte).includes("global") && schluessel(lt.schritte).includes("backoffice"), "Leitung: Global und Back Office, weil ihre Leiste beide zeigt");
ok(!/\/agent\/vertrieb/.test(JSON.stringify(lt.schritte)), "Leitung: kein Schritt in den Raum „Management“ (bleibt, wie er war)");
ok(lauf.every((x) => x.schritte.length <= 13), "höchstens 13 Schritte (vorher 17)", lauf.map((x) => [x.name, x.schritte.length]));

// ── B ───────────────────────────────────────────────────────────────────────
console.log("\n── B  Das Dashboard je Ansicht");
const dash = (x: typeof vt) => x.schritte.find((s) => s.key === "dashboard")!;
for (const x of [vt, ge, bo]) {
  const d = dash(x);
  ok(d.ziel === "/agent/start", `${S.START_ANSICHT_NAME[x.vorgabe]}: der Schritt führt aufs Dashboard`);
  ok(/eine Liste für heute|eine Liste, von oben nach unten/.test(d.absaetze.join(" ")) && /Liste für heute/.test(d.titel), `${S.START_ANSICHT_NAME[x.vorgabe]}: „Dashboard – deine Liste für heute“`);
  ok(d.absaetze.some((a) => a.includes(`„${S.START_TEXT.schalterAlt}“`) && a.includes(`„${S.START_TEXT.schalterNeu}“`) && /auf jedem Gerät/.test(a) && /unten in der Leiste/.test(a)), `${S.START_ANSICHT_NAME[x.vorgabe]}: der Schalter „Neue Ansicht / Alte Ansicht“ ist erklärt`);
  ok(!/Kasse|Karten, nicht|Schreibtisch/.test(d.absaetze.join(" ")), `${S.START_ANSICHT_NAME[x.vorgabe]}: kein „Schreibtisch“, keine „Kasse“, keine Karten`);
}
ok(dash(vt).absaetze[0].includes(`„${S.VERTRIEB_BLOCK.wartet.titel}“`) && /neue Leads/.test(dash(vt).absaetze[0]) && /geplatzte Termine/.test(dash(vt).absaetze[0]) && /Nachfassen/.test(dash(vt).absaetze[0]), "Vertrieb: Warten auf dich → neue Leads → geplatzt → Nachfassen");
ok(dash(ge).absaetze[0].includes(`„${S.GESPRAECHE_BLOCK.ergebnis.titel}“`) && dash(ge).absaetze[0].includes(`„${S.GESPRAECHE_BLOCK.zahlung.titel}“`) && dash(ge).absaetze[1].includes(`„${S.START_TEXT.ergebnis}“`) && /Mappe/.test(dash(ge).absaetze[1]), "Gespräche: Ergebnis fehlt → heute/morgen → Angenommen; Mappe und „Ergebnis eintragen“");
ok(dash(bo).absaetze[0].includes(`„${S.BACKOFFICE_BLOCK.bestellen.titel}“`) && dash(bo).absaetze[0].includes(`„${S.BACKOFFICE_BLOCK.bei_mir.titel}“`) && dash(bo).absaetze[0].includes(`„${S.BACKOFFICE_BLOCK.kunde.titel}“`), "Back Office: die Blöcke heißen wie auf der Seite");
ok(!dash(vt).absaetze.some((a) => a.includes(S.START_TEXT.ansichtFuer)) && !dash(bo).absaetze.some((a) => a.includes(S.START_TEXT.ansichtFuer)), "eine Ansicht allein: kein „Ich sehe:“");
ok(dash(lt).absaetze.some((a) => a.includes(`„${S.START_TEXT.ansichtFuer}“`) && /Vertrieb und Back Office/.test(a)), "Leitung (eigene: Gespräche): „Ich sehe:“ nennt Vertrieb und Back Office", dash(lt).absaetze);
ok(dash(ltOhne).absaetze.some((a) => /Gespräche und Back Office/.test(a)), "Leitung ohne Einstellung (eigene: Vertrieb): „Ich sehe:“ nennt Gespräche und Back Office");
ok(dash(zb).absaetze.some((a) => /Liste für Vertrieb\./.test(a)), "zuständig + Back Office (eigene: Back Office): „Ich sehe:“ nennt Vertrieb", dash(zb).absaetze);

// ── C ───────────────────────────────────────────────────────────────────────
console.log("\n── C  Wochenplan nur für die Gesprächsperson");
for (const x of lauf) {
  const mit = schluessel(x.schritte).includes("zeiten");
  gleich(mit, S.startArbeitszeitenPflicht(x.vorgabe), `${x.name}: Schritt „Zeiten“ ${S.startArbeitszeitenPflicht(x.vorgabe) ? "da" : "nicht da"} (wie das Erinnerungsfenster)`);
}
const zeiten = ge.schritte.find((s) => s.key === "zeiten")!;
ok(zeiten.ziel === "/agent/arbeitszeiten" && /mindestens 15 Stunden/.test(zeiten.absaetze.join(" ")), "Gespräche: Zeiten im Raster, mindestens 15 Stunden (wie MINDEST_STUNDEN_WOCHE)");
ok(/MINDEST_STUNDEN_WOCHE = 15;/.test(datei("server/routes/fiaon-office.ts")), "… die Grenze im Server ist wirklich 15");
const alleGlobal = lauf.map((x) => text(x.schritte)).join(" ");
ok(!/alle 5 Minuten|ohne Plan|keine Kunden/i.test(alleGlobal), "kein „alle 5 Minuten“, kein „ohne Plan keine Kunden“");
ok(/Fang mit deinem Wochenplan an/.test(text(ge.schritte)) && !/Wochenplan/.test(text(vt.schritte)) && !/Wochenplan/.test(text(bo.schritte)), "der Wochenplan steht nur in der Einführung der Gesprächsperson");
const geOhneZeiten = E.globalEinfuehrung({ vorgabe: "gespraeche", ansichten: ["gespraeche"], raeume: ge.raeume.filter((h) => h !== "/agent/arbeitszeiten") });
ok(!schluessel(geOhneZeiten).includes("zeiten") && !/Wochenplan/.test(text(geOhneZeiten)), "Gespräche ohne Availability in der Leiste: kein Zeiten-Schritt und kein Satz dazu am Ende");

// ── D ───────────────────────────────────────────────────────────────────────
console.log("\n── D  Fachwörter erklärt — für das Back Office besonders einfach");
const ohneKnopf = (t: string) => t.replace(/„[^“]*“/g, "„…“");
for (const x of lauf) {
  const t = ohneKnopf(koerper(x.schritte));
  const offen: string[] = [];
  for (const [k, re] of Object.entries(E.EINFUEHRUNG_FACHWOERTER)) {
    const m = re.exec(t);
    if (!m) continue;
    // Die Erklärung steht direkt dahinter — so baut fachwort() sie: „Wort (= Erklärung)“.
    if (!/^ \(= /.test(t.slice(m.index + m[0].length))) offen.push(`${k}: „${t.slice(Math.max(0, m.index - 30), m.index + 60)}“`);
    const erklaert = (t.match(new RegExp(`${re.source} \\(= `, "g")) ?? []).length;
    if (erklaert > 1) offen.push(`${k}: ${erklaert}× erklärt`);
  }
  gleich(offen, [], `${x.name}: jedes Fachwort beim ersten Auftreten erklärt, genau einmal`);
}
const boText = text(bo.schritte);
ok(/Gründungen \(= du lässt die neue Firma von unserem Partner in den USA anmelden\)/.test(boText) && /Akte \(= alles zu einem Kunden an einem Ort\)/.test(boText) && /Kundenportal \(= die eigene Seite des Kunden bei FIAON\)/.test(boText), "Back Office: Gründung, Akte und Kundenportal mit einfachen Worten erklärt");
ok(!/\b(Lead|Leads|Erstgespräch|Mappe|Pipeline|EIN|Registered Agent|Station|Fahrplan|Etappe|LLC|Dossier)\b/.test(boText), "Back Office: keine Wörter aus Vertrieb und Technik (Lead, Mappe, EIN, Station …)", boText.match(/\b(Lead|Leads|Erstgespräch|Mappe|Pipeline|EIN|Registered Agent|Station|Fahrplan|Etappe|LLC|Dossier)\b/g));
ok(bo.schritte.length <= 9 && bo.schritte.every((s) => s.absaetze.length <= 3), "Back Office: höchstens 9 Schritte, höchstens 3 Absätze je Schritt");
ok(bo.schritte.every((s) => s.absaetze.every((a) => a.length <= 200)), "Back Office: jeder Absatz ≤ 200 Zeichen", bo.schritte.flatMap((s) => s.absaetze).filter((a) => a.length > 200));
ok(bo.schritte.every((s) => s.absaetze.every((a) => a.split(/(?<=[.!?“])\s+/).every((satz) => satz.length <= 150))), "Back Office: jeder Satz ≤ 150 Zeichen", bo.schritte.flatMap((s) => s.absaetze).flatMap((a) => a.split(/(?<=[.!?“])\s+/)).filter((x) => x.length > 150));

// ── E ───────────────────────────────────────────────────────────────────────
console.log("\n── E  Wortregeln");
// Aus dem Privatkunden-Geschäft — gehört nicht in die Global-Einführung.
const PRIVAT: [RegExp, string][] = [
  [/Pipeline/i, "Pipeline"], [/Bestand/i, "Bestand"], [/\bRaten?\b/i, "Rate"], [/SCHUFA/i, "SCHUFA"], [/Collections/i, "Collections"],
  [/Kasse/i, "Kasse"], [/Arbeitsliste/i, "Arbeitsliste"], [/Startgespräch/i, "Startgespräch"], [/Bonität/i, "Bonität"],
  [/Provision/i, "Provision"], [/Mandat/i, "Mandat"], [/Paket/i, "Paket (E-556: ein Produkt)"], [/Reaktivierung/i, "Reaktivierung"],
  [/Lastschrift/i, "Lastschrift"], [/74.?€|74-€/, "74 €"], [/Tools/i, "Tools"], [/Softphone|aufgezeichnet/i, "Softphone/Aufnahme"],
  [/Team vor Ort/i, "„Team vor Ort“ (E-556)"],
];
for (const [re, wort] of PRIVAT) { const fund = lauf.map((x) => text(x.schritte)).find((t) => re.test(t)); ok(!fund, `kein Privat-Wort: ${wort}`, fund && fund.slice(Math.max(0, fund.search(re) - 40), fund.search(re) + 40)); }
// Dieselben verbotenen Wörter wie im Prüfstand E-561 (Hausregeln Vertriebsplan 08.12., E-468, E-488).
const VERBOTEN: [RegExp, string][] = [
  [/\bBeratung/i, "„Beratung“"], [/\bbis zu\b/i, "„bis zu“"], [/garantier/i, "„garantiert“"], [/Festpreis/i, "„Festpreis“"], [/unverbindlich/i, "„unverbindlich“"],
  [/Bank entscheidet|Institut entscheidet/i, "Bank-Satz"], [/keine Zusage/i, "„keine Zusage“"], [/Bonitätsmanager/i, "„Bonitätsmanager“"],
  [/Zins/i, "Zins (FIAON Global: nie)"], [/Steuermodell|Steuern sparen/i, "Steuermodell (FIAON Global: nie)"],
];
for (const [re, wort] of VERBOTEN) { const fund = lauf.map((x) => text(x.schritte)).find((t) => re.test(t)); ok(!fund, `kein Satz mit ${wort}`, fund); }
const saetze = lauf.flatMap((x) => x.schritte.flatMap((s) => [s.titel, ...s.absaetze]));
ok(!saetze.some((s) => /\b(Sie|Ihnen|Ihre[rnms]?)\b/.test(s.replace(/„[^“]*“/g, ""))), "interne Sätze in der du-Form (Sie nur in „…“)", saetze.find((s) => /\b(Sie|Ihnen|Ihre[rnms]?)\b/.test(s.replace(/„[^“]*“/g, ""))));
ok(saetze.some((s) => /mit „Sie“ an/.test(s)), "Vertrieb und Gespräche: Unternehmer werden gesiezt (Satz steht da)");
ok(!/Justin/.test(alleGlobal), "kein Name — auch nicht „Justin“ (die Rolle steht da, nicht die Person)");
const partner = new RegExp(["north", "west"].join(""), "i");
const sperrDatei = process.env.PRUEF_SPERRWOERTER || resolve(process.env.HOME || ".", ".fiaon-pruef-sperrwoerter");
const sperrWoerter = (() => { try { return readFileSync(sperrDatei, "utf8").split(/\r?\n/).map((z) => z.trim()).filter((z) => z && !z.startsWith("#")); } catch { return [] as string[]; } })();
const namen = sperrWoerter.length ? new RegExp(sperrWoerter.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")) : null;
if (!namen) console.log("  ÜBERSPRUNGEN  Namens-Prüfung: keine lokale Sperrwort-Datei gefunden.");
for (const p of ["shared/fiaon-global-einfuehrung.ts", "client/src/components/agent/Einfuehrung.tsx", "scripts/pruef-e566-einfuehrung.ts"]) {
  const t = datei(p);
  ok(!partner.test(t), `${p}: kein Partnername`);
  if (namen) ok(!namen.test(t), `${p}: keine echten Namen`);
}
ok(saetze.every((s) => !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(s)), "keine Emojis");
ok(lauf.every((x) => x.schritte.every((s) => s.titel.length <= 50)), "Titel ≤ 50 Zeichen", lauf.flatMap((x) => x.schritte.map((s) => s.titel)).filter((t) => t.length > 50));
ok(lauf.every((x) => x.schritte.every((s) => s.absaetze.length >= 1 && s.absaetze.length <= 4 && s.absaetze.every((a) => a.length <= 230))), "je Schritt 1–4 Absätze, jeder ≤ 230 Zeichen", lauf.flatMap((x) => x.schritte.flatMap((s) => s.absaetze)).filter((a) => a.length > 230));
ok(text(vt.schritte) !== text(ge.schritte) && text(ge.schritte) !== text(bo.schritte) && text(vt.schritte) !== text(bo.schritte), "drei verschiedene Fassungen (Vertrieb, Gespräche, Back Office)");

// ── F ───────────────────────────────────────────────────────────────────────
console.log("\n── F  Quelltext");
const ef = datei("client/src/components/agent/Einfuehrung.tsx");
ok(/const vorgabe = stand === "global" \? start\?\.vorgabe \?\? null : null;/.test(ef) && /if \(!vorgabe\) return schritteFuer\(rolle\);/.test(ef), "Weiche: nur stand „global“ (mit eigener Ansicht) bekommt die Global-Schritte, sonst schritteFuer — wie bisher");
ok(/return globalEinfuehrung\(\{/.test(ef) && /Icon: GLOBAL_BILD\[x\.bild\]/.test(ef), "die Global-Schritte kommen aus shared/fiaon-global-einfuehrung.ts");
// Die bisherigen Schritte sind da — die Einführung für Konten ohne Global-Rolle und für die alte Ansicht.
for (const alt of ["Dashboard – dein Schreibtisch", "Pipeline – hier gewinnst du das Mandat", "Zuerst: deine Availability", "Mein Bestand – dein Kunde bleibt dein Kunde", "Reaktivierung & Collections", "Tools – fünf Werkzeuge", "Wallet – deine Vergütung", "Das war der Rundgang"]) {
  ok(ef.includes(`titel: "${alt}"`), `alte Einführung unverändert da: „${alt}“`);
}
const altTeil = ef.slice(ef.indexOf("function schritteFuer("), ef.indexOf("export function Einfuehrung("));
ok(altTeil.length > 5000 && !/global|Global|E-566/.test(altTeil), "schritteFuer kennt keine Global-Weiche (bleibt Wort für Wort)");
ok(/if \(!offen \|\| laedt\) return null;/.test(ef) && /if \(!offen \|\| laedt\) return;/.test(ef), "solange die Ansicht lädt: keine Karte und keine Tasten (kein Umspringen im ersten Schritt)");
ok(/const anker = schrittKey \? schritte\.findIndex\(\(x\) => x\.key === schrittKey\) : -1;/.test(ef) && /setSchrittKey\(schritte\[n\]\.key\)/.test(ef), "der laufende Schritt merkt sich seinen Schlüssel (Leiste ändert sich → richtiger Schritt)");
// Raumwechsel: Die neue Seite baut die Einführung neu, BEVOR die Effekte der alten laufen — deshalb schreibt gehe() sofort.
const geheTeil = ef.slice(ef.indexOf("const gehe = (n: number) => {"), ef.indexOf("// Tastatur:"));
ok(/sessionStorage\.setItem\(LAUF, String\(n\)\); sessionStorage\.setItem\(LAUF_KEY, schritte\[n\]\.key\);/.test(geheTeil)
  && geheTeil.indexOf("sessionStorage.setItem(LAUF, String(n))") < geheTeil.indexOf("navigate(z)"), "Raumwechsel: gehe() merkt den Schritt sofort, vor navigate (sonst stand im neuen Raum der alte Schritt)");
const efCode = ef.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
ok(!/^import [^\n]*OfficeShell/m.test(efCode) && !/\buseOffice\(/.test(efCode), "kein Import aus der OfficeShell (kein Import-Kreis) — Ansicht und Räume kommen als Props");
ok(/<Einfuehrung rolle=\{rolle\} start=\{start\} raeume=\{sichtbar\.map\(\(r\) => r\.href\)\} \/>/.test(shell), "OfficeShell reicht Ansicht und die Räume der Leiste hinein");
// Pflicht-Angaben: Baut eine neue Stelle (z. B. ein neuer Office-Rahmen) die Einführung ein und vergisst sie, meldet tsc den Fehler.
ok(/\n  start: EinfuehrungStart \| null;/.test(ef) && /\n  raeume: string\[\];/.test(ef), "Ansicht und Räume sind Pflicht-Angaben der Einführung (keine stille Rückkehr zu den Privat-Schritten)");
const einbauten = (shell.match(/<Einfuehrung\b[\s\S]*?\/>/g) ?? []);
ok(einbauten.length >= 1 && einbauten.every((e) => /start=\{/.test(e) && /raeume=\{/.test(e)), `jede Stelle in der OfficeShell gibt Ansicht und Räume mit (${einbauten.length})`, einbauten);
ok(/const GLOBAL_BILD: Readonly<Record<EinfuehrungBild, any>> = \{/.test(ef) && !/import \{[^}]*\b(Building2|Globe|ListChecks|Briefcase)\b/.test(ef), "Bilder: nur Zeichen, die die Einführung schon hatte (keine neuen Icons)");
const shared = datei("shared/fiaon-global-einfuehrung.ts");
ok(!/from "react"|from "@\/|sqlPool|fetch\(/.test(shared), "shared/fiaon-global-einfuehrung.ts ist rein: kein React, keine Datenbank, kein Netz");
ok(!/(agent_?id|agentId)\s*(===?|=)\s*\d/i.test(shared + ef) && !/\b(989|990|991)\b/.test(shared), "keine fest eingetragene Mitarbeiter-Nummer");
const neuigkeit = /id: "2026-12-09-e566-[\s\S]*?\n  \},/.exec(datei("client/src/pages/agent/updates-data.ts"))?.[0] ?? "";
ok(neuigkeit.length > 200 && /Einführung/.test(neuigkeit) && !/important: true/.test(neuigkeit), "Neuigkeit fürs Team: Einführung je Rolle (ohne Pflicht-Hinweis beim Login)");
ok(!/Justin/.test(neuigkeit) && !partner.test(neuigkeit) && !(namen && namen.test(neuigkeit)), "Neuigkeit ohne Namen");
const changelog = /## 09\.12\.2026 — E-566[\s\S]*?(?=\n## |$)/.exec(datei("CHANGELOG.md"))?.[0] ?? "";
ok(changelog.length > 300 && !(namen && namen.test(changelog)) && !partner.test(changelog), "CHANGELOG.md trägt E-566 (ohne Namen)");

console.log(`\n${rot.length ? "ROT" : "GRÜN"}: ${gut} ok, ${rot.length} rot`);
if (rot.length) { for (const r of rot) console.log(`  · ${r}`); process.exit(1); }
