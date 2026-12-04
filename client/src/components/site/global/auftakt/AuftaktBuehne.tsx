// ═══════════════════════════════════════════════════════════════════════════
// DIE KARTENBÜHNE DER UNTERSEITEN (E-542 Bau-3, A1, 03.12.2026)
//
// Hinter dem ganzen Seitenkopf liegt die feine Linienkarte der Startseite — jede Seite mit ihrer eigenen Szene (szenen.ts). Dieser Teil ist
// ein eigenes, früh angefordertes Bündel-Stück (Auftakt.tsx): Kartenkern, Daten und Uhr liegen nicht im Seiten-Bündel. Fällt er aus, bleibt die
// Seite, wie sie ohne Karte ist. Er bringt KEIN Stilblatt mit — alle Stile kommen aus der Seite (Lehre aus E-542 Nachtrag 1).
//
// Die Uhr startet, sobald der Seitenkopf „los“ meldet (useAuftakt.ts) und die Karte steht. React rendert nichts je Bild; gezeichnet wird nur,
// solange sich etwas bewegt. Sprung ans Ende: „weniger Bewegung“, Druck, Tastatur, der Kopf verlässt das Bild, Kartendaten zu spät,
// Leistungs-Notbremse (die ersten 40 Bilder im Mittel über 42 ms).
// Alles ist Schmuck: aria-hidden, ohne Klick. Was die Seite sagt, steht im Text.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useRef, type MutableRefObject, type RefObject } from "react";
import type { AuftaktSprache, AuftaktSzene } from "./typen";
import { AUFTAKT_EINSPALTIG, AUFTAKT_ZEIT, type AuftaktSteuer } from "./auftakt-steuer";
import { beobachteSichtbar, ruhigGewuenscht } from "../bewegung";
import { KARTEN_STAATEN, ladeKartendaten } from "../karte/daten";
import type { Karte } from "../karte/karte";
import type { NebelZone } from "../karte/nebel";
import { einflugAnteil, kameraSetzen, klemme, merc, neueKamera, projiziere } from "../karte/projektion";
import { useUeberfahrtKarte } from "../karte/useKarte";
import { KARTEN_STIL, type Rechteck, type UmrissBild } from "../karte/zeichnen";
import { neueUhr, type Uhr } from "../ueberfahrt/zeitleiste";
import { landumriss, szenenLage, szenenPlan, type AuftaktMasse, type SzenenLage } from "./szenen";
import { namenLage, type NamenMass, type NamenOrt } from "./szenen-namen";
import { KURZ_AB, KURZ_TEMPO, SZENE_ENDE, SZENE_START, szenenZeitleiste, type SzeneZustand } from "./szenen-zeiten";
import { auftaktNebel, zeichneSzene } from "./szenen-zeichner";

// Die Kartendaten gleich mit diesem Bündel-Teil anfordern (eigener Teil, ein Jahr im Browser-Speicher, derselbe wie auf der Startseite).
void ladeKartendaten().catch(() => { /* die Bühne meldet den Fehler über useUeberfahrtKarte */ });

/** Höhe der Kopfleiste „Linie“ — aus dem DOM, nicht fest. */
function kopfHoehe(): number {
  const h = document.querySelector<HTMLElement>("header.gk .gk-leiste, header.gk")?.getBoundingClientRect().height ?? 0;
  return h > 30 && h < 120 ? h : 54;
}
/** Lage eines Elements gegen den Seitenkopf aus dem Fluss gerechnet — laufende Bewegungen (transform) zählen nicht mit. */
function flussLage(el: HTMLElement, basis: HTMLElement): Rechteck {
  let x = 0, y = 0, e: HTMLElement | null = el;
  while (e && e !== basis) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent as HTMLElement | null; }
  return { x0: x, y0: y, x1: x + el.offsetWidth, y1: y + el.offsetHeight };
}

/**
 * Der Fuß eines Gegenstands (data-at-fuss), an dem das Lot hängt. A5: Die Ziele am Ende einer Bahn oder Treppe (A3) sind Ankerpunkte ohne
 * Fläche (width/height 0); das sichtbare Ziel ist ihr erstes Kind, oft mit translateY(-50%) an den Punkt gehängt. Ohne Fläche fiel der Fuß
 * bisher weg — Lot und Landepunkt standen dann am leeren Platz, im Foto auch HINTER der kleinen Urkunde (/business/wissen/llc-retten-oder-aufloesen).
 * Jetzt zählt das Kind samt seiner festen Verschiebung: Gemessen wird in Ruhe (vor data-at="1" läuft keine Bewegung), dann ist das genau das Stilblatt.
 */
