// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — LEADS NUR NOCH ÜBER E-MAIL UND WHATSAPP: ERST DIE PRÜFUNG, ANRUF NUR BEI HILFE-WUNSCH (E-692, 31.12.2026)
//
// Justin 31.12.2026: „Der Ablauf jetzt ist so, die Leads werden nur noch über E-Mail und WhatsApp bespielt …“ und „Ja alle auf
// zuerst Prüfung DANN Call oder Meeting (nur wenn der Klient WIRKLICH Hilfe benötigt)“.
//
// VORHER: Jede neue Anfrage war sofort eine dringende Aufgabe „bittet um einen Anruf“, mit Meldung, Erinnerungen nach 15, 60 und
// 120 Minuten und einem Rückruf für die Vertretung.
// NACHHER: Wer seine Prüfung per E-Mail oder WhatsApp bekommt, ist keine Anruf-Aufgabe mehr. Eine Aufgabe entsteht erst, wenn der
// Lead Hilfe möchte oder wenn ihn unsere Nachrichten nicht erreichen.
//
// DER LEITSATZ: Verspricht eine Nachricht dem Lead einen Anruf, gibt es dazu immer eine Aufgabe. Verspricht sie keinen, gibt es keine.
//
// Diese Datei ist REIN (Server, Seite und Prüfstand): die Weiche am Eingang, „läuft die Prüfung noch?“, das Urteil des
// Sicherheitsnetzes, das Urteil beim Aufräumen und jeder Satz dazu. Gelesen und geschrieben wird in
// server/lib/fiaon-lead-ohne-anruf.ts und server/lib/fiaon-lead-anruf-aufraeumen.ts.
// Schalter: fiaon_settings.lead_anruf_neu_an (Vorgabe AUS = dieser Ablauf; AN = der Ablauf bis 31.12.2026).
// Bewusst ohne Importe: Anrufseite und Startseite im Browser nehmen von hier nur die Sätze.
// ═══════════════════════════════════════════════════════════════════════════

// ── Die Gründe an der Takt-Zeile (fiaon_lead_takt.t1_grund) ─────────────────
/** Der Lead bekommt seine Prüfung per E-Mail. */
export const OHNE_ANRUF_GRUND = "Prüfung per E-Mail und WhatsApp, kein Anruf nötig (E-692)";
/** Der Lead hat auf WhatsApp angefangen: Mara führt ihn in die Prüfung. */
export const OHNE_ANRUF_GRUND_WA = "Mara führt ihn auf WhatsApp in die Prüfung, kein Anruf nötig (E-692)";

export type OhneAnrufArt = "mail" | "whatsapp" | "laeuft";
export function ohneAnrufGrund(art: OhneAnrufArt): string {
  return art === "whatsapp" ? OHNE_ANRUF_GRUND_WA : OHNE_ANRUF_GRUND;
}

/** Was im Verlauf der Firma und auf der Anruf-Karte steht — so, dass jede und jeder im Team es sofort versteht. */
export const OHNE_ANRUF_VERLAUF: Readonly<Record<OhneAnrufArt, string>> = {
  mail: "Zuerst die Prüfung: Der Lead bekommt sie per E-Mail, danach erinnern E-Mail und WhatsApp. Du musst nicht anrufen. Möchte er Hilfe, bekommst du eine Aufgabe.",
  whatsapp: "Zuerst die Prüfung: Mara führt den Lead auf WhatsApp dorthin. Du musst nicht anrufen. Möchte er Hilfe, bekommst du eine Aufgabe.",
  laeuft: "Der Lead hat sich noch einmal gemeldet. Seine Prüfung läuft schon per E-Mail und WhatsApp. Du musst nicht anrufen. Möchte er Hilfe, bekommst du eine Aufgabe.",
};

/** Ein Gespräch wurde abgesagt, aber die Prüfung läuft weiter: Dann braucht es keinen Anruf. `bis` wie bei pruefungLaeuftBis. Rein. */
export const absageSatz = (bis: string | null): string =>
  `Prüfung läuft weiter: E-Mail und WhatsApp${bis && /^\d{4}-\d{2}-\d{2}$/.test(bis) ? ` bis ${bis.slice(8, 10)}.${bis.slice(5, 7)}.` : "."} Du musst nicht neu vereinbaren.`;
