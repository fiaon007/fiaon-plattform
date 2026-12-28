// ═══════════════════════════════════════════════════════════════════════════
// GLOBAL-MANDAT OHNE RECHNUNG — „PRIVATMANDAT“ (E-571, 14.12.2026) — Server
//
// Justin: ein Global-Mandat, das FIAON ohne Rechnung führt — sonst genau wie jedes andere Mandat (Chefbüro, Office,
// Portal, Stationen, Dokumente, Nachrichten, Fristen, Zugänge). Regeln und Texte: shared/fiaon-global-privatmandat.ts.
//
// ── WAS DIE ANLAGE SCHREIBT (eine Transaktion) ───────────────────────────────
//   fiaon_applications      eine Zeile mit derselben ref (ohne sie: 404 in Chefbüro, Stationen, Dokumenten und Portal —
//                           lageLesen braucht sie): type business, status submitted, pack_key global_individuell,
//                           payment_status 'ohne_rechnung', amount_due leer, keine Rechnungsnummer, person_id leer,
//                           assigned_agent_id leer. Den Verwendungszweck setzt der Trigger der Tabelle (Pflichtspalte) —
//                           er wird nirgends gezeigt, und eine Rechnung entsteht dazu nie (ensureInvoiceNumber verweigert sie).
//   fiaon_global_auftraege  die Akte: status 'gestartet', gestartet_am jetzt, bezahlt_am leer, quelle 'privatmandat',
//                           bestaetigungen { ohneRechnung, firmenangebot, privatmandat, grund, personen … },
//                           zuständig = die übergebene Person, gesellschaft (Wunschname, Bundesstaat, Form, Gegenstand),
//                           formular_angaben.mitglieder (Name, Anschrift, Anteil, E-Mail — für Operating Agreement & Co.).
//
// ── WAS BEWUSST NICHT PASSIERT ───────────────────────────────────────────────
//   Kein Loopback auf POST /application (dort sitzen Personenbindung und Lead-Konversion), keine Bestellung
//   (bestellungFuerAntrag), keine Rechnung, kein Round-Robin, keine Mail — weder an den Kunden noch ans Team. Die Zugänge
//   entstehen mit Einladungs-LINK (nurLink): Die Leitung schickt ihn persönlich.
//
// ── DANACH (gleiche Datei, eigene Funktion) ──────────────────────────────────
//   globalPrivatMandatErgaenzen: Reisepässe aus einem Gründungsbogen (intern, unsichtbar für den Kunden), US-Telefonnummer
//   (Station „adresse“), Dokumente (z. B. Infomaterial als PDF), Stationen mit Status/Hinweis — alles über die vorhandenen
//   Plattform-Funktionen (globalMandatDokument, globalStationSpeichern).
// ═══════════════════════════════════════════════════════════════════════════
import { randomBytes } from "node:crypto";
import { sqlPool } from "./db-pool";
import {
  PRIVATMANDAT_FASSUNG, PRIVATMANDAT_PAKET, PRIVATMANDAT_QUELLE, PRIVATMANDAT_WORTE, PRIVATMANDAT_ZAHLSTATUS,
  istPrivatmandat, privatAnschriftZeile, privatMandatPruefen, privatMitglieder, privatName, type PrivatPerson,
} from "@shared/fiaon-global-privatmandat";

export interface PrivatAgent { id: number; name: string }
export interface PrivatZugang {
  email: string; name: string; kontoId: number; status: "eingeladen" | "aktiv" | "gesperrt";
  /** Der Einladungslink „Zugang einrichten“ (7 Tage, einmal verwendbar) — null, wenn der Zugang schon eingerichtet ist. */
  link: string | null; gueltigBis: string | null;
}
export type PrivatFehler = { ok: false; status: number; error: string; feld?: string };
export interface PrivatAnlageErgebnis { ok: true; ref: string; schon: boolean; zugaenge: PrivatZugang[]; meldung: string }

/**
 * E-646 (28.12.2026): Das Mandat hat doch einen unterschriebenen Vertrag (Folgevertrag) — Vertrag, Unterschriftstag und Angebot stehen
 * dann in der Akte, und das Angebot bekommt in DERSELBEN Transaktion seine Akte (auftrag_ref). Ohne diese Angabe läuft die Anlage wie immer.
 */
