// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-611 (21.12.2026): LEADS ANRUFEN — die Regeln hinter /chef/s/global-anrufen
//
// Ohne Datenbank, ohne Netz, ohne Schlüssel:
//   A  Die Einteilung: je Regel mindestens ein Fall, dazu die Fallen, die an der Produktion gemessen wurden
//   B  Der Satz „Stand“: Einzahl/Mehrzahl, heute/gestern, Wochentag, Mitternacht, Zeitumstellung, Jahreswechsel
//   C  Dran oder nicht, und wann wieder
//   D  Die Reihe: Gruppen, Rang, Ruhende — und die Summenprobe über alle denkbaren Lagen
//   E  Der erste Satz am Telefon · F  Ergebnis-Plan und Rückruf-Prüfung
//   G  Die Website: je Quelle ein Fall, Umlaute, Verzeichnisse, Kurzlinks, Eingabe von Hand, Suche
//   H  Quelltext: rein, eine Wahrheit je Zahl
// Alle Namen, Firmen und Adressen sind erfunden (.invalid bzw. example.com).
//   bash /Users/Justin/Desktop/FIAON/10_Nacharbeit/werkzeuge/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-global-dialer.ts
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { DialerAngebot, DialerErgebnis, DialerGruppe, DialerLage, DialerZeile } from "../shared/fiaon-global-dialer";
import type { WebsiteEingang } from "../shared/fiaon-lead-website";

globalThis.fetch = (async () => { throw new Error("Prüfstand: kein Netz"); }) as typeof fetch;

let gut = 0; const rot: string[] = [];
const ok = (bed: unknown, text: string, fund?: unknown) => {
  if (bed) { gut++; console.log(`  ok    ${text}`); } else { rot.push(text); console.log(`  ROT   ${text}${fund !== undefined ? `  →  ${JSON.stringify(fund).slice(0, 600)}` : ""}`); }
};
const gleich = (a: unknown, b: unknown, text: string) => ok(JSON.stringify(a) === JSON.stringify(b), text, { ist: a, soll: b });
const datei = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

const D = await import("../shared/fiaon-global-dialer");
const W = await import("../shared/fiaon-lead-website");
const S = await import("../shared/fiaon-global-start");
const B = await import("../shared/fiaon-global-backoffice");

// Montag, 21.12.2026, 10:00 in Berlin (Winterzeit: UTC+1).
const JETZT = new Date("2026-12-21T09:00:00Z");
const HEUTE = "2026-12-21";
const lage = (x: Partial<DialerLage> = {}): DialerLage => ({
  gesperrt: false, schriftlichAbgesagt: false, status: "in_arbeit", hatAuftrag: false, auftragZahlungOffen: false, angebote: [],
  anrufe: 0, jeErreicht: false, jeInteresse: false, letzterAnruf: null, letztesKeinInteresseAm: null, gespraechGefuehrt: false, hatProtokoll: false,
  termin: null, rueckrufUm: null, rueckrufTag: null, wiedervorlage: null, nachrichtOffen: null, selbstVorgemerkt: false, wunschweg: null,
  eingangAm: "2026-12-20T17:20:00Z", ...x,
});
const angebot = (x: Partial<DialerAngebot> = {}): DialerAngebot => ({
  id: 1, ref: "PROBE-1", status: "offen", gueltigBis: "2026-12-24", tage: null, link: null, geoeffnet: null, erstelltAm: "2026-12-15T10:00:00Z", ...x,
});
const anruf = (ergebnis: string, am = "2026-12-20T10:00:00Z", von: string | null = "Mia") => ({ ergebnis, am, von });
const urteil = (x: Partial<DialerLage> = {}, jetzt = JETZT, heute = HEUTE) => D.dialerEinordnen(lage(x), jetzt, heute);
const gruppe = (x: Partial<DialerLage>, soll: DialerGruppe, text: string) => gleich(urteil(x).gruppe, soll, `${soll}: ${text}`);
const stand = (x: Partial<DialerLage>, soll: string, jetzt = JETZT, heute = HEUTE) => gleich(urteil(x, jetzt, heute).stand, soll, `„${soll}“`);

