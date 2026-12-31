// ═══════════════════════════════════════════════════════════════════
// Make.com Webhook-Versand — löst dort automatisierte E-Mails aus.
// Die Plattform versendet für diese Ereignisse KEINE E-Mails direkt.
// Events: welcome | payment_details | followup_48h
// Siehe MIGRATION_INVENTORY.md
// ═══════════════════════════════════════════════════════════════════

import postgres from "postgres";
import { istGlobalPaket } from "@shared/fiaon-pakete";

// WICHTIG: Jeder neue Event-Typ MUSS zusätzlich in die Registry
// (server/make-events-registry.ts) eingetragen werden — sie ist die
// Quelle für die Event-Test-Konsole /admin/events (Paket T).
export type MakeEventType =
  | "welcome"
  // ── 18.09.2026 (Team-Feedback, Priorität 3) ──────────────────────────────
  // „Willkommen und Zugang" schickte `welcome` — die Antrag-eingegangen-Mail
  // OHNE Knopf, mit „Sie erhalten gleich eine separate E-Mail mit Ihren
  // Zahlungsdaten". 211 Handversände an 166 Menschen, 207 davon an Kunden mit
  // bezahlter Bestellung (Messung 18.09.2026). Der Weg in den Bereich ist
  // jetzt ein eigenes Ereignis mit Knopf.
  | "zugang_link"            // Weg in den Kundenbereich: Anmeldung + „Passwort festlegen"
  | "bereich_freigeschaltet" // nach dem geführten Startgespräch — der Bereich ist vollständig offen
  | "payment_details"
  | "followup_48h" // deprecated — ersetzt durch payment_reminder (Paket V)
  | "payment_reminder"
  | "claim_received"
  | "payment_confirmed"
  | "agent_payment_reminder"
  | "agent_invite"
  | "agent_password_reset"
  | "agent_payout_done"
  | "agent_payout_rejected"
  // E-484 (06.11.2026): Sammelmitteilung eines Auszahlungsplans (alle zehn ausgeführten Teilbeträge und zum Schluss) — nur über den Motor.
  | "agent_auszahlungsplan_stand"
  | "agent_callback_reminder"
  // Erinnerung an fehlende Bankdaten (20.08.2026): Ohne IBAN kann der Betreiber
  // nicht ueberweisen — und der Mensch wartet auf sein Geld, ohne zu wissen warum.
  | "agent_bank_reminder"
  | "agent_feedback_rewarded"
  | "agent_feedback_reply"
  | "lead_followup"
  | "lead_willkommen"        // E-210: Antwort auf das eben abgeschickte Werbeformular (einmal, mit persönlichem Link)
  | "lead_application_link"
  | "number_update_request" // #23: Kunde/Lead aktualisiert Telefonnummer selbst
  | "abo_payment_reminder"  // monatliche Paketrate fällig (Abo) — Stufen 1–3
  // E-406 B1 (19.10.2026): Mara-Inkasso, erste Stufe — EINE persönliche Mail an Tag 1–3 nach der Fälligkeit
  // (server/lib/fiaon-mara-rate-erinnerung.ts, Regel in shared/fiaon-mara-rate-erinnerung.ts). Zahlungspost ohne Verkauf.
  | "mara_rate_erinnerung"  // frisch fällige Rate: zahlen · kurz antworten · Rückruf wählen — 10–18 Uhr, nie doppelt
  | "aufgabe_zugewiesen"    // Vorgesetzter weist einem Mitarbeiter eine Aufgabe zu
  // Bewerbungen (E-177, 11.09.2026): an BEWERBER, gesiezt, ohne Fristen — nur von Hand aus /chef/s/bewerbungen.
  | "bewerbung_zusage"      // die Leitung sagt zu; der Zugangslink folgt getrennt mit agent_invite
  | "bewerbung_absage"      // die Leitung sagt ab
  // ── Lead-Pipeline und Terminsystem ────────────────────────────────────────
  | "nicht_erreicht_termin"  // ab dem 6. Fehlversuch (SCHWELLE_MAIL) → Kunde bucht selbst einen Termin
  // E-401 (5/6, 19.10.2026): Mara fasst nach dem 2. Fehlversuch selbst nach — EINE kurze Mail mit dem
  // persönlichen Terminlink (server/lib/fiaon-mara-nicht-erreicht.ts, Regel in shared/fiaon-nicht-erreicht-nachfass.ts).
  | "nicht_erreicht_zweimal"  // 2× nicht erreicht → Mara schickt den Terminlink, 08–20 Uhr, nie doppelt
  // E-406 C2 (19.10.2026): Nach dem Anruf schickt Mara die Zusammenfassung — Zahlungszusage, Rückruf oder kurze
  // Zusammenfassung der Notiz (server/lib/fiaon-mara-nacharbeit.ts, Regel in shared/fiaon-mara-nacharbeit.ts).
  | "mara_nacharbeit"         // nach dem Gesprächsergebnis mit Häkchen, 08–20 Uhr, nie doppelt
  | "termin_bestaetigung"    // Termin gebucht — mit Storno-Link
  | "termin_absage"          // Mitarbeiter hat abgesagt — Kunde erhaelt Bescheid + Neu-Buchen-Link
  | "termin_erinnerung"      // 24 h vor dem Termin
  // ── NEU 24.08.2026: der No-Show bekommt eine Antwort ──────────────────────
  // VORHER: Wurde ein Startgespraech als „verpasst" gemeldet, bekam der Kunde
  //   GAR NICHTS. Die Automatik aus fiaon-nicht-erreicht.ts schreibt erst ab
  //   dem sechsten erfolglosen Versuch, und der Lauf `runStartgespraechEin-
  //   ladungen` schickt fruehestens nach 48 Stunden wieder die generische
  //   Einladung — deren Text so klingt, als waere nie ein Termin gewesen.
  // NACHHER: Dieses Ereignis feuert SOFORT beim Melden, mit eigenem, ruhigem
  //   Text und dem Link auf einen neuen Termin.
  // GRUND: Auftrag des Inhabers vom 24.08.2026 — „wenn man ‚Kunde nicht
  //   erreicht' klickt muss der Kunde eine Email bekommen … hier neuen Termin
  //   buchen".
  | "termin_verpasst"        // Startgespraech nicht zustande gekommen — neuer Terminlink
  // Rueckholung offener Antraege (E-073ff, 02.09.2026) — fuenf Lagen, ein Ziel: der Termin.
  | "rueckhol_s1"            // frische Zahlungsmeldung, Geld noch nicht da
  | "rueckhol_s2"            // alte Zahlungsmeldung + Entschuldigung fuer die Mahnungen
  | "rueckhol_s3"            // Preis fehlte — unser technischer Bruch
  | "rueckhol_s4"            // Antrag+Betrag da, nie gemeldet — Erstkontakt
  // S5 ist die DAUERPFLEGE (02.09.2026 abends, Justins Grundsatz: nie ausschliessen,
  // bis Kunde oder Stopp): vier Blickwinkel, die alle 28 Tage rotieren.
  | "rueckhol_s5"            // Dauerpflege (a): Ihre Akte liegt weiter bereit
  | "rueckhol_s5b"           // Dauerpflege (b): was sich seit dem Antrag geaendert hat
  | "rueckhol_s5c"           // Dauerpflege (c): eine Frage, kein Verkauf
  | "rueckhol_s5d"           // Dauerpflege (d): ein Eintrag weniger
  | "bankverbindung_neu"     // NOTFALL 02.09.2026: Konto gewechselt — neue IBAN an alle mit Bankdaten der letzten 24 h
  | "kuendigung_bestaetigt"  // E-092: Kündigung eingegangen — letzte Rate bleibt fällig
  | "kuendigung_eingegangen" // Querprüfung 08.10.2026: Eingangsbestätigung der Kündigungsseite, sofort (§ 312k Abs. 4 BGB)
  | "vertrag_unterschreiben" // E-398: Bestellung ohne /antrag-neu (Betreuer-Anlage, alter Antrag) — Vertrag zum Unterschreiben (nur direkt über den Motor)
  | "vertrag_bestaetigen_bitte" // E-398: Bestand ohne Vertragsnachweis — bitte bestätigen (erst nach Justins „go“; nur direkt über den Motor)
  | "vertrag_beendet"        // E-092: letzte Rate bezahlt — der Vertrag ist aus
  // NEU 24.08.2026: Der Weg zum Girokonto beim Kooperationspartner (DKB) —
  // Voraussetzung fuer die Kreditkarte. Nur nach bestandener Pruefung aller
  // drei Bedingungen aus fiaon-konto-karte.ts. Wortwahl bindend: NIE
  // "Affiliate", immer Kooperationspartner.
  | "konto_karte_einladung"  // Girokonto beim Kooperationspartner, dann Kreditkarte
  | "onboarding_einladung"   // bezahlter Kunde soll sein Startgespraech buchen
  | "antrag_erinnerung"      // Antrag begonnen, nicht beendet — Kette nach E-023 (10 min, 16:30, 19:00, 07:30, 15:00 …)
  | "abo_verlaengerung_frage" // 12. Rate bezahlt — „Möchten Sie bleiben?" (E-024)
  // ── Registriert für /admin/events (Vorgesetzter kann testen + Make-Zweig bauen).
  //    NOCH KEIN automatischer Versand im Code verdrahtet (Empfehlung, Teil 1.3):
  | "payment_cancelled"       // Bestellung storniert
  | "payment_reactivated"     // abgelaufene Bestellung reaktiviert (neue Frist)
  | "documents_change_request"// Dokumente-Änderung angefordert (changes_requested)
  | "zustimmung_link"        // E-184: Bitte an den Kunden, AGB/Bonitätsprüfung/Vertrag selbst zu bestätigen
  | "global_termin"          // E-188: Bestätigung des Erstgesprächs zu FIAON Global (Kalender auf /business)
  // E-458 Nr. 11 (29.10.2026): vor und nach dem Global-Gespräch (server/lib/fiaon-global-gespraech.ts)
  | "global_termin_erinnerung" // am Vortag: „Morgen um … Uhr: Ihr Gespräch mit FIAON Global“
  | "global_termin_kurz"       // eine Stunde vorher
  | "global_nicht_erreicht"    // einmal, wenn ein Mensch „nicht erreicht“ einträgt — mit Link für eine neue Zeit
  | "global_termin_absage"     // E-476 Nachbesserung: WIR sagen ein Global-Gespräch ab — Business-Rahmen, Knopf „Neue Zeit wählen“
  // E-476 Scheibe 4 (05.11.2026): Justins Lead-Mails aus js@ (Gmail, nie über Make/Brevo) und die Info-Mail im Business-Rahmen —
  // registriert für Protokoll, Frequenzbremse und Mailwerk; ausgelöst nur von server/lib/fiaon-global-lead-post.ts bzw. dem Cockpit.
  | "global_lead_willkommen"   // Willkommen an einen neuen Business-Lead (js@, Justins Unterschrift, persönlicher Terminlink)
  | "global_lead_nachfass"     // Nachfass N1–N3 im selben Faden (js@)
  | "global_pruef_erinnerung"  // E-667: tägliche Erinnerung an die offene Prüfung (js@ / welcome@); E-672: Mail zum Schritt nach dem Verlassen
  | "global_info"              // Info-Mail nach dem Anruf (welcome@ als „FIAON Global“, Antworten an js@)
  // ── FIAON Global (E-188, 17.09.2026) — Firmenkunden, US-Struktur. Gehen NIE über Make:
  //    `global_auftrag` trägt Vertrag und Rechnung als PDF; der Bestellweg sendet alle drei
  //    direkt über den Motor (server/lib/fiaon-global-auftrag.ts) und protokolliert selbst.
  | "global_auftrag"         // Auftrag unterschrieben: Vertrag + Rechnung als PDF, Knopf zur Zahlungsseite
  | "global_start"           // Zahlung eingegangen: Ansprechpartner, Unterlagenliste, Startgespräch
  | "global_stichtag"        // der im Startgespräch festgelegte Stichtag, in Textform
  // ── „Mein Auftrag" (E-188): ebenfalls nur Direktversand, je deutsch und englisch
  //    (server/mail/vorlagen/global-bereich.ts, Auslöser in server/lib/fiaon-global-bereich.ts).
  | "global_zugang"          // frischer Link zu „Mein Auftrag" — angefordert vom Kunden oder aus dem Office
  | "global_etappe"          // neue Etappe im Auftrag, mit nächstem Schritt
  | "global_frist"           // Erinnerung aus dem Pflichtenkalender (rund einen Monat / eine Woche vorher)
  | "global_dokument"        // FIAON hat ein Dokument im Dokumentenraum bereitgestellt
  | "global_nachricht"       // E-338: FIAON hat im Gesprächsfaden geantwortet (Inhalt nur im Portal)
  | "global_neuigkeiten"     // E-467: „Neu für Sie" gebündelt per Mail (Lauf global_neuigkeiten_mail)
  // ── Der persönliche Zugang (E-423, 22.10.2026) — nur Direktversand (server/mail/vorlagen/global-konto.ts,
  //    Auslöser in server/lib/fiaon-global-konto.ts), je deutsch und englisch, transaktional.
  | "global_zugang_einladung" // „Zugang einrichten“ — nach der Annahme oder von Hand (Link 7 Tage, einmal)
  | "global_login_code"       // der sechsstellige Code bei Anmeldung, Einrichtung und neuem Passwort (10 Minuten)
  | "global_passwort_neu"     // „Passwort vergessen“ — Link 60 Minuten, einmal
  | "global_unterschrift_code" // 22.10.2026: Code zum digitalen Unterschreiben im Portal (10 Minuten)
  | "global_gruendungsbogen_zugang" // E-526: persönlicher Link zum Gründungsbogen (14 Tage), vom Mitglied selbst angefordert
  | "global_zahlung_erinnerung" // ruhige Erinnerung am 3. und 7. Tag nach dem Auftrag (server/lib/fiaon-global-zahlungstakt.ts)
  // ── Die Bonitätsauskunft (E-240, 24.09.2026): seit heute automatisch aus dem
  //    Liefer-Weg (server/lib/fiaon-auskunft-lieferung.ts), die Namen bleiben.
  | "schufa_approved"         // eine Datenkopie ist eingegangen (Vorgang Selbstauskunft „bewilligt")
  | "schufa_rejected"         // eine Auskunftei hat eine Rückfrage (Vorgang Selbstauskunft „abgelehnt")
  | "schufa_requested"        // nach der Zahlung: Anfragen angelegt, Vollmacht und Anfragen unterschreiben
  | "auskunft_angebot"        // WERBUNG: das Angebot der Auskunft an Bestandskunden (drei Fassungen, Abmeldelink Pflicht)
  | "auskunft_kundenpreis"    // E-243: der Kundenpreis-Link, vom Kunden selbst auf /bonitaet-antrag angefordert (keine Werbung)
  | "auskunft_zahlung_erinnerung" // E-244: Zahlungserinnerung an eine offene Auskunft-Bestellung (server/lib/fiaon-auskunft-erinnerung.ts)
  | "account_suspended"       // Konto gesperrt
  | "account_activated"       // Konto aktiviert
  | "profile_query"           // Profil-Rückfrage an den Kunden
  | "gdpr_deleted"            // Löschbestätigung (DSGVO)
  | "contract_signed"         // Agent hat den Handelsvertretervertrag digital signiert (Prompt 2 D)
  | "commission_statement_issued" // Provisions-Abrechnung/Gutschrift erzeugt (Prompt 2 E)
  // ── /app Scheibe 6 (06.09.2026) ───────────────────────────────────────────
  | "app_login_link"          // Anmelde-Link ohne Passwort (Modul C, fiaon-app-login.ts)
  | "app_monatsbericht"       // Monatsbericht des Kundenbereichs (fiaon-monatsbericht.ts), hinter fiaon_settings.app_bericht_mail
  // ── Der neue Privatantrag /antrag-neu (05.10.2026, E-282) — geht NIE über Make: Die Mail trägt das
  //    Vertrags-PDF als Anhang (dauerhafter Datenträger, § 312f BGB). Versand und Protokoll stehen in
  //    server/lib/fiaon-antrag-neu-bestaetigung.ts (direkt über den Motor, wie globalMailSenden).
  | "vertrag_bestaetigung"
  // E-IT-D (08.10.2026, 4b): die freigegebene FIAON Finanz- und Bonitätsauswertung liegt im Bereich — nur über den Motor.
  | "finanzauswertung_bereit"   // Vertrag angenommen: Bestätigung mit Vertrags-PDF (Leistung, Widerrufsbelehrung, Nachweis)
  // E-357 (14.10.2026): an den Mitarbeiter — „Die Bonitätsauswertung für Ihren Kunden … ist da“, PDF + Link. Nur über den Motor.
  | "finanzauswertung_mitarbeiter"
  // E-487 (09.11.2026): Maras Mail „Ihr Vorsorge-Überblick“ — WERBUNG für die FIAON-eigene Leistung (persönlicher Link zur
  // Selbstbuchung beim Partner). Nur über den Motor, nur nach Justins Freigabe im Mailwerk (Tür unten: vorsorgeTuerSperre).
  | "vorsorge_ueberblick"
  // E-617 (21.12.2026): die EINE Erinnerung dazu — dieselbe Freigabe, dieselbe Tür.
  | "vorsorge_erinnerung"
  // E-655 (28.12.2026): „Bonität stärken“ — die Einladung im großen Kreis „privat“ (Kunden, Anträge, Leads). Dieselbe Tür.
  | "vorsorge_bonitaet";

