// ═══════════════════════════════════════════════════════════════════════════
// E-689 (31.12.2026): DIE ANNAHME-MAIL AN JUSTIN — eine gestaltete E-Mail je angenommenem Auftrag von FIAON Global
//
// Justin, 31.12.2026: „Ja jede Annahme an mich per Mail und viel schöner geschrieben also Designt!“
//
//   annahmeKapitalAngaben()  rein: Beträge, Auslöser und Eckdaten des Kapital-Angebots (dieselben Regeln wie Vertrag und Rechnung)
//   annahmeMailBauen()       rein: aus Angaben und Lage werden Betreff, HTML und Text (Gerüst und Bild wie die Glückwunsch-Mail an den Kunden)
//   annahmeLageLesen()       was die Datenbank dazu weiß: Kontakt, Rechnung, Client-ID, E-Mail an den Kunden, wer anruft, wie gelesen wurde
//   annahmeMailSenden()      genau einmal je Annahme, steht im Mail-Protokoll (Ereignis global_annahme_justin); wirft nie
//
// EIN WEG: Jede Vertragsart ruft annahmeMelden() in fiaon-global-angebot-aufrufe.ts, dort steht auch der Empfänger. Bis E-688 schickte die
// Annahme im Chefbüro eine eigene, schlichte Textmail, und die Annahme durch den Kunden lief im alten Faden des Angebots mit.
//
// NUR ZWEI NÄCHSTE SCHRITTE (Justin, 31.12.2026, gilt bei jedem Kunden): erst die Zahlung, dann der Reisepass. Mehr steht hier nie.
// Alles Ausführliche steht weiter in seiner Aufgabe im Chefbüro. Beträge sind hier erlaubt, weil die E-Mail nur an ihn geht.
// Ohne Pronomen für Kunden und Team: Ein Name sagt nichts darüber.
// Prüfstand: scripts/pruef-e689-annahme-mail-justin.ts (ohne Datenbank, ohne Netz, nur erfundene Namen)
// ═══════════════════════════════════════════════════════════════════════════
import { mailHtml } from "../mail/geruest";
import { absoluteUrl } from "../fiaon-base-url";
import { ANNAHME_BILD, kapitalZielText } from "../../shared/fiaon-kapital-annahme-mail";
import { annahmeFrist, annahmeFristText } from "../../shared/fiaon-annahme-anruf";
import { anruflisteSchluessel } from "../../shared/fiaon-anrufliste";
import {
  KAPITAL_C_PRUEFUNG, kapitalCEur, kapitalCHeuteCents, kapitalCHonorarBeiAuszahlung, kapitalCHonorarBeiBuergschaft, type KapitalCParameter,
} from "../../shared/fiaon-global-angebot-kapital-c";

export type AnnahmeArt = "Individualangebot" | "Firmenangebot" | "Begleitvertrag" | "Kooperationsvertrag" | "Kapital-Angebot" | "Folgevertrag" | "Selbstkauf";