export interface PrivatVertrag {
  angebotId: number; fassung: string; unterschriebenAm: Date; pdf: Buffer | null; hash: string | null; ip: string | null; userAgent: string | null;
  personId: number | null; quelle: string; bestaetigungen: Record<string, unknown>;
  paketName: string; begruessung: string; vermerk: string;
  /** false = noch kein Start (Beginn erst nach der Widerrufsfrist): Etappe 0, keine Zeile „Ihr Auftrag ist gestartet“. */
  start: boolean;
}

const nein = (status: number, error: string, feld?: string): PrivatFehler => ({ ok: false, status, error, ...(feld ? { feld } : {}) });

/** Gibt es die zuständige Person, und darf sie eine Akte führen (aktiv, nicht gesperrt)? Die Leitungs-Anmeldung zählt mit. */
async function agentPruefen(id: unknown): Promise<PrivatAgent | null> {
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) return null;
  const [a] = (await sqlPool`
    SELECT id, name FROM fiaon_agents WHERE id = ${n} AND COALESCE(active, TRUE) AND zugang_gesperrt_am IS NULL LIMIT 1`.catch(() => [])) as any[];
  return a ? { id: Number(a.id), name: String(a.name || `Mitarbeiter ${a.id}`) } : null;
}

/** Zwei gleichzeitige Aufrufe für dasselbe Mandat warten aufeinander (zusätzlich zur Datenbank-Sperre). */
const laufend = new Map<string, Promise<PrivatAnlageErgebnis | PrivatFehler>>();

/**
 * Legt ein Global-Mandat OHNE Rechnung an — oder findet es (gleiche Adresse des Ansprechpartners und gleicher Wunschname).
 * `agent` ist die zuständige Person (fiaon_global_auftraege.zustaendig_agent_id); ohne gültige Person keine Anlage.
 * Wiederholbar: Ein zweiter Aufruf legt nichts doppelt an, verknüpft fehlende Zugänge nach und gibt die Links erneut aus
 * (mit der BESTEHENDEN Einladungsmarke — ein schon verschickter Link bleibt gültig).
 */
export async function globalPrivatMandatAnlegen(roh: unknown, agentRoh: { id: number; name?: string }, vertrag?: PrivatVertrag): Promise<PrivatAnlageErgebnis | PrivatFehler> {
  const p = privatMandatPruefen(roh);
  if (!p.ok) return nein(400, p.error, p.feld);
  const agent = await agentPruefen(agentRoh?.id);
  if (!agent) return nein(400, "Die zuständige Person gibt es nicht, oder sie ist nicht aktiv bzw. gesperrt.", "zustaendigAgentId");
  const schluessel = vertrag ? `angebot|${vertrag.angebotId}` : `${p.daten.ansprechpartner.email}|${p.daten.gesellschaft.wunschname.toLowerCase()}`;
  const schon = laufend.get(schluessel);
  if (schon) return schon;
  const lauf = anlegen(p.daten, agent, vertrag).finally(() => laufend.delete(schluessel));
  laufend.set(schluessel, lauf);
  return lauf;
}

