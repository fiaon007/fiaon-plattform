// ═══════════════════════════════════════════════════════════════════════════
// GLOBAL-MANDAT OHNE RECHNUNG ERGÄNZEN (E-571, 14.12.2026)
//
// Trägt in ein bestehendes Privatmandat ein, was danach kommt — über die Plattform-Funktionen (globalPrivatMandatErgaenzen in
// server/lib/fiaon-global-privatmandat.ts → globalMandatDokument, globalStationSpeichern). Keine Mail an den Kunden.
// Das Skript enthält KEINE Daten — Datei und Dokumente liegen außerhalb des Repos.
//
//   npx tsx scripts/global-privatmandat-ergaenzen.ts <REF> <datei.json> --vorschau       nur prüfen, nichts schreiben
//   env -i PATH="$PATH" HOME="$HOME" DATABASE_URL=… npx tsx scripts/global-privatmandat-ergaenzen.ts <REF> <datei.json>
//   … --produktion                                                                      gegen die Produktion, NUR mit Justins Go
//
// Schema der Datei (Beispielwerte, keine echten Daten):
//   {
//     "agentId": 12,                                     (wer einträgt — steht im Verlauf; Vorgabe: die zuständige Person der Akte)
//     "passAusBogen": "GB-ABC123",                       (freiwillig — Reisepässe der Mitglieder: Art „reisepass“, NICHT sichtbar)
//     "usTelefon": "+1 305 555 0100",                    (freiwillig — Station „adresse“, gesellschaft_plus.usTelefon)
//     "dokumente": [                                     (freiwillig — FIAON legt ab, nie eine Mail)
//       { "pfad": "/Pfad/ausserhalb/Willkommen.pdf", "titel": "Ihr Fahrplan", "art": "info", "sichtbar": true }
//     ],
//     "stationen": [                                     (freiwillig — Status, Hinweis für den Kunden, interner Vermerk)
//       { "schluessel": "articles", "status": "in_arbeit", "intern": "Gründung beim Partner beauftragt", "still": true }
//     ]
//   }
// Status: offen | in_arbeit | beantragt | erledigt | entfaellt. „still“: keine sichtbare Zeile „Erledigt: …“ im Portal.
// Ein zweiter Aufruf legt dieselbe Datei nicht doppelt ab (Doppel-Erkennung am Inhalt) und ändert an einer Station nur, was anders ist.
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import { basename } from "node:path";

const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const vorschau = process.argv.includes("--vorschau");
const produktion = process.argv.includes("--produktion");
const [ref, pfad] = args;
if (!ref || !/^FIAON-[A-Z0-9-]{4,40}$/.test(ref) || !pfad) { console.error("ABBRUCH: Aufruf: npx tsx scripts/global-privatmandat-ergaenzen.ts <FIAON-…> <datei.json> [--vorschau] [--produktion]"); process.exit(2); }

let roh: any;
try { roh = JSON.parse(readFileSync(pfad, "utf8")); } catch (e) { console.error(`ABBRUCH: ${pfad} ist kein lesbares JSON (${e instanceof Error ? e.message : e}).`); process.exit(2); }
const STATUS = ["offen", "in_arbeit", "beantragt", "erledigt", "entfaellt"];
const dokumente: { inhalt: Buffer; dateiname: string; titel: string; art: string; sichtbar: boolean }[] = [];
for (const [i, d] of (Array.isArray(roh?.dokumente) ? roh.dokumente : []).entries()) {
  const titel = String(d?.titel ?? "").trim();
  if (!titel) { console.error(`ABBRUCH (dokumente.${i}.titel): Titel fehlt.`); process.exit(1); }
  let inhalt: Buffer;
  try { inhalt = readFileSync(String(d?.pfad ?? "")); } catch { console.error(`ABBRUCH (dokumente.${i}.pfad): Datei nicht lesbar.`); process.exit(1); }
  dokumente.push({ inhalt, dateiname: basename(String(d.pfad)), titel, art: String(d?.art ?? "info"), sichtbar: d?.sichtbar === true });
}
const stationen = Array.isArray(roh?.stationen) ? roh.stationen : [];
for (const [i, s] of stationen.entries()) {
  if (!s?.schluessel) { console.error(`ABBRUCH (stationen.${i}.schluessel): Schlüssel fehlt.`); process.exit(1); }
  if (s.status !== undefined && !STATUS.includes(String(s.status))) { console.error(`ABBRUCH (stationen.${i}.status): ${STATUS.join(" | ")}.`); process.exit(1); }
}
const passAusBogen = roh?.passAusBogen ? String(roh.passAusBogen).trim().toUpperCase() : null;
if (passAusBogen && !/^GB-[A-Z0-9]{3,12}$/.test(passAusBogen)) { console.error("ABBRUCH (passAusBogen): Kennung des Gründungsbogens (GB-…)."); process.exit(1); }
console.log(`Geprüft für ${ref}: ${[passAusBogen ? `Reisepässe aus ${passAusBogen}` : "", roh?.usTelefon ? "US-Telefon" : "", dokumente.length ? `${dokumente.length} Dokument(e)` : "", stationen.length ? `${stationen.length} Station(en)` : ""].filter(Boolean).join(" · ") || "nichts zu tun"}`);
if (vorschau) { console.log("Vorschau: nichts geschrieben."); process.exit(0); }

const url = String(process.env.DATABASE_URL ?? "");
let host = "";
try { host = new URL(url).hostname; } catch { /* unten */ }
if (!url) { console.error("ABBRUCH: DATABASE_URL fehlt."); process.exit(2); }
if (!["127.0.0.1", "localhost"].includes(host) && !produktion) { console.error(`ABBRUCH: DATABASE_URL zeigt auf ${host || "?"} — nur mit --produktion.`); process.exit(2); }

const { globalPrivatMandatErgaenzen } = await import("../server/lib/fiaon-global-privatmandat");
const { sqlPool } = await import("../server/lib/db-pool");
try {
  let agentId = Number(roh?.agentId);
  if (!Number.isInteger(agentId) || agentId <= 0) {
    const [g] = (await sqlPool`SELECT zustaendig_agent_id FROM fiaon_global_auftraege WHERE ref = ${ref} LIMIT 1`) as any[];
    agentId = Number(g?.zustaendig_agent_id);
  }
  const e = await globalPrivatMandatErgaenzen(ref, { passAusBogen, usTelefon: roh?.usTelefon ? String(roh.usTelefon) : null, dokumente, stationen }, { id: agentId });
  if (!e.ok) { console.error(`ABBRUCH (${e.feld ?? e.status}): ${e.error}`); process.exitCode = 1; }
  else {
    for (const s of e.ergaenzung.schritte) console.log(`  ${s.ok ? "✓" : "✗"} ${s.was}: ${s.meldung}`);
    if (e.ergaenzung.schritte.some((s) => !s.ok)) process.exitCode = 1;
  }
} finally {
  await sqlPool.end({ timeout: 5 }).catch(() => {});
}
