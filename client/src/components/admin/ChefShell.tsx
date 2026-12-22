// ═══════════════════════════════════════════════════════════════════════════
// ChefShell — der Rahmen des EINEN Chefbüros (E-568, 21.12.2026)
//
// Justin: „Das gesamte Chef- und Admin-Büro ist 100 % ausgelegt auf Global … es muss wirklich geil sein, darin zu
// arbeiten“ und „ich will nicht, dass alles so kompliziert und unbrauchbar ist“.
//
// · Leiste links wie im neuen Office (gleiche Klassen .on-…, office-neu.css): sechs Bereiche, darin die Räume; nur der
//   offene Bereich ist aufgeklappt. Ganz unten, klein und grau, EIN Eintrag „Privatkunden“.
// · Privatkunden sind abgeschirmt: Wer dort ist, sieht ihre eigene Leiste und „Zurück zum Chefbüro“ — sonst nichts davon.
// · Kopf je Raum: Name, ein einfacher Satz, die Reiter. Jeder Reiter hat seine gewohnte Adresse (chefbuero-raeume.ts).
// · Handy: Kopf mit Marke, Suche, Menü; das Menü kommt als Blatt von unten.
// Alles, was der alte Rahmen konnte, ist da: Suche ⌘K, Justin-Chat (nur Inhaber), Telefon, KI- und WhatsApp-Band,
// Zahl „Neues vom Kunden“, Kurzmodus, Rollrahmen, Vollfläche für WhatsApp, Stufe, Abmelden.
//
// Rechte: Die Oberfläche blendet aus, der Server erzwingt. CHEF_RAEUME bleibt die Liste der Adressen /chef/<raum>.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useSearch } from "wouter";
import {
  Gem, ArrowLeft, PanelLeftClose, PanelLeftOpen, Sun, UserRound,
  LayoutDashboard, Landmark, Users, Handshake, Send, GraduationCap, FileText,
  Settings, Lock, Menu, X, LogOut, Search, ChevronRight, Sparkles, MessageSquare, Target, ArrowUpRight, ListChecks, Mail,
  CalendarClock, PhoneCall, TrendingUp, Banknote, PiggyBank, UserPlus, Megaphone, Copy,
  Wrench, Table2, Receipt as ReceiptIcon, LibraryBig, Eye, RotateCcw, Globe2, Bot, Building2, Compass,
} from "lucide-react";
import { seitenFuerRaum, chefPfad, type ChefSeite } from "./chef-seiten";
import {
  BEREICHE, PRIVAT_LABEL, PRIVAT_PFAD, raeumeVon, raumVon, stufeReicht, tabKey, tabPfad, tabsFuer,
  type BereichKey, type ChefStufe, type ChefTab, type ChefbueroRaum, type Ort,
} from "./chefbuero-raeume";
import { MeldungAnbieter } from "@/pages/agent/OfficeNeuRahmen";
import { KiPauseBand } from "./ChefKiPause";
import { agentSitzung } from "@/lib/office-zustand";
import { WaPauseBand } from "./ChefWaPause";
// E-336: die Suche im Kopf (⌘K / Strg+K) — Seiten, Räume, Kunden.
import { ChefSuche } from "./ChefSuche";
import { justinChatOeffnen } from "@/lib/justin-chat";
import "@/styles/chefbuero.css";
// E-568: dieselben Farben und Leisten-Teile wie das Office; danach die neutrale Schicht über allen übernommenen Seiten.
import "@/styles/office-neu.css";
import "@/styles/office-bausteine.css";
import "@/styles/chefbuero-handy.css";
import "@/styles/chefbuero-neutral.css";
import "@/styles/chef-geteilt-hell.css";
import "@/styles/chefbuero-neu.css";

/** E-342 Kurzmodus: welche Elemente als ERKLÄRUNG gelten (nicht als Inhalt) — und wo nie gekürzt wird. */
const KURZ_ZIELE = [
  "header p", "[class*='-kopf'] p", "[class*='-kopf'] > small", "label small", "[class*='-feld'] small", "[class*='-hinweis'] p",
  "p.text-slate-500", "p.text-slate-400", "p.text-gray-500", "p.text-muted-foreground", "p.text-xs", "p.text-sm.text-slate-600",
].join(", ");
const KURZ_NIE = "[data-volltext], [role='dialog'], table, textarea, pre, blockquote, [contenteditable='true'], .cb-hinweis, .cbk-schleier, .cge-hilfe";
const KURZ_AB_ZEICHEN = 150;

export type { ChefStufe } from "./chefbuero-raeume";
export const STUFEN_NAME: Record<ChefStufe, string> = {
  inhaber: "Inhaber",
  geschaeftsfuehrung: "Geschäftsführung",
  leitung: "Leitung",
};

// ── DIE KACHELN LIEGEN NICHT MEHR HIER (27.08.2026) ────────────────────────
// Bis heute trug jeder Raum seine eigene Kachelliste mit `/admin/...`-Zielen.
// Damit gab es ZWEI Wahrheiten darüber, welche Seite es gibt: diese Liste und
// die Routen in App.tsx. Jetzt kommt beides aus `chef-seiten.tsx` — eine
// Kachel ohne Seite kann so nicht mehr entstehen, und keine Kachel führt aus
// dem Chefbüro heraus.
//
// `punkte` bleibt als leeres Feld erhalten, damit ältere Aufrufer nicht
// brechen; gefüllt wird es nicht mehr.
export interface ChefPunkt { href: string; label: string; desc: string; Icon: any }
export interface ChefRaum {
  key: string; label: string; Icon: any; satz: string;
  /** Mindeststufe, um den Raum zu betreten (Plan §2.2: leitung sieht kein Geld/System). */
  mindest: ChefStufe;
  /** E-336: Unter welcher Überschrift der Raum im Menü steht (CHEF_GRUPPEN). */
  gruppe: ChefGruppe;
  /**
   * E-455 (29.10.2026): ein zusätzlicher Raum NEBEN dem Hauptraum seiner Gruppe (Global-Kunden neben Global-Mandate).
   * Er zählt nicht mit, wenn das Menü entscheidet, ob ein Raum „allein“ unter seiner Überschrift steht — so bleiben die
   * Unterseiten von Global-Mandate offen, und jede andere Gruppe verhält sich genau wie vorher.
   */
  nebenraum?: true;
  punkte: ChefPunkt[];
}

