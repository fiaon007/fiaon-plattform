// ═══════════════════════════════════════════════════════════════════════════
// WER EINEN TERMIN HAT, ERFÄHRT DAVON — BEI BUCHUNG UND BEI ABSAGE
//
// ── DER BEFUND (16.08.2026) ────────────────────────────────────────────────
// Ein Kunde bucht über seinen Link eine Uhrzeit. Er bekommt eine Bestätigung.
// Der ZUSTÄNDIGE bekommt: nichts. Es entstand ein Verlaufseintrag in der Akte
// des Kunden — den liest niemand, der nicht ohnehin schon hinsieht.
//
// Umgekehrt genauso: GEMESSEN waren 10 Termine abgesagt, und keine einzige
// Absage wurde jemandem gemeldet. Der Termin verschwand im selben Augenblick
// aus jeder Ansicht (der Kalender filterte auf „gebucht"). Der Zuständige saß
// zur vereinbarten Zeit da und wartete auf jemanden, der abgesagt hatte.
//
// ── WARUM DIREKT ÜBER BREVO UND NICHT ÜBER MAKE ────────────────────────────
// Das ist eine Mail an einen MITARBEITER, kein Kunden-Ereignis. Ein neuer
// Make-Zweig wäre eine weitere Stelle, die der Betreiber pflegen müsste — und
// bis er sie anlegt, käme nichts an. `eigeneMailSenden` geht sofort, mit dem
// FIAON-Rahmen (`rahmen`), und protokolliert sich selbst.
//
// ── DIE MAIL DARF NIE EINEN TERMIN VERHINDERN ──────────────────────────────
// Alles hier wirft nie. Eine Buchung, die daran scheitert, dass ein
// Mailserver hustet, wäre ein verlorener Kunde für eine Benachrichtigung.
// ═══════════════════════════════════════════════════════════════════════════

import { sqlPool } from "./db-pool";
import { berlinDatumText, berlinUhrzeit } from "./fiaon-termine";
import { fadenAntwortBetreff } from "@shared/fiaon-global-lead";

/** „Donnerstag" — Wochentag eines Zeitpunkts in Berlin. */
export function berlinWochentagName(at: Date | string): string {
  const d = typeof at === "string" ? new Date(at) : at;
  return new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", weekday: "long" }).format(d);
}
import { absoluteUrl } from "../fiaon-base-url";

type Lauf = typeof sqlPool;

/** Die Quelle im Klartext — der Zuständige soll wissen, woher der Termin kommt. */
/** Die Art eines Termins im Klartext — E-476: auch das Lead-Dossier liest sie (Bestand „Termin …“). */
export const QUELLE_TEXT: Record<string, string> = {
  onboarding_call: "Startgespräch (Pflichttermin nach der Zahlung)",
  onboarding: "Onboarding-Termin",
  nichterreicht_mail: "Rückruf-Termin (zweimal nicht erreicht)",
  agent_manuell: "Rückruf/Termin, von Hand eingetragen",
  // E-476 (05.11.2026): „selbst gebucht“ stimmte oft nicht — Daniel trägt Leads nach seinem Anruf hier ein.
  gruender: "Gespräch mit dem Gründer — gebucht über fiaon.com/justin",
  // E-188: Die BUCHUNG eines Global-Gesprächs meldet der Auftrag
  // (fiaon-global-termin.ts), nicht diese Datei — die ABSAGE läuft hier durch.
  // E-476 Scheibe 3: Erstgespräche entstehen jetzt auch über den persönlichen Link, /justin und den Cockpit-Knopf.
  global: "FIAON Global – Erstgespräch mit einem Unternehmen",
  // 05.10.2026 (E-283): Ohne Eintrag stand in der Mail an den Mitarbeiter der rohe Wert.
  support: "Support-Gespräch — Bestandskunde braucht Hilfe (kein Verkauf, kein Startgespräch)",
  limit_gespraech: "Limit-Gespräch — alle drei Monate: Zahlungsnachweis, Stand der Akte, nächster Schritt zu einem höheren Limit (keine Limit-Zusage)",
};

