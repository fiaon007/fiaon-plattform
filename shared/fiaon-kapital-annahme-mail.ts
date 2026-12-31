/**
 * E-677 (31.12.2026) — DIE ANNAHME-MAIL MIT GLÜCKWUNSCH, nur mit Prüfvorbehalt (E-540).
 *
 * Justin: „herzlichen Glückwunsch zu Ihrer Vertragsannahme … dass wir auf die Finanzierung aufbauen und die Leute dort abholen und die
 * Gründungskosten direkt verrechnen“. Die Mail geht beim Klick auf „Auftrag annehmen“ automatisch raus und IST unsere Annahme (Ziffer 9
 * Absatz 1): Der Satz „nehmen ihn hiermit an“ steht darum immer im ersten Absatz, Vertrag und Rechnung hängen an, und ein vereinbartes
 * Widerrufsrecht steht wortgleich wie bisher in der Mail (§ 312f BGB).
 *
 * Muster „Nachbearbeitung“ wie E-540/E-662: Die Absätze baut weiter kapitalCBestaetigungAbsaetze (reine Funktion, Prüfstände); hier
 * bekommen sie nur Reihenfolge, Glückwunsch, das Ziel der Finanzierung, die Rechnung als ersten Schritt und vier kurze Schritte.
 * Ohne Prüfvorbehalt bleibt jede Mail Zeichen für Zeichen, wie sie war.
 *
 * Ehrlich bleiben: Der AUFTRAG ist angenommen, die Finanzierung ist das ZIEL. Nie „Ihre Finanzierung ist genehmigt/bewilligt“ und kein
 * Tag für eine Auszahlung (Wache: scripts/pruef-e677-annahme-mail.ts).
 */
import {
  kapitalCAnrede, kapitalCEur, kapitalCHeuteCents, kapitalCHonorarBeiAuszahlung, kapitalCHonorarBeiBuergschaft, kapitalCName, kapitalCUsd,
  type KapitalCKunde, type KapitalCParameter,
} from "./fiaon-global-angebot-kapital-c";

type Par = Pick<KapitalCParameter, "gruendungCents" | "fastTrackCents" | "erfolgCents" | "betragCents" | "bundesstaat"> &
  Partial<Pick<KapitalCParameter, "rahmenWahl" | "bestand" | "erfolgBeiAuszahlung" | "erfolgBeiBuergschaft" | "zahlungszielTage" | "erfolgZahlungszielTage">>;

export interface KapitalAnnahmeMail {
  betreff: string; preheader: string; titel: string; absaetze: string[]; knopf: string; knopfNach: number; knopfZeile?: string;
  punkte: { titel: string; text: string }[]; ziel: { label: string; wert: string }; anhang?: { titel: string; absaetze: string[] }[];
}

/** Titel, Absätze, Punkte und Zeile sind HTML (das Gerüst setzt sie roh ein) — alles aus Kundendaten und Vertragstexten läuft hier durch. */
const esc = (t: string) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** Woran der Satz zum Widerruf in den bisherigen Absätzen zu erkennen ist (KAPITAL_C_BESTAETIGUNG.absaetze, dritter Absatz). */
const WIDERRUF_ANFANG = "Sie können den Vertrag binnen vierzehn Tagen";

/** „490.000 US-$ (rund 457.470 €)“ — der gewählte Rahmen; ohne Wahl nur der Euro-Betrag des Vertrags. */
export function kapitalZielText(par: Pick<Par, "rahmenWahl" | "betragCents">): string {
  const eur = kapitalCEur(par.betragCents); const usd = Number(par.rahmenWahl?.gewaehltUsd ?? 0);
  return usd > 0 ? `${kapitalCUsd(usd)} (rund ${eur})` : eur;
}
function zielKurz(par: Pick<Par, "rahmenWahl" | "betragCents">): string {
  const usd = Number(par.rahmenWahl?.gewaehltUsd ?? 0); return usd > 0 ? kapitalCUsd(usd) : kapitalCEur(par.betragCents);
}
/** Wann das Erfolgshonorar kommt — dieselben drei Fälle wie Ziffer 6 Absatz 2 des Vertrags. */
export function kapitalHonorarSatz(par: Par): string {
  const h = kapitalCEur(par.erfolgCents); const heute = "Heute ist nur die Rechnung im Anhang fällig.";
  if (kapitalCHonorarBeiAuszahlung(par)) return `${heute} Das Erfolgshonorar von ${h} berechnen wir erst, wenn Ihre Finanzierung auf dem Geschäftskonto eingegangen ist.`;
  if (kapitalCHonorarBeiBuergschaft(par) || par.bestand?.erfolgBei === "buergschaft") return `${heute} Das Erfolgshonorar von ${h} berechnen wir erst, wenn die Bürgschaft für Ihre Finanzierung ausgestellt ist.`;
  if (par.bestand) return `${heute} Das Erfolgshonorar von ${h} berechnen wir, sobald Ihre Gesellschaft übernommen und bankfertig ist.`;
  return `${heute} Das Erfolgshonorar von ${h} berechnen wir, sobald Ihre Gesellschaft beim Bundesstaat eingetragen ist.`;
}