/** Hat diese Verlaufszeile (Eingang oder Absage) die Karte bewusst OHNE Wiedervorlage gelassen? Für „Karten trennen“. Rein. */
export const istRuhigeZeile = (notiz: unknown): boolean => /Du musst nicht (?:anrufen|neu vereinbaren)\./.test(String(notiz ?? ""));

// ═══════════════════════════════════════════════════════════════════════════
// 1. DIE WEICHE AM EINGANG — Prüfung (ohne Aufgabe) oder Anruf (mit Aufgabe, wie bisher)?
// Den gebuchten Termin und den Privat-Weg entscheidet globalAnfrageAnnehmen schon vorher; beides kommt hier nicht an.
// ═══════════════════════════════════════════════════════════════════════════
export interface EingangsLage {
  /** Schalter lead_anruf_neu_an: true = der Ablauf bis 31.12.2026 (jeder neue Lead ist eine Anruf-Aufgabe). */
  anrufNeuAn: boolean;
  /** Eine Partnerin oder ein Partner hat empfohlen — die Einladung an die empfohlene Person kündigt einen Anruf an. */
  empfehlung: boolean;
  /** Hat der Lead eine Zeit für den Rückruf genannt? */
  wunschzeit: boolean;
  /** website = Rückruf-Formular oder Honorarrechner; beide sagen „wir melden uns persönlich“. */
  kanal: "meta" | "whatsapp" | "website";
  /** Läuft zu diesem Menschen schon eine Prüfung (Seite offen, Plan ohne Stopp)? */
  pruefungLaeuft: boolean;
  /** Kann gleich seine eigene Prüfungsseite entstehen (selbstSeiteMoeglich)? */
  seite: { ja: true } | { ja: false; grund: string };
  /** WhatsApp: eine Nummer aus Deutschland, Österreich oder der Schweiz (nur dort führt Mara in die Prüfung). */
  dach: boolean;
  /** WhatsApp: antwortet Mara gerade selbst? */
  maraAn: boolean;
}
export type EingangsWeg = { weg: "pruefung"; art: OhneAnrufArt; grund: string } | { weg: "anruf"; grund: string };

export function eingangsWeg(l: EingangsLage): EingangsWeg {
  if (l.anrufNeuAn) return { weg: "anruf", grund: "Schalter „Anruf bei neuen Leads“ ist an" };
  // Was einen Anruf verspricht, bekommt eine Aufgabe — egal, ob daneben eine Prüfung läuft.
  if (l.empfehlung) return { weg: "anruf", grund: "Empfehlung: Die Einladung kündigt einen Anruf an" };
  if (l.wunschzeit) return { weg: "anruf", grund: "Der Lead hat eine Zeit für den Rückruf genannt" };
  if (l.kanal === "website") return { weg: "anruf", grund: "Anfrage über die Website: Dort steht, dass wir uns persönlich melden" };
  if (l.pruefungLaeuft) return { weg: "pruefung", art: "laeuft", grund: "Die Prüfung läuft schon" };
  if (l.kanal === "whatsapp") {
    if (!l.dach) return { weg: "anruf", grund: "WhatsApp aus einem anderen Land: Dort führt Mara nicht in die Prüfung" };
    if (!l.maraAn) return { weg: "anruf", grund: "Mara antwortet gerade nicht selbst auf WhatsApp" };
    return { weg: "pruefung", art: "whatsapp", grund: "Mara führt auf WhatsApp in die Prüfung" };
  }
  if (!l.seite.ja) return { weg: "anruf", grund: `Keine eigene Prüfungsseite möglich: ${l.seite.grund}` };
  return { weg: "pruefung", art: "mail", grund: "Die Prüfung kommt per E-Mail" };
}

