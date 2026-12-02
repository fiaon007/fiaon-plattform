// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: SAGT DAS KUNDENPORTAL DIE WAHRHEIT? (E-544, 02.12.2026) — rein, ohne Datenbank
// Aufruf: npx tsx scripts/pruef-portal-wahrheit.ts
// Anlass: „Wir lassen Ihre frühere US-Gesellschaft löschen“ bei Kunden ohne frühere Gesellschaft, „läuft“ an Stationen, an denen
// nichts lief, und „Neue Antwort“, die nie gelesen war. Jeder Fall hier ist einer dieser Fehler.
// ═══════════════════════════════════════════════════════════════════════════
import fs from "node:fs";
import { GLOBAL_FAHRPLAN, GLOBAL_FAHRPLAN_BEDARF, globalErsterSatz, globalJetztStation, globalNaechsterSchritt, globalSchrittSatz } from "../shared/fiaon-global-mandat";
import { PORTAL_WACHE_ALT_HINWEIS, portalWidersprueche, versprochenerTag, type PortalWacheAkte } from "../shared/fiaon-global-portal-wache";
import { globalPflichtFuerKunde } from "../shared/fiaon-global-akte";
import { globalNeuigkeitenBauen } from "../shared/fiaon-global-neuigkeiten";

let gruen = 0, rot = 0;
const ok = (b: boolean, was: string) => { if (b) gruen++; else { rot++; console.log("✗ " + was); } };
const VOR = "frühere US-Gesellschaft";
/** Die Liste, wie der Server sie dem Kunden schickt (schritteLesen „kunde“). */
const liste = (stand: Record<string, string | { status: string; hinweis?: string }>) => GLOBAL_FAHRPLAN
  .filter((v) => !GLOBAL_FAHRPLAN_BEDARF.includes(v.schluessel) || v.schluessel in stand)
  .map((v) => { const x = stand[v.schluessel]; const o = typeof x === "string" ? { status: x } : x ?? { status: "offen" }; return { schluessel: v.schluessel, status: o.status, hinweis: (o as any).hinweis ?? null }; })
  .filter((x) => x.status !== "entfaellt");
const BIS_OA = { name: "erledigt", articles: "erledigt", eingetragen: "erledigt", agent: "erledigt", adresse: "erledigt", ein: "erledigt", operating_agreement: "erledigt" };

