// ════════════════════════════════════════════════════════════════════════
// PRÜFSTAND MIT DATENBANK: Operating Agreement von Hand unterschrieben — Scan im Namen des Kunden (E-546, 03.12.2026)
//
// Fall 03.12.2026: Ein Kunde druckte sein Operating Agreement aus, unterschrieb es mit Tinte und schickte den Scan per Mail.
// Das Portal kannte für das Operating Agreement nur die digitale Unterschrift — das Team konnte den Scan nicht als
// „unterschrieben“ eintragen. Alle Daten sind ausgedacht (Muster).
//
//   1  Saat: Auftrag mit Operating Agreement zur digitalen Unterschrift (wie die Produktion), dazu SS-4 und ein weiteres Dokument
//   2  Schutz: Kunde selbst (bleibt digital) · Foto statt PDF · das unveränderte Original — nichts ändert sich
//   3  Das Team legt den Scan ab: Original unterschrieben (Nachweis „handschriftlich_scan“, Team), Scan-Fassung, Station erledigt,
//      Verlauf an den Kunden gerichtet, „Ihre Unterschriften“ zeigt „unterschrieben“, Team-Übersicht ohne „Es unterschreiben noch“,
//      ein zweiter Scan wird abgewiesen
//   4  Zurücknehmen: Original wieder offen (digital), Station „in Arbeit“ mit Satz, Kundensatz „digital im Portal“, neuer Scan geht
//   5  Unverändert: SS-4 von Hand wie bisher; ein anderes digitales Dokument nimmt weiterhin keinen Scan an
//   6  Digitale Teil-Unterschrift (zwei Mitglieder): kein Scan; eine digitale Unterschrift lässt sich nie zurücknehmen
//   7  Station schon erledigt: kein zweiter Satz im Verlauf · Datei lag schon als normales Dokument im Tresor: wird zur Scan-Fassung
//   8  Station gab es noch nicht: sie entsteht erledigt (INSERT-Weg)
//   9  Quelltext: Ausnahme nur fürs Team und nur fürs Operating Agreement, Prüfungen vor dem Speichern
//
// ── NIE GEGEN DIE PRODUKTION ──
//   B=/opt/homebrew/opt/postgresql@18/bin   (oder @16)
//   $B/createdb -h 127.0.0.1 -p 54329 -U fiaon -T fiaon_pruefstand_e408_basis fiaon_pruefstand_e546_oa
//   env -i PATH="$PATH" HOME="$HOME" TZ=Europe/Berlin CRONS=aus DOTENV_CONFIG_PATH=/dev/null \
//     DATABASE_URL=postgresql://fiaon@127.0.0.1:54329/fiaon_pruefstand_e546_oa node_modules/.bin/tsx scripts/pruef-global-oa-scan.ts
//   $B/dropdb -h 127.0.0.1 -p 54329 -U fiaon fiaon_pruefstand_e546_oa
// ════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import path from "node:path";

