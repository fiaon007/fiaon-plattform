// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: DER FOLGEVERTRAG FÜR EINE NEUE GESELLSCHAFT (Register E-646, 28.12.2026)
//
// Ohne Datenbank: Verzweigung, Wortwand, Vertragssprache, 0 €, und das Herzstück — die Geld-zurück-Garantie aus dem bisherigen
// Vertrag entfällt in einer EIGENEN Ziffer mit klarer Überschrift, mit einem EIGENEN, nie vorangekreuzten Pflicht-Kästchen, das der
// Server noch einmal prüft; ohne Kästchen kein Vertrag. Dazu: der Vermerk am bisherigen Angebot sperrt Frist und Hinweise.
//   env -i PATH="$PATH" HOME="$HOME" npx tsx scripts/pruef-angebot-folge.ts
//   … --rot   → Rotprobe: jede Verschlechterung (Kästchen weg, vorangekreuzt, Satz fehlt, Garantie auf der Seite …) MUSS auffallen
// ═══════════════════════════════════════════════════════════════════════════
process.env.DATABASE_URL ||= "postgres://pruefstand:ohne@127.0.0.1:1/keine-datenbank";
process.env.SESSION_SECRET ||= "pruefstand-ohne-wert";
import fs from "node:fs";
const S = await import("../shared/fiaon-global-angebot-folge");
const N = await import("../server/lib/fiaon-global-angebot-folge");
const A = await import("../server/lib/fiaon-global-angebot");
const SB = await import("../shared/fiaon-global-bundesstaaten");
const { wandPruefen } = await import("../shared/fiaon-wortverbote");
const { GLOBAL_SCHAERFER } = await import("../shared/fiaon-global-wortregeln");

let fehler = 0; let n = 0; let still = false;
const ok = (b: unknown, was: string, zusatz?: unknown) => { n++; if (!b) { fehler++; if (!still) console.log(`  FEHLER  ${was}${zusatz !== undefined ? `  → ${String(typeof zusatz === "string" ? zusatz : JSON.stringify(zusatz)).slice(0, 400)}` : ""}`); } };
const titel = (t: string) => { if (!still) console.log(`\n── ${t}`); };
const text = (html: string) => html.replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<\/(p|li|h2|h3|section|div)>/gi, "\n").replace(/<[^>]+>/g, "")
  .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/[ \t]+/g, " ").trim();
const texteAus = (v: unknown): string[] => typeof v === "string" ? [v] : Array.isArray(v) ? v.flatMap(texteAus) : v && typeof v === "object" ? Object.values(v).flatMap(texteAus) : [];
const lies = (f: string) => fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

// ── Erfundene Testdaten (KEINE Kundendaten — Hausregel E-242) ────────────────
const KUNDE = { art: "privat" as const, anrede: "Frau" as const, vorname: "Mara", nachname: "Muster", geburtsdatum: "", strasse: "Musterweg 1", plz: "10115", ort: "Berlin", land: "DE" as const, email: "pruef@example.org", telefon: "" };
const PAR = S.folgeParameterAus(SB.neuesAngebotParameter({
  bundesstaat: "Delaware", namen: { wunsch: "Alphahaus Medien", alternative1: "Betahaus Studio", alternative2: "Gammahaus Media" }, gespraechAm: "2026-12-24",
  bisher: { ref: "FIAON-IA-CPRUEF1", vom: "2026-10-01", gesellschaft: "MUSTER ALT LLC", bundesstaat: "Delaware", eingetragenAm: "2026-10-20",
    posten: [{ titel: "Gründung, Konto und Karten im ersten Jahr", cents: 100000 }, { titel: "den Fast-Track", cents: 20000 }, { titel: "das Erfolgshonorar", cents: 300000 }], gezahltCents: 420000, garantieFristEnde: "2026-12-20" },
  betragCents: 10000000, laufzeitJahre: 10, jahresCents: 69900, begleitMonate: 12, ansprechpartner: ["florentine", "justin"],
}));
const BUERGIN = S.folgeBuerginAus({ name: "Muster Guarantee LLC", anschrift: "1 Test Street, Miami, FL 33100, USA", bundesstaat: "Florida", registernummer: "L00000000001", vertreter: "Max Beispiel", funktion: "Manager (geschäftsführendes Mitglied)", aktivSeit: "2026-12-18" });
const D = { ref: "FIAON-IA-NPRUEF1", fassung: S.FOLGE_FASSUNG as string, kunde: KUNDE, parameter: PAR, buergin: BUERGIN, gueltigBis: "2027-01-11" };
const SUMME = "4.200 €";

