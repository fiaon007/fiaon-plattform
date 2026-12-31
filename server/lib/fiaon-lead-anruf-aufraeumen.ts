// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DIE ALTEN ANRUF-AUFGABEN EINMAL AUFRÄUMEN (E-692, 31.12.2026)
//
// Bis zum 31.12.2026 war jeder neue Lead eine Aufgabe „bittet um einen Anruf“, dazu kamen der Rückruf an die Vertretung und „Jetzt anrufen“, wenn
// jemand seine Prüfung unterbrach. Seitdem führen E-Mail und WhatsApp den Lead durch seine Prüfung. Diese Funktion geht die noch offenen Aufgaben
// durch und schließt die, deren Lead längst in seiner Prüfung ist. Wem ein Anruf zugesagt ist oder wer darum gebeten hat, bleibt.
//
// Nur auf Knopf (Lead-Motor › „Daniels Takt & Wächter“), nie von selbst. Ohne ausdrückliches `trocken: false` wird nur gelesen. Was schließt und was
// bleibt, entscheidet aufraeumUrteil (shared/fiaon-lead-ohne-anruf.ts, rein). An Leads geht nichts hinaus. Ein zweiter Lauf findet nichts mehr.
// Repo öffentlich: keine Kundendaten im Code.
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { aufraeumUrteil, pruefTagKurz, pruefungLaeuftSatz, type AufraeumLage, type LaufendePruefung } from "@shared/fiaon-lead-ohne-anruf";
import { dialerRueckruf } from "@shared/fiaon-global-dialer";
import { GESPRAECH_LAEUFT_MIN } from "@shared/fiaon-global-start";
import { berlinZeit, leadAnzeigeName } from "@shared/fiaon-global-lead";
import { angebotKontakt } from "@shared/fiaon-global-backoffice";
import { KOOP_EMPFEHLUNG_IP } from "@shared/fiaon-koop-empfehlung";
import type { Bestand, Roh } from "./fiaon-global-dialer";

type Lauf = typeof sqlPool;
type Art = AufraeumLage["art"];
export interface AufraeumZeile {
  aufgabeId: number; schluessel: string; art: Art; anfrageId: number | null; firmaId: number | null;
  /** Firma oder Name, wie im Raum Firmen. */
  anzeige: string;
  /** Warum sie schließt oder bleibt, in wenigen Worten. */
  grund: string;
  /** Der Satz, der danach an der Aufgabe steht. null = sie bleibt offen. */
  satz: string | null;
}
export interface AufraeumErgebnis {
  trocken: boolean; hinweis: string | null; geprueft: number; geschlossen: AufraeumZeile[]; bleibt: AufraeumZeile[];
  /** So viele Firmen-Karten verlieren ihren fälligen Tag (Wiedervorlage ohne Uhrzeit), weil die Prüfung den Lead führt. */
  karten: number;
}

const tel9 = (t: unknown): string => { const z = String(t ?? "").replace(/\D/g, ""); return z.length >= 9 ? z.slice(-9) : ""; };
const tagWort = (d: Date): string => berlinZeit(d).datum;
const zeitWort = (d: Date): string => { const b = berlinZeit(d); return `${b.datum} ${String(b.stunde).padStart(2, "0")}:${String(b.minute).padStart(2, "0")}`; };
const zeitpunkt = (v: unknown): Date | null => { const d = v ? new Date(v as any) : null; return d && Number.isFinite(d.getTime()) ? d : null; };

/** Der Lead hinter einer Aufgabe. */
interface Lead {
  anfrageId: number | null; firmaId: number | null; personId: number | null; email: string; telefon: string; anzeige: string; privat: boolean;
  termin: Date | null; seite: AufraeumLage["seite"];
}

