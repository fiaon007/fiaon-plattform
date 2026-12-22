// ═══════════════════════════════════════════════════════════════════════════
// DIE ZENTRALE — Endpunkte für das Postfach (02.09.2026, E-094)
//
// JUSTIN: „die Ansicht VIEL cleaner, weg mit dem 3D-Video […] ich will auch
// immer sehen was der Kunde geschrieben hat — es muss aussehen wie ein E-Mail
// Postfach was eben voll automatisch von unseren Mitarbeitern betreut wird.
// […] Immer als Entwurf speichern, dass ich kurz drüber schauen kann und dann
// markieren kann, oder alle direkt versende."
//
// Eigene Router-Datei, damit die Oberfläche und die Verarbeitungslogik nicht
// dieselbe Datei anfassen.
// ═══════════════════════════════════════════════════════════════════════════

import { Router, type Request, type Response } from "express";
import { sqlPool } from "../lib/db-pool";
import { kreisAus, kreisPersonSql } from "../lib/fiaon-kreis-filter";
import { kiPausiert } from "../lib/fiaon-ki-pause";
import { akteLesen, kundenlageBerechnen } from "../lib/fiaon-postmeister-dossier";
import { postmeisterSchema, kostenHeute } from "../lib/fiaon-postmeister-schema";
import { wandPruefen, kuendigungSendeUrteil } from "@shared/fiaon-wortverbote";
import { postfachProbe } from "../lib/fiaon-gmail";
import { postfachAdressen } from "./fiaon-postmeister";
import { wirdBedient, postfachGruss as postfachGrussVorgabe } from "../lib/fiaon-postmeister-postfaecher";

// Erreichbarkeit der Postfächer — alle zehn Minuten frisch, sonst aus dem Merkzettel.
// 04.09.2026: info@fiaon.com war bei Google kein Nutzer (invalid_grant) und
// scheiterte seit dem Start bei jedem Lauf, ohne dass es jemand im Postfach sah.
let probeMerk: { bis: number; werte: { adresse: string; ok: boolean; fehler: string | null; hinweis: string | null }[] } | null = null;
async function postfaecherProbe() {
  if (probeMerk && probeMerk.bis > Date.now()) return probeMerk.werte;
  const werte = await Promise.all(postfachAdressen().map(async (adresse) => {
    const p = await postfachProbe(adresse);
    const f = p.ok ? null : String(p.fehler || "");
    const hinweis = !f ? null
      : /invalid_grant|Invalid email or User ID/i.test(f) ? "Google kennt dieses Postfach nicht als Nutzer. Entweder als Alias auf welcome@fiaon.com legen und hier austragen, oder als eigenen Nutzer anlegen."
      : /unauthorized_client/i.test(f) ? "Das Dienstkonto darf dieses Postfach nicht öffnen (Domain-weite Delegation prüfen)."
      : "Postfach antwortet nicht — Mara sieht dort keine Mails.";
    return { adresse, ok: p.ok, fehler: f ? f.slice(0, 160) : null, hinweis };
  }));
  probeMerk = { bis: Date.now() + 10 * 60_000, werte };
  return werte;
}

const router = Router();

const jsonOderLeer = (w: unknown, ersatz: any) => {
  if (w == null) return ersatz;
  if (typeof w === "object") return w;
  try { return JSON.parse(String(w)); } catch { return ersatz; }
};

// ── HANDLUNGEN LESEN, AUCH WENN SIE ALS TEXT IM JSONB LIEGEN (05.09.2026) ──
// Der Lauf schrieb `handlungen: JSON.stringify(...)` in eine jsonb-Spalte —
// die Spalte enthielt dann einen JSON-TEXT statt einer Liste. handlungMerken
// hängte seine Einträge mit `||` daran: heraus kam eine Liste, deren erstes
// Element ein Text mit Maras Werkzeugen war. `filter(h => h.ok)` sah Maras
// Werkzeuge nie, die Wand hielt „Kündigung ist vorgemerkt" für ungedeckt, und
// Justin konnte sechs Entwürfe nicht senden. Dieser Leser faltet beides auf.
function handlungenLesen(roh: unknown): any[] {
  let v: any = roh;
  if (typeof v === "string") { try { v = JSON.parse(v); } catch { return []; } }
  if (!Array.isArray(v)) return [];
  const out: any[] = [];
  for (const e of v) {
    if (typeof e === "string") { try { const p = JSON.parse(e); if (Array.isArray(p)) out.push(...p); } catch { /* kein JSON */ } }
    else if (e && typeof e === "object") out.push(e);
  }
  return out;
}

