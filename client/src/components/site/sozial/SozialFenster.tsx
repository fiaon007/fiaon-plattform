// ═══════════════════════════════════════════════════════════════════════════
// DAS SOCIAL-FENSTER (E-296, 06.10.2026)
//
// Justin: „zeig unsere Social Media Profile … auf der Startseite vielleicht
// Karussels, iPhone MockUp und innen der Feed … das überall ein wenig Leben
// reinkommt, aber eben mit coolen modernen Animationen“.
//
// Ein Abschnitt, zwei Looks:
//   · „dunkel“  — Startseite, /privatkunden, /en/personal (dunkle Bühne)
//   · „kanzlei“ — /business, /en/business (Papierweiß, Haarlinien, Serife)
// Drei Zustände:
//   · mit Beiträgen: ein iPhone aus CSS mit dem Profil @fiaon.ltd — Ring,
//     Name, „Folgen“ (KEINE Beitragszahl: die echte steht nur auf Instagram,
//     Prüfung 06.10.2026) — und dem Raster, durch das man selbst scrollt
//     (E-640: Justin „ich möchte darin scrollen können“). Bis jemand das
//     Handy anfasst, fährt es langsam von selbst (nur im Bild, nie bei
//     weniger Bewegung, abschaltbar über „Bewegung anhalten“, WCAG 2.2.2);
//     daneben (am Handy darunter) die neuesten Beiträge als Karten. Im Feed stehen nur Beiträge, die auf
//     Instagram als veröffentlicht gemeldet sind (Vertrag).
//   · ohne Beiträge (Stand heute in Produktion): kein Handy, nur die beiden
//     Profile als Band — nichts, was so tut, als gäbe es Inhalte.
//   · solange der Feed lädt: dasselbe Band, aber unsichtbar (Platz gehalten,
//     kein falscher Inhalt, kein Springen im leeren Fall). Die Einblendung
//     läuft erst zum tatsächlich gezeigten Inhalt.
// Klick auf Kachel oder Karte: die große Ansicht auf der Seite (SozialAnsicht)
// mit Folien, Text, KI-Hinweis und dem Link zum echten Post.
//
// Bewegung nur über transform, opacity, clip-path; Schleifen laufen nur im
// Bild und bei sichtbarem Tab (beobachteSichtbar); „weniger Bewegung“ zeigt
// den Endzustand ohne Schleife. Der Ring dreht sich einmal (unter 5 s).
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import type { SozialFeedMarke, SozialFeedPost } from "@shared/fiaon-sozial-feed";
import type { SozialesProfil } from "@shared/fiaon-sozial";
import { useSprache, useWoerter } from "@/i18n/sprache";
import { SOZIAL_WOERTER, type SozialWoerter } from "@/i18n/sozial";
import { beobachteSichtbar, ruhigGewuenscht, useEinmalSichtbar, useNeigung } from "@/components/site/global/bewegung";
import { useHaus, useHaussatz } from "@/components/site/global/hausansicht";
import { anzeigeText, bildMasse, sozialDatum, useSozialFeed } from "./sozial-daten";
import { SozialAnsicht, type SozialAussehen } from "./SozialAnsicht";
import { KanalZeichen, KarussellZeichen, HakenZeichen, KettenZeichen, NachAussenZeichen, PfeilZeichen, Profilbild, RasterZeichen, ReelZeichen, Statusleiste, UnterleisteZeichen } from "./SozialZeichen";
import { SozialBild } from "./SozialBild";
import "@/styles/sozial-fenster.css";

/** Wie viele Karten das Karussell höchstens zeigt — die neuesten. */
const KARTEN_MAX = 8;
/** So viele Beiträge zeigt das Profil im Handy (acht volle Reihen). */
const PROFIL_MAX = 24;
/** So schnell fährt der Feed von selbst (Pixel je Sekunde) und so lange ruht er, nachdem jemand gescrollt hat. */
const FAHRT_PX = 20;
const RUHE_MS = 5000;

const neuesteZuerst = (a: SozialFeedPost, b: SozialFeedPost) => (a.datum < b.datum ? 1 : a.datum > b.datum ? -1 : b.id - a.id);
/** Gemerkt je Besucher: „Bewegung anhalten“ (nur Bequemlichkeit — ohne Speicher läuft es eben wieder). */
const BEWEGUNG_SCHLUESSEL = "fiaon-sozial-bewegung";

