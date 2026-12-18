// ═══════════════════════════════════════════════════════════════════════════
// HALTEN IM BROWSER (E-585 Nachtrag 9, 18.12.2026)
//
// Justin: „… so, dass ich einen Kunden in die Warteschleife geben kann mit Knopfdruck.“
//
// Wie es geht — ohne die Leitung umzubauen:
//   · Das Twilio-SDK lässt uns den Mikrofon-Strom vor dem Senden bearbeiten (AudioProcessor, eingebaut ab 2.10;
//     die SDK-Doku nennt „Musik beim Halten“ ausdrücklich als Zweck). Der HalteMischer legt einen Regler auf das
//     Mikrofon und einen zweiten auf die Halte-Musik. Halten = Mikrofon zu, Musik auf. Fortsetzen = umgekehrt.
//   · Den Kunden hört man beim Halten nicht: Die Tonspur der Gegenseite wird im Browser stumm gestellt
//     (`track.enabled = false` — wirkt nur auf das eigene Abspielen, nicht auf die Aufnahme bei Twilio).
//   · Die Leitung bleibt dieselbe: Die Aufnahme läuft durch (eine Datei pro Gespräch), es gibt keinen zweiten
//     Ruf, keine Umleitung — und damit nichts, was beim Fortsetzen abreißen kann.
//   · Geht etwas schief (kein AudioContext, Browser zickt), telefoniert alles wie vorher; Halten fällt dann auf
//     „stumm schalten“ zurück, und das Telefon sagt das.
// Die Musik: /ton/halten_de.mp3 bzw. halten_en.mp3 (Warteschleifen-Musik der Hotline + „Einen kleinen Moment
// bitte – ich bin gleich wieder für Sie da.“ in der Hotline-Stimme, 58 s, läuft in Schleife).
// ═══════════════════════════════════════════════════════════════════════════

export type HalteSprache = "de" | "en";

/** Lautstärke der Musik beim Kunden (0…1). Die Datei ist auf ruhige Hintergrundmusik gepegelt. */
const MUSIK_PEGEL = 0.9;
/** Weiche Blende in Sekunden — kein Knacken beim Umschalten. */
const BLENDE = 0.18;

/** Sprache der Halte-Ansage nach der Kundennummer: DACH deutsch, sonst englisch. */
export function halteSpracheFuer(nummer: string | null | undefined, vorgabe?: string | null): HalteSprache {
  if (vorgabe === "en" || vorgabe === "de") return vorgabe;
  const n = String(nummer ?? "").replace(/[^\d+]/g, "");
  if (!n) return "de";
  if (/^(\+|00)(49|43|41)/.test(n) || /^0[1-9]/.test(n)) return "de";
  return "en";
}

export class HalteMischer {
  private ctx: AudioContext | null = null;
  private musik: HTMLAudioElement | null = null;
  private musikQuelle: MediaElementAudioSourceNode | null = null;
  private mikQuelle: MediaStreamAudioSourceNode | null = null;
  private mikRegler: GainNode | null = null;
  private musikRegler: GainNode | null = null;
  private ziel: MediaStreamAudioDestinationNode | null = null;
  private gehalten = false;
  private sprache: HalteSprache = "de";

  /** Läuft der Mischer gerade (also kann er Musik senden)? */
  get bereit(): boolean {
    return !!(this.ctx && this.ziel && this.mikRegler && this.musikRegler);
  }

  // ── Vom SDK aufgerufen, sobald ein Gespräch das Mikrofon öffnet ─────────────
  async createProcessedStream(stream: MediaStream): Promise<MediaStream> {
    try {
      const Ctx: typeof AudioContext | undefined = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (!Ctx) return stream;
      if (!this.ctx || this.ctx.state === "closed") {
        this.ctx = new Ctx();
        this.musik = null;
        this.musikQuelle = null;
      }
      if (this.ctx.state === "suspended") await this.ctx.resume().catch(() => {});
      const ctx = this.ctx;
      this.mikQuelle = ctx.createMediaStreamSource(stream);
      this.mikRegler = ctx.createGain();
      this.mikRegler.gain.value = this.gehalten ? 0 : 1;
      this.musikRegler = ctx.createGain();
      this.musikRegler.gain.value = this.gehalten ? MUSIK_PEGEL : 0;
      this.ziel = ctx.createMediaStreamDestination();
      this.mikQuelle.connect(this.mikRegler).connect(this.ziel);
      this.musikRegler.connect(this.ziel);
      this.musikAnschliessen();
      return this.ziel.stream;
    } catch {
      // Ohne Mischer telefoniert es wie vorher.
      this.mikQuelle = null; this.mikRegler = null; this.musikRegler = null; this.ziel = null;
      return stream;
    }
  }

