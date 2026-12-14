// ═══════════════════════════════════════════════════════════════════════════
// GLOBAL-MANDAT OHNE RECHNUNG ANLEGEN (E-571, 14.12.2026)
//
// Dieselbe Server-Funktion wie jede Anlage (globalPrivatMandatAnlegen in server/lib/fiaon-global-privatmandat.ts), dieselbe
// Prüfung (privatMandatPruefen in shared/fiaon-global-privatmandat.ts). Das Skript enthält KEINE Daten — die Datei liegt
// außerhalb des Repos und kommt als Argument. Muster: scripts/gruendungsbogen-anlegen.ts.
//
//   npx tsx scripts/global-privatmandat-anlegen.ts <datei.json> --vorschau          nur prüfen, nichts schreiben
//   env -i PATH="$PATH" HOME="$HOME" DATABASE_URL=… SESSION_SECRET=… APP_BASE_URL=… npx tsx scripts/global-privatmandat-anlegen.ts <datei.json>
//   … --produktion                                                               gegen die Produktion, NUR mit Justins Go
//   … --pass-aus-bogen GB-XXXXXX                                                  danach die Reisepässe aus dem Gründungsbogen
//                                                                                  als interne Dokumente ablegen (Kunde sieht sie nicht)
//
// Schema der Datei (Beispielwerte, keine echten Daten):
//   {
//     "sprache": "de",                                   (de | en — Sprache des Portals; Vorgabe de)
//     "grund": "Interner Vermerk, warum ohne Rechnung",   (Pflicht, nur im Chefbüro sichtbar)
//     "zustaendigAgentId": 12,                           (Pflicht: wer das Mandat führt — fiaon_agents.id)
//     "ansprechpartner": {
//       "anrede": "Herr", "vorname": "Max", "nachname": "Muster", "email": "max@beispiel.example", "sprache": "de",
//       "telefon": "+49 170 0000000",                    (freiwillig)
//       "anschrift": { "strasse": "Musterweg 1", "plz": "10115", "ort": "Berlin", "land": "DE" },   (freiwillig)
//       "anteil": 50                                     (freiwillig — dann bei allen Personen, zusammen 100)
//     },
//     "weitere": [
//       { "anrede": "Frau", "vorname": "Erika", "nachname": "Beispiel", "email": "erika@beispiel.example", "sprache": "de",
//         "anschrift": { "strasse": "Beispielgasse 2", "plz": "10117", "ort": "Berlin", "land": "DE" }, "anteil": 50 }
//     ],
//     "gesellschaft": {
//       "wunschname": "Muster Holdings",                 (ohne „LLC“)
//       "bundesstaat": "FL",                             (Kürzel oder englischer Name)
//       "form": "LLC",                                   (LLC | Corporation, Vorgabe LLC)
//       "gegenstand": "Beteiligungen und Beratung",      (freiwillig)
//       "zweckEn": "Holding and consulting"              (freiwillig — Zweck für das Operating Agreement, englisch)
//     },
//     "usTelefon": "+1 305 555 0100",                    (freiwillig — Station „adresse“, wie im Ergänzen-Skript)
//     "stationen": [ { "schluessel": "articles", "status": "in_arbeit", "intern": "…", "still": true } ]   (freiwillig)
//   }
//
// Ausgabe: ref und je Person der Einladungslink „Zugang einrichten“ (7 Tage, einmal verwendbar) — es geht KEINE Mail raus;
// die Links schickt die Leitung persönlich. Ein zweiter Aufruf legt nichts doppelt an und gibt die Links erneut aus
// (mit derselben Einladungsmarke: ein schon verschickter Link bleibt gültig). Die Links sind mit SESSION_SECRET signiert —
// ohne das Geheimnis des Servers sind sie dort ungültig (dann im Chefbüro › Kundenzugänge „Nur Link erzeugen“).
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";

const args = process.argv.slice(2);
const pfad = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--pass-aus-bogen");
const vorschau = args.includes("--vorschau");
const produktion = args.includes("--produktion");
const bogenIdx = args.indexOf("--pass-aus-bogen");
const bogen = bogenIdx >= 0 ? String(args[bogenIdx + 1] ?? "").trim().toUpperCase() : "";
if (!pfad) { console.error("ABBRUCH: Pfad zur JSON-Datei fehlt. Aufruf: npx tsx scripts/global-privatmandat-anlegen.ts <datei.json> [--vorschau] [--produktion] [--pass-aus-bogen GB-…]"); process.exit(2); }
if (bogenIdx >= 0 && !/^GB-[A-Z0-9]{3,12}$/.test(bogen)) { console.error("ABBRUCH: --pass-aus-bogen braucht die Kennung des Gründungsbogens (GB-…)."); process.exit(2); }

