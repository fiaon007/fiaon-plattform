// ═══════════════════════════════════════════════════════════════════════════
// E-680 (31.12.2026): DER ANRUF NACH DER ANNAHME — Frist, Leitfaden, WhatsApp-Gruppe (reine Regeln und Sätze)
//
// Justin, 31.12.2026: Nimmt er einen Auftrag an, geht die Glückwunsch-Mail hinaus. Spätestens zwei Stunden danach ruft der Vertrieb an:
// gratulieren, um die Überweisung bitten, die nächsten Schritte erklären — und direkt im Anschluss eine WhatsApp-Gruppe erstellen.
//
// Der Anruf ist eine Zeile der Anrufliste (E-670), Sorte „annahme“, Schlüssel global:anrufliste:annahme:<Auftrags-Ref>.
// Datenbank-Teil: server/lib/fiaon-annahme-anruf.ts · Seite: client/src/pages/agent/anrufliste.tsx · Prüfstand: scripts/pruef-e680-annahme-anruf.ts
// Namen kommen immer herein (Datenbank) — dieses Repo ist öffentlich.
//
// EHRLICH BLEIBEN (Justin, 31.12.2026: „Ihre Finanzierungsanfrage wurde genehmigt oder so“): Angenommen hat FIAON die ANFRAGE. Den Kredit
// genehmigt später das Institut (so steht es im Vertrag) — deshalb „angenommen“, nie „genehmigt“, und nie ein Tag für die Auszahlung.
// Genannt wird nur, was im Vertrag steht (Ziffer 2 bis 5) oder schon auf der Prüfungsseite (Kreditkarte, shared/fiaon-pruef-phasen.ts).
// ═══════════════════════════════════════════════════════════════════════════
import { feiertage } from "./fiaon-feiertage";

export const ANNAHME_FRIST_MINUTEN = 120;
/** In dieser Zeit wird angerufen (Montag bis Freitag, Berliner Zeit). */
export const ANNAHME_RUFZEIT = { von: 9 * 60, bis: 20 * 60 } as const;
/** So viele Minuten vor dem Ende der Frist kommt eine zweite Nachricht, wenn noch kein Versuch eingetragen ist. */
export const ANNAHME_ERINNERN_MINUTEN = 30;

function berlin(d: Date): { iso: string; min: number; wt: number } {
  const t = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short" }).formatToParts(d);
  const w = (typ: string) => t.find((p) => p.type === typ)?.value ?? "";
  return { iso: `${w("year")}-${w("month")}-${w("day")}`, min: Number(w("hour")) * 60 + Number(w("minute")), wt: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(w("weekday")) };
}
/** Feiertag nur, wenn er in Deutschland, Österreich UND der Schweiz gilt — regionale Tage zählen hier als Arbeitstag. */
function ueberallFrei(iso: string): boolean {
  const j = Number(iso.slice(0, 4));
  return feiertage("DE", j).has(iso) && feiertage("AT", j).has(iso) && feiertage("CH", j).has(iso);
}
export function annahmeRufzeit(d: Date): boolean {
  const b = berlin(d);
  return b.wt >= 1 && b.wt <= 5 && !ueberallFrei(b.iso) && b.min >= ANNAHME_RUFZEIT.von && b.min < ANNAHME_RUFZEIT.bis;
}
/**
 * Bis wann muss angerufen sein? Zwei Stunden Rufzeit ab dem Versand der Mail. Abends, am Wochenende und am Feiertag ruht die Uhr:
 * Annahme um 21 Uhr → am nächsten Arbeitstag bis 11 Uhr. Geht in Minutenschritten — so stimmt auch die Zeitumstellung.
 */
