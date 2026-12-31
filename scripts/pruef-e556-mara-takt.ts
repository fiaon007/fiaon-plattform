// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-556 RUNDE 2 · TEIL N4b (08.12.2026): MARAS TAKT, DIE VORLAGEN-WEICHE, DER GASTGEBER DES TERMINS, „WARTET“
//
// Rein — ohne Datenbank, ohne Netz, ohne KI (DATABASE_URL zeigt ins Leere; der Server wird nur geladen, nie verbunden).
//   A1 Die neuen Vorlagen fiaon_gl_willkommen_v2 und fiaon_gl_nachfrage_v2 (Funde K9/T8): Register, Meta-Regeln, Kopf/Fuß, dieselben
//      Knöpfe wie die alten, {{2}} = Gesprächsperson, nie Justin als Gesprächsführer, kein „einfach“, für jedes Land tauglich, alle
//      Wände grün; die freigegebenen alten Wortlaute unverändert.
//   A2 Die Weiche gespraechsVorlage für alle vier Arten — führt Justin → die alte; führt das Team → die neue, sobald Meta sie
//      freigibt; sonst KEINE (nie die alte mit Justins Namen).
//   A3 Der Gastgeber eines gebuchten Termins (Fund T3): terminGastgeber / terminGp — und was das an den festen Sätzen ändert.
//   A4 Die Global-Wortwand über die neuen Vorlagen (scripts/pruef-global-leitfaden.ts --text, Flächen Unterseite, Österreich, Schweiz).
//   A5 Quelltext des Servers: gp an satzNichtFrei (T1), Gastgeber statt heutiger Einstellung (T3), Weiche für Begrüßung und
//      Nachfrage (K9/T8), „wartet“-Vermerk an der Zeile (T2), kommenderTerminFuerKontakt liefert den Gastgeber.
//   A6 Vertrag mit Teil N4a: satzNichtFrei({ …, gp }) nennt nie Justin, wenn die Gesprächsperson führt — ohne gp byte-gleich, und die
//      Absage bleibt als Absage erkennbar (waAbsageForm: „nie zweimal dieselbe Absage“).
//   Den Wächter „Lead-Kette“ (gelb statt rot) prüft scripts/pruef-lead-takt.ts, Abschnitt A14.
//   E-556 RUNDE 3 (09.12.2026, Gegenprüfung 2):
//   A5 dazu: Auftrag und Wand mit der Person des Termins (T2-4/K2-13); „wartet“ nur, solange Meta die neue Vorlage prüft (T2-5).
//   A6 dazu: die Übergabe-Fassung nennt mit gp „Justin Schwarzott“ (K2-11), englisch „not available“ (K2-12).
//   A7 v2MetaUrteil (T2-5, rein): in Prüfung / noch nicht eingereicht = „wartet“; abgelehnt, pausiert, jeder andere Stand = kein
//      Vermerk (der Wächter meldet rot, mit Mail); Metas Liste nicht lesbar = „unbekannt“ (die Zeile bleibt, wie sie ist).
//
//   sh ~/Desktop/FIAON/10_Nacharbeit/werkzeuge/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-e556-mara-takt.ts
// Verschickt nichts. Repo öffentlich: nur erfundene Menschen („Erika Beispiel“, „Herr Muster“), Konten-Nummern erfunden.
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

if (!process.env.DATABASE_URL) process.env.DATABASE_URL = "postgresql://pruef@127.0.0.1:9/keine";
for (const k of ["BREVO_API_KEY", "MAKE_WEBHOOK_URL", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "TWILIO_AUTH_TOKEN", "WHATSAPP_TOKEN", "META_APP_SECRET", "META_SYSTEM_TOKEN", "DATABASE_URL_EXTERN", "GMAIL_SERVICE_ACCOUNT_JSON"]) {
  if (process.env[k]) { console.error(`ABBRUCH: ${k} ist gesetzt — dieser Prüfstand läuft nur ohne Schlüssel.`); process.exit(3); }
}
if (String(process.env.CRONS ?? "").toLowerCase() !== "aus") { console.error("ABBRUCH: bitte mit CRONS=aus starten."); process.exit(3); }

let geprueft = 0, fehler = 0;
const ok = (b: unknown, t: string) => { geprueft++; if (!b) { fehler++; console.log(`  ✗ ${t}`); } };
const gleich = (ist: unknown, soll: unknown, t: string) => ok(ist === soll, `${t} — ist: ${JSON.stringify(ist)}, soll: ${JSON.stringify(soll)}`);
const abschnitt = (t: string) => console.log(`\n── ${t}`);
const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lies = (p: string) => readFileSync(path.join(WURZEL, p), "utf8");
/** Nur der Code — Zeilen, die mit „//“ beginnen, zählen nicht (Kommentare nennen alte Sätze als Vorher → nachher). */
const nurCode = (s: string) => s.split("\n").filter((z) => !z.trim().startsWith("//") && !z.trim().startsWith("*")).join("\n");

const LT = await import("../shared/fiaon-lead-texte");
const MB = await import("../shared/fiaon-mara-business");
const W = await import("../shared/fiaon-mara-wa-termin");
const MBS = await import("../server/lib/fiaon-mara-business");
const { sendePruefung } = await import("../server/lib/fiaon-whatsapp");
const { wandPruefen } = await import("../shared/fiaon-wortverbote");
const { worthygiene, WHATSAPP_ERLAUBT } = await import("../shared/fiaon-lead-strecke");

const GP = { name: "Erika Beispiel" };
const OHNE = { name: null };
const D = "Donnerstag, 12.11., 14:00 Uhr";
const LAENDER = ["DE", "CH", "AT", "ANDERES", null] as const;

