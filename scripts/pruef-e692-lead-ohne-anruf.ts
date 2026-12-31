// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-692 (31.12.2026), Teil 1: LEADS NUR NOCH ÜBER E-MAIL UND WHATSAPP — die Regeln und Sätze
//
// Justin 31.12.2026: „alle auf zuerst Prüfung DANN Call oder Meeting (nur wenn der Klient WIRKLICH Hilfe benötigt)“.
// Ohne Datenbank, ohne Netz, ohne Schlüssel. Je Regel (1 bis 10) ein grüner Fall und die Gegenprobe; wo es wenige Möglichkeiten gibt, alle.
// Den ganzen Weg mit Datenbank prüft scripts/pruef-e692-lead-ohne-anruf-db.ts. Alle Menschen und Firmen sind erfunden.
//   CRONS=aus DATABASE_URL=postgres://x:x@127.0.0.1:1/x node_modules/.bin/tsx scripts/pruef-e692-lead-ohne-anruf.ts
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import type { AufraeumLage, EingangsLage, NetzLage, PruefungsLage } from "../shared/fiaon-lead-ohne-anruf";
import type { DialerLage } from "../shared/fiaon-global-dialer";
import type { LeadLage } from "../shared/fiaon-global-start";

globalThis.fetch = (async () => { throw new Error("Prüfstand: kein Netz"); }) as typeof fetch;
let gut = 0, rot = 0;
const ok = (b: unknown, t: string, fund?: unknown) => { if (b) gut++; else rot++; console.log(`${b ? "✓" : "✗ ROT"} ${t}${b || fund === undefined ? "" : ` → ${JSON.stringify(fund).slice(0, 500)}`}`); };
const gleich = (ist: unknown, soll: unknown, t: string) => ok(JSON.stringify(ist) === JSON.stringify(soll), t, { ist, soll });
const abschnitt = (t: string) => console.log(`\n── ${t} ──`);
const datei = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
/** Jede Verbindung aus den Möglichkeiten, z. B. { a: [true, false], b: [1, 2] } → vier Lagen. */
const alle = <T extends object>(m: { [K in keyof T]: readonly T[K][] }): T[] =>
  (Object.keys(m) as (keyof T)[]).reduce<any[]>((liste, k) => liste.flatMap((x) => m[k].map((w) => ({ ...x, [k]: w }))), [{}]);
const JN = [true, false] as const;

const O = await import("../shared/fiaon-lead-ohne-anruf"), T = await import("../shared/fiaon-global-lead-texte"), SP = await import("../shared/fiaon-lead-selbst-pruefung");
const TR = await import("../server/lib/fiaon-lead-takt-regeln"), D = await import("../shared/fiaon-global-dialer"), S = await import("../shared/fiaon-global-start");
const { LEAD_TAKT_SCHLUESSEL, LEAD_TAKT_VORGABE } = await import("../shared/fiaon-lead-takt"), { ERINNERUNG_VORGABE } = await import("../shared/fiaon-pruef-erinnerung");
const { standAusZeile } = await import("../shared/fiaon-firmen-trennen"), { anrufTextBauen } = await import("../server/lib/fiaon-lead-dossier");