const url = String(process.env.DATABASE_URL ?? "");
let ziel: URL | null = null;
try { ziel = new URL(url); } catch { /* unten */ }
if (!ziel || !["127.0.0.1", "localhost"].includes(ziel.hostname) || !/^fiaon_pruefstand_/.test(ziel.pathname.replace(/^\//, ""))) {
  console.error("ABBRUCH: Dieser Prüfstand schreibt. Er läuft nur gegen eine lokale Kopie fiaon_pruefstand_… auf 127.0.0.1."); process.exit(2);
}
for (const k of ["BREVO_API_KEY", "MAKE_WEBHOOK_URL", "TWILIO_AUTH_TOKEN", "AIRWALLEX_API_KEY", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "DATABASE_URL_EXTERN"]) {
  if (process.env[k]) { console.error(`ABBRUCH: ${k} ist gesetzt. Bitte mit leerer Umgebung starten (env -i …).`); process.exit(2); }
}
globalThis.fetch = (async () => { throw new Error("Prüfstand: kein Netz"); }) as typeof fetch;

let gut = 0; const rot: string[] = []; let aktuell = "";
const abschnitt = (nr: string, t: string) => { aktuell = nr; console.log(`\n── ${nr}  ${t} ${"─".repeat(Math.max(0, 66 - t.length))}`); };
function ok(bed: unknown, text: string, fund?: unknown): void {
  if (bed) { gut++; return; }
  rot.push(`${aktuell}: ${text}`); console.log(`  ROT   ${text}${fund !== undefined ? `  →  ${typeof fund === "string" ? fund.slice(0, 600) : JSON.stringify(fund).slice(0, 600)}` : ""}`);
}
const { sqlPool } = await import("../server/lib/db-pool");
const AK: any = await import("../server/lib/fiaon-global-akte-komplett");
const L: any = await import("../server/lib/fiaon-global-bereich");
const M: any = await import("../server/lib/fiaon-global-mandat");
const A: any = await import("../server/lib/fiaon-global-auftrag");
const G: any = await import("../server/lib/fiaon-global-angebot");
const U: any = await import("../server/lib/fiaon-global-unterschrift");
const C: any = await import("../shared/fiaon-global-angebot-kapital-c");
const S: any = await import("../shared/fiaon-global-akte");
const W = S.HANDSCHRIFT_WOERTER.de;

abschnitt("1", "Saat: Operating Agreement zur digitalen Unterschrift");
await A.ensureGlobalTabelle(); await L.ensureGlobalBereich(); await M.ensureGlobalMandat(); await G.ensureAngebotTabellen();
const stempel = Date.now().toString(36).toUpperCase();
const REF = `FIAON-E546${stempel}-P1`, REF2 = `FIAON-E546${stempel}-P2`, REF3 = `FIAON-E546${stempel}-P3`, REF4 = `FIAON-E546${stempel}-P4`;
const txt = (o: unknown) => JSON.stringify(o);
const RECHNUNG_AM = new Date(Date.now() - 2 * 3600_000);
async function auftragAnlegen(ref: string): Promise<void> {
  const MAIL = `max.pruefmann.${ref.slice(-12).toLowerCase()}@beispiel.example`;
  const [ang] = (await sqlPool`
    INSERT INTO fiaon_global_angebote (angebot_ref, fassung, kunde, parameter, buergin, status, gueltig_bis, angenommen_am, auftrag_ref)
    VALUES (${`FIAON-IA-C${ref.slice(-8)}`}, 'IA-KAPITAL-2026-10-27-C', ${sqlPool.json({ art: "privat", vorname: "Max", nachname: "Prüfmann", email: MAIL } as any)},
            ${sqlPool.json({ ...C.KAPITAL_C_VORGABEN, zahlungszielTage: 7 } as any)}, ${sqlPool.json({ name: "Muster Partner LLC" } as any)}, 'angenommen', '2026-12-31', NOW() - INTERVAL '2 hours', ${ref}) RETURNING id`) as any[];
  await sqlPool`INSERT INTO fiaon_global_angebot_teile (angebot_id, nr, titel, betrag_cents, faelligkeit, zahlungsziel_tage, bestell_ref, rechnung_am)
    VALUES (${Number(ang.id)}, 1, 'Gründung, Konto und Karten sowie Fast-Track', 328900, 'sofort', 7, ${ref}, ${RECHNUNG_AM})`;
  await sqlPool`INSERT INTO fiaon_applications (ref, type, status, pack_key, pack_name, payment_reference, payment_status, amount_due, invoice_number, invoice_date, payment_due_date, email, first_name, last_name, country)
    VALUES (${ref}, 'business', 'submitted', 'global_individuell', 'Kapital-Angebot (Prüfstand)', ${"PAY" + ref.slice(-12)}, 'paid', 3289.00, ${"FIAON-INV-PRUEF-" + ref.slice(-6)}, ${RECHNUNG_AM}, ${RECHNUNG_AM}, ${MAIL}, 'Max', 'Prüfmann', 'DE')`;
  await sqlPool`INSERT INTO fiaon_global_auftraege (ref, paket_key, land, firma, ansprechpartner, bestaetigungen, vertrag_version, vertrag_sprache, unterschrieben_am, quelle, status, firma_name, email, rechnung_ust_modus, gesellschaft, jahresbetreuung)
    VALUES (${ref}, 'global_individuell', 'DE',
      to_jsonb(${txt({ art: "privat", land: "DE", name: "Max Prüfmann", strasse: "Prüfweg 1", plz: "12345", ort: "Musterstadt" })}::text),
      to_jsonb(${txt({ anrede: "Herr", vorname: "Max", nachname: "Prüfmann", funktion: "Privatperson", email: MAIL, telefon: "" })}::text),
      to_jsonb(${txt({ annahme: "x", kapitalangebot: true, kapitalPrivat: true, sofortBeginn: true })}::text),
      'IA-KAPITAL-2026-10-27-C', 'de', NOW() - INTERVAL '2 hours', 'individualangebot', 'gestartet', 'Max Prüfmann', ${MAIL}, 'none',
      to_jsonb(${txt({ name: "MUSTERWERK LLC", bundesstaat: "DE", geprueft: true })}::text), TRUE)`.catch(async () => {
      await sqlPool`INSERT INTO fiaon_global_auftraege (ref, paket_key, land, firma, ansprechpartner, bestaetigungen, vertrag_version, vertrag_sprache, unterschrieben_am, quelle, status, firma_name, email, rechnung_ust_modus, gesellschaft)
        VALUES (${ref}, 'global_individuell', 'DE', to_jsonb(${txt({ art: "privat", land: "DE", name: "Max Prüfmann" })}::text), to_jsonb(${txt({ anrede: "Herr", vorname: "Max", nachname: "Prüfmann", email: MAIL })}::text),
          to_jsonb(${txt({ annahme: "x" })}::text), 'IA-KAPITAL-2026-10-27-C', 'de', NOW() - INTERVAL '2 hours', 'individualangebot', 'gestartet', 'Max Prüfmann', ${MAIL}, 'none', to_jsonb(${txt({ name: "MUSTERWERK LLC" })}::text))`;
    });
  for (const [k, st, h] of [["operating_agreement", "in_arbeit", "Ihr Operating Agreement liegt im Tresor bereit – bitte prüfen und digital unterschreiben."], ["ein", "in_arbeit", "Ihr Antrag auf die EIN liegt zur Unterschrift bereit."]] as const) {
    await sqlPool`INSERT INTO fiaon_global_schritte (ref, schluessel, status, hinweis, updated_at) VALUES (${ref}, ${k}, ${st}, ${h}, NOW())
      ON CONFLICT (ref, schluessel) DO UPDATE SET status = EXCLUDED.status, hinweis = EXCLUDED.hinweis, datum = NULL`;
  }
}
await auftragAnlegen(REF); await auftragAnlegen(REF2); await auftragAnlegen(REF3); await auftragAnlegen(REF4);
const pdf = (text: string) => Buffer.from(`%PDF-1.4\n% ${text}\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n`, "latin1");
const agent = { id: 928, name: "Prüf-Agent" };
const team = { team: agent };
const kunde = { kunde: { ip: "203.0.113.9", userAgent: "Prüfstand" } };
async function zurUnterschrift(ref: string, art: string, datei: string, pflicht: string | null, modus: "digital" | "handschriftlich", titel: string): Promise<{ id: number; inhalt: Buffer }> {
  const inhalt = pdf(`${ref} ${titel} ${stempel}`);
  const d = await L.dokumentSpeichern({ ref, von: "fiaon", art, dateiname: datei, mime: "application/pdf", inhalt, sichtbar: true, agentId: agent.id });
  await sqlPool`UPDATE fiaon_global_dokumente SET pflicht_key = ${pflicht}, unterschrift_gefordert = TRUE, unterschrift_art = ${modus}, titel = ${titel} WHERE id = ${d.id}`;
  return { id: Number(d.id), inhalt };
}
const OA_D = await zurUnterschrift(REF, "operating_agreement", "Operating_Agreement_MUSTERWERK_LLC.pdf", "us_operating_agreement", "digital", "Operating Agreement – MUSTERWERK LLC");
const OA = OA_D.id;
const SS4 = (await zurUnterschrift(REF, "steuer", "IRS_Form_SS-4_MUSTERWERK_LLC.pdf", "irs_ss4", "handschriftlich", "IRS Form SS-4 – Antrag auf die EIN der MUSTERWERK LLC")).id;
const WEITERES = (await zurUnterschrift(REF, "sonstiges", "Vereinbarung_MUSTERWERK_LLC.pdf", null, "digital", "Weitere Vereinbarung")).id;
const lies = async (id: number) => ((await sqlPool`SELECT id, titel, unterschrieben_am, unterschrift_nachweis, unterschrift_art, unterschrift_gefordert, geloescht_am, unterschrift_von_id, von FROM fiaon_global_dokumente WHERE id = ${id}`) as any[])[0];
const station = async (ref: string, k: string) => ((await sqlPool`SELECT status, to_char(datum, 'YYYY-MM-DD') AS datum, hinweis, geaendert_von FROM fiaon_global_schritte WHERE ref = ${ref} AND schluessel = ${k}`) as any[])[0];
const verlauf = async (ref: string) => (await sqlPool`SELECT art, sichtbar, text FROM fiaon_global_verlauf WHERE ref = ${ref} ORDER BY id DESC LIMIT 12`) as any[];
ok((await lies(OA))?.unterschrieben_am == null && (await station(REF, "operating_agreement"))?.status === "in_arbeit", "Saat: Operating Agreement offen, Station in Arbeit");

abschnitt("2", "Schutz: Kunde selbst, Foto, das unveränderte Original");
const k1 = await AK.globalScanHochladen(REF, OA, { buffer: pdf("Kunden-Scan OA " + stempel), originalname: "oa.pdf" }, kunde);
ok(k1.ok === false && k1.status === 409 && k1.error === W.nichtHandschrift, "Kunde: abgewiesen (bleibt digital im Portal)", k1);
const foto = await AK.globalScanHochladen(REF, OA, { buffer: Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 0, 0, 0, 0]), originalname: "foto.jpg" }, team);
ok(foto.ok === false && foto.status === 400 && foto.error === W.nurPdf, "Team: ein Foto wird nie angenommen (nur PDF)", foto);
const gleich = await AK.globalScanHochladen(REF, OA, { buffer: OA_D.inhalt, originalname: "Operating_Agreement.pdf" }, team);
ok(gleich.ok === false && gleich.status === 409 && gleich.error === W.unveraendert, "Team: das unveränderte Original wird abgewiesen", gleich);
const oa0 = await lies(OA);
ok(oa0.unterschrieben_am == null && oa0.unterschrift_von_id == null && oa0.titel === "Operating Agreement – MUSTERWERK LLC" && oa0.unterschrift_gefordert === true,
  "Original unverändert (kein Datum, keine Scan-Kennung, Titel wie vorher)", oa0);