async function anlegen(d: import("@shared/fiaon-global-privatmandat").PrivatMandatEingabe, agent: PrivatAgent, vertrag?: PrivatVertrag): Promise<PrivatAnlageErgebnis | PrivatFehler> {
  // Schema wie bei jedem Mandat (Akte, Bereich, Mandat, Formular-Angaben, Zugänge).
  const { ensureGlobalMandat } = await import("./fiaon-global-mandat");
  await ensureGlobalMandat();
  const { ensureUnterschrift } = await import("./fiaon-global-unterschrift");
  await ensureUnterschrift();
  const { ensureGlobalKonto } = await import("./fiaon-global-konto");
  await ensureGlobalKonto();

  const ap = d.ansprechpartner;
  const personen: PrivatPerson[] = [ap, ...d.weitere];
  const name = privatName(ap);
  const land = ap.anschrift?.land ?? "DE";
  const jetzt = new Date();
  const firma = {
    art: "privat", land, name, rechtsform: "Privatperson", registergericht: null, registernummer: null,
    strasse: ap.anschrift?.strasse ?? "", plz: ap.anschrift?.plz ?? "", ort: ap.anschrift?.ort ?? "", ustId: null, website: null, quelleRegister: null,
  };
  const ansprechpartner = { anrede: ap.anrede, vorname: ap.vorname, nachname: ap.nachname, funktion: "Privatperson", email: ap.email, telefon: ap.telefon ?? "" };
  const bestaetigungen = {
    ohneRechnung: true, privatmandat: true,
    // Die Wand der Automatik-Mails (firmaGlobalMailSperre): an dieses Mandat geht keine automatische Mail.
    firmenangebot: true,
    grund: d.grund, fassung: PRIVATMANDAT_FASSUNG, angelegtVon: agent.name, am: jetzt.toISOString(),
    personen: personen.map((x) => ({ name: privatName(x), anrede: x.anrede, email: x.email, sprache: x.sprache, anschrift: privatAnschriftZeile(x.anschrift) })),
    ...(vertrag ? { ...vertrag.bestaetigungen, fassung: vertrag.fassung } : {}),
  };
  const gesellschaft = {
    name: d.gesellschaft.wunschname, form: d.gesellschaft.form, bundesstaat: d.gesellschaft.bundesstaat,
    // Wie beim Begleitvertrag (E-399): der Wunschname ist vorgemerkt, bis die Station „Name geprüft“ erledigt ist.
    geprueft: false,
    ...(d.gesellschaft.gegenstand ? { gegenstand: d.gesellschaft.gegenstand } : {}),
  };
  const mitglieder = privatMitglieder(personen);
  const angaben = { ...(mitglieder ? { mitglieder } : {}), ...(d.gesellschaft.zweckEn ? { zweck: d.gesellschaft.zweckEn } : {}) };

  const erg = await sqlPool.begin(async (tx: any) => {
    await tx`SET LOCAL lock_timeout = '5s'`;
    await tx`SELECT pg_advisory_xact_lock(hashtext(${`global-privatmandat:${ap.email}`}))`;
    if (vertrag) {
      // Folgevertrag (E-646): Das Angebot ist der Schlüssel — dieselbe Unterschrift legt nie eine zweite Akte an.
      const [v] = (await tx`SELECT ref FROM fiaon_global_auftraege WHERE angebot_id = ${vertrag.angebotId} ORDER BY created_at ASC LIMIT 1`) as any[];
      if (v) {
        await tx`UPDATE fiaon_global_angebote SET auftrag_ref = ${String(v.ref)}, updated_at = NOW() WHERE id = ${vertrag.angebotId} AND auftrag_ref IS NULL`;
        return { ref: String(v.ref), schon: true };
      }
    }
    const [da] = vertrag ? [] : (await tx`
      SELECT ref FROM fiaon_global_auftraege
       WHERE quelle = ${PRIVATMANDAT_QUELLE} AND LOWER(COALESCE(email, '')) = ${ap.email}
         AND LOWER(COALESCE(gesellschaft->>'name', '')) = ${d.gesellschaft.wunschname.toLowerCase()} AND status <> 'storniert'
       ORDER BY created_at ASC LIMIT 1`) as any[];
    if (da) return { ref: String(da.ref), schon: true };
    const ref = `FIAON-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString("hex").slice(0, 4).toUpperCase()}`;
    // Die Bestellzeile ohne Bestellung: kein Betrag (die Katalog-Wand prüft nur Zeilen MIT Betrag), keine Rechnungsnummer,
    // keine Person. payment_reference NULL → der Trigger fiaon_verwendungszweck_setzen füllt die Pflichtspalte.
    await tx`
      INSERT INTO fiaon_applications (ref, type, status, current_step, pack_key, pack_name, first_name, last_name, contact_name,
                                      email, contact_email, billing_email, contact_phone, street, zip, city, country,
                                      payment_status, payment_reference, amount_due, currency, submitted_at, admin_note, created_at, updated_at)
      VALUES (${ref}, 'business', 'submitted', 6, ${PRIVATMANDAT_PAKET}, ${vertrag?.paketName ?? PRIVATMANDAT_WORTE[d.sprache].paketName}, ${ap.vorname}, ${ap.nachname}, ${name},
              ${ap.email}, ${ap.email}, ${ap.email}, ${ap.telefon}, ${ap.anschrift?.strasse ?? null}, ${ap.anschrift?.plz ?? null}, ${ap.anschrift?.ort ?? null}, ${land},
              ${PRIVATMANDAT_ZAHLSTATUS}, ${null}, ${null}, 'EUR', NOW(), ${vertrag?.vermerk ?? `Global-Mandat ohne Rechnung (E-571) — angelegt von ${agent.name}`}, NOW(), NOW())`;
    await tx`
      INSERT INTO fiaon_global_auftraege
        (ref, paket_key, land, firma, ansprechpartner, ust_id, bestaetigungen, vertrag_version, vertrag_sprache, unterschrieben_am,
         quelle, status, firma_name, email, rechnung_ust_modus, zustaendig_agent_id, gestartet_am, bezahlt_am, person_id,
         gesellschaft, formular_angaben, portal_neu_am, portal_neu_von)
      VALUES
        (${ref}, ${PRIVATMANDAT_PAKET}, ${land}, ${tx.json(firma)}, ${tx.json(ansprechpartner)}, ${null}, ${tx.json(bestaetigungen)}, ${vertrag?.fassung ?? PRIVATMANDAT_FASSUNG}, ${d.sprache}, ${vertrag?.unterschriebenAm ?? null},
         ${vertrag?.quelle ?? PRIVATMANDAT_QUELLE}, 'gestartet', ${name}, ${ap.email}, 'none', ${agent.id}, NOW(), ${null}, ${vertrag?.personId ?? null},
         ${tx.json(gesellschaft)}, ${Object.keys(angaben).length ? tx.json(angaben) : null}, NOW(), ${agent.name})`;
    if (vertrag) {
      await tx`
        UPDATE fiaon_global_auftraege SET angebot_id = ${vertrag.angebotId}, vertrag_pdf = ${vertrag.pdf}, doc_hash = ${vertrag.hash}, ip = ${vertrag.ip}, user_agent = ${vertrag.userAgent}
         WHERE ref = ${ref}`;
      await tx`UPDATE fiaon_global_angebote SET auftrag_ref = ${ref}, updated_at = NOW() WHERE id = ${vertrag.angebotId}`;
    }
    return { ref, schon: false };
  });
  const ref = erg.ref;

  const { verlaufSchreiben, globalStartVermerken } = await import("./fiaon-global-bereich");
  if (!erg.schon) {
    await verlaufSchreiben(ref, {
      art: "akte", sichtbar: false, agentId: agent.id,
      text: vertrag ? `${vertrag.vermerk}. Keine Bestellung, keine Rechnung; ${d.gesellschaft.wunschname} ${d.gesellschaft.form} (${d.gesellschaft.bundesstaat}).` : `Mandat ohne Rechnung angelegt (${agent.name}) — Grund: ${d.grund}. Keine Bestellung, keine Rechnung, keine Mail; ${personen.length} ${personen.length === 1 ? "Person" : "Personen"}, ${d.gesellschaft.wunschname} ${d.gesellschaft.form} (${d.gesellschaft.bundesstaat}).`,
    });
    // Die sichtbare Begrüßung — ohne Interna.
    await verlaufSchreiben(ref, { art: "begruessung", sichtbar: true, text: vertrag?.begruessung ?? PRIVATMANDAT_WORTE[d.sprache].begruessung });
    // Etappe 1 („Gründung und Dokumente“) mit der Zeile „Ihr Auftrag ist gestartet.“ — derselbe Weg wie nach einer Zahlung.
    if (vertrag?.start !== false) await globalStartVermerken(ref);
    const { globalVerlauf } = await import("./fiaon-global-auftrag");
    await globalVerlauf(ref, vertrag ? `FIAON Global: ${vertrag.vermerk} — keine Bestellung, keine Rechnung.` : `FIAON Global: Mandat ohne Rechnung angelegt (${agent.name}) — keine Bestellung, keine Rechnung, keine Mail.`);
  }

  // Die Zugänge — je Person ein Konto, verknüpft mit dieser Akte, Einladung nur als Link.
  const zugaenge: PrivatZugang[] = [];
  for (const x of personen) zugaenge.push(await zugangFuer(ref, x, agent));

  // Die Befugnisse (eigenes Dokument, jede Person unterschreibt) — sonst entstünden sie erst beim ersten Öffnen des Portals.
  const { ergaenzungSicherstellen } = await import("./fiaon-global-unterschrift");
  await ergaenzungSicherstellen(ref);

  return {
    ok: true, ref, schon: erg.schon, zugaenge,
    meldung: erg.schon
      ? `Das Mandat gibt es schon (${ref}) — nichts doppelt angelegt; Zugänge geprüft, Links neu ausgegeben.`
      : `Mandat ${ref} ohne Rechnung angelegt — ${zugaenge.length} ${zugaenge.length === 1 ? "Zugang" : "Zugänge"}, keine Mail.`,
  };
}

