// ═══════════════════════════════════════════════════════════════════════════
// /vertrag-bestaetigen/:token — DERSELBE VERTRAG FÜR JEDEN ABSCHLUSSWEG (19.10.2026, E-398)
//
// Wer nicht über /antrag-neu bestellt hat (Anlage durch den Betreuer, alter
// Antrag), bekommt per Mail einen persönlichen Link hierher: derselbe
// Vertragstext wie in /antrag-neu, dieselbe Übersicht über dem Knopf, derselbe
// AGB-Haken und Sofort-Haken, danach die Vertragsbestätigung mit PDF.
//   · abschluss    — unterschreiben + „Zahlungspflichtig annehmen“ (wortgleich /antrag-neu)
//   · bestaetigung — bestehender Vertrag + „Zahlungspflichtig bestellen“ (EuGH C-400/22, Entwurf LEXR)
// Server: server/lib/fiaon-vertrag-bestaetigen.ts.
// E-699 (01.01.2027): helles Blatt wie die Rechtsseiten (styles/privat-recht.css, Abschnitt „Vertrag annehmen“); Wortlaut und Ablauf unverändert.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from "react";
import { useParams } from "wouter";
import GlassNav from "@/components/GlassNav";
import PremiumFooter from "@/components/PremiumFooter";
import { useDokument } from "@/components/site/privat/rollen";
import "@/styles/global-tokens.css";
import "@/styles/global-ueberfahrt-schrift.css";
import "@/styles/privat-recht.css";

interface Stand {
  ok: boolean; grund?: "unbekannt" | "fertig" | "beendet" | "kein_paket"; error?: string;
  modus?: "abschluss" | "bestaetigung"; name?: string;
  paket?: { key: string; name: string; rateCents: number; gesamtCents: number; limits: number[] };
  limitVorschlag?: number; bestelltAm?: string | null; angenommenAm?: string | null;
  fassungen?: { agb: string; vertrag: string; leistung: string }; knopf?: string; haken?: { agb: string; sofort: string };
}

const eur = (c: number) => `${(c / 100).toLocaleString("de-DE", { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 })} €`;
const tag = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleDateString("de-DE", { timeZone: "Europe/Berlin" }) : "");

/** Ein schlichtes Unterschriftsfeld — gezeichnet oder (Knopf) mit dem eigenen Namen geschrieben. */
function Unterschrift({ name, onPng }: { name: string; onPng: (png: { daten: string; getippt: boolean } | null) => void }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const zieht = useRef(false);
  const punkte = useRef(0);
  const vorbereiten = () => {
    const c = cv.current; if (!c) return null;
    const r = c.getBoundingClientRect();
    if (c.width !== Math.round(r.width * 2)) { c.width = Math.round(r.width * 2); c.height = Math.round(r.height * 2); }
    const g = c.getContext("2d")!; g.lineWidth = 3.2; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#0f172a";
    return { c, g, r };
  };
  const pos = (e: React.PointerEvent) => { const r = cv.current!.getBoundingClientRect(); return { x: (e.clientX - r.left) * 2, y: (e.clientY - r.top) * 2 }; };
  const leeren = () => { const v = vorbereiten(); if (v) v.g.clearRect(0, 0, v.c.width, v.c.height); punkte.current = 0; onPng(null); };
  const tippen = () => {
    const v = vorbereiten(); if (!v || !name.trim()) return;
    v.g.clearRect(0, 0, v.c.width, v.c.height);
    v.g.fillStyle = "#0f172a"; v.g.font = `italic ${Math.round(v.c.height * 0.36)}px 'Brush Script MT', 'Segoe Script', cursive`;
    v.g.textBaseline = "middle"; v.g.fillText(name.trim(), v.c.width * 0.06, v.c.height * 0.55, v.c.width * 0.88);
    punkte.current = 99; onPng({ daten: v.c.toDataURL("image/png"), getippt: true });
  };
  return (
    <div>
      <div className="rt-unterschrift">
        <canvas ref={cv} style={{ width: "100%", height: "100%", display: "block" }} aria-label="Unterschriftsfeld" role="img"
          onPointerDown={(e) => { const v = vorbereiten(); if (!v) return; zieht.current = true; (e.target as Element).setPointerCapture?.(e.pointerId); const p = pos(e); v.g.beginPath(); v.g.moveTo(p.x, p.y); }}
          onPointerMove={(e) => { if (!zieht.current) return; const g = cv.current!.getContext("2d")!; const p = pos(e); g.lineTo(p.x, p.y); g.stroke(); punkte.current++; }}
          onPointerUp={() => { zieht.current = false; if (punkte.current > 8) onPng({ daten: cv.current!.toDataURL("image/png"), getippt: false }); }}
          onPointerCancel={() => { zieht.current = false; }} />
      </div>
      <div className="rt-wege">
        <button type="button" className="rt-leise" onClick={tippen}>Mit meinem Namen unterschreiben</button>
        <button type="button" className="rt-leise" onClick={leeren}>Neu unterschreiben</button>
      </div>
    </div>
  );
}

