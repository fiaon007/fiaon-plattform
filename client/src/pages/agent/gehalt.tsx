// ═══════════════════════════════════════════════════════════════════════════
// /agent/gehalt — Gehaltsrechner (23.08.2026, Justin: „was der Mitarbeiter wie
// verdient, wenn er X Kunden am Tag abschließt – cinematisch, High-End")
// · im neuen Office-Stil (E-567, 09.12.2026)
//
// Modell (E-036): Bonitätsmanager erhält SATZ % jeder bezahlten Rate seiner
// Kunden, 12 Monate, plus Boni. Haltequote wie im Plan §10.3 (80 % Rate 2,
// danach 92 % je Monat). Paketmix aus dem Kontoauszug Juli/August. Der Satz
// kommt später aus den Admin-Einstellungen (/api/fiaon/agent/provision-satz),
// Standard 25 %.
//
// E-567: Links die Annahmen (Regler), rechts DAS Ergebnis (die eine dunkle Stelle) — direkt daneben, damit man beim
// Schieben sieht, was passiert; unter jedem Regler-Block zusätzlich eine Live-Zeile (Monat 12 · erstes Jahr).
// Gerechnet wird wie bisher (rechne()), nur die Ordnung und das Aussehen sind neu.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Link } from "wouter";
import { AgentShell, api } from "./shared";
import { useNeueSeite, Seite, Seitenkopf, Karte } from "./office-neu/bausteine";
import { PAKETE } from "@shared/fiaon-pakete";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import "@/styles/office-rundgang.css";
import "@/styles/office-raum-wallet.css";

