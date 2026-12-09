// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND „AUSGEFÜHRT NUR MIT BANKBELEG“ (E-559, 09.12.2026)
//
// Spielt gegen einen LAUFENDEN lokalen Server durch, dass keine Zahlung mehr ohne Bestätigung der Bank als
// „ausgeführt“ gilt:
//   · FIAON Banking › „Überweisung eintragen“ (Auftrag zu einer Mitarbeiter-Auszahlung und gewöhnliche Überweisung)
//   · Office › „Als überwiesen markieren“ (/admin/payouts/:id/mark-paid)
// Dazu die Sperren: ohne Beleg, falscher Dateityp, iPhone-HEIC, zu groß, Tag in der Zukunft, derselbe Beleg zweimal,
// Geschäftsführung trägt nicht ein, nach einem Fehlschlag bleibt alles, wie es war (kein loser Beleg).
//
//   PRUEF_BASIS=http://127.0.0.1:5293 DATABASE_URL=…/fiaon_pruefstand_e559 \
//   BANKING_MAIL_PROBE=<Ordner des Servers> ADMIN_ACCESS_CODE=<Code des Servers> npx tsx scripts/pruef-auszahlung-bankbeleg.ts
//
// LÄUFT NUR GEGEN DEN LOKALEN PRÜFSTAND — der Server muss mit BANKING_MAIL_PROBE laufen (TAN aus der abgelegten Mail).
// ═══════════════════════════════════════════════════════════════════════════

import postgres from "postgres";
import bcrypt from "bcryptjs";
import { createCipheriv, createHash, createHmac, randomBytes } from "crypto";
import { existsSync, readdirSync, readFileSync, rmSync } from "fs";
import { join } from "path";

const HERKUNFT = process.env.PRUEF_BASIS ?? "http://127.0.0.1:5293";
const BASIS = `${HERKUNFT}/api/fiaon`;
const SECRET = process.env.SESSION_SECRET ?? "pruefstand-sitzung";
const ADMIN_CODE = process.env.ADMIN_ACCESS_CODE ?? "11223344";
const DB = process.env.DATABASE_URL ?? "postgresql://fiaon@127.0.0.1:54329/fiaon_pruefstand_e559";
const PROBE = process.env.BANKING_MAIL_PROBE ?? "";
const PW = "pruefstand-buch-2026";
const GF = "florentine@fiaon.com";
const JS = "js@fiaon.com";

if (!/127\.0\.0\.1|localhost/.test(DB) || !/pruef/i.test(DB)) {
  console.error("ABBRUCH: Dieses Skript schreibt Geldbuchungen. Es läuft nur gegen die lokale Prüfstand-Datenbank.");
  process.exit(1);
}
if (!/127\.0\.0\.1|localhost/.test(BASIS)) { console.error("ABBRUCH: Nur gegen einen lokalen Server."); process.exit(1); }
if (!PROBE) { console.error("ABBRUCH: BANKING_MAIL_PROBE fehlt (Ordner, in den der Server die Mails legt)."); process.exit(1); }
const sql = postgres(DB, { ssl: "require", max: 3, onnotice: () => {} });

class Sitzung {
  kekse = "";
  constructor(kekse = "") { this.kekse = kekse; }
  merken(res: Response) {
    for (const c of res.headers.getSetCookie?.() ?? []) {
      const kv = c.split(";")[0];
      const k = kv.split("=")[0];
      this.kekse = this.kekse.split("; ").filter((x) => x && !x.startsWith(`${k}=`)).concat(/=$/.test(kv) ? [] : [kv]).join("; ");
    }
  }
  async ruf(pfad: string, koerper?: unknown): Promise<{ status: number; j: any; roh: Buffer; typ: string }> {
    const res = await fetch(`${BASIS}${pfad}`, {
      method: koerper === undefined ? "GET" : "POST",
      headers: { ...(koerper !== undefined ? { "Content-Type": "application/json", Origin: HERKUNFT } : {}), Cookie: this.kekse },
      body: koerper !== undefined ? JSON.stringify(koerper) : undefined,
    });
    this.merken(res);
    const roh = Buffer.from(await res.arrayBuffer());
    let j: any; try { j = JSON.parse(roh.toString("utf8")); } catch { j = null; }
    return { status: res.status, j, roh, typ: res.headers.get("content-type") ?? "" };
  }
}

