// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-617 (21.12.2026): GESPRÄCH BEIM VORSORGE-PARTNER — Terminseite, Partnerbereich, Mails, Kalender, Erinnerungen
//
//   A  REIN (immer, ohne Datenbank): Themen und Erlaubnis, Profil, Zeiten je Wochentag, Pausen, Einwilligung im Wortlaut, Stand
//      eines Termins, Kalenderworte, Wortregeln (nichts verknüpft Kredit und Versicherung, kein „unabhängig“), Quelltext-Wachen
//      (Kästchen leer, keine Partnerdaten im Repo).
//   B  NUR gegen eine LOKALE Kopie (127.0.0.1:54329): eine erfundene Kundin bucht zwei Themen mit Nachricht und anderer Nummer →
//      Mails mit Kalenderdatei → verschiebt selbst → der Partner verschiebt → sagt ab → sie bucht neu (kostenlos für den Partner) →
//      Ergebnis, Erinnerungen genau einmal, Morgenüberblick, Kalender-Abo, private Adressen bleiben privat.
//      env -i HOME=$HOME PATH=$PATH TZ=Europe/Berlin CRONS=aus BREVO_API_KEY=pruef SESSION_SECRET=pruef \
//        DATABASE_URL='postgresql://fiaon@127.0.0.1:54329/<kopie>?sslmode=require' node_modules/.bin/tsx scripts/pruef-partner-gespraech.ts
// Nichts wird versendet: api.brevo.com ist abgefangen. Teil B räumt seine eigenen Zeilen auf.
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
const TEIL_B = /@(127\.0\.0\.1|localhost):54329\//.test(String(process.env.DATABASE_URL ?? ""));
if (!TEIL_B) process.env.DATABASE_URL = "postgresql://pruef@127.0.0.1:9/keine";
process.env.SESSION_SECRET ||= "pruef-gespraech"; process.env.CRONS = "aus";
let gut = 0, schlecht = 0;
function ok(b: unknown, was: string, extra: unknown = "") { if (b) { gut++; console.log(`  ✓ ${was}`); } else { schlecht++; console.log(`  ✗ ${was}${extra !== "" ? ` — ${typeof extra === "string" ? extra : JSON.stringify(extra).slice(0, 500)}` : ""}`); } }
const lies = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
type Mail = { an: string; betreff: string; text: string; html: string; anhang: { name: string; content: string }[] };
const brevo: Mail[] = []; let brevoAus = false;
const echt = globalThis.fetch;
globalThis.fetch = (async (url: any, init?: any) => {
  if (!String(url).includes("api.brevo.com")) return echt(url, init);
  if (brevoAus) return new Response("aus", { status: 503 });
  const b = JSON.parse(String(init?.body ?? "{}"));
  brevo.push({ an: b.to?.[0]?.email, betreff: b.subject, text: b.textContent ?? "", html: b.htmlContent ?? "", anhang: b.attachment ?? [] });
  return new Response(JSON.stringify({ messageId: `<p-${brevo.length}@brevo>` }), { status: 201 });
}) as any;

