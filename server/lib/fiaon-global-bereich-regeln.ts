// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — „MEIN AUFTRAG": DIE REINEN REGELN DES SERVERS
// (17.09.2026, E-188)
//
// Drei Fragen, die der Dokumentenraum und die Office-Routen bei JEDER Anfrage
// beantworten — und die deshalb ohne Datenbank und ohne Netz nachrechenbar sein
// müssen (scripts/pruef-global-bereich.ts), wie die Zeitrechnung des
// Gesprächskalenders in fiaon-global-zeiten.ts:
//
//   1. WAS IST DAS FÜR EINE DATEI? Am INHALT erkannt, nie am Namen und nie am
//      mitgeschickten Typ. Der Typ, den der Browser meldet, ist eine Behauptung:
//      Eine HTML-Seite mit dem Etikett „application/pdf" läge sonst als PDF im
//      Dokumentenraum und würde der zuständigen Person so ausgeliefert
//      (dieselbe Überlegung wie die Eingangsprüfung in server/lib/fiaon-datei-eingang.ts).
//      Angenommen werden PDF, JPG, PNG und HEIC — sonst nichts. SVG und HTML
//      sind ausführbar und kommen nie durch; HEIC wird hier NICHT abgelehnt wie
//      im Privatkundenbereich, weil das Dokument unverändert abgelegt und nicht
//      in eine PDF eingebettet wird (E-178: gebunden wird hier gar nichts — eine
//      verschlüsselte Bank-PDF bleibt, wie sie kam).
//   2. WIE HEISST SIE? Ein Dateiname ist fremder Text. Er steht später in einer
//      Liste, in einer Aufgabe und in einem Antwortkopf — also ohne Pfad, ohne
//      Steuer- und Richtungszeichen, begrenzt, und mit der Endung, die zum
//      erkannten Inhalt gehört (nie mit der mitgebrachten).
//   3. WER DARF IM OFFICE AN DIESEN AUFTRAG? Die zuständige Person, die
//      Vertriebsleitung, und wer zusätzlich als Chef oder Verwaltung ausgewiesen
//      ist. Alle anderen nicht — auch nicht lesend.
//
// Dazu die kleine Fenster-Drossel (Muster fiaon-gruender-termin.ts): im
// Arbeitsspeicher der Instanz, wie jede Drossel im Haus.
// ═══════════════════════════════════════════════════════════════════════════

export const GLOBAL_DATEI_MAX_BYTES = 15 * 1024 * 1024;
/** Höchstens so viele (nicht gelöschte) Dokumente je Auftrag und Seite (Kunde bzw. FIAON). */
export const GLOBAL_DOKUMENTE_MAX = 40;

export interface GlobalDateiTyp {
  mime: "application/pdf" | "image/jpeg" | "image/png" | "image/heic";
  endung: "pdf" | "jpg" | "png" | "heic";
}

const HEIC_MARKEN = new Set(["heic", "heix", "hevc", "hevx", "heim", "heis", "hevm", "hevs"]);

/**
 * Der Typ einer Datei aus ihren ersten Bytes — `null` heißt: wird nicht angenommen.
 *
 * PDF muss mit „%PDF-" BEGINNEN. Die Norm erlaubt die Marke irgendwo in den
 * ersten 1024 Bytes (so liest fiaon-pdf-binden.ts Kontoauszüge); hier gilt die
 * strenge Fassung, weil davor sonst eine HTML-Seite stehen könnte.
 */
