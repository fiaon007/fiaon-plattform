// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — NACH DEM KNOPF „PRÜFUNG STARTEN“ IM META-FORMULAR (Register E-599, 18.12.2026; E-665, 30.12.2026)
//
// /gb (Danke-Knopf) führt hierher, wenn die Selbst-Prüfung an ist. Die Seite fragt den Server (GET /selbst-pruefung/bereit):
//   „pruefung“ → sofort in die Prüfung dieses Leads · „warten“ → gleich noch einmal · „kalender“ → wie bisher /#gespraech
//   „handy“ (E-665) → Meta hat keine Kennung mitgegeben: Der Lead gibt seine Handynummer ein, der Code aus der SMS öffnet seine Prüfung.
// Gestaltung wie die geführte Prüfung (ph-…): Der Lead merkt keinen Bruch zwischen Bereit-Seite und erstem Schritt.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState, type FormEvent } from "react";
import { PRUEF_TEXTE as T } from "@shared/fiaon-pruef-phasen";
import { navigate } from "wouter/use-browser-location";
import { Haken, Marke, Schloss } from "@/pages/business-pruefung-phasen";
import { useWegKleid } from "@/lib/weg-kleid";
import { seitenWechsel } from "@/lib/seiten-wechsel";
import "@/styles/business-pruefung-phasen.css";

