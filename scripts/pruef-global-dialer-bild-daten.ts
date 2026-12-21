// ═══════════════════════════════════════════════════════════════════════════
// ATTRAPPEN E-611 — erfundene Leads für den Bild-Prüfstand der Seite „Leads anrufen“ (21.12.2026)
// Kein echter Mensch, keine echte Firma, keine echte Nummer: Namen und Nummern sind ausgedacht, Adressen enden auf .invalid.
// Die Antworten halten sich an den Vertrag (shared/fiaon-global-dialer.ts) — ändert sich dort ein Feld, bricht es hier.
// ═══════════════════════════════════════════════════════════════════════════
import {
  dialerEinordnen, dialerEinstieg, dialerGruppenZaehlen, dialerSortieren, type DialerAngebot, type DialerAnruf, type DialerEreignis, type DialerKi, type DialerLage, type DialerLead, type DialerListe, type DialerZeile,
} from "../shared/fiaon-global-dialer";

const TAG = 86_400_000;
const vor = (tage: number, stunden = 0): string => new Date(Date.now() - tage * TAG - stunden * 3_600_000).toISOString();
/** Berliner Kalendertag in n Tagen (über formatToParts). */
export function tagIn(n: number): string {
  const t: Record<string, string> = {};
  for (const p of new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(Date.now() + n * TAG))) t[p.type] = p.value;
  return `${t.year}-${t.month}-${t.day}`;
}
const kurz = (tag: string): string => `${tag.slice(8, 10)}.${tag.slice(5, 7)}.`;

/**
 * Gruppe, Satz, „dran“ und Rang rechnet die echte Regel (dialerEinordnen) aus der Lage — so stehen auf den Fotos dieselben Sätze wie später in
 * echt, in ihrer echten Länge. Hier steht nur, was über den erfundenen Lead bekannt ist.
 */
const LAGEN = new Map<string, DialerLage>();
const zeile = (t: Partial<DialerZeile> & Pick<DialerZeile, "key">, l: Partial<DialerLage> = {}): DialerZeile => {
  const eingangAm = t.eingangAm ?? vor(9);
  const lage: DialerLage = {
    gesperrt: false, schriftlichAbgesagt: false, status: t.key.startsWith("k") ? "wiedervorlage" : null, hatAuftrag: false, auftragZahlungOffen: false, angebote: [],
    anrufe: 0, jeErreicht: false, jeInteresse: false, letzterAnruf: null, letztesKeinInteresseAm: null, gespraechGefuehrt: false, hatProtokoll: false, termin: null,
    rueckrufUm: null, rueckrufTag: null, wiedervorlage: null, nachrichtOffen: null, selbstVorgemerkt: false, wunschweg: null, eingangAm, ...l,
  };
  LAGEN.set(t.key, lage);
  return {
    firmaId: t.key.startsWith("k") ? Number(t.key.slice(1)) : null, angebotId: t.key.startsWith("a") ? Number(t.key.slice(1)) : null, personId: null,
    firma: null, name: null, telefon: "+491701110001", waehlbar: "+491701110001", nummerGrund: null, land: "DE", ortszeit: null, nachts: false, englisch: false, temperatur: null,
    website: null, zustaendig: "Nora", ...t, eingangAm, versuche: lage.anrufe, letzterAnruf: lage.letzterAnruf, ...dialerEinordnen(lage, new Date(), tagIn(0)),
    // Wie auf dem Server: Ist es dort Nacht, ist der Lead gerade nicht dran.
    ...(t.nachts ? { dran: false, wiederAm: "Wieder dran heute ab 14:00 (dort 08:00)" } : {}),
  };
};
const angebot = (t: Partial<DialerAngebot> & Pick<DialerAngebot, "id" | "status">): DialerAngebot => ({
  ref: `PRUEF-${t.id}`, gueltigBis: tagIn(3), tage: 3, link: "https://pruef.invalid/angebot", geoeffnet: null, erstelltAm: vor(4), ...t,
});
const seite = (host: string, stufe: "bestaetigt" | "wahrscheinlich", grund: string) => ({ url: `https://${host}`, host, stufe, art: stufe === "bestaetigt" ? "impressum" as const : "mail_name" as const, grund });

/** Der längste Name, den die Karte aushalten muss (in der Produktion sind es bis zu 69 Zeichen). */
const LANG = "Beispielwerk Handels- und Vertriebsgesellschaft für Musterwaren mbH";
const anruf = (ergebnis: string, tage: number, stunden = 0): DialerLage["letzterAnruf"] => ({ ergebnis, am: vor(tage, stunden), von: "Nora" });

