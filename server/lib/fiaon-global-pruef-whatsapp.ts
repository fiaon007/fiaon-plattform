// ═══════════════════════════════════════════════════════════════════════════
// E-681 (31.12.2026) — WAS DER KUNDE PER WHATSAPP GESCHICKT HAT, FÜR DIE EINSCHÄTZUNG VOR DER ANNAHME (Server)
//
// Liest den Verlauf aus fiaon_whatsapp, die Bildunterschriften aus fiaon_wa_medien und den Text der letzten PDFs (bei Meta abgeholt über
// medienLaden, nichts wird gespeichert). Schwärzen, Aussortieren und Kürzen: shared/fiaon-global-pruef-whatsapp.ts.
// NUR LESEND. Wirft nie: Scheitert das Lesen, steht das in Justins Mail, und die Einschätzung läuft ohne WhatsApp weiter.
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { nummerE164 } from "@shared/fiaon-angaben-aendern";
import {
  WA_GRENZEN, WA_LEER, materialSchwaerzen, pdfKuerzen, sperreNachText, waAufbereiten, type WaAuslassung, type WaMaterial, type WaPdfKandidat, type WaRohZeile,
} from "@shared/fiaon-global-pruef-whatsapp";

type Lauf = typeof sqlPool;
/** So lange darf das Abholen und Lesen aller PDFs zusammen dauern — Justins Mail wartet nicht länger. */
export const WA_LESEN_MS = 25_000;

export interface WaKunde { telefon?: string | null; land?: string | null; /** per SMS bestätigte Nummer aus der Prüfung */ handy?: string | null }

/** Die Nummern des Kunden in der Schreibweise von fiaon_whatsapp (Ziffern mit Landesvorwahl, ohne „+“). Rein. */
export function waNummern(k: WaKunde): string[] {
  const land = (["DE", "AT", "CH"] as const).find((l) => l === String(k.land ?? "").toUpperCase()) ?? null;
  return Array.from(new Set([nummerE164(k.handy, land), nummerE164(k.telefon, land)].filter((x): x is string => !!x).map((x) => x.replace(/\D/g, ""))));
}

type PdfErgebnis = { text: string; gekuerzt: boolean } | { grund: WaAuslassung };
/** Ein PDF abholen, prüfen, schwärzen, kürzen. */
async function pdfLesen(k: WaPdfKandidat): Promise<PdfErgebnis> {
  const { medienLaden } = await import("./fiaon-wa-medien");
  const d = await medienLaden(k.mediaId);
  if (!d.ok) return { grund: "nicht_abrufbar" };
  if (d.daten.length > WA_GRENZEN.pdfBytes || d.daten.subarray(0, 1024).indexOf("%PDF") < 0) return { grund: "unlesbar" };
  const { pdfTextJeSeite, pdfTextBrauchbar } = await import("./fiaon-pdf-lesen");
  const seiten = await pdfTextJeSeite(d.daten, WA_GRENZEN.pdfSeiten + 1);
  const mehr = seiten.length > WA_GRENZEN.pdfSeiten;
  const roh = seiten.slice(0, WA_GRENZEN.pdfSeiten).join("\n\n");
  // Erst aussortieren (am ungekürzten Text), dann schwärzen, dann kürzen.
  const sperre = sperreNachText(roh);
  if (sperre) return { grund: sperre };
  if (!pdfTextBrauchbar(roh)) return { grund: "unlesbar" };
  const kurz = pdfKuerzen(materialSchwaerzen(roh));
  return { text: kurz.text, gekuerzt: kurz.gekuerzt || mehr };
}

/** Der WhatsApp-Verlauf des Kunden als Material für die Einschätzung. Nur lesend, wirft nie. */
export async function whatsappLesen(k: WaKunde, lauf: Lauf = sqlPool, fristMs = WA_LESEN_MS): Promise<WaMaterial> {
  const nummern = waNummern(k);
  if (!nummern.length) return WA_LEER;
  try {
    const zeilen = (await lauf`
      SELECT w.created_at, w.richtung, w.typ, w.text, w.vorlage, m.art, m.titel, m.name, m.mime, m.media_id
        FROM fiaon_whatsapp w LEFT JOIN fiaon_wa_medien m ON m.zeile_id = w.id
       WHERE w.nummer = ANY(${nummern}::text[]) AND w.status <> 'fehler' AND w.created_at > NOW() - ${`${WA_GRENZEN.tage} days`}::interval
       ORDER BY w.id DESC LIMIT ${WA_GRENZEN.zeilen}`) as any[];
    const { material, kandidaten } = waAufbereiten(zeilen.map((z): WaRohZeile => ({
      am: new Date(z.created_at).toISOString(), richtung: String(z.richtung), typ: z.typ, text: z.text, vorlage: z.vorlage,
      art: z.art, titel: z.titel, name: z.name, mime: z.mime, mediaId: z.media_id,
    })));
    if (zeilen.length >= WA_GRENZEN.zeilen) material.chatGekuerzt = true;
    const ende = Date.now() + fristMs;
    for (const p of kandidaten) {
      const rest = ende - Date.now();
      let uhr: NodeJS.Timeout | undefined;
      const r: PdfErgebnis = rest <= 0 ? { grund: "nicht_abrufbar" } : await Promise.race([
        pdfLesen(p).catch((x): PdfErgebnis => { console.warn("[PRUEF-WHATSAPP] PDF:", String(x).slice(0, 160)); return { grund: "unlesbar" }; }),
        new Promise<PdfErgebnis>((ok) => { uhr = setTimeout(() => ok({ grund: "nicht_abrufbar" }), rest); }),
      ]);
      clearTimeout(uhr);
      if ("grund" in r) material.ausgelassen.push({ name: p.name, grund: r.grund });
      else material.pdfs.push({ name: p.name, am: p.am, ...r });
    }
    return material;
  } catch (x) {
    console.error("[PRUEF-WHATSAPP] Lesen:", String(x).slice(0, 160));
    return { ...WA_LEER, fehler: true };
  }
}
