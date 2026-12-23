// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: DIE AUFTAKTE DER UNTERSEITEN — PLAN, GRENZEN, WÖRTER, EINBAU (E-542 Bau-3, A5 Zusammenbau, 03.12.2026)
//
// Justin zu V2: „TOP!“ — zu den Unterseiten: „Warum sehen alle anderen Seiten gleich aus?“ Jede Seite der Vorlage hat darum ihre Szene und
// EINEN gläsernen Gegenstand (components/site/global/auftakt/plan.ts). Rein — keine Datenbank, kein Netz, kein Browser. Prüft:
//   1  PLAN         jede Registerseite DE + EN hat einen Plan, /business/privatpersonen (beide Sprachen) keinen; jeder feste Eintrag gehört
//                   zu einer Seite; die Fakten-Seite hat einen; Redaktionsartikel: ruhiger Atlas, Österreich nie hervorgehoben
//   2  EN = DE      die englische Schwester hat dieselbe Szene und denselben Gegenstand (Art, Form, Ende, Staat, Siegel, Anzahl)
//   3  GRENZEN      Österreich und Schweiz ohne Konto, Karte, Mandat; Österreich nur die Urkunde, Siegel „ohne-beratung“ (A6: kein Stapel);
//                   „mandat“ nur auf /business/kosten; Start „at“ nur auf der Österreich-Seite; nur die drei echten Menschen;
//                   Kamera-Regeln der Bausteine (Projekte nur nah/fahrt, Stapel mit Konto nie in der Totale)
//   4  STATIONEN    Bahn, Team-Schritte und Firmenkarte: 3 bis 10 Stationen, Wortlaut der Seite selbst — die Titel des ersten Bausteins
//                   „etappen“ (Übersicht: ihre Verzeichnisse, SBA: die Schlagworte der Finanzierungswege); Ebenen 3–4; Kasten 3–6; Stapel 2–4
//   5  WÖRTER       die fünf Wörter-Dateien der Auftakte (de/en gleich gebaut): kein Betrag, keine Frist mit Ziffer, keine Verbotswörter
//                   (Wortwand, „bis zu“, „unverbindlich“, „keine Zusage“, „empfohlen“, Garantie, „X entscheidet“), kein Bankname;
//                   Längen der Blätter (Titel ≤ 24, Paar: Kopf ≤ 14, Zeile ≤ 42); A6: auch keine Frist in Zahlwörtern („Sechs Monate“) im
//                   Gegenstand — die Wörter jedes Plans (Stationen, Reiter, Blätter, Ebenen) laufen durch dieselbe Prüfung
//   6  ABWECHSLUNG  Nachbarn im Menü haben nie denselben Gegenstand mit derselben Kamera; A6: kein Gegenstand mit demselben Inhalt auf mehr als
//                   zwei Seiten, und zwei mit demselben Inhalt haben verschiedene Szenen
//   7  EINBAU       global-seite.tsx nutzt Plan, Register und die Platte nach „Kurz beantwortet“; Landingpages, Rechtsseiten, Rechner,
//                   Startseite und /start laden nichts aus auftakt/
//
//   sh 10_Nacharbeit/werkzeuge/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-auftakt.ts     (Exit 1 bei ROT)
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync, existsSync } from "node:fs";
import { feldPfade } from "../shared/fiaon-felder/pfade";
import path from "node:path";
import { GLOBAL_SEITEN, GLOBAL_SEITEN_EN, type GlobalSeite } from "../shared/fiaon-global-seiten/alle";
import { staatAusPfad, staatKurzname } from "../shared/fiaon-global-seiten/us-staaten/liste";
import { GLOBAL_MENUE, GLOBAL_MENUE_GRUPPEN } from "../shared/fiaon-global-menue";
import { satzLand } from "../shared/fiaon-global-saetze";
import { SERIOES_SEITE } from "../shared/fiaon-serioes-seite";
import { GRUENDER_SEITE } from "../shared/fiaon-gruender-seite";
import { wandPruefen } from "../shared/fiaon-wortverbote";
import { auftaktPlan, AUFTAKT_PLAN_PFADE, deutscherPfad, etappenTitel, verzeichnisTitel, zeigtKontoOderKarte } from "../client/src/components/site/global/auftakt/plan";
import type { AuftaktGegenstand, AuftaktPlan } from "../client/src/components/site/global/auftakt/typen";
import { AUFTAKT_BUEHNE_WOERTER } from "../client/src/i18n/global-auftakt-buehne";
import { AUFTAKT_URKUNDEN } from "../client/src/i18n/global-auftakt-urkunden";
import { GLOBAL_AUFTAKT_WEGE_WOERTER } from "../client/src/i18n/global-auftakt-wege";
import { AUFTAKT_MENSCHEN } from "../client/src/i18n/global-auftakt-menschen";
import { AUFTAKT_PLAN_WOERTER } from "../client/src/i18n/global-auftakt-plan";

