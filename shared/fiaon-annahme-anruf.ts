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
//
// NUR ZWEI PUNKTE AM ANFANG (Justin, 31.12.2026, gilt bei jedem Kunden): erst die ZAHLUNG, dann der REISEPASS. Alle anderen Unterlagen und
// Fragen kommen erst, wenn die Gründungskosten eingegangen sind. Diese Seite zeigt deshalb nie etwas anderes als „fehlt“.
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
    `Ihren Reisepass laden Sie bitte in Ihrem Portal hoch, nicht hier in der Gruppe: ${e.portal}`,
    `Ihre Vertragsnummer: ${e.angebotRef}`,
  ].join("\n\n");
}

// ── Der Leitfaden ────────────────────────────────────────────────────────────
export interface AnnahmeSchritt { titel: string; sagen: string[]; tun: string | null }
export function annahmeLeitfaden(e: AnnahmeEin): AnnahmeSchritt[] {
  const gruendung = e.bestand
    ? `Während Sie die Zahlung tätigen, leiten wir bereits alles für Sie ein: Ihre US-Telefonnummer, Ihre US-Adresse mit Post-Service und die Übernahme Ihrer Gesellschaft ${e.llc}.`
    : `Während Sie die Zahlung tätigen, leiten wir bereits alles für Sie ein: Ihre US-Telefonnummer, Ihre US-Adresse mit Post-Service und die Gründung Ihrer Gesellschaft ${e.llc} in ${e.staat}.`;
  return [
    { titel: "Gratulieren", tun: "Freu dich richtig mit. Lass den Kunden kurz ausreden, bevor du weitermachst.",
      sagen: [`Guten Tag ${e.kunde}, hier ist ${e.anrufer} von FIAON Global. Ich habe großartige Nachrichten für Sie: Herzlichen Glückwunsch, Ihre Finanzierungsanfrage über ${e.ziel} ist angenommen!`, `Ich freue mich sehr mit Ihnen. ${e.bestand ? `Wir kümmern uns jetzt um Ihre ${e.llc}` : `Wir gründen jetzt Ihre ${e.llc}`} und begleiten Ihre Finanzierung. Ich gehe die ersten Schritte gleich mit Ihnen durch.`] },
    { titel: "E-Mail und Rechnung", tun: "Bleib am Telefon, bis der Kunde die E-Mail offen hat. Nicht da? Lass ihn im Spam-Ordner nachsehen und die Adresse vorlesen. Bitte freundlich um die Zahlung, ohne zu drängen, und merk dir den Tag.",
      sagen: [`Sie haben gerade eine E-Mail von uns bekommen, mit Ihrem Vertrag und der Rechnung über ${e.rechnung}. Haben Sie sie vor sich?`, "Wenn Sie so freundlich wären, überweisen Sie bitte zeitnah die Gründungskosten. Der blaue Knopf in der E-Mail führt Sie direkt hin.", "Für wann darf ich der Buchhaltung melden, dass die Zahlung eingeht?"] },
    { titel: "So geht es weiter", tun: "Der erste Satz genügt. Den Rest erzählst du gern, wenn der Kunde nachfragt.",
      sagen: [gruendung, "Direkt danach kommen Ihr US-Bankkonto und Ihre US-Kreditkarte. Sie startet mit einem Limit bis zu 15.000 US-Dollar; den genauen Rahmen legt der Kartenanbieter fest.", `Und dann geht es an Ihre Finanzierung über ${e.ziel}. Wir bereiten alles vor, stellen den Antrag und begleiten Sie bis zur Auszahlung. Dafür haben Sie unsere Geld-zurück-Garantie, sie steht in Ziffer 4 Ihres Vertrags.`] },
    { titel: "Portal und Reisepass", tun: "Mehr brauchen wir am Anfang nicht: erst die Zahlung, dann den Reisepass. Alles andere kommt erst, wenn die Rechnung bezahlt ist. Hat der Kunde sein Portal schon eingerichtet, lässt du den ersten Satz weg. Später meldet er sich auf fiaon.com/business/login an, dort gibt es auch „Passwort vergessen“.",
      sagen: ["Für Ihr Portal haben Sie eine zweite E-Mail bekommen: „Ihr persönlicher Zugang zu FIAON Global“. Klicken Sie dort auf „Zugang einrichten“, legen Sie Ihr Passwort fest und geben Sie den Code ein, der per E-Mail kommt.", "Dort laden Sie Ihren Reisepass hoch, die Seite mit dem Foto."] },
    { titel: "WhatsApp-Gruppe ankündigen", tun: "Sagt der Kunde Nein, ist das in Ordnung. Drück dann im letzten Schritt auf „Kunde möchte keine Gruppe“.",
      sagen: ["Ich erstelle direkt im Anschluss eine WhatsApp-Gruppe für uns alle. Dort stellen Sie jederzeit kurze Fragen, und wir lösen sie sofort. Alles Schriftliche bekommen Sie zusätzlich per E-Mail. Ist das für Sie in Ordnung?"] },
    { titel: "Verabschieden", tun: "Merk dir den Tag der Überweisung. Den trägst du gleich unter „Ergebnis eintragen“ ein.",
      sagen: ["Vielen Dank, dann gebe ich der Buchhaltung den Tag weiter. Noch einmal herzlichen Glückwunsch, ich freue mich auf unseren gemeinsamen Weg!"] },
  ];
}
export interface AnnahmeFrage { frage: string; antwort: string }
export function annahmeFragen(e: Pick<AnnahmeEin, "honorarSatz">): AnnahmeFrage[] {
  return [
    { frage: "Wann kommt das Geld?", antwort: "Zuerst kommen Ihre Gesellschaft und Ihr Konto, dann stellen wir den Antrag. Sie sehen jeden Schritt in Ihrem Portal. Sobald ein Tag wirklich feststeht, sage ich ihn Ihnen sofort." },
    { frage: "Muss ich das Erfolgshonorar jetzt schon zahlen?", antwort: e.honorarSatz },
    { frage: "Kann ich später überweisen?", antwort: "Nennen Sie mir bitte den Tag, dann gebe ich ihn der Buchhaltung weiter. In der Zwischenzeit bereiten wir schon alles für Sie vor." },
    { frage: "Wie komme ich in mein Portal?", antwort: "Über die E-Mail „Ihr persönlicher Zugang zu FIAON Global“. Der Link darin gilt sieben Tage. Danach melden Sie sich auf fiaon.com/business/login mit E-Mail, Passwort und Code an." },
  ];
}
export const ANNAHME_ACHTUNG = "Am Anfang brauchen wir von jedem Kunden nur zwei Dinge: erst die Zahlung, dann den Reisepass. Frag nach nichts anderem, der Rest kommt nach der Zahlung. Dein Satz heißt: „Ihre Finanzierungsanfrage ist angenommen.“ Sag nicht „genehmigt“ oder „bewilligt“, und nenn keinen Tag für die Auszahlung.";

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
      "Offen sind nur zwei Punkte: erst die Zahlung, dann der Reisepass. Alles andere kommt erst nach der Zahlung.",
    ],
    sagen: ["Herzlichen Glückwunsch, Ihre Finanzierungsanfrage ist angenommen! Den ganzen Leitfaden findest du auf deiner Startseite im Block „Glückwunsch-Anrufe“."],
  };
}