type Lage = { rumpf: string; ziffern: { nr: number; titel: string; absaetze: any[] }[]; seite: string[]; annahme: ReturnType<typeof S.folgeAnnahmeTexte>; kaestchen: string; client: string; server: string; knopf: string };
const LAGE: Lage = {
  rumpf: text(S.folgeRumpfHtml(D, null)), ziffern: S.folgeZiffern(D) as any, seite: texteAus({ ...S.folgeSeite(D), vertrag: { ...S.folgeSeite(D).vertrag, inhalt: [] } }).concat(texteAus(S.folgeUebersicht(D))), // ohne das Inhaltsverzeichnis des Vertrags
  annahme: S.folgeAnnahmeTexte(D), kaestchen: S.folgeGarantieKaestchen(PAR), client: lies("client/src/pages/business-angebot-folge.tsx"), server: lies("server/lib/fiaon-global-angebot-folge.ts"), knopf: S.FOLGE_KNOPF,
};

// ── Das Herzstück als Funktion: läuft einmal echt und in der Rotprobe mit Verschlechterungen ──
function garantiePruefen(L: Lage) {
  const z6 = L.ziffern.find((z) => z.nr === 6);
  const t6 = z6 ? texteAus(z6.absaetze.map((a) => a.text ?? a.zeilen)).join("\n") : "";
  ok(z6?.titel === "Die Geld-zurück-Garantie entfällt", "Ziffer 6 trägt die klare Überschrift", z6?.titel);
  ok(t6.includes("Ziffer 4 Absatz 5 bis 7") && t6.includes("20.12.2026"), "Ziffer 6 nennt die alte Stelle und das Fristende");
  ok(t6.includes("entfällt diese Garantie vollständig") && t6.includes(`keine Erstattung der gezahlten ${SUMME} mehr verlangen`) && t6.includes("bereits entstanden"), "Ziffer 6 sagt den Verzicht mit Betrag, auch für schon Entstandenes");
  ok(t6.includes("Für die neue Gesellschaft gibt es keine Geld-zurück-Garantie"), "Ziffer 6: keine Garantie für die neue Gesellschaft");
  ok(t6.includes("Im Gegenzug") && t6.includes("auf eigene Kosten"), "Ziffer 6 nennt die Gegenleistung");
  ok(t6.includes("gesetzlichen Rechte") && t6.includes("unberührt") && t6.includes("gilt der bisherige Vertrag einschließlich der Geld-zurück-Garantie unverändert weiter"), "Ziffer 6: gesetzliche Rechte und Widerruf");
  ok(L.kaestchen.includes("Geld-zurück-Garantie") && L.kaestchen.includes("Ziffer 6") && L.kaestchen.includes(SUMME) && L.kaestchen.includes("keine Erstattung") && L.kaestchen.includes("neue Gesellschaft"), "Das Kästchen sagt genau das, mit Betrag", L.kaestchen);
  ok(L.annahme.garantie === L.kaestchen && !L.annahme.gelesen.includes("Garantie"), "Das Kästchen ist eigen (nicht in „gelesen“ versteckt)");
  ok(/useState\(false\);\s*\n\s*const \[gelesen/.test(L.client) && /\[garantie, setGarantie\] = useState\(false\)/.test(L.client), "Kästchen nicht vorangekreuzt");
  ok(L.client.includes('if (!garantie) fehlt.push({ id: "gfo-garantie"') && L.client.includes("checked={garantie}"), "Ohne Kästchen sendet die Seite nicht");
  ok(L.client.indexOf('id="gfo-garantie"') > L.client.indexOf('id="annahme"') && L.client.indexOf('id="gfo-garantie"') < L.client.indexOf("<UnterschriftFeld"), "Das Kästchen steht bei der Unterschrift");
  ok(L.server.includes("body?.garantieEntfaellt !== true") && L.server.includes('code: "GARANTIE"'), "Der Server verlangt das Kästchen");
  const seite = L.seite.join("\n");
  ok(!/garant/i.test(seite), "Die Seite macht die Garantie nicht zum Thema (nur Vertrag und Kästchen)", seite.match(/.{20}garant.{20}/i)?.[0]);
  ok(/Ziffer 4 bis 6/.test(seite), "Die Seite führt vor dem Vertrag zu Ziffer 4 bis 6");
  ok(!/zahlungspflichtig/i.test(L.knopf + L.annahme.knopf + L.annahme.unterKnopf), "Knopf ohne „zahlungspflichtig“ (0 €)");
}

if (process.argv.includes("--rot")) {
  console.log("ROTPROBE — jede Verschlechterung muss auffallen");
  const ohneSatz = (muster: RegExp): Lage => ({ ...LAGE, ziffern: LAGE.ziffern.map((z) => (z.nr === 6 ? { ...z, absaetze: z.absaetze.filter((a) => !muster.test(a.text ?? "")) } : z)) });
  const faelle: [string, Lage][] = [
    ["Überschrift verharmlost", { ...LAGE, ziffern: LAGE.ziffern.map((z) => (z.nr === 6 ? { ...z, titel: "Sonstiges" } : z)) }],
    ["Verzicht fehlt", ohneSatz(/entfällt diese Garantie vollständig/)],
    ["Neue Gesellschaft ohne Hinweis", ohneSatz(/Für die neue Gesellschaft gibt es keine/)],
    ["Gegenleistung fehlt", ohneSatz(/Im Gegenzug/)],
    ["Gesetzliche Rechte fehlen", ohneSatz(/gesetzlichen Rechte/)],
    ["Kästchen ohne Betrag", { ...LAGE, kaestchen: LAGE.kaestchen.replaceAll(SUMME, "Beträge"), annahme: { ...LAGE.annahme, garantie: LAGE.annahme.garantie.replaceAll(SUMME, "Beträge") } }],
    ["Kästchen vorangekreuzt", { ...LAGE, client: LAGE.client.replace("[garantie, setGarantie] = useState(false)", "[garantie, setGarantie] = useState(true)") }],
    ["Seite sendet ohne Kästchen", { ...LAGE, client: LAGE.client.replace("if (!garantie) fehlt.push(", "if (false) fehlt.push(") }],
    ["Server prüft nicht", { ...LAGE, server: LAGE.server.replace("body?.garantieEntfaellt !== true", "false") }],
    ["Garantie als Thema der Seite", { ...LAGE, seite: [...LAGE.seite, "Ihre Geld-zurück-Garantie"] }],
    ["Knopf zahlungspflichtig", { ...LAGE, knopf: "Zahlungspflichtig beauftragen" }],
  ];
  let schlecht = 0;
  for (const [name, L] of faelle) {
    still = true; fehler = 0; garantiePruefen(L); still = false;
    if (!fehler) { schlecht++; console.log(`  NICHT BEMERKT  ${name}`); } else console.log(`  rot wie erwartet  ${name} (${fehler})`);
  }
  console.log(schlecht ? `\nROTPROBE FEHLGESCHLAGEN: ${schlecht} von ${faelle.length} nicht bemerkt` : `\nROTPROBE BESTANDEN: ${faelle.length} von ${faelle.length} bemerkt`);
  process.exit(schlecht ? 1 : 0);
}

titel("1. Fassung, Verzweigung, Pflichtfelder");
ok(S.istFolgeFassung(S.FOLGE_FASSUNG) && !S.istFolgeFassung("IA-BEGLEIT-2026-12-18") && !S.istFolgeFassung("IA-KAPITAL-2026-10-27-C"), "Präfix IA-FOLGE- trennt sauber");
ok(S.folgePflichtFehlen(D).length === 0, "Testdaten vollständig", S.folgePflichtFehlen(D));
ok(S.folgeParameterFehler({ ...PAR, bisher: { ...PAR.bisher, gezahltCents: 1 } }) !== null, "Falsche Summe fällt auf");
ok(S.folgeParameterFehler({ ...PAR, namen: { ...PAR.namen, alternative1: "Muster Alt" } }) !== null, "Der alte Name ist kein Vorschlag");
for (const f of ["server/lib/fiaon-global-angebot.ts", "server/lib/fiaon-global-bereich.ts", "server/lib/fiaon-global-auftrag.ts", "server/lib/fiaon-global-mandat.ts", "server/lib/fiaon-global-konto.ts", "server/lib/fiaon-postmeister-lauf.ts", "server/lib/fiaon-global-angebot-aufrufe.ts", "server/lib/fiaon-global-angebot-startgespraech.ts", "server/lib/fiaon-global-akte-komplett.ts", "server/lib/fiaon-global-unterschrift.ts", "shared/fiaon-global-backoffice.ts", "shared/fiaon-chef-global-lage.ts", "client/src/pages/business-angebot.tsx", "client/src/components/admin/ChefGlobalAngebote.tsx", "client/src/components/admin/ChefGlobalAuftraege.tsx"])
  ok(/IA-FOLGE|istFolgeFassung|"folge"|folgevertrag|FOLGE\)-/.test(lies(f)), `Verzweigung in ${f}`);