const WURZEL = path.resolve(import.meta.dirname ?? ".", "..");
const datei = (p: string) => readFileSync(path.join(WURZEL, p), "utf8");
let gut = 0; const rot: string[] = [];
function ok(bed: boolean, text: string, fund = ""): void { if (bed) { gut++; return; } rot.push(text); console.log(`  ROT   ${text}${fund ? `  →  ${fund}` : ""}`); }
const abschnitt = (t: string) => console.log(`\n── ${t}`);

// E-635: Die Leistungsseiten der Unternehmensberatung tragen ihre eigene Bühne (A-Stil) — wie die Startseiten ohne Unterseiten-Motiv.
const OHNE = ["/business/privatpersonen", "/en/business/private-individuals", ...feldPfade("de"), ...feldPfade("en")];
const KOSTEN = "/business/kosten";
const seitenDe = GLOBAL_SEITEN, seitenEn = GLOBAL_SEITEN_EN;
// Seiten derselben Vorlage außerhalb des Registers: „Ist FIAON seriös?“ und die Personenseite des Gründers (E-530).
const faktenDe = [SERIOES_SEITE.de, GRUENDER_SEITE.de] as GlobalSeite[], faktenEn = [SERIOES_SEITE.en, GRUENDER_SEITE.en] as GlobalSeite[];
const fakten = [...faktenDe, ...faktenEn];
const plaene = new Map<string, AuftaktPlan | null>();
for (const s of [...seitenDe, ...seitenEn, ...fakten]) plaene.set(s.pfad, auftaktPlan(s));
const kurz = (g: AuftaktGegenstand | null) => (g ? JSON.stringify(g).slice(0, 90) : "—");

