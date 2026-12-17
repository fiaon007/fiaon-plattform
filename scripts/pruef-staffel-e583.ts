// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: ZWEITE HONORAR-STAFFEL „E-583“ — FLACH 1,5 % AUF DEN GANZEN RAHMEN (Register E-583, 17.12.2026)
//
// Rein, ohne Datenbank und ohne Netz. Alle Daten sind MUSTER (Repo öffentlich): Max Mustermann, Muster Partner LLC, *.example.
//
//   1 Die Staffel E-583: 1,5 % auf den gesamten Rahmen gegen eine UNABHÄNGIGE Nachrechnung (Cent-genau, BigInt), volle zehn Euro,
//     Mindesthonorar wie E-505, fällt nie mit steigendem Rahmen; die Zahlen selbst eingefroren
//   2 E-505 unverändert: dieselben Zahlen wie im Register (Vorgabe UND ausdrücklich „E-505“), Regler-Texte wortgleich, Honorarrechner
//     der Website rechnet weiter E-505
//   3 Fassung lesen: bekannte Fassung gilt, unbekannte/fehlende → E-505 (auch „__proto__“, „toString“), zweiter Lauf behält die
//     Staffel des Angebots (Basis), nur eine ausdrücklich genannte stellt um; stabil beim erneuten Lesen
//   4 Seite: Kundensicht des Servers trägt die Staffel, der Regler rechnet je Rasterpunkt E-583 (dieselbe Rechnung wie Seite und
//     Server), Klappe „So berechnen wir das Erfolgshonorar“ zeigt „1,5 % auf den gesamten Rahmen“ statt Stufen, Wortwand
//   5 Vertrag, Übersicht, Anfrage („Ihre Auswahl“) und Annahme/Teil 2 rechnen E-583; Prüfsumme folgt der Staffel und ist stabil
//   6 Skript angebot-kapital-anlegen.ts: Vorschau mit E-583 / ohne Staffel / unbekannter Staffel (echter Lauf, ohne Datenbank),
//     zweiter Lauf schickt ohne genannte Staffel den Regler OHNE Staffel an den Server (Gegenprobe: mit Staffel würde er umstellen)
//
//   sh ~/Desktop/FIAON/10_Nacharbeit/werkzeuge/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-staffel-e583.ts
//   (oder: env -i HOME="$HOME" PATH="$PATH" TZ=Europe/Berlin DATABASE_URL=postgresql://x@127.0.0.1:1/x node_modules/.bin/tsx scripts/pruef-staffel-e583.ts)
//   Exit 1 bei Fehlern.
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";

for (const k of ["BREVO_API_KEY", "MAKE_WEBHOOK_URL", "OPENAI_API_KEY"]) if (process.env[k]) { console.error(`ABBRUCH: ${k} ist gesetzt.`); process.exit(3); }
process.env.DATABASE_URL = "postgres://pruefstand:ohne@127.0.0.1:1/keine-datenbank";
globalThis.fetch = (async () => { throw new Error("Prüfstand: kein Netz"); }) as typeof fetch;

const WURZEL = path.resolve(import.meta.dirname ?? ".", "..");
let gut = 0; const rot: string[] = [];
function ok(bed: unknown, text: string, fund: unknown = ""): void { if (bed) { gut++; return; } rot.push(text); console.log(`  ROT   ${text}${fund !== "" ? `  →  ${typeof fund === "string" ? fund : JSON.stringify(fund).slice(0, 500)}` : ""}`); }
const abschnitt = (t: string) => console.log(`\n── ${t} ${"─".repeat(Math.max(0, 72 - t.length))}`);

const C = await import("../shared/fiaon-global-angebot-kapital-c");
const SA = await import("../shared/fiaon-global-angebot-kapital-c-anfrage");
const V = await import("../shared/fiaon-global-verkauf");
const SZ = await import("../shared/fiaon-global-saetze");
const W = await import("../shared/fiaon-global-wortregeln");
const KS = await import("../server/lib/fiaon-global-angebot-kapital-c");

// ── Musterdaten ──────────────────────────────────────────────────────────────
const KURS = 1.0733;
const KUNDE_ROH = { art: "privat", anrede: "Herr", vorname: "Max", nachname: "Mustermann", geburtsdatum: "1980-01-15", geburtsort: "Musterstadt", staatsangehoerigkeit: "deutsch",
  strasse: "Musterweg 1", plz: "12345", ort: "Musterstadt", land: "DE", email: "max.mustermann@beispiel.example", telefon: "", ausweise: [] as unknown[] };