export function globalDateiTyp(b: Uint8Array | null | undefined): GlobalDateiTyp | null {
  if (!b || b.length < 12) return null;
  if (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46 && b[4] === 0x2d) return { mime: "application/pdf", endung: "pdf" };
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { mime: "image/jpeg", endung: "jpg" };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a) return { mime: "image/png", endung: "png" };
  // HEIC/HEIF: ISO-Medienbehälter — Bytes 4–7 „ftyp", danach die Marke. „mif1"/„msf1" ist die
  // allgemeine Bildmarke (auch AVIF trägt sie); sie zählt nur, wenn unter den verträglichen
  // Marken eine HEIC-Marke steht.
  const ascii = (von: number, bis: number) => String.fromCharCode(...Array.from(b.subarray(von, bis)));
  if (ascii(4, 8) === "ftyp") {
    const haupt = ascii(8, 12);
    if (HEIC_MARKEN.has(haupt)) return { mime: "image/heic", endung: "heic" };
    if (haupt === "mif1" || haupt === "msf1") {
      const laenge = Math.min(((b[0] << 24) | (b[1] << 16) | (b[2] << 8) | b[3]) >>> 0, b.length, 64);
      for (let i = 16; i + 4 <= laenge; i += 4) if (HEIC_MARKEN.has(ascii(i, i + 4))) return { mime: "image/heic", endung: "heic" };
    }
  }
  return null;
}

/** Was ausgeliefert werden darf — dieselbe Liste wie oben, dazu die Textdatei, die der Server selbst schreibt (Namenswunsch, Tätigkeit). */
const AUSLIEFERBAR = new Set(["application/pdf", "image/jpeg", "image/png", "image/heic", "text/plain"]);
export function globalMimeAuslieferbar(mime: unknown): string | null {
  const m = String(mime ?? "").trim().toLowerCase();
  if (!AUSLIEFERBAR.has(m)) return null;
  return m === "text/plain" ? "text/plain; charset=utf-8" : m;
}

/**
 * Der Dateiname für Liste, Aufgabe und Verlauf: ohne Pfad (auch nicht mit
 * Windows-Trennern), ohne Steuer- und Richtungszeichen, Umlaute und Akzente bleiben, höchstens
 * 80 Zeichen vor der Endung — und die Endung ist die des ERKANNTEN Inhalts.
 */