// ── 1 PLAN ───────────────────────────────────────────────────────────────────
abschnitt("1 PLAN — jede Seite der Vorlage, kein Motiv für Privatpersonen");
ok(seitenDe.length >= 104 && seitenEn.length === seitenDe.length, `Register: gleich viele deutsche und englische Seiten, mindestens 104 (${seitenDe.length}/${seitenEn.length})`);
// E-629: Die 48 Staatsseiten teilen sich EIN Muster (Paar „LLC vor Ort | Delaware-LLC“) — geprüft hier, darum unten aus Abwechslung und Häufigkeit heraus.
const istStaat = (s: { pfad: string }) => !!staatAusPfad(s.pfad);
ok(seitenDe.filter(istStaat).length === 48 && seitenEn.filter(istStaat).length === 48, "48 Staatsseiten je Sprache");
for (const s of [...seitenDe, ...seitenEn].filter(istStaat)) {
  const g = plaene.get(s.pfad)?.gegenstand; const t = staatAusPfad(s.pfad)!;
  ok(g?.art === "paar" && g.links.kopf === staatKurzname(t.staat, t.sprache) && g.rechts.kopf === "Delaware", `${s.pfad}: Paar mit dem Namen des Staats`, kurz(g ?? null));
}
for (const s of [...seitenDe, ...seitenEn, ...fakten]) {
  const p = plaene.get(s.pfad);
  if (OHNE.includes(s.pfad)) { ok(p === null, `${s.pfad}: läuft über die Startseite — kein Unterseiten-Motiv`, kurz(p?.gegenstand ?? null)); continue; }
  ok(!!p, `${s.pfad}: hat einen Auftakt`);
}
const register = new Set([...seitenDe.map((s) => s.pfad), ...faktenDe.map((s) => s.pfad)]);
for (const s of faktenDe) ok(AUFTAKT_PLAN_PFADE.includes(s.pfad), `${s.pfad}: fester Eintrag im Plan (kein Rückfall)`);
for (const p of AUFTAKT_PLAN_PFADE) ok(register.has(p), `Plan-Eintrag ${p} gehört zu einer Seite der Vorlage`);
for (const s of seitenDe) if (!OHNE.includes(s.pfad) && !istStaat(s)) ok(AUFTAKT_PLAN_PFADE.includes(s.pfad), `${s.pfad}: fester Eintrag im Plan (kein Rückfall)`);
ok(seitenEn.every((s) => !!s.schwester && register.has(deutscherPfad(s)) || OHNE.includes(s.pfad)), "jede englische Seite findet über ihre Schwester den deutschen Eintrag");
// Redaktionsartikel: ruhig, Österreich nie hervorgehoben (E-488).
{
  const basis = { ...seitenDe.find((s) => s.art === "wissen")!, kennung: "Redaktion", pfad: "/business/wissen/beispiel-artikel", schwester: undefined };
  for (const [land, start] of [["AT", "dach"], ["DE", "de"], ["CH", "ch"], ["", "dach"], [null, "dach"]] as const) {
    const p = auftaktPlan(basis as GlobalSeite, land);
    ok(!!p && p.szene.kamera === "atlas" && p.szene.start === start && p.gegenstand === null, `Redaktionsartikel (land ${land ?? "—"}): ruhiger Atlas, Start „${start}“, ohne Gegenstand`, JSON.stringify(p));
  }
  const en = auftaktPlan({ ...basis, kennung: "Editorial", sprache: "en", pfad: "/en/business/knowledge/example" } as GlobalSeite, "AT");
  ok(!!en && en.szene.kamera === "atlas" && en.szene.start === "dach", "Redaktionsartikel englisch (Editorial): ebenso");
}

// ── 2 EN = DE ────────────────────────────────────────────────────────────────
abschnitt("2 EN = DE — dieselbe Szene, derselbe Gegenstand");
const form = (g: AuftaktGegenstand | null): string => {
  if (!g) return "—";
  const n = "stationen" in g && g.stationen ? g.stationen.length : "blaetter" in g ? g.blaetter.length : "reiter" in g ? g.reiter.length : "titel" in g ? g.titel.length : "welche" in g ? g.welche.join("+") : "";
  const r = g as Record<string, unknown>;
  return [g.art, r.staat, r.siegel, r.form, r.ende, r.dann, r.telefon, r.verschleiert, r.tippen, "personen" in g ? g.personen.join("+") : "", n].map((x) => x ?? "").join("|");
};
for (const en of [...seitenEn, ...faktenEn]) {
  const de = deutscherPfad(en), pe = plaene.get(en.pfad), pd = plaene.get(de);
  if (OHNE.includes(en.pfad)) continue;
  ok(!!pe && !!pd && JSON.stringify(pe.szene) === JSON.stringify(pd.szene), `${en.pfad}: dieselbe Szene wie ${de}`, `${JSON.stringify(pe?.szene)} ≠ ${JSON.stringify(pd?.szene)}`);
  ok(!!pe && !!pd && form(pe.gegenstand) === form(pd.gegenstand), `${en.pfad}: derselbe Gegenstand wie ${de}`, `${form(pe?.gegenstand ?? null)} ≠ ${form(pd?.gegenstand ?? null)}`);
}

