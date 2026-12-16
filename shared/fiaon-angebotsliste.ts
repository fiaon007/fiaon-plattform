// ═══════════════════════════════════════════════════════════════════════════
// E-579 (17.12.2026): ANGEBOTSLISTE, NAMENSSUCHE UND DER KOPF DER KUNDENAKTE — DIE REINEN REGELN
//
// Aus den Team-Treffen am 14.12. und 16.12.2026:
//   (1) „Angebotsübersicht und Suchfunktion im Portal überarbeiten: offene und abgeschlossene Angebote klar trennen sowie die
//       fehlerhafte Namenssuche beheben.“ Die Liste war sehr unübersichtlich, eine Namenssuche gab es im Chefbüro gar nicht, und
//       im Office fand „Nachname Vorname“, „Müller“ (gespeichert „Mueller“) oder „0151 …“ (gespeichert „+49 151 …“) nichts.
//   (2) „Die Kundenakte optimieren: um den Status von Angeboten sowie Rückrufterminen direkt ersichtlich zu machen.“ In der
//       Akte (Cockpit-Karte im Raum Firmen) standen Angebot, Rückruf und das letzte Gespräch nirgends oben.
//
// Diese Datei ist REIN: keine Datenbank, kein Netz, keine Uhr außer dem übergebenen „heute“. Geprüft von
// scripts/pruef-angebotsliste-e579.ts. Texte intern: du-Form, kurze Sätze. Keine Namen, keine Kennungen.
// ═══════════════════════════════════════════════════════════════════════════

// ── (A) DIE SUCHE ──────────────────────────────────────────────────────────
// Die Regel: Jedes Wort der Suche muss irgendwo vorkommen — die Reihenfolge ist egal („Vorname Nachname“ = „Nachname, Vorname“).
// Groß/klein egal. Umlaute: „ü“ = „ue“, und als Toleranz auch „u“ („Muller“ findet „Müller“). „ß“ = „ss“. Akzente fallen weg.
// Bindestrich, Punkt, Komma, @ trennen Wörter („Meyer-Schulz“ = „Meyer Schulz“); zusammengeschrieben findet es auch
// („meyerschulz“, „IAC96A5B0“). Telefonnummern ab fünf Ziffern: nur die Ziffern zählen, führende Nullen und die Vorwahl
// 49/43/41 sind egal („0151 2345“ findet „+49 151 2345…“).

/** Höchstlänge der Suche (mehr tippt niemand; schützt vor Riesentexten). */
export const SUCHE_MAX_LAENGE = 120;
/** Ab so vielen Ziffern (und ohne Buchstaben) gilt die Suche als Telefonnummer. */
export const SUCHE_TELEFON_MIN_ZIFFERN = 5;
// Als RegExp-Objekt (wie shared/fiaon-anrede.ts): das u-Flag im Literal verlangt ein neueres tsc-Ziel.
const BUCHSTABE = new RegExp("\\p{L}", "u");

