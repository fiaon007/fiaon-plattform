// ═══════════════════════════════════════════════════════════════════════════
// E-670 (30.12.2026): DIE ANRUFLISTE IM BACK OFFICE — Datenbank-Teil
//
//   anruflisteLesen()    die Blöcke der Startansicht (nur lesen); E-680: auch „Glückwunsch-Anrufe“ (server/lib/fiaon-annahme-anruf.ts)
//   anruflisteGruppe()   E-680: „WhatsApp-Gruppe steht“ / „möchte keine Gruppe“
//   anruflisteKontakt()  das Ergebnis eines Anrufs: erst an die Quelle (Auftrag oder Prüfungsseite samt Karte), dann an die Aufgabe
//   anruflisteMail()     „noch einmal per E-Mail“ — bei Prüfungen die freigegebene Prüf-Mail (E-597), bei Rechnungen eine eigene kurze Mail
//                        (Schalter anrufliste_rechnung_mail_an, Vorgabe aus)
//
// DAS RECHT HÄNGT AN DER AUFGABE: Jede Schreibstelle lädt sie mit `zustaendig_agent_id = die angemeldete Person` und liest den Kunden
// NUR aus ihrem Schlüssel. Eine Nummer aus der Anfrage öffnet nichts anderes. Regeln und Sätze: shared/fiaon-anrufliste.ts.
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { berlinToday } from "./fiaon-time";
import {
  ANRUFLISTE_VORNE, ANRUF_TEXT, RECHNUNG_MAIL_SCHALTER, anruflisteSchluesselLesen, anrufErgebnisLesen, anrufIstDran, anrufOrdnen, anrufSatz, anrufTag,
  anrufTextLesen, anrufWahlen, rechnungNochmalMail, type AnrufKarte, type AnrufSorte,
} from "../../shared/fiaon-anrufliste";
import { ANNAHME_ACHTUNG, VERPASST_OHNE } from "../../shared/fiaon-annahme-anruf";
import { zeileLeer, type StartBlock, type StartZeile } from "../../shared/fiaon-global-start";

type Wer = { id: number; name: string };
type Erg<T> = ({ ok: true } & T) | { ok: false; status: number; error: string; feld?: string };
const nein = (status: number, error: string, feld?: string) => ({ ok: false as const, status, error, ...(feld ? { feld } : {}) });

function objekt(roh: unknown): Record<string, any> {
  let v: unknown = roh;
  for (let i = 0; i < 2 && typeof v === "string"; i++) { try { v = JSON.parse(v); } catch { return {}; } }
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, any>) : {};
}
const vorname = (n: unknown): string => String(n ?? "").trim().split(/\s+/)[0] || "";
/** Eine Nummer, die mit der Ländervorwahl beginnt, aber ohne „+“ gespeichert ist, bekommt es (sonst wählt das Telefon sie als Inlandsnummer). */
const nummer = (roh: unknown): string | null => {
  const s = String(roh ?? "").trim();
  if (!s) return null;
  return /^[1-9]\d{9,14}$/.test(s.replace(/\s/g, "")) ? `+${s.replace(/\s/g, "")}` : s;
};
const ziffern = (n: unknown): string => String(n ?? "").replace(/\D/g, "").slice(-9);
const gleicheNr = (a: unknown, b: unknown): boolean => ziffern(a).length >= 7 && ziffern(a) === ziffern(b);
const uhr = (d: unknown): string => {
  const teile = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(d as string));
  const t = (a: string) => teile.find((x) => x.type === a)?.value ?? "";
  return `${t("day")}.${t("month")}. um ${t("hour")}:${t("minute")} Uhr`;
};
const rechnungMailAn = async (): Promise<boolean> =>
  ["1", "an", "true", "ja"].includes(String(((await sqlPool`SELECT value FROM fiaon_settings WHERE key = ${RECHNUNG_MAIL_SCHALTER} LIMIT 1`.catch(() => [])) as any[])[0]?.value ?? "").trim().toLowerCase());

/** Wer hilft weiter, wenn der Kunde eine Frage hat? Die für FIAON Global zuständige Person aus den Einstellungen (nie ein Name im Code). */
async function helferLesen(): Promise<Wer | null> {
  const [a] = (await sqlPool`
    SELECT a.id, a.name FROM fiaon_settings s JOIN fiaon_agents a ON a.id::text = TRIM(s.value)
     WHERE s.key = 'global_zustaendig_agent_id' AND COALESCE(a.active, TRUE) LIMIT 1`.catch(() => [])) as any[];
  return a ? { id: Number(a.id), name: String(a.name) } : null;
}