// ── A ───────────────────────────────────────────────────────────────────────
console.log("\n── A  Die Einteilung: die erste passende Regel gewinnt");
gruppe({ gesperrt: true, hatAuftrag: true }, "gesperrt", "Kontakt-Sperre schlägt alles, auch einen Auftrag");
gruppe({ schriftlichAbgesagt: true, anrufe: 2 }, "gesperrt", "schriftlich abgesagt");
gruppe({ hatAuftrag: true, status: "kein_interesse" }, "kunde", "Auftrag schlägt „kein Interesse“ an der Karte");
gruppe({ status: "in_arbeit", angebote: [angebot({ status: "angenommen" })] }, "kunde", "Angebot angenommen, aber die Karte sagt noch „in Arbeit“");
gruppe({ status: "antrag" }, "kunde", "Karte auf Antrag");
gruppe({ status: "kunde" }, "kunde", "Karte auf Kunde");
gruppe({ status: "ungueltig", angebote: [angebot()] }, "falsche_nummer", "Nummer falsch, auch mit Angebot nicht wählen");
gruppe({ status: "kein_interesse", letztesKeinInteresseAm: "2026-12-14T12:00:00Z", jeErreicht: true, anrufe: 1, letzterAnruf: anruf("erreicht_kein_interesse", "2026-12-14T12:00:00Z") }, "abgelehnt", "kein Interesse");
gruppe({ status: "kein_interesse", letztesKeinInteresseAm: "2026-12-14T12:00:00Z", angebote: [angebot({ erstelltAm: "2026-12-10T10:00:00Z" })] }, "abgelehnt", "Angebot war VOR der Absage da: die Absage gilt");
gruppe({ status: "kein_interesse", letztesKeinInteresseAm: "2026-12-14T12:00:00Z", angebote: [angebot({ erstelltAm: "2026-12-17T10:00:00Z" })] }, "angebot", "kein Interesse, DANACH ein neues gültiges Angebot");
gruppe({ status: "kein_interesse", letztesKeinInteresseAm: "2026-12-14T12:00:00Z", angebote: [angebot({ erstelltAm: "2026-12-17T10:00:00Z", gueltigBis: "2026-12-20" })] }, "abgelaufen", "das neue Angebot lief inzwischen ab: der neueste Stand ist das Angebot, nicht das alte Nein");
gruppe({ status: "kein_interesse", letztesKeinInteresseAm: "2026-12-14T12:00:00Z", nachrichtOffen: { am: "2026-12-18T08:00:00Z", kanal: "whatsapp", text: "Doch noch eine Frage" } }, "rueckruf", "kein Interesse, danach hat er selbst geschrieben");
gruppe({ status: "kein_interesse", nachrichtOffen: { am: "2026-12-18T08:00:00Z", kanal: "mail", text: null } }, "abgelehnt", "Absage ohne Datum: nichts belegt, dass die Nachricht später kam");
gruppe({ status: "kein_interesse", letztesKeinInteresseAm: "2026-12-14T12:00:00Z", angebote: [angebot({ status: "eingereicht", erstelltAm: "2026-12-10T10:00:00Z" })] }, "eingereicht", "eine Unterschrift verschwindet nie unter „Kein Interesse“");
gruppe({ status: null, anrufe: 1, jeErreicht: true, angebote: [angebot({ erstelltAm: "2026-12-10T10:00:00Z" })], letzterAnruf: anruf("erreicht_kein_interesse"), letztesKeinInteresseAm: "2026-12-20T10:00:00Z" }, "abgelehnt", "Angebot ohne Karte: das letzte Ergebnis zählt");
gruppe({ status: null, anrufe: 1, angebote: [angebot()], letzterAnruf: anruf("nummer_falsch") }, "falsche_nummer", "Angebot ohne Karte, Nummer falsch");
gruppe({ angebote: [angebot({ status: "eingereicht" })], nachrichtOffen: { am: "2026-12-20T08:00:00Z", kanal: "mail", text: null } }, "eingereicht", "unterschrieben: wartet auf die Annahme");
gruppe({ status: "termin", termin: { beginn: "2026-12-25T09:00:00Z", status: "gebucht" }, anrufe: 0 }, "termin", "Gespräch am 25.12. gebucht, nie angerufen");
gruppe({ termin: { beginn: "2026-12-21T08:20:00Z", status: "gebucht" } }, "termin", "vor 40 Minuten begonnen: läuft noch");
gruppe({ termin: { beginn: "2026-12-21T08:10:00Z", status: "gebucht" } }, "geplatzt", "vor 50 Minuten begonnen, kein Ergebnis");
gruppe({ termin: { beginn: "2026-12-23T09:00:00Z", status: "gebucht" }, angebote: [angebot()] }, "termin", "Termin steht, obwohl ein Angebot draußen ist");
gruppe({ angebote: [angebot()], nachrichtOffen: { am: "2026-12-21T07:00:00Z", kanal: "whatsapp", text: "Kurze Frage" } }, "rueckruf", "offene Nachricht vor Angebot");
gruppe({ rueckrufUm: "2026-12-21T09:00:00Z", anrufe: 1, jeErreicht: true, jeInteresse: true, letzterAnruf: anruf("erreicht_interesse") }, "rueckruf", "Rückruf jetzt fällig");
gruppe({ rueckrufTag: "2026-12-18", anrufe: 1, letzterAnruf: anruf("mailbox", "2026-12-16T10:00:00Z") }, "rueckruf", "Rückruf nur mit Tag, überfällig");
gruppe({ rueckrufUm: "2026-12-22T09:00:00Z", anrufe: 1, letzterAnruf: anruf("nicht_erreicht") }, "nicht_erreicht", "Rückruf erst morgen: noch nicht in „Rückruf“");
gruppe({ rueckrufUm: "2026-12-18T09:00:00Z", anrufe: 2, letzterAnruf: anruf("nicht_erreicht", "2026-12-18T09:03:00Z") }, "nicht_erreicht", "Rückruf eingelöst: nach der Zeit wurde schon angerufen");
gruppe({ selbstVorgemerkt: true }, "rueckruf", "„ich rufe selbst an“ gehört nach oben, nicht unter „Nicht anrufen“");
gruppe({ anrufe: 1, jeErreicht: true, jeInteresse: true, gespraechGefuehrt: true, angebote: [angebot()], letzterAnruf: anruf("erreicht_interesse") }, "angebot", "Angebot draußen vor „Interesse“");
gruppe({ anrufe: 0, hatProtokoll: true, angebote: [angebot()] }, "angebot", "nur KI-Protokoll und Angebot: Angebot");
gruppe({ angebote: [angebot({ status: "offen", gueltigBis: "2026-12-20" })] }, "abgelaufen", "Status noch „offen“, der Tag ist vorbei (Stundenlauf kommt erst)");
gruppe({ angebote: [angebot({ status: "abgelaufen", gueltigBis: "2026-12-14" }), angebot({ id: 2, gueltigBis: "2027-01-08" })] }, "angebot", "altes abgelaufen, neues gültig: das neue zählt");
gruppe({ termin: { beginn: "2026-12-14T09:00:00Z", status: "verpasst" }, anrufe: 1, jeErreicht: true, jeInteresse: true, letzterAnruf: anruf("erreicht_termin", "2026-12-10T09:00:00Z") }, "geplatzt", "Termin verpasst");
gruppe({ termin: { beginn: "2026-12-23T09:00:00Z", status: "abgesagt" } }, "geplatzt", "abgesagt, bevor er dran war");
gruppe({ termin: { beginn: "2026-12-14T09:00:00Z", status: "erledigt" }, gespraechGefuehrt: true }, "interesse", "Gespräch geführt, kein Angebot");
gruppe({ anrufe: 2, jeErreicht: true, jeInteresse: true, letzterAnruf: anruf("nicht_erreicht") }, "interesse", "früher Interesse am Telefon, zuletzt nicht erreicht");
gruppe({ anrufe: 1, jeErreicht: true, letzterAnruf: anruf("erreicht_termin") }, "interesse", "„Termin vereinbart“, aber kein Termin im Kalender");
gruppe({ anrufe: 0, hatProtokoll: true }, "interesse", "nur ein KI-Protokoll: kein Versuch, aber auch nicht mehr neu");
gruppe({ status: "wiedervorlage", wiedervorlage: HEUTE }, "neu", "neuer Lead: Global-Karten starten auf „wiedervorlage“, nie auf „neu“");
gruppe({ status: "neu" }, "neu", "Status „neu“ geht ebenso");
gruppe({ anrufe: 4, wunschweg: "mail", letzterAnruf: anruf("nicht_erreicht") }, "schriftlich", "E-Mail gewählt und nie erreicht");
gruppe({ anrufe: 0, wunschweg: "mail" }, "schriftlich", "E-Mail gewählt, nie angerufen: nicht als „neu“ anrufen");
gruppe({ anrufe: 3, wunschweg: "whatsapp", letzterAnruf: anruf("mailbox") }, "schriftlich", "WhatsApp gewählt und nie erreicht");
gruppe({ anrufe: 2, wunschweg: "mail", jeErreicht: true, jeInteresse: true, letzterAnruf: anruf("erreicht_interesse") }, "interesse", "E-Mail gewählt, aber schon am Telefon gesprochen");
gruppe({ anrufe: 0, wunschweg: "telefon" }, "neu", "Telefon gewählt: normal anrufen");
gruppe({ anrufe: 3, letzterAnruf: anruf("nicht_erreicht") }, "nicht_erreicht", "dreimal versucht");
gruppe({ anrufe: 2, jeErreicht: true, letztesKeinInteresseAm: "2026-12-01T10:00:00Z", letzterAnruf: anruf("nicht_erreicht") }, "nicht_erreicht", "früher abgelehnt, Karte wieder geöffnet");
// E-692 (31.12.2026), vorher → nachher: jeder Lead stand sofort zum Anrufen bereit → zuerst die Prüfung per E-Mail und WhatsApp.
const PRUEFUNG = { bis: "2027-01-14", vorbereitung: false, hilfe: false }, ENTSTEHT = { bis: null, vorbereitung: true, hilfe: false };
const WUNSCH = { am: "2026-12-21T08:00:00Z", zeit: "heute nach 17 Uhr" };
gruppe({ pruefung: PRUEFUNG }, "pruefung", "E-692: neuer Lead, seine Prüfung läuft: kein Anruf nötig");
gruppe({ pruefung: ENTSTEHT, wiedervorlage: HEUTE }, "pruefung", "E-692: eben gemeldet, seine Seite entsteht gerade");
gruppe({ pruefung: null }, "neu", "E-692 Gegenprobe: Prüfung zu Ende (oder alter Ablauf eingeschaltet): wieder ganz normal „Neu“");
gruppe({ pruefung: { ...PRUEFUNG, hilfe: true } }, "neu", "E-692 Gegenprobe: zu ihm wartet eine Aufgabe: bleibt in der Reihe");
gruppe({ pruefung: PRUEFUNG, anrufe: 3, letzterAnruf: anruf("nicht_erreicht") }, "pruefung", "E-692: früher dreimal versucht, jetzt führt ihn die Prüfung");
gruppe({ pruefung: PRUEFUNG, angebote: [angebot()] }, "pruefung", "E-692: die laufende Prüfung ist dasselbe wie sein offenes Angebot");
gruppe({ angebote: [angebot()] }, "angebot", "E-692 Gegenprobe: Angebot ohne laufende Erinnerung: Nachfassen wie bisher");
gruppe({ pruefung: PRUEFUNG, termin: { beginn: "2026-12-23T09:00:00Z", status: "abgesagt" } }, "pruefung", "E-692: Gespräch abgesagt, die Prüfung läuft weiter");
gruppe({ pruefung: PRUEFUNG, termin: { beginn: "2026-12-23T09:00:00Z", status: "gebucht" } }, "termin", "E-692: ein gebuchtes Gespräch geht vor");
gruppe({ pruefung: PRUEFUNG, nachrichtOffen: { am: "2026-12-21T08:00:00Z", kanal: "whatsapp", text: "Hilfe" } }, "rueckruf", "E-692: er hat geschrieben: zuerst");
gruppe({ pruefung: PRUEFUNG, rueckrufUm: "2026-12-21T09:00:00Z" }, "rueckruf", "E-692: zugesagter Rückruf ist fällig: zuerst");
gruppe({ pruefung: PRUEFUNG, rueckrufUm: "2026-12-23T09:00:00Z" }, "pruefung", "E-692: Rückruf erst übermorgen zugesagt: bis dahin ruhig");
gruppe({ pruefung: PRUEFUNG, rufWunsch: WUNSCH }, "rueckruf", "E-692: er bittet um einen Anruf: zuerst");
gruppe({ rufWunsch: WUNSCH, wiedervorlage: "2026-12-30" }, "rueckruf", "E-692: der Wunsch zählt auch ohne Prüfung und mit späterer Wiedervorlage");
gruppe({ pruefung: PRUEFUNG, selbstVorgemerkt: true }, "rueckruf", "E-692: „ich rufe selbst an“ bleibt oben");
gleich([{ gesperrt: true }, { hatAuftrag: true }, { status: "kein_interesse" }, { status: "ungueltig" }, { angebote: [angebot({ status: "eingereicht" })] }].map((x) => urteil({ ...x, pruefung: PRUEFUNG }).gruppe), ["gesperrt", "kunde", "abgelehnt", "falsche_nummer", "eingereicht"], "E-692: Sperre, Klient, Absage, falsche Nummer und Unterschrift gehen vor");
gruppe({ status: "kein_interesse", letztesKeinInteresseAm: "2026-12-14T12:00:00Z", rufWunsch: WUNSCH }, "rueckruf", "E-692: nach dem Nein bittet er selbst um einen Anruf: das zählt");
{
  const t = [{ beginn: "2026-12-01T09:00:00Z", status: "gebucht" }, { beginn: "2026-12-10T09:00:00Z", status: "verpasst" }];
  gleich(D.dialerTerminWaehlen(t, JETZT), t[1], "alter Termin auf „gebucht“ verdeckt den jüngeren verpassten nicht");
  gleich(urteil({ termin: D.dialerTerminWaehlen(t, JETZT) }).stand, "Termin am 10.12. 10:00 verpasst", "… und der Satz sagt „verpasst“, nicht „Ergebnis fehlt“");
  const u = [...t, { beginn: "2026-12-23T09:00:00Z", status: "gebucht" }, { beginn: "2026-12-29T09:00:00Z", status: "gebucht" }];
  gleich(D.dialerTerminWaehlen(u, JETZT), u[2], "bevorstehend: der nächste, nicht der späteste");
  const a = [{ beginn: "2026-12-24T09:00:00Z", status: "abgesagt", abgesagtAm: "2026-12-15T09:00:00Z" }, { beginn: "2026-12-18T09:00:00Z", status: "erledigt" }];
  gleich(D.dialerTerminWaehlen(a, JETZT), a[1], "am 15.12. abgesagt schlägt kein Gespräch vom 18.12.");
  gleich([D.dialerTerminWaehlen([], JETZT), D.dialerTerminWaehlen([{ beginn: "kaputt", status: "gebucht" }], JETZT)], [null, null], "kein Termin, kaputte Zeit: null");
}