/** Ein Text in Suchform: klein, Umlaute ausgeschrieben, ohne Akzente, Satzzeichen als Leerzeichen, einfache Leerzeichen. */
export function suchText(roh: unknown): string {
  if (roh == null) return "";
  const s = typeof roh === "string" || typeof roh === "number" ? String(roh) : "";
  return s.normalize("NFC").toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Die grobe Form für die Umlaut-Toleranz: „ae/oe/ue“ → „a/o/u“ (auf beiden Seiten gleich angewandt). */
export function suchGrob(s: string): string {
  return s.replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u");
}

/**
 * Der Kern einer Telefonnummer: nur Ziffern, ohne „+“/„00“ und dann ohne Landesvorwahl 49/43/41, ohne führende Nullen.
 * Ohne „+“/„00“ fällt 49/43/41 nur bei langen Nummern weg (gespeichert als „491512345678“) — „4312…“ als Teil bleibt.
 */
export function telefonKern(roh: unknown): string {
  const t = typeof roh === "string" || typeof roh === "number" ? String(roh).trim() : "";
  let d = t.replace(/\D/g, "");
  const international = /^(\+|00)/.test(t);
  if (d.startsWith("00")) d = d.slice(2);
  if (/^(49|43|41)/.test(d) && (international || d.length >= 11)) d = d.slice(2);
  return d.replace(/^0+/, "");
}

export interface SuchAnfrage {
  /** Die Wörter der Suche in Suchform. */
  woerter: string[];
  /** Die ganze Suche ohne Leerzeichen (für zusammengeschriebene Namen und Nummern). */
  kompakt: string;
  /** Kern der Telefonnummer — nur, wenn die Suche eine Nummer ist (ab fünf Ziffern, keine Buchstaben). */
  telefon: string | null;
}

/** Liest die Eingabe des Suchfelds. null = keine Suche (leer oder nur Satzzeichen). */
export function sucheLesen(roh: unknown): SuchAnfrage | null {
  const t = String(roh ?? "").slice(0, SUCHE_MAX_LAENGE);
  const norm = suchText(t);
  if (!norm) return null;
  const ziffern = t.replace(/\D/g, "");
  const telefon = !BUCHSTABE.test(t) && ziffern.length >= SUCHE_TELEFON_MIN_ZIFFERN ? telefonKern(t) || null : null;
  return { woerter: Array.from(new Set(norm.split(" ").filter(Boolean))), kompakt: norm.replace(/ /g, ""), telefon };
}

/**
 * Passt ein Eintrag (seine Felder: Name, Vorname, Firma, E-Mail, Telefon, Nummer …) zur Suche? Ohne Suche: ja.
 * Felder dürfen leer, null oder Zahlen sein; alles andere zählt als leer.
 */
export function suchePasst(felder: ReadonlyArray<unknown>, suche: string | SuchAnfrage | null | undefined): boolean {
  const q = typeof suche === "string" ? sucheLesen(suche) : suche ?? null;
  if (!q) return true;
  const teile = felder.map(suchText).filter(Boolean);
  if (q.telefon) {
    const kern = q.telefon;
    if (felder.some((f) => { const k = telefonKern(f); return k.length >= 5 && k.includes(kern); })) return true;
  }
  if (!teile.length) return false;
  const heu = ` ${teile.join(" | ")} `;
  const grob = suchGrob(heu);
  const alleWoerter = q.woerter.every((w) => heu.includes(w) || grob.includes(suchGrob(w)));
  if (alleWoerter) return true;
  // Zusammengeschrieben („meyerschulz“, „iac96a5b0“): in EINEM Feld ohne Leerzeichen — nie über Feldgrenzen hinweg.
  if (q.kompakt.length >= 4) {
    const k = q.kompakt, kg = suchGrob(k);
    return teile.some((t) => { const tk = t.replace(/ /g, ""); return tk.includes(k) || suchGrob(tk).includes(kg); });
  }
  return false;
}

/**
 * Die Suchfelder eines Angebots-Eintrags: Kundenname, Nummer und ALLE Texte aus dem Kundenobjekt (Vorname, Nachname, Firma,
 * Vertretung, E-Mail, Telefon …) bis zur zweiten Ebene. Ausgelassen: Geburtsdatum, Anschrift und Ausweis — wer danach sucht,
 * meint keinen Kunden, und so landet nichts davon in einer Trefferliste.
 */
const SUCH_AUSLASSEN = /geburt|strasse|straße|plz|anschrift|adresse|ausweis|pass|steuer|iban|konto/i;
export function angebotSuchFelder(a: { kundeName?: unknown; ref?: unknown; kunde?: unknown; firma?: unknown; email?: unknown; telefon?: unknown }): string[] {
  const aus: string[] = [];
  const nimm = (v: unknown) => { if (typeof v === "string" || typeof v === "number") { const s = String(v).trim(); if (s) aus.push(s.slice(0, 200)); } };
  nimm(a.kundeName); nimm(a.ref); nimm(a.firma); nimm(a.email); nimm(a.telefon);
  let k: unknown = a.kunde;
  for (let i = 0; i < 2 && typeof k === "string"; i++) { try { k = JSON.parse(k); } catch { break; } }
  const lauf = (o: unknown, tiefe: number) => {
    if (!o || typeof o !== "object" || Array.isArray(o) || tiefe > 2) return;
    for (const [schl, v] of Object.entries(o as Record<string, unknown>)) {
      if (SUCH_AUSLASSEN.test(schl)) continue;
      if (v && typeof v === "object") lauf(v, tiefe + 1); else nimm(v);
    }
  };
  lauf(k, 1);
  return aus;
}

// ── (B) DIE GRUPPEN DER LISTE ──────────────────────────────────────────────
// Offen · Zur Prüfung eingereicht · Angenommen · Abgelaufen/zurückgezogen. „Eingereicht“ heißt: Der Kunde hat unterschrieben
// (E-540, Status „eingereicht“) ODER zur Prüfung vor dem Auftrag eingereicht (E-550, Status bleibt „offen“) — dann entscheidet
// Justin, binnen sieben Tagen. Diese Einträge stehen immer oben.

export type AngebotGruppe = "eingereicht" | "offen" | "angenommen" | "beendet";
export const ANGEBOT_GRUPPEN: ReadonlyArray<{ key: AngebotGruppe; text: string; kurz: string }> = [
  { key: "eingereicht", text: "Zur Prüfung eingereicht", kurz: "Eingereicht" },
  { key: "offen", text: "Offen", kurz: "Offen" },
  { key: "angenommen", text: "Angenommen", kurz: "Angenommen" },
  { key: "beendet", text: "Abgelaufen / zurückgezogen", kurz: "Beendet" },
];
export const GRUPPE_TEXT: Readonly<Record<AngebotGruppe, string>> = Object.fromEntries(ANGEBOT_GRUPPEN.map((g) => [g.key, g.text])) as Record<AngebotGruppe, string>;

/**
 * Die Gruppe eines Angebots. `status` ist der Status, wie die Liste ihn zeigt (abgelaufen schon ausgerechnet);
 * `anfrageStand` = Stand der Prüfung vor dem Auftrag (E-550), `zurPruefung` = dieselbe Aussage vom Server (kapitalCAnfrageWartet).
 */
export function angebotGruppe(a: { status: unknown; anfrageStand?: unknown; zurPruefung?: unknown }): AngebotGruppe {
  const s = String(a.status ?? "");
  if (s === "eingereicht") return "eingereicht";
  if (s === "offen") return a.zurPruefung === true || String(a.anfrageStand ?? "") === "eingereicht" ? "eingereicht" : "offen";
  if (s === "angenommen") return "angenommen";
  return "beendet";
}

/** Die Sichten der Reiter: „aktuell“ = offen + eingereicht (der Standard), eine Gruppe allein, oder alle. */
export type AngebotSicht = "aktuell" | AngebotGruppe | "alle";
export const ANGEBOT_SICHT_STANDARD: AngebotSicht = "aktuell";
export const ANGEBOT_SICHTEN: ReadonlyArray<{ key: AngebotSicht; text: string }> = [
  { key: "aktuell", text: "Offen + eingereicht" },
  ...ANGEBOT_GRUPPEN.map((g) => ({ key: g.key as AngebotSicht, text: g.text })),
  { key: "alle", text: "Alle" },
];
export function sichtPasst(sicht: AngebotSicht, g: AngebotGruppe): boolean {
  return sicht === "alle" || (sicht === "aktuell" ? g === "offen" || g === "eingereicht" : g === sicht);
}
/** Eine Sicht aus der Adresse oder dem Merker — Unbekanntes wird der Standard. */
export function sichtLesen(roh: unknown, standard: AngebotSicht = ANGEBOT_SICHT_STANDARD): AngebotSicht {
  const s = String(roh ?? "");
  return ANGEBOT_SICHTEN.some((x) => x.key === s) ? (s as AngebotSicht) : standard;
}
/** Zähler je Sicht — zählt MIT der Suche, damit Reiter und Liste sich nie widersprechen. */
export function sichtenZaehlen(gruppen: ReadonlyArray<AngebotGruppe>): Record<AngebotSicht, number> {
  const z = { aktuell: 0, eingereicht: 0, offen: 0, angenommen: 0, beendet: 0, alle: gruppen.length } as Record<AngebotSicht, number>;
  for (const g of gruppen) { z[g]++; if (g === "offen" || g === "eingereicht") z.aktuell++; }
  return z;
}

/**
 * Die Reihenfolge: eingereicht zuerst (die kürzeste Entscheidungsfrist oben), dann offen (was bald abläuft, oben), dann
 * angenommen (das jüngste oben), zuletzt abgelaufen/zurückgezogen (das zuletzt beendete oben). Gleichstand: neueres zuerst.
 * `frist` = bis wann Justin entscheiden muss (JJJJ-MM-TT), nur bei „eingereicht“.
 */
export function angeboteOrdnen<Z extends { gruppe: AngebotGruppe; id: number; gueltigBis?: string | null; frist?: string | null; angenommenAm?: string | null }>(liste: ReadonlyArray<Z>): Z[] {
  const rang: Record<AngebotGruppe, number> = { eingereicht: 0, offen: 1, angenommen: 2, beendet: 3 };
  const tag = (s: string | null | undefined, leer: string) => (s && /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : leer);
  return [...liste].sort((a, b) => {
    const r = rang[a.gruppe] - rang[b.gruppe];
    if (r) return r;
    let c = 0;
    if (a.gruppe === "eingereicht") c = tag(a.frist, "9999-12-31").localeCompare(tag(b.frist, "9999-12-31"));
    else if (a.gruppe === "offen") c = tag(a.gueltigBis, "9999-12-31").localeCompare(tag(b.gueltigBis, "9999-12-31"));
    else if (a.gruppe === "angenommen") c = String(b.angenommenAm ?? "").localeCompare(String(a.angenommenAm ?? ""));
    else c = tag(b.gueltigBis, "0000-00-00").localeCompare(tag(a.gueltigBis, "0000-00-00"));
    return c || b.id - a.id;
  });
}

// ── (C) KLEINE ZEITWÖRTER (Berliner Kalendertag als Text, nie die Zeitzone des Geräts) ────────────────
const WT = ["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."];
const tagZahl = (tag: string): number | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(tag ?? ""));
  if (!m) return null;
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isFinite(t) ? Math.round(t / 864e5) : null;
};
/** „Fr., 18.12.“ aus JJJJ-MM-TT. */
export function tagKurzText(tag: string | null | undefined): string {
  const z = tag ? tagZahl(tag) : null;
  if (z === null) return "—";
  const d = new Date(z * 864e5);
  return `${WT[d.getUTCDay()]}, ${String(d.getUTCDate()).padStart(2, "0")}.${String(d.getUTCMonth() + 1).padStart(2, "0")}.`;
}
/** Tage von `heute` bis `tag` (negativ = vorbei). */
export function tageBis(heute: string, tag: string): number | null {
  const a = tagZahl(heute), b = tagZahl(tag);
  return a === null || b === null ? null : b - a;
}
/** „heute“, „morgen“, „gestern“, sonst „Fr., 18.12.“. */
export function tagWort(tag: string | null | undefined, heute: string): string {
  if (!tag) return "—";
  const n = tageBis(heute, tag);
  return n === 0 ? "heute" : n === 1 ? "morgen" : n === -1 ? "gestern" : tagKurzText(tag);
}