// ── Die zwei Punkte am Anfang ────────────────────────────────────────────────
/** Erst die Zahlung, dann der Reisepass — sonst nichts (Justin, 31.12.2026). Nur eine unzustellbare Mail kommt als dritte Zeile dazu. */
export function annahmeStand(e: { rechnung: string; bezahlt: boolean; passDa: boolean; mailWeg: boolean }): { text: string; ton: "gut" | "warn" }[] {
  return [
    { ton: e.bezahlt ? "gut" : "warn", text: e.bezahlt ? "Zahlung: Die Rechnung ist bezahlt." : `Zahlung: Die Rechnung über ${e.rechnung} ist offen. Das ist der erste Punkt.` },
    { ton: e.passDa ? "gut" : "warn", text: e.passDa ? "Reisepass: Er ist da." : "Reisepass: Den lädt der Kunde danach in seinem Portal hoch." },
    ...(e.mailWeg ? [{ ton: "warn" as const, text: "Die Glückwunsch-Mail kam nicht an. Lass dir die richtige E-Mail-Adresse geben." }] : []),
  ];
}

// ── Was die Seite braucht ────────────────────────────────────────────────────
export interface AnnahmeKarte {
  frist: string; fristText: string; versucht: boolean; bezahlt: boolean;
  stand: { text: string; ton: "gut" | "warn" }[];
  leitfaden: AnnahmeSchritt[]; fragen: AnnahmeFrage[];
  gruppe: { name: string; text: string; mitglieder: string[]; erledigt: string | null };
  akte: string;
  /** E-688: Der Kunde wurde erreicht und das Ergebnis steht drin. Erst dann öffnet sich der Schritt „WhatsApp-Gruppe“. */
  erreicht: boolean;
  /** E-688: „Nicht erreicht“ → E-Mail und WhatsApp mit einem Klick. null = nichts zu senden (bezahlt, keine Rechnung). */
  verpasst: VerpasstAngebot | null;
  /** E-688: die letzte WhatsApp des Kunden seit der Annahme („Um 14:10 Uhr auf WhatsApp: „…““) — null = noch keine. */
  antwort: string | null;
}
/**
 * Was der Knopf bei „Nicht erreicht“ tut. `weg`: „auto“ = die Plattform schickt die WhatsApp selbst, „selbst“ = WhatsApp öffnet sich mit dem
 * fertigen Text (solange Meta die Vorlage noch nicht freigegeben hat), null = keine Nummer. `heute` = heute schon gesendet (Uhrzeit).
 */