titel("2. Garantie-Ziffer und Kästchen");
garantiePruefen(LAGE);

titel("3. Wortwand, Fristen, Vertragssprache");
const vertrag = LAGE.rumpf.split(/Anlage\b[^\n]*Widerrufsbelehrung/)[0];
ok(vertrag.length > 8000 && vertrag.length < LAGE.rumpf.length, "Vertrag und Anlage getrennt", [vertrag.length, LAGE.rumpf.length]);
const pruefe = (name: string, t: string, garantieErlaubt = false) => {
  const w = wandPruefen(t).filter((x) => !(garantieErlaubt && /garant/i.test(x.treffer)));
  ok(w.length === 0, `${name}: Hauswand`, w.map((x) => `${x.treffer} (${x.hinweis.slice(0, 40)})`));
  for (const r of GLOBAL_SCHAERFER) { const m = (t.match(new RegExp(r.muster.source, "gi")) ?? []).filter((x) => !(garantieErlaubt && /garant/i.test(x))); ok(m.length === 0, `${name}: ${r.grund.slice(0, 50)}`, m); }
  ok(!(t.match(/\b\d+\s*(Wochen|Tage|Tagen|Werktage|Werktagen|Monate|Monaten)\b/g) ?? []).length, `${name}: keine Frist mit Ziffer`);
  ok(!/\b(vermittel\w*|beschaff\w*|Zusicherung)\b/i.test(t), `${name}: kein „vermitteln/beschaffen“`, t.match(/\b(vermittel\w*|beschaff\w*|Zusicherung)\b/gi));
  ok(!/\bbis zu\b/i.test(t) && !/\b0\s?%/.test(t) && !/kostenlos|gratis|geschenk/i.test(t) && !/empfohlen/i.test(t) && !/\d+(,\d+)?\s?%/.test(t), `${name}: kein „bis zu“, „0 %“, „kostenlos“, Zinssatz`);
};
pruefe("Vertrag", vertrag, true);
pruefe("Seite", LAGE.seite.join("\n"));
pruefe("Annahme", texteAus({ ...LAGE.annahme, garantie: "", garantieTitel: "" }).join("\n"));
pruefe("Antworten", texteAus(Object.values(S.FOLGE_ANNAHME).map((v) => (typeof v === "function" ? (v as (...a: string[]) => string)("pruef@example.org", "MUSTER LLC", "12.01.2027") : v))).join("\n"));
pruefe("Portal", texteAus([S.FOLGE_PORTAL.etappen, S.FOLGE_PORTAL.titel, S.FOLGE_PORTAL.satz(PAR), S.FOLGE_PORTAL.fussnote, S.FOLGE_PORTAL.begruessung, S.FOLGE_PORTAL.begruessungWartet("12.01.2027"), S.FOLGE_PORTAL.seiteHinweis]).join("\n"), true);
pruefe("Bestätigungsmail", texteAus([S.FOLGE_BESTAETIGUNG.absaetze({ anrede: "Sehr geehrte Frau Muster", angenommen: "29.12.2026", llc: "ALPHAHAUS MEDIEN LLC", wartetBis: null }), S.FOLGE_BESTAETIGUNG.fussnote, S.FOLGE_BESTAETIGUNG.preheader]).join("\n"), true);
const ansprache = vertrag.replaceAll(LAGE.kaestchen, "").match(/\b(Ihr|Ihre|Ihren|Ihrem|Ihrer|Sie|wir|uns|unser\w*)\b(?! (gehört|tritt|ist|umfasst|hängt|bleibt|wird|unterschreib|übernimmt|endet|gilt|haben))/g) ?? [];
ok(ansprache.filter((x) => x !== "Sie").length === 0, "Vertrag spricht über die Parteien", ansprache);
const garantieStellen = LAGE.ziffern.filter((z) => /garant/i.test(texteAus([z.titel, z.absaetze.map((a) => a.text ?? [a.einleitung ?? "", ...(a.zeilen ?? [])])]).join(" "))).map((z) => z.nr);
ok(JSON.stringify(garantieStellen) === "[1,6,10]", "Garantie steht nur in Gegenstand, Ziffer 6 und Widerruf", garantieStellen);