// ── DIE ORDNUNG DES MENÜS (E-336, 12.10.2026) ─────────────────────────────
// Justin: „Firmen-Radar ist unter Bereich Kunden im Menü zu finden (WTF,
//          sortiere das Menü mal richtig durch)."
// 15 Räume standen ohne Ordnung untereinander — „Kunden" neben „Alle Kunden",
// das Geld an drei Stellen, Mara unter „Kommunikation". Jetzt gehört jeder
// Raum zu genau einer Überschrift, und die Reihenfolge folgt dem Tag:
// Heute → Kunden → Vertrieb → Geld → Team → System. Die Adressen
// (/chef/<raum>, /chef/s/<seite>) bleiben unverändert — alte Links gehen weiter.
export type ChefGruppe = "heute" | "ki" | "kunden" | "global" | "vertrieb" | "geld" | "team" | "system";
// E-508 (12.11.2026): Justin — „der gesamte Chef-Bereich ist viel zu sehr auf die Privatkunden ausgelegt … wir fokussieren
// uns jetzt 100 % auf Global“. FIAON Global steht deshalb direkt unter „Heute“, die Privatkunden-Räume (Alle Kunden,
// Betreuung, Rückholung) stehen als eigene Gruppe „Privatkunden“ weiter unten. Kein Raum ist weg, keine Adresse ändert sich.
export const CHEF_GRUPPEN: { key: ChefGruppe; label: string }[] = [
  { key: "heute", label: "Heute" },
  // E-338: Firmenkunden für sich — Justin: „so, dass sich das NICHT vermischt".
  { key: "global", label: "FIAON Global" },
  // E-409 (19.10.2026): Mara und Aras — Justin: „ein eigener Bereich (wie ein Labs) für ALLE KI-Mitarbeiter“.
  { key: "ki", label: "KI-Team" },
  { key: "vertrieb", label: "Vertrieb" },
  { key: "geld", label: "Geld" },
  { key: "team", label: "Team" },
  { key: "kunden", label: "Privatkunden" },
  { key: "system", label: "System" },
];

/** Die Räume des Chefbüros, in der Reihenfolge des Menüs. */
export const CHEF_RAEUME: ChefRaum[] = [
  // ── E-568 (21.12.2026) ──────────────────────────────────────────────────
  // /chef öffnet „Heute“ (ChefHeute): der EINE nächste Schritt, wer wartet, wenige Zahlen. Die Global-Lage mit allen
  // Zahlen, Feed, News und Steuerung steht als zweiter Reiter daneben (/chef/cockpit).
  {
    key: "heute", label: "Heute", Icon: Sun, mindest: "leitung", gruppe: "heute",
    satz: "Was als Nächstes dran ist — ein Klick, und du bist dabei.",
    punkte: [],
  },
  // /chef/global-regeln: der Global-Block, der bisher mitten auf der Privat-Seite „Rückholung“ stand (dieselbe Stufe).
  {
    key: "global-regeln", label: "Regeln FIAON Global", Icon: Settings, mindest: "geschaeftsfuehrung", gruppe: "system",
    satz: "Wer die Gespräche führt, wie viele am Tag, Provision und Steuer.",
    punkte: [],
  },
  // /chef/privat: die Übersicht des abgeschirmten Privatkunden-Bereichs (ChefPrivat).
  {
    key: "privat", label: "Privatkunden", Icon: UserRound, mindest: "leitung", gruppe: "kunden",
    satz: "Alles aus dem Privatgeschäft — hier nachsehen, wenn du es brauchst.",
    punkte: [],
  },
  // ── Heute ───────────────────────────────────────────────────────────────
  // E-508 (12.11.2026): die Global-Lage ist der ERSTE Raum — /chef öffnet sie. Auftragswert draußen, Fixkosten-Deckung,
  // „Wir warten auf“, der nächste Schritt je Mandant und der Feed der Woche. Justin hat neue Räume für Global
  // ausdrücklich gewünscht („entwickle neue Routen, neue Funktionen“).
  {
    key: "cockpit", label: "Global-Lage", Icon: Compass, mindest: "leitung", gruppe: "heute",
    satz: "FIAON Global: die Woche, der Auftragswert, der nächste Schritt.",
    punkte: [],
  },
  {
    // E-508: hieß „Lagezimmer“ und war die Startseite. Es zeigt die Privatkunden-Zahlen — der Name sagt es jetzt.
    key: "lage", label: "Lagezimmer Privat", Icon: LayoutDashboard, mindest: "leitung", gruppe: "heute",
    satz: "Privatkunden: der Tag auf einen Blick.",
    punkte: [],
  },
  // ── DIE WERKSTATT (26.08.2026) ──────────────────────────────────────────
  // Kein Verzeichnis auf /admin-Seiten, sondern ein eigener Raum: Diese fünf
  // Werkzeuge waren als Endpunkte gebaut und hatten keine einzige Tür.
  {
    key: "werkzeuge", label: "Werkstatt", Icon: Wrench, mindest: "leitung", gruppe: "heute",
    satz: "Werkzeuge auf den echten Daten.",
    punkte: [],
  },
  // ── KI-Team (E-409, 19.10.2026) ─────────────────────────────────────────
  // Mara und Aras in einem Raum: Heute, Aras, Mara, Werkzeuge (Ampel), Qualität (Prüf-Mara), Einstellungen & Kasse.
  {
    key: "ki", label: "KI-Team", Icon: Bot, mindest: "leitung", gruppe: "ki",
    satz: "Mara und Aras — der Tag, die Schalter.",
    punkte: [],
  },
  // ── Kunden ──────────────────────────────────────────────────────────────
  {
    key: "kundenliste", label: "Alle Kunden", Icon: Table2, mindest: "leitung", gruppe: "kunden",
    satz: "Der ganze Bestand — eine Person, eine Zeile.",
    punkte: [],
  },
  {
    // E-336: hieß „Kunden" — direkt neben „Alle Kunden" war nicht zu erkennen, was der Unterschied ist.
    key: "kunden", label: "Betreuung", Icon: Users, mindest: "leitung", gruppe: "kunden",
    satz: "Die Arbeit am Kunden.",
    punkte: [],
  },
  // ── FIAON Global (E-338) ────────────────────────────────────────────────
  // E-455 (29.10.2026): Justin — „Baue mir einen eigenen Bereich für die Global-Kunden in Global CI (Apple) … mit 1 Klick
  // alles lösen.“ Ausdrücklich ein EIGENER Raum (Ausnahme von „keine neuen Chef-Seiten“), oben in der Gruppe; derselbe
  // Datenweg wie „Global-Mandate“ (/chef/global), der unverändert daneben bleibt.
  {
    key: "global-kunden", label: "Global-Kunden", Icon: Building2, mindest: "leitung", gruppe: "global", nebenraum: true,
    satz: "Jeder Firmenkunde auf einer Seite — mit dem nächsten Schritt.",
    punkte: [],
  },
  {
    key: "global", label: "Global-Mandate", Icon: Globe2, mindest: "leitung", gruppe: "global",
    satz: "Firmenkunden — Mandate, Angebote, Radar.",
    punkte: [],
  },
  // ── Vertrieb ────────────────────────────────────────────────────────────
  {
    // E-336: Alles, was NEUE Kunden bringt — vorher verteilt auf „Kunden" und „Kommunikation".
    key: "vertrieb", label: "Vertrieb", Icon: Target, mindest: "leitung", gruppe: "vertrieb",
    satz: "Neue Kunden gewinnen.",
    punkte: [],
  },
  // ── DIE RÜCKHOLUNG (02.09.2026, E-074) ──────────────────────────────────
  // 96.840 € offener Auftragswert in fünf Segmenten. Eigener Raum, weil hier
  // Geldstrecken GESCHALTET werden — das gehört nicht zwischen Leseseiten.
  {
    // E-508: steht jetzt in der Gruppe „Privatkunden“ — zurückgeholt werden offene Privat-Anträge.
    key: "rueckholung", label: "Rückholung", Icon: RotateCcw, mindest: "geschaeftsfuehrung", gruppe: "kunden",
    satz: "Offene Anträge zurückholen.",
    punkte: [],
  },
  {
    key: "kommunikation", label: "Kommunikation", Icon: Send, mindest: "leitung", gruppe: "vertrieb",
    satz: "Postfach, WhatsApp, Mails.",
    punkte: [],
  },
  // ── BESUCHER (27.08.2026) ───────────────────────────────────────────────
  // Microsoft Clarity: Wer war da, und — wichtiger — wo hat es geklemmt.
  // E-378 (15.10.2026): dazu die eigene Messung ohne Cookies — Herkunft, Kampagnen, Trichter bis zum Kauf.
  {
    key: "besucher", label: "Besucher", Icon: Eye, mindest: "leitung", gruppe: "vertrieb",
    satz: "Wer kommt — und was daraus wird.",
    punkte: [],
  },
  // ── Geld ────────────────────────────────────────────────────────────────
  {
    key: "geld", label: "Geld", Icon: Landmark, mindest: "geschaeftsfuehrung", gruppe: "geld",
    satz: "Alles Geld in einem Raum.",
    punkte: [],
  },
  {
    key: "zahlungen", label: "Zahlungszentrale", Icon: ReceiptIcon, mindest: "geschaeftsfuehrung", gruppe: "geld",
    satz: "Jeder Zahlungseingang, gegengeprüft.",
    punkte: [],
  },
  {
    // 27.08.2026, Justins Auftrag: „Schau dir an was wir verdient haben, was
    // wir monatlich verdienen (jedes Paket = 12-Monats-Abo, Umsatz ×12) und
    // baue eine Unternehmensbewertung ein." Die eine Wahrheit über das Geld —
    // ersetzt inhaltlich die Stripe-Rechnung des alten Admin-Dashboards.
    key: "wert", label: "Verdienst & Wert", Icon: Gem, mindest: "geschaeftsfuehrung", gruppe: "geld",
    satz: "Verdient, MRR und Unternehmenswert.",
    punkte: [],
  },
  // ── Team ────────────────────────────────────────────────────────────────
  {
    key: "team", label: "Team", Icon: Handshake, mindest: "leitung", gruppe: "team",
    satz: "Menschen, Verträge, Bewerbungen.",
    punkte: [],
  },
  {
    key: "academy", label: "Academy", Icon: GraduationCap, mindest: "leitung", gruppe: "team",
    satz: "Einschulung und Funktionen.",
    punkte: [],
  },
  {
    key: "redaktion", label: "Redaktion", Icon: FileText, mindest: "leitung", gruppe: "team",
    satz: "Ratgeber schreiben und veröffentlichen.",
    punkte: [],
  },
  // ── System ──────────────────────────────────────────────────────────────
  // ── DAS REGISTER ────────────────────────────────────────────────────────
  // Die Antwort auf „kann man hier eigentlich alles?". Jede Fähigkeit der
  // Plattform mit Namen, Klartext und Direktverweis.
  {
    key: "register", label: "Register", Icon: LibraryBig, mindest: "leitung", gruppe: "system",
    satz: "Jede Funktion, durchsuchbar.",
    punkte: [],
  },
  {
    key: "system", label: "System", Icon: Settings, mindest: "geschaeftsfuehrung", gruppe: "system",
    satz: "Einstellungen, Diagnose, Audit.",
    punkte: [],
  },
];