async function leadZurAnfrage(anfrageId: number, jetzt: Date, lauf: Lauf): Promise<Lead | null> {
  const l = await (await import("./fiaon-lead-takt")).taktLageLesen(anfrageId, lauf);
  if (!l) return null;
  const p = await (await import("./fiaon-lead-ohne-anruf")).pruefungZuLead({ anfrageId, email: l.email, telefon: l.telefon, personId: l.personId }, { jetzt, lauf });
  return {
    anfrageId, firmaId: l.firmaId, personId: l.personId, email: l.email, telefon: l.telefon, anzeige: leadAnzeigeName(l.firmaRoh, l.name), privat: l.status === "privat",
    termin: l.terminGebucht ? l.termin?.beginn ?? null : null, seite: p ? { ref: p.ref, status: p.status, laeuft: p.laeuft, bis: p.bis } : null,
  };
}

/** Beim Unterbrechen (E-672) zählt genau DIESE Prüfungsseite: Läuft ihr Erinnerungsplan noch? */
async function leadZurSeite(ref: string, laufend: Map<number, LaufendePruefung>, lauf: Lauf): Promise<Lead | null> {
  const [g] = (await lauf`
    SELECT g.id, g.status, to_char(g.gueltig_bis, 'YYYY-MM-DD') AS bis, g.person_id,
           CASE WHEN jsonb_typeof(g.kunde) = 'object' THEN g.kunde END AS kunde, COALESCE(e.anfrage_id, w.anfrage_id) AS anfrage_id, COALESCE(e.firma_id, w.firma_id) AS firma_id
      FROM fiaon_global_angebote g
      LEFT JOIN fiaon_pruef_erinnerung e ON e.angebot_id = g.id
      LEFT JOIN LATERAL (SELECT lw.anfrage_id, lw.firma_id FROM fiaon_lead_weg lw WHERE lw.selbst_angebot_id = g.id ORDER BY lw.anfrage_id DESC LIMIT 1) w ON TRUE
     WHERE g.angebot_ref = ${ref} LIMIT 1`) as any[];
  if (!g) return null;
  const k = angebotKontakt(g.kunde), p = laufend.get(Number(g.id));
  return {
    anfrageId: g.anfrage_id ? Number(g.anfrage_id) : null, firmaId: g.firma_id ? Number(g.firma_id) : null, personId: g.person_id ? Number(g.person_id) : null,
    email: String(k.email ?? "").trim().toLowerCase(), telefon: String(k.telefon ?? ""), anzeige: leadAnzeigeName(k.firma ?? "", k.name === "—" ? "" : k.name), privat: false,
    termin: null, seite: { ref, status: String(g.status), laeuft: !!p, bis: p ? p.bis : g.bis ?? null },
  };
}

/** Seine Zeile in der Anrufseite — dort steht, was als zugesagter Rückruf gilt. */
const zeileZu = (b: Bestand, l: Lead): Roh | null =>
  b.zeilen.find((z) => l.firmaId !== null && z.firmaId === l.firmaId)
  ?? b.zeilen.find((z) => (!!l.email && z.email === l.email) || (l.personId !== null && z.personIds.includes(l.personId))) ?? null;

/**
 * Ist ihm ein Anruf versprochen, und hat seither niemand mit ihm gesprochen? `wunsch` = er hat ausdrücklich darum gebeten (sein Link, WhatsApp).
 * `formular` = seine Anfrage selbst verspricht einen Anruf (Wunschzeit, Formular der Website, Empfehlung eines Partners).
 */