// ── 1. Lesen ────────────────────────────────────────────────────────────────
interface Zeile { id: number; faelligAm: string | null; heuteVersucht: boolean; versuche: number; sorte: AnrufSorte; zeile: StartZeile; /** E-680: Ende der Frist — die knappste zuerst. */ rang?: number }
export async function anruflisteLesen(agentId: number, heute: string, /** E-688: nur die Startseite braucht, was „Nicht erreicht“ schicken würde. */ mitVerpasst = false): Promise<{ bloecke: StartBlock[]; ids: number[]; dran: number }> {
  const rows = (await sqlPool`
    SELECT t.id, t.schluessel, t.text, t.faellig_am::text AS faellig_am,
           (SELECT COUNT(*)::int FROM fiaon_betreiber_todo_beitraege b WHERE b.todo_id = t.id AND b.text LIKE 'Anruf: Nicht erreicht%') AS versuche,
           EXISTS (SELECT 1 FROM fiaon_betreiber_todo_beitraege b WHERE b.todo_id = t.id AND b.text LIKE 'Anruf: Nicht erreicht%'
                    AND (b.created_at AT TIME ZONE 'Europe/Berlin')::date = ${heute}::date) AS heute_versucht,
           (SELECT json_agg(x) FROM (SELECT b.text, b.created_at FROM fiaon_betreiber_todo_beitraege b
                                      WHERE b.todo_id = t.id AND (b.text LIKE 'Anruf: %' OR b.text LIKE 'Mail: %' OR b.text LIKE 'WhatsApp: %') ORDER BY b.created_at DESC, b.id DESC LIMIT 4) x) AS verlauf,
           CASE WHEN t.schluessel LIKE 'global:anrufliste:annahme:%' THEN (SELECT json_agg(b.text) FROM fiaon_betreiber_todo_beitraege b WHERE b.todo_id = t.id AND (b.text LIKE 'Anruf: %' OR b.text LIKE 'Gruppe: %')) END AS alles
      FROM fiaon_betreiber_todos t
     WHERE t.zustaendig_art = 'agent' AND t.zustaendig_agent_id = ${agentId} AND t.status <> 'erledigt' AND t.schluessel LIKE ${`${ANRUFLISTE_VORNE}%`}
     ORDER BY t.id LIMIT 200`) as any[];
  if (!rows.length) return { bloecke: [], ids: [], dran: 0 };
  const alle = rows.map((r) => ({ r, k: anruflisteSchluesselLesen(r.schluessel) })).filter((x) => x.k);
  const refs = alle.map((x) => x.k!.ref).filter(Boolean) as string[];
  const nrs = alle.map((x) => x.k!.angebotId).filter(Boolean) as number[];
  const [auftraege, seiten, helfer, mitRechnungsMail] = await Promise.all([
    refs.length ? sqlPool`
      SELECT g.ref, g.ansprechpartner, a.person_id, a.contact_name, COALESCE(a.contact_email, a.email) AS email, a.payment_status, a.paid_at, a.cancelled_at
        FROM fiaon_global_auftraege g JOIN fiaon_applications a ON a.ref = g.ref WHERE g.ref = ANY(${refs})` as unknown as Promise<any[]> : Promise.resolve([] as any[]),
    nrs.length ? sqlPool`SELECT id, status, kunde, person_id, gueltig_bis::text AS gueltig_bis, parameter->>'pruefVorbehalt' AS vorbehalt FROM fiaon_global_angebote WHERE id = ANY(${nrs})` as unknown as Promise<any[]> : Promise.resolve([] as any[]),
    helferLesen(), rechnungMailAn(),
  ]);
  const annahmen = alle.filter((x) => x.k!.sorte === "annahme");
  const glueckwunsch = annahmen.length ? await import("./fiaon-annahme-anruf").then((m) => m.annahmeKarten(annahmen.map(({ r, k }) => ({ ref: k!.ref!, beitraege: (Array.isArray(r.alles) ? r.alles : []) as string[] })), new Date(), mitVerpasst)) : null;
  // Die Karte im Raum Firmen (gleiche E-Mail oder Person) — nur, wenn dort dieselbe Nummer steht: Sonst nimmt das Telefon sie nicht an.
  const mails = seiten.map((s) => String(objekt(s.kunde).email ?? "").trim().toLowerCase()).filter(Boolean);
  const personen = seiten.map((s) => Number(s.person_id)).filter((n) => n > 0);
  const karten = seiten.length ? (await sqlPool`
    SELECT id, LOWER(TRIM(COALESCE(email, ''))) AS email, telefon, person_id FROM fiaon_firmen_leads
     WHERE LOWER(TRIM(COALESCE(email, ''))) = ANY(${mails}) OR person_id = ANY(${personen}) ORDER BY updated_at DESC NULLS LAST, id DESC`.catch(() => [])) as any[] : [];
  const jeRef = new Map(auftraege.map((a) => [String(a.ref), a])), jeNr = new Map(seiten.map((s) => [Number(s.id), s]));
  const zeilen: Zeile[] = [];
  for (const { r, k } of alle) {
    if (k!.sorte === "annahme") {
      const g = glueckwunsch?.get(k!.ref!);
      if (!g || g.fertig) continue;
      const c = g.karte; const tag = /^\d{4}-\d{2}-\d{2}/.test(String(r.faellig_am ?? "")) ? String(r.faellig_am).slice(0, 10) : null;
      const erreicht = c.erreicht;
      // Ein vereinbarter Tag zählt erst, wenn die Gruppe geklärt ist — vorher ist heute noch etwas zu tun.
      const spaeter = !!tag && tag > heute && c.versucht && (!erreicht || !!c.gruppe.erledigt); const versuche = Number(r.versuche) || 0;
      const verlauf = (Array.isArray(r.verlauf) ? r.verlauf : []) as { text: string; created_at: string }[]; const mail = verlauf.find((v) => v.text.startsWith("Mail: "));
      const ueber = !c.versucht && Date.now() > g.frist.getTime();
      zeilen.push({
        id: Number(r.id), faelligAm: spaeter ? tag : null, heuteVersucht: false, versuche, sorte: "annahme", rang: g.frist.getTime(),
        zeile: {
          ...zeileLeer(`r${r.id}`),
          marke: spaeter ? anrufTag(tag!) : ueber ? "überfällig" : !c.versucht ? c.fristText : erreicht && !c.gruppe.erledigt ? "Gruppe fehlt" : erreicht ? "Zahlung offen" : `${versuche || 1}× versucht`,
          markeTon: spaeter ? "still" : ueber ? "rot" : c.versucht ? "warn" : "blau",
          titel: g.name, text: verlauf.find((v) => v.text.startsWith("Anruf: "))?.text.replace(/^Anruf: /, "").slice(0, 160) ?? "Angenommen. Jetzt anrufen und gratulieren.",
          anruf: {
            todoId: Number(r.id), sorte: "annahme", name: g.name, telefon: nummer(g.telefon), helfer: "", personId: g.personId, firmaId: null, angebotId: null,
            // Die Hinweise kommen aus dem Code, nicht aus dem gespeicherten Text: So gilt eine neue Regel sofort auch für ältere Aufgaben.
            ...anrufTextLesen(r.text), achtung: ANNAHME_ACHTUNG, mail: g.email && mitRechnungsMail && !c.bezahlt ? { an: g.email, zuletzt: mail ? uhr(mail.created_at) : null } : null,
            verlauf: verlauf.map((v) => `${uhr(v.created_at)}: ${v.text.replace(/^(Anruf|Mail): /, "")}`), annahme: c,
          },
        },
      });
      continue;
    }
    const sorte = k!.sorte, a = k!.ref ? jeRef.get(k!.ref) : jeNr.get(k!.angebotId!);
    if (!a) continue;
    // Bezahlt, storniert, Prüfung gestartet oder zurückgezogen: Hier ist kein Anruf mehr nötig — die Zeile verschwindet von selbst.
    if (sorte === "rechnung" ? !!a.paid_at || !!a.cancelled_at || String(a.payment_status) === "paid" : !["offen", "abgelaufen"].includes(String(a.status))) continue;
    const p = objekt(sorte === "rechnung" ? a.ansprechpartner : a.kunde);
    const name = `${p.vorname ?? ""} ${p.nachname ?? ""}`.trim() || String(a.contact_name ?? "").trim() || "Kunde";
    const email = String(p.email ?? a.email ?? "").trim().toLowerCase();
    const faelligAm = /^\d{4}-\d{2}-\d{2}/.test(String(r.faellig_am ?? "")) ? String(r.faellig_am).slice(0, 10) : null;
    const verlauf = (Array.isArray(r.verlauf) ? r.verlauf : []) as { text: string; created_at: string }[];
    const mail = verlauf.find((v) => v.text.startsWith("Mail: "));
    const t = anrufTextLesen(r.text), spaeter = !!faelligAm && faelligAm > heute, versuche = Number(r.versuche) || 0;
    const bis = sorte === "pruefung" && a.gueltig_bis ? String(a.gueltig_bis).slice(0, 10) : null;
    const letzte = verlauf.find((v) => v.text.startsWith("Anruf: "));
    const firma = sorte === "pruefung" ? karten.find((f) => gleicheNr(f.telefon, p.telefon) && ((email && f.email === email) || (a.person_id != null && Number(f.person_id) === Number(a.person_id)))) : null;
    const karte: AnrufKarte = {
      todoId: Number(r.id), sorte, name, telefon: nummer(p.telefon), helfer: vorname(helfer?.name),
      personId: a.person_id != null ? Number(a.person_id) : null, firmaId: firma ? Number(firma.id) : null, angebotId: sorte === "pruefung" && !firma ? Number(a.id) : null,
      wissen: t.wissen, sagen: t.sagen, achtung: t.achtung,
      mail: email && (sorte === "pruefung" ? a.vorbehalt === "true" : mitRechnungsMail) ? { an: email, zuletzt: mail ? uhr(mail.created_at) : null } : null,
      verlauf: verlauf.map((v) => `${uhr(v.created_at)}: ${v.text.replace(/^(Anruf|Mail): /, "")}`),
    };
    zeilen.push({
      id: Number(r.id), faelligAm, heuteVersucht: !!r.heute_versucht, versuche, sorte,
      zeile: {
        ...zeileLeer(`r${r.id}`),
        marke: spaeter ? anrufTag(faelligAm!) : versuche ? `${versuche}× versucht` : "anrufen", markeTon: spaeter ? "still" : r.heute_versucht ? "warn" : sorte === "rechnung" ? "rot" : "blau",
        titel: name,
        text: letzte ? letzte.text.replace(/^Anruf: /, "").slice(0, 160)
          : sorte === "rechnung" ? "Rechnung ist noch offen." : bis && bis >= heute ? `Prüfung noch nicht gestartet, reserviert bis ${anrufTag(bis)}` : "Prüfung noch nicht gestartet, die Reservierung ist abgelaufen.",
        anruf: karte,
      },
    });
  }
  const block = (sorte: AnrufSorte): StartBlock | null => {
    const z = anrufOrdnen(zeilen.filter((x) => x.sorte === sorte).sort((a, b) => (a.rang ?? 0) - (b.rang ?? 0)), heute, sorte === "annahme");
    return z.length ? { key: `anruf_${sorte}`, titel: ANRUF_TEXT[sorte].titel, hinweis: ANRUF_TEXT[sorte].hinweis, ton: "jetzt", zeilen: z.map((x) => x.zeile), mehr: null, leer: ANRUF_TEXT[sorte].leer, anzahl: z.length } : null;
  };
  return {
    bloecke: [block("annahme"), block("rechnung"), block("pruefung")].filter(Boolean) as StartBlock[],
    ids: rows.map((r) => Number(r.id)), dran: zeilen.filter((x) => anrufIstDran(x, heute)).length,
  };
}

