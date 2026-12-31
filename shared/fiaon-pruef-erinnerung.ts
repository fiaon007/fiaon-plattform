// ═══════════════════════════════════════════════════════════════════════════
// E-667 (Justin 30.12.2026): DIE TÄGLICHE ERINNERUNG AN DIE OFFENE PRÜFUNG — EIN Plan für alle Prüfungsseiten
//
// Justin: „Wie oft wird der Kunde erinnert, dass er die Prüfung starten soll … Ich würde jeden Tag vorschlagen“ und „nicht alles doppelt und
// dreifach, sondern das Bestehende überschreiben“. Bis dahin bekam ein Lead nach der Prüf-Mail zwei Erinnerungen in drei Werktagen, eine Seite
// aus dem Office gar keine, und eine abgelaufene Seite fasste niemand mehr an.
//
// DER PLAN (höchstens eine Mail am Tag, auch am Wochenende). E-683 (Justin 31.12.2026: „28 Tage aktiv stellen“, jeden Tag zu einer anderen Uhrzeit):
//   · begonnen und liegen gelassen → eine Stunde später: „Weiter, wo Sie aufgehört haben“
//   · Tag 1 bis 26 → je ein Gedanke, nie zweimal derselbe Text; am ersten Tag zur Stunde seiner Anfrage, danach wechselnd (erinnerungStunde)
//   · kein Preis und kein Terminlink: Zuerst kommt die Prüfung. Wer nicht weiterkommt, antwortet auf die Mail und bekommt Hilfe.
//   · die letzten zwei Tage der Reservierung → „endet morgen“, „endet heute“ (die Seite schließt wirklich)
//   · drei Tage nach dem Ende → einmal sieben Tage länger geöffnet, am letzten Tag die letzte Nachricht
// Jeder Knopf öffnet genau den Schritt, an dem der Kunde steht. Rein: Texte und Regeln, kein Netz, keine Datenbank
// (Versand, Stopp und Protokoll: server/lib/fiaon-pruef-erinnerung.ts).
// ═══════════════════════════════════════════════════════════════════════════
import { selbstGruss, type SelbstMail } from "./fiaon-lead-selbst-pruefung";
import { istAbbruch, type PruefSchritt } from "./fiaon-pruef-stand";
import { FESTE_SAETZE } from "./fiaon-global-saetze";

export const ERINNERUNG_SCHALTER = "pruef_erinnerung_an";
/** Nur Prüf-Mails NACH diesem Zeitpunkt bekommen Erinnerungen — der Bestand bleibt, wie er ist. */
export const ERINNERUNG_AB = "pruef_erinnerung_ab";
export const ERINNERUNG_EVENT = "global_pruef_erinnerung";
export const ERINNERUNG_VORGABE = { stundeVon: 8, stundeBis: 20, begonnenNachMin: 60, wiederNachTagen: 3, wiederHoechstens: 10, wiederTage: 7, proLauf: 25, proTag: 150 } as const;
const V = ERINNERUNG_VORGABE;

/** So lange läuft der Plan ab der Prüf-Mail (und so lange bleibt die Seite offen, server/lib/fiaon-pruef-erinnerung.ts). */
export const ERINNERUNG_TAGE = 28;
/** Je Tag ein Gedanke. 26 Tage plus „endet morgen“ und „endet heute“ = die ganze Reservierung von 28 Tagen. */
export const TAG_ARTEN = ["tag1", "tag2", "tag3", "tag4", "tag5", "tag6", "tag7", "tag8", "tag9", "tag10", "tag11", "tag12", "tag13",
  "tag14", "tag15", "tag16", "tag17", "tag18", "tag19", "tag20", "tag21", "tag22", "tag23", "tag24", "tag25", "tag26"] as const;