export interface MakeWebhookPayload {
  email: string;
  vorname?: string | null;
  nachname?: string | null;
  antrag_id?: string;
  payment_reference?: string | null;
  betrag?: string | null;
  paket?: string | null;
  [key: string]: unknown;
}

// P5: Diagnose-Bridge — lazy import, non-blocking, wirft nie (kein Zyklus,
// Maskierung passiert im Diagnose-Modul serverseitig vor Speicherung).
function reportDiag(e: { severity: "kritisch" | "warnung" | "info"; code: string; message: string; hint?: string; ref?: string | null }): void {
  import("./lib/fiaon-diagnostics")
    .then((d) => d.logDiagnostic({
      severity: e.severity, category: "email_make", code: e.code, message: e.message, hint: e.hint,
      link: e.ref ? `/admin/zahlungen?ref=${encodeURIComponent(String(e.ref))}` : undefined,
      action: e.ref ? { kind: "resend_event", label: "Event erneut senden", ref: String(e.ref) } : null,
    }))
    .catch((e) => console.error("[MAKE] Diagnose-Eintrag zum Mailfehler nicht geschrieben "
      + "— der Fehler bleibt damit unsichtbar in /admin/events:", e));
}

/** Ergebnis eines Versands — mit Grund, falls er nicht geklappt hat. */
export interface MakeVersand {
  ok: boolean;
  /** Klartext für die Oberfläche, z. B. „HTTP 400 von Make" oder „Zeitüberschreitung". */
  grund?: string;
  /** Beim Direktversand: die Annahme-Kennung von Brevo — die erste echte Zustellspur. */
  brevoMessageId?: string | null;
  /** 18.09.2026: Hinweis an den Mitarbeiter (z. B. Adresse zuletzt gesperrt), auch bei Erfolg. */
  hinweis?: string | null;
  /**
   * 25.09.2026 (E-240): true = die Tür hat JA gesagt, erst der Weg dahinter
   * (Make, Direktversand) ist gescheitert. Fehlt es bei `ok: false`, war es ein
   * Urteil der Tür über den Empfänger (Sperre, Bremse, keine Adresse …) — dann
   * darf KEIN Aufrufer die Mail auf einem zweiten Weg nachschicken
   * (fiaon-lead-strecke.ts, „DER ZWEITE WEG").
   */
  transport?: boolean;
}