/** Was nur der jeweilige Vertragsweg weiß. Kontakt, Rechnung, Client-ID, Kundenmail und Anruf liest der Versand selbst (AnnahmeLage). */
export interface AnnahmeMeldung {
  /** Vertragsnummer (angebot_ref). */
  ref: string;
  /** So steht der Kunde oder Partner in der Überschrift. */
  name: string;
  art: AnnahmeArt;
  /** Wer den Auftrag im Chefbüro angenommen hat (Prüfvorbehalt). Ohne Angabe hat der Kunde auf seiner Seite selbst angenommen. */
  durch?: string | null;
  /** Was jetzt fällig ist und wofür („für Gründung, Konto und Karten“); null = heute ist nichts fällig. */
  jetzt: { betrag: string; wofuer: string } | null;
  /** Was später kommt, je mit dem Auslöser: „sobald die Bürgschaft ausgestellt ist“. */
  spaeter?: { betrag: string; wann: string }[];
  /** Die Eckdaten der Übersicht; leere Werte fallen weg. */
  daten: { label: string; wert: string | null | undefined }[];
  /** Ein schon gebuchtes Gespräch. Sonst zeigt die Mail den Glückwunsch-Anruf aus der Anrufliste (E-680). */
  mensch?: AnnahmeMensch | null;
  /** Was in der automatischen E-Mail an den Kunden steckt: „Vertrag und Rechnung als PDF“. */
  mailInhalt?: string;
  /** Weiß der Vertragsweg schon, dass diese E-Mail nicht rausging, steht hier der Grund. */
  mailFehler?: string | null;
  /** Vertragsarten ohne automatische E-Mail an den Kunden: der ganze Satz dazu. */
  ohneMail?: string;
  /** true = der Reisepass liegt schon vor (nicht als Datei in der Akte erkennbar). */
  passDa?: boolean;
  /** Eigener Betreff und eigener Hauptknopf (Selbstkauf: Dort gibt es kein Angebot im Chefbüro, der Auftrag liegt im Office). */
  betreff?: string;
  knopf?: { text: string; url: string };
}
export interface AnnahmeMensch { name: string; titel: string; text: string }

/** Was die Datenbank zu dieser Annahme weiß. Fehlt etwas, bleibt die Zeile weg. */
export interface AnnahmeLage {
  angenommenAm: Date | null;
  auftragRef: string | null;
  mailAm: Date | null;
  mailFehler: string | null;
  rechnung: string | null;
  zweck: string | null;
  clientId: number | null;
  passDa: boolean;
  /** Der Glückwunsch-Anruf aus der Anrufliste; name = null: noch niemand eingetragen. */
  anruf: { name: string | null; frist: Date } | null;
  /** Nummer für tel: („+4917612345678“) und für wa.me („4917612345678“). */
  telefon: string | null;
  whatsapp: string | null;
  email: string | null;
  /** „So wurde gelesen“ (annahmeLeseweg). */
  gelesen: string[];
}
export const ANNAHME_LAGE_LEER: AnnahmeLage = {
  angenommenAm: null, auftragRef: null, mailAm: null, mailFehler: null, rechnung: null, zweck: null, clientId: null, passDa: false,
  anruf: null, telefon: null, whatsapp: null, email: null, gelesen: [],
};

/** Satzteile je Vertragsart: Zeile vor dem Namen, „den Begleitvertrag“, Tätigkeit, dazu Karte und Satz, wenn nichts fällig ist. */
const ART: Record<AnnahmeArt, { vorne: string; den: string; tat: string; gross: string; nichts: string }> = {
  "Kapital-Angebot": { vorne: "Neuer Kunde", den: "das Kapital-Angebot", tat: "angenommen", gross: "Kapital", nichts: "heute ist nichts fällig" },
  Individualangebot: { vorne: "Neuer Kunde", den: "das Individualangebot", tat: "angenommen", gross: "Angebot", nichts: "heute ist nichts fällig" },
  Firmenangebot: { vorne: "Neuer Kunde", den: "das Firmenangebot", tat: "angenommen", gross: "Angebot", nichts: "heute ist nichts fällig" },
  Begleitvertrag: { vorne: "Neuer Kunde", den: "den Begleitvertrag", tat: "angenommen", gross: "Begleitung", nichts: "heute ist nichts fällig" },
  Kooperationsvertrag: { vorne: "Neuer Partner", den: "den Kooperationsvertrag", tat: "angenommen", gross: "Partnerschaft", nichts: "heute ist nichts fällig" },
  Folgevertrag: { vorne: "Folgevertrag", den: "den Folgevertrag", tat: "unterschrieben", gross: "Folgevertrag", nichts: "dafür gibt es keine Rechnung" },
  Selbstkauf: { vorne: "Neuer Kunde", den: "den Auftrag auf der Website", tat: "unterschrieben", gross: "Auftrag", nichts: "heute ist nichts fällig" },
};