// Gesprochen, aber noch niemand hat das Ergebnis eingetragen (KI-Pause, „Weiter ohne Ergebnis“) — der Verlauf kennt das Gespräch nicht.
{
  const eben = { ohneErgebnis: { am: "2026-12-21T08:12:00Z" }, anrufe: 1 };
  const u = urteil(eben);
  gleich([u.gruppe, u.dran, u.wiederAm, u.stand], ["interesse", false, null, "Heute 09:12 angerufen, Ergebnis fehlt"], "Ergebnis fehlt: nie „neu“, nicht noch einmal dran, der Satz sagt es");
  gleich([urteil({ ...eben, angebote: [angebot()] })].map((x) => [x.gruppe, x.dran, x.stand]), [["angebot", false, "Heute 09:12 angerufen, Ergebnis fehlt · Angebot seit 6 Tagen draußen, gültig bis Do 24.12., noch nicht geöffnet"]], "… mit Angebot bleibt die Gruppe, der Satz nennt beides");
  gleich([urteil({ ...eben, rueckrufUm: "2026-12-21T08:00:00Z" })].map((x) => [x.gruppe, x.dran]), [["interesse", false]], "… der Rückruf von heute ist damit eingelöst");
  gleich([urteil({ ...eben, nachrichtOffen: { am: "2026-12-21T08:40:00Z", kanal: "whatsapp", text: null } })].map((x) => [x.gruppe, x.dran]), [["rueckruf", true]], "… schreibt er danach, ist er wieder dran");
  gleich([urteil({ ...eben, letzterAnruf: anruf("nicht_erreicht", "2026-12-21T08:30:00Z") })].map((x) => [x.gruppe, x.stand]), [["nicht_erreicht", "Einmal nicht erreicht, heute von Mia"]], "… steht danach ein Ergebnis da, zählt das");
  gleich([urteil({ ...eben, gesperrt: true }).stand, urteil({ ...eben, status: "kunde" }).stand], ["Kontakt gesperrt", "Schon Klient"], "… beim Nachsehen steht nur der Stand");
}
gruppe({ status: "termin", termin: { beginn: "2026-11-11T10:45:00Z", status: "gebucht" }, anrufe: 6, letzterAnruf: anruf("nicht_erreicht") }, "geplatzt", "uralter Termin, seither nur Versuche: „Ergebnis fehlt“ bleibt wahr");
gruppe({ termin: { beginn: "2026-11-11T10:45:00Z", status: "gebucht" }, anrufe: 6, jeErreicht: true, jeInteresse: true, letzterAnruf: anruf("erreicht_interesse", "2026-12-21T08:00:00Z") }, "interesse", "… danach gesprochen: das Gespräch zählt, der alte Termin sagt nichts mehr");
gruppe({ termin: { beginn: "2026-12-21T07:00:00Z", status: "gebucht" }, anrufe: 1, jeErreicht: true, jeInteresse: true, letzterAnruf: anruf("erreicht_interesse", "2026-12-21T08:30:00Z") }, "geplatzt", "… am selben Tag gehört der Anruf zum Termin (der bekommt sein Ergebnis)");
gleich([urteil({ rueckrufUm: "2026-12-21T08:30:00Z", anrufe: 1, letzterAnruf: anruf("mailbox") }).faelligUm, urteil({ rueckrufUm: "2026-12-21T15:00:00Z", anrufe: 1, letzterAnruf: anruf("mailbox") }).faelligUm, urteil({ rueckrufTag: HEUTE, anrufe: 1, letzterAnruf: anruf("mailbox") }).faelligUm], ["2026-12-21T08:30:00.000Z", null, null], "faelligUm: nur ein Rückruf mit Uhrzeit, die jetzt da ist");

// ── B ───────────────────────────────────────────────────────────────────────
console.log("\n── B  Der Satz „Stand“");
stand({}, "Noch nie kontaktiert, seit gestern 18:20 da");
stand({ eingangAm: "2026-12-21T08:05:00Z" }, "Noch nie kontaktiert, seit heute 09:05 da");
stand({ eingangAm: "2026-12-18T17:20:00Z" }, "Noch nie kontaktiert, seit Fr 18.12. da");
stand({ eingangAm: "2026-12-08T17:20:00Z" }, "Noch nie kontaktiert, seit 08.12. da");
const offen = (g: DialerAngebot["geoeffnet"], x: Partial<DialerAngebot> = {}) => ({ angebote: [angebot({ geoeffnet: g, ...x })] });
stand(offen({ besuche: 3, zuletzt: "2026-12-20T10:00:00Z", lesezeitSek: 240 }), "Angebot seit 6 Tagen draußen, gültig bis Do 24.12., 3× geöffnet, zuletzt gestern");
stand(offen({ besuche: 1, zuletzt: "2026-12-20T10:00:00Z", lesezeitSek: null }), "Angebot seit 6 Tagen draußen, gültig bis Do 24.12., gestern geöffnet");
stand(offen({ besuche: 0, zuletzt: null, lesezeitSek: null }, { erstelltAm: "2026-12-20T10:00:00Z", gueltigBis: "2026-12-22" }), "Angebot seit gestern draußen, gültig bis morgen, noch nicht geöffnet");
stand(offen(null, { erstelltAm: "2026-12-21T07:00:00Z", gueltigBis: "2026-12-21" }), "Angebot seit heute draußen, nur noch heute gültig, noch nicht geöffnet");
stand(offen({ besuche: 1, zuletzt: "2026-12-18T10:00:00Z", lesezeitSek: null }, { gueltigBis: "2027-01-08" }), "Angebot seit 6 Tagen draußen, gültig bis Fr 08.01., am Fr 18.12. geöffnet");
stand(offen({ besuche: 2, zuletzt: null, lesezeitSek: null }, { gueltigBis: null, erstelltAm: null }), "Angebot draußen, 2× geöffnet");
stand({ status: "kein_interesse", letztesKeinInteresseAm: "2026-12-14T12:00:00Z", angebote: [angebot({ erstelltAm: "2026-12-17T10:00:00Z" })] }, "Angebot seit 4 Tagen draußen, gültig bis Do 24.12., noch nicht geöffnet, hatte am 14.12. kein Interesse");
stand({ angebote: [angebot({ geoeffnet: { besuche: 1, zuletzt: "2026-12-19T10:00:00Z", lesezeitSek: null } }), angebot({ id: 2, gueltigBis: "2027-01-08", geoeffnet: { besuche: 1, zuletzt: "2026-12-21T08:00:00Z", lesezeitSek: null } })] }, "2 Angebote draußen, das erste gültig bis Do 24.12., 2× geöffnet, zuletzt heute");
stand({ angebote: [angebot(), angebot({ id: 2 })] }, "2 Angebote draußen, gültig bis Do 24.12., noch nicht geöffnet");
stand({ angebote: [angebot({ status: "abgelaufen", gueltigBis: "2026-12-14" })] }, "Angebot am 14.12. abgelaufen, nie geöffnet");
stand({ angebote: [angebot({ gueltigBis: "2026-12-20", geoeffnet: { besuche: 1, zuletzt: "2026-12-16T10:00:00Z", lesezeitSek: null } })] }, "Angebot gestern abgelaufen, am Mi 16.12. geöffnet");
stand({ anrufe: 3, letzterAnruf: anruf("nicht_erreicht", "2026-12-20T10:00:00Z", "Mia Muster") }, "3× nicht erreicht, zuletzt gestern von Mia");
stand({ anrufe: 1, letzterAnruf: anruf("nicht_erreicht") }, "Einmal nicht erreicht, gestern von Mia");
stand({ anrufe: 2, letzterAnruf: anruf("mailbox", "2026-12-14T10:00:00Z", null) }, "2× nicht erreicht, zuletzt am 14.12. (Mailbox)");
stand({ anrufe: 8, letzterAnruf: anruf("nicht_erreicht", "2026-12-02T10:00:00Z") }, "8× nicht erreicht, zuletzt am 02.12. von Mia, ruht");
stand({ anrufe: 2, jeErreicht: true, letztesKeinInteresseAm: "2026-12-01T10:00:00Z", letzterAnruf: anruf("nicht_erreicht") }, "Hatte am 01.12. kein Interesse, Karte ist wieder offen, zuletzt gestern nicht erreicht");
stand({ nachrichtOffen: { am: "2026-12-20T17:20:00Z", kanal: "whatsapp", text: "Können wir   morgen\nsprechen?" }, angebote: [angebot()] }, "Hat gestern 18:20 per WhatsApp geschrieben, Angebot gültig bis Do 24.12.: „Können wir morgen sprechen?“");
stand({ nachrichtOffen: { am: "2026-12-21T08:00:00Z", kanal: "whatsapp", text: "Sprachnachricht" } }, "Hat heute 09:00 per WhatsApp geschrieben (Sprachnachricht)");
stand({ nachrichtOffen: { am: "2026-12-18T08:00:00Z", kanal: "mail", text: null } }, "Hat am Fr 18.12. 09:00 per Mail geschrieben");
stand({ rueckrufUm: "2026-12-21T13:00:00Z" }, "Rückruf zugesagt für heute 14:00");
stand({ rueckrufUm: "2026-12-20T13:00:00Z", angebote: [angebot({ status: "abgelaufen", gueltigBis: "2026-12-14" })] }, "Rückruf war zugesagt für gestern 14:00, Angebot am 14.12. abgelaufen");
stand({ rueckrufTag: "2026-12-17" }, "Rückruf war zugesagt für Do 17.12.");
stand({ selbstVorgemerkt: true }, "Du wolltest selbst anrufen, gemeldet gestern 18:20");
stand({ termin: { beginn: "2026-12-20T09:00:00Z", status: "verpasst" }, anrufe: 1, letzterAnruf: anruf("nicht_erreicht", "2026-12-20T12:00:00Z") }, "Termin gestern 10:00 verpasst, zuletzt gestern nicht erreicht");
stand({ termin: { beginn: "2026-12-14T09:00:00Z", status: "verpasst" }, anrufe: 1, letzterAnruf: anruf("erreicht_termin", "2026-12-10T12:00:00Z") }, "Termin am 14.12. 10:00 verpasst");
stand({ termin: { beginn: "2026-12-14T09:00:00Z", status: "verpasst" }, anrufe: 2, jeErreicht: true, jeInteresse: true, letzterAnruf: anruf("erreicht_interesse") }, "Termin am 14.12. 10:00 verpasst, zuletzt gestern am Telefon Interesse");
stand({ termin: { beginn: "2026-12-14T09:00:00Z", status: "abgesagt" } }, "Termin vom 14.12. 10:00 abgesagt");
stand({ termin: { beginn: "2026-12-20T09:00:00Z", status: "abgesagt" } }, "Termin von gestern 10:00 abgesagt");
stand({ termin: { beginn: "2026-12-23T09:00:00Z", status: "abgesagt" } }, "Termin für Mi 23.12. 10:00 abgesagt");
stand({ termin: { beginn: "2026-12-18T09:00:00Z", status: "gebucht" } }, "Termin war am Fr 18.12. 10:00, Ergebnis fehlt");
stand({ termin: { beginn: "2026-12-25T09:00:00Z", status: "gebucht" } }, "Gespräch gebucht für Fr 25.12. 10:00 (Feiertag)");
stand({ termin: { beginn: "2026-12-22T09:00:00Z", status: "gebucht" } }, "Gespräch gebucht für morgen 10:00");
stand({ termin: { beginn: "2026-12-21T08:30:00Z", status: "gebucht" } }, "Gespräch läuft gerade, seit 09:30");
stand({ termin: { beginn: "2026-12-14T09:00:00Z", status: "erledigt" }, gespraechGefuehrt: true }, "Gespräch am 14.12. geführt, noch kein Angebot");
stand({ anrufe: 1, jeErreicht: true, jeInteresse: true, letzterAnruf: anruf("erreicht_interesse") }, "Interesse am Telefon, gestern bei Mia, noch kein Angebot");
stand({ anrufe: 2, jeErreicht: true, jeInteresse: true, letzterAnruf: anruf("mailbox") }, "Hatte am Telefon Interesse, zuletzt gestern Mailbox, noch kein Angebot");
stand({ hatProtokoll: true }, "Telefonat mitgeschrieben, Ergebnis noch nicht eingetragen");
stand({ anrufe: 1, wunschweg: "mail", letzterAnruf: anruf("nicht_erreicht") }, "Möchte lieber E-Mail statt Anruf, einmal nicht erreicht");
stand({ anrufe: 4, wunschweg: "whatsapp", letzterAnruf: anruf("nicht_erreicht") }, "Möchte lieber WhatsApp statt Anruf, 4× nicht erreicht");
stand({ hatAuftrag: true, auftragZahlungOffen: true }, "Schon Klient, Zahlung noch offen");
stand({ angebote: [angebot({ status: "angenommen" })] }, "Angebot angenommen");
stand({ angebote: [angebot({ status: "eingereicht" })] }, "Hat unterschrieben, wartet auf deine Annahme");
stand({ status: "kein_interesse", letztesKeinInteresseAm: "2026-12-14T12:00:00Z", angebote: [angebot({ status: "abgelaufen", gueltigBis: "2026-12-08", erstelltAm: "2026-12-01T10:00:00Z" })] }, "Kein Interesse, gesagt am 14.12., Angebot abgelaufen am 08.12.");
stand({ status: "kein_interesse", letztesKeinInteresseAm: "2026-12-14T12:00:00Z", angebote: [angebot({ status: "abgelaufen", gueltigBis: "2026-12-20", erstelltAm: "2026-12-17T10:00:00Z" })] }, "Angebot gestern abgelaufen, nie geöffnet, hatte am 14.12. kein Interesse");
stand({ status: "kein_interesse", letztesKeinInteresseAm: "2026-12-18T12:00:00Z", angebote: [angebot({ status: "abgelaufen", gueltigBis: "2026-12-20", erstelltAm: "2026-12-17T10:00:00Z" })] }, "Kein Interesse, gesagt am Fr 18.12., Angebot abgelaufen gestern");
stand({ status: "ungueltig", anrufe: 1, letzterAnruf: anruf("nummer_falsch") }, "Nummer stimmt nicht, gemerkt gestern von Mia");
stand({ gesperrt: true }, "Kontakt gesperrt");
stand({ pruefung: PRUEFUNG }, "Prüfung läuft: E-Mail und WhatsApp bis 14.01.");
stand({ pruefung: ENTSTEHT }, "Prüfung wird gerade vorbereitet");
stand({ pruefung: PRUEFUNG, angebote: [angebot({ geoeffnet: { besuche: 2, zuletzt: "2026-12-20T10:00:00Z", lesezeitSek: 90 } })], rueckrufUm: "2026-12-23T09:00:00Z" }, "Prüfung läuft: E-Mail und WhatsApp bis 14.01., Rückruf zugesagt für Mi 23.12. 10:00, 2× geöffnet, zuletzt gestern");
stand({ pruefung: { ...PRUEFUNG, hilfe: true } }, "Noch nie kontaktiert, seit gestern 18:20 da, Prüfung läuft bis 14.01.");
stand({ rufWunsch: WUNSCH, pruefung: PRUEFUNG }, "Möchte angerufen werden, gesagt heute 09:00, am liebsten: heute nach 17 Uhr, Prüfung läuft bis 14.01.");
stand({ rufWunsch: { am: "2026-12-20T17:20:00Z", zeit: null } }, "Möchte angerufen werden, gesagt gestern 18:20");
stand({ schriftlichAbgesagt: true }, "Hat schriftlich abgesagt");
stand({ letzterAnruf: { ergebnis: "protokoll", am: "2026-12-20T10:00:00Z", von: null }, hatProtokoll: true, anrufe: 0 }, "Telefonat mitgeschrieben, Ergebnis noch nicht eingetragen");