// ── DER VERSANDWEG-SCHALTER (28.08.2026) ────────────────────────────────────
// `mail_versandweg` in fiaon_settings entscheidet, was HINTER dieser Tür
// passiert: „make" (Webhook wie bisher) oder „direkt" (der Mail-Motor rendert
// die Quelltext-Vorlage und sendet über Brevo). `mail_direkt_ausnahmen` ist
// eine Kommaliste von Ereignissen, die trotz „direkt" weiter über Make laufen
// — die Rückzugslinie, falls EINE Vorlage klemmt, ohne alles umzuschalten.
// 60 Sekunden Cache: Der Schalter liegt an einem Pfad, den 26.000 Mails im
// Monat nehmen; er darf keine eigene Datenbanklast erzeugen.
let versandwegCache: { wert: { weg: string; ausnahmen: Set<string> }; bis: number } | null = null;

async function versandwegLesen(): Promise<{ weg: string; ausnahmen: Set<string> }> {
  if (versandwegCache && Date.now() < versandwegCache.bis) return versandwegCache.wert;
  let wert = { weg: "make", ausnahmen: new Set<string>() };
  try {
    if (process.env.DATABASE_URL) {
      if (!diagPool) diagPool = postgres(process.env.DATABASE_URL, { ssl: "require", max: 1 });
      const rows = await diagPool`
        SELECT key, value FROM fiaon_settings
        WHERE key IN ('mail_versandweg', 'mail_direkt_ausnahmen')
      `;
      const map = Object.fromEntries(rows.map((r: any) => [r.key, String(r.value ?? "")]));
      wert = {
        weg: map.mail_versandweg === "direkt" ? "direkt" : "make",
        ausnahmen: new Set(String(map.mail_direkt_ausnahmen || "").split(",").map((s) => s.trim()).filter(Boolean)),
      };
    }
  } catch {
    // Ohne Datenbank gilt der sichere Standard: der bewährte Make-Weg.
  }
  versandwegCache = { wert, bis: Date.now() + 60_000 };
  return wert;
}

/** Für die Steuerzentrale: Schalter-Änderung sofort wirksam machen. */
export function versandwegCacheLeeren(): void { versandwegCache = null; }

/**
 * Sendet einen Webhook an Make.com (URL aus env MAKE_WEBHOOK_URL).
 * Fehler blockieren NIEMALS den Nutzer-/Zahlungsflow — sie werden nur geloggt.
 *
 * Diese Variante gibt den GRUND zurück. Gebraucht überall, wo ein Fehlschlag
 * Folgen hat: Die Abo-Mahnstufe darf nur fortschreiten, wenn die Mail wirklich
 * rausging — sonst landet ein Kunde nach 14 Tagen auf „Entscheidung nötig",
 * ohne je eine Erinnerung bekommen zu haben.
 */