// ═══ A1 ════════════════════════════════════════════════════════════════════
abschnitt("A1 Die neuen Vorlagen fiaon_gl_willkommen_v2 und fiaon_gl_nachfrage_v2 (K9/T8)");
const PAARE = [["fiaon_gl_willkommen", "fiaon_gl_willkommen_v2"], ["fiaon_gl_nachfrage", "fiaon_gl_nachfrage_v2"]] as const;
const neueTexte: string[] = [];
for (const [alt, neu] of PAARE) {
  const va = LT.WA_VORLAGEN.find((x) => x.name === alt);
  const vn = LT.WA_VORLAGEN.find((x) => x.name === neu);
  ok(!!va && !!vn, `${neu}: steht neben ${alt} im Register (der Lauf wa_vorlagen_einreichen reicht sie von selbst ein)`);
  if (!va || !vn) continue;
  gleich(vn.kopf, MB.MB_KOPF, `${neu}: Kopf = MB_KOPF`);
  gleich(vn.fuss, MB.MB_FUSS, `${neu}: Fuß = MB_FUSS (zugleich der dauerhafte KI-Hinweis)`);
  gleich(vn.kategorie, va.kategorie, `${neu}: Kategorie wie ${alt} (${va.kategorie})`);
  gleich(JSON.stringify(vn.knoepfe), JSON.stringify(va.knoepfe), `${neu}: dieselben Knöpfe wie ${alt} (dieselben Aktionen im Server)`);
  ok(vn.knoepfe.every((k) => k.typ !== "QUICK_REPLY" || !!MB.knopfAktion(k.text) || k.text === "Keine Nachrichten mehr"), `${neu}: jeder Knopf hat eine Aktion`);
  ok(!vn.nachfolgerVon && !vn.varianteVon && !vn.kopfBild && !LT.WA_VORLAGEN.some((x) => x.varianteVon === neu), `${neu}: kein nachfolgerVon (andere Platzhalter), keine Bildfassung`);
  gleich(LT.vorlageFassungen(alt).join(","), alt, `${alt}: geht weiter unter eigenem Namen — waSenden ersetzt sie nie still durch ${neu}`);
  ok(!LT.vorlageNutzbar(neu, new Set([alt])) && LT.vorlageNutzbar(neu, new Set([neu])), `${neu}: nutzbar erst mit eigener Freigabe bei Meta`);
  gleich((vn.text.match(/\{\{\d\}\}/g) ?? []).join(","), "{{1}},{{2}}", `${neu}: {{1}} Anrede, {{2}} Gesprächsperson`);
  ok(/Ihr Erstgespräch führt \{\{2\}\} aus unserem Team\./.test(vn.text), `${neu}: „Ihr Erstgespräch führt {{2}} aus unserem Team.“ (Bauplan N4b.3)`);
  ok(!/Herrn? Schwarzott|Schwarzott\s+(?:führt|legt|ruft|hat)|(?:Gespräch|Termin|Telefonat)\s+(?:mit|bei)\s+(?:Herrn\s+|Justin\s+)?Schwarzott/.test(vn.text),
    `${neu}: nennt Justin nie als den, der das Gespräch führt (vorher „legt Herr Schwarzott … fest“ / „Gespräch mit Herrn Schwarzott“)`);
  ok(/(?:digitale Assistentin|aus dem Büro) von Justin Schwarzott/.test(vn.text), `${neu}: Mara spricht als Justins digitale Assistentin bzw. aus seinem Büro (wie die alte)`);
  ok(!/\beinfach\b/i.test(vn.text), `${neu}: kein „einfach“ (Global-Wortwand 14-66)`);
  ok(!/finanz|kapital|kont[oe]n?\b|karte|kredit|bank|darlehen|€|\$|\bbis zu\b|unternehmensberat|beratung|kostenlos|unverbindlich|express|paket|festpreis/i.test(vn.text),
    `${neu}: tauglich für jedes Land — kein Finanz-, Kapital-, Konto-, Karten-, Kreditwort, kein Betrag, nichts von der Wortwand E-510`);
  ok(!/Finanzmarkt/.test(vn.text) && /Finanzmarkt/.test(LT.WA_VORLAGEN.find((x) => x.name === "fiaon_gl_willkommen")!.text), `${neu}: ohne den Finanzmarkt-Satz der alten Begrüßung (Österreich: nie „Finanz…“)`);
  ok(!/^\s*\{\{/.test(vn.text) && !/\}\}\s*[.!?]?\s*$/.test(vn.text), `${neu}: keine Variable am Anfang oder Ende (Meta)`);
  ok(vn.text.length <= 1024 && vn.knoepfe.every((k) => k.text.length <= 25) && (vn.kopf ?? "").length <= 60 && (vn.fuss ?? "").length <= 60, `${neu}: Text ≤ 1.024, Knöpfe ≤ 25, Kopf und Fuß ≤ 60 Zeichen`);
  gleich(vn.beispiele.join(" | "), "Herr Muster | Erika Beispiel", `${neu}: ein Beispiel je Variable, nur erfundene Menschen`);
  ok(!/\b(du|dich|dir|dein\w*)\b/i.test(vn.text), `${neu}: gesiezt`);
  // Alle Wände mit den Werten, die der Server einsetzt (mit Namen, ohne brauchbaren Namen) und mit dem Platzhalter des Einreichens.
  const fuellen = (werte: readonly string[]) => werte.reduce((t, w, i) => t.replace(`{{${i + 1}}}`, w), vn.text);
  for (const [werte, gp] of [[vn.beispiele, GP], [["Herr Muster", MBS.vorlagePersonFuehrt(OHNE)], OHNE], [["Maria Muster", "Maria Muster"], GP]] as const) {
    const text = fuellen(werte);
    neueTexte.push(text);
    const funde: string[] = [...sendePruefung(text), ...MB.businessWand(text, { ersteAntwort: false })];
    for (const land of LAENDER) funde.push(...MB.businessWand(text, { ersteAntwort: false, gp, land }).map((f) => `${land ?? "unbekannt"}: ${f}`));
    funde.push(...wandPruefen(text).filter((w) => w.art === "verboten" || w.art === "zusage").map((w) => `${w.art}: ${w.treffer}`));
    funde.push(...worthygiene(text, WHATSAPP_ERLAUBT).map((w) => `Strecke: ${w}`));
    ok(funde.length === 0, `${neu} mit „${werte[1]}“: Hauswand, Business-Wand (jedes Land, mit Gesprächsperson), Wortwand, Strecken-Wörter grün (${funde.join(" · ")})`);
  }
  // Die Vorstellung (KI-Verordnung Art. 50) — wie die alte Begrüßung.
  if (alt === "fiaon_gl_willkommen") ok(/Ich bin Mara, die digitale Assistentin von Justin Schwarzott\./.test(vn.text), `${neu}: stellt Mara als digitale Assistentin vor (KI-VO Art. 50)`);
}
// Die freigegebenen Wortlaute bleiben, wie Meta sie freigab (sonst frischte „Einreichen“ sie auf — sie stünden wieder in Prüfung).
{
  const hash = (n: string) => { const v = LT.WA_VORLAGEN.find((x) => x.name === n)!; return createHash("sha256").update(`${v.kopf ?? ""}|${v.text}|${v.fuss ?? ""}`).digest("hex").slice(0, 16); };
  const FREIGEGEBEN: Record<string, string> = {
    fiaon_gl_willkommen: "47225553f0eb088c", fiaon_gl_termin: "0d56760d4dfe20a9", fiaon_gl_erinnerung: "6eb4a13efd981f9f",
    fiaon_gl_nicht_erreicht: "bbc9bfc56416d243", fiaon_gl_nachfrage: "adfd90cafc1aedf5", fiaon_gl_antwort: "1d5d5e2a0d431b74",
  };
  for (const [n, h] of Object.entries(FREIGEGEBEN)) gleich(hash(n), h, `${n}: Wortlaut wie bei Meta freigegeben (nie umtexten)`);
  const gl = LT.WA_VORLAGEN.filter((v) => /^fiaon_gl_/.test(v.name)).map((v) => v.name);
  gleich(new Set(gl).size, gl.length, "jeder Business-Name nur einmal im Register");
  ok(["fiaon_gl_willkommen_v2", "fiaon_gl_nachfrage_v2", "fiaon_gl_termin_v2", "fiaon_gl_erinnerung_v2"].every((n) => gl.includes(n)), "alle vier neuen Fassungen stehen im Register");
}