/**
 * Was ein Screenreader zu einem Beitrag hört (Prüfung 06.10.2026): „Beitrag ansehen: <Titel>, Karussell, Mit KI
 * erstellt“. Der Titel steht in der Sprache des Beitrags (lang="de" auf den englischen Seiten, WCAG 3.1.2), der
 * KI-Hinweis gehört in den Namen (Art. 50 KI-VO) — nicht nur sichtbar an der Kachel.
 */
function Vorlesen({ p, w }: { p: SozialFeedPost; w: SozialWoerter }) {
  const art = p.format === "karussell" && p.bilder.length > 1 ? w.karussell : p.format === "reel" ? w.reel : "";
  return (
    <>
      <span className="sz-unsichtbar">{w.ansehenVor} </span>
      <span className="sz-unsichtbar" lang={w.inhaltLang || undefined}>{anzeigeText(p.titel)}</span>
      {art && <span className="sz-unsichtbar">, {art}</span>}
      {p.ki && <span className="sz-unsichtbar">, {w.kiHinweis}</span>}
    </>
  );
}

// ── Die Kachel im Handy ─────────────────────────────────────────────────────
// Ein Tab-Halt für das ganze Raster (E-640): 24 Kacheln einzeln wären 24 Halte. Darin führen die Pfeiltasten.
function Kachel({ p, w, onOeffnen, i, halt }: { p: SozialFeedPost; w: SozialWoerter; onOeffnen: (p: SozialFeedPost) => void; i: number; halt: boolean }) {
  const b = p.bilder[0].klein;
  const m = bildMasse(b);
  return (
    <button type="button" className="sz-kachel" data-i={i} tabIndex={halt ? 0 : -1} style={{ ["--i" as string]: Math.min(i, 9) } as CSSProperties} onClick={() => onOeffnen(p)}>
      <SozialBild src={b.url} width={m.width} height={m.height} />
      {p.format === "karussell" && p.bilder.length > 1 && <span className="sz-art" aria-hidden="true"><KarussellZeichen groesse={13} /></span>}
      {p.format === "reel" && <span className="sz-art" aria-hidden="true"><ReelZeichen groesse={13} /></span>}
      <Vorlesen p={p} w={w} />
    </button>
  );
}

/**
 * Das Scrollen im Handy (E-640). Zwei Zustände:
 *   · fährt: Der Bildschirm steht still (overflow hidden), der Inhalt wandert per transform — ruckelfrei, ohne Rechenlast.
 *   · frei:  Jemand hat das Handy angefasst. Die Fahrt endet genau dort, wo sie war, ab jetzt ist es echtes Scrollen.
 * Die Seite bleibt nie hängen: Mit der Maus übernimmt das Handy erst, wenn sich der ZEIGER darin bewegt (nicht, wenn die
 * Seite unter einem ruhenden Zeiger durchläuft); mit dem Finger nur, wenn das Handy ganz im Bild steht (data-greifbar).
 * Am Ende des Feeds scrollt die Seite weiter (kein overscroll-behavior: contain).
 */