export async function sendMakeWebhookMitGrund(
  eventType: MakeEventType, payload: MakeWebhookPayload,
  /** E-168: `manuell` = von einem Mitarbeiter ausgelöst — nur die harte Sperre gilt, keine Ruhe. */
  opts: { manuell?: boolean } = {},
): Promise<MakeVersand> {
  // ── DIE ADRESSE KOMMT VON DER PERSON, NICHT VON DER BESTELLZEILE ────────
  // Siehe server/lib/fiaon-empfaenger.ts. Die Auflösung steht HIER, an der
  // einen Tür, durch die jeder Versand muss — und nicht in den 29
  // Aufrufstellen, von denen man beim nächsten Umbau eine vergisst.
  //
  // Zwei Dinge passieren dabei:
  //   1. Eine leere oder schlechtere Adresse wird durch die bessere ersetzt.
  //   2. Ist ÜBERHAUPT keine Adresse auffindbar, geht nichts raus — und der
  //      Fehlschlag steht mit Grund im Protokoll. Vorher wurde `email: ""`
  //      an Make geschickt, Make antwortete 200, und die Mail verschwand
  //      lautlos. Das ist der gemeldete Fall „viele bekommen keine Mail".
  const aufgeloest = await adresseBestimmen(payload);
  if (!aufgeloest.email) {
    const erg: MakeVersand = { ok: false, grund: aufgeloest.grund! };
    protokollNebenbei(eventType, payload, erg);
    console.warn(`[MAKE-WEBHOOK] '${eventType}' NICHT gesendet: ${aufgeloest.grund}`);
    return erg;
  }
  if (aufgeloest.email !== payload.email) {
    payload = { ...payload, email: aufgeloest.email, empfaenger_quelle: aufgeloest.quelle };
  }
  // ── KEINE KUNDENDATEN AN GESPERRTE MITARBEITER (31.10.2026) ─────────────
  // Aufgaben, Rückruf- und Zahlungs-Erinnerungen und Finanzauswertungen fragten nur nach der Zuständigkeit und gingen
  // weiter an die private Adresse eines gesperrten Kontos. Dieselbe Tür wie die Adresse: hier, nicht an den Aufrufstellen.
  const gesperrt = await (await import("./lib/fiaon-gesperrt-mail")).gesperrtMailGrund(eventType, aufgeloest.email);
  if (gesperrt) {
    const erg: MakeVersand = { ok: false, grund: gesperrt };
    protokollNebenbei(eventType, payload, erg);
    console.warn(`[MAKE-WEBHOOK] '${eventType}' NICHT gesendet: ${gesperrt}`);
    return erg;
  }

  // ── FIAON GLOBAL BEKOMMT KEINE MAIL DER PRIVATKUNDENLINIE (17.09.2026, E-188) ──
  // Dieselbe Begründung wie bei der Adresse: EINE Tür statt 29 Aufrufstellen. Die Automatik
  // ist an ihren Quellen abgeschaltet (fiaon-antrag.ts, fiaon-rueckholung.ts) — aber es gibt
  // Knöpfe: „Zahlungsdaten senden" in der Akte, „Rechnung stellen", die Vorlagen aus dem
  // Sende-Menü. Jede dieser Mails spricht von Bonität, Bereich und Karte und druckt die
  // Bankdaten in den Text. An einen Firmenkunden mit einem Auftrag über 2.499 € und mehr
  // gehört keine davon; er bekommt Vertrag, Rechnung und Startmail aus dem Bestellweg.
  // Entschieden wird an der BESTELLUNG der Nutzlast — derselbe Mensch darf für sein
  // Privatpaket weiter jede Mail bekommen. Bei einer Störung lässt die Wand durch.
  // E-272 (02.10.2026): „derselbe Mensch“ heißt seitdem: einer MIT bezahltem Stufenpaket
  // („gemischt“). Ohne eins ist er Global-Kunde — dann gilt zusätzlich die Wand darunter.
  if (PRIVATLINIE.has(eventType) && !payload.test) {
    const global = await istGlobalBestellung(payload).catch(() => false);
    if (global) {
      const erg: MakeVersand = { ok: false, grund: "FIAON Global: Diese Mail gehört zur Privatkundenlinie. Der Firmenkunde bekommt Vertrag, Rechnung und Startmail aus dem Bestellweg — siehe /chef/s/global-auftraege." };
      protokollNebenbei(eventType, payload, erg);
      console.warn(`[MAKE-WEBHOOK] '${eventType}' NICHT gesendet: Bestellung ${payload.antrag_id ?? payload.payment_reference ?? "?"} ist ein Global-Auftrag.`);
      return erg;
    }
  }

  // ── … UND EIN KUNDE VON FIAON GLOBAL KEINE WERBUNG UND MAHNUNG DER PRIVATLINIE (02.10.2026, E-272) ──
  // Die Wand oben fragt die BESTELLUNG. William Hildbrand (Person 13411) hatte ein offenes
  // Individualangebot über FIAON Global und daneben einen alten, nie bezahlten Privatantrag — die
  // Mahnung, die Rückholung oder die Antrags-Erinnerung zu DIESER Zeile hätte die Wand passiert.
  // Justin: „nehme ihn bitte komplett aus den Workflows … Er soll Global bleiben, also keine
  // unnötigen Mails“. Deshalb zusätzlich je MENSCH: Ist der Empfänger Global-Kunde (Angebot oder
  // Global-Auftrag, KEIN bezahltes Stufenpaket — fiaon-global-kunde.ts), geht keines der Ereignisse
  // aus PRIVATLINIE_PERSON raus. Die Läufe selbst lassen ihn schon aus; das hier fängt Knöpfe und
  // jeden künftigen Auslöser. Pflichtmails, Zahlungspost, Termine und die Global-Mails bleiben frei
  // (Liste und Gründe unten). Auch von Hand — wie die Wand oben. Bei einer Störung lässt sie durch.
  if (PRIVATLINIE_PERSON.has(eventType) && !payload.test) {
    const globalKunde = await empfaengerIstGlobalKunde(payload).catch((e) => {
      console.error(`[MAKE-WEBHOOK] '${eventType}': Global-Kunde nicht prüfbar — lasse durch:`, e instanceof Error ? e.message : e);
      return false;
    });
    if (globalKunde) {
      const erg: MakeVersand = { ok: false, grund: "FIAON Global: Der Empfänger ist Kunde von FIAON Global — Werbung, Mahnungen und Verkaufsmails der Privatkundenlinie gehen nicht an ihn (E-272). Sein Ansprechpartner fasst persönlich nach." };
      protokollNebenbei(eventType, payload, erg);
      console.warn(`[MAKE-WEBHOOK] '${eventType}' NICHT gesendet: Empfänger ${payload.email || "?"} ist Kunde von FIAON Global (E-272).`);
      return erg;
    }
  }

  // ── … UND DIE KUNDIN EINES FIRMENANGEBOTS BEKOMMT KEINE AUTOMATISCHE MAIL (07.10.2026, E-301) ──
  // Justin: „Link nur an Justin, KEINE Mail an die Kundin.“ Die Wand darüber lässt Pflichtmails, Zahlungspost und Termine
  // für Global-Kunden durch — für eine Firmenkundin gilt mehr: Terminerinnerung und -absage, Zahlungspost und jede Vorlage
  // gehen nur von Hand (opts.manuell) an sie. Erkannt an der Adresse (fiaon-global-firma-post.ts). Bei einer Störung
  // lässt sie durch wie die Wände oben.
  // E-693 (31.12.2026): Post ans eigene Team überspringt die Frage, und wer nur eine offene Prüfungsseite hat, bekommt die Bestätigung
  // und die Erinnerung zu dem Gespräch, das er selbst gebucht hat (Gründe: fiaon-global-firma-post.ts).
  if (!payload.test && !opts.manuell) {
    const firmaKundin = await import("./lib/fiaon-global-firma-post")
      .then(async (m) => !m.istTeamPost(eventType) && await m.firmaKundinAdresse(String(payload.email || ""))
        && !(m.GESPRAECH_POST.has(eventType) && await m.nurPruefungsLead(String(payload.email || ""))))
      .catch((e) => {
        console.error(`[MAKE-WEBHOOK] '${eventType}': Firmenkundin nicht prüfbar — lasse durch:`, e instanceof Error ? e.message : e);
        return false;
      });
    if (firmaKundin) {
      const { FIRMA_KEINE_AUTOMATIK } = await import("./lib/fiaon-global-firma-post");
      const erg: MakeVersand = { ok: false, grund: FIRMA_KEINE_AUTOMATIK };
      protokollNebenbei(eventType, payload, erg);
      console.warn(`[MAKE-WEBHOOK] '${eventType}' NICHT gesendet: ${payload.email || "?"} ist Kundin eines Firmenangebots (E-301) — nur von Hand.`);
      return erg;
    }
  }

  // ── DIE VERTRAGSBESTÄTIGUNG NUR MIT IHREM PDF (05.10.2026, E-282) ─────────
  // Die Mail sagt „Im Anhang finden Sie Ihren Vertrag“. Durch diese Tür reist kein Anhang —
  // ein echter Versand von hier wäre eine Vertragsbestätigung ohne Vertrag. Der eine Weg ist
  // vertragBestaetigungSenden (server/lib/fiaon-antrag-neu-bestaetigung.ts); hier geht nur der
  // Prüfversand (test: true) an eine Testadresse durch.
  if (!payload.test && eventType === "vertrag_bestaetigung") {
    const erg: MakeVersand = { ok: false, grund: "Die Vertragsbestätigung geht nur mit dem Vertrags-PDF raus — über vertragBestaetigungSenden (server/lib/fiaon-antrag-neu-bestaetigung.ts), nicht über diese Tür." };
    protokollNebenbei(eventType, payload, erg);
    console.warn(`[MAKE-WEBHOOK] 'vertrag_bestaetigung' NICHT gesendet an ${payload.email || "?"}: nur über vertragBestaetigungSenden (mit PDF).`);
    return erg;
  }

  // ── WERBUNG NUR MIT ABMELDELINK (18.09.2026) ────────────────────────────
  // Lead-Strecke und Dauerpflege schreiben Menschen ohne Vertrag an. Fehlt
  // der Abmeldelink, rendert das Gerüst die Zeile „Hier abmelden" nicht mehr
  // (vorher: ein Link mit leerem Ziel) — und eine Werbemail ohne Ausgang geht
  // hier gar nicht erst raus. Dieselbe Tür für Automatik, Handversand und
  // Make-Weg; die Liste steht im Motor (ABMELDEPFLICHT).
  if (!payload.test) {
    const { ABMELDEPFLICHT } = await import("./mail/motor");
    if (ABMELDEPFLICHT.has(eventType) && !String(payload.abmelde_url ?? "").trim()) {
      const erg: MakeVersand = { ok: false, grund: "Werbe-Mail ohne Abmeldelink — nicht verschickt. Der Auslöser muss abmelde_url mitgeben." };
      protokollNebenbei(eventType, payload, erg);
      console.warn(`[MAKE-WEBHOOK] '${eventType}' NICHT gesendet: kein Abmeldelink an ${payload.email || "?"}.`);
      return erg;
    }
  }

  // ── DAS AUSKUNFT-ANGEBOT NIE AN KÄUFER (24.09.2026, E-240) ─────────────────
  // Am 24.09. bekamen 27 Menschen die Aufforderung zur Auskunft, die sie längst
  // bezahlt hatten. Die Werbesperre, die Kündigung und die Grundlage nach § 7
  // Abs. 3 UWG prüft die Frequenzbremse (sperrUrteil in fiaon-mail-frequenz.ts,
  // auch beim Handversand); hier steht, was nur der Stand der Auskunft weiß:
  // bezahlt, Zahlung gemeldet oder ein Dokument in der Akte — dann kein Angebot,
  // auch nicht von Hand. Bei einer Störung lässt die Tür durch wie die Bremse.
  //
  // E-241 (25.09.2026): Die Tür kennt den KREIS des Verkaufstakts (auskunft_verkauf_kreis).
  // Sie fragt angebotTuerSperre (fiaon-auskunft-verkauf.ts) — dieselbe Grundmenge, aus der der
  // Takt wählt, damit Takt und Tür nie auseinanderlaufen: bei „uwg" die Tür aus E-240 unverändert
  // (erst die erste Paketzahlung), bei „alle" automatisch nur Segment A/B/C ohne Sperrgrund, von
  // Hand der Kaufstand. Werbesperre, Abmeldung, STOPP und Vertriebssperre sperren in JEDEM Kreis.
  // E-243 (26.09.2026): „alle" umfasst dazu die Abbrecher (Antrag begonnen) — und schließt Stornierte
  // aus; beides entscheidet dieselbe Grundmenge (personImPool), hier ändert sich nichts.
  if (!payload.test && eventType === "auskunft_angebot") {
    try {
      // Gegenlesen 24.09.2026: dazu die Vertriebssperre (is_blocked) — wer „kein Interesse"
      // gesagt hat, bekommt auch per Mail keinen Verkauf (werbungVerboten in fiaon-mail-frequenz.ts).
      const { angebotTuerSperre } = await import("./lib/fiaon-auskunft-verkauf");
      const personId = payload.person_id != null && Number(payload.person_id) > 0 ? Number(payload.person_id) : await personAusNutzlast(payload);
      const sperre = await angebotTuerSperre(personId, { manuell: opts.manuell === true });
      if (sperre) {
        const erg: MakeVersand = { ok: false, grund: sperre };
        protokollNebenbei(eventType, payload, erg);
        console.warn(`[MAKE-WEBHOOK] 'auskunft_angebot' NICHT gesendet an ${payload.email || "?"}: ${sperre}`);
        return erg;
      }
    } catch (e) {
      console.error("[MAKE-WEBHOOK] Stand der Auskunft nicht prüfbar — lasse durch wie die Frequenzbremse:", e instanceof Error ? e.message : e);
    }
  }

  // ── „IHR VORSORGE-ÜBERBLICK“ NUR MIT FREIGABE (09.11.2026, E-487) ─────────
  // Justin drückt den Knopf (Chefbüro › Mailwerk): Ohne Freigabe geht KEINE echte Mail dieses Ereignisses raus — weder aus
  // dem Takt noch von Hand —, mit Freigabe nur an Menschen im eingestellten Kreis ohne Sperre (vorsorgeTuerSperre in
  // server/lib/fiaon-vorsorge-einladung.ts: dieselben Fakten und dieselbe reine Entscheidung wie Takt und Zählung, dazu
  // koopKandidat und die Werbe-Regel des Menschen). Anders als beim Auskunft-Angebot lässt diese Tür bei einer Störung NICHT
  // durch: Die Mail ist nie dringend — im Zweifel geht sie morgen.
  // E-617: Die Erinnerung geht durch dieselbe Tür (nur wer die erste Mail bekam, genau einmal).
  if (!payload.test && (eventType === "vorsorge_ueberblick" || eventType === "vorsorge_erinnerung" || eventType === "vorsorge_bonitaet")) {
    let sperre: string | null;
    try {
      const { vorsorgeTuerSperre } = await import("./lib/fiaon-vorsorge-einladung");
      const personId = payload.person_id != null && Number(payload.person_id) > 0 ? Number(payload.person_id) : await personAusNutzlast(payload);
      sperre = await vorsorgeTuerSperre(personId, eventType === "vorsorge_erinnerung" ? "erinnerung" : "erste", eventType);
    } catch (e) {
      sperre = `Sperre: Prüfung nicht möglich (${e instanceof Error ? e.message.slice(0, 120) : "unbekannt"}) — nicht verschickt.`;
    }
    if (sperre) {
      const erg: MakeVersand = { ok: false, grund: sperre };
      protokollNebenbei(eventType, payload, erg);
      console.warn(`[MAKE-WEBHOOK] '${eventType}' NICHT gesendet an ${payload.email || "?"}: ${sperre}`);
      return erg;
    }
  }

  // ── ZAHLUNGSMAILS EINER AUSKUNFT (24.09.2026, E-240) ──────────────────────
  // payment_details und payment_confirmed kommen aus sechs Aufrufstellen, keine
  // sagt, WAS bestellt wurde. Die Tür schaut an der Bestellung nach: Ist es eine
  // Bonitätsauskunft, trägt die Nutzlast `produktkategorie: "auskunft"` und die
  // Auskunfteien des Landes — und der Motor nimmt die Auskunft-Fassung statt
  // „schalten wir Ihren Bereich frei" / „Ihr Zugang ist da".
  // Integration 26.09.2026 (E-243): dazu claim_received („Ich habe überwiesen") — die Auskunft-Fassung
  // sagt nicht „Ihr Bereich geht auf, Sie erhalten Ihre Zugangs-Mail".
  // E-244 (26.09.2026): dazu die Zahlungserinnerung der Auskunft — sie braucht Land, Art und die Widerrufs-Werte
  // (Vertragsbestätigung und Belehrung, solange keine protokolliert ist) aus derselben Anreicherung.
  if (eventType === "payment_details" || eventType === "payment_confirmed" || eventType === "claim_received" || eventType === "auskunft_zahlung_erinnerung") {
    try {
      const { auskunftMailAnreichern } = await import("./lib/fiaon-auskunft-lieferung");
      payload = await auskunftMailAnreichern(payload);
    } catch (e) {
      console.warn(`[MAKE-WEBHOOK] '${eventType}': Produktkategorie nicht bestimmbar — Paket-Fassung bleibt:`, e instanceof Error ? e.message : e);
    }
  }

  // ── DIE FREQUENZBREMSE (02.09.2026) ────────────────────────────────────
  // Sie steht hier und nicht in den Läufen, weil es mehr als einen Auslöser
  // gibt: der Mahn-Takt, der Massenversand (der `maxReminders: null` setzt und
  // damit jeden Deckel aushebelt) und Handversände. Gemessen am 01.09.2026:
  // 18.641 Mahnungen an 1.227 Empfänger, Schnitt 15,2, Maximum 56 — und ein
  // Empfänger mit nur ZWEI Anträgen bekam trotz 20-Stunden-Sperre täglich 3-4
  // Mails. Wer jeden Pfad einzeln absichert, vergisst beim nächsten Umbau einen.
  //
  // Pflichtmails (Zugang, Zahlungsbestätigung, Terminbestätigung) laufen ohne
  // Prüfung durch — die Liste steht in fiaon-mail-frequenz.ts. Bei einer
  // Störung lässt die Bremse durch, statt den Mailverkehr anzuhalten.
  //
  // ── ZAHLUNGSPOST TROTZ BREVO-ABMELDUNG (08.10.2026, Justin: „Ja, Zahlungspost zustellen.“) ──
  // VOR der Bremse, weil die Bremse die Freigabe lesen muss (Erstzahlung trotz der Werbesperre, die die
  // Freigabe selbst gesetzt hat). Steht die Adresse zuletzt als „blockiert“ im Protokoll und ist sie bei Brevo
  // NUR abgemeldet, sperrt die Freigabe zuerst die Werbung der Person und hebt dann die Brevo-Sperre auf —
  // einmal je Adresse, höchstens 30 am Tag, nur mit offener Rate oder Erstzahlung. Rückläufer, Spam, ein
  // „Stopp“ und eine Lead-Abmeldung bleiben gesperrt. Kostet je Zahlungsmail EINE Abfrage (der jüngste
  // Zustellbefund), alles Weitere nur bei „blockiert“. Wirft nie.
  if (!payload.test) {
    const fg = await import("./lib/fiaon-zahlungspost-freigabe")
      .then((m) => m.zahlungspostFreigeben(String(payload.email || ""), eventType))
      .catch(() => null);
    if (fg) console.log(`[ZAHLUNGSPOST] '${eventType}' an ${payload.email}: ${fg.freigegeben ? fg.grund : `keine Freigabe — ${fg.grund}`}`);
  }
  const { darfAnEmpfaenger, frequenzRuhe } = await import("./lib/fiaon-mail-frequenz");
  if (!opts.manuell) {
    // E-168: Schon einmal zurückgehalten? Dann ruhen — ohne neuen Protokolleintrag.
    const ruhe = await frequenzRuhe(String(payload.email || ""), eventType);
    if (ruhe) return { ok: false, grund: ruhe };
  }
  // E-240: die Nutzlast reist mit — die Bremse entscheidet an ihr, ob eine Unterlagen-Mail an eine
  // Werbesperre ein Kaufangebot trägt (sperrUrteil in fiaon-mail-frequenz.ts).
  const frequenz = await darfAnEmpfaenger(String(payload.email || ""), eventType, { manuell: opts.manuell === true, nutzlast: payload as Record<string, unknown> });
  // E-IT-B Fertigstellung (08.10.2026, Befund 15): Die Konto-&-Karte-Einladung hebt NIE eine Brevo-Sperre auf
  // (Justin, 08.10.: „KEIN automatisches Aufheben“ — die Leitung prüft sie von Hand). Die Zustellprüfung der Akte
  // sieht nur diesen Menschen; die Bremse hier jeden Rückläufer an der ADRESSE — ohne diese Ausnahme hätte ein
  // erneuter Versand dort still entsperrt. Die Mail geht trotzdem an Brevo; ist die Adresse gesperrt, steht
  // „blockiert“ im Protokoll und in der Akte.
  const ohneEntsperren = eventType === "konto_karte_einladung";
  if (frequenz.ok && frequenz.sperreAufheben && !ohneEntsperren) {
    const { brevoSperreAufheben } = await import("./lib/fiaon-brevo");
    const aufgehoben = await brevoSperreAufheben(String(payload.email || ""));
    console.log(`[FREQUENZ] Handversand '${eventType}' an ${payload.email}: Brevo-Sperre ${aufgehoben ? "aufgehoben" : "nicht aufhebbar"}.`);
  }
  if (!frequenz.ok) {
    // ── „FREQUENZBREMSE" NUR, WO SIE ES IST (25.09.2026, E-240) ─────────────
    // Die Bremse ist seit dem 11.09. aus (frequenzbremse_an = 0, E-182) — trotzdem
    // stand vor jeder Ablehnung „Frequenzbremse:", auch vor der Werbesperre, der
    // unzustellbaren Adresse und den Vertragsregeln (sperrUrteil). Bremse sind nur
    // die Deckel und die 14-Tage-Ruhe nach Blockaden (darfAnEmpfaenger); alles
    // andere heißt „Sperre:". Beide Präfixe lesen die Protokoll-Leser als Urteil
    // über den Empfänger (fiaon-rueckholung.ts, fiaon-auskunft-verkauf.ts); die
    // 20-Stunden-Ruhe (frequenzRuhe) folgt nur der echten Bremse.
    const istBremse = /^(Tages|Wochen|Monats)deckel erreicht|^Postfach hat zuletzt mehrfach blockiert/.test(String(frequenz.grund ?? ""));
    const erg: MakeVersand = { ok: false, grund: `${istBremse ? "Frequenzbremse" : "Sperre"}: ${frequenz.grund}` };
    protokollNebenbei(eventType, payload, erg);
    console.warn(`[FREQUENZ] '${eventType}' an ${payload.email} zurueckgehalten: ${frequenz.grund}`);
    return erg;
  }
  // ── DER SCHALTER: MAKE ODER DIREKT ──────────────────────────────────────
  // „direkt" nur, wenn der Motor das Ereignis kennt UND es nicht auf der
  // Ausnahmenliste steht. Alles andere nimmt weiter den bewährten Make-Weg —
  // ein unbekanntes neues Ereignis fällt also nie ins Leere.
  let erg: MakeVersand;
  const schalter = await versandwegLesen();
  // ── AUSKUNFT NUR ÜBER DEN MOTOR (25.09.2026, E-240) ─────────────────────
  // Die Auskunft-Mails gibt es nur als Quelltext-Vorlage: Die Zahlungsdaten
  // tragen die Widerrufsbelehrung in Textform (ohne sie beginnt die Frist nicht)
  // und die Vertragsbestätigung (§ 312f BGB); Angebot und schufa_* haben kein
  // Make-Szenario. Stünde der Schalter auf „make" (die Notbremse) oder das
  // Ereignis auf der Ausnahmenliste, bekäme ein Auskunft-Käufer die Paket-Mail
  // aus Brevo („wir schalten Ihren Bereich frei") — ohne Belehrung.
  const auskunftZeile = String(payload.produktkategorie ?? "") === "auskunft"
    || /^FIAON-SCHUFA-/i.test(String(payload.antrag_id ?? ""));
  // 26.09.2026 (E-243): auskunft_kundenpreis gibt es ebenfalls nur als Quelltext-Vorlage.
  // E-244 (26.09.2026): die Zahlungserinnerung der Auskunft ebenso — sie trägt die Belehrung, und Make kennt sie nicht.
  // 05.10.2026 (E-282): vertrag_bestaetigung ebenso — Make kennt sie nicht. Durch diese Tür kommt sie nur als
  // Prüfversand (Wand oben); der echte Versand mit PDF läuft direkt am Motor.
  // E-484 (06.11.2026): die Sammelmitteilung des Auszahlungsplans ebenso — ohne Make-Szenario. Über Make antwortete
  // dort womöglich ein Router mit 200 ohne Zweig, und die Abrechnungen stünden als zugestellt, ohne dass eine Mail kam.
  // E-487 (09.11.2026): „Ihr Vorsorge-Überblick“ ebenso — Make hat kein Szenario dafür (ein 200 ohne Zweig wäre eine Mail, die nie kam).
  const nurMotor = ["auskunft_angebot", "auskunft_kundenpreis", "auskunft_zahlung_erinnerung", "schufa_requested", "schufa_approved", "schufa_rejected", "vertrag_bestaetigung", "finanzauswertung_bereit", "finanzauswertung_mitarbeiter", "agent_auszahlungsplan_stand", "vorsorge_ueberblick", "vorsorge_erinnerung", "vorsorge_bonitaet"].includes(eventType)
    || ((eventType === "payment_details" || eventType === "payment_confirmed" || eventType === "claim_received") && auskunftZeile);
  if ((schalter.weg === "direkt" && !schalter.ausnahmen.has(eventType)) || nurMotor) {
    const motor = await import("./mail/motor");
    if (motor.hatVorlage(eventType)) {
      // ── KEIN WERBETEIL AN EINE WERBESPERRE (08.10.2026, Zahlungspost-Freigabe, nach der Prüfung) ──
      // Die Freigabe öffnet eine abgemeldete Adresse bei Brevo für jede Mail, die die Werbesperre durchlässt —
      // auch für Pflicht- und Leistungsmails mit Karten-Block oder Kartenbild. Steht an der Adresse eine
      // Werbesperre, gehen sie ohne beides raus (OHNE_WERBETEIL in server/mail/motor.ts). Lässt sich die
      // Werbesperre nicht lesen, fällt der Werbeteil weg (er ist nie der Inhalt der Mail). Über Make (Notbremse
      // mail_versandweg = „make") rendert Brevo seine eigene Vorlage — dort greift das nicht.
      if (!payload.test && motor.werbeteilMoeglich(eventType)) {
        const { werbesperreAnAdresse } = await import("./lib/fiaon-mail-frequenz");
        if (await werbesperreAnAdresse(String(payload.email || "")).catch(() => true)) payload = { ...payload, [motor.OHNE_WERBETEIL]: true };
      }
      const d = await motor.mailDirektSenden(eventType, payload as Record<string, unknown>);
      erg = d.ok
        ? { ok: true, grund: d.grund, brevoMessageId: d.messageId }
        : { ok: false, grund: `Direktversand: ${d.grund}`, transport: true };
      if (d.ok) {
        console.log(`[MAIL-DIREKT] '${eventType}' über Brevo gesendet (${payload.antrag_id ?? ""}, ${d.messageId ?? "ohne Id"})`);
        recordLastSent(eventType);
      } else {
        console.error(`[MAIL-DIREKT] '${eventType}' fehlgeschlagen: ${d.grund}`);
        reportDiag({
          severity: "kritisch",
          code: "mail_direkt_fehler",
          message: `Direktversand für '${eventType}' fehlgeschlagen — Empfänger ${payload.email || "?"}: ${d.grund}`,
          hint: "Prüfe /chef/s/mailwerk (Vorlage vorhanden? Brevo-Schlüssel gültig?). Notbremse: mail_versandweg auf 'make' stellen.",
          ref: payload.payment_reference || payload.antrag_id,
        });
      }
    } else {
      erg = await webhookRoh(eventType, payload);
    }
  } else {
    erg = await webhookRoh(eventType, payload);
  }
  // ── JEDE MAIL STEHT IM PROTOKOLL ────────────────────────────────────────
  // Vor dem 09.08.2026 protokollierten nur sieben von 29 Sendestellen. Der
  // Rest ging unbeobachtet raus, und wenn ein Kunde sagte „ich habe nichts
  // bekommen", suchte der Vorgesetzte im Make-Protokoll.
  //
  // Die Alternative wäre gewesen, 29 Aufrufstellen umzubauen — darunter
  // Zahlungswege, die seit Monaten laufen. Der Eintrag steht deshalb HIER, an
  // der einen Stelle, durch die alle müssen. Damit ist die Regel „kein
  // Versand am Protokoll vorbei" keine Verabredung mehr, sondern Bauart.
  //
  // `fireAndForget`: Ein klemmendes Protokoll darf keine Mail verhindern.
  protokollNebenbei(eventType, payload, erg);
  // Der Satz „Für deinen Versand ist die Sperre aufgehoben“ stimmt bei der Konto-&-Karte-Einladung nicht (oben).
  if (erg.ok && frequenz.hinweis && !(ohneEntsperren && frequenz.sperreAufheben)) erg.hinweis = frequenz.hinweis;
  return erg;
}