// ═══ A2 ════════════════════════════════════════════════════════════════════
abschnitt("A2 Die Weiche gespraechsVorlage (alle vier Arten)");
{
  const alle = () => true;
  const nur = (...n: string[]) => (x: string) => n.includes(x);
  const w = (art: "termin" | "erinnerung" | "willkommen" | "nachfrage", gp: any, nutzbar: (n: string) => boolean, zeit?: string) =>
    JSON.stringify(MBS.gespraechsVorlage(art, { gp, anrede: "Herr Muster", ...(zeit ? { zeit } : {}), nutzbar }));
  for (const art of ["willkommen", "nachfrage"] as const) {
    const v1 = `fiaon_gl_${art}`, v2 = `fiaon_gl_${art}_v2`;
    gleich(w(art, null, alle), JSON.stringify({ vorlage: v1, werte: ["Herr Muster"] }), `${art}: führt Justin → ${v1} wie bisher ({{1}} Anrede)`);
    gleich(w(art, GP, alle), JSON.stringify({ vorlage: v2, werte: ["Herr Muster", "Erika Beispiel"] }), `${art}: führt das Team → ${v2} mit der Person als {{2}}`);
    gleich(w(art, OHNE, alle), JSON.stringify({ vorlage: v2, werte: ["Herr Muster", "jemand"] }), `${art}: ohne brauchbaren Namen → „jemand“ („Ihr Erstgespräch führt jemand aus unserem Team.“)`);
    gleich(w(art, GP, nur(v1)), "null", `${art}: Team-Modus, ${v2} noch nicht frei → KEINE Vorlage (nie die alte mit Justins Namen)`);
    gleich(w(art, OHNE, nur(v1)), "null", `${art}: Team ohne Namen, ${v2} nicht frei → keine`);
    gleich(w(art, null, nur(v2)), "null", `${art}: führt Justin, ${v1} nicht frei → keine (die neue ist nie für Justin)`);
  }
  // Termin und Erinnerung wie in Runde 1 (Rückschritt-Probe).
  gleich(w("termin", null, alle, D), JSON.stringify({ vorlage: "fiaon_gl_termin", werte: ["Herr Muster", D] }), "termin: führt Justin → fiaon_gl_termin wie bisher");
  gleich(w("termin", GP, alle, D), JSON.stringify({ vorlage: "fiaon_gl_termin_v2", werte: ["Herr Muster", "Erika Beispiel", D] }), "termin: Team → _v2 ({{2}} Person, {{3}} Zeit)");
  gleich(w("erinnerung", OHNE, alle, D), JSON.stringify({ vorlage: "fiaon_gl_erinnerung_v2", werte: ["Herr Muster", "unserem Team", D] }), "erinnerung: ohne Namen „unserem Team“ („Ihr Erstgespräch mit unserem Team“)");
  gleich(w("termin", GP, alle), "null", "termin ohne Zeit → keine Vorlage (Meta lehnte einen leeren Platzhalter ab)");
  gleich(MBS.vorlagePersonFuehrt(GP), "Erika Beispiel", "{{2}} der neuen Begrüßung/Nachfrage: der volle Name");
  gleich(MBS.vorlagePersonFuehrt(OHNE), "jemand", "{{2}} ohne brauchbaren Namen: „jemand“ (nie Justin, nie „Herr/Frau“ geraten)");
  // Gefüllt lesen sie sich als ganzer Satz.
  const willkV2 = LT.WA_VORLAGEN.find((x) => x.name === "fiaon_gl_willkommen_v2")?.text ?? "";
  ok(willkV2.replace("{{1}}", "Herr Muster").replace("{{2}}", MBS.vorlagePersonFuehrt(OHNE)).includes("Ihr Erstgespräch führt jemand aus unserem Team."), "ohne Namen: „Ihr Erstgespräch führt jemand aus unserem Team.“");
  // Der Stand an der Zeile, solange die neue Begrüßung wartet.
  ok(/^wartet: fiaon_gl_willkommen_v2 noch nicht von Meta freigegeben/.test(MBS.BEGRUESSUNG_WARTET_V2) && MBS.BEGRUESSUNG_WARTET_V2.replace(/^wartet:\s*/, "").length <= 100 && !/[()]/.test(MBS.BEGRUESSUNG_WARTET_V2),
    "Stand der wartenden Begrüßung: Muster „wartet: …“ (wie bei der Bremse), ohne Klammern und kurz genug, dass die Wächter-Zeile ihn ganz zeigt (100 Zeichen)");
}

