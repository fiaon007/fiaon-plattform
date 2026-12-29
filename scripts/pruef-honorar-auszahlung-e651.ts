// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: ERFOLGSHONORAR ERST MIT DEM EINGANG DER FINANZIERUNG — AUSNAHME JE ANGEBOT (Register E-651, 28.12.2026)
//
// Rein, ohne Datenbank und ohne Netz. Alle Daten sind MUSTER (Repo öffentlich).
//   1 Der Schalter: nur ein echtes true, nie Vorgabe, nie bei neuen Angeboten von selbst, nie mit einer bestehenden Gesellschaft
//   2 Ohne Schalter bleibt alles wortgleich (Vertrag, Prüfsumme, Seite, Übersicht, Kundensicht, Liste) — Fälligkeit mit der Eintragung
//   3 Mit Schalter: Vertrag, Seite, Übersicht, Auswahl nennen den Eingang der Finanzierung; der Betrag bleibt gleich; kein alter Satz übrig
//   4 Rechnung: gesperrt, solange die Auszahlung nicht eingetragen ist; Datum nie vor der Auszahlung; ohne Schalter wie bisher
//   5 Nach der Annahme: Mein Auftrag, Zahlungsseite, Rechnungstext, Aufgabe, Knöpfe im Chefbüro
//   sh ~/Desktop/FIAON/10_Nacharbeit/werkzeuge/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-honorar-auszahlung-e651.ts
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

const N = par(); const J = par({ erfolgBeiAuszahlung: true });
const dN = daten(N); const dJ = daten(J);
const vN = ohneHtml(C.kapitalCRumpfHtml(dN, null)); const vJ = ohneHtml(C.kapitalCRumpfHtml(dJ, null));

console.log("── 1 Der Schalter");
ok(J.erfolgBeiAuszahlung === true && !("erfolgBeiAuszahlung" in N), "echtes true schaltet, ohne Angabe fehlt der Schlüssel");
for (const w of ["true", "ja", 1, {}, [], null, false]) ok(!("erfolgBeiAuszahlung" in par({ erfolgBeiAuszahlung: w })), `Wert ${JSON.stringify(w)} schaltet nicht`);
ok(!("erfolgBeiAuszahlung" in C.KAPITAL_C_VORGABEN), "nie in den Vorgaben");
ok(!("erfolgBeiAuszahlung" in C.kapitalCNeuesAngebotParameter({ kursUsdJeEur: 1.1 } as any)), "ein neues Angebot bekommt ihn nicht von selbst");
ok(C.kapitalCParameterAus({ kursUsdJeEur: 1.1 } as any, J).erfolgBeiAuszahlung === true, "eine spätere Änderung ohne den Schlüssel behält ihn (Basis)");
ok(!("erfolgBeiAuszahlung" in C.kapitalCParameterAus({ erfolgBeiAuszahlung: false } as any, J)), "ein ausdrückliches false nimmt ihn weg");
ok(JSON.stringify(C.kapitalCParameterAus(J)) === JSON.stringify(J) && JSON.stringify(C.kapitalCParameterAus(JSON.parse(JSON.stringify(J)))) === JSON.stringify(J), "stabil beim erneuten Lesen (Datenbank)");
const B = par({ erfolgBeiAuszahlung: true, bestand: BESTAND });
ok(!!B.bestand && !("erfolgBeiAuszahlung" in B) && !C.kapitalCHonorarBeiAuszahlung({ erfolgBeiAuszahlung: true, bestand: B.bestand }), "bestehende Gesellschaft: der Schalter gilt dort nicht");
const R = C.kapitalCRahmenAnwenden(J, 100_000);
ok(R.erfolgBeiAuszahlung === true && R.erfolgCents !== J.erfolgCents, "wählt der Kunde am Regler neu, bleibt die Vereinbarung und nur der Betrag folgt", R.erfolgCents);