export function annahmeFrist(ab: Date, minuten: number = ANNAHME_FRIST_MINUTEN): Date {
  let t = Math.ceil(ab.getTime() / 60_000) * 60_000; let rest = Math.max(0, minuten);
  for (let i = 0; rest > 0 && i < 30_000; i++) {
    // Außerhalb der Rufzeit in Viertelstunden bis zur nächsten vollen Viertelstunde springen (9:00 liegt immer auf einer).
    if (annahmeRufzeit(new Date(t))) { t += 60_000; rest -= 1; } else t = (Math.floor(t / 900_000) + 1) * 900_000;
  }
  return new Date(t);
}
/** „heute bis 14:30 Uhr“ / „Mo., 04.01. bis 11:00 Uhr“. */
export function annahmeFristText(frist: Date, jetzt: Date): string {
  const f = berlin(frist), h = berlin(jetzt); const uhr = `${String(Math.floor(f.min / 60)).padStart(2, "0")}:${String(f.min % 60).padStart(2, "0")} Uhr`;
  return f.iso === h.iso ? `heute bis ${uhr}` : `${["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."][f.wt]}, ${f.iso.slice(8, 10)}.${f.iso.slice(5, 7)}. bis ${uhr}`;
}

// ── Die Beteiligten (Namen aus der Datenbank) ────────────────────────────────
export interface AnnahmeMensch { name: string; aufgabe: string }
export interface AnnahmeEin {
  /** So spricht man den Kunden an: „Herr Muster“ — ohne Anrede in der Akte der ganze Name. */
  kunde: string; clientId: number | null; angebotRef: string; llc: string; staat: string;
  /** Fertige Beträge: Rechnung und angefragte Finanzierung. */
  rechnung: string; ziel: string; honorarSatz: string; bestand: boolean; fastTrack: boolean;
  anrufer: string; team: AnnahmeMensch[]; portal: string;
}

// ── Die WhatsApp-Gruppe ──────────────────────────────────────────────────────
/** „FIAON Global · Muster · Client 12345 · IA-CMUSTER“ — höchstens 100 Zeichen (so viel zeigt WhatsApp). */
export function annahmeGruppenName(e: Pick<AnnahmeEin, "kunde" | "clientId" | "angebotRef">): string {
  const nach = e.kunde.replace(/^(Herr|Frau)\s+/, "").trim();
  const ref = e.angebotRef.replace(/^FIAON-/, "");
  const fest = [e.clientId ? `Client ${e.clientId}` : null, ref].filter(Boolean).join(" · ");
  return `FIAON Global · ${nach.slice(0, Math.max(10, 100 - fest.length - 18))} · ${fest}`.slice(0, 100);
}
/** Die erste Nachricht in der Gruppe — ohne Emojis, der Kunde wird gesiezt. */
export function annahmeGruppenText(e: Pick<AnnahmeEin, "kunde" | "angebotRef" | "team" | "portal">): string {
  return [
    `Herzlich willkommen, ${e.kunde}!`,
    `Das ist Ihre persönliche Gruppe bei FIAON Global. Ihr Team:\n${e.team.map((m) => `${m.name}: ${m.aufgabe}`).join("\n")}`,
    "Kurze Fragen stellen Sie gern jederzeit hier. Verträge, Rechnungen und Unterlagen bekommen Sie zusätzlich immer per E-Mail.",
    `Ihren Reisepass und andere Unterlagen laden Sie bitte in Ihrem Portal hoch, nicht hier in der Gruppe: ${e.portal}`,
    `Ihre Vertragsnummer: ${e.angebotRef}`,
  ].join("\n\n");
}