// ═══ A3 ════════════════════════════════════════════════════════════════════
abschnitt("A3 Der Gastgeber eines gebuchten Termins (T3) — terminGastgeber und terminGp");
{
  const G = 4711, TEAM = 4712; // erfundene Konto-Nummern (Gründer, Teammitglied)
  gleich(MBS.terminGastgeber({ quelle: "gruender", agentId: TEAM, agentName: "Erika Beispiel" }, G), null, "über /justin gebucht (Quelle „gruender“) → Justin (null)");
  gleich(MBS.terminGastgeber({ quelle: "gruender", agentId: null, agentName: null }, null), null, "… auch ohne Gastgeber und ohne lesbares Gründer-Konto");
  gleich(MBS.terminGastgeber({ quelle: "global", agentId: G, agentName: "Justin Schwarzott" }, G), null, "Gastgeber = Konto des Gründers → Justin (null) — seine Sätze, byte-gleich");
  gleich(JSON.stringify(MBS.terminGastgeber({ quelle: "global", agentId: TEAM, agentName: "Erika Beispiel" }, G)), JSON.stringify(GP), "Gastgeber aus dem Team → sein voller Name");
  gleich(JSON.stringify(MBS.terminGastgeber({ quelle: "global", agentId: TEAM, agentName: "erika@beispiel.example" }, G)), JSON.stringify(OHNE), "Name sieht nach Adresse aus → ohne Namen („wir“)");
  gleich(JSON.stringify(MBS.terminGastgeber({ quelle: "global", agentId: TEAM, agentName: null }, G)), JSON.stringify(OHNE), "Gastgeber ohne Namen → ohne Namen („wir“), nie Justin");
  gleich(MBS.terminGastgeber({ quelle: "global", agentId: null, agentName: null }, G), undefined, "kein Gastgeber → unbekannt (dann gilt die heutige Einstellung)");
  gleich(MBS.terminGastgeber({ quelle: "global", agentId: TEAM, agentName: "Erika Beispiel" }, null), undefined, "Gründer-Konto nicht lesbar → unbekannt (heutige Einstellung, wie vor Runde 2)");
  gleich(JSON.stringify(MBS.terminGp(null, GP)), JSON.stringify(GP), "ohne Termin → die heutige Einstellung");
  gleich(JSON.stringify(MBS.terminGp({ wer: undefined }, GP)), JSON.stringify(GP), "Gastgeber unbekannt → die heutige Einstellung");
  gleich(MBS.terminGp({ wer: null }, GP), null, "Termin in Justins Kalender, heute führt das Team → Justin (null)");
  gleich(JSON.stringify(MBS.terminGp({ wer: GP }, null)), JSON.stringify(GP), "Termin bei Erika Beispiel, heute führt Justin → Erika Beispiel");
  // Was das an den festen Sätzen ändert (die Sätze selbst baut Teil N4a — hier nur, dass der richtige Gastgeber ankommt).
  const beiJustin = MBS.terminGp({ wer: null }, GP);
  gleich(MB.satzGebucht(D, false, beiJustin), `Ist eingetragen: Ihr Gespräch mit Herrn Schwarzott ${D}. Er ruft Sie zur vereinbarten Zeit an, vorbereiten müssen Sie nichts.`,
    "Termin aus Justins Kalender (heute führt das Team): die Bestätigung nennt Justin — byte-gleich wie vor E-556 (vorher: das Teammitglied)");
  gleich(MB.satzErinnerung(D, false, beiJustin), `Eine kurze Erinnerung: Ihr Gespräch mit Herrn Schwarzott ist morgen, ${D}. Passt Ihnen die Zeit weiterhin?`, "… ebenso die Erinnerung am Vortag");
  gleich(MBS.gespraechsVorlage("erinnerung", { gp: beiJustin, anrede: "Herr Muster", zeit: D, nutzbar: () => true })?.vorlage, "fiaon_gl_erinnerung", "… und die Vorlage: die freigegebene alte (nicht die _v2 mit dem Teammitglied)");
  const beiErika = MBS.terminGp({ wer: GP }, null);
  ok(MB.satzPasst(D, false, beiErika).includes("Erika Beispiel") && !/Schwarzott/.test(MB.satzPasst(D, false, beiErika)), "Termin bei Erika Beispiel (heute führt Justin): „dann ruft Erika Beispiel Sie … an“");
  gleich(MBS.gespraechsVorlage("termin", { gp: beiErika, anrede: "Herr Muster", zeit: D, nutzbar: () => true })?.vorlage, "fiaon_gl_termin_v2", "… und die Terminnachricht: die _v2 mit ihr");
}

// ═══ A4 ════════════════════════════════════════════════════════════════════
abschnitt("A4 Die Global-Wortwand über die neuen Vorlagen (scripts/pruef-global-leitfaden.ts --text)");
{
  // Eine Zeile = ein Text; je Fläche ein Lauf (Österreich und Schweiz haben eigene ORT-Regeln). Hart = SPERRE oder ORT.
  const zeilen = [...new Set(neueTexte.flatMap((t) => t.split("\n").map((z) => z.trim()).filter(Boolean)))];
  ok(zeilen.length >= 8, `Zeilen für die Wortwand: ${zeilen.length}`);
  for (const flaeche of ["unterseite", "oesterreich", "schweiz"]) {
    const ordner = mkdtempSync(path.join(tmpdir(), "e556-n4b-"));
    const datei = path.join(ordner, `${flaeche}.txt`);
    let funde = "";
    try {
      writeFileSync(datei, `${zeilen.join("\n")}\n`);
      execFileSync(path.join(WURZEL, "node_modules/.bin/tsx"), [path.join(WURZEL, "scripts/pruef-global-leitfaden.ts"), "--text", datei, "--sprache", "de", "--knapp", "--flaeche", flaeche],
        { cwd: WURZEL, encoding: "utf8", stdio: "pipe", timeout: 240_000 });
    } catch (e: any) {
      const aus = `${e?.stdout ?? ""}${e?.stderr ?? ""}`;
      const harte = aus.split("\n").filter((z: string) => /^(?:SPERRE|ORT) · |GEGENPROBE|LÄDT NICHT/.test(z));
      funde = (harte.length ? harte : [aus.trim().slice(0, 300) || String(e?.message ?? e)]).slice(0, 8).join(" | ");
    } finally {
      rmSync(ordner, { recursive: true, force: true });
    }
    ok(!funde, `Global-Wortwand (Fläche ${flaeche}): kein Treffer SPERRE oder ORT${funde ? ` — ${funde}` : ""}`);
  }
}