titel("4. Kosten, bisherige Gesellschaft, Finanzierung");
const z = (nr: number) => texteAus(LAGE.ziffern.find((x) => x.nr === nr)!.absaetze.map((a) => a.text ?? [a.einleitung ?? "", ...(a.zeilen ?? [])])).join("\n");
ok(LAGE.ziffern.length === 14 && S.folgeVertragInhalt(D).length === 16, "vierzehn Ziffern, Inhalt mit Präambel und Anlage", [LAGE.ziffern.length, S.folgeVertragInhalt(D).length]);
ok(z(3).includes("zahlt der Auftraggeber 0 €") && z(3).includes(SUMME) && z(3).includes("699 €") && z(3).includes("verlängert sich nicht von selbst"), "Ziffer 3: 0 €, Gezahltes gilt fort, Jahresbetreuung freiwillig");
ok(z(4).includes("bleibt bestehen und im Register aktiv") && z(4).includes("Aufgrund der Umstände") && z(4).includes("nicht weiterverfolgt") && z(4).includes("entscheidet der Auftraggeber"), "Ziffer 4: bisherige Gesellschaft");
ok(z(5).includes("100.000 €") && z(5).includes("entscheidet das finanzierende Institut") && z(5).includes("Einen festen Tag für die Auszahlung sagt FIAON nicht zu") && z(5).includes("18.12.2026"), "Ziffer 5: Finanzierung ohne Zusage und Tag, Bürgin");
ok(z(10).includes("vierzehn Tagen") && z(10).includes("unverändert weiter"), "Ziffer 10: Widerruf stellt den alten Stand her");
ok(/Muster-Widerrufsformular/.test(LAGE.rumpf), "Anlage mit Muster-Widerrufsformular");
ok(S.folgeSeite(D).investition.betrag === "0 €", "Seite: Ihre Investition 0 €");