// ── Der Leitfaden ────────────────────────────────────────────────────────────
export interface AnnahmeSchritt { titel: string; sagen: string[]; tun: string | null }
export function annahmeLeitfaden(e: AnnahmeEin): AnnahmeSchritt[] {
  const gruendung = e.bestand
    ? `Als Erstes bringen wir Ihre Gesellschaft ${e.llc} in Ordnung. Sie bekommen Ihre US-Telefonnummer, Ihre US-Adresse mit Post-Service, Ihre Post als Scan und eine eigene Assistenz.`
    : `Als Erstes bekommen Sie Ihre US-Telefonnummer. Dann gründen wir Ihre Gesellschaft ${e.llc} in ${e.staat}, mit US-Adresse, Post-Service, Ihrer Post als Scan und einer eigenen Assistenz.`;
  return [
    { titel: "Gratulieren", tun: "Freu dich richtig mit. Lass den Kunden kurz ausreden, bevor du weitermachst.",
      sagen: [`Guten Tag ${e.kunde}, hier ist ${e.anrufer} von FIAON Global. Ich habe großartige Nachrichten für Sie: Herzlichen Glückwunsch, Ihre Finanzierungsanfrage über ${e.ziel} ist angenommen!`, `Ich freue mich sehr mit Ihnen. ${e.bestand ? `Wir kümmern uns jetzt um Ihre ${e.llc}` : `Wir gründen jetzt Ihre ${e.llc}`} und begleiten Ihre Finanzierung. Ich gehe die ersten Schritte gleich mit Ihnen durch.`] },
    { titel: "E-Mail und Rechnung", tun: "Bleib am Telefon, bis der Kunde die E-Mail offen hat. Nicht da? Lass ihn im Spam-Ordner nachsehen und die Adresse vorlesen.",
      sagen: [`Sie haben gerade eine E-Mail von uns bekommen, mit Ihrem Vertrag und der Rechnung über ${e.rechnung}. Haben Sie sie vor sich?`, "Bitte begleichen Sie die Rechnung gleich heute, am besten jetzt direkt. Der blaue Knopf in der E-Mail führt Sie hin. Sobald Ihre Zahlung da ist, legen wir los."] },
    { titel: "So geht es weiter", tun: null,
      sagen: [gruendung, "Direkt danach kommen Ihr US-Bankkonto und Ihre US-Kreditkarte. Sie startet mit einem Limit bis zu 15.000 US-Dollar; den genauen Rahmen legt der Kartenanbieter fest.", `Und dann geht es an Ihre Finanzierung über ${e.ziel}. Wir bereiten alles vor, stellen den Antrag und begleiten Sie bis zur Auszahlung. Dafür haben Sie unsere Geld-zurück-Garantie, sie steht in Ziffer 4 Ihres Vertrags.`] },
    { titel: "Portal und Reisepass", tun: "Bei Schritt 1 siehst du, was noch fehlt. Frag auch: Stimmen Name, Adresse, E-Mail und Telefonnummer?",
      sagen: ["Sie bekommen auch die Einladung zu Ihrem Portal. Öffnen Sie es bitte kurz mit mir. Dort laden Sie Ihren Reisepass hoch, die Seite mit dem Foto. Dann geht es am schnellsten."] },
    { titel: "WhatsApp-Gruppe ankündigen", tun: "Sagt der Kunde Nein, ist das in Ordnung. Drück dann bei Schritt 3 auf „Kunde möchte keine Gruppe“.",
      sagen: ["Ich erstelle direkt im Anschluss eine WhatsApp-Gruppe für uns alle. Dort stellen Sie jederzeit kurze Fragen, und wir lösen sie sofort. Alles Schriftliche bekommen Sie zusätzlich per E-Mail. Ist das für Sie in Ordnung?"] },
    { titel: "Verabschieden", tun: "Merk dir den Tag der Überweisung. Den trägst du gleich bei Schritt 4 ein.",
      sagen: ["Schaffen Sie die Überweisung heute noch? Wunderbar. Noch einmal herzlichen Glückwunsch, ich freue mich auf unseren gemeinsamen Weg!"] },
  ];
}
export interface AnnahmeFrage { frage: string; antwort: string }
export function annahmeFragen(e: Pick<AnnahmeEin, "honorarSatz">): AnnahmeFrage[] {
  return [
    { frage: "Wann kommt das Geld?", antwort: "Zuerst kommen Ihre Gesellschaft und Ihr Konto, dann stellen wir den Antrag. Sie sehen jeden Schritt in Ihrem Portal. Sobald ein Tag wirklich feststeht, sage ich ihn Ihnen sofort." },
    { frage: "Muss ich das Erfolgshonorar jetzt schon zahlen?", antwort: e.honorarSatz },
    { frage: "Kann ich später überweisen?", antwort: "Nennen Sie mir bitte den genauen Tag, dann trage ich ihn ein. Wir beginnen an dem Tag, an dem Ihre Zahlung da ist." },
  ];
}
export const ANNAHME_ACHTUNG = "Dein Satz heißt: „Ihre Finanzierungsanfrage ist angenommen.“ Sag nicht „genehmigt“ oder „bewilligt“, das ist das Wort der Bank. Nenn auch keinen Tag für die Auszahlung.";