const MIX_STANDARD: Record<string, number> = { start: 69, pro: 108, ultra: 67, highend: 93 };
const BONI = [
  { titel: "Quartalsbonus", betrag: 500, wann: "≥ 85 % der Raten im eigenen Stamm pünktlich" },
  { titel: "100 aktive Kunden", betrag: 1500, wann: "einmalig, bei Erreichen" },
  { titel: "500 aktive Kunden", betrag: 5000, wann: "einmalig, bei Erreichen" },
];
const euro = (n: number) => n.toLocaleString("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

const SCHUFA_BONUS = 10; // E-042: 10 € je 74-€-SCHUFA-Zahlung im Onboarding
const REAKT_ANTEIL = 0.5; // E-042a: 50 % je reaktivierter Rate – NUR Altbestand (Kunden vor Office-Start); vorher: alle überfälligen Raten
/** Ziele des Rundgangs „Earnings“ (rundgaenge.ts: ".gh-bausteine", ".gh-boni") — stehen auf den Bausteinen und den Boni. */
const GH_BAUSTEINE = "gh-bausteine";
const GH_BONI = "gh-boni";

function rechne(proTag: number, satz: number, mix: Record<string, number>, reaktWoche: number, tage = 21, r2 = 0.8, halt = 0.92) {
  const n = Object.values(mix).reduce((a, b) => a + b, 0) || 1;
  const avg = Object.entries(mix).reduce((s, [k, c]) => s + (PAKETE.find((p) => p.key === k)?.preisCents ?? 0) * c, 0) / n / 100;
  const proMonat = proTag * tage; const monate: { m: number; geld: number; aktiv: number }[] = [];
  const schufaMonat = proMonat * SCHUFA_BONUS;               // jeder neue Kunde zahlt die 74 € im Onboarding
  const reaktMonat = reaktWoche * 4.33 * avg * REAKT_ANTEIL; // Reaktivierungen: 50 % der zurückgeholten Rate
  for (let m = 1; m <= 12; m++) {
    let geld = schufaMonat + reaktMonat, aktiv = 0;
    for (let alter = 0; alter < m; alter++) { const anteil = alter === 0 ? 1 : r2 * Math.pow(halt, alter - 1); geld += proMonat * anteil * avg * satz; aktiv += proMonat * anteil; }
    monate.push({ m, geld, aktiv });
  }
  return { avg, proMonat, schufaMonat, reaktMonat, monate, jahr: monate.reduce((s, x) => s + x.geld, 0) };
}

/** Wie weit ein Regler steht (für die gefüllte Spur links vom Knopf). */
const spur = (wert: number, min: number, max: number): CSSProperties => ({ ["--anteil" as any]: `${((wert - min) / (max - min || 1)) * 100}%` });

export default function AgentGehaltPage() { return <AgentShell><GehaltInnen /></AgentShell>; }

function GehaltInnen() {
  useNeueSeite("Earnings");
  const [basisSatz, setBasisSatz] = useState(0.25);
  const [satzFehlt, setSatzFehlt] = useState(false);
  const [satzLaedt, setSatzLaedt] = useState(false);
  const [zertifikat, setZertifikat] = useState(false); // Academy bestanden → +5 Punkte (E-040)
  const [proTag, setProTag] = useState(5);
  const [reaktWoche, setReaktWoche] = useState(0);
  const [mix, setMix] = useState<Record<string, number>>(MIX_STANDARD);
  // E-567: Kommt der Satz nicht, steht es da (vorher rechnete die Seite still mit 25 %).
  const satzLaden = useCallback(() => {
    setSatzLaedt(true);
    api("/agent/provision-satz").then((r) => { if (r.ok && r.json?.satz) { setBasisSatz(Number(r.json.satz)); setSatzFehlt(false); } else setSatzFehlt(true); })
      .catch(() => setSatzFehlt(true)).finally(() => setSatzLaedt(false));
  }, []);
  useEffect(satzLaden, [satzLaden]);
  // Fix-Runde 1: Klappt „Nochmal laden“, verschwindet der Knopf — der Fokus geht dann auf die Bausteine (dort steht der
  // geladene Satz), nicht ins Leere. Steht der Fokus woanders, bleibt er.
  const bausteineRef = useRef<HTMLElement>(null);
  const warFehler = useRef(false);
  useEffect(() => {
    if (satzFehlt) { warFehler.current = true; return; }
    if (!warFehler.current) return;
    warFehler.current = false;
    window.requestAnimationFrame(() => { const a = document.activeElement; if (!a || a === document.body) bausteineRef.current?.focus({ preventScroll: true }); });
  }, [satzFehlt]);
  const satz = basisSatz + (zertifikat ? 0.05 : 0);
  const e = useMemo(() => rechne(proTag, satz, mix, reaktWoche), [proTag, satz, mix, reaktWoche]);
  const max = Math.max(...e.monate.map((x) => x.geld), 1);
  const m12 = e.monate[11], m6 = e.monate[5], m3 = e.monate[2], m1 = e.monate[0];
  const mixSumme = Object.values(mix).reduce((a, b) => a + b, 0) || 1;
  // Die Live-Zeile steht zweimal (unter den Annahmen und unter dem Paketmix). Angesagt wird sie nur EINMAL (Fix-Runde 1:
  // vorher meldete der Vorleser jede Regler-Bewegung doppelt) — die zweite Kopie ist normaler Text.
  const live = (ansagen: boolean) => (
    <p className="r-wallet-live" aria-live={ansagen ? "polite" : undefined}>Monat 12: <b>{euro(m12.geld)}</b> · erstes Jahr: <b>{euro(e.jahr)}</b></p>
  );

  return (
    <Seite className="r-wallet r-wallet-rechner gh">
      <Seitenkopf
        auge={`Earnings · ${Math.round(satz * 100)} % je Rate`}
        titel="Was du verdienst, wenn du dranbleibst."
        unter="Schieb die Regler – das Ergebnis siehst du sofort, Monat für Monat."
        tun={<Link href="/agent/wallet" className="on-leise-knopf">Dein Guthaben im Wallet <span aria-hidden="true">›</span></Link>}
      />
      {satzFehlt && (
        <p className="on-hinweis r-wallet-zeile-hinweis" role="alert">
          <i className="on-punkt-farbe rot" aria-hidden="true" />
          <span className="on-fehlertext">Dein Provisionssatz ließ sich gerade nicht laden – gerechnet wird mit {Math.round(basisSatz * 100)} %.</span>
          <button type="button" className="on-text-knopf" aria-busy={satzLaedt || undefined} onClick={() => { if (!satzLaedt) satzLaden(); }}>{satzLaedt ? "Lädt …" : "Nochmal laden"}</button>
        </p>
      )}

      <section ref={bausteineRef} tabIndex={-1} className={`r-wallet-bausteine ${GH_BAUSTEINE}`} aria-label="Die Bausteine deiner Vergütung">
        {[
          [`${Math.round(satz * 100)} %`, "je bezahlter Paket-Rate", "ab der Startzahlung, 12 Monate, auch Verlängerung"],
          [`${SCHUFA_BONUS} €`, "je SCHUFA-Zahlung (74 €)", "Ziel jedes Onboarding-Termins; entfällt, wenn schon bezahlt"],
          ["50 %", "je Rate aus dem Altbestand", "überfällige Altkunden weich zurückholen – die halbe Rate gehört dir"],
          ["+5 %", "mit Academy-Zertifikat", "Zertifizierter Bonitätsmanager: dauerhaft auf alle Raten"],
        ].map(([z, t, u], i) => (
          <div key={String(t)} className="on-kennzahl r-wallet-baustein" style={{ ["--i" as any]: i }}><b>{z}</b><span>{t}</span><small>{u}</small></div>
        ))}
      </section>

      {/* Fix-Runde 1: zwei unabhängige Spalten (links Annahmen + Paketmix, rechts Ergebnis + Boni) statt eines gekoppelten
          Rasters — vorher entstanden Löcher von 80 und 260 px. Unter 1100 px eine Spalte: Annahmen, Ergebnis, Paketmix, Boni. */}
      <div className="r-wallet-rechner-flaeche">
        <div className="r-wallet-spalte">
          <Karte className="r-wallet-annahmen" titel="Deine Annahmen" hinweis="Vorbelegt mit dem Mindestziel von 5 Abschlüssen am Tag." i={4}>
            <div className="r-wallet-regler">
              <div className="r-wallet-regler-kopf">
                <label htmlFor="r-wallet-protag">Abschlüsse pro Tag</label>
                <span className="r-wallet-regler-zahl" aria-hidden="true">{proTag}</span>
              </div>
              <input id="r-wallet-protag" className="r-wallet-schieber" type="range" min={1} max={50} step={1} value={proTag} style={spur(proTag, 1, 50)}
                     onChange={(ev) => setProTag(Number(ev.target.value))} aria-label="Abschlüsse pro Tag" aria-valuetext={`${proTag} Abschlüsse pro Tag`} />
              <div className="r-wallet-skala" aria-hidden="true">{[1, 5, 10, 20, 30, 40, 50].map((n) => <span key={n} className={n === 5 ? "ziel" : ""} style={{ left: `${((n - 1) / 49) * 100}%` }}>{n}{n === 5 ? " · Min." : ""}</span>)}</div>
              <p className="r-wallet-leise r-wallet-regler-satz">{e.proMonat.toLocaleString("de-DE")} Abschlüsse im Monat (21 Arbeitstage) · Ø Rate {e.avg.toFixed(2).replace(".", ",")} € nach eurem echten Paketmix · Haltequote 80 % ab Rate 2, danach 92 % je Monat · dazu {euro(e.schufaMonat)} SCHUFA-Boni im Monat</p>
            </div>
            <div className="r-wallet-nebenregler">
              <label className="r-wallet-schalter">
                <input type="checkbox" checked={zertifikat} onChange={(ev) => setZertifikat(ev.target.checked)} />
                <span className="r-wallet-schalter-spur" aria-hidden="true"><i /></span>
                <span className="r-wallet-schalter-text">Mit Academy-Zertifikat rechnen <small>({Math.round((basisSatz + 0.05) * 100)} % statt {Math.round(basisSatz * 100)} %)</small></span>
              </label>
              <div className="r-wallet-regler klein">
                <div className="r-wallet-regler-kopf">
                  <label htmlFor="r-wallet-reakt">Reaktivierungen pro Woche <small>Altbestand – überfällige Altkunden, die zahlen</small></label>
                  <span className="r-wallet-regler-wert">{reaktWoche} · {euro(e.reaktMonat)}/Monat</span>
                </div>
                <input id="r-wallet-reakt" className="r-wallet-schieber" type="range" min={0} max={25} value={reaktWoche} style={spur(reaktWoche, 0, 25)}
                       onChange={(ev) => setReaktWoche(Number(ev.target.value))} aria-valuetext={`${reaktWoche} Reaktivierungen pro Woche`} />
              </div>
            </div>
            {live(true)}
          </Karte>
          <Karte className="r-wallet-mixkarte" titel="Paketmix – was deine Kunden kaufen" hinweis="Vorbelegt mit dem echten Mix aus Juli/August. Verschiebe, was du erwartest." i={5}
                 rechts={<span className="r-wallet-mix-schnitt">Ø {e.avg.toFixed(2).replace(".", ",")} €</span>}>
            <div className="r-wallet-mix">
              {PAKETE.filter((p) => p.abo && p.art === "privat").map((p) => (
                <div key={p.key} className="r-wallet-regler klein">
                  <div className="r-wallet-regler-kopf">
                    <label htmlFor={`r-wallet-mix-${p.key}`}>{p.label.replace("FIAON ", "").replace(" (Standard)", "")} · {(p.preisCents / 100).toFixed(2).replace(".", ",")} € <small>{((p.preisCents / 100) * satz).toFixed(2).replace(".", ",")} € je Rate für dich</small></label>
                    <span className="r-wallet-regler-wert">{Math.round(((mix[p.key] ?? 0) / mixSumme) * 100)} %</span>
                  </div>
                  <input id={`r-wallet-mix-${p.key}`} className="r-wallet-schieber" type="range" min={0} max={200} value={mix[p.key] ?? 0} style={spur(mix[p.key] ?? 0, 0, 200)}
                         onChange={(ev) => setMix({ ...mix, [p.key]: Number(ev.target.value) })} aria-valuetext={`${Math.round(((mix[p.key] ?? 0) / mixSumme) * 100)} Prozent`} />
                </div>
              ))}
            </div>
            {live(false)}
          </Karte>
        </div>

        <div className="r-wallet-spalte">
          {/* Die eine dunkle Stelle: das Ergebnis — direkt neben den Reglern. */}
          <section className="r-wallet-ergebnis" aria-label="Dein Ergebnis" style={{ ["--i" as any]: 6 }}>
            <span className="r-wallet-aktion-auge">Dein Monatseinkommen in Monat 12</span>
            <b className="r-wallet-ergebnis-zahl">{euro(m12.geld)}</b>
            <small className="r-wallet-aktion-unter">{Math.round(m12.aktiv).toLocaleString("de-DE")} zahlende Kunden</small>
            <div className="r-wallet-ergebnis-monate">
              {[["Monat 1", m1.geld, "erste Startzahlungen"], ["Monat 3", m3.geld, `${Math.round(m3.aktiv).toLocaleString("de-DE")} zahlende Kunden`], ["Monat 6", m6.geld, `${Math.round(m6.aktiv).toLocaleString("de-DE")} zahlende Kunden`]].map(([t, g, u]) => (
                <div key={String(t)}><span>{t}</span><b>{euro(Number(g))}</b><small>{u}</small></div>
              ))}
            </div>
            <div className="r-wallet-kurve-kopf">
              <span>Dein Monatseinkommen wächst mit jedem Kunden, der bleibt.</span>
              <span>Im ersten Jahr gesamt: <b>{euro(e.jahr)}</b></span>
            </div>
            <div className="r-wallet-kurve" role="img" aria-label={`Monatseinkommen von Monat 1 (${euro(m1.geld)}) bis Monat 12 (${euro(m12.geld)})`}>
              {e.monate.map((x) => (
                <div key={x.m} className="r-wallet-kurve-spalte" title={`Monat ${x.m}: ${euro(x.geld)}`}>
                  <div className="r-wallet-kurve-wert" style={{ height: `${Math.max(4, (x.geld / max) * 100)}%`, ["--i" as any]: x.m }}><em>{euro(x.geld)}</em></div>
                  <span>{x.m}</span>
                </div>
              ))}
            </div>
          </section>
          <Karte titel="Dazu kommen Boni" hinweis="Für Qualität und Bindung – nicht für Anrufe." i={7} className={`r-wallet-bonikarte ${GH_BONI}`}>
            <div className="r-wallet-boni">
              {BONI.map((b) => <div key={b.titel} className="r-wallet-bonus"><b>{euro(b.betrag)}</b><span>{b.titel}</span><small>{b.wann}</small></div>)}
            </div>
          </Karte>
        </div>
      </div>

      <section className="r-wallet-regeln" aria-label="Die Regeln">
        <div style={{ ["--i" as any]: 8 }}><h3>Ausgezahlt wird, was angekommen ist.</h3><p>Provision entsteht nur auf bankbestätigte Eingänge – die erste Zahlung eines Kunden ist immer eine direkte Überweisung. Den Stand siehst du jederzeit im Wallet. Ausgezahlt wird ab dem 15. jeden Monats.</p><Link href="/agent/wallet" className="on-text-knopf r-wallet-regel-link">Zum Wallet <span aria-hidden="true">›</span></Link></div>
        <div style={{ ["--i" as any]: 9 }}><h3>Dein Kunde bleibt dein Kunde.</h3><p>Vom ersten Gespräch bis zur zwölften Rate – und in der Verlängerung. Wer gut betreut, verdient länger.</p></div>
        <div style={{ ["--i" as any]: 10 }}><h3>Kein Deckel.</h3><p>Deine Kunden bleiben deine Kunden – egal wie viele. Wächst dein Stamm über das, was du allein betreuen kannst, bekommst du Unterstützung, keine Abzüge.</p></div>
      </section>
      <p className="r-wallet-leise r-wallet-fusszeile">Rechenmodell, keine Zusage: Die Zahlen hängen von deinen Abschlüssen, dem Paketmix und der Zahlungstreue deiner Kunden ab. Der Provisionssatz wird von der Geschäftsführung festgelegt und gilt ab Freigabe des neuen Office.</p>
      {/* E-567: Earnings erklärt sich jetzt selbst (Regel E-063) — RUNDGANG_GEHALT war angelegt, aber nie eingebaut. */}
      <Rundgang raum="gehalt" titel={RUNDGAENGE.gehalt.titel} schritte={RUNDGAENGE.gehalt.schritte} />
    </Seite>
  );
}