export function globalDateiname(roh: unknown, endung: string): string {
  let n = String(roh ?? "");
  try { n = n.normalize("NFC"); } catch { /* kaputte Zeichenfolge — weiter mit dem Rohwert */ }
  n = n.replace(/\\/g, "/").split("/").pop() ?? "";
  // Steuerzeichen, unsichtbare Breiten und die Richtungswechsel, mit denen „gpj.exe" wie „exe.jpg" aussieht.
  n = n.replace(/[\u0000-\u001f\u007f-\u009f\u00ad\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "");
  // Mitgebrachte Endungen weg (auch doppelte wie „.pdf.exe") — aber „Auszug.2026.09" bleibt stehen.
  for (let i = 0; i < 3 && /\.[A-Za-z][A-Za-z0-9]{0,7}$/.test(n); i++) n = n.replace(/\.[A-Za-z][A-Za-z0-9]{0,7}$/, "");
  // Buchstaben des lateinischen Alphabets samt Umlauten und Akzenten, Ziffern, wenige Satzzeichen — alles andere wird „_".
  n = n.replace(/[^A-Za-z0-9\u00c0-\u00d6\u00d8-\u00f6\u00f8-\u017e ._()\-]+/g, "_").replace(/_+/g, "_").replace(/\s+/g, " ").replace(/^[\s._-]+|[\s._-]+$/g, "");
  n = Array.from(n).slice(0, 80).join("").replace(/[\s._-]+$/g, "");
  const sauber = String(endung || "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "bin";
  return `${n || "Dokument"}.${sauber}`;
}

/** Derselbe Name für den Antwortkopf: nur ASCII, damit kein Zeichen den Kopf bricht (Muster sauberName in fiaon-app.ts). */
export function globalDateinameKopf(name: unknown): string {
  const n = String(name ?? "").normalize("NFKD").replace(/[^A-Za-z0-9._-]+/g, "_").replace(/_+/g, "_").replace(/^[._]+/, "").slice(0, 100);
  return n && n !== "." && n !== ".." ? n : "Dokument";
}

// ── Zugriff im Office ────────────────────────────────────────────────────────
export interface GlobalOfficeWer {
  agentId: number | null | undefined;
  rolle: string | null | undefined;
  /** Gültiges Chef-Token (E-053/E-155) — jede Stufe. */
  chef?: boolean;
  /** Gültiger Verwaltungs-Code (fiaon_admin). */
  adminCode?: boolean;
  /**
   * E-554: steht in der Einstellung `global_backoffice_agent_ids` (shared/fiaon-global-backoffice.ts). Sieht alle
   * Global-Akten und darf dort pflegen — aber nur die Aktionen in BACKOFFICE_AKTIONEN (unten).
   */
  backoffice?: boolean;
}
export type GlobalOfficeGrund = "zustaendig" | "vertriebsleitung" | "chef" | "verwaltung" | "backoffice";

/**
 * Sieht diese Person ALLE Global-Aufträge als LEITUNG? (Vertriebsleitung, Chef, Verwaltung.) Bleibt der Maßstab für
 * alles, was nur die Leitung darf — z. B. die Liste der offenen Angebote (E-554). Das Back Office zählt hier NICHT.
 */
export function globalOfficeSiehtAlle(wer: GlobalOfficeWer): Exclude<GlobalOfficeGrund, "zustaendig" | "backoffice"> | null {
  const rolle = String(wer.rolle ?? "").trim().toLowerCase();
  if (rolle === "vertriebsleiter" || rolle === "admin") return "vertriebsleitung";
  if (wer.chef === true) return "chef";
  if (wer.adminCode === true) return "verwaltung";
  return null;
}

/** E-554: Sieht diese Person ALLE Global-AKTEN? Die Leitung (globalOfficeSiehtAlle) oder das Back Office. */
export function globalOfficeAktenAlle(wer: GlobalOfficeWer): GlobalOfficeGrund | null {
  return globalOfficeSiehtAlle(wer) ?? (wer.backoffice === true ? "backoffice" : null);
}

/**
 * E-554: Was das Back Office in einer FREMDEN Akte darf (die Namen sind die Aktionen der Office-Routen in
 * server/routes/fiaon-global-bereich.ts). Eine Erlaubnisliste — eine neue Route ist für das Back Office zu, bis sie
 * hier steht. Nicht darin (bleibt bei der zuständigen Person und der Leitung): Etappe, Abschluss (mit Kundenmail),
 * Kapital, Stichtag, Zugang senden, ITIN und Kontonummer im Klartext, Akte als ZIP, Vertrag und Rechnung als PDF.
 * Nachbesserung (Gegenprüfung 08.12.): auch NICHT „telefon“ — das ist die private Kontaktnummer des Kunden
 * (fiaon_persons.primary_phone, Anrufzuordnung), nicht die US-Nummer. Die US-Nummer läuft über „station“ (adresse).
 * Dieselbe Liste gilt für den Gründungs-Weg (E-520: wer den Auftrag „Gründung bestellen“ hat).
 */
export const BACKOFFICE_AKTIONEN = [
  "lesen", "stationen", "station", "gruendung", "gruendung bestellt", "gruendung haken",
  "naechster-schritt", "gesellschaft", "frist", "frist ändern", "frist löschen", "notiz",
  "dokument", "dokument lesen", "dokument entfernen", "scan",
] as const;
/** Fehlt die Aktion, ist es für das Back Office ZU — eine Route ohne Namen öffnet nichts (Vorgabe zu, nicht offen). */
export function globalBackofficeDarf(aktion: string | null | undefined): boolean {
  if (aktion == null || String(aktion).trim() === "") return false;
  return (BACKOFFICE_AKTIONEN as readonly string[]).includes(String(aktion));
}

/**
 * E-554 Nachbesserung: Welche Stationen das Back Office (und der Gründungs-Weg) in einer FREMDEN Akte schreiben darf —
 * die Erlaubnis gilt je Station, nicht je Route. Die Back-Office-Stationen (shared/fiaon-global-backoffice.ts) plus
 * Operating Agreement und D-U-N-S. NICHT darin: „konto“ (Bankverbindung, die der Kunde im Portal abliest), „itin“,
 * „karte_1“, „kartenleiter“, „kreditrahmen“ — die bleiben bei der zuständigen Person und der Leitung.
 * (Die Liste steht hier ohne Import, damit diese Datei rein bleibt; scripts/pruef-e554-cockpit.ts hält sie gleich.)
 */
export const BACKOFFICE_STATIONEN_SCHREIBEN = [
  "name", "articles", "eingetragen", "agent", "adresse", "ein", "vorgesellschaft", "operating_agreement", "duns",
] as const;
export function globalBackofficeDarfStation(schluessel: unknown): boolean {
  return (BACKOFFICE_STATIONEN_SCHREIBEN as readonly string[]).includes(String(schluessel ?? ""));
}

/**
 * E-554 Nachbesserung 2 (Sicherheitsprüfung 08.12.): Dokumentarten, die eine BESCHRÄNKTE Sicht (Back Office, Gründungs-Weg)
 * weder sieht noch öffnet, hochlädt oder entfernt — sie gehören zu den Stationen, die fürs Back Office gesperrt sind (ITIN,
 * Konto, Karten, Kreditrahmen: GLOBAL_STATION_DOKUMENT in shared/fiaon-global-stationen.ts) und zu den Unterlagen einer
 * Finanzierung (Einkommen, Kontoauszug, E-432). Ein ITIN-Bescheid oder ein Bankvertrag trägt ITIN bzw. Kontonummer im
 * Klartext — die Maske im Editor nützt nichts, wenn das PDF daneben liegt.
 * (Ohne Import, damit diese Datei rein bleibt; scripts/pruef-e554-cockpit.ts hält die Liste gegen die Stationen gleich.)
 */
export const BACKOFFICE_DOKUMENT_GESPERRT = [
  "itin_bescheid", "bank_unterlage", "bank_vertrag", "karten_unterlage", "kapital_vertrag", "kontoauszug", "einkommensnachweis",
] as const;
/** Darf die beschränkte Sicht ein Dokument dieser Art sehen, öffnen, hochladen? Unbekannte Arten: ja (die Liste sperrt). */
export function globalBackofficeDarfDokumentArt(art: unknown): boolean {
  return !(BACKOFFICE_DOKUMENT_GESPERRT as readonly string[]).includes(String(art ?? "").trim().toLowerCase());
}
/** Die Dokumente ohne die gesperrten Arten — für Akte UND Stationen-Sicht. Ohne Feld `art` → weg (Vorgabe zu). */
export function backofficeDokumenteFiltern<T>(liste: unknown): T[] {
  if (!Array.isArray(liste)) return [];
  return liste.filter((d) => !!d && typeof d === "object" && typeof (d as any).art === "string" && globalBackofficeDarfDokumentArt((d as any).art)) as T[];
}

/**
 * E-554 Nachbesserung 2: Der einzige Unterschrifts-Weg der beschränkten Sicht ist das Formular SS-4 an der Station EIN
 * (GLOBAL_STATION_UNTERSCHRIFT — von Hand unterschrieben, der Scan als PDF). Jede andere Unterschrift — ein beliebiges PDF
 * „zur Unterschrift“, ein anderes Pflichtformular — stellt die zuständige Person oder die Leitung.
 */
export const BACKOFFICE_UNTERSCHRIFT_PFLICHT = "irs_ss4";
/** POST …/dokument: Darf die beschränkte Sicht so hochladen? Ohne Unterschrift und ohne Pflichtformular immer; sonst nur SS-4. */
export function globalBackofficeDarfUnterschrift(ein: { unterschrift: boolean; pflichtKey: unknown }): boolean {
  const key = ein.pflichtKey == null ? "" : String(ein.pflichtKey).trim();
  if (!ein.unterschrift && !key) return true;
  return key === BACKOFFICE_UNTERSCHRIFT_PFLICHT;
}
/** POST …/dokument/:id/scan: der Scan im Namen des Kunden — beschränkt nur fürs SS-4. */
export function globalBackofficeDarfScan(pflichtKey: unknown): boolean {
  return String(pflichtKey ?? "").trim() === BACKOFFICE_UNTERSCHRIFT_PFLICHT;
}
/**
 * DELETE …/dokument/:id: Die beschränkte Sicht entfernt nur, was FIAON abgelegt hat — ohne Unterschrift (auch keine offene
 * Anforderung), ohne unterschriebene Fassung, ohne Pflichtformular und nie eine gesperrte Art. Was der Kunde hochgeladen hat, ein unterschriebenes Dokument oder
 * ein Nachweis bleibt.
 */
export function globalBackofficeDarfEntfernen(d: { von?: unknown; art?: unknown; pflichtKey?: unknown; unterschriftGefordert?: unknown; unterschriftVonId?: unknown; unterschriebenAm?: unknown } | null | undefined): boolean {
  if (!d) return false;
  const leer = (v: unknown) => v == null || String(v) === "";
  // Nachbesserung 3: Eine offene Unterschrifts-Anforderung (z. B. Vollmacht „Unterschrift anfordern“ ohne Pflichtformular)
  // steht beim Kunden unter „Für Sie zu tun“ — die entfernt die beschränkte Sicht nicht.
  return String(d.von ?? "") === "fiaon" && globalBackofficeDarfDokumentArt(d.art) && !d.unterschriftGefordert
    && leer(d.pflichtKey) && leer(d.unterschriftVonId) && leer(d.unterschriebenAm);
}

/**
 * E-554 Nachbesserung 2: Der Angebots-Block in der beschränkten Sicht — per POSITIVLISTE. Vorher wurden nur Felder gelöscht;
 * dabei blieben Summe, Jahres-Zeile (Euro-Text), Erstattungsbetrag, Teil-Hinweise („x € bezahlt, offen y €“), Garantieziel und
 * -satz mit Zielbetrag und die Kunden-Token des Startgesprächs (Verschieben-, Kalender-, Google-Link) stehen. Jetzt kommt nur,
 * was hier steht — ein neues Feld im Angebot bleibt draußen, bis es hier eingetragen ist.
 */
export function angebotBlockBeschraenkt(roh: unknown): Record<string, unknown> | null {
  if (!roh || typeof roh !== "object" || Array.isArray(roh)) return null;
  const a = roh as Record<string, any>;
  const text = (v: unknown) => (typeof v === "string" ? v : null);
  const sg = a.startgespraech && typeof a.startgespraech === "object" ? (a.startgespraech as Record<string, any>) : null;
  return {
    ...(text(a.art) ? { art: text(a.art) } : {}),
    ref: text(a.ref),
    fristBeginn: text(a.fristBeginn), fristEnde: text(a.fristEnde),
    buergin: text(a.buergin) ?? "",
    erstattungAusgeloest: a.erstattungAusgeloest === true,
    garantieErfuelltAm: text(a.garantieErfuelltAm),
    teile: (Array.isArray(a.teile) ? a.teile : []).map((t: any) => ({ nr: Number(t?.nr) || 0, titel: text(t?.titel) ?? "", stand: text(t?.stand) ?? "" })),
    // Nur Stand und die Zeile „Tag, Uhrzeit, mit wem“ — nie verschiebenUrl/kalenderUrl/googleUrl (Kunden-Token).
    startgespraech: sg && text(sg.stand) ? { stand: text(sg.stand), zeile: text(sg.zeile), satz: text(sg.satz) } : null,
  };
}

/**
 * E-554 Nachbesserung 2: Die Stationen-Sicht für die beschränkte Sicht — ohne Kapital (Institut, Betrag), ohne die Dokumente der
 * gesperrten Arten und ohne die Werte der gesperrten Stationen Konto und ITIN im Feld gesellschaftPlus (Bank, Routing,
 * Kontoinhaber, Institut, Masken). Dazu `nurStationen`: welche Stationen sie schreiben darf.
 */
export function stationenSichtBeschraenken(sicht: Record<string, any>): Record<string, any> {
  const plus = sicht.gesellschaftPlus && typeof sicht.gesellschaftPlus === "object" ? (sicht.gesellschaftPlus as Record<string, unknown>) : null;
  return {
    ...sicht,
    dokumente: backofficeDokumenteFiltern(sicht.dokumente),
    ...(plus ? { gesellschaftPlus: Object.fromEntries(Object.entries(plus).filter(([k]) => !/^(konto|itin)/i.test(k))) } : {}),
    kapital: [],
    nurStationen: [...BACKOFFICE_STATIONEN_SCHREIBEN],
  };
}

/**
 * E-554 Nachbesserung: Was eine BESCHRÄNKTE Sicht (Back Office, Gründungs-Weg) aus der Office-Sicht NICHT bekommt:
 *  · kundenLink — ein frisches Kunden-Token (365 Tage): damit wäre man im Portal der Kunde selbst (ITIN/Konto im Klartext,
 *    Vertrag, Rechnung, ZIP, Nachrichten unter seinem Namen, Konto-Einladung). Braucht das Back Office eine Kundensicht,
 *    kommt eine eigene Nur-Lese-Vorschau unter /agent — nie ein Kunden-Token.
 *  · vertragUrl/rechnungUrl — die Routen sind für diese Sicht ohnehin zu.
 *  · Geld: Betrag, Verwendungszweck, Rechnungsnummer, Teilzahlung, Zahlungsseite.
 * Nachbesserung 2: die Dokumente der gesperrten Arten (auch nicht zur Auswahl beim Hochladen); der Angebots-Block nur per
 * Positivliste (angebotBlockBeschraenkt — ohne Summe, Euro-Texte, Erstattung, Garantieziel, Startgespräch-Links).
 * Dazu `rechte`: Die Akte blendet damit die Knöpfe aus, die hier ohnehin 403 gäben.
 */
export function officeSichtBeschraenken(auftrag: Record<string, any>): Record<string, any> {
  const a: Record<string, any> = { ...auftrag };
  delete a.kundenLink;
  a.vertragUrl = null; a.rechnungUrl = null;
  delete a.betragCents; delete a.verwendungszweck; delete a.rechnungsnummer;
  delete a.jahresbetreuungPreisCents;
  if (a.zahlung && typeof a.zahlung === "object") a.zahlung = { status: a.zahlung.status };
  if ("angebot" in a) a.angebot = angebotBlockBeschraenkt(a.angebot);
  if ("dokumente" in a) a.dokumente = backofficeDokumenteFiltern(a.dokumente);
  if (Array.isArray(a.dokumentArten)) a.dokumentArten = a.dokumentArten.filter((x: any) => globalBackofficeDarfDokumentArt(x?.art));
  a.rechte = { eingeschraenkt: true, darf: [...BACKOFFICE_AKTIONEN] };
  return a;
}

/**
 * Darf diese Person an DIESEN Auftrag? Ohne angemeldeten Mitarbeiter nie — die
 * Routen hängen hinter requireAgent, und diese Regel verlässt sich nicht darauf.
 * `aktion` zählt nur für das Back Office (BACKOFFICE_AKTIONEN); fehlt sie, ist es für das Back Office zu.
 */
export function globalOfficeZugriff(wer: GlobalOfficeWer, zustaendigAgentId: number | null | undefined, aktion?: string): { erlaubt: boolean; grund: GlobalOfficeGrund | null } {
  const id = Number(wer.agentId);
  if (!Number.isInteger(id) || id <= 0) return { erlaubt: false, grund: null };
  const z = Number(zustaendigAgentId);
  if (Number.isInteger(z) && z > 0 && z === id) return { erlaubt: true, grund: "zustaendig" };
  const alle = globalOfficeAktenAlle(wer);
  if (alle === "backoffice") return { erlaubt: globalBackofficeDarf(aktion), grund: "backoffice" };
  return { erlaubt: !!alle, grund: alle };
}

/**
 * Darf diese Person den RAUM „Global" öffnen (GET /agent/global/auftraege)?
 *
 * Die Office-Leiste fragt genau diese Route, um zu entscheiden, ob sie den Raum
 * zeigt: 200 = zeigen, 403 = ausblenden. Eine leere Liste mit 200 hieße, dass
 * JEDER Mitarbeiter den Raum sieht. Deshalb gilt: Den Raum hat, wer alle
 * Aufträge sieht (Vertriebsleitung, Chef, Verwaltung, seit E-554 das Back Office), wer mindestens einen
 * Auftrag führt — oder wer in den Einstellungen als zuständige Person für
 * FIAON Global steht (er hat den Raum schon, bevor der erste Auftrag kommt).
 */
export function globalOfficeRaumZugriff(
  wer: GlobalOfficeWer,
  lage: { fuehrtAuftraege: boolean; istEingestellt: boolean },
): { erlaubt: boolean; alle: boolean; grund: GlobalOfficeGrund | "eingestellt" | null } {
  const id = Number(wer.agentId);
  if (!Number.isInteger(id) || id <= 0) return { erlaubt: false, alle: false, grund: null };
  const alle = globalOfficeAktenAlle(wer);
  if (alle) return { erlaubt: true, alle: true, grund: alle };
  if (lage.fuehrtAuftraege === true) return { erlaubt: true, alle: false, grund: "zustaendig" };
  if (lage.istEingestellt === true) return { erlaubt: true, alle: false, grund: "eingestellt" };
  return { erlaubt: false, alle: false, grund: null };
}

/**
 * E-554: Darf diese Person die Seite „Back Office“ (/agent/backoffice, GET /agent/global/backoffice) öffnen?
 * Die Leitung (Vertriebsleitung, Chef, Verwaltung) und wer in der Back-Office-Einstellung steht. Sonst 403 —
 * daran blendet die Office-Leiste den Raum aus.
 */
export function globalBackofficeSeite(wer: GlobalOfficeWer): boolean {
  const id = Number(wer.agentId);
  if (!Number.isInteger(id) || id <= 0) return false;
  return !!globalOfficeSiehtAlle(wer) || wer.backoffice === true;
}

/**
 * E-554: Darf diese Person die offenen Angebote sehen und ein Kontakt-Ergebnis eintragen (/agent/global-angebote)?
 * Nachbesserung 2 (Sicherheitsprüfung): NUR die Leitung und wer in der Einstellung `global_zustaendig_agent_id` als zuständige
 * Person für FIAON Global steht. Vorher reichte „führt irgendeinen Global-Auftrag“ — ein einziger alter, stornierter oder
 * Test-Auftrag öffnete so alle rund 300 offenen Angebote mit Name, E-Mail und Telefon. `fuehrtAuftraege` zählt hier nicht mehr.
 * Das Back Office allein reicht nicht. Schreiben in der Ansichts-Sitzung prüft die Route.
 */
export function globalAngeboteZugriff(wer: GlobalOfficeWer, lage: { fuehrtAuftraege?: boolean; istEingestellt: boolean }): boolean {
  const id = Number(wer.agentId);
  if (!Number.isInteger(id) || id <= 0) return false;
  return !!globalOfficeSiehtAlle(wer) || lage.istEingestellt === true;
}

// ── Fenster-Drossel ──────────────────────────────────────────────────────────
/**
 * `max` Ereignisse je Schlüssel im gleitenden Fenster. `true` = zu viel. Der
 * Zeitpunkt ist ein Parameter, damit der Prüfstand das Fenster verschieben kann.
 */
export function fensterDrossel(max: number, fensterMs: number): (schluessel: string, jetzt?: number) => boolean {
  const je = new Map<string, number[]>();
  return (schluessel: string, jetzt: number = Date.now()) => {
    const k = String(schluessel || "—");
    const liste = (je.get(k) ?? []).filter((t) => jetzt - t < fensterMs);
    if (liste.length >= max) { je.set(k, liste); return true; }
    liste.push(jetzt); je.set(k, liste);
    // Die Karte darf nicht unbegrenzt wachsen: Ist sie groß, fliegen abgelaufene Schlüssel raus.
    if (je.size > 5000) for (const [s, l] of Array.from(je.entries())) if (!l.some((t) => jetzt - t < fensterMs)) je.delete(s);
    return false;
  };
}
