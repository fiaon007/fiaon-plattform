// ═══════════════════════════════════════════════════════════════════════════
// DER HERO „DIE ÜBERFAHRT“ — fiaon.com/ und /en (E-542, Hero, 01.12.2026)
//
// Justin (01.12.2026): „Es wird V2 – das Design gefällt mir sehr gut, die Animation kann ruhig ein wenig länger sein – aber TOP!“
// Und vorher: „Sollte der HERO nicht clean, überzeugend sein und erst später der Preis?“ — darum steht hier KEIN Betrag und
// keine Presse-Zeile (die steht genau einmal in der Presse-Bühne). Das Honorar kommt im zweiten Akt (UrkundenWende im
// Abschnitt „Ein Mandat“ direkt darunter).
//
// Was man sieht: links der Text — die Überschrift trägt klein das Suchwort („US-Gesellschaft gründen · mit aktiver Betreuung“,
// E-439), dann „Von hier aus. / Ihre Firma in den USA.“ —, rechts (am Handy darunter) die Bühne mit Karte, Flug und gläserner
// Urkunde (HeldBuehne.tsx, eigener Bündel-Teil). Der Klient wählt den Bundesstaat, die Seite nie (D6).
//
// Dieser Teil liegt im Seiten-Bündel und steht sofort da: Vor dem Ladebild zart (Überschrift und Unterzeile bei 30 %, LCP —
// Lehre aus E-533), danach die Text-Spur als CSS-Animation mit den Zeiten aus drehbuch.ts (Zeile 2 ab 0,55 s, Unterzeile
// 0,85 s, Knöpfe 0,94 s). Die Bühne kommt nach; fällt sie aus, bleiben Text und Knöpfe (Fehlergrenze).
// „Weniger Bewegung“: sofort das Endbild. Am Ende des Auftakts steht data-hero-fertig am Hero.
// Stil: styles/global-ueberfahrt.css (Präfix ue-), Schrift „FIAON Inter“ nur hier und im zweiten Akt (.ue-schrift).
// ═══════════════════════════════════════════════════════════════════════════
import { Suspense, lazy, useCallback, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { TEXT_SPUR, RUHE, HELD } from "./drehbuch";
import { neueHeldSteuer, type HeldSteuer } from "./held-steuer";
import { nachLadebild, ruhigGewuenscht } from "../bewegung";
import { Fehlergrenze } from "../Fehlergrenze";
import { schmuckLaden } from "../schmuck-laden";
import type { KartenStaat } from "../karte/daten";
import "@/styles/global-tokens.css";
import "@/styles/global-ueberfahrt-schrift.css";
import "@/styles/global-ueberfahrt.css";
// Der Stil der gläsernen Urkunde gehört ins Stilblatt der Startseite (E-542 Nachtrag 1): Als eigene, nachgeladene Datei konnte er
// allein ausfallen — dann stand ein riesiges Siegel über der Karte und das Honorar im zweiten Akt war nicht zu lesen.
import "@/styles/global-ueberfahrt-urkunde.css";

// Die Bühne (Karte, Uhr, Urkunde) als eigener Bündel-Teil — der Abruf beginnt, sobald dieser Baustein geladen ist.
const ladeBuehne = () => schmuckLaden("HeldBuehne", () => import("./HeldBuehne"));
const HeldBuehne = lazy(ladeBuehne);
void ladeBuehne().catch(() => { /* die Fehlergrenze zeigt dann nur Text und Knöpfe */ });

export interface HeldTexte {
  /** Kleine Zeile ÜBER der Überschrift (nur /business/privatpersonen — dort trägt die Überschrift selbst das Suchwort). */
  auge?: string;
  /** E-635: Ort hinter der kleinen Zeile der Startseite („… · London“) — fällt am Handy weg. */
  augeOrt?: string;
  /** Kleiner erster Teil IN der Überschrift mit dem Suchwort (Startseite, VERKAUF_TEXTE.buehne.h1a); hinter „ · “ fällt er am Handy weg. */
  titelAuge?: string;
  /** Die zwei großen Zeilen der Überschrift. */
  zeile1: string;
  zeile2: string;
  /** Die Unterzeile (Sätze einzeln — am Rechner steht jeder auf seiner Zeile). */
  unter: ReactNode[];
  knopfAngebot: string;
  knopfGespraech: string;
  /** „Bundesstaat wählen“ (Name der Gruppe für Vorleseprogramme). */
  wahlName: string;
  /** „Gewählt: Florida, Articles of Organization.“ */
  gewaehlt: (staat: string, dokument: string) => string;
  /** Beschriftung des Winkels nach unten. */
  weiter: string;
}

/**
 * Ruht der Kopf der Seite? Im allerersten Bild steht er noch im Fluss und schiebt alles nach unten (E-533, CLS 0,33). Bis er
 * fest liegt, wartet der Hero unsichtbar (höchstens 1,2 s) — wie KinoGlas.tsx.
 */
function kopfRuht(): boolean {
  const k = document.querySelector<HTMLElement>("header.gk, #root header");
  if (!k) return true;
  const lage = getComputedStyle(k).position;
  return lage === "fixed" || lage === "sticky" || lage === "absolute";
}

const Pfeil = () => (
  <svg className="ue-pfeil" viewBox="0 0 14 10" aria-hidden="true"><path d="M1 5h11.5M8.5 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export default function HeldUeberfahrt({ t, sprache, wahl, onWahl, onAngebot, onGespraech, weiterZiel }: {
  t: HeldTexte;
  sprache: "de" | "en";
  /** Der gewählte Bundesstaat — null, solange der Klient nicht gewählt hat (die Seite wählt nie selbst). */
  wahl: KartenStaat | null;
  onWahl: (staat: KartenStaat, name: string) => void;
  onAngebot: () => void;
  onGespraech: () => void;
  /** Kennung des Abschnitts, zu dem der Winkel führt (der zweite Akt). */
  weiterZiel: string;
}) {
  const held = useRef<HTMLElement>(null), text = useRef<HTMLDivElement>(null), zeile2 = useRef<HTMLSpanElement>(null);
  const steuer = useRef<HeldSteuer>(neueHeldSteuer());
  const [ohneKarte, setOhneKarte] = useState(false);
  const [ansage, setAnsage] = useState("");
  const ohne = useCallback(() => {
    setOhneKarte(true);
    // Ohne Bühne ist der Hero fertig, sobald der Text steht (Merker für Prüfungen und Fotos).
    held.current?.setAttribute("data-hero-fertig", "");
  }, []);

  // ── Auftakt der Text-Spur: "w" bis der Kopf ruht, "0" zart da, "1" nach dem Ladebild (dann startet auch die Uhr der Bühne) ──
  useLayoutEffect(() => {
    const h = held.current;
    if (!h) return;
    const T = TEXT_SPUR;
    const zeiten: Record<string, number> = {
      "auge-ab": T.auge.ab, "auge-dauer": T.auge.dauer, "wort-ab": T.wort.ab, "wort-dauer": T.wort.dauer, "wort-staffel": T.wort.staffel,
      "z2-ab": T.zeile2.ab, "z2-dauer": T.zeile2.dauer, "unter-ab": T.unter.ab, "unter-dauer": T.unter.dauer,
      "knopf-ab": T.knopf.ab, "knopf-dauer": T.knopf.dauer, "knopf-staffel": T.knopf.staffel, "weiter-ab": T.weiter.ab, "weiter-dauer": T.weiter.dauer,
      "atem-dauer": RUHE.atmen.dauer, "glanz-alle": RUHE.glanz.alle, "glanz-ab": Math.max(0, RUHE.glanz.ab - HELD.FERTIG), "welle": RUHE.welle,
    };
    for (const [k, w] of Object.entries(zeiten)) h.style.setProperty(`--ue-t-${k}`, `${w}s`);
    h.style.setProperty("--ue-t-atem-anzahl", String(RUHE.atmen.anzahl));

    const st = steuer.current;
    let aus = false, bild = 0, weg = () => {};
    const t0 = performance.now();
    const an = () => {
      h.setAttribute("data-kino", "1");
      st.los = true;
      st.startZeit = performance.now();
    };
    const los = () => {
      if (aus) return;
      if (ruhigGewuenscht()) { an(); st.springeZumEnde(); return; }
      h.setAttribute("data-kino", "0");
      weg = nachLadebild(() => {
        // Zwei Bilder Abstand: Das Ladebild beginnt seinen Ausgang, dann setzt der Auftakt ein (wie die Glas-Bühne vorher).
        bild = requestAnimationFrame(() => {
          bild = requestAnimationFrame(() => { if (aus) return; an(); st.starteUhr(); });
        });
      });
    };
    // Der Hero ist das erste Element der Seite: Er ruht, wenn der Kopf fest liegt UND er selbst oben steht (Messung 01.12.: im
    // ersten Bild stand er noch 147 px tiefer — sichtbar wäre das eine Layout-Verschiebung von 0,17).
    const ruht = () => kopfRuht() && Math.abs(h.getBoundingClientRect().top + window.scrollY) < 2;
    let ruhig = 0;
    const warten = () => {
      bild = 0;
      ruhig = ruht() ? ruhig + 1 : 0;
      // Zwei Bilder in Folge in Ruhe (oder höchstens 1,2 s warten) — dann erst zeigen.
      if (ruhig >= 2 || performance.now() - t0 > 1200) { los(); return; }
      bild = requestAnimationFrame(warten);
    };
    h.setAttribute("data-kino", "w");
    bild = requestAnimationFrame(warten);
    // Sicherung: Geht das Ladebild nie (Fehler, Tab im Hintergrund), steht der Hero nach 5 s trotzdem — im Endbild.
    const sicher = window.setTimeout(() => { if (!st.los) { an(); st.springeZumEnde(); } }, 5000);
    // Wer druckt, sieht alles sofort.
    const sofort = () => { if (!st.los) an(); st.springeZumEnde(); };
    window.addEventListener("beforeprint", sofort);
    return () => { aus = true; weg(); cancelAnimationFrame(bild); window.clearTimeout(sicher); window.removeEventListener("beforeprint", sofort); };
  }, []);

  const [augeKurz, ...augeRest] = (t.titelAuge ?? "").split(" · ");
  const [markeVorn, ...zeileHinten] = (t.auge ?? "").split(" · ");
  const woerter = t.zeile1.split(" ");
  // Die längste Zeile bestimmt die Größe am Handy. Sind die Zeilen lang (Überschrift aus dem Registereintrag auf
  // /business/privatpersonen), steht die Überschrift eine Stufe kleiner und darf umbrechen (data-lang) — sonst lief sie aus dem Bild.
  const laengste = Math.max(t.zeile1.length, t.zeile2.length);

  return (
    <section ref={held} className="ue-held ue-schrift" aria-labelledby="ue-titel" data-ohne-karte={ohneKarte ? "" : undefined}
      data-lang={laengste > 24 ? "" : undefined} style={{ ["--ue-z" as string]: String(laengste) }}>
      <div className="ue-held-text" ref={text}>
        {t.auge && <p className={`ue-auge${t.augeOrt ? " ue-auge-marke" : ""}`}>{zeileHinten.length > 0 ? <><span className="ue-auge-lang">{markeVorn} · </span>{zeileHinten.join(" · ")}</> : t.auge}{t.augeOrt && <span className="ue-auge-lang"> · {t.augeOrt}</span>}</p>}
        <h1 className="ue-titel" id="ue-titel">
          {t.titelAuge && (
            // Der Punkt steht nur für Vorleseprogramme und Suchmaschinen — so ist die Überschrift wortgleich mit dem Vorab-Text.
            <span className="ue-titel-auge">{augeKurz}{augeRest.length > 0 && <span className="ue-auge-lang"> · {augeRest.join(" · ")}</span>}<span className="ue-sr">.</span></span>
          )}
          {t.titelAuge && " "}
          <span className="ue-z1">
            {woerter.map((w, i) => (
              <span key={`${w}-${i}`}><span className="ue-w" style={{ ["--i" as string]: String(i) }}>{w}</span>{i < woerter.length - 1 ? " " : ""}</span>
            ))}
          </span>{" "}
          <span className="ue-z2"><span className="ue-z2-innen" ref={zeile2}>{t.zeile2}</span></span>
        </h1>
        <p className="ue-unter">{t.unter.map((s, i) => <span key={i} className="ue-satz">{s}{i < t.unter.length - 1 ? " " : ""}</span>)}</p>
        <div className="ue-tun">
          <button type="button" className="ue-knopf" onClick={onAngebot}>{t.knopfAngebot}</button>
          <button type="button" className="ue-knopf ue-glas" style={{ ["--i" as string]: "1" }} onClick={onGespraech}>{t.knopfGespraech}<Pfeil /></button>
        </div>
      </div>

      {/* Fällt die Bühne aus (auch ein Bündel-Teil, der nicht lädt), bleiben Überschrift, Unterzeile und Knöpfe. */}
      <Fehlergrenze beiFehler={ohne}>
        <Suspense fallback={null}>
          <HeldBuehne steuer={steuer} held={held} text={text} zeile2={zeile2} sprache={sprache} wahl={wahl} onWahl={onWahl}
            onAnsage={setAnsage} wahlName={t.wahlName} gewaehlt={t.gewaehlt} onOhneKarte={ohne} />
        </Suspense>
      </Fehlergrenze>
      <p className="ue-sr" aria-live="polite">{ansage}</p>

      <a className="ue-weiter" href={`#${weiterZiel}`} aria-label={t.weiter} onClick={(e) => {
        e.preventDefault();
        const ziel = document.getElementById(weiterZiel);
        ziel?.focus({ preventScroll: true });
        ziel?.scrollIntoView({ behavior: ruhigGewuenscht() ? "auto" : "smooth", block: "start" });
      }}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </a>
    </section>
  );
}