console.log("── 2 Ohne Schalter: wie immer");
ok(/Mit der erfolgreichen Gründung der Gesellschaft — ihrer Eintragung beim Bundesstaat — wird das Erfolgshonorar von [\d.]+ € fällig; es schließt die Bürgschaft nach Ziffer 5 ein\. FIAON berechnet es mit Rechnung, zahlbar sofort\. Kommt es nicht zur Eintragung, entfällt es\./.test(vN), "Vertrag: fällig mit der Eintragung, Wortlaut unverändert");
const F = par({ erfolgBeiAuszahlung: false }); const dF = daten(F);
ok(KS.kapitalCTextHash(dF) === KS.kapitalCTextHash(dN) && alles(C.kapitalCSeite(dF)) === alles(C.kapitalCSeite(dN)), "false = ohne Schlüssel: Prüfsumme und Seite gleich");
const sN = (await KS.kapitalCKundenSicht("T651", zeile(ROH))).body as any; const sJ = (await KS.kapitalCKundenSicht("T651", zeile({ ...ROH, erfolgBeiAuszahlung: true }))).body as any;
ok(/fällig erst mit der Eintragung Ihrer Gesellschaft, einschließlich Bürgschaft/.test(alles(sN)) && /mit der Eintragung Ihrer Gesellschaft [\d.]+ € einschließlich Bürgschaft/.test(alles(sN)), "Kundensicht ohne Schalter: Regler und Investition nennen die Eintragung");
ok(!/Eingang Ihrer Finanzierung|auf dem Geschäftskonto (?:Ihrer|der) Gesellschaft eingegangen/.test(alles(sN) + vN), "ohne Schalter steht der neue Satz nirgends");

console.log("── 3 Mit Schalter: Vertrag, Seite, Übersicht");
ok(/Das Erfolgshonorar von 8\.740 € wird erst fällig, wenn die Finanzierung nach Ziffer 4 ausgezahlt und auf dem Geschäftskonto der Gesellschaft eingegangen ist; es schließt die Bürgschaft nach Ziffer 5 ein\. FIAON berechnet es dann mit Rechnung, zahlbar sofort\. Kommt es nicht zur Auszahlung, entfällt es\. Im ersten Jahr zahlt der Auftraggeber damit insgesamt 11\.539 € ohne Fast-Track oder 12\.038 € mit Fast-Track\./.test(vJ), "Vertrag Ziffer 6 Absatz 2: neuer Wortlaut, Beträge wie vorher", vJ.match(/Das Erfolgshonorar von.{0,500}/)?.[0]);
ok(!/Mit der erfolgreichen Gründung der Gesellschaft|Kommt es nicht zur Eintragung/.test(vJ), "Vertrag: der alte Satz ist weg");
ok(vJ.replace(/Das Erfolgshonorar von 8\.740 € wird erst fällig.*?entfällt es\./, "§") === vN.replace(/Mit der erfolgreichen Gründung der Gesellschaft.*?entfällt es\./, "§"), "sonst ist der Vertrag Wort für Wort gleich (nur dieser Absatz ändert sich)");
ok(KS.kapitalCTextHash(dJ) !== KS.kapitalCTextHash(dN), "die Prüfsumme folgt der Änderung (eine alte offene Seite kann nicht still den neuen Text annehmen)");
ok(J.erfolgCents === N.erfolgCents && J.gruendungCents === N.gruendungCents && C.kapitalCErstesJahrCents(J, true) === C.kapitalCErstesJahrCents(N, true), "kein Betrag ändert sich");
const tJ = alles(sJ); const tO = alles([C.kapitalCBestellUebersicht(dJ, 10, true), C.kapitalCBestellUebersicht(dJ, 10, false), C.kapitalCBestellUebersicht(dJ, null)]);
ok(/fällig erst, wenn Ihre Finanzierung auf dem Geschäftskonto Ihrer Gesellschaft eingegangen ist, einschließlich Bürgschaft/.test(tJ), "Regler: Zeile zum Honorar");
ok(/mit dem Eingang Ihrer Finanzierung auf dem Geschäftskonto Ihrer Gesellschaft 8\.740 € einschließlich Bürgschaft/.test(tJ) && /mit dem Eingang Ihrer Finanzierung auf dem Geschäftskonto Ihrer Gesellschaft 8\.740 € Erfolgshonorar einschließlich Bürgschaft/.test(tJ), "Investition und Informationen vor Vertragsschluss");
ok(/Mit dem Eingang Ihrer Finanzierung · 8\.740 € Erfolgshonorar einschließlich Bürgschaft \(Ziffer 6 Absatz 2\)/.test(tO), "Übersicht über dem Knopf", tO.slice(0, 900));
const altReste = (tJ + " · " + tO).match(/[^·]{0,120}(?:mit der Eintragung(?! beim)|auch das Erfolgshonorar|auch diesen Betrag)[^·]{0,120}/gi) ?? [];
ok(altReste.filter((x) => /honorar|Betrag|€/i.test(x)).length === 0, "Seite und Übersicht: kein Satz mehr, der das Honorar an die Eintragung hängt", altReste);
ok(/das Erfolgshonorar fällt dann gar nicht erst an/.test(alles(C.kapitalCSeite(dJ))) && /alles zurück, was Sie an uns gezahlt haben — auch das Erfolgshonorar/.test(alles(C.kapitalCSeite(dN))), "Bürgschafts-Frage: Honorar fällt gar nicht erst an; ohne Schalter wie bisher");
const wahl = { usd: 250_000, laufzeitJahre: 10, fastTrack: true };
ok(SA.kapitalCAnfrageAuswahl(SA.kapitalCAuswahlBasis(dJ), wahl).zeilen.some((z) => z.label === "Mit dem Eingang Ihrer Finanzierung") && SA.kapitalCAnfrageAuswahl(SA.kapitalCAuswahlBasis(dN), wahl).zeilen.some((z) => z.label === "Mit der Eintragung Ihrer Gesellschaft"), "„Ihre Auswahl“ in beiden Fällen richtig");
ok(!/\bbis zu\b|garantiert|unverbindlich/i.test(vJ.slice(vJ.indexOf("Das Erfolgshonorar von"), vJ.indexOf("Das Erfolgshonorar von") + 500)), "keine verbotenen Wörter im neuen Absatz");

