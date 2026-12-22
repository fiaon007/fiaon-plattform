// ═══════════════════════════════════════════════════════════════════════════
// DAS LAGEZIMMER — die Startseite des Chefbüros (26.08.2026)
//
// Justin: „Ein VIP ULTRA HIGH END Dashboard, mit Glas, Animationen, 3D, tiefe
//          Schatten — einfach WOW. Viel Abstand, Luft lassen, nicht die Seite
//          überladen."
//
// ── DIE SPANNUNG ZWISCHEN „WOW" UND „NICHT ÜBERLADEN" ────────────────────
// Beides gleichzeitig geht nur über HIERARCHIE, nicht über Menge. Deshalb:
//
//   1. EINE Zahl ist groß. Der Monatsumsatz, gesetzt wie eine Schlagzeile.
//      Wer den Raum betritt, weiß in einer Sekunde, wie das Unternehmen
//      steht. Alles andere ordnet sich unter.
//   2. Vier Kennzahlen daneben, ruhig.
//   3. Was KLEMMT steht getrennt — und nur, wenn es klemmt. Ein leerer
//      Warnbereich, der jeden Tag dasteht, wird nach einer Woche übersehen.
//   4. Der Rest ist Fläche: viel Abstand, wenige Linien, keine Rahmen um
//      alles.
//
// ── WARUM JEDE ZAHL ANKLICKBAR IST ───────────────────────────────────────
// Eine Kennzahl, die man nur ansehen kann, erzeugt Fragen und beantwortet
// keine. Jede Zahl hier führt an den Ort, an dem man etwas tun kann — mit
// vorgewähltem Filter. Aus „207 überfällig" wird ein Klick auf die Liste
// dieser 207.
//
// ── DIE BEWEGUNG ─────────────────────────────────────────────────────────
// Karten kippen leicht zum Zeiger (3D), die große Zahl zählt beim Betreten
// einmal hoch, der Hintergrundfilm läuft langsam. Alles respektiert
// `prefers-reduced-motion`. Bewegung ist hier Tiefe, nicht Dekoration.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useRef, useState } from "react";
import { lazy, Suspense } from "react";
const Seitenverzeichnis = lazy(() => import("./ChefSeitenverzeichnis"));
// E-397: Aufgaben & Ampel (Alarme, Termintreue, Maras Karten, heikel neu, Woche, Hausputz) — lädt sich selbst.
const AufgabenLage = lazy(() => import("./ChefAufgabenLage"));
// E-406 B3: „Mara heute“ — was Mara heute erledigt hat, Geld, Karten, wo jemand hängt, KI, Gelb zum Zurücknehmen.
const MaraHeute = lazy(() => import("./ChefMaraHeute"));
import {
  TrendingUp, TrendingDown, Users, Landmark, AlertTriangle, ArrowRight,
  Wallet, CalendarClock, Copy, PhoneOff, FileWarning, Sparkles,
} from "lucide-react";
// E-IT-E (08.10.2026): Akte-Links über den einen Helfer — ohne Kennung kein Link ins Leere.
import { akteLink } from "@/lib/akte-link";

const API = "/api/fiaon";

// ── Formate ────────────────────────────────────────────────────────────────
const eur = (cents: number) =>
  (cents / 100).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
const eurKurz = (cents: number) => {
  const v = cents / 100;
  if (Math.abs(v) >= 1000) return (v / 1000).toLocaleString("de-DE", { maximumFractionDigits: 1 }) + "k €";
  return v.toLocaleString("de-DE", { maximumFractionDigits: 0 }) + " €";
};
const zahl = (n: number) => n.toLocaleString("de-DE");
const monatsName = (m: string) => {
  const [j, mo] = m.split("-").map(Number);
  return new Date(j, mo - 1, 1).toLocaleDateString("de-DE", { month: "short" });
};