// ── 3 GRENZEN ────────────────────────────────────────────────────────────────
abschnitt("3 GRENZEN — Österreich, Schweiz, Mandat, Menschen, Kameras");
for (const [pfad, p] of plaene) {
  if (!p) continue;
  const land = satzLand(pfad), g = p.gegenstand, dePfad = pfad.startsWith("/en/") ? deutscherPfad([...seitenEn, ...faktenEn].find((s) => s.pfad === pfad)!) : pfad;
  if (land === "AT" || land === "CH") {
    ok(!zeigtKontoOderKarte(g), `${pfad}: kein Konto, keine Karte (E-488)`, kurz(g));
    ok(g?.art !== "mandat", `${pfad}: kein Honorar im Auftakt`, kurz(g));
  }
  if (land === "AT") {
    // A6: nur die Urkunde — Stapel und Projekte tragen das Standardsiegel mit „Unternehmensberatung“ im Ring.
    ok(!!g && g.art === "urkunde", `${pfad}: nur die Urkunde (kein Stapel, keine Projekte — deren Siegel nennt die Beratung)`, kurz(g));
    if (g?.art === "urkunde") ok(g.siegel === "ohne-beratung", `${pfad}: Siegel ohne „Unternehmensberatung“ (§ 94 Z 74 GewO, E-439)`, kurz(g));
    ok(p.szene.start === "at", `${pfad}: die Reise beginnt in Österreich`);
  } else ok(p.szene.start !== "at", `${pfad}: färbt Österreich nicht (nur auf der Österreich-Seite)`);
  ok(g?.art !== "mandat" || dePfad === KOSTEN, `${pfad}: „mandat“ (alle Honorarzeilen) nur auf ${KOSTEN}`, kurz(g));
  if (g?.art === "team") ok(g.personen.length >= 1 && g.personen.every((x) => ["justin", "florentine", "daniel"].includes(x)) && new Set(g.personen).size === g.personen.length, `${pfad}: nur Justin, Florentine, Daniel`, g.personen.join(","));
  if (g?.art === "projekte") ok(p.szene.kamera === "nah" || p.szene.kamera === "fahrt", `${pfad}: Projekte nur mit Kamera nah oder fahrt (sonst fehlt das Lot)`, p.szene.kamera);
  if (g?.art === "stapel" && g.dann === "konto") ok(p.szene.kamera !== "totale", `${pfad}: Stapel mit Konto nicht in der Totale`, p.szene.kamera);
  if (g?.art === "urkunde" && land !== "AT") ok(g.siegel !== "ohne-beratung", `${pfad}: das Siegel ohne Beratung gehört nur auf die Österreich-Seite`);
  if (p.szene.extra === "zwei-laender") ok(p.szene.start === "de", `${pfad}: „zwei-laender“ beginnt in Deutschland (die Karte nennt „Deutschland — Ort der Geschäftsleitung“)`);
}
ok(plaene.get(KOSTEN)?.gegenstand?.art === "mandat", `${KOSTEN}: die Urkunde wendet sich zum Mandat`);
ok(plaene.get("/business/aus-oesterreich")?.gegenstand?.art === "urkunde", "/business/aus-oesterreich: gläserne Urkunde (Siegel ohne Beratung)");

