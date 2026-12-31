/**
 * E-683 — Prüfstand: die offene Prüfung auf WhatsApp. Sendet nichts, ruft keine KI.
 * node_modules/.bin/tsx scripts/pruef-e683-pruefung-whatsapp.ts    Regeln, Vorlagen, Maras Auftrag und Wand (ohne Datenbank)
 * … mit DATABASE_URL auf 127.0.0.1                                  dazu Kurzlink, Lauf, Pause, Stopp, „nur offene Prüfung“
 */
import { readFileSync } from "fs";
import * as E from "../shared/fiaon-pruef-erinnerung";
import * as W from "../shared/fiaon-pruef-whatsapp";
import * as M from "../shared/fiaon-mara-pruefung";
import { WA_VORLAGEN_GLOBAL, vorlageNutzbar } from "../shared/fiaon-lead-texte";
let gut = 0, schlecht = 0;
const ok = (b: unknown, t: string) => { if (b) gut++; else { schlecht++; console.log("FEHLT:", t); } };
const plus = (tag: string, n: number) => new Date(Date.parse(`${tag}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

// ── 1. Achtundzwanzig Tage im Zehn-Minuten-Takt (Justin 31.12.2026) ──
const TAGE = E.ERINNERUNG_TAGE;
type G = { art: string; tag: string; uhr: string };
function leben(o: { stunde: number; schritt: E.ErinnerungSchritt; seit?: string; bis?: number; chatTage?: number[]; ungelesen?: (g: G[]) => number }) {
  const start = "2027-01-04", bis = plus(start, o.bis ?? TAGE), g: G[] = [];
  for (let t = Date.parse(`${start}T14:10:00+01:00`); t < Date.parse(`${plus(start, TAGE + 3)}T00:00:00+01:00`); t += 600_000) {
    const jetzt = new Date(t), tag = E.berlinTagStunde(jetzt).tag;
    const w = W.pruefWaWahl({ jetzt, startTag: start, stunde: o.stunde, gueltigBis: bis, schritt: o.schritt, zuletztDa: o.seit ? new Date(o.seit) : null, gesendet: g, heuteImChat: (o.chatTage ?? []).some((n) => plus(start, n) === tag), ungelesen: o.ungelesen?.(g) ?? 0 });
    if ("art" in w) g.push({ art: w.art, tag, uhr: jetzt.toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }) });
  }
  return { g, start, bis };
}
for (const stunde of [2, 9, 13, 14, 19, 23]) for (const schritt of ["start", "handy", "vorhaben", "zahlen", "gesellschaft", "signatur"] as E.ErinnerungSchritt[]) {
  const l = leben({ stunde, schritt, seit: schritt === "start" ? undefined : "2027-01-04T14:00:00+01:00" }), n = `${stunde} Uhr/${schritt}`;
  const tage = l.g.map((x) => x.tag);
  ok(new Set(tage).size === tage.length, `${n}: höchstens eine am Tag`);
  ok(Array.from({ length: TAGE }, (_x, i) => plus(l.start, i + 1)).every((t) => tage.includes(t)), `${n}: jeden Tag eine, bis zum Ende: ${l.g.map((x) => `${x.tag.slice(8)} ${x.art}`).join(", ")}`);
  ok(l.g.every((x, i) => !i || x.art !== l.g[i - 1].art || x.art === "endet"), `${n}: nie zweimal hintereinander derselbe Text`);
  ok(l.g.every((x) => Number(x.uhr.slice(0, 2)) >= 9 && Number(x.uhr.slice(0, 2)) < 20), `${n}: nur zwischen 9 und 20 Uhr`);
  ok(l.g.slice(-2).every((x) => x.art === "endet") && tage[tage.length - 1] === l.bis, `${n}: die letzten zwei Tage sagen, dass die Reservierung endet`);
  ok(Object.values(l.g.reduce((a, x) => ({ ...a, [x.art]: (a[x.art] ?? 0) + 1 }), {} as Record<string, number>)).every((z) => z <= W.PRUEF_WA_VORGABE.jeVorlage), `${n}: jeder Text höchstens dreimal`);
  const nr = (t: string) => Math.round((Date.parse(t) - Date.parse(l.start)) / 864e5), h = (x: G) => Number(x.uhr.slice(0, 2));
  ok(l.g.filter((x) => nr(x.tag) >= 1 && x.art !== "endet").every((x) => Math.abs(h(x) - E.erinnerungStunde(nr(x.tag), stunde)) >= 4), `${n}: jeden Tag mindestens vier Stunden neben der Mail: ${l.g.map((x) => `${h(x)}/${E.erinnerungStunde(nr(x.tag), stunde)}`).join(" ")}`);
  ok(new Set(l.g.map(h)).size >= 4, `${n}: wechselnde Uhrzeiten (${l.g.map(h).join()})`);
}
{
  const l = leben({ stunde: 9, schritt: "zahlen", seit: "2027-01-04T14:00:00+01:00" });
  ok(l.g[0].art === "weiter" && l.g[0].tag === l.start && l.g[0].uhr === "16:00", `unterbrochen um 14 Uhr → um 16 Uhr „genau hier weiter“: ${JSON.stringify(l.g[0])}`);
  const c = leben({ stunde: 9, schritt: "start", chatTage: [2, 3] });
  ok(!c.g.some((x) => [plus(c.start, 2), plus(c.start, 3)].includes(x.tag)) && c.g.some((x) => x.tag === plus(c.start, 4)), "im Chat: an diesen Tagen Ruhe, danach geht der Plan weiter");
  const u = leben({ stunde: 9, schritt: "start", ungelesen: (g) => g.length });
  ok(u.g.length === 4, `vier ungelesen: WhatsApp ruht (${u.g.length})`);
}
// ── 2. Der Mail-Plan füllt alle vier Wochen ──
{
  const start = "2027-01-04", bis = plus(start, TAGE), g: { art: string; tag: string }[] = [];
  for (let t = Date.parse(`${start}T14:10:00+01:00`); t < Date.parse(`${plus(start, TAGE)}T23:00:00+01:00`); t += 600_000) {
    const w = E.erinnerungWahl({ jetzt: new Date(t), startTag: start, stunde: 14, gesendet: g as any, gueltigBis: bis, verlaengert: false, schritt: "start", zuletztDa: null });
    if ("art" in w) g.push({ art: w.art, tag: E.berlinTagStunde(new Date(t)).tag });
  }
  ok(g.length === TAGE && g.map((x) => x.art).join() === [...E.TAG_ARTEN, "endet_morgen", "endet_heute"].join(), `28 Tage, 28 verschiedene Mails: ${g.map((x) => x.art).join()}`);
}
// ── 3. Vorlagen: vollständig, sauber, ohne gesperrte Wörter ──
const EX = { anrede: "Herr Muster", bisText: "Mittwoch, 6. Januar", endetHeute: true };
for (const name of [W.PRUEF_WA_WILLKOMMEN, W.PRUEF_WA_WILLKOMMEN_ALLGEMEIN, ...Object.values(W.PRUEF_WA_VORLAGEN)]) {
  const v = WA_VORLAGEN_GLOBAL.find((x) => x.name === name)!; ok(!!v, `${name}: vorhanden`); if (!v) continue;
  const nr = [...v.text.matchAll(/\{\{(\d)\}\}/g)].map((x) => Number(x[1]));
  ok(new Set(nr).size === v.beispiele.length && Math.max(...nr) === v.beispiele.length, `${name}: Beispiele passen zu den Platzhaltern`);
  ok(!/^\s*\{\{/.test(v.text) && !/\{\{\d\}\}\s*$/.test(v.text), `${name}: kein Platzhalter am Anfang oder Ende (Meta lehnt das ab)`);
  const url = v.knoepfe.filter((k) => k.typ === "URL") as any[]; ok(url.length === 1 && url[0].url === "https://fiaon.com/p/{{1}}" && url[0].text.length <= 25, `${name}: Knopf öffnet den Kurzlink`);
  ok(v.text.length <= 700 && v.text.split(/\s+/).length <= 75, `${name}: kurz (${v.text.split(/\s+/).length} Wörter)`);
  ok(!/unverbindlich|kostenlos|keine Zusage|letzte Chance|garantiert|genehmigt|bis zu |Angebot|—|!/i.test(v.text), `${name}: keine gesperrten Wörter`);
  const f = M.pruefMaraWand(v.text.replace(/\{\{\d\}\}/g, "Muster"), { ersteAntwort: false, stand: "offen" }); ok(!f.length, `${name}: Wand: ${JSON.stringify(f)}`);
  ok(vorlageNutzbar(name, new Set([name])), `${name}: nach Metas Freigabe nutzbar`); ok(!vorlageNutzbar(name, new Set()), `${name}: vorher nicht`);
}
for (const art of Object.keys(W.PRUEF_WA_VORLAGEN) as W.PruefWaArt[]) for (const schritt of ["start", "vorhaben", "zahlen"] as E.ErinnerungSchritt[]) {
  const v = WA_VORLAGEN_GLOBAL.find((x) => x.name === W.PRUEF_WA_VORLAGEN[art])!, w = W.pruefWaWerte(art, { ...EX, schritt });
  ok(w.length === v.beispiele.length && w.every((x) => !!x && !/undefined/.test(x)), `${art}/${schritt}: Werte passen zur Vorlage: ${JSON.stringify(w)}`);
}
// ── 4. Maras Auftrag und Wand ──
const LAGE: M.MbPruefung = { stand: "offen", begonnen: true, schritt: "Ihre Zahlen im Überblick", rest: "etwa zwei Minuten", bis: "Donnerstag, 14. Januar", link: "https://fiaon.com/p/Ab3dEf7hJk" };
const auftrag = (x: Partial<M.PruefAuftragLage> = {}) => M.pruefAuftrag({ pruefung: LAGE, anrede: "Herr Muster", firma: null, antworten: [], erzaehlt: [], termin: null, freieZeiten: ["Mo, 04.01. um 10:00 Uhr"], ersteAntwort: false, englisch: false, ...x });
ok(/Ihre Zahlen im Überblick/.test(auftrag()) && /etwa zwei Minuten/.test(auftrag()), "Auftrag nennt die Stelle und den Rest");
ok(!auftrag().includes(LAGE.link) && auftrag().includes(M.PRUEF_LINK_MARKE), "das Modell sieht nur den Platzhalter, nie die Adresse");
ok(/Biete von dir aus kein Telefonat an/.test(auftrag()) && /Pflicht, du bist eine KI/.test(auftrag({ ersteAntwort: true })), "Prüfung vor Telefonat, KI-Hinweis in der ersten Antwort");
ok(/liegt bei unserer Compliance/.test(auftrag({ pruefung: { ...LAGE, stand: "eingereicht" } })), "eingereicht: kein Link, Ruhe geben");
ok(!/sieben Tage/.test(auftrag()), "Ergebnis: Stunden bis drei Werktage, nicht mehr sieben Tage");
const wand = (t: string, stand: M.MbPruefung["stand"] = "offen") => M.pruefMaraWand(t, { ersteAntwort: false, stand });
for (const t of [
  "Das verstehe ich gut. Zum Start zahlen Sie nichts, Ihr Honorar sehen Sie vorher als festen Betrag. Hier geht es genau dort weiter, wo Sie waren: [PRUEFLINK]",
  "Ja, die US-Kreditkarte beantragen Sie gemeinsam mit uns, sobald Ihre Gesellschaft und das Konto stehen. Die Einzelheiten sehen Sie in der Prüfung im Schritt „Konto und Karte“.",
  "Nein, für die Gründung müssen Sie nicht in die USA reisen. Sie unterschreiben von zu Hause aus.",
  "Gern. Mit der Annahme zahlen Sie 2.799 € für die Gründung und die Betreuung im ersten Jahr. Was möchten Sie noch wissen?",
]) ok(!wand(t).length, `Wand lässt gute Antwort durch: ${wand(t).join(" · ")} ← ${t.slice(0, 60)}`);
for (const [t, w] of [["Hier: https://fiaon.com/business/start", "eigene Adresse"], ["Ihre Finanzierung ist genehmigt.", "genehmigt"], ["Das ist garantiert und unverbindlich.", "Zusage"]] as const) ok(wand(t).length, `Wand hält an: ${w}`);
ok(wand("Hier weiter: [PRUEFLINK]", "eingereicht").length, "Wand: kein Link mehr nach der Unterschrift");
ok(M.pruefLinkEinsetzen("Hier weiter: [PRUEFLINK]", LAGE.link) === `Hier weiter: ${LAGE.link}` && M.pruefLinkEinsetzen("Hier:[PRÜFLINK].", LAGE.link).includes(LAGE.link), "der Server setzt den Link ein");
for (const e of [false, true]) for (const stand of ["offen", "eingereicht"] as const) ok(!wand(M.satzPruefRueckfall({ ...LAGE, stand, link: M.PRUEF_LINK_MARKE }, e), stand).length, `Rückfallsatz ${stand}/${e ? "en" : "de"} besteht die eigene Wand`);
// ── 4b. Zuerst die Prüfung, für jeden (Justin 31.12.2026) ──
const ALLG = M.PRUEF_ALLGEMEIN;
ok(/noch keine eigene Prüfungsseite/.test(auftrag({ pruefung: ALLG })) && /beginnt mit der Prüfung|mit der Prüfung beginnt/.test(auftrag({ pruefung: ALLG })) && !/undefined|reserviert bis\s*\./.test(auftrag({ pruefung: ALLG })), "ohne eigene Seite: der Auftrag führt an den Anfang der Prüfung");
ok(/Möchte er sprechen, frag zuerst, bei welcher Frage er Hilfe braucht/.test(auftrag()), "Gespräch nur, wenn er wirklich Hilfe braucht");
ok(/Nenne Honorare nur, wenn er danach fragt/.test(auftrag()), "Preise nie von sich aus");
// ── 4c. Hilfe bei jedem Schritt und feste Antworten auf die häufigsten Fragen (Probe mit der echten KI, 31.12.2026) ──
{
  const P = await import("../shared/fiaon-pruef-phasen"), a = auftrag(), ein = auftrag({ pruefung: { ...LAGE, stand: "eingereicht" } });
  for (const w of ["Person", "Handynummer", "Vorhaben", "Zahlen", "Bundesstaat", "Name der Gesellschaft", "Konto und Karte", "Kapital", "Unterschrift"]) ok(new RegExp(`· ${w}:`).test(a), `Hilfe zum Schritt „${w}“`);
  ok(/HILFE BEI JEDEM SCHRITT/.test(a) && !/HILFE BEI JEDEM SCHRITT/.test(ein) && /HÄUFIGE FRAGEN/.test(ein), "Schritt-Hilfe nur, solange die Prüfung offen ist");
  ok(P.PRUEF_STAATEN.every((x) => a.includes(`${x.name} passt für ${x.fuer}`)) && P.PRUEF_UMSATZ.some((x) => x.text === "Noch kein Umsatz"), "Bundesstaaten und „Noch kein Umsatz“ wie auf der Seite");
  for (const [knopf, w] of [[P.PRUEF_TEXTE.handy.ohne, "Weiter ohne Code"], [P.PRUEF_TEXTE.unterschrift.lesen, "Vertrag lesen"]] as const) ok(knopf.includes(w) && a.includes(w), `Knopf „${w}“ heißt auf der Seite genauso`);
  ok(/Nenn den Reisepass nie ohne die Zahlung davor/.test(a), "Unterlagen: erst die Zahlung, dann der Reisepass");
  ok(/Fang nie mit dem an, was du nicht versprechen kannst/.test(a) && /Sag nie, dass die Annahme etwas kostet/.test(a), "Kapital und Kosten: ruhiger Anfang");
  ok(/Widerrufen, zurücktreten, kündigen/.test(a) && /kein Ja und kein Nein/.test(a) && /dass wir sie löschen/.test(a) && /Warnung, ein Artikel/.test(a), "Widerruf, Daten, Warnungen: immer an einen Menschen");
  ok(/Nenn keine Zahlen und keine Beispiele, behaupte nichts/.test(a), "Referenzen: nichts behaupten");
  ok(M.anredeEnglisch("Herr Muster") === "Mr Muster" && M.anredeEnglisch("Frau Dr. Muster") === "Dr Muster" && M.anredeEnglisch("Frau Muster") === "Ms Muster" && M.anredeEnglisch(null) === null && /Anrede: Mr Muster/.test(auftrag({ englisch: true })), "englischer Chat: Mr/Ms statt Herr/Frau");
  for (const t of ["Verstanden, wir schreiben Ihnen nicht mehr. Alles Gute für Sie.", "Tippen Sie auf den blauen Knopf unter den Fragen. Ist er blass, fehlt noch eine Angabe.", "Für die Prüfung brauchen Sie keine Unterlagen. Nach der Annahme kommt zuerst die Zahlung, danach laden Sie Ihren Reisepass im Kundenbereich hoch.", "Wenn Sie auch Kunden in den USA gewinnen möchten, passt Florida am besten. Unser Team sitzt in Miami."]) ok(!wand(t).length, `Wand lässt die neue Antwort durch: ${wand(t).join(" · ")} ← ${t.slice(0, 50)}`);
}
ok(/erst die Zahlung, danach den Reisepass/.test(auftrag()) && /Alles Weitere fragen wir erst danach ab/.test(auftrag()), "nach der Annahme: erst Zahlung, dann Reisepass, sonst nichts");
for (const e of [false, true]) { ok(M.satzErstPruefung(LAGE, e).includes(LAGE.link) && !wand(M.satzErstPruefung({ ...LAGE, link: M.PRUEF_LINK_MARKE }, e)).length, `alter Termin-Knopf → erst die Prüfung (${e ? "en" : "de"})`); ok(!/ bis \.|undefined/.test(M.satzPruefRueckfall(ALLG, e)) && M.satzPruefRueckfall(ALLG, e).includes(ALLG.link), `Rückfallsatz ohne eigene Seite (${e ? "en" : "de"})`); }
const MBS = await import("../shared/fiaon-mara-business");
for (const t of ["Ok was macht FIAO N?", "Was bietet FIAON?", "Ich brauche eine US-Firma", "Wie bekomme ich ein Firmenkonto in den USA?", "Finanzierung für mein Unternehmen", "Ich möchte eine LLC gründen"]) ok(MBS.istGeschaeftsfrage(t), `Geschäftsfrage erkannt: ${t}`);
for (const t of ["Wann kommt meine Karte?", "Ich habe die Rate überwiesen", "Wer sind Sie?", "Mein Antrag dauert so lange", "Ok danke", ""]) ok(!MBS.istGeschaeftsfrage(t), `keine Geschäftsfrage: ${t}`);
{
  const LT = await import("../shared/fiaon-global-lead-texte"), LP = await import("../server/lib/fiaon-global-lead-post");
  const basis = { sprache: "de" as const, name: "Max Mustermann", kanal: "meta" as const, antworten: [], mitNachricht: false, land: "DE" as any, link: { url: "https://www.fiaon.com/g/Ab3dEf7hJk", anzeige: "www.fiaon.com/g/Ab3dEf7hJk", bis: new Date("2027-01-30T10:00:00Z") }, eingangAm: new Date("2027-01-04T09:00:00Z"), jetzt: new Date("2027-01-04T09:12:00Z"), ruf: { kollege: "Mia Muster", weiblich: true, art: "persoenlich" as const }, gespraechsperson: "Mia Muster", pruefLink: "https://www.fiaon.com/p/Ab3dEf7hJk" };
  const mails = [LT.willkommenText(basis as any), LT.willkommenText({ ...basis, kanal: "website", mitNachricht: true } as any), LT.willkommenText({ ...basis, antworten: [{ code: "vorhaben_4" }, { code: "wann_starten_1" }] } as any),
    ...([1, 2, 3] as const).map((st) => LT.nachfassText(st, { ...basis, willkommenAm: basis.eingangAm, jetzt: new Date("2027-01-06T09:12:00Z"), angaben: "antworten" } as any))];
  for (const [i, m] of mails.entries()) { const t = LT.leadMailKlartext(m), f = await LP.leadMailPruefen(m); ok(/fiaon\.com\/p\/Ab3dEf7hJk/.test(t) && !/\/g\/|Erstgespräch|Termin|im Gespräch/.test(t) && !f.length, `Lead-Mail ${i + 1} führt in die Prüfung: ${f.join("; ")} ${t.match(/[^\n]*(?:\/g\/|Erstgespräch|Termin|im Gespräch)[^\n]*/)?.[0] ?? ""}`); }
  ok(/\/g\//.test(LT.leadMailKlartext(LT.willkommenText({ ...basis, pruefLink: null } as any))), "ohne Prüfungsweg (anderes Land, Englisch): wie bisher");
  ok(/Mia Muster/.test(LT.leadMailKlartext(LT.willkommenText({ ...basis, kanal: "website", wunschzeit: "morgen um 10 Uhr" } as any))), "eigene Wunschzeit für einen Rückruf: bleibt");
  if (process.env.PRUEF_TEXT) for (const m of mails) console.log(`\n──────── ${m.betreff}\n${LT.leadMailKlartext(m)}`);
}
// ── 5. Einbau ──
const mb = readFileSync("server/lib/fiaon-mara-business.ts", "utf8"), wm = readFileSync("server/lib/fiaon-whatsapp-mara.ts", "utf8"), ro = readFileSync("server/routes.ts", "utf8");
ok((mb.match(/pruefPlanAktiv\(/g) ?? []).length === 3, "Antwort, Weg und Nachfrage kennen den Prüf-Plan"); ok(/!nurPruefung && await globalKundeWa/.test(wm), "offene Prüfung ist noch kein Kunde");
ok(/app\.get\('\/p\/:kennung'/.test(ro) && /tageslauf\('pruef_whatsapp'/.test(ro), "Kurzlink und Lauf sind verdrahtet");
ok(/offeneRein\.every\(\(v\) => v\.typ === "reaction"\)/.test(wm) && wm.indexOf('v.typ === "reaction")') < wm.indexOf("const urteil: SchweigenUrteil"), "nur ein Daumen: Mara schweigt, vor jeder anderen Regel");
ok(/!waPrivatWoerter\(frageText\)\.length && await mb\.businessAusAltkontakt/.test(wm) && /await zahlenderPrivatkunde\(nummer, personId, lauf\)\) return false/.test(mb), "Altkontakt mit Geschäftsfrage → Business, nie bei heiklen Wörtern oder zahlenden Privatkunden");

// ── 6. Mit Datenbank ──
if (/@127\.0\.0\.1[:/]/.test(process.env.DATABASE_URL ?? "") && !/:1\/|:9\//.test(process.env.DATABASE_URL ?? "")) {
  const { sqlPool: db } = await import("../server/lib/db-pool");
  const S = await import("../server/lib/fiaon-pruef-whatsapp"), PE = await import("../server/lib/fiaon-pruef-erinnerung"), PS = await import("../server/lib/fiaon-pruef-stand"), LW = await import("../server/lib/fiaon-lead-weg"), MB = await import("../server/lib/fiaon-mara-business"), A = await import("../server/lib/fiaon-global-angebot"), LP = await import("../server/lib/fiaon-global-lead-post");
  LP.leadPostGmailSetzen({ senden: async () => { throw new Error("hier sendet niemand"); }, suchen: async () => [], absender: async () => ({ name: "x", signaturHtml: "", signaturText: "" }) } as any);
  await PE.erinnerungSchema(); await PS.standSchema(); await LW.leadWegSchema(db); await MB.businessKontakt("491700000000", null);
  await db`DELETE FROM fiaon_pruef_erinnerung`; await db`DELETE FROM fiaon_settings WHERE key IN ('pruef_whatsapp_an', 'pruef_abbruch_nicht')`;
  await db`INSERT INTO fiaon_settings (key, value, updated_at) VALUES ('pruef_erinnerung_an', '1', NOW()), ('mara_business_an', '1', NOW()) ON CONFLICT (key) DO UPDATE SET value = '1'`;
  const kennung = Date.now().toString(36).slice(-5).toUpperCase(), heute = E.berlinTagStunde(new Date()).tag, um = (h: number) => new Date(`${heute}T${String(h).padStart(2, "0")}:30:00+01:00`);
  const basis = 491510000000 + (Date.now() % 9_000_000) * 10;
  const lead = async (i: number, o: { ja?: boolean; tage?: number; status?: string } = {}) => {
    const nummer = String(basis + i), ref = `FIAON-IA-W${kennung}${i}`, mail = `e683-${kennung}-${i}@beispiel.example`.toLowerCase();
    const [a] = (await db`INSERT INTO fiaon_anfragen (art, name, email, telefon, text, land, created_at) VALUES ('global', 'Max Mustermann', ${mail}, ${`+${nummer}`}, 'Prüfstand', 'DE', NOW() - INTERVAL '3 days') RETURNING id`) as any[];
    const [g] = (await db`INSERT INTO fiaon_global_angebote (angebot_ref, fassung, kunde, parameter, buergin, pruefbericht, status, gueltig_bis, erstellt_von, schalter, created_at, updated_at)
      SELECT ${ref}, fassung, ((CASE WHEN jsonb_typeof(kunde) = 'string' THEN (kunde #>> '{}')::jsonb ELSE kunde END) - 'geburtsdatum' - 'strasse' - 'ort') || ${db.json({ email: mail, vorname: "Max", nachname: "Mustermann", telefon: `+${nummer}` } as any)},
             ((CASE WHEN jsonb_typeof(parameter) = 'string' THEN (parameter #>> '{}')::jsonb ELSE parameter END) - 'pruefAnfrage') || '{"pruefVorbehalt": true}'::jsonb, buergin, pruefbericht, ${o.status ?? "offen"}, (NOW() AT TIME ZONE 'Europe/Berlin')::date + ${o.tage ?? 9}::int, 'Selbst-Prüfung (Prüfstand)', '{}'::jsonb, NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'
        FROM fiaon_global_angebote WHERE fassung LIKE 'IA-KAPITAL-%-C' ORDER BY id DESC LIMIT 1 RETURNING id`) as any[];
    const c = await LW.leadCodeSichern(Number(a.id));
    await db`UPDATE fiaon_lead_weg SET selbst_angebot_id = ${g.id} WHERE anfrage_id = ${a.id}`;
    await db`INSERT INTO fiaon_pruef_erinnerung (angebot_id, angebot_ref, anfrage_id, an, postfach, start_am, stunde) VALUES (${g.id}, ${ref}, ${a.id}, ${mail}, 'js@fiaon.com', NOW() - INTERVAL '3 days', 9)`;
    if (o.ja !== false) await db`INSERT INTO fiaon_wa_global (nummer, anfrage_id, optin_am, optin_quelle) VALUES (${nummer}, ${a.id}, NOW() - INTERVAL '3 days', 'formular') ON CONFLICT (nummer) DO UPDATE SET anfrage_id = EXCLUDED.anfrage_id, optin_am = EXCLUDED.optin_am`;
    return { id: Number(g.id), ref, anfrageId: Number(a.id), nummer, code: c!.code, mail };
  };
  const post: any[] = [], frei = new Set(Object.values(W.PRUEF_WA_VORLAGEN) as string[]); let antwort: any = { ok: true };
  const opt = { vorlagenFrei: frei, senden: async (nummer: string, vorlage: string, werte: string[], knopf: string, text: string, offen: boolean) => { post.push({ nummer, vorlage, werte, knopf, text, offen }); return antwort; } };
  const zeile = async (x: { id: number }) => ((await db`SELECT * FROM fiaon_pruef_erinnerung WHERE angebot_id = ${x.id}`) as any[])[0];
  const a = await lead(1), b = await lead(2, { ja: false }), c = await lead(3), d = await lead(4, { status: "eingereicht" }), e = await lead(5, { tage: 0 }), f = await lead(6);
  await db`INSERT INTO fiaon_whatsapp (nummer, richtung, text, status, created_at) VALUES (${c.nummer}, 'rein', 'Eine Frage', 'empfangen', NOW())`;
  await db`INSERT INTO fiaon_settings (key, value, updated_at) VALUES ('pruef_abbruch_nicht', ${String(f.id)}, NOW()) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
  const l0 = await S.pruefWaLauf(um(21), opt); ok(!l0.versandt, "abends um halb zehn: nichts");
  const l = await S.pruefWaLauf(um(18), opt);
  const von = (x: { nummer: string }) => post.filter((p) => p.nummer === x.nummer);
  ok(l.versandt === 2, `zwei Nachrichten (${l.versandt}): ${JSON.stringify((await db`SELECT angebot_ref, wa_stand FROM fiaon_pruef_erinnerung ORDER BY angebot_id`))}`);
  ok(von(a)[0]?.vorlage === "fiaon_gl_pruefung_start" && von(a)[0].knopf === a.code && von(a)[0].werte.length === 2 && /Mustermann/.test(von(a)[0].werte[0]), `offene Prüfung: Vorlage mit Anrede und seinem Kurzlink: ${JSON.stringify(von(a)[0]?.werte)}`);
  ok(!von(b).length, "ohne Ja zu WhatsApp: nie"); ok(!von(c).length && /Chat/.test((await zeile(c)).wa_stand), "heute im Chat: Ruhe"); ok(!von(d).length, "schon unterschrieben: nichts"); ok(!von(f).length, "von Justin selbst geführt: nichts");
  ok(von(e)[0]?.vorlage === "fiaon_gl_pruefung_endet" && von(e)[0].werte[1] === "heute um Mitternacht", "letzter Tag: „heute um Mitternacht“");
  await S.pruefWaLauf(um(19), opt); ok(post.length === 2, "derselbe Tag: nie eine zweite");
  // Offenes Gespräch (24 Stunden): freier Text mit ganzem Link statt Vorlage.
  await db`UPDATE fiaon_pruef_erinnerung SET wa_gesendet = '[]'::jsonb WHERE angebot_id = ${a.id}`; await db`UPDATE fiaon_whatsapp SET created_at = NOW() - INTERVAL '26 hours' WHERE nummer = ${c.nummer}`;
  await db`INSERT INTO fiaon_whatsapp (nummer, richtung, text, status, created_at, empfangen_am) VALUES (${a.nummer}, 'rein', 'Danke', 'empfangen', ${new Date(Date.parse(`${heute}T00:00:00+01:00`) - 60_000)}, ${new Date(Date.parse(`${heute}T00:00:00+01:00`) - 60_000)})`;
  const [fenster] = (await db`SELECT ${new Date(Date.parse(`${heute}T00:00:00+01:00`) - 60_000)}::timestamptz > NOW() - INTERVAL '24 hours' AS offen`) as any[];
  await S.pruefWaLauf(um(18), opt); const zw = von(a)[1]; ok(zw && zw.offen === fenster.offen && zw.text.includes(S.pruefKurzlink(a.code)) && S.pruefKurzlink(a.code).endsWith(`/p/${a.code}`) && !/\{\{/.test(zw.text), `im offenen Gespräch: freier Text mit Link (offen ${zw?.offen}/${fenster.offen}): ${zw?.text?.slice(0, 90)}`);
  ok(von(c).length === 1, "gestern im Chat: heute geht der Plan weiter");
  // Ohne Metas Freigabe geht nichts hinaus, und der Tag bleibt frei.
  const g = await lead(7); await S.pruefWaLauf(um(18), { ...opt, vorlagenFrei: new Set() }); ok(!von(g).length && /Freigabe/.test((await zeile(g)).wa_stand) && !(await zeile(g)).wa_gesendet.length, "Vorlage noch nicht frei: warten, Tag bleibt frei");
  antwort = { ok: false, gebremst: true, grund: "WhatsApp pausiert" }; await S.pruefWaLauf(um(18), opt); ok(!(await zeile(g)).wa_gesendet.length, "gebremst: später noch einmal");
  antwort = { ok: false, grund: "131049" }; await S.pruefWaLauf(um(18), opt); ok((await zeile(g)).wa_gesendet[0]?.art === "fehler", "Meta lehnt ab: heute nicht noch einmal"); antwort = { ok: true };
  // Kurzlink: genau seine Seite, unbekannt → allgemeine Prüfung.
  const ziel = await S.pruefKurzlinkZiel(a.code); ok(ziel.startsWith("/business/pruefung/") && ziel.includes(a.ref) && /\?weiter=1&e=whatsapp$/.test(ziel), `Kurzlink → seine Prüfung: ${ziel.replace(/\.[^.?]+\?/, ".…?")}`);
  ok(await S.pruefKurzlinkZiel(A.angebotTokenErzeugen(a.ref, plus(heute, 9))) === ziel, "voller Schlüssel → dieselbe Seite"); for (const x of ["", "xxxx", "AAAAAAAAAA", "../../etc", "a.b.c", null]) ok(await S.pruefKurzlinkZiel(x) === "/business/start", `unbekannt (${x}) → allgemeine Prüfung`);
  // Maras Lage und wer ein Lead bleibt.
  const lage = await S.pruefungFuerMara({ anfrageId: a.anfrageId, nummer: a.nummer }); ok(lage?.lage.stand === "offen" && lage.lage.link.endsWith(`/p/${a.code}`) && !!lage.lage.schritt, `Lage für Mara: ${JSON.stringify(lage?.lage)}`);
  ok((await S.pruefungFuerMara({ anfrageId: null, nummer: b.nummer }))?.angebotId === b.id, "auch über die Nummer allein"); ok(!(await S.pruefungFuerMara({ anfrageId: null, nummer: "4915199999999" })), "fremde Nummer: keine Prüfung");
  const [p] = (await db`SELECT p.id FROM fiaon_persons p WHERE p.merged_into_person_id IS NULL AND NOT EXISTS (SELECT 1 FROM fiaon_global_angebote g WHERE g.person_id = p.id) AND NOT EXISTS (SELECT 1 FROM fiaon_applications x WHERE x.person_id = p.id) LIMIT 1`) as any[];
  if (p) {
    await db`UPDATE fiaon_global_angebote SET person_id = ${p.id} WHERE id = ${a.id}`; ok(await S.nurOffenePruefung(p.id), "nur offene Prüfung → Mara antwortet");
    await db`UPDATE fiaon_global_angebote SET person_id = ${p.id} WHERE id = ${d.id}`; ok(!(await S.nurOffenePruefung(p.id)), "unterschrieben → bleibt bei Justin");
    await db`UPDATE fiaon_global_angebote SET person_id = NULL WHERE id = ${d.id}`; await db`UPDATE fiaon_global_angebote SET person_id = ${p.id} WHERE id = ${f.id}`; ok(!(await S.nurOffenePruefung(p.id)), "von Justin selbst geführt → bleibt bei Justin");
    // E-696 (31.12.2026): Der Versand kennt dieselbe Ausnahme. Vorher verwarf er Maras fertige Antwort bei jedem Lead mit Akte. Gesendet wird
    // hier nichts (kein WhatsApp-Zugang im Prüfstand): „versucht“ heißt, die Antwort kam bis zur Sende-Tür und bleibt für den nächsten Versuch liegen.
    await db`UPDATE fiaon_global_angebote SET person_id = NULL WHERE id = ${f.id}`;
    const W = await import("../server/lib/fiaon-whatsapp-mara");
    const bereit = async (handlung: string) => {
      const [m] = (await db`INSERT INTO fiaon_whatsapp (nummer, richtung, text, status, person_id, typ, created_at, empfangen_am) VALUES (${a.nummer}, 'rein', 'Ja, gern', 'empfangen', ${p.id}, 'button', NOW(), NOW()) RETURNING id`) as any[];
      await db`INSERT INTO fiaon_whatsapp_gespraech (nummer, person_id, antwort_text, antwort_faellig_am, antwort_auf_id, antwort_handlung, antwort_versuche) VALUES (${a.nummer}, ${p.id}, 'Sehr gern. Der erste Schritt ist Ihre Prüfung.', NOW() - INTERVAL '5 seconds', ${m.id}, ${handlung}, 0)
        ON CONFLICT (nummer) DO UPDATE SET person_id = ${p.id}, antwort_text = EXCLUDED.antwort_text, antwort_faellig_am = EXCLUDED.antwort_faellig_am, antwort_auf_id = EXCLUDED.antwort_auf_id, antwort_handlung = EXCLUDED.antwort_handlung, antwort_versuche = 0, mara_an = TRUE`;
      const e = await W.versandLauf(); const [g] = (await db`SELECT antwort_text, antwort_versuche FROM fiaon_whatsapp_gespraech WHERE nummer = ${a.nummer}`) as any[];
      return { verworfen: e.verworfen, liegt: !!g?.antwort_text && g?.antwort_handlung !== null, versuche: Number(g?.antwort_versuche ?? 0) };
    };
    const ok1 = await bereit("Mara Business: Termin gewünscht"); ok(ok1.verworfen === 0 && ok1.liegt && ok1.versuche === 1, `Versand: Lead mit Akte und offener Prüfung bekommt Maras Antwort (${JSON.stringify(ok1)})`);
    const ok2 = await bereit("Rückruf aufgenommen"); ok(ok2.verworfen === 1 && !ok2.liegt, `Versand: ein Satz der Privat-Mara geht weiter nicht an ihn (${JSON.stringify(ok2)})`);
    await db`UPDATE fiaon_global_angebote SET person_id = ${p.id} WHERE id = ${d.id}`;
    const ok3 = await bereit("Mara Business: Termin gewünscht"); ok(ok3.verworfen === 1 && !ok3.liegt, `Versand: hat er unterschrieben, bleibt es bei Justin (${JSON.stringify(ok3)})`);
    await db`UPDATE fiaon_global_angebote SET person_id = NULL WHERE id = ${d.id}`; await db`DELETE FROM fiaon_whatsapp WHERE nummer = ${a.nummer} AND typ = 'button'`; await db`DELETE FROM fiaon_whatsapp_gespraech WHERE nummer = ${a.nummer}`;
  } else console.log("(keine freie Person in der Kopie: „nur offene Prüfung“ nicht geprüft)");
  // Antwort im Chat stoppt den Plan nicht, Absage und STOPP schon.
  await MB.wegSetzen(a.nummer, "whatsapp", "chat"); ok(!((await db`SELECT antwort_am FROM fiaon_lead_weg WHERE anfrage_id = ${a.anfrageId}`) as any[])[0].antwort_am && !(await zeile(a)).stopp_am, "schreibt er auf WhatsApp, laufen die Erinnerungen weiter");
  await S.pruefPlanBeenden({ nummer: a.nummer }, "STOPP auf WhatsApp"); ok((await zeile(a)).stopp_grund === "STOPP auf WhatsApp" && !(await S.pruefPlanAktiv(a.anfrageId)), "STOPP beendet Mail und WhatsApp"); ok(!(await zeile(c)).stopp_am, "nur bei ihm");
  await db`UPDATE fiaon_pruef_erinnerung SET wa_gesendet = '[]'::jsonb`; const vor = post.length; await db`INSERT INTO fiaon_settings (key, value, updated_at) VALUES ('pruef_whatsapp_an', '0', NOW()) ON CONFLICT (key) DO UPDATE SET value = '0'`;
  ok((await S.pruefWaLauf(um(18), opt)).aus && post.length === vor, "Schalter aus: nichts"); await db`DELETE FROM fiaon_settings WHERE key = 'pruef_whatsapp_an'`;
}
console.log(`\n${gut} grün, ${schlecht} rot`); process.exit(schlecht ? 1 : 0);