ok((await station(REF, "operating_agreement")).status === "in_arbeit", "Station unverändert in Arbeit");
const scansVorher = (await sqlPool`SELECT count(*)::int n FROM fiaon_global_dokumente WHERE ref = ${REF} AND unterschrift_von_id = ${OA}`) as any[];
ok(scansVorher[0].n === 0, "keine Scan-Fassung angelegt", scansVorher);

abschnitt("3", "Das Team legt den Scan im Namen des Kunden ab");
const t1 = await AK.globalScanHochladen(REF, OA, { buffer: pdf("Team-Scan OA von Hand " + stempel), originalname: "US 2.pdf" }, team);
ok(t1.ok === true && /Station „Operating Agreement“ ist erledigt/.test(t1.meldung), "Team: angenommen, Meldung nennt die Station", t1);
const oa = await lies(OA);
ok(oa.unterschrieben_am != null && oa.unterschrift_nachweis?.art === "handschriftlich_scan" && oa.unterschrift_nachweis?.hochgeladen_von === "team" && oa.unterschrift_nachweis?.mitarbeiter === agent.name,
  "Original unterschrieben, Nachweis „handschriftlich_scan“ vom Team mit Namen", oa);
ok(oa.unterschrift_art === "digital", "Original behält „digital“ (der Kunde könnte nach einem Zurücknehmen wieder digital unterschreiben)", oa);
ok(oa.unterschrift_nachweis?.dateiname_hochgeladen === "US 2.pdf" && /^[0-9a-f]{64}$/.test(String(oa.unterschrift_nachweis?.sha256)), "Nachweis mit Dateiname und Prüfsumme", oa.unterschrift_nachweis);
const scan = await lies(Number(t1.id));
ok(scan && Number(scan.unterschrift_von_id) === OA && scan.von === "fiaon" && scan.unterschrieben_am != null && scan.unterschrift_art === "handschriftlich" && /unterschrieben \(Scan\)$/.test(String(scan.titel)), "Scan-Fassung zeigt aufs Original, Titel „… — unterschrieben (Scan)“", scan);
const st = await station(REF, "operating_agreement");
const heute = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date());
ok(st.status === "erledigt" && st.datum === heute && st.hinweis == null && /von Hand/.test(String(st.geaendert_von)), "Station „Operating Agreement“ erledigt, heutiger Tag, alter Satz weg", st);
const v3 = await verlauf(REF);
ok(v3.some((v) => v.sichtbar && v.text === "Ihr unterschriebenes Dokument ist bei uns eingegangen: Operating Agreement."), "Verlauf an den Kunden gerichtet: Dokument eingegangen", v3);
ok(v3.filter((v) => v.sichtbar && v.art === "schritt" && v.text === "Erledigt: Operating Agreement unterschrieben.").length === 1, "Verlauf: Station erledigt, genau einmal (wie nach der digitalen Unterschrift)", v3);
const sicht: any = await AK.globalPflichtSicht(REF, "kunde");
const oaEintrag = (sicht?.eintraege ?? []).find((e: any) => e.key === "us_operating_agreement");
ok(oaEintrag?.stand === "unterschrieben", "„Ihre Unterschriften“ beim Kunden: Operating Agreement unterschrieben", sicht);
const fu: any = await U.formulareUebersicht(REF).catch((e: unknown) => ({ fehler: String(e) }));
const fz = (fu?.zeilen ?? []).find((z: any) => z.art === "us_operating_agreement");
ok(fz && fz.stand === "unterschrieben" && Array.isArray(fz.offen) && fz.offen.length === 0 && fz.vonHand === true, "Team-Übersicht „Formulare“: unterschrieben, niemand offen, „von Hand“", fz ?? fu);
const aufg = (await sqlPool`SELECT status FROM fiaon_betreiber_todos WHERE schluessel = ${`global:${REF}:scan:${OA}`}`) as any[];
ok(aufg.length >= 1 && aufg.every((a) => a.status === "erledigt"), "Team-Aufgabe zum Scan angelegt und sofort erledigt (das Team hat selbst hochgeladen)", aufg);
const t2 = await AK.globalScanHochladen(REF, OA, { buffer: pdf("zweiter Team-Scan " + stempel), originalname: "oa2.pdf" }, team);
ok(t2.ok === false && t2.status === 409 && t2.error === W.schonUnterschrieben, "ein zweiter Scan wird abgewiesen (schon unterschrieben)", t2);