function fussLage(el: HTMLElement, basis: HTMLElement): Rechteck | null {
  if (el.offsetWidth > 0 && el.offsetHeight > 0) return flussLage(el, basis);
  const k = el.firstElementChild as HTMLElement | null;
  if (!k || !k.offsetWidth || !k.offsetHeight) return null;
  const r = flussLage(k, basis), tf = getComputedStyle(k).transform;
  let dx = 0, dy = 0;
  try { if (tf && tf !== "none") { const m = new DOMMatrixReadOnly(tf); dx = m.m41; dy = m.m42; } } catch { /* ohne Verschiebung */ }
  return { x0: r.x0 + dx, x1: r.x1 + dx, y0: r.y0 + dy, y1: r.y1 + dy };
}

/** Leistungs-Notbremse: so viele Bilder messen, im Mittel höchstens so lang; ein einzelner Hänger zählt höchstens 100 ms. */
const BREMSE = { BILDER: 40, MS: 42, HAENGER: 100 } as const;
const s3 = (n: number) => n.toFixed(3);

/** Der kleine Pfeil hinter der Herkunft am Bildrand — wie auf der Startseite. */
const Pfeil = () => <svg viewBox="0 0 10 10" focusable="false"><path d="M2 8 8 2M3.4 2H8v4.6" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export interface AuftaktBuehneProps {
  szene: AuftaktSzene;
  sp: AuftaktSprache;
  kopf: RefObject<HTMLElement | null>;
  steuer: MutableRefObject<AuftaktSteuer>;
  /** Die Bühne kann nicht (keine Daten, kein Canvas). */
  onOhneKarte: () => void;
}