  async destroyProcessedStream(_stream: MediaStream): Promise<void> {
    try { this.mikQuelle?.disconnect(); } catch { /* schon weg */ }
    try { this.mikRegler?.disconnect(); } catch { /* schon weg */ }
    try { this.musikQuelle?.disconnect(); } catch { /* schon weg */ }
    try { this.musikRegler?.disconnect(); } catch { /* schon weg */ }
    try { this.ziel?.disconnect(); } catch { /* schon weg */ }
    this.mikQuelle = null; this.mikRegler = null; this.musikRegler = null; this.ziel = null;
    try { this.musik?.pause(); } catch { /* egal */ }
    this.gehalten = false;
  }

  /** Das Musik-Element gibt es einmal je AudioContext (createMediaElementSource geht nur einmal pro Element). */
  private musikAnschliessen(): void {
    if (!this.ctx || !this.musikRegler) return;
    if (!this.musik) {
      const a = new Audio();
      a.loop = true;
      a.preload = "auto";
      a.crossOrigin = "anonymous";
      a.src = `/ton/halten_${this.sprache}.mp3`;
      this.musik = a;
      this.musikQuelle = this.ctx.createMediaElementSource(a);
    }
    try { this.musikQuelle?.connect(this.musikRegler); } catch { /* schon verbunden */ }
  }

  private blenden(regler: GainNode | null, wert: number): void {
    if (!regler || !this.ctx) return;
    const jetzt = this.ctx.currentTime;
    try {
      regler.gain.cancelScheduledValues(jetzt);
      regler.gain.setValueAtTime(regler.gain.value, jetzt);
      regler.gain.linearRampToValueAtTime(wert, jetzt + BLENDE);
    } catch { regler.gain.value = wert; }
  }

  /**
   * Halten an/aus. Gibt zurück, ob der Kunde wirklich Musik hört (true) — sonst ist nur das Mikrofon zu.
   * `fern` = die Tonspur der Gegenseite (Call.getRemoteStream()); sie wird beim Halten stumm gestellt.
   */
  async halten(an: boolean, sprache: HalteSprache, fern?: MediaStream | null): Promise<boolean> {
    this.gehalten = an;
    try { fern?.getAudioTracks().forEach((t) => { t.enabled = !an; }); } catch { /* ohne Fernspur egal */ }
    if (!this.bereit) return false;
    if (this.ctx?.state === "suspended") await this.ctx.resume().catch(() => {});
    if (an) {
      if (this.musik && this.sprache !== sprache) {
        this.sprache = sprache;
        this.musik.src = `/ton/halten_${sprache}.mp3`;
      }
      this.sprache = sprache;
      if (this.musik) {
        try { this.musik.currentTime = 0; } catch { /* noch nicht geladen */ }
        await this.musik.play().catch(() => {});
      }
      this.blenden(this.mikRegler, 0);
      this.blenden(this.musikRegler, MUSIK_PEGEL);
    } else {
      this.blenden(this.musikRegler, 0);
      this.blenden(this.mikRegler, 1);
      const m = this.musik;
      window.setTimeout(() => { if (!this.gehalten) try { m?.pause(); } catch { /* egal */ } }, BLENDE * 1000 + 60);
    }
    return true;
  }

  /** Nach dem Gespräch: alles zurück auf „sprechen“. */
  zuruecksetzen(): void {
    this.gehalten = false;
    if (this.mikRegler) this.mikRegler.gain.value = 1;
    if (this.musikRegler) this.musikRegler.gain.value = 0;
    try { this.musik?.pause(); } catch { /* egal */ }
  }
}