abschnitt("4", "Zurücknehmen: Original wieder offen, Station wieder „in Arbeit“");
const z = await AK.globalScanZuruecknehmen(REF, OA, "falsches Dokument eingescannt (Prüfstand)", agent);
ok(z.ok === true && JSON.stringify(z.ausgeblendet) === JSON.stringify([Number(t1.id)]), "zurückgenommen, genau die Scan-Fassung ausgeblendet", z);
const oaZ = await lies(OA);
ok(oaZ.unterschrieben_am == null && oaZ.unterschrift_nachweis == null && oaZ.unterschrift_gefordert === true && oaZ.unterschrift_art === "digital", "Original offen, weiter zur digitalen Unterschrift beim Kunden", oaZ);
ok(S.unterschriftModus("us_operating_agreement", oaZ.unterschrift_art) === "digital", "Modus für den Kunden: digital");
const stZ = await station(REF, "operating_agreement");
ok(stZ.status === "in_arbeit" && stZ.datum == null && /digital unterschreiben/.test(String(stZ.hinweis)), "Station wieder „in Arbeit“ mit dem Satz „bitte prüfen und digital unterschreiben“", stZ);
ok((await lies(Number(t1.id))).geloescht_am != null, "die Scan-Fassung ist wirklich ausgeblendet (nicht gelöscht)", await lies(Number(t1.id)));
const v4 = await verlauf(REF);
ok(v4.some((v) => v.sichtbar && v.art === "dokument_neu" && /digital in Ihrem Portal unter „Für Sie zu tun“/.test(v.text) && !/von Hand/.test(v.text)), "Kundensatz passt zum Operating Agreement (digital, nicht „von Hand scannen“)", v4);
const t3 = await AK.globalScanHochladen(REF, OA, { buffer: pdf("Team-Scan OA von Hand " + stempel), originalname: "US 2.pdf" }, team);
ok(t3.ok === true && Number(t3.id) !== Number(t1.id) && (await station(REF, "operating_agreement")).status === "erledigt", "danach: dieselbe Datei wird wieder angenommen (neue Fassung), Station wieder erledigt", t3);

