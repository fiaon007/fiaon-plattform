// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: ERFOLGSHONORAR MIT DER AUSSTELLUNG DER BÜRGSCHAFT BEI EINER NEUGRÜNDUNG — SCHALTER JE ANGEBOT (Register E-663, 29.12.2026)
// Rein, ohne Datenbank und ohne Netz. Alle Daten sind MUSTER (Repo öffentlich). Muster: scripts/pruef-honorar-auszahlung-e651.ts
//   sh ~/Desktop/FIAON/10_Nacharbeit/werkzeuge/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-honorar-buergschaft-e663.ts
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import path from "node:path";
for (const k of ["BREVO_API_KEY", "MAKE_WEBHOOK_URL", "OPENAI_API_KEY"]) if (process.env[k]) { console.error(`ABBRUCH: ${k} ist gesetzt.`); process.exit(3); }
process.env.DATABASE_URL = "postgres://pruefstand:ohne@127.0.0.1:1/keine-datenbank";
globalThis.fetch = (async () => { throw new Error("Prüfstand: kein Netz"); }) as typeof fetch;
const WURZEL = path.resolve(import.meta.dirname ?? ".", "..");
let gut = 0; const rot: string[] = [];
function ok(bed: unknown, text: string, fund: unknown = ""): void { if (bed) { gut++; return; } rot.push(text); console.log(`  ROT   ${text}${fund !== "" ? `  →  ${(typeof fund === "string" ? fund : JSON.stringify(fund) ?? "undefined").slice(0, 700)}` : ""}`); }

const C = await import("../shared/fiaon-global-angebot-kapital-c");
const K = await import("../shared/fiaon-global-angebot-kapital");
const SA = await import("../shared/fiaon-global-angebot-kapital-c-anfrage");
const KS = await import("../server/lib/fiaon-global-angebot-kapital-c");

const KUNDE_ROH = { art: "privat", anrede: "Herr", vorname: "Max", nachname: "Mustermann", geburtsdatum: "1980-01-15", geburtsort: "Musterstadt", staatsangehoerigkeit: "deutsch",
  strasse: "Musterweg 1", plz: "12345", ort: "Musterstadt", land: "DE", email: "max.mustermann@beispiel.example", telefon: "", ausweise: [] as unknown[] };
const BUERGIN = { name: "Muster Partner LLC", bundesstaat: "Florida", anschrift: "1 Example Way, Miami, FL 33100, USA", registernummer: "L00000000000", vertreter: "Erika Muster", funktion: "Manager" };
const BESTAND = { name: "MUSTER HOLDINGS LLC", bundesstaat: "Wyoming", registerNr: "2020-000000000", eingetragenAm: "2020-05-05", registerStatus: "Active", registerStand: "2026-11-10",
  daten: [{ label: "Registered Agent", wert: "Muster Agent LLC" }], gut: ["Gesellschaft im Register aktiv"], ordnung: ["Jahresmeldung 2025 nachholen"] };
const REGLER = { minUsd: 50_000, maxUsd: 250_000, schrittUsd: 10_000, gewaehltUsd: 250_000, staffel: "E-505" };
const ROH = { ...C.KAPITAL_C_VORGABEN, gruendungCents: 279_900, staatenFassung: "E-465", bundesstaat: "Delaware", kursUsdJeEur: 1.0865, kursDatum: "2026-12-07", buerginAktiv: false, buerginStandAm: "2026-12-07",
  unterschriftFrei: true, datenVomKunden: true, fastTrackWahl: true, kostenLeise: true, pruefVorbehalt: true, zahlungszielTage: 0, rahmenWahl: REGLER, unterlagen: [] };