function useFeedFahrt(angehalten: boolean, selbst: boolean) {
  const rolle = useRef<HTMLDivElement>(null);
  const spur = useRef<HTMLDivElement>(null);
  const uhr = useRef(0);
  const zeigerDrin = useRef(false);
  const fest = useRef(angehalten);
  fest.current = angehalten;

  const masse = useCallback(() => {
    const r = rolle.current, s = spur.current;
    if (!r || !s) return { weg: 0, dauer: 0 };
    const weg = Math.max(0, s.offsetHeight - r.clientHeight);
    return { weg, dauer: Math.max(12, weg / FAHRT_PX) };
  }, []);
  const uebernehmen = useCallback(() => {
    const r = rolle.current, s = spur.current;
    window.clearTimeout(uhr.current);
    if (!r || !s || r.dataset.frei === "1") return;
    const y = Math.max(0, -new DOMMatrixReadOnly(getComputedStyle(s).transform).m42);
    r.dataset.frei = "1";
    r.scrollTop = y;
  }, []);
  const weiterfahren = useCallback(() => {
    const r = rolle.current; if (!selbst || !r || fest.current || zeigerDrin.current || r.contains(document.activeElement) || ruhigGewuenscht()) return;
    const { weg, dauer } = masse();
    const y = Math.min(weg, r.scrollTop);
    // Dieselbe Stelle in der Fahrt: 3 % Ruhe am Anfang und am Ende (szFahren).
    r.style.setProperty("--sz-ab", `${-(0.03 + 0.94 * (weg ? y / weg : 0)) * dauer}s`);
    r.scrollTop = 0;
    delete r.dataset.frei;
  }, [masse, selbst]);
  const ruhen = useCallback(() => {
    window.clearTimeout(uhr.current);
    uhr.current = window.setTimeout(weiterfahren, RUHE_MS);
  }, [weiterfahren]);

  useEffect(() => {
    const r = rolle.current, s = spur.current; if (!r || !s) return;
    const messen = () => {
      const { weg, dauer } = masse();
      r.style.setProperty("--weg", `${weg}px`);
      r.style.setProperty("--sz-dauer", `${dauer}s`);
    };
    messen();
    if (ruhigGewuenscht()) r.dataset.frei = "1";
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(messen);
    ro?.observe(r); ro?.observe(s);
    // Mit dem Finger: nur, wenn das ganze Handy im Bild steht — sonst wischt man die Seite, wie gewohnt.
    const io = typeof IntersectionObserver === "undefined" ? null
      : new IntersectionObserver((alle) => { r.dataset.greifbar = alle[alle.length - 1].intersectionRatio > 0.97 ? "1" : "0"; }, { threshold: [0, 0.9, 0.98, 1] });
    io?.observe(r);
    const finger = () => { if (r.dataset.greifbar === "1") uebernehmen(); };
    const gescrollt = () => { if (r.dataset.frei === "1") ruhen(); };
    r.addEventListener("touchstart", finger, { passive: true });
    r.addEventListener("scroll", gescrollt, { passive: true });
    return () => { ro?.disconnect(); io?.disconnect(); window.clearTimeout(uhr.current); r.removeEventListener("touchstart", finger); r.removeEventListener("scroll", gescrollt); };
  }, [masse, ruhen, uebernehmen]);

  // „Bewegung anhalten“: stehen bleiben, wo der Feed gerade ist (nichts springt); „fortsetzen“ fährt von dort weiter.
  useEffect(() => { if (angehalten) uebernehmen(); else if (rolle.current?.dataset.frei === "1") weiterfahren(); }, [angehalten, uebernehmen, weiterfahren]);

  return {
    rolle, spur,
    griffe: {
      onPointerMove: (e: PointerEvent) => { if (e.pointerType === "mouse" && (e.movementX || e.movementY)) { zeigerDrin.current = true; uebernehmen(); } },
      onPointerLeave: (e: PointerEvent) => { if (e.pointerType === "mouse") { zeigerDrin.current = false; ruhen(); } },
      onFocus: uebernehmen,
      onBlur: ruhen,
    },
  };
}