console.log("── 4 Rechnung erst nach der Auszahlung");
const lage = (p: unknown, ausgezahltAm: string | null) => ({ status: "angenommen", parameter: p as any, angenommenAm: "2027-01-04", heute: "2027-02-20", teil1Bezahlt: true, vorhanden: null, ausgezahltAm });
const zu = C.kapitalCTeil2Pruefen(lage(J, null), { datum: "2027-02-01" });
ok(!zu.ok && /Erst nach der Auszahlung \(Ziffer 6 Absatz 2\).*Finanzierung ausgezahlt/.test((zu as any).error), "ohne eingetragene Auszahlung keine Rechnung", zu);
const frueh = C.kapitalCTeil2Pruefen(lage(J, "2027-02-10"), { datum: "2027-02-09" });
ok(!frueh.ok && /vor der Auszahlung/.test((frueh as any).error), "Eingang vor der Auszahlung: abgelehnt", frueh);
const da = C.kapitalCTeil2Pruefen(lage(J, "2027-02-10"), { datum: "2027-02-12" });
ok(da.ok && da.daten.betragCents === 874_000 && da.daten.datum === "2027-02-12", "nach der Auszahlung: Rechnung über 8.740 €", da);
ok(/^Eingegangen am: Datum fehlt/.test((C.kapitalCTeil2Pruefen(lage(J, "2027-02-10"), {}) as any).error), "Hinweis nennt das richtige Datumsfeld");
const wie = C.kapitalCTeil2Pruefen(lage(N, null), { datum: "2027-01-20" });
ok(wie.ok && wie.daten.betragCents === 874_000, "alle anderen Kunden: Rechnung mit der Eintragung, ohne auf die Auszahlung zu warten", wie);