const ANGEBOT: Record<string, DialerAngebot[]> = {
  k103: [angebot({ id: 31, status: "offen", geoeffnet: { besuche: 3, zuletzt: vor(1), lesezeitSek: 252 } })],
  k105: [angebot({ id: 33, status: "offen", gueltigBis: tagIn(1), tage: 1, erstelltAm: vor(9) })],
  a7: [angebot({ id: 7, status: "offen", gueltigBis: tagIn(6), tage: 6, erstelltAm: vor(2) })],
  k104: [angebot({ id: 32, status: "abgelaufen", gueltigBis: tagIn(-4), tage: -4, erstelltAm: vor(18), geoeffnet: { besuche: 3, zuletzt: vor(5), lesezeitSek: 40 } })],
  k123: [angebot({ id: 34, status: "eingereicht", erstelltAm: vor(5), geoeffnet: { besuche: 2, zuletzt: vor(0, 3), lesezeitSek: 610 } })],
};

export const ZEILEN: DialerZeile[] = [
  zeile({ key: "k108", name: "Paula Probst", firma: "Probst Beispielbau GmbH", telefon: "+436601110008", waehlbar: "+436601110008", land: "AT", temperatur: "heiss" },
    { anrufe: 2, jeErreicht: true, jeInteresse: true, letzterAnruf: anruf("erreicht_interesse", 3), rueckrufTag: tagIn(0) }),
  zeile({ key: "k112", name: "Willi Wortreich", firma: "Wortreich Beispiel OG", telefon: "+491701110012", waehlbar: "+491701110012" },
    { anrufe: 1, letzterAnruf: anruf("mailbox", 2), nachrichtOffen: { am: vor(0, 4), kanal: "whatsapp", text: "Guten Morgen, ich habe Ihre Nachricht gesehen und noch zwei Fragen zum Ablauf. Können wir heute kurz telefonieren?" } }),
  zeile({ key: "k101", name: "Mia Muster", firma: "Nordlicht Beispiel GmbH", temperatur: "heiss", eingangAm: vor(1), website: seite("nordlicht-beispiel.invalid", "bestaetigt", "Impressum dort nennt die Firma") }, { status: "neu" }),
  zeile({ key: "k102", name: "Jonas Probe", telefon: "+491701110002", waehlbar: "+491701110002", eingangAm: vor(2) }, { status: "neu" }),
  zeile({ key: "k103", name: "Erika Beispiel", firma: "Beispielwerk Logistik GmbH", telefon: "+491701110003", waehlbar: "+491701110003", temperatur: "warm", website: seite("beispielwerk-logistik.invalid", "wahrscheinlich", "Domain seiner Mailadresse, passt zum Firmennamen") },
    { angebote: ANGEBOT.k103, anrufe: 3, jeErreicht: true, jeInteresse: true, letzterAnruf: anruf("erreicht_interesse", 4) }),
  zeile({ key: "k105", name: "Lars Lehmbeispiel", firma: "Muster Consulting" }, { angebote: ANGEBOT.k105, anrufe: 1, letzterAnruf: anruf("mailbox", 0, 0.2) }),
  zeile({ key: "a7", name: "Sam Sample", firma: "Sample Ventures LLC", telefon: "+17865550100", waehlbar: "+17865550100", land: "US", ortszeit: "dort 03:40", nachts: true, englisch: true, zustaendig: null, eingangAm: vor(2) }, { angebote: ANGEBOT.a7 }),
  zeile({ key: "k104", name: "Karl Mustermann-Beispielhausen", firma: LANG, telefon: "+41791110004", waehlbar: "+41791110004", land: "CH" },
    { angebote: ANGEBOT.k104, anrufe: 4, letzterAnruf: anruf("nicht_erreicht", 6), letztesKeinInteresseAm: null }),
  zeile({ key: "k106", name: "Tom Testfall", firma: "Testfall Media" }, { anrufe: 2, termin: { beginn: vor(6), status: "verpasst" }, letzterAnruf: anruf("nicht_erreicht", 4) }),
  zeile({ key: "k109", name: "Ina Irgendwer", firma: "Irgendwer Handel" }, { anrufe: 2, jeErreicht: true, jeInteresse: true, letzterAnruf: anruf("erreicht_interesse", 5) }),
  zeile({ key: "k107", name: "Ben Beispielmann", firma: "Beispielmann Gastro" }, { anrufe: 3, letzterAnruf: anruf("nicht_erreicht", 1) }),
  zeile({ key: "k110", name: "Uwe Unbekannt", telefon: "0170 / 12", waehlbar: null, nummerGrund: "Der Nummer fehlen Ziffern. Bitte die richtige suchen." }, { anrufe: 1, letzterAnruf: anruf("nicht_erreicht", 8) }),
  zeile({ key: "k111", name: "Rita Ruhebeispiel", firma: "Ruhebeispiel KG" }, { anrufe: 2, letzterAnruf: anruf("mailbox", 1), wiedervorlage: tagIn(2) }),
  zeile({ key: "k123", name: "Eva Eingereicht", firma: "Eingereicht Beispiel GmbH" }, { angebote: ANGEBOT.k123, anrufe: 1, jeErreicht: true }),
  zeile({ key: "k120", name: "Tina Termin", firma: "Termin & Co" }, { status: "termin", termin: { beginn: new Date(Date.now() + 26 * 3_600_000).toISOString(), status: "gebucht" } }),
  zeile({ key: "k121", name: "Kai Klient", firma: "Klient Holding" }, { status: "kunde" }),
  zeile({ key: "k122", name: "Nils Nein" }, { status: "kein_interesse", anrufe: 1, jeErreicht: true, letztesKeinInteresseAm: vor(7), letzterAnruf: anruf("erreicht_kein_interesse", 7) }),
];