/** Die Stunden der Mail ab dem zweiten Tag: morgens, abends, mittags im Wechsel. Am ersten Tag gilt die Stunde seiner Anfrage. */
const MAIL_STUNDEN = [18, 9, 12, 17, 8, 13, 19] as const;
/** Zu welcher Stunde geht die Mail an Tag `n` (1 = der Tag nach der Prüf-Mail) hinaus? Rein und ohne Zufall. */
export function erinnerungStunde(n: number, anfrageStunde: number): number {
  const erste = Math.min(V.stundeBis - 1, Math.max(V.stundeVon, anfrageStunde));
  return n <= 1 ? erste : MAIL_STUNDEN[(n - 2) % MAIL_STUNDEN.length];
}
export type TagArt = (typeof TAG_ARTEN)[number];
export type ErinnerungArt = "begonnen" | TagArt | "endet_morgen" | "endet_heute" | "wieder_offen" | "letzte";
export const ERINNERUNG_ARTEN: readonly ErinnerungArt[] = ["begonnen", ...TAG_ARTEN, "endet_morgen", "endet_heute", "wieder_offen", "letzte"];
/** Der Schritt, an dem der Kunde steht (dieselbe Regel wie client/src/pages/business-pruefung-phasen.tsx, „stelle“). */
export type ErinnerungSchritt = PruefSchritt;
export function erinnerungSchritt(e: { person: boolean; handy: boolean; vorhaben: boolean; zahlen: boolean }): ErinnerungSchritt {
  if (!e.person) return "start";
  if (!e.vorhaben) return e.handy ? "vorhaben" : "handy";
  return e.zahlen ? "gesellschaft" : "zahlen";
}

const TAG = 86_400_000;
const berlin = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" });
/** Berliner Kalendertag und Stunde. */
export function berlinTagStunde(d: Date): { tag: string; stunde: number } {
  const t = Object.fromEntries(berlin.formatToParts(d).map((p) => [p.type, p.value]));
  return { tag: `${t.year}-${t.month}-${t.day}`, stunde: Number(t.hour) };
}
const abstand = (von: string, bis: string) => Math.round((Date.parse(`${bis}T12:00:00Z`) - Date.parse(`${von}T12:00:00Z`)) / TAG);

export interface ErinnerungStand {
  jetzt: Date;
  /** Berliner Tag der Prüf-Mail und die Stunde seiner Anfrage. */
  startTag: string; stunde: number;
  gesendet: readonly { art: string; tag: string }[];
  gueltigBis: string; verlaengert: boolean;
  schritt: ErinnerungSchritt;
  /** Letzter Besuch oder letzte Angabe des Kunden. */
  zuletztDa: Date | null;
  /** E-695: Wann die Prüf-Mail hinausging. */
  start?: Date | null;
}
export type ErinnerungWahl = { art: ErinnerungArt } | { warten: string } | { ende: string };

