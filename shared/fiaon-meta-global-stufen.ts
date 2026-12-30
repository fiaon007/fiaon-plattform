// ═══════════════════════════════════════════════════════════════════════════
// WELCHER GLOBAL-LEAD HAT WELCHE STUFE ERREICHT? — DIE REGELN (30.12.2026, E-668)
//
// Global-Leads kommen aus dem Facebook-Formular und gehen über Gespräch, Prüfung, Vertrag und Zahlung. Diese Datei sagt
// aus dem Stand der Datenbank, was davon Meta erfahren soll. Rein: keine Datenbank, kein Netz, keine Uhr außer `jetzt`.
//
// ── DIE REGELN ────────────────────────────────────────────────────────────
// · „Lead eingegangen“ gilt je Formular, mit der Zeit, zu der es bei uns ankam. Meta braucht diese erste Stufe, um zu sehen,
//   wie viele Leads weiterkommen.
// · Danach je Ereignis genau EIN Lead: der jüngste Lead desselben Menschen, der VOR dem Ereignis kam. Wer zweimal ein Formular
//   ausfüllt, zählt nicht doppelt.
// · Nur sichere Zuordnung: der gespeicherte Verweis, sonst dieselbe Person, sonst dieselbe E-Mail (karteZuordnen, E-554).
//   Die Telefonnummer reicht nicht: Zentralen und Familien teilen sich eine.
// · Die Zeit ist die echte Zeit. Was älter als sechs Tage ist, wird nicht gemeldet statt umdatiert (Meta nimmt höchstens
//   sieben Tage und warnt vor umdatierten Zeiten).
// · Abgemeldet, privat oder gesperrt: nichts. Das gilt auch, wenn derselbe Mensch einen älteren, freien Lead hat.
//
// Der Lauf dazu: server/lib/fiaon-meta-global-stufen.ts. Repo öffentlich: keine Kundendaten im Code.
// ═══════════════════════════════════════════════════════════════════════════
import { GLOBAL_STUFE, type GlobalStufe } from "./fiaon-meta-ereignisse";
import { karteZuordnen } from "./fiaon-global-backoffice";

/** So weit zurück wird gemeldet. Meta nimmt sieben Tage; ein Tag Luft für Wiederholungen. */
export const GLOBAL_STUFEN_TAGE = 6;
/** So alt darf das Formular sein. Wer länger braucht, zählt für Metas Lernen nicht mehr. */
export const GLOBAL_LEAD_TAGE = 90;

type Zeit = Date | string | null | undefined;

export interface StufenLead {
  metaLeadId: string;
  erstelltAm: Zeit;
  /** Wann der Lead bei uns ankam (Webhook oder Nachhol-Lauf). */
  eingangAm?: Zeit;
  anfrageId: number;
  /** Die Karte im Global-Cockpit (fiaon_firmen_leads.id). */
  firmaId: number | null;
  personId: number | null;
  /** Mail aus dem Formular und Mail der Karte. */
  emails: (string | null | undefined)[];
  /** Die automatisch angelegte Prüfungsseite dieses Leads (E-599). */
  selbstAngebotId: number | null;
  /** Abgemeldet, privat oder Kontakt-Sperre: nichts melden. */
  gesperrt: boolean;
}
export interface StufenGespraech { firmaId: number | null; anfrageId: number | null; am: Zeit }
export interface StufenVertrag {
  /** Angebot — null bei einem Auftrag direkt von der Website. */
  angebotId: number | null;
  personId: number | null;
  email: string | null;
  pruefungAm: Zeit;
  vertragAm: Zeit;
  zahlungAm: Zeit;
}
/** `emails` bleibt im Haus: Der Lauf prüft damit die Werbesperre, an Meta geht sie nie. */
export interface GlobalMeldung { metaLeadId: string; stufe: GlobalStufe; am: Date; emails: string[] }

const ms = (z: Zeit): number | null => {
  if (z == null || z === "") return null;
  const t = new Date(z).getTime();
  return Number.isFinite(t) ? t : null;
};
const nr = (n: unknown): number | null => (Number.isInteger(Number(n)) && Number(n) > 0 ? Number(n) : null);

/** Der jüngste Lead aus einer Liste, der vor dem Ereignis kam. */
function juengster(leads: StufenLead[], am: number): StufenLead | null {
  let bester: StufenLead | null = null;
  for (const l of leads) {
    const t = ms(l.erstelltAm);
    if (t == null || t > am) continue;
    if (!bester || t > (ms(bester.erstelltAm) ?? 0)) bester = l;
  }
  return bester;
}