/** Darf diese Stufe den Raum betreten? */
export function raumErlaubt(raum: ChefRaum, stufe: ChefStufe): boolean {
  return stufeReicht(stufe, raum.mindest);
}

/** Office-Sitzung derselben Person sicherstellen und melden — das Telefon (SoftphoneHost) hängt daran. */
async function telefonImChefbuero(): Promise<void> {
  try {
    const lese = async (url: string, init?: RequestInit) => {
      const r = await fetch(url, { credentials: "include", headers: { "Content-Type": "application/json" }, ...init });
      return { ok: r.ok, json: await r.json().catch(() => null) as any };
    };
    const chef = await lese("/api/fiaon/chef/status");
    const chefId = Number(chef.json?.agentId ?? 0) || null;
    // E-585 Nachtrag 6: Auch mit der ALTEN Inhaber-Anmeldung („quelle: alt“, ohne Person) — der Server gibt dann die
    // Office-Sitzung des Inhaber-Kontos aus (Justins Chrome war noch so angemeldet: kein Telefon unter /chef/cockpit).
    const alt = !chefId && chef.json?.angemeldet === true && chef.json?.quelle === "alt";
    if (!chefId && !alt) return;
    let ich = await lese("/api/fiaon/agent/me");
    if (!(ich.ok && ich.json?.agent)) {
      const sso = await lese("/api/fiaon/chef/office-sitzung", { method: "POST", body: "{}" });
      if (sso.ok) ich = await lese("/api/fiaon/agent/me");
    }
    const agent = ich.ok ? ich.json?.agent : null;
    // Nur die eigene Sitzung — nie eine „Ansicht als …“ oder (mit Personen-Anmeldung) ein fremdes Office-Konto im selben Browser.
    if (!agent || agent.ansicht || (chefId && Number(agent.id) !== chefId)) return;
    agentSitzung.setzen({ email: agent.email, name: agent.name });
  } catch { /* ohne Telefon weiter — das Chefbüro selbst bleibt bedienbar */ }
}

/** Das Zeichen je Raum — nur Anzeige, der Plan selbst bleibt reine Daten. */
const RAUM_ICON: Record<string, any> = {
  heute: Sun, aufgaben: ListChecks, post: Mail, termine: CalendarClock, assistent: Sparkles,
  leads: PhoneCall, angebote: FileText, kunden: Building2, partner: Handshake, akquise: Target, website: Globe2,
  eingang: Landmark, zahlungen: ReceiptIcon, ueberblick: TrendingUp, auszahlungen: Banknote, banking: Lock, investoren: PiggyBank,
  "ki-team": Bot, mara: MessageSquare, aras: PhoneCall, automatik: Send,
  mitarbeiter: Users, "neue-leute": UserPlus, austausch: Megaphone, academy: GraduationCap,
  einstellungen: Settings, werkstatt: Wrench, verzeichnis: LibraryBig,
  "p-start": LayoutDashboard, "p-kunden": Users, "p-lage": TrendingUp, "p-anrufen": PhoneCall, "p-nachfass": RotateCcw, "p-mail": Mail, "p-auskunft": FileText, "p-pflege": Copy,
};
const BEREICH_ICON: Record<string, any> = { heute: Sun, global: Globe2, geld: Landmark, ki: Bot, team: Users, system: Settings };
/** Diese Bereiche stehen immer offen — dort wird gearbeitet. Die übrigen klappen auf, wenn man sie braucht. */
const IMMER_OFFEN: BereichKey[] = ["heute", "global"];