// ═══════════════════════════════════════════════════════════════════════════
// 2. LÄUFT DIE PRÜFUNG NOCH? — eine Regel für Dialer, Startseite, Raum Firmen, Absage und Aufräumen
// ═══════════════════════════════════════════════════════════════════════════
export interface PruefungsLage {
  /** Status der Seite, wie er in der Datenbank steht (offen, eingereicht, angenommen, abgelaufen, zurueckgezogen …). */
  status: string;
  /** Letzter Tag der Reservierung (JJJJ-MM-TT). */
  gueltigBis: string | null;
  /** Der Erinnerungsplan (E-Mail und WhatsApp) — null = es gibt noch keine Zeile, die Prüf-Mail ist gerade unterwegs. */
  plan: { gestoppt: boolean; verlaengert: boolean } | null;
  /**
   * Nur ohne Plan-Zeile von Belang: Seite oder Prüf-Mail sind erst wenige Stunden alt und der Lead-Weg ist nicht gestoppt — der Plan
   * entsteht gerade. Eine ältere Seite ohne Plan erinnert niemand mehr, sie läuft also nicht.
   */
  unterwegs: boolean;
}
const TAG_MS = 86_400_000;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const tage = (von: string, bis: string): number => Math.round((Date.parse(`${bis}T12:00:00Z`) - Date.parse(`${von}T12:00:00Z`)) / TAG_MS);

/**
 * Läuft diese Prüfung (E-Mail und WhatsApp erinnern noch)? `bis` = letzter Tag der Reservierung, null = gerade ohne festen Tag: Nach
 * dem Ende öffnet der Plan die Seite einmal wieder (drei Tage später für sieben Tage) — in dieser Lücke läuft er weiter.
 * `wiederHoechstens` = so viele Tage nach dem Ende kann er das noch (ERINNERUNG_VORGABE.wiederHoechstens). Rein.
 */
export function pruefungLaeuftBis(l: PruefungsLage, heute: string, wiederHoechstens: number): { laeuft: boolean; bis: string | null } {
  const nein = { laeuft: false, bis: null } as const;
  if (l.status !== "offen" && l.status !== "abgelaufen") return nein;
  if (l.plan ? l.plan.gestoppt : !l.unterwegs) return nein;
  if (!l.gueltigBis || !ISO.test(l.gueltigBis)) return nein;
  if (l.gueltigBis >= heute) return l.status === "offen" ? { laeuft: true, bis: l.gueltigBis } : nein;
  // Vorbei: Nur ein laufender, noch nicht verlängerter Plan öffnet die Seite noch einmal (erinnerungWahl).
  if (!l.plan || l.plan.verlaengert || tage(l.gueltigBis, heute) > wiederHoechstens) return nein;
  return { laeuft: true, bis: null };
}

/** „14.01.“ aus JJJJ-MM-TT. */
export const pruefTagKurz = (iso: string): string => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
/** Der eine Satz zur ruhigen Gruppe — Dialer, Startseite, Raum Firmen und Verlauf sagen dasselbe. Rein. */
export function pruefungLaeuftSatz(l: { bis: string | null; vorbereitung?: boolean }): string {
  if (l.vorbereitung) return "Prüfung wird gerade vorbereitet";
  return `Prüfung läuft: E-Mail und WhatsApp${l.bis && ISO.test(l.bis) ? ` bis ${pruefTagKurz(l.bis)}` : ""}`;
}

/** Ein Lead mit laufender Prüfung, wie ihn Dialer, Startseite und Raum Firmen brauchen (pruefungenLesen). */
export interface LaufendePruefung {
  anfrageId: number | null;
  angebotId: number | null;
  ref: string | null;
  /** Letzter Tag der Reservierung, null = ohne festen Tag. */
  bis: string | null;
  /** Die ersten Stunden nach dem Eingang: Die Seite entsteht gerade. */
  vorbereitung: boolean;
  /** Es gibt eine offene Aufgabe zu diesem Lead (Rückruf gewünscht, Nachricht ohne Antwort, Kontaktweg klären) — dann bleibt er oben. */
  hilfe: boolean;
}
/** Ruhig = die Prüfung läuft und niemand wartet auf uns. Rein. */
export const istRuhig = (p: Pick<LaufendePruefung, "hilfe"> | null | undefined): boolean => !!p && !p.hilfe;