export function kapitalAnnahmeMail(d: { ref: string; kunde: Pick<KapitalCKunde, "anrede" | "vorname" | "nachname">; parameter: Par }, ein: {
  /** Die fertigen Absätze aus kapitalCBestaetigungAbsaetze (mit pruefEingegangen, Widerruf-Tausch inklusive). */
  absaetze: string[];
  llc: string; fastTrack: boolean; reisepassFehlt: boolean;
  /** Der Tag des Auftrags, TT.MM.JJJJ. */
  eingegangen: string;
  /** Verwendungszweck der Rechnung, wenn schon vergeben. */
  zweck: string | null;
}): KapitalAnnahmeMail {
  const par = d.parameter; const llc = esc(ein.llc); const heute = kapitalCEur(kapitalCHeuteCents(par, ein.fastTrack)); const ziel = zielKurz(par);
  const wer = esc(d.kunde.anrede && d.kunde.nachname ? `${d.kunde.anrede} ${String(d.kunde.nachname).trim()}` : kapitalCName(d.kunde));
  // Der Anhang-Satz (Absatz 2) und der Satz zum Widerruf bleiben im Wortlaut der bisherigen Bestätigung.
  const anhangSatz = ein.absaetze[1] ?? ""; const widerruf = ein.absaetze.find((x) => x.startsWith(WIDERRUF_ANFANG)) ?? null;
  const wofuer = par.bestand ? "die Übernahme Ihrer Gesellschaft, Konto und Karten" : ein.fastTrack ? "Gründung, Konto, Karten und Fast-Track" : "Gründung, Konto und Karten";
  const sofort = !(Number(par.zahlungszielTage ?? 0) > 0);
  const start = ein.reisepassFehlt ? "Sobald Ihre Zahlung und Ihr Reisepass da sind, legen wir los." : "Sobald Ihre Zahlung da ist, legen wir los.";
  const absaetze = [
    `${esc(kapitalCAnrede(d.kunde))}, wir haben Ihren Auftrag vom ${ein.eingegangen} geprüft und nehmen ihn hiermit an. Damit ist Ihr Vertrag mit FIAON Global geschlossen.`,
    `Ab jetzt arbeiten wir an Ihrem Ziel: einer Finanzierung über <b>${kapitalZielText(par)}</b> für ${par.bestand ? "Ihre Gesellschaft" : "Ihre neue US-Gesellschaft"} ${llc}. ${par.bestand ? "Zuerst machen wir Ihre Gesellschaft bereit für die Bank." : "Die Gesellschaft ist die Grundlage dafür, deshalb beginnen wir mit der Gründung."}`,
    `Ihr erster Schritt ist die Rechnung über <b>${heute}</b> für ${wofuer}. Sie liegt im Anhang${sofort ? " und ist sofort fällig" : ""}. ${start}`,
    // Nach den Schritten: Honorar offen gesagt, Anhang, kein Telefontermin nötig.
    kapitalHonorarSatz(par),
    esc(anhangSatz),
    "Für den Start brauchen Sie keinen Telefontermin. Haben Sie eine Frage, antworten Sie einfach auf diese E-Mail.",
  ];
  const gesellschaft = par.bestand
    ? { titel: "2. Ihre Gesellschaft", text: `Wir prüfen die Unterlagen von ${llc}, bringen alles in Ordnung und bereiten vor, was Sie nur noch unterschreiben.` }
    : { titel: "2. Ihre US-Gesellschaft", text: `Wir prüfen den Namen ${llc}, melden Ihre Gesellschaft in ${par.bundesstaat} an und beantragen die US-Steuernummer der Firma (EIN).${ein.fastTrack ? " Mit dem Fast-Track läuft Ihr Auftrag in jedem Schritt mit Vorrang." : ""}` };
  return {
    // „Vertrag“ im Betreff: daran erkennt kapitalCZustellStand diese Mail bei Brevo.
    betreff: `Herzlichen Glückwunsch zu Ihrer Vertragsannahme: Ihr Weg zu ${ziel} (${d.ref})`,
    preheader: `Ihr Auftrag ist angenommen. Ihr Ziel: ${ziel}. So geht es jetzt weiter.`,
    titel: `Herzlichen Glückwunsch zu Ihrer Vertragsannahme, ${wer}`,
    absaetze, knopf: `Rechnung über ${heute} bezahlen`, knopfNach: 3,
    knopfZeile: `Per Überweisung oder QR-Code${ein.zweck ? `. Verwendungszweck: ${esc(ein.zweck)}` : ""}`,
    punkte: [
      { titel: ein.reisepassFehlt ? "1. Heute: Rechnung und Reisepass" : "1. Heute: Rechnung",
        text: ein.reisepassFehlt ? "Sie bezahlen die Rechnung und laden in „Mein Auftrag“ Ihren Reisepass hoch (Seite mit Foto). Mit Anmeldungen und Anträgen beginnen wir, sobald er vorliegt (Ziffer 7 Ihres Vertrags)." : "Sie bezahlen die Rechnung. Ihr Reisepass liegt uns schon vor." },
      gesellschaft,
      { titel: "3. Konto und Karten", text: "Wir bereiten Ihr Geschäftskonto und Ihre Karten vollständig vor. Sie prüfen und unterschreiben." },
      { titel: "4. Ihre Finanzierung", text: `Wir stellen Ihre Unterlagen zusammen, bereiten den Antrag über ${ziel} vollständig vor und begleiten Sie bis zur Auszahlung.` },
    ],
    ziel: { label: "Ihr Ziel: Finanzierung über", wert: kapitalZielText(par) },
    ...(widerruf ? { anhang: [{ titel: "Ihr Widerrufsrecht", absaetze: [esc(widerruf)] }] } : {}),
  };
}