// ── 4 STATIONEN ──────────────────────────────────────────────────────────────
abschnitt("4 STATIONEN — Wortlaut der Seite, 3 bis 10");
for (const s of [...seitenDe, ...seitenEn, ...fakten]) {
  const g = plaene.get(s.pfad)?.gegenstand;
  if (!g) continue;
  const et = etappenTitel(s);
  const st = g.art === "bahn" ? g.stationen : g.art === "team" ? g.stationen : g.art === "firmenkarte" ? g.stationen : undefined;
  if (st) {
    ok(st.length >= 3 && st.length <= 10, `${s.pfad}: ${st.length} Stationen (3 bis 10)`);
    // Woher die Stationen kommen dürfen: Etappen (der Regelfall), die Verzeichnisse der Übersicht, die Schlagworte eines Karten-Bausteins.
    const quellen = [et, verzeichnisTitel(s), ...s.bloecke.flatMap((b) => (b.typ === "karten" && b.karten.every((k) => k.tag) ? [b.karten.map((k) => k.tag!)] : []))];
    ok(quellen.some((q) => q.length >= st.length && JSON.stringify(st) === JSON.stringify(q.slice(0, st.length)) && (g.art !== "bahn" || st.length === q.length)), `${s.pfad}: Stationen im Wortlaut der Seite (Etappen, Verzeichnisse oder Schlagworte)`, JSON.stringify(st).slice(0, 80));
    // Ausnahme mit Grund: Die Etappen der SBA-Seite sind die Entstehung einer Regel (SOP, Notices) — kein Weg des Klienten. Dort zeigt die Linse die
    // sechs Finanzierungswege ohne SBA („Alternativen bleiben“).
    const ETAPPEN_SIND_KEIN_WEG = ["/business/wissen/sba-kredit-auslaender"];
    if (g.art === "bahn" && et.length >= 3 && s.art !== "hub" && !ETAPPEN_SIND_KEIN_WEG.includes(deutscherPfad(s))) ok(JSON.stringify(st) === JSON.stringify(et), `${s.pfad}: hat die Seite Etappen, sind sie die Stationen`, JSON.stringify(st).slice(0, 80));
  }
  if (g.art === "bahn" && g.form === "treppe") ok(g.stationen.length <= 6, `${s.pfad}: Treppe höchstens 6 Stufen`);
  if (g.art === "ebenen") ok(g.titel.length >= 3 && g.titel.length <= 4 && g.titel.every((t) => t.length >= 3 && t.length <= 28), `${s.pfad}: drei oder vier Ebenen im Wortlaut der Seite`, JSON.stringify(g.titel));
  if (g.art === "ebenen") ok(g.titel.every((t) => JSON.stringify(s).includes(t.slice(1))), `${s.pfad}: jede Ebene steht so auf der Seite`, JSON.stringify(g.titel));
  if (g.art === "kasten") ok(g.reiter.length >= 3 && g.reiter.length <= 6 && g.reiter.every((t) => t.length <= 22), `${s.pfad}: Kasten mit 3 bis 6 kurzen Reitern`, JSON.stringify(g.reiter));
  if (g.art === "stapel") ok(g.blaetter.length >= 2 && g.blaetter.length <= 4 && g.blaetter.every((t) => t.length <= 24), `${s.pfad}: Stapel 2 bis 4 Blätter, Titel ≤ 24 Zeichen`, JSON.stringify(g.blaetter));
  if (g.art === "paar") ok([g.links, g.rechts].every((b) => b.kopf.length <= 14 && (b.zeile ?? "").length <= 42 && b.titel.length <= 24), `${s.pfad}: Paar (Kopf ≤ 14, Zeile ≤ 42)`, JSON.stringify(g));
  if (g.art === "dreiwege") ok(g.wege.length === 3 && g.wege.every((w) => JSON.stringify(s).includes(w)), `${s.pfad}: drei Wege im Wortlaut der Seite`, JSON.stringify(g.wege));
}