// ── Das Handy ───────────────────────────────────────────────────────────────
function Handy({ posts, profile, w, aussehen, onOeffnen }: { posts: SozialFeedPost[]; profile: SozialesProfil[]; w: SozialWoerter; aussehen: SozialAussehen; onOeffnen: (p: SozialFeedPost) => void }) {
  const neigung = useRef<HTMLDivElement>(null);
  useNeigung(neigung);
  const ig = profile.find((x) => x.kanal === "instagram");
  const fb = profile.find((x) => x.kanal === "facebook");
  // Nur volle Reihen (ab zwei Reihen) — eine halbe Reihe sähe nach „fehlt etwas“ aus; der Rest steht auf Instagram.
  const satz = posts.length >= 6 ? posts.slice(0, Math.floor(Math.min(posts.length, PROFIL_MAX) / 3) * 3) : posts;
  // WCAG 2.2.2: Was sich länger als fünf Sekunden von selbst bewegt, lässt sich anhalten — sichtbar, für alle.
  const [angehalten, setAngehalten] = useState(() => { try { return localStorage.getItem(BEWEGUNG_SCHLUESSEL) === "aus"; } catch { return false; } });
  const umschalten = () => setAngehalten((a) => {
    try { if (a) localStorage.removeItem(BEWEGUNG_SCHLUESSEL); else localStorage.setItem(BEWEGUNG_SCHLUESSEL, "aus"); } catch { /* ohne Speicher */ }
    return !a;
  });
  // Feine Startseite (E-698): Der Feed fährt nicht von selbst, er zieht beim Scrollen der Seite mit (startseite-szenen.css, 14).
  const haus = useHaus();
  const { rolle, spur, griffe } = useFeedFahrt(angehalten, !haus);
  // Der Knopf hält auch das selbst blätternde Karussell an (Reihe liest denselben Schlüssel) — darum schon ab zwei Beiträgen.
  const knopfZeigen = posts.length >= 2 && !haus && !ruhigGewuenscht();
  const [halt, setHalt] = useState(0);
  const tasten = (e: KeyboardEvent<HTMLDivElement>) => {
    const schritt = ({ ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 } as Record<string, number>)[e.key];
    const von = Number((e.target as HTMLElement).dataset?.i);
    if (!schritt || !Number.isInteger(von)) return;
    e.preventDefault();
    const nach = Math.max(0, Math.min(satz.length - 1, von + schritt));
    setHalt(nach);
    rolle.current?.querySelector<HTMLElement>(`.sz-kachel[data-i="${nach}"]`)?.focus();
  };
  const ki = satz.filter((p) => p.ki).length;
  const kanzlei = aussehen === "kanzlei";
  return (
    <div className="sz-handy-ort" data-angehalten={angehalten ? "1" : undefined}>
      <div className="sz-schein" aria-hidden="true" />
      <div ref={neigung} className="sz-neigung">
        <div className="sz-handy" role="group" aria-label={w.handyLabel}>
          <span className="sz-taste a" aria-hidden="true" /><span className="sz-taste b" aria-hidden="true" /><span className="sz-taste c" aria-hidden="true" /><span className="sz-taste d" aria-hidden="true" />
          <div className="sz-schirm">
            <div className="sz-schirm-inhalt">
              <Statusleiste />
              <div className="sz-oben" aria-hidden="true">
                <b>fiaon.ltd<HakenZeichen /></b>
                <span className="sz-oben-rechts"><UnterleisteZeichen art="neu" /><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg></span>
              </div>
              <div ref={rolle} className="sz-rolle" {...griffe}>
                <div ref={spur} className="sz-spur">
                  <div className="sz-profilkopf">
                    <Profilbild groesse={62} />
                    {/* Keine Zahl der Beiträge: Die echte steht nur auf Instagram — eine Zahl an dieser Stelle läse sich als Profil-Kennzahl. */}
                    <div className="sz-profil-zahlen">
                      <b className="sz-profil-name">{kanzlei ? w.profilNameKanzlei : w.profilName}</b>
                      {kanzlei && <span>{w.bioKanzlei}</span>}
                    </div>
                  </div>
                  <div className="sz-bio">
                    {!kanzlei && <><small>{w.kategorie}</small><p>{w.bio}</p></>}
                    <span className="sz-bio-link"><KettenZeichen /> {kanzlei ? "fiaon.com/business" : "fiaon.com"}</span>
                  </div>
                  <div className="sz-profil-knoepfe">
                    {ig && <a className="sz-folgen" href={ig.href} target="_blank" rel="noopener noreferrer" aria-label={w.folgenAria}>{w.folgen}</a>}
                    {fb && <a className="sz-zweit" href={fb.href} target="_blank" rel="noopener noreferrer" aria-label={w.facebookAria}>{w.facebook}</a>}
                  </div>
                  <div className="sz-reiter" aria-hidden="true"><span className="an"><RasterZeichen /></span><span><UnterleisteZeichen art="reels" /></span></div>
                  <div className="sz-raster" role="group" aria-label={w.rasterLabel} onKeyDown={tasten}>
                    {satz.map((p, i) => <Kachel key={p.id} p={p} w={w} onOeffnen={onOeffnen} i={i} halt={i === Math.min(halt, satz.length - 1)} />)}
                  </div>
                  {ig && (
                    <a className="sz-mehr" href={ig.href} target="_blank" rel="noopener noreferrer">
                      <span className="sz-mehr-ring" aria-hidden="true"><KanalZeichen kanal="instagram" /></span>
                      <b>{w.mehrTitel}</b>
                      <span className="blau">{w.mehrLink}</span>
                    </a>
                  )}
                </div>
              </div>
              <div className="sz-unterleiste" aria-hidden="true">
                <UnterleisteZeichen art="start" /><UnterleisteZeichen art="suche" /><UnterleisteZeichen art="neu" /><UnterleisteZeichen art="reels" /><Profilbild groesse={22} ring={false} className="klein" />
              </div>
              <span className="sz-heimbalken" aria-hidden="true" />
            </div>
            <span className="sz-glanz" aria-hidden="true" />
          </div>
        </div>
      </div>
      <div className="sz-handy-fuss">
        {knopfZeigen && (
          <button type="button" className="sz-bewegung" onClick={umschalten}>
            <span className="sz-bewegung-zeichen" aria-hidden="true">{angehalten ? <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><path d="M3 1.8v8.4L10 6z" /></svg> : <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><rect x="2.4" y="2" width="2.4" height="8" rx=".6" /><rect x="7.2" y="2" width="2.4" height="8" rx=".6" /></svg>}</span>
            {angehalten ? w.bewegungAn : w.bewegungAus}
          </button>
        )}
        {/* E-640: EIN lesbarer Satz statt eines schwarzen Etiketts auf jeder Kachel, das den Titel verdeckte (Art. 50 KI-VO:
            klar erkennbar, beim ersten Blick). Jede Kachel nennt es zusätzlich im Namen für Vorleser, jede Karte im Kopf. */}
        {ki > 0 && <p className="sz-ki-satz">{ki === satz.length ? w.kiSatzAlle : w.kiSatzEinige}</p>}
      </div>
    </div>
  );
}