const gruen: string[] = [];
const rot: string[] = [];
function pruefe(name: string, ok: boolean, info = ""): void {
  (ok ? gruen : rot).push(name);
  console.log(`${ok ? "\x1b[32mok  \x1b[0m" : "\x1b[31mROT \x1b[0m"} ${name}${info ? ` — ${info}` : ""}`);
}

// ── Anmeldung wie ein Mensch: Passwort, PIN (hier direkt angelegt), TAN aus der abgelegten Mail ─────────────────
const PIN_ALPHABET = "ACDEFGHJKMNPQRTUVWXY34679";
const pinHash = (pin: string) => createHash("sha256").update(`${SECRET}:${pin.replace(/-/g, "").toUpperCase()}`).digest("hex");
function verschluesseln(klar: string): string {
  const key = createHash("sha256").update(`${SECRET}:fiaon-bank-v1`).digest();
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key, iv);
  const d = Buffer.concat([c.update(klar, "utf8"), c.final()]);
  return `v1:${iv.toString("base64")}:${c.getAuthTag().toString("base64")}:${d.toString("base64")}`;
}
async function pinFuer(person: string): Promise<string> {
  const b = randomBytes(12);
  let o = "";
  for (let i = 0; i < 12; i++) o += PIN_ALPHABET[b[i] % PIN_ALPHABET.length];
  await sql`UPDATE fiaon_buch_pin SET benutzt_am = NOW() WHERE person = ${person} AND benutzt_am IS NULL`;
  await sql`INSERT INTO fiaon_buch_pin (person, pin_hash, gueltig_bis) VALUES (${person}, ${pinHash(o)}, NOW() + INTERVAL '10 minutes')`;
  return `${o.slice(0, 4)}-${o.slice(4, 8)}-${o.slice(8)}`;
}
async function anmelden(person: string): Promise<Sitzung> {
  const s = new Sitzung();
  const a = await s.ruf("/buchhaltung/anmelden", { email: "accounting@fiaon.com", passwort: PW });
  if (a.status !== 200) throw new Error(`Passwort abgelehnt: ${JSON.stringify(a.j)}`);
  const p = await s.ruf("/buchhaltung/pin-pruefen", { email: person, pin: await pinFuer(person) });
  if (p.status !== 200) throw new Error(`PIN abgelehnt: ${JSON.stringify(p.j)}`);
  return s;
}
/** Das Office-Siegel wie nach der Code-Eingabe (server/routes/fiaon-admin-zugang.ts). */
function officeSitzung(): Sitzung {
  const exp = Date.now() + 60 * 60 * 1000;
  const fp = createHmac("sha256", SECRET).update(`admincode:${ADMIN_CODE}`).digest("hex").slice(0, 16);
  const sig = createHmac("sha256", SECRET).update(`adminzugang:${exp}:${fp}`).digest("hex").slice(0, 40);
  return new Sitzung(`fiaon_admin=${exp}.${sig}`);
}

