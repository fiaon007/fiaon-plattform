// ═══════════════════════════════════════════════════════════════════════════
// KONTO-HILFE: jedes Feld im Antrag erklärt, ein Klick hilft dem Kunden (E-690, 31.12.2026)
//
// Justin: „irgendwas im Portal damit sie den Kunden bei JEDEN Feld helfen kann mit 1 klick“
//
// Steht in der Akte direkt unter „Konten & Karten“ (Office und Chefbüro, dasselbe Bauteil). Die Schritte sind wie im Formular sortiert,
// je Feld: englischer Name, Wert aus der Akte mit „Kopieren“ und EIN Knopf „Hilfe schicken“. Der Server wählt den Weg (WhatsApp, wenn das
// 24-Stunden-Fenster offen ist, sonst E-Mail) und trägt alles in den Verlauf ein. Unter „Mehr“: häufiger Fehler, der fertige Text, WhatsApp selbst öffnen.
// Texte und Felder: shared/fiaon-konto-felder.ts · Server: server/lib/fiaon-konto-hilfe.ts · Farben: Weiß, Grau, Graphit (kein Blau im Office).
//   basis   z. B. /api/fiaon/agent/global/auftraege/REF  oder  /api/fiaon/chef/global/mandate/REF
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useState } from "react";
import { KONTO_PARTNER, type KontoAnbieter } from "@shared/fiaon-konto-partner";
import { KONTO_SCHRITTE, KONTO_WENN, kontoFeldPasst, kontoHilfeNachricht, kontoHilfeZiel, type KontoHilfeFeld, type KontoHilfeGeschickt, type KontoHilfeStand } from "@shared/fiaon-konto-felder";
import "@/styles/konto-hilfe.css";

async function holen(url: string, body?: unknown): Promise<{ ok: boolean; status: number; j: any }> {
  try {
    const r = await fetch(url, { method: body === undefined ? "GET" : "POST", credentials: "include", ...(body === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }) });
    const j = await r.json().catch(() => null);
    return { ok: r.ok && !!j?.ok, status: r.status, j };
  } catch { return { ok: false, status: 0, j: null }; }
}
const fehlerText = (r: { status: number; j: any }) => String(r.j?.error || (r.status === 0 ? "Keine Verbindung. Es wurde nichts geschickt." : "Das hat nicht geklappt. Bitte noch einmal versuchen."));

/** „heute 14:02“ oder „30.12., 14:02“ — Berliner Zeit nur über formatToParts. */
function wann(iso: string): string {
  const teile = (d: Date) => Object.fromEntries(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d).map((p) => [p.type, p.value]));
  const a = teile(new Date(iso)), h = teile(new Date());
  return a.day === h.day && a.month === h.month ? `heute ${a.hour}:${a.minute}` : `${a.day}.${a.month}., ${a.hour}:${a.minute}`;
}
const WEG: Record<KontoHilfeGeschickt["weg"], string> = { whatsapp: "per WhatsApp", mail: "per E-Mail", selbst: "in WhatsApp geöffnet" };
const REIHE: { a: KontoAnbieter; titel: string }[] = [{ a: "airwallex", titel: "Konto" }, { a: "mercury", titel: "Kreditkarte" }];