export default function AuftaktBuehne({ szene, sp, kopf, steuer, onOhneKarte }: AuftaktBuehneProps) {
  const buehne = useRef<HTMLDivElement>(null), leinwand = useRef<HTMLCanvasElement>(null);
  const namenEl = useRef(new Map<string, HTMLDivElement>());
  const { kamera, start, ziel, extra } = szene;
  const plan = useMemo(() => szenenPlan({ kamera, start, ziel, extra }, sp), [kamera, start, ziel, extra, sp]);
  const ZL = useMemo(() => szenenZeitleiste({ kamera, start, ziel, extra }), [kamera, start, ziel, extra]);
  const motor = useRef<{ lage: SzenenLage | null; masse: AuftaktMasse | null; namen: Map<string, NamenOrt>; S: SzeneZustand; t: number; einflug: number; sperren: Rechteck[]; text: Rechteck | null; zeige: () => void }>(
    { lage: null, masse: null, namen: new Map(), S: { ...SZENE_START }, t: 0, einflug: 0, sperren: [], text: null, zeige: () => {} });

  /** Misst Kopf, Text und Gegenstand und rechnet daraus Kamera, Nebel und Namen. */
  const vermessen = (k: Karte) => {
    const h = kopf.current, bu = buehne.current, m = motor.current;
    // A6: Ohne Fläche (Druckansicht, ausgeblendeter Kopf) gibt es nichts zu messen — die Verläufe rechneten sonst mit 0 px (TypeError).
    if (!h || !bu || k.buehne.vw < 2 || k.buehne.vh < 2) return;
    const ox = bu.offsetLeft, oy = bu.offsetTop, b = k.buehne;
    const inBuehne = (r: Rechteck): Rechteck => ({ x0: r.x0 - ox, x1: r.x1 - ox, y0: r.y0 - oy, y1: r.y1 - oy });
    const platzEl = h.querySelector<HTMLElement>(".at-platz");
    const platz = platzEl ? inBuehne(flussLage(platzEl, h)) : { x0: b.vw * 0.56, x1: b.vw * 0.9, y0: b.vh * 0.16, y1: b.vh * 0.7 };
    const erstes = (platzEl?.firstElementChild as HTMLElement | null) ?? null;
    const ding = platzEl?.querySelector<HTMLElement>("[data-at-fuss]") ?? erstes;
    // Textblöcke: nur neben der Bühne (zweispaltig). Die Überschrift zählt mit ihren Wörtern — ihre Zeile ist oft kürzer als die Spalte.
    const spalte = h.querySelector<HTMLElement>(".fd-kopf-raster")?.firstElementChild as HTMLElement | null;
    const bloecke: { r: Rechteck; h1: boolean }[] = [];
    if (!b.mobil && spalte) for (const e of Array.from(spalte.querySelectorAll<HTMLElement>(".fd-krumen, .fg-auge, .fd-h1, .fd-lead, .fd-kopf-knoepfe"))) {
      const h1 = e.classList.contains("fd-h1"), teile = h1 ? Array.from(e.querySelectorAll<HTMLElement>(".kn-w")) : e.classList.contains("fd-kopf-knoepfe") ? Array.from(e.children, (c) => c as HTMLElement) : [];
      const r = flussLage(e, h);
      if (teile.length) { const t = teile.map((x) => flussLage(x, h)); r.x1 = Math.max(...t.map((x) => x.x1)); }
      bloecke.push({ r: inBuehne(r), h1 });
    }
    const textRechts = bloecke.length ? Math.max(...bloecke.map((x) => x.r.x1)) : 0, textUnten = bloecke.length ? Math.max(...bloecke.map((x) => x.r.y1)) : 0;
    // Gegenstände mit eigenem Boden (Adress-Marke, drei Projekte) bestellen das Lot der Bühne ab: data-at-lot="ohne".
    const ohneLot = !!platzEl?.querySelector('[data-at-lot="ohne"]');
    const weiter = h.querySelector<HTMLElement>(".kn-weiter");
    // A5: Der Fuß (data-at-fuss) bestimmt, wo das Lot beginnt — Namen und Gradzahlen meiden aber den GANZEN Gegenstand (Linse, Zeile neben dem Gesicht).
    const ganz = erstes && erstes.offsetWidth > 0 ? inBuehne(flussLage(erstes, h)) : null;
    const fuss = (ding && fussLage(ding, h)) ?? (erstes && erstes.offsetWidth > 0 ? flussLage(erstes, h) : null);
    const masse: AuftaktMasse = { ohneLot, winkel: weiter && weiter.offsetWidth ? inBuehne(flussLage(weiter, h)) : null, ding: fuss ? inBuehne(fuss) : null, ganz, platz, textRechts, textUnten, kopf: kopfHoehe() };
    m.masse = masse;
    m.lage = szenenLage(b, plan, masse);
    const zonen: NebelZone[] = bloecke.map(({ r, h1 }) => ({ x0: r.x0 - 14, x1: r.x1 + 16, y0: r.y0 - 10, y1: r.y1 + 10, randX: h1 ? Math.max(110, b.vw * 0.09) : undefined }));
    const breiten = new Map<string, NamenMass>();
    // Das Schild der Herkunft steht rechts neben dem Gegenstand: Reicht der Platz nicht für eine Zeile, stehen die Städte untereinander.
    const rechtsFrei = masse.ding && !b.mobil ? b.vw - 24 - (masse.ding.x1 + 18) : 400;
    namenEl.current.forEach((el, n) => {
      const i = el.firstElementChild as HTMLElement | null;
      if (!i) return;
      if (n === "schild" && kamera !== "totale") {
        const imBild = ziel === "london"; // beide Enden im Bild: eine Zeile, kein Pfeil hinaus
        el.toggleAttribute("data-imbild", imBild); el.toggleAttribute("data-stapel", false);
        el.toggleAttribute("data-stapel", !imBild && i.offsetWidth > rechtsFrei);
      }
      breiten.set(n, { b: i.offsetWidth, h: i.offsetHeight });
    });
    m.namen = namenLage(b, plan, m.lage, masse, breiten, k.daten.kueste, plan.zielStaat && kamera !== "totale" ? k.daten.staaten[plan.zielStaat] : []);
    m.namen.forEach((o, n) => { const el = namenEl.current.get(n); if (el) { el.dataset.an = o.an; el.style.visibility = o.sichtbar ? "" : "hidden"; } });
    const e = m.lage.ende;
    m.einflug = plan.faden ? einflugAnteil(b, kameraSetzen(b, neueKamera(), e, e.neigung), plan.faden.weg, plan.faden.hoch, 60) : 0;
    const sperrzonen: Rechteck[] = [{ x0: -1e4, x1: textRechts - 60, y0: -1e4, y1: 1e4 }, { x0: -1e4, x1: textRechts + 26, y0: -1e4, y1: textUnten + 14 }];
    if (masse.ding) sperrzonen.push({ x0: masse.ding.x0 - 44, x1: masse.ding.x1 + 10, y0: masse.ding.y0 - 10, y1: masse.ding.y1 + 18 });
    if (masse.ganz) sperrzonen.push({ x0: masse.ganz.x0 - 44, x1: masse.ganz.x1 + 10, y0: masse.ganz.y0 - 10, y1: masse.ganz.y1 + 18 });
    m.namen.forEach((o, n) => {
      if (!o.sichtbar) return;
      const p = plan.namen.find((x) => x.schluessel === n), mass = breiten.get(n);
      if (!p || !mass || p.art === "stadt") return;
      const q = [0, 0, 1], mp = merc(p.ort);
      projiziere(b, kameraSetzen(b, neueKamera(), e, e.neigung), mp[0], mp[1], 0, q);
      const x = o.fest ? o.x : q[0] + o.x, y = o.fest ? o.y : q[1] + o.y, x0 = o.an === "l" ? x : o.an === "r" ? x - mass.b : x - mass.b / 2;
      sperrzonen.push({ x0: x0 - 44, x1: x0 + mass.b + 12, y0: y - mass.h, y1: y + mass.h });
    });
    m.sperren = sperrzonen;
    m.text = b.mobil ? null : { x0: -1e4, x1: textRechts + 26, y0: -1e4, y1: textUnten + 22 };
    k.setzeBild({ nebel: auftaktNebel(zonen, b, textRechts, e) });
    requestAnimationFrame(() => motor.current.zeige());
  };

  const { karte, fehler } = useUeberfahrtKarte(leinwand, {
    hochkant: () => typeof window.matchMedia === "function" && window.matchMedia(AUFTAKT_EINSPALTIG).matches,
    // Eine Spalte: Die Bühne ist nur so hoch wie der Platz des Gegenstands — der Fluchtpunkt liegt darum über ihr, die Karte liegt ruhig.
    buehnenArt: (mobil) => {
      const vw = leinwand.current?.clientWidth ?? 390, vh = leinwand.current?.clientHeight ?? 520;
      return mobil ? { perspektive: 900, fluchtY: -0.1, breite: 2.6, hoehe: 1.5, unten: 1.03, skala: Math.max(0.82, Math.min(1.85, vw / 390)) } : { skala: Math.min(vw / 1440, 1.28) * Math.min(1, vh / 820 + 0.1) };
    },
    beimVermessen: vermessen,
    // A6: Ohne Fläche (Druckansicht: die Bühne ist ausgeblendet, der Kern zeichnet beim Verkleinern trotzdem) nichts zeichnen — die Verläufe
    // rechneten sonst mit 0 px und warfen „createLinearGradient … non-finite“.
    danach: (c, k) => { const m = motor.current; if (m.lage && k.buehne.vw >= 2 && k.buehne.vh >= 2) zeichneSzene(c, k, { plan, lage: m.lage, S: m.S, einflug: m.einflug, sperren: m.sperren, text: m.text, schrift: KARTEN_STIL.schrift }); },
    bild: { gitter: 0, land: 0, gradzahlen: false },
  });

  useEffect(() => { if (fehler) onOhneKarte(); }, [fehler, onOhneKarte]);

  useEffect(() => {
    const h = kopf.current, bu = buehne.current;
    if (!karte || !h || !bu) return;
    const m = motor.current, S = m.S;
    const umriss = plan.start && plan.start.umriss !== "dach" ? landumriss(plan.start.umriss) : null;
    const dach = plan.start?.umriss === "dach";
    let aus = false;

    const zeige = () => {
      const l = m.lage;
      if (!l || aus || karte.abgebaut || karte.buehne.vw < 2 || karte.buehne.vh < 2) return;
      ZL.zustandBei(m.t, S);
      const st = l.kamera(S.kam);
      karte.setzeKamera(st, st.neigung);
      const umrisse: UmrissBild[] = umriss && S.linie > 0 ? [{ ...umriss, linie: S.linie, fuellung: S.fuell }] : [];
      karte.setzeBild({
        // In der Totale und im Atlas liegen die Küsten dicht: Dort bleibt der Schimmer ein Hauch.
        gitter: S.gitter, land: S.land, schimmer: S.schimmer * (kamera === "totale" || kamera === "atlas" ? 0.42 : 1),
        dach: dach ? S.fuell : 0, dachLinie: dach ? S.linie : 0, umrisse,
        zufluesse: plan.zufluesse, zufluss: S.zu,
        bodenspur: plan.faden?.weg ?? null, bodenspurAnteil: kamera === "nah" && S.p > 0 ? m.einflug + (1 - m.einflug) * S.p : S.p,
        flaechen: extra === "staaten"
          ? KARTEN_STAATEN.map((s, i) => ({ stuecke: karte.daten.staaten[s], kontur: [S.st0, S.st1, S.st2][i], schraffur: 0 }))
          : plan.zielStaat ? [{ stuecke: karte.daten.staaten[plan.zielStaat], kontur: S.staat, schraffur: S.schraff }] : [],
      });
      karte.markiere();
      karte.zeichneWennNoetig();
      // Namen: Schrift als HTML (gestochen scharf), der Ort kommt aus der Karte
      const vw = karte.buehne.vw, vh = karte.buehne.vh, q = [0, 0, 1];
      for (const n of plan.namen) {
        const el = namenEl.current.get(n.schluessel), o = m.namen.get(n.schluessel);
        if (!el || !o || !o.sichtbar) continue;
        const da = klemme(S[n.zahl]);
        if (da <= 0.002) { if (el.style.opacity !== "0") el.style.opacity = "0"; continue; }
        let x = o.x, y = o.y;
        if (!o.fest) { const p = merc(n.ort); karte.projiziere(p[0], p[1], 0, q); x += q[0]; y += q[1]; }
        // Startstädte verblassen, bevor sie den Rand oder den Text erreichen.
        const rand = n.art === "stadt" ? klemme(Math.min(x - (m.masse?.textRechts ?? 0) - 24, vw - 100 - x, y - 70, vh - 30 - y) / 40) : 1;
        const ruht = S.kam >= 1;
        el.style.transform = `translate3d(${ruht ? Math.round(x) : x.toFixed(1)}px,${ruht ? Math.round(y) : y.toFixed(1)}px,0)`;
        el.style.opacity = s3(da * rand);
      }
    };
    m.zeige = zeige;

    // Die Uhr — mit Notbremse
    let bilder = 0, summe = 0, letzt = 0, gemessen = false;
    const uhr: Uhr = neueUhr({
      ende: SZENE_ENDE,
      beiBild: (t) => {
        m.t = t;
        zeige();
        if (gemessen || !uhr.laeuft) return;
        const jetzt = performance.now();
        if (letzt) { summe += Math.min(BREMSE.HAENGER, jetzt - letzt); bilder++; }
        letzt = jetzt;
        if (bilder < BREMSE.BILDER) return;
        gemessen = true;
        if (summe / bilder > BREMSE.MS) { h.setAttribute("data-at-notbremse", ""); uhr.springeZumEnde(); }
      },
    });
    const springeZumEnde = () => { bu.setAttribute("data-da", ""); if (!uhr.fertig) uhr.springeZumEnde(); else { m.t = SZENE_ENDE; zeige(); } };
    const starte = () => {
      const st = steuer.current;
      if (aus || !st.los || uhr.laeuft || uhr.zeit > 0 || uhr.fertig) return;
      if (st.fertig || ruhigGewuenscht()) { springeZumEnde(); return; }
      const spaet = (performance.now() - st.startZeit) / 1000;
      bu.setAttribute("data-da", "");
      if (spaet > AUFTAKT_ZEIT.BUEHNE_SPAETESTENS) { h.setAttribute("data-at-spaet", ""); springeZumEnde(); return; }
      uhr.tempo = st.kurz ? KURZ_TEMPO : 1;
      uhr.los((st.kurz ? KURZ_AB : 0) + spaet * uhr.tempo);
    };
    steuer.current.starte = starte;
    steuer.current.springeZumEnde = springeZumEnde;
    // A6: Der Einwilligungs-Hinweis kam hochkant mitten im Auftakt über den Platz — die Uhr hält an und läuft nach der Wahl weiter.
    let gehalten = false;
    steuer.current.halt = () => { if (uhr.laeuft) { uhr.halt(); gehalten = true; } };
    steuer.current.weiter = () => { if (gehalten) { gehalten = false; uhr.los(); } };

    // Schrift der Namen da → neu messen (Breiten für die freien Plätze). Der Start wartet nicht darauf.
    void Promise.race([
      Promise.all(["300 14px", "400 13px"].map((f) => document.fonts?.load(`${f} "FIAON Inter"`))), new Promise((r) => setTimeout(r, 1500)),
    ]).then(() => { if (!aus && !karte.abgebaut) karte.vermessen(); }, () => {});
    // Ändern sich Text oder Platz (Schrift, Umbruch, Fenster), wird neu gemessen — die Leinwand selbst beobachtet der Kern.
    // A5: Das Maß wird sofort genommen, nicht erst beim ersten Bescheid des Beobachters — kam der Gegenstand (eigener Bündel-Teil) vor diesem
    // ersten Bescheid an, galt er sonst als „schon vermessen“ und Lot und Landepunkt blieben auf dem leeren Platz stehen (Foto Runde 2).
    const messen = () => Array.from(h.querySelectorAll<HTMLElement>(".fd-kopf-raster > *, .at-platz > *"), (e) => `${e.offsetTop},${e.offsetWidth},${e.offsetHeight}`).join("|");
    let mass = messen();
    const beobachter = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => {
      const neu = messen();
      if (aus || karte.abgebaut || neu === mass) return;
      mass = neu;
      karte.vermessen();
    });
    h.querySelectorAll(".fd-kopf-raster > *, .at-platz > *").forEach((e) => beobachter?.observe(e));
    // A5: Der Gegenstand kommt als eigener Bündel-Teil (register.tsx) und steht oft erst nach dem ersten Vermessen im Platz. Dann
    // beobachten wir ihn nachträglich — sein erstes Maß löst das Vermessen aus (Lot, Landepunkt, Sperrzonen der Namen).
    const platzEl = h.querySelector(".at-platz");
    const neuImPlatz = !platzEl || typeof MutationObserver === "undefined" || !beobachter ? null
      : new MutationObserver(() => { platzEl.querySelectorAll(":scope > *").forEach((e) => beobachter.observe(e)); });
    if (platzEl) neuImPlatz?.observe(platzEl, { childList: true });
    // Verlässt der Kopf das Bild, ist der Auftakt still zu Ende.
    let warSichtbar = false;
    const sichtWeg = beobachteSichtbar(h, (sichtbar) => {
      if (sichtbar) warSichtbar = true;
      else if (warSichtbar && document.visibilityState === "visible" && steuer.current.los && !uhr.fertig) springeZumEnde();
    });

    zeige();
    starte();
    return () => {
      aus = true;
      uhr.abbrechen(); beobachter?.disconnect(); neuImPlatz?.disconnect(); sichtWeg();
      steuer.current.starte = () => {}; steuer.current.springeZumEnde = () => {}; steuer.current.halt = () => {}; steuer.current.weiter = () => {};
      m.zeige = () => {}; m.t = 0;
      bu.removeAttribute("data-da");
      h.removeAttribute("data-at-notbremse"); h.removeAttribute("data-at-spaet");
    };
  }, [karte, plan, ZL]);

  return (
    <div ref={buehne} className="at-buehne ue-schrift" aria-hidden="true" data-kamera={kamera} data-extra={extra}>
      <canvas className="at-karte" ref={leinwand} />
      <div className="at-namen">
        {plan.namen.map((n) => (
          <div key={n.schluessel} className="at-name" data-art={n.art} ref={(el) => { if (el) namenEl.current.set(n.schluessel, el); else namenEl.current.delete(n.schluessel); }}>
            <span>{n.teile ? n.teile.map((t, i) => <span key={t} className="at-teil">{i > 0 && <i> · </i>}{t}{i === n.teile!.length - 1 && kamera !== "totale" && <Pfeil />}</span>) : n.text}{n.zusatz && <small>{n.zusatz}</small>}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