// ── Die Karten der neuesten Beiträge ───────────────────────────────────────
function Karte({ p, w, onOeffnen, i }: { p: SozialFeedPost; w: SozialWoerter; onOeffnen: (p: SozialFeedPost) => void; i: number }) {
  const haus = useHaus();
  const textId = useId();
  const nameId = useId();
  const { klein, gross } = p.bilder[0];
  const m = bildMasse(gross);
  // Die Karte ist breiter als das kleine Web-Bild (480 px): Der Browser wählt selbst, was sein Bildschirm braucht.
  const stufen = klein.url !== gross.url && klein.breite && gross.breite ? `${klein.url} ${klein.breite}w, ${gross.url} ${gross.breite}w` : undefined;
  const datum = sozialDatum(p.datum, w.locale);
  const stil = { ["--i" as string]: i } as CSSProperties;
  return (
    <li className="sz-karte" style={stil}>
      <button type="button" className="sz-karte-flaeche" onClick={() => onOeffnen(p)} aria-labelledby={nameId} aria-describedby={textId}>
        <span className="sz-karte-kopf" aria-hidden="true"><Profilbild groesse={30} ring={false} /><span className="sz-karte-wer"><b>fiaon.ltd</b>{p.ki && <small>{w.kiHinweis}</small>}</span>{datum && <time dateTime={p.datum}>{datum}</time>}</span>
        <span className={`sz-karte-bild${p.format === "reel" ? " reel" : ""}`}>
          <SozialBild src={klein.url} srcSet={stufen} sizes="(max-width: 720px) 72vw, 380px" width={m.width} height={m.height} alt={anzeigeText(p.alt || p.titel)} lang={w.inhaltLang || undefined} />
          {p.format === "karussell" && p.bilder.length > 1 && <span className="sz-art" aria-hidden="true"><KarussellZeichen groesse={15} /></span>}
          {p.format === "reel" && <span className="sz-art" aria-hidden="true"><ReelZeichen groesse={15} /></span>}
        </span>
        <span id={textId} className="sz-karte-text" lang={w.inhaltLang || undefined}>{haus ? ganzeSaetze(anzeigeText(p.text || p.titel)) : anzeigeText(p.text || p.titel)}</span>
        <span className="sz-karte-mehr" aria-hidden="true">{w.ansehen}<PfeilZeichen groesse={14} /></span>
        <span id={nameId} className="sz-unsichtbar"><Vorlesen p={p} w={w} /></span>
      </button>
    </li>
  );
}