const BUERGIN = { name: "Muster Partner LLC", bundesstaat: "Florida", anschrift: "1 Example Way, Miami, FL 33100, USA", registernummer: "L00000000000", vertreter: "Erika Muster", funktion: "Manager" };
const REGLER = { minUsd: 250_000, maxUsd: 950_000, schrittUsd: 10_000, gewaehltUsd: 500_000 };
const parMit = (extra: Record<string, unknown>) => C.kapitalCParameterAus({ ...C.KAPITAL_C_VORGABEN, kursUsdJeEur: KURS, kursDatum: "2026-12-16", buerginAktiv: true, unterschriftFrei: true, ...extra } as any);
const kk = C.kapitalCKundePruefen(KUNDE_ROH, { ohneAusweis: true });
if (!kk.ok) { console.error("Musterkunde ungültig:", kk.error); process.exit(1); }
const daten = (parameter: ReturnType<typeof parMit>) => ({ ref: "FIAON-IA-CMUSTER", fassung: C.KAPITAL_C_FASSUNG, kunde: kk.kunde, buergin: BUERGIN, parameter, gueltigBis: "2099-12-31" });
const zeile = (parameter: unknown, status = "offen") => ({ id: 1, angebot_ref: "FIAON-IA-CMUSTER", fassung: C.KAPITAL_C_FASSUNG, status, kunde: KUNDE_ROH, parameter, buergin: BUERGIN, gueltig_bis: "2099-12-31", updated_at_txt: "x" }) as any;
const flach = (s: string) => s.replace(/\s+/g, " ");
const ohneHtml = (h: string) => flach(h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'"));
const eur = (cents: number) => flach(C.kapitalCEur(cents));
/** Unabhängig: 1,5 % von usd US-Dollar in Euro-Cent zum Kurs, auf volle zehn Euro (kaufmännisch, BigInt), mindestens 2.990 €. */
function e583Unabhaengig(usd: number, kurs: number): number {
  // Honorar in Cent US-$ = usd · 1,5 = usd · 3 / 2; in Euro-Cent / kurs. Kurs auf 1/10.000 genau als ganze Zahl.
  const k = BigInt(Math.round(kurs * 10_000));
  const zaehler = BigInt(usd) * 3n * 10_000n; const nenner = 2n * k; // Euro-Cent = zaehler / nenner
  const zehner = (zaehler * 2n + nenner * 1_000n) / (nenner * 2_000n); // round(eurCent / 1.000)
  return Math.max(299_000, Number(zehner) * 1_000);
}

{
  abschnitt("1 Die Staffel E-583 — 1,5 % auf den gesamten Rahmen");
  ok(JSON.stringify(C.KAPITAL_C_STAFFEL_E583) === JSON.stringify({ fassung: "E-583", stufen: [{ bisUsd: 1_000_000, bp: 150 }], mindestCents: 299_000, rundungCents: 1_000 }), "Staffel E-583 eingefroren (1,5 %, Mindesthonorar 2.990 €, volle zehn Euro)");
  ok(C.KAPITAL_C_STAFFEL_E583.mindestCents === C.KAPITAL_C_STAFFEL.mindestCents && C.KAPITAL_C_STAFFEL_E583.mindestCents === SZ.SAETZE_ERFOLG_MIN_CENTS, "Mindesthonorar wie E-505 (und wie die festen Sätze)");
  // Die Musterwerte (Regler 250.000 … 950.000 US-$, Kurs 1,0733): 3.750 $ → 3.490 €, 7.500 $ → 6.990 €, 14.250 $ → 13.280 €.
  const SOLL: [number, number][] = [[250_000, 349_000], [500_000, 699_000], [950_000, 1_328_000]];
  for (const [usd, cents] of SOLL) {
    ok(C.kapitalCStaffelHonorarCents(usd, KURS, "E-583") === cents, `E-583: ${usd.toLocaleString("de-DE")} US-$ → ${(cents / 100).toLocaleString("de-DE")} €`, C.kapitalCStaffelHonorarCents(usd, KURS, "E-583"));
    ok(e583Unabhaengig(usd, KURS) === cents, `Gegenprobe unabhängig (BigInt): ${usd.toLocaleString("de-DE")} US-$`, e583Unabhaengig(usd, KURS));
  }
  let schief = 0; const beispiele: string[] = [];
  for (const kurs of [0.9, 1, KURS, 1.1165, 1.3]) for (let usd = 10_000; usd <= 1_500_000; usd += 1_000) {
    const a = C.kapitalCStaffelHonorarCents(usd, kurs, "E-583"); const b = e583Unabhaengig(usd, kurs);
    if (a !== b) { schief++; if (beispiele.length < 3) beispiele.push(`${usd}@${kurs}: ${a} ≠ ${b}`); }
  }
  ok(schief === 0, "E-583 = unabhängige Nachrechnung für 10.000 … 1,5 Mio. US-$ (1.000er-Schritte, fünf Kurse)", beispiele);
  ok(C.kapitalCStaffelHonorarCents(100_000, KURS, "E-583") === 299_000 && C.kapitalCStaffelHonorarCents(10_000, KURS, "E-583") === 299_000, "Mindesthonorar greift bei kleinen Rahmen (100.000 US-$ = 1.398 € → 2.990 €)");
  ok(C.kapitalCStaffelHonorarCents(220_000, KURS, "E-583") === 307_000, "Knapp über der Schwelle: 220.000 US-$ → 3.070 € (1,5 %, nicht mehr das Minimum)", C.kapitalCStaffelHonorarCents(220_000, KURS, "E-583"));
  for (const kurs of [0.9, 1, KURS, 1.3]) {
    let vorher = 0; let faellt = 0;
    for (let usd = 10_000; usd <= 1_000_000; usd += 1_000) { const h = C.kapitalCStaffelHonorarCents(usd, kurs, "E-583"); if (h < vorher) faellt++; vorher = h; }
    ok(faellt === 0, `E-583 fällt nie mit steigendem Rahmen (Kurs ${kurs})`, faellt);
  }
  ok([250_000, 255_000, 731_000, 950_000].every((u) => C.kapitalCStaffelHonorarCents(u, KURS, "E-583") % 1_000 === 0), "Honorar immer auf volle zehn Euro");
  ok(C.kapitalCStaffelHonorarCents(1_500_000, KURS, "E-583") === e583Unabhaengig(1_500_000, KURS), "Über 1 Mio. US-$ läuft derselbe Satz weiter (flach)");
  // Im Schnitt genau 1,5 % (bis auf die Rundung auf zehn Euro) — sobald das Mindesthonorar nicht greift.
  let neben = 0;
  for (let usd = 250_000; usd <= 950_000; usd += 10_000) { const h = C.kapitalCStaffelHonorarCents(usd, KURS, "E-583"); if (Math.abs(h - (usd * 1.5) / KURS) > 500) neben++; }
  ok(neben === 0, "Im ganzen Regler (250.000 … 950.000) höchstens 5 € neben genau 1,5 %", neben);
}

{
  abschnitt("2 E-505 unverändert — Zahlen, Texte, Honorarrechner der Website");
  ok(JSON.stringify(C.KAPITAL_C_STAFFEL) === JSON.stringify({ fassung: "E-505", stufen: [{ bisUsd: 100_000, bp: 500 }, { bisUsd: 250_000, bp: 300 }, { bisUsd: 500_000, bp: 200 }, { bisUsd: 1_000_000, bp: 150 }], mindestCents: 299_000, rundungCents: 1_000 }), "Staffel E-505 eingefroren");
  const SOLL505: [number, number][] = [[50_000, 299_000], [75_000, 336_000], [100_000, 448_000], [150_000, 582_000], [200_000, 717_000], [250_000, 851_000], [500_000, 1_299_000], [1_000_000, 1_970_000]];
  for (const [usd, cents] of SOLL505) ok(C.kapitalCStaffelHonorarCents(usd, 1.1165) === cents && C.kapitalCStaffelHonorarCents(usd, 1.1165, "E-505") === cents, `E-505 (Vorgabe und ausdrücklich): ${usd.toLocaleString("de-DE")} US-$ → ${(cents / 100).toLocaleString("de-DE")} €`);
  ok([250_000, 500_000, 950_000].every((u) => C.kapitalCStaffelHonorarCents(u, KURS) !== C.kapitalCStaffelHonorarCents(u, KURS, "E-583")), "Gegenprobe: E-505 und E-583 rechnen im Muster-Regler verschieden");
  // Der Honorarrechner der Website bleibt bei E-505 (Auftrag): verkaufPreis = Staffel ohne Fassung.
  for (const usd of [250_000, 500_000, 950_000]) ok(V.verkaufPreis(usd, KURS).erfolgCents === C.kapitalCStaffelHonorarCents(usd, KURS, "E-505"), `Honorarrechner der Website: ${usd.toLocaleString("de-DE")} US-$ nach E-505`);
  // Regler-Texte E-505 wortgleich wie vor E-583 (Stufen bis zur Obergrenze, der Satz „Je größer …“; geschützte Leerzeichen geglättet).
  const t505 = C.kapitalCRahmenTexte({ ...parMit({}), rahmenWahl: { ...REGLER, staffel: "E-505" } });
  ok(flach(JSON.stringify(t505.staffelZeilen)) === JSON.stringify([
    { teil: "für die ersten 100.000 US-$", satz: "5 %" }, { teil: "für den Teil von 100.000 US-$ bis 250.000 US-$", satz: "3 %" },
    { teil: "für den Teil von 250.000 US-$ bis 500.000 US-$", satz: "2 %" }, { teil: "für den Teil von 500.000 US-$ bis 950.000 US-$", satz: "1,5 %" },
  ]), "E-505: Stufen-Zeilen wortgleich", t505.staffelZeilen);
  ok(flach(t505.staffelFuss) === "Je größer Ihr Rahmen, desto kleiner der Satz. Umgerechnet zum Kurs Ihres Angebots, auf volle zehn Euro gerundet, mindestens 2.990 €. Endpreis.", "E-505: Satz unter den Stufen wortgleich", t505.staffelFuss);
  const tUnbek = C.kapitalCRahmenTexte({ ...parMit({}), rahmenWahl: { ...REGLER, staffel: "E-999" } });
  ok(JSON.stringify(tUnbek) === JSON.stringify(t505), "Unbekannte Fassung in den Texten: wie E-505");
}

{
  abschnitt("3 Fassung lesen — bekannt gilt, unbekannt/fehlend → E-505, zweiter Lauf behält die Staffel");
  ok(C.kapitalCStaffelBekannt("E-505") && C.kapitalCStaffelBekannt("E-583") && !["E-999", "", null, undefined, 583, "__proto__", "toString", "constructor", "e-583", " E-583"].some((x) => C.kapitalCStaffelBekannt(x)), "Bekannt sind genau „E-505“ und „E-583“");
  for (const x of ["E-999", "__proto__", "toString", "", undefined]) ok(C.kapitalCStaffelHonorarCents(500_000, KURS, x as any) === C.kapitalCStaffelHonorarCents(500_000, KURS), `Unbekannte Fassung ${JSON.stringify(x) ?? "undefined"} rechnet wie E-505`);
  const W583 = C.kapitalCRahmenWahlAus({ ...REGLER, staffel: "E-583" });
  ok(W583?.staffel === "E-583" && W583.gewaehltUsd === 500_000, "Vorgabe mit „E-583“ gelesen", W583);
  ok(C.kapitalCRahmenWahlAus({ ...REGLER })?.staffel === "E-505", "Ohne Staffel (neues Angebot): E-505");
  ok(C.kapitalCRahmenWahlAus({ ...REGLER, staffel: "E-999" })?.staffel === "E-505" && C.kapitalCRahmenWahlAus({ ...REGLER, staffel: "__proto__" })?.staffel === "E-505", "Unbekannte Staffel (neues Angebot): E-505");
  ok(C.kapitalCRahmenWahlAus({ ...REGLER }, W583)?.staffel === "E-583", "Zweiter Lauf ohne Staffel: die des Angebots bleibt (E-583)");
  ok(C.kapitalCRahmenWahlAus({ ...REGLER, staffel: "E-999" }, W583)?.staffel === "E-583", "Zweiter Lauf mit unbekannter Staffel: die des Angebots bleibt (E-583)");
  ok(C.kapitalCRahmenWahlAus({ ...REGLER, staffel: "E-505" }, W583)?.staffel === "E-505" && C.kapitalCRahmenWahlAus({ ...REGLER, staffel: "E-583" }, { ...W583!, staffel: "E-505" })?.staffel === "E-583", "Nur eine ausdrücklich genannte bekannte Staffel stellt um (beide Richtungen)");
  ok(C.kapitalCRahmenWahlAus({ ...REGLER, gewaehltUsd: 300_000 }, { ...W583!, gewaehltUsd: 700_000 })?.gewaehltUsd === 700_000, "Die Wahl des Kunden bleibt weiter (E-505-Regel unverändert)");
  // Über die Parameter (so liest der Server jede Zeile und so nimmt kapitalCAendern einen zweiten Lauf).
  const P583 = parMit({ rahmenWahl: { ...REGLER, staffel: "E-583" } });
  ok(P583.rahmenWahl?.staffel === "E-583" && P583.erfolgCents === 699_000 && P583.betragCents === C.kapitalCRahmenEuroCents(500_000, KURS), "Parameter mit E-583: Honorar 6.990 € aus dem Stand, Betrag zum Kurs", [P583.erfolgCents, P583.betragCents]);
  ok(JSON.stringify(C.kapitalCParameterAus(P583)) === JSON.stringify(P583), "Erneutes Lesen ändert nichts (stabil)");
  const P2 = C.kapitalCParameterAus({ rahmenWahl: { ...REGLER } } as any, P583);
  ok(P2.rahmenWahl?.staffel === "E-583" && P2.erfolgCents === 699_000, "Parameter: zweiter Lauf ohne Staffel behält E-583 samt Honorar", [P2.rahmenWahl?.staffel, P2.erfolgCents]);
  const P3 = C.kapitalCParameterAus({ unterschriftFrei: false } as any, P583);
  ok(P3.rahmenWahl?.staffel === "E-583" && P3.erfolgCents === 699_000, "Parameter: Änderung ohne Regler (z. B. Unterschrift) behält E-583");
  const Punb = C.kapitalCParameterAus({ ...P583, rahmenWahl: { ...REGLER, staffel: "E-999" } } as any);
  ok(Punb.rahmenWahl?.staffel === "E-505" && Punb.erfolgCents === C.kapitalCStaffelHonorarCents(500_000, KURS), "Gespeicherte unbekannte Staffel (ohne Basis): E-505");
}

{
  abschnitt("4 Seite — Kundensicht, Regler je Rasterpunkt, Klappe „So berechnen wir das Erfolgshonorar“");
  const P583 = parMit({ rahmenWahl: { ...REGLER, staffel: "E-583" } });
  const s = (await KS.kapitalCKundenSicht("T583", zeile(P583))).body as any;
  ok(s.rahmen?.staffel === "E-583" && s.rahmen.gewaehltUsd === 500_000 && s.konditionen?.kursUsdJeEur === KURS, "Kundensicht: der Regler trägt die Staffel des Angebots", s.rahmen);
  // So rechnet die Seite beim Schieben (business-angebot-kapital-c.tsx) — und so speichert der Server (kapitalCRahmenAnwenden).
  let schief = 0;
  for (let u = REGLER.minUsd; u <= REGLER.maxUsd; u += REGLER.schrittUsd) {
    const seite = C.kapitalCStaffelHonorarCents(u, s.konditionen.kursUsdJeEur, s.rahmen.staffel);
    const server = C.kapitalCRahmenAnwenden(P583, u).erfolgCents;
    if (seite !== server || server !== e583Unabhaengig(u, KURS)) schief++;
  }
  ok(schief === 0, "Regler-Wechsel: Seite = Server = 1,5 % für jeden der 71 Rasterpunkte", schief);
  const tsx = readFileSync(path.join(WURZEL, "client/src/pages/business-angebot-kapital-c.tsx"), "utf8");
  ok(/kapitalCStaffelHonorarCents\(usd,\s*k\.kursUsdJeEur,\s*R\.staffel\)/.test(tsx), "Quelltext der Seite: der Regler rechnet mit R.staffel (nicht mit der Vorgabe)");
  ok(!/kapitalCStaffelHonorarCents\([^)]*kursUsdJeEur\)/.test(tsx), "Quelltext der Seite: kein Aufruf ohne Staffel mehr");
  const srv = readFileSync(path.join(WURZEL, "server/lib/fiaon-global-angebot-kapital-c.ts"), "utf8");
  ok(/const neuPar = kapitalCRahmenAnwenden\(d\.parameter, usd\)/.test(srv), "Server (Regler speichern): rechnet über kapitalCRahmenAnwenden mit den Parametern des Angebots");
  const T = s.seite.rahmen;
  ok(T.staffelZeilen.length === 1 && T.staffelZeilen[0].teil === "auf den gesamten Rahmen" && flach(T.staffelZeilen[0].satz) === "1,5 %", "Klappe: EINE Zeile „auf den gesamten Rahmen — 1,5 %“ statt der Stufen", T.staffelZeilen);
  ok(flach(T.staffelFuss) === "1,5 % auf den gesamten Rahmen — ein fester Satz, gleich welchen Rahmen Sie wählen. Umgerechnet zum Kurs Ihres Angebots, auf volle zehn Euro gerundet, mindestens 2.990 €. Endpreis.", "Klappe: Satz darunter nennt 1,5 % auf den gesamten Rahmen", T.staffelFuss);
  ok(!/Je größer|desto kleiner|für die ersten|für den Teil/.test(JSON.stringify(T)), "Klappe: kein Wort von Stufen");
  const t505 = C.kapitalCRahmenTexte({ ...P583, rahmenWahl: { ...P583.rahmenWahl!, staffel: "E-505" } });
  const ohneKlappe = (x: any) => { const { staffelZeilen: _z, staffelFuss: _f, ...rest } = x; return JSON.stringify(rest); };
  ok(ohneKlappe(T) === ohneKlappe(t505), "Alle anderen Regler-Texte gleich wie bei E-505");
  const rt = flach([...T.staffelZeilen.flatMap((z: any) => [z.teil, z.satz]), T.staffelFuss].join(" · "));
  ok(!/\bbis zu\b/i.test(rt) && !/\bgarantier/i.test(rt), "Klappe: kein „bis zu“, kein „garantiert“");
  const wand = W.globalWortPruefen(rt, ["aufgabe_an_betreuer"]);
  ok(wand.length === 0, "Klappe: Wortwand", wand);
  // Investition und Karte oben zeigen das Honorar nach E-583.
  const seite = C.kapitalCSeite(daten(P583));
  ok(flach(seite.investition.zeile).includes(eur(699_000)), "Investition: Erfolgshonorar 6.990 €", seite.investition.zeile);
}