// ── 5 WÖRTER ─────────────────────────────────────────────────────────────────
abschnitt("5 WÖRTER — kein Betrag, keine Frist, keine Verbotswörter");
const WOERTER = { "global-auftakt-buehne": AUFTAKT_BUEHNE_WOERTER, "global-auftakt-urkunden": AUFTAKT_URKUNDEN, "global-auftakt-wege": GLOBAL_AUFTAKT_WEGE_WOERTER, "global-auftakt-menschen": AUFTAKT_MENSCHEN, "global-auftakt-plan": AUFTAKT_PLAN_WOERTER } as const;
const sammle = (wert: unknown, ort: string, aus: [string, string][]) => {
  if (typeof wert === "string") { if (wert.trim()) aus.push([ort, wert]); return; }
  if (typeof wert === "function") { try { sammle((wert as (a: string) => unknown)("Muster"), `${ort}()`, aus); } catch { /* nicht aufrufbar */ } return; }
  if (Array.isArray(wert)) { wert.forEach((x, i) => sammle(x, `${ort}[${i}]`, aus)); return; }
  if (wert && typeof wert === "object") for (const [k, v] of Object.entries(wert)) sammle(v, `${ort}.${k}`, aus);
};
const gestalt = (w: unknown): unknown => (typeof w === "function" ? "f" : Array.isArray(w) ? w.map(gestalt) : w && typeof w === "object" ? Object.fromEntries(Object.entries(w).map(([k, v]) => [k, gestalt(v)])) : typeof w);
const BETRAG = /\d[\d.,]*\s?(€|\$|EUR|USD|US-Dollar|Dollar|Mio)|(€|\$)\s?\d/i;
const FRIST = /\b(\d+|ein|eine|einen|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|vierzehn|achtzehn|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fourteen|eighteen)\s*(Tag|Tage|Tagen|Woche|Wochen|Monat|Monate|Monaten|Jahr|Jahre|Jahren|day|days|week|weeks|month|months|year|years)\b/i;
const VERBOTEN = /\bbis zu\b|unverbindlich|keine Zusage|\bempf(ohlen|ehl)|garant|\bup to\b|no obligation|recommend|\bentscheidet\b|\bdecides\b/i;
const BANK = /\b(Chase|Mercury|Wise|Airwallex|Relay|Brex|Amex|American Express|Bank of America|Wells Fargo|Citi|Revolut|Stripe|PayPal|Amazon|Visa|Mastercard)\b/;
for (const [name, w] of Object.entries(WOERTER)) {
  const d = path.join(WURZEL, `client/src/i18n/${name}.ts`);
  ok(existsSync(d), `${name}.ts liegt in client/src/i18n`);
  ok(JSON.stringify(gestalt(w.de)) === JSON.stringify(gestalt(w.en)), `${name}: deutsch und englisch gleich gebaut`);
  for (const sp of ["de", "en"] as const) {
    const texte: [string, string][] = [];
    sammle(w[sp], `${name}.${sp}`, texte);
    for (const [ort, text] of texte) {
      ok(!BETRAG.test(text), `${ort}: kein Betrag`, text);
      ok(!FRIST.test(text), `${ort}: keine Frist mit Ziffer`, text);
      ok(!VERBOTEN.test(text), `${ort}: kein Verbotswort`, text);
      ok(!BANK.test(text), `${ort}: kein Bank-, Plattform- oder Kartenname`, text);
      if (sp === "de") for (const t of wandPruefen(text, ["aufgabe_an_betreuer"])) ok(false, `${ort}: Wortwand`, `${text} → ${t.hinweis}`);
      if (sp === "en") ok(!/\b(color|organization|license|center)\b/i.test(text), `${ort}: britisches Englisch`, text);
    }
  }
}
// Die Wörter jedes Gegenstands im Plan (Stationen, Blätter, Reiter) laufen ebenso durch die Wand — sie stehen im ersten Bild.
for (const s of [...seitenDe, ...seitenEn, ...fakten]) {
  const g = plaene.get(s.pfad)?.gegenstand;
  if (!g) continue;
  const texte: [string, string][] = [];
  sammle(g, s.pfad, texte);
  for (const [ort, text] of texte) {
    if (/\.(art|staat|siegel|form|ende|dann|fokus|welche\[\d+\]|personen\[\d+\])$/.test(ort)) continue;
    ok(!BETRAG.test(text) && !VERBOTEN.test(text), `${ort}: im ersten Bild kein Betrag, kein Verbotswort`, text);
    // A6: Auch eine Frist in Zahlwörtern ist im ersten Bild eine Frist (vorher stand „Sechs Monate mit Meldungen“ auf einer Treppe).
    ok(!FRIST.test(text), `${ort}: im ersten Bild keine Frist`, text);
  }
}