/** E-188: Ereignisse, die nur für Privatpakete stimmen — Zahlung, Konto, Rückholung, Abo. */
const PRIVATLINIE = new Set<string>([
  // 18.09.2026: zugang_link und bereich_freigeschaltet sprechen vom Kundenbereich — den hat ein Firmenauftrag nicht.
  "welcome", "zugang_link", "bereich_freigeschaltet",
  "payment_details", "followup_48h", "payment_reminder", "claim_received", "payment_confirmed",
  "agent_payment_reminder", "payment_reactivated", "abo_payment_reminder", "abo_verlaengerung_frage",
  // E-406 B1: Maras Mail zur frisch fälligen Rate — Monatsrate eines Privatpakets.
  "mara_rate_erinnerung",
  "onboarding_einladung", "konto_karte_einladung", "zustimmung_link", "antrag_erinnerung",
  "rueckhol_s1", "rueckhol_s2", "rueckhol_s3", "rueckhol_s4", "rueckhol_s5", "rueckhol_s5b", "rueckhol_s5c", "rueckhol_s5d",
  // E-240: Die Bonitätsauskunft ist ein Produkt der Privatkundenlinie — ihr Angebot
  // und ihre Liefer-Mails sprechen vom Kundenbereich und von Karte und Limit.
  "auskunft_angebot", "schufa_requested", "schufa_approved", "schufa_rejected",
  // E-244: die Zahlungserinnerung der Auskunft (Privatkundenlinie, Bankdaten im Text).
  "auskunft_zahlung_erinnerung",
  // E-282 (05.10.2026): die Vertragsbestätigung des neuen Privatantrags — Stufenpaket, Kundenbereich, Monatsrate.
  "vertrag_bestaetigung",
  // E-IT-D (08.10.2026): die Finanz- und Bonitätsauswertung ist eine Leistung des Privatpakets (Kundenbereich).
  "finanzauswertung_bereit",
  // E-357 (14.10.2026): die Mitarbeiter-Mail zur fertigen Auswertung (PDF im Anhang) — nie über Make.
  "finanzauswertung_mitarbeiter",
]);