export interface VerpasstAngebot {
  mail: { an: string; heute: string | null } | null;
  wa: { weg: "auto" | "selbst"; link: string; heute: string | null } | null;
  betreff: string; mailText: string[]; waText: string;
}
/** Marken im Verlauf der Aufgabe (fiaon_betreiber_todo_beitraege.text) — daran erkennt der Server, was schon getan ist. */
export const ANNAHME_ERREICHT_VORNE = "Anruf: Erreicht";
export const ANNAHME_GRUPPE_FERTIG = "Gruppe: WhatsApp-Gruppe erstellt.";
export const ANNAHME_GRUPPE_KEINE = "Gruppe: Kunde möchte keine WhatsApp-Gruppe.";

// ── E-688: NICHT ERREICHT — E-Mail und WhatsApp mit einem Klick ───────────────
// Justin, 31.12.2026: „Baue ihm was, dass er, wenn er den Klienten nicht erreicht, automatisch eine E-Mail und WhatsApp senden kann.“
// Dieselbe Wortwahl wie in der Glückwunsch-Mail: „angenommen“, nie „genehmigt“; kein Betrag und kein Erfolgshonorar im Text (der Betrag steht
// auf der Rechnung). Der Neujahrsgruß richtet sich nach dem Tag, damit im Februar niemand einen guten Rutsch wünscht.
export const VERPASST_MAIL_VORNE = "Mail: Glückwunsch und Rechnung gesendet";
export const VERPASST_WA_VORNE = "WhatsApp: Glückwunsch und Rechnung";
export const VERPASST_VORLAGE = "fiaon_gl_annahme_verpasst";
/** Wer „Ohne Nachricht speichern“ drückt, will keine Nachricht: Dann schickt auch die Plattform keine. */
export const VERPASST_OHNE = "Nachricht: bewusst keine geschickt.";
/** Das Sicherheitsnetz: „1“ = eine vergessene Nachricht geht nach einer Viertelstunde von selbst hinaus, einmal je Kunde. Vorgabe AUS. */
export const VERPASST_AUTO_SCHALTER = "annahme_verpasst_auto";
export const VERPASST_AUTO_MINUTEN = 15;
/** „einen guten Rutsch ins neue Jahr“ (27.–31.12.), „ein gutes neues Jahr“ (1.–10.1.), Freitag „ein schönes Wochenende“, sonst „einen schönen Tag“. */
export function verpasstWunsch(jetzt: Date): string {
  const b = berlin(jetzt); const mt = b.iso.slice(5);
  if (mt >= "12-27") return "einen guten Rutsch ins neue Jahr";
  if (mt <= "01-10") return "ein gutes neues Jahr";
  return b.wt === 5 || b.wt === 6 ? "ein schönes Wochenende" : b.min >= 17 * 60 ? "einen schönen Abend" : "einen schönen Tag";
}
export interface VerpasstMail { betreff: string; preheader: string; titel: string; absaetze: string[]; knopf: string; danach: string[]; gruss: string }
export function verpasstMail(e: Pick<AnnahmeEin, "kunde" | "llc" | "bestand">, anrufer: string, wunsch: string): VerpasstMail {
  return {
    betreff: `Herzlichen Glückwunsch, ${e.kunde}`, preheader: "Ich habe gerade versucht, Sie anzurufen. Ihre Finanzierungsanfrage ist angenommen.", titel: "Herzlichen Glückwunsch!",
    absaetze: [
      `Guten Tag ${e.kunde},`,
      "ich habe gerade versucht, Sie anzurufen. Ich wollte Ihnen persönlich gratulieren: Ihre Finanzierungsanfrage ist angenommen.",
      "Wenn Sie so freundlich wären, überweisen Sie bitte zeitnah die Gründungskosten. Über den Knopf kommen Sie direkt zu allen Zahlungsdaten. Die Rechnung liegt auch als PDF im Anhang.",
    ],
    knopf: "Zur Rechnung",
    danach: [
      `Während Sie die Zahlung tätigen, bereiten wir schon alles für Sie vor: Ihre US-Telefonnummer, Ihre US-Adresse mit Post-Service und Ihre ${e.llc}.`,
      "Für wann darf ich der Buchhaltung melden, dass die Zahlung eingeht? Und wann passt Ihnen ein kurzer Anruf? Eine kurze Antwort auf diese E-Mail genügt.",
      `Ich wünsche Ihnen ${wunsch} und freue mich auf Ihre Rückmeldung.`,
    ],
    gruss: `Herzliche Grüße\n${anrufer}\nFIAON Global`,
  };
}
/** Der freie WhatsApp-Text (24-Stunden-Fenster offen, oder vom eigenen Handy). Die Vorlage bei Meta trägt denselben Wortlaut mit Knopf statt Link. */
export function verpasstWhatsApp(kunde: string, anrufer: string, zahlungsseite: string, wunsch: string): string {
  return [
    `Guten Tag ${kunde},`,
    `hier ist ${anrufer} von FIAON Global. Ich habe gerade versucht, Sie anzurufen, denn ich wollte Ihnen persönlich gratulieren: Ihre Finanzierungsanfrage ist angenommen. Herzlichen Glückwunsch!`,
    `Ihre Rechnung finden Sie hier: ${zahlungsseite}\nSobald Ihre Zahlung da ist, legen wir los.`,
    `Wann darf ich Sie anrufen? Schreiben Sie mir hier eine Uhrzeit. Ich wünsche Ihnen ${wunsch} und freue mich auf Ihre Rückmeldung.`,
  ].join("\n\n");
}