function Reihe({ posts, w, onOeffnen }: { posts: SozialFeedPost[]; w: SozialWoerter; onOeffnen: (p: SozialFeedPost) => void }) {
  const haus = useHaus();
  const spur = useRef<HTMLUListElement>(null);
  const balken = useRef<HTMLElement>(null);
  const [rand, setRand] = useState({ anfang: true, ende: posts.length < 2 });
  useEffect(() => {
    const s = spur.current; if (!s) return;
    let raf = 0;
    const lesen = () => {
      raf = 0;
      const max = Math.max(0, s.scrollWidth - s.clientWidth);
      const anteil = s.scrollWidth > 0 ? Math.min(1, s.clientWidth / s.scrollWidth) : 1;
      const pos = max > 0 ? s.scrollLeft / max : 0;
      // Der Fortschritt ist ein Balken, der wandert (transform) — keine Breite, kein Layout.
      if (balken.current) { balken.current.style.setProperty("--anteil", anteil.toFixed(4)); balken.current.style.setProperty("--pos", pos.toFixed(4)); }
      setRand((r) => { const n = { anfang: s.scrollLeft < 4, ende: s.scrollLeft > max - 4 }; return r.anfang === n.anfang && r.ende === n.ende ? r : n; });
    };
    const beim = () => { if (!raf) raf = requestAnimationFrame(lesen); };
    lesen();
    s.addEventListener("scroll", beim, { passive: true });
    window.addEventListener("resize", beim);
    return () => { s.removeEventListener("scroll", beim); window.removeEventListener("resize", beim); if (raf) cancelAnimationFrame(raf); };
  }, [posts.length]);
  const blaettern = (richtung: 1 | -1) => {
    const s = spur.current; if (!s) return;
    const karte = s.querySelector<HTMLElement>(".sz-karte");
    const schritt = karte ? karte.getBoundingClientRect().width + parseFloat(getComputedStyle(s).columnGap || "16") : s.clientWidth * 0.8;
    s.scrollBy({ left: richtung * schritt, behavior: ruhigGewuenscht() ? "auto" : "smooth" });
  };
  // 06.10.2026 abends (Justin: „präsenter … Karussell“): Das Karussell blättert von selbst, alle 4,5 s eine Karte, am Ende
  // weich zurück zum Anfang. Nie bei „weniger Bewegung“, nie außer Sicht oder im Hintergrund-Tab, nie solange Zeiger oder
  // Fokus darauf liegen, 9 s Ruhe nach jedem Wischen/Klicken — und aus, wenn „Bewegung anhalten“ gedrückt ist (WCAG 2.2.2).
  useEffect(() => {
    const s = spur.current;
    if (!s || haus || posts.length < 2 || ruhigGewuenscht()) return;
    let darauf = false, zuletzt = 0;
    const an = () => { darauf = true; };
    const ab = () => { darauf = false; };
    const beruehrt = () => { zuletzt = Date.now(); };
    s.addEventListener("pointerenter", an); s.addEventListener("pointerleave", ab);
    s.addEventListener("focusin", an); s.addEventListener("focusout", ab);
    s.addEventListener("pointerdown", beruehrt); s.addEventListener("wheel", beruehrt, { passive: true });
    s.addEventListener("touchstart", beruehrt, { passive: true });
    const takt = window.setInterval(() => {
      if (darauf || Date.now() - zuletzt < 9000 || document.visibilityState !== "visible") return;
      if (s.closest(".sz")?.getAttribute("data-laeuft") !== "1") return;
      try { if (localStorage.getItem(BEWEGUNG_SCHLUESSEL) === "aus") return; } catch { /* ohne Speicher: läuft */ }
      const max = s.scrollWidth - s.clientWidth;
      if (max <= 4) return;
      if (s.scrollLeft >= max - 4) s.scrollTo({ left: 0, behavior: "smooth" }); else blaettern(1);
    }, 4500);
    return () => {
      window.clearInterval(takt);
      s.removeEventListener("pointerenter", an); s.removeEventListener("pointerleave", ab);
      s.removeEventListener("focusin", an); s.removeEventListener("focusout", ab);
      s.removeEventListener("pointerdown", beruehrt); s.removeEventListener("wheel", beruehrt);
      s.removeEventListener("touchstart", beruehrt);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posts.length, haus]);
  return (
    <div className="sz-reihe-ort" data-fest={rand.anfang && rand.ende ? "1" : undefined} data-weiter={rand.anfang ? undefined : "1"}>
      <div className="sz-reihe-kopf">
        <span className="sz-reihe-titel">{w.neueste}</span>
        <span className="sz-reihe-knoepfe">
          <button type="button" onClick={() => blaettern(-1)} disabled={rand.anfang} aria-label={w.zurueck}><PfeilZeichen richtung="links" /></button>
          <button type="button" onClick={() => blaettern(1)} disabled={rand.ende} aria-label={w.weiter}><PfeilZeichen /></button>
        </span>
      </div>
      <ul ref={spur} className="sz-reihe" tabIndex={0} aria-label={w.reiheLabel}
          onKeyDown={(e) => { if (e.target !== e.currentTarget) return; if (e.key === "ArrowRight") { e.preventDefault(); blaettern(1); } else if (e.key === "ArrowLeft") { e.preventDefault(); blaettern(-1); } }}>
        {posts.map((p, i) => <Karte key={p.id} p={p} w={w} onOeffnen={onOeffnen} i={i} />)}
      </ul>
      <span className="sz-fortschritt" aria-hidden="true"><i ref={balken} /></span>
    </div>
  );
}

// ── Die Profile (immer sichtbar; ohne Beiträge sind sie der ganze Abschnitt) ──
function ProfilLinks({ profile, w, gross }: { profile: SozialesProfil[]; w: SozialWoerter; gross?: boolean }) {
  return (
    <ul className={`sz-profile${gross ? " gross" : ""}`} aria-label={w.profileLabel}>
      {profile.map((p, i) => (
        <li key={p.kanal} style={{ ["--i" as string]: i } as CSSProperties}>
          {/* Ohne aria-label: Der sichtbare Text („Instagram @fiaon.ltd Profil öffnen“) ist der Name (WCAG 2.5.3). */}
          <a className="sz-profil" href={p.href} target="_blank" rel="noopener noreferrer">
            {gross
              ? <span className="sz-profil-bild"><Profilbild groesse={58} /><span className="sz-profil-kanal" aria-hidden="true"><KanalZeichen kanal={p.kanal} groesse={13} /></span></span>
              : <span className="sz-profil-glyphe"><KanalZeichen kanal={p.kanal} groesse={17} /></span>}
            <span className="sz-profil-text">
              <small>{p.name}</small>
              <b>{p.handle}</b>
              {gross && <span className="sz-profil-aktion">{w.profilAktion[p.kanal]}<PfeilZeichen groesse={14} /></span>}
            </span>
            {!gross && <NachAussenZeichen className="sz-profil-pfeil" />}
          </a>
        </li>
      ))}
    </ul>
  );
}

function Titel({ aussehen, a, b, id }: { aussehen: SozialAussehen; a: string; b: string; id: string }): ReactNode {
  return aussehen === "kanzlei"
    ? <h2 id={id} className="fg-h2">{a}<em>{b}</em></h2>
    : <h2 id={id} className="dk-h2">{a}<span className="dk-verlauf">{b}</span></h2>;
}

/** Davor steht kein Satzende: „15. April“, „z. B. Delaware“, „Dr. Weber“. */
const KEIN_ENDE = /(?:\d|(?:^|[\s("„“])[A-Za-zÄÖÜäöü]|(?:^|\s)(?:Dr|Nr|St|Inc|Co|Corp|Ltd|Abs|Art|Mio|Mrd|bzw|ca|etc|evtl|ggf|inkl|usw|vgl))$/;
/** Der Anfang eines Beitragstexts, so weit ganze Sätze reichen (höchstens rund 130 Zeichen). Eine nummerierte Liste bleibt im Beitrag. */
function ganzeSaetze(text: string): string {
  const alles = text.replace(/\s+/g, " ").trim(), liste = alles.search(/[:.!?] 1[.)] /), t = liste > 0 ? alles.slice(0, liste + 1) : alles, enden: number[] = [];
  const muster = /[.!?](?= [A-ZÄÖÜ„“"]|$)/g;
  for (let m = muster.exec(t); m; m = muster.exec(t)) if (!KEIN_ENDE.test(t.slice(0, m.index))) enden.push(m.index + 1);
  const passt = enden.filter((e) => e <= 130).pop() ?? enden[0];
  return passt && passt <= 220 ? t.slice(0, passt) : t.replace(/:$/, ".");
}
/** Themen, um die es auf der Startseite geht: Gründung, Fristen, Verträge, Kosten, Geschäft in den USA. */
const SACHE = new Set(["llc", "termine", "fristen", "steuer", "steuern", "vertrag", "kosten", "anbieter", "partnerpruefung", "onlinehandel", "liquiditaet", "markteintritt", "konto", "karten", "nachfolge"]);
const istSache = (x: SozialFeedPost): boolean => x.themen.some((t) => SACHE.has(t)) && !x.themen.some((t) => t === "jahreswechsel" || t === "rueckblick");

/**
 * Der Abschnitt. `marke`: welche Beiträge (Startseite „alle“, Privat „fiaon“, Business „global“);
 * `ersatz` + `mindestens`: Rückfall, wenn die Marke zu wenige hat (Privat: unter drei → „alle“). Business hat
 * KEINEN Rückfall — die Business-Welt zeigt nie Privatthemen wie Bonität oder P-Konto (E-192, Prüfung 06.10.2026).
 */
export function SozialFenster({ aussehen, marke, ersatz, mindestens = 1, id = "social" }: { aussehen: "dunkel" | "kanzlei"; marke: SozialFeedMarke; ersatz?: SozialFeedMarke; mindestens?: number; id?: string }) {
  const w = useHaussatz(useWoerter(SOZIAL_WOERTER));
  const ref = useRef<HTMLElement>(null);
  const titelId = useId();
  const ohne = useRef<HTMLElement>(null);
  const sprache = useSprache();
  const daten = useSozialFeed(ref, { marke, n: PROFIL_MAX, ersatz, mindestens, sprache });
  const [offen, setOffen] = useState<SozialFeedPost | null>(null);
  // Die Einblendung gilt dem, was wirklich kommt (Band oder Handy) — nicht dem unsichtbaren Platzhalter beim Laden.
  const bereit = daten.stand !== "wartet";
  useEinmalSichtbar(bereit ? ref : ohne, 0, "0px 0px -18% 0px");
  // Schleifen (Raster, Ring, Schein) laufen nur, solange der Abschnitt im Bild und der Tab sichtbar ist.
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (ruhigGewuenscht()) { el.setAttribute("data-laeuft", "0"); return; }
    return beobachteSichtbar(el, (an) => el.setAttribute("data-laeuft", an ? "1" : "0"));
  }, []);

  const voll = daten.stand === "voll";
  // Feine Startseite (E-698 Teil 3): Der Satz darüber verspricht „Gründung, Fristen und Geschäft in den USA“. Die Eilmeldungen des Tages
  // (Thema „insider“, orange Banderolen) gehören auf Instagram, nicht neben die Urkunde. Bleiben zu wenige übrig, steht der ganze Feed da.
  // Auf Englisch fehlen auch die zweisprachigen Beiträge: Ihr Titel und ihr Text sind deutsch.
  const haus = useHaus();
  const posts = useMemo(() => {
    const ruhig = haus ? daten.posts.filter((x) => !x.themen.includes("insider") && !(sprache === "en" && x.themen.includes("zweisprachig"))) : daten.posts;
    return ruhig.length >= 6 ? ruhig : daten.posts;
  }, [daten.posts, haus, sprache]);
  // Feine Startseite: Auf den Karten stehen zuerst die Beiträge, die der Satz darüber verspricht, das Neueste voran; Grüße zum Jahreswechsel
  // nicht. Das Telefon zeigt die anderen Beiträge zuerst: So sieht man nirgends dasselbe Bild zweimal nebeneinander.
  const karten = useMemo(() => {
    const neu = [...posts].sort(neuesteZuerst);
    return (haus ? [...neu.filter(istSache), ...neu.filter((x) => !istSache(x))] : neu).slice(0, KARTEN_MAX);
  }, [posts, haus]);
  const imTelefon = useMemo(() => (haus ? [...posts.filter((x) => !karten.includes(x)), ...posts.filter((x) => karten.includes(x))] : posts), [posts, karten, haus]);
  const kanzlei = aussehen === "kanzlei";
  const klasse = `sz sz-${aussehen}${voll ? " sz-voll" : " sz-leer"} ${kanzlei ? `fg-sek${voll ? "" : " eng"}` : `dk-block${voll ? "" : " eng"}`}`;
  const rahmen = kanzlei ? "fg-rahmen" : "dk-rahmen";

  return (
    <section ref={ref} id={id} className={klasse} data-stand={daten.stand} aria-labelledby={titelId} style={{ scrollMarginTop: 72 }}>
      <div className={rahmen}>
        {!voll ? (
          <div className="sz-band" aria-hidden={bereit ? undefined : true}>
            <div className="sz-band-text">
              {kanzlei ? <span className="fg-auge">{w.leer.pille}</span> : <span className="dk-pille">{w.leer.pille}</span>}
              <Titel aussehen={aussehen} a={w.leer.h2a} b={w.leer.h2b} id={titelId} />
              <p className={kanzlei ? "fg-lead" : "dk-lead"}>{kanzlei ? w.leer.textKanzlei : w.leer.textDunkel}</p>
            </div>
            <ProfilLinks profile={daten.profile} w={w} gross />
          </div>
        ) : (
          <div className="sz-buehne">
            <div className="sz-kopf">
              <div className="sz-kopf-a">
                {kanzlei ? <span className="fg-auge">{w.kanzlei.auge}</span> : <span className="dk-pille">{w.dunkel.pille}</span>}
                {kanzlei
                  ? <Titel aussehen={aussehen} a={w.kanzlei.h2a} b={w.kanzlei.h2b} id={titelId} />
                  : <Titel aussehen={aussehen} a={w.dunkel.h2a} b={w.dunkel.h2b} id={titelId} />}
              </div>
              <div className="sz-kopf-b">
                <p className={kanzlei ? "fg-lead" : "dk-lead"}>{kanzlei ? (daten.marke === "global" ? w.kanzlei.leadGlobal : w.kanzlei.leadAlle) : w.dunkel.lead}</p>
                <ProfilLinks profile={daten.profile} w={w} />
              </div>
            </div>
            <Handy posts={imTelefon} profile={daten.profile} w={w} aussehen={aussehen} onOeffnen={setOffen} />
            <Reihe posts={karten} w={w} onOeffnen={setOffen} />
          </div>
        )}
      </div>
      {offen && <SozialAnsicht post={offen} w={w} aussehen={aussehen} onSchliessen={() => setOffen(null)} />}
    </section>
  );
}

export default SozialFenster;