/** Das Kapital-Angebot (Fassung C) auf einen Blick. Beträge und Auslöser kommen aus denselben Regeln wie Rechnung und Vertrag (Ziffer 6). */
export function annahmeKapitalAngaben(par: KapitalCParameter, e: { llc: string | null; fastTrack: boolean; vorhaben: string | null }): Pick<AnnahmeMeldung, "jetzt" | "spaeter" | "daten"> {
  const wann = kapitalCHonorarBeiAuszahlung(par) ? "sobald die Finanzierung auf dem Konto ist"
    : kapitalCHonorarBeiBuergschaft(par) || par.bestand?.erfolgBei === "buergschaft" ? "sobald die Bürgschaft ausgestellt ist"
    : par.bestand ? "sobald die Gesellschaft übernommen ist" : "sobald die Gesellschaft eingetragen ist";
  return {
    jetzt: {
      betrag: kapitalCEur(kapitalCHeuteCents(par, e.fastTrack)),
      wofuer: par.bestand ? "für Übernahme, Konto und Karten" : e.fastTrack ? "für Gründung, Konto, Karten und Fast-Track" : "für Gründung, Konto und Karten",
    },
    spaeter: par.erfolgCents > 0 ? [{ betrag: kapitalCEur(par.erfolgCents), wann }] : [],
    daten: [
      { label: "Wunschkapital", wert: kapitalZielText(par) },
      { label: "Vorhaben", wert: e.vorhaben },
      { label: par.bestand ? "Bestehende Gesellschaft" : "Neue Gesellschaft", wert: e.llc },
      { label: "Bundesstaat", wert: par.bundesstaat },
      { label: "Fast-Track", wert: par.bestand ? null : e.fastTrack ? "Ja" : "Nein" },
    ],
  };
}
/** Das Startgespräch (Individual- und Firmenangebot) als Karte „wer spricht wann“. Ist der Stand nicht lesbar, bleibt sie weg. */
export function annahmeGespraech(sg: { stand: string; termin: { mit: string; tagText: string; uhrzeit: string } | null } | null | undefined): AnnahmeMensch | null {
  if (sg?.stand === "gebucht" && sg.termin) return { name: sg.termin.mit, titel: `Startgespräch mit ${sg.termin.mit}`, text: `${sg.termin.tagText} um ${sg.termin.uhrzeit} Uhr. Der Termin steht im Kalender.` };
  return sg && ["folgt", "abgesagt"].includes(sg.stand) ? { name: "?", titel: "Das Startgespräch ist noch nicht gebucht", text: "Die Aufgabe dazu liegt im Chefbüro." } : null;
}