// ── 6 ABWECHSLUNG ────────────────────────────────────────────────────────────
abschnitt("6 ABWECHSLUNG — Nachbarn im Menü sehen verschieden aus");
for (const gr of GLOBAL_MENUE_GRUPPEN) {
  const reihe = GLOBAL_MENUE.filter((m) => m.gruppe === gr.gruppe).sort((a, b) => a.reihe - b.reihe).map((m) => m.pfad).filter((p) => plaene.get(p));
  for (let i = 1; i < reihe.length; i++) {
    const a = plaene.get(reihe[i - 1])!, b = plaene.get(reihe[i])!;
    const zeichen = (p: AuftaktPlan) => `${p.gegenstand?.art ?? "—"}${p.gegenstand?.art === "bahn" ? `/${p.gegenstand.form ?? "bogen"}` : ""}`;
    ok(!(zeichen(a) === zeichen(b) && a.szene.kamera === b.szene.kamera), `${gr.titel}: ${reihe[i - 1]} und ${reihe[i]} sehen verschieden aus`, `${zeichen(a)} · ${a.szene.kamera}`);
    ok(zeichen(a) !== zeichen(b), `${gr.titel}: ${reihe[i - 1]} und ${reihe[i]} haben verschiedene Gegenstände`, zeichen(a));
  }
}

// A6: Kein Gegenstand mit demselben Inhalt auf mehr als zwei Seiten — und zwei gleiche stehen in verschiedenen Szenen (vorher: der Pflichtenring
// viermal Zeichen für Zeichen gleich, die Delaware-Urkunde fünfmal). Gezählt werden die deutschen Seiten und die Fakten-Seite; EN folgt (§ 2).
{
  const gruppen = new Map<string, string[]>();
  for (const s of [...seitenDe.filter((x) => !istStaat(x)), ...faktenDe]) {
    const p = plaene.get(s.pfad);
    if (!p?.gegenstand) continue;
    const k = JSON.stringify(p.gegenstand);
    gruppen.set(k, [...(gruppen.get(k) ?? []), s.pfad]);
  }
  for (const [k, pfade] of gruppen) {
    ok(pfade.length <= 2, `derselbe Gegenstand mit demselben Inhalt höchstens auf zwei Seiten: ${k.slice(0, 70)}`, pfade.join(", "));
    if (pfade.length === 2) ok(JSON.stringify(plaene.get(pfade[0])!.szene) !== JSON.stringify(plaene.get(pfade[1])!.szene), `${pfade.join(" und ")}: gleicher Gegenstand, aber andere Szene`, JSON.stringify(plaene.get(pfade[0])!.szene));
  }
  // Keine Art auf mehr als einem Neuntel der Seiten (vorher die Linse auf neun Seiten).
  const arten = new Map<string, number>();
  for (const s of seitenDe.filter((x) => !istStaat(x))) { const g = plaene.get(s.pfad)?.gegenstand; if (g) { const a = g.art === "bahn" ? `bahn/${g.form ?? "bogen"}` : g.art; arten.set(a, (arten.get(a) ?? 0) + 1); } }
  const hoechstens = Math.max(6, Math.floor(seitenDe.filter((x) => !istStaat(x)).length / 9));
  for (const [a, n] of arten) ok(n <= hoechstens, `Gegenstand „${a}“ auf höchstens ${hoechstens} Seiten`, `${n}`);
}