/** GET /admin/postmeister/postfach — die Liste, wie ein Postfach sie zeigt. */
router.get("/admin/postmeister/postfach", async (req: Request, res: Response) => {
  try {
    await postmeisterSchema();
    const ordner = String(req.query.ordner || "offen"); // offen | gesendet | kein_kunde | alle
    const postfach = String(req.query.postfach || "").trim();
    const suche = String(req.query.suche || "").trim();
    const grenze = Math.min(100, Math.max(10, Number(req.query.limit) || 40));
    const vor = Number(req.query.vor) || 0;

    const wo: string[] = ["1=1"];
    const werte: any[] = [];
    // 11.09.2026 (E-184): Auch die Antworten, deren Versand wartet oder
    // endgültig scheiterte, liegen unter „Zu prüfen" — von Hand sendbar.
    if (ordner === "offen") wo.push("pm.aktion IN ('entwurf','fehler','versand_wartet','versand_fehlgeschlagen')");
    else if (ordner === "gesendet") wo.push("pm.aktion IN ('gesendet','auto_beantwortet')");
    else if (ordner === "kein_kunde") wo.push("pm.aktion = 'ignoriert'");
    else if (ordner === "geordnet") wo.push("pm.aktion IN ('geordnet','vorgeordnet')");
    if (postfach) { werte.push(postfach); wo.push(`pm.postfach = $${werte.length}`); }
    if (suche) { werte.push(`%${suche}%`); wo.push(`(pm.betreff ILIKE $${werte.length} OR pm.von ILIKE $${werte.length} OR pm.zusammenfassung ILIKE $${werte.length} OR pm.ref ILIKE $${werte.length})`); }
    if (vor) { werte.push(vor); wo.push(`pm.id < $${werte.length}`); }
    // E-568 (22.12.): optional ?kreis=global|privat (Chefbüro) — Merkmal an der Person (globalKundeSql, E-272).
    // Mails ohne Kunde stehen nur unter „Alle“. Ohne kreis: dieselbe Abfrage wie bisher.
    const kreis = kreisAus(req.query.kreis);
    if (kreis) wo.push(kreisPersonSql(kreis, "pm.person_id"));

    const zeilen = (await sqlPool.unsafe(`
      SELECT pm.id, pm.postfach, pm.thread_id, pm.von, pm.betreff, pm.empfangen_am, pm.text,
             pm.zusammenfassung, pm.kategorie, pm.kategorien, pm.flags, pm.kundenlage, pm.dringend,
             pm.aktion, pm.person_id, pm.ref, pm.antwort, pm.antwort_html, pm.belege, pm.handlungen,
             pm.naechster_schritt, pm.pruefung, pm.gesendet_am, pm.begruendung, pm.person_kandidaten,
             pm.versand_versuche, pm.versand_fehler, pm.naechster_versuch_am,
             p.first_name, p.last_name, ag.first_name AS betreuer,
             (SELECT COUNT(*) FROM fiaon_postmeister x WHERE x.thread_id = pm.thread_id)::int AS im_thread
        FROM fiaon_postmeister pm
        LEFT JOIN fiaon_persons p ON p.id = pm.person_id
        LEFT JOIN fiaon_agents ag ON ag.id = p.assigned_agent_id
       WHERE ${wo.join(" AND ")}
       ORDER BY pm.dringend DESC NULLS LAST, pm.empfangen_am DESC
       LIMIT ${grenze}
    `, werte)) as any[];

    const [z] = (kreis
      // Mit kreis zählen die Ordner nur die Mails dieses Kreises (dieselben Zählregeln).
      ? await sqlPool.unsafe(`
      SELECT COUNT(*) FILTER (WHERE pm.aktion IN ('entwurf','fehler','versand_wartet','versand_fehlgeschlagen'))::int AS offen,
             COUNT(*) FILTER (WHERE pm.aktion IN ('gesendet','auto_beantwortet'))::int AS gesendet,
             COUNT(*) FILTER (WHERE pm.aktion = 'ignoriert')::int AS kein_kunde,
             COUNT(*) FILTER (WHERE pm.aktion IN ('geordnet','vorgeordnet'))::int AS geordnet,
             COUNT(*) FILTER (WHERE pm.aktion = 'entwurf' AND pm.dringend)::int AS dringend
        FROM fiaon_postmeister pm
       WHERE ${kreisPersonSql(kreis, "pm.person_id")}`)
      : await sqlPool`
      SELECT COUNT(*) FILTER (WHERE aktion IN ('entwurf','fehler','versand_wartet','versand_fehlgeschlagen'))::int AS offen,
             COUNT(*) FILTER (WHERE aktion IN ('gesendet','auto_beantwortet'))::int AS gesendet,
             COUNT(*) FILTER (WHERE aktion = 'ignoriert')::int AS kein_kunde,
             COUNT(*) FILTER (WHERE aktion IN ('geordnet','vorgeordnet'))::int AS geordnet,
             COUNT(*) FILTER (WHERE aktion = 'entwurf' AND dringend)::int AS dringend
        FROM fiaon_postmeister
    `) as any[];

    res.json({
      ok: true,
      ordner,
      ...(kreis ? { kreis } : {}),
      zaehler: { offen: z?.offen ?? 0, gesendet: z?.gesendet ?? 0, kein_kunde: z?.kein_kunde ?? 0, geordnet: z?.geordnet ?? 0, dringend: z?.dringend ?? 0 },
      naechsterCursor: zeilen.length === grenze ? zeilen[zeilen.length - 1].id : null,
      zeilen: zeilen.map((r) => ({
        id: r.id, postfach: r.postfach, threadId: r.thread_id,
        von: r.von, vonName: String(r.von || "").replace(/<[^>]*>/g, "").replace(/"/g, "").trim() || r.von,
        betreff: r.betreff, empfangenAm: r.empfangen_am, text: r.text,
        zusammenfassung: r.zusammenfassung,
        kategorien: r.kategorien ?? (r.kategorie ? [r.kategorie] : []),
        flags: jsonOderLeer(r.flags, {}), kundenlage: r.kundenlage, dringend: !!r.dringend,
        aktion: r.aktion, personId: r.person_id, ref: r.ref,
        kundeName: [r.first_name, r.last_name].filter(Boolean).join(" ") || null,
        betreuer: r.betreuer ?? null,
        antwort: r.antwort, antwortHtml: r.antwort_html,
        belege: jsonOderLeer(r.belege, []), handlungen: handlungenLesen(r.handlungen),
        naechsterSchritt: jsonOderLeer(r.naechster_schritt, null),
        pruefung: jsonOderLeer(r.pruefung, null),
        gesendetAm: r.gesendet_am, begruendung: r.begruendung,
        versandVersuche: Number(r.versand_versuche || 0), versandFehler: r.versand_fehler ?? null, naechsterVersuchAm: r.naechster_versuch_am ?? null,
        kandidaten: jsonOderLeer(r.person_kandidaten, []),
        nachrichtenImThread: r.im_thread ?? 1,
      })),
    });
  } catch (e: any) {
    console.error("[ZENTRALE] postfach:", e);
    res.status(500).json({ ok: false, error: String(e?.message || e).slice(0, 300) });
  }
});

/** GET /admin/postmeister/eintrag/:id — Mail, Verlauf und Akte nebeneinander. */
router.get("/admin/postmeister/eintrag/:id", async (req: Request, res: Response) => {
  try {
    await postmeisterSchema();
    const id = Number(req.params.id);
    const [r] = (await sqlPool`SELECT * FROM fiaon_postmeister WHERE id = ${id} LIMIT 1`) as any[];
    if (!r) return res.status(404).json({ ok: false, error: "Nicht gefunden" });

    const verlauf = (await sqlPool`
      SELECT id, von, empfangen_am, text, antwort, gesendet_am, aktion, betreff
        FROM fiaon_postmeister WHERE thread_id = ${r.thread_id} ORDER BY empfangen_am ASC LIMIT 20
    `) as any[];
    const akte = await akteLesen(r.person_id ?? null, r.ref ?? null);
    // 04.09.2026 (E-115): Der Vertragsstand für die Schalter im Postfach —
    // ist schon gekündigt? welche Rate bleibt? ist der Vertrag beendet?
    const [v] = r.ref ? ((await sqlPool`
      SELECT gekuendigt_am, letzte_rate_nr, vertrag_ende_am, kuendigung_zurueckgenommen_am, payment_status
        FROM fiaon_applications WHERE ref = ${r.ref} LIMIT 1
    `.catch(() => [])) as any[]) : [null];

    res.json({
      ok: true,
      eintrag: {
        id: r.id, postfach: r.postfach, von: r.von, betreff: r.betreff, empfangenAm: r.empfangen_am,
        anhaenge: jsonOderLeer(r.anhaenge, []), anhaengeEingang: jsonOderLeer(r.anhaenge_eingang, []),
        vertrag: v ? {
          gekuendigtAm: v.gekuendigt_am, letzteRateNr: v.letzte_rate_nr, vertragEndeAm: v.vertrag_ende_am,
          zurueckgenommenAm: v.kuendigung_zurueckgenommen_am, zahlungsstatus: v.payment_status,
        } : null,
        text: r.text, zusammenfassung: r.zusammenfassung, kategorien: r.kategorien ?? [],
        flags: jsonOderLeer(r.flags, {}), kundenlage: r.kundenlage, dringend: !!r.dringend,
        aktion: r.aktion, antwort: r.antwort, antwortHtml: r.antwort_html,
        belege: jsonOderLeer(r.belege, []), handlungen: handlungenLesen(r.handlungen),
        pruefung: jsonOderLeer(r.pruefung, null), naechsterSchritt: jsonOderLeer(r.naechster_schritt, null),
        begruendung: r.begruendung, gesendetAm: r.gesendet_am, ref: r.ref, personId: r.person_id,
        // E-184: Stand des Versands, wenn er wartet oder scheiterte.
        versandVersuche: Number(r.versand_versuche || 0), versandFehler: r.versand_fehler ?? null,
        naechsterVersuchAm: r.naechster_versuch_am ?? null, versandAufgegebenAm: r.versand_aufgegeben_am ?? null,
      },
      verlauf: verlauf.map((v) => ({
        id: v.id, richtung: "ein", von: v.von, am: v.empfangen_am, betreff: v.betreff,
        text: v.text, antwort: v.antwort, antwortGesendet: v.gesendet_am, aktion: v.aktion,
      })),
      akte,
    });
  } catch (e: any) {
    console.error("[ZENTRALE] eintrag:", e);
    res.status(500).json({ ok: false, error: String(e?.message || e).slice(0, 300) });
  }
});

/**
 * Was der Mensch beim Senden zusätzlich entscheidet (04.09.2026, E-115 — die
 * drei Schalter aus dem Entwurf): Rechnung als PDF, Aufgabe für den Betreuer,
 * Kündigung vormerken (Storno erst nach Zahlungseingang oder Kulanz sofort).
 */
export interface SendeWahl {
  /** false = ausdrücklich ohne Rechnung; sonst Plan + Automatik. */
  anhaenge?: boolean | null;
  aufgabe?: { titel: string; text: string; faelligInTagen?: number; dringend?: boolean } | null;
  kuendigung?: { vormerken: boolean; nachZahlung: boolean; grund?: string | null } | null;
}

async function handlungMerken(id: number, werkzeug: string, ergebnis: string, ok = true): Promise<void> {
  await sqlPool`
    UPDATE fiaon_postmeister
       SET handlungen = (CASE WHEN jsonb_typeof(handlungen) = 'array' THEN handlungen
                              WHEN jsonb_typeof(handlungen) = 'string' AND jsonb_typeof((handlungen #>> '{}')::jsonb) = 'array' THEN (handlungen #>> '{}')::jsonb
                              ELSE '[]'::jsonb END)
                        || ${sqlPool.json([{ werkzeug, ergebnis: ergebnis.slice(0, 300), ok, am: new Date().toISOString(), von: "mensch" }] as any)},
           updated_at = NOW()
     WHERE id = ${id}
  `.catch(() => {});
}

/** Ein Entwurf wird gesendet — mit frischer Prüfung kurz davor. */
export async function entwurfSenden(id: number, textNeu?: string | null, wahl: SendeWahl = {}, von = "Postfach-Zentrale"): Promise<{ ok: boolean; grund: string; erledigt?: string[] }> {
  // 11.09.2026 (E-184): Auch eine wartende oder endgültig gescheiterte
  // Antwort darf ein Mensch sofort von Hand senden. Geht es schief, fällt die
  // Zeile in IHREN Zustand zurück — der Nachhol-Zeitplan bleibt erhalten.
  const [r] = (await sqlPool`
    UPDATE fiaon_postmeister SET aktion = 'sendet', updated_at = NOW()
     WHERE id = ${id} AND aktion IN ('entwurf', 'fehler', 'versand_wartet', 'versand_fehlgeschlagen') RETURNING *
  `) as any[];
  if (!r) return { ok: false, grund: "Nicht mehr im Entwurf-Zustand" };
  const zurueck: string = String(r.aktion).startsWith("versand_") ? String(r.aktion) : "entwurf";

  // ── AUS EINEM NICHT BEDIENTEN POSTFACH GEHT NICHTS RAUS (09.09.2026, E-171)
  // js@fiaon.com ist seit heute kein Postfach des Agenten mehr. Die zehn
  // Entwürfe, die dort noch liegen (Investorenpost), dürfen auch nicht mehr
  // von Hand freigegeben werden — weder einzeln noch über „Alle markieren".
  // Der Vorgang bleibt sichtbar, er wird nur nicht mehr gesendet.
  if (!wirdBedient(r.postfach)) {
    await sqlPool`
      UPDATE fiaon_postmeister SET aktion = ${zurueck},
             begruendung = ${`Nicht gesendet: ${r.postfach} wird vom Agenten nicht mehr bedient (E-171).`}
       WHERE id = ${id}`;
    return { ok: false, grund: `${r.postfach} wird vom Agenten nicht mehr bedient — hier geht nichts mehr raus.` };
  }

  const text = String(textNeu ?? r.antwort ?? "").trim();
  if (text.length < 20) {
    await sqlPool`UPDATE fiaon_postmeister SET aktion = ${zurueck} WHERE id = ${id}`;
    return { ok: false, grund: "Text ist zu kurz" };
  }

  // ── E-369 (15.10.2026): ERST PRÜFEN, OB DIE LAGE NOCH STIMMT ──────────────────────────────────────────────
  // #6627: Ein Entwurf ging 30 h später raus („wird abgeglichen, eine Erinnerung kann noch kommen“) — die Zahlung war
  // längst automatisch gebucht. Hat sich seit dem Schreiben die Lage gedreht (bezahlt, gekündigt, storniert, Zahlung
  // gemeldet) oder schrieb der Kunde danach noch einmal, geht Maras alter Text nicht raus: „Neu schreiben“.
  // Einen Text, den ein Mensch geändert hat, verantwortet er selbst — der wird nicht angehalten.
  const geaendert = textNeu != null && String(textNeu).trim() !== String(r.antwort ?? "").trim();
  if (!geaendert) {
    const veraltet = await entwurfVeraltet(r).catch(() => null);
    if (veraltet) {
      await sqlPool`UPDATE fiaon_postmeister SET aktion = ${zurueck}, begruendung = ${`Nicht gesendet — veraltet: ${veraltet}. Bitte „Neu schreiben“ (E-369).`} WHERE id = ${id}`;
      return { ok: false, grund: `Maras Entwurf ist veraltet: ${veraltet}. Bitte „Neu schreiben“ — Mara schreibt mit dem heutigen Stand.` };
    }
  }

  // ── E-531 (Schlussprüfung Runde 6): WOHIN DIE ANTWORT DARF — VOR ALLEN SCHALTERN ─────────────────────────────────────
  // Mit Person nur an eine saubere, bei ihr gespeicherte Adresse (handVersandZiel), sonst gar nicht. Geprüft wird hier, bevor
  // Werbesperre, Kündigung oder Aufgabe laufen — eine gesperrte Freigabe bucht nichts.
  let mailVorab: any = null;
  let ziel: { an: string | null; sperre: string | null; hinweis: string | null } = { an: null, sperre: null, hinweis: null };
  try {
    mailVorab = await (await import("../lib/fiaon-gmail")).nachrichtLesen(r.postfach, r.gmail_id);
    ziel = await (await import("../lib/fiaon-postmeister-lauf")).handVersandZiel(mailVorab, r.person_id != null ? Number(r.person_id) : null);
  } catch (e) {
    await sqlPool`UPDATE fiaon_postmeister SET aktion = ${zurueck} WHERE id = ${id}`;
    return { ok: false, grund: `Die Kundenmail ist gerade nicht lesbar — nichts gesendet, bitte gleich noch einmal: ${String((e as Error)?.message ?? e).slice(0, 160)}` };
  }
  if (ziel.sperre) {
    await sqlPool`UPDATE fiaon_postmeister SET aktion = ${zurueck} WHERE id = ${id}`;
    return { ok: false, grund: ziel.sperre };
  }

  const erledigt: string[] = [];
  const gelaufen = handlungenLesen(r.handlungen).filter((h) => h.ok).map((h) => String(h.werkzeug));

  // ── TATSACHEN AUS DER AKTE DECKEN ZUSAGEN (05.09.2026) ─────────────────
  // Die Wand verlangt für „Ihre Kündigung ist vorgemerkt" ein Werkzeug aus
  // DIESEM Versand. Beim Freigeben eines Entwurfs lief aber kein Werkzeug —
  // Mara hatte die Kündigung schon beim Schreiben vorgemerkt, oder sie stand
  // seit Tagen in der Akte. Eine Tatsache ist keine ungedeckte Zusage: Was die
  // Datenbank bestätigt, gilt als gedeckt. Steht es NICHT (mehr) in der Akte,
  // etwa nach „Kündigung zurücknehmen", bleibt die Wand zu Recht stehen.
  if (r.ref) {
    const [a] = (await sqlPool`
      SELECT gekuendigt_am, kuendigung_zurueckgenommen_am, payment_status, mahnstopp_am
      FROM fiaon_applications WHERE ref = ${r.ref} LIMIT 1
    `.catch(() => [] as any[])) as any[];
    if (a) {
      const gekuendigt = a.gekuendigt_am && !a.kuendigung_zurueckgenommen_am;
      const storniert = ["cancelled", "canceled", "storniert"].includes(String(a.payment_status || ""));
      if (gekuendigt || storniert) gelaufen.push("kuendigung_vormerken");
      if (a.mahnstopp_am) gelaufen.push("mahnstopp_setzen");
    }
  }
  // E-264 (29.09.2026): „Hab nix beantragt" per Mail — die Werbesperre kommt mit der FREIGABE, nicht
  // schon mit dem Entwurf (fiaon-mara-abstreiten.ts, werbesperreBeiFreigabe). Danach sieht die Prüfung
  // unten sie als gesetzt.
  await (await import("../lib/fiaon-mara-abstreiten")).werbesperreBeiFreigabe({ id, person_id: r.person_id ?? null, handlungen: r.handlungen })
    .catch((e) => console.error("[POSTMEISTER] Werbesperre bei Freigabe:", String(e).slice(0, 160)));
  if (r.person_id) {
    const [p] = (await sqlPool`
      SELECT werbung_gesperrt_am, account_status FROM fiaon_persons WHERE id = ${r.person_id} LIMIT 1
    `.catch(() => [] as any[])) as any[];
    if (p?.werbung_gesperrt_am) gelaufen.push("werbesperre_setzen");
    if (p?.account_status === "active") gelaufen.push("konto_freischalten");
  }

  // Schalter 1: Kündigung — ein Mensch entscheidet, deshalb ohne Willenserklärungs-Wand.
  if (wahl.kuendigung?.vormerken) {
    if (!r.ref) {
      await sqlPool`UPDATE fiaon_postmeister SET aktion = ${zurueck} WHERE id = ${id}`;
      return { ok: false, grund: "Ohne Bestellung kann keine Kündigung vorgemerkt werden." };
    }
    // E-213: derselbe Vorgang wie in der Akte, in der Telefonkartei und über
    // die Admin-Tür — die Urkunde entsteht hier nicht noch einmal eigens.
    const { kuendigungDurchfuehren } = await import("./fiaon-kuendigung");
    const erg = await kuendigungDurchfuehren(r.ref, {
      quelle: "mail", grund: String(wahl.kuendigung.grund || "").slice(0, 300) || null,
      postmeisterId: id, sofort: wahl.kuendigung.nachZahlung === false,
      personId: (r as any).person_id ?? null,
    });
    if (!erg.ok) {
      await sqlPool`UPDATE fiaon_postmeister SET aktion = ${zurueck}, begruendung = ${`Kündigung nicht vorgemerkt: ${erg.grund}`} WHERE id = ${id}`;
      return { ok: false, grund: `Kündigung: ${erg.grund}` };
    }
    // E-396: Jahresvertrag — zum Laufzeitende gebucht; „Storno erst nach Zahlung“ aus heißt dort NICHT mehr sofort.
    const satz = erg.weg === "laufzeit_ende" && erg.laufzeit
      ? `Kündigung gebucht — Jahresvertrag läuft bis ${erg.laufzeit.ende.split("-").reverse().join(".")}${erg.laufzeit.kulanz ? `; Kulanz-Ausstieg, sobald die offene Rechnung über ${(erg.laufzeit.kulanz.summeCents / 100).toFixed(2).replace(".", ",")} € bezahlt ist` : ""}.${erg.hinweis ? ` ${erg.hinweis}` : ""}`
      : erg.weg === "letzte_rate"
      ? `Kündigung vorgemerkt — Rate ${erg.letzteRateNr} bleibt offen, mit ihrer Zahlung endet der Vertrag.`
      : erg.weg === "kulanz_sofort" ? `Kündigung mit Kulanz — Vertrag sofort beendet, ${erg.stornierteRaten} offene Rate(n) entfallen.`
      : erg.weg === "storno_unbezahlt" ? "Bestellung storniert (war unbezahlt)."
      : erg.weg === "bereits" ? "Kündigung stand bereits."
      : "Vertrag beendet.";
    await handlungMerken(id, "kuendigung_vormerken", satz);
    gelaufen.push("kuendigung_vormerken");
    erledigt.push(satz);
  }

  // Schalter 2: Aufgabe für den Betreuer.
  if (wahl.aufgabe && String(wahl.aufgabe.titel || "").trim().length >= 3) {
    const { auftragFuerKunden } = await import("./fiaon-betreiber-todo");
    const tage = Math.max(0, Math.min(7, Math.round(Number(wahl.aufgabe.faelligInTagen ?? 2)) || 0));
    const a = await auftragFuerKunden({
      personId: r.person_id ?? null, ref: r.ref ?? null,
      titel: String(wahl.aufgabe.titel).trim(), text: String(wahl.aufgabe.text || "").trim(),
      faelligAm: new Date(Date.now() + tage * 864e5).toISOString().slice(0, 10), dringend: !!wahl.aufgabe.dringend,
      schluessel: `postmeister:${id}:aufgabe-mensch`, quelle: "postmeister", autorName: "Postfach",
    });
    // Wiedereröffnet? Dann ohne alte Erledigt-Spuren (sonst schließt ensureTodoTabelle sie beim Neustart still).
    const { wiederOffenBereinigen } = await import("../lib/fiaon-postmeister-lauf");
    await wiederOffenBereinigen(a.id);
    const satz = `Aufgabe für ${a.agentName ?? "die Leitung"}: „${String(wahl.aufgabe.titel).trim().slice(0, 80)}" (fällig ${a.faelligAm}).`;
    await handlungMerken(id, "aufgabe_an_betreuer", satz);
    gelaufen.push("aufgabe_an_betreuer");
    erledigt.push(satz);
  }

  // Schalter 3 (Plan): Rechnung als PDF — Plan der Zeile plus Automatik
  // (Zahlungsseite), außer der Mensch sagt nein. Der Plan steht VOR der Wand:
  // „Die Rechnung hängt an" ist gedeckt, wenn sie gleich wirklich anhängt.
  const { anhaengePlanen, anhaengeBauen } = await import("../lib/fiaon-postmeister-anhaenge");
  const plan = wahl.anhaenge === false ? [] : anhaengePlanen(r.anhaenge, jsonOderLeer(r.naechster_schritt, null));
  if (plan.length) gelaufen.push("rechnung_anhaengen");

  // Frische Prüfung: Wand und Bankdaten. Ein Entwurf von gestern kann heute
  // falsch sein — am 02.09. lag einer mit der gesperrten IBAN in der Werkbank.
  const treffer = wandPruefen(text, gelaufen).filter((t) => t.art !== "floskel");
  if (treffer.length) {
    await sqlPool`
      UPDATE fiaon_postmeister SET aktion = ${zurueck}, begruendung = ${`Nicht gesendet: ${treffer.map((t) => t.treffer).join("; ")}`} WHERE id = ${id}
    `;
    return { ok: false, grund: `Prüfung: ${treffer.map((t) => t.treffer).join("; ")}` };
  }
  // E-393: Auch von Hand geht kein Satz raus, der das Vertragsende an eine Zahlung knüpft, und in einer Antwort zu
  // Kündigung oder Widerruf keine Drohung (Gericht, Inkasso, Anwalt, SCHUFA) — gleich, wer den Text geschrieben hat.
  const e393 = kuendigungSendeUrteil({
    antwort: text, eingang: r.text ?? null, betreff: r.betreff ?? null, flags: jsonOderLeer(r.flags, null),
    kundenlage: r.kundenlage ?? null, kategorie: r.kategorie ?? null, kategorien: r.kategorien ?? null,
    kuendigungInAkte: gelaufen.includes("kuendigung_vormerken"),
    // E-396: Kulanz-Satz nur beim Jahresvertrag — beim Vertrag vor dem 03.09.2026 sperrt die Wand ihn auch von Hand.
    kulanzErlaubt: await (await import("../lib/fiaon-kuendigung")).kulanzSatzErlaubt(r.ref ?? null, (r as any).person_id ?? null).catch(() => null),
  });
  if (e393.gesperrt) {
    await sqlPool`UPDATE fiaon_postmeister SET aktion = ${zurueck}, begruendung = ${`Nicht gesendet: ${e393.grund}`.slice(0, 900)} WHERE id = ${id}`;
    return { ok: false, grund: `${e393.grund} — bitte den Satz umschreiben: Die Kündigung gilt unabhängig von der Zahlung; offene Raten bis zum Vertragsende nur sachlich nennen, ohne Drohung.` };
  }

  try {
    const { nachrichtLesen, antwortSenden, nachrichtLabeln, labelSicherstellen, entwurfLoeschen } = await import("../lib/fiaon-gmail");
    const gebaut = plan.length ? await anhaengeBauen(plan) : { dateien: [], fehler: [] as string[] };
    if (gebaut.fehler.length) erledigt.push(`Nicht angehängt: ${gebaut.fehler.join("; ")}`);
    // Dieselbe Nachricht, die oben für das Ziel geprüft wurde (kein zweites Lesen, keine Abweichung).
    const mail = mailVorab ?? await nachrichtLesen(r.postfach, r.gmail_id);
    // Text und HTML aus dem FINALEN Text bauen — nie das alte HTML mit neuem Text.
    const { antwortAusText, grussMitAgent } = await import("../lib/fiaon-postmeister-antworttext");
    const { agentName } = await import("../lib/fiaon-postmeister-agent");
    // E-369 (#6343, #6609: unter Maras Namen umgeschrieben): Hat ein Mensch den Text geändert, unterschreibt er selbst.
    const mensch = geaendert && !/^(?:postfach|postfach-zentrale|betreuer|mara)$/i.test(String(von || "").trim()) ? String(von).trim() : null;
    const name = mensch ?? await agentName();
    const grussVorgabe = grussMitAgent(postfachGrussVorgabe(String(r.postfach)), name);
    const fertig = antwortAusText(text, { schritt: jsonOderLeer(r.naechster_schritt, null), betreff: String(r.betreff || ""), sprache: r.sprache ?? null, agentName: name, gruss: grussVorgabe });
    // E-531 (Gegenprüfung Runde 5/6): Ziel oben geprüft (handVersandZiel) — mit Person nie an den rohen Kopf.
    await antwortSenden(r.postfach, mail, fertig.text, fertig.html, gebaut.dateien, ziel.an ? { an: ziel.an } : {});
    if (ziel.hinweis) erledigt.push(ziel.hinweis);
    if (gebaut.dateien.length) erledigt.push(`Angehängt: ${gebaut.dateien.map((d) => d.dateiname).join(", ")}`);
    if (r.antwort_draft_id) await entwurfLoeschen(r.postfach, r.antwort_draft_id).catch(() => {});
    await nachrichtLabeln(r.postfach, r.gmail_id, [await labelSicherstellen(r.postfach, "FIAON/Beantwortet")], ["UNREAD"]).catch(() => {});
    await sqlPool`
      UPDATE fiaon_postmeister SET aktion = 'gesendet', antwort = ${fertig.text}, antwort_html = ${fertig.html}, gesendet_am = NOW(), updated_at = NOW(),
             anhaenge = ${plan.length ? sqlPool.json(plan as any) : null},
             versand_fehler = NULL, naechster_versuch_am = NULL WHERE id = ${id}
    `;
    if (r.ref) {
      await sqlPool`
        INSERT INTO fiaon_contact_log (ref, person_id, agent_id, agent_name, type, note)
        VALUES (${r.ref}, ${r.person_id}, NULL, 'Postmeister', 'system', ${`Antwort freigegeben und gesendet${gebaut.dateien.length ? ` (mit ${gebaut.dateien.map((d) => d.dateiname).join(", ")})` : ""}: ${text.slice(0, 400)}`})
      `.catch(() => {});
    }
    // E-244: Die Antwort ist draußen — die Übergabe-Aufgabe beim Betreuer ist
    // erledigt, sofern für diesen Kunden kein weiterer Entwurf wartet.
    const { uebergabeSchliessen } = await import("../lib/fiaon-postmeister-lauf");
    if (await uebergabeSchliessen({ id, personId: r.person_id ?? null, ref: r.ref ?? null }, von, `Antwort gesendet (${von}), Mail #${id}.`)) {
      erledigt.push("Aufgabe beim Betreuer erledigt");
    }
    return { ok: true, grund: "gesendet", erledigt };
  } catch (e: any) {
    await sqlPool`UPDATE fiaon_postmeister SET aktion = ${zurueck}, begruendung = ${String(e?.message || e).slice(0, 300)} WHERE id = ${id}`;
    return { ok: false, grund: String(e?.message || e).slice(0, 200) };
  }
}

/**
 * E-369 (15.10.2026): Was hat sich seit Maras Entwurf geändert? null = nichts, sonst der Grund in einem Satz.
 * Lage neu gerechnet (bezahlt, gekündigt, storniert, gemeldet …), eine seither bezahlte Rate, eine neuere Mail des Kunden.
 */
export async function entwurfVeraltet(r: any): Promise<string | null> {
  const seit = new Date(r.entwurf_geprueft_am ?? r.updated_at ?? r.created_at);
  if (r.person_id || r.ref) {
    const jetzt = await kundenlageBerechnen(r.person_id ?? null, r.ref ?? null);
    if (r.kundenlage && jetzt.lage !== String(r.kundenlage)) return `Lage vorher „${r.kundenlage}“, jetzt „${jetzt.lage}“ (${jetzt.grund.slice(0, 90)})`;
  }
  if (r.person_id) {
    const [b] = (await sqlPool`
      SELECT r2.rate_nr, r2.bezahlt_am FROM fiaon_abo_raten r2 JOIN fiaon_applications a ON a.ref = r2.ref
       WHERE a.person_id = ${Number(r.person_id)} AND r2.status = 'bezahlt' AND r2.bezahlt_am > ${seit}
       ORDER BY r2.bezahlt_am DESC LIMIT 1`.catch(() => [])) as any[];
    if (b) return `Rate ${b.rate_nr} ist seitdem bezahlt`;
    const [m] = (await sqlPool`
      SELECT id FROM fiaon_postmeister
       WHERE person_id = ${Number(r.person_id)} AND id <> ${Number(r.id)} AND aktion <> 'ignoriert'
         AND COALESCE(empfangen_am, created_at) > ${new Date(r.empfangen_am ?? r.created_at)}
       ORDER BY id DESC LIMIT 1`.catch(() => [])) as any[];
    if (m) return `der Kunde hat danach noch einmal geschrieben (Mail #${m.id})`;
  }
  return null;
}

router.post("/admin/postmeister/eintrag/:id/senden", async (req: Request, res: Response) => {
  const b = req.body || {};
  const wahl: SendeWahl = {
    anhaenge: typeof b.anhaenge === "boolean" ? b.anhaenge : null,
    aufgabe: b.aufgabe && typeof b.aufgabe === "object" && b.aufgabe.titel
      ? { titel: String(b.aufgabe.titel).slice(0, 160), text: String(b.aufgabe.text || "").slice(0, 4000), faelligInTagen: Number(b.aufgabe.faelligInTagen ?? 2), dringend: b.aufgabe.dringend === true }
      : null,
    kuendigung: b.kuendigung && typeof b.kuendigung === "object" && b.kuendigung.vormerken === true
      ? { vormerken: true, nachZahlung: b.kuendigung.nachZahlung !== false, grund: b.kuendigung.grund ? String(b.kuendigung.grund).slice(0, 300) : null }
      : null,
  };
  const erg = await entwurfSenden(Number(req.params.id), b.text ?? null, wahl);
  res.status(erg.ok ? 200 : 409).json(erg);
});

/** Eine Datei aus der Kundenmail — was der Kunde mitgeschickt hat, sieht der Mensch hier. */
router.get("/admin/postmeister/eintrag/:id/anhang/:idx", async (req: Request, res: Response) => {
  try {
    const [r] = (await sqlPool`SELECT postfach, gmail_id, anhaenge_eingang FROM fiaon_postmeister WHERE id = ${Number(req.params.id)} LIMIT 1`) as any[];
    const liste = jsonOderLeer(r?.anhaenge_eingang, []) as any[];
    const a = liste[Number(req.params.idx)];
    if (!r || !a?.attachmentId) return res.status(404).json({ ok: false, error: "Anhang nicht gefunden" });
    const { anhangLesen } = await import("../lib/fiaon-gmail");
    const inhalt = await anhangLesen(r.postfach, r.gmail_id, a.attachmentId);
    const name = String(a.name || "anhang").replace(/["\r\n]/g, "");
    res.setHeader("Content-Type", String(a.typ || "application/octet-stream"));
    res.setHeader("Content-Disposition", `inline; filename="${encodeURIComponent(name)}"`);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.send(inhalt);
  } catch (e: any) {
    res.status(500).json({ ok: false, error: String(e?.message || e).slice(0, 200) });
  }
});

/** Der Kunde bleibt doch (Rettungsgespräch hat gewirkt): Kündigung zurücknehmen. */
router.post("/admin/postmeister/eintrag/:id/kuendigung-zuruecknehmen", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const [r] = (await sqlPool`SELECT ref FROM fiaon_postmeister WHERE id = ${id} LIMIT 1`) as any[];
    if (!r?.ref) return res.status(404).json({ ok: false, error: "Keine Bestellung an diesem Vorgang" });
    const { kuendigungZuruecknehmen } = await import("../lib/fiaon-kuendigung");
    const erg = await kuendigungZuruecknehmen(r.ref, "aus dem Postfach zurückgenommen");
    await handlungMerken(id, "kuendigung_zurueckgenommen", `Kündigung zurückgenommen — ${erg.ratenZurueck} Rate(n) leben wieder auf.`, erg.ok);
    res.json({ ok: erg.ok, ratenZurueck: erg.ratenZurueck });
  } catch (e: any) {
    res.status(500).json({ ok: false, error: String(e?.message || e).slice(0, 200) });
  }
});

router.post("/admin/postmeister/eintrag/:id/verwerfen", async (req: Request, res: Response) => {
  try {
    const [r] = (await sqlPool`
      UPDATE fiaon_postmeister SET aktion = 'geordnet', begruendung = ${`Verworfen: ${String(req.body?.grund || "ohne Angabe").slice(0, 200)}`}, updated_at = NOW()
       WHERE id = ${Number(req.params.id)} AND aktion IN ('entwurf', 'fehler') RETURNING postfach, antwort_draft_id
    `) as any[];
    if (r?.antwort_draft_id) {
      const { entwurfLoeschen } = await import("../lib/fiaon-gmail");
      await entwurfLoeschen(r.postfach, r.antwort_draft_id).catch(() => {});
    }
    res.json({ ok: !!r });
  } catch (e: any) {
    res.status(500).json({ ok: false, error: String(e?.message || e).slice(0, 200) });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// E-119 (04.09.2026) — ALLE ENTWÜRFE NEU SCHREIBEN
//
// Justin: „ALLE Entwürfe, die bislang von Mara geschrieben wurden, müssen
// bearbeitet werden — so, dass der Text passt, Aufgaben von Mara erfüllt
// werden UND alles passt. Bitte das nachholen und live stellen!"
//
// Der Lauf nimmt jeden wartenden Entwurf (und jeden Fehler), löscht den alten
// Gmail-Entwurf, setzt die Zeile auf „vorgeordnet" zurück und schickt sie
// noch einmal durch mailBearbeiten — mit dem heutigen Stand: Kundenweg,
// Rettungsgespräch, Namen, Anhänge, Aufgaben, Vorab-Zahlungsseite. Im Modus
// „auto" geht raus, was die Freigaben erlaubt; der Rest wartet als frischer
// Entwurf. Werkzeuge sind idempotent (Aufgabe je Vorgang, Kündigung „bereits",
// Sperren einmalig) — ein zweiter Durchlauf richtet keinen Schaden an.
// Läuft im Server-Hintergrund, zwei Mails gleichzeitig; Fortschritt im Postfach.
// ═══════════════════════════════════════════════════════════════════════════
interface NeuLauf {
  laeuft: boolean; gestartet: string | null; beendet: string | null; abbruch: boolean;
  gesamt: number; fertig: number; gesendet: number; entwurf: number; fehler: number; uebersprungen: number;
  aktuell: string[]; protokoll: { id: number; von: string; aktion: string; grund: string }[];
}
const neuLauf: NeuLauf = { laeuft: false, gestartet: null, beendet: null, abbruch: false, gesamt: 0, fertig: 0, gesendet: 0, entwurf: 0, fehler: 0, uebersprungen: 0, aktuell: [], protokoll: [] };

async function neuLaufStarten(kandidaten: { id: number; postfach: string; gmail_id: string; von: string; antwort_draft_id: string | null }[], parallel: number): Promise<void> {
  Object.assign(neuLauf, { laeuft: true, gestartet: new Date().toISOString(), beendet: null, abbruch: false, gesamt: kandidaten.length, fertig: 0, gesendet: 0, entwurf: 0, fehler: 0, uebersprungen: 0, aktuell: [], protokoll: [] });
  const { mailBearbeiten } = await import("../lib/fiaon-postmeister-lauf");
  const { postfachGruss, postfachModus } = await import("./fiaon-postmeister");
  const { entwurfLoeschen } = await import("../lib/fiaon-gmail");
  const schlange = [...kandidaten];
  const arbeiter = async () => {
    while (schlange.length && !neuLauf.abbruch) {
      const k = schlange.shift()!;
      const kennung = `#${k.id} ${String(k.von || "").replace(/<[^>]*>/g, "").trim().slice(0, 30)}`;
      neuLauf.aktuell.push(kennung);
      try {
        const modus = await postfachModus(k.postfach);
        if (modus === "aus") { neuLauf.uebersprungen++; neuLauf.protokoll.push({ id: k.id, von: kennung, aktion: "uebersprungen", grund: "Postfach aus" }); continue; }
        // E-246: In der KI-Pause nichts zurücksetzen — sonst wäre der alte Entwurf weg und kein neuer da.
        if (await kiPausiert()) { neuLauf.uebersprungen++; neuLauf.protokoll.push({ id: k.id, von: kennung, aktion: "uebersprungen", grund: "KI pausiert" }); continue; }
        // Zurücksetzen — nur, wenn nicht gerade ein Mensch sendet ('sendet').
        const [r] = (await sqlPool`
          UPDATE fiaon_postmeister
             SET aktion = 'vorgeordnet', versuche = 0, antwort = NULL, antwort_html = NULL, antwort_draft_id = NULL,
                 anhaenge = NULL, begruendung = 'Neu bearbeitet (E-119)', updated_at = NOW()
           WHERE id = ${k.id} AND aktion IN ('entwurf', 'fehler') RETURNING id
        `) as any[];
        if (!r) { neuLauf.uebersprungen++; neuLauf.protokoll.push({ id: k.id, von: kennung, aktion: "uebersprungen", grund: "nicht mehr im Entwurf" }); continue; }
        if (k.antwort_draft_id) await entwurfLoeschen(k.postfach, k.antwort_draft_id).catch(() => {});
        const erg = await mailBearbeiten({ postfach: k.postfach, gmailId: k.gmail_id, gruss: postfachGruss(k.postfach), modus, nurOrdnen: false });
        if (erg.aktion === "auto_beantwortet") neuLauf.gesendet++;
        else if (erg.aktion === "entwurf") neuLauf.entwurf++;
        else if (erg.aktion === "fehler") neuLauf.fehler++;
        else neuLauf.uebersprungen++;
        neuLauf.protokoll.push({ id: k.id, von: kennung, aktion: erg.aktion, grund: String(erg.grund || "").slice(0, 160) });
      } catch (e: any) {
        neuLauf.fehler++;
        neuLauf.protokoll.push({ id: k.id, von: kennung, aktion: "fehler", grund: String(e?.message || e).slice(0, 160) });
      } finally {
        neuLauf.fertig++;
        neuLauf.aktuell = neuLauf.aktuell.filter((a) => a !== kennung);
        if (neuLauf.protokoll.length > 400) neuLauf.protokoll.splice(0, neuLauf.protokoll.length - 400);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(4, parallel)) }, () => arbeiter()));
  neuLauf.laeuft = false;
  neuLauf.beendet = new Date().toISOString();
  console.log(`[POSTMEISTER] Neubearbeitung fertig: ${neuLauf.fertig}/${neuLauf.gesamt} — ${neuLauf.gesendet} gesendet, ${neuLauf.entwurf} Entwurf, ${neuLauf.fehler} Fehler, ${neuLauf.uebersprungen} übersprungen`);
}

router.get("/admin/postmeister/neu-bearbeiten", async (_req: Request, res: Response) => {
  const [z] = (await sqlPool`SELECT COUNT(*) FILTER (WHERE aktion = 'entwurf')::int AS entwuerfe, COUNT(*) FILTER (WHERE aktion = 'fehler')::int AS fehler FROM fiaon_postmeister`.catch(() => [{ entwuerfe: 0, fehler: 0 }])) as any[];
  res.json({ ok: true, lauf: { ...neuLauf, protokoll: neuLauf.protokoll.slice(-40) }, wartend: z });
});

/**
 * Entwürfe (und Fehler) mit heutigem Stand neu schreiben lassen — der Kern von „Alle Entwürfe neu schreiben“ (E-119).
 * E-371 (15.10.2026): als Funktion, damit Mara › Entscheidungen denselben Weg nimmt (eine Karte je Entwurf: „Neu schreiben
 * lassen“; die Sammelkarte für die Entwürfe von vor E-369: `nurVor`).
 */
export async function entwuerfeNeuSchreiben(opt: { ids?: number[]; deckel?: number; parallel?: number; postfach?: string | null; nurVor?: Date | null; nichtVor?: Date | null } = {}): Promise<
  { ok: true; gestartet: number; doppelteGeordnet: number; parallel: number } | { ok: false; error: string; laeuft?: boolean }
> {
  if (neuLauf.laeuft) return { ok: false, error: "Mara schreibt gerade schon neu — bitte gleich noch einmal.", laeuft: true };
  const deckel = Math.max(1, Math.min(500, Number(opt.deckel) || 500));
  const parallel = Math.max(1, Math.min(4, Number(opt.parallel) || 2));
  const ids: number[] = Array.isArray(opt.ids) ? opt.ids.map(Number).filter(Number.isFinite) : [];
  const postfach = typeof opt.postfach === "string" ? opt.postfach : null;
  const nurVor = opt.nurVor instanceof Date && !Number.isNaN(opt.nurVor.getTime()) ? opt.nurVor : null;
  // E-371: nur Mails, die nicht älter sind als `nichtVor` (Kundenmail-Eingang) — eine Antwort nach Wochen verwirrt mehr, als sie hilft.
  const nichtVor = opt.nichtVor instanceof Date && !Number.isNaN(opt.nichtVor.getTime()) ? opt.nichtVor : null;
  const kandidaten = (await sqlPool`
    SELECT id, postfach, gmail_id, von, antwort_draft_id, thread_id, empfangen_am FROM fiaon_postmeister
     -- 18.09.2026 (Team-Feedback Priorität 6): Mit ausdrücklichen ids auch verworfene
     -- Mails — echte Kundenantworten, die als „Dienstleister" (googlemail.com) oder
     -- „eigene Post" abgelegt wurden, laufen damit noch einmal durch.
     WHERE (aktion IN ('entwurf', 'fehler') OR (${ids.length > 0} AND aktion = 'ignoriert'))
       AND gmail_id IS NOT NULL AND gmail_id <> ''
       AND (${ids.length ? sqlPool`id = ANY(${ids})` : sqlPool`TRUE`})
       AND (${postfach ? sqlPool`postfach = ${postfach}` : sqlPool`TRUE`})
       AND (${nurVor ? sqlPool`COALESCE(entwurf_geprueft_am, created_at) < ${nurVor}` : sqlPool`TRUE`})
       AND (${nichtVor ? sqlPool`COALESCE(empfangen_am, created_at) >= ${nichtVor}` : sqlPool`TRUE`})
     ORDER BY empfangen_am ASC NULLS LAST, id ASC LIMIT ${deckel}
  `) as any[];
  if (!kandidaten.length) return { ok: true, gestartet: 0, doppelteGeordnet: 0, parallel };
  // Dieselbe Nachricht dreimal im selben Thread (Frau Weber, 25./26.08.) bekommt
  // EINE Antwort — die neueste Mail wird beantwortet, die älteren geordnet.
  const nachThread = new Map<string, any[]>();
  for (const k of kandidaten) { const t = String(k.thread_id || k.id); if (!nachThread.has(t)) nachThread.set(t, []); nachThread.get(t)!.push(k); }
  const bearbeiten: any[] = []; let geordnet = 0;
  const { entwurfLoeschen } = await import("../lib/fiaon-gmail");
  for (const gruppe of Array.from(nachThread.values())) {
    gruppe.sort((a, b) => new Date(a.empfangen_am || 0).getTime() - new Date(b.empfangen_am || 0).getTime());
    const neueste = gruppe[gruppe.length - 1];
    for (const alt of gruppe.slice(0, -1)) {
      await sqlPool`
        UPDATE fiaon_postmeister SET aktion = 'geordnet', begruendung = ${`Doppelte Nachricht im selben Thread — beantwortet über #${neueste.id}`}, antwort_draft_id = NULL, updated_at = NOW()
         WHERE id = ${alt.id} AND aktion IN ('entwurf', 'fehler')
      `.catch(() => {});
      if (alt.antwort_draft_id) await entwurfLoeschen(alt.postfach, alt.antwort_draft_id).catch(() => {});
      geordnet++;
    }
    bearbeiten.push(neueste);
  }
  void neuLaufStarten(bearbeiten, parallel).catch((e) => { neuLauf.laeuft = false; console.error("[POSTMEISTER] Neubearbeitung:", e); });
  return { ok: true, gestartet: bearbeiten.length, doppelteGeordnet: geordnet, parallel };
}

router.post("/admin/postmeister/neu-bearbeiten", async (req: Request, res: Response) => {
  try {
    const erg = await entwuerfeNeuSchreiben({
      deckel: req.body?.deckel, parallel: req.body?.parallel,
      ids: Array.isArray(req.body?.ids) ? req.body.ids : undefined,
      postfach: typeof req.body?.postfach === "string" ? req.body.postfach : null,
    });
    if (!erg.ok) return res.status(erg.laeuft ? 409 : 500).json({ ok: false, error: erg.laeuft ? "Läuft bereits" : erg.error, lauf: neuLauf });
    res.json(erg);
  } catch (e: any) {
    res.status(500).json({ ok: false, error: String(e?.message || e).slice(0, 200) });
  }
});

/**
 * POST /admin/postmeister/entwuerfe-uebergeben — wartende Entwürfe an die Betreuer (18.09.2026).
 * Seit heute wird jeder neue Entwurf eine Aufgabe beim Betreuer. Die Entwürfe,
 * die schon warteten (Median 17,5 Stunden, viele dringend), bekommen ihre
 * Aufgabe hier nachträglich — einmal je Kunde, weitere Mails hängen sich an.
 */
router.post("/admin/postmeister/entwuerfe-uebergeben", async (_req: Request, res: Response) => {
  try {
    const zeilen = (await sqlPool`
      SELECT id, person_id, ref, postfach, betreff, zusammenfassung, begruendung, dringend
        FROM fiaon_postmeister
       WHERE aktion = 'entwurf' AND gesendet_am IS NULL AND (person_id IS NOT NULL OR ref IS NOT NULL)
       ORDER BY COALESCE(empfangen_am, created_at) ASC LIMIT 300
    `) as any[];
    const { anBetreuerUebergeben, UEBERGABE_GRUND } = await import("../lib/fiaon-postmeister-lauf");
    let n = 0;
    for (const z of zeilen) {
      // E-244 (Nachbesserung): Trug der Entwurf schon einen Übergabe-Grund
      // (Beschwerde, Rückruf …), reist er mit — sonst schlösse das Senden die
      // Aufgabe, als hätte nur eine Antwort gefehlt (uebergabeUrteil).
      const mensch = String(z.begruendung || "").match(/^Übergabe an den Betreuer:\s*(.+)$/)?.[1]?.trim();
      await anBetreuerUebergeben({
        id: Number(z.id), personId: z.person_id != null ? Number(z.person_id) : null, ref: z.ref ?? null,
        postfach: String(z.postfach || ""), betreff: String(z.betreff || ""),
        zusammenfassung: String(z.zusammenfassung || ""),
        grund: mensch || UEBERGABE_GRUND.zentrale, dringend: !!z.dringend || !!mensch,
      });
      n++;
    }
    res.json({ ok: true, uebergeben: n });
  } catch (e: any) {
    res.status(500).json({ ok: false, error: String(e?.message || e).slice(0, 200) });
  }
});

router.post("/admin/postmeister/neu-bearbeiten/stopp", async (_req: Request, res: Response) => {
  neuLauf.abbruch = true;
  res.json({ ok: true, lauf: neuLauf });
});

/** Mehrere auf einmal — nur ausdrücklich ausgewählte, nie „alles". */
router.post("/admin/postmeister/senden-mehrere", async (req: Request, res: Response) => {
  try {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(Number).filter(Boolean).slice(0, 60) : [];
    if (!ids.length) return res.status(400).json({ ok: false, error: "Keine Auswahl" });
    let gesendet = 0; const fehler: { id: number; grund: string }[] = [];
    for (const id of ids) {
      const e = await entwurfSenden(id);
      if (e.ok) gesendet += 1; else fehler.push({ id, grund: e.grund });
    }
    res.json({ ok: true, gesendet, fehler });
  } catch (e: any) {
    res.status(500).json({ ok: false, error: String(e?.message || e).slice(0, 200) });
  }
});

/** Person zuordnen, wenn der Absender unbekannt war. */
router.post("/admin/postmeister/eintrag/:id/person", async (req: Request, res: Response) => {
  try {
    const personId = Number(req.body?.personId);
    if (!personId) return res.status(400).json({ ok: false, error: "personId fehlt" });
    const [b] = (await sqlPool`
      SELECT ref FROM fiaon_applications WHERE person_id = ${personId} AND merged_into IS NULL
       ORDER BY (payment_status = 'paid') DESC, created_at DESC LIMIT 1
    `) as any[];
    await sqlPool`
      UPDATE fiaon_postmeister SET person_id = ${personId}, ref = ${b?.ref ?? null}, updated_at = NOW()
       WHERE id = ${Number(req.params.id)}
    `;
    res.json({ ok: true, ref: b?.ref ?? null });
  } catch (e: any) {
    res.status(500).json({ ok: false, error: String(e?.message || e).slice(0, 200) });
  }
});

/** Der Kopf: Zustand, Rückstand, Kosten. */
router.get("/admin/postmeister/kopf", async (_req: Request, res: Response) => {
  try {
    await postmeisterSchema();
    const [z] = (await sqlPool`
      SELECT COUNT(*) FILTER (WHERE aktion = 'entwurf')::int AS entwuerfe,
             COUNT(*) FILTER (WHERE aktion = 'entwurf' AND dringend)::int AS dringend,
             COUNT(*) FILTER (WHERE aktion = 'fehler')::int AS fehler,
             COUNT(*) FILTER (WHERE gesendet_am > NOW() - INTERVAL '24 hours')::int AS heute_gesendet,
             COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '24 hours')::int AS heute_gesehen
        FROM fiaon_postmeister
    `) as any[];
    const jePostfach = (await sqlPool`
      SELECT postfach, COUNT(*) FILTER (WHERE aktion = 'entwurf')::int AS offen, COUNT(*)::int AS gesamt
        FROM fiaon_postmeister GROUP BY postfach ORDER BY postfach
    `) as any[];
    const threads = await sqlPool`
      SELECT COUNT(*) FILTER (WHERE status = 'offen')::int AS offen, COUNT(*)::int AS gesamt FROM fiaon_postfach_threads
    `.then((r: any) => r[0] ?? { offen: 0, gesamt: 0 }).catch(() => ({ offen: 0, gesamt: 0 }));
    // E-401 (6/6): die 24-Stunden-Regel — Probelauf (60 s zwischengespeichert, höchstens 1,5 s abgewartet), nie ein Grund für einen leeren Kopf.
    const frist = await (await import("../lib/fiaon-postmeister-frist")).fristStandSchnell().catch((e) => {
      console.error("[ZENTRALE] 24-Stunden-Regel:", String(e?.message || e).slice(0, 160));
      return null;
    });
    res.json({
      ok: true, zahlen: z ?? {}, jePostfach, frist,
      rueckstand: threads ?? { offen: 0, gesamt: 0 },
      kostenHeuteEuro: Number((await kostenHeute("postmeister-antwort")).toFixed(2)),
      postfaecher: await postfaecherProbe().catch(() => []),
      agent: await (await import("../lib/fiaon-postmeister-agent")).agentNamen().catch(() => ({ vorname: "Mara", nachname: "", voll: "Mara" })),
    });
  } catch (e: any) {
    res.status(500).json({ ok: false, error: String(e?.message || e).slice(0, 200) });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// E-401 (6/6, 19.10.2026) — ENTWÜRFE BLEIBEN NICHT LIEGEN (24-Stunden-Regel)
//   GET  /admin/postmeister/frist   der Probelauf frisch: neue Entwürfe, Altbestand (nicht mehr nötig / offen), 7 Tage
//   POST /admin/postmeister/frist   { altbestand: boolean } — der Schalter (Vorgabe aus). An legt den Altbestand, der
//                                   nicht mehr nötig ist, sofort im Hintergrund ab (Antwort: erwartet); gesendet wird daraus nie.
// Die Regel: shared/fiaon-entwurf-frist.ts, der Server: server/lib/fiaon-postmeister-frist.ts.
// ═══════════════════════════════════════════════════════════════════════════
router.get("/admin/postmeister/frist", async (_req: Request, res: Response) => {
  try {
    const { fristStand } = await import("../lib/fiaon-postmeister-frist");
    res.json({ ok: true, ...(await fristStand({ frisch: true })) });
  } catch (e: any) {
    console.error("[ZENTRALE] frist:", e);
    res.status(500).json({ ok: false, error: "Der Stand der 24-Stunden-Regel ließ sich nicht rechnen." });
  }
});

router.post("/admin/postmeister/frist", async (req: Request, res: Response) => {
  if (typeof req.body?.altbestand !== "boolean") return res.status(400).json({ ok: false, error: "altbestand: true oder false." });
  try {
    const f = await import("../lib/fiaon-postmeister-frist");
    let erwartet = 0;
    if (req.body.altbestand === true) erwartet = (await f.altbestandAblegenStarten()).erwartet;
    else await f.altbestandSchalterSetzen(false);
    console.log(`[ZENTRALE] 24-Stunden-Regel: Altbestand ablegen ${req.body.altbestand ? `AN (${erwartet} werden abgelegt)` : "AUS"}`);
    res.json({ ok: true, erwartet, altbestandAblegen: req.body.altbestand === true });
  } catch (e: any) {
    console.error("[ZENTRALE] frist setzen:", e);
    res.status(500).json({ ok: false, error: "Der Schalter ließ sich nicht speichern — es bleibt, wie es war." });
  }
});

/** POST /admin/postmeister/aufholen {phase, tage, deckel} — der Berg. */
router.post("/admin/postmeister/aufholen", async (req: Request, res: Response) => {
  try {
    const { phaseOrdnen, phaseAntworten, aufholDeckel } = await import("../lib/fiaon-postmeister-aufholen");
    const phase = String(req.body?.phase || "ordnen");
    const deckelStandard = await aufholDeckel();

    if (phase === "antworten") {
      // Nur bediente Postfächer (E-171): Die Liste kam aus ALTEN Zeilen der
      // Datenbank — damit hätte der Antwort-Lauf auch in js@ weitergeschrieben,
      // obwohl das Postfach längst aus der Liste ist. Und der Gruß ist der
      // echte des Postfachs, nicht ein zusammengebauter.
      const gruesse: Record<string, string> = {};
      for (const adresse of postfachAdressen()) gruesse[adresse] = postfachGrussVorgabe(adresse);
      const erg = await phaseAntworten({ deckel: Math.min(60, Number(req.body?.deckel) || deckelStandard.antworten), gruesse });
      return res.json({ ok: true, phase, ...erg });
    }

    // E-171: Die Postfächer kommen aus der einen Liste, nicht mehr als fester
    // Text — hier stand js@fiaon.com noch drin, als es längst gestrichen war.
    const postfach = String(req.body?.postfach || "").trim();
    if (postfach && !wirdBedient(postfach)) {
      return res.status(400).json({ ok: false, error: `${postfach} wird vom Agenten nicht bedient.` });
    }
    const alle = postfach ? [postfach] : postfachAdressen();
    const staende = [];
    for (const p of alle) {
      const stand = await phaseOrdnen({
        postfach: p, gruss: `Freundliche Grüße\nIhr FIAON-Team\n${p} · fiaon.com`,
        tageZurueck: Math.min(3650, Number(req.body?.tage) || 365),
        deckel: Math.min(200, Number(req.body?.deckel) || deckelStandard.ordnen),
      }).catch((e: any) => ({ phase: "ordnen", postfach: p, gesehen: 0, neu: 0, beantwortet: 0, uebersprungen: { fehler: 1 }, fertig: false, fehlerText: String(e?.message || e).slice(0, 200) }));
      staende.push(stand);
    }
    res.json({ ok: true, phase: "ordnen", staende });
  } catch (e: any) {
    console.error("[ZENTRALE] aufholen:", e);
    res.status(500).json({ ok: false, error: String(e?.message || e).slice(0, 300) });
  }
});

/**
 * POST /admin/postmeister/altentwuerfe {schreiben, alle}
 * Die Entwürfe der ersten Fassung prüfen. `alle: true` verwirft sie ALLE, nicht
 * nur die mit Wortverstößen — sie sind samt und sonders ungedeckt (siehe die
 * Begründung an `altentwuerfePruefen`). Die Unterhaltungen werden dabei wieder
 * offen, der Aufhol-Lauf schreibt sie neu.
 */
router.post("/admin/postmeister/altentwuerfe", async (req: Request, res: Response) => {
  try {
    const { altentwuerfePruefen } = await import("../lib/fiaon-postmeister-aufholen");
    res.json({ ok: true, ...(await altentwuerfePruefen(req.body?.schreiben === true, req.body?.alle === true)) });
  } catch (e: any) {
    res.status(500).json({ ok: false, error: String(e?.message || e).slice(0, 300) });
  }
});

/** GET /admin/postmeister/rueckstand — wie viele warten noch? */
router.get("/admin/postmeister/rueckstand", async (_req: Request, res: Response) => {
  try {
    const { offeneUnterhaltungen } = await import("../lib/fiaon-postmeister-aufholen");
    const offen = await offeneUnterhaltungen(500);
    const jeLage: Record<string, number> = {};
    for (const o of offen) {
      const k = o.gekuendigt_am ? "gekuendigt" : (o.payment_status ?? "ohne Bestellung");
      jeLage[k] = (jeLage[k] || 0) + 1;
    }
    res.json({ ok: true, offen: offen.length, jeLage, aelteste: offen[offen.length - 1]?.empfangen_am ?? null });
  } catch (e: any) {
    res.status(500).json({ ok: false, error: String(e?.message || e).slice(0, 300) });
  }
});

export default router;
