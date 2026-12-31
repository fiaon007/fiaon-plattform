/**
 * E-677 (31.12.2026) — DIE ANNAHME-MAIL MIT GLÜCKWUNSCH, nur mit Prüfvorbehalt (E-540).
 * E-680 (31.12.2026, Justin: „viel visuell schöner“): großes Bild, die angenommene Finanzierungsanfrage als Karte, nummerierte Schritte in der Reihenfolge Telefonnummer,
 * Gesellschaft, Konto und Karten, Finanzierung, und die Person, die jetzt anruft (shared/fiaon-annahme-anruf.ts).
 *
 * Justin: „herzlichen Glückwunsch zu Ihrer Vertragsannahme … dass wir auf die Finanzierung aufbauen und die Leute dort abholen und die
 * Gründungskosten direkt verrechnen“. Die Mail geht beim Klick auf „Auftrag annehmen“ automatisch raus und IST unsere Annahme (Ziffer 9
 * Absatz 1): Der Satz „nehmen ihn hiermit an“ steht darum immer im ersten Absatz, Vertrag und Rechnung hängen an, und ein vereinbartes
 * Widerrufsrecht steht wortgleich wie bisher in der Mail (§ 312f BGB).
 *
 * Muster „Nachbearbeitung“ wie E-540/E-662: Die Absätze baut weiter kapitalCBestaetigungAbsaetze (reine Funktion, Prüfstände); hier
 * bekommen sie nur Reihenfolge, Glückwunsch, die Finanzierungsanfrage, die Rechnung als ersten Schritt und fünf kurze Schritte.
 * Ohne Prüfvorbehalt bleibt jede Mail Zeichen für Zeichen, wie sie war.
 *
 * Ehrlich bleiben (E-680, Justin 31.12.2026: nicht „Ziel“, sondern „Finanzierungsanfrage angenommen“): FIAON nimmt die ANFRAGE an, den Kredit
 * genehmigt das Institut. Nie „genehmigt/bewilligt“ und kein Tag für eine Auszahlung (Wache: scripts/pruef-e677-annahme-mail.ts).
 * Das Erfolgshonorar steht im Vertrag im Anhang, nicht in dieser Mail (Justin 31.12.2026).
 */
import {
  KAPITAL_C_GARANTIE_NAME,
  kapitalCAnrede, kapitalCEur, kapitalCHeuteCents, kapitalCHonorarBeiAuszahlung, kapitalCHonorarBeiBuergschaft, kapitalCName, kapitalCUsd,
  type KapitalCKunde, type KapitalCParameter,
} from "./fiaon-global-angebot-kapital-c";

type Par = Pick<KapitalCParameter, "gruendungCents" | "fastTrackCents" | "erfolgCents" | "betragCents" | "bundesstaat"> &
  Partial<Pick<KapitalCParameter, "rahmenWahl" | "bestand" | "erfolgBeiAuszahlung" | "erfolgBeiBuergschaft" | "zahlungszielTage" | "erfolgZahlungszielTage">>;

/** E-680: Wer nach der Annahme anruft (Name aus der Datenbank, nie im Code). */
export interface AnnahmeAnrufer { name: string; mitAnrede: string }

export interface KapitalAnnahmeMail {
  betreff: string; preheader: string; titel: string; absaetze: string[]; knopf: string; knopfNach: number; knopfZeile?: string;
  punkte: { titel: string; text: string }[]; anhang?: { titel: string; absaetze: string[] }[];
  /** E-680: Bild, Karte mit der angenommenen Finanzierungsanfrage, Nummern-Schritte und „wer Sie anruft“ (MailBaustein.feier in server/mail/geruest.ts). */
  feier: { bild: string; bildAlt: string; auge: string; karte: { label: string; wert: string; unter: string }; schritteTitel: string; mensch?: { kuerzel: string; titel: string; text: string } };
}

