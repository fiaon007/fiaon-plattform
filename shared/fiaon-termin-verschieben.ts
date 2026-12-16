// ═══════════════════════════════════════════════════════════════════════════
// WELCHER TERMIN LÄSST SICH VERSCHIEBEN? — EINE REGEL FÜR KNOPF UND SERVER (E-580, 17.12.2026)
//
// ── DER BEFUND (Meeting 16.12.2026, Team: „Verschieben funktioniert nicht“) ───────────────────────────
// Nachgestellt am echten Termin-Dialog (calendar.tsx, Prüfstand scripts/pruef-termin-verschieben-e580.ts):
//   1. Der Knopf „Verschoben“ an der Zeile öffnete den Dialog OHNE das Feld für die neue Zeit — man musste ein
//      zweites Mal „Verschieben“ drücken.
//   2. Das Feld war dann LEER (die Vorbelegung mit der bisherigen Zeit vom 26.08. wurde gleich nach dem Öffnen
//      wieder gelöscht). Am Laptop bleibt ein halb ausgefülltes datetime-Feld leer → „Speichern“ blieb grau.
//   3. Lehnte der Server ab (Überschneidung, Zeit vorbei, Termin nicht mehr offen), stand der Grund OBEN auf der
//      Seite — verdeckt vom Dialog-Schleier, nach 4,5 Sekunden weg. Im Dialog geschah sichtbar nichts.
//   4. „Verschieben“ stand auch an Terminen, die der Server nie verschiebt (abgesagt, schon abgeschlossen) — und an
//      „Nicht erschienen — offen“ (der 12-Stunden-Lauf setzt verpasst), obwohl genau dort der Kunde oft eine neue
//      Zeit nennt. Der Server sagte nur „Dieser Termin ist nicht mehr offen.“
//
// ── DIE REGEL (rein, ohne Datenbank) ────────────────────────────────────────────────────────────────────────
//   · gebucht → verschiebbar.
//   · verpasst UND noch von keinem Menschen bearbeitet (erledigt_am leer) UND kein Global-Gespräch → verschiebbar;
//     der Termin geht dabei wieder auf „gebucht“ (wiederOeffnen). Ein Global-Gespräch wird nie still „verpasst“
//     (E-458) — steht es auf verpasst, hat ein Mensch „nicht erreicht“ eingetragen: dann neu eintragen.
//   · abgesagt, erledigt, bearbeitetes „verpasst“ → nicht verschiebbar, mit einem Satz, was stattdessen zu tun ist.
// ═══════════════════════════════════════════════════════════════════════════

export interface TerminVerschiebbarEin {
  status: string | null | undefined;
  quelle: string | null | undefined;
  /** erledigt_am — gesetzt, sobald ein Mensch das Ergebnis eingetragen hat. */
  erledigtAm?: string | Date | null;
  /** abgesagt_am bzw. die Kalender-Marke `abgesagt`. */
  abgesagt?: boolean | null;
}

export type TerminVerschiebbar = { ok: true; wiederOeffnen: boolean } | { ok: false; grund: string };

export const VERSCHIEBEN_SAETZE = {
  abgesagt: "Dieser Termin ist abgesagt — bitte einen neuen Termin anlegen.",
  erledigt: "Dieser Termin ist schon abgeschlossen — bitte einen neuen Termin anlegen.",
  verpasstBearbeitet: "Dieser Termin ist schon als „nicht erschienen“ abgeschlossen — bitte einen neuen Termin anlegen.",
  globalVerpasst: "Dieses Gespräch ist schon abgeschlossen (nicht erreicht) — bitte eine neue Zeit über „Termin anlegen“ eintragen.",
  unbekannt: "Dieser Termin ist nicht mehr offen — bitte einen neuen Termin anlegen.",
} as const;

export function terminVerschiebbar(t: TerminVerschiebbarEin): TerminVerschiebbar {
  const status = String(t.status ?? "").trim();
  if (t.abgesagt === true || status === "abgesagt") return { ok: false, grund: VERSCHIEBEN_SAETZE.abgesagt };
  if (status === "gebucht") return { ok: true, wiederOeffnen: false };
  if (status === "verpasst") {
    if (String(t.quelle ?? "") === "global") return { ok: false, grund: VERSCHIEBEN_SAETZE.globalVerpasst };
    if (t.erledigtAm) return { ok: false, grund: VERSCHIEBEN_SAETZE.verpasstBearbeitet };
    return { ok: true, wiederOeffnen: true };
  }
  if (status === "erledigt") return { ok: false, grund: VERSCHIEBEN_SAETZE.erledigt };
  return { ok: false, grund: VERSCHIEBEN_SAETZE.unbekannt };
}

/**
 * Die bisherige Zeit als Wert für `<input type="datetime-local">` in Berliner Wandzeit ("JJJJ-MM-TTTHH:MM").
 * Leer bei einem unlesbaren Datum. Nur formatToParts (Zeit-Falle 01.09.2026: Number(Intl.format()) = NaN).
 */
export function berlinFeldWert(iso: string | Date | null | undefined): string {
  if (!iso) return "";
  const d = iso instanceof Date ? iso : new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const teile = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(d);
  const v = (typ: string) => teile.find((p) => p.type === typ)?.value ?? "";
  const h = v("hour") === "24" ? "00" : v("hour");
  return `${v("year")}-${v("month")}-${v("day")}T${h}:${v("minute")}`;
}