const par = (extra: Record<string, unknown> = {}) => C.kapitalCParameterAus({ ...ROH, ...extra } as any);
const kk = C.kapitalCKundePruefen(KUNDE_ROH, { ohneAusweis: true });
if (!kk.ok) { console.error("Musterkunde ungültig:", kk.error); process.exit(1); }
const daten = (parameter: ReturnType<typeof par>) => ({ ref: "FIAON-IA-CMUSTER", fassung: C.KAPITAL_C_FASSUNG, kunde: kk.kunde, buergin: BUERGIN, parameter, gueltigBis: "2099-12-31" });
const zeile = (parameter: unknown, extra: Record<string, unknown> = {}) => ({ id: 1, angebot_ref: "FIAON-IA-CMUSTER", fassung: C.KAPITAL_C_FASSUNG, status: "offen", kunde: KUNDE_ROH, parameter, buergin: BUERGIN, gueltig_bis: "2099-12-31", updated_at_txt: "x", created_at: "2026-12-28T09:00:00.000Z", ...extra }) as any;
const flach = (s: string) => s.replace(/\s+/g, " ");
const ohneHtml = (h: string) => flach(h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'"));
const sammle = (o: unknown, aus: string[] = []): string[] => { if (typeof o === "string") aus.push(o); else if (Array.isArray(o)) o.forEach((x) => sammle(x, aus)); else if (o && typeof o === "object") Object.values(o).forEach((x) => sammle(x, aus)); return aus; };
const alles = (o: unknown) => flach(sammle(o).join(" · "));
const eur = (c: number) => flach(C.kapitalCEur(c));

const N = par(); const J = par({ erfolgBeiBuergschaft: true }); const dN = daten(N); const dJ = daten(J);
const vN = ohneHtml(C.kapitalCRumpfHtml(dN, null)); const vJ = ohneHtml(C.kapitalCRumpfHtml(dJ, null));

console.log("── 1 Der Schalter");
ok(J.erfolgBeiBuergschaft === true && !("erfolgBeiBuergschaft" in N) && !("erfolgBeiBuergschaft" in C.KAPITAL_C_VORGABEN), "nur ein echtes true, nie Vorgabe");
for (const w of ["true", "ja", 1, {}, [], null, false]) ok(!("erfolgBeiBuergschaft" in par({ erfolgBeiBuergschaft: w })), `Wert ${JSON.stringify(w)} schaltet nicht`);
ok(!("erfolgBeiBuergschaft" in C.kapitalCNeuesAngebotParameter({ kursUsdJeEur: 1.1 } as any)), "ein neues Angebot bekommt ihn nicht von selbst");
ok(C.kapitalCParameterAus({ kursUsdJeEur: 1.1 } as any, J).erfolgBeiBuergschaft === true && !("erfolgBeiBuergschaft" in C.kapitalCParameterAus({ erfolgBeiBuergschaft: false } as any, J)), "Basis bleibt, false nimmt ihn weg");
const W = C.kapitalCParameterAus({ erfolgBeiAuszahlung: false, erfolgBeiBuergschaft: true } as any, par({ erfolgBeiAuszahlung: true }));
ok(W.erfolgBeiBuergschaft === true && !("erfolgBeiAuszahlung" in W), "Wechsel von „Auszahlung“ auf „Bürgschaft“ an einem offenen Angebot");
const X = par({ erfolgBeiAuszahlung: true, erfolgBeiBuergschaft: true }); ok(X.erfolgBeiAuszahlung === true && !("erfolgBeiBuergschaft" in X), "beide gesetzt: die Auszahlung gilt");
ok(!("erfolgBeiBuergschaft" in par({ erfolgBeiBuergschaft: true, bestand: BESTAND })), "bestehende Gesellschaft: der Schalter gilt dort nicht");
ok(JSON.stringify(C.kapitalCParameterAus(JSON.parse(JSON.stringify(J)))) === JSON.stringify(J) && C.kapitalCRahmenAnwenden(J, 100_000).erfolgBeiBuergschaft === true, "stabil beim Lesen und nach der Wahl am Regler");

console.log("── 2 Vertrag und Seite");
ok(/Das Erfolgshonorar von 8\.740 € wird erst fällig, wenn die Bürgin die Bürgschaft nach Ziffer 5 für die Finanzierung ausgestellt hat; es schließt diese Bürgschaft ein\. FIAON teilt dem Auftraggeber die Ausstellung in Textform mit und berechnet das Erfolgshonorar dann mit Rechnung, zahlbar sofort\. Kommt es nicht zur Ausstellung, entfällt es\./.test(vJ), "Ziffer 6 Absatz 2 nennt die Bürgschaft");
ok(vJ.replace(/Das Erfolgshonorar von 8\.740 € wird erst fällig.*?entfällt es\./, "§") === vN.replace(/Mit der erfolgreichen Gründung der Gesellschaft.*?entfällt es\./, "§"), "sonst ist der Vertrag Wort für Wort gleich");
ok(KS.kapitalCTextHash(dJ) !== KS.kapitalCTextHash(dN) && J.erfolgCents === N.erfolgCents && C.kapitalCErstesJahrCents(J, true) === C.kapitalCErstesJahrCents(N, true), "Prüfsumme folgt, kein Betrag ändert sich");
const sN = alles((await KS.kapitalCKundenSicht("T663", zeile(ROH))).body); const tJ = alles((await KS.kapitalCKundenSicht("T663", zeile({ ...ROH, erfolgBeiBuergschaft: true }))).body);
const tO = alles([C.kapitalCBestellUebersicht(dJ, 10, true), C.kapitalCBestellUebersicht(dJ, 10, false), C.kapitalCBestellUebersicht(dJ, null)]);
ok(/fällig erst, wenn Ihre Bürgschaft ausgestellt ist/.test(tJ) && /mit der Ausstellung Ihrer Bürgschaft 8\.740 € einschließlich Bürgschaft/.test(tJ) && /Mit der Ausstellung Ihrer Bürgschaft · 8\.740 €/.test(tJ + tO), "Regler, Investition, Preise und Übersicht nennen die Bürgschaft");
const reste = (tJ + " · " + tO).match(/[^·]{0,140}(?:mit der Eintragung(?! beim)|Eingang Ihrer Finanzierung)[^·]{0,140}/gi) ?? [];
ok(reste.filter((x) => /honorar|Betrag|€/i.test(x)).length === 0, "kein Satz mehr, der das Honorar an Eintragung oder Auszahlung hängt", reste);
ok(!/Ausstellung Ihrer Bürgschaft|Bürgschaft ausgestellt/.test(sN + vN), "ohne Schalter steht der neue Satz nirgends");
const wahl = { usd: 250_000, laufzeitJahre: 10, fastTrack: true };
ok(SA.kapitalCAnfrageAuswahl(SA.kapitalCAuswahlBasis(dJ), wahl).zeilen.some((z) => z.label === "Mit der Ausstellung Ihrer Bürgschaft"), "Auswahl-Zeile");

console.log("── 3 Rechnung und nach der Annahme");
const lage = (p: unknown) => ({ status: "angenommen", parameter: p as any, angenommenAm: "2027-01-04", heute: "2027-02-20", teil1Bezahlt: true, vorhanden: null, ausgezahltAm: null });
const da = C.kapitalCTeil2Pruefen(lage(J), { datum: "2027-02-01" }); ok(da.ok && da.daten.betragCents === 874_000, "Rechnung am Tag der Bürgschaft, ohne auf die Auszahlung zu warten", da);
ok(/^Ausgestellt am: Datum fehlt/.test((C.kapitalCTeil2Pruefen(lage(J), {}) as any).error), "das richtige Datumsfeld");
const auftrag = (p: any, teile: any[] = []) => alles(C.kapitalCMeinAuftrag({ parameter: p, angenommenAm: "2027-01-04", teile, garantieErfuelltAm: null, erstattungAusgeloest: false, laufzeitJahre: 10 }));
const t2 = [{ nr: 2, titel: "Erfolgshonorar", betragCents: 874_000, stand: "offen", rechnungsnummer: "R", bestellRef: "B", ereignisAm: "2027-02-12", bezahltAm: null }];
ok(/fällig erst, wenn Ihre Bürgschaft ausgestellt ist \(Ziffer 6 Absatz 2\)/.test(auftrag(J)) && /Bürgschaft ausgestellt am 12\.02\.2027/.test(auftrag(J, t2)), "Mein Auftrag");
const zs = { bezahlt: false, angebotRef: "R", titel: "Erfolgshonorar", eingetragenAm: "2027-02-12", zielWochen: 4 };
ok(/Ihre Bürgschaft ist ausgestellt — offen ist das Erfolgshonorar/.test(alles(C.kapitalCZahlungsseiteTeil2({ ...zs, beiBuergschaft: true }))) && alles(C.kapitalCZahlungsseiteTeil2({ ...zs, beiBuergschaft: false })) === alles(C.kapitalCZahlungsseiteTeil2(zs)), "Zahlungsseite");
const rt = (a: string | null) => K.kapitalRechnungsTextNachFassung({ angebotRef: "A", nr: 2, auftragRef: "B", ereignisAm: "2027-02-12", fassung: C.KAPITAL_C_FASSUNG, ereignisArt: a }).beschreibung;
ok(/— Bürgschaft ausgestellt am 12\.02\.2027/.test(rt("buergschaft")) && /Gesellschaft eingetragen/.test(rt("eintragung")) && /Finanzierung eingegangen/.test(rt("auszahlung")), "Rechnungszeile");
const liste = (p: any) => KS.kapitalCListenEintrag(zeile(p, { status: "angenommen", angenommen_am: "2027-01-04" }), { heute: "2027-02-20", aufrufe: null, teile: [{ nr: 1, titel: "x", betrag_cents: 279900, payment_status: "paid", bezahlt_am: "2027-01-05" }] } as any) as any;
const L = liste({ ...ROH, erfolgBeiBuergschaft: true });
ok(L.knopfTexte.buergschaft.knopf === "Bürgschaft ausgestellt" && L.knoepfe.buergschaft === null && /mit der Bürgschaft/.test(L.kapital.zeile) && liste(ROH).knopfTexte.buergschaft.knopf === "Gesellschaft eingetragen", "Chefbüro: Knopf", L.knopfTexte?.buergschaft);
const quelle = readFileSync(path.join(WURZEL, "server/lib/fiaon-global-angebot-kapital-c.ts"), "utf8");
ok(/beiBuergschaft \? "buergschaft" : "eintragung"/.test(quelle) && (quelle.match(/beiAuszahlung \|\| beiBuergschaft \? null : p\.daten\.datum/g) ?? []).length === 2, "Server: Anlass „buergschaft“, kein falscher Eintragungstag");

console.log(`\n${gut} grün, ${rot.length} rot.`);
process.exit(rot.length ? 1 : 0);
