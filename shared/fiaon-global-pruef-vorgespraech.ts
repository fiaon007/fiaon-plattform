// ═══════════════════════════════════════════════════════════════════════════
// E-570 (14.12.2026) — PRÜFUNG MIT VORGESPRÄCH: DIE EINSCHÄTZUNG VOR JUSTINS ENTSCHEIDUNG
//
// Justin nach dem Meeting 14.12.: „Daniel soll ein sehr detailliertes Gespräch führen … dem Kunden per Klick ein eigenes
// Angebot schicken … dann auf Überprüfung starten klickt und danach schauen es sich unser Compliance-Team gemeinsam mit uns an,
// führt eine Due-Diligence-Prüfung durch und erst im Anschluss meldet sich Florentine bei ihm mit dem Ergebnis … Die KI soll
// gleich im Vorhinein aufgrund dessen, was Daniel als Gesprächsbasis hinterlegt hat, … mit einfließen lassen und unser Ergebnis
// ausstellen.“
//
// Diese Datei ist REIN (keine Datenbank, kein Netz): die Regel-Einschätzung ohne KI, die Anweisung an die KI, das Lesen ihrer
// Antwort und die Zeilen für Mail und Aufgabe. Die Einschätzung ist eine LESEHILFE — entscheiden tut Justin im Chefbüro.
// Texte intern (du-Form an das Team), nie an Kunden.
// ═══════════════════════════════════════════════════════════════════════════

export type PruefAmpel = "gruen" | "gelb" | "rot";

export interface VorgespraechNotiz { text: string; wer: string; am: string; art: string }
export interface Vorgespraech {
  anfrageId: number | null;
  firmaId: number | null;
  /** Antworten aus dem Formular (Frage → Antwort), älteste Anfrage zur Adresse mit Karte. */
  antworten: { frage: string; antwort: string }[];
  /** Notizen aus der Cockpit-Karte (Daniel, Gesprächsperson) — neueste zuerst. */
  notizen: VorgespraechNotiz[];
}
export const VORGESPRAECH_LEER: Vorgespraech = { anfrageId: null, firmaId: null, antworten: [], notizen: [] };

export interface PruefEinschaetzung {
  ampel: PruefAmpel;
  /** Ein Satz: worauf es bei der Entscheidung ankommt. */
  satz: string;
  gruende: string[];
  /** Was vor der Annahme noch zu klären ist (Unterlagen, Rückfragen). */
  fragen: string[];
  quelle: "ki" | "regel";
}

export interface PruefFall {
  name: string;
  land: string;
  rahmenUsd: number;
  laufzeit: string;
  gesellschaft: string;
  vorgespraech: Vorgespraech;
}

/** Ergebnisse in der Karte, deren Notiz ein Mensch über den Kunden geschrieben hat (kein Systemvermerk). */
export const VORGESPRAECH_ERGEBNISSE = [
  "erzaehlt", "erreicht_interesse", "erreicht_termin", "erreicht_antrag", "gespraech_gefuehrt", "antwort", "rueckruf", "termin_eingetragen", "link_geschickt",
] as const;

/** Telefonnummern und Mail-Adressen aus Notizen nehmen (gehen nie an die KI und stehen nicht in der Prüf-Mail). */
export function ohneKontakt(t: string): string {
  return String(t ?? "")
    .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "[E-Mail]")
    .replace(/(?:\+|00)?\d[\d\s\/().-]{6,}\d/g, "[Nummer]");
}
/** Notizen ordnen: doppelte weg, Notizen von Menschen vor den Automatik-Zeilen (Mara, System) — je Gruppe neueste zuerst. */
export function notizenOrdnen(n: VorgespraechNotiz[]): VorgespraechNotiz[] {
  const gesehen = new Set<string>();
  const eins = n.filter((x) => { const k = x.text.replace(/\s+/g, " ").trim().toLowerCase(); if (gesehen.has(k)) return false; gesehen.add(k); return true; });
  const auto = (x: VorgespraechNotiz) => /^(mara|system)/i.test(x.wer.trim());
  const neu = (a: VorgespraechNotiz, b: VorgespraechNotiz) => b.am.localeCompare(a.am);
  return [...eins.filter((x) => !auto(x)).sort(neu), ...eins.filter(auto).sort(neu)];
}