// E-683: Wer hier Hilfe sucht, kommt direkt zum Kalender (ohne „Zuerst Ihre Prüfung“).
const KALENDER = "/?hilfe=1#gespraech";
const B = T.bereit;
type Antwort = { ok: boolean; j: any };
/** Der Weg zum Server — die Vorführung (E-665) setzt ihren eigenen ein. */
export type BereitWeg = { fragen: () => Promise<any>; senden: (was: "handy-code" | "handy-pruefen", body: Record<string, unknown>) => Promise<Antwort>; oeffnen: (pfad: string) => void; kalender: () => void };
const echterWeg: BereitWeg = {
  fragen: async () => (await fetch("/api/fiaon/global/selbst-pruefung/bereit", { credentials: "include", cache: "no-store" })).json().catch(() => null),
  senden: async (was, body) => {
    try {
      const r = await fetch(`/api/fiaon/global/selbst-pruefung/${was}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => null); return { ok: r.ok && !!j?.ok, j };
    } catch { return { ok: false, j: { error: T.netz } }; }
  },
  oeffnen: (pfad) => { if (pfad.startsWith("/business/pruefung/")) seitenWechsel("vor", () => navigate(pfad, { replace: true })); },
  kalender: () => window.location.replace(KALENDER),
};

export default function BusinessBereitPage({ weg = echterWeg }: { weg?: BereitWeg } = {}) {
  const kleid = useWegKleid();
  const [stand, setStand] = useState<"laedt" | "nummer" | "code" | "zulange">("laedt");
  const [sichtbar, setSichtbar] = useState(0);
  const [runde, setRunde] = useState(0);
  const [land, setLand] = useState("DE");
  const [nummer, setNummer] = useState(""); const [code, setCode] = useState(""); const [maske, setMaske] = useState("");
  const [fehler, setFehler] = useState(""); const [sendet, setSendet] = useState(false); const [warte, setWarte] = useState(0);
  const falle = useRef<HTMLInputElement>(null);

  // Die Prüfung lädt schon, während die drei Zeilen erscheinen: Danach öffnet sie sich ohne weißen Schirm dazwischen.
  useEffect(() => { if (weg === echterWeg) { void import("@/pages/business-pruefung").catch(() => {}); void import("@/pages/business-angebot").catch(() => {}); } }, [weg]);
  useEffect(() => {
    const vorher = document.title; document.title = T.seitenTitel; document.documentElement.classList.add("fg-dokument", "ph-dokument");
    return () => { document.title = vorher; document.documentElement.classList.remove("fg-dokument", "ph-dokument"); };
  }, []);
  useEffect(() => { if (warte <= 0) return; const z = window.setTimeout(() => setWarte((n) => n - 1), 1000); return () => window.clearTimeout(z); }, [warte]);
  // Nachfragen, bis die Prüfung da ist (höchstens zwanzig Sekunden) — nach bestätigtem Code eine zweite Runde.
  useEffect(() => {
    const ruhig = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    setStand("laedt"); setSichtbar(0);
    const uhren = (ruhig ? [0, 0, 0] : [250, 800, 1350]).map((ms, i) => window.setTimeout(() => setSichtbar((n) => Math.max(n, i + 1)), ms));
    const start = Date.now(); let aus = false;
    const fragen = async (): Promise<void> => {
      if (aus) return;
      const j = await weg.fragen().catch(() => null);
      if (aus) return;
      if (j?.art === "pruefung" && typeof j.pfad === "string") { window.setTimeout(() => { if (!aus) weg.oeffnen(j.pfad); }, Math.max(0, (ruhig ? 0 : 1800) - (Date.now() - start))); return; }
      if (j?.art === "handy") { setStand("nummer"); return; }
      if (j?.art === "kalender") { weg.kalender(); return; }
      if (Date.now() - start > 20_000) { setStand("zulange"); return; }
      window.setTimeout(() => { void fragen(); }, 1500);
    };
    void fragen();
    return () => { aus = true; uhren.forEach((u) => window.clearTimeout(u)); };
  }, [runde]);

  const anfordern = async (e?: FormEvent) => {
    e?.preventDefault(); if (sendet) return;
    if (nummer.replace(/\D/g, "").length < 8) { setFehler(B.fehlt); document.getElementById("pb-handy")?.focus(); return; }
    setSendet(true); setFehler("");
    const r = await weg.senden("handy-code", { nummer, land, falle: falle.current?.value ?? "" }); setSendet(false);
    if (!r.ok) { setFehler(String(r.j?.error || T.allgemein)); return; }
    setMaske(String(r.j.maske ?? "")); setCode(""); setWarte(30); setStand("code");
  };
  const pruefen = async (c: string) => {
    if (sendet || c.length !== 6) return;
    setSendet(true); setFehler("");
    const r = await weg.senden("handy-pruefen", { nummer, land, code: c }); setSendet(false);
    if (!r.ok) { setCode(""); setFehler(String(r.j?.error || T.allgemein)); document.getElementById("pb-code")?.focus(); return; }
    setRunde((n) => n + 1);
  };

  if (!kleid) return null;
  return (
    <div className="ph-seite" data-fiaon="pruefung-bereit" data-stand={stand}>
      <header className="ph-kopf"><div className="ph-kopf-zeile"><Marke /><p className="ph-sicher"><Schloss />{T.sicher}</p></div></header>
      <main className="ph-mitte" aria-live="polite">
        <section className="ph-karte" key={stand}>
          <input ref={falle} className="ph-falle" tabIndex={-1} autoComplete="off" aria-hidden="true" name="firma_webseite" />
          {stand === "laedt" ? (
            <><h1 className="ph-titel klein">{B.titel}</h1>
              <ol className="ph-weg">{B.schritte.map((t, i) => <li key={t} className={i < sichtbar ? "da" : i === sichtbar ? "jetzt" : ""}><span aria-hidden="true">{i < sichtbar ? <Haken /> : null}</span>{t}</li>)}</ol></>
          ) : stand === "nummer" ? (
            <form onSubmit={anfordern} noValidate>
              <h1 className="ph-titel klein">{B.nummerTitel}</h1><p className="ph-text">{B.nummerText}</p>
              <div className="ph-laender" role="radiogroup" aria-label="Land">{(["DE", "AT", "CH"] as const).map((l) => <button key={l} type="button" role="radio" aria-checked={land === l} className={land === l ? "an" : ""} onClick={() => setLand(l)}>{{ DE: "Deutschland", AT: "Österreich", CH: "Schweiz" }[l]}</button>)}</div>
              <div className="ph-felder"><div className="ph-feld breit"><label htmlFor="pb-handy">{T.handy.nummer}</label><input id="pb-handy" type="tel" inputMode="tel" autoComplete="tel" maxLength={40} value={nummer} placeholder={land === "AT" ? "0664 1234567" : land === "CH" ? "079 123 45 67" : "0151 12345678"} onChange={(e) => { setNummer(e.target.value); setFehler(""); }} /></div></div>
              {fehler && <p className="ph-fehler" role="alert">{fehler}</p>}
              <div className="ph-fuss-knoepfe"><button type="submit" className="ph-knopf" disabled={sendet} data-fiaon="bereit-code-senden">{sendet ? T.handy.sendet : T.handy.senden}</button></div>
            </form>
          ) : stand === "code" ? (
            <form onSubmit={(e) => { e.preventDefault(); void pruefen(code); }} noValidate>
              <h1 className="ph-titel klein">{T.handy.codeTitel}</h1><p className="ph-text">{T.handy.codeText(maske)}</p>
              <div className={`ph-code${fehler ? " fehlt" : ""}`}><label htmlFor="pb-code">{T.handy.code}</label><input id="pb-code" value={code} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={6} autoFocus disabled={sendet} placeholder="······" onChange={(e) => { const c = e.target.value.replace(/\D/g, "").slice(0, 6); setCode(c); setFehler(""); if (c.length === 6) void pruefen(c); }} />
                {fehler && <p className="ph-feld-fehler" role="alert">{fehler}</p>}</div>
              <div className="ph-fuss-knoepfe"><button type="submit" className="ph-knopf" disabled={sendet || code.length !== 6}>{B.oeffnen}</button>
                <button type="button" className="ph-leise" disabled={warte > 0 || sendet} onClick={() => void anfordern()}>{warte > 0 ? T.handy.wartet(warte) : T.handy.nochmal}</button>
                <button type="button" className="ph-leise" onClick={() => { setStand("nummer"); setFehler(""); }}>{T.handy.andere}</button></div>
              <p className="ph-unter ph-schutz"><Schloss />{T.handy.bild}</p>
            </form>
          ) : (
            <><h1 className="ph-titel klein">{B.mailTitel}</h1><p className="ph-text">{B.mailText}</p></>
          )}
          {stand !== "laedt" && <p className="ph-unter">{B.lieber} <a className="ph-link" href={KALENDER} onClick={(e) => { if (weg !== echterWeg) { e.preventDefault(); weg.kalender(); } }}>{B.termin}</a></p>}
        </section>
      </main>
      <footer className="ph-fuss"><p>{T.rolle} FIAON LTD, London · <a href="/impressum?bereich=business">Impressum</a> · <a href="/datenschutz?bereich=business">Datenschutz</a></p></footer>
    </div>
  );
}