/** Erster Reiter eines Raums, den diese Stufe öffnen darf. */
const ersterTab = (r: ChefbueroRaum, stufe: ChefStufe): ChefTab | undefined => tabsFuer(r, stufe)[0];

/**
 * Zwei leise Zahlen aus den vorhandenen Zählern (/admin/hub/badges): deine offene Liste — und was privat wartet
 * (gemeldete, noch nicht geprüfte Zahlungen). Kein Fehler, kein Ladebalken: Klappt es nicht, bleibt die alte Zahl.
 */
function useZaehler(): { privat: number; liste: number } {
  const [z, setZ] = useState({ privat: 0, liste: 0 });
  useEffect(() => {
    let weg = false;
    const holen = () => {
      if (document.visibilityState !== "visible") return;
      fetch("/api/fiaon/admin/hub/badges", { credentials: "include" })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => { if (!weg && j?.ok) setZ({ privat: Math.max(0, Number(j.badges?.zahlungen) || 0), liste: Math.max(0, Number(j.badges?.todoOffen) || 0) }); })
        .catch(() => { /* leise */ });
    };
    const erst = window.setTimeout(holen, 1500); // nach dem ersten Bild — die Seite geht vor
    const uhr = window.setInterval(holen, 5 * 60_000);
    return () => { weg = true; window.clearTimeout(erst); window.clearInterval(uhr); };
  }, []);
  return z;
}

/**
 * Neuer Ort → oben anfangen; mit „Zurück“/„Vor“ dorthin, wo man war. Gerollt wird #root, nicht das Fenster.
 * Die Stelle steht je Adresse im sessionStorage (dieser Tab): /chef/<raum> und /chef/s/<seite> sind verschiedene Routen, die
 * Hülle entsteht dabei neu — ein Merker in React wäre weg. Wiederhergestellt wird erst, wenn der Inhalt hoch genug ist
 * (kurz nachprüfen, höchstens 1,5 s; wer selbst rollt, beendet das Warten).
 */
const ROLL = "cbn-roll:";
const adresse = () => `${window.location.pathname}${window.location.search}`;
const bildlauf = { zurueckZu: null as string | null, an: false, uhr: 0, gezeigt: { hier: "", am: 0 } };
function rollMerken(wurzel: HTMLElement) {
  if (bildlauf.zurueckZu || !document.querySelector(".cbn .cb-szene > *") || document.querySelector(".cbn .on-blatt")) return; // während des Wiederherstellens und ohne Inhalt nichts merken
  try { window.sessionStorage.setItem(ROLL + adresse(), String(Math.round(wurzel.scrollTop))); } catch { /* privates Fenster */ }
}
/** Die gemerkte Stelle dieser Adresse wiederherstellen — sobald der Inhalt hoch genug ist, höchstens 1,5 s lang. */
function wiederherstellen(wurzel: HTMLElement, hier: string) {
  window.clearInterval(bildlauf.uhr);
  let ziel = 0;
  try { ziel = Number(window.sessionStorage.getItem(ROLL + hier) || 0); } catch { /* egal */ }
  if (!ziel) { bildlauf.zurueckZu = null; wurzel.scrollTop = 0; return; }
  const start = Date.now();
  let aus = false;
  const halt = () => { aus = true; };
  wurzel.addEventListener("wheel", halt, { passive: true, once: true });
  wurzel.addEventListener("touchstart", halt, { passive: true, once: true });
  window.addEventListener("keydown", halt, { once: true });
  wurzel.addEventListener("pointerdown", halt, { passive: true, once: true });
  const versuch = () => {
    const fertig = aus || Date.now() - start > 1600 || adresse() !== hier;
    if (!fertig && wurzel.scrollHeight - wurzel.clientHeight >= ziel - 2) {
      // Bis zum Ende der 1,5 s festhalten: Lädt die Seite ihre Daten nach, wird sie kurz kürzer, und der Browser schöbe die Stelle nach oben.
      if (Math.abs(wurzel.scrollTop - ziel) > 2) wurzel.scrollTop = ziel;
    }
  };
  versuch();
  bildlauf.uhr = window.setInterval(versuch, 80);
}
function useBildlauf(pfad: string) {
  useEffect(() => {
    const wurzel = document.getElementById("root");
    if (!wurzel || bildlauf.an) return;
    bildlauf.an = true;
    let takt = 0;
    const rollt = () => { if (!takt) takt = window.setTimeout(() => { takt = 0; rollMerken(wurzel); }, 120); };
    // „Zurück“/„Vor“: Der Router zeichnet die Seite manchmal schon, bevor dieses Ereignis hier ankommt — dann gleich wiederherstellen.
    const pop = () => {
      const hier = adresse();
      bildlauf.zurueckZu = hier;
      if (bildlauf.gezeigt.hier === hier && Date.now() - bildlauf.gezeigt.am < 600) wiederherstellen(wurzel, hier);
    };
    wurzel.addEventListener("scroll", rollt, { passive: true });
    window.addEventListener("popstate", pop, true);
    return () => { bildlauf.an = false; if (takt) window.clearTimeout(takt); wurzel.removeEventListener("scroll", rollt); window.removeEventListener("popstate", pop, true); };
  }, []);
  useLayoutEffect(() => {
    const wurzel = document.getElementById("root");
    if (!wurzel) return;
    const hier = adresse();
    bildlauf.gezeigt = { hier, am: Date.now() };
    if (bildlauf.zurueckZu === hier) { wiederherstellen(wurzel, hier); return; }
    window.clearInterval(bildlauf.uhr); bildlauf.zurueckZu = null;
    wurzel.scrollTop = 0; // neuer Ort: oben anfangen
  }, [pfad]);
}