interface Beteiligte {
  agentId: number;
  agentMail: string | null;
  agentVorname: string;
  kunde: string;
  kundeTelefon: string | null;
  /** Was der Kunde beim Buchen als Anliegen hinterlassen hat (05.09.2026). */
  notiz: string | null;
  ref: string | null;
  personId: number;
  /** Der Weg der Buchung (HERKUENFTE) — entscheidet, wie die Mail den Termin beschreibt. */
  herkunft: string | null;
}

async function beteiligteZu(terminId: number, lauf: Lauf): Promise<Beteiligte | null> {
  const [r] = (await lauf`
    SELECT t.agent_id, t.person_id,
           ag.email AS agent_mail,
           COALESCE(NULLIF(ag.first_name, ''), ag.name) AS agent_vorname,
           COALESCE(NULLIF(TRIM(CONCAT_WS(' ', p.first_name, p.last_name)), ''),
                    p.company_name, p.contact_name, p.primary_email, 'Ohne Namen') AS kunde,
           p.primary_phone AS kunde_telefon,
           t.notiz, t.herkunft,
           (SELECT a.ref FROM fiaon_applications a
             WHERE a.person_id = t.person_id AND a.merged_into IS NULL AND a.archived_at IS NULL
             ORDER BY a.created_at DESC LIMIT 1) AS ref
    FROM fiaon_termine t
    JOIN fiaon_persons p ON p.id = t.person_id
    LEFT JOIN fiaon_agents ag ON ag.id = t.agent_id
    WHERE t.id = ${terminId}
  `) as any[];
  if (!r) return null;
  return {
    agentId: Number(r.agent_id),
    agentMail: r.agent_mail ?? null,
    agentVorname: String(r.agent_vorname ?? "du"),
    kunde: String(r.kunde),
    kundeTelefon: r.kunde_telefon ?? null,
    notiz: r.notiz ? String(r.notiz) : null,
    ref: r.ref ?? null,
    personId: Number(r.person_id),
    herkunft: r.herkunft ? String(r.herkunft) : null,
  };
}