async function anrufVersprochen(l: Lead, lauf: Lauf): Promise<{ wunsch: string | null; formular: string | null }> {
  await (await import("./fiaon-mara-business")).mbSchema(lauf);
  const [[a], [v], [w]] = (await Promise.all([
    lauf`
      SELECT a.ip, a.created_at AS eingang_am, a.text ~ 'Rückruf-Bitte über die Seite' AS bitte_im_text, a.text ~ '(^|\\n)Wunschzeit: ' AS wunschzeit,
             (SELECT MAX(lw.stopp_am) FROM fiaon_lead_weg lw WHERE lw.anfrage_id = a.id AND lw.stopp_grund = 'rueckruf') AS link_am
        FROM fiaon_anfragen a WHERE a.id = ${l.anfrageId ?? 0}`,
    lauf`
      SELECT MAX(created_at) FILTER (WHERE art = 'global' AND ergebnis = 'rueckruf') AS bitte_am,
             MAX(created_at) FILTER (WHERE (art = 'anruf' AND ergebnis LIKE 'erreicht%') OR art = 'protokoll' OR (art = 'global' AND ergebnis = 'gespraech_gefuehrt')) AS gesprochen_am
        FROM fiaon_firmen_log WHERE firma_id = ${l.firmaId ?? 0}`,
    lauf`
      SELECT MAX(weg_am) AS weg_am FROM fiaon_wa_global
       WHERE weg = 'telefon' AND (anfrage_id = ${l.anfrageId ?? 0} OR (${tel9(l.telefon)} <> '' AND RIGHT(nummer, 9) = ${tel9(l.telefon)}))`,
  ])) as any[][];
  const gesprochen = zeitpunkt(v?.gesprochen_am)?.getTime() ?? 0, eingang = zeitpunkt(a?.eingang_am);
  const offen = (am: Date | null): am is Date => !!am && am.getTime() > gesprochen;
  const NIEMAND = "seither hat niemand mit ihm gesprochen";
  const link = [zeitpunkt(v?.bitte_am), zeitpunkt(a?.link_am), a?.bitte_im_text && !v?.bitte_am && !a?.link_am ? eingang : null].filter((d): d is Date => !!d).sort((x, y) => y.getTime() - x.getTime())[0] ?? null;
  const wa = zeitpunkt(w?.weg_am);
  const wunsch = offen(link) ? `Er hat am ${tagWort(link)} über seinen Link um einen Anruf gebeten, ${NIEMAND}`
    : offen(wa) ? `Er hat am ${tagWort(wa)} auf WhatsApp „telefonieren“ gewählt, ${NIEMAND}` : null;
  const formular = !offen(eingang) ? null
    : a.wunschzeit && !a.bitte_im_text ? `In seiner Anfrage vom ${tagWort(eingang)} steht eine Wunschzeit, ${NIEMAND}`
    : a.ip === KOOP_EMPFEHLUNG_IP ? `Empfehlung eines Partners vom ${tagWort(eingang)}: Ein Anruf ist versprochen, ${NIEMAND}`
    : a.ip === "meta-sofortformular" || a.ip === "whatsapp" ? null
    : `Anfrage über die Website vom ${tagWort(eingang)}: Ein Anruf ist versprochen, ${NIEMAND}`;
  return { wunsch, formular };
}

/**
 * Räumt die alten Anruf-Aufgaben auf. `trocken` (Vorgabe) sagt nur, was geschähe. Eine Störung bei einem Lead lässt dessen Aufgabe offen und nennt
 * den Grund; lässt sich die Anrufseite nicht ganz lesen, wirft die Funktion und schließt gar nichts — sonst ginge ein zugesagter Rückruf verloren.
 */