interface Mail { an: string; betreff: string; text: string }
function mails(): Mail[] {
  if (!existsSync(PROBE)) return [];
  return readdirSync(PROBE).filter((d) => d.endsWith(".txt")).sort().map((d) => {
    const roh = readFileSync(join(PROBE, d), "utf8");
    return { an: (roh.match(/^An: (.*)$/m) || [])[1] ?? "", betreff: (roh.match(/^Betreff: (.*)$/m) || [])[1] ?? "", text: roh.split("\n\n").slice(1).join("\n\n") };
  });
}
const warte = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function tanHolen(s: Sitzung, auftragId: number, an: string): Promise<string> {
  const vorher = mails().length;
  const t = await s.ruf(`/buchhaltung/auftrag/${auftragId}/tan`, {});
  if (t.status !== 200) throw new Error(`TAN nicht angefordert: ${JSON.stringify(t.j)}`);
  for (let i = 0; i < 20; i++) {
    const m = mails().slice(vorher).filter((x) => x.an === an && /^TAN \d{3} \d{3}/.test(x.betreff)).pop();
    if (m) return (m.text.match(/TAN:\s+(\d{3}) (\d{3})/) || []).slice(1).join("");
    await warte(150);
  }
  throw new Error("TAN-Mail nicht gefunden");
}
async function freigeben(s: Sitzung, auftragId: number): Promise<any> {
  const tan = await tanHolen(s, auftragId, JS);
  const fr = await s.ruf(`/buchhaltung/auftrag/${auftragId}/freigeben`, { tan });
  if (fr.status !== 200) throw new Error(`Freigabe abgelehnt: ${JSON.stringify(fr.j)}`);
  return fr.j.auftrag;
}

// ── Belege zum Hochladen (echte Dateiköpfe, aufgefüllt) ─────────────────────
const fuellen = (kopf: Buffer, n = 400) => Buffer.concat([kopf, randomBytes(n)]);
const PDF_A = fuellen(Buffer.from("%PDF-1.4\n% Pruefbeleg A\n"));
const PDF_B = fuellen(Buffer.from("%PDF-1.4\n% Pruefbeleg B\n"));
const PDF_C = fuellen(Buffer.from("%PDF-1.4\n% Pruefbeleg C\n"));
const PNG = fuellen(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
const JPG = fuellen(Buffer.from([0xff, 0xd8, 0xff, 0xe0]));
const HEIC = fuellen(Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from("ftypheic")]));
const TEXT = Buffer.from("Das ist kein Bankbeleg, nur Text. ".repeat(10));
const GROSS = fuellen(Buffer.from("%PDF-1.4\n"), 6 * 1024 * 1024 + 10);
const heute = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const tagVersetzt = (t: number) => new Date(Date.now() + t * 86_400_000).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const beleg = (b: Buffer, name: string, extra: Record<string, unknown> = {}) => ({ dateiname: name, base64: b.toString("base64"), ueberwiesenAm: heute(), ...extra });
const sha = (b: Buffer) => createHash("sha256").update(b).digest("hex");

async function auszahlungAnlegen(agentId: number, cents: number, iban: string, kind = "own"): Promise<number> {
  const [po] = (await sql`
    INSERT INTO fiaon_payouts (agent_id, amount_cents, status, bank_holder_enc, bank_iban_enc, bank_bic_enc, iban_masked, requested_at)
    VALUES (${agentId}, ${cents}, 'angefordert', ${verschluesseln("Paula Prüfstand")}, ${verschluesseln(iban)},
            ${verschluesseln("COBADEFFXXX")}, ${`${iban.slice(0, 4)} •••• •••• ${iban.slice(-4)}`}, NOW())
    RETURNING id`) as any[];
  await sql`
    INSERT INTO fiaon_commissions (agent_id, ref, pack_name, base_amount_cents, rate_bp, amount_cents, status, payout_id, kind)
    VALUES (${agentId}, ${`PRUEF-BB-${po.id}`}, ${"FIAON Plus"}, ${cents * 5}, 2000, ${cents}, 'in_auszahlung', ${po.id}, ${kind})`;
  return Number(po.id);
}