// ── Kleine Helfer ────────────────────────────────────────────────────────────
/** Das Gerüst setzt alle Texte roh ein: Jeder Wert aus Kundendaten läuft hier durch. */
const esc = (t: unknown) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** Eine Zeile; das geschützte Leerzeichen in „3.289 €“ bleibt, damit Zahl und Zeichen nie getrennt stehen. */
const einzeilig = (t: unknown) => String(t ?? "").replace(/[^\S\u00a0]+/g, " ").trim();
const kuerzel = (n: string) => n.trim().split(/\s+/).filter(Boolean).map((t) => t[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join("").toUpperCase();
const ZEIT = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
function berlin(d: Date): { tag: string; uhr: string } {
  const t = ZEIT.formatToParts(d); const w = (typ: string) => t.find((p) => p.type === typ)?.value ?? "";
  return { tag: `${w("day")}.${w("month")}.${w("year")}`, uhr: `${w("hour")}:${w("minute")} Uhr` };
}
/** „heute um 12:03 Uhr“ oder „am 30.12.2026 um 12:03 Uhr“ (Berlin). */
function wannText(d: Date, jetzt: Date): string {
  const x = berlin(d); return x.tag === berlin(jetzt).tag ? `heute um ${x.uhr}` : `am ${x.tag} um ${x.uhr}`;
}
const BLAU = "#1d4ed8";
/** Zwei gut tippbare Flächen unter dem Hauptknopf (Anrufen, WhatsApp). */
const flaeche = (text: string, url: string) =>
  `<a href="${esc(url)}" style="display:inline-block;margin:0 4px 8px;padding:14px 24px;border:1px solid #cfdff8;border-radius:12px;background-color:#f6f9ff;font-weight:600;color:${BLAU};text-decoration:none;">${text}</a>`;

export interface AnnahmeMail { betreff: string; html: string; text: string; knoepfe: { text: string; url: string }[] }

/** Betreff, HTML und Text der E-Mail an Justin. Rein: keine Datenbank, keine Uhr. */
export function annahmeMailBauen(m: AnnahmeMeldung, l: AnnahmeLage, jetzt: Date): AnnahmeMail {
  const A = ART[m.art]; const name = einzeilig(m.name) || "Ohne Namen"; const wann = l.angenommenAm ? ` ${wannText(l.angenommenAm, jetzt)}` : "";
  const partner = m.art === "Kooperationsvertrag";
  // Kooperationsverträge stehen im Chefbüro im eigenen Reiter „Geschäftspartner“, alle anderen unter „Individualangebote“.
  const knopf = m.knopf ?? { text: `${partner ? "Vertrag" : "Auftrag"} im Chefbüro öffnen`, url: absoluteUrl(partner ? `/chef/s/global-auftraege?reiter=partner&angebot=${encodeURIComponent(m.ref)}` : KAPITAL_C_PRUEFUNG.intern.link(m.ref)) };

  // ── Wer hat angenommen, und was ist beim Kunden? ──
  const durch = einzeilig(m.durch);
  const angenommen = !durch ? `${name} hat ${A.den}${wann} ${A.tat}.` : /^Justin\b/.test(durch) ? `Du hast den Auftrag${wann} angenommen.` : `${durch} hat den Auftrag${wann} angenommen.`;
  const grund = einzeilig(m.mailFehler || l.mailFehler); const mailWeg = !!m.mailInhalt && !l.mailAm && !!grund;
  const post = m.ohneMail ? m.ohneMail
    : !m.mailInhalt ? null
    : l.mailAm ? `Die E-Mail an den Kunden ist ${l.angenommenAm && berlin(l.angenommenAm).tag === berlin(l.mailAm).tag ? `um ${berlin(l.mailAm).uhr}` : wannText(l.mailAm, jetzt)} rausgegangen: ${m.mailInhalt}.`
    : mailWeg ? null : "Ob die E-Mail an den Kunden schon raus ist, siehst du im Auftrag.";
  // Der Handgriff mit dem Knopf, den es wirklich gibt: Auftragsliste „Vertrag + Rechnung senden“ (ChefGlobalAuftraege), beim Individualangebot
  // „Nachholen“ (ChefGlobalAngebote). Beim Folgevertrag gibt es keinen, dort geht der Vertrag von Hand raus (so sagt es auch seine Aufgabe).
  const liste = ["Kapital-Angebot", "Selbstkauf"].includes(m.art) ? { text: "Zu den Aufträgen im Chefbüro", url: absoluteUrl("/chef/s/global-auftraege?reiter=auftraege") } : null;
  const handgriff = m.art === "Folgevertrag" ? "Bitte schicke den Vertrag von Hand, er liegt als PDF im Chefbüro."
    : `Drücke im Chefbüro ${liste ? "bei den Aufträgen auf „Vertrag + Rechnung senden“" : "beim Angebot auf „Nachholen“"}. Das schickt alles genau einmal, bitte nicht zusätzlich von Hand.`;
  const warnung = mailWeg
    ? ["Bitte kurz handeln:", `Die E-Mail an den Kunden ging nicht raus. ${handgriff}${durch ? " Erst mit dieser E-Mail gilt der Vertrag." : ""} Grund laut System: ${grund.slice(0, 160).replace(/[.\s]+$/, "")}.`]
    : null;

  // ── Die Karte: jetzt und später ──
  const spaeter = (m.spaeter ?? []).map((x) => `später ${x.betrag}, ${x.wann}`);
  const karte = m.jetzt
    ? { label: "Jetzt fällig", wert: m.jetzt.betrag, unter: [m.jetzt.wofuer, ...spaeter] }
    : { label: `${A.tat[0].toUpperCase()}${A.tat.slice(1)}`, wert: A.gross, unter: [A.nichts, ...spaeter] };

  // ── Wer ruft an? ──
  const frist = l.anruf ? annahmeFristText(l.anruf.frist, jetzt) : ""; const bis = frist.startsWith("heute") ? frist : `am ${frist}`;
  const mensch: AnnahmeMensch | null = m.mensch ?? (!l.anruf ? null
    : l.anruf.name ? { name: l.anruf.name, titel: `${l.anruf.name} ruft ${bis} an`, text: "Gratulieren, die Zahlung klären, die ersten Schritte erklären. Wird die Frist verpasst, bekommst du eine Nachricht." }
    : { name: "?", titel: "Für den Anruf ist noch niemand eingetragen", text: `Die Aufgabe liegt bei dir. Der Anruf ist ${bis} dran.` });

  // ── Die nächsten Schritte: nie mehr als Zahlung und Reisepass (Justin, 31.12.2026) ──
  const passDa = m.passDa === true || l.passDa;
  const pass = { titel: "Reisepass", text: passDa ? "Liegt schon vor." : m.jetzt ? "Kommt gleich nach der Zahlung. Das Hochladen geht in „Mein Auftrag“." : "Bitte beim Kunden anfordern." };
  const schritte = partner || m.art === "Folgevertrag" ? []
    : m.jetzt ? [{ titel: "Zahlung", text: `${m.jetzt.betrag} per Überweisung oder QR-Code.${l.zweck ? ` Verwendungszweck: ${l.zweck}` : ""}` }, pass]
    : [pass];
  const schritteTitel = schritte.length === 2 && !passDa ? "Jetzt fehlen nur zwei Dinge" : "So geht es weiter";

  const daten = [
    ...m.daten,
    { label: "Rechnung", wert: m.jetzt ? l.rechnung : null }, { label: m.art === "Selbstkauf" ? "Auftrag" : "Vertrag", wert: m.ref }, { label: "Client-ID", wert: l.clientId ? String(l.clientId) : null },
  ].map((x) => ({ label: x.label, wert: einzeilig(x.wert) })).filter((x) => x.wert);
  const wege = [
    ...(l.telefon ? [{ text: "Anrufen", url: `tel:${l.telefon}` }] : []),
    ...(l.whatsapp ? [{ text: "WhatsApp", url: `https://wa.me/${l.whatsapp}` }] : []),
    ...(!l.telefon && !l.whatsapp && l.email ? [{ text: "E-Mail schreiben", url: `mailto:${l.email}` }] : []),
  ];
  const gelesen = l.gelesen.map((x, i) => einzeilig(i ? x : x.replace(/^SO HAT ER GELESEN:\s*/, "")).replace(/^GELESEN INSGESAMT:/, "Insgesamt:")).filter(Boolean).map((x) => x[0].toUpperCase() + x.slice(1));
  const uebersicht = "Das wurde angenommen"; const fussnote = m.art === "Selbstkauf" ? "Alle Einzelheiten stehen im Auftrag im Office." : "Alle Einzelheiten stehen in deiner Aufgabe im Chefbüro.";

  const betreff = einzeilig(m.betreff || `${A.vorne}: ${name}, ${m.jetzt ? `${m.jetzt.betrag} jetzt fällig` : m.art === "Folgevertrag" ? "unterschrieben" : `${m.art} angenommen`}`).replace(/\u00a0/g, " ");
  const erster = [angenommen, post].filter(Boolean).join(" ");
  const html = mailHtml({
    betreff: esc(betreff),
    preheader: esc([mailWeg ? "Die E-Mail an den Kunden ging nicht raus." : null, m.jetzt ? `Jetzt ${[m.jetzt.betrag, ...spaeter].join(", ")}.` : null, mensch ? `${mensch.titel}.` : null].filter(Boolean).join(" ")),
    titel: `${A.vorne}:<br />${esc(name)}`,
    absaetze: [esc(erster), ...(warnung ? [`<b>${esc(warnung[0])}</b> ${esc(warnung[1])}${liste ? ` <a href="${esc(liste.url)}" style="color:${BLAU};font-weight:600;">${liste.text}</a>` : ""}`] : []), `<b>${uebersicht}</b>`],
    knopf: { text: knopf.text, url: esc(knopf.url) }, knopfNach: warnung ? 2 : 1,
    ...(wege.length ? { knopfZeile: wege.map((w) => flaeche(w.text, w.url)).join("") } : {}),
    punkte: schritte.map((s) => ({ titel: esc(s.titel), text: esc(s.text) })),
    daten: daten.map((x) => ({ label: esc(x.label), wert: esc(x.wert) })),
    fussnote,
    ...(gelesen.length ? { anhang: [{ titel: "So wurde gelesen", absaetze: gelesen.map(esc) }] } : {}),
    feier: {
      bild: ANNAHME_BILD, bildAlt: "Herzlichen Glückwunsch", auge: "Herzlichen Glückwunsch, Justin",
      karte: { label: esc(karte.label), wert: esc(karte.wert), unter: karte.unter.map(esc).join("<br />") },
      schritteTitel,
      ...(mensch ? { mensch: { kuerzel: esc(kuerzel(mensch.name)), titel: esc(mensch.titel), text: esc(mensch.text) } } : {}),
    },
    bereich: "business", kopfSatz: "Nur für dich", rechtsSatz: "", du: true, persoenlich: true, datenRund: true, fragenSatz: "Diese E-Mail geht nur an dich. Der Kunde sieht sie nicht.",
  });
  const text = [
    "Herzlichen Glückwunsch, Justin!", `${A.vorne}: ${name}`,
    [`${karte.label}: ${karte.wert}`, ...karte.unter].join("\n"),
    erster, warnung ? warnung.join(" ") : null, mensch ? `${mensch.titel}. ${mensch.text}` : null,
    schritte.length ? [`${schritteTitel}:`, ...schritte.map((s, i) => `${i + 1}. ${s.titel}: ${s.text}`)].join("\n") : null,
    [`${uebersicht}:`, ...daten.map((x) => `${x.label}: ${x.wert}`)].join("\n"), fussnote,
    gelesen.length ? ["So wurde gelesen:", ...gelesen].join("\n") : null,
  ].filter(Boolean).join("\n\n");
  return { betreff, html, text, knoepfe: [knopf, ...(warnung && liste ? [liste] : []), ...wege] };
}

// ═══════════════════════════════════════════════════════════════════════════
// DATENBANK UND VERSAND
// ═══════════════════════════════════════════════════════════════════════════
export const ANNAHME_MAIL_EREIGNIS = "global_annahme_justin";
const objekt = (roh: unknown): Record<string, any> => {
  let v: unknown = roh;
  for (let i = 0; i < 2 && typeof v === "string"; i++) { try { v = JSON.parse(v); } catch { return {}; } }
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, any>) : {};
};
const zeit = (v: unknown): Date | null => { const d = v ? new Date(v as string) : null; return d && Number.isFinite(d.getTime()) ? d : null; };

/** Nummer für „Anrufen“ und „WhatsApp“. Dieselbe Umrechnung wie beim Glückwunsch-Anruf (E-688): Beginnt sie mit 0, zählt das Land des Kunden. */
export async function annahmeNummern(roh: string, land: unknown): Promise<{ telefon: string | null; whatsapp: string | null }> {
  if (!roh) return { telefon: null, whatsapp: null };
  const whatsapp = await import("./fiaon-annahme-verpasst").then((V) => V.verpasstNummer({ telefon: roh, land })).catch(() => null);
  return { whatsapp, telefon: whatsapp ? `+${whatsapp}` : roh.replace(/[^\d+]/g, "") || null };
}

/** Alles, was die E-Mail zusätzlich zeigt. Fällt etwas aus, fehlt nur diese Angabe: Die E-Mail geht trotzdem raus. */
export async function annahmeLageLesen(ref: string): Promise<AnnahmeLage> {
  const l: AnnahmeLage = { ...ANNAHME_LAGE_LEER };
  const { sqlPool } = await import("./db-pool");
  const melden = (was: string) => (e: unknown) => { console.warn(`[ANNAHME-MAIL] ${ref}: ${was}:`, e instanceof Error ? e.message : e); return [] as any[]; };
  const [a] = (await sqlPool`SELECT kunde, person_id, angenommen_am, auftrag_ref, bestaetigung_mail_fehler FROM fiaon_global_angebote WHERE angebot_ref = ${ref} LIMIT 1`.catch(melden("Angebot nicht gelesen"))) as any[];
  if (!a) return l;
  // Das Individualangebot vermerkt einen Mailfehler am Angebot, alle anderen am Auftrag (unten).
  l.mailFehler = a.bestaetigung_mail_fehler ? String(a.bestaetigung_mail_fehler) : null;
  l.angenommenAm = zeit(a.angenommen_am); l.auftragRef = a.auftrag_ref ? String(a.auftrag_ref) : null; l.clientId = a.person_id != null ? Number(a.person_id) : null;
  const k = objekt(a.kunde); const v = objekt(k.vertretung); const f = objekt(k.firma);
  l.email = [k.email, v.email, f.email].map((x) => einzeilig(x).toLowerCase()).find((x) => /^[^\s@<>",]+@[^\s@<>",]+\.[a-z]{2,}$/.test(x)) ?? null;
  Object.assign(l, await annahmeNummern([k.telefon, v.telefon, f.telefon].map(einzeilig).find(Boolean) ?? "", k.land ?? f.land));
  if (l.auftragRef) {
    const [g] = (await sqlPool`
      SELECT g.auftrag_mail_am, g.auftrag_mail_fehler, b.invoice_number, b.payment_reference, b.person_id,
             EXISTS (SELECT 1 FROM fiaon_global_dokumente d WHERE d.ref = g.ref AND d.art = 'reisepass' AND d.geloescht_am IS NULL AND d.abgelehnt_am IS NULL) AS pass_da
        FROM fiaon_global_auftraege g LEFT JOIN fiaon_applications b ON b.ref = g.ref WHERE g.ref = ${l.auftragRef} LIMIT 1`.catch(melden("Auftrag nicht gelesen"))) as any[];
    if (g) {
      l.mailAm = zeit(g.auftrag_mail_am); l.mailFehler = g.auftrag_mail_fehler ? String(g.auftrag_mail_fehler) : l.mailFehler; l.passDa = !!g.pass_da;
      l.rechnung = g.invoice_number ? String(g.invoice_number) : null; l.zweck = g.payment_reference ? String(g.payment_reference) : null;
      if (g.person_id != null) l.clientId = Number(g.person_id);
    }
    if (l.mailAm) {
      const [t] = (await sqlPool`
        SELECT ag.name FROM fiaon_betreiber_todos t LEFT JOIN fiaon_agents ag ON ag.id = t.zustaendig_agent_id
         WHERE t.schluessel = ${anruflisteSchluessel("annahme", l.auftragRef)} AND t.status <> 'erledigt' LIMIT 1`.catch(melden("Anruf nicht gelesen"))) as any[];
      if (t) l.anruf = { name: t.name ? String(t.name) : null, frist: annahmeFrist(l.mailAm) };
    }
  }
  l.gelesen = await import("./fiaon-global-angebot-aufrufe").then((A) => A.annahmeLeseweg(ref)).catch(() => [] as string[]);
  return l;
}

/** Ging die E-Mail zu dieser Annahme schon raus? (Individual- und Firmenangebot haben keine eigene Marke; „Nachholen“ läuft dort noch einmal.) */
async function schonGesendet(ref: string): Promise<boolean> {
  try {
    const { sqlPool } = await import("./db-pool");
    // Das Protokoll legt den Inhalt als JSON-TEXT in das jsonb-Feld: payload->>'angebot' wäre immer leer und die Sperre wirkungslos.
    const [r] = (await sqlPool`
      SELECT 1 FROM fiaon_mail_log
       WHERE event = ${ANNAHME_MAIL_EREIGNIS} AND status = 'versandt'
         AND (CASE WHEN jsonb_typeof(payload) = 'string' THEN (payload #>> '{}')::jsonb ELSE payload END)->>'angebot' = ${ref} LIMIT 1`) as any[];
    return !!r;
  } catch (e) { console.warn(`[ANNAHME-MAIL] ${ref}: Protokoll nicht gelesen:`, e instanceof Error ? e.message : e); return false; }
}

const laufend = new Set<string>();
/** Genau eine E-Mail je Annahme. Wirft nie und hält die Annahme nie auf; die Rückgabe ist der Satz fürs Protokoll. */
export async function annahmeMailSenden(m: AnnahmeMeldung & { an: string }): Promise<string> {
  const nicht = (grund: unknown) => `Mail an ${m.an} nicht gesendet (${String(grund || "unbekannt").slice(0, 160)})`;
  if (laufend.has(m.ref)) return `Mail an ${m.an} läuft schon`;
  laufend.add(m.ref);
  try {
    if (await schonGesendet(m.ref)) return `Mail an ${m.an} war schon raus (eine je Annahme)`;
    const lage = await annahmeLageLesen(m.ref).catch((e) => { console.warn(`[ANNAHME-MAIL] ${m.ref}: Lage nicht gelesen:`, e instanceof Error ? e.message : e); return ANNAHME_LAGE_LEER; });
    const mail = annahmeMailBauen(m, lage, new Date());
    const { eigeneMailSenden } = await import("./fiaon-brevo");
    const v = await eigeneMailSenden({ an: m.an, name: "Justin", betreff: mail.betreff, text: mail.text, html: mail.html, knoepfe: mail.knoepfe, absenderName: "FIAON Global" })
      .catch((e) => ({ ok: false, messageId: null, grund: e instanceof Error ? e.message : String(e) }));
    // Ohne Person: Diese E-Mail gehört Justin, nicht in die Post der Kundenakte.
    await import("./fiaon-mail-log").then((L) => L.mailProtokoll({
      event: ANNAHME_MAIL_EREIGNIS, personId: null, empfaenger: m.an, status: v.ok ? "versandt" : "fehlgeschlagen", grund: v.ok ? null : v.grund ?? null,
      payload: { angebot: m.ref, art: m.art }, ausgeloestVon: "System (FIAON Global)", brevoMessageId: v.messageId ?? null,
    })).catch((e) => console.warn(`[ANNAHME-MAIL] ${m.ref}: Protokoll:`, e instanceof Error ? e.message : e));
    return v.ok ? `Mail an ${m.an} gesendet` : nicht(v.grund);
  } catch (e) { return nicht(e instanceof Error ? e.message : e); } finally { laufend.delete(m.ref); }
}