// 1 · Frühere Gesellschaft nur, wenn es sie gibt
for (const s of ["de", "en"] as const) {
  ok(!(globalNaechsterSchritt(liste(BIS_OA), s) ?? "").match(/frühere|previous/i), `${s}: alles bis zum Gesellschaftsvertrag erledigt, keine frühere Gesellschaft → kein Satz dazu`);
  for (let i = 0; i < GLOBAL_FAHRPLAN.length; i++) {
    const st: Record<string, string> = {}; GLOBAL_FAHRPLAN.slice(0, i).forEach((v) => { if (!v.nurBeiBedarf) st[v.schluessel] = "erledigt"; });
    ok(!(globalNaechsterSchritt(liste(st), s) ?? "").match(/frühere|previous/i), `${s}: Stand ${i} ohne frühere Gesellschaft → kein Satz dazu`);
  }
}
ok((globalNaechsterSchritt(liste({ ...BIS_OA, vorgesellschaft: "in_arbeit" })) ?? "").includes(VOR), "mit angelegter früherer Gesellschaft steht der Satz da");
ok(!(globalNaechsterSchritt(liste({ ...BIS_OA, vorgesellschaft: "erledigt", konto: "in_arbeit" })) ?? "").includes(VOR), "frühere Gesellschaft erledigt → kein Satz mehr");
// 2 · „läuft“ nur, wenn wirklich gearbeitet wird
const nichts = globalJetztStation(liste(BIS_OA));
ok(nichts?.laeuft === false && (globalNaechsterSchritt(liste(BIS_OA)) ?? "").startsWith("Als Nächstes: "), "nichts in Arbeit → „Als Nächstes: …“, nie „läuft“");
ok(globalJetztStation(liste({ ...BIS_OA, konto: "in_arbeit" }))?.vorlage.schluessel === "konto", "läuft das Konto, spricht das Portal vom Konto (nicht von der ITIN davor)");
ok(globalJetztStation(liste({ ...BIS_OA, konto: "in_arbeit" }))?.laeuft === true, "… und sagt „läuft“");
ok(globalNaechsterSchritt(liste({ ...BIS_OA, konto: "in_arbeit" })) === "Wir bereiten die Eröffnung Ihres US-Geschäftskontos vor.", "Satz des Kontos");
ok(globalNaechsterSchritt(liste({ name: "erledigt", articles: "erledigt", eingetragen: "erledigt", agent: "erledigt", adresse: "erledigt", ein: "beantragt" })) === "Der Antrag auf die Steuernummer Ihrer Gesellschaft (EIN) ist gestellt.", "EIN beantragt → „ist gestellt“, nicht „wir bereiten vor“");
ok(globalNaechsterSchritt(liste({ ein: { status: "beantragt", hinweis: "Ihr Antrag ist am 30. November eingereicht. Wir melden uns." } })) === "Ihr Antrag ist am 30. November eingereicht.", "Hinweis der laufenden Station gilt — „30. November“ ist kein Satzende");
ok(globalNaechsterSchritt([]) === null, "keine Station gilt → kein Satz");
ok(globalNaechsterSchritt(liste(Object.fromEntries(GLOBAL_FAHRPLAN.filter((v) => !v.nurBeiBedarf).map((v) => [v.schluessel, "erledigt"])))) === null, "alles erledigt → kein Satz");
for (const v of GLOBAL_FAHRPLAN) ok(!!v.naechster, `Station ${v.schluessel} hat einen Satz`);
ok(globalErsterSatz("x".repeat(200)) === "", "zu langer Hinweis wird nie abgeschnitten gezeigt");
// 3 · Portal-Wache
const HEUTE = "2026-12-02";
const akte = (x: Partial<PortalWacheAkte>): PortalWacheAkte => ({ ref: "FIAON-TEST", status: "gestartet", gestartetAm: "2026-11-03", schritte: Object.entries(BIS_OA).map(([schluessel, status]) => ({ schluessel, status, geaendertAm: "2026-11-30" })), plus: { ein: "12-3456789", aktenzeichen: "1", usTelefon: "+1 (305) 555-0148" }, gesellschaft: { gegruendetAm: "2026-11-04" }, ...x });
const mitKonto = akte({}).schritte.concat({ schluessel: "konto", status: "in_arbeit", geaendertAm: "2026-12-01" });
ok(portalWidersprueche(akte({ schritte: mitKonto }), HEUTE).length === 0, `saubere Akte → kein Befund (${portalWidersprueche(akte({ schritte: mitKonto }), HEUTE).join(" | ")})`);
const hat = (a: PortalWacheAkte, re: RegExp, was: string) => ok(portalWidersprueche(a, HEUTE).some((x) => re.test(x)), `Wache meldet: ${was}`);
hat(akte({}), /Keine Station läuft/, "keine Station läuft");
hat(akte({ schritte: [...mitKonto, { schluessel: "vorgesellschaft", status: "in_arbeit", geaendertAm: HEUTE }] }), /Frühere Gesellschaft/, "frühere Gesellschaft ohne Angabe");
hat(akte({ schritte: mitKonto.map((s) => s.schluessel === "ein" ? { ...s, status: "beantragt" } : s) }), /EIN ist eingetragen/, "EIN da, Station nicht erledigt");
hat(akte({ schritte: mitKonto, plus: { aktenzeichen: "1" } }), /keine EIN eingetragen/, "Station erledigt, EIN fehlt");
hat(akte({ schritte: mitKonto.map((s) => s.schluessel === "operating_agreement" ? { ...s, hinweis: "Ihr Operating Agreement liegt im Tresor bereit – bitte prüfen und digital unterschreiben." } : s) }), /Alter Hinweis/, "alte Aufforderung an erledigter Station");
hat(akte({ bestand: true, schritte: [{ schluessel: "name", status: "erledigt" }] }), /Übernahme/, "Übernahme mit Gründungs-Stationen");
hat(akte({ schritte: mitKonto, plus: { ein: "12-3456789", aktenzeichen: "1", usTelefon: "+1 305 555" } }), /unvollständig/, "US-Nummer unvollständig");
for (const tel of ["+13055550148", "+1 (305) 555-0148"]) ok(portalWidersprueche(akte({ schritte: mitKonto, plus: { ein: "12-3456789", aktenzeichen: "1", usTelefon: tel } }), HEUTE).length === 0, `US-Nummer ${tel} ist in Ordnung (Anzeige formt sie selbst)`);
hat(akte({ schritte: mitKonto, nachrichten: [{ von: "kunde", am: "2026-11-24T10:00:00Z", gelesenFiaon: null }] }), /vom 24\.11\.2026 ist noch nicht als gesehen/, "Kundennachricht, die niemand angesehen hat");
ok(portalWidersprueche(akte({ schritte: mitKonto, nachrichten: [{ von: "fiaon", am: "2026-11-06", gelesenKunde: null }] }), HEUTE).length === 0, "vom Kunden ungelesene Antwort ist keine Team-Aufgabe");
{ // Jeder Befund muss an zwei Tagen gleich lauten — sonst käme dieselbe Meldung jeden Tag neu.
  const viele = akte({ schritte: [...mitKonto.map((s) => s.schluessel === "konto" ? { ...s, geaendertAm: "2026-10-01" } : s), { schluessel: "vorgesellschaft", status: "in_arbeit", geaendertAm: "2026-10-01" }], plus: { aktenzeichen: "1", usTelefon: "+1 305" }, nachrichten: [{ von: "kunde", am: "2026-11-20", gelesenFiaon: null }] });
  ok(portalWidersprueche(viele, HEUTE).length >= 5 && JSON.stringify(portalWidersprueche(viele, HEUTE)) === JSON.stringify(portalWidersprueche(viele, "2026-12-09")), "Befunde lauten an zwei Tagen gleich (kein „seit x Tagen“)");
}
hat(akte({ schritte: mitKonto.map((s) => s.schluessel === "konto" ? { ...s, geaendertAm: "2026-10-01" } : s) }), /unverändert/, "Station steht seit Wochen still");
ok(portalWidersprueche(akte({ status: "offen" }), HEUTE).length === 0, "unbezahlte Akte → keine Meldung");
ok(PORTAL_WACHE_ALT_HINWEIS.test("am 10. November zur Einreichung weitergegeben") && !PORTAL_WACHE_ALT_HINWEIS.test("Erteilt am 23. November 2026."), "alte Hinweise erkannt, sachliche bleiben");
// 3b · Zweite Runde: Termine, Datum, Adresse, Titel, Ansprechpartner
hat(akte({ schritte: mitKonto.map((s) => s.schluessel === "konto" ? { ...s, hinweis: "Den Stand erhalten Sie spätestens am Freitag, 27. November 2026." } : s) }), /nennt den 27\.11\.2026/, "versprochener Tag im Hinweis vorbei");
hat(akte({ schritte: mitKonto, naechster: { text: "Den Stand dazu erhalten Sie bis zum 30. November." } }), /eigene Satz unter „Gerade“ nennt den 30\.11\.2026/, "versprochener Tag im eigenen Satz vorbei");
ok(portalWidersprueche(akte({ schritte: mitKonto, naechster: { text: "Den Stand dazu erhalten Sie spätestens am Freitag, 4. Dezember 2026." } }), HEUTE).length === 0, "kommender Termin ist in Ordnung");
ok(portalWidersprueche(akte({ schritte: mitKonto.map((s) => s.schluessel === "ein" ? { ...s, hinweis: "Erteilt am 23. November 2026." } : s) }), HEUTE).length === 0, "ein vergangenes Datum ohne „bis/spätestens“ ist kein versprochener Tag");
ok(versprochenerTag("spätestens am 04.12.2026", HEUTE) === "2026-12-04" && versprochenerTag("bis Freitag, 4. Dezember", HEUTE) === "2026-12-04" && versprochenerTag("Am 4. Dezember eingereicht", HEUTE) === null, "Termin im Satz erkannt");
hat(akte({ schritte: mitKonto.map((s) => s.schluessel === "konto" ? { ...s, status: "beantragt" } : s) }), /Tag der Einreichung fehlt/, "beantragt ohne Datum");
hat(akte({ schritte: mitKonto.map((s) => s.schluessel === "adresse" ? { ...s, status: "in_arbeit" } : s), plus: { ein: "12-3456789", aktenzeichen: "1", usTelefon: "+13055550148", usAdresse: "8 The Green" } }), /US-Nummer und US-Adresse sind eingetragen/, "Nummer und Adresse da, Station offen");
hat(akte({ schritte: mitKonto, dokumente: [{ id: 5, pflichtKey: "irs_ss4", gefordert: true, unterschriebenAm: "2026-11-10", titel: "IRS Form SS-4 (von Hand unterschreiben)" }] }), /Titel fordert noch dazu auf/, "unterschrieben, Titel fordert noch auf");
hat(akte({ schritte: mitKonto, ansprechpartner: false }), /Kein Ansprechpartner/, "kein Ansprechpartner");
ok(!portalWidersprueche(akte({ naechster: { text: "Wir bereiten die berichtigte US-Meldung 2025 vor." } }), HEUTE).some((x) => /Keine Station läuft/.test(x)), "ein eigener Satz unter „Gerade“ geht vor „Keine Station läuft“");
// 3c · Der Satz unter jeder Station passt zu ihrem Stand — in beiden Sprachen
for (const v of GLOBAL_FAHRPLAN) for (const s of ["de", "en"] as const) {
  const offen = globalSchrittSatz(v.schluessel, "offen", s), arbeit = globalSchrittSatz(v.schluessel, "in_arbeit", s), fertig = globalSchrittSatz(v.schluessel, "erledigt", s);
  ok(!!offen && !/\b(hat .* erteilt|ist erteilt|ist eröffnet|ist unterschrieben|eingetragen und aktiv|sind eingereicht|gelöscht und|has issued|has been issued|is open|is signed|registered and active|have been filed|dissolved and)\b/i.test(offen), `${v.schluessel}/${s}: offen behauptet nichts Fertiges („${offen}“)`);
  ok(!!arbeit && !!fertig && (offen !== fertig || v.schluessel === "duns"), `${v.schluessel}/${s}: eigener Satz je Stand`);
}
ok(globalJetztStation([{ schluessel: "itin", status: "offen" }, { schluessel: "konto", status: "offen" }])?.vorlage.schluessel === "konto", "eine nur offene ITIN ist nie „als Nächstes“");
ok(globalJetztStation([{ schluessel: "itin", status: "beantragt" }, { schluessel: "konto", status: "offen" }])?.vorlage.schluessel === "itin", "eine beantragte ITIN läuft");
ok(globalJetztStation([{ schluessel: "itin", status: "offen" }]) === null, "nur die ITIN offen → kein „als Nächstes“");
// 3d · „Ihre Unterschriften“: nichts „Wird vorbereitet“, woran niemand arbeitet
{ const e = (key: string, stand: "fehlt" | "vorbereitet" | "wartet" | "unterschrieben") => ({ key, stand });
  const alle = [e("irs_ss4", "fehlt"), e("irs_8821", "fehlt"), e("us_organizer", "fehlt"), e("us_operating_agreement", "fehlt")];
  ok(globalPflichtFuerKunde(alle, new Set()).map((x) => x.key).join() === "irs_ss4,us_operating_agreement", "vor EIN und Vertrag: nur SS-4 und Operating Agreement");
  ok(globalPflichtFuerKunde(alle, new Set(["ein", "operating_agreement"])).length === 0, "nach EIN und Vertrag: nichts mehr");
  ok(globalPflichtFuerKunde([e("irs_8821", "vorbereitet"), e("us_organizer", "wartet"), e("irs_ss4", "unterschrieben")], new Set(["ein"])).length === 3, "was wirklich in der Akte liegt, bleibt sichtbar"); }