/** Darf diese Person genau diese Nummer wählen, weil der Kunde auf ihrer Anrufliste steht? (Das Telefon fragt nur, wenn die Akte jemand anderem gehört.) */
export async function anruflisteDarfWaehlen(agentId: number, nummerRoh: unknown): Promise<boolean> {
  if (ziffern(nummerRoh).length < 7) return false;
  const { bloecke } = await anruflisteLesen(agentId, berlinToday());
  return bloecke.some((b) => b.zeilen.some((z) => gleicheNr(z.anruf?.telefon, nummerRoh)));
}

// ── 2. Schreiben: nur die eigene Aufgabe ─────────────────────────────────────
async function meineAufgabe(todoId: unknown, agentId: number) {
  const id = Number(todoId);
  if (!Number.isInteger(id) || id <= 0) return null;
  const [t] = (await sqlPool`
    SELECT id, schluessel, status, titel, person_id FROM fiaon_betreiber_todos WHERE id = ${id} AND zustaendig_art = 'agent' AND zustaendig_agent_id = ${agentId} LIMIT 1`) as any[];
  const k = t ? anruflisteSchluesselLesen(t.schluessel) : null;
  return t && k ? { id, status: String(t.status), titel: String(t.titel), personId: t.person_id != null ? Number(t.person_id) : null, ...k } : null;
}
type Aufgabe = NonNullable<Awaited<ReturnType<typeof meineAufgabe>>>;
async function eintragen(t: Aufgabe, text: string, agent: Wer): Promise<void> {
  const { auftragBeitrag } = await import("./fiaon-auftraege");
  await auftragBeitrag(t.id, { autorArt: "agent", autorName: agent.name, autorAgentId: agent.id, art: "kommentar", text }, sqlPool, { doppeltErlaubt: true });
}
/** Der nächste Tag, an dem gearbeitet wird (Montag bis Freitag) — bei „nicht erreicht“ und nach einer Frage zur Rechnung. */
function naechsterWerktag(heute: string): string {
  const d = new Date(`${heute}T12:00:00Z`);
  do d.setUTCDate(d.getUTCDate() + 1); while ([0, 6].includes(d.getUTCDay()) || d.toISOString().slice(5, 10) === "01-01");
  return d.toISOString().slice(0, 10);
}