export const ANNAHME_BILD = "https://fiaon.com/mail/annahme-glueckwunsch.jpg";
/** „Dipl.-Ing.“ im Feld Nachname ist ein Titel, kein Name — dann steht der ganze Name ohne „Herr“ da. */
const nurTitel = (n: string) => /^(dipl|dr|prof|mag|ing|msc|bsc|mba)\b/i.test(n.trim());
/** Steht im Feld Nachname nur ein Titel? Dann muss der Name im Gespräch geklärt werden. */
export const annahmeNameUnklar = (k: Pick<KapitalCKunde, "nachname">): boolean => nurTitel(String(k.nachname ?? ""));
/** „Herr Muster“ — ohne Anrede oder mit einem Titel statt Nachname: der ganze Name. */
export function annahmeAnsprache(k: Pick<KapitalCKunde, "anrede" | "vorname" | "nachname">): string {
  const nach = String(k.nachname ?? "").trim();
  return k.anrede && nach && !nurTitel(nach) ? `${k.anrede} ${nach}` : nurTitel(nach) ? String(k.vorname ?? "").trim() : kapitalCName(k);
}
const kuerzelVon = (n: string) => n.trim().split(/\s+/).filter(Boolean).map((t) => t[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join("").toUpperCase();

/** Titel, Absätze, Punkte und Zeile sind HTML (das Gerüst setzt sie roh ein) — alles aus Kundendaten und Vertragstexten läuft hier durch. */
const esc = (t: string) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** Woran der Satz zum Widerruf in den bisherigen Absätzen zu erkennen ist (KAPITAL_C_BESTAETIGUNG.absaetze, dritter Absatz). */
const WIDERRUF_ANFANG = "Sie können den Vertrag binnen vierzehn Tagen";

/** „490.000 US-$ (rund 457.470 €)“ — der gewählte Rahmen; ohne Wahl nur der Euro-Betrag des Vertrags. */
export function kapitalZielText(par: Pick<Par, "rahmenWahl" | "betragCents">): string {
  const eur = kapitalCEur(par.betragCents); const usd = Number(par.rahmenWahl?.gewaehltUsd ?? 0);
  return usd > 0 ? `${kapitalCUsd(usd)} (rund ${eur})` : eur;
}
export function zielKurz(par: Pick<Par, "rahmenWahl" | "betragCents">): string {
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
  /** E-680: wer den Kunden jetzt anruft; ohne Person entfällt die Karte. */
  anrufer?: AnnahmeAnrufer | null;
}): KapitalAnnahmeMail {
  const par = d.parameter; const llc = esc(ein.llc); const heute = kapitalCEur(kapitalCHeuteCents(par, ein.fastTrack)); const ziel = zielKurz(par);
  const nach = String(d.kunde.nachname ?? "").trim(); const voll = nurTitel(nach) ? String(d.kunde.vorname ?? "").trim() : kapitalCName(d.kunde);
  const wer = esc(annahmeAnsprache(d.kunde));
  const gruss = esc(nurTitel(nach) ? `Guten Tag ${voll}` : kapitalCAnrede(d.kunde));
  // Der Anhang-Satz (Absatz 2) und der Satz zum Widerruf bleiben im Wortlaut der bisherigen Bestätigung.
  const anhangSatz = ein.absaetze[1] ?? ""; const widerruf = ein.absaetze.find((x) => x.startsWith(WIDERRUF_ANFANG)) ?? null;
  const wofuer = par.bestand ? "die Übernahme Ihrer Gesellschaft, Konto und Karten" : ein.fastTrack ? "Gründung, Konto, Karten und Fast-Track" : "Gründung, Konto und Karten";
  const sofort = !(Number(par.zahlungszielTage ?? 0) > 0);
  const start = ein.reisepassFehlt ? "Sobald Ihre Zahlung und Ihr Reisepass da sind, legen wir los." : "Sobald Ihre Zahlung da ist, legen wir los.";
  const absaetze = [
    `${gruss}, wir haben Ihren Auftrag vom ${ein.eingegangen} geprüft und nehmen ihn hiermit an. Damit ist Ihre Finanzierungsanfrage über ${ziel} angenommen und Ihr Vertrag mit FIAON Global geschlossen. ${par.bestand ? `Wir kümmern uns jetzt um ${llc}` : `Wir gründen jetzt Ihre ${llc}`} und begleiten Ihre Finanzierung bis zur Auszahlung.`,
    `Ihr erster Schritt ist die Rechnung über <b>${heute}</b> für ${wofuer}. Sie liegt im Anhang${sofort ? " und ist sofort fällig" : ""}. Bitte begleichen Sie sie gleich heute. ${start}`,
    // Nach den Schritten: Garantie, Anhang, Fragen. Justin, 31.12.2026: Das Erfolgshonorar steht im Vertrag (Anhang), nicht in dieser ersten Mail.
    `Ihre Sicherheit: Für Ihre Finanzierung gilt unsere ${KAPITAL_C_GARANTIE_NAME} (Ziffer 4 Ihres Vertrags).`,
    esc(anhangSatz),
    "Haben Sie eine Frage, antworten Sie einfach auf diese E-Mail.",
  ];
  const vorrang = ein.fastTrack ? " Mit dem Fast-Track läuft Ihr Auftrag in jedem Schritt mit Vorrang." : "";
  const dazu = "Dazu gehören Ihre US-Adresse, Ihre Post als Scan im Portal und eine Assistenz für Anrufe und Termine.";
  const gesellschaft = par.bestand
    ? [{ titel: "Ihre Gesellschaft", text: `Wir prüfen die Unterlagen von ${llc}, bringen alles in Ordnung und bereiten vor, was Sie nur noch unterschreiben. Dazu bekommen Sie US-Telefonnummer, US-Adresse und eine Assistenz.` }]
    : [
      { titel: "Ihre US-Telefonnummer", text: "Als Erstes richten wir die US-Telefonnummer Ihrer Gesellschaft ein." },
      { titel: "Ihre US-Gesellschaft", text: `Wir prüfen den Namen ${llc}, melden Ihre Gesellschaft in ${par.bundesstaat} an und beantragen die US-Steuernummer der Firma (EIN). ${dazu}${vorrang}` },
    ];
  const a = ein.anrufer;
  return {
    // „Vertrag“ im Betreff: daran erkennt kapitalCZustellStand diese Mail bei Brevo.
    betreff: `Herzlichen Glückwunsch: Ihre Finanzierungsanfrage über ${ziel} ist angenommen (Vertrag ${d.ref})`,
    preheader: `Ihr Vertrag ist geschlossen. So geht es jetzt mit ${esc(ein.llc)} und Ihrer Finanzierung weiter.`,
    titel: `Herzlichen Glückwunsch,<br />${wer}`,
    absaetze, knopf: `Rechnung über ${heute} bezahlen`, knopfNach: 2,
    knopfZeile: `Per Überweisung oder QR-Code${ein.zweck ? `. Verwendungszweck: ${esc(ein.zweck)}` : ""}`,
    punkte: [
      { titel: ein.reisepassFehlt ? "Heute: Rechnung und Reisepass" : "Heute: Rechnung",
        text: ein.reisepassFehlt ? "Sie bezahlen die Rechnung und laden in „Mein Auftrag“ Ihren Reisepass hoch (Seite mit Foto). Mit Anmeldungen und Anträgen beginnen wir, sobald er vorliegt (Ziffer 7 Ihres Vertrags)." : "Sie bezahlen die Rechnung. Ihr Reisepass liegt uns schon vor." },
      ...gesellschaft,
      { titel: "Ihr US-Konto und Ihre US-Karten", text: "Wir bereiten Ihr Geschäftskonto und Ihre Kreditkarten vollständig vor. Sie prüfen und unterschreiben." },
      { titel: "Ihre Finanzierung", text: `Wir stellen Ihre Unterlagen zusammen, bereiten den Antrag über ${ziel} vollständig vor und begleiten Sie bis zur Auszahlung.` },
    ],
    feier: {
      bild: ANNAHME_BILD, bildAlt: "Herzlichen Glückwunsch", auge: "Ihre Prüfung ist erfolgreich abgeschlossen",
      karte: { label: "Ihre Finanzierungsanfrage ist angenommen", wert: ziel, unter: `für ${llc} · mit ${KAPITAL_C_GARANTIE_NAME}` },
      schritteTitel: "So geht es jetzt weiter",
      ...(a?.name ? { mensch: {
        kuerzel: esc(kuerzelVon(a.name)), titel: `${esc(a.mitAnrede || a.name)} ruft Sie in Kürze an`,
        text: "Sie gehen die ersten Schritte gemeinsam durch. Danach bekommen Sie Ihre eigene WhatsApp-Gruppe für kurze Fragen, direkt mit Ihrem Team. Alles Schriftliche kommt zusätzlich per E-Mail.",
      } } : {}),
    },
    ...(widerruf ? { anhang: [{ titel: "Ihr Widerrufsrecht", absaetze: [esc(widerruf)] }] } : {}),
  };
}
