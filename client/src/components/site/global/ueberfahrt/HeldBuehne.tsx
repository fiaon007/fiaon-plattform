// ═══════════════════════════════════════════════════════════════════════════
// DIE BÜHNE DES HEROS „DIE ÜBERFAHRT“ — Karte, Flug, Urkunde, Staaten (E-542, Hero, 01.12.2026)
//
// Eigener Bündel-Teil (React.lazy aus HeldUeberfahrt.tsx): Kern-Code und Kartendaten liegen nicht im Startseiten-Bündel (D11).
// Der Teil lädt, während das Ladebild steht; die Kartendaten (≈ 25 KB Brotli) holt ladeKartendaten() gleich mit.
//
// Ablauf (drehbuch.ts): Bild 1 Frankfurt · München · Zürich → Bild 2 die Totale über dem Atlantik → Bild 3 Fahrt auf Delaware,
// Landung → Bild 4 die gläserne Urkunde. Fertig nach 8,8 s (Handy ≈ 7,9 s, Wiederkehrer ≈ 3,8 s) → data-hero-fertig am Hero.
// Die Uhr startet erst, wenn der Text „los“ meldet (Ladebild weg), die Karte steht und die Schrift gemessen ist.
// Sprung ans Ende: Klick oder Fokus auf einen Staat, Hero verlässt das Bild, „weniger Bewegung“, Drucken, Leistungs-Notbremse
// (erste 45 Bilder im Mittel über 40 ms, spätestens nach 2,5 s), Kartendaten später als 1,2 s nach dem Start. React rendert
// nichts je Bild.
//
// Erster Besuch: Solange der Einwilligungs-Hinweis hochkant über der Bühne liegt, wartet die Uhr — sonst flöge das Licht ungesehen
// (02.12.2026). Wer wählt, sieht den ganzen Flug; wer ohne Wahl weiterliest, findet das Endbild.
//
// Die Wahl: Der Klient wählt einen Bundesstaat (Klick oder Enter) — dann fliegt das Licht vom Bildrand neu an, die Schraffur
// wandert, die Urkunde wechselt Staat, Titel und Feld. Die Seite wählt nie selbst: Bis zur Wahl zeigt die Urkunde Delaware als
// Beispiel (dort landet der erste Flug), gedrückt ist kein Staat. Einmal nach dem Auftakt pulsen die Punkte, die man wählen kann.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState, type MutableRefObject, type RefObject } from "react";
import {
  useUeberfahrtKarte, ueberfahrtLage, ueberfahrtSperrzonen, atlantikPunkt, entlang, bogenPunkte, amWeg, merc, klemme, lerp, einflugAnteil,
  ladeKartendaten, nebelBauen, NEBEL_RAND, ORTE, KARTEN_STAATEN, UEBERFAHRT_ZUFLUESSE, UEBERFAHRT_WEGE, UEBERFAHRT_ZIELE, UEBERFAHRT_TREFF, UEBERFAHRT_BOGENHOEHE,
  type Karte, type KartenStaat, type NebelZone, type UeberfahrtLage,
} from "../karte";
import { baueZeitleiste, neueUhr, type Uhr, type Zeitleiste } from "./zeitleiste";
import { setzeUrkunde, urkundeTeile, type UrkundenTeile } from "./urkunde-steuerung";
import { Urkunde } from "./Urkunde";
import {
  HELD, HELD_START, WAHL_ENDE, WAHL_START, heldDrehbuch, heldTempo, wahlDrehbuch, type HeldZahl, type HeldZustand, type WahlZahl, HELD_FEIN, heldDrehbuchFein, heldTempoFein, WAHL_FEIN, WAHL_FEIN_ENDE, wahlDrehbuchFein,
} from "./drehbuch";
import { mitKurven } from "./drehbuch-kurven";
import { leitLinie, namenVersaetze, ruheKamera, schildAmRand, schildInDerTotale, schildRechteck, schildSperren, wyomingAbstand, type SchildOrt } from "./held-schild";
import type { HeldSteuer } from "./held-steuer";
import { ruhigGewuenscht, beobachteSichtbar } from "../bewegung";
import { useHaus } from "../hausansicht";
import { KARTEN_WOERTER, UEBERFAHRT_STAATEN, urkundeWoerter } from "@shared/fiaon-global-ueberfahrt";

// Die Kartendaten gleich mit diesem Bündel-Teil anfordern (eigener Teil, ein Jahr im Browser-Speicher).
void ladeKartendaten().catch(() => { /* die Bühne meldet den Fehler über useUeberfahrtKarte */ });

/**
 * Wiederkehrer sehen die Kurzfassung — ohne etwas auf dem Gerät abzulegen (E-542 Nachtrag 1, 03.12.2026: Bis dahin lag dafür schon vor der
 * Cookie-Wahl ein Eintrag im Browser-Speicher). Schon gesehen hat, wer in diesem Seitenaufruf einen Flug hatte, wer neu lädt oder mit
 * „Zurück“ kommt und wer von einer anderen Seite auf fiaon.com hierher findet.
 */