console.log("\n── B2 Mitternacht, Zeitumstellung, Jahreswechsel (Berliner Kalendertage)");
const nachts = new Date("2026-12-20T23:30:00Z"); // 21.12. 00:30 in Berlin
stand({ eingangAm: "2026-12-20T22:50:00Z" }, "Noch nie kontaktiert, seit gestern 23:50 da", nachts);
stand({ eingangAm: "2026-12-20T23:10:00Z" }, "Noch nie kontaktiert, seit heute 00:10 da", nachts);
stand({ angebote: [angebot({ gueltigBis: "2026-12-20" })] }, "Angebot gestern abgelaufen, nie geöffnet", nachts);
stand({ angebote: [angebot({ gueltigBis: "2026-12-21" })] }, "Angebot seit 6 Tagen draußen, nur noch heute gültig, noch nicht geöffnet", nachts);
gleich([urteil({ anrufe: 1, letzterAnruf: anruf("nicht_erreicht", "2026-12-20T22:50:00Z") }, nachts).dran, urteil({ anrufe: 1, letzterAnruf: anruf("nicht_erreicht", "2026-12-20T23:10:00Z") }, nachts).dran], [true, false], "Anruf um 23:50 war gestern (wieder dran), um 00:10 heute (nicht dran)");
const herbst = new Date("2026-10-26T08:00:00Z"); // Montag nach der Umstellung auf Winterzeit
stand({ eingangAm: "2026-10-24T22:30:00Z" }, "Noch nie kontaktiert, seit gestern 00:30 da", herbst, "2026-10-26");
stand({ angebote: [angebot({ erstelltAm: "2026-10-20T10:00:00Z", gueltigBis: "2026-10-27" })] }, "Angebot seit 6 Tagen draußen, gültig bis morgen, noch nicht geöffnet", herbst, "2026-10-26");
const fruehling = new Date("2027-03-29T07:00:00Z"); // Montag nach der Umstellung auf Sommerzeit, 09:00
stand({ eingangAm: "2027-03-27T23:30:00Z" }, "Noch nie kontaktiert, seit gestern 00:30 da", fruehling, "2027-03-29");
stand({ rueckrufUm: "2027-03-29T12:00:00Z" }, "Rückruf zugesagt für heute 14:00", fruehling, "2027-03-29");
stand({ eingangAm: "2026-12-31T20:00:00Z" }, "Noch nie kontaktiert, seit gestern 21:00 da", new Date("2027-01-01T09:00:00Z"), "2027-01-01");
stand({ angebote: [angebot({ status: "abgelaufen", gueltigBis: "2026-03-01" })] }, "Angebot am 01.03.2026 abgelaufen, nie geöffnet");

// ── C ───────────────────────────────────────────────────────────────────────
console.log("\n── C  Dran oder nicht");
const dran = (x: Partial<DialerLage>, soll: [boolean, string | null], text: string, jetzt = JETZT, heute = HEUTE) => { const u = urteil(x, jetzt, heute); gleich([u.dran, u.wiederAm], soll, text); };
dran({}, [true, null], "neu, ohne Wiedervorlage: dran");
dran({ wiedervorlage: HEUTE }, [true, null], "Wiedervorlage heute: dran");
dran({ wiedervorlage: "2026-12-01" }, [true, null], "Wiedervorlage überfällig: dran");
dran({ anrufe: 1, letzterAnruf: anruf("nicht_erreicht"), wiedervorlage: "2026-12-23" }, [false, "Wieder dran am Mi 23.12."], "Wiedervorlage in der Zukunft");
dran({ anrufe: 1, letzterAnruf: anruf("nicht_erreicht"), wiedervorlage: "2026-12-22" }, [false, "Wieder dran morgen"], "Wiedervorlage morgen");
dran({ anrufe: 1, letzterAnruf: anruf("mailbox", "2026-12-21T07:30:00Z", "Ben") }, [false, "Wieder dran morgen"], "heute schon angerufen, egal von wem");
dran({ anrufe: 1, letzterAnruf: { ergebnis: "protokoll", am: "2026-12-21T07:30:00Z", von: null }, hatProtokoll: true }, [false, "Wieder dran morgen"], "heute gesprochen, nur das Protokoll steht da: nicht gleich noch einmal");
dran({ anrufe: 1, letzterAnruf: anruf("erreicht_interesse", "2026-12-21T07:30:00Z"), jeErreicht: true, jeInteresse: true, nachrichtOffen: { am: "2026-12-21T08:30:00Z", kanal: "whatsapp", text: null } }, [true, null], "heute angerufen, danach hat er geschrieben: dran");
dran({ anrufe: 1, letzterAnruf: anruf("erreicht_interesse", "2026-12-21T07:30:00Z"), jeErreicht: true, jeInteresse: true, rueckrufUm: "2026-12-21T09:05:00Z" }, [true, null], "heute angerufen, zugesagter Rückruf in 5 Minuten: dran");
dran({ rueckrufUm: "2026-12-21T15:00:00Z" }, [false, "Wieder dran heute um 16:00"], "Rückruf für 16:00 zugesagt, jetzt ist 10:00: noch nicht");
dran({ rueckrufUm: "2026-12-21T15:00:00Z" }, [true, null], "… ab 15:50 dran", new Date("2026-12-21T14:50:00Z"));
dran({ rueckrufUm: "2026-12-24T13:00:00Z", anrufe: 1, letzterAnruf: anruf("erreicht_interesse"), jeErreicht: true, jeInteresse: true, wiedervorlage: "2026-12-22" }, [false, "Wieder dran am Do 24.12. um 14:00"], "die Zusage geht vor der Wiedervorlage");
dran({ rueckrufTag: "2026-12-23", wiedervorlage: "2026-12-23" }, [false, "Wieder dran am Mi 23.12."], "Zusage nur mit Tag");
dran({ selbstVorgemerkt: true, wiedervorlage: "2026-12-30" }, [true, null], "„ich rufe selbst an“: dran");
dran({ hatAuftrag: true }, [false, null], "Klient: nie in der Reihe");
dran({ pruefung: PRUEFUNG, wiedervorlage: "2026-12-01" }, [false, null], "E-692: Prüfung läuft: nie in der Reihe, auch nicht mit alter Wiedervorlage");
dran({ wiedervorlage: "2026-12-01" }, [true, null], "E-692 Gegenprobe: ohne laufende Prüfung bringt dieselbe Wiedervorlage ihn zurück");
dran({ pruefung: PRUEFUNG, rufWunsch: WUNSCH, wiedervorlage: "2026-12-30", anrufe: 1, letzterAnruf: anruf("nicht_erreicht", "2026-12-21T07:30:00Z") }, [true, null], "E-692: er bittet um einen Anruf: dran, auch mit Wiedervorlage und einem Versuch von heute früh");
dran({ gesperrt: true, nachrichtOffen: { am: "2026-12-21T08:30:00Z", kanal: "mail", text: null } }, [false, null], "gesperrt: nie in der Reihe, auch nicht mit Nachricht");