interface Lage {
  stand: string;
  geld: {
    /** E-343: Bank gegen Buchung. */
    abgleich?: { heute: { bankCents: number; gebuchtCents: number }; monat: { bankCents: number; gebuchtCents: number }; offenAnzahl: number; offenCents: number; stimmt: boolean } | null;
    eingangHeute: number; eingangWoche: number; eingangMonat: number;
    eingangVormonat: number; eingangJahr: number; eingangGesamt: number;
    ratenOffen: number; ratenUeberfaellig: number; ueberfaelligSumme: number;
    provOffen: number; provOffenSumme: number; abrechnungenOffen: number;
  };
  kunden: { menschenGesamt: number; zahlende: number; imPool: number; neuHeute: number; mandate: number; gesperrt: number };
  team: { teamAktiv: number; kontakteHeute: number; termineHeute: number; termineOhneErgebnis: number };
  klemmt: { zusageGebrochen: number; ohneTermin: number; dublettenVerdacht: number; nummerOhneLand: number };
  verlauf: { monat: string; cents: number; zahlungen: number }[];
  mitarbeiter: { id: number; name: string; rolle: string; satzBp: number; mandate: number; heute: number; provisionMonat: number }[];
  letzteZahlungen: { am: string; cents: number; referenz: string | null; rateNr: number; kunde: string; personId: number | null; paket: string | null; betreuer: string | null }[];
}

/**
 * Eine Zahl, die beim Erscheinen einmal hochzählt.
 * Nicht als Spielerei: Der Blick folgt der Bewegung und bleibt an der Zahl
 * hängen — genau dort, wo er hin soll. Danach ist Ruhe.
 */
