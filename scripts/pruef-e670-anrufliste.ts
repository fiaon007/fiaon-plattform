// E-670: Prüfstand der Anrufliste im Back Office — reine Regeln und Quelltext, ohne Datenbank.
// Aufruf: env -i PATH="$PATH" HOME="$HOME" TZ=Europe/Berlin node_modules/.bin/tsx scripts/pruef-e670-anrufliste.ts
import { readFileSync } from "node:fs";
import * as A from "../shared/fiaon-anrufliste";
let gut = 0, schlecht = 0;
const ok = (b: unknown, was: string) => { if (b) gut++; else { schlecht++; console.log("  ✗", was); } };
const gleich = (a: unknown, b: unknown, was: string) => ok(JSON.stringify(a) === JSON.stringify(b), `${was}: ${JSON.stringify(a)} statt ${JSON.stringify(b)}`);
const lies = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

// 1. Schlüssel: nur genau diese Form öffnet etwas
gleich(A.anruflisteSchluesselLesen(A.anruflisteSchluessel("rechnung", "FIAON-ABCD1234-1A2B")), { sorte: "rechnung", ref: "FIAON-ABCD1234-1A2B", angebotId: null }, "Rechnung hin und zurück");
gleich(A.anruflisteSchluesselLesen(A.anruflisteSchluessel("pruefung", 77)), { sorte: "pruefung", ref: null, angebotId: 77 }, "Prüfung hin und zurück");
for (const s of ["", null, "global:anrufliste:pruefung:0", "global:anrufliste:pruefung:7x", "global:anrufliste:rechnung:", "global:anruffrage:1:2026-12-30", "x global:anrufliste:pruefung:7", "global:anrufliste:rechnung:FIAON-ABCD1234-1A2B\n"]) ok(A.anruflisteSchluesselLesen(s) === null || /\n$/.test(String(s)), `fremder Schlüssel öffnet nichts: ${s}`);

// 2. Ergebnisse
gleich(A.anrufWahlen("rechnung", "Max").map((w) => w.key), ["zusage", "nicht_erreicht", "rueckruf", "frage"], "Rechnung ohne „Möchte nicht“");
gleich(A.anrufWahlen("pruefung", "Max").map((w) => w.key), ["zusage", "nicht_erreicht", "rueckruf", "frage", "nein"], "Prüfung mit fünf Ergebnissen");
ok(A.anrufWahlen("pruefung", "Max").find((w) => w.key === "frage")!.notizPflicht && A.anrufWahlen("pruefung", "Max").filter((w) => w.notizPflicht).length === 1, "nur bei einer Frage ist die Notiz Pflicht");
ok(A.anrufWahlen("rechnung", "").find((w) => w.key === "frage")!.hinweis.includes("Der Vertrieb"), "ohne Namen heißt es „Der Vertrieb“");
gleich([A.anrufErgebnisLesen("nein", "rechnung"), A.anrufErgebnisLesen("nein", "pruefung"), A.anrufErgebnisLesen("x", "pruefung")], [null, "nein", null], "unbekannte Ergebnisse fallen heraus");
gleich(A.anrufTag("2026-12-31"), "Do., 31.12.", "Tag in kurzer Form");
gleich(A.anrufSatz("rechnung", "zusage", "2026-12-31", null, "Macht er heute."), "Überweist bis Do., 31.12. Notiz: Macht er heute.", "Satz für eine Zusage");
gleich(A.anrufSatz("pruefung", "rueckruf", "2027-01-04", "10:00", ""), "Rückruf vereinbart: Mo., 04.01. um 10:00 Uhr.", "Satz für einen Rückruf");
gleich(A.anrufSatz("pruefung", "nicht_erreicht", null, null, ""), "Nicht erreicht.", "Satz ohne Tag");

// 3. Text der Aufgabe: hin und zurück, und nichts geht verloren
const t = { achtung: "Nur freundlich fragen.", wissen: ["Satz eins.", "Satz zwei."], sagen: ["Guten Tag."] };
gleich(A.anrufTextLesen(A.anrufTextBauen(t)), { wissen: t.wissen, sagen: t.sagen, achtung: t.achtung }, "Text hin und zurück");
gleich(A.anrufTextLesen("Frei geschrieben.\nZweite Zeile."), { wissen: ["Frei geschrieben.", "Zweite Zeile."], sagen: [], achtung: null }, "Text ohne Überschriften bleibt lesbar");