abschnitt("5", "Unverändert: SS-4 von Hand, anderes digitales Dokument");
const s1 = await AK.globalScanHochladen(REF, SS4, { buffer: pdf("SS-4 von Hand " + stempel), originalname: "ss4.pdf" }, team);
ok(s1.ok === true && /Registered Agent/.test(s1.meldung), "SS-4: Team-Scan wie bisher (Aufgabe an den Registered Agent)", s1);
const ein = await station(REF, "ein");
ok(/bei uns eingegangen/.test(String(ein.hinweis)) && ein.status === "in_arbeit", "SS-4: Satz an der Station EIN wie bisher, Status bleibt bis zur Einreichung", ein);
const w1 = await AK.globalScanHochladen(REF, WEITERES, { buffer: pdf("anderes Dokument " + stempel), originalname: "x.pdf" }, team);
ok(w1.ok === false && w1.status === 409 && (await lies(WEITERES)).unterschrieben_am == null, "anderes digitales Dokument: Team-Scan weiterhin abgewiesen", w1);

abschnitt("6", "Digitale Teil-Unterschrift: kein Scan; digitale Unterschrift nie zurücknehmen");
const OA2 = (await zurUnterschrift(REF2, "operating_agreement", "Operating_Agreement_ZWEI_LLC.pdf", "us_operating_agreement", "digital", "Operating Agreement – ZWEI LLC")).id;
const teil = { art: "digital", signaturen: [{ nr: 1, art: "kunde", name: "Max Prüfmann", rolle: "Member", unterschriebenAm: new Date().toISOString() }] };
await sqlPool`UPDATE fiaon_global_dokumente SET unterschrift_nachweis = ${sqlPool.json(teil as any)} WHERE id = ${OA2}`;
const tt = await AK.globalScanHochladen(REF2, OA2, { buffer: pdf("Scan trotz Teil-Unterschrift " + stempel), originalname: "oa.pdf" }, team);
const oa2 = await lies(OA2);
ok(tt.ok === false && tt.status === 409 && /schon digital unterschrieben/.test(tt.error) && oa2.unterschrift_nachweis?.art === "digital" && oa2.unterschrieben_am == null,
  "Teil-Unterschrift: Scan abgewiesen, digitaler Nachweis bleibt", { tt, oa2 });