/** Was geht jetzt hinaus? Rein und ohne Zufall: gleicher Stand, gleiche Antwort. */
export function erinnerungWahl(s: ErinnerungStand): ErinnerungWahl {
  const { tag, stunde } = berlinTagStunde(s.jetzt);
  // E-672: Ging nach dem Verlassen schon die Mail zu genau seinem Schritt, sagt „begonnen“ nichts Neues mehr.
  const schon = (a: ErinnerungArt) => s.gesendet.some((g) => g.art === a || (a === "begonnen" && istAbbruch(g.art) && g.art !== "abbruch_start"));
  const rest = abstand(tag, s.gueltigBis);
  if (rest < 0 && (s.verlaengert || -rest > V.wiederHoechstens)) return { ende: "Reservierung vorbei" };
  if (stunde < V.stundeVon || stunde >= V.stundeBis) return { warten: "Nachtruhe" };
  if (s.gesendet.some((g) => g.tag === tag)) return { warten: "heute schon erinnert" };
  const seitDa = s.zuletztDa ? (s.jetzt.getTime() - s.zuletztDa.getTime()) / 60_000 : Infinity;
  if (seitDa < V.begonnenNachMin) return { warten: "ist gerade auf der Seite" };
  // E-695: War er zuletzt VOR der Prüf-Mail da, hat er heute schon Post mit seinem Link. „Weiter, wo Sie aufgehört haben“ kommt dann morgen früh.
  const postNachBesuch = tag <= s.startTag && !!s.start && !!s.zuletztDa && s.zuletztDa < s.start;
  if (rest >= 0 && s.schritt !== "start" && !schon("begonnen") && !postNachBesuch) return { art: "begonnen" };
  if (tag <= s.startTag) return { warten: "die Prüf-Mail ist von heute" };
  // Am letzten Tag spätestens mittags, damit ihm der Nachmittag bleibt.
  const soll = erinnerungStunde(abstand(s.startTag, tag), s.stunde);
  if (stunde < (rest === 0 ? Math.min(soll, 12) : soll)) return { warten: `heute ab ${soll} Uhr` };
  if (rest < 0) return -rest >= V.wiederNachTagen ? { art: "wieder_offen" } : { warten: "Reservierung vorbei, wird später wieder geöffnet" };
  if (s.verlaengert) return rest === 0 && !schon("letzte") ? { art: "letzte" } : { warten: "die verlängerte Reservierung läuft" };
  if (rest === 0) return schon("endet_heute") ? { warten: "heute schon erinnert" } : { art: "endet_heute" };
  if (rest === 1) return schon("endet_morgen") ? { warten: "morgen endet die Reservierung" } : { art: "endet_morgen" };
  const naechste = TAG_ARTEN.find((a) => !schon(a));
  return naechste ? { art: naechste } : { warten: "alle Tage geschrieben, bis zum Ende der Reservierung" };
}

// ── Die Texte ───────────────────────────────────────────────────────────────
/**
 * Der eine Satz unter jeder Mail zur Prüfung. E-683 (Justin 31.12.2026: „alle auf zuerst Prüfung, DANN Call oder Meeting, nur wenn der Klient
 * WIRKLICH Hilfe benötigt“) — vorher stand hier „Lieber erst sprechen?“ mit dem Terminlink.
 */
export const PRUEF_HILFE_SATZ = "Kommen Sie an einer Stelle nicht weiter? Antworten Sie einfach auf diese Mail, dann helfen wir Ihnen.";
export interface ErinnerungEingabe {
  jetzt: Date; anredeName: string; schritt: ErinnerungSchritt; link: string;
  /** „Mittwoch, 6. Januar“. */
  bisText: string;
  terminLink: string | null; vorgang: string; ansprechperson: string | null;
}
export const ERINNERUNG_OFFEN: Record<ErinnerungSchritt, { text: string; rest: string }> = {
  start: { text: "Ihre Angaben", rest: "etwa vier Minuten" },
  handy: { text: "Handynummer bestätigen", rest: "etwa drei Minuten" },
  vorhaben: { text: "Ihr Vorhaben in zwei Fragen", rest: "etwa drei Minuten" },
  zahlen: { text: "Ihre Zahlen im Überblick", rest: "etwa zwei Minuten" },
  gesellschaft: { text: "Ihre Gesellschaft und Ihr Kapital", rest: "etwa zwei Minuten" },
  // E-672: der genaue Schritt, nur mit dem Schalter pruef_abbruch_an (sonst die fünf oben).
  person: { text: "Ihr Name und Ihr Geburtsdatum", rest: "etwa vier Minuten" },
  anschrift: { text: "Ihre Anschrift", rest: "etwa vier Minuten" },
  name: { text: "Der Name Ihrer Gesellschaft", rest: "etwa zwei Minuten" },
  leistungen: { text: "Konto und Karte", rest: "etwa eine Minute" },
  kapital: { text: "Ihr Kapital und die Laufzeit", rest: "etwa eine Minute" },
  unterschrift: { text: "Ihre Unterschrift", rest: "etwa eine Minute" },
};

