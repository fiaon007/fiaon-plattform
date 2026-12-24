// Prüfstand E-640: das Instagram-Fenster der Website (24.12.2026)
//   Teil 1 offline: npx tsx scripts/pruef-e640.ts
//   Teil 2 gegen die lokale Test-DB (Meta als Attrappe):
//   env -i HOME=$HOME PATH=$PATH DATABASE_URL=postgresql://fiaon@127.0.0.1:54329/fiaon_e639 node_modules/.bin/tsx scripts/pruef-e640.ts
import fs from "fs";
(async () => {
  let gut = 0, schlecht = 0;
  const ok = (b: unknown, t: string, mehr = "") => { if (b) { gut++; console.log(`  ✓ ${t}`); } else { schlecht++; console.log(`  ✗ ${t}${mehr ? ` — ${mehr}` : ""}`); } };
  const lokal = /127\.0\.0\.1:54329\//.test(String(process.env.DATABASE_URL));
  if (!lokal) process.env.DATABASE_URL ||= "postgresql://niemand@127.0.0.1:1/nichts";
  const S = await import("../shared/fiaon-social");
  const W = await import("../server/lib/fiaon-social-webbild");
  const { SOZIAL_WOERTER } = await import("../client/src/i18n/sozial");
  const sharp = (await import("sharp")).default;
  const lies = (p: string) => fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

  console.log("── 1 · Regeln und Aufbau");
  ok(S.feedAnzahl("24") === 24 && S.feedAnzahl("99") === 24 && S.feedAnzahl(undefined) === 9, "der Feed gibt höchstens 24 Beiträge, Standard 9");
  const gross = await sharp({ create: { width: 1080, height: 1350, channels: 3, background: "#1d4ed8" } }).jpeg().toBuffer();
  const klein = await W.webBildRechnen(gross);
  const m = klein ? await sharp(klein).metadata() : null;
  ok(m?.width === 480 && m?.height === 600 && m?.format === "jpeg", "aus 1080 × 1350 wird ein JPEG mit 480 × 600", JSON.stringify(m));
  ok((await W.webBildRechnen(await sharp({ create: { width: 480, height: 600, channels: 3, background: "#fff" } }).jpeg().toBuffer())) === null, "was schon klein ist, bleibt, wie es ist");
  const fenster = lies("client/src/components/site/sozial/SozialFenster.tsx"), css = lies("client/src/styles/sozial-fenster.css"), ansicht = lies("client/src/components/site/sozial/SozialAnsicht.tsx");
  ok(!/className="sz-ki"/.test(fenster) && !/sz-ki gross/.test(ansicht), "kein schwarzes KI-Etikett mehr auf Kachel, Karte oder großem Bild");
  ok(/p\.ki && <span className="sz-unsichtbar">, \{w\.kiHinweis\}/.test(fenster) && /p\.ki && <small>\{w\.kiHinweis\}/.test(fenster) && /w\.kiSatzAlle : w\.kiSatzEinige/.test(fenster) && /post\.ki \? w\.kiHinweis/.test(ansicht),
    "der KI-Hinweis steht weiter da: Satz unter dem Handy, Kopf der Karte, Kopf der großen Ansicht, Name der Kachel (Art. 50 KI-VO)");
  ok(/data-greifbar/.test(css) && !/overscroll-behavior(-y)?:\s*contain/.test(css.slice(css.indexOf(".sz-rolle"), css.indexOf(".sz-raster{"))), "das Handy hält die Seite nicht fest");
  ok(/prefers-reduced-motion/.test(css) && /ruhigGewuenscht\(\)\) r\.dataset\.frei = "1"/.test(fenster), "weniger Bewegung: keine Fahrt, sofort selbst scrollen");
  for (const [s, w] of Object.entries(SOZIAL_WOERTER)) ok(!/bis zu|up to|garant|zusage/i.test(JSON.stringify(w)), `Wörter ${s}: kein „bis zu“, keine Zusage`);
  const bew = lies("client/src/components/site/global/bewegung.ts");
  ok(!/IntersectionObserver\(\(\[e\]\)/.test(bew), "die gemeinsamen Beobachter lesen alle Meldungen, nicht nur die erste");

  if (!lokal) console.log("\n(Teil 2 übersprungen — nur gegen die lokale Test-DB 127.0.0.1:54329)");
  else {
    console.log("── 2 · Gegen die lokale DB");
    const { sqlPool } = await import("../server/lib/db-pool");
    const SO = await import("../server/lib/fiaon-social"); const SM = await import("../server/lib/fiaon-social-meta"); const F = await import("../server/lib/fiaon-sozial-feed");
    const { MetaFehler } = await import("../server/lib/fiaon-meta"); const { berlinToday } = await import("../server/lib/fiaon-time");
    const crypto = await import("crypto");
    await SO.ensureSocialTabellen();
    const leeren = async () => { await sqlPool`DELETE FROM fiaon_social_dateien WHERE post_id IN (SELECT id FROM fiaon_social_posts WHERE extern_id LIKE 'pruef-e640-%')`; await sqlPool`DELETE FROM fiaon_social_verlauf WHERE post_id IN (SELECT id FROM fiaon_social_posts WHERE extern_id LIKE 'pruef-e640-%')`.catch(() => {}); await sqlPool`DELETE FROM fiaon_social_posts WHERE extern_id LIKE 'pruef-e640-%'`; };
    await leeren();
    const heute = berlinToday();
    const neu = async (k: string, o: { id?: string; std?: number; status?: string; web?: boolean; ids?: boolean; format?: string } = {}) => {
      const am = new Date(Date.now() - (o.std ?? 48) * 3_600_000);
      const v = o.id ? { instagram: { am: am.toISOString(), permalink: `https://www.instagram.com/reel/K${o.id}/`, plattform_id: o.ids ? undefined : o.id, von: "Automatik (Meta)" } } : {};
      const [p] = (await sqlPool`
        INSERT INTO fiaon_social_posts (extern_id, titel, format, marke, welt, kanaele, plan_datum, status, caption, ki_noetig, dateien, veroeffentlicht, veroeffentlicht_am, website_sichtbar, plattform_ids)
        VALUES (${`pruef-e640-${k}`}, ${`Prüfbeitrag ${k} lang genug`}, ${o.format ?? "bild"}, 'global', 'glas', ${["instagram"]}, ${heute}::date, ${o.status ?? "veroeffentlicht"}, 'Ein ruhiger Text zum Prüfen.', true, '[]'::jsonb,
                ${JSON.stringify(v)}::text::jsonb, ${o.id ? am : null}, ${o.web ?? true}, ${JSON.stringify(o.ids ? { instagram: o.id } : {})}::text::jsonb) RETURNING id`) as any[];
      const id = Number(p.id), bytes = await sharp({ create: { width: 1080, height: 1350, channels: 3, background: { r: id % 255, g: 90, b: 200 } } }).jpeg().toBuffer(), sha = crypto.createHash("sha256").update(bytes).digest("hex");
      const [d] = (await sqlPool`INSERT INTO fiaon_social_dateien (post_id, pos, rolle, dateiname, mime, bytes, sha256, breite, hoehe, inhalt, hochgeladen_von) VALUES (${id}, 1, 'bild', ${`${k}.jpg`}, 'image/jpeg', ${bytes.length}, ${sha}, 1080, 1350, ${bytes}, 'pruef') RETURNING id`) as any[];
      await sqlPool`UPDATE fiaon_social_posts SET dateien = ${JSON.stringify([{ datei_id: Number(d.id), pos: 1, rolle: "bild", dateiname: `${k}.jpg`, sha256: sha }])}::text::jsonb WHERE id = ${id}`;
      return { id, datei: Number(d.id) };
    };
    const sicht = async (id: number) => !!((await sqlPool`SELECT website_sichtbar AS s FROM fiaon_social_posts WHERE id = ${id}`) as any[])[0]?.s;
    const da = await neu("da", { id: "9001" }), weg = await neu("weg", { id: "9002" }), wegAlt = await neu("weg-ids", { id: "9003", ids: true }), netz = await neu("netz", { id: "9004" }), noch = await neu("noch", { id: "9005" }), frisch = await neu("frisch", { id: "9006", std: 0.3 }), kuerzel = await neu("kuerzel", { id: "9007" });
    const gefragt: string[] = [];
    const g: any = async (pfad: string) => {
      gefragt.push(pfad);
      if (pfad === "9002" || pfad === "9003") throw new MetaFehler("Das Objekt gibt es nicht", 100, 400, 33);
      if (pfad === "9004") throw new MetaFehler("Meta bremst", 4, 400, null);
      return { id: pfad };
    };
    const zeit = Date.now() - 60 * 86_400_000;
    const liste = [{ id: "9001", permalink: "https://www.instagram.com/reel/K9001/", zeitMs: zeit }, { id: "77", permalink: "https://www.instagram.com/p/K9007/", zeitMs: zeit }, { id: "78", permalink: null, zeitMs: zeit }];
    ok((await SM.geloeschteVonDerWebsite(g, [])) === 0 && !gefragt.length, "leere Profil-Liste: nichts anfassen, nichts fragen");
    const n = await SM.geloeschteVonDerWebsite(g, liste);
    ok(n === 2 && !(await sicht(weg.id)) && !(await sicht(wegAlt.id)), "zwei gelöschte Beiträge sind von der Website", `n=${n}`);
    ok((await sicht(da.id)) && !gefragt.includes("9001"), "was im Profil steht, bleibt — ohne Nachfrage bei Meta");
    ok(await sicht(netz.id), "Meta bremst: bleibt stehen (kein Beleg fürs Löschen)");
    ok(await sicht(noch.id), "fehlt in der Liste, Meta kennt ihn aber: bleibt stehen");
    ok((await sicht(frisch.id)) && !gefragt.includes("9006"), "gerade erst gepostet: noch nicht prüfen");
    ok((await sicht(kuerzel.id)) && !gefragt.includes("9007"), "gleicher Link, andere Kennung: gilt als vorhanden");
    const vz = (await sqlPool`SELECT art, von FROM fiaon_social_verlauf WHERE post_id = ${weg.id} ORDER BY id DESC LIMIT 1`) as any[];
    ok(vz[0]?.art === "website" && /Automatik/.test(vz[0]?.von), "der Verlauf im Studio sagt, wer es war", JSON.stringify(vz[0]));
    const voll = Array.from({ length: 50 }, (_, i) => ({ id: `v${i}`, permalink: null, zeitMs: Date.now() - i * 60_000 }));
    const vorher = gefragt.length; await SM.geloeschteVonDerWebsite(g, voll);
    ok(gefragt.length === vorher, "volle Liste, Beitrag älter als ihr Ende: nicht prüfen");

    const storyP = await neu("story", { format: "story" }), geplant = await neu("geplant", { status: "freigegeben", web: false });
    F.sozialFeedLeeren();
    const e1 = await W.webBilderNachziehen(new Date(), 100);
    const web = async (d: number) => ((await sqlPool`SELECT breite, hoehe, mime, bytes FROM fiaon_social_dateien WHERE quelle_id = ${d} AND variante = 'web_480' AND geloescht_am IS NULL`) as any[]);
    ok((await web(da.datei))[0]?.breite === 480 && (await web(geplant.datei)).length === 1, "kleines Web-Bild für Sichtbares und für Geplantes", JSON.stringify(e1));
    ok((await web(storyP.datei)).length === 0 && (await web(weg.datei)).length === 0, "nicht für Storys, nicht für Ausgeblendetes");
    const e2 = await W.webBilderNachziehen(new Date(), 100);
    ok(e2.angelegt === 0, "zweiter Lauf legt nichts doppelt an", JSON.stringify(e2));
    const feed = await F.sozialFeed({ marke: "global", n: "24" });
    const pd = feed.posts.find((p) => p.id === da.id), klein2 = pd?.bilder[0].klein;
    ok(klein2?.breite === 480 && pd?.bilder[0].gross.breite === 1080 && !!(await F.websiteBild(Number(klein2?.url.split("/").pop()))), "der Feed liefert klein und groß, beide sind abrufbar");
    ok(!feed.posts.some((p) => p.id === weg.id), "Gelöschtes steht nicht mehr im Feed");
    await leeren(); await sqlPool.end();
  }
  console.log(`\n${schlecht ? "✗" : "✓"} ${gut}/${gut + schlecht} Prüfungen bestanden${lokal ? "" : " (offline)"}`); process.exit(schlecht ? 1 : 0);
})();