export function ChefShell({ stufe, name, titel, ort, raumKey, onAbmelden, children, vollflaeche = false, seiteSlug = null, volltext = false }: {
  stufe: ChefStufe; name: string | null;
  /** Wo man ist: Raum, Reiter, Bereich (chefbuero-raeume.ts › ortFinden). */
  ort: Ort;
  /** Schlüssel des alten Raums und der offenen Seite — Schlüssel für Seitenwechsel, Kurzmodus und Rollrahmen. */
  raumKey: string; seiteSlug?: string | null;
  /** E-342: Auf dieser Seite ist langer Text Inhalt (Chats, Mails) — der Kurzmodus kürzt nichts. */
  volltext?: boolean;
  onAbmelden: () => void; children: ReactNode;
  /** Anzeigetitel der Person (admin_titel) — ersetzt den Stufennamen. */
  titel?: string | null;
  /** E-IT-H (08.10.2026): Die offene Seite füllt das Fenster (Klasse `cb-voll`) — heute nur /chef/s/whatsapp. */
  vollflaeche?: boolean;
}) {
  const [pfad] = useLocation();
  // Auch ein Reiter (?reiter=…) ist ein neuer Ort: oben anfangen. Andere Angaben (Filter, offene Akte) rollen nicht.
  const reiter = new URLSearchParams(useSearch()).get("reiter") ?? "";
  useBildlauf(`${pfad}|${reiter}`);
  const [menueOffen, setMenueOffen] = useState(false);
  useEffect(() => { setMenueOffen(false); }, [pfad]);
  // Das Blatt am Handy: der Hintergrund rollt nicht mit, Esc schließt.
  useEffect(() => {
    if (!menueOffen) return;
    // Kein overflow:hidden an #root — das setzte die Stelle der Seite darunter zurück. Das Blatt rollt für sich (overscroll-behavior).
    const taste = (e: KeyboardEvent) => { if (e.key === "Escape") setMenueOffen(false); };
    window.addEventListener("keydown", taste);
    return () => window.removeEventListener("keydown", taste);
  }, [menueOffen]);
  // Teile außerhalb des Rahmens (Fenster, Telefonknopf, Rundgang) bekommen ihren neutralen Stil über diese Klassen am body.
  useEffect(() => {
    document.body.classList.add("on-koerper", "cbn-koerper");
    return () => document.body.classList.remove("on-koerper", "cbn-koerper");
  }, []);
  // ── DAS TELEFON IM CHEFBÜRO (E-585 Nachtrag 4, 18.12.2026) ─────────────────
  // Justin: „Im Chefbüro hab ich kein Telefon, da brauch ich eines.“ Dieselbe EINE Anmeldung wie in der Akte
  // (E-352): Hat die Chefbüro-Person noch keine Office-Sitzung, bekommt sie sie still dazu. Dann meldet der
  // Rahmen die Sitzung, und SoftphoneHost zeigt das Telefon auch unter /chef — mit Hotline, Anrufliste, Rückruf.
  useEffect(() => { void telefonImChefbuero(); }, []);
  // ── ⌘K / Strg+K (E-336): öffnet die Suche von jeder Seite aus; ein zweites ⌘K schließt sie. ──
  const [sucheOffen, setSucheOffen] = useState(false);
  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSucheOffen((v) => !v);
      }
    };
    window.addEventListener("keydown", taste);
    return () => window.removeEventListener("keydown", taste);
  }, []);
  const istMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const darf = useCallback((mindest?: ChefStufe) => stufeReicht(stufe, mindest), [stufe]);
  // Die Leiste: offen wie im Office; wer sie einklappt, behält das in diesem Browser.
  const [eng, setEng] = useState<boolean>(() => { try { return window.localStorage.getItem("chef-leiste") === "eng"; } catch { return false; } });
  const schmalSetzen = (v: boolean) => { setEng(v); try { window.localStorage.setItem("chef-leiste", v ? "eng" : "breit"); } catch { /* egal */ } };
  const [auf, setAuf] = useState<BereichKey | null>(null);
  useEffect(() => { setAuf(ort.bereich); }, [ort.bereich]);
  // ── DER KURZMODUS (E-342, 12.10.2026) ────────────────────────────────────
  // Justin: „überall viel zu viel Text — mach das besser, auf jeder Seite, in jeder Ansicht."
  // Lange ERKLÄRUNGEN (Absätze unter Überschriften, Hinweise unter Feldern, leise Grautexte der alten
  // Admin-Seiten) zeigen zwei Zeilen; ein Klick klappt sie auf. Inhalt (Chats, Mails, Notizen, Tabellen,
  // Dialoge) bleibt ganz — Seiten mit `volltext` (chef-seiten.tsx) und [data-volltext] sind ausgenommen.
  useEffect(() => {
    if (volltext) return;
    const wurzel = document.querySelector(".cb-inhalt");
    if (!wurzel) return;
    const geprueft = new WeakSet<Element>();
    let takt = 0;
    const kuerzen = () => {
      takt = 0;
      wurzel.querySelectorAll(KURZ_ZIELE).forEach((el) => {
        if (geprueft.has(el)) return;
        geprueft.add(el);
        if (el.closest(KURZ_NIE)) return;
        if ((el.textContent || "").trim().length < KURZ_AB_ZEICHEN) return;
        const d = getComputedStyle(el).display;
        if (d !== "block" && d !== "inline" && d !== "inline-block") return;
        el.classList.add("cb-kurz");
        el.setAttribute("title", "Klicken: ganzer Text");
      });
    };
    const beobachter = new MutationObserver(() => { if (!takt) takt = window.setTimeout(kuerzen, 180); });
    beobachter.observe(wurzel, { childList: true, subtree: true });
    kuerzen();
    const klick = (e: Event) => {
      const t = e.target as Element | null;
      if (!t || t.closest("a, button, input, select, textarea, label input")) return;
      const k = t.closest(".cb-kurz");
      if (!k) return;
      k.classList.toggle("cb-kurz-auf");
      k.setAttribute("title", k.classList.contains("cb-kurz-auf") ? "Klicken: kürzer" : "Klicken: ganzer Text");
    };
    wurzel.addEventListener("click", klick);
    return () => {
      beobachter.disconnect(); wurzel.removeEventListener("click", klick); if (takt) clearTimeout(takt);
      wurzel.querySelectorAll(".cb-kurz").forEach((el) => { el.classList.remove("cb-kurz", "cb-kurz-auf"); el.removeAttribute("title"); });
    };
  }, [volltext, raumKey, seiteSlug]);
  // ── ROLLRAHMEN SIND SICHTBAR (22.10.2026, Chefbüro am Handy) ─────────────
  // Eine breite Tabelle rollt am Telefon in ihrem Rahmen — aber man sah nicht, DASS dort mehr steht: Die Spalten
  // „Stand“, „Zuständig“ … lagen unsichtbar rechts. Jeder Rahmen, der gerade seitlich rollen kann, trägt
  // data-rollt="rechts" | "links" | "beide"; chefbuero-handy.css blendet die Kante dort weich aus.
  useEffect(() => {
    const wurzel = document.querySelector(".cb-inhalt");
    if (!wurzel) return;
    const KANDIDATEN = "[class*='overflow-x-auto'], [class*='overflow-auto'], [class*='overflow-x-scroll'], .cm-tab-halter, .cl-tab-huelle, .cw-tabelle-rahmen, [data-rollrahmen]";
    const beobachtet = new WeakSet<Element>();
    const markieren = (el: HTMLElement) => {
      const ox = getComputedStyle(el).overflowX;
      const rollt = (ox === "auto" || ox === "scroll") && el.scrollWidth > el.clientWidth + 2;
      if (!rollt) { if (el.hasAttribute("data-rollt")) el.removeAttribute("data-rollt"); return; }
      const links = el.scrollLeft > 2;
      const rechts = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
      const wert = links && rechts ? "beide" : rechts ? "rechts" : links ? "links" : "";
      if (el.getAttribute("data-rollt") !== wert) el.setAttribute("data-rollt", wert);
      if (!beobachtet.has(el)) {
        beobachtet.add(el);
        let bild = 0;
        el.addEventListener("scroll", () => { if (!bild) bild = requestAnimationFrame(() => { bild = 0; markieren(el); }); }, { passive: true });
      }
    };
    let takt = 0;
    const pruefen = () => {
      takt = 0;
      const kandidaten = new Set<HTMLElement>(Array.from(wurzel.querySelectorAll<HTMLElement>(KANDIDATEN)));
      wurzel.querySelectorAll("table").forEach((t) => {
        if (t.parentElement) kandidaten.add(t.parentElement);
        if (t.parentElement?.parentElement) kandidaten.add(t.parentElement.parentElement);
      });
      kandidaten.forEach(markieren);
    };
    const spaeter = () => { if (!takt) takt = window.setTimeout(pruefen, 250); };
    const beobachter = new MutationObserver(spaeter);
    beobachter.observe(wurzel, { childList: true, subtree: true });
    window.addEventListener("resize", spaeter);
    pruefen();
    return () => { beobachter.disconnect(); window.removeEventListener("resize", spaeter); if (takt) clearTimeout(takt); };
  }, [raumKey, seiteSlug]);
  // ── DIE ZAHL AM MENÜPUNKT „GLOBAL-MANDATE“ (E-451, 28.10.2026) ──────────
  // Wie viele Akten haben Neues vom Kunden (ungesehene Uploads und unterschriebene Fassungen, ungelesene Nachrichten)?
  // Leise im Takt des Raums (60 s, nur bei sichtbarem Tab, sofort beim Zurückkehren) und sofort, wenn der Global-Raum
  // etwas als gesehen/gelesen markiert (Ereignis „chef-global-geaendert“). Kein Ladebalken, kein Fehler — schlägt es fehl,
  // bleibt die alte Zahl stehen.
  const [globalNeu, setGlobalNeu] = useState(0);
  useEffect(() => {
    let weg = false;
    const holen = () => {
      if (document.visibilityState !== "visible") return;
      fetch("/api/fiaon/chef/global/neu-zahl", { credentials: "include" })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => { if (!weg && j?.ok) setGlobalNeu(Math.max(0, Number(j.akten) || 0)); })
        .catch(() => { /* leise: alte Zahl bleibt */ });
    };
    holen();
    const uhr = window.setInterval(holen, 60_000);
    document.addEventListener("visibilitychange", holen);
    window.addEventListener("chef-global-geaendert", holen);
    return () => {
      weg = true; window.clearInterval(uhr);
      document.removeEventListener("visibilitychange", holen);
      window.removeEventListener("chef-global-geaendert", holen);
    };
  }, []);
  const { privat: privatWartet, liste: listeOffen } = useZaehler();
  const privat = ort.bereich === "privat";
  const offenKey = ort.tab ? tabKey(ort.tab) : null;
  const vorname = String(name || "").split(" ")[0];
  const stunde = new Date().getHours();
  const gruss = stunde < 11 ? "Guten Morgen" : stunde < 18 ? "Guten Tag" : "Guten Abend";
  const amt = titel || STUFEN_NAME[stufe];
  const initialen = String(name || amt).split(/\s+/).map((t) => t[0]).join("").slice(0, 2).toUpperCase();

  // ── Die Leiste ──
  const punkt = (r: ChefbueroRaum) => {
    const ziel = ersterTab(r, stufe);
    const Icon = RAUM_ICON[r.key] ?? Compass;
    if (!ziel) {
      return (
        <div key={r.key} className="on-punkt cbn-zu" title={`${r.label} — ab Stufe ${STUFEN_NAME[niedrigste(r)]}`} aria-disabled="true">
          <Icon size={18} strokeWidth={1.75} aria-hidden="true" /><span>{r.label}</span><Lock size={13} strokeWidth={1.75} aria-hidden="true" />
        </div>
      );
    }
    const an = ort.raum?.key === r.key;
    // E-451: Wie viele Akten haben Neues vom Kunden? Die Zahl steht am Raum „Kunden“ (FIAON Global).
    const n = r.key === "kunden" ? globalNeu : r.key === "aufgaben" ? listeOffen : 0;
    const inhalt = (
      <>
        <Icon size={18} strokeWidth={1.75} aria-hidden="true" /><span>{r.label}</span>
        {ziel.adresse && <ArrowUpRight className="cbn-raus" size={14} strokeWidth={1.75} aria-hidden="true" />}
        {n > 0 && <em className="cb-zahl" title={r.key === "aufgaben" ? `${n} offen auf deiner Liste` : `${n} ${n === 1 ? "Akte" : "Akten"} mit Neuem vom Kunden`} aria-label={r.key === "aufgaben" ? `${n} offen` : `${n} neu`}>{n > 99 ? "99+" : n}</em>}
      </>
    );
    return <Link key={r.key} href={tabPfad(ziel)} className={`on-punkt${an ? " an" : ""}`} aria-current={an ? "page" : undefined} title={r.satz}>{inhalt}</Link>;
  };
  const liste = (blatt: boolean) => privat ? (
    <>
      <Link href="/chef" className="on-punkt cbn-zurueck" title="Zurück zum Chefbüro"><ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" /><span>Zurück zum Chefbüro</span></Link>
      <div className="on-gruppe-titel">{PRIVAT_LABEL}</div>
      {raeumeVon("privat").map(punkt)}
    </>
  ) : (
    <>
      {BEREICHE.map((b) => {
        const fest = IMMER_OFFEN.includes(b.key);
        const offen = fest || auf === b.key;
        const Zeichen = BEREICH_ICON[b.key] ?? Compass;
        return (
          <div key={b.key} className={`cbn-bereich${offen ? " offen" : ""}`} role="group" aria-label={b.label}>
            {fest ? <div className="on-gruppe-titel">{b.label}</div> : (
              <button type="button" className={`cbn-bereich-knopf${ort.bereich === b.key ? " hier" : ""}`} aria-expanded={offen} title={b.label}
                      onClick={() => { if (eng && !blatt) { schmalSetzen(false); setAuf(b.key); return; } setAuf(offen ? null : b.key); }}>
                <Zeichen className="cbn-nur-eng" size={18} strokeWidth={1.75} aria-hidden="true" /><span>{b.label}</span><ChevronRight className="cbn-pfeil" size={14} strokeWidth={2} aria-hidden="true" />
              </button>
            )}
            {offen && <div className="cbn-bereich-liste">{raeumeVon(b.key).map(punkt)}</div>}
          </div>
        );
      })}
    </>
  );
  /** Der EINE leise Eintrag der Privatkunden — ganz unten, klein und grau, mit höchstens einem Punkt. */
  const privatEintrag = !privat && (
    <Link href={PRIVAT_PFAD} className="cbn-privat" title="Privatkunden — der eigene Bereich zum Nachsehen">
      <UserRound size={15} strokeWidth={1.75} aria-hidden="true" /><span>{PRIVAT_LABEL}</span>
      {privatWartet > 0 && <em title={`${privatWartet} gemeldete ${privatWartet === 1 ? "Zahlung wartet" : "Zahlungen warten"} auf Prüfung`}><i aria-hidden="true" />{privatWartet > 99 ? "99+" : privatWartet}</em>}
    </Link>
  );
  const ich = (
    <div className="on-ich">
      <span className="on-gesicht" aria-hidden="true">{initialen}</span>
      <div style={{ minWidth: 0, flex: 1 }}>
        <b>{name || "Chefbüro"}</b>
        <span className="cb-stufe" title={`Angemeldet als ${amt} (Stufe ${STUFEN_NAME[stufe]})`}><i className="punkt" aria-hidden="true" />{amt}</span>
      </div>
      <button type="button" className="on-rund" title="Abmelden" aria-label="Abmelden" onClick={onAbmelden}><LogOut size={15} /></button>
    </div>
  );
  const marke = <Link href="/chef" className="on-marke" aria-label="FIAON Chefbüro – Heute"><b>FIAON</b><span>CHEFBÜRO</span></Link>;

  // ── Kopf des Raums ──
  const istHeute = ort.tab?.raum === "heute";
  const tabs = ort.raum ? tabsFuer(ort.raum, stufe, offenKey) : [];
  const alterRaum = !ort.raum ? CHEF_RAEUME.find((r) => r.key === raumKey) : null;
  const kopfTitel = istHeute ? (vorname ? `${gruss}, ${vorname}.` : `${gruss}.`) : ort.tab?.raum === "privat" ? PRIVAT_LABEL : ort.raum?.label ?? alterRaum?.label ?? "Chefbüro";
  const kopfSatz = istHeute ? new Date().toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", weekday: "long", day: "numeric", month: "long" }) : ort.tab?.satz ?? ort.raum?.satz ?? alterRaum?.satz ?? "";
  // Der offene Raum ist in der Leiste immer zu sehen, auch wenn darüber viel aufgeklappt ist.
  const leisteRef = useRef<HTMLElement | null>(null);
  // Nur die Liste selbst rollen (kein scrollIntoView: das zöge auch #root mit und machte „Zurück an dieselbe Stelle“ zunichte).
  useEffect(() => {
    const t = window.setTimeout(() => {
      const liste = leisteRef.current; const an = liste?.querySelector<HTMLElement>(".on-punkt.an");
      if (!liste || !an) return;
      const o = an.offsetTop - liste.offsetTop;
      if (o < liste.scrollTop) liste.scrollTop = o - 8; else if (o + an.offsetHeight > liste.scrollTop + liste.clientHeight) liste.scrollTop = o + an.offsetHeight - liste.clientHeight + 8;
    }, 60);
    return () => window.clearTimeout(t);
  }, [ort.raum?.key, auf]);
  const reiterRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    // Der offene Reiter steht in seiner Leiste im Bild — seitlich gerollt wird nur die Leiste.
    const leiste = reiterRef.current; const an = leiste?.querySelector<HTMLElement>("[aria-current]");
    if (leiste && an && leiste.scrollWidth > leiste.clientWidth) leiste.scrollLeft = Math.max(0, an.offsetLeft - (leiste.clientWidth - an.offsetWidth) / 2);
  }, [offenKey]);

  return (
    <MeldungAnbieter>
    <div className={`cb cbn on${eng ? " eng" : ""}${privat ? " cbn-ist-privat" : ""}${vollflaeche ? " cb-voll" : ""}`} data-fiaon="chefbuero">
      <aside className="on-leiste cb-leiste" aria-label="Räume">
        <div className="on-leiste-kopf">
          {marke}
          <button type="button" className="on-klapp" onClick={() => schmalSetzen(!eng)} aria-expanded={!eng}
                  aria-label={eng ? "Leiste ausklappen" : "Leiste einklappen"} title={eng ? "Leiste ausklappen" : "Leiste einklappen"}>
            {eng ? <PanelLeftOpen size={16} strokeWidth={1.75} aria-hidden="true" /> : <PanelLeftClose size={16} strokeWidth={1.75} aria-hidden="true" />}
          </button>
        </div>
        <button type="button" className="on-suche-knopf cb-suche" onClick={() => setSucheOffen(true)} aria-keyshortcuts="Meta+K Control+K"
                aria-label="Suchen" title={`Kunden, Firmen und Räume suchen (${istMac ? "⌘K" : "Strg+K"})`}>
          <Search size={15} aria-hidden="true" />Suchen<kbd>{istMac ? "⌘K" : "Strg K"}</kbd>
        </button>
        <nav className="on-leiste-liste" aria-label="Räume" ref={leisteRef}>{liste(false)}</nav>
        <div className="on-fuss">{privatEintrag}{ich}</div>
      </aside>

      <div className="cbn-spalte">
        <header className="on-kopf">
          {marke}
          <button type="button" className="on-rund cb-suche-rund" onClick={() => setSucheOffen(true)} aria-label="Suchen"><Search size={18} /></button>
          <button type="button" className="on-rund cb-burger" onClick={() => setMenueOffen(true)} aria-label="Menü öffnen" aria-expanded={menueOffen}><Menu size={19} /></button>
        </header>
        <main className="on-inhalt cb-inhalt" id="inhalt">
          {privat && <p className="cbn-ort"><Link href="/chef"><ArrowLeft size={14} strokeWidth={1.75} aria-hidden="true" />Zurück zum Chefbüro</Link><span>Du bist im Bereich Privatkunden.</span></p>}
          <div className={`cbn-kopf${istHeute ? " heute" : ""}`}>
            <div className="cbn-kopf-text" key={ort.raum?.key ?? raumKey}>
              <div className="cbn-titel" role="heading" aria-level={1}>{kopfTitel}</div>
              {kopfSatz && <p>{kopfSatz}</p>}
            </div>
            <div className="cbn-kopf-tun">
              {darf("geschaeftsfuehrung") && !privat && ort.tab?.slug !== "assistent" && (
                <Link href="/chef/s/assistent" className="on-leise-knopf klein" title="Sag dem Assistenten, was zu tun ist — du bestätigst jeden Schritt"><Sparkles size={15} strokeWidth={1.75} aria-hidden="true" /><span>Assistent</span></Link>
              )}
              {/* E-608 (19.12.2026): der echte Claude-Chat als eigenes Fenster — nur für den Inhaber (Justins Zugang). */}
              {stufe === "inhaber" && (
                <button type="button" className="cb-justin-chat" onClick={justinChatOeffnen}
                        title="Justin-Chat öffnen — derselbe Claude-Chat wie am Mac, als eigenes Fenster" aria-label="Justin-Chat öffnen">
                  <MessageSquare size={15} strokeWidth={1.75} />
                  <span>Justin-Chat</span>
                </button>
              )}
            </div>
          </div>
          {(tabs.length > 1 || !!ort.raum?.verweise?.length) && (
            <div className="cbn-reiterzeile">
              {tabs.length > 1 && (
                <nav className="cbn-reiter" aria-label={`Reiter in ${ort.raum?.label}`} ref={reiterRef}>
                  {tabs.map((t) => {
                    const an = tabKey(t) === offenKey;
                    return <Link key={tabKey(t)} href={t.nurOffen ? pfad : tabPfad(t)} className={an ? "an" : undefined} aria-current={an ? "page" : undefined}>{t.label}</Link>;
                  })}
                </nav>
              )}
              {ort.raum?.verweise?.filter((v) => darf(v.mindest)).map((v) => (
                <Link key={v.pfad} href={v.pfad} className="cbn-verweis" title="Steht im Bereich Privatkunden — der Link führt direkt dorthin">{v.label}<ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" /></Link>
              ))}
            </div>
          )}
          {/* E-246: Die KI-Pause steht auf JEDER Chefbüro-Seite oben — nur solange sie gilt. */}
          <KiPauseBand inhaber={stufe === "inhaber"} />
          {/* E-261: Die WhatsApp-Pause ebenso (z. B. Meta kann nicht abbuchen, #131042) — nur solange sie gilt. */}
          <WaPauseBand inhaber={stufe === "inhaber"} />
          {/* E-346: Jeder Seitenwechsel blendet weich ein — die Szene trägt den Ort als Schlüssel. */}
          <div className="cb-szene" key={`${raumKey}/${seiteSlug ?? ""}`}>{children}</div>
        </main>
      </div>

      {menueOffen && (
        <>
          <div className="on-schleier" onClick={() => setMenueOffen(false)} aria-hidden="true" />
          <div className="on-blatt cb-schublade offen" role="dialog" aria-modal="true" aria-label="Menü">
            <div className="on-blatt-griff" aria-hidden="true" />
            <div className="cbn-blatt-kopf">
              {ich}
              <button type="button" className="on-rund" onClick={() => setMenueOffen(false)} aria-label="Menü schließen"><X size={18} /></button>
            </div>
            <nav className="cbn-blatt-liste" aria-label="Räume">{liste(true)}</nav>
            <div className="cbn-blatt-fuss">
              {stufe === "inhaber" && (
                <button type="button" className="cb-schublade-chat" onClick={() => { setMenueOffen(false); justinChatOeffnen(); }}>
                  <MessageSquare size={17} /><span>Justin-Chat</span>
                </button>
              )}
              {privatEintrag}
            </div>
          </div>
        </>
      )}

      <ChefSuche offen={sucheOffen} schliessen={() => setSucheOffen(false)} raeume={CHEF_RAEUME} zeichen={RAUM_ICON} darf={darf} />
    </div>
    </MeldungAnbieter>
  );
}