// 3e · „Neu für Sie“: Beantragt endet mit Erledigt
{ const q = { grenze: "2026-11-01T00:00:00Z", dokumente: [], nachrichten: [], plus: {} as any, verlauf: [{ id: 1, art: "schritt", text: "Beantragt: Erste Firmenkarte.", am: "2026-11-10T10:00:00Z" }] };
  const art = (x: typeof q) => globalNeuigkeitenBauen(x, "de").liste.map((n) => n.art);
  ok(art(q).includes("beantragt"), "beantragt allein ist eine Neuigkeit");
  ok(!art({ ...q, verlauf: [...q.verlauf, { id: 2, art: "schritt", text: "Erledigt: Erste Firmenkarte.", am: "2026-11-20T10:00:00Z" }] }).includes("beantragt"), "nach „Erledigt“ steht kein „Beantragt“ mehr daneben"); }
{ const q = { grenze: "2026-11-01T00:00:00Z", nachrichten: [], plus: { usTelefon: "+13055550148" } as any, dokumente: [{ id: 1, von: "fiaon" as const, art: "operating_agreement", titel: null, am: "2026-11-05T10:00:00Z", sichtbar: true, gelesen: false }], verlauf: [{ id: 1, art: "schritt", text: "Erledigt: US-Adresse und Telefonnummer.", am: "2026-11-10T10:00:00Z" }, { id: 2, art: "schritt", text: "Erledigt: Operating Agreement unterschrieben.", am: "2026-11-09T10:00:00Z" }] };
  const l = globalNeuigkeitenBauen(q, "de").liste; const text = JSON.stringify(l);
  ok(!/ab sofort unter dieser Nummer erreichbar/.test(text) && /Nummer & Adressen/.test(text), "US-Nummer: nichts behauptet, was nur das Handy des Kunden zeigt");
  ok(/ist unterschrieben/.test(text) && !/Gesellschaftsvertrag liegt bereit/.test(text), "unterschriebener Gesellschaftsvertrag ist keine offene Aufgabe mehr"); }
