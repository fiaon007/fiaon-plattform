// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DER FOLGEVERTRAG FÜR EINE NEUE US-GESELLSCHAFT: ABLAUF (Register E-646, 28.12.2026)
//
// Texte, Vertrag und Parameter: shared/fiaon-global-angebot-folge.ts. Hier nur der Ablauf. Der Weg des Individualangebots
// (server/lib/fiaon-global-angebot.ts) wird nur an Verzweigungsstellen berührt:
//   if (istFolgeFassung(z.fassung)) return (await import("./fiaon-global-angebot-folge")).folge…(…)
//
// ── DER WEG ───────────────────────────────────────────────────────────────
//   Anlegen NUR per Skript (scripts/angebot-folge-anlegen.ts, private JSON außerhalb des Repos) → signierter Link (derselbe
//   Token wie E-268) → Kunde liest die Seite, prüft drei Namen, liest den Vertrag → Unterschrift mit zwei Pflicht-Kästchen
//   („Garantie entfällt“, „gelesen“) und einem freiwilligen (sofortiger Beginn) → Vertrags-PDF mit Annahmevermerk →
//   Akte für die neue Gesellschaft OHNE Bestellung und Rechnung (Privatmandat-Weg, E-571) → Vermerk am bisherigen Angebot
//   (schalter.garantieAufgehoben) → Vertragsbestätigung an den Kunden → Aufgabe an Justin, INFO an Florentine, Mail an js@.
//
// ── WAS BEWUSST NICHT PASSIERT ────────────────────────────────────────────
//   · Vor der Unterschrift ändert sich am bisherigen Angebot nichts.
//   · Keine Rechnung, keine Provision, keine Erstattung, kein Geld.
//   · Ein Widerruf wird von Hand eingetragen (die Aufgabe an Justin sagt es): Dann gilt der bisherige Vertrag samt Garantie wieder.
// ═══════════════════════════════════════════════════════════════════════════
import { randomBytes } from "node:crypto";
import { sqlPool } from "./db-pool";
import { verlaufFuerChef } from "@shared/fiaon-global-backoffice";
import { GLOBAL_ROLLEN } from "@shared/fiaon-global";
import { istKapitalCFassung } from "@shared/fiaon-global-angebot-kapital";
import { berlinToday } from "./fiaon-time";
import { absoluteUrl } from "../fiaon-base-url";
import { wrapFiaonDocument, htmlZuPdfMitFusszeile, docHash } from "./fiaon-html-pdf";
import { GLOBAL_VERTRAG_CSS, globalWiderrufsfrist } from "./fiaon-global-vertrag";
import { ANGEBOT_VERTRAG_CSS } from "./fiaon-global-angebot-vertrag";
import {
  ensureAngebotTabellen, angebotLesen, angebotTokenErzeugen, angebotTokenPruefen, angebotLinkAbgelaufen, angebotKundenPfad, angebotStatusAus, verlaufAngebot,
  type AngebotZeile, type AnnahmeKontext,
} from "./fiaon-global-angebot";
import { firmaUnterschriftPruefen } from "./fiaon-global-angebot-firma";
import { begleitKundePruefen } from "./fiaon-global-angebot-begleit";
import { globalMeinAuftragUrl, globalVertragPdfLesen, globalVerlauf } from "./fiaon-global-auftrag";
import { globalOfficeAuftragPfad } from "@shared/fiaon-global-wege";
import { neuesAngebotParameter, staatRegisterIntern } from "@shared/fiaon-global-bundesstaaten";
import { llcWahlPruefen, type BegleitUnterschriftVermerk } from "@shared/fiaon-global-angebot-begleit";
import {
  FOLGE_FASSUNG, FOLGE_FASSUNGEN, FOLGE_GUELTIG_TAGE, FOLGE_KNOPF, FOLGE_ANNAHME, FOLGE_BESTAETIGUNG, FOLGE_PORTAL,
  istFolgeFassung, folgeParameterAus, folgeParameterFehler, folgeAnspracheFehler, folgeBuerginAus, folgeBuerginFehler, folgePflichtFehlen,
  folgeSeite, folgeUebersicht, folgeAnnahmeTexte, folgeAnsprechpartner, folgeVertragTitel, folgeVertragUnterzeile, folgeRumpfHtml, folgeHashEingabe,
  folgeKundeAnrede, folgeKundeName, folgeTag, folgeEur, llcStamm, llcVollname,
  type FolgeDaten, type FolgeKunde, type FolgeParameter, type FolgeBuergin, type FolgeWahl, type FolgeAnnahmeVermerk, type FolgeKundenSicht,
} from "@shared/fiaon-global-angebot-folge";

