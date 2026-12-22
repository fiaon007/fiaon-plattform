// ═══════════════════════════════════════════════════════════════════════════
// DER WHATSAPP-RAUM (23.09.2026, E-210) — /agent/whatsapp und /chef/s/whatsapp
//
// Justin: „Wir brauchen für die Mitarbeiter, Chef und einfach jeden einen
// Bereich der WHATSAPP heißt … wo die Mitarbeiter mit den Kunden schreiben
// können (aber eben 100 % mitgedacht!), das ‚moderne' WhatsApp."
//
// EIN Raum, zwei Brillen: Der Mitarbeiter sieht die Gespräche SEINER Menschen,
// die Leitung sieht alle. Dieselben Routen, dieselbe Oberfläche — der
// Unterschied entsteht hier, nicht im Browser.
//
// Was dieser Raum anders macht als ein Chat-Fenster:
// · Das 24-Stunden-Fenster ist sichtbar und wird durchgesetzt: Ist es zu,
//   lässt der Server keinen Freitext durch, sondern nur freigegebene Vorlagen.
// · Mara und Mensch teilen sich den Tisch: Schreibt ein Mensch, pausiert Mara
//   in diesem Gespräch automatisch.
// · Wer ein Gespräch offen hat, ist für die anderen sichtbar — sonst
//   antworten zwei gleichzeitig.
// · Jede ausgehende Zeile läuft durch die Wortwand UND die WhatsApp-Richtlinie
//   (keine Mahnung, keine Forderung).
// ═══════════════════════════════════════════════════════════════════════════
import { Router, type Response } from "express";
import { sqlPool } from "../lib/db-pool";
import { kreisAus, kreisPersonSql } from "../lib/fiaon-kreis-filter";
import { requireAgent, type AgentRequest } from "./fiaon-agent";
import { requireChef, type ChefRequest } from "./fiaon-chef-zugang";
import {
  waTabellen, waSenden, waVerlauf, waZahlen, waKonfig, sendePruefung, vorlagenStand, fensterOffen, empfaengerNamen,
} from "../lib/fiaon-whatsapp";
import { WA_VORLAGEN, vorlageStamm, vorlageNutzbar, vorlageZumSenden, vorlageVorschau } from "../../shared/fiaon-lead-texte";
import { istAutoantwort, stufeAusAntrag, persoenlicherLink, type LinkStufe } from "../../shared/fiaon-mara-ton";
import { abgeschicktSql } from "../../shared/fiaon-antrag-stand";
// E-IT-H (08.10.2026, Punkt 15): Filter, Grenze und Suche der Liste — eine Quelle für Raum und Server.
import { listenGrenze, sucheZerlegen, vorschauKuerzen, wirksamerFilter } from "../../shared/fiaon-wa-raum";
import type { BetreuerMenge } from "../lib/fiaon-abwesenheit";
// 20.10.2026: Bilder, Sprachnachrichten, Dokumente — gemerkt bei waEingang, abgeholt erst beim Hinsehen.
import { auslieferung, medienFuerZeilen, medienLaden, medienTabelle } from "../lib/fiaon-wa-medien";

// ═══════════════════════════════════════════════════════════════════════════
// WAS DIE OBERFLÄCHE ZUSÄTZLICH BRAUCHT (28.09.2026, E-248)
//
// Justin: „Mara soll … super freundlich … und kontextbezogen" — und im Raum
// sah man nicht einmal, WER geschrieben hat: „Mara", „Mara Lindner",
// „Leitung", „Florentine" standen alle in derselben blauen Blase, Vorlagen
// hießen „kkb anfrage", und die Autoantwort eines Nagelstudios sah aus wie
// ein Kunde. Die Route liefert deshalb je Nachricht:
//   · absender  kunde | mara | mensch — aus `von`, nicht aus Namen geraten
//   · auto      Autoantwort (dieselben Muster wie Maras Schweigeregel,
//               shared/fiaon-mara-ton.ts; eine spätere Spalte `auto_antwort`
//               an fiaon_whatsapp gewinnt, sobald es sie gibt)
//   · vorlageName  Klartextname der Vorlage („Antrag fortsetzen")
//   · vorlageText  der Vorlagentext, wenn die Zeile keinen trägt (Fehlversand)
// ═══════════════════════════════════════════════════════════════════════════

/** Klartextnamen der Vorlagen — Bild- und Textfassung heißen gleich. */
const VORLAGE_KLARTEXT: Record<string, string> = {
  anfrage: "Erstkontakt nach der Anfrage",
  nicht_erreicht: "Nicht erreicht",
  termin: "Gespräch anbieten",
  antrag_offen: "Antrag fortsetzen",
  aktivierung: "Aktivierung",
  aktiviert: "Konto aktiviert",
  unterlagen: "Unterlage fehlt",
  termin_morgen: "Terminerinnerung",
  rueckfrage: "Gespräch neu öffnen",
  empfehlung: "Weiterempfehlung",
  tag1: "Erinnerung am Abend",
  tag3: "Weg zur Karte",
  tag7: "Fünf Minuten am Telefon",
  rechnung: "Offene Rechnung",
  letzte: "Letzte Nachricht",
  rate: "Monatsrate",
  auskunft: "Bonitätsauskunft (Kunden)",
  auskunft_lead: "Bonitätsauskunft",
};
export function vorlageKlartext(name: string | null | undefined): string | null {
  if (!name) return null;
  // E-374: Bild- und neue Fassung (fiaon_kkb_anfrage_v2) heißen wie ihr Stamm.
  const kern = vorlageStamm(String(name)).replace(/^fiaon_kkb?_/, "").replace(/^fiaon_/, "");
  if (VORLAGE_KLARTEXT[kern]) return VORLAGE_KLARTEXT[kern];
  const t = kern.replace(/_/g, " ").trim();
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : null;
}

/** Der Vorlagentext aus dem Register — für Zeilen ohne Text (Fehlversand). */
function vorlageRegisterText(name: string | null | undefined): string | null {
  if (!name) return null;
  const v = WA_VORLAGEN.find((x) => x.name === name) ?? WA_VORLAGEN.find((x) => x.name === String(name).replace(/^fiaon_kkb_/, "fiaon_kk_"));
  return v?.text ? v.text.replace(/\{\{\d+\}\}/g, "…") : null;
}

export type RaumAbsender = "kunde" | "mara" | "mensch";
/** Wer hat geschrieben? Mara sendet als „Mara" (Vorlage) oder „Mara Lindner" (frei), fehlt `von`, war es Mara. */
export function absenderVon(richtung: string, von: string | null | undefined): RaumAbsender {
  if (richtung !== "raus") return "kunde";
  const v = String(von ?? "").trim();
  return !v || /^mara\b/i.test(v) ? "mara" : "mensch";
}

// ── 20.10.2026: Vorlagen wie bei WhatsApp — Kopf, Kopfbild, Fuß und Knöpfe aus dem Register ──
// Der Raum zeigt die Vorlage so, wie der Kunde sie sah: Kopfbild bzw. Kopfzeile, Text, Fußzeile, darunter die Knöpfe.
// Alles kommt unverändert aus WA_VORLAGEN (dem Wortlaut, den Meta freigegeben hat) — hier wird nichts umformuliert.
export interface VorlageAnzeige {
  kopf: string | null;
  /** Kopfbild als Adresse auf derselben Seite (/wa/fiaon-….png). */
  bild: string | null;
  fuss: string | null;
  knoepfe: { art: "link" | "antwort"; text: string }[];
}
export function vorlageAnzeige(name: string | null | undefined): VorlageAnzeige | null {
  if (!name) return null;
  const n = String(name);
  const v = WA_VORLAGEN.find((x) => x.name === n) ?? WA_VORLAGEN.find((x) => x.name === vorlageStamm(n));
  if (!v) return null;
  return {
    kopf: v.kopf ?? null,
    bild: v.kopfBild ? `/wa/fiaon-${v.kopfBild}.png` : null,
    fuss: v.fuss ?? null,
    knoepfe: (v.knoepfe ?? []).map((k) => ({ art: k.typ === "URL" ? "link" as const : "antwort" as const, text: k.text })),
  };
}

/**
 * Verlauf (chronologisch) → dieselben Zeilen plus absender/auto/vorlageName/vorlageText,
 * seit 20.10.2026 auch `vorlageAnzeige` (Kopf, Bild, Fuß, Knöpfe) und `medien` (Bild, Ton, Dokument …).
 */
export function verlaufFuerRaum(verlauf: any[], medien: Map<number, unknown> = new Map()): any[] {
  let letzteRaus: number | null = null;
  return verlauf.map((v) => {
    const am = new Date(v.empfangen_am ?? v.gesendet_am ?? v.created_at).getTime();
    const absender = absenderVon(String(v.richtung), v.von);
    let auto = false;
    if (absender === "kunde") {
      const sek = letzteRaus != null && Number.isFinite(am) ? Math.max(0, (am - letzteRaus) / 1000) : null;
      auto = v.auto_antwort === true || istAutoantwort(String(v.text ?? ""), { sekundenNachUnserer: sek });
    } else if (Number.isFinite(am)) {
      letzteRaus = am;
    }
    return {
      ...v, absender, auto,
      vorlageName: vorlageKlartext(v.vorlage),
      vorlageText: v.vorlage && !v.text ? vorlageRegisterText(v.vorlage) : null,
      vorlageAnzeige: v.vorlage ? vorlageAnzeige(v.vorlage) : null,
      medien: medien.get(Number(v.id)) ?? null,
    };
  });
}

/** Meta nimmt höchstens 4.096 Zeichen je Textnachricht. */
export const WA_TEXT_GRENZE = 4096;