/** Gehört die Bestellung dieser Nutzlast zu FIAON Global (Katalog-Art "global")? */
async function istGlobalBestellung(payload: MakeWebhookPayload): Promise<boolean> {
  const ref = String(payload.antrag_id ?? "").trim();
  const zahlRef = String(payload.payment_reference ?? "").trim();
  if ((!ref && !zahlRef) || !process.env.DATABASE_URL) return false;
  const { sqlPool } = await import("./lib/db-pool");
  const [a] = (await sqlPool`
    SELECT pack_key FROM fiaon_applications
     WHERE (${ref} <> '' AND ref = ${ref}) OR (${zahlRef} <> '' AND payment_reference = ${zahlRef})
     ORDER BY (ref = ${ref}) DESC LIMIT 1`) as any[];
  return istGlobalPaket(a?.pack_key);
}

/**
 * E-272 (02.10.2026): Ereignisse, die ein Kunde von FIAON Global auch zu einer PRIVATbestellung
 * nicht bekommt — die werbenden, mahnenden und verkaufenden Mails der Privatkundenlinie.
 *
 * ── WAS AUS PRIVATLINIE HIER FEHLT, UND WARUM (gemeinsame Post) ─────────────
 * · Pflichtmails (PFLICHTMAILS in fiaon-mail-frequenz.ts) — Antwort auf seine eigene Handlung
 *   oder ein Statuswechsel an SEINER Bestellung: welcome, zugang_link, bereich_freigeschaltet,
 *   payment_details, claim_received, payment_confirmed, payment_reactivated. Wer als
 *   Global-Kunde selbst ein Privatpaket bestellt, bekommt seine Zahlungsdaten; mit der Zahlung
 *   ist er „gemischt“ und die Regel greift nicht mehr.
 * · Zahlungspost (ZAHLUNGSPOST dort) — Forderung aus einem geschlossenen Vertrag:
 *   abo_payment_reminder, auskunft_zahlung_erinnerung (Belehrung in Textform).
 * · Die Leistung einer gekauften Auskunft: schufa_requested, schufa_approved, schufa_rejected.
 *   Eine Auskunft macht nicht „gemischt“, ihre Lieferung ist aber kein Werbeweg.
 * · Nie hier: termin_* (Termin-Pflicht, auch das Global-Erstgespräch) und global_* (die
 *   Global-Mails gehen ohnehin direkt über den Motor, globalMailSenden → mailDirektSenden).
 *
 * ── WAS HIER STEHT, OHNE IN PRIVATLINIE ZU STEHEN ───────────────────────────
 * nicht_erreicht_termin (Terminlink der Privatberatung), lead_followup und lead_application_link
 * (Lead-Strecke zum Privatantrag). Sie hängen an keiner Bestellung — die Wand oben sieht sie nie.
 */