// ── (D) DER KOPF DER KUNDENAKTE ─────────────────────────────────────────────
// Drei Zeilen ganz oben in der Akte (Cockpit-Karte): das Angebot, der nächste Rückruf, das letzte Gespräch. Nichts wird
// erfunden — der Server reicht nur, was schon da ist (Angebote, Ergebnisse der Karte, Ergebnisse am Angebot, Termine).

export interface KopfAngebotEin {
  id: number; ref: string; art: string; status: string; gruppe: AngebotGruppe;
  gueltigBis: string | null; angenommenAm: string | null; auftragRef: string | null;
  /** Bis wann Justin entscheidet (nur „eingereicht“). */
  frist: string | null;
}
export interface KopfAngebot extends KopfAngebotEin {
  /** „Offen · gültig bis Fr., 18.12. (noch 2 Tage)“ — fertig zum Anzeigen. */
  zeile: string;
  ton: "rot" | "warn" | "gut" | "still";
}

/** Das wichtigste Angebot: eingereicht > offen (läuft zuerst ab) > angenommen (jüngstes) > beendet (jüngstes). */
export function kopfAngebotWaehlen(liste: ReadonlyArray<KopfAngebotEin>): { haupt: KopfAngebotEin | null; weitere: number } {
  const geordnet = angeboteOrdnen(liste);
  return { haupt: geordnet[0] ?? null, weitere: Math.max(0, geordnet.length - 1) };
}