/** Er hat ausdrücklich um einen Anruf gebeten. `zeit` = seine Wunschzeit in seinen Worten. */
export interface RufWunsch { am: string; zeit: string | null }
/**
 * Steht seine Bitte um einen Anruf noch offen? `bitte` = die Rückruf-Bitte über seinen Link (mit ihrer Verlaufszeile), `weg` = der zuletzt
 * gewählte Gesprächsweg auf WhatsApp: Wählt er danach WhatsApp oder E-Mail, gilt „telefonieren“ nicht mehr. `seitherMs` = der letzte Anruf,
 * die letzte Notiz oder ein gebuchtes Gespräch. Dialer und Startseite lesen dieselbe Regel. Rein.
 */
export function rufWunschOffen(e: { bitteAm: string | null; bitte: string | null; wegAm: string | null; weg: string | null }, seitherMs: number): RufWunsch | null {
  const ms = (x: string | null): number => { const t = x ? new Date(x).getTime() : NaN; return Number.isFinite(t) ? t : 0; };
  const bitteMs = ms(e.bitteAm), wegMs = /Telefon/i.test(String(e.weg ?? "")) ? ms(e.wegAm) : 0;
  const am = Math.max(bitteMs, wegMs);
  if (!am || am <= seitherMs) return null;
  return { am: new Date(am).toISOString(), zeit: bitteMs >= wegMs ? /\(Wunschzeit: (.+?)\) —/.exec(String(e.bitte ?? ""))?.[1]?.trim() ?? null : null };
}

// ═══════════════════════════════════════════════════════════════════════════
// 3. DAS SICHERHEITSNETZ — kein Lead geht verloren
// ═══════════════════════════════════════════════════════════════════════════
export interface NetzLage {
  /** Die Leitung oder die Lage sagt „nie anrufen“ — der Grund als Wort (Test, Kontakt-Sperre, Absage, Klient, Privat), sonst null. */
  ausgenommen: string | null;
  /** Es gibt schon eine Aufgabe zu diesem Lead (offen oder erledigt). */
  aufgabe: boolean;
  /** Ein Gespräch ist gebucht oder geführt, oder es hat schon jemand angerufen. */
  gespraech: boolean;
  /** Die Prüf-Mail oder die Willkommens-Mail ist hinausgegangen. */
  mailRaus: boolean;
  /** Diese Mail kam unzustellbar zurück. */
  mailZurueck: boolean;
  /** Es gibt einen WhatsApp-Verlauf mit diesem Lead (seit dem Eingang, ohne fehlgeschlagene Nachrichten). */
  whatsapp: boolean;
  /** Der Lead kennt seine Prüfungsseite: Er hat sie selbst geöffnet, oder er hat sie schon gestartet. */
  seiteBekannt: boolean;
  /** E-695: Seine Seite ist noch offen, aber es läuft kein Erinnerungsplan dazu. Dann ist „er kennt seine Seite“ kein Kontakt. */
  seiteOhnePlan?: boolean;
}
export type NetzArt = "ohne_weg" | "unzustellbar" | "ohne_erinnerung";
export type NetzUrteil = { greift: true; art: NetzArt } | { greift: false; grund: string };

/**
 * Braucht dieser Lead doch einen Anruf? Aufgerufen für neue Leads ab V.netzStunden nach dem Eingang. Eine Prüfungsseite, von der der
 * Lead nichts weiß (keine Mail hinaus, nie geöffnet), zählt nicht als Kontakt. Rein.
 */
export function netzUrteil(l: NetzLage): NetzUrteil {
  if (l.ausgenommen) return { greift: false, grund: l.ausgenommen };
  if (l.aufgabe) return { greift: false, grund: "es gibt schon eine Aufgabe" };
  if (l.gespraech) return { greift: false, grund: "Gespräch gebucht oder schon angerufen" };
  if (l.whatsapp) return { greift: false, grund: "erreichbar über WhatsApp" };
  if (l.mailZurueck) return { greift: true, art: "unzustellbar" };
  if (l.mailRaus) return { greift: false, grund: "die Mail ist hinaus" };
  if (l.seiteBekannt && l.seiteOhnePlan) return { greift: true, art: "ohne_erinnerung" };
  if (l.seiteBekannt) return { greift: false, grund: "der Lead kennt seine Prüfungsseite" };
  return { greift: true, art: "ohne_weg" };
}