/** Die eine Mailform für beide Fälle — damit sie nicht auseinanderlaufen. */
async function melden(opts: {
  terminId: number;
  art: "buchung" | "absage";
  beginn: Date | string;
  quelle: string;
  wer?: string | null;
  lauf: Lauf;
}): Promise<{ gemeldet: boolean; grund?: string }> {
  const b = await beteiligteZu(opts.terminId, opts.lauf);
  if (!b) return { gemeldet: false, grund: "Termin nicht gefunden" };

  // Wochentag dazu (24.09.2026): „24.09.2026 um 12:25 Uhr" allein wird schnell verlesen;
  // mit „Donnerstag" fällt ein verrutschter Tag sofort auf.
  const wann = `${berlinWochentagName(opts.beginn)}, ${berlinDatumText(opts.beginn)} um ${berlinUhrzeit(opts.beginn)} Uhr`;
  // ══════════════════════════════════════════════════════════════════════
  // WER HAT GEBUCHT? (24.09.2026, E-236)
  // Die Mail sagte bei JEDEM Termin „hat sich selbst einen Termin bei dir
  // ausgesucht" — auch, wenn Mara (WhatsApp oder Mail) einen Rückruf
  // vereinbart hatte, und dazu „Art: von dir selbst angelegt". Beides falsch.
  // Justin: „Die Mails mit den Buchungen müssen die Zeiten und alles stimmen."
  // ══════════════════════════════════════════════════════════════════════
  const vonMara = b.herkunft === "mara_whatsapp" || b.herkunft === "mara_mail";
  const kanal = b.herkunft === "mara_mail" ? "E-Mail" : "WhatsApp";
  // E-395 (19.10.2026): Den Termin hat der Kunde genannt, Mara hat ihn nur eingetragen — die Mail sagt das so.
  // E-401 (2/6): ebenso per WhatsApp (mara_whatsapp_genannt).
  const genannt = b.herkunft === "mara_mail_genannt" || b.herkunft === "mara_whatsapp_genannt";
  const genanntWo = b.herkunft === "mara_whatsapp_genannt" ? "per WhatsApp" : "in einer E-Mail";
  const einleitung = genannt
    ? `${b.kunde} hat ${genanntWo} einen Termin mit dir genannt, der mit dem Team vereinbart war. Mara hat ihn in deinen Kalender eingetragen — der Beleg steht unten.`
    : vonMara
    ? `Mara hat per ${kanal} einen Rückruf mit ${b.kunde} für dich vereinbart. Ruf bitte pünktlich an; was Mara mit dem Kunden besprochen hat, steht unten.`
    : b.herkunft === "mara_whatsapp_link"
      ? `${b.kunde} hat sich über den Terminlink, den Mara per WhatsApp geschickt hat, selbst einen Termin bei dir ausgesucht.`
      // E-397: aus der Gesprächsnotiz eines Kollegen („telefoniert am Montag 11 Uhr mit Justin“) — die Notiz steht unten.
      : b.herkunft === "agent_notiz"
        ? `Ein Kollege hat mit ${b.kunde} ein Gespräch mit dir vereinbart und es aus seiner Gesprächsnotiz in deinen Kalender eingetragen — die Notiz steht unten.`
      : opts.quelle === "agent_manuell"
        ? `Für ${b.kunde} wurde ein Termin bei dir eingetragen.`
        // E-476 (05.11.2026): Über /justin buchen Leads selbst — und Daniel nach seinem Anruf für sie. Wer getippt hat,
        // sieht die Seite nicht; die Mail sagt deshalb nur, was sicher ist.
        : opts.quelle === "gruender"
          ? `Neuer Termin über fiaon.com/justin: ${b.kunde}.`
          : `${b.kunde} hat sich selbst einen Termin bei dir ausgesucht.`;
  // E-188: Ein Global-Gespräch hängt an einem Firmen-Lead — seine „Akte" ist
  // das Firmen-Cockpit, die Kundenakte wäre für einen Firmenkontakt leer.
  const akte = !b.personId ? absoluteUrl("/agent/kalender")
    : opts.quelle === "global" ? absoluteUrl(`/agent/firmen?person=${b.personId}`)
    : absoluteUrl(`/agent/kunden?person=${b.personId}`);
  const quelle = genannt ? `Vereinbarter Termin — vom Kunden per ${b.herkunft === "mara_whatsapp_genannt" ? "WhatsApp" : "E-Mail"} genannt, von Mara eingetragen`
    : vonMara ? `Rückruf — von Mara per ${kanal} vereinbart` : (QUELLE_TEXT[opts.quelle] ?? opts.quelle);

  // E-260 (29.09.2026, B8): Mara hat den Termin auf Wunsch des Kunden verlegt —
  // der neue kommt als eigene Buchungsmail. Kein „ABGESAGT", kein „Der Kunde hat
  // einen Link bekommen" (er bekommt keinen: Er hat die neue Zeit ja schon).
  const verschoben = opts.art === "absage" && String(opts.wer ?? "").startsWith("verschoben");
  // E-476 (05.11.2026): Gehört ein /justin-Termin zu einer Global-Anfrage (Mail ODER Telefon, 60 Tage)? Dann trägt die
  // Meldung die Kurzfassung des Leads (Firma, Antworten im Klartext, Check, Cockpit-Link) und läuft im Mail-Faden des
  // Leads („Lead: …“) — eine Meldung, kein zweites Dossier. Nur Lesen und schnell: die Buchung wartet auf diese Mail.
  const lead = opts.art === "buchung" && opts.quelle === "gruender"
    ? await import("./fiaon-lead-dossier").then((m) => m.globalLeadZuTermin(opts.terminId, opts.lauf)).catch(() => null)
    : null;
  // E-476 Nachbesserung (Gutachten Justin-Sicht 05.11.2026): Die Absage eines solchen Termins gehört in denselben Faden.
  // E-476 Scheibe 3: ebenso die Absage eines Lead-Gesprächs (quelle „global“) — Justin liest sie im Faden des Leads.
  const leadAbsage = opts.art === "absage" && (opts.quelle === "gruender" || opts.quelle === "global")
    ? await import("./fiaon-lead-dossier").then((m) => m.leadFadenZuTermin(opts.terminId, opts.lauf)).catch(() => null)
    : null;
  const faden = lead ? { faden: lead.faden, stamm: lead.stamm } : leadAbsage;
  const betreff = lead
    ? (lead.faden.erste ? lead.stamm : fadenAntwortBetreff(lead.stamm))
    : leadAbsage
    ? fadenAntwortBetreff(leadAbsage.stamm)
    : opts.art === "buchung"
    ? `Neuer Termin${vonMara || genannt ? " (von Mara)" : ""}: ${b.kunde} — ${wann}`
    : verschoben ? `Termin verschoben (Mara): ${b.kunde} — war ${wann}` : `Termin ABGESAGT: ${b.kunde} — ${wann}`;
  // Im Faden heißt der Betreff „Re: Lead: …“ — damit ein neuer Termin im Posteingang trotzdem sofort auffällt, steht er
  // in der ersten Zeile (Gmail zeigt sie als Vorschau).
  const fadenKopf = lead ? `TERMIN STEHT: ${wann} (über fiaon.com/justin)\n\n`
    : leadAbsage ? `TERMIN ${verschoben ? "VERSCHOBEN" : "ABGESAGT"}: ${wann}${opts.quelle === "gruender" ? " (über fiaon.com/justin)" : ""}\n\n` : "";

  // E-692 (31.12.2026): Läuft die Prüfung des Leads weiter, führen ihn E-Mail und WhatsApp — dann heißt es hier nicht mehr „ruf ihn an“.
  const weiter = opts.art === "absage" && !verschoben && opts.quelle === "global"
    ? await import("./fiaon-lead-ohne-anruf").then((m) => m.pruefungNachAbsage({ terminId: opts.terminId, personId: b.personId }, opts.lauf)).catch(() => null)
    : null;

  const text = fadenKopf + (verschoben
    ? `Hallo ${b.agentVorname},\n\n`
      + `Mara hat den Termin mit ${b.kunde} auf Wunsch des Kunden verschoben.\n\n`
      + `Der alte Termin war: ${wann}\n`
      + `Die neue Zeit kommt als eigene Mail „Neuer Termin (von Mara)“ — dort steht auch, wer anruft.\n`
      + `\nZur Akte: ${akte}\n`
    : opts.art === "buchung"
    ? `Hallo ${b.agentVorname},\n\n`
      + `${einleitung}\n\n`
      + `Wann: ${wann}\n`
      + `Art: ${quelle}\n`
      + (b.kundeTelefon ? `Telefon: ${b.kundeTelefon}\n` : "")
      + (b.ref ? `Bestellung: ${b.ref}\n` : "")
      + (b.notiz ? `\n${genannt ? "Beleg" : vonMara ? "Worum es geht" : "Anliegen"}:\n${b.notiz}\n` : "")
      + (lead ? `\n${lead.kurz}\n` : "")
      + `\nZur Akte: ${akte}\n\n`
      // E-263: „in deinem Kalender" stand direkt über den Knöpfen „In Apple-/Outlook-Kalender" — gemeint ist das Portal.
      + `Der Termin steht im FIAON-Calendar (Portal) und meldet sich dort 30 Minuten vorher.`
    : `Hallo ${b.agentVorname},\n\n`
      + `${b.kunde} hat den Termin ABGESAGT${opts.wer === "kunde" ? "" : ` (${opts.wer ?? "System"})`}.\n\n`
      + `Der Termin war: ${wann}\n`
      + `Art: ${quelle}\n`
      + (b.kundeTelefon ? `Telefon: ${b.kundeTelefon}\n` : "")
      + `\nZur Akte: ${akte}\n\n`
      + (weiter ? `Die Zeit ist bei dir wieder frei. ${weiter.satz}`
        : `Die Zeit ist bei dir wieder frei. Der Kunde hat einen Link bekommen, `
          + `um neu zu buchen — wenn er sich nicht meldet, ruf ihn an.`));

  // Der Verlaufseintrag steht IMMER, auch wenn die Mail scheitert. Sonst
  // verschwindet die Absage doppelt: erst aus der Ansicht, dann aus der Akte.
  if (b.ref) {
    await opts.lauf`
      INSERT INTO fiaon_contact_log (person_id, ref, agent_id, agent_name, type, note)
      VALUES (${b.personId}, ${b.ref}, NULL, 'System', 'system',
              ${opts.art === "buchung"
                ? `Termin gebucht: ${wann} (${quelle}). Der Zuständige wurde benachrichtigt.`
                : verschoben ? `Termin ${wann} von Mara auf Wunsch des Kunden verschoben. Der Zuständige wurde benachrichtigt.`
                : `Termin abgesagt (${opts.wer ?? "System"}): ${wann}. Der Zuständige wurde benachrichtigt.`})
    `.catch((e) => console.error(`[TERMIN-MELDUNG] Verlaufseintrag (${opts.art}) fuer Termin ${opts.terminId} nicht geschrieben — die Akte kennt die Meldung nicht:`, e));
  }

  if (!b.agentMail) return { gemeldet: false, grund: "Der Zuständige hat keine E-Mail-Adresse." };

  // E-263 (29.09.2026): die Kalender-Knöpfe. Wirft nie — ohne Links geht die Mail wie vorher raus.
  const kalender = await kalenderTeile(opts.terminId, b.agentId, opts.art, opts.lauf).catch((e) => {
    console.error(`[TERMIN-MELDUNG] Kalender-Knöpfe fuer Termin ${opts.terminId} nicht gebaut — die Mail geht ohne sie:`, String(e?.message ?? e).slice(0, 160));
    return null;
  });

  // E-602 (18.12.2026): Gehört der Termin zu einem Business-Lead (/justin-Lead, Absage im Lead-Faden, jedes Global-Gespräch
  // — auch an die Gesprächsperson), geht die Meldung als Visitenkarte in den Faden dieses Leads beim Empfänger. Alles darin wirft
  // nie: scheitert etwas, geht die Meldung wie bisher (unten). Im Buchungsweg ohne Tabellen-Anweisung (ohneSchema).
  const leadGespraech = await import("@shared/fiaon-lead-weg").then((m) => m.istLeadGespraech({ quelle: opts.quelle, herkunft: b.herkunft })).catch(() => false);
  if (lead || leadAbsage || leadGespraech) {
    try {
      const { leadMailKarteAn, leadKarteSenden, altFadenAus } = await import("./fiaon-lead-faden");
      if (await leadMailKarteAn(opts.lauf)) {
        const { leadKarteLesen, dossierEinstellungen } = await import("./fiaon-lead-dossier");
        const { karteBauen, textZuAnlass, fuerDichSatz } = await import("./fiaon-lead-karte");
        const { linksEntschaerfen } = await import("@shared/fiaon-global-lead");
        const { eigeneMailSenden } = await import("./fiaon-brevo");
        const [g] = (await opts.lauf`SELECT anfrage_id, firma_id FROM fiaon_lead_gespraech WHERE termin_id = ${opts.terminId}`.catch(() => [])) as any[];
        const anfrageId = lead?.anfrageId ?? (g?.anfrage_id ? Number(g.anfrage_id) : null);
        const firmaId = lead?.firmaId ?? (g?.firma_id ? Number(g.firma_id) : null);
        const lk = await leadKarteLesen({ anfrageId, firmaId, terminId: opts.terminId, roh: { name: b.kunde, firma: "", email: "", telefon: b.kundeTelefon ?? "" } }, opts.lauf);
        const jetzt = new Date();
        const karte = karteBauen({ ...lk, termin: opts.art === "buchung" ? { beginn: new Date(opts.beginn).toISOString(), bei: b.agentVorname, art: quelle, status: "gebucht" } : null });
        const anl = textZuAnlass(lead ? text.replace(`\n${lead.kurz}\n`, "\n") : text);
        const justinAn = (await dossierEinstellungen(opts.lauf)).anAdresse;
        const r = await leadKarteSenden({
          lead: { firmaId, anfrageId, terminId: opts.terminId }, an: b.agentMail, name: b.agentVorname,
          antwortAn: justinAn, karte, versand: eigeneMailSenden, lauf: opts.lauf, jetzt, ohneSchema: true,
          ereignis: {
            art: opts.art === "buchung" ? "termin" : "abgesagt", am: jetzt, abschnitte: anl.abschnitte, links: [akte],
            titel: linksEntschaerfen(opts.art === "buchung" ? `neuer Termin: ${wann} — ${quelle}` : `Termin ${verschoben ? "verschoben" : "ABGESAGT"}: ${wann}`),
            knoepfe: kalender?.knoepfe ?? [], hinweis: kalender?.hinweis ?? null,
          },
          fuer: {
            rolle: "gespraech", vorname: b.agentVorname,
            satz: opts.art === "buchung" ? fuerDichSatz(karte, "gespraech", b.agentVorname, jetzt) : weiter ? `Die Zeit ist bei dir wieder frei. ${weiter.satz}`
              : "Die Zeit ist bei dir wieder frei — meldet er sich nicht, ruf ihn an.",
          },
          // Der alte Faden (vor E-602) gehörte Justins Postfach — nur dorthin wird er übernommen.
          altFaden: faden?.stamm && b.agentMail.trim().toLowerCase() === justinAn ? altFadenAus(faden.stamm, faden.faden.kopfzeilen) : null,
        });
        if (r.ok) {
          await opts.lauf`
            UPDATE fiaon_termine SET ${opts.lauf.unsafe(opts.art === "buchung" ? "gemeldet_buchung_am" : "gemeldet_absage_am")} = NOW(), updated_at = NOW()
             WHERE id = ${opts.terminId}`.catch((e) => console.error(`[TERMIN-MELDUNG] Merker fuer Termin ${opts.terminId} nicht gesetzt — die Meldung geht beim naechsten Lauf ERNEUT raus:`, e));
          if (lead) {
            await opts.lauf`
              INSERT INTO fiaon_lead_dossier (anlass, anlass_id, termin_id, firma_id, kanal, status, grund, faden_betreff, mail_basis_am, mail_basis_id)
              VALUES ('termin', ${opts.terminId}, ${opts.terminId}, ${lead.firmaId}, 'justin', 'gesendet', 'Termin-Meldung /justin im Faden des Leads', ${r.betreff}, NOW(), ${r.messageId})
              ON CONFLICT (anlass, anlass_id) DO NOTHING`.catch(() => {});
          }
          return { gemeldet: true };
        }
        console.error(`[TERMIN-MELDUNG] Visitenkarte zu Termin ${opts.terminId} nicht gesendet (${r.grund}) — die Meldung geht wie bisher.`);
      }
    } catch (e) {
      console.error(`[TERMIN-MELDUNG] Visitenkarte zu Termin ${opts.terminId}:`, String((e as Error)?.message ?? e).slice(0, 160), "— die Meldung geht wie bisher.");
    }
  }

  try {
    const { eigeneMailSenden } = await import("./fiaon-brevo");
    const erg = await eigeneMailSenden({
      an: b.agentMail, name: b.agentVorname, betreff, text,
      ...(kalender ?? {}),
      // Lehnt Brevo die Faden-Kopfzeilen ab, sendet eigeneMailSenden dieselbe Mail ohne sie (E-476 Nachbesserung) —
      // die Meldung scheitert nie am Faden.
      ...(faden?.faden.kopfzeilen ? { kopfzeilen: faden.faden.kopfzeilen } : {}),
    });
    if (erg.ok) {
      await opts.lauf`
        UPDATE fiaon_termine
        SET ${opts.lauf.unsafe(opts.art === "buchung" ? "gemeldet_buchung_am" : "gemeldet_absage_am")} = NOW(),
            updated_at = NOW()
        WHERE id = ${opts.terminId}
      `.catch((e) => console.error(`[TERMIN-MELDUNG] Merker fuer Termin ${opts.terminId} nicht gesetzt — die Meldung geht beim naechsten Lauf ERNEUT raus:`, e));
      // E-476: Diese Mail gehört jetzt zum Faden des Leads — damit spätere Meldungen sich auf sie beziehen. Ohne Tabelle
      // (vor dem ersten Dossier-Lauf) bleibt es bei der Mail; hier läuft bewusst KEINE Tabellen-Anweisung (Buchungsweg).
      if (lead) {
        await opts.lauf`
          INSERT INTO fiaon_lead_dossier (anlass, anlass_id, termin_id, firma_id, kanal, status, grund, faden_betreff, mail_basis_am, mail_basis_id)
          VALUES ('termin', ${opts.terminId}, ${opts.terminId}, ${lead.firmaId}, 'justin', 'gesendet', 'Termin-Meldung /justin im Faden des Leads', ${lead.stamm}, NOW(), ${erg.messageId})
          ON CONFLICT (anlass, anlass_id) DO NOTHING`.catch(() => {});
      }
      return { gemeldet: true };
    }
    return { gemeldet: false, grund: erg.grund };
  } catch (err) {
    console.error("[TERMIN-MELDUNG]", err);
    return { gemeldet: false, grund: err instanceof Error ? err.message : String(err) };
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE KALENDER-KNÖPFE (29.09.2026, E-263)
//
// Justin: „wenn ich so ne Email bekomme von FIAON (Termin-Mail) dann muss ich
// die auch mit 1 Klick in mein Google oder Apple Kalender hinzufügen können."
//   Buchung  OHNE laufendes Abo:
//            · „In Apple-/Outlook-Kalender" (Einzeldatei, UID termin-<id>)
//            · „In Google Kalender" (Vorlagenlink, ohne Kundennamen)
//            · „Alle meine Termine automatisch in den Kalender" (Abo-Seite, leise)
//            MIT laufendem eigenem Abo (Abruf < 48 h): KEINE Einzelknöpfe — der Termin
//            kommt von selbst, und ein Klick legte ihn in einem zweiten Kalender ein
//            zweites Mal an (Gegenprüfung 29.09.2026: Apple und Google führen über
//            Kalendergrenzen nichts zusammen). Nur der Satz und leise die Abo-Seite.
//   Absage   · „Aus dem Kalender entfernen" — derselbe Einzel-Link liefert für einen
//            abgesagten Termin METHOD:CANCEL. Google löscht man von Hand. Mit Abo leise
//            („nur, falls du ihn zusätzlich selbst eingetragen hattest").
// ═══════════════════════════════════════════════════════════════════════════
async function kalenderTeile(
  terminId: number, agentId: number, art: "buchung" | "absage", lauf: Lauf,
): Promise<{ knoepfe: { text: string; url: string; leise?: boolean }[]; hinweis?: string; knopfFuss?: string } | null> {
  const k = await import("./fiaon-kalender-abo");
  const { KALENDER_TEXT } = await import("../../shared/fiaon-kalender-abo");
  const [t] = (await lauf`
    SELECT id, agent_id, person_id, quelle, beginn, COALESCE(dauer_min, 20) AS dauer FROM fiaon_termine WHERE id = ${terminId}`) as any[];
  if (!t) return null;
  const einzel = k.einzelLink(Number(t.id), Number(t.agent_id));
  // Das Abo ist Zugabe: Fehlt die Tabelle (vor Migration 085) oder hakt die Abfrage, bleiben die Einzelknöpfe.
  let aktiv = false;
  let aboSeite: string | null = null;
  try {
    aktiv = await k.aboAktiv(agentId, lauf);
    const abo = art === "buchung" ? await k.aboHolen(agentId, "eigene", "Termin-Mail", lauf) : null;
    aboSeite = abo ? k.aboLinks(abo).seite : null;
  } catch (e) {
    console.error(`[TERMIN-MELDUNG] Kalender-Abo fuer Agent ${agentId} nicht lesbar:`, String((e as Error)?.message ?? e).slice(0, 160));
  }
  if (art === "buchung") {
    if (aktiv) {
      return {
        hinweis: KALENDER_TEXT.mailAktiv,
        knoepfe: aboSeite ? [{ text: "Mein Kalender-Abo ansehen", url: aboSeite, leise: true }] : [],
      };
    }
    return {
      knoepfe: [
        { text: "In Apple-/Outlook-Kalender", url: einzel },
        { text: "In Google Kalender", url: k.googleTerminLink({ person_id: Number(t.person_id), quelle: String(t.quelle ?? ""), beginn: t.beginn, dauer: Number(t.dauer) }) },
        ...(aboSeite ? [{ text: "Alle meine Termine automatisch in den Kalender", url: aboSeite, leise: true }] : []),
      ],
      // Der Abo-Satz nur, wenn es den Abo-Knopf auch gibt (vor Migration 085 oder bei einem Lesefehler fehlt er).
      knopfFuss: aboSeite
        ? `${KALENDER_TEXT.googleEinmal} Richtest du das Abo ein („Alle meine Termine …“), kommen alle Termine von selbst — `
          + "dann die beiden Knöpfe für diesen Termin nicht mehr nutzen, sonst steht er doppelt."
        : KALENDER_TEXT.googleEinmal,
    };
  }
  if (aktiv) {
    return {
      hinweis: "Dein Kalender-Abo nimmt den Termin von selbst heraus. Nur falls du ihn zusätzlich selbst eingetragen hattest:",
      knoepfe: [{ text: "Aus dem Kalender entfernen (Apple/Outlook)", url: einzel, leise: true }],
      knopfFuss: "Über Google eingetragen? Dann dort bitte von Hand löschen.",
    };
  }
  return {
    knoepfe: [{ text: "Aus dem Kalender entfernen (Apple/Outlook)", url: einzel }],
    knopfFuss: "Hast du ihn über Google eingetragen, lösch ihn dort bitte von Hand.",
  };
}

/** Ein Kunde hat gebucht — der Zuständige erfährt es sofort. */
export async function buchungMelden(
  terminId: number, beginn: Date | string, quelle: string, lauf: Lauf = sqlPool,
): Promise<{ gemeldet: boolean; grund?: string }> {
  return melden({ terminId, art: "buchung", beginn, quelle, lauf });
}

/** Ein Termin wurde abgesagt — der Zuständige erfährt es sofort. */
export async function absageMelden(
  terminId: number, beginn: Date | string, quelle: string,
  wer: string | null, lauf: Lauf = sqlPool,
): Promise<{ gemeldet: boolean; grund?: string }> {
  return melden({ terminId, art: "absage", beginn, quelle, wer, lauf });
}