// ═══ A5 ════════════════════════════════════════════════════════════════════
abschnitt("A5 Quelltext: Gastgeber, Weiche, „wartet“, gp an die Absage");
{
  const weg = lies("server/lib/fiaon-lead-weg.ts");
  const ktf = weg.split("export async function kommenderTerminFuerKontakt(")[1]?.split("\n}\n")[0] ?? "";
  ok(/t\.agent_id/.test(ktf) && /LEFT JOIN fiaon_agents ag ON ag\.id = t\.agent_id/.test(ktf) && /agentId: /.test(ktf) && /agentName: /.test(ktf),
    "kommenderTerminFuerKontakt liefert den Gastgeber (agent_id + Name, LEFT JOIN — ein Termin ohne Konto bleibt ein Termin)");
  ok(/\.catch\(\(\) => \[\]\)/.test(ktf) && /t\.quelle IN \('global', 'gruender'\) AND t\.status = 'gebucht' AND t\.beginn > NOW\(\)/.test(ktf), "… sonst unverändert (dieselben Termine, wirft nie)");

  const q = lies("server/lib/fiaon-mara-business.ts");
  const kg = q.split("async function kommendesGespraech(")[1]?.split("\n}\n")[0] ?? "";
  ok(/terminGastgeber\(\{ quelle: t\.quelle, agentId: t\.agentId, agentName: t\.agentName \}/.test(kg) && /await gruenderKonto\(\)/.test(kg) && /return \{ id: t\.terminId, text: zeitText\(tag, zeit\), beginn: b, wer \}/.test(kg),
    "kommendesGespraech: der Termin trägt seinen Gastgeber (wer)");
  ok(/gruenderAgentId\(\)/.test(q.split("async function gruenderKonto(")[1]?.split("\n}\n")[0] ?? ""), "das Gründer-Konto aus derselben Quelle wie „Gespräche führt“ (gruenderAgentId)");

  const antw = q.split("export async function maraBusinessAntwortet(")[1]?.split("\n// ═══")[0] ?? "";
  const passt = antw.match(/satzPasst\([^;]*?\)\)?[,;]/g) ?? [];
  ok((antw.match(/satzPasst\(/g) ?? []).length === 3 && /satzPasst\(termin\.text, k\.englisch, terminGp\(termin, gp\)\)/.test(antw)
    && /satzPasst\(termin\?\.text \?\? null, k\.englisch, terminGp\(termin, gp\)\)/.test(antw) && /satzPasst\(steht\.text, k\.englisch, terminGp\(steht, gp\)\)/.test(antw),
    `Antwort (T3): jeder „passt“-Satz zu einem Termin nimmt dessen Gastgeber (terminGp) — ${passt.length} Stellen`);
  ok(/satzGebucht\(b\.text, k\.englisch, gp\)/.test(antw), "Antwort: nach Maras eigener Buchung das heutige gp (die Buchung landet im Kalender der heutigen Gesprächsperson)");
  ok(/satzNichtFrei\(\{ wunsch: wunschText\(w\), alternativen: [^}]*, art, gp \}\)/.test(antw), "Antwort (T1): satzNichtFrei bekommt gp (die freien Zeiten sind die der heutigen Gesprächsperson)");
  ok((antw.match(/await mbGespraechspersonLesen\(\)/g) ?? []).length === 1, "Antwort: die heutige Einstellung EINMAL je Bearbeitung");
  // E-556 Runde 3 (T2-4/K2-13): Rest von T3 — steht ein Termin, bekommen auch der Auftrag an die KI und die Wand dessen Gastgeber.
  // Vorher die heutige Einstellung: „Sein Erstgespräch mit <heutige Person> steht“ auch bei einem Termin in Justins Kalender, und die
  // Wand hielt den richtigen Satz („Gespräch mit Herrn Schwarzott“) an.
  ok(/const gpFall = terminGp\(termin, gp\);/.test(antw) && /gespraechsperson: gpFall, land,/.test(antw) && /businessWand\(text, \{ ersteAntwort, gp: gpFall, land, englisch: k\.englisch \}\)/.test(antw)
    && !/gespraechsperson: gp, land/.test(antw) && !/businessWand\(text, \{ ersteAntwort, gp, land \}\)/.test(antw),
    "Antwort (T2-4): Auftrag und Wand bekommen terminGp(termin, gp) — den Gastgeber des Termins, ohne Termin die heutige Einstellung");
  {
    // Was das ändert (rein): Termin in Justins Kalender, heute führt das Team — und umgekehrt.
    const auftragFuer = (gpFall: any) => MB.businessAuftrag({ anrede: "Herr Muster", firma: "Muster GmbH", antworten: [], weg: "telefon", termin: D, freieZeiten: [], link: null,
      ersteAntwort: false, englisch: false, erzaehlt: [], anweisung: null, gespraechsperson: gpFall, land: "DE" });
    const aJ = auftragFuer(MBS.terminGp({ wer: null }, GP));
    ok(aJ.includes(`Sein Gespräch mit Herrn Schwarzott steht: ${D}.`) && !/Erika Beispiel/.test(aJ) && aJ.includes("Gewählter Weg: Telefonat mit Justin Schwarzott"),
      "T2-4: Termin in Justins Kalender (heute führt das Team) → der Auftrag spricht von Justin, wie Maras feste Sätze zu diesem Termin");
    ok(MB.businessWand(MB.satzGebucht(D, false, MBS.terminGp({ wer: null }, GP)), { ersteAntwort: false, gp: MBS.terminGp({ wer: null }, GP), land: "DE" }).length === 0
      && MB.businessWand(MB.satzGebucht(D, false, null), { ersteAntwort: false, gp: GP, land: "DE" }).length > 0,
      "T2-4: die Wand mit der Person des Termins lässt „Ihr Gespräch mit Herrn Schwarzott …“ durch (mit der heutigen Einstellung schlug sie an)");
    const aE = auftragFuer(MBS.terminGp({ wer: GP }, null));
    ok(aE.includes(`Sein Erstgespräch mit Erika Beispiel steht: ${D}.`) && aE.includes("Gewählter Weg: Telefonat mit Erika Beispiel") && !/Gespräch mit Herrn Schwarzott steht/.test(aE),
      "T2-4: Termin bei Erika Beispiel (heute führt Justin) → der Auftrag nennt sie");
  }

  const takt = q.split("export async function waGlobalTakt(")[1]?.split("\nlet letzterPuls")[0] ?? "";
  const taktCode = nurCode(takt);
  ok((takt.match(/await mbGespraechspersonLesen\(\)/g) ?? []).length === 1 && /let gpLauf: MbGp \| undefined;/.test(takt)
    && /const gpHeute = async \(\): Promise<MbGp> => \(gpLauf !== undefined \? gpLauf : \(gpLauf = await mbGespraechspersonLesen\(\)\)\);/.test(takt),
    "Takt: die heutige Einstellung EINMAL je Lauf, erst gelesen, wenn sie gebraucht wird");
  ok(/const termin = await kommendesGespraech\(k, lauf\)\.catch\(\(\) => null\);[\s\S]{0,700}const gp = terminGp\(termin, await gpHeute\(\)\);/.test(takt),
    "Takt (T3): je Zeile gp = Gastgeber des Termins, ohne Termin die heutige Einstellung");
  // Die Begrüßung.
  const iFenster = takt.indexOf('if (!fenster || rest <= 0 || a.status === "termin") continue;');
  const iJustin = takt.indexOf("if (!gpB && !nutzbar(VORLAGE.willkommen)) continue;");
  const iAuslass = takt.indexOf('await waAuslassGrund(ziel.nummer, "begruessung", lauf)');
  const iWartet = takt.indexOf("if (gpB && !nutzbar(VORLAGE_V2.willkommen)) {");
  const iKontakt = takt.indexOf("const k = await businessKontakt(ziel.nummer, null, lauf);");
  const iWeiche = takt.indexOf(': gespraechsVorlage("willkommen", { gp: gpB, anrede: k.anrede || "und willkommen", nutzbar });');
  ok(iFenster > 0 && iJustin > iFenster && iAuslass > iJustin && iWartet > iAuslass && iKontakt > iWartet && iWeiche > iKontakt,
    "Begrüßung: Fenster/Deckel → führt Justin und alt nicht frei: nichts → Auslass-Prüfung → Team und neu nicht frei: „wartet“ → Kontakt → Weiche (die teuren Schritte erst, wenn gesendet werden kann)");
  const wartetBlock = takt.slice(iWartet, iKontakt);
  ok(/willkommen_status = \$\{BEGRUESSUNG_WARTET_V2\}/.test(wartetBlock) && /willkommen_am IS NULL/.test(wartetBlock) && /\.catch\(/.test(wartetBlock) && /continue;/.test(wartetBlock),
    "Begrüßung im Team-Modus ohne Freigabe (T2): Stand „wartet: …“ nur an Zeilen ohne Begrüßung, nie geworfen, keine Vorlage");
  // E-556 Runde 3 (T2-5): „wartet“ nur, solange Meta die neue Vorlage prüft oder sie noch nicht eingereicht ist — hat Meta abgelehnt oder
  // pausiert, fällt der Vermerk weg (der Wächter meldet rot, mit Mail an Justin). Vorher: jeder Fall „nicht nutzbar“ = wartet = dauerhaft gelb.
  const wartetCode = nurCode(wartetBlock);
  ok(/const urteil = await v2Urteil\(VORLAGE_V2\.willkommen\);\s*if \(urteil === "wartet"\) \{\s*await lauf`UPDATE fiaon_wa_global SET willkommen_status = \$\{BEGRUESSUNG_WARTET_V2\}/.test(wartetCode),
    "Begrüßung (T2-5): der Vermerk „wartet“ nur nach Metas Stand (v2MetaUrteil = „wartet“)");
  ok(/\} else if \(urteil === "abgelehnt"\) \{\s*await lauf`UPDATE fiaon_wa_global SET willkommen_status = NULL, updated_at = NOW\(\)\s*WHERE nummer = \$\{ziel\.nummer\} AND willkommen_am IS NULL AND willkommen_status = \$\{BEGRUESSUNG_WARTET_V2\}`\s*\.catch\(/.test(wartetCode),
    "Begrüßung (T2-5): abgelehnt/pausiert → ein gesetzter Vermerk fällt weg (nur genau dieser Stand, nur ohne Begrüßung, nie geworfen)");
  ok(/\}\s*continue;\s*\}\s*$/.test(wartetCode.trimEnd()) && !/vorlageSenden\(/.test(wartetCode), "Begrüßung (T2-5): in jedem Fall keine Vorlage (auch „unbekannt“ — die Zeile bleibt, wie sie ist)");
  ok(/vorlageSenden\(ziel\.nummer, wv\.vorlage, wv\.werte, mitKnopf \? k\.code \?\? undefined : undefined\)/.test(taktCode) && !/vorlageSenden\([^)]*VORLAGE\.(?:willkommen|nachfrage|termin|erinnerung)\b/.test(taktCode),
    "Begrüßung, Nachfrage, Termin, Erinnerung: keine alte Vorlage an der Weiche vorbei");
  ok(/gespraechsVorlage\("nachfrage", \{ gp, anrede: k\.anrede \|\| "und willkommen", nutzbar \}\)/.test(takt) && /vorlageSenden\(nummer, nv\.vorlage, nv\.werte, nv\.knopf\)/.test(takt)
    && /const nv = fenster && imGespraech && !termin && !offen && !z\.nachfrage_am && !z\.spaeter_am/.test(takt),
    "Nachfrage (K9/T8): über die Weiche, Bedingungen wie bisher — ohne Freigabe im Team-Modus keine (und kein nachfrage_am, sie kann noch kommen)");
  // Die Terminnachricht wartet (T2).
  const iTv = takt.indexOf('const tv = offen || !fenster ? null : gespraechsVorlage("termin", { gp,');
  const iSonst = takt.indexOf("} else if (fenster && tv) {");
  const iTw = takt.indexOf("} else if (fenster && gp) {");
  const twBlock = takt.slice(iTw, takt.indexOf("// 3. Erinnerung am Vortag"));
  ok(iTv > 0 && iSonst > iTv && iTw > iSonst && /termin_wartet_id = \$\{termin\.id\}::int/.test(twBlock) && /\.catch\(/.test(twBlock),
    "Terminnachricht im Team-Modus ohne Freigabe (T2): der Termin wird als „wartet“ vermerkt (termin_wartet_id), nie geworfen");
  // E-556 Runde 3 (T2-5): auch hier nur nach Metas Stand; abgelehnt/pausiert → der Vermerk zu GENAU diesem Termin fällt weg.
  const twCode = nurCode(twBlock);
  ok(/const urteil = await v2Urteil\(VORLAGE_V2\.termin\);\s*if \(urteil === "wartet"\) \{\s*await lauf`UPDATE fiaon_wa_global SET termin_wartet_id = \$\{termin\.id\}::int, updated_at = NOW\(\)/.test(twCode)
    && /\} else if \(urteil === "abgelehnt"\) \{\s*await lauf`UPDATE fiaon_wa_global SET termin_wartet_id = NULL, updated_at = NOW\(\)\s*WHERE nummer = \$\{nummer\} AND termin_wartet_id = \$\{termin\.id\}::int`\s*\.catch\(/.test(twCode),
    "Terminnachricht (T2-5): „wartet“ nur nach Metas Stand; abgelehnt/pausiert → der Vermerk zu diesem Termin fällt weg (nie geworfen)");
  ok((takt.match(/await metaVorlagenLesen\(\)/g) ?? []).length === 1 && /let metaStand: \{ name: string; status: string \}\[\] \| null \| undefined;/.test(takt)
    && /const v2Urteil = async \(name: string\) => v2MetaUrteil\(metaStand !== undefined \? metaStand : \(metaStand = await metaVorlagenLesen\(\)\), name\);/.test(takt)
    && (taktCode.match(/await v2Urteil\(/g) ?? []).length === 2,
    "Takt (T2-5): Metas Stand EINMAL je Lauf, erst gelesen, wenn eine Meldung wartet — nur an den zwei „wartet“-Stellen (Begrüßung, Terminnachricht)");
  const lesen = q.split("async function metaVorlagenLesen(")[1]?.split("\n}\n")[0] ?? "";
  ok(/try \{[\s\S]*await vorlagenStand\(\)[\s\S]*\} catch \(e\) \{[\s\S]*return null;/.test(lesen), "metaVorlagenLesen: Metas Liste über vorlagenStand(), wirft nie — nicht lesbar = null („unbekannt“)");
  const statements = taktCode.split(";");
  ok(!statements.some((s) => /termin_gemeldet_id =/.test(s) && /termin_wartet_id/.test(s)) && !statements.some((s) => /willkommen_am = NOW\(\)/.test(s) && /termin_wartet_id/.test(s)),
    "die Verbuchungen (termin_gemeldet_id, willkommen_am) kennen die neue Spalte nicht — fehlt sie, schickt der Takt nie doppelt");
  ok(/ALTER TABLE fiaon_wa_global ADD COLUMN IF NOT EXISTS termin_wartet_id INTEGER`\s*\.catch\(/.test(q), "mbSchema: Spalte termin_wartet_id wie optin_text (scheitert sie, läuft alles andere weiter)");
  ok(/frischerLead: vorlage === VORLAGE\.willkommen \|\| vorlage === VORLAGE_V2\.willkommen/.test(q), "die neue Begrüßung gilt für die Bremse genauso als erster Kontakt (frischerLead)");
  ok(/VORLAGE_V2\.willkommen, VORLAGE_V2\.nachfrage, VORLAGE_V2\.termin, VORLAGE_V2\.erinnerung\]/.test(q), "Steuerpult (Lead-Motor, Karte „Mara Business“): zeigt auch die neue Begrüßung und Nachfrage");
  ok(/willkommen: "fiaon_gl_willkommen_v2", nachfrage: "fiaon_gl_nachfrage_v2"/.test(q), "VORLAGE_V2 kennt Begrüßung und Nachfrage");
  // Typ-Ziel ES5 (kein target in tsconfig): keine Regex-Literale mit den Schaltern u, s, y in den Dateien dieses Teils.
  for (const datei of ["server/lib/fiaon-mara-business.ts", "server/lib/fiaon-lead-takt.ts", "server/lib/fiaon-lead-takt-regeln.ts", "server/lib/fiaon-lead-weg.ts", "shared/fiaon-lead-texte.ts"]) {
    const code = nurCode(lies(datei));
    const literale = code.match(/(?:^|[=(,:!&|?{};[]\s*)\/(?![/*])(?:[^/\n\\[]|\\.|\[(?:[^\]\\\n]|\\.)*\])+\/([a-z]+)/gm) ?? [];
    const mitSchalter = literale.filter((l) => /\/[a-z]*[suy][a-z]*$/.test(l));
    ok(mitSchalter.length === 0, `${datei}: kein Regex-Literal mit u/s/y (tsc, Ziel ES5) ${mitSchalter.slice(0, 2).join(" · ")}`);
  }
}

// ═══ A6 ════════════════════════════════════════════════════════════════════
abschnitt("A6 Vertrag mit Teil N4a: satzNichtFrei({ …, gp }) (T1)");
{
  const z2 = ["Freitag, 13.11., 09:00 Uhr", "Montag, 16.11., 09:00 Uhr"];
  for (const englisch of [false, true]) {
    const ohne = W.satzNichtFrei({ wunsch: D, alternativen: z2, link: null, englisch, art: "alternativen" });
    gleich(W.satzNichtFrei({ wunsch: D, alternativen: z2, link: null, englisch, art: "alternativen", gp: null }), ohne, `ohne gp (Justin führt) byte-gleich (${englisch ? "en" : "de"})`);
    for (const gp of [GP, OHNE]) {
      const mit = W.satzNichtFrei({ wunsch: D, alternativen: z2, link: null, englisch, art: "alternativen", gp });
      ok(!/Schwarzott/.test(mit) && (gp.name ? mit.includes(gp.name) : true), `mit gp ${JSON.stringify(gp)} (${englisch ? "en" : "de"}): nie Justin — „${mit.slice(0, 80)}…“`);
      gleich(W.waAbsageForm(mit), "alternativen", `… bleibt als Absage erkennbar (waAbsageForm) — sonst käme dieselbe Absage zweimal (${englisch ? "en" : "de"})`);
      gleich(W.waAbsageArt(mit, 2), "uebergabe", `… und die nächste Absage ist die Übergabe an Justin (nie zweimal dieselbe) (${englisch ? "en" : "de"})`);
    }
  }
  // E-556 Runde 3 (K2-11): Die Übergabe bleibt bei Justin (er stimmt die Zeit persönlich ab) — führt jemand aus dem Team, mit vollem
  // Namen. Vorher mit gp: „… an Herrn Schwarzott weiter“ („Herr Schwarzott“ allein nur, wenn Justin selbst führt).
  for (const englisch of [false, true]) {
    const ohne = W.satzNichtFrei({ wunsch: D, alternativen: [], link: null, englisch, art: "uebergabe" });
    gleich(W.satzNichtFrei({ wunsch: D, alternativen: [], link: null, englisch, art: "uebergabe", gp: null }), ohne, `Übergabe ohne gp (Justin führt) byte-gleich (${englisch ? "en" : "de"})`);
    ok(englisch ? /to Mr Schwarzott; he will get in touch/.test(ohne) : /an Herrn Schwarzott weiter, er meldet sich/.test(ohne), `Übergabe ohne gp: der alte Wortlaut (${englisch ? "en" : "de"})`);
    for (const gp of [GP, OHNE]) {
      const mit = W.satzNichtFrei({ wunsch: D, alternativen: [], link: null, englisch, art: "uebergabe", gp });
      ok(/Justin Schwarzott/.test(mit) && !/Herrn? Schwarzott|Mr\.? Schwarzott|Erika/.test(mit), `Übergabe mit gp ${JSON.stringify(gp)} (${englisch ? "en" : "de"}): bleibt bei Justin, voller Name (K2-11) — „${mit.slice(0, 90)}…“`);
      gleich(W.waAbsageForm(mit), "uebergabe", `… bleibt als Übergabe erkennbar (${englisch ? "en" : "de"})`);
      gleich(MB.businessWand(mit, { ersteAntwort: false, gp, land: "DE" }).join(" · "), "", `… und die Wand mit Gesprächsperson lässt sie durch (${englisch ? "en" : "de"})`);
    }
  }
  // Der Server reicht die Person durch (K2-11): kein Übergabe-Satz ohne sie.
  {
    const antw = lies("server/lib/fiaon-mara-business.ts").split("export async function maraBusinessAntwortet(")[1]?.split("\n// ═══")[0] ?? "";
    ok(/satzUebergabe\(k\.englisch, gpFall\)/.test(antw) && /text = satzUebergabe\(k\.englisch, gp\);/.test(antw) && /satzAntwortHier\(k\.englisch, terminGp\(termin, gp\)\)/.test(antw) && !/satzUebergabe\(k\.englisch\)/.test(antw)
      && (antw.match(/satzWunschWeitergegeben\(zeitText\(e\.slot\.tag, e\.slot\.zeit\), k\.englisch, gp\)/g) ?? []).length === 2,
      "Server (K2-11): satzUebergabe, satzAntwortHier und satzWunschWeitergegeben bekommen die Person des Falls");
  }
}

// ═══ A7 ════════════════════════════════════════════════════════════════════
abschnitt("A7 E-556 Runde 3 (T2-5): v2MetaUrteil — „wartet“ nur, solange Meta die neue Vorlage wirklich noch prüft");
{
  const W2 = "fiaon_gl_willkommen_v2", T2 = "fiaon_gl_termin_v2";
  const stand = (...s: [string, string][]) => s.map(([name, status]) => ({ name, status }));
  // In Prüfung oder noch nicht eingereicht → der Vermerk „wartet“ (gelb im Wächter, ohne Mail).
  gleich(MBS.v2MetaUrteil(stand([W2, "PENDING"]), W2), "wartet", "Meta prüft noch (PENDING) → wartet");
  gleich(MBS.v2MetaUrteil(stand([W2, "IN_APPEAL"]), W2), "wartet", "Einspruch läuft (IN_APPEAL) → wartet");
  gleich(MBS.v2MetaUrteil(stand([W2, "pending"]), W2), "wartet", "Schreibweise egal");
  gleich(MBS.v2MetaUrteil(stand(), W2), "wartet", "steht nicht in Metas Liste (noch nicht eingereicht — der Lauf wa_vorlagen_einreichen reicht sie ein) → wartet");
  gleich(MBS.v2MetaUrteil(stand([T2, "REJECTED"], ["fiaon_gl_willkommen", "APPROVED"]), W2), "wartet", "eine ANDERE Vorlage zählt nicht (nur der eigene Name)");
  gleich(MBS.v2MetaUrteil(stand([W2, "APPROVED"]), W2), "wartet", "eben freigegeben (der Freigabe-Speicher zieht binnen fünf Minuten nach) → wartet, der nächste Takt schickt sie");
  // Meta hat entschieden → KEIN Vermerk: der Wächter meldet rot, mit Mail an Justin (vorher dauerhaft gelb).
  for (const st of ["REJECTED", "PAUSED", "DISABLED", "PENDING_DELETION", "DELETED", "LIMIT_EXCEEDED", "ARCHIVED", "", "IRGENDWAS"]) {
    gleich(MBS.v2MetaUrteil(stand([W2, st]), W2), "abgelehnt", `Stand „${st}“ → kein „wartet“ (abgelehnt, pausiert oder unbekannter Stand = rot mit Mail)`);
  }
  gleich(MBS.v2MetaUrteil(stand([T2, "REJECTED"]), T2), "abgelehnt", "fiaon_gl_termin_v2 abgelehnt → kein „wartet“ für die Terminnachricht");
  gleich(MBS.v2MetaUrteil(stand([W2, "REJECTED"], [W2, "PENDING"]), W2), "wartet", "zwei Einträge (z. B. zwei Sprachen): einer in Prüfung → wartet");
  // Metas Liste nicht lesbar → „unbekannt“: der Takt lässt die Zeile, wie sie ist (kein neuer Vermerk — es bleibt beim Rot, nie stumm).
  gleich(MBS.v2MetaUrteil(null, W2), "unbekannt", "Metas Liste nicht lesbar → unbekannt");
  // E-556 Runde 4 (09.12.2026, Gegenprüfung 3, Technik-Fund 6 — Rest von T2-5): Scheiterte schon das EINREICHEN, steht die Vorlage nie
  // in Metas Liste — vorher zählte sie dann ohne Ende als „wartet“. Der Takt hängt die Fehler des letzten Einreich-Laufs an.
  {
    const mitFehler = MBS.einreichFehlerAnhaengen(stand([T2, "PENDING"]), [{ name: W2, grund: "Meta: Vorlage abgelehnt" }, { name: T2, grund: "x" }, { name: "—", grund: "WABA fehlt" }, { name: W2, grund: "doppelt" }]);
    gleich(JSON.stringify(mitFehler), JSON.stringify([{ name: T2, status: "PENDING" }, { name: W2, status: "EINREICHEN_GESCHEITERT" }]),
      "einreichFehlerAnhaengen: nur Vorlagen, die NICHT in Metas Liste stehen — einmal, ohne den Platzhalter „—“");
    gleich(MBS.v2MetaUrteil(mitFehler, W2), "abgelehnt", "Einreichen gescheitert und nicht in Metas Liste → kein „wartet“ (rot mit Mail)");
    gleich(MBS.v2MetaUrteil(mitFehler, T2), "wartet", "… steht die Vorlage doch in Metas Liste (in Prüfung), zählt Metas Stand");
    gleich(JSON.stringify(MBS.einreichFehlerAnhaengen(stand([W2, "PENDING"]), null)), JSON.stringify([{ name: W2, status: "PENDING" }]), "ohne Fehlerliste unverändert");
    gleich(MBS.v2MetaUrteil(MBS.einreichFehlerAnhaengen(stand(), []), W2), "wartet", "kein Fehler und nicht in der Liste → weiter „wartet“ (noch nicht eingereicht)");
    const q = lies("server/lib/fiaon-mara-business.ts");
    ok(/const fehler = await import\("\.\.\/routes\/fiaon-chef-auskunft"\)\.then\(\(m\) => m\.einreichenStand\(\)\.fehler\)\.catch\(\(\) => \[\]\);\s*return einreichFehlerAnhaengen\(stand, fehler\);/.test(q),
      "Quelltext: metaVorlagenLesen hängt die Fehler des letzten Einreich-Laufs an (eine Störung dabei = ohne sie)");
  }
  gleich(MBS.v2MetaUrteil(undefined, W2), "unbekannt", "… auch ohne Liste");
}


abschnitt("A8 E-556 Runde 5 (Gegenprüfung 4, Technik-Fund 6): der Wächter „Nachfass hängt“ rechnet die Feiertage wie der Versand");
{
  const R = await import("../server/lib/fiaon-lead-takt-regeln");
  const V = await import("../shared/fiaon-global-vertrieb");
  // 08.12.2026 = Mariä Empfängnis: Feiertag in Österreich, nicht in Deutschland.
  const land = V.landRohWieLeadLage({ land: "DE", telefon: "+43 660 0000000", email: "office@firma.de" });
  ok(land === "AT" && R.feiertagLand(land)("2026-12-08") && !R.feiertagLand("DE")("2026-12-08"),
    "Feiertag: Spalte „DE“ + Nummer +43 → Österreich → der 08.12. zählt nicht als Dienstzeit (vorher zählte ihn der Wächter — Fehlalarm)");
  const takt = lies("server/lib/fiaon-lead-takt.ts");
  ok(/SELECT w\.anfrage_id, w\.nachfass_faellig, w\.nachfass_stufe, a\.land, a\.telefon, a\.email/.test(takt) && /land: landRohWieLeadLage\(\{ land: r\.land, telefon: r\.telefon, email: r\.email \}\),/.test(takt),
    "Quelltext: der Wächter liest Telefon und Mail der Anfrage und nimmt landRohWieLeadLage (wie der Versand)");
  // Die Meldung „wartet“ des Wächters (Runde 4): scheitert das Einreichen einer Vorlage, wird es rot — Verhalten der reinen Funktion.
  const MBS = await import("../server/lib/fiaon-mara-business");
  gleich(MBS.v2MetaUrteil(MBS.einreichFehlerAnhaengen([], [{ name: "fiaon_gl_termin_v2" }]), "fiaon_gl_termin_v2"), "abgelehnt", "Einreichen gescheitert → kein „wartet“ (rot mit Mail)");
}

console.log(`\n${fehler ? `✗ ${fehler} von ${geprueft} Prüfungen rot.` : `✓ ${geprueft} von ${geprueft} Prüfungen bestanden.`}`);
process.exit(fehler ? 1 : 0);