/** Der Titel der Aufgabe aus dem Sicherheitsnetz. */
export const netzTitel = (anzeige: string): string => `FIAON Global: ${anzeige}: Kontaktweg klären, bitte anrufen`;

/** Warum bekam er nichts? Ein Satz aus dem Grund, den Willkommen oder Prüfungsseite hinterlassen haben. Rein. */
export function netzGrundSatz(e: { art: NetzArt; stunden: number; vermerkt: string | null }): string {
  if (e.art === "unzustellbar") return "Seine Prüf-Mail kam unzustellbar zurück, und über WhatsApp erreichen wir ihn auch nicht.";
  const warum = String(e.vermerkt ?? "").replace(/\s+/g, " ").trim().replace(/[.;:,\s]+$/, "").slice(0, 160);
  if (e.art === "ohne_erinnerung") return `Er hat seine Prüfung selbst geöffnet, bekommt aber seit ${e.stunden} Stunden keine Nachricht von uns${warum ? ` (${warum})` : ""}.`;
  return `Seit ${e.stunden} Stunden hat er weder seine Prüfung noch eine E-Mail oder WhatsApp von uns bekommen${warum ? ` (${warum})` : ""}.`;
}

/** Was der Mensch am Telefon tun soll. Rein. */
export const netzBitte = (art: NetzArt): string => art === "ohne_erinnerung"
  ? "Bitte kurz anrufen und fragen, ob er bei seiner Prüfung Hilfe braucht. Seine Angaben sind gespeichert. Das Ergebnis hältst du im Firmen-Cockpit fest."
  : "Bitte anrufen, die richtige E-Mail-Adresse erfragen und ihm seine Prüfung schicken. Das Ergebnis hältst du im Firmen-Cockpit fest.";

// ═══════════════════════════════════════════════════════════════════════════
// 4. AUFRÄUMEN DER ALTEN AUFGABEN (leadAnrufAufraeumen — nur auf Zuruf, nie von selbst)
// ═══════════════════════════════════════════════════════════════════════════
export interface AufraeumLage {
  /** anfrage = global-anfrage:<id> · rueckruf = global-rueckruf:<id> · abbruch = global:<Vorgang>:abbruch (E-672). */
  art: "anfrage" | "rueckruf" | "abbruch";
  /** Die Prüfungsseite dieses Leads — null = es gibt keine. */
  seite: { ref: string; status: string; laeuft: boolean; bis: string | null } | null;
  /** Ein zugesagter Rückruf an der Karte („heute 16:00“ …), sonst null. */
  rueckruf: string | null;
  /** Der Lead hat ausdrücklich um einen Anruf gebeten, und seither hat ihn niemand erreicht. */
  rueckrufWunsch: string | null;
  /** Ein kommendes Gespräch („Mo 04.01. 10:00“), sonst null. */
  gespraech: string | null;
  /** Eine Beschwerde oder Privat-Anfrage aus dem Global-Formular — nie Teil des neuen Ablaufs. */
  privat: boolean;
}
export type AufraeumUrteil = { schliessen: true; grund: string; satz: string } | { schliessen: false; grund: string };

/** Der Kopf jedes Schluss-Satzes. */
export const AUFRAEUM_KOPF = "Neuer Ablauf seit 31.12.2026: zuerst die Prüfung.";