// ── Die Übergabe: Konto und Karte (nach der EIN) ─────────────────────────────
/** Justin, 31.12.2026: Ist die Firma gegründet und die EIN da, eröffnet das Konto-Team mit dem Kunden Konto (Airwallex) und Karte (Mercury). */
export function kontoAuftragText(e: { gesellschaft: string; kunde: string }): { titel: string; text: string } {
  return {
    titel: `Konto und Karte eröffnen: ${e.gesellschaft || e.kunde}`.slice(0, 160),
    text: [
      `Die Gründung ist fertig und die US-Steuernummer (EIN) ist da. Jetzt eröffnest du mit ${e.kunde} zusammen das US-Konto und die Kreditkarte.`,
      "", "So geht es:",
      "1. Öffne die Akte und schick die Konto-Mail für Airwallex (Geschäftskonto).",
      "2. Ruf den Kunden an und geh den Antrag gemeinsam durch. Er tippt, du begleitest. Hängt er an einem Feld, klick in der Akte unter „Konto-Hilfe“ auf „Hilfe schicken“.",
      "3. Schick danach die Karten-Mail für Mercury (Kreditkarte).",
      "4. Trag im Fahrplan bei „US-Geschäftskonto“ ein, wie weit ihr seid. Steht dort „erledigt“, geht diese Aufgabe von selbst zu.",
      "", "Kurze Fragen klärt ihr in der WhatsApp-Gruppe des Kunden. Alles Schriftliche geht zusätzlich per E-Mail.",
    ].join("\n"),
  };
}