{
  abschnitt("5 Vertrag, Übersicht, Anfrage („Ihre Auswahl“) und Annahme rechnen E-583");
  const P950 = parMit({ rahmenWahl: { ...REGLER, gewaehltUsd: 950_000, staffel: "E-583" } });
  const P950alt = parMit({ rahmenWahl: { ...REGLER, gewaehltUsd: 950_000, staffel: "E-505" } });
  const d = daten(P950); const dAlt = daten(P950alt);
  const vertrag = ohneHtml(C.kapitalCRumpfHtml(d, null));
  ok(vertrag.includes(`Erfolgshonorar von ${eur(1_328_000)} fällig`) && vertrag.includes("950.000 US-$"), "Vertrag Ziffer 6: Erfolgshonorar 13.280 € beim Rahmen 950.000 US-$");
  ok(!/Je größer|desto kleiner|Staffel/.test(vertrag), "Vertrag nennt keine Stufen (nur den Betrag)");
  ok(KS.kapitalCTextHash(d) !== KS.kapitalCTextHash(dAlt), "Prüfsumme folgt der Staffel (E-583 ≠ E-505 beim selben Rahmen)");
  ok(KS.kapitalCTextHash(d) === KS.kapitalCTextHash(daten(C.kapitalCParameterAus(P950))), "Prüfsumme stabil beim erneuten Lesen");
  const ueb = flach(JSON.stringify(C.kapitalCBestellUebersicht(d, 10)));
  ok(ueb.includes(`${eur(1_328_000)} Erfolgshonorar`), "Übersicht über dem Knopf: 13.280 €");
  // „Ihre Auswahl“ (E-550): Seite live, Eingangsmail, Chefbüro — dieselbe reine Rechnung.
  const aus = SA.kapitalCAnfrageAuswahl(SA.kapitalCAuswahlBasis(d), { usd: 250_000, laufzeitJahre: 10, fastTrack: true });
  ok(aus.zeilen.some((z) => flach(z.wert) === `${eur(349_000)} Erfolgshonorar einschließlich Bürgschaft`), "Anfrage „Ihre Auswahl“ bei 250.000 US-$: 3.490 €", aus.zeilen);
  const PA = parMit({ datenVomKunden: true, fastTrackWahl: true, pruefAnfrage: true, unterschriftFrei: false, rahmenWahl: { ...REGLER, staffel: "E-583" } });
  const sPA = (await KS.kapitalCKundenSicht("T583A", zeile(PA))).body as any;
  ok(sPA.pruefAnfrage?.basis?.rahmenWahl?.staffel === "E-583", "Kundensicht mit Prüfung vor dem Auftrag: die Basis trägt die Staffel", sPA.pruefAnfrage?.basis?.rahmenWahl);
  const ausSeite = sPA.pruefAnfrage ? SA.kapitalCAnfrageAuswahl(sPA.pruefAnfrage.basis, { usd: 950_000, laufzeitJahre: 10, fastTrack: true }) : { zeilen: [] };
  ok(ausSeite.zeilen.some((z: any) => flach(z.wert).startsWith(eur(1_328_000))), "„Ihre Auswahl“ live auf der Seite bei 950.000 US-$: 13.280 €", ausSeite.zeilen);
  // Annahme / Teil 2: ein angenommener Vertrag liest seine Staffel aus den gespeicherten Parametern — Teil 2 nach E-583.
  const dz = KS.kapitalCDatenAus(zeile(P950, "angenommen"));
  ok(dz.parameter.rahmenWahl?.staffel === "E-583" && dz.parameter.erfolgCents === 1_328_000, "Angenommene Zeile: Staffel und Honorar bleiben E-583", [dz.parameter.rahmenWahl?.staffel, dz.parameter.erfolgCents]);
  const t2 = C.kapitalCTeil2Pruefen({ status: "angenommen", parameter: dz.parameter, angenommenAm: "2026-12-17", heute: "2026-12-20", teil1Bezahlt: true, vorhanden: null }, { datum: "2026-12-19" });
  ok(t2.ok && t2.daten.betragCents === 1_328_000, "Rechnung Teil 2 (Erfolgshonorar): 13.280 €", t2);
}