export async function leadAnrufAufraeumen(opt: { trocken?: boolean; wer?: string; jetzt?: Date; lauf?: Lauf } = {}): Promise<AufraeumErgebnis> {
  const lauf = opt.lauf ?? sqlPool, jetzt = opt.jetzt ?? new Date(), trocken = opt.trocken !== false, wer = opt.wer || "FIAON Global";
  const erg: AufraeumErgebnis = { trocken, hinweis: null, geprueft: 0, geschlossen: [], bleibt: [], karten: 0 };
  const O = await import("./fiaon-lead-ohne-anruf");
  if (await O.anrufNeuAn(lauf)) return { ...erg, hinweis: "Der Schalter „Anruf-Aufgabe bei jedem neuen Lead“ ist an. Dann bleibt jede Aufgabe offen." };
  if (!(await (await import("./fiaon-pruef-erinnerung")).erinnerungAn(lauf))) erg.hinweis = "Die Erinnerungen an die Prüfung sind aus. Dann führt niemand die Leads, und ihre Aufgaben bleiben offen.";

  const aufgaben = (await lauf`
    SELECT id, schluessel FROM fiaon_betreiber_todos
     WHERE status <> 'erledigt' AND (schluessel ~ '^global-(anfrage|rueckruf):[0-9]{1,9}$' OR schluessel ~ '^global:.+:abbruch$') ORDER BY id`) as any[];
  erg.geprueft = aufgaben.length;
  if (!aufgaben.length) return erg;
  const { dialerBereit, dialerBestand } = await import("./fiaon-global-dialer");
  // Hat noch niemand die Anrufseite geöffnet, fehlt ihre Tabelle. Das ist keine Lücke im Bestand: anlegen, dann lesen.
  await dialerBereit();
  const bestand = await dialerBestand({ jetzt }, lauf);
  if (bestand.luecken.length) throw new Error(`Die Anrufseite ließ sich nicht ganz lesen (${bestand.luecken.join(", ")}). Es wurde nichts geschlossen.`);
  const laufend = await O.pruefungenLesen({ jetzt, lauf });
  const { auftragErledigen } = await import("./fiaon-auftraege");

  /** Karten, deren Aufgabe schließt, während die Prüfung läuft: Firma → bis wann. */
  const gefuehrt = new Map<number, string | null>();
  for (const a of aufgaben) {
    const schluessel = String(a.schluessel), id = Number(a.id);
    const art: Art = schluessel.endsWith(":abbruch") ? "abbruch" : schluessel.startsWith("global-rueckruf:") ? "rueckruf" : "anfrage";
    const anfrageId = art === "abbruch" ? null : Number(schluessel.split(":")[1]);
    const zeile: AufraeumZeile = { aufgabeId: id, schluessel, art, anfrageId, firmaId: null, anzeige: "", grund: "", satz: null };
    try {
      const l = art === "abbruch" ? await leadZurSeite(schluessel.slice("global:".length, -":abbruch".length), laufend.jeAngebot, lauf) : await leadZurAnfrage(anfrageId!, jetzt, lauf);
      if (!l) { erg.bleibt.push({ ...zeile, grund: art === "abbruch" ? "Prüfungsseite nicht gefunden" : "Anfrage nicht gefunden" }); continue; }
      const z = zeileZu(bestand, l), firmaId = l.firmaId ?? z?.firmaId ?? null;
      Object.assign(zeile, { anfrageId: l.anfrageId ?? z?.anfrageId ?? null, firmaId, anzeige: l.anzeige });
      const steht = (d: Date | null): boolean => !!d && d.getTime() > jetzt.getTime() - GESPRAECH_LAEUFT_MIN * 60_000;
      const termin = [l.termin, z?.lage.termin?.status === "gebucht" ? zeitpunkt(z.lage.termin.beginn) : null].filter(steht).sort((x, y) => x!.getTime() - y!.getTime())[0] ?? null;
      // Zugesagt ist, was die Anrufseite als Rückruf liest (auch überfällig). Steht die Karte dort nicht, zählt ihre eingetragene Uhrzeit.
      const [k] = z || !firmaId ? [] : ((await lauf`SELECT rueckruf_um FROM fiaon_firmen_leads WHERE id = ${firmaId}`) as any[]);
      const rr = z ? dialerRueckruf(z.lage) : null, rrKarte = zeitpunkt(k?.rueckruf_um);
      const versprochen = await anrufVersprochen({ ...l, firmaId, anfrageId: zeile.anfrageId }, lauf);
      // Hat er seine Prüfung schon unterschrieben, ist das erste Formular überholt; sein ausdrücklicher Wunsch nie.
      const gestartet = !!l.seite && !l.seite.laeuft && ["eingereicht", "angenommen"].includes(l.seite.status);
      const urteil = aufraeumUrteil({
        art, seite: l.seite, privat: l.privat, gespraech: termin ? zeitWort(termin) : null,
        rueckruf: rr ? `${pruefTagKurz(rr.tag)}${rr.uhr ? ` ${rr.uhr}` : ""}` : rrKarte ? zeitWort(rrKarte) : null,
        rueckrufWunsch: versprochen.wunsch ?? (art !== "abbruch" && !gestartet ? versprochen.formular : null),
      });
      if (!urteil.schliessen) { erg.bleibt.push({ ...zeile, grund: urteil.grund }); continue; }
      if (!trocken && !(await auftragErledigen(id, { art: "verwaltung", von: wer, autorArt: "system", ergebnis: urteil.satz, ereignis: "Neuer Ablauf: zuerst die Prüfung" }, lauf))) {
        erg.bleibt.push({ ...zeile, grund: "Eben von jemand anderem erledigt" }); continue;
      }
      erg.geschlossen.push({ ...zeile, grund: urteil.grund, satz: urteil.satz });
      if (firmaId && l.seite?.laeuft) gefuehrt.set(firmaId, l.seite.bis);
    } catch (e) {
      console.error(`[LEAD-AUFRAEUMEN] Aufgabe #${id}:`, String((e as Error)?.message ?? e).slice(0, 200));
      erg.bleibt.push({ ...zeile, grund: `Störung, nicht angefasst: ${String((e as Error)?.message ?? e).slice(0, 120)}` });
    }
  }

  // Wartet zu derselben Karte noch jemand auf uns, bleibt sie, wie sie ist.
  const antworten = await O.offeneLeadAufgaben(lauf, ["antwort"]);
  for (const f of [...Array.from(antworten.firmen), ...erg.bleibt.map((x) => x.firmaId ?? 0)]) gefuehrt.delete(f);
  const ids = Array.from(gefuehrt.keys());
  if (ids.length) {
    // Der fällige Tag kam vom alten Ablauf („Wiedervorlage heute“) — ohne ihn füllt die Karte „Jetzt dran“ nicht wieder. Ein Tag in der Zukunft bleibt:
    // Den hat jemand gesetzt, und die ruhige Gruppe deckt ihn ab, solange die Prüfung läuft.
    const heute = berlinZeit(jetzt).iso;
    const karten = (trocken
      ? await lauf`SELECT id FROM fiaon_firmen_leads WHERE id = ANY(${ids}::int[]) AND status IN ('neu', 'in_arbeit', 'wiedervorlage') AND rueckruf_um IS NULL AND wiedervorlage <= ${heute}::date`
      : await lauf`UPDATE fiaon_firmen_leads SET status = 'in_arbeit', wiedervorlage = NULL, updated_at = NOW()
                    WHERE id = ANY(${ids}::int[]) AND status IN ('neu', 'in_arbeit', 'wiedervorlage') AND rueckruf_um IS NULL AND wiedervorlage <= ${heute}::date RETURNING id`) as any[];
    erg.karten = karten.length;
    if (!trocken) {
      const { leadCockpitZeile } = await import("./fiaon-global-lead-post");
      for (const [firmaId, bis] of Array.from(gefuehrt.entries())) {
        await leadCockpitZeile(firmaId, "stand", `Die alte Aufgabe zum Anrufen ist geschlossen, jetzt führt die Prüfung. ${pruefungLaeuftSatz({ bis }).replace(/\.?$/, ".")} Du musst nicht anrufen.`, lauf);
      }
    }
  }
  console.log(`[LEAD-AUFRAEUMEN] ${trocken ? "Vorschau" : "Echt"} (${wer}): ${erg.geschlossen.length} ${trocken ? "würden schließen" : "geschlossen"}, ${erg.bleibt.length} bleiben, ${erg.karten} Karten.`);
  return erg;
}