titel("5. Prüfsumme");
const h = N.folgeTextHash(D);
ok(/^[0-9a-f]{64}$/.test(h) && h === N.folgeTextHash(D), "stabil");
ok(h !== N.folgeTextHash({ ...D, parameter: { ...PAR, bisher: { ...PAR.bisher, garantieFristEnde: "2026-12-21" } } }), "ändert sich mit dem Text");
const vermerk = S.folgeRumpfHtml(D, { am: new Date("2026-12-29T10:00:00Z"), ip: "127.0.0.1", userAgent: "Prüfstand", hash: h, wahl: { llc: { wunsch: S.llcVollname(PAR.namen.wunsch), alternative1: S.llcVollname(PAR.namen.alternative1), alternative2: "" }, sofortBeginn: true }, unterschrift: { art: "getippt", name: "Mara Muster", png: null, am: "2026-12-29T10:00:00Z", ip: "127.0.0.1" } as any });
ok(text(vermerk).includes(LAGE.kaestchen.slice(0, 60)) && text(vermerk).includes("ALPHAHAUS MEDIEN LLC"), "Der Vermerk hält Kästchen und Namen fest");

titel("6. Die Unterschrift: der Server lehnt ab, was fehlt (ohne Datenbank)");
const zeile: any = { id: 1, angebot_ref: D.ref, status: "offen", fassung: D.fassung, kunde: KUNDE, parameter: PAR, buergin: BUERGIN, gueltig_bis: "2027-01-11", schalter: null, updated_at_txt: "x" };
const kontext: any = { ip: "203.0.113.7", userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile Safari/604.1", leitung: false };
const gut = { textHash: h, llc: PAR.namen, garantieEntfaellt: true, gelesen: true, sofortBeginn: false, unterschrift: { art: "getippt", name: "Mara Muster" } };
const ruf = async (b: any) => { const r = await N.folgeAnnehmen(zeile, b, kontext, { zuViel: () => false }); return `${r.status} ${r.body.code ?? ""}`.trim(); };
const erwartet: [string, any, string][] = [
  ["ohne Kästchen", { ...gut, garantieEntfaellt: undefined }, "400 GARANTIE"],
  ["Kästchen als Text „true“", { ...gut, garantieEntfaellt: "true" }, "400 GARANTIE"],
  ["Kästchen false", { ...gut, garantieEntfaellt: false }, "400 GARANTIE"],
  ["ohne „gelesen“", { ...gut, gelesen: false }, "400 HAEKCHEN"],
  ["ohne Name der Gesellschaft", { ...gut, llc: { wunsch: "", alternative1: "", alternative2: "" } }, "400 LLC"],
  ["alter Name", { ...gut, llc: { ...PAR.namen, wunsch: "Muster Alt" } }, "400 LLC"],
  ["fremder Name in der Unterschrift", { ...gut, unterschrift: { art: "getippt", name: "Otto Fremd" } }, "400 UNTERSCHRIFT"],
  ["alte Prüfsumme", { ...gut, textHash: "0".repeat(64) }, "409 GEAENDERT"],
];
for (const [name, b, soll] of erwartet) { const ist = await ruf(b); ok(ist === soll, `${name} → ${soll}`, ist); }

titel("7. Der Vermerk am bisherigen Angebot");
const g = S.garantieAufgehobenAus({ garantieAufgehoben: { am: "2026-12-29", durch: D.ref } });
ok(g?.durch === D.ref && S.garantieAufgehobenAus(null) === null && S.garantieAufgehobenAus({}) === null && S.garantieAufgehobenAus(JSON.stringify({ garantieAufgehoben: { am: "2026-12-29", durch: D.ref } }))?.durch === D.ref, "lesen aus Objekt und Text; ohne Vermerk null");
ok(/strpos\(COALESCE\(a\.schalter::text, ''\), 'garantieAufgehoben'\) = 0/.test(lies("server/lib/fiaon-global-angebot-kapital.ts")), "Fristlauf überspringt aufgehobene Garantien");
const R = await import("../shared/fiaon-global-angebot-kapital-ruhen");
const ruhe = { fassungC: true, ruhenErweitert: true, datenVomKunden: false, status: "angenommen", fristBeginn: "2026-10-01", fristEnde: "2026-12-20", hemmungTage: 0, garantieErfuellt: false, erstattung: false, verlauf: [] };
ok(R.kapitalRuhenLage(ruhe).sperre === null && String(R.kapitalRuhenLage({ ...ruhe, aufgehoben: S.GARANTIE_AUFGEHOBEN_TEXTE.buero(g!) }).sperre).startsWith("Garantie aufgehoben durch Folgevertrag"), "Ruhetage gesperrt, sobald aufgehoben");
const L = await import("../client/src/pages/agent/global-logik");
const block: any = { art: "kapital", ref: "FIAON-IA-CPRUEF1", fristBeginn: "2026-10-01", fristEnde: null, buergin: "", erstattungAusgeloest: false, teile: [], garantieZiel: null, garantieErfuelltAm: null, startgespraech: null };
ok(L.angebotFristText({ ...block, garantieAufgehoben: S.GARANTIE_AUFGEHOBEN_TEXTE.buero(g!) }).startsWith("Garantie aufgehoben") && !/erstattet FIAON/.test(L.angebotFristText({ ...block, art: "folge" })), "Office: keine Erstattungs-Zeile mehr");
const nicht = L.nichtZusagen({ angebot: true, art: "kapital", aufgehoben: "x" });
ok(!/zurück/i.test(nicht.saetze.join(" ")), "Office: kein „Geld zurück“-Satz mehr zum Vorlesen", nicht.saetze);
ok(typeof A.angebotTokenErzeugen === "function" && A.angebotTokenErzeugen("FIAON-IA-N0A1B2C", "2027-01-11").startsWith("FIAON-IA-N0A1B2C."), "Nummer mit N passt in den signierten Link");

console.log(fehler ? `\n${fehler} FEHLER von ${n} Prüfungen` : `\nALLES GRÜN: ${n} Prüfungen`);
process.exit(fehler ? 1 : 0);