let roh: any;
try { roh = JSON.parse(readFileSync(pfad, "utf8")); } catch (e) { console.error(`ABBRUCH: ${pfad} ist kein lesbares JSON (${e instanceof Error ? e.message : e}).`); process.exit(2); }

const { privatMandatPruefen, privatName, privatAnteilText } = await import("../shared/fiaon-global-privatmandat");
const p = privatMandatPruefen(roh);
if (!p.ok) { console.error(`ABBRUCH (${p.feld}): ${p.error}`); process.exit(1); }
const agentId = Number(roh?.zustaendigAgentId);
if (!Number.isInteger(agentId) || agentId <= 0) { console.error("ABBRUCH (zustaendigAgentId): Bitte die zuständige Person angeben (fiaon_agents.id)."); process.exit(1); }
const g = p.daten.gesellschaft;
console.log(`Geprüft: ${g.wunschname} ${g.form} · ${g.bundesstaat} · Sprache ${p.daten.sprache} · zuständig Agent ${agentId}`);
for (const x of [p.daten.ansprechpartner, ...p.daten.weitere]) console.log(`  · ${privatName(x)}${x.anteil != null ? ` — ${privatAnteilText(x.anteil, "de")}` : ""}`);
if (roh?.usTelefon) console.log(`  US-Telefon: wird eingetragen`);
if (Array.isArray(roh?.stationen)) console.log(`  Stationen: ${roh.stationen.map((s: any) => `${s?.schluessel}→${s?.status ?? "—"}`).join(", ")}`);
if (bogen) console.log(`  Reisepässe aus ${bogen}: werden intern abgelegt`);
if (vorschau) { console.log("Vorschau: nichts geschrieben."); process.exit(0); }

const url = String(process.env.DATABASE_URL ?? "");
let host = "";
try { host = new URL(url).hostname; } catch { /* unten */ }
if (!url) { console.error("ABBRUCH: DATABASE_URL fehlt."); process.exit(2); }
if (!["127.0.0.1", "localhost"].includes(host) && !produktion) { console.error(`ABBRUCH: DATABASE_URL zeigt auf ${host || "?"} — nur mit --produktion.`); process.exit(2); }
if (!process.env.SESSION_SECRET) console.warn("HINWEIS: SESSION_SECRET fehlt — die ausgegebenen Links gelten dann nicht auf dem Server. Gültige Links: Chefbüro › Kundenzugänge „Nur Link erzeugen“.");
if (!process.env.APP_BASE_URL) console.warn("HINWEIS: APP_BASE_URL fehlt — die Links beginnen mit https://www.fiaon.com.");

const { globalPrivatMandatAnlegen, globalPrivatMandatErgaenzen } = await import("../server/lib/fiaon-global-privatmandat");
const { sqlPool } = await import("../server/lib/db-pool");
try {
  const erg = await globalPrivatMandatAnlegen(roh, { id: agentId });
  if (!erg.ok) { console.error(`ABBRUCH (${erg.feld ?? erg.status}): ${erg.error}`); process.exitCode = 1; }
  else {
    console.log(erg.meldung);
    console.log(`ref: ${erg.ref}`);
    console.log(`Chefbüro: /chef/global-kunden?mandat=${erg.ref}`);
    for (const z of erg.zugaenge) {
      console.log(`  ${z.name} <${z.email}> — Zugang ${z.status}${z.link ? `\n    Einladungslink (bis ${z.gueltigBis?.slice(0, 10)}): ${z.link}` : " — kein Link nötig (Anmeldung: /business/login)"}`);
    }
    const nachher = {
      passAusBogen: bogen || null,
      usTelefon: roh?.usTelefon ? String(roh.usTelefon) : null,
      stationen: Array.isArray(roh?.stationen) ? roh.stationen : [],
    };
    if (nachher.passAusBogen || nachher.usTelefon || nachher.stationen.length) {
      const e = await globalPrivatMandatErgaenzen(erg.ref, nachher, { id: agentId });
      if (!e.ok) { console.error(`Ergänzen abgebrochen: ${e.error}`); process.exitCode = 1; }
      else for (const s of e.ergaenzung.schritte) console.log(`  ${s.ok ? "✓" : "✗"} ${s.was}: ${s.meldung}`);
      if (e.ok && e.ergaenzung.schritte.some((s) => !s.ok)) process.exitCode = 1;
    }
  }
} finally {
  await sqlPool.end({ timeout: 5 }).catch(() => {});
}