const PRIVATLINIE_PERSON = new Set<string>([
  // Zahlungsaufforderung und Mahnung zur Privatbestellung
  "payment_reminder", "followup_48h", "agent_payment_reminder",
  // zurück in den Privatantrag
  "antrag_erinnerung", "zustimmung_link",
  // Rückholung und Dauerpflege
  "rueckhol_s1", "rueckhol_s2", "rueckhol_s3", "rueckhol_s4", "rueckhol_s5", "rueckhol_s5b", "rueckhol_s5c", "rueckhol_s5d",
  // Leistungen und Fragen eines bezahlten Stufenpakets — das hat ein Global-Kunde per Regel nicht
  "onboarding_einladung", "konto_karte_einladung", "abo_verlaengerung_frage",
  // Werbung der Privatlinie (E-487: dazu „Ihr Vorsorge-Überblick“ — der Kreis schließt Global schon aus; das hier fängt jeden Weg)
  "auskunft_angebot", "nicht_erreicht_termin", "lead_followup", "lead_application_link", "vorsorge_ueberblick", "vorsorge_erinnerung", "vorsorge_bonitaet",
  // E-401 (5/6): Maras Terminlink nach 2× nicht erreicht — Privatberatung, nie an Global-Kunden.
  "nicht_erreicht_zweimal",
  // E-406 B1: Maras Mail zur frisch fälligen Rate (mit Rückruf-Angebot) — Zusatz zur Zahlungspost, nie an Global-Kunden.
  "mara_rate_erinnerung",
  // E-406 C2: Maras Zusammenfassung nach dem Anruf — Privatlinie; ein Global-Kunde bekommt sie von seinem Ansprechpartner.
  "mara_nacharbeit",
  // Zweite Wand zur Quelle (Lückensuche 02.10.2026): der Monatsbericht des Privat-Kundenbereichs —
  // ohne Bindung an eine Global-Bestellung. lead_willkommen steht NICHT hier: Es ist eine Pflichtmail
  // (Antwort auf das eben abgeschickte Formular), die Tür lässt Pflichtmails immer durch; für
  // Global-Kunden hält sie die Quelle an (fiaon-lead-willkommen.ts).
  "app_monatsbericht",
]);

/**
 * E-272 (02.10.2026): Sind diese Personen ALLE Kunden von FIAON Global? Jede Person zählt als
 * ihr Kopf (zusammengeführte bis zwei Stufen, wie fiaon-global-kunde.ts) — sonst hielte ein
 * Angebot am Verlierer einer Zusammenführung den „gemischten“ Gewinner für Global.
 *
 * ALLE, nicht einer (Gegenprüfung 02.10.2026): Mehr als eine Person kommt hier nur über eine
 * ADRESSE an (personenAnAdresse — Tür ohne Bindung, getippte Adresse in der Zentrale). Teilt ein
 * zahlender Privatkunde seine Adresse mit einem getrennten Datensatz, der nur ein Angebot hat
 * (nicht zusammengeführte Dublette, gemessen 18 Adressen mit mehreren Köpfen), sperrte „einer
 * reicht“ SEINE Post: Einladung zum Startgespräch und Terminlink kommen ohne Bindung (nur Adresse)
 * an die Tür — im Prüfstand ging beides nicht raus, der Terminlink galt trotzdem als verbraucht.
 * Es gilt die Personenbindung, keine Verbindung über die E-Mail (fiaon-global-kunde.ts): Eine
 * Adresse sperrt nur, wenn JEDER Mensch dahinter Global-Kunde ist. Eine Person allein: wie bisher.
 */
export async function personenSindGlobalKunde(ids: number[]): Promise<boolean> {
  const liste = Array.from(new Set(ids.map(Number).filter((n) => Number.isInteger(n) && n > 0)));
  if (!liste.length || !process.env.DATABASE_URL) return false;
  const { sqlPool } = await import("./lib/db-pool");
  const { globalKundeSql, globalKundeBereit } = await import("./lib/fiaon-global-kunde");
  await globalKundeBereit();
  const [z] = (await sqlPool.unsafe(`
    SELECT COALESCE(BOOL_AND(${globalKundeSql("k.kopf")}), FALSE) AS ja
      FROM (SELECT DISTINCT COALESCE(p2.merged_into_person_id, p1.merged_into_person_id, p1.id) AS kopf
              FROM fiaon_persons p1
              LEFT JOIN fiaon_persons p2 ON p2.id = p1.merged_into_person_id
             WHERE p1.id = ANY($1::int[])) k`, [liste])) as any[];
  return z?.ja === true;
}

/**
 * E-272: Wer ist der Empfänger dieser Nutzlast? So, wie die Tür ihn auch sonst findet: die
 * person_id der Nutzlast, sonst die Bestellung bzw. Rate oder der Lead dahinter
 * (personAusNutzlast) — und nur wenn nichts davon trägt, die Menschen hinter der Adresse
 * (personenAnAdresse, wie Werbesperre und Kündigung). Über die Adresse sperrt sie nur, wenn
 * JEDER dieser Menschen Global-Kunde ist (personenSindGlobalKunde) — anders als die Werbesperre,
 * die der Mensch selbst für seine Adresse ausgesprochen hat.
 */
async function empfaengerIstGlobalKunde(payload: MakeWebhookPayload): Promise<boolean> {
  if (!process.env.DATABASE_URL) return false;
  const direkt = payload.person_id != null && Number(payload.person_id) > 0 ? Number(payload.person_id) : await personAusNutzlast(payload);
  if (direkt) return personenSindGlobalKunde([direkt]);
  const adresse = String(payload.email ?? "").trim();
  if (!adresse) return false;
  const { personenAnAdresse } = await import("./lib/fiaon-mail-frequenz");
  return personenSindGlobalKunde(await personenAnAdresse(adresse));
}

/**
 * Bestimmt die Zieladresse einer Nutzlast über die Person.
 *
 * Wirft nie und blockiert nie: Ist die Datenbank nicht erreichbar, gilt die
 * Adresse aus der Nutzlast. Eine Auflösung, die den Versand verhindern kann,
 * wäre schlimmer als die alte Rangfolge.
 *
 * `test: true` (Prüfversand aus /admin/events) wird durchgereicht — dort ist
 * die Adresse ausdrücklich vom Menschen gewählt und darf nicht überschrieben
 * werden.
 */
async function adresseBestimmen(
  payload: MakeWebhookPayload,
): Promise<{ email: string | null; quelle?: string; grund?: string }> {
  const roh = String(payload.email ?? "").trim();
  if (payload.test) return { email: roh || null, quelle: "test", grund: roh ? undefined : "Prüfversand ohne Testadresse." };
  try {
    if (!process.env.DATABASE_URL) return { email: roh || null, quelle: "nutzlast" };
    const { empfaengerAufloesen } = await import("./lib/fiaon-empfaenger");
    const personId = payload.person_id != null ? Number(payload.person_id) : null;
    const ref = payload.antrag_id ? String(payload.antrag_id) : null;
    const treffer = await empfaengerAufloesen({ personId, ref, ausNutzlast: roh });
    if (treffer) return { email: treffer.email, quelle: treffer.quelle };
    return {
      email: null,
      grund: "Keine zustellbare E-Mail-Adresse — weder an der Person, noch als Alias, noch an der Bestellung.",
    };
  } catch (err) {
    console.warn("[MAKE-WEBHOOK] Empfänger-Auflösung nicht möglich:",
      err instanceof Error ? err.message : err);
    return { email: roh || null, quelle: "nutzlast" };
  }
}