/** Die Karte im Raum Firmen zu einer Prüfungsseite (gleiche Person oder gleiche E-Mail) — die jüngste. */
async function karteZurSeite(z: any): Promise<{ id: number; status: string } | null> {
  const mail = String(objekt(z.kunde).email ?? "").trim().toLowerCase();
  const [f] = (await sqlPool`
    SELECT id, status FROM fiaon_firmen_leads
     WHERE (${mail} <> '' AND LOWER(TRIM(COALESCE(email, ''))) = ${mail}) OR (${z.person_id ?? null}::int IS NOT NULL AND person_id = ${z.person_id ?? null}::int)
     ORDER BY updated_at DESC NULLS LAST, id DESC LIMIT 1`.catch(() => [])) as any[];
  return f ? { id: Number(f.id), status: String(f.status) } : null;
}
/** „Möchte nicht“: Die tägliche Erinnerung (E-667) hört für diese Seite auf, auch wenn sie erst später anlaufen würde. */
async function erinnerungStoppen(z: any): Promise<void> {
  const { erinnerungSchema } = await import("./fiaon-pruef-erinnerung");
  await erinnerungSchema();
  await sqlPool`
    INSERT INTO fiaon_pruef_erinnerung (angebot_id, angebot_ref, postfach, an, start_am, stopp_am, stopp_grund)
    VALUES (${Number(z.id)}, ${String(z.angebot_ref)}, 'welcome@fiaon.com', ${String(objekt(z.kunde).email ?? "").trim().toLowerCase()}, NOW(), NOW(), 'Telefon: möchte nicht')
    ON CONFLICT (angebot_id) DO UPDATE SET stopp_am = NOW(), stopp_grund = EXCLUDED.stopp_grund, updated_at = NOW()`;
}

