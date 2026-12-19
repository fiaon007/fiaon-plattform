// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-585 NACHTRAG 5 — ALLE HOTLINE-NUMMERN ÜBERALL
//
// Justin (18.12.2026): „Auf JEDER Seite, wo eine Nummer steht, muss die neue Nummer stehen — so viele Nummern
// wie möglich.“ Geprüft wird ohne Datenbank:
//   (a) Die tote +41-Nummer (+41 44 244 93 01) steht nirgends mehr — außer in den Vertragsvorlagen, die für
//       angenommene Verträge wortgleich bleiben müssen (Erlaubt-Liste unten, mit Grund).
//   (b) JEDE Nummer aus FIAON_HOTLINES steht in llms.txt, im Schema (Organisation), im Vorab-HTML-Fuß, auf der
//       Kontaktseite (DE + EN), in der SEO-FAQ, im Support-Wissen, in der Radar-Signatur und — die US-Nummer — im SS-4.
//   (c) Sabotage: Kommt eine Nummer dazu, die nirgends eingebaut ist, wird (b) rot.
// Aufruf: npx tsx scripts/pruef-hotline-nummern.ts
// ═══════════════════════════════════════════════════════════════════════════
process.env.DATABASE_URL = process.env.DATABASE_URL || "postgres://pruef:pruef@127.0.0.1:1/keine_datenbank";
process.env.CRONS = "aus";

import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

let gruen = 0;
let rot = 0;
function ok(name: string, bedingung: boolean, hinweis = ""): void {
  if (bedingung) { gruen++; console.log(`  ok    ${name}`); }
  else { rot++; console.log(`  ROT   ${name}${hinweis ? `  → ${hinweis}` : ""}`); }
}
const titel = (t: string) => console.log(`\n${t}`);

const WURZEL = path.resolve(".");
const ORDNER = ["client/src", "server", "shared", "client/public", "client/index.html"];
// Dort darf die tote Nummer bleiben — mit Grund.
const ERLAUBT: Record<string, string> = {
  "shared/fiaon-firma.ts": "die Konstante selbst (FIAON_FIRMA.telefon), nur noch für Verträge",
  // E-594 (18.12.2026): nur noch im Zweig „alt“ — für Verträge, die so angenommen wurden und wortgleich bleiben müssen.
  "shared/fiaon-global-widerruf.ts": "Belehrung angenommener Verträge (Telefon „alt“); neue Fassungen nennen die Hotline (E-594)",
  "shared/fiaon-global-angebot-kapital-c.ts": "Vertragspartner-Zeile angenommener Kapital-C-Verträge bis E-590; ab E-594 Hotline",
  "shared/fiaon-partner-crm.ts": "Filter: die eigene Nummer ist nie die eines Partners",
  // E-585 Nachtrag 9: in der Sperrliste — die tote Nummer darf nie als Absender gewählt werden.
  "server/lib/fiaon-softphone.ts": "Sperrliste der Absender (ABSENDER_GESPERRT): tot bzw. fremder Inhaber",
};
// E-609 (19.12.2026): auch der Kurzname „F.telefon“ (import { FIAON_FIRMA as F }) — genau so hatte E-585 fünf Dateien übersehen.
const TOT = [/\+41\s?44\s?244\s?93\s?01/, /41442449301/, /FIAON_FIRMA\.telefon\b/, /FIAON_FIRMA\.telefonTel\b/, /\bF\.telefon\b/, /\bF\.telefonTel\b/];

function dateien(rel: string): string[] {
  const voll = path.join(WURZEL, rel);
  let st;
  try { st = statSync(voll); } catch { return []; }
  if (st.isFile()) return [rel];
  const out: string[] = [];
  for (const n of readdirSync(voll)) {
    if (n === "node_modules" || n.startsWith(".")) continue;
    const kind = path.join(rel, n);
    const s = statSync(path.join(WURZEL, kind));
    if (s.isDirectory()) out.push(...dateien(kind));
    else if (/\.(ts|tsx|js|mjs|html|txt|json|css)$/.test(n) && !/\.(backup|bak)|backup_|pre-execute|routes-temp/.test(n)) out.push(kind);
  }
  return out;
}

type FiaonHotlineZeile = { land: string; landDe: string; landEn: string; anzeige: string; tel: string };