{
  abschnitt("6 Skript angebot-kapital-anlegen.ts — Vorschau und zweiter Lauf");
  const ordner = mkdtempSync(path.join(os.tmpdir(), "pruef-e583-"));
  const datei = (name: string, staffel: unknown) => {
    const rahmenWahl: Record<string, unknown> = { ...REGLER }; if (staffel !== undefined) rahmenWahl.staffel = staffel;
    const p = path.join(ordner, `${name}.json`);
    writeFileSync(p, JSON.stringify({ fassung: "IA-KAPITAL-MUSTER-C", gueltigBis: "2099-12-31",
      kunde: { art: "privat", anrede: "Herr", vorname: "Max", nachname: "Mustermann", email: "max.mustermann@beispiel.example", telefon: "" }, buergin: BUERGIN,
      parameter: { kursUsdJeEur: KURS, kursDatum: "2026-12-16", buerginAktiv: true, buerginStandAm: "2026-12-16", datenVomKunden: true, fastTrackWahl: true, unterschriftFrei: false, rahmenWahl } }));
    return p;
  };
  const lauf = (p: string) => spawnSync(path.join(WURZEL, "node_modules/.bin/tsx"), [path.join(WURZEL, "scripts/angebot-kapital-anlegen.ts"), "--datei", p, "--vorschau", `${p}.html`],
    { cwd: WURZEL, encoding: "utf8", timeout: 120_000, env: { HOME: process.env.HOME ?? "", PATH: process.env.PATH ?? "", TZ: "Europe/Berlin", DOTENV_CONFIG_PATH: "/dev/null", DATABASE_URL: "postgresql://x@127.0.0.1:1/x" } });
  try {
    const r1 = lauf(datei("mit", "E-583"));
    ok(r1.status === 0, "Vorschau mit „E-583“ läuft durch", (r1.stderr || r1.stdout).slice(-400));
    ok(/Erfolgshonorar nach Staffel: 3\.490 € \(unten\) … 6\.990 € \(Stand\) … 13\.280 € \(oben\)/.test(flach(r1.stdout)), "Vorschau: 3.490 € / 6.990 € / 13.280 € (250k / 500k / 950k)", r1.stdout.split("\n").find((z) => z.startsWith("Regler")) ?? "");
    ok(/Honorar-Staffel: E-583 \(aus der Datei\) · Seite: auf den gesamten Rahmen 1,5 % · 1,5 % auf den gesamten Rahmen/.test(flach(r1.stdout)), "Vorschau: Staffel und der Satz der Kundenseite stehen in der Ausgabe");
    ok(/bei Eintragung 6\.990,00 €/.test(flach(r1.stdout)), "Vorschau: Erfolgshonorar beim Stand 6.990 €");
    let html = ""; try { html = ohneHtml(readFileSync(`${path.join(ordner, "mit.json")}.html`, "utf8")); } catch { /* unten rot */ }
    ok(html.includes(`Erfolgshonorar von ${eur(699_000)} fällig`), "Vorschau-Vertrag (Ziffer 6): 6.990 €");
    const r2 = lauf(datei("ohne", undefined));
    ok(r2.status === 0 && /Honorar-Staffel: E-505 \(ohne Angabe — ein offenes Angebot behält beim Nachtragen seine Staffel\)/.test(flach(r2.stdout)), "Vorschau ohne Staffel: E-505, mit Hinweis auf das offene Angebot", r2.stdout.split("\n").find((z) => z.includes("Staffel")) ?? r2.stderr.slice(-300));
    const r3 = lauf(datei("unbekannt", "E-999"));
    ok(r3.status === 0 && /„E-999“ gibt es nicht \(bekannt: E-505, E-583\)/.test(r3.stdout), "Vorschau mit unbekannter Staffel: laute Warnung", r3.stdout.split("\n").find((z) => z.includes("Staffel")) ?? "");
  } finally { rmSync(ordner, { recursive: true, force: true }); }
  // Zweiter Lauf (Nachtragen): ohne genannte Staffel geht der Regler OHNE Staffel an kapitalCAendern — so bleibt die des Angebots.
  const skript = readFileSync(path.join(WURZEL, "scripts/angebot-kapital-anlegen.ts"), "utf8");
  ok(/const rahmenOhneStaffel = w583 && !staffelGenannt \? \{ rahmenWahl: \{ minUsd: w583\.minUsd, maxUsd: w583\.maxUsd, schrittUsd: w583\.schrittUsd, gewaehltUsd: w583\.gewaehltUsd \} \} : \{\};/.test(skript)
    && /kapitalCAendern\(Number\(offen\.id\), \{[^\n]*\.\.\.rahmenOhneStaffel \} as typeof parameter/.test(skript), "Skript: zweiter Lauf schickt ohne genannte Staffel den Regler ohne Staffel");
  ok(/if \(produktion && staffelNachher && staffelNachher !== SC\.KAPITAL_C_STAFFEL\.fassung\)[\s\S]{0,120}produktionKenntStand\(\)/.test(skript), "Skript: mit --produktion und E-583 nur, wenn die Produktion diesen Stand fährt");
  // Nachgestellt ohne Datenbank: so rechnet kapitalCAendern (kapitalCParameterAus mit dem alten Angebot als Basis).
  const alt = parMit({ rahmenWahl: { ...REGLER, gewaehltUsd: 700_000, staffel: "E-583" } });
  const ausDatei = C.kapitalCNeuesAngebotParameter({ ...C.KAPITAL_C_VORGABEN, kursUsdJeEur: KURS, kursDatum: "2026-12-16", rahmenWahl: { ...REGLER } } as any);
  const w = ausDatei.rahmenWahl!;
  const geschickt = { ...ausDatei, rahmenWahl: { minUsd: w.minUsd, maxUsd: w.maxUsd, schrittUsd: w.schrittUsd, gewaehltUsd: w.gewaehltUsd } };
  const neu = C.kapitalCParameterAus(geschickt as any, alt);
  ok(neu.rahmenWahl?.staffel === "E-583" && neu.rahmenWahl.gewaehltUsd === 700_000 && neu.erfolgCents === e583Unabhaengig(700_000, KURS), "Zweiter Lauf ohne Staffel: E-583 und die Wahl des Kunden bleiben, Honorar nach E-583", [neu.rahmenWahl, neu.erfolgCents]);
  const gegen = C.kapitalCParameterAus(ausDatei as any, alt);
  ok(gegen.rahmenWahl?.staffel === "E-505", "Gegenprobe: mit der Vorgabe-Staffel der Datei hätte der Lauf still auf E-505 umgestellt — darum geht sie nicht mit");
  const ausdruecklich = C.kapitalCParameterAus(C.kapitalCNeuesAngebotParameter({ ...C.KAPITAL_C_VORGABEN, kursUsdJeEur: KURS, kursDatum: "2026-12-16", rahmenWahl: { ...REGLER, staffel: "E-583" } } as any) as any, parMit({ rahmenWahl: { ...REGLER, staffel: "E-505" } }));
  ok(ausdruecklich.rahmenWahl?.staffel === "E-583" && ausdruecklich.erfolgCents === 699_000, "Zweiter Lauf mit „E-583“ in der Datei stellt ein E-505-Angebot um (ausdrücklich, Honorar 6.990 €)");
}

console.log(`\n${rot.length ? `ROT: ${rot.length} von ${gut + rot.length}` : `GRÜN: ${gut} von ${gut} Prüfungen`}`);
process.exit(rot.length ? 1 : 0);