await sqlPool`UPDATE fiaon_global_dokumente SET unterschrieben_am = NOW() WHERE id = ${OA2}`;
const dz = await AK.globalScanZuruecknehmen(REF2, OA2, "digitale Unterschrift (Prüfstand)", agent);
ok(dz.ok === false && dz.status === 409 && (await lies(OA2)).unterschrieben_am != null && (await lies(OA2)).unterschrift_nachweis?.art === "digital", "digital unterschriebenes Operating Agreement: Zurücknehmen abgewiesen", dz);

abschnitt("7", "Station schon erledigt: kein zweiter Satz im Verlauf");
const OA3 = (await zurUnterschrift(REF3, "operating_agreement", "Operating_Agreement_DREI_LLC.pdf", "us_operating_agreement", "digital", "Operating Agreement – DREI LLC")).id;
await sqlPool`UPDATE fiaon_global_schritte SET status = 'erledigt', datum = '2026-11-30', hinweis = NULL WHERE ref = ${REF3} AND schluessel = 'operating_agreement'`;
// Die Datei liegt schon als normales Dokument im Tresor (z. B. vorher allgemein abgelegt): sie wird — wie bisher — zur Scan-Fassung.
const vorab = await L.dokumentSpeichern({ ref: REF3, von: "fiaon", art: "operating_agreement", dateiname: "aus_der_mail.pdf", mime: "application/pdf", inhalt: pdf("Scan DREI " + stempel), sichtbar: false, agentId: agent.id });
const t7 = await AK.globalScanHochladen(REF3, OA3, { buffer: pdf("Scan DREI " + stempel), originalname: "oa.pdf" }, team);
const uebernommen = await lies(Number(vorab.id));
ok(t7.ok === true && Number(t7.id) === Number(vorab.id) && Number(uebernommen.unterschrift_von_id) === OA3 && uebernommen.unterschrieben_am != null,
  "schon abgelegte Datei: wird zur Scan-Fassung (kein Abweisen)", { t7, uebernommen });