// ── D ───────────────────────────────────────────────────────────────────────
console.log("\n── D  Die Reihe");
let nr = 0;
const zeile = (key: string, x: Partial<DialerLage> = {}): DialerZeile => {
  const l = lage(x); nr++;
  return { ...D.dialerEinordnen(l, JETZT, HEUTE), key: key as DialerZeile["key"], firmaId: nr, angebotId: null, personId: null, firma: null, name: null, telefon: "", waehlbar: null, nummerGrund: null, land: null, ortszeit: null, nachts: false, englisch: false, temperatur: null, website: null, eingangAm: l.eingangAm, versuche: l.anrufe, letzterAnruf: l.letzterAnruf, zustaendig: null };
};
const folge = (z: DialerZeile[]) => D.dialerSortieren(z).map((x) => x.key);
gleich(D.DIALER_GRUPPEN.filter((g) => g.anrufbar).map((g) => g.key), ["rueckruf", "neu", "angebot", "abgelaufen", "geplatzt", "interesse", "nicht_erreicht"], "Reihenfolge zum Anrufen: Rückruf, neu, Angebot, abgelaufen, geplatzt, Interesse, nicht erreicht");
gleich(folge([zeile("k1", { anrufe: 1, letzterAnruf: anruf("nicht_erreicht") }), zeile("k2", { gesperrt: true }), zeile("k3", { angebote: [angebot()] }), zeile("k4"), zeile("k5", { angebote: [angebot({ status: "abgelaufen", gueltigBis: "2026-12-14" })] }), zeile("k6", { selbstVorgemerkt: true }), zeile("k7", { gespraechGefuehrt: true }), zeile("k8", { termin: { beginn: "2026-12-14T09:00:00Z", status: "verpasst" } })]),
  ["k6", "k4", "k3", "k5", "k8", "k7", "k1", "k2"], "alle Gruppen in der richtigen Folge");
gleich(folge([zeile("k1", { eingangAm: "2026-12-18T08:00:00Z" }), zeile("k2", { eingangAm: "2026-12-21T08:00:00Z" }), zeile("k3", { eingangAm: "2026-12-20T08:00:00Z" })]), ["k2", "k3", "k1"], "neu: neueste zuerst");
gleich(folge([zeile("k1", { pruefung: PRUEFUNG, eingangAm: "2026-12-18T08:00:00Z" }), zeile("k2", { pruefung: PRUEFUNG, eingangAm: "2026-12-21T08:00:00Z" }), zeile("k3", { anrufe: 1, letzterAnruf: anruf("nicht_erreicht") }), zeile("k4", { angebote: [angebot({ status: "eingereicht" })] })]), ["k3", "k2", "k1", "k4"], "E-692: „Prüfung läuft“ steht nach allen Gruppen zum Anrufen, neueste zuerst");
gleich(folge([zeile("k1", { selbstVorgemerkt: true, eingangAm: "2026-12-20T08:00:00Z" }), zeile("k2", { rufWunsch: WUNSCH }), zeile("k3", { rueckrufUm: "2026-12-21T08:30:00Z" })]), ["k3", "k2", "k1"], "E-692: die Bitte um einen Anruf steht nach der fälligen Zusage, vor älterem");
gleich(folge([
  zeile("k1", { angebote: [angebot({ gueltigBis: "2026-12-23" })] }),
  zeile("k2", { angebote: [angebot({ gueltigBis: "2027-01-08", geoeffnet: { besuche: 1, zuletzt: "2026-12-18T09:30:00Z", lesezeitSek: null } })] }),
  zeile("k3", { angebote: [angebot({ gueltigBis: "2026-12-25", geoeffnet: { besuche: 2, zuletzt: "2026-12-20T09:30:00Z", lesezeitSek: null } })] }),
  zeile("k4", { angebote: [angebot({ gueltigBis: "2026-12-22", geoeffnet: { besuche: 5, zuletzt: "2026-12-18T08:30:00Z", lesezeitSek: null } })] }),
]), ["k3", "k2", "k4", "k1"], "Angebot: in 72 Stunden geöffnet zuerst (71,5 h ja, 72,5 h nein), dann was zuerst abläuft");
gleich(folge([zeile("k1", { angebote: [angebot({ status: "abgelaufen", gueltigBis: "2026-11-26" })] }), zeile("k2", { angebote: [angebot({ status: "abgelaufen", gueltigBis: "2026-12-14" })] })]), ["k2", "k1"], "abgelaufen: zuletzt abgelaufen zuerst");
gleich(folge([
  zeile("k1", { rueckrufUm: "2026-12-21T15:00:00Z" }), zeile("k2", { rueckrufTag: "2026-12-14" }), zeile("k3", { nachrichtOffen: { am: "2026-12-21T08:55:00Z", kanal: "whatsapp", text: null } }),
  zeile("k4", { rueckrufUm: "2026-12-21T09:00:00Z" }), zeile("k5", { rueckrufUm: "2026-12-21T08:00:00Z" }),
]), ["k5", "k4", "k3", "k2", "k1"], "Rückruf: fällige Zusagen von heute, dann das Neueste, dann Altes, zuletzt was erst um 16:00 dran ist");
gleich(folge([
  zeile("k1", { anrufe: 9, letzterAnruf: anruf("nicht_erreicht", "2026-12-01T10:00:00Z") }), zeile("k2", { anrufe: 6, letzterAnruf: anruf("nicht_erreicht", "2026-12-20T10:00:00Z") }),
  zeile("k3", { anrufe: 1, letzterAnruf: anruf("nicht_erreicht", "2026-12-20T10:00:00Z") }), zeile("k4", { anrufe: 1, letzterAnruf: anruf("nicht_erreicht", "2026-12-10T10:00:00Z") }), zeile("k5", { anrufe: 7, letzterAnruf: anruf("nicht_erreicht", "2026-12-20T10:00:00Z") }),
]), ["k4", "k3", "k2", "k5", "k1"], "nicht erreicht: wenige Versuche zuerst, ab 7 ruhend ganz hinten");
gleich([urteil({ anrufe: 6, letzterAnruf: anruf("nicht_erreicht") }).ruht, urteil({ anrufe: 7, letzterAnruf: anruf("nicht_erreicht") }).ruht, urteil({ anrufe: 9, angebote: [angebot()] }).ruht], [false, true, false], "ruht ab 7 Versuchen, aber nie mit einem Angebot");
{
  const z = [zeile("k9", { eingangAm: "2026-12-20T08:00:00Z" }), zeile("k8", { eingangAm: "2026-12-20T08:00:00Z" })];
  gleich([folge(z), folge([...z].reverse()), z.map((x) => x.key)], [["k8", "k9"], ["k8", "k9"], ["k9", "k8"]], "Gleichstand: immer dieselbe Folge, die Eingabe bleibt unverändert");
}