/** Die niedrigste Stufe, die in diesem Raum irgendeinen Reiter öffnen darf — für den Hinweis am Schloss. */
function niedrigste(r: ChefbueroRaum): ChefStufe {
  return (["leitung", "geschaeftsfuehrung", "inhaber"] as ChefStufe[]).find((x) => r.tabs.some((t) => t.mindest === x)) ?? "inhaber";
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE ALTEN KACHEL-ADRESSEN (/chef/geld, /chef/team, /chef/system …)
//
// Diese acht Räume hatten nie eine eigene Seite, nur Kacheln. Wer noch einen Link darauf hat, sieht weiter genau diese
// Seiten — geordnet wie im neuen Plan. Was privat ist, steht leise darunter und führt in den Bereich Privatkunden.
// ═══════════════════════════════════════════════════════════════════════════
export function ChefRaumSeite({ raum, stufe }: { raum: ChefRaum; stufe: ChefStufe }) {
  const seiten = seitenFuerRaum(raum.key).filter((s) => stufeReicht(stufe, s.mindest));
  const imPrivaten = raumVon("slug", seiten[0]?.slug ?? "")?.bereich === "privat";
  const haupt = seiten.filter((s) => (raumVon("slug", s.slug)?.bereich === "privat") === imPrivaten);
  const rest = seiten.filter((s) => !haupt.includes(s));
  return (
    <div>
      <div className="cbn-kacheln">
        {haupt.map((s, i) => (
          <Link key={s.slug} href={chefPfad(s)} className="cbn-kachel" style={{ ["--i" as any]: i }}>
            <span><b>{s.label}</b><small>{s.satz}</small></span>
            <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        ))}
      </div>
      {rest.length > 0 && (
        <p className="cbn-leise">{imPrivaten ? "Im Chefbüro" : PRIVAT_LABEL}: {rest.map((s, i) => <span key={s.slug}>{i > 0 && " · "}<Link href={chefPfad(s)}>{s.label}</Link></span>)}</p>
      )}
      {seiten.length === 0 && <p className="cbn-leise">Für diese Adresse gibt es bei deiner Stufe keine Seite.</p>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// EINE SEITE IM CHEFBÜRO
//
// Die Hülle um eine übernommene Seite. `.cbs` = Admin-Seite (hell gebaut, chefbuero-neutral.css nimmt das Blau heraus),
// `.cbs-eigen` = fürs Chefbüro gebaut. Unten steht der Weg zum nächsten Reiter desselben Raums (E-342: „geführt werden“).
// ═══════════════════════════════════════════════════════════════════════════
export function ChefSeitenRahmen({ seite, ort, stufe, children }: {
  seite: { slug?: string; label: string; satz: string; raum: string; eigenesDesign?: boolean };
  ort: Ort; stufe: ChefStufe; children: ReactNode;
}) {
  return (
    <div className="cbs-huelle">
      <div className={seite.eigenesDesign ? "cbs-eigen" : "cbs"}>{children}</div>
      <WeiterImRaum ort={ort} stufe={stufe} />
    </div>
  );
}
/** „Weiter: …“ zum nächsten Reiter — nur, wenn es einen gibt. */
export function WeiterImRaum({ ort, stufe }: { ort: Ort; stufe: ChefStufe }) {
  if (!ort.raum || !ort.tab || ort.tab.nurOffen) return null;
  const tabs = tabsFuer(ort.raum, stufe);
  const weiter = tabs[tabs.findIndex((t) => tabKey(t) === tabKey(ort.tab!)) + 1];
  if (!weiter || weiter.adresse) return null;
  return (
    <nav className="cbn-weiter" aria-label="Nächster Reiter">
      <Link href={tabPfad(weiter)}>Weiter: <b>{weiter.label}</b><ChevronRight size={15} strokeWidth={1.75} aria-hidden="true" /></Link>
    </nav>
  );
}