let gesehen = false;
function schonGesehen(): boolean {
  if (gesehen) return true;
  try {
    const art = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type;
    return art === "reload" || art === "back_forward" || document.referrer.startsWith(`${window.location.origin}/`);
  } catch { return false; }
}
/** Höhe der Kopfleiste „Linie“ (50 px, ab 1121 px 54 px) — aus dem DOM, nicht fest. */
function kopfHoehe(): number {
  const k = document.querySelector<HTMLElement>("header.gk .gk-leiste, header.gk");
  const h = k?.getBoundingClientRect().height ?? 0;
  return h > 30 && h < 120 ? h : 50;
}

const IDX: Record<KartenStaat, number> = { delaware: 0, florida: 1, wyoming: 2 };
const WY_NORD = merc(ORTE.wyomingNord);
const HOCH = UEBERFAHRT_BOGENHOEHE;
const s3 = (n: number) => n.toFixed(3);

export interface HeldBuehneProps {
  steuer: MutableRefObject<HeldSteuer>;
  /** Der Hero (Klassen und Merker), der Textblock (Maße für die Totale) und Zeile 2 der Überschrift (Lichtzug). */
  held: RefObject<HTMLElement>;
  text: RefObject<HTMLDivElement>;
  zeile2: RefObject<HTMLSpanElement>;
  sprache: "de" | "en";
  wahl: KartenStaat | null;
  /** Der Klient hat gewählt — mit dem Namen des Staats (für das Thema des Gesprächs). */
  onWahl: (staat: KartenStaat, name: string) => void;
  /** Satz für die Ansage (aria-live). */
  onAnsage: (satz: string) => void;
  wahlName: string;
  gewaehlt: (staat: string, dokument: string) => string;
  /** Die Bühne kann nicht (keine Daten, kein Canvas): der Hero zeigt nur Text und Knöpfe. */
  onOhneKarte: () => void;
}