/** Konto sicherstellen, mit der Akte verknüpfen, Einladungslink ausgeben (ohne Mail). */
async function zugangFuer(ref: string, x: PrivatPerson, agent: PrivatAgent): Promise<PrivatZugang> {
  const K = await import("./fiaon-global-konto");
  const konto = await K.kontoSicherstellen({
    email: x.email, name: privatName(x), anrede: x.anrede || null, nachname: x.nachname, firma: null, sprache: x.sprache,
    refs: [{ art: "auftrag", ref }],
  }, PRIVATMANDAT_QUELLE);
  const basis = { email: konto.email, name: privatName(x), kontoId: konto.id, status: konto.status };
  if (konto.status !== "eingeladen") return { ...basis, link: null, gueltigBis: null };
  if (!konto.einladung_nonce) {
    const e = await K.einladungSenden(konto.id, { von: agent.name, nurLink: true });
    return { ...basis, link: e.ok ? e.link ?? null : null, gueltigBis: e.gueltigBis ?? null };
  }
  // Schon einmal eingeladen: dieselbe Marke weiterverwenden — ein verschickter Link bleibt gültig, der neue gilt wieder 7 Tage.
  const R = await import("./fiaon-global-konto-regeln");
  const { KONTO_EINLADUNG_TAGE } = await import("@shared/fiaon-global-konto");
  const { absoluteUrl } = await import("../fiaon-base-url");
  const ttl = KONTO_EINLADUNG_TAGE * 864e5;
  const link = absoluteUrl(K.kontoZugangPfad(konto.sprache, "einladung", R.kontoLinkErzeugen("einladung", konto.id, konto.einladung_nonce, ttl)));
  await K.kontoProtokoll({ kontoId: konto.id, ereignis: "einladung_link", details: { von: agent.name, versand: "von Hand (persönliche Mail)", wiederholt: true, ref } });
  return { ...basis, link, gueltigBis: new Date(Date.now() + ttl).toISOString() };
}