console.log("── 5 Nach der Annahme");
const auftrag = (p: any, teile: any[] = []) => alles(C.kapitalCMeinAuftrag({ parameter: p, angenommenAm: "2027-01-04", teile, garantieErfuelltAm: null, erstattungAusgeloest: false, laufzeitJahre: 10 }));
const t2 = [{ nr: 2, titel: "Erfolgshonorar", betragCents: 874_000, stand: "offen", rechnungsnummer: "R", bestellRef: "B", ereignisAm: "2027-02-12", bezahltAm: null }];
ok(/fällig erst, wenn Ihre Finanzierung auf dem Geschäftskonto Ihrer Gesellschaft eingegangen ist \(Ziffer 6 Absatz 2\)/.test(auftrag(J)) && /Finanzierung eingegangen am 12\.02\.2027/.test(auftrag(J, t2)), "Mein Auftrag vor und nach dem Eingang");
ok(/fällig mit der Eintragung Ihrer Gesellschaft \(Ziffer 6 Absatz 2\)/.test(auftrag(N)) && /Gesellschaft eingetragen am 12\.02\.2027/.test(auftrag(N, t2)), "Mein Auftrag ohne Schalter wie bisher");
const zs = { bezahlt: false, angebotRef: "R", titel: "Erfolgshonorar", eingetragenAm: "2027-02-12", zielWochen: 4 };
ok(/Ihre Finanzierung ist auf dem Geschäftskonto Ihrer Gesellschaft eingegangen — offen ist das Erfolgshonorar/.test(alles(C.kapitalCZahlungsseiteTeil2({ ...zs, beiAuszahlung: true }))) && !/eingetragen|Unser Ziel ist die Auszahlung/.test(alles(C.kapitalCZahlungsseiteTeil2({ ...zs, beiAuszahlung: true }))), "Zahlungsseite: spricht vom eingegangenen Geld");
ok(alles(C.kapitalCZahlungsseiteTeil2({ ...zs, beiAuszahlung: false })) === alles(C.kapitalCZahlungsseiteTeil2(zs)) && /Ihre Gesellschaft ist eingetragen/.test(alles(C.kapitalCZahlungsseiteTeil2(zs))), "Zahlungsseite ohne Schalter wie bisher");
const rt = (ereignisArt: string | null) => K.kapitalRechnungsTextNachFassung({ angebotRef: "A", nr: 2, auftragRef: "B", ereignisAm: "2027-02-12", fassung: C.KAPITAL_C_FASSUNG, ereignisArt }).beschreibung;
ok(/— Finanzierung eingegangen am 12\.02\.2027/.test(rt("auszahlung")) && /— Gesellschaft eingetragen am 12\.02\.2027/.test(rt("eintragung")) && rt("eintragung") === rt(null), "Rechnungszeile nennt den richtigen Anlass");
const aufgabe = (p: any) => C.kapitalCStartAufgabe({ angebotRef: "A", name: "Max Mustermann", parameter: p, bezahltAm: "2027-01-05", zweck: "Z", frist: { beginn: "2027-01-05", ende: "2027-03-02" }, llc: "MUSTER LLC", laufzeitJahre: 10, fastTrack: false, reisepassDa: true } as any).text;
ok(/ERFOLGSHONORAR ERST NACH DER AUSZAHLUNG.*Mit der Eintragung KEINE Rechnung/.test(aufgabe(J)) && !/DANACH: Ist die Gesellschaft eingetragen/.test(aufgabe(J)) && /DANACH: Ist die Gesellschaft eingetragen → Knopf „Gesellschaft eingetragen“/.test(aufgabe(N)), "Start-Aufgabe warnt vor der frühen Rechnung", aufgabe(J));
const liste = (p: any, extra: Record<string, unknown> = {}) => KS.kapitalCListenEintrag(zeile(p, { status: "angenommen", angenommen_am: "2027-01-04", ...extra }), { heute: "2027-02-20", aufrufe: null, teile: [{ nr: 1, titel: "x", betrag_cents: 279900, payment_status: "paid" }] }) as any;
const RJ = { ...ROH, erfolgBeiAuszahlung: true };
ok(liste(RJ).knopfTexte.buergschaft.knopf === "Finanzierung eingegangen" && /nach Auszahlung/.test(liste(RJ).kapital.zeile) && /Erst nach der Auszahlung/.test(liste(RJ).knoepfe.buergschaft ?? ""), "Chefbüro: Knopf heißt „Finanzierung eingegangen“ und ist vor der Auszahlung gesperrt", [liste(RJ).knopfTexte.buergschaft, liste(RJ).knoepfe.buergschaft]);
ok(liste(RJ, { garantie_erfuellt_am: "2027-02-10" }).knoepfe.buergschaft === null, "Chefbüro: nach der Auszahlung ist der Knopf offen", liste(RJ, { garantie_erfuellt_am: "2027-02-10" }).knoepfe);
ok(liste(ROH).knopfTexte.buergschaft.knopf === "Gesellschaft eingetragen" && /bei Eintragung/.test(liste(ROH).kapital.zeile) && liste(ROH).knoepfe.buergschaft === null, "Chefbüro ohne Schalter wie bisher");
const quelle = readFileSync(path.join(WURZEL, "server/lib/fiaon-global-angebot-kapital-c.ts"), "utf8");
ok((quelle.match(/ausgezahltAm: isoTag\(z\.garantie_erfuellt_am\)/g) ?? []).length === 2, "Server prüft die Auszahlung an beiden Stellen (Liste und Rechnung)");
ok(/beiAuszahlung \? "auszahlung" : beiBuergschaft \? "buergschaft" : "eintragung"/.test(quelle) && (quelle.match(/beiAuszahlung \|\| beiBuergschaft \? null : p\.daten\.datum/g) ?? []).length === 2, "Server: Anlass „auszahlung“, kein falscher Eintragungstag");

console.log(`\n${gut} grün, ${rot.length} rot.`);
process.exit(rot.length ? 1 : 0);