export function erinnerungMail(art: ErinnerungArt, e: ErinnerungEingabe): SelbstMail {
  const begonnen = e.schritt !== "start", offen = ERINNERUNG_OFFEN[e.schritt];
  const person = e.ansprechperson ? `${e.ansprechperson} ruft` : "wir rufen";
  const T: Record<ErinnerungArt, { betreff: string; titel: string; absaetze: string[] }> = {
    begonnen: {
      betreff: "Ihre Angaben sind gespeichert", titel: "Weiter, wo Sie aufgehört haben.",
      absaetze: [`Ihre Prüfung ist begonnen, alles bisher Eingetragene ist gespeichert. Als Nächstes kommt: ${offen.text}.`, `Der Knopf öffnet genau diese Stelle, auch auf einem anderen Gerät. Es fehlen noch ${offen.rest}.`],
    },
    tag1: {
      betreff: "Ihre Prüfung wartet auf Sie", titel: begonnen ? "Es fehlt nicht mehr viel." : "Vier Minuten, dann prüfen wir.",
      absaetze: [begonnen ? `Ihre Prüfung ist begonnen und gespeichert. Es fehlen noch ${offen.rest}.` : "Ihre persönliche Prüfung ist vorbereitet, Ihr Name und Ihr Wunsch sind schon eingetragen.", `Sie ergänzen Ihre Angaben, wir prüfen Ihr Vorhaben, und ${person} Sie mit dem Ergebnis an.`],
    },
    tag2: {
      betreff: "So geht es nach Ihrem Klick weiter", titel: "Drei Schritte bis zum Ergebnis.",
      absaetze: ["Damit Sie genau wissen, was passiert, hier der ganze Ablauf auf einen Blick. Zum Start Ihrer Prüfung zahlen Sie nichts."],
    },
    tag3: {
      betreff: "Was fehlt Ihnen noch?", titel: "Eine kurze Frage an Sie.",
      absaetze: ["Ihre Prüfung ist noch offen. Was brauchen Sie, damit Sie starten können?", "Antworten Sie einfach mit einer Zahl: 1 für „Ich habe eine Frage“, 2 für „Ich brauche Hilfe beim Ausfüllen“, 3 für „Ich starte später“. Wir kümmern uns um den Rest."],
    },
    tag4: {
      betreff: "Dafür genügt Ihr Handy", titel: "Unterlagen brauchen Sie heute nicht.",
      absaetze: ["Für den Start genügen ungefähre Angaben zu Ihrem Umsatz, Ihrem Einkommen und laufenden Krediten. Nachweise sind dafür nicht nötig.", "Alles Weitere besprechen wir persönlich mit Ihnen."],
    },
    tag5: {
      betreff: "Das übernehmen wir für Sie", titel: "Ein Ansprechpartner für alles.",
      absaetze: ["Sie führen Ihr Unternehmen, wir übernehmen die Arbeit dahinter: Ihre US-Gesellschaft, die Anträge für Konto und Karten und jeden Finanzierungsantrag, vollständig vorbereitet.", "Dabei haben Sie einen festen Ansprechpartner, auf Deutsch. Los geht es mit Ihrer Prüfung."],
    },
    tag6: {
      betreff: "Von zu Hause aus, auch am Handy", titel: "Sie brauchen keinen Drucker.",
      absaetze: ["Ihre Prüfung füllen Sie auf dem Handy oder am Rechner aus und unterschreiben direkt auf dem Bildschirm.", "Sie können jederzeit unterbrechen. Jede Eingabe wird gespeichert, und Sie machen später an derselben Stelle weiter."],
    },
    tag7: {
      betreff: "Ihre Adresse und Telefonnummer in den USA", titel: "Von Anfang an erreichbar.",
      absaetze: ["Ihre Gesellschaft bekommt eine US-Telefonnummer und eine eigene Adresse mit Postservice. Ihre Post wird dort angenommen und für Sie gescannt.", "Für die Gründung müssen Sie nicht in die USA reisen, Sie unterschreiben von zu Hause aus."],
    },
    tag8: {
      betreff: "Ihre Prüfung ist weiter für Sie reserviert", titel: begonnen ? "Ihre Angaben warten auf Sie." : "Ihr Platz ist weiter für Sie frei.",
      absaetze: [`Ihre Prüfung ist noch bis ${e.bisText} für Sie reserviert.`, begonnen ? `Alles bisher Eingetragene ist gespeichert, es fehlen noch ${offen.rest}.` : `Ihr Name und Ihr Wunsch sind schon eingetragen, der Rest dauert ${offen.rest}.`],
    },
    tag9: {
      betreff: "Konto und Karte für Ihre US-Gesellschaft", titel: "Jeder Antrag fertig vorbereitet.",
      absaetze: ["Steht Ihre Gesellschaft, eröffnen Sie gemeinsam mit uns das US-Konto und beantragen die US-Kreditkarte.", "Wir bereiten jeden Antrag vollständig vor, Sie prüfen und unterschreiben."],
    },
    tag10: {
      betreff: "Klare Regeln für Ihr Geld", titel: "Kommt sie nicht, zahlen wir zurück.",
      absaetze: [`${FESTE_SAETZE.S7.de}`, "Sie lesen Ihren Vertrag in Ruhe, bevor Sie unterschreiben."],
    },
    tag11: {
      betreff: "Was möchten Sie noch wissen?", titel: "Manchmal fehlt nur eine Antwort.",
      absaetze: ["Schreiben Sie uns auf diese Mail, was Sie vor dem Start noch wissen möchten. Sie bekommen eine persönliche Antwort.", "Ihre Prüfung bleibt solange für Sie geöffnet."],
    },
    tag12: {
      betreff: "So erfahren Sie Ihr Ergebnis", titel: "Sie hören es persönlich von uns.",
      absaetze: ["Nach Ihrem Klick prüft unsere Compliance Ihr Vorhaben gemeinsam mit unserer Geschäftsführung.", `Nehmen wir Ihren Auftrag an, ${e.ansprechperson ? `ruft ${e.ansprechperson} Sie persönlich an` : "rufen wir Sie persönlich an"}, und wir beginnen sofort mit Ihrer Gründung.`],
    },
    tag13: {
      betreff: "Ihr Wunsch steht schon in Ihrer Prüfung", titel: "Sie müssen nicht neu anfangen.",
      absaetze: [`Aus Ihrer Anfrage haben wir Ihre Angaben schon übernommen. ${begonnen ? `Es fehlen noch ${offen.rest}.` : "Sie ergänzen nur noch, was fehlt."}`, "Möchten Sie etwas ändern? Das geht direkt in der Prüfung."],
    },
    tag14: {
      betreff: "Sie kommen an einer Stelle nicht weiter?", titel: "Wir helfen Ihnen beim Ausfüllen.",
      absaetze: ["Schreiben Sie uns auf diese Mail, bei welcher Frage Sie hängen. Wir erklären Ihnen genau dieses Feld.", "Danach machen Sie an derselben Stelle weiter."],
    },
    tag15: {
      betreff: "Welcher Bundesstaat passt zu Ihnen?", titel: "Delaware, Wyoming oder Florida.",
      absaetze: ["In Ihrer Prüfung wählen Sie den Bundesstaat Ihrer Gesellschaft. Zu jedem steht eine kurze Erklärung dabei.", "Sind Sie unsicher? Antworten Sie kurz auf diese Mail, dann helfen wir Ihnen bei der Wahl."],
    },
    tag16: {
      betreff: "Haben Sie schon eine US-Gesellschaft?", titel: "Dann bringen Sie sie einfach mit.",
      absaetze: ["Gibt es Ihre US-Gesellschaft schon, tragen Sie sie in Ihrer Prüfung ein. Dann gründen wir nicht neu, sondern bauen darauf auf.", "Gibt es noch keine, übernehmen wir die Gründung für Sie."],
    },
    tag17: {
      betreff: "Ihre Prüfung ist noch da", titel: begonnen ? "Sie haben den Anfang schon gemacht." : "Heute passt es vielleicht besser.",
      absaetze: [begonnen ? `Alles bisher Eingetragene ist gespeichert. Als Nächstes kommt: ${offen.text}.` : `Ihre Prüfung dauert ${offen.rest}. Sie geht auch in kleinen Schritten.`, `Reserviert ist sie für Sie bis ${e.bisText}.`],
    },
    tag18: {
      betreff: "Wer kümmert sich um Ihren Auftrag?", titel: "Feste Ansprechpartner, auf Deutsch.",
      absaetze: ["Nach der Annahme ist immer jemand für Sie da: für die Zahlung und den Start, für die Gründung und für Konto und Karte.", "Sie erreichen uns am Telefon, per E-Mail und auf WhatsApp."],
    },
    tag19: {
      betreff: "Der Name Ihrer neuen Gesellschaft", titel: "Haben Sie schon eine Idee?",
      absaetze: ["In Ihrer Prüfung tragen Sie Ihren Wunschnamen ein, dazu zwei Ausweichnamen. Fällt Ihnen keiner ein, bekommen Sie dort Vorschläge.", "Ob der Name frei ist, klären wir für Sie."],
    },
    tag20: {
      betreff: "Sie sehen jeden Schritt", titel: "Ihr eigener Kundenbereich.",
      absaetze: ["Nach der Annahme öffnen wir Ihren persönlichen Kundenbereich. Dort sehen Sie, was erledigt ist und was als Nächstes kommt: Telefonnummer, Gründung, Konto, Karte und Finanzierung.", "Der Weg dorthin beginnt mit Ihrer Prüfung."],
    },
    tag21: {
      betreff: "Wo stehen Sie gerade?", titel: "Ein Wort genügt.",
      absaetze: ["Antworten Sie mit „Hilfe“, dann melden wir uns bei Ihnen und gehen die offenen Fragen mit Ihnen durch. Antworten Sie mit „später“, dann warten wir, bis es Ihnen passt.", `Oder Sie machen gleich weiter, es fehlen noch ${offen.rest}.`],
    },
    tag22: {
      betreff: "Eine Frage nach der anderen", titel: "Mehr ist es nicht.",
      absaetze: ["Ihre Prüfung fragt Schritt für Schritt nach Ihrer Person, Ihrem Vorhaben, Ihren Zahlen und Ihrer Gesellschaft. Ungefähre Zahlen genügen.", "Am Ende unterschreiben Sie auf dem Bildschirm, und wir beginnen mit der Prüfung."],
    },
    tag23: {
      betreff: "Ihre US-Gesellschaft gehört allein Ihnen", titel: "Sie bleiben der Inhaber.",
      absaetze: ["Wir gründen Ihre Gesellschaft auf Ihren Namen. Sie entscheiden, wir erledigen die Arbeit dahinter.", "Der erste Schritt dorthin ist Ihre Prüfung."],
    },
    tag24: {
      betreff: "Noch wenige Tage für Sie reserviert", titel: "Ihre Prüfung ist weiter offen.",
      absaetze: [`Ihre Prüfung ist noch bis ${e.bisText} für Sie reserviert.`, begonnen ? `Alles bisher Eingetragene ist gespeichert, es fehlen noch ${offen.rest}.` : `Der Knopf öffnet sie direkt, der Rest dauert ${offen.rest}.`],
    },
    tag25: {
      betreff: "Sollen wir Ihnen helfen?", titel: "Wir gehen es gemeinsam durch.",
      absaetze: ["Kommen Sie allein nicht weiter? Antworten Sie mit „Hilfe“ und Ihrer besten Uhrzeit. Dann rufen wir Sie an und füllen die offenen Punkte mit Ihnen aus.", "Danach liegt Ihre Prüfung bei uns, und Sie hören das Ergebnis persönlich."],
    },
    tag26: {
      betreff: "Bald endet Ihre Reservierung", titel: begonnen ? "Nur noch wenige Schritte." : "Ein guter Moment für den Anfang.",
      absaetze: [`Ihre Prüfung bleibt noch bis ${e.bisText} für Sie geöffnet.`, begonnen ? `Als Nächstes kommt: ${offen.text}. Der Knopf öffnet genau diese Stelle.` : "Ihr Name und Ihr Wunsch sind schon eingetragen."],
    },
    endet_morgen: {
      betreff: "Ihre Reservierung endet morgen", titel: "Noch bis morgen für Sie reserviert.",
      absaetze: [`Ihre Prüfung ist mit allen Angaben bis ${e.bisText} für Sie reserviert.`, "Starten Sie heute, dann haben Sie Ihr Ergebnis meist schon innerhalb weniger Stunden."],
    },
    endet_heute: {
      betreff: "Ihre Reservierung endet heute", titel: "Heute bis Mitternacht geöffnet.",
      absaetze: [`Ihre Prüfung ist noch bis heute um Mitternacht für Sie geöffnet, danach schließt die Seite.`, begonnen ? `Ihre Angaben sind gespeichert, es fehlen noch ${offen.rest}.` : "Ihr Name und Ihr Wunsch sind schon eingetragen, der Rest dauert etwa vier Minuten."],
    },
    wieder_offen: {
      betreff: "Ihre Prüfung ist wieder geöffnet", titel: "Sieben Tage mehr für Sie.",
      absaetze: [`Ihre Reservierung war abgelaufen. Wir haben Ihre Prüfung noch einmal für Sie geöffnet, bis ${e.bisText}.`, "Alles, was Sie schon angegeben haben, ist noch da."],
    },
    letzte: {
      betreff: "Ihre Prüfung schließt heute", titel: "Unsere letzte Erinnerung.",
      absaetze: ["Ihre Prüfung ist noch bis heute um Mitternacht geöffnet. Danach schreiben wir Ihnen dazu nicht mehr.", "Passt es später besser? Antworten Sie einfach auf diese Mail, dann öffnen wir sie neu."],
    },
  };
  const t = T[art];
  const knopf = begonnen ? "Prüfung fortsetzen" : "Prüfung starten";
  const anrede = `${selbstGruss(e.jetzt)}${e.anredeName ? ` ${e.anredeName}` : ""},`;
  const fussnote = PRUEF_HILFE_SATZ;
  const stand: SelbstMail["stand"] = [
    { text: begonnen ? "Ihre Person" : "Ihre Anfrage", zusatz: begonnen ? "eingetragen und gespeichert" : "Ihr Name und Ihr Wunsch sind da", zustand: "da" },
    { text: begonnen ? offen.text : "Ihre Prüfung", zusatz: art === "endet_heute" || art === "letzte" ? "noch bis heute um Mitternacht" : `${offen.rest}, reserviert bis ${e.bisText}`, zustand: "jetzt" },
    { text: "Ihr Ergebnis", zusatz: `persönlich am Telefon${e.ansprechperson ? ` von ${e.ansprechperson}` : ""}, meist innerhalb weniger Stunden`, zustand: "offen" },
  ];
  const text = [anrede, "", ...t.absaetze.flatMap((a) => [a, ""]), ...stand.map((x) => `${x.text}: ${x.zusatz}`), "", `${knopf}: ${e.link}`, "", fussnote].join("\n");
  return { betreff: t.betreff, preheader: t.absaetze[0], titel: t.titel, anrede, absaetze: t.absaetze, daten: stand.map((x) => ({ label: x.text, wert: x.zusatz })), knopf: { text: knopf, url: e.link }, fussnote, vorgang: e.vorgang, stand, text };
}