function Hochzaehler({ ziel, dauer = 1100, formatieren }: {
  ziel: number; dauer?: number; formatieren: (n: number) => string;
}) {
  const [wert, setWert] = useState(0);
  const gelaufen = useRef(false);
  useEffect(() => {
    if (gelaufen.current) { setWert(ziel); return; }
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setWert(ziel); return; }
    gelaufen.current = true;
    const start = performance.now();
    let laeuft = true;
    const tick = (t: number) => {
      if (!laeuft) return;
      const p = Math.min(1, (t - start) / dauer);
      // Weiches Auslaufen — eine Zahl, die abrupt stoppt, wirkt wie ein Fehler.
      setWert(Math.round(ziel * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return () => { laeuft = false; };
  }, [ziel, dauer]);
  return <>{formatieren(wert)}</>;
}

/** Eine Glaskarte, die sich leicht zum Zeiger neigt. */
function Karte({ children, klasse = "", href, onClick }: {
  children: React.ReactNode; klasse?: string; href?: string; onClick?: () => void;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const neigen = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--kx", String(-y * 5));
    el.style.setProperty("--ky", String(x * 5));
    el.style.setProperty("--lx", `${(x + 0.5) * 100}%`);
    el.style.setProperty("--ly", `${(y + 0.5) * 100}%`);
  };
  const zurueck = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--kx", "0");
    el.style.setProperty("--ky", "0");
  };
  const inhalt = (
    <div ref={ref} className={`cl-karte ${klasse}`} onMouseMove={neigen} onMouseLeave={zurueck}>
      <span className="cl-glanz" aria-hidden="true" />
      {children}
    </div>
  );
  if (href) return <a href={href} className="cl-karte-link">{inhalt}</a>;
  if (onClick) return <button type="button" className="cl-karte-link" onClick={onClick}>{inhalt}</button>;
  return inhalt;
}

/** Der Sechs-Monats-Verlauf als ruhige Fläche. */
function Verlauf({ daten }: { daten: Lage["verlauf"] }) {
  const max = Math.max(1, ...daten.map((d) => d.cents));
  const punkte = daten.map((d, i) => ({
    x: daten.length > 1 ? (i / (daten.length - 1)) * 100 : 50,
    y: 100 - (d.cents / max) * 82 - 9,
    ...d,
  }));
  const linie = punkte.map((p) => `${p.x},${p.y}`).join(" ");
  const flaeche = `0,100 ${linie} 100,100`;
  return (
    <div className="cl-verlauf">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img"
           aria-label={`Zahlungseingang der letzten ${daten.length} Monate`}>
        <defs>
          <linearGradient id="clFlaeche" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1d1d1f" stopOpacity=".12" />
            <stop offset="100%" stopColor="#1d1d1f" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={flaeche} fill="url(#clFlaeche)" />
        <polyline points={linie} fill="none" stroke="#1d1d1f" strokeWidth="0.8"
                  vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
        {punkte.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={i === punkte.length - 1 ? 1.6 : 0.9}
                  fill={i === punkte.length - 1 ? "#1d1d1f" : "#8e8e93"} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <div className="cl-verlauf-achse">
        {daten.map((d) => (
          <span key={d.monat}>
            <b>{monatsName(d.monat)}</b>
            <em>{eurKurz(d.cents)}</em>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function ChefLagezimmer({ name }: { name: string | null }) {
  const [l, setL] = useState<Lage | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);

  useEffect(() => {
    let weg = false;
    fetch(`${API}/chef/lage`, { credentials: "include" })
      .then((r) => r.json())
      .then((j) => { if (weg) return; if (j?.ok) setL(j); else setFehler(j?.error || "Die Lage ließ sich nicht laden."); })
      .catch(() => { if (!weg) setFehler("Keine Verbindung zum Server."); });
    return () => { weg = true; };
  }, []);

  // ── DIE ANREDE (27.08.2026, Justin: „Guten Abend Herr Schwarzott, Ihre
  // Systeme stehen bereit") ─────────────────────────────────────────────────
  // Das Chefbuero hat genau drei Konten — die Anrede steht deshalb als kleine
  // Tafel hier, mit dem vollen Namen als ehrlichem Rueckfall fuer jeden, der
  // spaeter dazukommt (ein geratenes „Herr" waere schlimmer als keins).
  const ANREDE: Record<string, string> = {
    Justin: "Herr Schwarzott", Florentine: "Frau Lombardi", Daniel: "Herr Stripling",
  };
  const vorname = String(name || "").split(" ")[0];
  const anrede = ANREDE[vorname] || String(name || "").trim() || null;
  const stunde = new Date().getHours();
  const gruss = stunde < 11 ? "Guten Morgen" : stunde < 18 ? "Guten Tag" : "Guten Abend";
  // Standard-Ansicht ist das JAHR — „12.388 € im Monat" motiviert niemanden,
  // der weiss, dass das Jahr schon sechsstellig unterwegs ist.
  const [zeitraum, setZeitraum] = useState<"jahr" | "monat" | "woche">("jahr");

  // Der Vergleich zum Vormonat — auf den Tag heruntergerechnet, sonst
  // vergleicht man den halben August mit dem ganzen Juli.
  const trend = useMemo(() => {
    if (!l) return null;
    const tag = new Date().getDate();
    const tageVormonat = new Date(new Date().getFullYear(), new Date().getMonth(), 0).getDate();
    const anteilVormonat = l.geld.eingangVormonat * (tag / tageVormonat);
    if (anteilVormonat < 100) return null;
    const p = ((l.geld.eingangMonat - anteilVormonat) / anteilVormonat) * 100;
    return { prozent: Math.round(p), besser: p >= 0 };
  }, [l]);

  if (fehler) return <div className="cl-fehler" role="alert">{fehler}</div>;
  if (!l) return <div className="cl-laedt"><span /><span /><span /></div>;

  const klemmer = [
    { n: l.klemmt.zusageGebrochen, was: "gebrochene Zahlungszusagen", wo: "/chef/kundenliste?filter=ueberfaellig", Icon: FileWarning },
    { n: l.geld.ratenUeberfaellig, was: "überfällige Raten", wo: "/chef/s/zahlungen-verwalten", Icon: Wallet, extra: eur(l.geld.ueberfaelligSumme) },
    { n: l.klemmt.ohneTermin, was: "bezahlt, ohne Startgespräch", wo: "/chef/s/termine", Icon: CalendarClock },
    { n: l.team.termineOhneErgebnis, was: "Termine ohne Ergebnis", wo: "/chef/s/termine", Icon: PhoneOff },
    { n: l.geld.abrechnungenOffen, was: "Abrechnungen nie versendet", wo: "/chef/s/abrechnungen", Icon: FileWarning },
    { n: l.klemmt.dublettenVerdacht, was: "Verdacht auf Dubletten", wo: "/chef/s/dubletten", Icon: Copy },
    { n: l.klemmt.nummerOhneLand, was: "Nummern ohne Land", wo: "/chef/s/kunden?nummerOhneLand=1", Icon: PhoneOff },
  ].filter((k) => k.n > 0).sort((a, b) => b.n - a.n);

  return (
    <div className="cl">

      {/* ── Der Aufschlag: Begrüßung wie ein Systemstart, dann DIE Zahl ── */}
      <section className="cl-aufschlag">
        {/* E-345: Datum wie auf dem Sperrbildschirm — sichtbar nur mit der Apple-Bühne (chefbuero-apple.css). */}
        <p className="cl-datum">{new Date().toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" })}</p>
        <p className="cl-gruss belebt">
          <span className="cl-gruss-zeile">{anrede ? `${gruss}, ${anrede}.` : `${gruss}.`}</span>
          <span className="cl-gruss-status"><i aria-hidden="true" />Ihre Systeme stehen bereit.</span>
        </p>
        <div className="cl-zeitraum" role="tablist" aria-label="Zeitraum des Zahlungseingangs">
          {([["jahr", "Jährlich"], ["monat", "Monatlich"], ["woche", "Wöchentlich"]] as const).map(([k, t]) => (
            <button key={k} type="button" role="tab" aria-selected={zeitraum === k}
                    className={`cl-zeitraum-knopf${zeitraum === k ? " an" : ""}`}
                    onClick={() => setZeitraum(k)}>{t}</button>
          ))}
        </div>
        <p className="cl-label">
          {zeitraum === "jahr" ? `Zahlungseingang ${new Date().getFullYear()}`
            : zeitraum === "monat" ? "Zahlungseingang im laufenden Monat"
            : "Zahlungseingang der letzten 7 Tage"}
        </p>
        <h1 className="cl-riesenzahl" key={zeitraum}>
          <Hochzaehler
            ziel={zeitraum === "jahr" ? l.geld.eingangJahr : zeitraum === "monat" ? l.geld.eingangMonat : l.geld.eingangWoche}
            formatieren={eur} />
        </h1>
        <div className="cl-aufschlag-zeile">
          {zeitraum !== "monat" && (
            <span className="cl-pille still">Monat: <b>{eur(l.geld.eingangMonat)}</b></span>
          )}
          {trend && (
            <span className={`cl-pille trend${trend.besser ? " gut" : " schlecht"}`}>
              {trend.besser ? <TrendingUp size={14} strokeWidth={2.2} /> : <TrendingDown size={14} strokeWidth={2.2} />}
              <b>{trend.besser ? "+" : ""}{trend.prozent} %</b>
              <em>zum Vormonat, taggenau</em>
            </span>
          )}
          {l.geld.eingangHeute > 0 && (
            <span className="cl-pille heute">Heute bereits <b>{eur(l.geld.eingangHeute)}</b></span>
          )}
          {/* E-343: Stimmt die Zahl mit der Bank überein? Justin: „Ich muss mich darauf verlassen können." */}
          {l.geld.abgleich && (
            <span className="cl-pille still" title="Bank = Kundengeld-Eingänge auf dem Geschäftskonto heute; gebucht = derselbe Umsatz wie oben.">
              <span className="cl-abgleich-punkt" data-stimmt={l.geld.abgleich.stimmt ? "1" : "0"} />
              Bank heute <b>{eur(l.geld.abgleich.heute.bankCents)}</b> · gebucht <b>{eur(l.geld.abgleich.heute.gebuchtCents)}</b>
              {l.geld.abgleich.heute.bankCents === l.geld.abgleich.heute.gebuchtCents ? " ✓" : ""}
            </span>
          )}
          {l.geld.abgleich && l.geld.abgleich.offenAnzahl > 0 && (
            <a className="cl-pille still" href="/chef/s/konto">
              {l.geld.abgleich.offenAnzahl} {l.geld.abgleich.offenAnzahl === 1 ? "Eingang" : "Eingänge"} ({eur(l.geld.abgleich.offenCents)}) noch nicht zugebucht →
            </a>
          )}
        </div>
      </section>

      {/* ── Vier Kennzahlen ────────────────────────────────────────────── */}
      <section className="cl-vier">
        <Karte href="/chef/kundenliste?filter=zahlende" klasse="cl-kennzahl">
          <i><Users size={17} strokeWidth={1.75} /></i>
          <b><Hochzaehler ziel={l.kunden.zahlende} formatieren={zahl} /></b>
          <small>zahlende Kunden</small>
          <em>{zahl(l.kunden.menschenGesamt)} Menschen insgesamt</em>
        </Karte>
        <Karte href="/chef/team" klasse="cl-kennzahl">
          <i><Sparkles size={17} strokeWidth={1.75} /></i>
          <b><Hochzaehler ziel={l.kunden.mandate} formatieren={zahl} /></b>
          <small>Mandate</small>
          <em>{zahl(l.kunden.imPool)} warten im Kundenpool</em>
        </Karte>
        <Karte href="/chef/s/auszahlungen" klasse="cl-kennzahl">
          <i><Landmark size={17} strokeWidth={1.75} /></i>
          <b><Hochzaehler ziel={l.geld.provOffenSumme} formatieren={eur} /></b>
          <small>Provision, noch nicht ausgezahlt</small>
          <em>{zahl(l.geld.provOffen)} Positionen</em>
        </Karte>
        <Karte href="/chef/team" klasse="cl-kennzahl">
          <i><CalendarClock size={17} strokeWidth={1.75} /></i>
          <b><Hochzaehler ziel={l.team.kontakteHeute} formatieren={zahl} /></b>
          <small>dokumentierte Gespräche heute</small>
          <em>{zahl(l.team.termineHeute)} Termine stehen an</em>
        </Karte>
      </section>

      {/* ── Was klemmt — nur wenn es klemmt ────────────────────────────── */}
      {klemmer.length > 0 && (
        <section className="cl-block">
          <div className="cl-block-kopf">
            <h2><AlertTriangle size={17} strokeWidth={1.9} /> Was heute klemmt</h2>
            <small>Jede Zeile führt dorthin, wo man es löst.</small>
          </div>
          <div className="cl-klemmer">
            {klemmer.map((k) => (
              <a key={k.was} href={k.wo} className="cl-klemmzeile">
                <i><k.Icon size={16} strokeWidth={1.75} /></i>
                <b>{zahl(k.n)}</b>
                <span>{k.was}</span>
                {k.extra && <em>{k.extra}</em>}
                <ArrowRight size={15} strokeWidth={1.75} className="pfeil" />
              </a>
            ))}
          </div>
        </section>
      )}

      {/* ── E-397: Aufgaben & Ampel — statt 377 Meldungen in Meine Liste ─ */}
      <Suspense fallback={null}><AufgabenLage /></Suspense>

      {/* ── E-406 B3: Mara heute — was Mara selbst erledigt hat, und was Gelb ist (24 h zurück) ─ */}
      <Suspense fallback={null}><MaraHeute /></Suspense>

      {/* ── Verlauf und Team nebeneinander ─────────────────────────────── */}
      <div className="cl-zwei">
        <section className="cl-block">
          <div className="cl-block-kopf">
            <h2>Sechs Monate</h2>
            <small>Zahlungseingang je Monat</small>
          </div>
          <Verlauf daten={l.verlauf} />
        </section>

        <section className="cl-block">
          <div className="cl-block-kopf">
            <h2>Das Team heute</h2>
            <small>Gespräche, Mandate, Provision im Monat</small>
          </div>
          <div className="cl-team">
            {l.mitarbeiter.map((m) => (
              <a key={m.id} href={`/chef/s/team?agent=${m.id}`} className="cl-teamzeile">
                <span className="cl-avatar" aria-hidden="true">{m.name.split(" ").map((t) => t[0]).slice(0, 2).join("")}</span>
                <span className="cl-teamname">
                  <b>{m.name}</b>
                  <small>{m.mandate} Mandate · {(m.satzBp / 100).toLocaleString("de-DE")} %</small>
                </span>
                <span className="cl-teamzahl" title="dokumentierte Gespräche heute">
                  <b>{m.heute}</b><em>heute</em>
                </span>
                <span className="cl-teamzahl" title="Provision im laufenden Monat">
                  <b>{eurKurz(m.provisionMonat)}</b><em>Monat</em>
                </span>
              </a>
            ))}
          </div>
        </section>
      </div>

      {/* ── Die letzten Zahlungen ──────────────────────────────────────── */}
      <section className="cl-block">
        <div className="cl-block-kopf">
          <h2>Zuletzt eingegangen</h2>
          <small>Die zwölf jüngsten Zahlungen · <a href="/chef/zahlungen">alle ansehen</a></small>
        </div>
        <div className="cl-tab-huelle">
          {/* Am Handy (chefbuero-handy.css, .hk): je Zahlung eine Karte — Kunde und Betrag oben, der Rest leise darunter. */}
          <table className="cl-tab hk hk-kompakt">
            <thead>
              <tr><th>Eingang</th><th>Kunde</th><th>Paket</th><th>Rate</th><th>Betreuer</th><th className="r">Betrag</th></tr>
            </thead>
            <tbody>
              {l.letzteZahlungen.map((z, i) => (
                <tr key={i}>
                  <td className="cl-zeit">{new Date(z.am).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" })}</td>
                  <td className="hk-titel">{z.personId ? <a href={akteLink(z.personId, "chef") ?? undefined}>{z.kunde}</a> : z.kunde}</td>
                  <td className={`cl-leise${z.paket ? "" : " hk-leer"}`}>{z.paket ?? "—"}</td>
                  <td className={`cl-leise${z.rateNr > 0 ? "" : " hk-leer"}`} data-label="Rate">{z.rateNr > 0 ? `${z.rateNr}.` : "—"}</td>
                  <td className={`cl-leise${z.betreuer ? "" : " hk-leer"}`} data-label="Betreuer">{z.betreuer ?? "—"}</td>
                  <td className="r hk-wert"><b>{eur(z.cents)}</b></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── Der Postmeister, klein (02.09.2026): die Kurzlage des E-Mail-
          Agenten mit direktem Sprung in die Zentrale. ── */}
      <PostmeisterKlein />

      {/* ── Das Seitenverzeichnis (02.09.2026, Justin: „alle Seiten,
          perfekt sortiert") ── */}
      <Suspense fallback={null}><Seitenverzeichnis /></Suspense>

      <p className="cl-stand">
        Stand {new Date(l.stand).toLocaleString("de-DE", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Berlin" })} ·
        Alle Zahlen unmittelbar aus der Datenbank gezählt.
      </p>
    </div>
  );
}


// ── Der Postmeister im Kleinformat ──────────────────────────────────────────
function PostmeisterKlein() {
  const [lage, setLage] = useState<any | null>(null);
  useEffect(() => {
    let an = true;
    fetch(`${API}/admin/postmeister/lage`, { credentials: "include" })
      .then((r) => r.json()).then((j) => { if (an && j?.ok) setLage(j); }).catch(() => {});
    return () => { an = false; };
  }, []);
  const z = lage?.zahlen || {};
  const verbunden = !!lage;
  const anStatus = verbunden && lage?.an !== false;
  return (
    <section className="cl-block pm-klein">
      <a href="/chef/s/postmeister" className="pm-klein-innen">
        <span className={`pm-klein-puls${!verbunden ? " grau" : anStatus ? "" : " rot"}`} aria-hidden="true" />
        <span className="pm-klein-wer">
          <b>Der Postmeister</b>
          <small>{!verbunden ? "Lage wird geladen …" : anStatus ? "liest, ordnet und beantwortet die Postfächer" : "ANGEHALTEN — Not-Aus aktiv"}</small>
        </span>
        <span className="pm-klein-zahl"><b>{z.heute ?? 0}</b><em>Mails · 24 h</em></span>
        <span className="pm-klein-zahl"><b>{(Number(z.heute_auto) || 0) + (Number(z.von_hand) || 0)}</b><em>beantwortet</em></span>
        <span className={`pm-klein-zahl${Number(z.entwuerfe) > 0 ? " warte" : ""}`}><b>{z.entwuerfe ?? 0}</b><em>warten auf dich</em></span>
        <span className="pm-klein-pfeil" aria-hidden="true">→</span>
      </a>
      <style>{`
        .pm-klein-innen { display: flex; align-items: center; gap: 18px; padding: 4px 2px;
          text-decoration: none; color: inherit; flex-wrap: wrap; }
        .pm-klein-puls { width: 10px; height: 10px; border-radius: 6px; background: #30a46c;
          box-shadow: 0 0 14px rgba(48, 164, 108, .25); animation: pmKleinPuls 2.2s ease-in-out infinite; }
        .pm-klein-puls.rot { background: #e5484d; box-shadow: 0 0 14px rgba(229, 72, 77, .25); }
        .pm-klein-puls.grau { background: #aeaeb2; box-shadow: none; animation: none; }
        @keyframes pmKleinPuls { 0%,100% { transform: scale(1) } 50% { transform: scale(1.5); opacity: .6 } }
        .pm-klein-wer { flex: 1; min-width: 220px; }
        .pm-klein-wer b { display: block; font: 500 15px/1.2 'Inter', sans-serif; }
        .pm-klein-wer small { font: 400 12px/1.3 'Inter', sans-serif; opacity: .6; }
        .pm-klein-zahl { text-align: right; }
        .pm-klein-zahl b { display: block; font: 500 20px/1 'Inter', sans-serif; font-variant-numeric: tabular-nums; }
        .pm-klein-zahl em { font: 400 10.5px/1.3 'Inter', sans-serif; font-style: normal; opacity: .55; }
        .pm-klein-zahl.warte b { color: #8a5a00; }
        .pm-klein-pfeil { font-size: 20px; opacity: .5; transition: transform .2s ease, opacity .2s ease; }
        .pm-klein-innen:hover .pm-klein-pfeil { transform: translateX(4px); opacity: 1; }
        @media (prefers-reduced-motion: reduce) { .pm-klein-puls { animation: none } .pm-klein-pfeil { transition: none } }
      `}</style>
    </section>
  );
}
