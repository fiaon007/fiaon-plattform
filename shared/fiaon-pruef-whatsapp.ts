// ═══════════════════════════════════════════════════════════════════════════
// E-683 (Justin 31.12.2026): DIE TÄGLICHE NACHRICHT ZUR OFFENEN PRÜFUNG AUF WHATSAPP — Regeln und Texte
//
// Justin: „Die Leads werden nur noch über E-Mail und WhatsApp bespielt … dass der Kunde auch da täglich erinnert wird, und falls er die Prüfung
// in der Mitte abgebrochen hat, dass er sie eben dort fortsetzen kann.“
//
// DERSELBE PLAN wie die E-Mail (fiaon_pruef_erinnerung, E-667), ein zweiter Weg: 28 Tage lang höchstens eine WhatsApp am Tag, jeden Tag zu einer
// anderen Uhrzeit und immer mindestens vier Stunden neben der Mail, nur mit seinem Ja zu WhatsApp. Schreibt er selbst, antwortet Mara — an diesem
// Tag kommt keine Erinnerung. Kein Text zweimal hintereinander, jeder höchstens dreimal in 28 Tagen (die meisten zweimal). Rein: kein Netz, keine Datenbank (Versand und Stopp: server/lib/fiaon-pruef-whatsapp.ts).
// ═══════════════════════════════════════════════════════════════════════════
import { berlinTagStunde, ERINNERUNG_OFFEN, erinnerungStunde, type ErinnerungSchritt } from "./fiaon-pruef-erinnerung";

/** Vorgabe AN; „0“ in fiaon_settings hält alle WhatsApp-Erinnerungen an (die E-Mails laufen weiter). */
export const PRUEF_WA_SCHALTER = "pruef_whatsapp_an";
export const PRUEF_WA_VORGABE = {
  stundeVon: 9, stundeBis: 20,
  /** So viele Stunden liegen am selben Tag mindestens zwischen Mail und WhatsApp. */
  abstand: 4,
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
  ergebnis: "fiaon_gl_pruefung_ergebnis", adresse: "fiaon_gl_pruefung_adresse", zuhause: "fiaon_gl_pruefung_zuhause", konto: "fiaon_gl_pruefung_konto",
  wunsch: "fiaon_gl_pruefung_wunsch", hilfe: "fiaon_gl_pruefung_hilfe", platz: "fiaon_gl_pruefung_platz",
} as const;
export type PruefWaArt = keyof typeof PRUEF_WA_VORLAGEN;
export const PRUEF_WA_WILLKOMMEN = "fiaon_gl_willkommen_v3";
/** Dieselbe Begrüßung für alle, die (noch) keine eigene Prüfungsseite haben: Der Knopf führt an den Anfang der Prüfung. */
export const PRUEF_WA_WILLKOMMEN_ALLGEMEIN = "fiaon_gl_pruefung_willkommen";
// 26 Tage je Folge; die letzten zwei Tage gehören „endet“.
const RUNDE: readonly PruefWaArt[] = ["ablauf", "frage", "handy", "team", "ergebnis", "adresse", "hilfe", "zuhause", "konto", "wunsch", "platz"];
const FOLGE_START: readonly PruefWaArt[] = ["start", ...RUNDE, "start", ...RUNDE, "start", "hilfe"];
// Eine mehr: Das erste „weiter“ geht schon am Tag des Unterbrechens hinaus.
const FOLGE_WEITER: readonly PruefWaArt[] = ["weiter", ...RUNDE, "weiter", ...RUNDE, "weiter", "hilfe", "platz"];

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
const WA_STUNDEN = [17, 11, 18, 10, 15, 19, 13] as const;
/** Zu welcher Stunde geht die WhatsApp an Tag `n` (1 = der Tag nach der Prüf-Mail)? Jeden Tag anders, mit Abstand zur Mail desselben Tages. */
export function pruefWaStunde(n: number, anfrageStunde: number): number {
  const mail = erinnerungStunde(n, anfrageStunde), ab = Math.max(0, n - 1);
  for (let i = 0; i < WA_STUNDEN.length; i++) { const h = WA_STUNDEN[(ab + i) % WA_STUNDEN.length]; if (Math.abs(h - mail) >= V.abstand) return h; }
  return mail < 14 ? 18 : 10;
}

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
  const soll = pruefWaStunde(abstand(s.startTag, tag), s.stunde);
  if (stunde < soll) return { warten: `heute ab ${soll} Uhr auf WhatsApp` };
  if (rest <= 1) return { art: "endet" };
  const naechste = (begonnen ? FOLGE_WEITER : FOLGE_START).find((a, i, f) => mal(a) <= f.slice(0, i).filter((x) => x === a).length && mal(a) < V.jeVorlage && a !== letzte);
  return naechste ? { art: naechste } : { warten: "alle Nachrichten geschrieben, bis zum Ende der Reservierung" };
}

/** Die Werte der Vorlage ({{1}} ist immer die Anrede). `bisText`: „Mittwoch, 6. Januar“. */
export function pruefWaWerte(art: PruefWaArt, e: { anrede: string; schritt: ErinnerungSchritt; bisText: string; endetHeute: boolean }): string[] {
  const offen = ERINNERUNG_OFFEN[e.schritt];
  if (art === "start") return [e.anrede, e.bisText];
  if (art === "weiter") return [e.anrede, offen.text, offen.rest];
  if (art === "frage" || art === "ergebnis") return [e.anrede, offen.rest];
  if (art === "platz") return [e.anrede, e.bisText];
  if (art === "endet") return [e.anrede, e.endetHeute ? "heute um Mitternacht" : "morgen"];
  return [e.anrede];
}