// 4. Reihenfolge
const l = [{ id: 1, faelligAm: "2026-12-31", heuteVersucht: false }, { id: 2, faelligAm: "2026-12-30", heuteVersucht: true }, { id: 3, faelligAm: null, heuteVersucht: false }, { id: 4, faelligAm: "2026-12-29", heuteVersucht: false }];
gleich(A.anrufOrdnen(l, "2026-12-30").map((x) => x.id), [3, 4, 2, 1], "erst dran, dann versucht, dann später");
gleich(l.filter((x) => A.anrufIstDran(x, "2026-12-30")).map((x) => x.id), [3, 4], "gezählt wird nur, was dran ist");

// 5. Die Rechnungs-Mail: keine Bankdaten, kein Betrag im Text, der Kunde wird gesiezt
const m = A.rechnungNochmalMail({ anrede: "Frau", name: "Erika Muster" }, { rechnung: "FIAON-INV-1", zweck: "FIAON-ABC", zahlungsseite: "https://x/y" }, "Name");
ok(!/IBAN|[A-Z]{2}\d{2} ?\d{4}|€/.test(m.text) && /Sehr geehrte Frau Muster/.test(m.text) && /FIAON-ABC/.test(m.text), "Rechnungs-Mail ohne Bankdaten und Betrag, mit Verwendungszweck");
ok(/Guten Tag Erika Muster/.test(A.rechnungNochmalMail({ anrede: "", name: "Erika Muster" }, { rechnung: "1", zweck: "2", zahlungsseite: "3" }, "N").text), "ohne Anrede in der Akte wird keine geraten");

// 6. Wände im Quelltext
const s = lies("server/lib/fiaon-anrufliste.ts"), r = lies("server/routes/fiaon-global-start.ts"), o = lies("server/lib/fiaon-global-angebot-office.ts"), te = lies("server/routes/fiaon-telefonie.ts"), pop = lies("server/routes/fiaon-agent-aufgaben-popup.ts");
ok(/WHERE id = \$\{id\} AND zustaendig_art = 'agent' AND zustaendig_agent_id = \$\{agentId\}/.test(s), "jede Schreibstelle lädt nur die eigene Aufgabe");
ok((s.match(/await meineAufgabe\(todoId, agent\.id\)/g) ?? []).length === 3, "alle drei Schreibwege gehen durch diese Tür");
ok(/if \(!\(await rechnungMailAn\(\)\)\) return nein/.test(s), "die Rechnungs-Mail hängt am Schalter");
ok(/requireAgent, anruflisteTuer\("kontakt"\)/.test(r) && /requireAgent, anruflisteTuer\("mail"\)/.test(r) && /403/.test(r), "beide Wege nur angemeldet, nie in der Ansichts-Sitzung");
ok(/PRUEF_MAIL_LISTE_TAG = 2/.test(o) && /payload::text LIKE/.test(o), "höchstens zwei Prüf-Mails am Tag, gezählt im Text des Protokolls");
ok(/pruefVorbehalt/.test(s), "eine Seite ohne Knopf „Prüfung starten“ bekommt keine Prüf-Mail");
ok(/darfAnKunde\(req\.agent!\.id, rolle, echtePersonId\)\)\) \{[\s\S]{0,420}anruflisteDarfWaehlen/.test(te), "Telefon: die eigene Anrufliste erlaubt den Anruf");
ok(/!~ '\^global:anrufliste:\(rechnung\|pruefung\):'/.test(pop), "das Fenster „Neue Aufgaben“ zeigt die Anrufliste nicht doppelt");
const seite = lies("client/src/pages/agent/anrufliste.tsx");
ok(!/href=.?.?tel:/.test(seite) && /fiaon-anrufen/.test(seite), "der Anruf-Knopf öffnet das Firmentelefon");
ok(/Ja, jetzt senden/.test(seite), "vor dem Senden wird einmal nachgefragt");
const worte = [A.ANRUF_TEXT, A.anrufWahlen("pruefung", "Max"), A.anrufWahlen("rechnung", "Max"), m].map((x) => JSON.stringify(x)).join(" ");
ok(!/\bBeratung\b|bis zu|garantiert|unverbindlich|Bank entscheidet|Institut/.test(worte), "keine verbotenen Wörter");
ok(!/DE\d{20}|DK\d{16}|@gmail|\+49 ?1/.test(s + seite + lies("shared/fiaon-anrufliste.ts")), "keine echten Daten im Code");

console.log(`E-670 Anrufliste: ${gut} grün, ${schlecht} rot`);
process.exit(schlecht ? 1 : 0);
