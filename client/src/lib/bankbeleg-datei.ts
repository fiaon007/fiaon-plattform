// ═══════════════════════════════════════════════════════════════════════════
// BANKBELEG WÄHLEN UND LESEN (E-559, 09.12.2026)
//
// „Ausgeführt“ gibt es nur mit Bankbeleg — im FIAON Banking („Überweisung eintragen“) und im Office („Als überwiesen
// markieren“). Beide lesen die Datei hier. Der Server prüft Typ, Größe und Datum noch einmal am Inhalt
// (server/lib/fiaon-buchhaltung.ts, bankbelegPruefen) — diese Prüfung hier spart nur den Weg.
// ═══════════════════════════════════════════════════════════════════════════

export const BANKBELEG_MAX = 6 * 1024 * 1024;
export const BANKBELEG_ACCEPT = ".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp";

export interface BankbelegDatei { dateiname: string; base64: string; bytes: number }

/** Liest eine gewählte Datei als Base64. Wirft mit einem Satz für die Oberfläche, wenn sie nicht passt. */
export function bankbelegLesen(datei: File): Promise<BankbelegDatei> {
  return new Promise((ok, fehler) => {
    if (datei.size > BANKBELEG_MAX) { fehler(new Error("Der Bankbeleg ist größer als 6 MB.")); return; }
    if (datei.size < 100) { fehler(new Error("Die Datei ist leer. Bitte den Bankbeleg noch einmal auswählen.")); return; }
    if (/\.(heic|heif)$/i.test(datei.name)) { fehler(new Error("Fotos im iPhone-Format (HEIC) gehen hier nicht. Bitte ein Bildschirmfoto oder das PDF der Bank wählen.")); return; }
    const leser = new FileReader();
    leser.onerror = () => fehler(new Error("Die Datei ließ sich nicht lesen. Bitte noch einmal auswählen."));
    leser.onload = () => ok({ dateiname: datei.name, base64: String(leser.result || "").replace(/^data:[^,]*,/, ""), bytes: datei.size });
    leser.readAsDataURL(datei);
  });
}

/**
 * Öffnet die Dateiauswahl und liefert den gelesenen Beleg — null, wenn nichts gewählt wurde. Muss direkt aus einem
 * Klick heraus aufgerufen werden (sonst öffnet der Browser die Auswahl nicht).
 */
export function bankbelegWaehlen(): Promise<BankbelegDatei | null> {
  return new Promise((ok, fehler) => {
    const feld = document.createElement("input");
    feld.type = "file";
    feld.accept = BANKBELEG_ACCEPT;
    feld.style.display = "none";
    let fertig = false;
    const ende = () => { fertig = true; feld.remove(); };
    feld.addEventListener("change", () => {
      const d = feld.files?.[0];
      ende();
      if (!d) { ok(null); return; }
      bankbelegLesen(d).then(ok, fehler);
    });
    feld.addEventListener("cancel", () => { if (!fertig) { ende(); ok(null); } });
    document.body.appendChild(feld);
    feld.click();
  });
}

/**
 * Office › „Als überwiesen markieren“ (zwei Seiten: Auszahlungen und Zahlungen) — ein Ablauf: Bankbeleg wählen,
 * Tag der Überweisung, Rückfrage, senden. null = abgebrochen. Direkt aus dem Klick aufrufen (Dateiauswahl).
 */
export async function alsUeberwiesenMitBeleg(p: { id: number; amount_cents: number; agent_name?: string | null }): Promise<{ ok: true } | { ok: false; fehler: string } | null> {
  let beleg: BankbelegDatei | null;
  try { beleg = await bankbelegWaehlen(); } catch (e: any) { return { ok: false, fehler: e?.message || "Der Bankbeleg ließ sich nicht lesen." }; }
  if (!beleg) return null;
  const heute = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
  const tag = prompt(`Tag der Überweisung für Auszahlung #${p.id} (JJJJ-MM-TT):`, heute);
  if (tag === null) return null;
  const betrag = `${(p.amount_cents / 100).toFixed(2).replace(".", ",")} €`;
  if (!confirm(
    `Auszahlung #${p.id} als überwiesen markieren?\n\n${betrag}${p.agent_name ? ` an ${p.agent_name}` : ""}\n` +
    `Bankbeleg: ${beleg.dateiname}\nÜberwiesen am: ${tag.trim()}\n\n` +
    `Die enthaltenen Provisionen wechseln auf „ausgezahlt“, der Mitarbeiter bekommt eine Bestätigung und eine Abrechnung als PDF.`,
  )) return null;
  const res = await fetch(`/api/fiaon/admin/payouts/${p.id}/mark-paid`, {
    method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bankbeleg: { dateiname: beleg.dateiname, base64: beleg.base64, ueberwiesenAm: tag.trim() } }),
  });
  const j = await res.json().catch(() => null);
  return res.ok && j?.ok ? { ok: true } : { ok: false, fehler: j?.error || `Fehler ${res.status}` };
}