// ═══════════════════════════════════════════════════════════════════════════
// DIE LINKS IM RAUM — NUR PERSÖNLICHE (28.09.2026, E-248)
//
// Justin: „Merkst du nicht, dass Mara gar nicht den persönlichen Link,
// sondern nur /antrag sendet? Das ist falsch."
//
// Hier war es genauso: Die Schnellwahl bot „https://fiaon.com/start" (ohne
// Code) und „https://fiaon.com/termin" (für jeden gleich) an, und die
// Zahlungsseite bei JEDEM Antrag — payment_reference ist immer gefüllt, auch
// wenn der Antrag noch gar nicht abgeschickt ist.
//
// Jetzt gilt dieselbe Regel wie für Mara (shared/fiaon-mara-ton.ts):
// stufeAusAntrag → persoenlicherLink. Fehlt der Code, wird er nachgezogen
// (kurzlinkFuerLead — einmal, danach steht er am Lead). Ein nackter Link wird
// nie angeboten: lieber kein Knopf als der falsche.
// ═══════════════════════════════════════════════════════════════════════════
export interface RaumLinks {
  antrag: string | null; zahlung: string | null; termin: string | null; bereich: string | null;
  /** Der Link, der zur Lage passt — die Oberfläche stellt ihn nach vorn. */
  empfohlen: "antrag" | "zahlung" | "termin" | "bereich" | null;
  stufe: LinkStufe;
  /** Warum kein Terminlink (es steht schon ein Termin). */
  terminHinweis: string | null;
}

async function linksFuerLage(lage: any): Promise<RaumLinks> {
  const leer: RaumLinks = { antrag: null, zahlung: null, termin: null, bereich: null, empfohlen: null, stufe: "lead", terminHinweis: null };
  if (!lage) return leer;
  const { SEO_BASIS } = await import("../../shared/fiaon-seo-seiten");
  const istLead = !!lage.istLead;
  const stufe: LinkStufe = istLead ? "lead" : stufeAusAntrag(lage.ref ? {
    status: lage.antrag_status, payment_status: lage.zahlstatus, current_step: lage.antrag_schritt, gekuendigt_am: lage.gekuendigt_am,
    submitted_at: lage.antrag_abgeschickt_am,
  } : null);

  // Der Code: vorhanden, sonst einmal nachziehen (danach steht er am Lead).
  let leadCode: string | null = lage.link_code ? String(lage.link_code) : null;
  const leadId = Number(lage.eigener_lead ?? 0) || null;
  if (!leadCode && leadId && (stufe === "lead" || stufe === "antrag_offen" || stufe === "zahlung_offen")) {
    try {
      const { kurzlinkFuerLead } = await import("../lib/fiaon-kurzlink");
      leadCode = await kurzlinkFuerLead(leadId);
    } catch (e) { console.error("[WHATSAPP-RAUM] Code nachziehen:", e); }
  }
  let weiter: string | null = null;
  if (!leadCode && lage.ref && stufe === "antrag_offen") {
    try { weiter = (await import("../lib/fiaon-antrag-erinnerung")).weiterLink(String(lage.ref)); } catch { /* ohne Link, nie nackt */ }
  }
  // Nachbesserung E-248: Eine ABGELAUFENE Bestellung bekommt hier keinen Zahlungslink — die Seite zeigt
  // „abgelaufen". Erst neu freischalten (Agentenportal „Reaktivieren“; Mara tut es selbst).
  const abgelaufen = String(lage.zahlstatus ?? "") === "expired";
  const zahlungsReferenz = stufe === "zahlung_offen" && !abgelaufen && lage.zahlungsreferenz ? String(lage.zahlungsreferenz) : null;
  const wahl = persoenlicherLink({ stufe, leadCode, weiterLink: weiter, zahlungsReferenz }, "whatsapp");

  // Antrag: der eigene Code (oder der Wiedereinstieg), solange der Antrag nicht abgeschickt ist.
  const antrag = stufe === "lead" || stufe === "antrag_offen"
    ? (wahl.zweck === "antrag" ? wahl.url : null)
    : null;
  const zahlung = zahlungsReferenz ? `${SEO_BASIS}/zahlung/${zahlungsReferenz}` : null;

  // Termin: der persönliche Link (Zeiten seines Betreuers, Sie-Form) — nur für
  // Menschen mit Akte und nur, wenn noch kein Termin steht.
  let termin: string | null = null;
  let terminHinweis: string | null = null;
  if (!istLead && lage.id) {
    if (lage.termin) {
      terminHinweis = "Es steht schon ein Termin — keinen zweiten Link schicken.";
    } else {
      try {
        const { terminLink } = await import("../lib/fiaon-termine");
        const basis = terminLink(Number(lage.id), "agent");
        termin = `${basis}${basis.includes("?") ? "&" : "?"}anrede=sie`;
      } catch (e) { console.error("[WHATSAPP-RAUM] Terminlink:", e); }
    }
  }
  const bereich = stufe === "kunde" || stufe === "zahlung_gemeldet" || stufe === "beendet" ? `${SEO_BASIS}/login` : null;
  const empfohlen = wahl.url
    ? (wahl.zweck === "zahlung" ? "zahlung" : wahl.zweck === "antrag" ? "antrag" : wahl.zweck === "bereich" || wahl.zweck === "rate" ? "bereich" : null)
    : (termin ? "termin" : null);
  if (abgelaufen) terminHinweis = [terminHinweis, "Die Bestellung ist abgelaufen — erst im Agentenportal „Reaktivieren“, dann gilt seine Zahlungsseite wieder."].filter(Boolean).join(" ");
  return { antrag, zahlung, termin, bereich, empfohlen, stufe, terminHinweis };
}

/**
 * Die Vorlagen, die ein Mensch im Raum wählen kann (E-229): jede Textfassung,
 * die selbst ODER deren Bildfassung freigegeben ist — die Bildfassung selbst
 * nie als eigener Eintrag. Gesendet wird die Textfassung; waSenden nimmt die
 * Bildfassung, sobald Meta sie freigegeben hat.
 */
function nutzbareVorlagen(stand: { name: string; status: string; kategorie: string; id: string }[]) {
  const frei = new Set(stand.filter((t) => t.status === "APPROVED").map((t) => t.name));
  const aus: any[] = [];
  for (const t of stand) {
    if (t.status !== "APPROVED" || !t.name.startsWith("fiaon_") || t.name.startsWith("fiaon_kkb_")) continue;
    // E-374: Eine neue Fassung (…_v2) ist kein eigener Eintrag — gewählt wird der Stamm, waSenden nimmt die neue.
    if (vorlageStamm(t.name) !== t.name) continue;
    aus.push({ ...t, ...(WA_VORLAGEN.find((v) => v.name === t.name) ?? {}), mitBild: frei.has(t.name.replace(/^fiaon_kk_/, "fiaon_kkb_")) });
  }
  for (const v of WA_VORLAGEN) {
    if (!v.varianteVon || v.nachfolgerVon || !frei.has(v.name) || frei.has(v.varianteVon)) continue;
    const text = WA_VORLAGEN.find((x) => x.name === v.varianteVon);
    if (text) aus.push({ ...text, status: "APPROVED", id: "", mitBild: true });
  }
  // E-374: Stämme, von denen nur die neue Fassung frei ist, fehlen sonst; und der Text zeigt, was wirklich rausgeht.
  for (const v of WA_VORLAGEN) {
    if (v.varianteVon || v.nachfolgerVon || !v.name.startsWith("fiaon_") || aus.some((x) => x.name === v.name)) continue;
    if (vorlageNutzbar(v.name, frei)) aus.push({ ...v, status: "APPROVED", id: "", mitBild: String(vorlageZumSenden(v.name, frei) ?? "").startsWith("fiaon_kkb_") });
  }
  return aus.map((x) => {
    // Geht die neue Fassung raus (Text oder Bild), zeigt die Auswahl ihren Text — sonst bleibt alles wie bisher.
    const neu = vorlageVorschau(String(x.name), frei);
    return neu && neu.name !== x.name ? { ...x, text: neu.text } : x;
  });
}
// E-218: Gesprächsergebnisse direkt aus dem Chat buchen — dieselbe Liste
// und derselbe Weg wie in der Akte, kein zweiter Satz Ergebnisse.
import { ERGEBNISSE, ERGEBNIS_TEXT, ergebnisAnwenden, istErgebnis } from "../lib/fiaon-kontakt-ergebnis";
import { nummerFuerWhatsApp, waKanonisch, whatsappUrteil } from "../../shared/fiaon-whatsapp-erlaubnis";

const router = Router();

/** Wer schaut — und auf wessen Gespräche darf er? */
interface Blick {
  agentId: number | null; name: string; alles: boolean;
  /** E-265 Nachbesserung (29.09.2026): der volle Name für „hier ist {{2}} von FIAON" — `name` bleibt die interne Marke (Vorname). */
  vollName?: string | null;
}

/** Der Zustand eines Gesprächs: gelesen, wer sitzt dran, hört Mara mit. */
let gespraechBereit: Promise<void> | null = null;
function gespraechTabelle(): Promise<void> {
  if (!gespraechBereit) {
    gespraechBereit = (async () => {
      await sqlPool`
        CREATE TABLE IF NOT EXISTS fiaon_whatsapp_gespraech (
          nummer TEXT PRIMARY KEY,
          person_id INTEGER,
          lead_id INTEGER,
          mara_an BOOLEAN NOT NULL DEFAULT TRUE,
          gelesen_bis BIGINT NOT NULL DEFAULT 0,
          gelesen_von INTEGER,
          bearbeiter_id INTEGER,
          bearbeiter_seit TIMESTAMPTZ,
          notiz TEXT,
          antwort_text TEXT,
          antwort_faellig_am TIMESTAMPTZ,
          antwort_auf_id BIGINT,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`;
      // Nachträglich für bestehende Tabellen (23.09.2026: Maras Tempo).
      await sqlPool`ALTER TABLE fiaon_whatsapp_gespraech ADD COLUMN IF NOT EXISTS antwort_text TEXT`;
      await sqlPool`ALTER TABLE fiaon_whatsapp_gespraech ADD COLUMN IF NOT EXISTS antwort_faellig_am TIMESTAMPTZ`;
      await sqlPool`ALTER TABLE fiaon_whatsapp_gespraech ADD COLUMN IF NOT EXISTS antwort_auf_id BIGINT`;
      // E-230: WARUM Mara hier schweigt — „mensch" (jemand schreibt, läuft ab)
      // oder „schalter" (bewusst abgeschaltet, bleibt).
      await sqlPool`ALTER TABLE fiaon_whatsapp_gespraech ADD COLUMN IF NOT EXISTS mara_aus_grund TEXT`;
      await sqlPool`ALTER TABLE fiaon_whatsapp_gespraech ADD COLUMN IF NOT EXISTS mara_aus_am TIMESTAMPTZ`;
    })().catch((e) => {
      const code = String((e as any)?.code ?? "");
      if (code === "23505" || code === "42P07") return;
      gespraechBereit = null;
      throw e;
    });
  }
  return gespraechBereit;
}