/** Die Zeile zum Angebot. `heute` = Berliner Kalendertag. */
export function kopfAngebotZeile(a: KopfAngebotEin, heute: string): { zeile: string; ton: KopfAngebot["ton"] } {
  if (a.gruppe === "eingereicht") {
    const n = a.frist ? tageBis(heute, a.frist) : null;
    return {
      zeile: `Zur Prüfung eingereicht · Justin entscheidet${a.frist ? ` bis ${tagWort(a.frist, heute)}` : ""}${n != null && n > 1 ? ` (noch ${n} Tage)` : ""}`,
      ton: n != null && n <= 1 ? "rot" : "warn",
    };
  }
  if (a.gruppe === "offen") {
    const n = a.gueltigBis ? tageBis(heute, a.gueltigBis) : null;
    return {
      zeile: `Offen · gültig bis ${a.gueltigBis ? tagWort(a.gueltigBis, heute) : "—"}${n != null && n > 1 && n <= 7 ? ` (noch ${n} Tage)` : ""}`,
      ton: n != null && n <= 2 ? "warn" : "still",
    };
  }
  if (a.gruppe === "angenommen") {
    const am = a.angenommenAm ? String(a.angenommenAm).slice(0, 10) : null;
    return { zeile: `Angenommen${am ? ` am ${tagKurzText(am)}` : ""}`, ton: "gut" };
  }
  return { zeile: a.status === "zurueckgezogen" ? "Zurückgezogen" : `Abgelaufen${a.gueltigBis ? ` am ${tagKurzText(a.gueltigBis)}` : ""}`, ton: "still" };
}