/** Ein Gespräch gehört zur Karte; ohne Karte zum Lead der Anfrage. */
export function leadZumGespraech(g: StufenGespraech, leads: StufenLead[]): StufenLead | null {
  const am = ms(g.am);
  if (am == null) return null;
  const direkt = g.anfrageId ? leads.find((l) => l.anfrageId === nr(g.anfrageId)) ?? null : null;
  const firma = nr(g.firmaId) ?? nr(direkt?.firmaId);
  const ueberKarte = firma ? juengster(leads.filter((l) => l.firmaId === firma), am) : null;
  return ueberKarte ?? (direkt ? juengster([direkt], am) : null);
}

/** Ein Angebot oder Auftrag gehört zum gespeicherten Lead, sonst zu Person oder E-Mail. */
export function leadZumVertrag(v: StufenVertrag, am: number, leads: StufenLead[]): StufenLead | null {
  const vorher = leads.filter((l) => { const t = ms(l.erstelltAm); return t != null && t <= am; });
  const angebot = nr(v.angebotId);
  const eigener = angebot ? juengster(vorher.filter((l) => l.selbstAngebotId === angebot), am) : null;
  if (eigener) return eigener;
  // karteZuordnen nimmt bei mehreren Treffern den zuletzt geänderten — hier: den jüngsten Lead.
  const zeilen = vorher.flatMap((l, i) => {
    const mails = l.emails.filter((m) => String(m ?? "").trim());
    return (mails.length ? mails : [null]).map((email) => ({ id: i + 1, personId: l.personId, email, telefon: null, updatedAt: l.erstelltAm }));
  });
  const treffer = karteZuordnen({ personId: v.personId, email: v.email, telefon: null }, zeilen);
  return treffer ? vorher[treffer.firmaId - 1] ?? null : null;
}

/** Alles, was zu melden ist: je Lead jede Stufe höchstens einmal, mit ihrer frühesten Zeit. */
export function globalMeldungen(ein: {
  leads: StufenLead[]; gespraeche: StufenGespraech[]; vertraege: StufenVertrag[]; jetzt: Date;
}): GlobalMeldung[] {
  const jetzt = ein.jetzt.getTime();
  const grenze = jetzt - GLOBAL_STUFEN_TAGE * 86_400_000;
  const aus = new Map<string, GlobalMeldung>();
  const merken = (lead: StufenLead | null, stufe: GlobalStufe, am: number) => {
    if (!lead || lead.gesperrt || !/^\d{6,25}$/.test(lead.metaLeadId)) return;
    const k = `${stufe}.${lead.metaLeadId}`;
    const alt = aus.get(k);
    if (!alt || am < alt.am.getTime()) aus.set(k, {
      metaLeadId: lead.metaLeadId, stufe, am: new Date(am), emails: lead.emails.map((m) => String(m ?? "").trim().toLowerCase()).filter(Boolean),
    });
  };
  const frisch = (t: number | null): t is number => t != null && t > grenze && t <= jetzt;

  for (const l of ein.leads) {
    const am = ms(l.eingangAm);
    if (frisch(am) && am >= (ms(l.erstelltAm) ?? Infinity)) merken(l, GLOBAL_STUFE.eingang, am);
  }
  for (const g of ein.gespraeche) {
    const am = ms(g.am);
    if (frisch(am)) merken(leadZumGespraech(g, ein.leads), GLOBAL_STUFE.gespraech, am);
  }
  for (const v of ein.vertraege) {
    const vertrag = ms(v.vertragAm);
    const gezahlt = ms(v.zahlungAm);
    // Eine Buchung trägt oft nur den Tag (12:00 Uhr UTC). Bezahlt wird nie vor der Unterschrift und nie in der Zukunft.
    const zahlung = gezahlt == null ? null : Math.min(Math.max(gezahlt, vertrag ?? gezahlt), jetzt);
    for (const [stufe, am] of [[GLOBAL_STUFE.pruefung, ms(v.pruefungAm)], [GLOBAL_STUFE.vertrag, vertrag], [GLOBAL_STUFE.zahlung, zahlung]] as const) {
      if (frisch(am)) merken(leadZumVertrag(v, am, ein.leads), stufe, am);
    }
  }
  return Array.from(aus.values()).sort((a, b) => a.am.getTime() - b.am.getTime());
}