// ── 7 EINBAU ─────────────────────────────────────────────────────────────────
abschnitt("7 EINBAU — eine Stelle in der Vorlage, sonst nichts angefasst");
{
  const v = datei("client/src/pages/site/global-seite.tsx");
  ok(/auftaktPlan\(s, redaktionLand\)/.test(v), "global-seite.tsx: der Plan kommt aus plan.ts (auch für Redaktionsartikel)");
  ok(/<AuftaktGegenstandBild g=\{auftakt\.gegenstand\} sp=\{sp\} \/>/.test(v), "global-seite.tsx: der Gegenstand kommt aus register.tsx");
  ok(/<Auftakt szene=\{auftakt\.szene\}/.test(v) && /useAuftakt\(kopf\)/.test(v), "global-seite.tsx: Bühne und Haken des Auftakts sind eingehängt");
  const kurzStelle = v.indexOf('<section id="kurz"'), platte = v.indexOf("<BlickPlatte ");
  ok(kurzStelle > 0 && platte > kurzStelle && platte - kurzStelle < 600, "global-seite.tsx: die Platte „Auf einen Blick“ steht direkt nach „Kurz beantwortet“");
  ok(!/<Merkblatt\b/.test(v), "global-seite.tsx: keine Karteikarte mehr im ersten Bild");
  for (const d of ["client/src/pages/site/global-lp.tsx", "client/src/pages/site/global-recht.tsx", "client/src/pages/site/global-konfigurator.tsx", "client/src/pages/site/business.tsx", "client/src/pages/start.tsx"]) {
    if (!existsSync(path.join(WURZEL, d))) { ok(false, `${d} fehlt`); continue; }
    ok(!/global\/auftakt\//.test(datei(d)), `${d}: lädt nichts aus auftakt/ (bleibt, wie er ist)`);
  }
  // Die Gesprächskarte teilen Unterseiten und Anzeigen-Landingpages: die Team-Leiste reicht nur die Vorlage herein.
  const karte = datei("client/src/components/site/global-seite/GespraechKarte.tsx"), lp = datei("client/src/pages/site/global-lp.tsx");
  ok(!/import TeamLeiste/.test(karte) && /if \(!team\)/.test(karte), "GespraechKarte.tsx: ohne `team` steht die Karte wie vor Bau-3 (keine Team-Leiste eingebaut)");
  ok(/<GespraechKarte [^\n]*team=\{<TeamLeiste sp=\{sp\} \/>\}/.test(v), "global-seite.tsx: die Unterseiten reichen die Team-Leiste in die Gesprächskarte");
  ok((lp.match(/<GespraechKarte [^\n]*/g) ?? []).length === 1 && !/<GespraechKarte [^\n]*team=/.test(lp), "global-lp.tsx: die Landingpages zeigen die Gesprächskarte ohne Team-Leiste (unberührt)");
  const reg = datei("client/src/components/site/global/auftakt/register.tsx");
  ok(/import\("\.\/gegenstaende\/familie-urkunden"\)/.test(reg) && /import\("\.\/gegenstaende\/familie-wege"\)/.test(reg) && /import\("\.\/gegenstaende\/familie-menschen"\)/.test(reg), "register.tsx: jede Werkstatt kommt als eigener Bündel-Teil");
  const wege = datei("client/src/components/site/global/auftakt/gegenstaende/familie-wege.tsx");
  // A6: Am Ende der Bahn stehen die drei echten Menschen (einer von ihnen ist der Ansprechpartner) — Justins KI-Hinweis direkt unter seinem Bild.
  ok(/const GESICHTER = \["florentine", "justin", "daniel"\] as const/.test(wege) && /\{m\.ki && <small className="at-w-ki">\{m\.ki\}<\/small>\}/.test(wege), "familie-wege.tsx: am Ende der Bahn die drei echten Menschen, der KI-Hinweis direkt an Justins Bild");
  const pers = datei("client/src/components/site/global/auftakt/gegenstaende/personen.ts");
  ok(/portraitMitKi\(k\) \? KI_PORTRAIT_HINWEIS\[sp\]/.test(pers), "personen.ts: der KI-Hinweis kommt aus KI_PORTRAIT_HINWEIS für jedes Porträt mit KI");
  // A6: Die Bühne wird nicht im Modulkopf angefordert — sonst laden die Landingpages (sie holen „Pfeil“ aus global-seite.tsx) Bühne und Kartendaten.
  const auftaktTsx = datei("client/src/components/site/global/auftakt/Auftakt.tsx");
  ok(!/^void ladeBuehne/m.test(auftaktTsx), "Auftakt.tsx: kein Abruf der Bühne im Modulkopf (Landingpages bleiben ohne Karte)");
}

console.log(`\n${rot.length ? "ROT" : "GRÜN"} — ${gut} geprüft, ${rot.length} rot`);
if (rot.length) process.exitCode = 1;