export function aufraeumUrteil(l: AufraeumLage): AufraeumUrteil {
  const nein = (grund: string): AufraeumUrteil => ({ schliessen: false, grund });
  if (l.privat) return nein("Privat-Weg oder Beschwerde");
  if (l.gespraech) return nein(`Gespräch steht (${l.gespraech})`);
  if (l.rueckruf) return nein(`Rückruf zugesagt (${l.rueckruf})`);
  if (l.rueckrufWunsch) return nein(l.rueckrufWunsch);
  if (!l.seite) return nein("keine Prüfungsseite");
  const { ref, status } = l.seite;
  if (l.seite.laeuft) {
    // E-672, Wortlaut vom Auftraggeber: Die Aufgabe „Jetzt anrufen, der Moment ist warm“ ersetzt der Erinnerungsplan.
    if (l.art === "abbruch") return { schliessen: true, grund: `Prüfung ${ref} läuft`, satz: `${AUFRAEUM_KOPF} Der Kunde wird jetzt per E-Mail und WhatsApp erinnert.` };
    return {
      schliessen: true, grund: `Prüfung ${ref} läuft`,
      satz: `${AUFRAEUM_KOPF} ${pruefungLaeuftSatz({ bis: l.seite.bis })} (${ref}). Du musst nicht anrufen. Möchte der Lead Hilfe, bekommst du eine neue Aufgabe.`,
    };
  }
  if (l.art === "abbruch") return nein(`E-Mail und WhatsApp zu ${ref} laufen nicht (Stand: ${status})`);
  if (status === "eingereicht") return { schliessen: true, grund: `Prüfung ${ref} ist eingereicht`, satz: `${AUFRAEUM_KOPF} Der Lead hat seine Prüfung ${ref} schon gestartet und unterschrieben. Alles Weitere steht beim Vorgang.` };
  if (status === "angenommen") return { schliessen: true, grund: `Prüfung ${ref} ist angenommen`, satz: `${AUFRAEUM_KOPF} Die Prüfung ${ref} ist schon angenommen, der Lead ist Klient. Alles Weitere steht beim Auftrag.` };
  return nein(`E-Mail und WhatsApp zu ${ref} laufen nicht mehr (Stand: ${status})`);
}

// ═══════════════════════════════════════════════════════════════════════════
// 5. DIE ÜBERSICHT UM 18:30 — die Zeile zur Prüfung
// ═══════════════════════════════════════════════════════════════════════════
export type LeadPruefStand = "laeuft" | "vorbereitung" | "whatsapp" | "gestartet" | "keine";
/** Wie steht es um die Prüfung dieses Leads? Fürs Team in einem Wort. Rein. */
export const PRUEF_STAND_WORT: Readonly<Record<LeadPruefStand, string>> = {
  laeuft: "Prüfung läuft",
  vorbereitung: "Prüfung wird vorbereitet",
  whatsapp: "Mara führt in die Prüfung",
  gestartet: "Prüfung gestartet",
  keine: "keine Prüfung",
};
export interface NeueLeadsZeile { pruefung: LeadPruefStand; aufgabeOffen: boolean; aufgabeJe: boolean; termin: boolean; erledigt: boolean }

/** Ein neuer Lead, um den sich niemand kümmert: keine Prüfung, keine Aufgabe, kein Termin — das muss auffallen. Rein. */
export function leadOhneWeg(z: NeueLeadsZeile): boolean {
  return z.pruefung === "keine" && !z.aufgabeJe && !z.termin && !z.erledigt;
}

/** „3 neue Leads, alle haben ihre Prüfung.“ — die erste Zeile der Übersicht. Rein. */
export function neueLeadsSatz(neu: readonly NeueLeadsZeile[]): string {
  const n = neu.length;
  if (!n) return "Heute kein neuer Lead.";
  const mit = neu.filter((z) => z.pruefung !== "keine").length;
  const anruf = neu.filter((z) => z.pruefung === "keine" && (z.aufgabeJe || z.termin)).length;
  const ohne = neu.filter(leadOhneWeg).length;
  const kopf = n === 1 ? "1 neuer Lead" : `${n} neue Leads`;
  if (mit === n) return n === 1 ? `${kopf}, die Prüfung ist unterwegs.` : `${kopf}, alle haben ihre Prüfung.`;
  const teile = [
    mit ? `${mit} mit Prüfung` : "",
    anruf ? `${anruf} mit Anruf oder Termin` : "",
    ohne ? `${ohne} ohne Prüfung und ohne Aufgabe` : "",
  ].filter(Boolean);
  return teile.length ? `${kopf}: ${teile.join(", ")}.` : `${kopf}.`;
}