const usd = (n: number) => `${Math.round(n).toLocaleString("de-DE")} US-$`;
const knapp = (s: unknown, max: number) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, max);

/**
 * Die Einschätzung OHNE KI (KI-Pause, kein Schlüssel, Fehler): nur aus dem, was belegt ist. Nie grün — Grün gibt es nur, wenn ein
 * Mensch oder die KI das Vorhaben gelesen hat.
 */
export function einschaetzungRegel(f: PruefFall): PruefEinschaetzung {
  const notizen = f.vorgespraech.notizen.length;
  const gruende: string[] = [];
  const fragen: string[] = [];
  let ampel: PruefAmpel = "gelb";
  if (notizen === 0) {
    gruende.push("Kein Vorgespräch in der Cockpit-Karte erfasst — weder Vorhaben noch Firma sind von uns aufgenommen.");
    fragen.push("Vorhaben, Firma (Rechtsform, seit wann, Branche) und Verwendungszweck des Kapitals im Gespräch klären.");
  } else {
    gruende.push(`${notizen} Notiz${notizen === 1 ? "" : "en"} aus dem Vorgespräch liegen vor — bitte lesen (unten).`);
  }
  // E-576 (17.12.2026), vorher → nachher: Österreich war hier „rot“ („Der Honorarrechner gilt nur für Deutschland und die Schweiz“) →
  // Klienten aus Österreich wie alle (Justin 16.12.); rot bleibt nur ein Land außerhalb von Deutschland, Österreich und der Schweiz.
  if (f.land && !["DE", "AT", "CH"].includes(f.land.toUpperCase())) {
    ampel = "rot";
    gruende.push(`Land ${f.land}: Angebote machen wir für Deutschland, Österreich und die Schweiz — ein anderes Land legt Justin persönlich an.`);
  }
  if (f.rahmenUsd >= 500_000) {
    fragen.push(`Rahmen ${usd(f.rahmenUsd)}: Jahresabschlüsse oder BWA anfordern, damit der Rahmen zur Größe des Unternehmens passt.`);
  }
  fragen.push("Reisepass nach der Annahme prüfen; Sanktionslisten-Abgleich wie immer (Ziffer 8).");
  return { ampel, satz: ampel === "rot" ? "Nach den Regeln nicht annehmbar — bitte den Grund unten lesen." : "Ohne KI nur nach Regeln eingeschätzt — die Notizen entscheiden.", gruende, fragen, quelle: "regel" };
}

/** Die Anweisung an die KI (System). Sie urteilt nur über das, was dasteht — sie erfindet nichts und sagt nichts zu Banken oder Zinsen. */
export const EINSCHAETZUNG_SYSTEM = `Du arbeitest im Compliance-Team von FIAON Global. FIAON gründet für Unternehmer aus Deutschland, Österreich und der Schweiz eine US-Gesellschaft (LLC) und begleitet sie auf dem Weg zu einer Unternehmensfinanzierung. Ein Kunde hat seinen Auftrag zur Prüfung eingereicht. Du bereitest die Entscheidung vor; entscheiden tut die Geschäftsführung.

Prüfe NUR anhand der gelieferten Angaben (Angebot, Formular-Antworten, Notizen aus dem Vorgespräch):
- Gibt es eine tatsächliche Geschäftstätigkeit (Firma, Branche, seit wann)?
- Ist der Verwendungszweck geschäftlich und plausibel? Private Konsumgüter, private Umschuldung oder kein Vorhaben = rot.
- Passt der Kapitalrahmen grob zur beschriebenen Größe und zum Vorhaben?
- Gibt es Widersprüche oder fehlende Angaben?

Regeln: Erfinde keine Tatsachen. Keine Aussagen zu Banken, Zinsen, Limits, Bewilligungen oder Sanktionstreffern. Fehlen Angaben, sag das und stelle die Frage, die sie klärt. Schreibe einfaches Deutsch, du-Form an das Team, kurze Sätze.

Antworte NUR mit JSON: {"ampel":"gruen"|"gelb"|"rot","satz":"ein Satz, worauf es ankommt","gruende":["höchstens 4 kurze Gründe"],"fragen":["höchstens 4 Fragen, die vor der Annahme zu klären sind"]}`;