export async function anruflisteKontakt(todoId: unknown, ein: { ergebnis?: unknown; notiz?: unknown; tag?: unknown; zeit?: unknown; /** E-688: „Nicht erreicht“ und gleich schreiben. */ nachricht?: unknown; waSelbst?: unknown }, agent: Wer): Promise<Erg<{ meldung: string }>> {
  const t = await meineAufgabe(todoId, agent.id);
  if (!t) return nein(404, "Diese Zeile gehört nicht zu deiner Liste.");
  if (t.status === "erledigt") return { ok: true, meldung: "Das war schon eingetragen." };
  const e = anrufErgebnisLesen(ein.ergebnis, t.sorte);
  if (!e) return nein(400, "Bitte zuerst wählen, was herauskam.");
  // E-680: Beim Glückwunsch-Anruf ruft die zuständige Person selbst an — eine Frage geht dann an die Leitung.
  const helfer = t.sorte === "annahme" ? null : await helferLesen();
  const wahl = anrufWahlen(t.sorte, vorname(helfer?.name)).find((w) => w.key === e)!;
  const notiz = String(ein.notiz ?? "").replace(/\s+/g, " ").trim().slice(0, 1000);
  if (wahl.notizPflicht && notiz.length < 5) return nein(400, "Bitte schreib die Frage des Kunden in die Notiz.", "notiz");
  const heute = berlinToday();
  let tag: string | null = null, zeit: string | null = null;
  if (wahl.tag) {
    const { rueckrufLesen } = await import("../../shared/fiaon-lead-takt");
    const rr = rueckrufLesen(ein.tag, e === "rueckruf" ? ein.zeit : null, heute);
    if (rr.fehler) return nein(400, rr.fehler, "tag");
    if (!rr.tag) return nein(400, "Bitte wähle den Tag.", "tag");
    tag = rr.tag; zeit = rr.zeit;
  }
  const satz = anrufSatz(t.sorte, e, tag, zeit, notiz);
  const [doppelt] = (await sqlPool`
    SELECT 1 FROM fiaon_betreiber_todo_beitraege WHERE todo_id = ${t.id} AND text = ${`Anruf: ${satz}`} AND created_at > NOW() - INTERVAL '60 seconds' LIMIT 1`) as any[];
  // E-688: Glückwunsch-Anruf, nicht erreicht: Mit demselben Klick geht die Nachricht hinaus (E-Mail und WhatsApp, höchstens einmal am Tag je Weg).
  const mitNachricht = t.sorte === "annahme" && e === "nicht_erreicht" && ein.nachricht === true;
  const nachricht = async () => (await import("./fiaon-annahme-verpasst").then((m) => m.verpasstSenden({ id: t.id, ref: t.ref! }, agent, ein.waSelbst === true))
    .catch((x) => { console.error("[ANRUFLISTE] Nicht erreicht:", String(x).slice(0, 300)); return { satz: "Die Nachricht ging NICHT hinaus. Öffne den Kunden noch einmal und versuch es erneut." }; })).satz;
  // Ohne Nachricht gespeichert? Dann sagt die Antwort, dass der Kunde noch nichts bekommen hat (und wie es geht).
  // „Ohne Nachricht speichern“ (false statt nichts) ist eine bewusste Entscheidung: kein Hinweis, und auch das Sicherheitsnetz schickt nichts.
  const bewusstOhne = t.sorte === "annahme" && e === "nicht_erreicht" && ein.nachricht === false;
  const fehlt = async () => (t.sorte === "annahme" && e === "nicht_erreicht" && !mitNachricht && !bewusstOhne ? await import("./fiaon-annahme-verpasst").then((m) => m.verpasstFehltSatz(t.ref!)).catch(() => "") : "");
  if (doppelt) return { ok: true, meldung: mitNachricht ? `Der Anruf war schon gespeichert. ${await nachricht()}` : ["Schon gespeichert. Es ist nichts doppelt.", await fehlt()].filter(Boolean).join(" ") };

  // ── a) An die Quelle: Auftrag oder Prüfungsseite (mit Karte) — damit alle anderen den Stand sehen.
  if (t.sorte === "rechnung" || t.sorte === "annahme") {
    const { globalNotizSchreiben } = await import("./fiaon-global-bereich");
    const r = await globalNotizSchreiben(t.ref!, { text: `${t.sorte === "annahme" ? "Glückwunsch-Anruf" : "Anruf der Buchhaltung"} (${agent.name}): ${satz}`, sichtbar: false }, agent);
    if (!r.ok) return nein(r.status, r.error);
  } else {
    const { angebotLesen, verlaufAngebot } = await import("./fiaon-global-angebot");
    const z = await angebotLesen({ id: t.angebotId! });
    if (!z) return nein(404, "Diese Prüfungsseite gibt es nicht mehr.");
    const wort = `${satz} (${agent.name}, Anrufliste)`;
    if (e === "nein") {
      await verlaufAngebot(Number(z.id), agent.name, `Kontakt: ${wort}`, { art: "kontakt", ergebnis: "sonstiges", agentId: agent.id });
      const karte = await karteZurSeite(z);
      if (karte && !["kunde", "antrag"].includes(karte.status)) {
        const { firmaAnrufSpeichern } = await import("../routes/fiaon-firmen");
        await firmaAnrufSpeichern(karte.id, { ergebnis: "erreicht_kein_interesse", notiz: wort }, agent, { ohneWhatsApp: true, ohneBesitz: true, notizPflicht: false });
      }
      await erinnerungStoppen(z).catch((x) => console.error("[ANRUFLISTE] Erinnerung stoppen:", String(x).slice(0, 160)));
    } else {
      const { angebotKontaktSpeichern } = await import("./fiaon-global-backoffice");
      const r = await angebotKontaktSpeichern(Number(z.id), { ergebnis: e === "nicht_erreicht" ? "nicht_erreicht" : "erreicht", notiz: wort }, agent, { ohneWhatsApp: true, ohneBesitz: true, notizPflicht: false });
      // Eine abgelaufene Seite nimmt den Weg nicht an — dann steht der Anruf nur in ihrem Verlauf.
      if (!r.ok) await verlaufAngebot(Number(z.id), agent.name, `Kontakt: ${wort}`, { art: "kontakt", ergebnis: e === "nicht_erreicht" ? "nicht_erreicht" : "erreicht", agentId: agent.id });
    }
  }

  // ── b) Eine Frage geht sofort weiter — mit allem, was für den Rückruf nötig ist.
  const name = (t.sorte === "annahme" ? t.titel.replace(/^[^:]*:\s*/, "").split(",")[0] : t.titel.replace(/^[^:]*:\s*/, "")).trim() || "Kunde";
  if (e === "frage") {
    const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
    const a = await auftragFuerKunden({
      personId: t.personId, ref: t.ref, faelligAm: heute, dringend: true, ...(helfer ? { agentId: helfer.id, vorrang: true } : { anBetreiber: true }),
      titel: `Bitte anrufen: ${name} hat eine Frage ${t.sorte === "annahme" ? "nach der Annahme" : t.sorte === "rechnung" ? "zur Rechnung" : "zur Prüfung"}`.slice(0, 160),
      text: `${name} hat am Telefon mit ${agent.name} gesprochen und fragt:\n${notiz}\n\n${agent.name} hat zugesagt, dass jemand zurückruft.`,
      schluessel: `global:anruffrage:${t.id}:${heute}`, quelle: "global", bereich: "sonstiges", autorName: agent.name, anlageText: `Angelegt von ${agent.name} aus der Anrufliste.`,
    }).catch((x) => { console.error("[ANRUFLISTE] Frage weitergeben:", String(x).slice(0, 200)); return null; });
    if (!a?.id) return nein(500, "Die Frage ließ sich gerade nicht weitergeben. Bitte noch einmal auf Speichern drücken.");
  }

  // ── c) Die Aufgabe selbst: fertig, oder auf den nächsten Tag.
  await eintragen(t, `Anruf: ${satz}`, agent);
  if (bewusstOhne) await eintragen(t, VERPASST_OHNE, agent);
  const fertig = e === "nein" || (e === "frage" && t.sorte === "pruefung");
  if (fertig) {
    const { auftragErledigen } = await import("./fiaon-auftraege");
    await auftragErledigen(t.id, { art: "hand", von: agent.name, autorArt: "agent", autorAgentId: agent.id, ergebnis: satz, gelesen: true });
  } else {
    const neu = tag ?? (e === "frage" ? naechsterWerktag(heute) : heute);
    await sqlPool`UPDATE fiaon_betreiber_todos SET faellig_am = ${neu}::date, agent_gelesen_am = COALESCE(agent_gelesen_am, NOW()), updated_at = NOW() WHERE id = ${t.id} AND status <> 'erledigt'`;
  }
  // E-688: Erreicht, aber die Gruppe fehlt noch? Dann ist sie der nächste Schritt — die Zeile bleibt offen stehen.
  const folge = t.sorte === "annahme" && e === "zusage" ? `Jetzt noch die WhatsApp-Gruppe, gleich darunter. Danach kommt die Zeile am ${anrufTag(tag!)} von selbst wieder.`
    : e === "zusage" || e === "rueckruf" ? `Die Zeile kommt am ${anrufTag(tag!)} von selbst wieder nach oben.`
    : e === "nicht_erreicht" ? (t.sorte === "annahme" ? (await fehlt()) || "Versuch es in 30 Minuten noch einmal." : "Die Zeile ist jetzt weiter unten. Ruf die nächste an.")
    : e === "frage" ? `${vorname(helfer?.name) || "Justin"} hat die Frage jetzt als Aufgabe und ruft zurück.` : "Die Zeile ist fertig.";
  return { ok: true, meldung: `Gespeichert: ${name}, ${wahl.text}. ${mitNachricht ? `${await nachricht()} ` : ""}${folge}` };
}