/** Der eigentliche Aufruf — ohne Protokoll, damit dieses ihn umschließen kann. */
async function webhookRoh(eventType: MakeEventType, payload: MakeWebhookPayload): Promise<MakeVersand> {
  const url = process.env.MAKE_WEBHOOK_URL;
  if (!url) {
    console.warn(`[MAKE-WEBHOOK] MAKE_WEBHOOK_URL nicht gesetzt — Event '${eventType}' (${payload.antrag_id}) übersprungen`);
    // E-240: `transport` — die Tür hat Ja gesagt, nur der Weg fehlt (MakeVersand).
    return { ok: false, grund: "MAKE_WEBHOOK_URL ist nicht gesetzt — es kann keine Mail rausgehen.", transport: true };
  }
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event_type: eventType,
        timestamp: new Date().toISOString(),
        ...payload,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error(`[MAKE-WEBHOOK] '${eventType}' (${payload.antrag_id}) → HTTP ${res.status}`);
      // P5: strukturiertes Diagnose-Ereignis (non-blocking, ändert den Flow nicht).
      reportDiag({
        severity: res.status >= 500 ? "kritisch" : "warnung",
        code: "make_webhook_http",
        message: `Make-Webhook für Event '${eventType}' abgelehnt (HTTP ${res.status}) — Empfänger ${payload.email || "?"}${payload.payment_reference ? `, Ref ${payload.payment_reference}` : ""}.`,
        hint: "Prüfe das Make-Szenario (aktiv? Webhook erreichbar?) und ob die Payload-Struktur des Events dort bekannt ist (E-Mail-Events → Test senden).",
        ref: payload.payment_reference || payload.antrag_id,
      });
      return { ok: false, grund: `Make hat abgelehnt (HTTP ${res.status}) — Szenario aktiv? Event-Zweig vorhanden?`, transport: true };
    }
    console.log(`[MAKE-WEBHOOK] '${eventType}' gesendet (${payload.antrag_id}${payload.payment_reference ? `, ${payload.payment_reference}` : ""})`);
    recordLastSent(eventType);
    return { ok: true };
  } catch (err) {
    console.error(`[MAKE-WEBHOOK] '${eventType}' (${payload.antrag_id}) fehlgeschlagen:`, err instanceof Error ? err.message : err);
    reportDiag({
      severity: "kritisch",
      code: "make_webhook_error",
      message: `Make-Webhook für Event '${eventType}' nicht erreichbar: ${err instanceof Error ? err.message : String(err)} — Empfänger ${payload.email || "?"}.`,
      hint: "Netzwerk-/Timeout-Problem zu Make. Läuft das Szenario? Ist MAKE_WEBHOOK_URL korrekt? Kunde-Mail ggf. über E-Mail-Events erneut senden.",
      ref: payload.payment_reference || payload.antrag_id,
    });
    return {
      ok: false,
      grund: `Make nicht erreichbar: ${err instanceof Error ? err.message : String(err)}`,
      transport: true,
    };
  }
}

/** Kurzform für alle Aufrufer, die nur wissen müssen, ob es geklappt hat. */
export async function sendMakeWebhook(eventType: MakeEventType, payload: MakeWebhookPayload): Promise<boolean> {
  return (await sendMakeWebhookMitGrund(eventType, payload)).ok;
}

// ── Diagnose: letzter erfolgreicher Versand je Event-Typ ─────────────────────
// Für /admin/einstellungen (System-Status). Fire-and-forget, blockiert nie.
// Kein Import aus fiaon-agent.ts (Zyklus) — eigener Lazy-Pool.
let diagPool: ReturnType<typeof postgres> | null = null;

function recordLastSent(eventType: MakeEventType): void {
  (async () => {
    try {
      if (!process.env.DATABASE_URL) return;
      if (!diagPool) diagPool = postgres(process.env.DATABASE_URL, { ssl: "require", max: 1 });
      const rows = await diagPool`SELECT value FROM fiaon_settings WHERE key = 'make_last_events'`;
      const map = rows[0] ? JSON.parse(rows[0].value) : {};
      map[eventType] = new Date().toISOString();
      const value = JSON.stringify(map);
      await diagPool`
        INSERT INTO fiaon_settings (key, value, updated_at) VALUES ('make_last_events', ${value}, NOW())
        ON CONFLICT (key) DO UPDATE SET value = ${value}, updated_at = NOW()
      `;
    } catch (err) {
      // Diagnose darf niemals den Versand stören — nur leise loggen
      console.warn(`[MAKE-WEBHOOK] Diagnose-Write fehlgeschlagen:`, err instanceof Error ? err.message : err);
    }
  })();
}

/** Baut den Standard-Payload aus einer fiaon_applications-Zeile. */
export function makePayloadFromRow(row: any): MakeWebhookPayload {
  const contactParts = (row.contact_name || "").split(" ");
  return {
    // Die Adresse hier ist nur ein VORSCHLAG. Wer wirklich angeschrieben
    // wird, entscheidet `adresseBestimmen` über die Person — siehe oben.
    // `person_id` mitzugeben ist deshalb keine Zierde, sondern die
    // Voraussetzung dafür, dass die Auflösung den Menschen findet.
    person_id: row.person_id != null ? Number(row.person_id) : null,
    email: row.email || row.contact_email || row.billing_email || "",
    vorname: row.first_name || contactParts[0] || null,
    nachname: row.last_name || (contactParts.length > 1 ? contactParts.slice(1).join(" ") : null),
    antrag_id: row.ref,
    payment_reference: row.payment_reference || null,
    // Bezahlt wird per Überweisung — Sofortzahlung und Lastschrift liefen über
    // GoCardless und sind seit 19.09.2026 beendet (E-194).
    betrag: row.amount_due != null ? String(row.amount_due) : null,
    paket: row.pack_name ? String(row.pack_name).replace(/\n/g, " ") : null,
  };
}


// ═══════════════════════════════════════════════════════════════════════════
// PROTOKOLL — nebenbei, aber lückenlos
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Trägt jeden Versand in `fiaon_mail_log` ein.
 *
 * DOPPELTE EINTRÄGE VERMEIDEN: `versendenUndProtokollieren` schreibt selbst
 * und setzt dafür kurz eine Marke. Sieht dieser Helfer die Marke, hält er
 * still — sonst stünde jede Mail aus dem Versandzentrum zweimal da.
 */
function protokollNebenbei(eventType: MakeEventType, payload: MakeWebhookPayload, erg: MakeVersand): void {
  if (protokolliertSelbst.has(eventType)) return;
  (async () => {
    try {
      if (!process.env.DATABASE_URL) return;
      const { mailProtokoll } = await import("./lib/fiaon-mail-log");
      // Ohne person_id ist ein Protokolleintrag nicht auffindbar: Die Akte
      // filtert danach, und die Zustellkarte verlinkt darauf. Fehlt sie in der
      // Nutzlast, wird sie HIER aufgelöst (18.09.2026, siehe personAusNutzlast).
      const personId = payload.person_id != null && Number(payload.person_id) > 0
        ? Number(payload.person_id)
        : await personAusNutzlast(payload).catch((e) => {
            console.warn(`[MAKE-WEBHOOK] Person zu '${eventType}' nicht aufgelöst — der Eintrag fehlt in der Akte:`, e instanceof Error ? e.message : e);
            return null;
          });
      await mailProtokoll({
        event: eventType,
        personId,
        empfaenger: payload.email ? String(payload.email) : null,
        status: erg.ok ? "versandt" : "fehlgeschlagen",
        grund: erg.grund ?? null,
        payload: payload as Record<string, unknown>,
        brevoMessageId: erg.brevoMessageId ?? null,
      });
    } catch {
      // Ein Protokoll, das klemmt, darf den Versand nicht mitreißen.
    }
  })();
}

/**
 * Zu welcher Person gehört eine Nutzlast ohne person_id? (18.09.2026)
 *
 * GEMESSEN über 30 Tage: 19.186 Zahlungserinnerungen, 865 Zahlungsdaten-, 566
 * Willkommens-, 121 Zahlungsmeldungs- und 110 Zahlungsbestätigungs-Mails
 * standen OHNE person_id im Protokoll. Die automatischen Wege in
 * fiaon-antrag.ts holen die Bestellzeile ohne diese Spalte, der Nummern-Weg
 * kannte sie gar nicht. Die Akte filtert nach person_id — die echte
 * Zugangsmail nach der Zahlungsbuchung erschien dort deshalb nie.
 *
 * Statt zehn RETURNING-Klauseln nachzuziehen (und die elfte zu vergessen),
 * löst die EINE Protokollstelle die Person selbst auf: Aktenzeichen, dann
 * Verwendungszweck (Bestellung, dann Rate), dann Lead. Findet sie nichts,
 * bleibt das Feld leer wie bisher.
 */
async function personAusNutzlast(payload: MakeWebhookPayload): Promise<number | null> {
  const { sqlPool } = await import("./lib/db-pool");
  const ref = String(payload.antrag_id ?? "").trim();
  if (ref) {
    const [a] = (await sqlPool`
      SELECT person_id FROM fiaon_applications WHERE ref = ${ref} AND person_id IS NOT NULL LIMIT 1`) as any[];
    if (a?.person_id) return Number(a.person_id);
  }
  const zahlRef = String(payload.payment_reference ?? "").trim();
  if (zahlRef) {
    const [b] = (await sqlPool`
      SELECT person_id FROM fiaon_applications WHERE payment_reference = ${zahlRef} AND person_id IS NOT NULL LIMIT 1`) as any[];
    if (b?.person_id) return Number(b.person_id);
    const [r] = (await sqlPool`
      SELECT a.person_id FROM fiaon_abo_raten r JOIN fiaon_applications a ON a.ref = r.ref
       WHERE r.zahlungsreferenz = ${zahlRef} AND a.person_id IS NOT NULL LIMIT 1`) as any[];
    if (r?.person_id) return Number(r.person_id);
  }
  const leadId = Number(payload.lead_id);
  if (Number.isInteger(leadId) && leadId > 0) {
    const [l] = (await sqlPool`
      SELECT person_id FROM fiaon_leads WHERE id = ${leadId} AND person_id IS NOT NULL`) as any[];
    if (l?.person_id) return Number(l.person_id);
  }
  return null;
}

/**
 * Ereignisse, deren Aufrufer bereits selbst protokolliert.
 *
 * Die Marke wird von `versendenUndProtokollieren` für die Dauer des Aufrufs
 * gesetzt. Ein `Set` und kein Zähler: Zwei gleichzeitige Sendungen desselben
 * Ereignisses würden sich sonst gegenseitig die Marke wegnehmen.
 */
export const protokolliertSelbst = new Set<string>();