// ═══ ERGÄNZEN: Reisepässe, US-Telefon, Dokumente, Stationen ═══════════════════════════════════════════════════
export interface PrivatErgaenzungEin {
  /** Kennung eines Gründungsbogens (GB-…): die Reisepass-Bilder seiner Mitglieder als interne Dokumente ablegen. */
  passAusBogen?: string | null;
  /** US-Telefonnummer der Gesellschaft → Station „adresse“ (gesellschaft_plus.usTelefon). */
  usTelefon?: string | null;
  /** Dokumente, die FIAON ablegt (Inhalt schon gelesen). sichtbar = der Kunde sieht es; nie eine Mail. */
  dokumente?: { inhalt: Buffer; dateiname: string; titel: string; art: string; sichtbar: boolean }[];
  /** Stationen mit Status, Hinweis (sieht der Kunde), internem Vermerk; still = keine sichtbare Zeile „Erledigt: …“. */
  stationen?: { schluessel: string; status?: string; hinweis?: string | null; intern?: string | null; datum?: string | null; still?: boolean }[];
}
export interface PrivatErgaenzung { schritte: { was: string; ok: boolean; meldung: string }[] }

/** Nur für ein Mandat ohne Rechnung. Jeder Schritt über die Plattform-Funktion; ein Fehler hält die übrigen nicht an. */
export async function globalPrivatMandatErgaenzen(ref: string, ein: PrivatErgaenzungEin, agentRoh: { id: number; name?: string }): Promise<{ ok: true; ergaenzung: PrivatErgaenzung } | PrivatFehler> {
  const agent = await agentPruefen(agentRoh?.id);
  if (!agent) return nein(400, "Die Person, die einträgt, gibt es nicht, oder sie ist nicht aktiv bzw. gesperrt.", "agentId");
  const { ensureGlobalMandat, globalMandatDokument, globalStationSpeichern } = await import("./fiaon-global-mandat");
  await ensureGlobalMandat();
  const [g] = (await sqlPool`SELECT ref, bestaetigungen, status FROM fiaon_global_auftraege WHERE ref = ${ref} LIMIT 1`) as any[];
  if (!g) return nein(404, "Diesen Auftrag gibt es nicht.");
  if (!istPrivatmandat(g.bestaetigungen)) return nein(409, "Das ist kein Mandat ohne Rechnung — dieses Werkzeug ergänzt nur Privatmandate.");
  const schritte: PrivatErgaenzung["schritte"] = [];
  const merke = (was: string, r: { ok: boolean; error?: string; meldung?: string }) => schritte.push({ was, ok: r.ok, meldung: r.ok ? String(r.meldung ?? "ok") : String(r.error ?? "Fehler") });

  if (ein.passAusBogen) {
    const GB = await import("./fiaon-global-gruendungsbogen");
    const id = await GB.gbChefIdAusKennung(String(ein.passAusBogen));
    const detail = id ? await GB.gbChefDetail(id) : null;
    if (!id || !detail || !detail.ok) merke(`Reisepässe aus ${ein.passAusBogen}`, { ok: false, error: "Diesen Gründungsbogen gibt es nicht." });
    else {
      for (const m of (detail as any).mitglieder as any[]) {
        const wer = [m.angaben?.vornamen, m.angaben?.nachname].map((x: unknown) => String(x ?? "").trim()).filter(Boolean).join(" ")
          || String(m.anzeigename ?? "").replace(/^(Herr|Frau)\s+/, "").trim();
        if (!m.reisepass) { merke(`Reisepass – ${wer}`, { ok: false, error: "Im Gründungsbogen liegt kein Reisepass." }); continue; }
        const datei = await GB.gbChefDatei(id, Number(m.id), "reisepass");
        if (!datei.ok) { merke(`Reisepass – ${wer}`, datei); continue; }
        const r = await globalMandatDokument(ref, {
          art: "reisepass", datei: { buffer: Buffer.from(datei.inhalt), originalname: String(datei.name || "Reisepass") }, titel: `Reisepass – ${wer}`,
          sichtbar: false, mitteilen: false, unterschrift: false,
        }, agent);
        merke(`Reisepass – ${wer}`, r);
      }
    }
  }
  if (ein.usTelefon) {
    const r = await globalStationSpeichern(ref, { schluessel: "adresse", werte: { usTelefon: ein.usTelefon } }, agent);
    merke("US-Telefonnummer (Station „adresse“)", r);
  }
  for (const dok of ein.dokumente ?? []) {
    const r = await globalMandatDokument(ref, {
      art: dok.art, datei: { buffer: dok.inhalt, originalname: dok.dateiname }, titel: dok.titel, sichtbar: dok.sichtbar, mitteilen: false, unterschrift: false,
    }, agent);
    merke(`Dokument „${dok.titel}“`, r);
  }
  for (const s of ein.stationen ?? []) {
    const eingabe: Record<string, unknown> = { schluessel: s.schluessel };
    if (s.status !== undefined) eingabe.status = s.status;
    if (s.hinweis !== undefined) eingabe.hinweis = s.hinweis;
    if (s.intern !== undefined) eingabe.intern = s.intern;
    if (s.datum !== undefined) eingabe.datum = s.datum;
    const r = await globalStationSpeichern(ref, eingabe, agent, { still: s.still === true });
    merke(`Station „${s.schluessel}“`, r);
  }
  return { ok: true, ergaenzung: { schritte } };
}