const eingang = (x: Partial<EingangsLage> = {}): EingangsLage => ({ anrufNeuAn: false, empfehlung: false, wunschzeit: false, kanal: "meta", pruefungLaeuft: false, seite: { ja: true }, dach: true, maraAn: true, ...x });
const EINGAENGE = alle<EingangsLage>({ anrufNeuAn: JN, empfehlung: JN, wunschzeit: JN, kanal: ["meta", "whatsapp", "website"], pruefungLaeuft: JN, seite: [{ ja: true }, { ja: false, grund: "Land unbekannt" }], dach: JN, maraAn: JN });

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("Regel 1: Verspricht eine Nachricht einen Anruf, gibt es eine Aufgabe. Verspricht sie keinen, gibt es keine");
const jetzt = new Date("2027-01-04T09:00:00Z"); // Montag, 10:00 in Berlin
const VERSPRICHT = /ruft Sie|rufen (?:wir )?Sie|angerufen werden|will (?:give you a quick call|call you)/i;
{
  const willkommen = (x: Record<string, unknown> = {}) => T.leadMailKlartext(T.willkommenText({
    sprache: "de", name: "Lea Muster", kanal: "meta", antworten: [], mitNachricht: false, oesterreich: false, land: "DE", bestandskunde: false, eingangAm: jetzt, jetzt,
    link: { url: "https://fiaon.com/g/ABCDEFGHJK", anzeige: "fiaon.com/g/ABCDEFGHJK" }, ruf: { kollege: "Mia Muster", weiblich: true, art: "heute" }, ...x,
  } as any));
  const pruefMail = SP.selbstPruefMail({ jetzt, anredeName: "Lea Muster", vorhabenSatz: "", fund: { firma: null, ort: null, satz: null }, link: "https://fiaon.com/x", reserviertBisText: "Montag, 18. Januar", terminLink: null, ansprechperson: null }).text;
  ok(!VERSPRICHT.test(pruefMail) && O.eingangsWeg(eingang()).weg === "pruefung", "Prüf-Mail: kein Anruf versprochen, keine Aufgabe");
  ok(/Antworten Sie einfach auf diese Mail, dann helfen wir Ihnen/.test(pruefMail), "… sie sagt, wie er Hilfe bekommt: antworten (jede Antwort wird eine Aufgabe)");
  ok(!VERSPRICHT.test(willkommen({ pruefLink: "https://fiaon.com/p/ABCDEFGHJK" })), "Willkommens-Mail mit Prüfungs-Link: kein Anruf versprochen");
  ok(VERSPRICHT.test(willkommen()) && O.eingangsWeg(eingang({ seite: { ja: false, grund: "Land unbekannt" } })).weg === "anruf", "Gegenprobe: Willkommens-Mail ohne Prüfungs-Link kündigt den Anruf an, es gibt eine Aufgabe");
  ok(VERSPRICHT.test(willkommen({ sprache: "en" })) && VERSPRICHT.test(willkommen({ pruefLink: "https://fiaon.com/p/ABCDEFGHJK", wunschzeit: "Donnerstag 10 Uhr", kanal: "website" })), "Gegenprobe: Englisch und Wunschzeit kündigen ihn auch an");
  ok(/versprichtAnruf: !!lage\.wunschzeit \|\| !pruefWegLink\(lage, link\)/.test(datei("server/lib/fiaon-global-lead-post.ts")), "geht doch die Willkommens-Mail hinaus, entscheidet derselbe Prüfungs-Link über die Aufgabe");
}

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("Regel 2: Neuer Lead, der in die Prüfung geht: keine Aufgabe, im Verlauf steht warum");
gleich(O.eingangsWeg(eingang()), { weg: "pruefung", art: "mail", grund: "Die Prüfung kommt per E-Mail" }, "Meta-Lead, der seine Seite bekommt");
gleich([O.eingangsWeg(eingang({ kanal: "whatsapp" })), O.eingangsWeg(eingang({ pruefungLaeuft: true, seite: { ja: false, grund: "x" } }))].map((w: any) => w.art), ["whatsapp", "laeuft"], "auch auf WhatsApp und bei einer Prüfung, die schon läuft");
ok(EINGAENGE.length === 384 && EINGAENGE.every((l) => (O.eingangsWeg(l).weg === "pruefung") === (!l.anrufNeuAn && !l.empfehlung && !l.wunschzeit && l.kanal !== "website" && (l.pruefungLaeuft || (l.kanal === "whatsapp" ? l.dach && l.maraAn : l.seite.ja)))), `alle ${EINGAENGE.length} Eingangs-Lagen: ohne Aufgabe genau dann, wenn die Prüfung ihn wirklich führt`);
ok(EINGAENGE.every((l) => O.eingangsWeg(l).grund.length > 10), "jeder Weg nennt seinen Grund");
for (const art of ["mail", "whatsapp", "laeuft"] as const) {
  const satz = O.OHNE_ANRUF_VERLAUF[art];
  ok(/Du musst nicht anrufen\. Möchte er Hilfe, bekommst du eine Aufgabe\.$/.test(satz) && O.istRuhigeZeile(satz), `Verlauf (${art}): „${satz}“`);
}
gleich(standAusZeile({ art: "global", ergebnis: "anfrage", notiz: O.OHNE_ANRUF_VERLAUF.mail, am: jetzt }), { status: "in_arbeit", wiedervorlage: null }, "werden Karten getrennt, bekommt er daraus keine Wiedervorlage");
gleich(standAusZeile({ art: "global", ergebnis: "anfrage", notiz: "Bittet um einen Anruf (Meta-Sofortformular).", am: jetzt }), { status: "wiedervorlage", wiedervorlage: "2027-01-04" }, "Gegenprobe: „Bittet um einen Anruf“ bekommt sie weiter");
{
  const d = { eingangAm: jetzt, jetzt, name: "Mia Muster", auftrag: null, anruf: null } as any;
  ok(/^Kein Anruf nötig\. Der Lead bekommt zuerst seine Prüfung/.test(anrufTextBauen({ ...d, ohneAnruf: true }).text) && !/Kein Anruf nötig/.test(anrufTextBauen({ ...d, auftrag: { status: "offen", faellig: "2027-01-04", ergebnis: null } }).text), "Lead-Dossier: „Kein Anruf nötig“ nur ohne Auftrag");
}

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("Regel 3: Möchte der Lead Hilfe, gibt es eine Aufgabe");
gleich([{ wunschzeit: true }, { empfehlung: true }, { kanal: "website" as const }].map((x) => O.eingangsWeg(eingang({ ...x, pruefungLaeuft: true })).weg), ["anruf", "anruf", "anruf"], "Wunschzeit, Empfehlung eines Partners und Website: Aufgabe, auch wenn schon eine Prüfung läuft");
const ms = (iso: string) => new Date(iso).getTime();
{
  const bitte = { bitteAm: "2027-01-04T08:00:00Z", bitte: "Bittet über seinen Link um einen Rückruf (Wunschzeit: abends) — bitte anrufen", wegAm: null, weg: null }, wa = { bitteAm: null, bitte: null, wegAm: "2027-01-04T08:30:00Z", weg: "Wunsch: Telefon" };
  gleich(O.rufWunschOffen(bitte, ms("2027-01-03T08:00:00Z")), { am: "2027-01-04T08:00:00.000Z", zeit: "abends" }, "er bittet über seinen Link um einen Anruf: offen, mit seiner Wunschzeit");
  gleich(O.rufWunschOffen(wa, 0)?.am, "2027-01-04T08:30:00.000Z", "er wählt auf WhatsApp „telefonieren“: offen");
  gleich([O.rufWunschOffen(bitte, ms("2027-01-04T09:00:00Z")), O.rufWunschOffen({ ...wa, weg: "Wunsch: WhatsApp" }, 0), O.rufWunschOffen({ bitteAm: null, bitte: null, wegAm: null, weg: null }, 0)], [null, null, null], "Gegenprobe: schon angerufen, danach WhatsApp gewählt oder nie gebeten");
}

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("Regel 4: Wer nicht in die Prüfung kann, behält seine Aufgabe");
{
  // Dieselbe Regel, nach der die Prüfungsseite entsteht (selbstPruefungEignung) — kein zweiter Maßstab.
  const ANTW = [{ schluessel: "vorhaben", frage: "Was planen Sie?", antwort: "Weg zum Kapital", code: "vorhaben_1" }, { schluessel: "kapitalrahmen_ziel", frage: "Welchen Kapitalrahmen möchten Sie erreichen?", antwort: "100.000 $ – 250.000 $", code: "kapitalrahmen_ziel_2" }, { schluessel: "wann_starten", frage: "Wann möchten Sie starten?", antwort: "Sofort", code: "wann_starten_1" } ];
  const lead = (x: Record<string, unknown> = {}) => SP.selbstPruefungEignung({ kanal: "meta", sprache: "de", land: "DE", name: "Lea Muster", email: "lea@example.com", istTest: false, antworten: ANTW, ...x } as any);
  const weg = (x: Record<string, unknown> = {}) => { const e = lead(x); return O.eingangsWeg(eingang({ seite: e.ja ? { ja: true } : { ja: false, grund: e.grund } })); };
  for (const [was, x] of [["Englisch", { sprache: "en" }], ["unbekanntes Land", { land: null }], ["ungültige E-Mail", { email: "lea" }], ["kein voller Name", { name: "Lea" }], ["ohne Antworten im Formular", { antworten: [] }]] as const) {
    const e = lead(x), w = weg(x); ok(!e.ja && w.weg === "anruf" && w.grund === `Keine eigene Prüfungsseite möglich: ${(e as any).grund}`, `${was} → Aufgabe („${w.grund}“)`);
  }
  gleich([lead().ja, weg().weg, weg({ land: "AT" }).weg, weg({ land: "CH" }).weg], [true, "pruefung", "pruefung", "pruefung"], "Gegenprobe: deutscher Lead aus DE, AT oder CH mit vollem Namen → Prüfung, keine Aufgabe");
  gleich([O.eingangsWeg(eingang({ kanal: "whatsapp", dach: false })).weg, O.eingangsWeg(eingang({ kanal: "whatsapp", maraAn: false })).weg], ["anruf", "anruf"], "WhatsApp aus einem anderen Land oder Mara ist aus → Aufgabe");
  gleich(O.eingangsWeg(eingang({ kanal: "whatsapp" })).weg, "pruefung", "Gegenprobe: WhatsApp aus DE, AT oder CH, Mara antwortet → keine Aufgabe");
  const motor = datei("server/lib/fiaon-lead-ohne-anruf.ts"); ok(/weg: "anruf"/.test(motor.slice(motor.indexOf("export async function eingangsWegLesen"))), "Störung oder Zeitüberschreitung beim Lesen → im Zweifel mit Aufgabe");
}

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("Regel 5: Das Sicherheitsnetz, kein Lead geht verloren");
const netz = (x: Partial<NetzLage> = {}): NetzLage => ({ ausgenommen: null, aufgabe: false, gespraech: false, mailRaus: false, mailZurueck: false, whatsapp: false, seiteBekannt: false, ...x });
gleich([O.netzUrteil(netz()), O.netzUrteil(netz({ mailRaus: true, mailZurueck: true }))], [{ greift: true, art: "ohne_weg" }, { greift: true, art: "unzustellbar" }], "gar nichts bekommen, oder die Mail kam zurück und es gibt kein WhatsApp → Aufgabe");
{
  const lagen = alle<NetzLage>({ ausgenommen: [null, "Test-Anfrage"], aufgabe: JN, gespraech: JN, mailRaus: JN, mailZurueck: JN, whatsapp: JN, seiteBekannt: JN, seiteOhnePlan: JN });
  ok(lagen.every((l) => O.netzUrteil(l).greift === (!l.ausgenommen && !l.aufgabe && !l.gespraech && !l.whatsapp && (l.mailZurueck || (!l.mailRaus && (!l.seiteBekannt || !!l.seiteOhnePlan))))), `alle ${lagen.length} Lagen: nie doppelt, nie bei Gespräch, WhatsApp oder angekommener Mail`);
  ok(lagen.every((l) => { const u = O.netzUrteil(l); return u.greift || u.grund.length > 5; }), "greift es nicht, steht dabei warum");
}
{
  const satz = O.netzGrundSatz({ art: "ohne_weg", stunden: LEAD_TAKT_VORGABE.netzStunden, vermerkt: "Tagesgrenze erreicht. " });
  ok(satz === `Seit ${LEAD_TAKT_VORGABE.netzStunden} Stunden hat er weder seine Prüfung noch eine E-Mail oder WhatsApp von uns bekommen (Tagesgrenze erreicht).` && (satz.match(/[.!?](\s|$)/g) ?? []).length === 1, `ein Satz mit dem Grund: „${satz}“`);
  ok(/unzustellbar zurück/.test(O.netzGrundSatz({ art: "unzustellbar", stunden: 5, vermerkt: null })) && O.netzTitel("Muster GmbH") === "FIAON Global: Muster GmbH: Kontaktweg klären, bitte anrufen", "Titel und Satz bei einer Mail, die zurückkam");
  // E-695: Er hat seine Seite selbst geöffnet (sofort auf „Prüfung starten“), und niemand schreibt ihm.
  gleich([O.netzUrteil(netz({ seiteBekannt: true })).greift, O.netzUrteil(netz({ seiteBekannt: true, seiteOhnePlan: true }))], [false, { greift: true, art: "ohne_erinnerung" }], "er kennt seine Seite, aber es läuft keine Erinnerung dazu → Aufgabe");
  const os = O.netzGrundSatz({ art: "ohne_erinnerung", stunden: 3, vermerkt: null });
  ok(os === "Er hat seine Prüfung selbst geöffnet, bekommt aber seit 3 Stunden keine Nachricht von uns." && /ob er bei seiner Prüfung Hilfe braucht/.test(O.netzBitte("ohne_erinnerung")) && /richtige E-Mail-Adresse/.test(O.netzBitte("unzustellbar")) && O.netzBitte("ohne_weg") === O.netzBitte("unzustellbar"), `Satz und Bitte passen zur Lage: „${os}“`);
  gleich(["2027-01-04T09:00:00Z", "2027-01-04T18:30:00Z", "2027-01-02T10:00:00Z", "2027-01-01T10:00:00Z"].map((d) => TR.imDienst(new Date(d))), [true, false, false, false], "nur in der Dienstzeit: nicht abends, am Samstag oder an Neujahr");
}

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("E-695: Wer sofort startet, bekommt die Prüf-Mail, und am selben Tag nicht gleich noch eine");
{
  const { erinnerungWahl } = await import("../shared/fiaon-pruef-erinnerung");
  // Eingang 09:00, ausgefüllt bis 09:15, die Prüf-Mail geht um 09:21 hinaus (Berliner Zeit).
  const lage = (jetzt: string, zuletztDa: string, gesendet: { art: string; tag: string }[] = [], start: string | null = "2027-01-11T09:21:00+01:00") => erinnerungWahl({
    jetzt: new Date(jetzt), startTag: "2027-01-11", stunde: 9, gesendet, gueltigBis: "2027-02-08", verlaengert: false, schritt: "vertrag" as any, zuletztDa: new Date(zuletztDa), start: start ? new Date(start) : null,
  });
  const vorher = "2027-01-11T09:15:00+01:00", nachher = "2027-01-11T11:00:00+01:00";
  gleich([lage("2027-01-11T10:30:00+01:00", vorher), lage("2027-01-11T19:00:00+01:00", vorher)], [{ warten: "die Prüf-Mail ist von heute" }, { warten: "die Prüf-Mail ist von heute" }], "zuletzt vor der Prüf-Mail da: Heute kommt keine zweite Mail");
  gleich(lage("2027-01-12T08:05:00+01:00", vorher), { art: "begonnen" }, "am nächsten Morgen: „Weiter, wo Sie aufgehört haben“");
  gleich([lage("2027-01-11T11:30:00+01:00", nachher), lage("2027-01-11T12:30:00+01:00", nachher)], [{ warten: "ist gerade auf der Seite" }, { art: "begonnen" }], "Gegenprobe: Hat er nach der Prüf-Mail weitergemacht und bricht ab, kommt die Mail nach einer Stunde wie bisher");
  gleich(lage("2027-01-11T10:30:00+01:00", vorher, [], null), { art: "begonnen" }, "Gegenprobe: Ohne die Uhrzeit der Prüf-Mail bleibt alles wie bisher");
}

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("Läuft die Prüfung noch? Eine Regel für Absage, Reihe, Startseite und Aufräumen");
const WIEDER = ERINNERUNG_VORGABE.wiederHoechstens, HEUTE = "2027-01-04";
const seite = (x: Partial<PruefungsLage> = {}): PruefungsLage => ({ status: "offen", gueltigBis: "2027-01-18", plan: { gestoppt: false, verlaengert: false }, unterwegs: false, ...x });
const laeuft = (x: Partial<PruefungsLage> = {}, heute = HEUTE) => O.pruefungLaeuftBis(seite(x), heute, WIEDER);
gleich(laeuft(), { laeuft: true, bis: "2027-01-18" }, "Seite offen, Plan läuft: ja, bis zum letzten Tag der Reservierung");
gleich(laeuft({ gueltigBis: HEUTE }).laeuft, true, "auch am letzten Tag noch");
gleich([{ plan: { gestoppt: true, verlaengert: false } }, { status: "eingereicht" }, { status: "angenommen" }, { status: "zurueckgezogen" }, { plan: null }, { gueltigBis: null }].map((x) => laeuft(x).laeuft), [false, false, false, false, false, false], "Gegenprobe: gestoppt, eingereicht, angenommen, zurückgezogen, ohne Plan, ohne Tag");
gleich(laeuft({ plan: null, unterwegs: true }).laeuft, true, "die Prüf-Mail ist gerade erst hinaus: läuft schon");
{
  const vorbei = { status: "abgelaufen", gueltigBis: "2027-01-02" };
  gleich([laeuft(vorbei), laeuft({ ...vorbei, plan: { gestoppt: false, verlaengert: true } }), laeuft(vorbei, S.startTagPlus("2027-01-02", WIEDER)).laeuft, laeuft(vorbei, S.startTagPlus("2027-01-02", WIEDER + 1)).laeuft], [{ laeuft: true, bis: null }, { laeuft: false, bis: null }, true, false], "nach dem Ende: Der Plan öffnet die Seite noch einmal, danach ist Schluss");
}

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("Regel 6: Gespräch abgesagt, die Prüfung läuft: nur ein Vermerk");
{
  const satz = O.absageSatz("2027-01-18");
  gleich([satz, O.absageSatz(null)], ["Prüfung läuft weiter: E-Mail und WhatsApp bis 18.01. Du musst nicht neu vereinbaren.", "Prüfung läuft weiter: E-Mail und WhatsApp. Du musst nicht neu vereinbaren."], "der Satz im Verlauf, mit und ohne Tag");
  gleich(standAusZeile({ art: "global", ergebnis: "termin_abgesagt", notiz: satz, am: jetzt }), { status: "in_arbeit", wiedervorlage: null }, "die Karte bekommt keine Wiedervorlage");
  gleich(standAusZeile({ art: "global", ergebnis: "termin_abgesagt", notiz: "Gespräch abgesagt, bitte neu vereinbaren.", am: jetzt }), { status: "wiedervorlage", wiedervorlage: "2027-01-04" }, "Gegenprobe: ohne laufende Prüfung bleibt sie Wiedervorlage");
}

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("Regel 7: Anrufseite und Startseite zeigen dieselbe ruhige Gruppe");
const dialer = (x: Partial<DialerLage> = {}, tag = HEUTE) => D.dialerEinordnen({
  gesperrt: false, schriftlichAbgesagt: false, status: "in_arbeit", hatAuftrag: false, auftragZahlungOffen: false, angebote: [], anrufe: 0, jeErreicht: false, jeInteresse: false, letzterAnruf: null, letztesKeinInteresseAm: null,
  gespraechGefuehrt: false, hatProtokoll: false, termin: null, rueckrufUm: null, rueckrufTag: null, wiedervorlage: null, nachrichtOffen: null, selbstVorgemerkt: false, wunschweg: null, eingangAm: "2027-01-03T10:00:00Z", ...x,
}, new Date(`${tag}T09:00:00Z`), tag);
const start = (x: Partial<LeadLage> = {}, tag = HEUTE) => S.leadEinordnen({
  firmaId: 1, status: "in_arbeit", anrufe: 0, erreicht: false, letzterAnruf: null, wiedervorlage: null, rueckrufUm: null, nachricht: null, reaktionAm: null, termin: null, hatAngebot: false, hatAuftrag: false, wunsch: null, abgesagt: false, selbst: false, eingangAm: "2027-01-03T10:00:00Z", ...x,
}, new Date(`${tag}T09:00:00Z`), tag);
{
  const p = { bis: "2027-01-18", vorbereitung: false, hilfe: false }, d = dialer({ pruefung: p }), s = start({ pruefung: p });
  gleich([d.gruppe, d.dran, d.stand, s.block, s.grund], ["pruefung", false, "Prüfung läuft: E-Mail und WhatsApp bis 18.01.", "pruefung", "Prüfung läuft: E-Mail und WhatsApp bis 18.01."], "läuft seine Prüfung: ruhig, mit demselben Satz auf beiden Seiten");
  gleich([dialer().gruppe, dialer().dran, start().block], ["neu", true, "neu"], "Gegenprobe: ohne Prüfung steht er wie bisher zum Anrufen");
  const wunsch = { am: "2027-01-04T08:00:00Z", zeit: null };
  gleich([[dialer({ pruefung: p, rufWunsch: wunsch }), start({ pruefung: p, rufWunsch: wunsch })], [dialer({ pruefung: p, rueckrufUm: "2027-01-04T09:00:00Z" }), start({ pruefung: p, rueckrufUm: "2027-01-04T09:00:00Z" })]].map(([a, b]: any) => [a.gruppe, a.dran, b.block]), [["rueckruf", true, "rueckruf"], ["rueckruf", true, "rueckruf"]], "Anruf-Wunsch und zugesagter Rückruf gehen vor");
  gleich([dialer({ pruefung: p, nachrichtOffen: { am: "2027-01-04T08:00:00Z", kanal: "whatsapp", text: "Hilfe" } }).gruppe, start({ pruefung: p, nachricht: { am: "2027-01-04T08:00:00Z", kanal: "whatsapp", text: "Hilfe" } }).block], ["rueckruf", "wartet"], "eine Nachricht ohne Antwort auch");
  gleich([dialer({ pruefung: { ...p, hilfe: true } }).gruppe, start({ pruefung: { ...p, hilfe: true } }).block], ["neu", "neu"], "wartet eine Aufgabe zu ihm, bleibt er in der Reihe");
  gleich(O.pruefungLaeuftSatz({ bis: null, vorbereitung: true }), "Prüfung wird gerade vorbereitet", "in den ersten Minuten: „wird gerade vorbereitet“");
}
{ // Vierzig Tage im Zeitraffer: ruhig genau so lange, wie der Plan läuft, dann wieder normal — auf beiden Seiten am selben Tag.
  const plan = seite({ gueltigBis: "2027-01-31" }); let falsch = 0, ruhigeTage = 0;
  for (let i = 0; i < 40; i++) {
    const tag = S.startTagPlus(HEUTE, i), r = O.pruefungLaeuftBis({ ...plan, status: tag > "2027-01-31" ? "abgelaufen" : "offen" }, tag, WIEDER), p = r.laeuft ? { bis: r.bis, vorbereitung: false, hilfe: false } : null;
    if (r.laeuft) ruhigeTage++;
    if ((dialer({ pruefung: p }, tag).gruppe === "pruefung") !== r.laeuft || (start({ pruefung: p }, tag).block === "pruefung") !== r.laeuft || (!r.laeuft && !dialer({ pruefung: p }, tag).dran)) falsch++;
  }
  ok(falsch === 0 && ruhigeTage === 28 + WIEDER, `Zeitraffer über 40 Tage: ${ruhigeTage} Tage ruhig, danach steht er wieder zum Anrufen`, { falsch, ruhigeTage });
}

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("Regel 8: Die Übersicht um 18:30");
{
  const neu = (x: Record<string, unknown> = {}) => ({ pruefung: "laeuft", aufgabeOffen: false, aufgabeJe: false, termin: false, erledigt: false, ...x }) as any;
  gleich([[], [neu()], [neu(), neu(), neu({ pruefung: "vorbereitung" })]].map(O.neueLeadsSatz), ["Heute kein neuer Lead.", "1 neuer Lead, die Prüfung ist unterwegs.", "3 neue Leads, alle haben ihre Prüfung."], "keiner, einer, drei neue Leads");
  gleich(O.neueLeadsSatz([neu(), neu({ pruefung: "keine", aufgabeJe: true }), neu({ pruefung: "keine" })]), "3 neue Leads: 1 mit Prüfung, 1 mit Anruf oder Termin, 1 ohne Prüfung und ohne Aufgabe.", "Gegenprobe: Wer weder Prüfung noch Aufgabe hat, fällt auf");
  gleich([neu({ pruefung: "keine" }), neu(), neu({ pruefung: "keine", aufgabeJe: true }), neu({ pruefung: "keine", termin: true }), neu({ pruefung: "keine", erledigt: true })].map(O.leadOhneWeg), [true, false, false, false, false], "„ohne Weg“ nur ohne Prüfung, Aufgabe, Termin und Ergebnis");
  const lead = (x: Record<string, unknown> = {}) => ({ anfrageId: 1, anzeige: "Muster GmbH", stand: "neu", termin: null, anrufe: { n: 0, letzter: null }, mail: { status: "gesendet", am: jetzt }, temperatur: null, antwortenKurz: null, eingangAm: jetzt, eskaliert: null, pruefung: "laeuft", aufgabeOffen: false, aufgabeJe: false, ...x }) as any;
  gleich([lead(), lead({ aufgabeOffen: true, aufgabeJe: true }), lead({ pruefung: "keine", aufgabeOffen: true, aufgabeJe: true }), lead({ pruefung: "keine" }), lead({ pruefung: undefined })].map((l) => TR.leadOffen(l, jetzt)), [null, "anrufen", "anrufen", TR.OHNE_WEG_OFFEN, "anrufen"], "„wartet auf Anruf“ nur mit Aufgabe; ohne Prüfung und Aufgabe: Kontaktweg klären; ohne Angabe wie bis 31.12.2026");
}

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("Regel 9: Der Schalter");
gleich(LEAD_TAKT_SCHLUESSEL.anrufNeuAn, "lead_anruf_neu_an", "sein Name in den Einstellungen");
ok(EINGAENGE.filter((l) => l.anrufNeuAn).every((l) => O.eingangsWeg(l).weg === "anruf"), "AN: jeder neue Lead ist wieder eine Anruf-Aufgabe, in jeder Lage");
gleich(O.eingangsWeg(eingang({ anrufNeuAn: false })).weg, "pruefung", "Gegenprobe: AUS (Vorgabe) → zuerst die Prüfung");
{
  const motor = datei("client/src/components/admin/ChefLeadMotor.tsx"), route = datei("server/routes/fiaon-lead-motor.ts");
  ok(/schalter\("anruf", /.test(motor) && /Anruf-Aufgabe bei jedem neuen Lead/.test(motor) && /takt\/schalter/.test(route) && /anruf/.test(route.slice(route.indexOf("takt/schalter"), route.indexOf("takt/schalter") + 1200)), "bedienbar im Lead-Motor bei den anderen Takt-Schaltern");
}

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("Regel 10: Alte Anruf-Aufgaben aufräumen");
const alt = (x: Partial<AufraeumLage> = {}): AufraeumLage => ({ art: "anfrage", seite: { ref: "FIAON-IA-MUSTER1", status: "offen", laeuft: true, bis: "2027-01-18" }, rueckruf: null, rueckrufWunsch: null, gespraech: null, privat: false, ...x });
const stand = (status: string, laeuftNoch = false) => ({ ref: "FIAON-IA-MUSTER1", status, laeuft: laeuftNoch, bis: null });
{
  const u = O.aufraeumUrteil(alt()) as any;
  gleich(u.satz, `${O.AUFRAEUM_KOPF} Prüfung läuft: E-Mail und WhatsApp bis 18.01. (FIAON-IA-MUSTER1). Du musst nicht anrufen. Möchte der Lead Hilfe, bekommst du eine neue Aufgabe.`, "Prüfung läuft → schließt mit diesem Satz");
  gleich((O.aufraeumUrteil(alt({ art: "abbruch" })) as any).satz, `${O.AUFRAEUM_KOPF} Der Kunde wird jetzt per E-Mail und WhatsApp erinnert.`, "Prüfung unterbrochen (E-672) → der bestellte Satz");
  gleich(["eingereicht", "angenommen"].map((s) => O.aufraeumUrteil(alt({ seite: stand(s) })).schliessen), [true, true], "schon unterschrieben oder angenommen → schließt");
  gleich([alt({ rueckruf: "05.01. 16:00" }), alt({ rueckrufWunsch: "Er hat um einen Anruf gebeten" }), alt({ gespraech: "05.01. 15:00" }), alt({ seite: null }), alt({ privat: true }), alt({ seite: stand("offen") }), alt({ seite: stand("abgelaufen") })].map((l) => { const x = O.aufraeumUrteil(l); return [x.schliessen, x.grund]; }), [
    [false, "Rückruf zugesagt (05.01. 16:00)"], [false, "Er hat um einen Anruf gebeten"], [false, "Gespräch steht (05.01. 15:00)"], [false, "keine Prüfungsseite"], [false, "Privat-Weg oder Beschwerde"],
    [false, "E-Mail und WhatsApp zu FIAON-IA-MUSTER1 laufen nicht mehr (Stand: offen)"], [false, "E-Mail und WhatsApp zu FIAON-IA-MUSTER1 laufen nicht mehr (Stand: abgelaufen)"]], "Gegenprobe: Diese bleiben offen, jede mit Grund");
  const lagen = alle<AufraeumLage>({ art: ["anfrage", "rueckruf", "abbruch"], seite: [null, stand("offen", true), stand("offen"), stand("abgelaufen"), stand("eingereicht"), stand("angenommen"), stand("zurueckgezogen")], rueckruf: [null, "05.01."], rueckrufWunsch: [null, "Wunsch"], gespraech: [null, "05.01."], privat: JN });
  ok(lagen.every((l) => { const x = O.aufraeumUrteil(l), frei = !l.privat && !l.gespraech && !l.rueckruf && !l.rueckrufWunsch && !!l.seite; return x.schliessen === (frei && (l.seite!.laeuft || (l.art !== "abbruch" && ["eingereicht", "angenommen"].includes(l.seite!.status)))) && x.grund.length > 3 && (!x.schliessen || x.satz.startsWith(O.AUFRAEUM_KOPF)); }), `alle ${lagen.length} Lagen: nie bei einer Zusage, einem Wunsch, einem Gespräch oder ohne Prüfungsseite`);
  const voll = (x: Partial<DialerLage>): DialerLage => ({ gesperrt: false, schriftlichAbgesagt: false, status: "wiedervorlage", hatAuftrag: false, auftragZahlungOffen: false, angebote: [], anrufe: 0, jeErreicht: false, jeInteresse: false, letzterAnruf: null, letztesKeinInteresseAm: null, gespraechGefuehrt: false, hatProtokoll: false, termin: null, rueckrufUm: null, rueckrufTag: null, wiedervorlage: null, nachrichtOffen: null, selbstVorgemerkt: false, wunschweg: null, eingangAm: "2027-01-03T10:00:00Z", ...x });
  gleich([voll({ rueckrufUm: "2027-01-05T15:00:00Z" }), voll({ rueckrufTag: "2027-01-05" } as any), voll({ wiedervorlage: "2027-01-05" })].map((l) => D.dialerRueckruf(l)), [{ tag: "2027-01-05", uhr: "16:00" }, { tag: "2027-01-05", uhr: null }, null], "zugesagt ist, was die Anrufseite als Rückruf liest; eine bloße Wiedervorlage ist keine Zusage");
  const lib = datei("server/lib/fiaon-lead-anruf-aufraeumen.ts"), crons = datei("server/routes.ts") + datei("server/lib/fiaon-crons.ts") + datei("server/lib/fiaon-lead-takt.ts");
  ok(/trocken = opt\.trocken !== false/.test(lib) && !/leadAnrufAufraeumen/.test(crons), "ohne ausdrückliches „trocken: false“ wird nur gelesen, und kein Lauf startet es von selbst");
}

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("Texte: Was das Team liest, gibt es auch");
{
  const quellen = ["client/src/pages/agent/firmen.tsx", "client/src/pages/agent/start.tsx", "client/src/components/admin/ChefLeadMotor.tsx", "shared/fiaon-lead-ohne-anruf.ts", "shared/fiaon-global-start.ts", "shared/fiaon-global-dialer.ts", "server/lib/fiaon-global-termin.ts", "client/src/pages/agent/rundgaenge.ts"].map(datei).join("\n");
  const neu = (await import("../client/src/pages/agent/updates-data")).AGENT_UPDATES.find((u) => u.id === "2026-12-31-e692-zuerst-die-pruefung"), text = JSON.stringify(neu ?? {});
  ok((neu?.howto?.length ?? 0) > 0 && /„Prüfung läuft“/.test(text) && /„Jetzt dran“/.test(text), "die Neuigkeit fürs Team mit Klickweg ist da");
  for (const wort of ["Prüfung läuft", "Jetzt dran", "Kontaktweg klären, bitte anrufen", "Warten auf dich", "bittet um einen Anruf"]) ok(text.includes(`„${wort}“`) && quellen.includes(wort), `„${wort}“ steht so auch in der Plattform`);
  const saetze = [...Object.values(O.OHNE_ANRUF_VERLAUF), O.absageSatz("2027-01-18"), O.pruefungLaeuftSatz({ bis: null }), O.netzGrundSatz({ art: "unzustellbar", stunden: 3, vermerkt: null }), O.netzTitel("X"), O.AUFRAEUM_KOPF, text];
  const falsch = saetze.filter((s) => /bis zu |unverbindlich|garantier|Festpreis|Bank entscheidet/i.test(s) || /\b(?:Ihnen|Ihr|Ihre[mnrs]?)\b/.test(s) || /\d\s?(?:€|\$|US-\$|Euro|Dollar)/.test(s));
  ok(!falsch.length, "keine Preise, keine verbotenen Worte, das Team wird geduzt", falsch);
}

console.log(`\nE-692 (Regeln): ${gut} gut, ${rot} rot`);
process.exit(rot ? 1 : 0);