/** Titel, „Das musst du wissen“ und der eine Satz für die Aufgabe selbst (Aufgabenliste, Fenster, Mail). */
export function annahmeAufgabe(e: AnnahmeEin, fristText: string): { titel: string; wissen: string[]; sagen: string[] } {
  return {
    titel: `Glückwunsch-Anruf: ${e.kunde}, ${fristText}`.slice(0, 160),
    wissen: [
      `Justin hat den Auftrag angenommen. Die Glückwunsch-Mail mit Vertrag und Rechnung ist raus.`,
      `Ruf ${fristText} an.`,
      `Rechnung: ${e.rechnung}${e.fastTrack ? " (mit Fast-Track)" : ""}.`,
      `Finanzierungsanfrage über ${e.ziel} für ${e.llc}${e.bestand ? "" : ` (${e.staat})`}.`,
      `Vertrag ${e.angebotRef}${e.clientId ? `, Client ${e.clientId}` : ""}.`,
    ],
    sagen: ["Herzlichen Glückwunsch, Ihre Finanzierungsanfrage ist angenommen! Den ganzen Leitfaden findest du auf deiner Startseite im Block „Glückwunsch-Anrufe“."],
  };
}

// ── Was die Seite braucht ────────────────────────────────────────────────────
export interface AnnahmeKarte {
  frist: string; fristText: string; versucht: boolean; bezahlt: boolean;
  stand: { text: string; ton: "gut" | "warn" }[];
  leitfaden: AnnahmeSchritt[]; fragen: AnnahmeFrage[];
  gruppe: { name: string; text: string; mitglieder: string[]; erledigt: string | null };
  akte: string;
}
/** Marken im Verlauf der Aufgabe (fiaon_betreiber_todo_beitraege.text) — daran erkennt der Server, was schon getan ist. */
export const ANNAHME_ERREICHT_VORNE = "Anruf: Erreicht";
export const ANNAHME_GRUPPE_FERTIG = "Gruppe: WhatsApp-Gruppe erstellt.";
export const ANNAHME_GRUPPE_KEINE = "Gruppe: Kunde möchte keine WhatsApp-Gruppe.";

// ── Die Übergabe: Konto und Karte (nach der EIN) ─────────────────────────────
/** Justin, 31.12.2026: Ist die Firma gegründet und die EIN da, eröffnet das Konto-Team mit dem Kunden Konto (Airwallex) und Karte (Mercury). */
export function kontoAuftragText(e: { gesellschaft: string; kunde: string }): { titel: string; text: string } {
  return {
    titel: `Konto und Karte eröffnen: ${e.gesellschaft || e.kunde}`.slice(0, 160),
    text: [
      `Die Gründung ist fertig und die US-Steuernummer (EIN) ist da. Jetzt eröffnest du mit ${e.kunde} zusammen das US-Konto und die Kreditkarte.`,
      "", "So geht es:",
      "1. Öffne die Akte und schick die Konto-Mail für Airwallex (Geschäftskonto).",
      "2. Ruf den Kunden an und geh den Antrag gemeinsam durch. Er tippt, du begleitest.",
      "3. Schick danach die Karten-Mail für Mercury (Kreditkarte).",
      "4. Trag im Fahrplan bei „US-Geschäftskonto“ ein, wie weit ihr seid. Steht dort „erledigt“, geht diese Aufgabe von selbst zu.",
      "", "Kurze Fragen klärt ihr in der WhatsApp-Gruppe des Kunden. Alles Schriftliche geht zusätzlich per E-Mail.",
    ].join("\n"),
  };
}
