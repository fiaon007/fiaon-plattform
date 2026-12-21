// ═══════════════════════════════════════════════════════════════════════════
// ATTRAPPE E-611 — das Twilio-SDK für die Prüfstände am Telefon (21.12.2026). Kein Netz, kein Anruf.
// Genutzt von pruef-dialer-telefon.ts (nur das Telefon) und pruef-global-dialer-hand.ts (Seite und Telefon zusammen).
// ═══════════════════════════════════════════════════════════════════════════
// ── Die Twilio-Attrappe ─────────────────────────────────────────────────────
// Sie benimmt sich an den drei Stellen wie das echte SDK (2.18.3), auf die es ankommt: `connect` wartet, ein zweites
// `connect` während eines Anrufs wirft, und das Ende eines Anrufs kommt als Ereignis NACH `disconnect()` — nicht darin.
export const TWILIO_ATTRAPPE = `
  class Sender {
    constructor() { this.h = {}; }
    on(n, f) { (this.h[n] = this.h[n] || []).push(f); return this; }
    removeAllListeners() { this.h = {}; return this; }
    emit(n, ...a) { const l = this.h[n] || []; if (n === "error" && !l.length) throw new Error("error ohne Zuhörer"); l.slice().forEach((f) => f(...a)); }
  }
  const T = (window.__tel = window.__tel || { anrufe: [], geraete: [], mikrofone: [], connectFehler: null, connectHalten: null, endeNach: 30 });
  export class Device extends Sender {
    constructor(token) {
      super(); this.token = token; this.state = "registered"; this.aktiv = null; this.edge = "frankfurt";
      this.audio = { addProcessor: async () => {}, isOutputSelectionSupported: false, setInputDevice: async (id) => { T.mikrofone.push(id); } };
      T.geraete.push(this);
    }
    async register() {} updateToken(t) { this.token = t; } destroy() { this.state = "destroyed"; }
    async connect(o) {
      if (this.aktiv) throw new Error("A Call is already active");
      if (T.connectHalten) await T.connectHalten;
      if (T.connectFehler) throw T.connectFehler;
      const c = new Sender(); const d = this;
      c.params = o.params; c.zu = false; c.getrennt = 0; c.stumm = null;
      c.mute = (b) => { c.stumm = b; }; c.sendDigits = () => {}; c.getRemoteStream = () => null;
      c.ende = () => { if (c.zu) return; c.zu = true; d.aktiv = null; c.emit("disconnect", c); };
      c.disconnect = () => { c.getrennt += 1; setTimeout(c.ende, T.endeNach); };
      d.aktiv = c; T.anrufe.push(c); return c;
    }
  }
`;
