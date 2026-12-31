// ═══════════════════════════════════════════════════════════════════════════
// E-683 (Justin 31.12.2026): DIE TÄGLICHE NACHRICHT ZUR OFFENEN PRÜFUNG AUF WHATSAPP — Regeln und Texte
//
// Justin: „Die Leads werden nur noch über E-Mail und WhatsApp bespielt … dass der Kunde auch da täglich erinnert wird, und falls er die Prüfung
// in der Mitte abgebrochen hat, dass er sie eben dort fortsetzen kann.“
//
// DERSELBE PLAN wie die E-Mail (fiaon_pruef_erinnerung, E-667), ein zweiter Weg: höchstens eine WhatsApp am Tag, zu einer anderen Tageszeit als
// die Mail, nur mit seinem Ja zu WhatsApp. Schreibt er selbst, antwortet Mara — an diesem Tag kommt keine Erinnerung. Kein Text zweimal
// hintereinander, jeder höchstens dreimal in 14 Tagen. Rein: kein Netz, keine Datenbank (Versand und Stopp: server/lib/fiaon-pruef-whatsapp.ts).
// ═══════════════════════════════════════════════════════════════════════════
import { berlinTagStunde, ERINNERUNG_OFFEN, type ErinnerungSchritt } from "./fiaon-pruef-erinnerung";

/** Vorgabe AN; „0“ in fiaon_settings hält alle WhatsApp-Erinnerungen an (die E-Mails laufen weiter). */
export const PRUEF_WA_SCHALTER = "pruef_whatsapp_an";
export const PRUEF_WA_VORGABE = {
  stundeVon: 9, stundeBis: 20,
  /** Die Mail kommt zur Stunde seiner Anfrage: vormittags angefragt → WhatsApp am frühen Abend, sonst am Vormittag. */
  frueh: 10, abend: 17, grenze: 14,
  /** Begonnen und weggegangen: so viele Minuten Ruhe, dann die Nachricht „genau hier weiter“. */
  begonnenNachMin: 120,
  /** So viele Nachrichten hintereinander ungelesen → WhatsApp ruht für ihn, die E-Mail läuft weiter (schützt die Güte unserer Nummer). */
  ungelesenHoechstens: 4,
  jeVorlage: 3, proLauf: 20, proTag: 200,
} as const;
const V = PRUEF_WA_VORGABE;

export const PRUEF_WA_VORLAGEN = {
  start: "fiaon_gl_pruefung_start", weiter: "fiaon_gl_pruefung_weiter", ablauf: "fiaon_gl_pruefung_ablauf", frage: "fiaon_gl_pruefung_frage",
  handy: "fiaon_gl_pruefung_handy", team: "fiaon_gl_pruefung_team", endet: "fiaon_gl_pruefung_endet",
} as const;
export type PruefWaArt = keyof typeof PRUEF_WA_VORLAGEN;
export const PRUEF_WA_WILLKOMMEN = "fiaon_gl_willkommen_v3";
const FOLGE_START: readonly PruefWaArt[] = ["start", "ablauf", "frage", "handy", "team", "start", "ablauf", "frage", "handy", "team", "start", "frage"];
const FOLGE_WEITER: readonly PruefWaArt[] = ["weiter", "frage", "handy", "weiter", "ablauf", "team", "frage", "handy", "ablauf", "team", "weiter", "frage", "handy"];

export interface PruefWaStand {
  jetzt: Date; startTag: string; stunde: number; gueltigBis: string; schritt: ErinnerungSchritt;
  /** Letzter Besuch oder letzte Angabe des Kunden. */
  zuletztDa: Date | null;
  /** Schon geschickte Erinnerungen auf WhatsApp. */
  gesendet: readonly { art: string; tag: string }[];
  /** Ging heute schon irgendeine Nachricht hin oder her (Mara, Team, Kunde)? */
  heuteImChat: boolean;
  /** Letzte Erinnerungen in Folge, die er nicht gelesen hat und auf die nichts kam. */
  ungelesen: number;
}
export type PruefWaWahl = { art: PruefWaArt } | { warten: string };
const abstand = (von: string, bis: string) => Math.round((Date.parse(`${bis}T12:00:00Z`) - Date.parse(`${von}T12:00:00Z`)) / 86_400_000);
export const pruefWaStunde = (anfrageStunde: number): number => (anfrageStunde < V.grenze ? V.abend : V.frueh);

/** Was geht jetzt auf WhatsApp hinaus? Gleicher Stand, gleiche Antwort. */
export function pruefWaWahl(s: PruefWaStand): PruefWaWahl {
  const { tag, stunde } = berlinTagStunde(s.jetzt);
  const rest = abstand(tag, s.gueltigBis);
  if (rest < 0) return { warten: "Reservierung vorbei" };
  if (stunde < V.stundeVon || stunde >= V.stundeBis) return { warten: "Nachtruhe" };
  if (s.gesendet.some((g) => g.tag === tag)) return { warten: "heute schon auf WhatsApp erinnert" };
  if (s.heuteImChat) return { warten: "heute schon im Chat" };
  if (s.ungelesen >= V.ungelesenHoechstens) return { warten: "liest auf WhatsApp nicht, die E-Mail läuft weiter" };
  const seitDa = s.zuletztDa ? (s.jetzt.getTime() - s.zuletztDa.getTime()) / 60_000 : Infinity;
  if (seitDa < V.begonnenNachMin) return { warten: "war gerade auf der Seite" };
  const mal = (a: PruefWaArt) => s.gesendet.filter((g) => g.art === a).length, letzte = s.gesendet[s.gesendet.length - 1]?.art;
  const begonnen = s.schritt !== "start";
  // Frisch unterbrochen: noch am selben Tag, ohne auf die übliche Stunde zu warten.
  if (begonnen && seitDa < 24 * 60 && !mal("weiter")) return { art: "weiter" };
  if (tag <= s.startTag) return { warten: "die Prüf-Mail ist von heute" };
  if (stunde < pruefWaStunde(s.stunde)) return { warten: "zu seiner Stunde auf WhatsApp" };
  if (rest <= 1) return { art: "endet" };
  const naechste = (begonnen ? FOLGE_WEITER : FOLGE_START).find((a, i, f) => mal(a) <= f.slice(0, i).filter((x) => x === a).length && mal(a) < V.jeVorlage && a !== letzte);
  return naechste ? { art: naechste } : { warten: "alle Nachrichten geschrieben, bis zum Ende der Reservierung" };
}

/** Die Werte der Vorlage ({{1}} ist immer die Anrede). `bisText`: „Mittwoch, 6. Januar“. */
export function pruefWaWerte(art: PruefWaArt, e: { anrede: string; schritt: ErinnerungSchritt; bisText: string; endetHeute: boolean }): string[] {
  const offen = ERINNERUNG_OFFEN[e.schritt];
  if (art === "start") return [e.anrede, e.bisText];
  if (art === "weiter") return [e.anrede, offen.text, offen.rest];
  if (art === "frage") return [e.anrede, offen.rest];
  if (art === "endet") return [e.anrede, e.endetHeute ? "heute um Mitternacht" : "morgen"];
  return [e.anrede];
}