async function bereit(): Promise<void> {
  await waTabellen();
  await gespraechTabelle();
  // 20.10.2026: Die Liste zeigt „Foto · Bildunterschrift“ — dafür muss es die Medien-Tabelle geben (leer ist sie harmlos).
  await medienTabelle();
}

// ═══════════════════════════════════════════════════════════════════════════
// VERTRETUNG (01.10.2026) — DER VERTRETER SIEHT DIE GESPRÄCHE DER ABWESENDEN
//
// Maras Übergaben gehen während einer Abwesenheit an den Vertreter
// (fiaon-abwesenheit.ts, uebergabeVertretung) — „bitte selbst antworten" hilft
// nur, wenn er das Gespräch auch öffnen kann. Er sieht deshalb, solange die
// Abwesenheit gilt, die Gespräche der abwesenden Betreuer (und ohne Betreuer,
// wenn das ganze Team weg ist) — dieselbe Regel wie Akte und Termine
// (vertreterSiehtBetreuer). Nach „bis" wieder nur die eigenen.
// ═══════════════════════════════════════════════════════════════════════════
async function sichtFuer(blick: Blick): Promise<(betreuerId: number | null | undefined) => boolean> {
  const eigen = (b: number | null | undefined) => Number(b ?? 0) === blick.agentId;
  if (blick.alles) return () => true;
  try {
    const m = await import("../lib/fiaon-abwesenheit");
    const ab = await m.abwesenheitJetzt();
    if (ab && blick.agentId && ab.vertreter.id === blick.agentId) {
      return (b) => eigen(b) || m.vertreterSiehtBetreuer(ab, blick.agentId, b ?? null);
    }
  } catch { /* ohne Abwesenheit: nur die eigenen */ }
  return eigen;
}

/**
 * E-IT-H (08.10.2026, Punkt 15): Dieselbe Sicht als MENGE für SQL — damit die
 * Liste ZUERST nach Betreuer, Filter und Suche auswählt und DANN kappt. Bisher
 * holte sie die 300 jüngsten Nummern des ganzen Hauses und filterte danach; nach
 * Maras Vorlagenläufen sah ein Mitarbeiter so nur noch einen Bruchteil seiner
 * Gespräche (Agent 505: 11 von 65), und die Suche fand ältere gar nicht.
 * Die Regel selbst steht neben vertreterSiehtBetreuer (sichtbareBetreuer); ein
 * Fehler beim Lesen der Abwesenheit wird geloggt, dann gelten nur die eigenen.
 */
async function sichtMenge(blick: Blick): Promise<BetreuerMenge> {
  if (blick.alles) return { alle: true, ids: [], ohne: true };
  try {
    const m = await import("../lib/fiaon-abwesenheit");
    return m.sichtbareBetreuer(await m.abwesenheitJetzt(), blick.agentId);
  } catch (e) {
    console.error("[WHATSAPP-RAUM] Abwesenheit nicht lesbar — nur die eigenen Gespräche:", e);
    const id = Number(blick.agentId ?? 0);
    return { alle: false, ids: id > 0 ? [id] : [], ohne: false };
  }
}

/**
 * Die Gespräche, die dieser Mensch sehen darf — Sicht, Filter und Suche in SQL,
 * VOR der Grenze. Name- und Nummertreffer stehen vorn, dann der Rest nach Zeit.
 * Gegenprobe: Jede Zeile läuft danach noch einmal durch sichtFuer (die alte,
 * unabhängige Regel). Fällt dort eine heraus, ist das ein Fehler in der
 * SQL-Fassung — sie wird nicht gezeigt und laut geloggt (Datenschutz zuerst).
 */
async function gespraecheLaden(blick: Blick, opts: { suche?: string; filter?: string; grenze?: unknown; kreis?: unknown } = {}): Promise<{ gespraeche: any[]; mehr: boolean }> {
  const s = sucheZerlegen(opts.suche);
  // E-IT-H (Gegenprüfung): Wer sucht, sucht in ALLEN eigenen Gesprächen — „Mit Antwort" gilt dann nicht (shared).
  const filter = wirksamerFilter(opts.filter, s.text);
  const grenze = listenGrenze(opts.grenze);
  const m = await sichtMenge(blick);
  const ids = m.ids.length ? m.ids : [0];
  const muster = s.muster ?? "";
  const z1 = s.ziffern[0] ?? "";
  const z2 = s.ziffern[1] ?? z1;
  // E-568 (22.12.): optional ?kreis=global|privat (Chefbüro) — Merkmal an der Person des Gesprächs oder ihres Leads
  // (globalKundeSql, E-272). Gespräche ohne Person stehen nur unter „Alle“. Ohne kreis: leeres Stück, Abfrage wie bisher.
  const kreis = kreisAus(opts.kreis);
  const kreisStueck = kreis ? sqlPool.unsafe(`AND ${kreisPersonSql(kreis, "COALESCE(p.id, le.person_id)")}`) : sqlPool``;
  const zeilen = (await sqlPool`
    WITH letzte AS (
      SELECT DISTINCT ON (w.nummer) w.nummer, w.id, w.richtung, w.text, w.vorlage, w.status, w.von, w.typ, w.auto_antwort,
             -- 20.10.2026: Häkchen in der Vorschau (✓ / ✓✓ / gelesen) wie bei WhatsApp.
             w.zugestellt_am, w.gelesen_am,
             COALESCE(w.empfangen_am, w.gesendet_am, w.created_at) AS am, w.person_id, w.lead_id
        FROM fiaon_whatsapp w ORDER BY w.nummer, w.id DESC
    ), auswahl AS (
      SELECT l.*,
             g.mara_an, g.mara_aus_grund, g.gelesen_bis, g.bearbeiter_id, g.bearbeiter_seit, g.notiz,
             p.id AS p_id, TRIM(COALESCE(p.first_name,'') || ' ' || COALESCE(p.last_name,'')) AS p_name,
             p.assigned_agent_id,
             le.id AS l_id, TRIM(COALESCE(le.vorname,'') || ' ' || COALESCE(le.nachname,'')) AS l_name, le.assigned_agent_id AS lead_agent,
             COALESCE(p.assigned_agent_id, le.assigned_agent_id) AS betreuer_id,
             (${s.muster !== null} AND (
                TRIM(COALESCE(p.first_name,'') || ' ' || COALESCE(p.last_name,'')) ILIKE ${muster}
                OR TRIM(COALESCE(le.vorname,'') || ' ' || COALESCE(le.nachname,'')) ILIKE ${muster}
                OR (${z1 !== ""} AND (l.nummer LIKE ${`%${z1}%`} OR l.nummer LIKE ${`%${z2}%`})))) AS namenstreffer
        FROM letzte l
        LEFT JOIN fiaon_persons p ON p.id = l.person_id
        LEFT JOIN fiaon_leads le ON le.id = l.lead_id
        LEFT JOIN fiaon_whatsapp_gespraech g ON g.nummer = l.nummer
       -- Wer darf: dieselbe Regel wie sichtFuer (eigene, in der Vertretung auch die der Abwesenden).
       WHERE (${m.alle} OR COALESCE(p.assigned_agent_id, le.assigned_agent_id) = ANY(${ids}::int[])
              OR (${m.ohne} AND COALESCE(p.assigned_agent_id, le.assigned_agent_id) IS NULL))
         -- „Mit Antwort": Der Kunde hat in diesem Gespräch selbst geschrieben (Justin, 08.10.2026: Standard).
         AND (${filter !== "antwort"} OR EXISTS (SELECT 1 FROM fiaon_whatsapp x WHERE x.nummer = l.nummer AND x.richtung = 'rein'))
         AND (${filter !== "ungelesen"} OR EXISTS (SELECT 1 FROM fiaon_whatsapp x
               WHERE x.nummer = l.nummer AND x.richtung = 'rein' AND x.id > COALESCE(g.gelesen_bis, 0)))
         AND (${filter !== "offen"} OR EXISTS (SELECT 1 FROM fiaon_whatsapp x
               WHERE x.nummer = l.nummer AND x.richtung = 'rein' AND x.empfangen_am > NOW() - INTERVAL '24 hours'))
         -- 20.10.2026 „Wartet": Die LETZTE Nachricht kam vom Kunden — keine Autoantwort, keine bloße Reaktion (👍).
         -- Seitdem hat niemand geantwortet, weder Mara noch das Team.
         AND (${filter !== "wartet"} OR (l.richtung = 'rein' AND l.auto_antwort IS NOT TRUE AND COALESCE(l.typ, 'text') <> 'reaction'))
         ${kreisStueck}
    ), treffer AS (
      SELECT * FROM auswahl a
       WHERE (${s.muster === null} OR a.namenstreffer
              OR (${s.volltext} AND EXISTS (SELECT 1 FROM fiaon_whatsapp x WHERE x.nummer = a.nummer AND x.text ILIKE ${muster})))
       -- id als letzter Schlüssel: gleiche Zeitpunkte (Vorlagenlauf) sortieren immer gleich — „Ältere laden" verschiebt nichts.
       ORDER BY a.namenstreffer DESC, a.am DESC NULLS LAST, a.id DESC
       LIMIT ${grenze + 1}
    )
    SELECT t.*,
           (SELECT COUNT(*)::int FROM fiaon_whatsapp x
             WHERE x.nummer = t.nummer AND x.richtung = 'rein' AND x.id > COALESCE(t.gelesen_bis, 0)) AS ungelesen,
           (SELECT MAX(x.empfangen_am) FROM fiaon_whatsapp x WHERE x.nummer = t.nummer AND x.richtung = 'rein') AS letzte_eingehende,
           -- Die Stufe steht nirgends als Spalte, sie ergibt sich aus dem Antrag
           -- (Hausregel: A = Zahlung gemeldet, B = Antrag fertig, C = Lead).
           (SELECT CASE
                     WHEN bool_or(a.payment_status = 'paid') THEN 'Kunde'
                     WHEN bool_or(a.claimed_paid_at IS NOT NULL OR a.payment_status = 'claimed_paid') THEN 'A'
                     -- 24.09.2026 (Justin, Niko M.): „abgeschickt" heißt Schritt 8 ODER Status außerhalb des
                     -- Antragswegs (E-210). Schritt allein machte 96 offene Rechnungen zu „C".
                     -- E-264 (29.09.2026): NICHT mehr „ODER Rechnung offen" — approved + pending_payment setzt der
                     -- Antragsweg schon bei Schritt 3–5, vor dem Vertrag (99 Anträge, alle nie abgeschickt; der Chat
                     -- vom 29.09. stand deshalb als „Stufe B" da). EINE Regel: shared/fiaon-antrag-stand.ts.
                     WHEN bool_or(${sqlPool.unsafe(abgeschicktSql("a"))}) THEN 'B'
                     ELSE 'C' END
              FROM fiaon_applications a WHERE a.person_id = t.p_id AND a.merged_into IS NULL) AS p_stufe,
           ag.name AS betreuer,
           -- 20.10.2026: wer das Gespräch zuletzt offen hatte (für „Florentine liest mit"), und was die letzte Nachricht trug.
           bg.name AS bearbeiter_name,
           md.art AS medien_art, md.titel AS medien_titel, (md.daten->>'sprache') = 'true' AS medien_sprache
      FROM treffer t
      LEFT JOIN fiaon_agents ag ON ag.id = t.betreuer_id
      LEFT JOIN fiaon_agents bg ON bg.id = t.bearbeiter_id
      LEFT JOIN fiaon_wa_medien md ON md.zeile_id = t.id
     ORDER BY t.namenstreffer DESC, t.am DESC NULLS LAST, t.id DESC`) as any[];

  // Gegenprobe mit der alten, unabhängigen Regel — nie einen fremden Kunden zeigen.
  const sieht = await sichtFuer(blick);
  const erlaubt = zeilen.filter((z) => blick.alles || sieht(z.assigned_agent_id ?? z.lead_agent ?? null));
  if (erlaubt.length !== zeilen.length) {
    console.error(`[WHATSAPP-RAUM] Sicht-Abweichung: ${zeilen.length - erlaubt.length} Zeile(n) für Agent ${blick.agentId} verworfen (SQL-Menge ≠ sichtFuer).`);
  }
  return { gespraeche: erlaubt.slice(0, grenze).map((z) => zeileAlsGespraech(z)), mehr: zeilen.length > grenze };
}