const sicht3 = ((await sqlPool`SELECT sichtbar_fuer_kunde AS s FROM fiaon_global_dokumente WHERE id = ${vorab.id}`) as any[])[0];
ok(sicht3?.s === true, "die übernommene Scan-Fassung ist für den Kunden sichtbar", sicht3);
const v7 = await verlauf(REF3);
const st7 = await station(REF3, "operating_agreement");
ok(t7.ok === true && (await lies(OA3)).unterschrieben_am != null, "Scan angenommen", t7);
ok(!v7.some((v) => v.art === "schritt" && /Operating Agreement unterschrieben/.test(v.text)) && st7.status === "erledigt" && st7.datum === "2026-11-30", "kein doppelter „Erledigt“-Satz, Tag der Station bleibt", { v7, st7 });

abschnitt("8", "Station gab es noch nicht: sie entsteht erledigt, mit Satz im Verlauf");
const OA4 = (await zurUnterschrift(REF4, "operating_agreement", "Operating_Agreement_VIER_LLC.pdf", "us_operating_agreement", "digital", "Operating Agreement – VIER LLC")).id;
await sqlPool`DELETE FROM fiaon_global_schritte WHERE ref = ${REF4} AND schluessel = 'operating_agreement'`;
const t8 = await AK.globalScanHochladen(REF4, OA4, { buffer: pdf("Scan VIER " + stempel), originalname: "oa.pdf" }, team);
const st8 = await station(REF4, "operating_agreement");
const v8 = await verlauf(REF4);
ok(t8.ok === true && st8?.status === "erledigt" && st8?.datum === heute, "Station neu angelegt: erledigt mit heutigem Tag", { t8, st8 });
ok(v8.filter((v) => v.art === "schritt" && v.text === "Erledigt: Operating Agreement unterschrieben.").length === 1, "Verlauf: genau ein Satz", v8);

abschnitt("9", "Quelltext");
const q = readFileSync(path.join(path.resolve(import.meta.dirname ?? ".", ".."), "server/lib/fiaon-global-akte-komplett.ts"), "utf8");
const f = q.slice(q.indexOf("export async function globalScanHochladen"));
ok(/const oaVonHand = !kunde && d\.pflicht_key === "us_operating_agreement";/.test(f), "Ausnahme nur fürs Team und nur fürs Operating Agreement");
ok(f.indexOf("const oaVonHand") < f.indexOf("dokumentSpeichern(") && f.indexOf("W.unveraendert") < f.indexOf("dokumentSpeichern("), "Prüfungen (Ausnahme, unverändertes Original) stehen VOR dem Speichern");

await sqlPool.end({ timeout: 2 });
console.log(`\n${gut} Prüfungen bestanden${rot.length ? `, ${rot.length} ROT:\n  · ${rot.join("\n  · ")}` : ""}.`);
process.exit(rot.length ? 1 : 0);