/** Ein Rückruf-Kandidat: Tag (JJJJ-MM-TT, Berlin), Uhrzeit („HH:MM“ oder null), wer ihn vereinbart hat, woher. */
export interface KopfRueckrufEin { tag: string; zeit: string | null; wer: string | null; quelle: "karte" | "angebot" | "wiedervorlage" }
export interface KopfRueckruf extends KopfRueckrufEin { zeile: string; ton: "rot" | "warn" | "still" }

/**
 * Der nächste Rückruf: der früheste vereinbarte (überfällige zuerst — die sind dran). Eine reine Wiedervorlage (das System
 * setzt sie nach „nicht erreicht“) zählt nur, wenn kein vereinbarter Rückruf da ist — und heißt dann auch so.
 */
export function naechsterRueckruf(kandidaten: ReadonlyArray<KopfRueckrufEin>, heute: string): KopfRueckruf | null {
  const gut = kandidaten.filter((k) => tagZahl(k.tag) !== null && (k.zeit == null || /^\d{2}:\d{2}$/.test(k.zeit)));
  const vereinbart = gut.filter((k) => k.quelle !== "wiedervorlage");
  const pool = vereinbart.length ? vereinbart : gut;
  const r = [...pool].sort((a, b) => a.tag.localeCompare(b.tag) || String(a.zeit ?? "99").localeCompare(String(b.zeit ?? "99")))[0];
  if (!r) return null;
  const n = tageBis(heute, r.tag) ?? 0;
  const was = r.quelle === "wiedervorlage" ? "Wiedervorlage" : "Rückruf";
  const wann = `${tagWort(r.tag, heute)}${r.zeit ? `, ${r.zeit} Uhr` : ""}`;
  return {
    ...r,
    zeile: `${was} ${wann}${r.wer ? ` (${r.wer})` : ""}${n < 0 ? " — überfällig" : ""}`,
    ton: n < 0 ? "rot" : n === 0 ? "warn" : "still",
  };
}

/** Ein Gespräch: wann (ISO), das Ergebnis in Worten, wer, die Notiz (gekürzt), woher. */
export interface KopfGespraechEin { am: string; ergebnis: string; wer: string | null; notiz: string | null; quelle: "karte" | "angebot" }
export interface KopfGespraech extends KopfGespraechEin { zeile: string }

/** Das letzte Gespräch (jüngstes zuerst); die Notiz auf 220 Zeichen. */
export function letztesGespraech(liste: ReadonlyArray<KopfGespraechEin>, heute: string, berlinTag: (iso: string) => string | null): KopfGespraech | null {
  const g = [...liste].filter((x) => Number.isFinite(Date.parse(x.am))).sort((a, b) => Date.parse(b.am) - Date.parse(a.am))[0];
  if (!g) return null;
  const tag = berlinTag(g.am);
  const notiz = g.notiz ? String(g.notiz).replace(/\s+/g, " ").trim() : "";
  return {
    ...g, notiz: notiz ? (notiz.length > 220 ? `${notiz.slice(0, 219)}…` : notiz) : null,
    zeile: `${g.ergebnis}${tag ? ` · ${tagWort(tag, heute)}` : ""}${g.wer ? ` · ${g.wer}` : ""}`,
  };
}

/** Der fertige Kopf, wie Server (server/lib/fiaon-akte-kopf.ts) und Karte (client AkteKopf) ihn teilen. */
export interface AkteKopf {
  angebot: (KopfAngebot & { link: string | null; linkText: string | null }) | null;
  weitereAngebote: number;
  rueckruf: KopfRueckruf | null;
  termin: { zeile: string; ton: "warn" | "still" } | null;
  gespraech: KopfGespraech | null;
  /** Was sich nicht lesen ließ (z. B. „die Angebote“) — der Rest stimmt. */
  luecken: string[];
}

/** Nur der Vorname (wie die Startansicht): „Max Beispiel“ → „Max“; leer bleibt null. */
export function vornameAus(name: unknown): string | null {
  const s = String(name ?? "").replace(/\s+/g, " ").trim();
  return s ? s.split(" ")[0].slice(0, 40) : null;
}