console.log("\n── D2 Summenprobe über alle Lagen");
{
  const wahl: Partial<DialerLage>[][] = [
    [{}, { gesperrt: true }, { schriftlichAbgesagt: true }],
    [{ status: "in_arbeit" }, { status: "wiedervorlage" }, { status: "kein_interesse" }, { status: "ungueltig" }, { status: "termin" }, { status: null }],
    [{}, { hatAuftrag: true, auftragZahlungOffen: true }],
    [{}, { angebote: [angebot()] }, { angebote: [angebot({ status: "abgelaufen", gueltigBis: "2026-12-14" })] }, { angebote: [angebot({ status: "eingereicht" })] }, { angebote: [angebot({ gueltigBis: null, erstelltAm: null }), angebot({ id: 2 })] }],
    [{}, ...["nicht_erreicht", "mailbox", "protokoll"].map((e) => ({ anrufe: e === "protokoll" ? 0 : 8, hatProtokoll: e === "protokoll", letzterAnruf: anruf(e) })), { anrufe: 2, jeErreicht: true, jeInteresse: true, letzterAnruf: anruf("erreicht_interesse") }, { anrufe: 2, jeErreicht: true, letzterAnruf: anruf("erreicht_kein_interesse"), letztesKeinInteresseAm: "2026-12-20T10:00:00Z" }, { anrufe: 1, letzterAnruf: anruf("nummer_falsch", "2026-12-21T07:00:00Z") }],
    [{}, ...["gebucht", "verpasst", "abgesagt", "erledigt", "unbekannt"].map((s) => ({ termin: { beginn: "2026-12-18T09:00:00Z", status: s } })), { termin: { beginn: "2026-12-22T09:00:00Z", status: "gebucht" } }, { termin: { beginn: "2026-12-22T09:00:00Z", status: "abgesagt" } }],
    [{}, { rueckrufUm: "2026-12-21T15:00:00Z" }, { rueckrufTag: "2026-12-18" }, { rueckrufUm: "2026-12-23T09:00:00Z" }, { nachrichtOffen: { am: "2026-12-21T08:00:00Z", kanal: "mail" as const, text: "Hallo" } }, { selbstVorgemerkt: true }],
    [{}, { wunschweg: "mail" as const }, { wunschweg: "whatsapp" as const, wiedervorlage: "2026-12-28" }, { gespraechGefuehrt: true }],
  ];
  let alle: Partial<DialerLage>[] = [{}];
  for (const w of wahl) alle = alle.flatMap((a) => w.map((x) => ({ ...a, ...x })));
  // E-692: jede Lage dazu noch einmal mit laufender Prüfung, wartender Aufgabe oder der Bitte um einen Anruf (reihum, damit es schnell bleibt).
  const dazu: Partial<DialerLage>[] = [{ pruefung: PRUEFUNG }, { pruefung: ENTSTEHT }, { pruefung: { ...PRUEFUNG, hilfe: true } }, { rufWunsch: WUNSCH }, { rufWunsch: { am: "2026-12-18T08:00:00Z", zeit: null }, pruefung: PRUEFUNG }];
  alle = alle.concat(alle.map((a, i) => ({ ...a, ...dazu[i % dazu.length] })));
  const bekannt = new Set(D.DIALER_GRUPPEN.map((g) => g.key));
  const anrufbar = new Set(D.DIALER_GRUPPEN.filter((g) => g.anrufbar).map((g) => g.key));
  const kaputt = /undefined|null|NaN|Invalid|\[object|, ,|  |^,|,$|[^\d]\.$|\s$|–$/;
  const verraet = /geöffnet|gelesen|angesehen|verpasst|unverbindlich|Bank|Zusage/i;
  const f: Record<string, unknown[]> = { gruppe: [], satz: [], lang: [], dran: [], rang: [], einstieg: [] };
  const zaehler: { gruppe: DialerGruppe; dran: boolean }[] = [];
  for (const x of alle) {
    const l = lage(x), u = D.dialerEinordnen(l, JETZT, HEUTE);
    zaehler.push(u);
    if (!bekannt.has(u.gruppe)) f.gruppe.push(x);
    if (!u.stand || kaputt.test(u.stand)) f.satz.push([u.stand, u.gruppe]);
    if (u.stand.length > 170) f.lang.push(u.stand);
    if ((!anrufbar.has(u.gruppe) && (u.dran || u.wiederAm)) || (anrufbar.has(u.gruppe) && u.dran === !!u.wiederAm)) f.dran.push([u, x]);
    if (!Number.isFinite(u.rang) || Math.abs(u.rang) > Number.MAX_SAFE_INTEGER) f.rang.push(u.rang);
    const e = D.dialerEinstieg({ lage: l, urteil: u, name: "Mia Muster", antworten: [{ frage: "Was planen Sie?", antwort: "Ein Probe-Vorhaben" }], heute: HEUTE });
    if (!/^[A-Z].*\.$/.test(e) || /undefined|null|NaN|  | \.|,,/.test(e) || (anrufbar.has(u.gruppe) && (!e.startsWith("Guten Tag Mia Muster, ") || verraet.test(e)))) f.einstieg.push([u.gruppe, e]);
  }
  ok(alle.length > 50_000, `${alle.length} Lagen durchgerechnet`);
  for (const [k, text] of [["gruppe", "jede Lage hat eine bekannte Gruppe"], ["satz", "jeder Stand-Satz ist heil (kein undefined, kein loses Komma, kein Schlusspunkt)"], ["lang", "kein Stand-Satz über 170 Zeichen"], ["dran", "nie dran in Gruppen zum Nachsehen; sonst genau eins von beiden: dran oder „Wieder dran …“"], ["rang", "jeder Rang ist eine sichere Zahl"], ["einstieg", "jeder Einstieg ist EIN heiler Satz und verrät nie, dass wir das Öffnen sehen"]] as const) ok(!f[k].length, text, f[k].slice(0, 3));
  const g = D.dialerGruppenZaehlen(zaehler);
  gleich([g.length, g.reduce((n, x) => n + x.anzahl, 0)], [15, alle.length], "Summe der 15 Gruppen = Zahl der Lagen"); // E-692: vorher 14, dazu kam „Prüfung läuft“
  ok(g.every((x) => x.anzahl > 0), "jede der 15 Gruppen kommt vor", g.filter((x) => !x.anzahl).map((x) => x.key));
  ok(g.every((x) => x.dran <= x.anzahl && (x.anrufbar || x.dran === 0)), "„dran“ zählt nur in den Gruppen zum Anrufen");
}

// ── E ───────────────────────────────────────────────────────────────────────
console.log("\n── E  Der erste Satz am Telefon");
const FRAGEN = [{ frage: "Wann möchten Sie starten?", antwort: "So bald wie möglich" }, { frage: "Was planen Sie mit Ihrer US-Gesellschaft?", antwort: "Geschäft in den USA aufbauen" }, { frage: "Welchen Kapitalrahmen planen Sie als Ziel?", antwort: "50.000 $ – 100.000 $" }];
const einstieg = (x: Partial<DialerLage>, soll: string, mehr: { name?: string | null; antworten?: { frage: string; antwort: string }[]; heute?: string } = {}) => {
  const l = lage(x);
  gleich(D.dialerEinstieg({ lage: l, urteil: D.dialerEinordnen(l, JETZT, HEUTE), name: "Mia Muster", antworten: [], heute: HEUTE, ...mehr }), soll, `„${soll}“`);
};
einstieg({}, "Guten Tag Mia Muster, Sie haben sich gestern bei uns gemeldet und als Vorhaben „Geschäft in den USA aufbauen“ angegeben.", { antworten: FRAGEN });
einstieg({}, "Guten Tag, Sie haben sich am 20.12. bei uns gemeldet und als Kapitalrahmen „50.000 $ – 100.000 $“ angegeben.", { name: null, heute: undefined, antworten: [{ frage: "Was planen Sie mit Ihrer US-Gesellschaft?", antwort: "Beides" }, FRAGEN[2]] });
einstieg({ rufWunsch: WUNSCH, pruefung: PRUEFUNG }, "Guten Tag Mia Muster, Sie haben heute um einen Anruf gebeten, und ich helfe Ihnen jetzt gern direkt weiter.");
einstieg({ pruefung: PRUEFUNG }, "Kein Anruf nötig: E-Mail und WhatsApp führen ihn durch die Prüfung. Rufst du trotzdem an, frag ihn, wo er Hilfe braucht.");
einstieg({}, "Guten Tag Mia Muster, Sie haben sich gestern bei uns gemeldet.", { name: "Mia Muster (Firma noch offen)", antworten: [{ frage: "Was planen Sie?", antwort: "Noch offen – das klären wir im Gespräch" }] });
einstieg({}, "Guten Tag, Sie haben sich gestern bei uns gemeldet.", { name: "+49 000 0000000" });
einstieg({ angebote: [angebot({ geoeffnet: { besuche: 3, zuletzt: "2026-12-20T10:00:00Z", lesezeitSek: 300 } })] }, "Guten Tag Mia Muster, Ihr Angebot liegt seit dem 15.12. bei Ihnen und gilt noch bis zum 24.12.");
einstieg({ angebote: [angebot({ erstelltAm: "2026-12-20T10:00:00Z", gueltigBis: HEUTE })] }, "Guten Tag Mia Muster, Ihr Angebot liegt seit gestern bei Ihnen und gilt noch bis heute.");
einstieg({ angebote: [angebot({ status: "abgelaufen", gueltigBis: "2026-12-14" })] }, "Guten Tag Mia Muster, Ihr Angebot war bis zum 14.12. gültig, und ich rufe an, um den nächsten Schritt mit Ihnen zu klären.");
einstieg({ termin: { beginn: "2026-12-14T09:00:00Z", status: "verpasst" } }, "Guten Tag Mia Muster, unser Gespräch am 14.12. um 10:00 Uhr kam nicht zustande, darum melde ich mich jetzt direkt.");
einstieg({ termin: { beginn: "2026-12-20T09:00:00Z", status: "gebucht" } }, "Guten Tag Mia Muster, für gestern um 10:00 Uhr war unser Gespräch eingetragen.");
einstieg({ rueckrufUm: "2026-12-21T09:00:00Z" }, "Guten Tag Mia Muster, wir hatten für heute um 10:00 Uhr einen Rückruf vereinbart.");
einstieg({ rueckrufTag: "2026-12-17" }, "Guten Tag Mia Muster, wir hatten für den 17.12. einen Rückruf vereinbart.");
einstieg({ nachrichtOffen: { am: "2026-12-20T17:20:00Z", kanal: "whatsapp", text: "Frage" } }, "Guten Tag Mia Muster, Sie haben uns gestern per WhatsApp geschrieben, und ich melde mich jetzt direkt.");
einstieg({ anrufe: 1, jeErreicht: true, jeInteresse: true, letzterAnruf: anruf("erreicht_interesse", "2026-12-14T10:00:00Z") }, "Guten Tag Mia Muster, wir haben am 14.12. miteinander telefoniert, und daran möchte ich anknüpfen.");
einstieg({ anrufe: 3, letzterAnruf: anruf("nicht_erreicht"), eingangAm: "2026-12-08T10:00:00Z" }, "Guten Tag Mia Muster, Sie haben sich am 08.12. bei uns gemeldet, und am Telefon haben wir uns bisher nicht erreicht.");
einstieg({ gesperrt: true }, "Bitte nicht anrufen.");
einstieg({ anrufe: 1, wunschweg: "mail", letzterAnruf: anruf("nicht_erreicht") }, "Bitte schreiben statt anrufen: Er hat E-Mail gewählt.");

// ── F ───────────────────────────────────────────────────────────────────────
console.log("\n── F  Ergebnis-Plan und Rückruf-Prüfung");
const plan = (x: Partial<DialerLage>, e: DialerErgebnis) => { const p = D.dialerErgebnisPlan(lage(x), e); return [p.rueckrufNoetig, p.standardWiedervorlageTage]; };
gleich((["nicht_erreicht", "mailbox", "erreicht_interesse", "erreicht_termin", "erreicht_kein_interesse", "nummer_falsch"] as const).map((e) => plan({}, e)), [[false, 2], [false, 1], [true, 1], [false, null], [false, null], [false, null]], "Tage je Ergebnis; nur „Interesse“ fragt nach dem nächsten Schritt");
gleich([plan({ status: "termin" }, "nicht_erreicht"), plan({ status: "antrag" }, "erreicht_interesse")], [[false, null], [true, null]], "Karte auf Termin/Antrag: nur Notiz, keine Wiedervorlage");
gleich(plan({ angebote: [angebot({ status: "eingereicht" })] }, "erreicht_interesse"), [false, 1], "Angebot unterschrieben: der nächste Schritt liegt bei Justin");
gleich(plan({ status: null, angebote: [angebot()] }, "nicht_erreicht"), [false, 2], "Angebot ohne Karte: dieselben Tage");
const r = (tag: unknown, zeit: unknown, heute = HEUTE, jetzt?: Date) => { const x = D.dialerRueckrufPruefen(tag, zeit, heute, jetzt); return x.ok ? [x.tag, x.zeit] : x.fehler; };
gleich(r("2026-12-24", "14:00"), ["2026-12-24", "14:00"], "Tag und Uhrzeit");
gleich(r("2026-12-24", null), ["2026-12-24", null], "nur Tag");
gleich([r("2026-12-24", "14:10"), r("2026-12-24", "14:15"), r("2026-12-24", "14.45"), r("2026-12-24", "9"), r("2026-12-24", "14:30 Uhr"), r("2026-12-24", "07:50"), r("2026-12-24", "20:10")].map((x) => (Array.isArray(x) ? x[1] : x)), ["14:00", "14:00", "14:30", "09:00", "14:30", "Ein Rückruf geht nur zwischen 08:00 und 20:00 Uhr.", "20:00"], "auf die halbe Stunde ABgerundet (nie nach der genannten Zeit), „9“ und „14:30 Uhr“ gelten");
gleich([D.dialerRueckrufPruefen("2026-12-24", "15:15", HEUTE).genannt, D.dialerRueckrufPruefen("2026-12-24", "15:30", HEUTE).genannt], ["15:15", undefined], "was genannt war, steht dabei");
gleich([D.dialerRuhetag("2026-12-25"), D.dialerRuhetag("2026-12-27"), D.dialerRuhetag("2026-12-24"), D.dialerRuhetag("2026-12-24", "AT"), D.dialerRuhetag("2026-12-28")], ["Feiertag", "Sonntag", null, "Feiertag", null], "Sonntag und Feiertag, auch im Land des Leads");
gleich([219, 479, 480, 1199, 1200].map(D.dialerNachtRest), [261, 1, null, null, 720], "vor 8 und ab 20 Uhr Ortszeit ist Nacht, mit den Minuten bis acht Uhr dort");
ok(["21:00", "06:00", "20:30"].every((z) => /zwischen 08:00 und 20:00/.test(String(r("2026-12-24", z)))), "vor 8 und nach 20 Uhr: klarer Satz");
ok(["25:00", "14:75", "nachmittags", "24:00"].every((z) => /ungültig/.test(String(r("2026-12-24", z)))), "unlesbare Uhrzeit: klarer Satz");
ok(/Vergangenheit/.test(String(r("2026-12-20", "14:00"))) && /höchstens 120 Tage/.test(String(r("2027-04-21", null))) && Array.isArray(r("2027-04-20", null)), "nicht in der Vergangenheit, höchstens 120 Tage");
ok(["2026-02-31", "24.12.2026", "Freitag", "2026-12-24; DROP"].every((t) => /ungültig/.test(String(r(t, null)))) && /Tag für den Rückruf wählen/.test(String(r("", null))), "kein 31.02., kein Fließtext, leerer Tag gemeldet");
gleich([r(HEUTE, "10:00", HEUTE, JETZT), r(HEUTE, "10:30", HEUTE, JETZT), r("2026-12-22", "09:00", HEUTE, JETZT)], ["Diese Uhrzeit ist heute schon vorbei — bitte eine spätere wählen.", [HEUTE, "10:30"], ["2026-12-22", "09:00"]], "mit `jetzt` fällt auch eine Uhrzeit heraus, die heute schon vorbei ist");

// ── G ───────────────────────────────────────────────────────────────────────
console.log("\n── G  Die Website");
const web = (x: Partial<WebsiteEingang> = {}): WebsiteEingang => ({ firma: "Muster Logistik GmbH", name: "Mia Beispielfrau", mails: [], eigeneWorte: "", dossiers: [], ...x });
const beste = (x: Partial<WebsiteEingang>) => { const k = W.websiteKandidaten(web(x))[0]; return k ? [k.stufe, k.art, k.host] : null; };
const register = (x = {}) => ({ status: "eindeutig", name: "Muster Logistik GmbH", vertreterPasst: true, ...x });
gleich(beste({}), null, "nichts bekannt: keine Website");
gleich(beste({ karte: "www.muster-logistik.invalid/kontakt", mails: ["mia@andere-probe.invalid"] }), ["bestaetigt", "karte", "muster-logistik.invalid"], "von Hand an der Karte gewinnt immer");
gleich(beste({ dossiers: [{ impressum: { status: "gelesen", url: "https://muster-logistik.invalid/impressum", nenntFirma: true } }] }), ["bestaetigt", "impressum", "muster-logistik.invalid"], "Impressum nennt die Firma");
gleich(beste({ dossiers: [{ impressum: { status: "gelesen", url: "https://probe-eins.invalid", nenntFirma: false, nenntPerson: false } }] }), null, "Impressum nennt niemanden und nichts anderes verbindet: kein Kandidat");
gleich(beste({ mails: ["mia@probe-eins.invalid"], dossiers: [{ impressum: { status: "gelesen", url: "https://probe-eins.invalid", nenntFirma: false, nenntPerson: false } }] }), ["wahrscheinlich", "mail_domain", "probe-eins.invalid"], "„nennt ihn nicht“ ist kein Gegenbeweis: die Mail-Domain bleibt wahrscheinlich");
gleich(beste({ dossiers: [{ impressum: { status: "gelesen", url: "https://probe-eins.invalid" }, register: { ausImpressum: true, vertreterPasst: true } }] }), ["bestaetigt", "impressum", "probe-eins.invalid"], "Impressum führt zum Registereintrag mit ihm als Vertreter");
gleich(beste({ eigeneWorte: "Schauen Sie auf www.muster-logistik.example.com vorbei." }), ["bestaetigt", "genannt", "muster-logistik.example.com"], "vom Lead genannt, der Name passt");
gleich(W.websiteKandidaten(web({ notizen: "Seite: muster-logistik.example.com" }))[0]?.grund, "Im Gespräch notiert", "aus unserer Notiz: ehrlich „Im Gespräch notiert“");
gleich(beste({ eigeneWorte: "Mein Partner ist probe-fremd.example.com" }), ["wahrscheinlich", "genannt_offen", "probe-fremd.example.com"], "genannt, aber der Name passt nicht: nur wahrscheinlich");
gleich(beste({ firma: "muster-logistik.invalid" }), ["bestaetigt", "genannt", "muster-logistik.invalid"], "Adresse steht im Firmenfeld");
gleich(beste({ eigeneWorte: "Alles gut.es geht um 14.30 Uhr, z.B. mit mia@muster-logistik.example.com" }), null, "Satzende ohne Leerzeichen, Uhrzeit und Mailadresse sind keine Website");
gleich(beste({ dossiers: [{ register: register({ website: "https://www.muster-logistik.invalid" }) }] }), ["bestaetigt", "register", "muster-logistik.invalid"], "Register-Website mit bestätigter Person");
gleich(beste({ dossiers: [{ register: register({ website: "muster-logistik.invalid", vertreterPasst: false }) }] }), ["wahrscheinlich", "register_offen", "muster-logistik.invalid"], "Register-Website ohne Person");
gleich(W.websiteKandidaten(web({ dossiers: [{ register: register({ website: "https://muster-alt.invalid" }), impressum: { status: "gelesen", url: "https://muster-logistik.invalid", nenntFirma: true } }] })).map((k) => k.art), ["impressum", "register"], "Register gegen Impressum: das gelesene Impressum steht vorn");
gleich(beste({ firma: "Probe Holding", mails: ["mia@muster-logistik.invalid"], dossiers: [{ register: register(), kontakt: { mx: "mx" } }] }), ["bestaetigt", "mail_register", "muster-logistik.invalid"], "Mail-Domain heißt wie die Firma, die sie laut Register vertritt");
const rolle = (x = {}, ki = {}) => [{ ki: { personRolle: { text: "Mia Beispielfrau ist Geschäftsführerin", url: "https://www.muster-logistik.invalid/team", zitat: null, ...x }, ...ki } }];
gleich(beste({ dossiers: rolle() }), ["bestaetigt", "ki_rolle", "muster-logistik.invalid"], "Lead-Check hat ihre Rolle dort nachgelesen");
gleich(beste({ dossiers: rolle({ text: "Ein anderer Mensch leitet die Firma" }) }), null, "der Nachname fehlt im Beleg: kein Treffer");
gleich(beste({ dossiers: rolle({}, { hinweisArt: "nicht_eindeutig" }) }), null, "gleichnamige Firmen („nicht eindeutig“): kein KI-Fund zählt");
gleich(beste({ mails: ["mia@muster-logistik.invalid"] }), ["wahrscheinlich", "mail_name", "muster-logistik.invalid"], "Mail-Domain passt zum Firmennamen");
gleich(beste({ dossiers: [{ ki: { kurz: { url: "https://muster-logistik.invalid/ueber" } } }] }), ["wahrscheinlich", "ki_name", "muster-logistik.invalid"], "Websuche mit gleichem Namen: wahrscheinlich");
gleich(beste({ firma: "Logis GmbH", dossiers: [{ ki: { kurz: { url: "https://superlogisshop.invalid" } } }] }), null, "Name nur mitten im Wort: fremder Laden, kein Treffer");
gleich(beste({ firma: "", mails: ["post@beispielfrau.invalid"] }), ["wahrscheinlich", "mail_person", "beispielfrau.invalid"], "Mail-Domain passt zum Personennamen");
gleich(beste({ mails: ["mia@probe-fremd.invalid"], dossiers: [{ kontakt: { mx: "keine" } }] }), ["unbekannt", "mail_fremd", "probe-fremd.invalid"], "die Domain nimmt keine Post an: nur eine Spur");
gleich([beste({ mails: ["mia@gmail.com"] }), beste({ mails: ["mia@yopmail.com"] }), beste({ mails: ["mia@t-online.de"] }), beste({ mails: ["kaputt"] })], [null, null, null, null], "Freemail, Wegwerf-Adresse, Anbieter-Adresse, Unsinn: keine Website");
gleich(["https://www.northdata.de/x", "https://linkedin.com/in/x", "https://bit.ly/x", "https://www.fiaon.com/business", "https://handelsregister-probe.de", "https://www.google.com/maps", "https://calendly.com/x"].map((u) => beste({ karte: u })), Array(7).fill(null), "Verzeichnis, soziales Netzwerk, Kurzlink, FIAON, Register, Google, Kalender-Dienst: nie die Website");
gleich(beste({ firma: "Krämer Probe GmbH", mails: ["mia@kraemer-probe.invalid"] }), ["wahrscheinlich", "mail_name", "kraemer-probe.invalid"], "Umlaut im Namen, „ae“ in der Domain");
gleich(beste({ firma: "Haus der Probe GmbH", mails: ["mia@hausderprobe.invalid"] }), ["wahrscheinlich", "mail_name", "hausderprobe.invalid"], "Füllwort „der“ im Namen und in der Domain");
{
  const k = W.websiteKandidaten(web({ firma: "Müller Probe GmbH", karte: null, dossiers: [{ register: { status: "eindeutig", name: "Müller Probe GmbH", vertreterPasst: true, website: "https://www.müller-probe.invalid" } }] }))[0];
  gleich([k?.stufe, k?.host, k?.url], ["bestaetigt", "müller-probe.invalid", "https://www.xn--mller-probe-thb.invalid"], "Umlaut-Domain: lesbar in der Anzeige, technisch im Link, Name passt");
  gleich([W.hostLesbar("xn--mnchen-3ya.invalid"), W.hostLesbar("xn--bcher-kva.invalid"), W.hostLesbar("xn--strae-oqa.invalid"), W.hostLesbar("xn--e1afmkfd.invalid"), W.hostLesbar("xn--.invalid"), W.hostLesbar("xn--a-!.invalid")], ["münchen.invalid", "bücher.invalid", "straße.invalid", "xn--e1afmkfd.invalid", "xn--.invalid", "xn--a-!.invalid"], "Punycode zurück in Umlaute; kyrillische und kaputte Hosts bleiben technisch");
}
gleich(W.websiteKandidaten(web({ dossiers: [{ impressum: { status: "gelesen", url: "http://www.muster-logistik.invalid/a?b=c", nenntPerson: true } }], mails: ["mia@muster-logistik.invalid"] })), [{ url: "http://www.muster-logistik.invalid", host: "muster-logistik.invalid", stufe: "bestaetigt", art: "impressum", grund: "Impressum nennt die Person" }], "je Host einmal; Schema und „www.“ der gelesenen Seite bleiben, Pfad und Parameter fallen weg");
gleich(beste({ status: "ungueltig", karte: "muster-logistik.invalid", mails: ["mia@muster-logistik.invalid"] }), null, "falsche Nummer: keine Website, nur die Suche");
gleich(beste({ mails: ["mia@muster-logistik.invalid"], ausgeschlossen: ["https://www.muster-logistik.invalid/"] }), null, "mit „falsch“ abgelehnt: kommt nicht wieder");
gleich(W.websiteKandidaten(web({ mails: ["mia@probe-fremd.invalid"], dossiers: [{ kontakt: { mx: "mx" }, impressum: { status: "gelesen", url: "https://muster-logistik.invalid", nenntFirma: true } }] })).map((k) => k.stufe), ["bestaetigt", "wahrscheinlich"], "mehrere Kandidaten: bestätigt vor wahrscheinlich");
gleich(W.websiteKandidaten({ firma: null, name: null, mails: [null], eigeneWorte: null, dossiers: [{}, { register: null, impressum: null, kontakt: null, ki: null }] }), [], "leere und lückenhafte Mappen werfen nicht");

console.log("\n── G2 Von Hand eingetragen, Suche");
gleich(["muster.invalid", " https://www.muster.invalid/kontakt?x=1 ", "http://muster.invalid", "MUSTER.invalid.", "muster.invalid:8443/x", "müller-probe.invalid"].map(W.websiteSauber), ["https://muster.invalid", "https://www.muster.invalid", "http://muster.invalid", "https://muster.invalid", "https://muster.invalid", "https://xn--mller-probe-thb.invalid"], "gültige Eingaben: Schema und Host, sonst nichts");
gleich(["javascript:alert(1)", "javascript://muster.invalid/%0aalert(1)", "data:text/html,x", "ftp://muster.invalid", "https://192.168.0.1", "http://[::1]/", "0x7f.1", "https://mia:geheim@muster.invalid", "https://muster.invalid@andere.invalid", "mia@muster.invalid", "localhost", "drucker.local", "metadata.internal", "muster", "", null, undefined, "nur Text mit Leerzeichen", "//muster", "https://"].map(W.websiteSauber), Array(20).fill(null), "javascript:, data:, ftp:, IP-Adressen, Zugangsdaten, Mailadresse, interne Namen, Unsinn: null");
gleich(["https://www.instagram.com/probe", "gmx.de", "bit.ly/x", "fiaon.com", "northdata.de/x"].map(W.websiteSauber), Array(5).fill(null), "soziales Netzwerk, Freemail, Kurzlink, FIAON, Verzeichnis: von Hand auch nicht");
gleich(["linkedin.com", "bit.ly", "fiaon.com", "northdata.de", "muster.jimdosite.com"].map(W.hostArt), ["sozial", "kurz", "eigen", "verzeichnis", "ok"], "hostArt sagt, warum — Baukasten-Adressen sind echte Seiten");
const suche = (x: Partial<Parameters<typeof W.suchLinks>[0]>) => { const s = W.suchLinks({ firma: null, name: null, ort: null, land: null, tel: null, ...x }); const q = (u: string | null) => (u ? new URL(u).searchParams.get("q") : null); return [s.worauf, q(s.google), q(s.linkedin)]; };
gleich(suche({ firma: "Muster „Logistik“ GmbH", name: "Mia Beispielfrau", ort: "Probestadt", land: "Deutschland" }), ["firma", "\"Muster Logistik GmbH\" Mia Beispielfrau Probestadt", "site:linkedin.com Mia Beispielfrau Muster Logistik GmbH"], "mit Firma, Name und Ort");
gleich(suche({ firma: "Selbstständig", name: "Mia Beispielfrau", land: "Deutschland" }), ["name", "\"Mia Beispielfrau\" Unternehmer Deutschland", "site:linkedin.com Mia Beispielfrau"], "Füllwort statt Firma: Suche nach dem Namen");
gleich(suche({ name: "Élodie Probe" })[0], "name", "Name mit Akzent am Anfang");
gleich(suche({ firma: "-", name: "+49 000 0000000", tel: "+490000000000" }), ["nummer", "\"+490000000000\"", null], "weder Firma noch Name: nur die Nummer");
gleich(suche({}), ["nichts", null, null], "nichts bekannt: kein Link");
ok(W.suchLinks({ firma: "Muster & Söhne <b> GmbH", name: null, ort: null, land: null, tel: null }).google?.startsWith("https://www.google.com/search?q=%22Muster%20%26%20S%C3%B6hne%20%3Cb%3E"), "Sonderzeichen sind im Link verpackt");

// ── H ───────────────────────────────────────────────────────────────────────
console.log("\n── H  Quelltext");
for (const p of ["shared/fiaon-global-dialer.ts", "shared/fiaon-lead-website.ts"]) {
  const q = datei(p);
  ok(!/\bfetch\(|sqlPool|process\.env|from "(?:\.\.|node:|@\/|@shared)/.test(q), `${p}: rein (kein Netz, keine Datenbank, keine Umgebung)`);
  ok(!/new Date\(\)|Date\.now\(/.test(q), `${p}: keine eigene Uhr`);
  ok(!/toLocale(?:Date|Time)?String/.test(q) && !/Number\([^)]*\.format\(/.test(q), `${p}: Berliner Zeit nur über formatToParts`);
}
gleich(D.DIALER_VERSUCHE_RUHT, S.LEAD_VERSUCHE_HOECHSTENS, "„ruht“ ab derselben Zahl wie in der Vertriebs-Ansicht");
gleich(B.KARTE_NUR_NOTIZ.map((s) => plan({ status: s }, "nicht_erreicht")[1]), B.KARTE_NUR_NOTIZ.map(() => null), "Karten nur mit Notiz: dieselbe Liste wie im Back Office");
{
  const q = datei("server/routes/fiaon-firmen.ts");
  const tage = (e: string) => Number(new RegExp(`ergebnis === "${e}" \\? "\\+(\\d)"`).exec(q)?.[1] ?? NaN);
  gleich((["nicht_erreicht", "mailbox", "erreicht_interesse"] as const).map((e) => plan({}, e)[1]), [tage("nicht_erreicht"), tage("mailbox"), tage("erreicht_interesse")], "die Tage auf der Seite sind die Tage, die firmaAnrufSpeichern setzt");
}
ok(D.DIALER_GRUPPEN.every((g) => g.satz.length <= 60), "jeder Gruppen-Satz höchstens 60 Zeichen");

console.log(`\n${gut} ok, ${rot.length} rot`);
if (rot.length) { for (const t of rot) console.log(`  ROT ${t}`); process.exit(1); }