/** E-680: „WhatsApp-Gruppe steht“ oder „Kunde möchte keine Gruppe“ — nur zur eigenen Zeile, nur beim Glückwunsch-Anruf. */
export async function anruflisteGruppe(todoId: unknown, ein: { keine?: unknown }, agent: Wer): Promise<Erg<{ meldung: string }>> {
  const t = await meineAufgabe(todoId, agent.id);
  if (!t || t.sorte !== "annahme") return nein(404, "Diese Zeile gehört nicht zu deiner Liste.");
  const { annahmeGruppe } = await import("./fiaon-annahme-anruf");
  const r = await annahmeGruppe({ id: t.id, ref: t.ref! }, ein.keine === true, agent);
  return "fehler" in r ? nein(409, r.fehler) : { ok: true, ...r };
}

// ── 3. „Ich schicke es Ihnen noch einmal“ ────────────────────────────────────
export async function anruflisteMail(todoId: unknown, agent: Wer): Promise<Erg<{ meldung: string }>> {
  const t = await meineAufgabe(todoId, agent.id);
  if (!t) return nein(404, "Diese Zeile gehört nicht zu deiner Liste.");
  if (t.sorte !== "pruefung") return rechnungSenden(t, agent);
  const { angebotLesen, angebotStatusAus } = await import("./fiaon-global-angebot");
  let z = await angebotLesen({ id: t.angebotId! });
  if (!z) return nein(404, "Diese Prüfungsseite gibt es nicht mehr.");
  // Die Prüf-Mail beschreibt den Knopf „Prüfung starten“. Eine Seite ohne Prüfvorbehalt (die ersten von November) hat ihn nicht.
  if (!objekt((z as any).parameter).pruefVorbehalt) return nein(409, "Diese Prüfung wird gerade erneuert. Bitte trag „Hat eine Frage“ ein und schreib dazu: „Prüfung noch einmal senden“. Dann schickt der Vertrieb sie heute.");
  let neuBis: string | null = null;
  if (angebotStatusAus(z) === "abgelaufen") {
    const { pruefungWiederOeffnen } = await import("./fiaon-pruef-erinnerung");
    neuBis = await pruefungWiederOeffnen(Number(z.id), 7, agent.name);
    if (!neuBis) return nein(409, "Diese Prüfung lässt sich nicht wieder öffnen. Bitte trag „Hat eine Frage“ ein, dann kümmert sich der Vertrieb.");
    z = await angebotLesen({ id: t.angebotId! });
  }
  const karte = await karteZurSeite(z);
  const { officeAngebotMailSenden } = await import("./fiaon-global-angebot-office");
  const r = await officeAngebotMailSenden(karte?.id ?? null, z!.angebot_ref, agent, { anrufliste: true });
  if (!r.ok) {
    // Die Sätze des Office-Wegs meinen den Vertrieb (Link per WhatsApp). Hier zählt nur: Es ging nichts hinaus, und was jetzt zu tun ist.
    if (r.status === 502) return nein(502, "Das hat gerade nicht geklappt, es ging nichts hinaus. Bitte drück in einer Minute noch einmal.");
    if (r.status === 429 && !/zweimal/.test(r.error)) return nein(429, "Die E-Mail ging eben erst hinaus. Bitte zwei Minuten warten.");
    return nein(r.status, r.error);
  }
  await eintragen(t, `Mail: Prüfung noch einmal gesendet an ${r.an}.${neuBis ? ` Die Seite ist wieder offen bis ${anrufTag(neuBis)}` : ""}`, agent);
  return { ok: true, meldung: `Gesendet an ${r.an}. Der Kunde hat die E-Mail in etwa einer Minute.${neuBis ? ` Seine Prüfung ist jetzt wieder offen, bis ${anrufTag(neuBis)}` : ""}` };
}

