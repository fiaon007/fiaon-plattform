// ═══════════════════════════════════════════════════════════════════════════
// /agent/wallet — Raum „Wallet" (23.08.2026, Plan §4/§11) · im neuen Office-Stil (E-567, 09.12.2026)
//
// Vier Reiter in EINEM Raum, alle Funktionen der bisherigen Seiten:
//   Guthaben      ← verdienst.tsx   (/agent/earnings, /agent/abrechnungen,
//                                     /agent/wunschgehalt GET+POST)
//   Auszahlung    ← auszahlung.tsx  (/agent/payouts, POST /agent/payouts/request)
//   Leistung      ← leistung.tsx    (/agent/leistung?from&to)
//   Partnerprogramm ← partner-programm.tsx (/agent/partner-program,
//                                     POST /agent/partner-suggestions)
// Provisionssatz aus GET /agent/provision-satz. Alle Beträge kommen fertig
// gerechnet vom Server (Integer-Cents). Wording: „Ausgezahlt wird, was
// angekommen ist" — Provision nur auf bankbestätigte Raten. Kein Stripe:
// Zahlungen laufen über den Bankeingang (GoCardless ist seit 19.09.2026 beendet, E-194).
//
// E-567 (Justin, 09.12.2026: „Mischung aus B und C … nichts mehr Blaues … jeder Knopf … 100 % … Scrollfehler"):
//   C — oben Kacheln mit EINER dünnen Zahl (Auszahlbar ist die eine dunkle Stelle der Seite).
//   B — darunter der Arbeitsplatz: links die Liste (Provisionen | Abrechnungen), rechts alle Angaben der Zeile.
//   Jede Rückmeldung steht an der Stelle, an der geklickt wurde, UND als Meldung im Bild (useMeldung).
//   Kein window.confirm: die Rückfrage vor der Auszahlung ist der Office-Dialog (Esc schließt, Fokus kehrt zurück).
// Route: /agent/wallet/:reiter?  (guthaben | auszahlung | leistung | partner)
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { AgentShell, api, fmtCents, fmtDT, fmtD, useAgentInfo } from "./shared";
import { useNeueSeite, Seite, Seitenkopf, Karte, Leer, Dialog, zeigeFehler, useMeldung, istHandy, ohneBewegung } from "./office-neu/bausteine";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE, RUNDGANG_WALLET_PLAN } from "./rundgaenge";
import "@/styles/office-rundgang.css";
import "@/styles/office-raum-wallet.css";

type Reiter = "guthaben" | "auszahlung" | "leistung" | "partner";
const REITER: { key: Reiter; label: string }[] = [
  { key: "guthaben", label: "Guthaben" },
  { key: "auszahlung", label: "Auszahlung" },
  { key: "leistung", label: "Leistung" },
  { key: "partner", label: "Partner" },
];
type Farbe = "rot" | "warn" | "gruen" | "blau" | "still";
/** Status als Wort + farbiger Punkt (Farbe nur als Punkt — „blau“ ist dort ein Graphit-Punkt). */
const STATUS_TEXT: Record<string, [string, Farbe]> = {
  pending_payment: ["Offen", "still"], claimed_paid: ["Zahlung angekündigt", "warn"], paid: ["Bezahlt", "gruen"],
  expired: ["Abgelaufen", "still"], refunded: ["Erstattet", "rot"], superseded: ["Ersetzt (Dublette)", "still"],
  bestaetigt: ["Bestätigt", "gruen"], in_auszahlung: ["In Auszahlung", "blau"], ausgezahlt: ["Ausgezahlt", "gruen"],
  vorgemerkt: ["Vorgemerkt", "warn"], storniert: ["Storniert", "rot"], angefordert: ["Angefordert", "warn"],
  requested: ["Angefordert", "warn"], abgelehnt: ["Abgelehnt", "rot"], potenziell: ["Potenziell", "still"],
};
const statusVon = (s: string): [string, Farbe] => STATUS_TEXT[s] ?? [s, "still"];
/** Was ein Status für dich heißt — ein Satz, ganz einfach. */
const STATUS_SATZ: Record<string, string> = {
  bestaetigt: "Die Rate ist auf dem FIAON-Konto angekommen. Der Betrag gehört zu deinem Guthaben – ab dem 15. geht er von selbst in die Auszahlung.",
  in_auszahlung: "Der Betrag ist angefordert und wird am Auszahlungstag überwiesen.",
  ausgezahlt: "Der Betrag ist an dich überwiesen.",
  vorgemerkt: "Der Betrag ist dir fest zugesagt. Er wird am genannten Tag frei und geht dann in den nächsten Lauf.",
  storniert: "Diese Buchung wurde zurückgenommen. Sie zählt nicht zu deinem Guthaben.",
};
const Status = ({ status }: { status: string }) => { const [t, f] = statusVon(status); return <span className="on-marke-chip"><i className={`on-punkt-farbe ${f}`} aria-hidden="true" />{t}</span>; };
const prozent = (bp: number) => (bp / 100).toLocaleString("de-DE");
/**
 * Fix-Runde 1: Wie viele Zeichen hat die längste Zahl einer Kachel-Reihe? Daraus rechnet die CSS die Schriftgröße
 * (office-raum-wallet.css: 100cqi / (--n × 0,58)) — alle Kacheln einer Reihe gleich groß, die längste Zahl passt immer
 * in eine Zeile. Gemessen höchstens 0,551 em je Zeichen (Inter 200, Ziffern gleich breit).
 */
const zeichen = (...werte: unknown[]) => Math.max(4, ...werte.map((w) => String(w ?? "").length));
const kachelReihe = (n: number, nHaupt?: number) => ({ ["--n" as any]: n, ...(nHaupt != null ? { ["--n-haupt" as any]: nHaupt } : {}) });
/** Ziel des Rundgang-Schritts „Was schon bestätigt ist — und was noch nicht.“ (rundgaenge.ts: ziel ".wa-block"). Es steht
 *  in JEDEM Reiter auf dem passenden Teil (Kacheln · Verfügbar · Leistungs-Kacheln · Partnerstatus) — der Schritt zeigt nie ins Leere. */
const WA_BLOCK = "wa-block";

// ── Beim Reiter-Wechsel kommt der Inhalt des Reiters neu herein. Damit dabei keine Zahl kurz auf „–“ springt, merkt sich
// die Seite ihre letzten Antworten für ein paar Sekunden — JE PERSON (Fix-Runde 1: wechselt jemand per „Ansicht als …“ die
// Person, stehen nie die Zahlen der vorigen Person da). Geladen wird trotzdem jedes Mal frisch.
const MERKER = new Map<string, { am: number; wert: unknown; wer: string }>();
/** Wessen Wallet gerade offen ist (E-Mail des angemeldeten Kontos) — setzt WalletInnen bei jedem Zeichnen. */
let personJetzt = "";
function gemerkt<T>(k: string): T | undefined {
  const m = MERKER.get(k);
  return m && personJetzt && m.wer === personJetzt && Date.now() - m.am < 8000 ? (m.wert as T) : undefined;
}
/** Merken unter der Person, für die geladen WURDE (beim Start der Anfrage festgehalten). */
function merken(k: string, wert: unknown, wer: string) { if (wer) MERKER.set(k, { am: Date.now(), wert, wer }); }

/** Fokus auf den gewählten Reiter (z. B. nach „Nochmal laden“, wenn der gedrückte Knopf verschwindet). */
function fokusAufReiter() { document.querySelector<HTMLElement>('.r-wallet-reiter [aria-selected="true"]')?.focus({ preventScroll: true }); }
/**
 * Nach einem Ladefehler: Klappt „Nochmal laden“, verschwindet der Knopf samt Fokus. Dann springt der Fokus auf den Bereich
 * (Standard: der gewählte Reiter) — nie ins Leere (body). Steht der Fokus woanders, bleibt er, wo er ist.
 */
function useFokusNachLaden(fehler: unknown, ziel: () => HTMLElement | null | undefined = () => null) {
  const war = useRef(false);
  const zielRef = useRef(ziel);
  zielRef.current = ziel;
  useEffect(() => {
    if (fehler) { war.current = true; return; }
    if (!war.current) return;
    war.current = false;
    window.requestAnimationFrame(() => {
      const a = document.activeElement;
      if (a && a !== document.body) return;
      const z = zielRef.current();
      if (z) z.focus({ preventScroll: true }); else fokusAufReiter();
    });
  }, [fehler]);
}

/** Ein Geldbetrag, der beim Erscheinen hochzählt (ohne Bewegung sofort). Gerechnet wird nichts — nur angezeigt. */
function Betrag({ c }: { c: number | null | undefined }) {
  const ziel = c == null || Number.isNaN(Number(c)) ? null : Number(c);
  const [w, setW] = useState<number | null>(() => (ziel == null || ohneBewegung() ? ziel : 0));
  const jetzt = useRef(w);
  jetzt.current = w;
  useEffect(() => {
    if (ziel == null) { setW(null); return; }
    if (ohneBewegung()) { setW(ziel); return; }
    const von = jetzt.current ?? 0; const t0 = performance.now(); let raf = 0;
    const schritt = (t: number) => { const p = Math.min(1, (t - t0) / 700); const e = 1 - Math.pow(1 - p, 3); setW(Math.round(von + (ziel - von) * e)); if (p < 1) raf = requestAnimationFrame(schritt); };
    raf = requestAnimationFrame(schritt);
    return () => cancelAnimationFrame(raf);
  }, [ziel]);
  return <>{w == null ? "–" : fmtCents(w)}</>;
}

/** Ein schmaler Balken (Anteil 0–100), der beim Erscheinen von links hereinläuft. */
function Balken({ anteil, label, hell }: { anteil: number; label?: string; hell?: boolean }) {
  return (
    <div className={`r-wallet-balken${hell ? " hell" : ""}`} role={label ? "img" : undefined} aria-label={label}>
      <i style={{ width: `${Math.max(0, Math.min(100, anteil))}%` }} />
    </div>
  );
}

/** Ein Ladefehler mit „Nochmal laden“ — nie ein leeres Bild, das wie „nichts da“ aussieht. */
function FehlerKarte({ text, nochmal, laedt }: { text: string; nochmal: () => void; laedt?: boolean }) {
  return (
    <div className="on-karte r-wallet-fehlerkarte" role="alert">
      <span className="r-wallet-fehlerkarte-zeichen" aria-hidden="true">!</span>
      <div>
        <b>Das ließ sich gerade nicht laden.</b>
        <p>{text}</p>
      </div>
      <NochmalKnopf laedt={laedt} nochmal={nochmal} klasse="on-knopf" />
    </div>
  );
}
// Fix-Runde 1: Die eigene Hülle „Schicht“ ist weg — der Dialog-Baustein hängt sich seit 25f16c2e selbst ins <body>.
// Der Inhalt jedes Wallet-Dialogs steht in .r-wallet-fenster; daran hängen Schrift, Fokusring (Graphit) und die 44-px-Tippfläche
// des Schließen-Knopfs am Handy (office-raum-wallet.css: .on-dialog:has(> .r-wallet-fenster)).

/** „Nochmal laden“ — bleibt während des Ladens stehen („Lädt …“), damit der Fokus nicht verloren geht. */
function NochmalKnopf({ laedt, nochmal, klasse = "on-text-knopf" }: { laedt?: boolean; nochmal: () => void; klasse?: string }) {
  return <button type="button" className={klasse} aria-busy={laedt || undefined} onClick={() => { if (!laedt) nochmal(); }}>{laedt ? "Lädt …" : "Nochmal laden"}</button>;
}

function Skelett({ zeilen = 3 }: { zeilen?: number }) {
  return (
    <div className="r-wallet-skelett" aria-busy="true" aria-label="Wird geladen">
      {Array.from({ length: zeilen }, (_, i) => <div key={i} className="on-skelett" />)}
    </div>
  );
}