async function lauf(): Promise<void> {
  if (existsSync(PROBE)) rmSync(PROBE, { recursive: true, force: true });
  await new Sitzung().ruf("/buchhaltung/status"); // Schema
  await sql`
    INSERT INTO fiaon_settings (key, value, updated_at) VALUES ('buchhaltung_passwort_hash', ${await bcrypt.hash(PW, 10)}, NOW())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`;
  for (const t of ["fiaon_buch_bankbeleg", "fiaon_buch_auftrag", "fiaon_buch_bewegung", "fiaon_buch_tan", "fiaon_buch_sitzung"]) await sql.unsafe(`DELETE FROM ${t}`).catch(() => null);
  await sql`DELETE FROM fiaon_settings WHERE key IN ('buchhaltung_sperre')`;
  await sql`DELETE FROM fiaon_commissions WHERE ref LIKE 'PRUEF-BB-%'`;
  await sql`DELETE FROM fiaon_payouts WHERE status = 'angefordert'`;

  let [ag] = (await sql`SELECT id FROM fiaon_agents WHERE email = 'paula.pruefstand@fiaon.test' LIMIT 1`) as any[];
  if (!ag) [ag] = (await sql`INSERT INTO fiaon_agents (name, email) VALUES ('Paula Prüfstand', 'paula.pruefstand@fiaon.test') RETURNING id`) as any[];
  const IBAN = "DE89370400440532013000";
  const p1 = await auszahlungAnlegen(ag.id, 42350, IBAN);
  const p2 = await auszahlungAnlegen(ag.id, 100000, IBAN, "gehalt");
  const p3 = await auszahlungAnlegen(ag.id, 12000, IBAN);
  const p4 = await auszahlungAnlegen(ag.id, 8800, IBAN);

  const js = await anmelden(JS);
  const flo = await anmelden(GF);

  // ── 1. Auftrag zu einer Mitarbeiter-Auszahlung: anweisen, mit TAN freigeben ──────────────────────────────────
  const an = await js.ruf(`/buchhaltung/auszahlung/${p1}/anweisen`, {});
  const a1 = an.j?.auftrag;
  pruefe("Inhaber weist an: Auftrag im eigenen Namen, ohne Buchhaltung", an.status === 200 && a1?.erstelltVon === JS && !a1?.ausfuehrungExtern, a1?.nummer);
  const f1 = await freigeben(js, a1.id);
  pruefe("Inhaber gibt mit TAN frei (Einzelzeichnung)", f1?.status === "freigegeben" && f1?.freigabeArt === "einzel");

  // ── 2. Die Sperren — nichts davon darf etwas verändern ───────────────────────────────────────────────────
  const ohne = await js.ruf(`/buchhaltung/auftrag/${a1.id}/ausfuehren`, { bankReferenz: "", wertAm: heute() });
  pruefe("Ohne Bankbeleg kein „ausgeführt“", ohne.status === 400 && /Ohne Bankbeleg/.test(ohne.j?.error ?? ""), ohne.j?.error);
  const alt = await js.ruf(`/buchhaltung/auftrag/${a1.id}/ausfuehren`, { bankReferenz: "XY-123", wertAm: heute() });
  pruefe("Der alte Weg (nur Referenz) geht nicht mehr", alt.status === 400, alt.j?.error);
  const text = await js.ruf(`/buchhaltung/auftrag/${a1.id}/ausfuehren`, { bankbeleg: beleg(TEXT, "beleg.pdf") });
  pruefe("Textdatei mit .pdf-Namen abgewiesen (Typ am Inhalt)", text.status === 400 && /nur PDF, PNG, JPG oder WebP/.test(text.j?.error ?? ""), text.j?.error);
  const heic = await js.ruf(`/buchhaltung/auftrag/${a1.id}/ausfuehren`, { bankbeleg: beleg(HEIC, "IMG_0001.HEIC") });
  pruefe("iPhone-HEIC mit klarem Hinweis abgewiesen", heic.status === 400 && /HEIC/.test(heic.j?.error ?? ""), heic.j?.error);
  const zukunft = await js.ruf(`/buchhaltung/auftrag/${a1.id}/ausfuehren`, { bankbeleg: beleg(PDF_A, "a.pdf", { ueberwiesenAm: tagVersetzt(2) }) });
  pruefe("Tag in der Zukunft abgewiesen", zukunft.status === 400 && /Zukunft/.test(zukunft.j?.error ?? ""), zukunft.j?.error);
  const gross = await js.ruf(`/buchhaltung/auftrag/${a1.id}/ausfuehren`, { bankbeleg: beleg(GROSS, "gross.pdf") });
  pruefe("Über 6 MB abgewiesen", gross.status === 400 && /6 MB/.test(gross.j?.error ?? ""), gross.j?.error);
  const gf = await flo.ruf(`/buchhaltung/auftrag/${a1.id}/ausfuehren`, { bankbeleg: beleg(PDF_A, "a.pdf") });
  pruefe("Geschäftsführung trägt nicht ein (nur der Inhaber)", gf.status === 403, gf.j?.error);
  const [nachFehl] = (await sql`SELECT o.status, o.bankbeleg_id, p.status AS p_status, (SELECT COUNT(*)::int FROM fiaon_buch_bankbeleg) AS belege
                                 FROM fiaon_buch_auftrag o JOIN fiaon_payouts p ON p.id = o.payout_id WHERE o.id = ${a1.id}`) as any[];
  pruefe("Nach allen Fehlschlägen: Auftrag freigegeben, Auszahlung offen, kein Beleg abgelegt",
    nachFehl?.status === "freigegeben" && nachFehl?.bankbeleg_id == null && nachFehl?.p_status === "angefordert" && nachFehl?.belege === 0, JSON.stringify(nachFehl));

  // ── 3. Mit Bankbeleg: ausgeführt, ausgebucht, Beleg abrufbar ─────────────────────────────────────────────
  const gut = await js.ruf(`/buchhaltung/auftrag/${a1.id}/ausfuehren`, { bankReferenz: "", wertAm: tagVersetzt(-1), bankbeleg: beleg(PDF_A, "Bestaetigung Bank.pdf", { ueberwiesenAm: tagVersetzt(-1), zahlungId: "PRUEF-ZAHLUNG-1" }) });
  const g1 = gut.j?.auftrag;
  pruefe("Mit Bankbeleg: ausgeführt", gut.status === 200 && g1?.status === "ausgefuehrt" && !!g1?.bankbelegId, gut.j?.error ?? g1?.status);
  const [bb1] = (await sql`SELECT * FROM fiaon_buch_bankbeleg WHERE id = ${g1?.bankbelegId ?? 0}`) as any[];
  pruefe("Beleg abgelegt: Auftrag, Auszahlung, Prüfsumme, Tag, Zahlungsnummer, wer",
    !!bb1 && Number(bb1.auftrag_id) === a1.id && Number(bb1.payout_id) === p1 && bb1.sha256 === sha(PDF_A) && bb1.typ === "application/pdf"
      && new Date(bb1.ueberwiesen_am).toLocaleDateString("sv-SE") === tagVersetzt(-1) && bb1.zahlung_id === "PRUEF-ZAHLUNG-1" && bb1.hochgeladen_von === JS,
    bb1 ? `${bb1.dateiname} · ${bb1.bytes} B` : "fehlt");
  const [po1] = (await sql`SELECT status FROM fiaon_payouts WHERE id = ${p1}`) as any[];
  const [pc1] = (await sql`SELECT status FROM fiaon_commissions WHERE payout_id = ${p1}`) as any[];
  pruefe("Auszahlung und Provision ausgebucht (der eine Weg)", po1?.status === "ausgezahlt" && pc1?.status === "ausgezahlt", `${po1?.status} / ${pc1?.status}`);
  const dl = await js.ruf(`/buchhaltung/auftrag/${a1.id}/bankbeleg`);
  pruefe("Bankbeleg am Auftrag abrufbar, unverändert", dl.status === 200 && /application\/pdf/.test(dl.typ) && dl.roh.equals(PDF_A), `${dl.status} ${dl.typ}`);
  const dl2 = await js.ruf(`/buchhaltung/auszahlung/${p1}/bankbeleg`);
  pruefe("Bankbeleg auch an der Auszahlung abrufbar", dl2.status === 200 && dl2.roh.equals(PDF_A));
  const best = await js.ruf(`/buchhaltung/auftrag/${a1.id}/bestaetigung.pdf`);
  pruefe("Zahlungsbestätigung entsteht", best.status === 200 && best.roh.subarray(0, 4).toString() === "%PDF", `${best.status}`);
  const liste = await js.ruf("/buchhaltung/auszahlungen");
  pruefe("Liste der Auszahlungen kennt den Bankbeleg", (liste.j?.auszahlungen ?? []).some((x: any) => x.id === p1 && x.bankbelegId === g1?.bankbelegId));
  const nochmal = await js.ruf(`/buchhaltung/auftrag/${a1.id}/ausfuehren`, { bankbeleg: beleg(PDF_B, "b.pdf") });
  pruefe("Zweites Eintragen geht nicht", nochmal.status === 400);
  const [log1] = (await sql`SELECT notiz FROM fiaon_buch_log WHERE aktion = 'Überweisung ausgeführt' AND ziel = ${a1.nummer} ORDER BY id DESC LIMIT 1`) as any[];
  pruefe("Protokoll nennt den Bankbeleg", /Bankbeleg Bestaetigung Bank\.pdf/.test(log1?.notiz ?? ""), log1?.notiz);

  // ── 4. Derselbe Beleg gehört nie zu zwei Zahlungen ───────────────────────────────────────────────────────
  const a3 = (await js.ruf(`/buchhaltung/auszahlung/${p3}/anweisen`, {})).j?.auftrag;
  await freigeben(js, a3.id);
  const doppelt = await js.ruf(`/buchhaltung/auftrag/${a3.id}/ausfuehren`, { bankbeleg: beleg(PDF_A, "nochmal.pdf") });
  pruefe("Derselbe Beleg ein zweites Mal abgewiesen", doppelt.status === 400 && /gibt es schon/.test(doppelt.j?.error ?? "") && (doppelt.j?.error ?? "").includes(a1.nummer), doppelt.j?.error);
  const png = await js.ruf(`/buchhaltung/auftrag/${a3.id}/ausfuehren`, { bankbeleg: beleg(PNG, "screenshot.png") });
  pruefe("Bildschirmfoto (PNG) geht", png.status === 200 && png.j?.auftrag?.status === "ausgefuehrt", png.j?.error);

  // ── 5. Gewöhnliche Überweisung (kein Mitarbeiter): Bewegung im Buch mit dem Tag aus dem Beleg ─────────────────
  const neu = await js.ruf("/buchhaltung/auftrag", { empfaenger: "Prüf Lieferant GmbH", iban: "DE89 3704 0044 0532 0130 00", betrag: "15,00", zweck: "Prüfrechnung 1" });
  const a5 = neu.j?.auftrag;
  await freigeben(js, a5.id);
  const jpg = await js.ruf(`/buchhaltung/auftrag/${a5.id}/ausfuehren`, { bankbeleg: beleg(JPG, "foto.jpg", { ueberwiesenAm: tagVersetzt(-3) }) });
  pruefe("Gewöhnliche Überweisung mit Handyfoto (JPG) ausgeführt", jpg.status === 200 && jpg.j?.auftrag?.status === "ausgefuehrt", jpg.j?.error);
  const [bw] = (await sql`SELECT wert_am FROM fiaon_buch_bewegung WHERE auftrag_id = ${a5.id}`) as any[];
  const [bb5] = (await sql`SELECT payout_id, typ FROM fiaon_buch_bankbeleg WHERE auftrag_id = ${a5.id}`) as any[];
  pruefe("Bewegung im Buch trägt den Tag der Überweisung", !!bw && new Date(bw.wert_am).toLocaleDateString("sv-SE") === tagVersetzt(-3));
  pruefe("Beleg ohne Auszahlung abgelegt (image/jpeg)", !!bb5 && bb5.payout_id == null && bb5.typ === "image/jpeg");

  // ── 6. Office › „Als überwiesen markieren“ ─────────────────────────────────────────────────────────────
  const office = officeSitzung();
  const mOhne = await office.ruf(`/admin/payouts/${p4}/mark-paid`, {});
  pruefe("Office: ohne Bankbeleg abgewiesen", mOhne.status === 400 && mOhne.j?.code === "BANKBELEG", `${mOhne.status} ${mOhne.j?.error}`);
  const [p4vor] = (await sql`SELECT status FROM fiaon_payouts WHERE id = ${p4}`) as any[];
  pruefe("Office: Auszahlung bleibt offen", p4vor?.status === "angefordert");
  const mDoppelt = await office.ruf(`/admin/payouts/${p4}/mark-paid`, { bankbeleg: beleg(PDF_A, "a.pdf") });
  pruefe("Office: schon benutzter Beleg abgewiesen", mDoppelt.status === 409 && mDoppelt.j?.code === "BANKBELEG_DOPPELT", mDoppelt.j?.error);
  const mGut = await office.ruf(`/admin/payouts/${p4}/mark-paid`, { bankbeleg: beleg(PDF_B, "office.pdf", { notiz: "Prüfung" }) });
  pruefe("Office: mit Bankbeleg als überwiesen markiert", mGut.status === 200 && mGut.j?.ok === true, `${mGut.status} ${mGut.j?.error ?? ""}`);
  const [p4nach] = (await sql`SELECT status FROM fiaon_payouts WHERE id = ${p4}`) as any[];
  const [bb4] = (await sql`SELECT auftrag_id, hochgeladen_von, sha256 FROM fiaon_buch_bankbeleg WHERE payout_id = ${p4}`) as any[];
  pruefe("Office: Auszahlung ausgezahlt, Beleg an der Auszahlung", p4nach?.status === "ausgezahlt" && !!bb4 && bb4.auftrag_id == null && bb4.sha256 === sha(PDF_B), bb4?.hochgeladen_von);
  const mWieder = await office.ruf(`/admin/payouts/${p4}/mark-paid`, { bankbeleg: beleg(PDF_C, "c.pdf") });
  const [n4] = (await sql`SELECT COUNT(*)::int AS n FROM fiaon_buch_bankbeleg WHERE payout_id = ${p4}`) as any[];
  pruefe("Office: zweites Markieren abgewiesen, kein loser Beleg", mWieder.status === 404 && n4?.n === 1, `${mWieder.status} · Belege ${n4?.n}`);
  await js.ruf(`/buchhaltung/auszahlung/${p2}/anweisen`, {});
  const mRiegel = await office.ruf(`/admin/payouts/${p2}/mark-paid`, { bankbeleg: beleg(PDF_C, "c.pdf") });
  const [n2] = (await sql`SELECT COUNT(*)::int AS n FROM fiaon_buch_bankbeleg WHERE payout_id = ${p2}`) as any[];
  pruefe("Office: läuft ein Auftrag im Banking, greift der Riegel zuerst (kein Beleg abgelegt)", mRiegel.status === 409 && mRiegel.j?.code === "IM_BANKING" && n2?.n === 0, mRiegel.j?.code);
  const belegListe = await js.ruf(`/buchhaltung/auszahlung/${p4}/bankbeleg`);
  pruefe("Office-Beleg im Banking abrufbar", belegListe.status === 200 && belegListe.roh.equals(PDF_B));

  // ── 7. Ohne Anmeldung kommt niemand an einen Beleg ────────────────────────────────────────────────────────
  const fremd = await new Sitzung().ruf(`/buchhaltung/auftrag/${a1.id}/bankbeleg`);
  pruefe("Bankbeleg nur angemeldet", fremd.status === 401, `${fremd.status}`);
}

lauf()
  .catch((e) => { rot.push(`Abbruch: ${String(e?.message || e)}`); console.error("\x1b[31mABBRUCH\x1b[0m", e); })
  .finally(async () => {
    await sql.end({ timeout: 2 });
    console.log(`\n${gruen.length} grün, ${rot.length} rot`);
    if (rot.length) { for (const r of rot) console.log(`  ROT: ${r}`); process.exitCode = 1; }
  });