async function teilA() {
  const G = await import("../shared/fiaon-partner-gespraech"); const K = await import("../shared/fiaon-koop-lieferung"); const V = await import("../shared/fiaon-vorsorge");
  console.log("\nA1 — Themen und Erlaubnis");
  const ohne = G.gespraechThemenFuer(undefined).map((t) => t.key); const mit = G.gespraechThemenFuer({ finanzierungOk: true }).map((t) => t.key);
  ok(!ohne.includes("finanzierung") && !ohne.includes("immobilie") && ohne.length === 6, "ohne bestätigte Erlaubnis kein „Finanzierung“ und keine „Eigenen vier Wände“", ohne);
  ok(mit.length === 8, "mit Erlaubnis alle acht Themen"); ok(!G.gespraechThemenFuer({ finanzierungOk: "true" }).some((t) => t.erlaubnis), "nur ein echtes true zählt als Bestätigung");
  ok(G.gespraechThemenFuer({ themenAus: ["sparen"] }).every((t) => t.key !== "sparen"), "abgewählte Themen fehlen");
  ok(G.gespraechThemenAus(["sparen", "sparen", "bausparen", "absicherung"]).join() === "absicherung,sparen", "nur bekannte Themen, einmal, in Reihenfolge");
  ok(G.gespraechThemenAus(G.GESPRAECH_THEMEN.map((t) => t.key)).length === 4, "höchstens vier Themen");
  ok(G.gespraechMitKredit(["finanzierung"]) && !G.gespraechMitKredit(["sparen"]) && G.GESPRAECH_KREDIT_HINWEIS === "Achtung! Kreditaufnahme kostet Geld.", "Kredit-Hinweis wörtlich, nur bei Kreditthemen");
  console.log("\nA2 — Wortregeln");
  const alles = [...G.GESPRAECH_THEMEN.flatMap((t) => [t.titel, t.frage]), ...Object.values(V.VORSORGE_TEXTE)].join("\n");
  ok(!/unabhängiger|neutral|bester tarif|garantie|bis zu \d|chancen?\b|vinkulier|abtret/i.test(alles), "kein „unabhängig“, keine Garantie, keine Chancen, keine Sicherheiten");
  const verknuepft = alles.split(/[\n.!?]/).filter((s) => /kredit|finanzier/i.test(s) && /versicher|absicher/i.test(s));
  ok(verknuepft.length === 0, "kein Satz verknüpft Kredit und Versicherung", verknuepft);
  console.log("\nA3 — Einwilligung");
  const herr = { anrede: "Herr", vorname: "Paul", nachname: "Partner", firma: "" };
  const w = V.vorsorgeEinwilligungText(herr, ["absicherung", "sparen"], { rolle: "selbstständiger Vermögensberater", nachricht: true });
  ok(w === "Ich möchte ein kostenloses Gespräch über „Absicherung“ und „Sparen“ mit Herrn Paul Partner, selbstständigem Vermögensberater und Partner von FIAON. Dafür gibt FIAON meinen Namen, meine Telefonnummer, meine E-Mail-Adresse, meine Themen, den Termin und meine Nachricht an ihn weiter. Er darf mich zu diesem Gespräch anrufen und mir dazu E-Mails schreiben. FIAON erfährt von ihm nur, ob das Gespräch stattgefunden hat. Ich kann mein Ja jederzeit für die Zukunft widerrufen, zum Beispiel per E-Mail an support@fiaon.com.", "Wortlaut buchstabengetreu (Herr, zwei Themen, Nachricht)", w);
  const f = V.vorsorgeEinwilligungText({ anrede: "Frau", vorname: "Pia", nachname: "Partner" }, ["sparen"], { rolle: "selbstständige Vermögensberaterin" });
  ok(/mit Frau Pia Partner, selbstständiger Vermögensberaterin und Partnerin von FIAON/.test(f) && /mein Thema und den Termin an sie weiter\. Sie darf/.test(f) && !/Nachricht/.test(f), "Wortlaut (Frau, ein Thema, ohne Nachricht)", f);
  ok(V.VORSORGE_FASSUNG === "KOOP-EW-SELBST-2026-12-21", "neue Fassung zum neuen Wortlaut");
  console.log("\nA4 — Zeiten je Wochentag");
  const z = K.koopZeitenAus({ dauerMin: 60, pufferMin: 15, arten: ["telefon"], woche: { 1: [{ von: "13:00", bis: "17:00" }, { von: "09:00", bis: "12:00" }], 3: [{ von: "18:00", bis: "20:00" }] }, pausen: [{ id: "a", von: "2027-01-11", bis: "2027-01-11", vonZeit: "09:00", bisZeit: "10:30" }, { id: "b", von: "2027-01-13", bis: "2027-01-20" }] });
  ok(z.ok && z.zeiten.tage.join() === "1,3" && z.zeiten.von === "09:00" && z.zeiten.bis === "20:00", "Fenster sortiert; Tage, Beginn, Ende folgen daraus", z);
  if (z.ok) {
    ok(K.koopBeginnzeiten(z.zeiten, "2027-01-04").map((m) => m / 60).join() === "9,10.25,13,14.25,15.5", "Montag: Vormittag und Nachmittag mit 15 Minuten Luft, Mittag frei", K.koopBeginnzeiten(z.zeiten, "2027-01-04"));
    ok(K.koopBeginnzeiten(z.zeiten, "2027-01-11").map((m) => m / 60).join() === "13,14.25,15.5", "gesperrte Stunden nehmen auch den angeschnittenen Termin heraus", K.koopBeginnzeiten(z.zeiten, "2027-01-11"));
    ok(K.koopBeginnzeiten(z.zeiten, "2027-01-13").length === 0 && K.koopBeginnzeiten(z.zeiten, "2027-01-18").length === 0, "Urlaub sperrt ganze Tage");
    ok(K.koopBeginnzeiten(z.zeiten, "2027-01-05").length === 0, "kein Fenster, keine Zeit");
  }
  const immer = K.koopZeitenAus({ tage: [1, 2, 3, 4, 5, 6, 7], von: "09:00", bis: "20:00", dauerMin: 60, arten: ["telefon"] });
  ok(immer.ok && ["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"].every((t) => K.koopBeginnzeiten(immer.zeiten, t).length === 0) && K.koopBeginnzeiten(immer.zeiten, "2026-12-28").length === 11, "alte Zeiten ohne Fenster gelten weiter; Feiertage, Heiligabend und Silvester sind frei");
  ok(!K.koopZeitenAus({ dauerMin: 60, arten: ["telefon"], woche: { 1: [{ von: "09:00", bis: "12:00" }, { von: "11:00", bis: "14:00" }] } }).ok, "überschneidende Fenster werden abgelehnt");
  ok(!K.koopZeitenAus({ dauerMin: 60, arten: ["telefon"], woche: {} }).ok, "ohne einen Tag geht es nicht");
  console.log("\nA5 — Profil, Nummern, Stand");
  ok(!G.gespraechProfilPruefen({ vorstellung: "Ich berate Sie unabhängig." }).ok && !G.gespraechProfilPruefen({ rolle: "unabhängiger Berater" }).ok, "„unabhängig“ wird im Profil abgelehnt");
  ok(!G.gespraechProfilPruefen({ video: "http://x.de" }).ok && !G.gespraechProfilPruefen({ video: "javascript:alert(1)" }).ok && G.gespraechProfilPruefen({ video: "https://teams.example/abc" }).ok, "Video-Link nur mit https");
  ok(G.gespraechTelefonLink("0157/80 00 00 00") === "tel:+4915780000000" && G.gespraechTelefonText("+4915780000000") === "0157 80000000" && G.gespraechTelefonMaske("+4915780004567") === "•••• 4567", "Nummern: wählbar, lesbar, verdeckt");
  ok(!G.gespraechNummerPruefen("123").ok && !G.gespraechNummerPruefen("<b>").ok, "Unsinn als Nummer wird abgelehnt");
  const t0 = new Date("2027-01-04T10:00:00Z"); const k = (x: object) => G.gespraechStand({ termin: "2027-01-04T09:30:00Z", dauerMin: 60, abgesagt: false, ergebnis: null, ...x }, t0);
  ok(k({}) === "kommt" && k({ termin: "2027-01-04T08:00:00Z" }) === "offen" && k({ ergebnis: "gefuehrt" }) === "erledigt" && k({ abgesagt: true, ergebnis: "gefuehrt" }) === "abgesagt", "läuft gerade zählt als „kommt“; vorbei ohne Ergebnis ist „offen“");
  ok(G.gespraechTerminLang("2026-12-22T09:00:00Z") === "Dienstag, 22. Dezember, 10:00 Uhr" && G.gespraechTerminLang("2027-07-01T08:00:00Z") === "Donnerstag, 1. Juli, 10:00 Uhr", "Berliner Zeit im Winter und im Sommer");
  console.log("\nA6 — Quelltext");
  const seite = lies("client/src/pages/vorsorge.tsx");
  ok(/useState\(false\)/.test(seite) && /setJa\(false\); \}, \[wortlaut\]/.test(seite) && !/defaultChecked/.test(seite), "das Kästchen ist nie vorangekreuzt und wird leer, wenn sich der Wortlaut ändert");
  const dateien = ["shared/fiaon-partner-gespraech.ts", "server/lib/fiaon-partner-gespraech.ts", "client/src/pages/vorsorge.tsx", "client/src/pages/partner-raum.tsx", "client/src/lib/koop-partner-demo.ts", "client/src/components/gespraech/Terminkarte.tsx", "client/src/components/gespraech/Zeitwahl.tsx", "client/src/components/gespraech/Abschnitte.tsx", "shared/fiaon-striche-figuren.ts", "client/src/components/gespraech/Striche.tsx", "client/src/components/gespraech/bewegung.tsx", "client/src/styles/terminseite.css", "client/src/styles/gespraech.css", "client/src/styles/partner-raum.css", "db/migrations/147_partner_gespraech.sql"];
  ok(dateien.every((d) => !/allfinanz|dvag|langenfeld|4076\d|80581/i.test(lies(d))), "keine echten Partnerdaten im Code", dateien.filter((d) => /allfinanz|dvag|langenfeld|4076\d|80581/i.test(lies(d))));
  ok(/kunde->|partner\.strasse/.test(lies("server/lib/fiaon-partner-gespraech.ts")) === false, "die Vertragsanschrift wird für die Kundenseite nicht gelesen");
  console.log("\nA7 — Die Striche und die Abschnitte (23.12.2026)");
  const F = await import("../shared/fiaon-striche-figuren");
  const krumm: string[] = [];
  for (const [name, f] of Object.entries(F.FIGUREN)) for (const t of [0, 0.7, 3.4, 11.3, 97.6]) for (const anteil of [0, 0.33, 1]) for (const breit of [1, 7]) for (let i = 0; i < F.ANZAHL; i++) {
    const s = f(i, { t, anteil, breit, zx: null, zy: null });
    if (s.length !== 6 || !s.every(Number.isFinite) || s[3] < -0.001 || s[4] > 1.01 || (s[4] > 0.05 && (Math.abs(s[1]) > 1.15 || Math.abs(s[0]) > breit + 0.15))) krumm.push(`${name}/${i}@${t}: ${s.map((x) => x.toFixed(2)).join(" ")}`);
  }
  ok(!krumm.length, "jede Figur liefert zu jeder Zeit gültige Striche, und was man sieht, liegt im Bild", krumm.slice(0, 4));
  ok(G.GESPRAECH_THEMEN.every((t) => F.figurFuer(t.key) === t.key) && F.figurFuer("gibtsnicht") === "uhr", "jedes Thema hat sein eigenes Bild, ein unbekanntes das Zifferblatt");
  ok(G.GESPRAECH_THEMEN.every((t) => t.darum.length >= 40 && t.darum.length <= 130 && !/unabhängig|garantier|beste|günstig|bis zu|unverbindlich|Versicherung|Rendite|Prozent|%|€/i.test(t.darum)), "die Sätze zu den Themen: kurz, ohne Produkt und ohne Versprechen", G.GESPRAECH_THEMEN.filter((t) => t.darum.length > 130).map((t) => t.key));
  const absch = lies("client/src/components/gespraech/Abschnitte.tsx"), stil = lies("client/src/styles/terminseite.css");
  ok((absch.match(/gespraechMitKredit\(\[/g) ?? []).length >= 2 && /gespraechMitKredit\(themen\)/.test(seite), "der Kredit-Hinweis steht an jeder Themenkarte und unter der Auswahl");
  ok(/prefers-reduced-motion: reduce/.test(stil) && /bewegungAus\(\)/.test(seite) && /\[data-auf\][^}]*opacity: 1 !important/.test(stil), "„Bewegung reduzieren“: alles steht sofort da, kein Vorhang");
  ok(!/window\.scroll(To|Y)|scrollTop/.test(seite.replace(/\/\/.*$/gm, "")), "auf der Plattform scrollt der body, nicht das Fenster: kein window.scrollTo");
  ok(!/addEventListener\("scroll"/.test(lies("client/src/components/gespraech/bewegung.tsx") + absch + seite), "nichts hängt an der Scrollposition (Hausregel vom 28.10.)");
  ok(seite.indexOf("<Buchen key") > 0 && seite.indexOf("<Buchen key") < seite.indexOf("gs-innenleben") && /zeigReihe\(p\.themen\)/.test(seite) && /p\.themen\.filter\(\(t\) => t\.key === k \|\| a\.includes\(t\.key\)\)/.test(seite), "Buchen steht direkt unter dem Auftakt; die Reihe der Liste ist nur Anzeige, gebucht wird in der Reihenfolge des Servers");
  ok(/\{breit && <p className="gs-schild">/.test(seite), "am Handy liegt kein Schild über dem Gesicht");
  ok(/if \(!r\) \{ setVorhang\(\{ stand: null/.test(seite), "der Vorhang feiert nur eine Buchung, die der Server bestätigt hat");
}

async function teilB() {
  const { sqlPool } = await import("../server/lib/db-pool"); const A = await import("../server/lib/fiaon-global-angebot"); const K = await import("../server/lib/fiaon-global-angebot-koop");
  const L = await import("../server/lib/fiaon-koop-lieferung"); const V = await import("../server/lib/fiaon-vorsorge"); const P = await import("../server/lib/fiaon-partner-gespraech"); const C = await import("../server/lib/fiaon-partner-crm");
  const S = await import("../shared/fiaon-vorsorge"); const warte = (ms: number) => new Promise((r) => setTimeout(r, ms));
  await A.ensureAngebotTabellen(); await L.ensureKoopTabellen(); await V.ensureVorsorgeTabellen(); await C.ensurePartnerTabellen();
  const st = Date.now().toString(36); const adr = (v: string) => `${v}.${st}@pruefstand.test`; const ids: number[] = []; let angebotId = 0; let firmaId = 0; let tuerVorher: { value: string } | undefined;
  const person = async (vor: string, nach: string) => { const [p] = (await sqlPool`INSERT INTO fiaon_persons (person_ref, first_name, last_name, primary_email, primary_phone, country, birthdate, created_at, updated_at) VALUES (${`PG-${st}-${vor}`.toUpperCase()}, ${vor}, ${nach}, ${adr(vor.toLowerCase())}, ${`+49176${String(Date.now()).slice(-7)}${ids.length}`}, 'DE', '1985-04-02', NOW(), NOW()) RETURNING id`) as any[]; ids.push(Number(p.id)); return Number(p.id); };
  const an = (v: string) => brevo.filter((m) => m.an === adr(v)); const vertrag = async () => (await A.angebotLesen({ id: angebotId }))!;
  const ics = (m?: Mail) => (m?.anhang[0] ? Buffer.from(m.anhang[0].content, "base64").toString("utf8").replace(/\r\n /g, "") : "");
  try {
    const partnerId = await person("Paul", "Partner"); const klara = await person("Klara", "Kundin"); const karl = await person("Karl", "Zweiter");
    for (const [id, v] of [[klara, "Klara"], [karl, "Karl"]] as const) await sqlPool`INSERT INTO fiaon_applications (ref, type, status, current_step, pack_key, payment_status, person_id, first_name, last_name, email, country, created_at, updated_at, paid_at, payment_reference) VALUES (${`FIAON-PG-${st}-${id}`.toUpperCase()}, 'private', 'submitted', 8, 'pro', 'paid', ${id}, ${v}, 'Prüf', ${adr(v.toLowerCase())}, 'DE', NOW() - INTERVAL '30 days', NOW(), NOW() - INTERVAL '29 days', ${`PG${st}${id}`.toUpperCase()})`;
    const a = await K.koopAnlegen({ personId: partnerId, partner: { anrede: "Herr", vorname: "Paul", nachname: "Partner", firma: "", strasse: "Privatweg 7", plz: "10115", ort: "Privatstadt", land: "DE", email: adr("paul"), telefon: "+49 30 1234567" }, parameter: { startDeckel: 5 } }, "Prüfstand");
    if (!a.ok) throw new Error(a.error); angebotId = a.id;
    await sqlPool`UPDATE fiaon_global_angebote SET status = 'angenommen', angenommen_am = NOW(), schalter = ${sqlPool.json({ wunschWoche: 20, unternehmer: true, gelesen: true, rolle: "selbstständiger Vermögensberater" } as any)} WHERE id = ${angebotId}`;
    const [fi] = (await sqlPool`INSERT INTO fiaon_partner_firmen (name, art, status, email, telefon, strasse, hausnummer, plz, ort, land_code, angebot_id, suchtext) VALUES ('Paul Partner', 'kooperation', 'aktiv', ${adr("paul")}, '+4915700000001', 'Büroallee', '12', '20000', 'Bürostadt', 'DE', ${angebotId}, 'paul') RETURNING id`) as any[]; firmaId = Number(fi.id);

    console.log("\nB1 — Profil und Zeiten");
    ok((await P.profilSetzen(await vertrag(), { rolle: "selbstständiger Vermögensberater", vorstellung: "Ich nehme mir Zeit.", email: adr("buero"), meldungAn: adr("zweit"), video: "https://video.example/raum", themenAus: ["zusatz"] }, "Paul")).ok, "Partner pflegt sein Profil");
    const jpg = Buffer.from("/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=", "base64");
    const fo = await P.fotoSetzen(await vertrag(), jpg.toString("base64"), "Paul"); ok(fo.ok, "Foto hochgeladen", fo);
    const pr = (await P.gespraechProfil(await vertrag())).profil;
    ok(pr.buero?.strasse === "Büroallee 12" && pr.telefon === "0157 00000001" && pr.email === adr("buero") && !JSON.stringify(pr).includes("Privat"), "Kunde sieht Büro, Büro-Mail und Telefon — nie die Privatanschrift", pr);
    ok(!!pr.foto && !!(await P.gespraechFotoLesen(pr.foto.split("/").pop()!)) && !(await P.gespraechFotoLesen(pr.foto.split("/").pop()!.replace(/\.([0-9a-f])/, (_, z) => `.${z === "0" ? "1" : "0"}`))), "Foto nur mit gültiger Signatur");
    const zs = await L.koopZeitenSetzen(await vertrag(), { dauerMin: 60, arten: ["telefon", "video", "vor_ort"], woche: Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((t) => [t, [{ von: "09:00", bis: "12:00" }, { von: "13:00", bis: "18:00" }]])) }, "Paul"); ok(zs.ok, "Zeiten mit Mittagspause gespeichert", zs);

    console.log("\nB1b — Seite für Kunden zu (Vorgabe)");
    [tuerVorher] = (await sqlPool`SELECT value FROM fiaon_settings WHERE key = 'gespraech_kunden_an'`) as any[];
    await sqlPool`DELETE FROM fiaon_settings WHERE key = 'gespraech_kunden_an'`;
    const zu = await V.vorsorgeLage(klara, { kontext: "karte" }); ok(!zu.zeigen && !zu.buchbar, "solange die Seite zu ist: keine Karte im Kundenbereich");
    const zuB = await V.vorsorgeBuchen(klara, { angebotId, themen: ["sparen"], termin: "x", art: "telefon", einwilligung: true }, { quelle: "link", ip: null, userAgent: null }); ok(!zuB.ok, "… und keine Buchung über einen Link");
    ok((await V.vorsorgeVorschauLage()).buchbar, "die Vorschau für den Partner läuft trotzdem");
    await sqlPool`INSERT INTO fiaon_settings (key, value, updated_at) VALUES ('gespraech_kunden_an', '1', NOW()) ON CONFLICT (key) DO UPDATE SET value = '1'`;
    console.log("\nB2 — Kundin bucht zwei Themen, mit Nachricht und anderer Nummer");
    const meta = { quelle: "link" as const, ip: "84.1.2.3", userAgent: "Prüfstand" };
    let lage = await V.vorsorgeLage(klara, { kontext: "seite" }); const p = lage.partner.find((x) => x.angebotId === angebotId)!;
    ok(lage.buchbar && !!p && !p.themen.some((t) => ["finanzierung", "immobilie", "zusatz"].includes(t.key)), "Seite zeigt den Partner; ohne bestätigte Erlaubnis kein Kreditthema", p?.themen);
    ok(!JSON.stringify(lage).includes("+49176"), "die Nummer der Kundin steht nicht offen in der Antwort");
    const b1 = { angebotId, themen: ["familie", "sparen"], termin: p.termine[3].iso, art: "telefon", einwilligung: true, bestaetigt: [], nachricht: "Wir bekommen im Frühjahr Nachwuchs.", telefon: "0157 11122233" };
    ok(!(await V.vorsorgeBuchen(klara, { ...b1, einwilligung: "true" }, meta)).ok, "ohne echtes Häkchen keine Buchung");
    ok(!(await V.vorsorgeBuchen(klara, { ...b1, themen: ["finanzierung"] }, meta)).ok, "ein nicht angebotenes Thema wird abgelehnt");
    const kr = await V.vorsorgeBuchen(klara, { ...b1, nachricht: "Ich habe Schulden." }, meta); ok(!kr.ok && /Schulden hier weg/.test(kr.error), "heikle Angaben gehen nicht an den Partner", kr);
    const r1 = await V.vorsorgeBuchen(klara, b1, meta); await warte(900); ok(r1.ok && r1.lage.termin?.themen === "Sparen, Familie und Kinder" && r1.lage.termin.verschiebbar, "gebucht", r1);
    const [k1] = (await sqlPool`SELECT k.*, e.wortlaut, e.fassung FROM fiaon_koop_kontakte k JOIN fiaon_koop_einwilligungen e ON e.id = k.einwilligung_id WHERE k.person_id = ${klara}`) as any[];
    ok(k1.telefon === "+4915711122233" && k1.fassung === S.VORSORGE_FASSUNG && /„Sparen“ und „Familie und Kinder“/.test(k1.wortlaut) && /meine Nachricht/.test(k1.wortlaut) && k1.preis_cents === 5900, "gespeichert: Nummer, Fassung, Wortlaut mit Themen und Nachricht, Preis", { t: k1.telefon, p: k1.preis_cents });
    const pm = an("paul")[0]; ok(an("paul").length === 1 && /^Neuer Termin: Klara Kundin, /.test(pm.betreff) && /0157 11122233/.test(pm.html) && /Nachwuchs/.test(pm.html) && ics(pm).includes("BEGIN:VEVENT") && ics(pm).includes("Familie und Kinder"), "Partner: eine Mail mit Nummer, Nachricht und Kalenderdatei", pm?.betreff);
    ok(an("zweit").length === 1, "… und eine an seine zweite Adresse");
    const km = an("klara")[0]; ok(an("klara").length === 1 && /^Ihr Termin steht: /.test(km.betreff) && /Büroallee 12/.test(km.html) && /koop\/foto\//.test(km.html) && /\/gespraech\//.test(km.html) && ics(km).includes("Gespräch mit Paul Partner"), "Kundin: Bestätigung mit Foto, Kontakt, Kalender und Link zum Verschieben", km?.betreff);
    ok(!/Privatweg|Privatstadt/.test(brevo.map((m) => m.html + m.text).join()), "die Privatanschrift steht in keiner Mail");

    console.log("\nB3 — Verschieben");
    const alt = r1.ok ? r1.lage.termin!.iso : ""; const andere = (await L.koopFreieTermine(await vertrag())); ok(!andere.some((s) => s.iso === alt), "die gebuchte Zeit ist nicht mehr frei");
    ok(!(await V.vorsorgeVerschieben(klara, { termin: alt }, meta)).ok, "auf eine belegte Zeit lässt sich nicht verschieben");
    ok(!(await V.vorsorgeVerschieben(karl, { termin: andere[5].iso }, meta)).ok, "ein anderer Kunde kann ihren Termin nicht verschieben");
    const v1 = await V.vorsorgeVerschieben(klara, { termin: andere[5].iso, art: "video" }, meta); ok(v1.ok && v1.lage.termin?.iso === andere[5].iso && v1.lage.termin.video === "https://video.example/raum", "Kundin verschiebt selbst, jetzt per Video mit Link", v1.ok ? "" : v1.error);
    ok(/^Neue Zeit: Klara Kundin/.test(an("paul")[1]?.betreff ?? "") && /^Neue Zeit: /.test(an("klara")[1]?.betreff ?? "") && /SEQUENCE:1/.test(ics(an("klara")[1])), "beide bekommen die neue Zeit; der Kalender erkennt denselben Termin (SEQUENCE)", an("paul").map((m) => m.betreff));
    ok((await L.koopFreieTermine(await vertrag())).some((s) => s.iso === alt), "die alte Zeit ist wieder frei");
    const v2 = await P.terminVerschieben(await vertrag(), Number(k1.id), { termin: andere[7].iso }, "partner"); ok(v2.ok && /schlägt eine neue Zeit vor/.test(an("klara")[2]?.betreff ?? "") && an("paul").length === 2, "Partner verschiebt: Kundin bekommt Mail, er selbst keine", v2);

    console.log("\nB4 — Absagen und neu buchen");
    ok((await P.partnerAbsagen(await vertrag(), Number(k1.id))).ok && /fällt aus/.test(an("klara")[3]?.betreff ?? ""), "Partner sagt ab: Kundin bekommt den Weg zu einer neuen Zeit");
    ok(!(await P.partnerAbsagen(await vertrag(), Number(k1.id))).ok && an("klara").length === 4, "zweiter Klick: keine zweite Mail");
    lage = await V.vorsorgeLage(klara, { kontext: "seite" }); ok(lage.buchbar && !lage.termin, "sie kann sofort neu buchen");
    const r2 = await V.vorsorgeBuchen(klara, { ...b1, telefon: "", termin: lage.partner.find((x) => x.angebotId === angebotId)!.termine[2].iso }, meta); await warte(700);
    const [k2] = (await sqlPool`SELECT * FROM fiaon_koop_kontakte WHERE person_id = ${klara} ORDER BY id DESC LIMIT 1`) as any[];
    ok(r2.ok && k2.preis_cents === 0, "dasselbe Thema beim selben Partner geht wieder und kostet ihn nichts", r2.ok ? k2.preis_cents : r2.error);
    const l3 = await V.vorsorgeAbsagen(klara, "Klara Kundin", meta); ok(l3.stand !== "termin" && /^Abgesagt: Klara Kundin/.test(an("paul").at(-1)?.betreff ?? "") && /löschen Sie die Daten/.test(an("paul").at(-1)?.html ?? ""), "Kundin sagt ab: Partner erfährt es sofort, mit Bitte zu löschen", an("paul").at(-1)?.betreff);

    // Vom Team am Telefon vereinbart, ohne Stufenpaket: Der Termin ist über den Link zu sehen und zu verschieben.
    const ohne = await person("Otto", "Ohnepaket"); const themaV = K.koopDatenAus(await vertrag()).parameter.themen[0];
    const tel = await L.koopKontaktAnlegen(ohne, { angebotId, thema: themaV, termin: (await L.koopFreieTermine(await vertrag()))[9].iso, art: "telefon", einwilligung: true, notiz: "" }, { name: "Prüfer", agentId: null }); await warte(700);
    const lo = await V.vorsorgeLage(ohne, { kontext: "seite" }); ok(tel.ok && lo.zeigen && lo.termin?.themen === themaV && !lo.buchbar && lo.partner.length === 1, "am Telefon vereinbart: der Kunde sieht den Termin über seinen Link", tel.ok ? { z: lo.zeigen, t: lo.termin?.themen } : tel.error);
    ok((await V.vorsorgeAbsagen(ohne, "Otto", meta)).termin === null, "… und kann ihn absagen");
    ok(/festen Betrag je Termin/.test(S.vorsorgeFiaonSatz(true)) && !/festen Betrag/.test(S.vorsorgeFiaonSatz(false)) && lo.partner[0]?.verguetet === true, "berechnet FIAON etwas, steht es auf der Seite");
    console.log("\nB5 — Partnerbereich, Kalender, Ergebnis");
    brevoAus = true; const r3 = await V.vorsorgeBuchen(karl, { ...b1, themen: ["absicherung"], nachricht: "", telefon: "", termin: (await L.koopFreieTermine(await vertrag()))[0].iso }, meta); await warte(700); ok(r3.ok, "zweiter Kunde bucht", r3.ok ? "" : r3.error);
    brevoAus = false; ok(an("paul").filter((m) => /Karl/.test(m.betreff)).length === 0, "Mailversand gestört: der Termin steht trotzdem …"); await P.gespraechLauf(new Date()); ok(an("paul").filter((m) => /^Neuer Termin: Karl/.test(m.betreff)).length === 1, "… und die Mail kommt mit dem nächsten Lauf nach"); await P.gespraechLauf(new Date()); ok(an("paul").filter((m) => /^Neuer Termin: Karl/.test(m.betreff)).length === 1, "… genau einmal");
    const sicht = (await L.koopPartnerSicht(await vertrag())) as any; const g = sicht.vorsorge?.gespraeche ?? [];
    ok(g.length === 4 && g.filter((x: any) => x.abgesagt).length === 3 && g.find((x: any) => !x.abgesagt)?.neu, "sieht vier Termine, drei als abgesagt, einen neuen", g.map((x: any) => [x.name, x.abgesagt, x.abgesagtVon]));
    const vt = V.vorsorgeTokenPruefen(String(sicht.vorsorge.seiteVorschau).split("/gespraech/")[1]); ok(vt?.art === "vorschau" && !vt.abgelaufen, "„Ihre Terminseite ansehen“ führt auf eine gültige Vorschau", sicht.vorsorge.seiteVorschau);
    ok(!JSON.stringify(sicht.vorsorge).includes("person"), "keine Personen-Nummer im Partnerbereich");
    const feed = await P.partnerKalenderFeed(await vertrag()); ok((feed.match(/BEGIN:VEVENT/g) ?? []).length === 1 && feed.includes("Karl Zweiter") && !feed.includes("Klara"), "Kalender-Abo: nur der stehende Termin");
    const [k3] = (await sqlPool`SELECT * FROM fiaon_koop_kontakte WHERE person_id = ${karl}`) as any[];
    const dat = P.terminIcsPfad(Number(k3.id), "kunde").split("/").pop()!; ok(!!(await P.terminIcs(dat)) && !(await P.terminIcs(dat.replace("kunde", "partner"))), "Einzeldatei nur mit passender Signatur");
    ok(!(await P.ergebnisSetzen(await vertrag(), Number(k3.id), "gefuehrt")).ok, "Ergebnis erst, wenn der Termin begonnen hat");

    console.log("\nB6 — Erinnerungen");
    const lauf = async (jetzt: Date) => { const n = brevo.length; const r = await P.gespraechLauf(jetzt); return { r, neu: brevo.slice(n).filter((m) => m.an.includes(st)) }; };
    await sqlPool`UPDATE fiaon_koop_kontakte SET created_at = NOW() - INTERVAL '3 days' WHERE id = ${Number(k3.id)}`;
    const T = new Date(k3.termin_beginn); const vortag = new Date(T); vortag.setUTCDate(vortag.getUTCDate() - 1); vortag.setUTCHours(11, 0, 0, 0);
    const e1 = await lauf(vortag); ok(e1.neu.length === 1 && /^Morgen um /.test(e1.neu[0].betreff), "am Vortag eine Erinnerung", e1.neu.map((m) => m.betreff)); ok((await lauf(vortag)).neu.length === 0, "… und keine zweite");
    const nacht = new Date(vortag); nacht.setUTCHours(2); await sqlPool`UPDATE fiaon_koop_kontakte SET erinnert_tag_am = NULL WHERE id = ${Number(k3.id)}`; ok((await lauf(nacht)).neu.filter((m) => /^Morgen/.test(m.betreff)).length === 0, "nachts wird niemand erinnert"); await sqlPool`UPDATE fiaon_koop_kontakte SET erinnert_tag_am = NOW() WHERE id = ${Number(k3.id)}`;
    const e2 = await lauf(new Date(T.getTime() - 60 * 60e3)); ok(e2.neu.some((m) => /^Gleich um /.test(m.betreff)), "eine Stunde vorher die zweite", e2.neu.map((m) => m.betreff));
    const frueh = new Date(T); frueh.setUTCHours(6, 30, 0, 0); await sqlPool`UPDATE fiaon_global_angebote SET schalter = schalter - 'morgenAm' WHERE id = ${angebotId}`;
    const e3 = await lauf(frueh); ok(e3.neu.filter((m) => m.an === adr("paul")).length === 1 && /Karl Zweiter/.test(e3.neu.find((m) => m.an === adr("paul"))!.html), "Morgenüberblick an den Partner", e3.neu.map((m) => m.betreff)); ok((await lauf(frueh)).neu.length === 0, "… einmal am Tag");
    await sqlPool`UPDATE fiaon_koop_kontakte SET termin_beginn = NOW() - INTERVAL '2 hours' WHERE id = ${Number(k3.id)}`;
    ok((await P.ergebnisSetzen(await vertrag(), Number(k3.id), "gefuehrt")).ok && !(await P.ergebnisSetzen(await vertrag(), Number(k3.id), "abschluss")).ok, "Ergebnis eingetragen; nur bekannte Ergebnisse");
    const [vl] = (await sqlPool`SELECT note FROM fiaon_contact_log WHERE person_id = ${karl} ORDER BY id DESC LIMIT 1`) as any[]; ok(/Gespräch geführt \(Meldung des Partners, ohne Inhalte\)/.test(vl?.note ?? ""), "steht in der Akte, ohne Inhalte", vl?.note);
  } finally {
    await sqlPool`DELETE FROM fiaon_settings WHERE key = 'gespraech_kunden_an'`.catch(() => null);
    if (tuerVorher) await sqlPool`INSERT INTO fiaon_settings (key, value, updated_at) VALUES ('gespraech_kunden_an', ${tuerVorher.value}, NOW())`.catch(() => null); // Schalter wie vorher
    if (angebotId) for (const t of ["fiaon_koop_kontakte", "fiaon_koop_einwilligungen"]) await sqlPool.unsafe(`DELETE FROM ${t} WHERE angebot_id = ${angebotId}`);
    if (firmaId) { await sqlPool`DELETE FROM fiaon_partner_verlauf WHERE firma_id = ${firmaId}`; await sqlPool`DELETE FROM fiaon_partner_dokumente WHERE firma_id = ${firmaId}`; await sqlPool`DELETE FROM fiaon_partner_firmen WHERE id = ${firmaId}`; }
    if (ids.length) { for (const t of ["fiaon_vorsorge_ueberblick", "fiaon_koop_einwilligungen", "fiaon_contact_log", "fiaon_applications"]) await sqlPool.unsafe(`DELETE FROM ${t} WHERE person_id = ANY('{${ids.join()}}'::int[])`); }
    if (angebotId) await sqlPool`DELETE FROM fiaon_global_angebote WHERE id = ${angebotId}`.catch(() => null);
    if (ids.length) await sqlPool.unsafe(`DELETE FROM fiaon_persons WHERE id = ANY('{${ids.join()}}'::int[])`).catch(() => null);
  }
}
(async () => { await teilA(); if (TEIL_B) await teilB(); console.log(`\n${schlecht ? "✗" : "✓"} ${gut}/${gut + schlecht} Prüfungen bestanden (Teil A${TEIL_B ? " und B" : ""})`); process.exit(schlecht ? 1 : 0); })().catch((e) => { console.error(e); process.exit(1); });