async function main(): Promise<void> {
  const { FIAON_HOTLINES, FIAON_FIRMA, hotlinesSatz } = await import("../shared/fiaon-firma");

  // ── (a) Die tote Nummer ────────────────────────────────────────────────────
  titel("(a) Die tote +41-Nummer steht nur noch in den Vertragsvorlagen");
  const funde: string[] = [];
  for (const d of ORDNER.flatMap(dateien)) {
    if (ERLAUBT[d] || d.startsWith("client/src/pages/agb-archiv/")) continue;
    const text = readFileSync(path.join(WURZEL, d), "utf8");
    if (TOT.some((r) => r.test(text))) funde.push(d);
  }
  ok("keine tote Nummer außerhalb der Erlaubt-Liste", funde.length === 0, funde.join(", "));
  ok("FIAON_FIRMA.hotline = erste Hotline", FIAON_FIRMA.hotline === FIAON_HOTLINES[0].anzeige && FIAON_FIRMA.hotlineTel === FIAON_HOTLINES[0].tel);
  ok("mindestens zwei Hotlines (Justin: „so viele wie möglich“)", FIAON_HOTLINES.length >= 2, String(FIAON_HOTLINES.length));
  ok("jede Hotline ist E.164 und passt zur Anzeige", FIAON_HOTLINES.every((h) => /^\+[1-9]\d{6,14}$/.test(h.tel) && h.anzeige.replace(/\s/g, "") === h.tel));

  // ── (b) Jede Hotline überall ───────────────────────────────────────────────
  const { llmsTxt } = await import("../server/lib/fiaon-llms");
  const { organisationLd, globalOrganisationLd, seoRahmen, seoRahmenBusiness } = await import("../server/lib/fiaon-seiten-seo");
  const { SUPPORT } = await import("../shared/fiaon-wissen");
  const { radarAbsender } = await import("../server/lib/fiaon-radar");
  const { fiaonDesignee } = await import("../shared/fiaon-global-irs");
  const { SEO_FRAGEN } = await import("../shared/fiaon-seo-fragen");
  const { KONTAKT_WOERTER } = await import("../client/src/i18n/kontakt");

  const orte = (liste: readonly { anzeige: string; tel: string; land: string }[]) => {
    const llms = llmsTxt();
    const schema = JSON.stringify([organisationLd(), organisationLd("business"), globalOrganisationLd("de"), globalOrganisationLd("en")]);
    const fuss = [seoRahmen("de").fuss, seoRahmen("en").fuss, seoRahmenBusiness("de").fuss, seoRahmenBusiness("en").fuss].join("\n");
    const kontaktDe = JSON.stringify((KONTAKT_WOERTER as any).de);
    const kontaktEn = JSON.stringify((KONTAKT_WOERTER as any).en);
    const faq = JSON.stringify(SEO_FRAGEN["/kontakt"] ?? []) + JSON.stringify(SEO_FRAGEN["/en/contact"] ?? []);
    const support = `${SUPPORT.telefon} ${(SUPPORT as any).telefonEn}`;
    const radar = radarAbsender().telefon;
    return liste.map((h) => ({
      h,
      llms: llms.includes(h.anzeige),
      schema: schema.includes(`"telephone":"${h.tel}"`),
      fuss: fuss.includes(h.anzeige),
      kontaktDe: kontaktDe.includes(h.anzeige),
      kontaktEn: kontaktEn.includes(h.anzeige),
      faq: faq.includes(h.anzeige),
      support: support.includes(h.anzeige),
      radar: radar.includes(h.anzeige),
    }));
  };

  titel("(b) Jede Hotline steht in llms.txt, Schema, Vorab-Fuß, Kontakt DE/EN, FAQ, Support-Wissen, Radar-Signatur");
  for (const z of orte(FIAON_HOTLINES)) {
    const fehlt = Object.entries(z).filter(([k, v]) => k !== "h" && v !== true).map(([k]) => k);
    ok(`${z.h.land} ${z.h.anzeige} überall`, fehlt.length === 0, `fehlt in: ${fehlt.join(", ")}`);
  }
  const us = FIAON_HOTLINES.find((h) => h.land === "US");
  ok("SS-4: Designee-Telefon = US-Hotline in US-Schreibweise", !!us && fiaonDesignee().telefon === `(${us.tel.slice(2, 5)}) ${us.tel.slice(5, 8)}-${us.tel.slice(8)}`, fiaonDesignee().telefon);
  ok("Satz mit allen Nummern (deutsch)", FIAON_HOTLINES.every((h) => hotlinesSatz("de").includes(h.anzeige)), hotlinesSatz("de"));

  // Bausteine der Oberfläche: die Hotline-Komponente steht an jedem Ort, wo früher die Nummer stand.
  const quelle = (p: string) => readFileSync(path.join(WURZEL, p), "utf8");
  for (const p of ["client/src/components/site/GlobalFuss.tsx", "client/src/components/site/GlobalNav.tsx", "client/src/components/site/GlobalGespraech.tsx", "client/src/pages/global-portal.tsx"]) {
    ok(`${path.basename(p)} zeigt <HotlineNummern />`, /<HotlineNummern\b/.test(quelle(p)));
  }
  ok("Komponente liest FIAON_HOTLINES (keine Nummer fest im Code)", /FIAON_HOTLINES\.map/.test(quelle("client/src/components/site/HotlineNummern.tsx"))
    && !/\+49 89|\+1 951/.test(quelle("client/src/components/site/HotlineNummern.tsx")));
  ok("Kontaktseite: eine Karte mit allen Hotlines", /SUPPORT\.hotlines\.map/.test(quelle("client/src/pages/site/kontakt.tsx")));
  ok("Kundenbereich-Hilfe: alle Hotlines", /SUPPORT\.hotlines\.map/.test(quelle("client/src/pages/app/Hilfe.tsx")));
  ok("Impressum: alle Hotlines (DE + EN)", (quelle("client/src/pages/impressum.tsx").match(/FIAON_HOTLINES\.map/g) ?? []).length >= 2);

  // ── (d) Verträge: neue Fassungen nennen die Hotline (E-594) ───────────────
  titel("(d) Verträge: neue Fassungen mit Hotline, angenommene Fassungen wortgleich");
  {
    // Nachtrag 8: die Aufrufe hier stehen als (Bedingung, Name) — vorher an ok(name, bedingung) übergeben, also immer grün.
    const pr = (bedingung: boolean, name: string) => ok(name, bedingung);
    const W = await import("../shared/fiaon-global-widerruf");
    const IA = await import("../shared/fiaon-global-angebot");
    const BG = await import("../shared/fiaon-global-angebot-begleit");
    const KC = await import("../shared/fiaon-global-angebot-kapital-c");
    const G = await import("../shared/fiaon-global");
    const PV = await import("../shared/fiaon-antrag-neu");
    const AW = await import("../shared/fiaon-auskunft-widerruf");
    const VP = await import("../shared/fiaon-vertrag-paket");
    const txt = (b: { abschnitte: { absaetze: string[] }[]; formular: { an: string } }) => JSON.stringify(b);
    pr(txt(W.globalWiderrufsbelehrung("de", "hotline")).includes(`Telefon: ${FIAON_FIRMA.hotline}`) && txt(W.globalWiderrufsbelehrung("en", "hotline")).includes(`phone: ${FIAON_FIRMA.hotline}`)
      && !txt(W.globalWiderrufsbelehrung("de", "hotline")).includes(FIAON_FIRMA.telefon), "Belehrung „hotline“: die Hauptnummer, nie die tote");
    pr(txt(W.globalWiderrufsbelehrung("de")) === txt(W.globalWiderrufsbelehrung("de", "alt")) && txt(W.globalWiderrufsbelehrung("de")).includes(FIAON_FIRMA.telefon),
      "Belehrung ohne Angabe = „alt“ (kein bestehender Aufrufer ändert still seinen Wortlaut)");
    const F = W.widerrufTelefonFuerFassung;
    pr(F(IA.ANGEBOT_FASSUNG) === "hotline" && F(BG.BEGLEIT_FASSUNG) === "hotline" && F(G.GLOBAL_VERTRAG_VERSION) === "hotline" && F(PV.ANTRAG_NEU_VERTRAG_FASSUNG) === "hotline"
      && F("IA-2026-10-23") === "alt" && F("IA-BEGLEIT-2026-10-23") === "alt" && F("2026-10-23") === "alt" && F("PV-2026-10-19") === "alt" && F("") === "alt",
      "Fassungen ab 2026-12-18 → Hotline; ältere → ihre bisherige Nummer");
    pr(KC.KAPITAL_C_TEMPO_FASSUNG === "E-594" && KC.kapitalCHotline({ tempoFassung: KC.KAPITAL_C_TEMPO_FASSUNG }) && !KC.kapitalCHotline({ tempoFassung: "E-590" }),
      "Kapital C: aktuelle Tempo-Fassung E-594 mit Hotline, E-590 ohne");
    pr(JSON.stringify(AW.AUSKUNFT_WIDERRUF).includes(FIAON_FIRMA.hotline) && !JSON.stringify(AW.AUSKUNFT_WIDERRUF).includes(FIAON_FIRMA.telefon) && !AW.AUSKUNFT_KONTAKT_ZEILE.includes(FIAON_FIRMA.telefon),
      "Bonitätsauskunft: Belehrung und Kontaktzeile mit Hotline");
    pr(VP.AGB_FASSUNG >= "2026-12-18" && (VP.AGB_FRUEHERE_FASSUNGEN as readonly string[]).includes("2026-10-19"), "AGB: neue Fassung, die vom 19.10.2026 im Archiv");
    const q = (d: string) => readFileSync(path.join(WURZEL, d), "utf8");
    pr(/globalWiderrufsbelehrung\(d\.sprache, "hotline"\)/.test(q("server/lib/fiaon-global-vertrag.ts")) && /anlage3Html\(d\.fassung\)/.test(q("server/lib/fiaon-global-angebot-vertrag.ts"))
      && /anlageHtml\(d\.fassung\)/.test(q("shared/fiaon-global-angebot-begleit.ts")) && /kapitalCWiderrufHtml\(d\.parameter\)/.test(q("shared/fiaon-global-angebot-kapital-c.ts"))
      && /globalWiderrufsbelehrung\("de", "hotline"\)/.test(q("shared/fiaon-antrag-neu-vertrag.ts")) && /hotlinesText\("de", ", "\)/.test(q("shared/fiaon-antrag-neu-vertrag.ts")),
      "Renderer: Global (neu), Individual/Begleit/Kapital C nach Fassung, Privat (neu) — Quelltext");

    // E-585 Nachtrag 8 (18.12.2026): London ist da. Kapital C wird nach der Annahme aus der Vorlage neu erzeugt — darum nennt
    // die Fassung den FESTGESCHRIEBENEN Stand (VERTRAG_HOTLINES), nie FIAON_HOTLINES live.
    const FF = await import("../shared/fiaon-firma");
    const stand = FF.VERTRAG_HOTLINES["2026-12-18"];
    pr(stand.length === 4 && stand.some((h) => h.tel === "+442045382727") && stand.every((h) => FIAON_HOTLINES.some((x) => x.tel === h.tel && x.anzeige === h.anzeige)),
      "Vertragsstand 2026-12-18: DE, London, Miami, Kalifornien — gleich der heutigen Liste");
    pr(/hotlinesTextStand\("2026-12-18", "de", ", "\)/.test(q("shared/fiaon-global-angebot-kapital-c.ts")) && !/hotlinesText\(/.test(q("shared/fiaon-global-angebot-kapital-c.ts")),
      "Kapital C liest den festgeschriebenen Stand, nicht die Live-Liste");
    // Sabotage: kommt später eine Nummer in FIAON_HOTLINES dazu, bleibt der Vertragstext gleich.
    const vorher = FF.hotlinesTextStand("2026-12-18", "de", ", ");
    (FIAON_HOTLINES as FiaonHotlineZeile[]).push({ land: "AT", landDe: "Österreich", landEn: "Austria", anzeige: "+43 1 000 0000", tel: "+4310000000" });
    pr(FF.hotlinesTextStand("2026-12-18", "de", ", ") === vorher && FF.hotlinesText("de").includes("+43 1 000 0000"),
      "neue Nummer in der Live-Liste ändert den Vertragsstand NICHT (Sabotage)");
    (FIAON_HOTLINES as FiaonHotlineZeile[]).pop();
    pr(FIAON_HOTLINES.some((h) => h.land === "GB" && h.tel === "+442045382727"), "London steht in FIAON_HOTLINES (Website, Portal, Mails, Schema, llms)");
  }

  // ── (c) Sabotage ───────────────────────────────────────────────────────────
  titel("(c) Sabotage: eine Nummer, die nirgends eingebaut ist, wird erkannt");
  const fremd = { land: "GB", landDe: "Großbritannien", landEn: "United Kingdom", anzeige: "+44 20 0000 0000", tel: "+442000000000" };
  const s = orte([fremd])[0];
  ok("fremde Nummer fehlt in llms/Schema/Fuß/Kontakt → würde rot", !s.llms && !s.schema && !s.fuss && !s.kontaktDe && !s.kontaktEn);

  console.log(`\n${rot === 0 ? "GRÜN" : "ROT"} — ${gruen} ok, ${rot} rot`);
  process.exit(rot === 0 ? 0 : 1);
}

main().catch((e) => { console.error("ABBRUCH:", e); process.exit(1); });
