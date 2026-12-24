// Prüfstand E-639 (24.12.2026): Storys in der Meta-Automatik und der vollständige Link auf Facebook.
// KEIN echter Meta-Aufruf: Meta ist eine Attrappe (g), die mitschreibt. Teil 1 offline, Teil 2 gegen eine LOKALE Test-DB:
//   env -i HOME=$HOME PATH=… DATABASE_URL=postgresql://fiaon@127.0.0.1:54329/fiaon_e639 node_modules/.bin/tsx scripts/pruef-e639.ts
let gut = 0, schlecht = 0;
function ok(b: unknown, was: string, extra = "") { if (b) { gut++; console.log(`  ✓ ${was}`); } else { schlecht++; console.log(`  ✗ ${was}${extra ? ` — ${extra}` : ""}`); } }
process.env.META_APP_ID = "1"; process.env.META_APP_SECRET = "pruef-geheimnis"; process.env.META_SYSTEM_TOKEN = "pruef-token";

async function main() {
  const lokal = /127\.0\.0\.1:54329\//.test(String(process.env.DATABASE_URL));
  const R = await import("../shared/fiaon-social-meta");
  console.log("── 1 · Regeln (rein)");
  const d = (id: number, rolle: string, mime = "image/jpeg") => ({ datei_id: id, pos: 0, rolle, mime });
  const foto = R.medienPlan("story", [d(1, "story")]) as any, film = R.medienPlan("story", [d(2, "story", "video/mp4")]) as any;
  ok(foto.art === "story" && foto.video === false && film.video === true, "Story: Foto und Film erkannt");
  ok("fehler" in (R.medienPlan("story", []) as any) && "fehler" in (R.medienPlan("story", [d(1, "story"), d(2, "story")]) as any) && "fehler" in (R.medienPlan("story", [d(1, "story", "image/png")]) as any), "Story ohne Datei, mit zwei Dateien oder PNG → Fehler statt Post");
  ok(!(R.RASTER_FORMATE as readonly string[]).includes("story") && (R.AUTO_FORMATE as readonly string[]).includes("story"), "Story geht automatisch, zählt aber nicht im Raster");
  // Die Eingangsprüfung beim Hochladen muss dasselbe annehmen, was die Automatik später posten kann.
  const D = await import("../server/lib/fiaon-social-dateien");
  const typ = (mime: string, moovVorne: boolean | null = true) => ({ mime, endung: "", breite: 1080, hoehe: 1920, sekunden: 8, moovVorne }) as any;
  ok(D.rolleTypFehler("story", typ("video/mp4"), "a.mp4") === null && D.rolleTypFehler("story", typ("image/jpeg"), "a.jpg") === null, "Upload: Story als MP4-Film und als Foto angenommen");
  ok(!!D.rolleTypFehler("story", typ("video/quicktime"), "a.mov") && !!D.rolleTypFehler("story", typ("application/pdf"), "a.pdf"), "Upload: MOV und PDF als Story abgelehnt");
  ok(!!D.rolleTypFehler("bild", typ("video/mp4"), "a.mp4") && !!D.rolleTypFehler("cover", typ("video/mp4"), "a.mp4"), "Upload: Film als Folie oder Titelbild weiter abgelehnt");
  ok(D.metaHinweise("story", typ("video/mp4", false), 1, "a.mp4").length === 1 && D.metaHinweise("story", typ("image/png", null), 1, "a.png").length === 1, "Hinweise: moov hinten und PNG als Story");
  const L = "https://fiaon.com/business/wissen/ein-beantragen?utm_source=facebook&utm_medium=social";
  const mit = "Los.\n\nAnleitung: fiaon.com/business/wissen/ein-beantragen\n\n#a #b";
  ok(R.captionFuerMeta(mit, "facebook", L) === `Los.\n\nAnleitung: ${L}\n\n#a #b\n\n${R.FB_KI_SATZ}`, "Facebook: kurze Adresse wird zum vollständigen Link");
  ok(R.captionFuerMeta(mit, "instagram", L) === mit, "Instagram: Text unverändert");
  ok(R.fbTextMitLink("Los.\n\n#a #b", L) === `Los.\n\nMehr dazu: ${L}\n\n#a #b`, "ohne Adresse im Text: eigene Zeile vor den Hashtags");
  ok(R.fbTextMitLink("Los.", null) === "Los." && R.fbTextMitLink("Los.", "https://example.com/x") === "Los." && R.fbTextMitLink("Los.", "https://fiaon.com.example.com/x") === "Los.", "kein Link oder fremde Adresse → Text bleibt");
  ok(R.fbTextMitLink("fiaon.com/business/wissen/ein-beantragen-2", L).includes("ein-beantragen-2\n\nMehr dazu:"), "eine längere Adresse wird nicht zerschnitten");
  ok(R.fbTextMitLink(R.fbTextMitLink(mit, L), L) === R.fbTextMitLink(mit, L), "zweimal angewendet → derselbe Text");
  ok(R.captionFuerMeta(`${"x".repeat(3000)}`, "facebook", L).length === 2200, "auch mit Link höchstens 2.200 Zeichen");
  if (!lokal) console.log("\n(Teil 2 übersprungen — nur gegen die lokale Test-DB 127.0.0.1:54329)");
  else {
    console.log("── 2 · Der Lauf gegen die lokale DB (Meta als Attrappe)");
    const { sqlPool } = await import("../server/lib/db-pool");
    const S = await import("../server/lib/fiaon-social"); const SM = await import("../server/lib/fiaon-social-meta"); const M = await import("../server/lib/fiaon-meta");
    const F = await import("../server/lib/fiaon-sozial-feed");
    await S.ensureSocialTabellen(); await SM.ensureMetaAutomatikTabellen();
    await sqlPool`DELETE FROM fiaon_social_meta_auftraege`; await sqlPool`DELETE FROM fiaon_settings WHERE key LIKE 'social_%'`; await sqlPool`DELETE FROM fiaon_social_posts WHERE extern_id LIKE 'pruef-e639-%'`;
    const log: { pfad: string; methode: string; params: any; einmal: boolean }[] = []; const hoch: string[] = [];
    let n = 5000, kiFeldAblehnen = false, publishNetz = false, fbNetz = false, kiBestaetigt: boolean | undefined = true;
    const igStorys: any[] = [], fbStorys: any[] = [], igFeed: any[] = [];
    const g: any = async (pfad: string, opt: any = {}) => {
      const methode = opt.methode ?? "GET"; log.push({ pfad, methode, params: opt.params ?? {}, einmal: !!opt.einmal });
      if (pfad === "debug_token") return { data: { is_valid: true, scopes: ["instagram_basic", "instagram_content_publish", "pages_manage_posts"] } };
      if (pfad === "me/accounts") return { data: [{ id: "seite1", name: "FIAON", access_token: "seiten-token", instagram_business_account: { id: "ig1", username: "fiaon.ltd" } }] };
      if (pfad === "ig1/media" && methode === "POST") { if (kiFeldAblehnen && opt.params.is_ai_generated) throw new M.MetaFehler("Invalid parameter is_ai_generated", 100, 400); return { id: `c${n++}` }; }
      if (pfad === "ig1/media") return { data: igFeed };
      if (pfad === "ig1/stories") return { data: igStorys };
      if (pfad === "ig1/media_publish") { const id = `m${n++}`; igStorys.push({ id, timestamp: new Date().toISOString(), permalink: `https://www.instagram.com/stories/fiaon.ltd/${id}` }); if (publishNetz) throw new M.MetaFehler("Meta nicht erreichbar", null, 0); return { id }; }
      if (/^c\d+$/.test(pfad)) return { status_code: "FINISHED" };
      if (/^m\d+$/.test(pfad)) return { permalink: `https://www.instagram.com/stories/fiaon.ltd/${pfad}`, ...(kiBestaetigt === undefined ? {} : { is_ai_generated: kiBestaetigt }) };
      if (pfad === "seite1/photos") return { id: `f${n++}`, post_id: `seite1_${n++}` };
      if (pfad === "seite1/photo_stories" || (pfad === "seite1/video_stories" && opt.params.upload_phase === "finish")) { const id = String(n++); fbStorys.push({ post_id: id, creation_time: String(Math.floor(Date.now() / 1000)), url: `https://www.facebook.com/stories/1/${id}/` }); if (fbNetz) throw new M.MetaFehler("Meta nicht erreichbar", null, 0); return { success: true, post_id: id }; }
      if (pfad === "seite1/video_stories") return { video_id: `v${n++}`, upload_url: "https://rupload.facebook.com/video-upload/x" };
      if (pfad === "seite1/stories") return { data: fbStorys };
      if (pfad === "seite1/feed") return { data: [] };
      throw new Error(`Attrappe kennt ${methode} ${pfad} nicht`);
    };
    await (async () => { let f = ""; const echt = globalThis.fetch; let gerufen = 0; (globalThis as any).fetch = async () => { gerufen++; return new Response("{}"); };
      try { await (SM as any)._storyHochladenPruefen("https://boese.example/x", "geheim", "https://fiaon.com/x"); } catch (e: any) { f = String(e.message); }
      (globalThis as any).fetch = echt; ok(/Unerwartete/.test(f) && gerufen === 0, "Seiten-Token geht nie an eine fremde Hochlade-Adresse", f); })();
    SM._storyHochladenSetzen(async (u, t, f) => { hoch.push(`${u}|${t}|${f}`); });
    const neu = async (x: { id: string; format?: string; welt?: string; ki?: boolean; min: number; dateien: any[]; caption?: string; bildtexte?: string[]; link?: string; kanaele?: string[] }) => {
      const plan = new Date(Date.now() - x.min * 60_000);
      const [r] = (await sqlPool`
        INSERT INTO fiaon_social_posts (extern_id, titel, format, marke, welt, kanaele, plan_datum, plan_zeitpunkt, status, caption, ki_noetig, dateien, bildtexte, link)
        VALUES (${`pruef-e639-${x.id}`}, ${`Prüfstory ${x.id} lang genug`}, ${x.format ?? "story"}, 'global', ${x.welt ?? "glas"}, ${x.kanaele ?? ["instagram", "facebook"]}, ${plan.toISOString().slice(0, 10)}::date, ${plan}, 'freigegeben',
                ${x.caption ?? ""}, ${!!x.ki}, ${JSON.stringify(x.dateien)}::text::jsonb, ${JSON.stringify(x.bildtexte ?? [])}::text::jsonb, ${x.link ?? null}) RETURNING id`) as any[];
      return Number(r.id);
    };
    const dt = (id: number, rolle: string, mime = "image/jpeg") => ({ datei_id: id, pos: 0, rolle, mime, dateiname: `d${id}`, sha256: "0".repeat(64), bytes: 1, breite: 1080, hoehe: 1920, sekunden: null });
    const post = async (id: number) => ((await sqlPool`SELECT status, veroeffentlicht, checkliste, website_sichtbar, plan_zeitpunkt FROM fiaon_social_posts WHERE id = ${id}`) as any[])[0];
    const anzahl = (re: RegExp) => log.filter((l) => re.test(l.pfad) && l.methode === "POST").length;
    await sqlPool`INSERT INTO fiaon_settings (key, value, updated_at) VALUES ('social_auto_aktiv_seit', ${new Date(Date.now() - 60 * 60_000).toISOString()}, NOW())`;
    SM._speicherLeeren();

    const s1 = await neu({ id: "foto", ki: true, min: 5, dateien: [dt(1, "story")], bildtexte: ["Text im Bild", "Mit KI erstellt"], caption: "Interne Notiz" });
    let e = await SM.metaPostenLauf(new Date(), g); let p = await post(s1);
    const c1 = log.find((l) => l.pfad === "ig1/media" && l.methode === "POST")?.params;
    ok(e.gepostet === 2 && c1?.media_type === "STORIES" && /meta-datei\/1\?/.test(c1.image_url) && !("caption" in c1) && c1.is_ai_generated === "true", "Foto-Story auf Instagram: STORIES, Bild, KI-Feld, kein Text", JSON.stringify(c1));
    ok(log.find((l) => l.pfad === "seite1/photos")?.params.published === "false" && anzahl(/photo_stories/) === 1 && log.find((l) => /photo_stories/.test(l.pfad))?.einmal, "Foto-Story auf Facebook: eigenes Hochladen, dann genau einmal photo_stories");
    ok(p.status === "veroeffentlicht" && /stories/.test(p.veroeffentlicht.instagram.permalink) && /stories/.test(p.veroeffentlicht.facebook.permalink) && !p.website_sichtbar, "im Studio gemeldet, nicht auf der Website");
    const v = anzahl(/media_publish|photo_stories/); await SM.metaPostenLauf(new Date(), g); ok(anzahl(/media_publish|photo_stories/) === v, "zweiter Lauf: nichts doppelt");

    log.length = 0; const s2 = await neu({ id: "film", ki: true, min: 4, dateien: [dt(2, "story", "video/mp4")], bildtexte: ["Film: KI"] });
    e = await SM.metaPostenLauf(new Date(), g);
    ok(e.gepostet === 2 && /meta-datei\/2\?/.test(log.find((l) => l.pfad === "ig1/media")?.params.video_url ?? log.find((l) => l.params.video_url)?.params.video_url) && hoch.length === 1 && /rupload\.facebook\.com.*\|seiten-token\|.*meta-datei\/2\?/.test(hoch[0]), "Film-Story: Instagram video_url, Facebook über den Hochlade-Server");
    ok(log.some((l) => l.params.upload_phase === "finish" && l.einmal && l.params.is_ai_generated === "true"), "Facebook-Film mit KI-Feld, Abschluss genau einmal"); void s2;

    log.length = 0; const s3 = await neu({ id: "ohnehinweis", ki: true, min: 3, dateien: [dt(3, "story")], bildtexte: ["Nur Text"] });
    e = await SM.metaPostenLauf(new Date(), g);
    ok(anzahl(/media|stories|photos/) === 0 && (await post(s3)).status === "freigegeben", "KI-Story ohne sichtbaren Hinweis im Bild → geht nicht raus");

    log.length = 0; kiFeldAblehnen = true; kiBestaetigt = false; const s4 = await neu({ id: "kifeld", ki: true, min: 3, dateien: [dt(4, "story")], bildtexte: ["Mit KI erstellt"] });
    e = await SM.metaPostenLauf(new Date(), g); kiFeldAblehnen = false; kiBestaetigt = true;
    const stopp = (await sqlPool`SELECT 1 FROM fiaon_settings WHERE key = 'social_auto_ki_stopp'`) as any[];
    ok(!!(await post(s4)).veroeffentlicht?.instagram && log.filter((l) => l.params.media_type === "STORIES").length === 2 && !stopp.length, "Meta lehnt das KI-Feld ab → Story ohne das Feld, keine Vollbremsung für andere Posts");

    log.length = 0; publishNetz = true; fbNetz = true; const s5 = await neu({ id: "netz", min: 2, dateien: [dt(5, "story")] });
    e = await SM.metaPostenLauf(new Date(), g); publishNetz = false; fbNetz = false; await SM.metaPostenLauf(new Date(), g); p = await post(s5);
    ok(anzahl(/media_publish/) === 1 && anzahl(/photo_stories/) === 1 && p.veroeffentlicht?.instagram && p.veroeffentlicht?.facebook, "Antwort verloren: Story wird gefunden, nicht doppelt gepostet");

    // Wechsel hell/dunkel: eine helle Story zwischen zwei Posts darf den hellen Post danach nicht verdrängen.
    await sqlPool`DELETE FROM fiaon_social_meta_auftraege`; await sqlPool`DELETE FROM fiaon_social_posts WHERE extern_id LIKE 'pruef-e639-%'`;
    const alt = await neu({ id: "alt", format: "bild", welt: "kino", min: 60 * 20, dateien: [dt(10, "bild")], caption: "Der letzte dunkle Beitrag im Profil von gestern" });
    igFeed.push({ id: "m1", caption: "Der letzte dunkle Beitrag im Profil von gestern", timestamp: new Date(Date.now() - 20 * 3_600_000).toISOString(), permalink: "https://www.instagram.com/p/m1/" }); void alt;
    await neu({ id: "st", welt: "glas", min: 1, dateien: [dt(11, "story")] });
    const hell = await neu({ id: "hell", format: "bild", welt: "glas", min: -120, dateien: [dt(12, "bild")], caption: "Der naechste helle Beitrag mit eigenem Text" });
    await SM.metaPostenLauf(new Date(), g); await SM.metaPostenLauf(new Date(), g);
    ok(!!(await post(hell)).plan_zeitpunkt, "Story stört den Hell/Dunkel-Wechsel nicht — der helle Post behält seine Uhrzeit");
    const st = await SM.metaAutomatikStand(g); ok(st.naechster?.id === hell && st.naechsterTon === "hell", "Stand im Studio nennt den nächsten Post und seinen Ton");
    await sqlPool`UPDATE fiaon_social_posts SET website_sichtbar = TRUE WHERE extern_id LIKE 'pruef-e639-%'`; F.sozialFeedLeeren();
    ok(!(await F.sozialFeed({ marke: "alle", n: 12 })).posts.some((x) => x.format === "story"), "Website-Feed zeigt keine Storys");
    const vs = await S.instagramVorschau(7, "alle", { stufe: "geschaeftsfuehrung", agentId: null, name: "Prüf", darfTrotzdem: false } as any); ok(!JSON.stringify(vs).includes('"format":"story"'), "Profilraster im Studio ohne Storys");
    // Der ganze Weg einer Film-Story: Upload → gespeichert → Automatik erkennt sie; im Studio kein <img> auf ein MP4.
    const mp4 = Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from("ftypisom"), Buffer.alloc(12), Buffer.from([0, 0, 0, 8]), Buffer.from("moov"), Buffer.from([0, 0, 0, 8]), Buffer.from("mdat")]);
    const sha = (await import("node:crypto")).createHash("sha256").update(mp4).digest("hex");
    const morgen = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
    const roh = { schema: "fiaon-social-post/1", id: "pruef-e639-upload", serie: "Prüf", titel: "Film-Story aus dem Upload", format: "story", welt: "buehne", marke: "global", kanaele: ["instagram", "facebook"], plan: { datum: morgen, zeit: "09:00", zeitzone: "Europe/Berlin", reihenfolge: 1 }, status: "zur_freigabe", dateien: [{ datei: "s.mp4", rolle: "story", sekunden: 8, sha256: sha }], caption_datei: "CAPTION.txt", alt_text_datei: "ALT-TEXT.txt", hashtags: [], ki_kennzeichnung: { noetig: true, grund: "Prüf-Film mit KI" }, wortcheck: { ergebnis: "offen", ausnahmen: [] }, bildtexte: ["Film mit KI erstellt."], themen: ["global"] };
    const So = await import("../shared/fiaon-social"); const pm = So.manifestPruefen(roh) as any;
    ok(pm.ok, "Upload: meta.json der Film-Story ist gültig", JSON.stringify(pm).slice(0, 300));
    const auf = await S.socialImport({ manifest: pm.manifest, metaRoh: roh, warnungen: [], caption: "Film mit KI erstellt.", altText: "Prüfbild", dateien: [{ name: "s.mp4", inhalt: mp4 }], ordner: null, probe: false, wer: { von: "Prüf", name: "Prüf", agentId: null, stufe: "import" } as any }).catch((x: any) => ({ status: 0, antwort: { fehler: x.message } })) as any;
    const [im] = (await sqlPool`SELECT id, status, dateien FROM fiaon_social_posts WHERE extern_id = 'pruef-e639-upload'`) as any[];
    const pl = im ? R.medienPlan("story", im.dateien.map((x: any) => ({ ...x, mime: x.mime ?? "video/mp4" }))) as any : null;
    ok(auf.status >= 200 && auf.status < 300 && pl?.art === "story" && pl.video === true, "Upload → gespeichert → Automatik erkennt die Film-Story", JSON.stringify(auf).slice(0, 300));
    await sqlPool`DELETE FROM fiaon_social_meta_auftraege`; await sqlPool`DELETE FROM fiaon_social_posts WHERE extern_id LIKE 'pruef-e639-%'`; await sqlPool.end();
  }
  console.log(`\n${schlecht ? "✗" : "✓"} ${gut}/${gut + schlecht} Prüfungen bestanden${lokal ? "" : " (offline)"}`); process.exit(schlecht ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