export default function HeldBuehne({ steuer, held, text, zeile2, sprache, wahl, onWahl, onAnsage, wahlName, gewaehlt, onOhneKarte }: HeldBuehneProps) {
  const leinwand = useRef<HTMLCanvasElement>(null), urkunde = useRef<HTMLDivElement>(null), uOrt = useRef<HTMLDivElement>(null), boden = useRef<HTMLElement>(null);
  const verlauf = useRef<SVGLinearGradientElement>(null), lot = useRef<SVGLineElement>(null), leit = useRef<SVGLineElement>(null);
  const pfade = useRef<SVGPathElement[]>([]), orte = useRef<Record<string, HTMLDivElement>>({}), funken = useRef<HTMLDivElement[]>([]);
  const licht = useRef<HTMLDivElement>(null), ring = useRef<HTMLDivElement>(null), abflug = useRef<HTMLDivElement>(null), abflugText = useRef<HTMLSpanElement>(null);
  const knoepfe = useRef<HTMLButtonElement[]>([]);
  const lage = useRef<UeberfahrtLage | null>(null);
  // Eine Wahl (neue Eigenschaft) startet den Auftakt nie neu — der Motor liest sie über eine Ref.
  const wahlRef = useRef<KartenStaat | null>(wahl);
  wahlRef.current = wahl;
  const motor = useRef<{ schriftDa: boolean; sichtbar: boolean; mobil: boolean; tHaupt: number; uhr: Uhr | null; zeige: (teil?: "alles" | "urkunde") => void; fliege: (ziel: KartenStaat) => void; neigung: { x: number; y: number }; danach: (() => void) | null }>(
    { schriftDa: false, sichtbar: true, mobil: false, tHaupt: 0, uhr: null, zeige: () => {}, fliege: () => {}, neigung: { x: 0, y: 0 }, danach: null });

  /** Feine Fassung (E-698): gestochener Rand, Licht nach dem Winkel; die Überschrift bleibt ohne Lichtzug, der machte sie blass. */
  const haus = useHaus();
  const H = haus ? HELD_FEIN : HELD;
  // Die Worte der Urkunde wechseln, wenn das Licht beim neuen Staat ankommt, nicht schon beim Klick.
  const [uStaat, setUStaat] = useState<KartenStaat | null>(wahl);
  useEffect(() => {
    if (!haus || ruhigGewuenscht()) { setUStaat(wahl); return; }
    const id = window.setTimeout(() => setUStaat(wahl), WAHL_FEIN.WORTE * 1000);
    return () => window.clearTimeout(id);
  }, [wahl, haus]);
  const W = urkundeWoerter((haus ? uStaat : wahl) ?? "delaware", sprache);
  const KW = KARTEN_WOERTER[sprache];
  const randvermerk = `${KW.orte.frankfurt} · ${KW.orte.muenchen} · ${KW.orte.zuerich}`;

  const { karte, fehler } = useUeberfahrtKarte(leinwand, {
    beimVermessen: (k: Karte) => {
      const h = held.current, tx = text.current;
      if (!h || !tx) return;
      const hr = h.getBoundingClientRect(), tr = tx.getBoundingClientRect();
      const l = ueberfahrtLage(k.buehne, { textRechts: tr.right - hr.left, textUnten: tr.bottom - hr.top, kopf: kopfHoehe(), randvermerkBreite: abflugText.current?.offsetWidth || 190 });
      lage.current = l;
      h.style.setProperty("--ue-tu", `${Math.round(tr.bottom - hr.top)}px`);
      h.style.setProperty("--uw", `${l.urkunde.breite}px`);
      h.style.setProperty("--uHoch", `${l.urkunde.hoch}px`);
      h.style.setProperty("--uAsp", String(l.urkunde.verhaeltnis));
      h.style.setProperty("--uDx", `${l.urkunde.versatz.toFixed(1)}px`);
      if (uOrt.current) uOrt.current.style.transform = `translate3d(${l.urkunde.x.toFixed(1)}px,${l.urkunde.y.toFixed(1)}px,0)`;
      knoepfe.current[0]?.style.setProperty("--dx", `${l.namenAbstand.delaware}px`);
      knoepfe.current[1]?.style.setProperty("--dx", `${l.namenAbstand.florida}px`);
      // Ruhige Zonen: Unter Überschrift, Unterzeile und Knöpfen verschwindet die Grundkarte (nur quer — am Handy liegt sie
      // unter dem Text). offsetLeft/offsetTop statt getBoundingClientRect: Die Zeilen bewegen sich im Auftakt, ihr Platz nicht.
      const zonen: NebelZone[] = k.buehne.mobil ? [] : Array.from(tx.children, (e) => e as HTMLElement).map((e) => {
        const x = tr.left - hr.left + e.offsetLeft, y = tr.top - hr.top + e.offsetTop;
        // Rechts neben der Überschrift liegt nur weißes Land: Dort läuft der Nebel breiter aus, sonst stünde eine helle Kante.
        return { x0: x - 12, x1: x + e.offsetWidth + 14, y0: y - 8, y1: y + e.offsetHeight + 8, randX: e.tagName === "H1" ? Math.max(NEBEL_RAND, k.buehne.vw * 0.105) : undefined };
      });
      k.setzeBild({ nebel: nebelBauen(zonen, k.buehne.vw, k.buehne.vh) });
      // Nach dem Vermessen alle Ebenen neu setzen (die Kamera-Einstellungen hängen an den neuen Maßen).
      requestAnimationFrame(() => motor.current.zeige("alles"));
    },
  });

  useEffect(() => { if (fehler) onOhneKarte(); }, [fehler, onOhneKarte]);

  // ── Der Motor: sobald die Karte steht ─────────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    const h = held.current;
    if (!karte || !h) return;
    const st = steuer.current;
    let teile: UrkundenTeile;
    try { teile = urkundeTeile(urkunde.current!); } catch { onOhneKarte(); return; }
    const m = motor.current;
    const mobil = karte.buehne.mobil;
    m.mobil = mobil;
    const zeichen = urkundeWoerter("delaware", sprache).name.length;
    const ZL: Zeitleiste<HeldZahl> = baueZeitleiste(HELD_START, mitKurven((haus ? heldDrehbuchFein : heldDrehbuch)(mobil, zeichen)), H.ENDE);
    const S = { ...HELD_START } as HeldZustand;
    let WL: Zeitleiste<WahlZahl> | null = null;
    const R = { ...WAHL_START } as Record<WahlZahl, number>;
    const WENDE = haus ? WAHL_FEIN_ENDE : WAHL_ENDE, neuesDrehbuch = haus ? wahlDrehbuchFein : wahlDrehbuch;
    let tWahl: number = WENDE, wahlUhr: Uhr | null = null, geflogen = false;
    const BOGEN: number[] = [], PR = [0, 0, 1];
    // Alles, was erst im Endbild steht (Schild am Rand, ausweichende Namen), wird je Lage und Staat einmal gerechnet.
    let schildStaat: KartenStaat = wahlRef.current ?? "delaware";
    let ruheLage: UeberfahrtLage | null = null, namenFuer = "";
    const schildOrte = new Map<KartenStaat, SchildOrt | null>();
    /** Breite der drei Namen (nur die Schrift, ohne die Trefferfläche rundum). */
    const namenBreite = () => [0, 1, 2].map((j) => Math.max(0, (knoepfe.current[j]?.querySelector<HTMLElement>(".ue-name")?.offsetWidth ?? 70) - 12));
    const neueLage = (l: UeberfahrtLage) => { if (ruheLage !== l) { ruheLage = l; schildOrte.clear(); namenFuer = ""; } };
    const schildFuer = (l: UeberfahrtLage, staat: KartenStaat): SchildOrt | null => {
      neueLage(l);
      const bu = karte.buehne;
      if (bu.mobil) return null;
      if (!schildOrte.has(staat)) {
        const kr = ruheKamera(bu, l);
        schildOrte.set(staat, schildAmRand(bu, kr, UEBERFAHRT_WEGE[staat], HOCH, l.randvermerkBreite, kopfHoehe(), schildSperren(bu, kr, l, namenBreite()), karte.daten.kueste));
      }
      return schildOrte.get(staat) ?? null;
    };
    const namenAusweichen = (l: UeberfahrtLage, gezeigt: KartenStaat) => {
      neueLage(l);
      if (namenFuer === gezeigt) return;
      namenFuer = gezeigt;
      const bu = karte.buehne;
      namenVersaetze(bu, ruheKamera(bu, l), l, IDX[gezeigt], UEBERFAHRT_WEGE[gezeigt], HOCH, namenBreite()).forEach((v, j) => {
        const k = j < 3 ? knoepfe.current[j] : orte.current.atlantik;
        k?.style.setProperty("--nx", `${v[0]}px`); k?.style.setProperty("--ny", `${v[1]}px`);
      });
    };

    const setze = (el: HTMLElement | null | undefined, x: number, y: number, o?: number) => {
      if (!el) return;
      el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      if (o !== undefined) el.style.opacity = s3(o);
    };
    const proj = (x: number, y: number, hh = 0) => karte.projiziere(x, y, hh, PR);

    const zeigeUrkunde = () => {
      // Solange sie nicht zu sehen ist, ist sie auch nicht da: keine Unschärfe während des Flugs, kein Rutschen beim Vermessen.
      const ort = uOrt.current, da = S.uOp > 0.001 ? "visible" : "hidden";
      if (ort && ort.style.visibility !== da) ort.style.visibility = da;
      setzeUrkunde(teile, {
        deckkraft: S.uOp, y: S.uY, kippX: S.uRx + m.neigung.x, kippY: m.neigung.y, massstab: S.uSc, perspektive: 1100,
        zeichen: m.tHaupt >= H.FERTIG ? null : S.tipp, caret: S.caret,
        siegelDeckkraft: S.sgO, siegelMassstab: S.sgS, siegelDrehung: S.sgR, welle: S.welle >= 1, glanz: S.glanz,
        schatten: haus ? Math.min(1, Math.abs(S.uRx) / 48) : undefined,
      });
      // Das Blatt steht auf der Karte: Je aufrechter, desto schmaler und dunkler wird sein Schatten am Boden.
      if (boden.current) {
        const g = 1 - Math.min(1, Math.abs(S.uRx) / 48);
        boden.current.style.opacity = s3(S.uOp * (0.35 + 0.65 * g));
        boden.current.style.transform = `scale(${s3(1.12 - 0.12 * g)}, ${s3(1.6 - 0.6 * g)})`;
      }
    };

    const zeige = (teil: "alles" | "urkunde" = "alles") => {
      const l = lage.current;
      if (!l || karte.abgebaut) return;
      if (teil === "urkunde") { zeigeUrkunde(); return; }
      ZL.zustandBei(m.tHaupt, S);
      if (WL) WL.zustandBei(tWahl, R);
      const gezeigt: KartenStaat = wahlRef.current ?? "delaware";
      const gi = IDX[gezeigt];
      const wegJetzt = UEBERFAHRT_WEGE[gezeigt];
      const bu = karte.buehne, ka = karte.kamera, vw = bu.vw, vh = bu.vh;
      karte.setzeKamera(entlang([l.K1, l.K2, l.K3], [S.k1, S.k2]), S.neig);
      const neuerFlug = geflogen && R.aktiv > 0.5;
      const kp = neuerFlug ? R.p : S.p;
      const at = S.meer > 0.001 ? [...atlantikPunkt(bu, ka)] : null;
      namenAusweichen(l, gezeigt);
      // Das Schild „Frankfurt · München · Zürich“: in der Totale unter dem Treffpunkt, im Endbild am Rand (held-schild.ts).
      const amRand = S.notiz <= 0.001, schildDa = amRand ? S.schild * (geflogen ? R.schild : 1) : S.notiz;
      if (amRand && schildDa <= 0.001) schildStaat = gezeigt; // den Platz wechselt es nur, solange es nicht zu sehen ist
      const schild = schildDa <= 0.001 ? null : amRand ? schildFuer(l, schildStaat) : schildInDerTotale(bu, ka, l.randvermerkBreite);
      const sperrzonen = ueberfahrtSperrzonen(bu, l, { atlantik: at, urkunde: S.uOp > 0.02 });
      // Quer steht in der ganzen Textspalte keine Gradzahl (unter den Knöpfen schwebte sonst ein einzelnes „40° N“).
      if (!bu.mobil) sperrzonen.push({ x0: -Infinity, x1: l.textRechts - 120, y0: -Infinity, y1: Infinity });
      if (schild) { const r = schildRechteck(schild, l.randvermerkBreite); sperrzonen.push({ x0: r.x0 - 36, x1: r.x1 + 8, y0: r.y0 - 8, y1: r.y1 + 14 }); }
      karte.setzeBild({
        gitter: S.gitter, land: S.land, dach: S.dach, dachLinie: S.dachLinie, schimmer: S.schimmer,
        zufluesse: UEBERFAHRT_ZUFLUESSE, zufluss: S.zu, bodenspur: wegJetzt, bodenspurAnteil: kp,
        flaechen: KARTEN_STAATEN.map((s, j) => ({
          stuecke: karte.daten.staaten[s], kontur: [S.st0, S.st1, S.st2][j],
          schraffur: geflogen ? [R.sch0, R.sch1, R.sch2][j] : j === gi ? S.schraffur : 0,
        })),
        sperrzonen,
      });
      karte.zeichneWennNoetig();

      // Flugbahn, Licht, Lot
      const la = neuerFlug ? R.licht : S.licht;
      if (kp > 0.0005) {
        const [kx, ky, gx, gy] = bogenPunkte(bu, ka, wegJetzt, kp, HOCH, BOGEN);
        let d = "";
        for (let i = 0; i < BOGEN.length; i += 2) d += `${i ? "L" : "M"}${BOGEN[i].toFixed(1)} ${BOGEN[i + 1].toFixed(1)}`;
        pfade.current.forEach((p) => { if (p.getAttribute("d") !== d) p.setAttribute("d", d); });
        const vl = verlauf.current;
        if (vl) { vl.setAttribute("x1", BOGEN[0].toFixed(1)); vl.setAttribute("y1", BOGEN[1].toFixed(1)); vl.setAttribute("x2", kx.toFixed(1)); vl.setAttribute("y2", ky.toFixed(1)); }
        setze(licht.current, kx, ky, la);
        const lt = lot.current;
        if (lt) {
          lt.setAttribute("x1", kx.toFixed(1)); lt.setAttribute("y1", ky.toFixed(1)); lt.setAttribute("x2", gx.toFixed(1)); lt.setAttribute("y2", gy.toFixed(1));
          lt.setAttribute("opacity", s3(S.lot * Math.sin(Math.PI * kp) * (neuerFlug ? 0 : 1)));
        }
      } else {
        BOGEN.length = 0;
        pfade.current.forEach((p) => p.setAttribute("d", ""));
        proj(UEBERFAHRT_TREFF[0], UEBERFAHRT_TREFF[1]);
        setze(licht.current, PR[0], PR[1], la);
        lot.current?.setAttribute("opacity", "0");
      }
      // Funken auf den Zuflüssen
      funken.current.forEach((f, j) => { const q = amWeg(UEBERFAHRT_ZUFLUESSE[j], S.zu); proj(q[0], q[1]); setze(f, PR[0], PR[1], S.funken * (S.zu > 0 && S.zu < 1 ? 1 : 0)); });
      // Städte — verblassen, bevor sie den Bildrand erreichen
      const rand = (x: number, y: number, breite: number) => klemme(Math.min(x - 24, vw - 24 - x - breite, y - 64, vh - 24 - y) / 40);
      ([["frankfurt", S.o0], ["muenchen", S.o1], ["zuerich", S.o2]] as const).forEach(([n, o]) => {
        const el = orte.current[n];
        if (!el) return;
        if (o <= 0.001) { if (el.style.opacity !== "0") el.style.opacity = "0"; return; }
        const mm = merc(ORTE[n]); proj(mm[0], mm[1]); setze(el, PR[0], PR[1], o * rand(PR[0], PR[1], 80));
      });
      const ab = abflug.current;
      if (ab) {
        if (schild) { ab.classList.toggle("am-rand", amRand); setze(ab, schild.x, schild.y, schildDa); }
        else if (ab.style.opacity !== "0") ab.style.opacity = "0";
      }
      // Atlantik
      const meerEl = orte.current.atlantik;
      if (meerEl) { if (at) setze(meerEl, at[0], at[1], S.meer); else meerEl.style.opacity = "0"; }
      // Die drei Staaten (Knöpfe) — Wyoming-Name über der Nordgrenze; der Puls zeigt einmal, was (noch) wählbar ist
      const gewaehltJetzt = wahlRef.current;
      const gelandet = kp > 0.999;
      KARTEN_STAATEN.forEach((s, j) => {
        const z = UEBERFAHRT_ZIELE[s], k = knoepfe.current[j];
        if (!k) return;
        const sichtbar = klemme([S.st0, S.st1, S.st2][j] * 1.15);
        proj(z[0], z[1]); setze(k, PR[0], PR[1], sichtbar);
        const greifbar = sichtbar > 0.3 ? "auto" : "none";
        if (k.style.pointerEvents !== greifbar) k.style.pointerEvents = greifbar;
        // Wo das Licht gelandet ist, bleibt der Punkt gefüllt (die Bahn endet in ihm) — gewählt ist damit nichts.
        const ziel = gelandet && j === gi;
        if (k.hasAttribute("data-ziel") !== ziel) k.toggleAttribute("data-ziel", ziel);
        if (j === 2) { const wy = PR[1]; proj(WY_NORD[0], WY_NORD[1]); k.style.setProperty("--dy", `${wyomingAbstand(wy, PR[1])}px`); }
        const punkt = k.querySelector<HTMLElement>(".ue-punkt i");
        const puls = gewaehltJetzt === s ? 1 : [S.puls0, S.puls1, S.puls2][j];
        if (punkt) { const tf = Math.abs(puls - 1) < 0.0005 ? "" : `scale(${puls.toFixed(4)})`; if (punkt.style.transform !== tf) punkt.style.transform = tf; }
      });
      // Landering — am Ziel des (neuen) Flugs
      const ziel = UEBERFAHRT_ZIELE[gezeigt]; proj(ziel[0], ziel[1]); const zx = PR[0], zy = PR[1];
      const rg = geflogen ? R : S;
      const rEl = ring.current;
      if (rEl) {
        rEl.style.transform = `translate3d(${zx.toFixed(1)}px,${zy.toFixed(1)}px,0) scale(${rg.ringS.toFixed(3)},${(rg.ringS * ka.c * 1.08).toFixed(3)})`;
        rEl.style.opacity = s3(rg.ring);
      }
      // Hinweislinie Urkunde → Staat
      const le = leit.current;
      if (le) {
        const leitAnteil = S.leitAuf * (geflogen ? R.leit : 1);
        if (leitAnteil > 0.001) {
          const [bx, by, ex, ey] = leitLinie(l, zx, zy);
          // Feine Fassung: Die Linie wächst aus dem Punkt zum Blatt hinauf (das feste Ende bleibt liegen, sonst kriechen die Striche).
          const [ax, ay, zielX, zielY] = haus ? [ex, ey, bx, by] : [bx, by, ex, ey];
          le.setAttribute("x1", ax.toFixed(1)); le.setAttribute("y1", ay.toFixed(1));
          le.setAttribute("x2", lerp(ax, zielX, leitAnteil).toFixed(1)); le.setAttribute("y2", lerp(ay, zielY, leitAnteil).toFixed(1));
          le.setAttribute("opacity", "1");
        } else le.setAttribute("opacity", "0");
      }
      zeigeUrkunde();
      // Zeile 2: der Lichtzug bei der Landung (die Zeile selbst steht seit 0,55 s — Variante B)
      const z2el = zeile2.current;
      if (z2el && !haus) { const pos = S.zLicht > 0 && S.zLicht < 1 ? `${(120 - 140 * S.zLicht).toFixed(1)}% 0, 0 0` : ""; if (z2el.style.backgroundPosition !== pos) z2el.style.backgroundPosition = pos; }
      // Ruhe und „fertig“
      const fertig = m.tHaupt >= H.FERTIG;
      h.classList.toggle("ruht", fertig);
      if (fertig && !st.fertig) {
        st.fertig = true; h.setAttribute("data-hero-fertig", "");
        const danach = m.danach;
        if (danach) { m.danach = null; uhr.tempo = 1; danach(); }
      }
    };

    // Die Uhr des Auftakts — mit Leistungs-Notbremse (Tempo setzt starteUhr: Handy, Kurzfassung)
    let bilder = 0, summe = 0, letzt = 0, anfang = 0, gemessen = false;
    const uhr: Uhr = neueUhr({
      ende: H.ENDE,
      beiBild: (tz) => {
        m.tHaupt = tz;
        zeige("alles");
        if (gemessen || !uhr.laeuft) return;
        const jetzt = performance.now();
        if (letzt) { summe += Math.min(HELD.NOTBREMSE_HAENGER_MS, jetzt - letzt); bilder++; } else anfang = jetzt;
        letzt = jetzt;
        if (bilder < HELD.NOTBREMSE_BILDER && !(bilder >= 8 && jetzt - anfang > HELD.NOTBREMSE_SPAETESTENS_MS)) return;
        gemessen = true;
        if (summe / bilder > HELD.NOTBREMSE_MS) { h.setAttribute("data-notbremse", ""); uhr.springeZumEnde(); }
      },
    });
    m.uhr = uhr;
    m.zeige = zeige;
    const springeZumEnde = () => { if (!uhr.fertig) uhr.springeZumEnde(); else { m.tHaupt = H.ENDE; zeige("alles"); } };
    // Der Einwilligungs-Hinweis (erster Besuch) liegt hochkant über der ganzen Bühne. Quer liegt er flach darunter
    // (global-ueberfahrt.css) — da läuft der Auftakt einfach weiter.
    const hinweisLiegtDrueber = () => karte.buehne.mobil && document.querySelector(".ew-karte") !== null;
    let gewartet = false;
    /** Startet die Uhr, sobald alles da ist: Ladebild weg (los), Karte steht (hier), Schrift gemessen (schriftDa), kein Hinweis darüber. */
    const starteUhr = () => {
      if (!st.los || !m.schriftDa || uhr.laeuft || uhr.zeit > 0 || uhr.fertig || st.fertig) return;
      // „Weniger Bewegung“, Hero nicht im Bild (z. B. Ankunft mit #gespraech) oder Kartendaten zu spät: gleich das Endbild.
      if (ruhigGewuenscht() || !m.sichtbar) { springeZumEnde(); return; }
      if (hinweisLiegtDrueber()) { gewartet = true; return; } // hinweisWache ruft wieder, sobald gewählt ist
      if (!gewartet && (performance.now() - st.startZeit) / 1000 > HELD.KARTE_SPAETESTENS) { h.setAttribute("data-karte-spaet", ""); springeZumEnde(); return; }
      const kurz = schonGesehen();
      gesehen = true;
      uhr.tempo = (haus ? heldTempoFein : heldTempo)(mobil, kurz);
      uhr.los(kurz ? H.KURZ_AB : 0);
    };
    st.springeZumEnde = springeZumEnde;
    st.starteUhr = starteUhr;
    // Der Hinweis kommt erst nach dem Abruf der Messung — vielleicht mitten im Flug: dann hält die Uhr an und läuft nach der Wahl weiter.
    const hinweisWache = typeof MutationObserver === "undefined" ? null : new MutationObserver(() => {
      if (st.fertig) { hinweisWache?.disconnect(); return; }
      if (hinweisLiegtDrueber()) { if (uhr.laeuft) { uhr.halt(); gewartet = true; } return; }
      if (!gewartet || uhr.laeuft) return;
      if (uhr.zeit > 0) uhr.los(); else starteUhr();
    });
    hinweisWache?.observe(document.getElementById("root") ?? document.body, { childList: true, subtree: true });

    // Ein neuer Anflug nach der Wahl (die Kamera bleibt stehen)
    m.fliege = (ziel) => {
      if (!lage.current) return;
      const zi = IDX[ziel];
      const von = geflogen ? { sch0: R.sch0, sch1: R.sch1, sch2: R.sch2 } : { sch0: S.schraffur, sch1: 0, sch2: 0 };
      wahlUhr?.abbrechen();
      geflogen = true;
      if (ruhigGewuenscht()) {
        schildStaat = ziel;
        WL = baueZeitleiste(WAHL_START, mitKurven(neuesDrehbuch(1, zi, von)), WENDE);
        tWahl = WENDE; zeige("alles");
        return;
      }
      const p0 = einflugAnteil(karte.buehne, karte.kamera, UEBERFAHRT_WEGE[ziel], HOCH, 40);
      WL = baueZeitleiste(WAHL_START, mitKurven(neuesDrehbuch(p0, zi, von)), WENDE);
      tWahl = 0;
      wahlUhr = neueUhr({ ende: WENDE, beiBild: (tz) => { tWahl = tz; zeige("alles"); } });
      wahlUhr.los(0);
    };

    // Erst messen, wenn die Schrift der Überfahrt da ist (die Totale wird aus den Textmaßen gerechnet) — höchstens 0,9 s warten.
    let aus = false;
    void (async () => {
      try {
        await Promise.race([
          Promise.all(["200 60px", "300 19px", "400 15px", "500 12px"].map((f) => document.fonts.load(`${f} "FIAON Inter"`))),
          new Promise((r) => setTimeout(r, 900)),
        ]);
      } catch { /* Ersatzschrift */ }
      if (aus || karte.abgebaut) return;
      m.schriftDa = true;
      karte.vermessen();
      zeige("alles");
      if (ruhigGewuenscht()) springeZumEnde(); else starteUhr();
    })();
    // Ändert sich der Textblock (Schrift, Umbruch, Fenstergröße), wird neu gemessen.
    let textBreite = -1, textHoehe = -1;
    const textBeobachter = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(([e]) => {
      const r = e.contentRect;
      if (karte.abgebaut || (Math.abs(r.width - textBreite) < 0.5 && Math.abs(r.height - textHoehe) < 0.5)) return;
      const erstes = textBreite < 0;
      textBreite = r.width; textHoehe = r.height;
      if (!erstes) karte.vermessen();
    });
    if (text.current) textBeobachter?.observe(text.current);

    // Verlässt der Hero das Bild vor „fertig“: still ans Ende. Glanz und Atmen laufen nur, solange er zu sehen ist.
    const sichtWeg = beobachteSichtbar(h, (sichtbar) => {
      h.classList.toggle("ue-verborgen", !sichtbar);
      const tabVorn = document.visibilityState === "visible";
      if (tabVorn) m.sichtbar = sichtbar;
      if (!sichtbar && tabVorn && st.los && !st.fertig) springeZumEnde();
    });

    // Neigen zum Zeiger (nur Maus/Trackpad, erst nach „fertig“, nie bei „weniger Bewegung“) — gedämpft, etwa wie power3.out 1,1 s
    let ziel = { x: 0, y: 0 }, neigBild = 0, neigZuletzt = 0;
    const neigSchritt = (jetzt: number) => {
      // Feine Fassung: an der Uhr gemessen, damit sie auf 60- und 120-Hertz-Bildschirmen gleich schwer wirkt.
      const zug = haus ? 1 - Math.exp(-Math.min(50, neigZuletzt ? jetzt - neigZuletzt : 16) / 130) : 0.12;
      neigBild = 0; neigZuletzt = jetzt;
      const n = m.neigung;
      n.x += (ziel.x - n.x) * zug; n.y += (ziel.y - n.y) * zug;
      if (Math.abs(ziel.x - n.x) < 0.01 && Math.abs(ziel.y - n.y) < 0.01) { n.x = ziel.x; n.y = ziel.y; neigZuletzt = 0; } else neigBild = requestAnimationFrame(neigSchritt);
      zeige("urkunde");
    };
    const fein = typeof window.matchMedia === "function" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    // Geneigt rechnet der Browser die Schrift der Urkunde um, sie wird weicher (echte Retina, Schärfemaß 904 → 650). Liegt der Zeiger still,
    // richtet sie sich darum nach 0,9 s wieder auf und steht gestochen scharf da; mit der nächsten Bewegung neigt sie sich wie vorher.
    let ruheUhr = 0;
    const zeigerWeg = () => { window.clearTimeout(ruheUhr); ziel = { x: 0, y: 0 }; if (!neigBild && st.fertig) neigBild = requestAnimationFrame(neigSchritt); };
    const zeiger = (e: PointerEvent) => {
      if (!st.fertig || ruhigGewuenscht()) return;
      const r = h.getBoundingClientRect();
      ziel = { x: -((e.clientY - r.top) / r.height - 0.5) * (haus ? 3 : 5), y: ((e.clientX - r.left) / r.width - 0.5) * (haus ? 5 : 8) };
      if (!neigBild) neigBild = requestAnimationFrame(neigSchritt);
      window.clearTimeout(ruheUhr);
      ruheUhr = window.setTimeout(zeigerWeg, 900);
    };
    if (fein) { h.addEventListener("pointermove", zeiger); h.addEventListener("pointerleave", zeigerWeg); }

    // Zweiter Besuch: Das erste Bild ist schon die Totale, sonst blitzt Europa kurz auf.
    if (haus && !st.fertig && schonGesehen()) m.tHaupt = H.KURZ_AB;
    zeige("alles");
    return () => {
      aus = true; m.danach = null;
      uhr.abbrechen(); wahlUhr?.abbrechen();
      m.uhr = null; m.zeige = () => {}; m.fliege = () => {}; m.tHaupt = 0; m.schriftDa = false;
      st.starteUhr = () => {}; st.springeZumEnde = () => {}; st.fertig = false;
      h.removeAttribute("data-hero-fertig"); h.classList.remove("ruht", "ue-verborgen");
      textBeobachter?.disconnect(); hinweisWache?.disconnect(); sichtWeg();
      cancelAnimationFrame(neigBild); window.clearTimeout(ruheUhr);
      if (fein) { h.removeEventListener("pointermove", zeiger); h.removeEventListener("pointerleave", zeigerWeg); }
    };
    // Die Sprache wechselt die Seite (Adresse) — dann baut React den Hero ohnehin neu.
  }, [karte]);

  /** Der Klient wählt einen Bundesstaat (Klick oder Enter). Vor „fertig“ springt der Auftakt erst ans Ende. */
  const waehle = (k: KartenStaat) => {
    if (!steuer.current.fertig) {
      // Feine Fassung: kein Sprung. Der Rest des Flugs läuft in einer halben Sekunde zu Ende, dann fliegt das Licht zum gewählten Staat.
      if (eilen()) { motor.current.danach = () => waehle(k); return; }
      steuer.current.springeZumEnde();
    }
    const s = UEBERFAHRT_STAATEN[k];
    onAnsage(gewaehlt(s.name, s.titel[sprache]));
    if (wahlRef.current === k) return;
    wahlRef.current = k;
    onWahl(k, s.name);
    motor.current.fliege(k);
  };
  /** Der laufende Auftakt kommt in einer halben Sekunde ans Ziel. false: Es läuft keiner, oder das ist die normale Ansicht. */
  const eilen = () => {
    const uhr = motor.current.uhr;
    if (!haus || !uhr?.laeuft) return false;
    uhr.tempo = Math.max(uhr.tempo, (HELD_FEIN.FERTIG - uhr.zeit) / 0.5);
    return true;
  };
  /** Fokus mit der Tastatur auf einem Staat vor „fertig“: sofort das Endbild (die Staaten sind von Anfang an erreichbar). */
  const fokusInWahl = () => { if (!steuer.current.fertig && !eilen()) steuer.current.springeZumEnde(); };

  return (
    <div className="ue-buehne">
      <div className="ue-welt" aria-hidden="true"><canvas className="ue-karte" ref={leinwand} /></div>
      <svg className="ue-bahn" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="ue-bahn-verlauf" ref={verlauf} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#288DFA" stopOpacity=".14" /><stop offset=".7" stopColor="#288DFA" stopOpacity=".78" /><stop offset="1" stopColor="#1D4ED8" stopOpacity="1" />
          </linearGradient>
        </defs>
        <path className="ue-b-glanz" ref={(el) => { if (el) pfade.current[0] = el; }} />
        <path className="ue-b-mitte" ref={(el) => { if (el) pfade.current[1] = el; }} />
        <path className="ue-b-kern" stroke="url(#ue-bahn-verlauf)" ref={(el) => { if (el) pfade.current[2] = el; }} />
        <line className="ue-b-lot" ref={lot} x1="0" y1="0" x2="0" y2="0" opacity="0" />
        <line className="ue-b-leit" ref={leit} x1="0" y1="0" x2="0" y2="0" opacity="0" />
      </svg>
      <div className="ue-orte" aria-hidden="true">
        {(["frankfurt", "muenchen", "zuerich"] as const).map((n) => (
          <div key={n} className="ue-ort" ref={(el) => { if (el) orte.current[n] = el; }}><i /><span>{KW.orte[n]}</span></div>
        ))}
        <div className="ue-abflug" ref={abflug}><span ref={abflugText}>{randvermerk}{!haus && <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 8 8 2M3.4 2H8v4.6" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" /></svg>}</span></div>
        <div className="ue-ort ue-meer" ref={(el) => { if (el) orte.current.atlantik = el; }}><span>{KW.atlantik}</span></div>
        {[0, 1, 2].map((i) => <div key={i} className="ue-funke" ref={(el) => { if (el) funken.current[i] = el; }} />)}
        <div className="ue-ring" ref={ring} />
      </div>
      <div className="ue-licht" ref={licht} aria-hidden="true" />
      <div className="ue-u-ort" ref={uOrt} aria-hidden="true">
        {haus && <i className="hs-boden" ref={boden} />}
        <div className="ue-u-buehne">
          <Urkunde ref={urkunde} groesse="klein" knapp="hochkant" tippen gestochen={haus} {...W} />
        </div>
      </div>
      <div className="ue-wahl" role="group" aria-label={wahlName} onFocus={fokusInWahl}>
        {KARTEN_STAATEN.map((k, i) => (
          <button key={k} className="ue-staat" type="button" data-seite={i === 2 ? "oben" : "rechts"} aria-pressed={wahl === k}
            ref={(el) => { if (el) knoepfe.current[i] = el; }} onClick={() => waehle(k)}>
            <span className="ue-punkt" aria-hidden="true"><i /></span>
            <span className="ue-name">{UEBERFAHRT_STAATEN[k].name}<small className="ue-vorschau" aria-hidden="true">{UEBERFAHRT_STAATEN[k].titel[sprache]}</small></span>
          </button>
        ))}
      </div>
    </div>
  );
}