function zeileAlsGespraech(z: any) {
  const letzteRein = z.letzte_eingehende ? new Date(z.letzte_eingehende).getTime() : 0;
  const fensterBis = letzteRein ? letzteRein + 24 * 3600_000 : 0;
  return {
    nummer: String(z.nummer),
    name: String(z.p_name || z.l_name || "").trim() || null,
    personId: z.p_id ? Number(z.p_id) : null,
    leadId: z.l_id ? Number(z.l_id) : null,
    stufe: z.p_stufe ?? null,
    betreuer: z.betreuer ?? null,
    letzte: {
      // E-248: Der Text bleibt der Text; die Vorlage kommt mit Klartextnamen,
      // die Oberfläche setzt „Mara: " / „Florentine: " / „Vorlage · …" davor.
      // E-IT-H: Die Liste zeigt EINE Zeile — gekürzt, damit bis zu 1.000 Zeilen im 8-s-Takt leicht bleiben.
      text: vorschauKuerzen(z.text),
      vorlage: z.vorlage ?? null,
      vorlageName: vorlageKlartext(z.vorlage),
      richtung: z.richtung, am: z.am, status: z.status,
      von: z.von ?? null,
      absender: absenderVon(String(z.richtung), z.von),
      typ: z.typ ?? null,
      auto: z.richtung === "rein" && (z.auto_antwort === true || istAutoantwort(String(z.text ?? ""))),
      // 20.10.2026: Häkchen und Medien in der Vorschau („✓✓ Mara: …", „Foto · Hier mein Beleg").
      zugestellt: !!z.zugestellt_am, gelesen: !!z.gelesen_am,
      medien: z.medien_art ? { art: String(z.medien_art), titel: z.medien_titel ? vorschauKuerzen(z.medien_titel) : null, sprache: z.medien_sprache === true } : null,
    },
    ungelesen: Number(z.ungelesen || 0),
    maraAn: z.mara_an !== false,
    // 20.10.2026: „schalter" (bewusst aus) oder „mensch" (pausiert, weil jemand schreibt) — für das Zeichen in der Liste.
    maraAusGrund: z.mara_an === false ? (z.mara_aus_grund ?? "mensch") : null,
    fensterBis: fensterBis > Date.now() ? new Date(fensterBis).toISOString() : null,
    bearbeiter: z.bearbeiter_id ? { id: Number(z.bearbeiter_id), seit: z.bearbeiter_seit, name: z.bearbeiter_name ?? null } : null,
    notiz: z.notiz ?? null,
  };
}

/** Darf dieser Blick auf diese Nummer? */
async function darfAnNummer(blick: Blick, nummer: string): Promise<boolean> {
  if (blick.alles) return true;
  const [z] = (await sqlPool`
    SELECT COALESCE(p.assigned_agent_id, le.assigned_agent_id) AS agent
      FROM fiaon_whatsapp w
      LEFT JOIN fiaon_persons p ON p.id = w.person_id
      LEFT JOIN fiaon_leads le ON le.id = w.lead_id
     WHERE w.nummer = ${nummer} ORDER BY w.id DESC LIMIT 1`) as any[];
  // Vertretung (01.10.2026): auch die Gespräche der Abwesenden (sichtFuer).
  return (await sichtFuer(blick))(z?.agent ?? null);
}

/** E-IT-H: Herrenlose Gespräche höchstens alle 30 s nachziehen (vorher bei jedem 8-s-Abruf jedes offenen Raums). */
const VERWAIST_ABSTAND_MS = 30_000;
let verwaistZuletzt = 0;