export function listeAntwort(art: "voll" | "leer" | "luecke" = "voll", offen: DialerListe["offen"] = []): DialerListe {
  const zeilen = dialerSortieren(art === "leer" ? ZEILEN.filter((z) => !z.dran) : ZEILEN);
  return {
    ok: true, zeilen, gruppen: dialerGruppenZaehlen(zeilen), heute: { angerufen: 12, erreicht: 5, interesse: 2 }, offen, kiAllein: false,
    hinweisSatz: "Dieses Gespräch wird zur Qualitätssicherung aufgezeichnet.", luecken: art === "luecke" ? ["die Termine"] : [],
  };
}

const PROTOKOLL = "Es ging um Kapital für ein zweites Lager in Florida.\n\nWichtige Punkte:\n• Will im ersten Quartal starten\n• Partner entscheidet mit\n\nNächster Schritt: Angebot noch einmal zusammen durchgehen.";
// Titel und Aufbau genau so, wie der Server sie schreibt (verlaufEreignis und verlaufLesen, server/lib/fiaon-global-dialer.ts).
const VERLAUF: DialerEreignis[] = [
  { am: vor(3), art: "mail", titel: "Nachfass-Mail geschickt", text: null, von: null },
  { am: vor(4), art: "angebot", titel: "Kapital-Angebot erstellt", text: `Gültig bis ${tagIn(3).split("-").reverse().join(".")}`, von: null },
  { am: vor(4, 2), art: "anruf", titel: "Erreicht, Interesse", text: "Klingt gut für ihn, möchte die Zahlen sehen.", von: "Nora" },
  { am: vor(4, 2.1), art: "gespraech", titel: "Gesprächsprotokoll · 4:05 Min.", text: PROTOKOLL, von: "Nora" },
  { am: vor(5), art: "whatsapp", titel: "Hat auf WhatsApp geschrieben", text: "Passt mir morgen Vormittag.", von: null },
  { am: vor(6), art: "anruf", titel: "Mailbox", text: null, von: "Nora" },
  { am: vor(7), art: "mail", titel: "Willkommens-Mail geschickt", text: null, von: null },
  { am: vor(7, 1), art: "eingang", titel: "Hat sich gemeldet", text: "Über das Formular auf Instagram oder Facebook", von: null },
];

const ANTWORTEN = [{ frage: "Was planen Sie?", antwort: "Ein zweites Lager in den USA" }, { frage: "Wann möchten Sie starten?", antwort: "In den nächsten drei Monaten" }, { frage: "Gewünschter Kapitalrahmen", antwort: "250.000 bis 500.000 USD" }];