async function rechnungSenden(t: Aufgabe, agent: Wer): Promise<Erg<{ meldung: string }>> {
  if (!(await rechnungMailAn())) return nein(409, "Diese Mail ist noch nicht freigegeben. Bitte trag „Hat eine Frage“ ein.");
  const { globalAkteLesen, globalBestellungLesen, globalRechnungPdf } = await import("./fiaon-global-auftrag");
  const [akte, b] = await Promise.all([globalAkteLesen(t.ref!), globalBestellungLesen(t.ref!)]);
  if (!akte || !b?.payment_reference || !b.invoice_number) return nein(404, "Zu diesem Auftrag gibt es keine Rechnung.");
  if (b.paid_at || String(b.payment_status) === "paid" || b.cancelled_at) return nein(409, "Diese Rechnung ist schon erledigt. Bitte lade die Seite neu.");
  const p = objekt(akte.ansprechpartner);
  const an = String(p.email ?? b.contact_email ?? b.email ?? "").trim().toLowerCase();
  if (!/^[^\s@<>",]+@[^\s@<>",]+\.[A-Za-z]{2,}$/.test(an)) return nein(400, "Am Auftrag steht keine gültige E-Mail-Adresse.");
  const { kontaktSperreFinden } = await import("./fiaon-kontakt-sperre");
  const sperre = await kontaktSperreFinden({ firmaId: null, personId: b.person_id ?? null, email: an, telefon: p.telefon ?? null });
  if (sperre) return nein(409, `Nicht mehr kontaktieren: ${sperre.satz}. Keine Mail.`);
  const [zuletzt] = (await sqlPool`
    SELECT COUNT(*) FILTER (WHERE (created_at AT TIME ZONE 'Europe/Berlin')::date = ${berlinToday()}::date)::int AS heute, MAX(created_at) AS am
      FROM fiaon_mail_log WHERE event = 'global_rechnung_nochmal' AND status = 'versandt' AND payload::text LIKE ${`%${t.ref!}%`}`) as any[];
  if (Number(zuletzt?.heute) >= 2) return nein(429, "Die Rechnung ging heute schon zweimal hinaus. Bitte den Kunden, auch im Spam-Ordner nachzusehen.");
  if (zuletzt?.am && Date.now() - new Date(zuletzt.am).getTime() < 120_000) return nein(429, "Die Rechnung ist eben erst hinausgegangen. Bitte warte zwei Minuten.");
  const pdf = await globalRechnungPdf(t.ref!);
  if (!pdf) return nein(502, "Die Rechnung ließ sich gerade nicht erzeugen. Bitte noch einmal versuchen.");
  const { absoluteUrl } = await import("../fiaon-base-url");
  const seite = absoluteUrl(`/zahlung/${encodeURIComponent(String(b.payment_reference))}?bereich=business`);
  const M = rechnungNochmalMail({ anrede: String(p.anrede ?? ""), name: `${p.vorname ?? ""} ${p.nachname ?? ""}`.trim() || String(b.contact_name ?? "") }, { rechnung: String(b.invoice_number), zweck: String(b.payment_reference), zahlungsseite: seite }, agent.name);
  const esc = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const { freitextSenden } = await import("../mail/motor");
  const { GLOBAL_ROLLEN } = await import("../../shared/fiaon-global");
  const r = await freitextSenden({
    an, betreff: M.betreff, absender: "welcome", text: M.text, anhaenge: [{ name: pdf.dateiname, inhalt: pdf.pdf }],
    baustein: {
      betreff: M.betreff, preheader: M.preheader, titel: M.titel, persoenlich: true, bereich: "business", kopfSatz: "FIAON Global", rechtsSatz: GLOBAL_ROLLEN.de.fiaon,
      absaetze: [...M.absaetze.map(esc), M.gruss.split("\n").map(esc).join("<br>")], knopf: { text: M.knopf, url: seite },
    },
  });
  const { mailProtokoll } = await import("./fiaon-mail-log");
  await mailProtokoll({ event: "global_rechnung_nochmal", personId: b.person_id ?? null, empfaenger: an, status: r.ok ? "versandt" : "fehlgeschlagen", grund: r.ok ? null : r.grund ?? null, ausgeloestVon: agent.name, ausgeloestAgentId: agent.id, brevoMessageId: r.messageId, payload: { ref: t.ref } });
  if (!r.ok) return nein(502, "Die Mail ging NICHT hinaus. Bitte noch einmal versuchen.");
  const { globalNotizSchreiben } = await import("./fiaon-global-bereich");
  await globalNotizSchreiben(t.ref!, { text: `Rechnung noch einmal per Mail an ${an} gesendet (${agent.name}).`, sichtbar: false }, agent).catch(() => {});
  await eintragen(t, `Mail: Rechnung noch einmal gesendet an ${an}.`, agent);
  return { ok: true, meldung: `Gesendet an ${an}. Der Kunde hat die E-Mail in etwa einer Minute.` };
}