// ── Kleine Helfer (wie beim Begleitvertrag) ───────────────────────────────────
function json<T>(v: unknown, leer: T): T {
  if (v && typeof v === "object" && !Buffer.isBuffer(v)) return v as T;
  try { const x = JSON.parse(String(v ?? "")); return (typeof x === "string" ? JSON.parse(x) : x) as T; } catch { return leer; }
}
const jsonb = (v: unknown) => sqlPool.json(v as any);
const isoTag = (v: unknown): string | null => {
  if (!v) return null;
  if (v instanceof Date) return berlinToday(v);
  const s = String(v); return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : null;
};
const ISO = /^\d{4}-\d{2}-\d{2}$/;
function escape(s: string): string { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
type Ergebnis<T = Record<string, unknown>> = ({ ok: true } & T) | { ok: false; status: number; error: string };
const nein = (error: string, status = 400) => ({ ok: false as const, status, error });
const CHEF_LINK = "/chef/s/global-auftraege?reiter=angebote";
const WER = "System (FIAON Global, Folgevertrag)";
export const FOLGE_QUELLE = "folgevertrag";
/** schalter als echtes Objekt — auch wenn die Zeile ihn als JSON-Text im jsonb trägt (E-238). */
const schalterSql = () => sqlPool.unsafe("(CASE WHEN jsonb_typeof(schalter) = 'string' THEN (schalter #>> '{}')::jsonb ELSE COALESCE(schalter, '{}'::jsonb) END)");

// ═══════════════════════════════════════════════════════════════════════════
// LESEN
// ═══════════════════════════════════════════════════════════════════════════
export function folgeDatenAus(z: AngebotZeile): FolgeDaten {
  return {
    ref: String(z.angebot_ref),
    fassung: String(z.status) === "offen" ? FOLGE_FASSUNG : String(z.fassung),
    kunde: json<FolgeKunde>(z.kunde, {} as FolgeKunde),
    parameter: folgeParameterAus(json<Partial<FolgeParameter>>(z.parameter, {})),
    buergin: folgeBuerginAus(json<Partial<FolgeBuergin>>(z.buergin, {})),
    gueltigBis: isoTag(z.gueltig_bis) ?? berlinToday(),
  };
}
export function folgeWahlAus(z: AngebotZeile): FolgeWahl | null {
  const s = json<Record<string, any>>(z.schalter, {});
  if (!s.llc || typeof s.llc !== "object") return null;
  return {
    llc: { wunsch: String(s.llc.wunsch ?? ""), alternative1: String(s.llc.alternative1 ?? ""), alternative2: String(s.llc.alternative2 ?? "") },
    sofortBeginn: s.sofortBeginn === true,
  };
}
/** Der Tag, an dem FIAON ohne ausdrückliches Verlangen beginnt (nach der Widerrufsfrist) — null bei sofortigem Beginn. */
function wartetBis(z: AngebotZeile, w: FolgeWahl | null): string | null {
  if (w?.sofortBeginn || !z.angenommen_am) return null;
  return globalWiderrufsfrist(new Date(z.angenommen_am)).startAb;
}
/** „Mein Auftrag“ im Portal: der Vertrag mit seinen Worten, ohne Teile, Frist und Garantie. Nur lesen. */
export async function folgeSichtZurAkte(z: AngebotZeile): Promise<Record<string, unknown>> {
  const d = folgeDatenAus(z);
  return {
    art: "folge", ref: d.ref, titel: FOLGE_PORTAL.titel, teile: [], summeCents: 0,
    garantieSatz: FOLGE_PORTAL.satz(d.parameter), jahresZeile: null, seiteHinweis: FOLGE_PORTAL.seiteHinweis, startgespraech: null,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSUMME, HTML, PDF
// ═══════════════════════════════════════════════════════════════════════════
export function folgeTextHash(d: FolgeDaten): string { return docHash(folgeHashEingabe(d, folgeRumpfHtml(d, null))); }
const BILDSCHIRM_CSS = `${GLOBAL_VERTRAG_CSS}${ANGEBOT_VERTRAG_CSS}`;
/** Für den Bildschirm: Titel, Unterzeile, Rumpf — exakt der Text, der ins PDF geht. */
export function folgeVorschauHtml(d: FolgeDaten): string {
  return `<style>${BILDSCHIRM_CSS}</style>
<div class="gv" lang="de"><h1 class="gv-titel">${escape(folgeVertragTitel())}</h1><p class="gv-unterzeile">${escape(folgeVertragUnterzeile(d))}</p></div>
${folgeRumpfHtml(d, null)}`;
}
const PDF_CSS = `
  body { font-weight: 400; color: #0f2044; }
  .wordmark { font-weight: 300; letter-spacing: .18em; color: #0f2044; font-size: 17pt; }
  header.doc { border-bottom: 1px solid #0f2044; }
  h1.doc-title { font-weight: 300; font-size: 15pt; line-height: 1.25; color: #0f2044; letter-spacing: -.01em; }
  .doc-subtitle { color: #64748b; text-align: left; }
  footer.doc { display: none; }
  ${BILDSCHIRM_CSS}
`;
const MARKENZEILE = "FIAON LTD · Company No. 17318250 · 128 City Road, London, EC1V 2NX, United Kingdom";
const RAND = { oben: "18mm", unten: "20mm", links: "16mm", rechts: "16mm" };
export async function folgeVertragPdf(d: FolgeDaten, annahme: FolgeAnnahmeVermerk | null): Promise<Buffer> {
  const titel = folgeVertragTitel();
  const html = wrapFiaonDocument({
    documentTitle: titel, subtitle: folgeVertragUnterzeile(d), bodyHtml: folgeRumpfHtml(d, annahme),
    watermark: annahme ? null : "Angebot — nicht angenommen", markenzeile: MARKENZEILE, zusatzCss: PDF_CSS,
  });
  return htmlZuPdfMitFusszeile({ html, titel, fusszeile: `FIAON LTD · Company No. 17318250 · Fassung ${d.fassung} · Angebot ${d.ref}${annahme ? "" : ` · Entwurf · Prüfsumme ${folgeTextHash(d).slice(0, 12)}`}`, rand: RAND, keinNotbehelf: !!annahme });
}
export async function folgePdfErzeugen(z: AngebotZeile, art: "vertrag" | "pruefbericht" | "anlage1"): Promise<{ status: number; pdf?: Buffer; dateiname?: string; error?: string }> {
  if (art !== "vertrag") return { status: 404, error: "Dieses Dokument gibt es zu diesem Angebot nicht." };
  const d = folgeDatenAus(z);
  if (String(z.status) === "angenommen") {
    const [r] = (await sqlPool`SELECT vertrag_pdf FROM fiaon_global_angebote WHERE id = ${z.id} LIMIT 1`) as any[];
    if (r?.vertrag_pdf) return { status: 200, pdf: Buffer.from(r.vertrag_pdf), dateiname: `FIAON_Global_Folgevertrag_${d.ref}.pdf` };
  }
  return { status: 200, pdf: await folgeVertragPdf(d, null), dateiname: `FIAON_Global_Folgevertrag_${d.ref}_Entwurf.pdf` };
}

// ═══════════════════════════════════════════════════════════════════════════
// ANLEGEN UND ÄNDERN (nur Skript / Leitung)
// ═══════════════════════════════════════════════════════════════════════════
/** Passt der Folgevertrag zum bisherigen Vertrag in der Datenbank? Nummer, Tag, Frist, Summe und Person — sonst kein Angebot. */
async function bisherPruefen(par: FolgeParameter, email: string): Promise<{ ok: true; personId: number | null } | { ok: false; error: string }> {
  const b = par.bisher;
  const alt = await angebotLesen({ ref: b.ref });
  if (!alt) return { ok: false, error: "Den bisherigen Vertrag gibt es nicht." };
  if (String(alt.status) !== "angenommen" || !istKapitalCFassung(alt.fassung)) return { ok: false, error: "Der bisherige Vertrag ist kein angenommenes Kapital-Angebot der Fassung C." };
  if (isoTag(alt.angenommen_am ? new Date(alt.angenommen_am) : null) !== b.vom) return { ok: false, error: "Der Tag des bisherigen Vertrags stimmt nicht mit der Annahme überein." };
  if (String(json<Record<string, any>>(alt.kunde, {}).email ?? "").trim().toLowerCase() !== email) return { ok: false, error: "Die E-Mail-Adresse gehört nicht zum bisherigen Vertrag." };
  if (isoTag((alt as any).frist_ende) !== b.garantieFristEnde) return { ok: false, error: "Das Fristende der Garantie stimmt nicht mit dem bisherigen Vertrag überein." };
  const [t] = (await sqlPool`SELECT COALESCE(SUM(betrag_cents), 0)::bigint AS summe FROM fiaon_global_angebot_teile WHERE angebot_id = ${alt.id} AND bezahlt_am IS NOT NULL AND entfallen_am IS NULL`) as any[];
  if (Number(t?.summe) !== b.gezahltCents) return { ok: false, error: `Die gezahlte Summe stimmt nicht mit den bezahlten Teilen überein (${folgeEur(Number(t?.summe) || 0)}).` };
  if (alt.auftrag_ref) {
    const [g] = (await sqlPool`SELECT gesellschaft FROM fiaon_global_auftraege WHERE ref = ${String(alt.auftrag_ref)} LIMIT 1`) as any[];
    const name = String(json<Record<string, any>>(g?.gesellschaft, {}).name ?? "");
    if (name && llcVollname(name) !== llcVollname(b.gesellschaft)) return { ok: false, error: "Der Name der bisherigen Gesellschaft stimmt nicht mit der Akte überein." };
  }
  return { ok: true, personId: alt.person_id != null ? Number(alt.person_id) : null };
}
export async function folgeAnlegen(ein: any, wer: string): Promise<Ergebnis<{ id: number; ref: string; link: string }>> {
  await ensureAngebotTabellen();
  const fassung = String(ein?.fassung || FOLGE_FASSUNG);
  if (!(FOLGE_FASSUNGEN as readonly string[]).includes(fassung)) return nein("Diese Fassung des Folgevertrags gibt es nicht.");
  const k = begleitKundePruefen(ein?.kunde);
  if (!k.ok) return nein(k.error);
  const parameter = folgeParameterAus(neuesAngebotParameter(ein?.parameter));
  const buergin = folgeBuerginAus(ein?.buergin);
  const pf = folgeParameterFehler(parameter) ?? folgeAnspracheFehler(parameter) ?? folgeBuerginFehler(buergin);
  if (pf) return nein(pf);
  const alt = await bisherPruefen(parameter, k.kunde.email);
  if (!alt.ok) return nein(alt.error, 409);
  const heute = berlinToday();
  const gueltigBis = ISO.test(String(ein?.gueltigBis ?? "")) ? String(ein.gueltigBis) : new Date(Date.parse(`${heute}T12:00:00Z`) + FOLGE_GUELTIG_TAGE * 864e5).toISOString().slice(0, 10);
  if (gueltigBis < heute) return nein("Das Datum „gültig bis“ liegt in der Vergangenheit.");
  const ref = `FIAON-IA-N${randomBytes(4).toString("hex").toUpperCase().slice(0, 6)}`;
  const [neu] = (await sqlPool`
    INSERT INTO fiaon_global_angebote (angebot_ref, person_id, fassung, kunde, parameter, buergin, pruefbericht, status, gueltig_bis, erstellt_von, verlauf)
    VALUES (${ref}, ${alt.personId}, ${fassung}, ${jsonb(k.kunde)}, ${jsonb(parameter)}, ${jsonb(buergin)},
            ${null}, 'offen', ${gueltigBis}::date, ${wer}, ${jsonb([{ am: new Date().toISOString(), wer, was: `Folgevertrag angelegt (bisheriger Vertrag ${parameter.bisher.ref})` }])})
    RETURNING id`) as any[];
  return { ok: true, id: Number(neu.id), ref, link: absoluteUrl(angebotKundenPfad(angebotTokenErzeugen(ref, gueltigBis))) };
}
/** Ändern, solange niemand unterschrieben hat: Kunde, Parameter, Bürgin, Gültigkeit (zweiter Lauf des Skripts). */
export async function folgeAendern(id: number, ein: any, wer: string): Promise<Ergebnis<{ fehlt: string[] }>> {
  const z = await angebotLesen({ id });
  if (!z) return nein("Dieses Angebot gibt es nicht.", 404);
  if (String(z.status) !== "offen") return nein(`Das Angebot ist ${String(z.status)} — ändern geht nur, solange es offen ist.`, 409);
  const alt = folgeDatenAus(z); const altHash = folgeTextHash(alt);
  const neu: FolgeDaten = { ...alt }; const geaendert: string[] = [];
  if (ein?.parameter) {
    const par = { ...folgeParameterAus({ ...alt.parameter, ...ein.parameter }), staatenFassung: alt.parameter.staatenFassung }; // E-465: nie nachträglich
    const f = folgeParameterFehler(par) ?? folgeAnspracheFehler(par); if (f) return nein(f);
    neu.parameter = par; geaendert.push("Parameter");
  }
  if (ein?.kunde) { const k = begleitKundePruefen(ein.kunde); if (!k.ok) return nein(k.error); neu.kunde = k.kunde; geaendert.push("Kunde"); }
  if (ein?.buergin) { const b = folgeBuerginAus(ein.buergin); const f = folgeBuerginFehler(b); if (f) return nein(f); neu.buergin = b; geaendert.push("Bürgin"); }
  if (ein?.gueltigBis !== undefined) { const g = String(ein.gueltigBis); if (!ISO.test(g) || g < berlinToday()) return nein("„Gültig bis“: ein Datum ab heute."); neu.gueltigBis = g; geaendert.push("Gültigkeit"); }
  if (!geaendert.length) return nein("Es wurde nichts geändert. Beim Folgevertrag ändert das Skript Kunde, Parameter, Bürgin und Gültigkeit.");
  const passt = await bisherPruefen(neu.parameter, neu.kunde.email);
  if (!passt.ok) return nein(passt.error, 409);
  await sqlPool`
    UPDATE fiaon_global_angebote SET kunde = ${jsonb(neu.kunde)}, parameter = ${jsonb(neu.parameter)}, buergin = ${jsonb(neu.buergin)}, gueltig_bis = ${neu.gueltigBis}::date, updated_at = NOW()
     WHERE id = ${id} AND status = 'offen'`;
  await verlaufAngebot(id, wer, `geändert: ${geaendert.join(", ")}`, { alterHash: altHash });
  return { ok: true, fehlt: folgePflichtFehlen(neu) };
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE KUNDENSEITE (offen) und die Antwort nach der Unterschrift
// ═══════════════════════════════════════════════════════════════════════════
export async function folgeKundenSicht(token: string, z: AngebotZeile, opts: { leitung?: boolean } = {}): Promise<{ status: number; body: Record<string, unknown> }> {
  const d = folgeDatenAus(z);
  const fehlt = folgePflichtFehlen(d);
  const k = d.kunde;
  const annahme = folgeAnnahmeTexte(d);
  // Der bisherige Vertrag zum Nachlesen: über DIESEN Link (folgeBisherPdf) — der Link des bisherigen Angebots ist nach dessen Gültigkeit zu.
  const alt = await angebotLesen({ ref: d.parameter.bisher.ref }).catch(() => null);
  const body: FolgeKundenSicht = {
    ok: true, status: "offen", art: "folge", ref: d.ref, fassung: d.fassung, gueltigBis: d.gueltigBis,
    kunde: { anrede: k.anrede, vorname: k.vorname, nachname: k.nachname, email: k.email },
    kundeAnrede: folgeKundeAnrede(k),
    namen: d.parameter.namen,
    seite: folgeSeite(d),
    ansprechpartner: folgeAnsprechpartner(d.parameter).map((p) => ({ ...p, portrait: `/portraits/${p.kuerzel}.jpg` })),
    uebersicht: folgeUebersicht(d),
    annahme,
    annahmeBereit: fehlt.length === 0 && !opts.leitung,
    gesperrtGrund: fehlt.length ? annahme.gesperrt : null,
    ...(opts.leitung ? { vorschauLeitung: true, fehlt } : {}),
    html: folgeVorschauHtml(d),
    textHash: folgeTextHash(d),
    vertragPdf: `/api/fiaon/global/angebot/${encodeURIComponent(token)}/vertrag.pdf`,
    bisherigerVertragPdf: alt && String(alt.status) === "angenommen" && alt.hat_vertrag ? `/api/fiaon/global/angebot/${encodeURIComponent(token)}/bisheriger-vertrag.pdf` : null,
  };
  return { status: 200, body: body as unknown as Record<string, unknown> };
}
/** Der unterschriebene bisherige Vertrag, nur über den gültigen Link des Folgevertrags (dieselbe Person: beim Anlegen über die E-Mail geprüft). */
export async function folgeBisherPdf(token: string): Promise<{ status: number; pdf?: Buffer; dateiname?: string; error?: string }> {
  const t = angebotTokenPruefen(token);
  if (!t) return { status: 403, error: "Dieser Link ist ungültig." };
  const z = t.urteil === "gueltig" ? await angebotLesen({ ref: t.ref }) : null;
  if (t.urteil !== "gueltig" || (z && angebotLinkAbgelaufen(z))) return { status: 410, error: "Dieser Link ist abgelaufen." };
  if (!z || !istFolgeFassung(z.fassung)) return { status: 404, error: "Dieses Dokument gibt es zu diesem Angebot nicht." };
  if (String(z.status) === "zurueckgezogen") return { status: 410, error: "Dieses Angebot gilt nicht mehr." };
  const bisher = folgeDatenAus(z).parameter.bisher.ref;
  const [r] = (await sqlPool`SELECT vertrag_pdf FROM fiaon_global_angebote WHERE angebot_ref = ${bisher} AND status = 'angenommen' LIMIT 1`) as any[];
  if (!r?.vertrag_pdf) return { status: 404, error: "Der bisherige Vertrag liegt hier nicht vor." };
  return { status: 200, pdf: Buffer.from(r.vertrag_pdf), dateiname: `FIAON_Bisheriger_Vertrag_${bisher}.pdf` };
}
export async function folgeAngenommenAntwort(z: AngebotZeile): Promise<Record<string, unknown>> {
  const d = folgeDatenAus(z); const w = folgeWahlAus(z);
  const ref = z.auftrag_ref ? String(z.auftrag_ref) : null;
  // Ist der Name im Register geprüft (Akte: geprueft true), zeigt die Seite DIESEN Namen — sonst den Wunsch aus der Unterschrift.
  const [akte] = ref ? ((await sqlPool`SELECT gesellschaft FROM fiaon_global_auftraege WHERE ref = ${ref} LIMIT 1`.catch(() => [])) as any[]) : [];
  const ges = json<Record<string, any>>(akte?.gesellschaft, {});
  const geprueft = ges.geprueft === true && typeof ges.name === "string" && ges.name.trim() ? llcVollname(ges.name) : null;
  const llc = geprueft || w?.llc.wunsch || "Ihre Gesellschaft";
  const ab = wartetBis(z, w);
  const token = angebotTokenErzeugen(d.ref, d.gueltigBis);
  return {
    art: "folge", startgespraech: null,
    ref: d.ref, auftragRef: ref, email: d.kunde.email, sofortBeginn: w?.sofortBeginn === true,
    angenommenAm: z.angenommen_am ? new Date(z.angenommen_am).toISOString() : null,
    betragCents: 0, zahlungsseite: null, meinAuftrag: ref ? globalMeinAuftragUrl(ref) : null, rechnungUrl: null,
    vertragUrl: `/api/fiaon/global/angebot/${encodeURIComponent(token)}/vertrag.pdf`,
    fertigTitel: FOLGE_ANNAHME.fertigTitel,
    fertigText: ab ? FOLGE_ANNAHME.fertigTextWartet(d.kunde.email, llc, folgeTag(ab)) : FOLGE_ANNAHME.fertigText(d.kunde.email, llc),
    teil1Bezahlt: true, fertigZahlung: FOLGE_ANNAHME.fertigZahlung, fertigFuss: FOLGE_ANNAHME.fertigFuss,
    llc,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE UNTERSCHRIFT (gerufen aus annehmen(): Token, Status, Leitung und Honigtopf sind dort geprüft)
// ═══════════════════════════════════════════════════════════════════════════
export async function folgeAnnehmen(z: AngebotZeile, body: any, kontext: AnnahmeKontext, helfer: { zuViel: (ip: string) => boolean }): Promise<{ status: number; body: Record<string, unknown> }> {
  const fehler = (status: number, error: string, extra: Record<string, unknown> = {}) => ({ status, body: { ok: false, error, ...extra } });
  const d = folgeDatenAus(z);
  if (folgePflichtFehlen(d).length) return fehler(409, folgeAnnahmeTexte(d).gesperrt, { code: "PFLICHTFELDER" });
  if (helfer.zuViel(kontext.ip)) return fehler(429, "Von Ihrem Anschluss kamen gerade mehrere Versuche. Bitte versuchen Sie es in einigen Minuten noch einmal.");
  const { istRoboterUnterschrift } = await import("./fiaon-vertrieb-zusage");
  if (istRoboterUnterschrift(kontext.ip, kontext.userAgent).roboter) {
    return fehler(403, "Diese Annahme können wir nicht entgegennehmen. Bitte öffnen Sie die Seite in Ihrem Browser und nehmen Sie dort an.");
  }
  const llc = llcWahlPruefen(body?.llc);
  if (!llc.ok) return fehler(400, llc.error, { code: "LLC", feld: llc.feld });
  if ([llc.wahl.wunsch, llc.wahl.alternative1, llc.wahl.alternative2].filter(Boolean).map(llcVollname).includes(llcVollname(d.parameter.bisher.gesellschaft))) {
    return fehler(400, "So heißt schon Ihre bisherige Gesellschaft. Bitte wählen Sie einen anderen Namen.", { code: "LLC", feld: "wunsch" });
  }
  // Das eigene Kästchen zu Ziffer 6: ohne „true“ kein Vertrag — geprüft HIER, nicht nur in der Oberfläche (E-646).
  if (body?.garantieEntfaellt !== true) return fehler(400, FOLGE_ANNAHME.fehltGarantie, { code: "GARANTIE", fehlt: ["garantieEntfaellt"] });
  if (body?.gelesen !== true) return fehler(400, FOLGE_ANNAHME.fehltGelesen, { code: "HAEKCHEN", fehlt: ["gelesen"] });
  const u = firmaUnterschriftPruefen(body?.unterschrift, { vertretung: { nachname: d.kunde.nachname } } as any);
  if (!u.ok) return fehler(400, u.error, { code: u.code });
  const hash = folgeTextHash(d);
  if (String(body?.textHash ?? "") !== hash) return fehler(409, FOLGE_ANNAHME.neuLaden, { code: "GEAENDERT" });

  const jetzt = new Date();
  const wahl: FolgeWahl = { llc: llc.wahl, sofortBeginn: body?.sofortBeginn === true };
  const unterschrift: BegleitUnterschriftVermerk = { ...u.vermerk, am: jetzt.toISOString(), ip: kontext.ip };
  let pdf: Buffer;
  try {
    pdf = await folgeVertragPdf(d, { am: jetzt, ip: kontext.ip, userAgent: kontext.userAgent, hash, wahl, unterschrift });
    if (!pdf || pdf.length < 1000) throw new Error("PDF leer");
  } catch (e) {
    console.error(`[FIAON-FOLGE] ${d.ref}: Vertrags-PDF:`, e);
    return fehler(500, "Ihr Vertrag konnte gerade nicht ausgefertigt werden — bitte versuchen Sie es in einer Minute noch einmal. Es wurde nichts gespeichert.");
  }
  const schalter = { ...wahl, gelesen: true, garantieEntfaellt: true, unterschrift };
  const [frei] = (await sqlPool`
    UPDATE fiaon_global_angebote
       SET status = 'angenommen', angenommen_am = ${jetzt}, ip = ${kontext.ip}, user_agent = ${String(kontext.userAgent || "").slice(0, 500)},
           text_hash = ${hash}, schalter = ${jsonb(schalter)}, vertrag_pdf = ${pdf}, fassung = ${d.fassung}, updated_at = NOW()
     WHERE id = ${z.id} AND status = 'offen' AND gueltig_bis >= ${berlinToday()}::date AND updated_at::text = ${String(z.updated_at_txt)}
     RETURNING id`) as any[];
  if (!frei) {
    const neu = await angebotLesen({ id: Number(z.id) });
    if (neu && String(neu.status) === "angenommen") return { status: 200, body: { ok: true, schon: true, ...(await folgeAngenommenAntwort(neu)) } };
    if (neu && String(neu.status) === "offen") return fehler(409, FOLGE_ANNAHME.neuLaden, { code: "GEAENDERT" });
    return fehler(409, "Das Angebot lässt sich gerade nicht annehmen. Bitte laden Sie die Seite neu.");
  }
  await verlaufAngebot(Number(z.id), folgeKundeName(d.kunde), `unterschrieben (${FOLGE_KNOPF}) — Prüfsumme ${hash.slice(0, 12)}…, LLC „${wahl.llc.wunsch}“${wahl.llc.alternative1 ? ` (Ausweich: ${[wahl.llc.alternative1, wahl.llc.alternative2].filter(Boolean).join(", ")})` : ""}, Kästchen „Geld-zurück-Garantie entfällt“ (Ziffer 6) gesondert angekreuzt, sofortiger Beginn ${wahl.sofortBeginn ? "ja" : "nein"}, Unterschrift ${unterschrift.art}`);
  void import("./fiaon-global-angebot-aufrufe").then((m) => m.aufrufeAnnahmeVermerken(Number(z.id)))
    .catch((e) => console.error(`[FIAON-FOLGE] ${d.ref}: Annahme in der Aufruf-Aufgabe:`, e));
  await folgeFertigstellen(Number(z.id)).catch((e) => console.error(`[FIAON-FOLGE] ${d.ref}: Fertigstellen:`, e));
  void folgeNacharbeit(Number(z.id)).catch((e) => console.error(`[FIAON-FOLGE] ${d.ref}: Nacharbeit abgebrochen:`, e));
  return { status: 200, body: { ok: true, ...(await folgeAngenommenAntwort((await angebotLesen({ id: Number(z.id) }))!)) } };
}

// ═══════════════════════════════════════════════════════════════════════════
// NACH DER UNTERSCHRIFT — jeder Schritt wiederholbar, nichts doppelt
// ═══════════════════════════════════════════════════════════════════════════
async function agentMitMail(email: string): Promise<number | null> {
  const [a] = (await sqlPool`
    SELECT id FROM fiaon_agents WHERE LOWER(COALESCE(email, '')) = ${email} AND COALESCE(active, TRUE) AND zugang_gesperrt_am IS NULL ORDER BY id LIMIT 1`.catch(() => [])) as any[];
  return a ? Number(a.id) : null;
}
/** Wer die bisherige Akte führt, führt auch die neue; ist die Person nicht mehr aktiv, Florentine, sonst die erste aktive Leitung. */
async function zustaendigFuer(altesAngebot: string): Promise<number | null> {
  const [a] = (await sqlPool`
    SELECT ag.id FROM fiaon_global_angebote x JOIN fiaon_global_auftraege g ON g.ref = x.auftrag_ref JOIN fiaon_agents ag ON ag.id = g.zustaendig_agent_id
     WHERE x.angebot_ref = ${altesAngebot} AND COALESCE(ag.active, TRUE) AND ag.zugang_gesperrt_am IS NULL LIMIT 1`.catch(() => [])) as any[];
  if (a) return Number(a.id);
  const flo = await agentMitMail("florentine@fiaon.com");
  if (flo) return flo;
  const [l] = (await sqlPool`SELECT id FROM fiaon_agents WHERE rolle = 'vertriebsleiter' AND COALESCE(active, TRUE) AND zugang_gesperrt_am IS NULL ORDER BY id LIMIT 1`.catch(() => [])) as any[];
  return l ? Number(l.id) : null;
}
/** Die Aufgaben der alten Garantiefrist (kapitalFristAufgabe) — nur diese drei Schlüssel, nichts sonst an der bisherigen Akte. */
const FRIST_SCHRITTE = ["kapital-frist-14", "kapital-frist-3", "kapital-fristende"] as const;
/**
 * Der Vermerk am bisherigen Angebot: Die Garantie ist durch diesen Vertrag aufgehoben. Erst nach der Unterschrift, genau einmal;
 * danach läuft dort keine Fristaufgabe und kein Erstattungs-Hinweis mehr (kapitalFristLauf, Portal und Büro lesen den Vermerk).
 */
export async function folgeGarantieAufheben(z: AngebotZeile): Promise<{ neu: boolean }> {
  if (String(z.status) !== "angenommen" || !istFolgeFassung(z.fassung)) return { neu: false };
  if (json<Record<string, any>>(z.schalter, {}).garantieEntfaellt !== true) return { neu: false };
  const d = folgeDatenAus(z); const name = folgeKundeName(d.kunde);
  const vermerk = { garantieAufgehoben: { am: berlinToday(new Date(z.angenommen_am)), durch: d.ref } };
  const [alt] = (await sqlPool`
    UPDATE fiaon_global_angebote SET schalter = ${schalterSql()} || ${jsonb(vermerk)}, updated_at = NOW()
     WHERE angebot_ref = ${d.parameter.bisher.ref} AND status = 'angenommen' AND NOT (${schalterSql()} ? 'garantieAufgehoben')
     RETURNING id, auftrag_ref`) as any[];
  const [stand] = alt ? [alt] : ((await sqlPool`SELECT id, auftrag_ref FROM fiaon_global_angebote WHERE angebot_ref = ${d.parameter.bisher.ref} LIMIT 1`) as any[]);
  const altRef = stand?.auftrag_ref ? String(stand.auftrag_ref) : null;
  if (alt) {
    await verlaufAngebot(Number(alt.id), name, `Geld-zurück-Garantie aufgehoben durch den Folgevertrag ${d.ref} vom ${folgeTag(vermerk.garantieAufgehoben.am)} (dort Ziffer 6, gesondert angekreuzt). Konto, Karten und Finanzierung laufen über die neue Gesellschaft; ${d.parameter.bisher.gesellschaft} bleibt bestehen.`);
    if (altRef) {
      const { verlaufSchreiben } = await import("./fiaon-global-bereich");
      await verlaufSchreiben(altRef, { art: "intern", sichtbar: false, text: `Folgevertrag ${d.ref} unterschrieben: ${d.parameter.bisher.gesellschaft} bleibt bestehen und aktiv; Konto, Karten und Finanzierung laufen über die neue Gesellschaft. Die Geld-zurück-Garantie dieses Auftrags ist aufgehoben. Die Leistungen des ersten Jahres (Registered Agent, Adresse, Kalender, erste Meldungen) laufen weiter.` });
      await globalVerlauf(altRef, `FIAON Global: Garantie aufgehoben durch den Folgevertrag ${d.ref} — keine Garantie-Aufgabe, keine Erstattung aus der Garantie.`).catch(() => {});
    }
  }
  if (altRef) {
    const ergebnis = `Erledigt durch den Folgevertrag ${d.ref}: Die Garantie ist dort aufgehoben (Ziffer 6), eine Erstattung daraus entfällt.`;
    await sqlPool`
      UPDATE fiaon_betreiber_todos SET status = 'erledigt', erledigt_am = COALESCE(erledigt_am, NOW()), ergebnis = COALESCE(ergebnis, ${ergebnis}), updated_at = NOW()
       WHERE schluessel = ANY(${FRIST_SCHRITTE.map((s) => `global:${altRef}:${s}`)}) AND status <> 'erledigt'`
      .catch((e) => console.error(`[FIAON-FOLGE] ${d.ref}: Aufgaben der alten Garantiefrist:`, e));
  }
  return { neu: !!alt };
}

/** Akte für die neue Gesellschaft (ohne Bestellung, ohne Rechnung) und der Vermerk am bisherigen Angebot. */
export async function folgeFertigstellen(id: number): Promise<{ ok: boolean; grund?: string }> {
  const z = await angebotLesen({ id });
  if (!z || String(z.status) !== "angenommen" || !istFolgeFassung(z.fassung)) return { ok: false, grund: "Der Folgevertrag ist nicht unterschrieben." };
  try {
    const d = folgeDatenAus(z); const w = folgeWahlAus(z); const k = d.kunde;
    // Der Vermerk zuerst und unabhängig von der Akte: Ab der Unterschrift gilt Ziffer 6 — auch wenn die Akte hängt.
    await folgeGarantieAufheben(z);
    if (!z.auftrag_ref) {
      if (!w?.llc.wunsch) throw new Error("Im Angebot fehlt der gewählte Name.");
      const agentId = await zustaendigFuer(d.parameter.bisher.ref);
      if (!agentId) throw new Error("Es gibt keine aktive zuständige Person für die neue Akte.");
      const [r] = (await sqlPool`SELECT vertrag_pdf FROM fiaon_global_angebote WHERE id = ${id} LIMIT 1`) as any[];
      if (!r?.vertrag_pdf) throw new Error("Das Vertrags-PDF fehlt am Angebot.");
      const ab = wartetBis(z, w);
      const { globalPrivatMandatAnlegen } = await import("./fiaon-global-privatmandat");
      const erg = await globalPrivatMandatAnlegen({
        sprache: "de", grund: `Folgevertrag ${d.ref}: neue Gesellschaft auf Kosten von FIAON (bisheriger Vertrag ${d.parameter.bisher.ref})`,
        ansprechpartner: {
          anrede: k.anrede, vorname: k.vorname, nachname: k.nachname, email: k.email, telefon: k.telefon,
          anschrift: { strasse: k.strasse, plz: k.plz, ort: k.ort, land: k.land },
        },
        gesellschaft: { wunschname: llcStamm(w.llc.wunsch), bundesstaat: d.parameter.bundesstaat, form: "LLC" },
      }, { id: agentId }, {
        angebotId: id, fassung: d.fassung, unterschriebenAm: new Date(z.angenommen_am), pdf: Buffer.from(r.vertrag_pdf), hash: z.text_hash ? String(z.text_hash) : null,
        ip: z.ip ? String(z.ip) : null, userAgent: (z as any).user_agent ? String((z as any).user_agent) : null, personId: z.person_id != null ? Number(z.person_id) : null, quelle: FOLGE_QUELLE,
        bestaetigungen: { folgevertrag: true, angebotRef: d.ref, bisherigerVertrag: d.parameter.bisher.ref, sofortBeginn: w.sofortBeginn, garantieEntfaellt: true, gelesen: true, namen: w.llc },
        paketName: FOLGE_PORTAL.name.de,
        begruessung: ab ? FOLGE_PORTAL.begruessungWartet(folgeTag(ab)) : FOLGE_PORTAL.begruessung,
        vermerk: `Akte zum Folgevertrag ${d.ref} (E-646), bisheriger Vertrag ${d.parameter.bisher.ref}`,
        start: w.sofortBeginn,
      });
      if (!erg.ok) throw new Error(`Akte: ${erg.error}`);
      if (!erg.schon) await verlaufAngebot(id, WER, `Akte ${erg.ref} für die neue Gesellschaft angelegt — keine Bestellung, keine Rechnung`);
    }
    await sqlPool`UPDATE fiaon_global_angebote SET nacharbeit_fehler = NULL, updated_at = NOW() WHERE id = ${id} AND nacharbeit_fehler IS NOT NULL`;
    return { ok: true };
  } catch (e) {
    const grund = e instanceof Error ? e.message : String(e);
    console.error(`[FIAON-FOLGE] ${z.angebot_ref}: Fertigstellen:`, e);
    await sqlPool`UPDATE fiaon_global_angebote SET nacharbeit_fehler = ${grund.slice(0, 500)}, updated_at = NOW() WHERE id = ${id}`.catch(() => {});
    return { ok: false, grund };
  }
}

/** Die Vertragsbestätigung an den Kunden (§ 312f BGB) — genau einmal, nachholbar; ein Empfänger, der Vertrag als PDF. */
export async function folgeVertragsbestaetigung(id: number, ausgeloestVon = WER): Promise<{ ok: boolean; grund: string | null; schon?: true }> {
  const z = await angebotLesen({ id });
  if (!z || String(z.status) !== "angenommen" || !istFolgeFassung(z.fassung)) return { ok: false, grund: "Der Folgevertrag ist nicht unterschrieben." };
  const ref = z.auftrag_ref ? String(z.auftrag_ref) : null;
  if (!ref) return { ok: false, grund: "Die Akte fehlt noch (Nachholen)." };
  const [frei] = (await sqlPool`
    UPDATE fiaon_global_auftraege SET auftrag_mail_am = NOW(), auftrag_mail_fehler = NULL, updated_at = NOW()
     WHERE ref = ${ref} AND auftrag_mail_am IS NULL RETURNING ref`) as any[];
  if (!frei) {
    const [a] = (await sqlPool`SELECT auftrag_mail_am FROM fiaon_global_auftraege WHERE ref = ${ref} LIMIT 1`) as any[];
    return a?.auftrag_mail_am ? { ok: true, grund: null, schon: true } : { ok: false, grund: "Die Akte fehlt noch (Nachholen)." };
  }
  const d = folgeDatenAus(z); const w = folgeWahlAus(z); const k = d.kunde; const T = FOLGE_BESTAETIGUNG;
  let erg: { ok: boolean; grund: string | null; messageId: string | null };
  try {
    const vertrag = await globalVertragPdfLesen(ref);
    if (!vertrag) throw new Error("der unterschriebene Vertrag liegt nicht als PDF in der Akte");
    const ab = wartetBis(z, w);
    const llc = w?.llc.wunsch || "Ihre Gesellschaft";
    const absaetze = T.absaetze({ anrede: folgeKundeAnrede(k), angenommen: folgeTag(berlinToday(new Date(z.angenommen_am))), llc, wartetBis: ab ? folgeTag(ab) : null });
    const daten = T.daten({ ref: d.ref, llc });
    // Pflicht-Mail (§ 312f BGB), eben vom Kunden ausgelöst: eine Brevo-Sperre der Adresse wird vorher aufgehoben (wie Fassung C).
    if (process.env.BREVO_API_KEY) {
      const { brevoSperreAufhebenBefund } = await import("./fiaon-brevo");
      const sperre = await brevoSperreAufhebenBefund(k.email).catch(() => null);
      if (sperre?.ergebnis === "aufgehoben" && sperre.status !== 404) await verlaufAngebot(id, ausgeloestVon, "Brevo-Sperre der Kundenadresse vor der Vertragsbestätigung aufgehoben (§ 312f BGB).").catch(() => {});
    }
    const betreff = T.betreff(d.ref);
    const { freitextSenden } = await import("../mail/motor");
    const r = await freitextSenden({
      an: k.email, betreff, absender: "welcome",
      text: [...absaetze, daten.map((x) => `${x.label}: ${x.wert}`).join("\n"), T.fussnote].join("\n\n"),
      anhaenge: [{ name: `FIAON_Global_Folgevertrag_${d.ref}.pdf`, inhalt: vertrag }],
      baustein: {
        betreff, preheader: T.preheader, titel: T.titel, persoenlich: true, bereich: "business", kopfSatz: "FIAON Global", rechtsSatz: GLOBAL_ROLLEN.de.fiaon,
        absaetze: absaetze.map(escape), daten: daten.map((x) => ({ label: escape(x.label), wert: escape(x.wert) })),
        knopf: { text: T.knopf, url: globalMeinAuftragUrl(ref) }, fussnote: escape(T.fussnote),
      },
    });
    erg = { ok: r.ok, grund: r.ok ? null : (r.grund ?? "unbekannt"), messageId: r.messageId ?? null };
  } catch (e) { erg = { ok: false, grund: e instanceof Error ? e.message : String(e), messageId: null }; }
  if (erg.ok) {
    await globalVerlauf(ref, `FIAON Global: Vertragsbestätigung (§ 312f BGB) an ${k.email} — Folgevertrag mit Annahmevermerk und Widerrufsbelehrung als PDF.`).catch(() => {});
    await verlaufAngebot(id, ausgeloestVon, `Vertragsbestätigung an ${k.email} (Vertrag als PDF)`).catch(() => {});
  } else {
    await sqlPool`UPDATE fiaon_global_auftraege SET auftrag_mail_am = NULL, auftrag_mail_fehler = ${String(erg.grund).slice(0, 500)}, updated_at = NOW() WHERE ref = ${ref}`.catch(() => {});
    await globalVerlauf(ref, `FIAON Global: Die Vertragsbestätigung ging NICHT raus (${erg.grund}). Bitte den Vertrag von Hand schicken, bevor wir beginnen.`).catch(() => {});
  }
  try {
    const { mailProtokoll } = await import("./fiaon-mail-log");
    await mailProtokoll({
      event: "global_folge_vertrag", personId: z.person_id != null ? Number(z.person_id) : null, empfaenger: k.email || null,
      status: erg.ok ? "versandt" : "fehlgeschlagen", grund: erg.grund, payload: { angebot: d.ref, auftrag: ref, anhaenge: ["Vertrag (PDF)"] }, ausgeloestVon, brevoMessageId: erg.messageId,
    });
  } catch (e) { console.error(`[FIAON-FOLGE] ${d.ref}: Mailprotokoll:`, e); }
  return { ok: erg.ok, grund: erg.grund };
}

/** Bestätigung an den Kunden, Aufgabe an Justin, INFO an Florentine (beide über ihren Schlüssel genau einmal), Mail an js@ (Marke). */
export async function folgeNacharbeit(id: number): Promise<void> {
  let z = await angebotLesen({ id });
  if (!z || String(z.status) !== "angenommen" || !istFolgeFassung(z.fassung)) return;
  if (!z.auftrag_ref || z.nacharbeit_fehler) { await folgeFertigstellen(id).catch(() => null); z = (await angebotLesen({ id })) ?? z; }
  const best = await folgeVertragsbestaetigung(id).catch((e) => ({ ok: false, grund: e instanceof Error ? e.message : String(e) } as { ok: boolean; grund: string | null; schon?: true }));
  const d = folgeDatenAus(z); const w = folgeWahlAus(z); const b = d.parameter.bisher;
  const name = folgeKundeName(d.kunde); const ref = z.auftrag_ref ? String(z.auftrag_ref) : null;
  const personId = z.person_id != null ? Number(z.person_id) : null;
  const ab = wartetBis(z, w);
  const namen = w ? [w.llc.wunsch, w.llc.alternative1, w.llc.alternative2].filter(Boolean) : [];
  const frist = globalWiderrufsfrist(new Date(z.angenommen_am)).fristEnde;
  const link = ref ? globalOfficeAuftragPfad(ref) : CHEF_LINK;
  const zeilen = [
    `GESELLSCHAFT: ${namen[0] ?? "—"}${namen.length > 1 ? ` · Ausweichnamen: ${namen.slice(1).join(" · ")}` : ""} — vor der Anmeldung ${staatRegisterIntern(d.parameter.bundesstaat)} prüfen.`,
    ab ? `BEGINN: erst am ${folgeTag(ab)} (kein früherer Beginn verlangt) — bis dahin nur vorbereiten, dann in der Akte Etappe 1 setzen.` : "BEGINN: sofort (ausdrücklich verlangt) — Anmeldung binnen fünf Werktagen.",
    "KOSTEN: Gründung, Fast-Track und Erfolgshonorar trägt FIAON. Es gibt keine Rechnung.",
    `BISHERIGE GESELLSCHAFT: ${b.gesellschaft} bleibt bestehen; die Leistungen des ersten Jahres laufen weiter. Konto, Karten und Finanzierung nur noch über die neue Gesellschaft.`,
    `GARANTIE: durch Ziffer 6 aufgehoben (gesondert angekreuzt) — am Angebot ${b.ref} vermerkt.`,
    `WIDERRUF: möglich bis ${folgeTag(frist)}. Kommt einer, gilt der bisherige Vertrag samt Geld-zurück-Garantie wieder; der Vermerk am Angebot ${b.ref} muss dann zurückgenommen werden.`,
    best.ok ? `BESTÄTIGUNG: Vertrag als PDF an ${d.kunde.email} gesendet.` : `BESTÄTIGUNG: ging NICHT raus (${best.grund ?? "unbekannt"}) — bitte den Vertrag von Hand schicken: ${CHEF_LINK}`,
    ref ? `AKTE: ${ref}` : `AKTE: fehlt noch (${String(z.nacharbeit_fehler ?? "wird nachgeholt")}).`,
  ];
  const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
  await auftragFuerKunden({
    personId, ref, titel: `Folgevertrag unterschrieben: ${name} — LLC „${namen[0] ?? "?"}“ gründen`,
    text: [`${name} hat den Folgevertrag ${d.ref} unterschrieben (${new Date(z.angenommen_am).toLocaleString("de-DE", { timeZone: "Europe/Berlin" })}).`, ...zeilen].join("\n"),
    anBetreiber: true, dringend: !ab, faelligAm: ab, schluessel: `global:${d.ref}:folge-justin`, bereich: "konten", quelle: "global", autorName: "FIAON Global", link,
    anlageText: `Folgevertrag ${d.ref} unterschrieben.`,
  }).catch((e) => console.error(`[FIAON-FOLGE] ${d.ref}: Aufgabe an Justin:`, e));
  const flo = await agentMitMail("florentine@fiaon.com");
  if (flo) {
    await auftragFuerKunden({
      personId, ref, titel: `INFO: ${name} — Folgevertrag unterschrieben, neue Gesellschaft „${namen[0] ?? "?"}“`,
      text: [`Zur Kenntnis, es ist nichts zu tun. ${name} hat den Folgevertrag ${d.ref} unterschrieben.`, ...zeilen.slice(0, 5)].join("\n"),
      agentId: flo, vorrang: true, schluessel: `global:${d.ref}:folge-info`, bereich: "konten", quelle: "global", autorName: "FIAON Global", link,
      anlageText: `Folgevertrag ${d.ref} unterschrieben.`,
    }).catch((e) => console.error(`[FIAON-FOLGE] ${d.ref}: INFO an Florentine:`, e));
  }
  const [marke] = (await sqlPool`
    UPDATE fiaon_global_angebote SET bestaetigung_mail_am = NOW(), updated_at = NOW()
     WHERE id = ${id} AND bestaetigung_mail_am IS NULL RETURNING id`) as any[];
  if (!marke) return;
  await import("./fiaon-global-angebot-aufrufe")
    .then((A) => A.annahmeMelden({ ref: d.ref, name, art: "Folgevertrag", betrag: "keine Zahlung (die Gründung trägt FIAON)", zeilen }))
    .then((s) => console.log(`[FIAON-FOLGE] ${d.ref}: Unterschrift — ${s}`))
    .catch((e) => console.error(`[FIAON-FOLGE] ${d.ref}: Mail an Justin:`, e));
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE LISTE DER LEITUNG (Reiter „Individualangebote“)
// ═══════════════════════════════════════════════════════════════════════════
export function folgeListenEintrag(z: AngebotZeile, ext: { heute: string; aufrufe: unknown }): Record<string, unknown> {
  const d = folgeDatenAus(z);
  const status = angebotStatusAus(z, ext.heute);
  const fehlt = folgePflichtFehlen(d);
  const w = folgeWahlAus(z); const ref = z.auftrag_ref ? String(z.auftrag_ref) : null;
  return {
    art: "folge",
    id: Number(z.id), ref: d.ref, status, fassung: d.fassung, personId: z.person_id ?? null,
    kunde: d.kunde, kundeName: folgeKundeName(d.kunde), parameter: d.parameter, gesamtCents: 0,
    fehlt, annahmeBereit: fehlt.length === 0 && status === "offen", versandSperre: null,
    gueltigBis: d.gueltigBis, erstelltAm: new Date(z.created_at).toISOString(), erstelltVon: z.erstellt_von ?? null,
    link: status === "offen" || status === "angenommen" ? absoluteUrl(angebotKundenPfad(angebotTokenErzeugen(d.ref, d.gueltigBis))) : null,
    vertragUrl: `/api/fiaon/admin/global/angebote/${z.id}/vertrag.pdf`,
    pruefberichtUrl: null, anlage1Url: null, pruefbericht: null, buergin: d.buergin,
    angenommenAm: z.angenommen_am ? new Date(z.angenommen_am).toISOString() : null, ip: z.ip ?? null, textHash: z.text_hash ?? null,
    schalter: w ? { sofortBeginn: w.sofortBeginn } : null,
    folge: {
      llc: w?.llc ?? null, vorschlaege: d.parameter.namen,
      zeile: `Neue LLC in ${d.parameter.bundesstaat} · Kosten trägt FIAON · ${d.parameter.bisher.gesellschaft} bleibt bestehen · Garantie aus ${d.parameter.bisher.ref} entfällt mit der Unterschrift`,
    },
    auftragRef: ref, officeLink: ref ? globalOfficeAuftragPfad(ref) : null, teile: [],
    knoepfe: { meilenstein: "Folgevertrag: keine Teile", erstattung: "Folgevertrag: keine Erstattung", garantie: "Folgevertrag: keine Garantie", hemmung: "Folgevertrag: keine Frist", aendern: String(z.status) === "offen" ? "Folgevertrag: Ändern per Skript (scripts/angebot-folge-anlegen.ts, zweiter Lauf trägt nach)" : "Nur solange das Angebot offen ist." },
    verlauf: verlaufFuerChef(json<any[]>(z.verlauf, [])),
    aufrufe: ext.aufrufe ?? null,
    startgespraech: null,
    zurueckgezogenAm: z.zurueckgezogen_am ? new Date(z.zurueckgezogen_am).toISOString() : null, zurueckgezogenGrund: z.zurueckgezogen_grund ?? null,
    bestaetigungMailAm: z.bestaetigung_mail_am ? new Date(z.bestaetigung_mail_am).toISOString() : null,
    nacharbeitFehler: z.nacharbeit_fehler ?? null,
  };
}