/** Die Eingabe an die KI (User) — nur, was zur Prüfung gehört; keine Mail-Adressen, keine Telefonnummern. */
export function einschaetzungEingabe(f: PruefFall): string {
  const vg = f.vorgespraech;
  return [
    `ANGEBOT: ${knapp(f.name, 80)} · Land ${f.land || "?"} · Rahmen ${usd(f.rahmenUsd)} · Laufzeit ${knapp(f.laufzeit, 80) || "?"} · Gesellschaft ${knapp(f.gesellschaft, 80) || "?"}`,
    vg.antworten.length ? `FORMULAR:\n${vg.antworten.slice(0, 8).map((a) => `- ${knapp(a.frage, 120)} — ${knapp(ohneKontakt(a.antwort), 300)}`).join("\n")}` : "FORMULAR: keine Antworten",
    vg.notizen.length ? `VORGESPRÄCH (Notizen aus der Karte, neueste zuerst):\n${notizenOrdnen(vg.notizen).slice(0, 10).map((n) => `- ${n.am.slice(0, 10)} ${knapp(n.wer, 40)}: ${knapp(ohneKontakt(n.text), 600)}`).join("\n")}` : "VORGESPRÄCH: nichts erfasst",
  ].join("\n\n").slice(0, 9000);
}

/** Die Antwort der KI lesen — streng: ohne gültige Ampel null (dann gilt die Regel). */
export function einschaetzungLesen(roh: string): PruefEinschaetzung | null {
  let o: any = null;
  const t = String(roh ?? "").trim();
  const kern = t.startsWith("{") ? t : (t.match(/\{[\s\S]*\}/)?.[0] ?? "");
  try { o = JSON.parse(kern); } catch { return null; }
  const ampel = String(o?.ampel ?? "").toLowerCase().replace("ü", "ue");
  if (!["gruen", "gelb", "rot"].includes(ampel)) return null;
  const liste = (x: unknown) => (Array.isArray(x) ? x : []).map((s) => knapp(s, 240)).filter(Boolean).slice(0, 4);
  return { ampel: ampel as PruefAmpel, satz: knapp(o?.satz, 240) || "—", gruende: liste(o?.gruende), fragen: liste(o?.fragen), quelle: "ki" };
}

const AMPEL_WORT: Record<PruefAmpel, string> = { gruen: "GRÜN", gelb: "GELB", rot: "ROT" };

/** Die Zeilen für die Mail „Zur Prüfung“ und die Prüf-Aufgabe (intern). */
export function pruefZeilen(vg: Vorgespraech, e: PruefEinschaetzung): string[] {
  const z: string[] = [];
  z.push(`EINSCHÄTZUNG (${e.quelle === "ki" ? "KI" : "Regel, ohne KI"} — eine Lesehilfe, keine Entscheidung): ${AMPEL_WORT[e.ampel]} · ${e.satz}`);
  if (e.gruende.length) z.push(`Gründe:\n${e.gruende.map((g) => `– ${g}`).join("\n")}`);
  if (e.fragen.length) z.push(`Vor der Annahme klären:\n${e.fragen.map((g) => `– ${g}`).join("\n")}`);
  z.push(vg.notizen.length
    ? `VORGESPRÄCH (aus der Cockpit-Karte${vg.firmaId ? ` K${vg.firmaId}` : ""}):\n${notizenOrdnen(vg.notizen).slice(0, 6).map((n) => `– ${n.am.slice(8, 10)}.${n.am.slice(5, 7)}. ${n.wer}: ${knapp(ohneKontakt(n.text), 500)}`).join("\n")}`
    : "VORGESPRÄCH: In der Cockpit-Karte ist nichts erfasst.");
  if (vg.antworten.length) z.push(`FORMULAR:\n${vg.antworten.slice(0, 6).map((a) => `– ${knapp(a.frage, 100)} — ${knapp(a.antwort, 200)}`).join("\n")}`);
  return z;
}

// ── NACH DER ENTSCHEIDUNG: DIE GESPRÄCHSPERSON MELDET DAS ERGEBNIS ─────────────
export function ergebnisSchluessel(angebotRef: string): string {
  return `global:${String(angebotRef).toUpperCase()}:ergebnis-melden`;
}
/**
 * Auftrag an die Gesprächsperson (du-Form). `angenommen` = Justin hat angenommen; sonst abgelehnt.
 * E-584 (17.12.2026): `stufe: "anfrage"` = Prüfung VOR dem Auftrag (E-550, Knopf „Prüfung starten“) — dann heißt es „freigegeben“ bzw.
 * „nicht freigegeben“, und nach der Freigabe unterschreibt der Kunde erst noch selbst (die Mail dazu sendet Justin aus js@).
 */
