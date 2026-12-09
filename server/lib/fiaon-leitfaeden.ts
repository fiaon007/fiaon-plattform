// ═══════════════════════════════════════════════════════════════════════════
// LEITFÄDEN FÜRS TEAM — neue einspielen, alte abschalten (E-472, 09.12.2026)
//
// Unter „Skripte“ im Office (/agent/skripte, Tabelle fiaon_scripts) lagen noch Leitfäden vom Juli/August 2026 — vor
// Jahresvertrag, neuem Antrag und Bonitätsauswertung. Zwei neue Leitfäden treten an ihre Stelle:
//   · „Verkaufsgespräch“ (Kategorie „Verkauf“)    — Lead, fertiger Antrag, gemeldete Zahlung
//   · „Startgespräch“    (Kategorie „Onboarding“) — das erste Gespräch nach der ersten Rate, entlang der Cockpit-Agenda
//
// EINMAL-LAUF (Muster: fiaon-aras-nachholen.ts), der Takt steht in server/routes/fiaon-agent.ts:
//   1. ALT abschalten — active = false, NIE löschen (wie der Schalter unter /admin/team › Skripte). Je Eintrag genau
//      einmal (Merker in fiaon_settings) und nur, wenn Nummer UND Titel passen. Schaltet die Leitung einen alten
//      Leitfaden später bewusst wieder an, bleibt er an.
//   2. NEU anlegen — die PDFs liegen verschlüsselt im Repo (server/assets/leitfaeden/*.pdf.enc, AES-256-GCM): Das Repo
//      ist öffentlich, die Leitfäden sind intern. Den Schlüssel kennt nur die Render-Umgebung (LEITFADEN_SCHLUESSEL,
//      32 Byte als Base64). Je Datei genau einmal: Gab es die Datei schon einmal (auch gelöscht), wird nichts angelegt.
//      Stimmt die Prüfsumme nicht, bleibt der Eintrag weg (Fehler in der Lauf-Historie).
//   Ohne Schlüssel läuft Schritt 1 trotzdem; Schritt 2 holt ein späterer Takt nach, sobald der Schlüssel da ist.
//
// Neue Fassung eines Leitfadens: neue Datei mit neuem Dateinamen verschlüsseln (Werkzeug liegt außerhalb des Repos),
// in LEITFAEDEN_NEU eintragen und die alte Fassung in LEITFAEDEN_ALT. Prüfstand: scripts/pruef-leitfaeden.ts
// ═══════════════════════════════════════════════════════════════════════════
import { createDecipheriv, createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { sqlPool } from "./db-pool";

type Lauf = typeof sqlPool;

export interface LeitfadenAlt { id: number; titel: string }
export interface LeitfadenNeu {
  /** Datei unter server/assets/leitfaeden/ (verschlüsselt). */
  datei: string;
  /** Name der PDF für das Team („… öffnen“) — zugleich der Schlüssel „schon da?“. */
  dateiname: string;
  titel: string;
  kategorie: string;
  /** SHA-256 der entschlüsselten PDF. */
  sha256: string;
}

/** Die Leitfäden vom Juli/August 2026, die die neuen ablösen (Nummer UND Titel müssen passen). */
export const LEITFAEDEN_ALT: readonly LeitfadenAlt[] = [
  { id: 4, titel: "FIAON Onboarding" },
  { id: 5, titel: "Telefonleitfaden (optional!)" },
  // Justin 09.12.2026: auch der „Onboarding Leitfaden“ v2.2 (August) — das „Startgespräch“ ersetzt ihn.
  { id: 6, titel: "Onboarding Leitfaden" },
];

/** Fassung 3.1, Stand 09.12.2026. */
export const LEITFAEDEN_NEU: readonly LeitfadenNeu[] = [
  {
    datei: "verkaufsgespraech.pdf.enc", dateiname: "FIAON_Verkaufsgespraech_2026-12.pdf",
    titel: "Verkaufsgespräch — vom Wunsch zur ersten Rate", kategorie: "Verkauf",
    sha256: "ac73404aae8f4c1b05a33a2b26ea39c1a4b13acc9772ad69a2be1725cd28499f",
  },
  {
    datei: "startgespraech.pdf.enc", dateiname: "FIAON_Startgespraech_2026-12.pdf",
    titel: "Startgespräch — der erste Termin nach der ersten Rate", kategorie: "Onboarding",
    sha256: "725f0304e13ef614ca4dbcf878424bbbbfa9243fb031aa0b4c469940bb15d44b",
  },
];

export const LEITFADEN_ORDNER = path.resolve(process.cwd(), "server", "assets", "leitfaeden");
export const leitfadenMerkerAlt = (id: number) => `leitfaden_aus_${id}`;
export const leitfadenMerkerNeu = (dateiname: string) => `leitfaden_neu_${dateiname}`;
const MAX_BYTES = 10 * 1024 * 1024; // wie der Upload unter /admin/team › Skripte

/** LEITFADEN_SCHLUESSEL lesen: genau 32 Byte als Base64, sonst null. */
export function leitfadenSchluessel(wert: string | undefined | null): Buffer | null {
  const s = String(wert ?? "").trim();
  if (!s || !/^[A-Za-z0-9+/]+={0,2}$/.test(s)) return null;
  const b = Buffer.from(s, "base64");
  return b.length === 32 ? b : null;
}

/** AES-256-GCM: 12 Byte IV ‖ 16 Byte Tag ‖ Chiffrat. Der Dateiname ist als AAD gebunden (Dateien lassen sich nicht vertauschen). */
export function leitfadenEntschluesseln(roh: Buffer, schluessel: Buffer, dateiname: string): Buffer {
  if (schluessel.length !== 32) throw new Error("Schlüssel muss 32 Byte haben");
  if (roh.length < 12 + 16 + 1) throw new Error("Datei zu kurz");
  const d = createDecipheriv("aes-256-gcm", schluessel, roh.subarray(0, 12));
  d.setAAD(Buffer.from(dateiname, "utf8"));
  d.setAuthTag(roh.subarray(12, 28));
  return Buffer.concat([d.update(roh.subarray(28)), d.final()]);
}

export interface LeitfadenErgebnis {
  abgeschaltet: number[];
  angelegt: string[];
  wartetAufSchluessel: string[];
  fehler: string[];
}

let ohneSchluesselGemeldet = false;
const kurz = (e: unknown) => String((e as Error)?.message ?? e).slice(0, 160);

/** Der Lauf. Mehrfach aufrufbar — nach dem ersten Erfolg tut er nichts mehr. */
export async function leitfaedenEinspielen(o: {
  lauf?: Lauf;
  /** undefined = aus der Umgebung lesen; null = bewusst ohne Schlüssel. */
  schluessel?: Buffer | null;
  ordner?: string;
  alt?: readonly LeitfadenAlt[];
  neu?: readonly LeitfadenNeu[];
} = {}): Promise<LeitfadenErgebnis> {
  const lauf = o.lauf ?? sqlPool;
  const schluessel = o.schluessel !== undefined ? o.schluessel : leitfadenSchluessel(process.env.LEITFADEN_SCHLUESSEL);
  const ordner = o.ordner ?? LEITFADEN_ORDNER;
  const erg: LeitfadenErgebnis = { abgeschaltet: [], angelegt: [], wartetAufSchluessel: [], fehler: [] };

  // 1. ALT abschalten — der Merker zuerst (wer ihn setzt, gewinnt — auch bei zwei Instanzen), dann der Schalter.
  for (const a of o.alt ?? LEITFAEDEN_ALT) {
    try {
      const merker = leitfadenMerkerAlt(a.id);
      if (((await lauf`SELECT 1 FROM fiaon_settings WHERE key = ${merker}`) as any[]).length) continue;
      await lauf.begin(async (t: any) => {
        const m = await t`INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${merker}, ${"läuft"}, NOW())
                          ON CONFLICT (key) DO NOTHING RETURNING key`;
        if (!m.length) return;
        const r = await t`UPDATE fiaon_scripts SET active = FALSE, updated_at = NOW()
                           WHERE id = ${a.id} AND title = ${a.titel} AND active = TRUE AND deleted_at IS NULL RETURNING id`;
        const satz = `${new Date().toISOString()} ${r.length ? "abgeschaltet" : "war schon aus oder passt nicht"} (E-472)`;
        await t`UPDATE fiaon_settings SET value = ${satz}, updated_at = NOW() WHERE key = ${merker}`;
        if (r.length) erg.abgeschaltet.push(a.id);
      });
    } catch (e) {
      erg.fehler.push(`alt ${a.id}: ${kurz(e)}`);
    }
  }

  // 2. NEU anlegen — erst prüfen (entschlüsseln, Prüfsumme, PDF, Größe), dann Merker + Zeile in EINER Transaktion.
  for (const n of o.neu ?? LEITFAEDEN_NEU) {
    try {
      const merker = leitfadenMerkerNeu(n.dateiname);
      if (((await lauf`SELECT 1 FROM fiaon_settings WHERE key = ${merker}`) as any[]).length) continue;
      if (((await lauf`SELECT 1 FROM fiaon_scripts WHERE file_name = ${n.dateiname} LIMIT 1`) as any[]).length) continue;
      if (!schluessel) { erg.wartetAufSchluessel.push(n.dateiname); continue; }
      const pdf = leitfadenEntschluesseln(readFileSync(path.join(ordner, n.datei)), schluessel, n.dateiname);
      const sha = createHash("sha256").update(pdf).digest("hex");
      if (sha !== n.sha256) throw new Error(`Prüfsumme stimmt nicht (${sha.slice(0, 12)}…)`);
      if (pdf.subarray(0, 5).toString("latin1") !== "%PDF-") throw new Error("keine PDF-Datei");
      if (pdf.length > MAX_BYTES) throw new Error("größer als 10 MB");
      await lauf.begin(async (t: any) => {
        const m = await t`INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${merker}, ${`${new Date().toISOString()} angelegt (E-472)`}, NOW())
                          ON CONFLICT (key) DO NOTHING RETURNING key`;
        if (!m.length) return;
        if ((await t`SELECT 1 FROM fiaon_scripts WHERE file_name = ${n.dateiname} LIMIT 1`).length) return;
        // sort_order 0: vor den bestehenden Einträgen seiner Kategorie (die Verwaltung zählt ab 1).
        await t`INSERT INTO fiaon_scripts (title, category, content_html, file_data, file_name, file_mime, sort_order)
                VALUES (${n.titel}, ${n.kategorie}, NULL, ${pdf.toString("base64")}, ${n.dateiname}, ${"application/pdf"}, 0)`;
        erg.angelegt.push(n.dateiname);
      });
    } catch (e) {
      erg.fehler.push(`neu ${n.dateiname}: ${kurz(e)}`);
    }
  }

  if (erg.abgeschaltet.length || erg.angelegt.length || erg.fehler.length) {
    console.log(`[LEITFAEDEN] abgeschaltet: ${erg.abgeschaltet.join(", ") || "—"} · angelegt: ${erg.angelegt.join(", ") || "—"}`
      + (erg.wartetAufSchluessel.length ? ` · wartet auf LEITFADEN_SCHLUESSEL: ${erg.wartetAufSchluessel.join(", ")}` : "")
      + (erg.fehler.length ? ` · FEHLER: ${erg.fehler.join(" | ")}` : ""));
  } else if (erg.wartetAufSchluessel.length && !ohneSchluesselGemeldet) {
    ohneSchluesselGemeldet = true;
    console.warn(`[LEITFAEDEN] wartet auf LEITFADEN_SCHLUESSEL: ${erg.wartetAufSchluessel.join(", ")}`);
  }
  return erg;
}