export default function VertragBestaetigenPage() {
  const { token = "" } = useParams<{ token: string }>();
  useDokument(true);
  const [stand, setStand] = useState<Stand | null>(null);
  const [limit, setLimit] = useState<number>(0);
  const [agb, setAgb] = useState(false);
  const [sofort, setSofort] = useState(false);
  const [png, setPng] = useState<{ daten: string; getippt: boolean } | null>(null);
  const [vertrag, setVertrag] = useState<string | null>(null);
  const [vertragOffen, setVertragOffen] = useState(false);
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [fertig, setFertig] = useState<string | null>(null);

  useEffect(() => { if (fertig) window.scrollTo(0, 0); }, [fertig]);
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Ihr Vertrag – FIAON";
    fetch(`/api/fiaon/vertrag-bestaetigen/${encodeURIComponent(token)}/stand`).then((r) => r.json()).then((s: Stand) => {
      setStand(s);
      if (s.limitVorschlag) setLimit(s.limitVorschlag);
    }).catch(() => setStand({ ok: false, error: "Der Vertrag konnte gerade nicht geladen werden." }));
  }, [token]);

  useEffect(() => {
    if (!vertragOffen || !limit) return;
    let weg = false;
    fetch(`/api/fiaon/vertrag-bestaetigen/${encodeURIComponent(token)}/vertrag?limit=${limit}&sofort=${sofort ? 1 : 0}`)
      .then((r) => r.json()).then((d) => { if (!weg) setVertrag(d?.html ?? null); }).catch(() => {});
    return () => { weg = true; };
  }, [vertragOffen, limit, sofort, token]);

  async function annehmen() {
    if (!stand?.ok || laeuft) return;
    setFehler(null);
    if (!agb) { setFehler("Bitte setzen Sie den Haken bei den AGB."); return; }
    if (stand.modus === "abschluss" && !png) { setFehler("Bitte unterschreiben Sie im Feld."); return; }
    setLaeuft(true);
    try {
      const r = await fetch(`/api/fiaon/vertrag-bestaetigen/${encodeURIComponent(token)}/annehmen`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ limit, sofort, hakenAgb: agb, knopf: stand.knopf, fassungen: stand.fassungen,
          unterschrift: png ? { png: png.daten, getippt: png.getippt } : null }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d?.ok) { setFehler(d?.error || "Das hat gerade nicht geklappt. Bitte versuchen Sie es gleich noch einmal."); return; }
      setFertig(d.angenommenAm);
    } catch {
      setFehler("Keine Verbindung. Bitte versuchen Sie es gleich noch einmal.");
    } finally { setLaeuft(false); }
  }

  const rahmen = (inhalt: React.ReactNode) => (
    <div className="rt">
      <GlassNav />
      <main className="rt-rahmen vertrag">{inhalt}</main>
      <PremiumFooter />
    </div>
  );

  if (!stand) return rahmen(<p className="rt-zusatz">Ihr Vertrag wird geladen …</p>);
  if (fertig || stand.grund === "fertig") {
    return rahmen(
      <section className="rt-kopf" data-vertrag="fertig">
        <h1>Vielen Dank – Ihr Vertrag ist gespeichert</h1>
        <p className="rt-zusatz">
          {fertig ? `Gespeichert am ${tag(fertig)}.` : `Schon erledigt am ${tag(stand.angenommenAm)}.`} Ihren Vertrag mit Leistungsbeschreibung und
          Widerrufsbelehrung bekommen Sie per E-Mail als PDF. Sie finden ihn außerdem in Ihrem Kundenbereich.
        </p>
      </section>,
    );
  }
  if (!stand.ok) {
    return rahmen(
      <section className="rt-kopf" data-vertrag="fehler">
        <h1>{stand.grund === "beendet" ? "Dieser Vertrag ist beendet" : "Dieser Link passt nicht"}</h1>
        <p className="rt-zusatz">{stand.grund === "beendet" ? "Es gibt nichts mehr zu bestätigen." : (stand.error || "Bitte schreiben Sie uns an support@fiaon.com – wir schicken Ihnen einen neuen Link.")}</p>
      </section>,
    );
  }

  const p = stand.paket!;
  const best = stand.modus === "bestaetigung";
  return rahmen(
    <>
      <div className="rt-kopf">
        <h1>{best ? "Ihr Vertrag – bitte bestätigen" : "Ihr Vertrag"}</h1>
        <p className="rt-zusatz">
          {best
            ? `Guten Tag ${stand.name}, Sie haben am ${tag(stand.bestelltAm)} das Paket ${p.name} bestellt. Hier ist Ihr Vertrag vollständig. An Paket, Rate und Laufzeit ändert sich nichts.`
            : `Guten Tag ${stand.name}, für Sie ist das Paket ${p.name} angelegt. Bitte lesen Sie Ihren Vertrag und nehmen Sie ihn mit Ihrer Unterschrift an.`}
        </p>
      </div>
      <section className="rt-formular" data-vertrag="formular">
        {/* Die Übersicht direkt über dem Knopf (§ 312j Abs. 2 BGB) */}
        <h2>Ihre Bestellung</h2>
        <dl className="rt-posten">
          <div><dt>Paket</dt><dd>{p.name}</dd></div>
          <div><dt>Monatlicher Betrag</dt><dd>{eur(p.rateCents)}</dd></div>
          <div><dt>Laufzeit</dt><dd>12 Monate, zusammen {eur(p.gesamtCents)}; danach monatlich kündbar</dd></div>
          <div><dt>Zahlung</dt><dd>Überweisung, monatlich im Voraus</dd></div>
        </dl>
        <label htmlFor="vb-limit" className="rt-etikett">Ihr Ziel-Limit (Ihre Angabe)</label>
        <select id="vb-limit" value={limit} onChange={(e) => setLimit(Number(e.target.value))} className="rt-auswahl">
          {p.limits.map((l) => <option key={l} value={l}>{eur(l * 100)}</option>)}
        </select>
        <p className="rt-wege">
          <button type="button" className="rt-leise" aria-expanded={vertragOffen} onClick={() => setVertragOffen(!vertragOffen)}>{vertragOffen ? "Vertrag ausblenden" : "Vollständigen Vertrag lesen"}</button>
          <a href={`/agb/${stand.fassungen!.agb}`} target="_blank" rel="noopener">AGB</a>
          <a href="/widerrufsbelehrung" target="_blank" rel="noopener">Widerrufsbelehrung</a>
        </p>
        {vertragOffen ? (
          <div className="rt-vertragstext" data-vertrag="text" tabIndex={0}>
            {vertrag ? <div dangerouslySetInnerHTML={{ __html: vertrag }} /> : "Der Vertrag wird geladen …"}
          </div>
        ) : null}
        <label className="rt-haken">
          <input type="checkbox" checked={agb} onChange={(e) => setAgb(e.target.checked)} />
          <span>{stand.haken!.agb}</span>
        </label>
        <label className="rt-haken">
          <input type="checkbox" checked={sofort} onChange={(e) => setSofort(e.target.checked)} />
          <span>{stand.haken!.sofort} <i>(freiwillig)</i></span>
        </label>
        {!best ? (
          <div>
            <div className="rt-etikett">Ihre Unterschrift</div>
            <Unterschrift name={stand.name ?? ""} onPng={setPng} />
          </div>
        ) : null}
        {fehler ? <p role="alert" className="rt-fehler">{fehler}</p> : null}
        <button type="button" disabled={laeuft} onClick={() => void annehmen()}
          className="rt-knopf breit">
          {laeuft ? "Wird gespeichert …" : stand.knopf}
        </button>
        <p className="klein">
          {eur(p.rateCents)} im Monat für 12 Monate (zusammen {eur(p.gesamtCents)}). Bereits gezahlte Beträge zählen mit. Als Verbraucher können Sie den Vertrag binnen vierzehn Tagen widerrufen; Einzelheiten stehen in der Widerrufsbelehrung. Vertrag, Bestätigung und Widerrufsbelehrung kommen sofort per <span className="nummer">E-Mail</span>.
        </p>
      </section>
    </>,
  );
}