export function ergebnisAuftrag(e: { angenommen: boolean; name: string; ref: string; mailRaus: boolean; stufe?: "auftrag" | "anfrage" }): { titel: string; text: string } {
  if (e.stufe === "anfrage") {
    if (e.angenommen) {
      return {
        titel: `Ergebnis melden: ${e.name} ist freigegeben — heute anrufen`.slice(0, 160),
        text: [
          `Justin hat die Prüfung zu ${e.ref} abgeschlossen und die Auswahl freigegeben. Die Mail mit dem Link schickt Justin selbst aus js@ (der Entwurf liegt dort).`,
          "Ruf heute an und sag: „Gute Nachricht — Ihre Prüfung ist abgeschlossen, und wir haben Ihre Auswahl freigegeben. Auf Ihrer Angebotsseite ist schon alles eingetragen: Sie unterschreiben dort und erteilen damit Ihren Auftrag. Danach erhalten Sie Ihren Vertrag und die Rechnung über die Gründungskosten per E-Mail.“",
          "Der Link ist derselbe wie vorher. Bleib am Telefon, bis er unterschrieben hat, und hilf bei Fragen. Dann den Ergebnis-Knopf in der Karte drücken.",
        ].join("\n"),
      };
    }
    return {
      titel: `Ergebnis melden: ${e.name} — nicht freigegeben`.slice(0, 160),
      text: [
        `Justin hat die Prüfung zu ${e.ref} abgeschlossen und die Auswahl nicht freigegeben. Die Absage schickt Justin selbst aus js@ (ohne Grund).`,
        "Ruf freundlich an und sag: „Wir haben Ihre Angaben sorgfältig geprüft und können Ihnen dieses Angebot leider nicht machen. Es ist kein Vertrag entstanden, und es entstehen Ihnen keine Kosten.“",
        "Nenn keine Gründe aus der Prüfung. Fragt er nach: „Die Prüfung ist vertraulich; Ihre Fragen gebe ich gern an unsere Geschäftsführung weiter.“ — und schreib sie als Frage in diesen Auftrag.",
      ].join("\n"),
    };
  }
  if (e.angenommen) {
    return {
      titel: `Ergebnis melden: ${e.name} ist angenommen — heute anrufen`.slice(0, 160),
      text: [
        `Justin hat den Auftrag ${e.ref} angenommen. Die Auftragsbestätigung mit Vertrag und Rechnung über die Gründungskosten ${e.mailRaus ? "ist per E-Mail raus" : "ging noch NICHT raus — erst Justin fragen"}.`,
        "Ruf heute an und sag: „Gratuliere — wir haben Ihren Auftrag geprüft und angenommen! Die Auftragsbestätigung und die Rechnung über die Gründungskosten haben Sie per E-Mail. Sobald die Zahlung da ist, legen wir los: US-Nummer, Gründung, Ihr Zugang.“",
        "Dann: Reisepass in seinem Zugang hochladen lassen (laut Vertrag nach der Annahme). Ergebnis-Knopf in der Karte drücken.",
      ].join("\n"),
    };
  }
  return {
    titel: `Ergebnis melden: ${e.name} — nicht angenommen`.slice(0, 160),
    text: [
      `Justin hat den Auftrag ${e.ref} nach der Prüfung nicht angenommen. ${e.mailRaus ? "Der Kunde hat die Absage per E-Mail (ohne Grund)." : "Eine Absage-Mail ging NICHT raus."}`,
      "Ruf freundlich an und sag: „Wir haben Ihren Auftrag sorgfältig geprüft und können ihn in dieser Form leider nicht annehmen. Ihnen entstehen keine Kosten.“",
      "Nenn keine Gründe aus der Prüfung. Fragt er nach: „Die Prüfung ist vertraulich; Ihre Fragen gebe ich gern an unsere Geschäftsführung weiter.“ — und schreib sie als Frage in diesen Auftrag.",
    ].join("\n"),
  };
}