// ═══════════════════════════════════════════════════════════════════════════
// DIE ROUTEN — einmal geschrieben, von beiden Türen benutzt
// ═══════════════════════════════════════════════════════════════════════════
function routen(hole: (req: any) => Blick) {
  const r = Router();

  /**
   * E-261 (29.09.2026): Steht die WhatsApp-Bremse? Nur der Zustand, kein Knopf — der schmale Hinweis im Kopf des
   * Raums („WhatsApp pausiert — Vorlagen gehen gerade nicht raus, Antworten im offenen Fenster schon"). Aktivieren
   * kann nur der Inhaber im Chefbüro (/chef/s/mara).
   */
  r.get("/bremse", async (_req: any, res: Response) => {
    try {
      const { waBremseLage } = await import("../lib/fiaon-wa-bremse");
      const l = await waBremseLage();
      res.json({
        ok: true,
        bremse: {
          pause: l.pause.an, art: l.pause.art, code: l.pause.code, seit: l.pause.seit,
          qualitaet: l.qualitaet, werbungGestoppt: l.werbungGestoppt, allesGestoppt: l.allesGestoppt, satz: l.satz,
        },
      });
    } catch (err) {
      console.error("[WHATSAPP-RAUM] bremse:", err);
      res.status(500).json({ ok: false, error: "Der WhatsApp-Zustand ließ sich nicht lesen." });
    }
  });

  /** Die Liste links. */
  r.get("/gespraeche", async (req: any, res: Response) => {
    try {
      await bereit();
      const blick = hole(req);
      // E-214: Herrenlose Gespräche bekommen ihren Lead, bevor die Liste
      // gebaut wird — sonst steht hier eine Zeile ohne Namen, die niemandem
      // gehört und die deshalb auch niemand anruft (gefunden an Sophia Handler).
      // E-IT-H: höchstens alle 30 s je Prozess — der Raum fragt alle 8 s, je offenem Fenster.
      if (Date.now() - verwaistZuletzt >= VERWAIST_ABSTAND_MS) {
        verwaistZuletzt = Date.now();
        const { verwaisteNachziehen } = await import("../lib/fiaon-whatsapp");
        await verwaisteNachziehen().catch((e) => console.error("[WHATSAPP-RAUM] nachziehen:", e));
      }
      // E-IT-H (08.10.2026): Sicht, Filter und Suche VOR der Grenze; „Ältere Gespräche laden" erhöht die Grenze.
      const { gespraeche, mehr } = await gespraecheLaden(blick, {
        suche: String(req.query.suche ?? ""), filter: String(req.query.filter ?? ""), grenze: req.query.limit, kreis: req.query.kreis,
      });
      const k = waKonfig();
      res.json({
        ok: true, gespraeche, mehr, grenze: listenGrenze(req.query.limit), zahlen: await waZahlen(),
        nummer: k.nummer, bereit: k.bereit, ich: blick.agentId, alles: blick.alles,
      });
    } catch (err) {
      console.error("[WHATSAPP-RAUM] gespraeche:", err);
      res.status(500).json({ ok: false, error: "Die Gespräche ließen sich nicht laden." });
    }
  });

  /** Ein Gespräch: Verlauf, Kundenlage, Vorlagen. */
  r.get("/gespraech/:nummer", async (req: any, res: Response) => {
    try {
      await bereit();
      const blick = hole(req);
      const nummer = waKanonisch(req.params.nummer);
      if (!nummer) return res.status(400).json({ ok: false, error: "Ungültige Nummer." });
      if (!(await darfAnNummer(blick, nummer))) {
        // E-IT-H (08.10.2026): Der Direktsprung aus der Akte (?nummer=…) trifft auch Nummern, mit denen es
        // noch gar kein Gespräch gibt — dann ehrlich sagen statt „gehört einem anderen Betreuer".
        const [da] = (await sqlPool`SELECT 1 AS da FROM fiaon_whatsapp WHERE nummer = ${nummer} LIMIT 1`) as any[];
        if (!da) return res.status(404).json({ ok: false, error: "Mit dieser Nummer gibt es noch kein WhatsApp-Gespräch. Ein neues beginnst du oben mit „Neues Gespräch“." }); // 22.12.2026: beide Räume nennen den Knopf so (vorher „das Plus neben der Suche“)
        return res.status(403).json({ ok: false, error: "Dieses Gespräch gehört einem anderen Betreuer." });
      }

      const verlauf = (await waVerlauf({ nummer, hoechstens: 120 })).reverse();
      const [g] = (await sqlPool`SELECT * FROM fiaon_whatsapp_gespraech WHERE nummer = ${nummer}`) as any[];
      const letzteId = verlauf.length ? Number(verlauf[verlauf.length - 1].id) : 0;
      // 20.10.2026: Wie viele Nachrichten des Kunden waren ungelesen, BEVOR dieses Öffnen sie als gelesen merkt?
      // Der Raum setzt davor den Streifen „2 ungelesene Nachrichten" (auch beim Direktsprung über ?nummer=).
      const gelesenBisVorher = Number(g?.gelesen_bis ?? 0);
      const ungelesenVorher = verlauf.filter((v: any) => v.richtung === "rein" && v.typ !== "reaction" && Number(v.id) > gelesenBisVorher).length;
      // Als gelesen merken — und wer gerade dransitzt.
      await sqlPool`
        INSERT INTO fiaon_whatsapp_gespraech (nummer, gelesen_bis, gelesen_von, bearbeiter_id, bearbeiter_seit, updated_at)
        VALUES (${nummer}, ${letzteId}, ${blick.agentId}, ${blick.agentId}, NOW(), NOW())
        ON CONFLICT (nummer) DO UPDATE SET
          gelesen_bis = GREATEST(fiaon_whatsapp_gespraech.gelesen_bis, ${letzteId}),
          gelesen_von = ${blick.agentId}, bearbeiter_id = ${blick.agentId}, bearbeiter_seit = NOW(), updated_at = NOW()`;

      // ══════════════════════════════════════════════════════════════════
      // DIE LAGE — DER FALL AUF EINEN BLICK (23.09.2026, E-218)
      //
      // Justin: „Ein Mitarbeiter soll auch darüber Vertrieb machen können,
      // wenn es ihm lieber ist."
      //
      // Dafür reicht „Name und Betreuer" nicht. Wer im Chat verkauft, braucht
      // dasselbe wie am Telefon: Stufe, Paket, was bezahlt ist, was offen ist,
      // wann zuletzt gesprochen wurde, ob ein Termin steht — und die Links,
      // die er gleich schicken will. Sonst wechselt er für jede Zahl in die
      // Akte und verliert den Faden.
      //
      // Alles kommt aus den vorhandenen Quellen; keine Zahl wird hier neu
      // gerechnet. Der Zahlungslink ist der des Hauses (/zahlung/<Referenz>),
      // der Antragslink der Kurzlink des Leads.
      // ══════════════════════════════════════════════════════════════════
      const person = verlauf.find((v: any) => v.person_id)?.person_id ?? null;
      let lage: any = null;
      if (person) {
        const [p] = (await sqlPool`
          SELECT p.id, TRIM(COALESCE(p.first_name,'') || ' ' || COALESCE(p.last_name,'')) AS name,
                 -- 23.09.2026: fiaon_persons führt primary_phone und primary_email.
                 -- Eine Spalte p.phone gibt es NICHT — die Abfrage ist daran jedes
                 -- Mal gescheitert, und der Chat meldete „ließ sich nicht laden".
                 p.primary_phone AS phone, p.primary_email AS email,
                 p.priority_tier, p.follow_up_date, p.promised_payment_date,
                 COALESCE(p.unreachable_count, 0) AS nicht_erreicht, p.mandat_seit,
                 (SELECT CASE
                           WHEN bool_or(a.payment_status = 'paid') THEN 'Kunde'
                           WHEN bool_or(a.claimed_paid_at IS NOT NULL OR a.payment_status = 'claimed_paid') THEN 'A'
                           -- E-264: dieselbe Regel wie oben (abgeschicktSql) — nie „pending_payment" allein.
                           WHEN bool_or(${sqlPool.unsafe(abgeschicktSql("a"))}) THEN 'B'
                           ELSE 'C' END
                    FROM fiaon_applications a WHERE a.person_id = p.id AND a.merged_into IS NULL) AS stufe,
                 a.name AS betreuer, p.assigned_agent_id AS betreuer_id,
                 b.ref, b.pack_name AS paket, b.payment_status AS zahlstatus, b.payment_reference AS zahlungsreferenz,
                 b.gekuendigt_am, b.status AS antrag_status, b.current_step AS antrag_schritt, b.submitted_at AS antrag_abgeschickt_am,
                 r.rate_nr, r.betrag_cents, r.faellig_am,
                 -- E-248: Der Termin-Chip im Chat-Kopf nennt auch, WER anruft.
                 tm.id AS termin_id, tm.agent_name AS termin_mitarbeiter,
                 (SELECT le2.id FROM fiaon_leads le2 WHERE le2.person_id = p.id
                   ORDER BY le2.erstellt_am DESC LIMIT 1) AS eigener_lead,
                 (SELECT MAX(cl.created_at) FROM fiaon_contact_log cl
                   WHERE cl.person_id = p.id AND cl.type = 'result' AND cl.voided_at IS NULL) AS letzter_kontakt,
                 (SELECT cl2.outcome FROM fiaon_contact_log cl2
                   WHERE cl2.person_id = p.id AND cl2.type = 'result' AND cl2.voided_at IS NULL
                   ORDER BY cl2.created_at DESC LIMIT 1) AS letztes_ergebnis,
                 tm.beginn AS termin,
                 (SELECT le.link_code FROM fiaon_leads le WHERE le.person_id = p.id AND le.link_code IS NOT NULL
                   ORDER BY le.erstellt_am DESC LIMIT 1) AS link_code
            FROM fiaon_persons p
            LEFT JOIN fiaon_agents a ON a.id = p.assigned_agent_id
            -- Der nächste Termin — auch einer, der seit einer halben Stunde läuft
            -- („Termin heute 20:00" soll um 20:10 nicht verschwinden).
            LEFT JOIN LATERAL (
              SELECT t.id, t.beginn, ta.name AS agent_name FROM fiaon_termine t
                LEFT JOIN fiaon_agents ta ON ta.id = t.agent_id
               WHERE t.person_id = p.id AND t.status = 'gebucht' AND t.abgesagt_am IS NULL
                 AND t.beginn > NOW() - INTERVAL '30 minutes'
               ORDER BY t.beginn LIMIT 1
            ) tm ON TRUE
            LEFT JOIN LATERAL (
              SELECT ref, pack_name, payment_status, payment_reference, gekuendigt_am, status, current_step, submitted_at
                FROM fiaon_applications x
               WHERE x.person_id = p.id AND x.merged_into IS NULL
                 AND (x.archived_at IS NULL OR x.payment_status = 'paid')
               ORDER BY (x.pack_key IS NOT NULL AND x.ref NOT LIKE 'FIAON-SCHUFA-%') DESC,
                        (x.payment_status = 'paid') DESC, x.created_at DESC LIMIT 1
            ) b ON TRUE
            LEFT JOIN LATERAL (
              SELECT rate_nr, betrag_cents, faellig_am FROM fiaon_abo_raten ra
               WHERE ra.ref = b.ref AND ra.status = 'offen' AND ra.storniert_am IS NULL
               ORDER BY ra.faellig_am LIMIT 1
            ) r ON TRUE
           WHERE p.id = ${person}`) as any[];
        lage = p ?? null;
      }
      // Noch kein Kunde, nur ein Lead? Dann steht rechts trotzdem, wer das ist —
      // eine leere Spalte hilft niemandem am Telefon.
      if (!lage) {
        const leadId = verlauf.find((v: any) => v.lead_id)?.lead_id ?? null;
        if (leadId) {
          const [l] = (await sqlPool`
            SELECT le.id, TRIM(COALESCE(le.vorname,'') || ' ' || COALESCE(le.nachname,'')) AS name, le.email, le.telefon AS phone,
                   le.anzeige, le.kampagne, le.converted_order_id AS ref, a.name AS betreuer, le.link_code, le.id AS eigener_lead
              FROM fiaon_leads le LEFT JOIN fiaon_agents a ON a.id = le.assigned_agent_id WHERE le.id = ${leadId}`) as any[];
          if (l) lage = { ...l, stufe: "C", paket: null, istLead: true };
        }
      }
      const vorlagen = nutzbareVorlagen(await vorlagenStand().catch(() => []));

      const links = await linksFuerLage(lage);

      // E-236: Was Mara in diesem Gespräch GETAN hat (Termin eingetragen, Link geschickt, Übergabe) —
      // als Systemzeilen im Verlauf. Eigene Tabelle, NIE als Zeile in fiaon_whatsapp (sonst gälte das
      // Gespräch als beantwortet und Mara schwiege).
      const { protokollLesen } = await import("../lib/fiaon-mara-termin");
      const ereignisse = (await protokollLesen({ nummer }).catch(() => [])).map((p: any) => ({
        id: Number(p.id), am: p.am, art: String(p.art), ok: p.ok !== false, text: String(p.text),
        terminId: p.termin_id ?? null, pruefungOk: p.pruefung_ok ?? null, pruefung: p.pruefung_text ?? null,
      }));
      // 20.10.2026: Bilder, Sprachnachrichten, Dokumente … — fehlt die Tabelle oder scheitert die Abfrage, bleibt es beim Platzhalter.
      const medien = await medienFuerZeilen(verlauf.map((v: any) => Number(v.id))).catch((e) => {
        console.error("[WHATSAPP-RAUM] Medien:", e);
        return new Map();
      });
      // 20.10.2026: „Florentine liest mit" statt „Jemand liest mit" — der Name dessen, der das Gespräch vor mir offen hatte.
      const [vorMir] = g?.bearbeiter_id && Number(g.bearbeiter_id) !== Number(blick.agentId ?? 0)
        ? (await sqlPool`SELECT name FROM fiaon_agents WHERE id = ${Number(g.bearbeiter_id)}`) as any[]
        : [];
      res.json({
        ok: true, nummer, verlauf: verlaufFuerRaum(verlauf, medien), lage, links, ereignisse,
        fensterOffen: await fensterOffen(nummer),
        maraAn: g?.mara_an !== false,
        // E-230: „mensch" = pausiert, weil jemand schreibt (läuft ab); „schalter" = aus.
        maraAusGrund: g?.mara_an === false ? (g?.mara_aus_grund ?? "mensch") : null,
        notiz: g?.notiz ?? null,
        bearbeiter: g?.bearbeiter_id ?? null,
        bearbeiterSeit: g?.bearbeiter_seit ?? null,
        bearbeiterName: vorMir?.name ?? null,
        ungelesenVorher,
        ich: blick.agentId,
        vorlagen: vorlagen.map((v: any) => ({ ...v, klartext: vorlageKlartext(v.name) })),
        // E-218: Die Ergebnisse, die aus einem Chat heraus Sinn ergeben.
        ergebnisse: (ERGEBNISSE as readonly string[])
          .filter((e) => e.startsWith("erreicht") || e === "rueckruf_termin")
          .map((e) => ({ wert: e, text: (ERGEBNIS_TEXT as Record<string, string>)[e] ?? e })),
      });
    } catch (err) {
      console.error("[WHATSAPP-RAUM] gespraech:", err);
      res.status(500).json({ ok: false, error: "Das Gespräch ließ sich nicht laden." });
    }
  });

  /** Senden — Freitext nur im offenen Fenster, sonst Vorlage. */
  r.post("/senden", async (req: any, res: Response) => {
    try {
      await bereit();
      const blick = hole(req);
      const nummer = waKanonisch(req.body?.nummer);
      if (!nummer) return res.status(400).json({ ok: false, error: "Ungültige Nummer." });
      if (!(await darfAnNummer(blick, nummer))) return res.status(403).json({ ok: false, error: "Dieses Gespräch gehört einem anderen Betreuer." });

      const text = String(req.body?.text ?? "").trim();
      const vorlage = String(req.body?.vorlage ?? "").trim();
      if (!text && !vorlage) return res.status(400).json({ ok: false, error: "Ohne Text geht nichts raus." });
      // E-248: Meta nimmt höchstens 4.096 Zeichen — sonst scheitert der Versand erst bei Meta.
      if (text.length > WA_TEXT_GRENZE) {
        return res.status(400).json({ ok: false, error: `Die Nachricht ist ${text.length} Zeichen lang — WhatsApp nimmt höchstens ${WA_TEXT_GRENZE}. Bitte kürzen oder teilen.` });
      }

      const [w] = (await sqlPool`SELECT person_id, lead_id FROM fiaon_whatsapp WHERE nummer = ${nummer} ORDER BY id DESC LIMIT 1`) as any[];
      if (text) {
        // E-253 (28.09.2026): Der Name des Kunden aus der Akte zählt für keine der drei Wände (Inkasso,
        // Wortwand, Du-Form) — Partikel „du", „…ğdu". Alles andere, was der Mensch im Raum schreibt, prüft
        // die Wand voll; Funktionswörter („von" …) und Namen unter drei Buchstaben werden nie maskiert.
        const namen = await empfaengerNamen({ personId: w?.person_id ?? null, leadId: w?.lead_id ?? null });
        const funde = sendePruefung(text, { namen });
        if (funde.length) return res.status(422).json({ ok: false, error: funde.join(" · ") });
      }

      const erg = await waSenden(
        nummer,
        vorlage ? { vorlage, werte: Array.isArray(req.body?.werte) ? req.body.werte.map(String) : undefined, knopfWert: req.body?.knopfWert ? String(req.body.knopfWert) : undefined } : { text },
        // E-580: frei getippter Text eines Menschen (keine Vorlage) — die Kontakt-Sperre hält ihn nicht an (Antwort an jemanden,
        // der selbst geschrieben hat); jede Vorlage hält sie an.
        { personId: w?.person_id ?? null, leadId: w?.lead_id ?? null, von: blick.name, absender: blick.vollName ?? null, handschrift: !vorlage },
      );
      if (!erg.ok) return res.status(422).json({ ok: false, error: erg.grund });

      // ══════════════════════════════════════════════════════════════════
      // NUR FREITEXT SCHALTET MARA AB (23.09.2026, E-224)
      //
      // GEMESSEN an Justins eigenem Chat: Er schickte um 18:32 und 18:37 zwei
      // VORLAGEN aus dem Raum. Beide setzten `mara_an = FALSE`. Danach schrieb
      // er vier Fragen — Mara bereitete jedes Mal eine Antwort vor
      // („Antwort liegt bereit, geht in 20 Sekunden raus"), und der Versandtakt
      // verwarf sie jedes Mal, weil der Schalter aus war. Für Justin sah es
      // aus, als ob sie ihn ignoriert.
      //
      // Eine Vorlage ist ein Anstupser, kein Gespräch. Wer eine schickt, will
      // den Menschen ins Reden bringen — und genau dann soll Mara antworten.
      // Erst FREIER TEXT heißt: Hier sitzt ein Mensch und führt das Gespräch.
      // ══════════════════════════════════════════════════════════════════
      if (!vorlage) {
        // E-230: Die Übernahme läuft ab. Schreibt der Kunde danach und antwortet
        // kein Mensch binnen 15 Minuten (nachts sofort), übernimmt Mara wieder —
        // sonst wartet er die ganze Nacht (so am 23.09. bei zwei Kunden).
        await sqlPool`
          INSERT INTO fiaon_whatsapp_gespraech (nummer, mara_an, mara_aus_grund, mara_aus_am, updated_at) VALUES (${nummer}, FALSE, 'mensch', NOW(), NOW())
          ON CONFLICT (nummer) DO UPDATE SET mara_an = FALSE,
            -- Von Hand abgeschaltet bleibt abgeschaltet — eigener Text macht daraus keine Pause, die von selbst endet.
            mara_aus_grund = CASE WHEN fiaon_whatsapp_gespraech.mara_an = FALSE AND fiaon_whatsapp_gespraech.mara_aus_grund = 'schalter' THEN 'schalter' ELSE 'mensch' END,
            mara_aus_am = CASE WHEN fiaon_whatsapp_gespraech.mara_an = FALSE AND fiaon_whatsapp_gespraech.mara_aus_grund = 'schalter' THEN fiaon_whatsapp_gespraech.mara_aus_am ELSE NOW() END,
            updated_at = NOW()`;
      } else {
        await sqlPool`
          INSERT INTO fiaon_whatsapp_gespraech (nummer, updated_at) VALUES (${nummer}, NOW())
          ON CONFLICT (nummer) DO UPDATE SET updated_at = NOW()`;
      }
      console.log(`[WHATSAPP-RAUM] ${blick.name} hat an ${nummer} geschrieben (${vorlage || "Freitext"}${vorlage ? ", Mara bleibt an" : ", Mara aus"}).`);
      // E-IT-F (08.10.2026): Eine eigene Antwort eines Menschen (Freitext, keine Vorlage) erledigt Maras
      // WhatsApp-Aufträge zu diesem Menschen (Anliegen, Rückruf, Unsicher) — nie „heikel" oder „Geld".
      if (!vorlage && w?.person_id) {
        const { ereignisMelden } = await import("../lib/fiaon-auftraege");
        await ereignisMelden({ ereignis: "whatsapp_beantwortet", personId: Number(w.person_id), akteur: { id: blick.agentId ?? null, name: blick.name } });
      }
      res.json({ ok: true, waId: erg.waId });
    } catch (err) {
      console.error("[WHATSAPP-RAUM] senden:", err);
      res.status(500).json({ ok: false, error: "Das Senden ist abgebrochen." });
    }
  });

  /**
   * Menschen suchen, um ein Gespräch zu BEGINNEN. Nur wer eine Handynummer hat
   * — an ein Festnetz stellt WhatsApp nichts zu.
   */
  r.get("/suche", async (req: any, res: Response) => {
    try {
      await bereit();
      const blick = hole(req);
      const q = String(req.query.q ?? "").trim();
      if (q.length < 2) return res.json({ ok: true, treffer: [] });
      const wie = `%${q.toLowerCase()}%`;
      const ziffern = q.replace(/[^\d]/g, "");
      // E-IT-H (08.10.2026): Die Sicht gehört VOR die Grenze — vorher kappte LIMIT 40 erst und sichtFuer
      // filterte danach (Suche „an": Agent 505 hatte 41 eigene Treffer, davon 0 unter den ersten 40).
      const m = await sichtMenge(blick);
      const ids = m.ids.length ? m.ids : [0];
      const personen = (await sqlPool`
        SELECT p.id, TRIM(COALESCE(p.first_name,'') || ' ' || COALESCE(p.last_name,'')) AS name,
               p.primary_phone AS phone, p.assigned_agent_id, a.name AS betreuer
          FROM fiaon_persons p LEFT JOIN fiaon_agents a ON a.id = p.assigned_agent_id
         WHERE p.primary_phone IS NOT NULL AND p.merged_into_person_id IS NULL AND p.ist_test_am IS NULL
           AND (${m.alle} OR p.assigned_agent_id = ANY(${ids}::int[]) OR (${m.ohne} AND p.assigned_agent_id IS NULL))
           AND (LOWER(TRIM(COALESCE(p.first_name,'') || ' ' || COALESCE(p.last_name,''))) LIKE ${wie}
                OR LOWER(COALESCE(p.company_name,'')) LIKE ${wie}
                OR LOWER(COALESCE(p.primary_email,'')) LIKE ${wie}
                OR (${ziffern || null}::text IS NOT NULL AND regexp_replace(p.primary_phone, '[^0-9]', '', 'g') LIKE ${"%" + ziffern}))
         ORDER BY p.updated_at DESC NULLS LAST LIMIT 40`.catch((e) => { console.error("[WHATSAPP-RAUM] suche personen:", e); return []; })) as any[];
      const leads = (await sqlPool`
        SELECT le.id, TRIM(COALESCE(le.vorname,'') || ' ' || COALESCE(le.nachname,'')) AS name, le.telefon AS phone,
               le.assigned_agent_id, le.person_id, a.name AS betreuer
          FROM fiaon_leads le LEFT JOIN fiaon_agents a ON a.id = le.assigned_agent_id
         WHERE le.telefon IS NOT NULL AND le.person_id IS NULL
           AND (${m.alle} OR le.assigned_agent_id = ANY(${ids}::int[]) OR (${m.ohne} AND le.assigned_agent_id IS NULL))
           AND (LOWER(TRIM(COALESCE(le.vorname,'') || ' ' || COALESCE(le.nachname,''))) LIKE ${wie}
                OR (${ziffern || null}::text IS NOT NULL AND regexp_replace(le.telefon, '[^0-9]', '', 'g') LIKE ${"%" + ziffern}))
         ORDER BY le.erstellt_am DESC LIMIT 25`.catch((e) => { console.error("[WHATSAPP-RAUM] suche leads:", e); return []; })) as any[];

      const sieht = await sichtFuer(blick);
      const treffer = [...personen.map((p) => ({ ...p, art: "person" })), ...leads.map((l) => ({ ...l, art: "lead" }))]
        .filter((t) => blick.alles || sieht(t.assigned_agent_id ?? null))
        .map((t) => ({ ...t, urteil: whatsappUrteil({ telefon: t.phone }) }))
        .filter((t) => t.urteil.moeglich)
        .slice(0, 20)
        .map((t) => ({
          art: t.art, id: Number(t.id), name: String(t.name || "").trim() || "(ohne Namen)",
          nummer: t.urteil.nummer, betreuer: t.betreuer ?? null,
        }));
      res.json({ ok: true, treffer });
    } catch (err) {
      console.error("[WHATSAPP-RAUM] suche:", err);
      res.status(500).json({ ok: false, error: "Die Suche ist abgebrochen." });
    }
  });

  /** Ein neues Gespräch beginnen — nur mit freigegebener Vorlage (Fenster ist zu). */
  r.post("/starten", async (req: any, res: Response) => {
    try {
      await bereit();
      const blick = hole(req);
      const nummer = nummerFuerWhatsApp(req.body?.nummer);
      const vorlage = String(req.body?.vorlage ?? "").trim();
      if (!nummer || !vorlage) return res.status(400).json({ ok: false, error: "Nummer und Vorlage werden gebraucht." });
      let personId = Number(req.body?.personId) || null;
      const leadId = Number(req.body?.leadId) || null;

      // ══════════════════════════════════════════════════════════════════
      // EINE FREI GETIPPTE NUMMER (23.09.2026, E-220)
      //
      // Justin: „Ich möchte ja, dass man JEDEN schreiben kann, auch nur eine
      // Nummer frei eintippen und schreiben."
      //
      // Bisher ging nur, wer schon im System stand. Jetzt geht jede Nummer —
      // und wenn wir sie kennen, wird das Gespräch dem Menschen zugeordnet,
      // damit es nicht neben seiner Akte steht. Kennen wir sie nicht, entsteht
      // beim ersten Eingang von selbst ein Lead (E-214).
      if (!personId && !leadId) {
        const letzte = nummer.replace(/\D/g, "").slice(-9);
        const [p] = (await sqlPool`
          SELECT id FROM fiaon_persons
           WHERE merged_into_person_id IS NULL
             AND regexp_replace(COALESCE(primary_phone, ''), '[^0-9]', '', 'g') LIKE ${"%" + letzte}
           ORDER BY updated_at DESC NULLS LAST LIMIT 1`.catch((e) => { console.error("[WHATSAPP-RAUM] starten, Person zur Nummer:", e); return []; })) as any[];
        if (p?.id) personId = Number(p.id);
      }

      if (!blick.alles && (personId || leadId)) {
        const [z] = (await sqlPool`
          SELECT COALESCE(
            (SELECT assigned_agent_id FROM fiaon_persons WHERE id = ${personId}),
            (SELECT assigned_agent_id FROM fiaon_leads WHERE id = ${leadId})) AS agent`) as any[];
        // Vertretung (01.10.2026): auch Kunden der Abwesenden (sichtFuer).
        if (!(await sichtFuer(blick))(z?.agent ?? null)) return res.status(403).json({ ok: false, error: "Dieser Mensch gehört einem anderen Betreuer." });
      }
      const erg = await waSenden(
        nummer, { vorlage, werte: Array.isArray(req.body?.werte) ? req.body.werte.map(String) : undefined },
        { personId, leadId, von: blick.name, absender: blick.vollName ?? null },
      );
      if (!erg.ok) return res.status(422).json({ ok: false, error: erg.grund });
      await sqlPool`
        INSERT INTO fiaon_whatsapp_gespraech (nummer, person_id, lead_id, mara_an, updated_at)
        VALUES (${nummer}, ${personId}, ${leadId}, TRUE, NOW())
        ON CONFLICT (nummer) DO UPDATE SET person_id = COALESCE(EXCLUDED.person_id, fiaon_whatsapp_gespraech.person_id), updated_at = NOW()`;
      console.log(`[WHATSAPP-RAUM] ${blick.name} beginnt ein Gespräch mit ${nummer} (${vorlage}).`);
      res.json({ ok: true, nummer });
    } catch (err) {
      console.error("[WHATSAPP-RAUM] starten:", err);
      res.status(500).json({ ok: false, error: "Das Gespräch ließ sich nicht beginnen." });
    }
  });

  /** Die freigegebenen Vorlagen — für das neue Gespräch. */
  r.get("/vorlagen", async (_req: any, res: Response) => {
    try {
      const v = nutzbareVorlagen(await vorlagenStand().catch(() => [])).map((x: any) => ({ ...x, klartext: vorlageKlartext(x.name) }));
      res.json({ ok: true, vorlagen: v, inPruefung: (await vorlagenStand().catch(() => [])).filter((t) => t.status === "PENDING").length });
    } catch (err) {
      res.status(500).json({ ok: false, error: "Die Vorlagen ließen sich nicht laden." });
    }
  });

  /**
   * VORLAGEN AUFRÄUMEN UND NEU EINREICHEN (23.09.2026, E-214)
   *
   * Justin: „Die META-Vorlagen sind Müll, kannst alle löschen!"
   *
   * Ein Knopf, zwei Schritte in der richtigen Reihenfolge: erst löschen, was
   * nicht mehr im Quelltext steht, dann einreichen, was fehlt. Andersherum
   * würde der Löschlauf die frisch eingereichten nicht antreffen — aber der
   * Vorlagenmanager stünde zwischendurch voll mit Altlasten.
   *
   * Ohne `{ ausfuehren: true }` ist es eine PROBE: Sie sagt, was verschwinden
   * würde, und fasst nichts an. Löschen bei Meta ist endgültig.
   */
  r.post("/vorlagen/aufraeumen", async (req: any, res: Response) => {
    try {
      const ausfuehren = req.body?.ausfuehren === true;
      const { vorlagenAufraeumen, vorlagenEinreichen } = await import("../lib/fiaon-whatsapp");
      const weg = await vorlagenAufraeumen({ probe: !ausfuehren });
      const neu = ausfuehren ? await vorlagenEinreichen() : { eingereicht: [], schonDa: [], fehler: [] };
      res.json({ ok: true, probe: !ausfuehren, geloescht: weg.geloescht, behalten: weg.behalten, loeschFehler: weg.fehler, ...neu });
    } catch (err) {
      console.error("[WHATSAPP-RAUM] vorlagen aufräumen:", err);
      res.status(500).json({ ok: false, error: "Das Aufräumen ist abgebrochen — bei Meta wurde nichts verändert." });
    }
  });

  // ══════════════════════════════════════════════════════════════════════
  // AUS DEM CHAT HERAUS VERKAUFEN (23.09.2026, E-218)
  //
  // Justin: „Ein Mitarbeiter soll auch darüber Vertrieb machen können, wenn es
  // ihm lieber ist — schau, dass da alles 100 % funktioniert."
  //
  // Verkaufen heißt nicht nur schreiben. Es heißt: das Ergebnis festhalten,
  // damit die Pipeline es weiß; eine Wiedervorlage setzen; das Gespräch
  // übernehmen, damit niemand doppelt schreibt. Ohne das ist der Raum ein
  // hübsches Chatfenster, dessen Arbeit nirgends ankommt.
  //
  // Gebucht wird über `ergebnisAnwenden` — DENSELBEN Weg wie in der Akte.
  // Ein zweiter Buchungsweg wäre ein zweiter Satz Regeln für Wiedervorlage,
  // Zusage und Nicht-erreicht-Staffel.
  // ══════════════════════════════════════════════════════════════════════
  r.post("/gespraech/:nummer/ergebnis", async (req: any, res: Response) => {
    try {
      await bereit();
      const blick = hole(req);
      const nummer = waKanonisch(req.params.nummer);
      if (!nummer) return res.status(400).json({ ok: false, error: "Ungültige Nummer." });
      if (!(await darfAnNummer(blick, nummer))) return res.status(403).json({ ok: false, error: "Dieses Gespräch gehört einem anderen Betreuer." });
      const ergebnis = String(req.body?.ergebnis ?? "");
      if (!istErgebnis(ergebnis)) return res.status(400).json({ ok: false, error: "Dieses Ergebnis kennen wir nicht." });

      const [g] = (await sqlPool`SELECT person_id FROM fiaon_whatsapp_gespraech WHERE nummer = ${nummer}`) as any[];
      const personId = Number(g?.person_id ?? 0) || null;
      if (!personId) return res.status(409).json({ ok: false, error: "Zu diesem Gespräch gibt es noch keinen Menschen im System." });

      const [a] = (await sqlPool`
        SELECT ref FROM fiaon_applications WHERE person_id = ${personId} AND merged_into IS NULL
         ORDER BY created_at DESC LIMIT 1`.catch((e) => { console.error("[WHATSAPP-RAUM] ergebnis, Antrag:", e); return []; })) as any[];
      await ergebnisAnwenden({
        ref: a?.ref ?? null, personId, ergebnis: ergebnis as any,
        zusageDatum: /^\d{4}-\d{2}-\d{2}$/.test(String(req.body?.zusageDatum ?? "")) ? String(req.body.zusageDatum) : null,
        terminDatum: String(req.body?.terminDatum ?? "") || null,
      });
      await sqlPool`
        INSERT INTO fiaon_contact_log (ref, person_id, agent_id, agent_name, type, note, created_at)
        VALUES (${a?.ref ?? null}, ${personId}, ${blick.agentId}, ${blick.name}, 'system',
                ${`Ergebnis „${(ERGEBNIS_TEXT as Record<string, string>)[ergebnis] ?? ergebnis}" aus dem WhatsApp-Gespräch gebucht.`}, NOW())`.catch((e) => console.error("[WHATSAPP-RAUM] ergebnis, Vermerk:", e));
      console.log(`[WHATSAPP-RAUM] ${blick.name} bucht ${ergebnis} für Person ${personId}.`);
      // E-IT-F (08.10.2026): dasselbe Ereignis wie ein Ergebnis in der Akte.
      {
        const { ereignisAusErgebnis, ereignisMelden } = await import("../lib/fiaon-auftraege");
        const ereignis = ereignisAusErgebnis(ergebnis);
        if (ereignis) await ereignisMelden({ ereignis, personId, ref: a?.ref ?? null, akteur: { id: blick.agentId ?? null, name: blick.name }, detail: (ERGEBNIS_TEXT as Record<string, string>)[ergebnis] ?? ergebnis });
      }
      res.json({ ok: true });
    } catch (err) {
      console.error("[WHATSAPP-RAUM] ergebnis:", err);
      res.status(500).json({ ok: false, error: "Das Ergebnis ließ sich nicht buchen." });
    }
  });

  /** Das Gespräch übernehmen — damit nicht zwei gleichzeitig hineinschreiben. */
  r.post("/gespraech/:nummer/uebernehmen", async (req: any, res: Response) => {
    try {
      await bereit();
      const blick = hole(req);
      const nummer = waKanonisch(req.params.nummer);
      if (!nummer) return res.status(400).json({ ok: false, error: "Ungültige Nummer." });
      if (!(await darfAnNummer(blick, nummer))) return res.status(403).json({ ok: false, error: "Dieses Gespräch gehört einem anderen Betreuer." });
      await sqlPool`
        INSERT INTO fiaon_whatsapp_gespraech (nummer, bearbeiter_id, bearbeiter_seit, updated_at)
        VALUES (${nummer}, ${blick.agentId}, NOW(), NOW())
        ON CONFLICT (nummer) DO UPDATE SET bearbeiter_id = ${blick.agentId}, bearbeiter_seit = NOW(), updated_at = NOW()`;
      res.json({ ok: true, bearbeiter: blick.agentId });
    } catch (err) {
      res.status(500).json({ ok: false, error: "Das ließ sich nicht übernehmen." });
    }
  });

  /** Mara in diesem Gespräch an- oder abschalten. */
  r.post("/mara", async (req: any, res: Response) => {
    try {
      await bereit();
      const blick = hole(req);
      const nummer = waKanonisch(req.body?.nummer);
      if (!nummer) return res.status(400).json({ ok: false, error: "Ungültige Nummer." });
      if (!(await darfAnNummer(blick, nummer))) return res.status(403).json({ ok: false, error: "Dieses Gespräch gehört einem anderen Betreuer." });
      const an = req.body?.an === true;
      // E-230: Von Hand abgeschaltet heißt „schalter" — das bleibt, bis jemand
      // wieder einschaltet. Einschalten löscht den Grund; der Nachhol-Takt
      // beantwortet dann binnen einer Minute, was offen ist.
      const grund = an ? null : "schalter";
      await sqlPool`
        INSERT INTO fiaon_whatsapp_gespraech (nummer, mara_an, mara_aus_grund, mara_aus_am, updated_at) VALUES (${nummer}, ${an}, ${grund}, ${an ? null : new Date()}, NOW())
        ON CONFLICT (nummer) DO UPDATE SET mara_an = ${an}, mara_aus_grund = ${grund}, mara_aus_am = ${an ? null : new Date()}, updated_at = NOW()`;
      console.log(`[WHATSAPP-RAUM] ${blick.name} schaltet Mara bei ${nummer} ${an ? "an" : "aus"}.`);
      res.json({ ok: true, an });
    } catch (err) {
      res.status(500).json({ ok: false, error: "Der Schalter ließ sich nicht setzen." });
    }
  });

  /**
   * 20.10.2026: Die Datei zu einer Nachricht (Bild, Sprachnachricht, Video, Dokument). Erst beim Hinsehen bei Meta
   * abgeholt und nur durchgereicht — gespeichert wird bei uns nichts. Dieselbe Sicht wie das Gespräch (darfAnNummer).
   * Bild, Ton und Video gehen mit festem Typ „inline", alles andere als Download; nie HTML oder SVG.
   * Safari spielt Ton und Video nur mit Teilabrufen (Range) — deshalb antwortet die Route auch mit 206.
   */
  r.get("/medien/:zeile", async (req: any, res: Response) => {
    try {
      await bereit();
      const blick = hole(req);
      const zeile = Number(req.params.zeile);
      if (!Number.isSafeInteger(zeile) || zeile <= 0) return res.status(400).json({ ok: false, error: "Ungültige Nachricht." });
      const [z] = (await sqlPool`
        SELECT w.nummer, m.media_id, m.mime, m.name FROM fiaon_whatsapp w
          LEFT JOIN fiaon_wa_medien m ON m.zeile_id = w.id
         WHERE w.id = ${zeile}`) as any[];
      if (!z) return res.status(404).json({ ok: false, error: "Diese Nachricht gibt es nicht." });
      if (!(await darfAnNummer(blick, String(z.nummer)))) return res.status(403).json({ ok: false, error: "Dieses Gespräch gehört einem anderen Betreuer." });
      if (!z.media_id) return res.status(404).json({ ok: false, error: "Zu dieser Nachricht gibt es keine Datei." });
      const erg = await medienLaden(String(z.media_id));
      if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.grund });
      const a = auslieferung(erg.mime ?? z.mime, z.name);
      const ganz = erg.daten.length;
      const bereich = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range ?? "").trim());
      let von = 0;
      let bis = ganz - 1;
      if (bereich && (bereich[1] || bereich[2])) {
        von = bereich[1] ? Number(bereich[1]) : Math.max(0, ganz - Number(bereich[2]));
        bis = bereich[1] && bereich[2] ? Math.min(Number(bereich[2]), ganz - 1) : ganz - 1;
        if (!Number.isFinite(von) || von > bis || von >= ganz) {
          res.setHeader("Content-Range", `bytes */${ganz}`);
          return res.status(416).end();
        }
      }
      res.setHeader("Content-Type", a.typ);
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Content-Security-Policy", "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'; sandbox");
      res.setHeader("Cache-Control", "private, max-age=86400");
      res.setHeader("Accept-Ranges", "bytes");
      res.setHeader("Content-Disposition", `${a.inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(a.dateiname)}`);
      if (bereich && (bereich[1] || bereich[2])) {
        res.status(206);
        res.setHeader("Content-Range", `bytes ${von}-${bis}/${ganz}`);
      }
      const teil = erg.daten.subarray(von, bis + 1);
      res.setHeader("Content-Length", String(teil.length));
      res.end(teil);
    } catch (err) {
      console.error("[WHATSAPP-RAUM] medien:", err);
      res.status(500).json({ ok: false, error: "Die Datei ließ sich nicht laden." });
    }
  });

  /** Eine Notiz am Gespräch (nur intern, der Kunde sieht sie nie). */
  r.post("/notiz", async (req: any, res: Response) => {
    try {
      await bereit();
      const blick = hole(req);
      const nummer = waKanonisch(req.body?.nummer);
      if (!nummer) return res.status(400).json({ ok: false, error: "Ungültige Nummer." });
      if (!(await darfAnNummer(blick, nummer))) return res.status(403).json({ ok: false, error: "Dieses Gespräch gehört einem anderen Betreuer." });
      await sqlPool`
        INSERT INTO fiaon_whatsapp_gespraech (nummer, notiz, updated_at) VALUES (${nummer}, ${String(req.body?.notiz ?? "").slice(0, 500) || null}, NOW())
        ON CONFLICT (nummer) DO UPDATE SET notiz = ${String(req.body?.notiz ?? "").slice(0, 500) || null}, updated_at = NOW()`;
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ ok: false, error: "Die Notiz ließ sich nicht speichern." });
    }
  });

  return r;
}

// ── Tür 1: die Mitarbeiter (nur die eigenen Menschen) ──────────────────────
router.use("/agent/whatsapp", requireAgent, routen((req: AgentRequest) => ({
  agentId: req.agent?.id ?? null,
  name: req.agent?.first_name || req.agent?.name || "Mitarbeiter",
  vollName: req.agent?.name || null, // fiaon_agents.name = „Vorname Nachname"
  alles: req.agent?.rolle === "vertriebsleiter",
})));

// ── Tür 2: die Leitung (alles) ─────────────────────────────────────────────
router.use("/chef/whatsapp", requireChef("leitung"), routen((req: ChefRequest) => ({
  agentId: req.chef?.agentId ?? null,
  name: "Leitung",
  alles: true,
})));

export default router;

// Für den Prüfstand (.pruef/e248-wa-raum-route.mts): dieselben Routen mit einem gestellten Blick.
export { routen as raumRouten };