export default function KontoHilfe({ basis, onGeschickt }: { basis: string; onGeschickt?: () => void }) {
  const [stand, setStand] = useState<KontoHilfeStand | null>(null);
  const [fehler, setFehler] = useState<{ status: number; text: string } | null>(null);
  const [wahl, setWahl] = useState<KontoAnbieter | null>(null);
  const [auf, setAuf] = useState<string | null>(null);
  const [mehr, setMehr] = useState<string | null>(null);
  const [suche, setSuche] = useState("");
  const [zeigen, setZeigen] = useState(false);
  const [laeuft, setLaeuft] = useState<string | null>(null);
  const [kopiert, setKopiert] = useState<string | null>(null);
  const [meldung, setMeldung] = useState<{ key: string; gut: boolean; text: string } | null>(null);

  const laden = useCallback(async () => {
    const r = await holen(`${basis}/konto-hilfe`);
    if (r.ok) { setStand(r.j.stand as KontoHilfeStand); setFehler(null); } else setFehler({ status: r.status, text: fehlerText(r) });
  }, [basis]);
  useEffect(() => { void laden(); }, [laden]);
  useEffect(() => { if (!meldung?.gut) return; const t = window.setTimeout(() => setMeldung(null), 6000); return () => window.clearTimeout(t); }, [meldung]);

  const a: KontoAnbieter = wahl ?? stand?.start ?? "airwallex";
  const treffer = useMemo(() => (suche.trim() ? KONTO_SCHRITTE[a].flatMap((s) => s.felder.filter((f) => kontoFeldPasst(f, suche)).map((f) => ({ s, f }))) : null), [a, suche]);

  // 403 = diese Person pflegt Konto und Karte hier nicht. Dann gibt es den Bereich nicht (wie bei den Konto-Knöpfen darüber).
  if (fehler?.status === 403) return null;
  if (fehler) return <section className="kh" data-fiaon="konto-hilfe"><p className="kh-meldung schlecht" role="alert">{fehler.text} <button type="button" className="kh-text-knopf" onClick={() => void laden()}>Nochmal laden</button></p></section>;
  if (!stand) return <section className="kh" data-fiaon="konto-hilfe" aria-busy="true"><div className="kh-laedt" /></section>;

  const kopieren = async (id: string, text: string) => {
    try { await navigator.clipboard.writeText(text); setKopiert(id); window.setTimeout(() => setKopiert((k) => (k === id ? null : k)), 1600); }
    catch { setMeldung({ key: id.split("|")[0], gut: false, text: "Nicht kopiert. Bitte den Text markieren und von Hand kopieren." }); }
  };
  const nachricht = (key: string) => kontoHilfeNachricht({ anbieter: a, ziel: kontoHilfeZiel(a, key)!, kunde: stand.kunde, absender: stand.absender, werte: stand.werte });
  const schicken = async (key: string, selbst: boolean) => {
    if (laeuft) return;
    // Das Fenster muss im Klick aufgehen, sonst hält der Browser es an.
    if (selbst && stand.waNummer) window.open(`https://wa.me/${stand.waNummer}?text=${encodeURIComponent(nachricht(key).whatsapp)}`, "_blank", "noopener");
    setLaeuft(key); setMeldung(null);
    const r = await holen(`${basis}/konto-hilfe/${a}/${key}`, { selbst });
    setLaeuft(null); setMeldung({ key, gut: r.ok, text: r.ok ? String(r.j.meldung) : fehlerText(r) });
    if (r.ok) { await laden(); onGeschickt?.(); }
  };
  const sperre = !stand.dran ? stand.dranSatz : a === "mercury" && !stand.mercuryFrei ? "Die Kreditkarte ist noch nicht freigegeben." : null;

  /** Rechts in jeder Zeile: der eine Knopf und wann die Hilfe zuletzt hinausging. */
  const tun = (k: string) => {
    const g = stand.geschickt[`${a}:${k}`];
    return (
      <div className="kh-tun">
        <button type="button" className="kh-senden" data-fiaon="konto-hilfe-senden" disabled={!!sperre || laeuft !== null || (!stand.kanal.weg && !stand.waNummer)} title={sperre ?? stand.kanal.satz}
                onClick={() => void schicken(k, !stand.kanal.weg)}>{laeuft === k ? "Wird geschickt …" : "Hilfe schicken"}</button>
        {g && <small>{wann(g.am)} {WEG[g.weg]}</small>}
      </div>
    );
  };
  const kundentext = (k: string) => {
    const text = nachricht(k).whatsapp;
    return (
      <div className="kh-vorschau">
        <span>Das bekommt der Kunde</span>
        <p>{text}</p>
        <div className="kh-reihe">
          <button type="button" className="kh-text-knopf" onClick={() => void kopieren(`${k}|text`, text)}>{kopiert === `${k}|text` ? "Kopiert" : "Text kopieren"}</button>
          {stand.waNummer && !sperre && <button type="button" className="kh-text-knopf" disabled={laeuft !== null} onClick={() => void schicken(k, true)}>In WhatsApp öffnen</button>}
        </div>
      </div>
    );
  };
  const melden = (k: string) => (meldung?.key === k ? <p className={`kh-meldung${meldung.gut ? "" : " schlecht"}`} role={meldung.gut ? "status" : "alert"}>{meldung.text}</p> : null);

  const feldZeile = (f: KontoHilfeFeld, wo?: string) => {
    const w = f.wert && f.quelle === "akte" ? stand.werte[f.wert] : null;
    const offen = mehr === f.key;
    return (
      <li key={f.key} className={`kh-feld${offen ? " auf" : ""}`} data-feld={f.key}>
        <div className="kh-name"><b lang="en">{f.en}</b><span>{f.de}{wo ? ` · ${wo}` : ""}</span></div>
        <div className="kh-wert">
          {w?.wert ? <div className="kh-reihe"><span className="kh-wert-text">{w.wert}</span><button type="button" className="kh-kopie" onClick={() => void kopieren(`${f.key}|wert`, w.wert!)}>{kopiert === `${f.key}|wert` ? "Kopiert" : "Kopieren"}</button></div>
            : f.quelle === "fest" ? <span className="kh-wert-text">{f.fest}</span>
            : <span className="kh-leer">{f.quelle === "selbst" ? "Trägt der Kunde selbst ein" : f.quelle === "kunde" ? "Weiß der Kunde" : w?.hinweis}</span>}
          <small>{f.eintragen}{w?.wert && w.hinweis ? ` ${w.hinweis}.` : ""}</small>
        </div>
        {tun(f.key)}
        <button type="button" className="kh-mehr" aria-expanded={offen} onClick={() => setMehr(offen ? null : f.key)}>{offen ? "Weniger" : "Mehr"}</button>
        {melden(f.key)}
        {offen && (
          <div className="kh-detail">
            <dl>
              <div><dt>Gemeint ist</dt><dd>{f.gemeint}</dd></div>
              <div><dt>Häufiger Fehler</dt><dd>{f.fehler}</dd></div>
              {f.woher && <div><dt>Gut zu wissen</dt><dd>{f.woher}</dd></div>}
              {f.beleg === "31.12." && <div><dt>Stand</dt><dd>So stand es am 31.12.2026 im Formular.</dd></div>}
            </dl>
            {kundentext(f.key)}
          </div>
        )}
      </li>
    );
  };

  return (
    <section className="kh" data-fiaon="konto-hilfe" aria-label="Konto-Hilfe">
      <header className="kh-kopf">
        <div><h4>Konto-Hilfe</h4><p>Jedes Feld im Antrag, einfach erklärt. Ein Klick schickt dem Kunden die Hilfe dazu.</p></div>
        {(stand.dran || zeigen) && (
          <div className="kh-wahl" role="group" aria-label="Welcher Antrag?">
            {REIHE.map((r) => <button key={r.a} type="button" aria-pressed={a === r.a} onClick={() => { setWahl(r.a); setAuf(null); setMehr(null); setMeldung(null); }}>{r.titel} <span>{KONTO_PARTNER[r.a].name}</span></button>)}
          </div>
        )}
      </header>
      {!stand.dran && <p className="kh-noch">{stand.dranSatz} {!zeigen && <button type="button" className="kh-text-knopf" onClick={() => setZeigen(true)}>Felder ansehen</button>}</p>}
      {(stand.dran || zeigen) && (
        <>
          <div className="kh-leiste">
            <input type="search" className="kh-suche" value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="Feld suchen, zum Beispiel address" aria-label="Feld suchen" />
            {stand.dran && <span className="kh-kanal">{sperre ?? stand.kanal.satz}</span>}
          </div>
          {treffer ? (
            treffer.length ? <ul className="kh-felder kh-treffer">{treffer.map(({ s, f }) => feldZeile(f, s.titel))}</ul>
              : <p className="kh-noch">Dieses Wort steht in keinem Feld. Frag den Kunden nach der Überschrift ganz oben auf der Seite.</p>
          ) : (
            <ol className="kh-schritte">
              {KONTO_SCHRITTE[a].map((s, i) => {
                const offen = auf === s.key, fertig = s.felder.filter((f) => stand.geschickt[`${a}:${f.key}`]).length;
                return (
                  <li key={`${a}-${s.key}`} className={offen ? "auf" : ""}>
                    <button type="button" className="kh-schritt" aria-expanded={offen} onClick={() => { setAuf(offen ? null : s.key); setMehr(null); }}>
                      <i aria-hidden="true">{i + 1}</i><b>{s.titel}</b><span lang="en">{s.en}</span><em>{s.felder.length} Felder{fertig ? ` · ${fertig}× geholfen` : ""}</em>
                    </button>
                    {offen && <div className="kh-innen"><p className="kh-satz">{s.satz}</p><ul className="kh-felder">{s.felder.map((f) => feldZeile(f))}</ul></div>}
                  </li>
                );
              })}
              <li className={auf === "wenn" ? "auf" : ""}>
                <button type="button" className="kh-schritt" aria-expanded={auf === "wenn"} data-fiaon="konto-hilfe-wenn" onClick={() => { setAuf(auf === "wenn" ? null : "wenn"); setMehr(null); }}>
                  <i aria-hidden="true">?</i><b>Was tun, wenn …</b><span>es klemmt</span><em>{KONTO_WENN.length} Fälle</em>
                </button>
                {auf === "wenn" && (
                  <ul className="kh-innen kh-felder">
                    {KONTO_WENN.map((f) => (
                      <li key={f.key} className={`kh-feld kh-fall${mehr === f.key ? " auf" : ""}`} data-feld={f.key}>
                        <div className="kh-name"><b>{f.titel}</b></div>
                        <ol className="kh-tun-liste">{f.tun.map((x) => <li key={x}>{x}</li>)}</ol>
                        {tun(f.key)}
                        <button type="button" className="kh-mehr" aria-expanded={mehr === f.key} onClick={() => setMehr(mehr === f.key ? null : f.key)}>{mehr === f.key ? "Weniger" : "Text ansehen"}</button>
                        {melden(f.key)}
                        {mehr === f.key && <div className="kh-detail">{kundentext(f.key)}</div>}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            </ol>
          )}
        </>
      )}
    </section>
  );
}