export function leadAntwort(key: string): { ok: true; lead: DialerLead } | null {
  const z = ZEILEN.find((x) => x.key === key);
  if (!z) return null;
  const angebote = ANGEBOT[key] ?? [];
  const suche = { google: `https://www.google.com/search?q=${encodeURIComponent(z.firma ?? z.name ?? "")}`, linkedin: `https://www.google.com/search?q=${encodeURIComponent(`site:linkedin.com ${z.name ?? ""}`)}`, worauf: z.firma ? "firma" as const : "name" as const };
  return {
    ok: true,
    lead: {
      ...z, email: "kontakt@pruef.invalid", websites: z.website ? [z.website] : [], suche, angebote,
      antworten: ANTWORTEN,
      wunschzeit: "Vormittags", check: key === "k102" ? null : { firma: "Logistiker mit eigener Flotte, seit 2014 am Markt.", person: "Geschäftsführung laut Impressum.", auffaellig: key === "k104" ? ["Zwei Firmen mit ähnlichem Namen gefunden"] : [] },
      erzaehlt: null, verlauf: z.gruppe === "neu" ? VERLAUF.slice(6) : VERLAUF,
      einstieg: dialerEinstieg({ lage: LAGEN.get(key)!, urteil: z, name: z.name, antworten: ANTWORTEN, heute: tagIn(0) }),
      nachfass: key === "k101" ? { laeuft: true, naechsteAm: tagIn(1) } : null, officeLink: z.firmaId ? `/agent/firmen?firma=${z.firmaId}` : null,
    },
  };
}

export const KI: DialerKi = {
  ergebnis: "erreicht_interesse", sicher: true, beleg: "Das klingt wirklich gut, das würde ich gern machen",
  notiz: "Will im ersten Quartal ein zweites Lager in Florida eröffnen. Sein Partner entscheidet mit, beide sind am Mittwoch da.",
  temperatur: "heiss", rueckruf: { tag: tagIn(2), zeit: "14:00", beleg: "Rufen Sie am Mittwoch um zwei an, dann ist mein Partner dabei" },
  aufgaben: [{ titel: "Beispielrechnung für 300.000 USD vorbereiten", faellig: tagIn(1), beleg: "Können Sie mir das einmal für dreihunderttausend zeigen?" }],
  mail: { betreff: "Unser Gespräch heute", text: "Guten Tag Mia Muster,\n\nvielen Dank für das gute Gespräch. Wie besprochen melde ich mich am Mittwoch um 14:00 Uhr, wenn auch Ihr Partner dabei ist.\n\nBis dahin bereite ich die Beispielrechnung vor.\n\nViele Grüße", warum: "Bestätigt den Rückruf am Mittwoch" },
  whatsapp: null, website: null, keinKontakt: false, offen: [],
};
export function anrufAntwort(callId: number, stand: "laeuft" | "fertig" | "technik" | "uebernommen" | "offen" | "pause"): DialerAnruf {
  // Zwei Zusagen fielen durch die Prüfung: Sie stehen als Sätze da, und nichts gilt als „sicher“.
  if (stand === "offen") return { ...anrufAntwort(callId, "fertig"), ki: { ...KI, sicher: false, rueckruf: null, mail: null, offen: ["Zusage verpasst: Er wollte am Fr 18.12. um 14:00 einen Rückruf. Ruf ihn bitte heute an.", "Er wollte eine Mail. Der Entwurf der KI ging nicht durch die Wortregeln, schreib sie bitte selbst."] } };
  if (stand === "pause") return { ...anrufAntwort(callId, "laeuft"), kiStatus: "wartet", kiHinweis: "Die KI macht gerade Pause und liest das Gespräch danach. Du kannst das Ergebnis auch gleich selbst eintragen." };
  if (stand === "uebernommen") return { ...anrufAntwort(callId, "fertig"), ergebnis: { wert: "erreicht_interesse", von: "justin", am: vor(0) }, erledigt: ["Interesse eingetragen", "1 Aufgabe auf deinem Brett"], uebernommenAm: vor(0) };
  return {
    ok: true, callId, key: "k101", status: "beendet", dauerSek: stand === "technik" ? null : 252, angenommen: stand === "technik" ? null : "mensch", transkriptStatus: stand === "fertig" ? "fertig" : "offen",
    protokoll: stand === "fertig" ? PROTOKOLL : null, kiStatus: stand === "fertig" ? "fertig" : stand === "technik" ? "entfaellt" : "laeuft", kiHinweis: null, ki: stand === "fertig" ? KI : null,
    ergebnis: stand === "technik" ? { wert: "nicht_erreicht", von: "technik", am: vor(0) } : null, erledigt: stand === "fertig" ? ["Protokoll steht im Verlauf"] : [], uebernommenAm: null,
  };
}