/** „Heute“ nach Berliner Zeit (Hausregel: formatToParts — nie die Uhr des Geräts, nie Number(format())). */
function berlinMitternacht(jetzt: Date): Date {
  const teile = (d: Date) => {
    const p = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(d);
    const w = (t: string) => Number(p.find((x) => x.type === t)?.value ?? 0);
    return { j: w("year"), m: w("month"), t: w("day"), h: w("hour"), mi: w("minute"), s: w("second") };
  };
  const versatz = (d: Date) => { const x = teile(d); return Date.UTC(x.j, x.m - 1, x.t, x.h, x.mi, x.s) - Math.floor(d.getTime() / 1000) * 1000; };
  const heute = teile(jetzt);
  const mitternachtUtc = Date.UTC(heute.j, heute.m - 1, heute.t, 0, 0, 0);
  const erst = new Date(mitternachtUtc - versatz(jetzt));
  return new Date(mitternachtUtc - versatz(erst));   // zweiter Blick: der Versatz genau um Mitternacht (Sommer-/Winterzeit)
}

export default function AgentWalletPage() { return <AgentShell><WalletInnen /></AgentShell>; }

function WalletInnen() {
  useNeueSeite("Wallet");
  const { agent } = useAgentInfo();
  personJetzt = agent?.email ?? "";
  const [location, navigate] = useLocation();
  const ausUrl = (): Reiter => { const s = location.replace(/^\/agent\/wallet\/?/, "").split(/[/?#]/)[0]; return (REITER.some((r) => r.key === s) ? s : "guthaben") as Reiter; };
  const [reiter, setReiter] = useState<Reiter>(ausUrl);
  useEffect(() => { setReiter(ausUrl()); }, [location]); // eslint-disable-line react-hooks/exhaustive-deps
  const kopfRef = useRef<HTMLDivElement>(null);
  const [erklaer, setErklaer] = useState(false);
  /** Ein Ziel im neuen Reiter (z. B. die Plan-Karte): Dorthin scrollt der Reiter selbst, sobald es dasteht. */
  const [sprung, setSprung] = useState<string | null>(null);
  const zumKopf = useCallback((r: Reiter) => {
    // Ein Sprung-Knopf weiter unten (z. B. „Zur Auszahlung“): der neue Reiter beginnt oben — nie mitten auf der Seite.
    // Es zählt die Reiter-Leiste selbst: Steht sie im Bild, bleibt sie genau dort (vorher rollte die Seite bis zum Titel zurück).
    const k = kopfRef.current?.querySelector<HTMLElement>(".r-wallet-reiter");
    if (k && k.getBoundingClientRect().top < 0) k.scrollIntoView({ block: "start", behavior: ohneBewegung() ? "auto" : "smooth" });
    window.requestAnimationFrame(() => document.getElementById(`r-wallet-reiter-${r}`)?.focus({ preventScroll: true }));
  }, []);
  /** Der neue Reiter lädt kurz und ist dann erst niedrig: Ohne Mindesthöhe rutschte die ganze Seite unter dem Finger nach unten. */
  const [mindest, setMindest] = useState<number | undefined>(undefined);
  const wechseln = (r: Reiter, ziel?: string) => {
    const oben = document.getElementById("r-wallet-inhalt")?.getBoundingClientRect().top;
    if (r !== reiter && oben != null) setMindest(Math.round(window.innerHeight - Math.max(0, oben)));
    setReiter(r);
    setSprung(ziel ?? null);
    if (location.startsWith("/agent/wallet")) navigate(`/agent/wallet/${r}`, { replace: true });
    // Fix-Runde 1: „Zum Auszahlungsplan ›“ landet AN der Plan-Karte (vorher nur oben im Reiter, die Karte außer Sicht).
    if (ziel) return;
    zumKopf(r);
  };
  const sprungFertig = useCallback(() => setSprung(null), []);
  const sprungFehlt = useCallback(() => zumKopf("auszahlung"), [zumKopf]);
  const tastenReiter = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const i = REITER.findIndex((r) => r.key === reiter);
    const n = REITER[(i + (e.key === "ArrowRight" ? 1 : REITER.length - 1)) % REITER.length];
    wechseln(n.key);
    document.getElementById(`r-wallet-reiter-${n.key}`)?.focus({ preventScroll: true });
  };

  const [satz, setSatz] = useState<number | null>(() => gemerkt<number>("satz") ?? null);
  const [earnings, setEarnings] = useState<any>(() => gemerkt("earnings") ?? null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [laedtKopf, setLaedtKopf] = useState(false);
  const laden = useCallback(() => {
    const wer = personJetzt;
    setLaedtKopf(true);
    api("/agent/provision-satz").then((r) => { if (r.ok && r.json?.satz != null) { setSatz(Number(r.json.satz)); merken("satz", Number(r.json.satz), wer); } }).catch(() => {});
    api("/agent/earnings").then((r) => { if (r.ok) { setEarnings(r.json); merken("earnings", r.json, wer); setFehler(null); } else setFehler(r.json?.error || "Deine Zahlen kamen nicht vom Server."); })
      .catch(() => setFehler("Keine Verbindung zum Server.")).finally(() => setLaedtKopf(false));
  }, []);
  useEffect(laden, [laden]);
  useFokusNachLaden(fehler);
  // E-567: Der EIGENE Satz zuerst (earnings.rateBp — eigener Satz, sonst der Standard), dann der Standard für alle.
  // VORHER stand zuerst der Standard da (falsch für jeden mit eigenem Satz) und vor dem Laden fest „25 %“.
  const satzText = earnings?.rateBp != null ? `${prozent(Number(earnings.rateBp))} %` : satz != null ? `${Math.round(satz * 100)} %` : null;
  // E-484, Endprüfung: Der Rundgang-Schritt zur Plan-Karte erreicht nur, wer die Karte wirklich hat — der Reiter
  // „Auszahlung“ meldet sie, sobald sie auf dem Bildschirm steht (danach bleibt der Schritt für diesen Besuch).
  const [planKarte, setPlanKarte] = useState(false);
  const planKarteDa = useCallback(() => setPlanKarte(true), []);
  const rundgangSchritte = useMemo(
    () => (planKarte ? [...RUNDGAENGE.wallet.schritte, RUNDGANG_WALLET_PLAN] : RUNDGAENGE.wallet.schritte),
    [planKarte],
  );

  return (
    <Seite className="r-wallet wa">
      <div ref={kopfRef} className="r-wallet-kopf">
        <Seitenkopf
          auge={satzText ? `Wallet · Basissatz ${satzText} je bankbestätigter Rate` : "Wallet"}
          titel="Ausgezahlt wird, was angekommen ist."
          unter="Am 15. geht dein bestätigtes Guthaben von selbst raus."
          tun={(
            <button type="button" className="on-leise-knopf r-wallet-erklaer-knopf" aria-expanded={erklaer} aria-controls="r-wallet-erklaer" onClick={() => setErklaer((v) => !v)}>
              So verdienst du <i aria-hidden="true">›</i>
            </button>
          )}
        />
        {erklaer && (
          <p id="r-wallet-erklaer" className="r-wallet-erklaer">
            Deine Vergütung entsteht mit jeder Rate, die auf dem FIAON-Konto bestätigt ist: {satzText ?? "dein Satz"} je Paket-Rate (dein Basissatz – ein höherer Partnerstatus legt etwas drauf), 10 € je
            Auskunftszahlung im Onboarding, 50 % je reaktivierter Rate aus dem Altbestand. Offene Beträge stehen als „potenziell“ daneben.
            Ausgezahlt wird ab dem 15. jeden Monats, ohne Obergrenze.
          </p>
        )}
        <div className="on-reiter r-wallet-reiter" role="tablist" aria-label="Bereiche im Wallet" onKeyDown={tastenReiter}>
          {REITER.map((r) => (
            <button key={r.key} id={`r-wallet-reiter-${r.key}`} type="button" role="tab" aria-selected={reiter === r.key} aria-controls="r-wallet-inhalt"
                    tabIndex={reiter === r.key ? 0 : -1} className={reiter === r.key ? "an" : ""} onClick={() => wechseln(r.key)}>{r.label}</button>
          ))}
        </div>
      </div>

      {/* Fix-Runde 1: Die Zeile steht bei JEDEM Ladefehler direkt unter den Reitern (vorher nur, wenn alte Zahlen da waren —
          am Handy stand „Nochmal laden“ sonst zwei Bildschirme tiefer, bei „Abrechnungen“ gar nicht im Bild). */}
      {fehler && (
        <p className="on-hinweis r-wallet-zeile-hinweis" role="alert">
          <i className="on-punkt-farbe rot" aria-hidden="true" />
          <span>{fehler} {earnings ? "Die Zahlen unten sind vom letzten Laden." : "Deine Zahlen fehlen deshalb gerade."}</span>
          <NochmalKnopf laedt={laedtKopf} nochmal={laden} />
        </p>
      )}

      <div id="r-wallet-inhalt" role="tabpanel" aria-labelledby={`r-wallet-reiter-${reiter}`} className="r-wallet-inhalt" key={reiter} style={mindest ? { minHeight: mindest } : undefined}>
        {reiter === "guthaben" && <Guthaben earnings={earnings} fehler={fehler} laedt={laedtKopf} nochmal={laden} onWechsel={wechseln} />}
        {reiter === "auszahlung" && <Auszahlung onPlanKarte={planKarteDa} onGeaendert={laden} ziel={sprung} onZielFertig={sprungFertig} onZielFehlt={sprungFehlt} />}
        {reiter === "leistung" && <Leistung />}
        {reiter === "partner" && <Partner />}
      </div>
      {/* 24.08.2026: Rundgang je Raum (E-063). */}
      <Rundgang raum="wallet" titel={RUNDGAENGE.wallet.titel} schritte={rundgangSchritte} />
    </Seite>
  );
}

// ── Reiter 1: Guthaben & Provisionen ───────────────────────────────────────
interface KarteStand { vorgemerkt: number; bestaetigt: number; anzahl: number }
type Liste = "provisionen" | "abrechnungen";

function provisionName(k: any): string {
  const bonus = k.kind === "feedback_bonus";
  const gehalt = k.kind === "gehalt";
  return gehalt ? (k.note || "Gehalt") : bonus ? "Feedback-Dankeschön" : k.company_name || [k.first_name, k.last_name].filter(Boolean).join(" ") || k.contact_name || k.payment_reference || k.ref;
}
function provisionKlein(k: any): string {
  const bonus = k.kind === "feedback_bonus";
  const gehalt = k.kind === "gehalt";
  return gehalt ? `Gehalt · ${k.status === "vorgemerkt" && k.auszahlbar_ab ? `auszahlbar ab ${fmtD(k.auszahlbar_ab)}` : `gebucht ${fmtDT(k.created_at)}`}`
    : bonus ? `Einmalige Gutschrift · ${fmtDT(k.created_at)}`
    : `${k.kind === "override" ? "Team-Beteiligung · " : ""}${(k.pack_name || "—").replace(/\n/g, " ")} · ${fmtCents(k.base_amount_cents)} Rate · ${prozent(k.rate_bp)} % · ${fmtDT(k.created_at)}`;
}
const ABR_ZUSTAND: Record<string, [string, Farbe]> = { erzeugt: ["Erstellt", "still"], gesendet: ["Per Mail geschickt", "blau"], ausgezahlt: ["Ausgezahlt", "gruen"] };
const zeitraum = (a: any) => `${a.zeitraumVon ? fmtD(a.zeitraumVon) : "—"} – ${a.zeitraumBis ? fmtD(a.zeitraumBis) : "—"}`;

function Guthaben({ earnings, fehler, laedt, nochmal, onWechsel }: { earnings: any; fehler: string | null; laedt?: boolean; nochmal: () => void; onWechsel: (r: Reiter, ziel?: string) => void }) {
  const [abrechnungen, setAbrechnungen] = useState<any[] | null>(() => gemerkt<any[]>("abrechnungen") ?? null);
  const [abrFehler, setAbrFehler] = useState<string | null>(null);
  const [laedtAbr, setLaedtAbr] = useState(false);
  const ladenAbr = useCallback(() => {
    const wer = personJetzt;
    setLaedtAbr(true);
    api("/agent/abrechnungen").then((r) => {
      if (r.ok) { const l = r.json.abrechnungen || []; setAbrechnungen(l); merken("abrechnungen", l, wer); setAbrFehler(null); }
      else { setAbrechnungen((a) => a ?? []); setAbrFehler(r.json?.error || "Deine Abrechnungen konnten nicht geladen werden."); }
    }).catch(() => { setAbrechnungen((a) => a ?? []); setAbrFehler("Keine Verbindung zum Server."); }).finally(() => setLaedtAbr(false));
  }, []);
  useEffect(ladenAbr, [ladenAbr]);
  // Nach „Nochmal laden“ in der Abrechnungs-Liste: Fokus auf die gewählte Zeile (sonst auf den Reiter).
  useFokusNachLaden(abrFehler, () => document.querySelector<HTMLElement>('#r-wallet-inhalt [role="listbox"] [aria-selected="true"]'));
  // ── Konto & Karte: was vorgemerkt liegt (24.08.2026) ─────────────────────
  // Justin: „wenn ja, dann muss es überall kommuniziert werden, alles
  // angepasst." Wer 10 € verdient hat, muss sie sehen — sonst glaubt er, es
  // gäbe sie nicht, und drückt den Knopf beim nächsten Kunden nicht mehr.
  // Bewusst als EIGENE Zeile und nicht in „Potenziell" eingerechnet: Das sind
  // zwei verschiedene Versprechen. „Potenziell" hängt an einer Rate, die der
  // Kunde noch zahlen muss; das hier hängt an einer Bestätigung, die der
  // Partner noch schickt.
  const [karte, setKarte] = useState<KarteStand | null>(() => gemerkt<KarteStand>("karte") ?? null);
  const [karteFehler, setKarteFehler] = useState(false);
  const [laedtKarte, setLaedtKarte] = useState(false);
  const ladenKarte = useCallback(() => {
    const wer = personJetzt;
    setLaedtKarte(true);
    api("/agent/karte/verdienst").then((r) => { if (r.ok) { setKarte(r.json.stand); merken("karte", r.json.stand, wer); setKarteFehler(false); } else setKarteFehler(true); })
      .catch(() => setKarteFehler(true)).finally(() => setLaedtKarte(false));
  }, []);
  useEffect(ladenKarte, [ladenKarte]);
  useFokusNachLaden(karteFehler);
  const e = earnings;

  // ── Der Arbeitsplatz (B): links die Liste, rechts alle Angaben der gewählten Zeile ──
  const [liste, setListe] = useState<Liste>("provisionen");
  const [wahl, setWahl] = useState<Record<Liste, string | null>>({ provisionen: null, abrechnungen: null });
  const [mobilAkte, setMobilAkte] = useState(false);
  const platzRef = useRef<HTMLDivElement>(null);
  const zurueckRef = useRef<HTMLButtonElement>(null);
  const eintraege: any[] = Array.isArray(e?.entries) ? e.entries : [];
  const abr: any[] = abrechnungen ?? [];
  const zeilen = liste === "provisionen" ? eintraege : abr;
  const aktuell = zeilen.find((z) => String(z.id) === wahl[liste]) ?? zeilen[0] ?? null;
  // Ist die gewählte Zeile nach dem Neuladen weg, übernimmt die Zeile an derselben Stelle — nie ein Sprung ins Leere.
  const vorige = useRef<Record<Liste, string[]>>({ provisionen: [], abrechnungen: [] });
  useEffect(() => {
    const ids = zeilen.map((z) => String(z.id));
    const gew = wahl[liste];
    if (gew && !ids.includes(gew)) {
      const alt = vorige.current[liste].indexOf(gew);
      const n = ids[Math.max(0, Math.min(alt, ids.length - 1))] ?? null;
      setWahl((w) => ({ ...w, [liste]: n }));
    }
    vorige.current[liste] = ids;
  }, [zeilen, liste]); // eslint-disable-line react-hooks/exhaustive-deps
  const umschalten = (l: Liste) => { setListe(l); setMobilAkte(false); };
  const waehlen = (id: string) => {
    setWahl((w) => ({ ...w, [liste]: id }));
    // Handy: Die Liste geht zu, die Akte auf — der Fokus geht auf „Zurück zur Liste“ (vorher fiel er ins Leere, Fix-Runde 1).
    if (istHandy()) {
      setMobilAkte(true);
      window.requestAnimationFrame(() => { platzRef.current?.scrollIntoView({ block: "start", behavior: "auto" }); zurueckRef.current?.focus({ preventScroll: true }); });
    }
  };
  const zurueck = () => {
    setMobilAkte(false);
    const id = aktuell ? `r-wallet-z-${liste}-${aktuell.id}` : null;
    window.requestAnimationFrame(() => { const z = id ? document.getElementById(id) : null; z?.scrollIntoView({ block: "center", behavior: "auto" }); z?.focus({ preventScroll: true }); });
  };
  const tasten = (ev: React.KeyboardEvent) => {
    if (ev.key !== "ArrowDown" && ev.key !== "ArrowUp") return;
    ev.preventDefault();
    const i = zeilen.findIndex((z) => z === aktuell);
    const n = zeilen[Math.max(0, Math.min(zeilen.length - 1, i + (ev.key === "ArrowDown" ? 1 : -1)))];
    if (n) { setWahl((w) => ({ ...w, [liste]: String(n.id) })); document.getElementById(`r-wallet-z-${liste}-${n.id}`)?.focus(); }
  };
  // 24.08.2026: VORHER stand über der Liste die Länge der gelieferten Liste als „N Buchungen". Die Abfrage im Server hat
  // LIMIT 50 — bei einem echten Konto standen 276 Buchungen dahinter, die Überschrift sagte 50. NACHHER nennt sie beides.
  const zaehler = e ? (e.entriesGesamt != null && Number(e.entriesGesamt) > eintraege.length
    ? `${eintraege.length} von ${e.entriesGesamt} Buchungen · die jüngsten zuerst`
    : `${eintraege.length} ${eintraege.length === 1 ? "Buchung" : "Buchungen"}`) + (e.overrideCents > 0 ? ` · davon Team-Beteiligung ${fmtCents(e.overrideCents)}` : "") : "";
  const zeigeKarte = !!karte && (karte.vorgemerkt > 0 || karte.bestaetigt > 0);
  const zeigeZiel = Number(e?.monthlyGoalCents) > 0;

  return (
    <>
      {/* C — die Kacheln. Die alte Kopf-Box „Guthaben · auszahlbar“ und die Kachel „Bestätigt“ zeigten dieselbe Zahl:
          jetzt EINE Kachel. Antippen von „Auszahlbar“ und „In Auszahlung“ öffnet den Reiter Auszahlung. */}
      <div className={`r-wallet-kacheln ${WA_BLOCK}`} data-fiaon="wallet-stand"
           style={e ? kachelReihe(zeichen(fmtCents(e.potentialCents), fmtCents(e.inPayoutCents), fmtCents(e.paidOutCents)), zeichen(fmtCents(e.confirmedCents))) : undefined}>
        <button type="button" className="on-kennzahl blau r-wallet-haupt" style={{ ["--i" as any]: 0 }} onClick={() => onWechsel("auszahlung")}
                aria-label={`Auszahlbar: ${e ? fmtCents(e.confirmedCents) : "wird geladen"} – zur Auszahlung`}>
          <span>Auszahlbar</span>
          <b>{e ? <Betrag c={e.confirmedCents} /> : "–"}</b>
          <small>{e ? `${fmtCents(e.monthCents)} diesen Monat · ${fmtCents(e.paidOutCents)} bisher ausgezahlt` : fehler ? "Die Zahlen fehlen gerade." : "Lädt …"}</small>
          <em className="r-wallet-haupt-tun">Zur Auszahlung <i aria-hidden="true">›</i></em>
        </button>
        <div className="on-kennzahl" style={{ ["--i" as any]: 1 }}>
          <span>Potenziell</span>
          <b>{e ? <Betrag c={e.potentialCents} /> : "–"}</b>
          <small>{e ? `${e.potentialCount} offen · noch nicht bankbestätigt` : " "}</small>
        </div>
        <button type="button" className="on-kennzahl r-wallet-kachel-knopf" style={{ ["--i" as any]: 2 }} onClick={() => onWechsel("auszahlung")}
                aria-label={`In Auszahlung: ${e ? fmtCents(e.inPayoutCents) : "wird geladen"} – zur Auszahlung`}>
          <span>In Auszahlung</span>
          <b>{e ? <Betrag c={e.inPayoutCents} /> : "–"}</b>
          <small>{!e ? "Zur Auszahlung" : Number(e.inPayoutCents) > 0 ? "Anforderung läuft" : "Gerade nichts angefordert"} <i aria-hidden="true">›</i></small>
        </button>
        <div className="on-kennzahl" style={{ ["--i" as any]: 3 }}>
          <span>Ausgezahlt</span>
          <b>{e ? <Betrag c={e.paidOutCents} /> : "–"}</b>
          <small>seit Beginn</small>
        </div>
      </div>

      {zeigeZiel && e && (
        <Karte className="r-wallet-ziel" i={4}>
          <div className="r-wallet-ziel-innen">
            <div className="r-wallet-ziel-text">
              <h2>Monatsziel</h2>
              <p>{fmtCents(e.monthCents)} von {fmtCents(e.monthlyGoalCents)} geschafft</p>
            </div>
            <Balken anteil={Math.min(100, Math.round((e.monthCents / e.monthlyGoalCents) * 100))} label={`${fmtCents(e.monthCents)} von ${fmtCents(e.monthlyGoalCents)}`} />
            <span className="r-wallet-karte-zahl">{Math.min(100, Math.round((e.monthCents / e.monthlyGoalCents) * 100))} %</span>
          </div>
        </Karte>
      )}
      {zeigeKarte && karte && (
        <Karte titel="Konto & Karte" hinweis={`${karte.anzahl} ${karte.anzahl === 1 ? "Kunde" : "Kunden"} · 10 € je bestätigter Eröffnung`} i={5} className="r-wallet-kk">
          <div className="r-wallet-kk-innen">
            <div className="r-wallet-paar">
              <div><span>Vorgemerkt</span><b>{fmtCents(karte.vorgemerkt)}</b><small>wartet auf die Bestätigung des Partners</small></div>
              <div><span><i className="on-punkt-farbe gruen" aria-hidden="true" />Bestätigt</span><b>{fmtCents(karte.bestaetigt)}</b><small>zählt zu deinem Guthaben</small></div>
            </div>
            <p className="r-wallet-leise">
              Der Partner meldet eine Eröffnung erst nach einigen Wochen endgültig und kann sie auch wieder
              streichen — deshalb steht sie bis dahin als vorgemerkt und nicht als Guthaben. Ruf deine Kunden
              ein paar Tage nach dem Versand an: Wer beim Video-Ident hängen bleibt, bricht ab und sagt es niemandem.
            </p>
          </div>
        </Karte>
      )}
      {karteFehler && (
        <p className="on-hinweis r-wallet-zeile-hinweis" role="status" style={{ ["--i" as any]: 5 }}>
          <i className="on-punkt-farbe warn" aria-hidden="true" />
          <span>Konto &amp; Karte: Der Stand ist gerade nicht abrufbar.</span>
          <NochmalKnopf laedt={laedtKarte} nochmal={ladenKarte} />
        </p>
      )}

      {/* E-484: Teilbeträge eines Auszahlungsplans sind kein Verdienst je Rate — der Server lässt sie aus Kacheln und Liste
          heraus (sonst verdrängten bis zu hundert kleine Zeilen die echten Provisionen) und nennt nur ihre Zahl. */}
      {e && Number(e.planTeile) > 0 && (
        <p className="on-hinweis r-wallet-zeile-hinweis" style={{ ["--i" as any]: 5.5 }}>
          <i className="on-punkt-farbe blau" aria-hidden="true" />
          <span>
            {Number(e.planTeile) === 1 ? "Der Teilbetrag deines Auszahlungsplans zählt" : `Die ${e.planTeile} Teilbeträge deines Auszahlungsplans zählen`} hier nicht mit — weder in den Kacheln noch in der Liste.
            Ihr Stand steht gesammelt unter „Auszahlung“.
          </span>
          {/* Fix-Runde 1: springt direkt AN die Plan-Karte (Ziel data-fiaon="wallet-plan"), nicht nur in den Reiter. */}
          <button type="button" className="on-text-knopf" onClick={() => onWechsel("auszahlung", "wallet-plan")}>Zum Auszahlungsplan <span aria-hidden="true">›</span></button>
        </p>
      )}

      <div ref={platzRef} className={`on-arbeitsplatz r-wallet-platz${zeilen.length === 0 ? " leer" : ""}${mobilAkte ? " akte-offen" : ""}`} data-fiaon="wallet-liste">
        <section className="on-arbeitsplatz-liste r-wallet-liste" aria-label="Deine Buchungen">
          <header className="r-wallet-liste-kopf">
            <div className="on-segment gross r-wallet-umschalter" role="group" aria-label="Was die Liste zeigt">
              <button type="button" aria-pressed={liste === "provisionen"} onClick={() => umschalten("provisionen")}>
                Provisionen{e ? <em>{Number(e.entriesGesamt ?? eintraege.length)}</em> : null}
              </button>
              <button type="button" aria-pressed={liste === "abrechnungen"} onClick={() => umschalten("abrechnungen")}>
                {/* Ohne Zähler, solange das Laden fehlschlug — sonst stünde dort „0“, obwohl es nur nicht geladen ist. */}
                Abrechnungen{abrechnungen && !abrFehler ? <em>{abr.length}</em> : null}
              </button>
            </div>
            <p className="r-wallet-liste-satz">
              {liste === "provisionen"
                ? (zaehler || "Jede Rate, die auf dem Konto angekommen ist.")
                : "Zu jeder Auszahlung gehört eine Provisionsabrechnung – dein Buchungsbeleg für den Steuerberater."}
            </p>
          </header>

          {liste === "provisionen" && (
            !e ? (fehler ? <FehlerKarte text={fehler} nochmal={nochmal} laedt={laedt} /> : <Skelett zeilen={4} />)
            : eintraege.length === 0 ? <Leer titel="Noch keine Provision" text="Hier erscheint jede Rate, sobald sie auf dem Konto angekommen ist." />
            : (
              <div className="on-liste r-wallet-zeilen" role="listbox" aria-label="Provisionen" onKeyDown={tasten}>
                {eintraege.map((k: any, i: number) => {
                  const an = k === aktuell;
                  const [st, farbe] = statusVon(k.status);
                  return (
                    <button key={k.id} id={`r-wallet-z-provisionen-${k.id}`} type="button" role="option" aria-selected={an} tabIndex={an ? 0 : -1}
                            className={`on-zeile r-wallet-zeile${an ? " an" : ""}`} style={{ ["--i" as any]: Math.min(i, 14) }} onClick={() => waehlen(String(k.id))}>
                      <i className={`on-punkt-farbe ${farbe}`} aria-hidden="true" />
                      <span className="on-zeile-text"><b>{provisionName(k)}</b><small>{provisionKlein(k)}</small></span>
                      <span className="r-wallet-zeile-geld"><b>{fmtCents(k.amount_cents)}</b><small>{st}</small></span>
                    </button>
                  );
                })}
              </div>
            )
          )}

          {liste === "abrechnungen" && (
            abrechnungen === null ? <Skelett zeilen={3} />
            : abrFehler && abr.length === 0 ? <FehlerKarte text={abrFehler} nochmal={ladenAbr} laedt={laedtAbr} />
            : abr.length === 0 ? <Leer titel="Noch keine Abrechnung" text="Sie entsteht, sobald deine erste Auszahlung freigegeben ist." />
            : (
              <div className="on-liste r-wallet-zeilen" role="listbox" aria-label="Abrechnungen" onKeyDown={tasten}>
                {abr.map((a: any, i: number) => {
                  const an = a === aktuell;
                  const [, farbe] = ABR_ZUSTAND[a.zustand] ?? ["", "still" as Farbe];
                  return (
                    <button key={a.id} id={`r-wallet-z-abrechnungen-${a.id}`} type="button" role="option" aria-selected={an} tabIndex={an ? 0 : -1}
                            className={`on-zeile r-wallet-zeile${an ? " an" : ""}`} style={{ ["--i" as any]: Math.min(i, 14) }} onClick={() => waehlen(String(a.id))}>
                      <i className={`on-punkt-farbe ${farbe}`} aria-hidden="true" />
                      <span className="on-zeile-text"><b>{a.nummer}</b><small>{zeitraum(a)} · {a.positionen} {Number(a.positionen) === 1 ? "Position" : "Positionen"}</small></span>
                      <span className="r-wallet-zeile-geld"><b>{fmtCents(a.betragCents)}</b><small>{a.hatPdf ? "PDF" : "PDF folgt"}</small></span>
                    </button>
                  );
                })}
              </div>
            )
          )}
          {liste === "abrechnungen" && abrFehler && abr.length > 0 && (
            <p className="r-wallet-liste-fuss" role="alert"><span className="on-fehlertext">{abrFehler}</span> <NochmalKnopf laedt={laedtAbr} nochmal={ladenAbr} /></p>
          )}
        </section>

        <section className="on-arbeitsplatz-akte r-wallet-akte" aria-live="polite" aria-label="Einzelheiten der gewählten Zeile">
          {mobilAkte && (
            <button ref={zurueckRef} type="button" className="r-wallet-zurueck" onClick={zurueck}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
              Zurück zur Liste
            </button>
          )}
          {aktuell
            ? (liste === "provisionen"
              ? <ProvisionAkte key={`p-${aktuell.id}`} k={aktuell} onWechsel={onWechsel} />
              : <AbrechnungAkte key={`a-${aktuell.id}`} a={aktuell} />)
            : <Legende liste={liste} />}
        </section>
      </div>
    </>
  );
}

/** Rechts, solange links noch keine Zeile steht: was hier erscheinen wird und was die Punkte bedeuten. */
function Legende({ liste }: { liste: Liste }) {
  return (
    <div className="r-wallet-akte-innen on-akte-ein">
      <span className="r-wallet-akte-auge">So liest du die Liste</span>
      <h2 className="r-wallet-akte-titel">{liste === "provisionen" ? "Jede Rate, ein Betrag." : "Jede Auszahlung, ein Beleg."}</h2>
      <p className="r-wallet-akte-satz">
        {liste === "provisionen"
          ? "Sobald eine Rate auf dem FIAON-Konto ankommt, steht sie links – mit Kunde, Paket und deinem Betrag. Tipp eine Zeile an, dann stehen hier alle Angaben."
          : "Zu jeder Auszahlung entsteht eine Provisionsabrechnung. Tipp sie an, dann öffnest du hier das PDF für deinen Steuerberater."}
      </p>
      {liste === "provisionen" && (
        <ul className="r-wallet-legende-liste">
          <li><i className="on-punkt-farbe gruen" aria-hidden="true" /><span><b>Bestätigt oder ausgezahlt</b> – angekommen; zählt zu deinem Guthaben oder ist schon überwiesen</span></li>
          <li><i className="on-punkt-farbe blau" aria-hidden="true" /><span><b>In Auszahlung</b> – angefordert, wird am Auszahlungstag überwiesen</span></li>
          <li><i className="on-punkt-farbe warn" aria-hidden="true" /><span><b>Vorgemerkt</b> – fest zugesagt, wird am genannten Tag frei</span></li>
          <li><i className="on-punkt-farbe rot" aria-hidden="true" /><span><b>Storniert</b> – zurückgenommen, zählt nicht</span></li>
        </ul>
      )}
    </div>
  );
}

/** Rechts in der Akte: alle Angaben einer Provision — und der Weg zur Auszahlung. */
function ProvisionAkte({ k, onWechsel }: { k: any; onWechsel: (r: Reiter) => void }) {
  const bonus = k.kind === "feedback_bonus";
  const gehalt = k.kind === "gehalt";
  const art = gehalt ? "Gehalt" : bonus ? "Feedback-Bonus" : k.kind === "override" ? "Team-Beteiligung" : "Provision je Rate";
  const fakten: [string, ReactNode][] = [];
  if (!gehalt && !bonus) {
    fakten.push(["Paket", (k.pack_name || "—").replace(/\n/g, " ")]);
    fakten.push(["Rate", fmtCents(k.base_amount_cents)]);
    fakten.push(["Dein Satz", `${prozent(k.rate_bp)} %`]);
  }
  fakten.push(["Gebucht am", fmtDT(k.created_at)]);
  if (k.auszahlbar_ab) fakten.push(["Auszahlbar ab", fmtD(k.auszahlbar_ab)]);
  if (k.note && !gehalt) fakten.push(["Notiz", k.note]);
  if (k.payment_reference) fakten.push(["Zahlungsreferenz", k.payment_reference]);
  return (
    <div className="r-wallet-akte-innen on-akte-ein">
      <span className="r-wallet-akte-auge">{art}</span>
      <h2 className="r-wallet-akte-titel">{provisionName(k)}</h2>
      <div className="r-wallet-akte-betrag">{fmtCents(k.amount_cents)}</div>
      <div className="r-wallet-akte-chips"><Status status={k.status} /></div>
      {STATUS_SATZ[k.status] && <p className="r-wallet-akte-satz">{STATUS_SATZ[k.status]}</p>}
      <dl className="r-wallet-fakten">
        {fakten.map(([t, w]) => <div key={t}><dt>{t}</dt><dd>{w}</dd></div>)}
      </dl>
      <div className="r-wallet-knoepfe">
        <button type="button" className="on-knopf" onClick={() => onWechsel("auszahlung")}>Zur Auszahlung</button>
      </div>
    </div>
  );
}

/** Rechts in der Akte: eine Abrechnung mit Zeitraum von–bis und dem PDF (ohne PDF wirklich gesperrt). */
function AbrechnungAkte({ a }: { a: any }) {
  const [zustand, farbe] = ABR_ZUSTAND[a.zustand] ?? [String(a.zustand || "—"), "still" as Farbe];
  const fakten: [string, ReactNode][] = [
    ["Zeitraum", zeitraum(a)],
    ["Positionen", String(a.positionen ?? "—")],
  ];
  if (a.erzeugtAm) fakten.push(["Erstellt am", fmtD(a.erzeugtAm)]);
  if (a.auszahlungAm) fakten.push(["Ausgezahlt am", fmtD(a.auszahlungAm)]);
  if (a.ibanMaskiert) fakten.push(["Konto", <span className="r-wallet-iban">{a.ibanMaskiert}</span>]);
  return (
    <div className="r-wallet-akte-innen on-akte-ein">
      <span className="r-wallet-akte-auge">Abrechnung</span>
      <h2 className="r-wallet-akte-titel">{a.nummer}</h2>
      <div className="r-wallet-akte-betrag">{fmtCents(a.betragCents)}</div>
      <div className="r-wallet-akte-chips"><span className="on-marke-chip"><i className={`on-punkt-farbe ${farbe}`} aria-hidden="true" />{zustand}</span></div>
      <dl className="r-wallet-fakten">
        {fakten.map(([t, w]) => <div key={t}><dt>{t}</dt><dd>{w}</dd></div>)}
      </dl>
      <div className="r-wallet-knoepfe">
        {a.hatPdf
          ? <a href={`/api/fiaon/agent/documents/statement/${a.id}.pdf`} target="_blank" rel="noreferrer" className="on-knopf">PDF öffnen</a>
          : <button type="button" className="on-knopf" disabled aria-describedby={`r-wallet-pdf-${a.id}`}>PDF folgt</button>}
      </div>
      {!a.hatPdf && <p className="r-wallet-akte-satz" id={`r-wallet-pdf-${a.id}`}>Das PDF ist noch nicht abgelegt. Sobald es da ist, öffnest du es hier.</p>}
      {a.hatPdf && <p className="r-wallet-akte-satz">Das PDF öffnet sich in einem neuen Fenster – dein Buchungsbeleg für den Steuerberater.</p>}
    </div>
  );
}

// Wunschgehalt-Simulator (rechnet serverseitig, /agent/wunschgehalt)
// Seit 23.08. (Commit „Wallet ohne Wunschgehalt“) nicht mehr eingeblendet — bewusst stehen gelassen (Prüfstand E-567
// zählt seine Wege und Handler). Wird er wieder eingeblendet, steht er schon im neuen Stil.
function Wunschgehalt() {
  const [data, setData] = useState<any>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [annahmen, setAnnahmen] = useState(false);
  const laden = useCallback(async () => { const r = await api("/agent/wunschgehalt"); if (r.ok) { setData(r.json); if (r.json.desiredCents) setInput(String(Math.round(r.json.desiredCents / 100))); } }, []);
  useEffect(() => { laden(); }, [laden]);
  const speichern = async (cents: number) => { setBusy(true); const r = await api("/agent/wunschgehalt", { method: "POST", body: JSON.stringify({ amountCents: cents }) }); setBusy(false); if (r.ok) { setEditing(false); laden(); } };
  const absenden = (e: React.FormEvent) => { e.preventDefault(); const eur = Number(input.replace(",", ".")); if (isNaN(eur) || eur < 0) return; speichern(Math.round(eur * 100)); };
  if (!data) return null;
  const sim = data.sim; const hatZiel = data.desiredCents != null && data.desiredCents > 0;
  return (
    <Karte titel="Mein Wunschgehalt diesen Monat" rechts={hatZiel && !editing ? <button type="button" className="on-text-knopf" onClick={() => setEditing(true)}>Ändern</button> : undefined}>
      {(!hatZiel || editing) ? (
        <form onSubmit={absenden} className="r-wallet-formzeile">
          <input className="on-eingabe" type="number" min="0" step="50" inputMode="numeric" value={input} onChange={(e) => setInput(e.target.value)} placeholder="z. B. 3000 €" aria-label="Wunschgehalt in Euro" />
          <button type="submit" className="on-knopf" disabled={busy || !input}>{busy ? "…" : "Speichern"}</button>
          {editing && <button type="button" className="on-leise-knopf" onClick={() => setEditing(false)}>Abbrechen</button>}
        </form>
      ) : (
        <>
          <div className="r-wallet-zahlzeile"><span className="r-wallet-gross">{fmtCents(data.desiredCents)}</span><span className="r-wallet-leise">bisher {fmtCents(data.monthCents)}</span></div>
          <Balken anteil={Math.min(100, (data.monthCents / data.desiredCents) * 100)} />
          <div className="r-wallet-stapel">
            {sim?.achieved ? <p className="r-wallet-text">Ziel erreicht – stark. Alles Weitere ist Bonus.</p>
            : sim && !sim.reachable ? (
              <>
                <p className="r-wallet-text">Mit deinem aktuellen Schnitt ist {fmtCents(data.desiredCents)} in diesem Monat nicht erreichbar – setz dir ein Zwischenziel.</p>
                <p className="r-wallet-leise">Dafür wären rund {sim.perWorkday} Abschlüsse pro Werktag nötig. Die beste Tagesleistung im Team lag zuletzt bei {sim.ceilingPerWorkday}.</p>
                {sim.suggestedCents != null && <button type="button" className="on-leise-knopf" disabled={busy} onClick={() => speichern(sim.suggestedCents)}>Realistisches Zwischenziel übernehmen: {fmtCents(sim.suggestedCents)}</button>}
              </>
            ) : sim ? (
              <>
                <p className="r-wallet-text">Für {fmtCents(data.desiredCents)} brauchst du noch {sim.dealsNeeded} Abschlüsse – ca. {sim.perWorkday} pro verbleibendem Werktag ({sim.workdaysLeft} Werktage), heute noch ~{sim.todayTarget}.</p>
                {sim.segments?.length > 1 && <div className="r-wallet-chips">{sim.segments.map((s: any, i: number) => <span key={i} className="on-marke-chip">{s.deals}× zu {prozent(s.rateBp)} % ({s.label})</span>)}</div>}
              </>
            ) : <p className="r-wallet-leise">Noch keine Datenbasis für die Berechnung.</p>}
            {sim && !sim.achieved && (
              <div>
                <button type="button" className="on-text-knopf" onClick={() => setAnnahmen((v) => !v)} aria-expanded={annahmen}>Wie wird das gerechnet?</button>
                {annahmen && <p className="r-wallet-leise">Gerechnet wird mit einem Ø-Auftragswert von {fmtCents(sim.avgDealCents)} ({sim.avgSource}), deinem aktuellen Provisionssatz inklusive Partnerstatus-Zuschlag und den Meilenstein-Sprüngen, die während des Monats greifen.{sim.avgThin && " Du hast noch zu wenige eigene Abschlüsse für einen eigenen Schnitt – deshalb der Team-Wert."} Boni und Team-Beteiligungen zählen zu deinem Verdienst, aber nicht als Abschluss. Orientierung – keine Zusage.</p>}
              </div>
            )}
          </div>
        </>
      )}
    </Karte>
  );
}

// ── E-484 (06.11.2026): Der Auszahlungsplan — nur lesen ─────────────────────
// Hat die Geschäftsleitung für diese Person einen Auszahlungsplan angelegt,
// steht er hier als eigene Karte. Seine Teilbeträge stehen bewusst NICHT im
// Verlauf darunter (das wären bis zu hundert Zeilen), sondern gesammelt hier.
// Alle Zahlen und der Satz zum Ablauf kommen vom Server (GET /agent/payouts,
// Block `plaene`) — eine Quelle für Wallet und Sammelmail.
interface PlanImWallet {
  nummer: string; status: "aktiv" | "pausiert" | "fertig" | "beendet"; statusText: string;
  anspruchCents: number; teilCents: number; anzahlTeile: number;
  ausgefuehrt: { anzahl: number; cents: number }; unterwegs: { anzahl: number; cents: number }; offen: { anzahl: number; cents: number };
  ibanMasked: string | null; angelegtAm: string; letzteAusfuehrungAm: string | null;
  altposten: "verrechnet" | "zusaetzlich"; verrechnet: { anzahl: number; cents: number };
  /** Nachbesserung E-484: so viel des Anspruchs ging nach einem Rückruf doch außerhalb des Plans raus (Plan gekürzt). */
  vorabCents?: number;
  letzte: { nr: number; cents: number; stand: "ausgefuehrt" | "unterwegs"; am: string | null }[];
  hinweis: string;
}

function PlanKarte({ p, i }: { p: PlanImWallet; i?: number }) {
  const laeuft = p.status === "aktiv" || p.status === "pausiert";
  const vorab = Number(p.vorabCents) || 0;
  // Der Plan-Betrag: der Anspruch ohne das, was schon außerhalb des Plans überwiesen wurde.
  const planCents = p.anspruchCents - vorab;
  const anteil = planCents > 0 ? Math.min(100, Math.round((p.ausgefuehrt.cents / planCents) * 100)) : 0;
  return (
    <section className={`on-karte r-wallet-plan${laeuft ? "" : " still"}`} data-fiaon="wallet-plan" tabIndex={-1} aria-label={`Dein Auszahlungsplan ${p.nummer}`}
             style={i != null ? { ["--i" as any]: i } : undefined}>
      <div className="on-karte-kopf">
        <div>
          <h2>Dein Auszahlungsplan <span className="on-marke-chip"><i className={`on-punkt-farbe ${laeuft ? "gruen" : "still"}`} aria-hidden="true" />{p.nummer}</span></h2>
          <p>angelegt am {fmtD(p.angelegtAm)}{p.ibanMasked ? ` · auf ${p.ibanMasked}` : ""}</p>
        </div>
      </div>
      <p className="r-wallet-text">{p.statusText}</p>
      <div className="r-wallet-zahlzeile">
        <span className="r-wallet-gross">{fmtCents(p.ausgefuehrt.cents)}</span>
        <span className="r-wallet-leise">von {fmtCents(planCents)} überwiesen{p.letzteAusfuehrungAm ? ` · zuletzt ${fmtDT(p.letzteAusfuehrungAm)}` : ""}</span>
      </div>
      <Balken anteil={anteil} label={`${p.ausgefuehrt.anzahl} von ${p.anzahlTeile} Teilbeträgen überwiesen`} />
      <div className="r-wallet-drei">
        <div><b>{p.ausgefuehrt.anzahl}</b><small>überwiesen · {fmtCents(p.ausgefuehrt.cents)}</small></div>
        <div><b>{p.unterwegs.anzahl}</b><small>unterwegs · {fmtCents(p.unterwegs.cents)}</small></div>
        <div><b>{p.offen.anzahl}</b><small>noch offen · {fmtCents(p.offen.cents)}</small></div>
      </div>
      <p className="r-wallet-leise">
        {p.anzahlTeile} Teilbeträge à {fmtCents(p.teilCents)}.
        {vorab > 0 ? ` Vom zugesagten Betrag (${fmtCents(p.anspruchCents)}) wurden ${fmtCents(vorab)} schon außerhalb des Plans überwiesen — der Plan ist um diesen Betrag kürzer.` : ""}
        {p.altposten === "verrechnet" && p.verrechnet.anzahl > 0
          ? ` Beim Anlegen sind ${p.verrechnet.anzahl} offene Posten (${fmtCents(p.verrechnet.cents)}) im zugesagten Betrag verrechnet worden — sie werden nicht zusätzlich ausgezahlt.`
          : ""}
        {" "}Neue Provisionen laufen daneben ganz normal über dein Guthaben.
      </p>
      {p.letzte.length > 0 && (
        <div className="on-liste r-wallet-plan-liste">
          {p.letzte.map((t) => {
            const [st, farbe] = statusVon(t.stand === "ausgefuehrt" ? "ausgezahlt" : "in_auszahlung");
            return (
              <div key={t.nr} className="on-zeile">
                <i className={`on-punkt-farbe ${farbe}`} aria-hidden="true" />
                <span className="on-zeile-text"><b>Teilbetrag {t.nr}</b><small>{t.stand === "ausgefuehrt" ? `von der Buchhaltung als überwiesen gemeldet · ${fmtDT(t.am)}` : `unterwegs seit ${fmtDT(t.am)}`}</small></span>
                <span className="r-wallet-zeile-geld"><b>{fmtCents(t.cents)}</b><small>{st}</small></span>
              </div>
            );
          })}
        </div>
      )}
      <p className="r-wallet-leise">{p.hinweis}</p>
    </section>
  );
}

// ── Reiter 2: Auszahlung ───────────────────────────────────────────────────
// Der Knopf erzeugt NUR eine Anforderung – er löst nie eine Überweisung aus.
// Immer das volle Guthaben, nur mit Bankdaten und ab Mindestbetrag.
function Auszahlung({ onPlanKarte, onGeaendert, ziel, onZielFertig, onZielFehlt }: {
  onPlanKarte?: () => void; onGeaendert?: () => void;
  /** Sprungziel aus einem anderen Reiter (z. B. "wallet-plan" = data-fiaon der Plan-Karte). */
  ziel?: string | null; onZielFertig?: () => void; onZielFehlt?: () => void;
}) {
  const meldenOben = useMeldung();
  // Fehler stehen direkt unter dem Knopf (im Bild, mit Fokus). Als Meldung oben kommen sie nur, wenn du den Reiter schon
  // gewechselt hast — sonst stünde „Keine Verbindung“ noch oben, während es beim zweiten Versuch längst geklappt hat.
  const melden = (text: string, art?: "gut" | "fehler") => { if (art === "fehler" && ergebnisRef.current) return; meldenOben(text, art); };
  const [data, setData] = useState<any>(() => gemerkt("payouts") ?? null);
  const [meldung, setMeldung] = useState<{ art: "gut" | "schlecht"; text: string } | null>(null);
  const [ladeFehler, setLadeFehler] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [frage, setFrage] = useState(false);
  const laeuft = useRef(false);
  const knopfRef = useRef<HTMLButtonElement>(null);
  const ergebnisRef = useRef<HTMLDivElement>(null);
  /** Was nach der Antwort passieren soll, sobald React neu gezeichnet hat (Knopf wieder frei, Ergebniszeile da). */
  const nachAntwort = useRef<"gut" | "schlecht" | null>(null);
  const [laedtNeu, setLaedtNeu] = useState(false);
  const laden = useCallback(() => {
    const wer = personJetzt;
    setLaedtNeu(true);
    api("/agent/payouts").then((r) => { if (r.ok) { setData(r.json); merken("payouts", r.json, wer); setLadeFehler(null); } else setLadeFehler(r.json?.error || "Auszahlungsdaten konnten nicht geladen werden."); })
      .catch(() => setLadeFehler("Keine Verbindung zum Server.")).finally(() => setLaedtNeu(false));
  }, []);
  useEffect(laden, [laden]);
  useFokusNachLaden(ladeFehler);
  // E-484, Endprüfung: Steht eine Plan-Karte da, bekommt der Rundgang seinen Schritt dazu (sonst nie).
  const hatPlanKarte = !!data && (Array.isArray(data.plaene) ? data.plaene.length > 0 : !!data.plan);
  useEffect(() => { if (hatPlanKarte) onPlanKarte?.(); }, [hatPlanKarte, onPlanKarte]);
  // Fix-Runde 1: „Zum Auszahlungsplan ›“ — sobald die Daten da sind, an die Plan-Karte scrollen, kurz hervorheben, Fokus drauf.
  // Gibt es keine Karte, beginnt der Reiter wie sonst oben (Fokus auf dem Reiter).
  useEffect(() => {
    if (!ziel || !data) return;
    const el = document.querySelector<HTMLElement>(`[data-fiaon="${ziel}"]`);
    if (el) {
      // Erst den Eintritt der Karte beenden: Sonst misst der Bildlauf sie, während sie noch 26 px tiefer steht, und landet zu weit.
      el.getAnimations().forEach((a) => { try { a.finish(); } catch { /* läuft endlos – egal */ } });
      el.scrollIntoView({ block: "start", behavior: ohneBewegung() ? "auto" : "smooth" });
      el.focus({ preventScroll: true });
      el.classList.remove("r-wallet-hervor"); void el.offsetWidth; el.classList.add("r-wallet-hervor");
      window.setTimeout(() => el.classList.remove("r-wallet-hervor"), 2200);
    } else onZielFehlt?.();
    onZielFertig?.();
  }, [ziel, data]); // eslint-disable-line react-hooks/exhaustive-deps
  // Fix-Runde 1: Nach der Antwort erst NACH dem Neuzeichnen scrollen und fokussieren (vorher lief das im nächsten Bild, als der
  // Knopf noch gesperrt und die Fehlerzeile noch nicht da war — der Fokus fiel ins Leere).
  useEffect(() => {
    if (busy || !nachAntwort.current) return;
    const art = nachAntwort.current;
    nachAntwort.current = null;
    ergebnisRef.current?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" });
    const k = knopfRef.current;
    if (art === "schlecht" && k && !k.disabled) k.focus({ preventScroll: true });
    else ergebnisRef.current?.querySelector<HTMLElement>("[data-ergebnis]")?.focus({ preventScroll: true });
  }, [meldung, busy]);
  if (!data) return ladeFehler ? <FehlerKarte text={ladeFehler} nochmal={laden} laedt={laedtNeu} /> : <Skelett zeilen={3} />;
  // E-166 (08.09.2026): Anfordern geht jederzeit; was angefordert ist, wird ab dem 15. ausgebucht.
  const inAuszahlung = Number(data.inAuszahlungCents || 0);
  const vorgemerkt: any[] = Array.isArray(data.vorgemerkt) ? data.vorgemerkt : [];
  // E-484: Auszahlungspläne dieser Person (der laufende zuerst) — nur lesen.
  const plaene: PlanImWallet[] = Array.isArray(data.plaene) ? data.plaene : data.plan ? [data.plan] : [];
  const history: any[] = Array.isArray(data.history) ? data.history : [];
  const kann = data.hasBank && data.balanceCents >= data.minCents;
  const tag = data.auszahlungstag || 15;
  // Erst die Rückfrage (Dialog), dann genau EIN Aufruf — der Knopf ist währenddessen gesperrt.
  const beantragen = () => { if (!kann || busy) return; setMeldung(null); setFrage(true); };
  const bestaetigt = async () => {
    if (laeuft.current) return;
    laeuft.current = true;
    setFrage(false);
    setBusy(true);
    let gut = false;
    try {
      const r = await api("/agent/payouts/request", { method: "POST" });
      if (r.ok) {
        gut = true;
        const betrag = Number(r.json?.payout?.amount_cents);
        const text = `Auszahlung angefordert${betrag > 0 ? `: ${fmtCents(betrag)}` : ""}. Sie steht jetzt im Verlauf – überwiesen wird nach der Prüfung, ab dem ${tag}.`;
        setMeldung({ art: "gut", text }); melden(text);
        laden(); onGeaendert?.();   // Reiter UND Kopfzahlen neu — sonst stünden oben und unten zwei verschiedene Beträge
      } else {
        const text = r.json?.error || "Das hat nicht geklappt. Bitte noch einmal versuchen.";
        setMeldung({ art: "schlecht", text }); melden(text, "fehler");
      }
    } catch {
      const text = "Keine Verbindung zum Server – bitte noch einmal versuchen.";
      setMeldung({ art: "schlecht", text }); melden(text, "fehler");
    }
    nachAntwort.current = gut ? "gut" : "schlecht";   // Scrollen + Fokus: im Effekt oben, nach dem Neuzeichnen
    setBusy(false);
    laeuft.current = false;
  };

  return (
    <>
      {ladeFehler && (
        <p className="on-hinweis r-wallet-zeile-hinweis" role="alert">
          <i className="on-punkt-farbe rot" aria-hidden="true" /><span>{ladeFehler} Unten steht der letzte Stand.</span>
          <NochmalKnopf laedt={laedtNeu} nochmal={laden} />
        </p>
      )}
      {data.planFehler && <p className="on-hinweis r-wallet-zeile-hinweis" role="alert"><i className="on-punkt-farbe warn" aria-hidden="true" /><span>{data.planFehler}</span></p>}

      <div className="r-wallet-auszahlung"
           style={kachelReihe(zeichen(data.naechsteAuszahlung ? fmtD(data.naechsteAuszahlung) : `am ${tag}.`, fmtCents(inAuszahlung), fmtCents(Number(data.vorgemerktCents || 0))))}>
        {/* Die eine dunkle Stelle: was du jetzt anfordern kannst — Ergebnis und Gründe stehen DIREKT unter dem Knopf.
            Fix-Runde 1: derselbe Betrag heißt überall „Auszahlbar“ (vorher hier „Verfügbar“, im Guthaben „Auszahlbar“). */}
        <section className={`r-wallet-aktion ${WA_BLOCK}`} aria-labelledby="r-wallet-verfuegbar" style={{ ["--i" as any]: 0 }}>
          <span className="r-wallet-aktion-auge" id="r-wallet-verfuegbar">Auszahlbar</span>
          <b className="r-wallet-aktion-zahl"><Betrag c={data.balanceCents} /></b>
          <small className="r-wallet-aktion-unter">Summe bankbestätigter Provisionen</small>
          {/* Ohne IBAN ist „IBAN hinterlegen“ der einzige Weg, der hilft — er steht zuerst und weiß da, der gesperrte Knopf leise darunter. */}
          {data.hasBank
            ? <p className="r-wallet-aktion-satz">Am {tag}. kommt dein Geld von selbst. Früher? Jetzt anfordern.</p>
            : <>
                <p className="r-wallet-aktion-satz">Damit dein Geld am {tag}. kommt, fehlt noch deine IBAN.</p>
                <Link href="/agent/more/profil" className="r-wallet-weiss r-wallet-weiss-link">IBAN im Profil hinterlegen <span aria-hidden="true">›</span></Link>
              </>}
          <button ref={knopfRef} type="button" className="r-wallet-weiss" disabled={!kann} aria-disabled={busy || undefined} aria-busy={busy || undefined} onClick={beantragen} aria-describedby="r-wallet-aktion-gruende">
            {busy ? "Fordert an …" : `Jetzt anfordern (${fmtCents(data.balanceCents)})`}
          </button>
          <div className="r-wallet-aktion-gruende" id="r-wallet-aktion-gruende" ref={ergebnisRef}>
            {meldung && meldung.art === "gut" && (
              <p className="on-gut r-wallet-antwort" role="status" tabIndex={-1} data-ergebnis>
                <svg className="r-wallet-haken" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>
                {meldung.text}
              </p>
            )}
            {meldung && meldung.art === "schlecht" && <p className="on-fehlertext r-wallet-antwort-fehler" role="alert" tabIndex={-1} data-ergebnis>{meldung.text}</p>}
            {!data.hasBank && <p>„Jetzt anfordern“ geht, sobald deine Auszahlungsdaten im Profil stehen.</p>}
            {data.hasBank && data.balanceCents < data.minCents
              ? <p>Dein Guthaben liegt unter dem Mindestbetrag von {fmtCents(data.minCents)}.</p>
              : <p>Anfordern ab {fmtCents(data.minCents)}.</p>}
            {data.ibanMasked && <p>Auszahlung auf <span className="r-wallet-iban">{data.ibanMasked}</span></p>}
          </div>
        </section>
        <div className="on-kennzahl r-wallet-a-naechste" style={{ ["--i" as any]: 1 }}>
          <span>Nächste Auszahlung</span>
          <b>{data.naechsteAuszahlung ? fmtD(data.naechsteAuszahlung) : `am ${tag}.`}</b>
          <small>dann geht dein Guthaben von selbst raus</small>
        </div>
        <div className="on-kennzahl r-wallet-a-laeuft" style={{ ["--i" as any]: 2 }}>
          <span>In Auszahlung</span>
          <b><Betrag c={inAuszahlung} /></b>
          <small>{inAuszahlung > 0 ? "angefordert · geht mit der nächsten Auszahlung raus" : "Gerade nichts angefordert"}</small>
        </div>
        <div className="on-kennzahl r-wallet-a-vorgemerkt" style={{ ["--i" as any]: 3 }}>
          <span>Vorgemerkt</span>
          <b><Betrag c={Number(data.vorgemerktCents || 0)} /></b>
          <small>{vorgemerkt.length > 0 && vorgemerkt[0].auszahlbarAb ? `frei ab ${fmtD(vorgemerkt[0].auszahlbarAb)}` : "nichts vorgemerkt"}</small>
        </div>
      </div>
      <p className="on-hinweis r-wallet-zeile-hinweis" style={{ ["--i" as any]: 4 }}>
        <i className="on-punkt-farbe blau" aria-hidden="true" />
        <span>{regelOhneTag(data.regel)} Anfordern kannst du trotzdem jederzeit – auch wenn eine ältere Anforderung noch offen ist.</span>
      </p>

      {plaene.map((p, n) => <PlanKarte key={p.nummer} p={p} i={5 + n} />)}

      {vorgemerkt.length > 0 && (
        <Karte titel="Vorgemerkt" hinweis={`${vorgemerkt.length} ${vorgemerkt.length === 1 ? "Buchung" : "Buchungen"} · wird am genannten Tag frei und geht in den nächsten Lauf`} i={6}>
          <div className="on-liste">
            {vorgemerkt.map((v: any) => (
              <div key={v.id} className="on-zeile">
                <i className="on-punkt-farbe warn" aria-hidden="true" />
                <span className="on-zeile-text"><b>{v.note || (v.kind === "gehalt" ? "Gehalt" : "Vorgemerkte Buchung")}</b><small>{v.auszahlbarAb ? `auszahlbar ab ${fmtD(v.auszahlbarAb)}` : "Freigabe folgt"} · gebucht {fmtDT(v.createdAt)}</small></span>
                <span className="r-wallet-zeile-geld"><b>{fmtCents(v.amountCents)}</b><small>Vorgemerkt</small></span>
              </div>
            ))}
          </div>
        </Karte>
      )}

      <Karte titel="Verlauf" hinweis={`${history.length} ${history.length === 1 ? "Anforderung" : "Anforderungen"} · die jüngste zuerst`} i={7}>
        {plaene.length > 0 && <p className="r-wallet-leise r-wallet-abstand">Die Teilbeträge deines Auszahlungsplans stehen oben in der Plan-Karte, nicht in diesem Verlauf.</p>}
        {history.length === 0 && <Leer titel="Noch keine Auszahlungen" text="Jede Anforderung erscheint hier – mit Datum, Betrag und Stand." />}
        {history.length > 0 && (
          <div className="on-liste">
            {history.map((h: any) => {
              const [st, farbe] = statusVon(h.status);
              return (
                <div key={h.id} className="on-zeile">
                  <i className={`on-punkt-farbe ${farbe}`} aria-hidden="true" />
                  <span className="on-zeile-text">
                    <b>{fmtCents(h.amount_cents)}</b>
                    <small>Angefordert {fmtDT(h.requested_at)}{h.processed_at ? ` · Verarbeitet ${fmtDT(h.processed_at)}` : ""}{h.iban_masked ? ` · ${h.iban_masked}` : ""}{h.reject_reason ? ` · Grund: ${h.reject_reason}` : ""}</small>
                  </span>
                  <span className="on-zeile-meta">{st}</span>
                </div>
              );
            })}
          </div>
        )}
      </Karte>

      {frage && <Dialog offen={frage} titel="Auszahlung jetzt anfordern?" unter={`Du forderst dein ganzes auszahlbares Guthaben an: ${fmtCents(data.balanceCents)}.`} zu={() => setFrage(false)}
              fuss={<>
                <button type="button" className="on-leise-knopf" onClick={() => setFrage(false)}>Abbrechen</button>
                <button type="button" className="on-knopf" onClick={() => void bestaetigt()}>Ja, anfordern</button>
              </>}>
        <div className="r-wallet-fenster">
          <p className="r-wallet-dialog-text">
            Es entsteht nur eine Anforderung – es fließt noch kein Geld. Nach der Prüfung überweist FIAON{data.ibanMasked ? ` auf ${data.ibanMasked}` : ""}, ab dem {tag}. des Monats. Du bekommst dann eine E-Mail.
          </p>
        </div>
      </Dialog>}
    </>
  );
}

/**
 * Der Regel-Satz kommt vom Server (GET /agent/payouts → regel). Den Tag nennen Kopf und dunkle Karte schon — darum ohne den
 * Vorspann „Ab dem 15. jeden Monats wird ausgebucht:“ (Fix-Runde 1: vorher stand „ab dem 15.“ fünfmal im Bild). Hat der
 * Satz eine andere Form, steht er unverändert da; fehlt er, der bisherige Ersatz.
 */
function regelOhneTag(regel: unknown): string {
  const s = typeof regel === "string" ? regel.trim() : "";
  if (!s) return "Ab dem 15. jeden Monats wird ausgebucht.";
  const rest = s.replace(/^Ab dem \d{1,2}\. jeden Monats wird ausgebucht:\s*/i, "");
  return rest && rest !== s ? rest.charAt(0).toUpperCase() + rest.slice(1) : s;
}

// ── Reiter 3: Leistung (Spiegelansicht – dieselben Zahlen wie die Verwaltung) ─
const OUTCOME_LABEL: Record<string, string> = { erreicht_interesse: "Erreicht – Interesse", erreicht_kein_interesse: "Erreicht – kein Interesse", nicht_erreicht: "Nicht erreicht", mailbox: "Mailbox", rueckruf_termin: "Rückruf-Termin", nummer_falsch: "Nummer falsch" };
type Zeitraum = "heute" | "7t" | "30t";
function Leistung() {
  const [zeitraum, setZeitraum] = useState<Zeitraum>("30t");
  const [versuch, setVersuch] = useState(0);
  // E-567: „Heute“ beginnt um Mitternacht in Berlin. VORHER: Gerät-Uhr und einen Tag zu früh (gestern 0 Uhr).
  const range = useMemo(() => { const now = new Date(); const tage = zeitraum === "heute" ? 1 : zeitraum === "7t" ? 7 : 30; const from = zeitraum === "heute" ? berlinMitternacht(now) : new Date(now.getTime() - tage * 864e5); return { from: from.toISOString(), to: now.toISOString() }; }, [zeitraum, versuch]); // eslint-disable-line react-hooks/exhaustive-deps
  const gemerktLeistung = gemerkt<{ me: any; team: any }>(`leistung:${zeitraum}`);
  const [me, setMe] = useState<any>(() => gemerktLeistung?.me ?? null);
  const [team, setTeam] = useState<any>(() => gemerktLeistung?.team ?? null);
  const [laedt, setLaedt] = useState(() => !gemerktLeistung);
  const [fehler, setFehler] = useState<string | null>(null);
  useEffect(() => {
    let aktiv = true;   // schnelle Wechsel: nur die Antwort zum ZULETZT gewählten Zeitraum zählt
    const wer = personJetzt;
    setLaedt(true);
    api(`/agent/leistung?from=${encodeURIComponent(range.from)}&to=${encodeURIComponent(range.to)}`)
      .then((r) => { if (!aktiv) return; if (r.ok) { setMe(r.json.me); setTeam(r.json.teamAvg); setFehler(null); merken(`leistung:${zeitraum}`, { me: r.json.me, team: r.json.teamAvg }, wer); } else setFehler(r.json?.error || "Deine Zahlen kamen nicht vom Server."); })
      .catch(() => { if (aktiv) setFehler("Keine Verbindung zum Server."); })
      .finally(() => { if (aktiv) setLaedt(false); });
    return () => { aktiv = false; };
  }, [range]); // eslint-disable-line react-hooks/exhaustive-deps
  useFokusNachLaden(fehler);
  // Fix-Runde 1: ganze Zahlen mit Tausenderpunkt („1.456“ statt „1456“ neben „30.864,19 €“).
  const anzahl = (n: unknown) => (n == null || n === "" || Number.isNaN(Number(n)) ? "—" : Number(n).toLocaleString("de-DE"));
  const kacheln: [string, ReactNode, string?][] = me ? [
    ["Übernommene Akten", anzahl(me.akten)],
    ["Dokumentierte Kontakte", anzahl(me.kontakte)],
    ["Antragslinks gesendet", anzahl(me.links)],
    ["Konversionen", anzahl(me.konversionen)],
    ["Abschlüsse", anzahl(me.abschluesse)],
    ["Umsatz", fmtCents(me.umsatzCents)],
    ["Reaktionszeit", me.reaktionStunden != null ? `${Number(me.reaktionStunden).toLocaleString("de-DE")} h` : "—", "Ø Lead-Eingang → dein erster Kontakt"],
    ["Rückgabequote", me.rueckgabeQuote != null ? `${Number(me.rueckgabeQuote).toLocaleString("de-DE")} %` : "—", "Akten ohne Ergebnis geschlossen"],
  ] : [];
  // Alles 0 im Zeitraum: ein Satz statt neun stummer Nullen.
  const nichtsDokumentiert = !!me && ["akten", "kontakte", "links", "konversionen", "abschluesse", "umsatzCents", "provisionCents"].every((k) => !Number(me[k]));
  // Ist noch nichts dokumentiert, steht oben nur EIN Satz und dieser hier unter den Kacheln (am Handy sonst erst Text, dann Zahlen).
  const transparenz = (
    <p className="on-hinweis r-wallet-zeile-hinweis">
      <i className="on-punkt-farbe blau" aria-hidden="true" />
      <span><b className="r-wallet-mittel">Volle Transparenz:</b> Hier steht nur, was du selbst dokumentierst – dieselben Zahlen, die auch die Verwaltung sieht. Keine Arbeitszeit, keine Pausen, keine Anwesenheit.</span>
    </p>
  );
  return (
    <>
      <div className="r-wallet-leistung-kopf">
        <div className="on-segment gross r-wallet-zeitraum" role="group" aria-label="Zeitraum wählen">
          {([["heute", "Heute"], ["7t", "7 Tage"], ["30t", "30 Tage"]] as [Zeitraum, string][]).map(([k, l]) => (
            <button key={k} type="button" aria-pressed={zeitraum === k} onClick={() => setZeitraum(k)}>{l}</button>
          ))}
        </div>
        <span className="r-wallet-leise" aria-live="polite">{laedt ? "Lädt …" : `Zeitraum: ${fmtD(range.from)} – ${fmtD(range.to)}`}</span>
      </div>
      {!nichtsDokumentiert && transparenz}
      {fehler ? <FehlerKarte text={fehler} nochmal={() => setVersuch((v) => v + 1)} laedt={laedt} />
      : laedt && !me ? <Skelett zeilen={3} />
      : !me ? (
        <Karte i={1}><Leer titel="Noch keine dokumentierte Aktivität im Zeitraum" text="Sobald du Akten übernimmst und Ergebnisse dokumentierst, erscheinen hier deine Zahlen." /></Karte>
      ) : (
        <>
          {nichtsDokumentiert && !laedt && (
            <p className="on-hinweis r-wallet-zeile-hinweis" role="status">
              <i className="on-punkt-farbe still" aria-hidden="true" />
              <span>Im Zeitraum ist noch nichts dokumentiert – sobald du Akten übernimmst, erscheinen hier deine Zahlen.</span>
            </p>
          )}
          <div className={`r-wallet-leistung ${WA_BLOCK}${nichtsDokumentiert ? " alles-null" : ""}${laedt ? " laedt" : ""}`} aria-busy={laedt}
               style={kachelReihe(zeichen(fmtCents(me.provisionCents), ...kacheln.map(([, v]) => (typeof v === "string" ? v : ""))))}>
            <div className="on-kennzahl blau r-wallet-l-provision" style={{ ["--i" as any]: 0 }}>
              <span>Provision</span><b>{fmtCents(me.provisionCents)}</b><small>im Zeitraum gebucht</small>
            </div>
            {kacheln.map(([l, v, u], i) => (
              <div key={l} className="on-kennzahl" style={{ ["--i" as any]: i + 1 }}>
                <span>{l}</span><b>{v}</b>{u && <small>{u}</small>}
              </div>
            ))}
          </div>
          {nichtsDokumentiert && transparenz}
          {Object.keys(me.outcomes || {}).length > 0 && (
            <Karte titel="Deine Kontakt-Ergebnisse nach Typ" hinweis="Wie deine dokumentierten Kontakte ausgegangen sind." i={10}>
              <div className="r-wallet-chips">
                {Object.entries(me.outcomes).map(([k, v]) => <span key={k} className="on-marke-chip r-wallet-ergebnis-chip">{OUTCOME_LABEL[k] || k} <b>{anzahl(v)}</b></span>)}
              </div>
            </Karte>
          )}
          {team && (
            <Karte titel="Zur Einordnung: Team-Durchschnitt" hinweis="ohne Namen" i={11}>
              <div className="r-wallet-drei">
                <div><b>{Number(team.kontakte ?? 0).toLocaleString("de-DE")}</b><small>Kontakte</small></div>
                <div><b>{Number(team.abschluesse ?? 0).toLocaleString("de-DE")}</b><small>Abschlüsse</small></div>
                <div><b>{fmtCents(team.umsatzCents)}</b><small>Umsatz</small></div>
              </div>
            </Karte>
          )}
        </>
      )}
    </>
  );
}

// ── Reiter 4: Partnerprogramm ──────────────────────────────────────────────
// Partnerstatus aus kumuliertem bestätigtem Eigenumsatz, Meilensteine,
// Team-Umsatzbeteiligung (eine Ebene), „Partner vorschlagen" (Admin prüft).
type PartnerFeld = "firstName" | "lastName" | "email" | "phone" | "reason";
/** Die Antwort des Servers an das richtige Feld hängen — Fehler stehen am Feld, nie nur oben. */
function partnerFehler(status: number, text: string): { feld: PartnerFeld | null; text: string } {
  if (status === 409) return { feld: "email", text: "Für diese E-Mail gibt es schon einen offenen Vorschlag." };
  if (/E-Mail-Format/i.test(text)) return { feld: "email", text: "Bitte prüfe die E-Mail-Adresse – so ist sie nicht gültig." };
  if (/Telefon/i.test(text)) return { feld: "phone", text: "Die Telefonnummer ist so nicht gültig. Am besten mit Vorwahl, z. B. +49 170 1234567." };
  return { feld: null, text: text || "Das hat nicht geklappt. Bitte noch einmal versuchen." };
}
function Partner() {
  const melden = useMeldung();
  const [data, setData] = useState<any>(() => gemerkt("partner") ?? null);
  const [meldung, setMeldung] = useState<{ art: "gut" | "schlecht"; text: string } | null>(null);
  const [ladeFehler, setLadeFehler] = useState<string | null>(null);
  const [offen, setOffen] = useState(false);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", reason: "" });
  const [busy, setBusy] = useState(false);
  // Fix-Runde 1: Während „Sendet …“ geht der Dialog nicht zu (Esc, ×, Schleier, „Abbrechen“) — sonst ginge ein Fehler der
  // Antwort (z. B. 409 „schon ein offener Vorschlag“) unbemerkt verloren. Als Ref, weil der Dialog seine Esc-Taste beim Öffnen bindet.
  const busyRef = useRef(false);
  busyRef.current = busy;
  const schliessen = useCallback(() => { if (!busyRef.current) setOffen(false); }, []);
  // Nach einem Fehler OHNE Feld (500, keine Verbindung): Fokus zurück auf „Vorschlag senden“, sobald der Knopf wieder frei ist —
  // während „Sendet …“ ist er gesperrt, der Fokus fiel sonst ins Leere. (Feldfehler: zeigeFehler setzt den Fokus ins Feld.)
  const sendenRef = useRef<HTMLButtonElement>(null);
  const fokusSenden = useRef(false);
  useEffect(() => {
    if (busy || !fokusSenden.current) return;
    fokusSenden.current = false;
    sendenRef.current?.focus({ preventScroll: true });
  }, [busy]);
  const [feldFehler, setFeldFehler] = useState<Partial<Record<PartnerFeld, string>>>({});
  const [formFehler, setFormFehler] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [laedtNeu, setLaedtNeu] = useState(false);
  const laden = useCallback(() => {
    const wer = personJetzt;
    setLaedtNeu(true);
    api("/agent/partner-program").then((r) => { if (r.ok) { setData(r.json); merken("partner", r.json, wer); setLadeFehler(null); } else setLadeFehler(r.json?.error || "Partnerprogramm konnte nicht geladen werden."); })
      .catch(() => setLadeFehler("Keine Verbindung zum Server.")).finally(() => setLaedtNeu(false));
  }, []);
  useEffect(laden, [laden]);
  useFokusNachLaden(ladeFehler);
  // Beim Öffnen: alte Rückmeldungen weg (die Eingaben bleiben — wie bisher bei „Abbrechen“).
  useEffect(() => { if (offen) { setMeldung(null); setFeldFehler({}); setFormFehler(null); } }, [offen]);
  if (!data) return ladeFehler ? <FehlerKarte text={ladeFehler} nochmal={laden} laedt={laedtNeu} /> : <Skelett zeilen={3} />;
  const { status, revenueCents, next, milestones, team } = data;
  const thresholds: any[] = Array.isArray(data.thresholds) ? data.thresholds : [];
  const suggestions: any[] = Array.isArray(data.suggestions) ? data.suggestions : [];
  let prevMin = 0; for (const t of thresholds) if (revenueCents >= t.minCents) prevMin = t.minCents;
  const pct = next ? Math.max(0, Math.min(100, ((revenueCents - prevMin) / (next.minCents - prevMin)) * 100)) : 100;
  const erreicht = new Set((milestones || []).map((m: any) => m.milestone_key));
  const STATUS_LABEL: Record<string, [string, Farbe]> = { offen: ["In Prüfung", "warn"], angenommen: ["Angenommen", "gruen"], abgelehnt: ["Abgelehnt", "rot"] };
  const setzen = (f: PartnerFeld, wert: string) => {
    setForm((alt) => ({ ...alt, [f]: wert }));
    if (feldFehler[f]) setFeldFehler((alt) => { const n = { ...alt }; delete n[f]; return n; });
    if (formFehler) setFormFehler(null);
  };
  const einreichen = async () => {
    if (busy) return;
    const fehlt: Partial<Record<PartnerFeld, string>> = {};
    if (!form.firstName.trim()) fehlt.firstName = "Bitte den Vornamen eintragen.";
    if (!form.lastName.trim()) fehlt.lastName = "Bitte den Nachnamen eintragen.";
    if (!form.email.trim()) fehlt.email = "Bitte die E-Mail-Adresse eintragen.";
    if (Object.keys(fehlt).length) { setFeldFehler(fehlt); setFormFehler("Vorname, Nachname und E-Mail sind Pflicht."); zeigeFehler(formRef.current); return; }
    setFeldFehler({}); setFormFehler(null);
    setBusy(true);
    try {
      const r = await api("/agent/partner-suggestions", { method: "POST", body: JSON.stringify(form) });
      if (r.ok) {
        setForm({ firstName: "", lastName: "", email: "", phone: "", reason: "" }); setOffen(false);
        const text = "Vorschlag eingereicht – das Admin-Team prüft die Anfrage.";
        setMeldung({ art: "gut", text }); melden(text); laden();
      } else {
        // Fix-Runde 1: Der Fehler steht IM offenen Dialog (am Feld bzw. über den Knöpfen, role=alert) — keine zweite Meldung
        // unten: die läge unter dem Schleier des Dialogs und stünde nach einem gleich folgenden Erfolg noch neben dessen Meldung.
        const f = partnerFehler(r.status, String(r.json?.error || ""));
        setFeldFehler(f.feld ? { [f.feld]: f.text } : {}); setFormFehler(f.feld ? null : f.text);
        if (!f.feld) fokusSenden.current = true;
        zeigeFehler(formRef.current);
      }
    } catch {
      const text = "Keine Verbindung zum Server – bitte noch einmal versuchen.";
      setFormFehler(text); fokusSenden.current = true; zeigeFehler(formRef.current);
    }
    setBusy(false);
  };
  // Jedes Feld mit echter Beschriftung; der Fehler steht direkt darunter (aria-invalid + zeigeFehler).
  const huelle = (f: PartnerFeld, label: string, eingabe: ReactNode) => (
    <div className="r-wallet-feld">
      <label className="on-feld" htmlFor={`r-wallet-partner-${f}`}><span>{label}</span>{eingabe}</label>
      {feldFehler[f] && <p className="on-fehlertext" id={`r-wallet-partner-${f}-fehler`}>{feldFehler[f]}</p>}
    </div>
  );
  const pruefAttr = (f: PartnerFeld) => ({ "aria-invalid": !!feldFehler[f], "aria-describedby": feldFehler[f] ? `r-wallet-partner-${f}-fehler` : undefined });

  return (
    <>
      {ladeFehler && (
        <p className="on-hinweis r-wallet-zeile-hinweis" role="alert">
          <i className="on-punkt-farbe rot" aria-hidden="true" /><span>{ladeFehler} Unten steht der letzte Stand.</span>
          <NochmalKnopf laedt={laedtNeu} nochmal={laden} />
        </p>
      )}
      <section className={`on-karte r-wallet-status ${WA_BLOCK}`} style={{ ["--i" as any]: 0 }}>
        <div className="r-wallet-status-oben">
          <div>
            <span className="r-wallet-akte-auge">Dein Partnerstatus</span>
            <div className="r-wallet-status-titel">{status.label}</div>
            {status.bonusBp > 0 && <p className="r-wallet-leise">+{prozent(status.bonusBp)} Prozentpunkte auf neue Abschlüsse</p>}
          </div>
          <div className="r-wallet-status-rechts">
            <span className="r-wallet-akte-auge">Bestätigter Eigenumsatz</span>
            <span className="r-wallet-gross"><Betrag c={revenueCents} /></span>
          </div>
        </div>
        {next ? (
          <>
            <div className="r-wallet-fortschritt"><span>Nächster Meilenstein: {next.label}</span><span>Noch {fmtCents(next.remainingCents)}</span></div>
            <Balken anteil={pct} label={`${Math.round(pct)} % bis ${next.label}`} />
          </>
        ) : <p className="r-wallet-leise r-wallet-abstand">Höchster Meilenstein erreicht.</p>}
      </section>

      <div className="r-wallet-meilensteine">
        <Meilenstein i={1} label="Partner" min="Start" bonus="Basis-Provisionssatz laut Vertrag" praemie={null} erreicht aktiv={status.key === "partner"} />
        {thresholds.map((t: any, n: number) => <Meilenstein key={t.key} i={2 + n} label={t.label} min={`ab ${fmtCents(t.minCents)}`} bonus={`+${prozent(t.bonusBp)} Prozentpunkte auf künftige Abschlüsse`} praemie={t.prize} erreicht={revenueCents >= t.minCents || erreicht.has(t.key)} aktiv={status.key === t.key} />)}
      </div>

      {team?.members > 0 && (
        <Karte titel="Mein Team" hinweis="anonym aggregiert" i={6}>
          <div className="r-wallet-drei">
            <div><b>{team.members}</b><small>geworbene Partner · {team.deals} Abschlüsse</small></div>
            <div><b>{fmtCents(team.revenueCents)}</b><small>Team-Umsatz</small></div>
            <div><b>{fmtCents(team.overrideCents)}</b><small>deine Beteiligung · fließt ins Guthaben</small></div>
          </div>
        </Karte>
      )}

      <Karte className="r-wallet-vorschlag" titel="Partner vorschlagen" hinweis="Du kennst jemanden, der zu FIAON passt? Das Admin-Team prüft jeden Vorschlag. Wird die Person Partner, erhältst du eine Umsatzbeteiligung an ihren Abschlüssen." i={7}
             rechts={<button type="button" className="on-knopf r-wallet-vorschlag-knopf" onClick={() => setOffen(true)}>Vorschlagen</button>}>
        {meldung && meldung.art === "gut" && (
          <p className="on-gut" role="status">
            <svg className="r-wallet-haken" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>
            {meldung.text}
          </p>
        )}
        {suggestions.length > 0 ? (
          <div className="r-wallet-vorschlaege">
            <span className="r-wallet-akte-auge">Deine Vorschläge</span>
            <div className="on-liste">
              {suggestions.map((s: any) => {
                const [st, farbe] = STATUS_LABEL[s.status] ?? [String(s.status), "still" as Farbe];
                return (
                  <div key={s.id} className="on-zeile">
                    <i className={`on-punkt-farbe ${farbe}`} aria-hidden="true" />
                    <span className="on-zeile-text"><b>{s.first_name} {s.last_name}</b>{s.created_at && <small>vorgeschlagen am {fmtD(s.created_at)}</small>}</span>
                    <span className="on-zeile-meta">{st}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : <p className="r-wallet-leise">Noch keine Vorschläge von dir.</p>}
      </Karte>

      {offen && <Dialog offen={offen} titel="Partner vorschlagen" unter="Das Admin-Team prüft jeden Vorschlag. Pflicht sind Vorname, Nachname und E-Mail." zu={schliessen}
              fuss={<>
                <button type="button" className="on-leise-knopf" disabled={busy} onClick={() => setOffen(false)}>Abbrechen</button>
                <button ref={sendenRef} type="submit" form="r-wallet-partner-form" className="on-knopf" aria-disabled={busy || undefined} aria-busy={busy || undefined}>{busy ? "Sendet …" : "Vorschlag senden"}</button>
              </>}>
        <div className="r-wallet-fenster">
          <form id="r-wallet-partner-form" ref={formRef} className="on-formular" noValidate onSubmit={(e) => { e.preventDefault(); void einreichen(); }}>
            <div className="on-formular-raster">
              {huelle("firstName", "Vorname *", <input id="r-wallet-partner-firstName" name="firstName" className="on-eingabe" autoComplete="given-name" value={form.firstName} {...pruefAttr("firstName")} onChange={(e) => setzen("firstName", e.target.value)} />)}
              {huelle("lastName", "Nachname *", <input id="r-wallet-partner-lastName" name="lastName" className="on-eingabe" autoComplete="family-name" value={form.lastName} {...pruefAttr("lastName")} onChange={(e) => setzen("lastName", e.target.value)} />)}
            </div>
            <div className="on-formular-raster">
              {huelle("email", "E-Mail *", <input id="r-wallet-partner-email" name="email" className="on-eingabe" type="email" inputMode="email" autoComplete="email" value={form.email} {...pruefAttr("email")} onChange={(e) => setzen("email", e.target.value)} />)}
              {huelle("phone", "Telefon (freiwillig)", <input id="r-wallet-partner-phone" name="phone" className="on-eingabe" type="tel" inputMode="tel" autoComplete="tel" placeholder="+49 …" value={form.phone} {...pruefAttr("phone")} onChange={(e) => setzen("phone", e.target.value)} />)}
            </div>
            {huelle("reason", "Warum passt die Person zu FIAON? (freiwillig)", <textarea id="r-wallet-partner-reason" name="reason" className="on-eingabe" rows={3} maxLength={2000} value={form.reason} onChange={(e) => setzen("reason", e.target.value)} placeholder="Zwei, drei Sätze reichen." />)}
            {formFehler && <p className="on-fehlertext" role="alert">{formFehler}</p>}
          </form>
        </div>
      </Dialog>}
    </>
  );
}

function Meilenstein({ label, min, bonus, praemie, erreicht, aktiv, i }: { label: string; min: string; bonus: string; praemie: { title: string; description?: string } | null; erreicht: boolean; aktiv: boolean; i?: number }) {
  return (
    <div className={`r-wallet-meilenstein${erreicht ? " erreicht" : ""}${aktiv ? " aktiv" : ""}`} style={i != null ? { ["--i" as any]: i } : undefined}>
      <header>
        <b>{label}</b>
        <span className="on-marke-chip"><i className={`on-punkt-farbe ${aktiv ? "blau" : erreicht ? "gruen" : "still"}`} aria-hidden="true" />{aktiv ? "Dein Status" : erreicht ? "Erreicht" : "Noch offen"}</span>
      </header>
      <small>{min}</small>
      <p>{bonus}</p>
      {praemie && <p className="r-wallet-praemie"><span>Meilenstein-Prämie:</span> {praemie.title}</p>}
    </div>
  );
}