// 4 · Quelltext: die Stellen, an denen der Fehler saß
const portal = fs.readFileSync("client/src/pages/global-portal.tsx", "utf8");
ok(/seite !== "anfragen" \|\| ungeleseneAntworten\.length === 0/.test(portal) && /\[seite, ungeleseneAntworten\.length, vorschau\]/.test(portal), "Portal: „gelesen“ hängt an der geöffneten Seite „Nachrichten“");
ok(!/new IntersectionObserver\(\(e\) => \{\s*if \(e\.some\(\(x\) => x\.isIntersecting\)\) \{ void fetch\(mitToken\("\/gelesen"\)/.test(portal), "Portal: der alte Beobachter ist weg");
ok(/stand === "jetzt" \? \(wegLaeuft \? w\.laeuft : w\.alsNaechstes\)/.test(portal), "Portal: „läuft“ nur bei laufender Station");
ok(/wegOffen\.length \? globalNaechsterSchritt\(wegOffen, s\)/.test(portal), "Portal: „Gerade“ spricht von derselben Station wie „Ihr Weg“");
const mandat = fs.readFileSync("server/lib/fiaon-global-mandat.ts", "utf8"), unter = fs.readFileSync("server/lib/fiaon-global-unterschrift.ts", "utf8"), routen = fs.readFileSync("server/routes.ts", "utf8");
ok(/: weiter \? null : \(alt\?\.hinweis \?\? null\)/.test(mandat) && /const weiter = wechsel && \(status === "erledigt" \|\| status === "beantragt"\)/.test(mandat), "Server: mit „beantragt“ und „erledigt“ endet der alte Hinweis");
ok(/const altePflicht = weiter && !!hinweis/.test(mandat) && /const hinweisWert = \(status === "erledigt" \|\| status === "beantragt"\) && vorher\?\.status !== status/.test(mandat), "Server: auch eine unverändert mitgeschickte Aufforderung endet mit „erledigt“ (beide Wege)");
ok(/hinweis = NULL, geaendert_von = EXCLUDED\.geaendert_von/.test(unter), "Server: digitale Unterschrift räumt den alten Hinweis weg");
ok(/schluessel = 'ein' AND status IN \('offen', 'in_arbeit'\)/.test(fs.readFileSync("server/lib/fiaon-global-akte-komplett.ts", "utf8")), "Server: der hochgeladene SS-4-Scan beendet „liegt zur Unterschrift bereit“");
ok(/if \(!opts\.still\) for \(const satz of stationVerlaufSaetze/.test(mandat) && /if \(!opts\.still && wechsel/.test(mandat) && /stille Berichtigung/.test(mandat), "Server: stille Berichtigung schreibt keine sichtbare Zeile mit dem heutigen Tag, intern steht sie");
ok(/noch nicht eingetragen/.test(portal) && /localeCompare\(String\(y\.datum/.test(portal), "Portal: „noch nicht eingetragen“ vor der Eintragung, zuletzt erledigt nach Datum");
ok(/tageslauf\('global_portal_wache'/.test(routen), "Server: die Portal-Wache läuft");
const wache = fs.readFileSync("server/lib/fiaon-global-portal-wache.ts", "utf8");
ok(!/anBetreiber/.test(wache) && /z\.agentId === Number\(zustaendig\)/.test(wache) && /global_portal_wache_agent_id/.test(wache), "Wache: Aufgaben gehen ans Team, nie aufs Board des Betreibers");
ok(/if \(bekannt && b\.befunde\.length ===/.test(wache) && !/(kundenMail|mailSenden|sendMail|brevo)\w*\(/i.test(wache), "Wache: gleiche Befunde melden sich nicht noch einmal, keine Kundenmail");
ok(!/UPDATE fiaon_global|INSERT INTO fiaon_global/.test(wache), "Wache: schreibt nie ins Portal");
ok(/if \(!tagsueber\) continue;/.test(wache) && wache.indexOf("if (!tagsueber) continue;") > wache.indexOf("geschlossen++"), "Wache: nachts keine neue Aufgabe, schließen darf sie immer");
ok(/alleXStunden: 5/.test(routen), "Server: ein Neustart verschluckt den Lauf nicht");
console.log(`\n${gruen} grün, ${rot} rot.`); process.exit(rot ? 1 : 0);
