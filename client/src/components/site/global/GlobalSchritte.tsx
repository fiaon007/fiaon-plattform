// ═══════════════════════════════════════════════════════════════════════════
// DIE SECHS SCHRITTE — „Sechs Schritte. Jeder mit seiner Bedingung.“ (Register E-510, 13.11.2026)
//
// Justin (12.11.2026): „keine Magie, sondern knallharte Fakten“ — und seine Reihenfolge: Gründung → Unterlagen → Konten →
// Kreditkarten auf Wunsch → Finanzierung → Umschuldung und Aufstockung. Der Baustein ersetzt „Vier Schritte. Kein Hexenwerk.“
//
// Jeder Schritt zeigt seine vier festen Teile (Sprachleitfaden 2.1): der Satz („Was wir tun“) · die Bedingung · Ihr Teil ·
// Ihr Ergebnis — dazu, wer entscheidet. Der Satz steht nie ohne seine Bedingung im selben Blick. Schritt 5 trägt den Satz,
// der gilt, wenn die Finanzierung ausbleibt — er gehört zu diesem Schritt und nur dorthin.
//
// WOHER DIE SÄTZE KOMMEN: aus shared/fiaon-global-saetze.ts (sechsSchritte, SCHRITTE_KOPF) — hier wird kein Wortlaut getippt.
// Mit `land` zeigt der Baustein die Fassung einer Länderseite: Schweiz Schritt 1, 2, 5, 6 (mit ihren festen Nummern) und den
// einen Satz für den Fließtext; Österreich nur Schritt 1 und 2, danach „Ihr weiteres Vorhaben besprechen wir persönlich.“
//
// GESTALT (E-510, Gestaltung Runde 2 — das Herzstück der Startseite: „keine Magie, eine Reihenfolge“):
//   · DIE BÜHNE (breite und hohe Bildschirme, Bewegung erlaubt): Der Abschnitt bleibt stehen, solange man durch die sechs
//     Schritte scrollt (position: sticky — die Seite scrollt ganz normal weiter, nichts wird festgehalten). Oben DIE REIHE:
//     eine blaue Linie füllt sich von Station zu Station. Darunter EIN Schritt im Bild: links eine große, dünne Ziffer, die
//     wie ein Zählwerk von 01 bis 06 rollt, Titel und Satz; rechts DIE AKTE als helle Glaskarte, deren Zeilen nacheinander
//     einrücken. Wer zurückscrollt, sieht dieselbe Bewegung rückwärts.
//   · DIE LISTE (Handy, kleine oder niedrige Fenster, „weniger Bewegung“, Druck, ohne JavaScript): alle Schritte
//     untereinander an der Schiene. Eine blaue Linie läuft mit dem Lesen von Nummer zu Nummer, erreichte Nummern füllen
//     sich. Passt der längste Schritt nicht in die Bühne, bleibt es bei der Liste.
//   · Je Schritt links, WAS WIR TUN (Titel und Satz), rechts DIE AKTE: Bedingung · Es entscheidet · Ihr Teil · Ihr Ergebnis —
//     der Entscheider mit einem blauen Punkt (sechsmal derselbe Platz: Man sieht auf einen Blick, dass an jedem Schritt
//     ein anderer entscheidet).
//
// AUFBAU (zugänglich, ohne Skript lesbar):
//   <section aria-labelledby> · Kopf mit h2 · <nav> mit der Reihe · <ol> mit einem <li value=Nummer> je Schritt · je
//   Schritt eine h3, der Satz als Absatz, die Akte als Beschreibungslisten (bei Schritt 5 darunter eine h4 mit dem Satz,
//   der gilt, wenn die Finanzierung ausbleibt). „Ihr Teil“ und „Ihr Ergebnis“ stehen auf breiten Bildschirmen immer offen
//   (reines CSS); am Handy liegen sie hinter einem Knopf und klappen weich auf — Titel, Satz und Bedingung bleiben dort
//   immer sichtbar (Leitfaden 2.1: auf kleinen Flächen dürfen „Ihr Teil“ und „Ihr Ergebnis“ fehlen, die Bedingung nie).
//
// BEWEGUNG: Der erste Auftritt läuft EINMAL, wenn ein Teil ins Bild kommt (Beobachter). Der Lauf der Linie und der Wechsel
// der Bühne folgen der Scroll-Lage: ein Lesevorgang je Bild (requestAnimationFrame), geschrieben werden nur zwei
// CSS-Variablen und ein Zustand — bewegt werden nur transform und opacity. Ohne JavaScript, im Druck und bei „weniger
// Bewegung“ steht alles sofort als Liste da. Alle sechs Schritte stehen immer im Dokument (Suchmaschine, Screenreader).
// Stil: styles/global-verkauf.css (Klassen .vk-sechs…) und styles/global-schritte-buehne.css, Maße aus global-tokens.css.
// ═══════════════════════════════════════════════════════════════════════════
import { nachPunkt } from "@shared/fiaon-saetze-teilen";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { SCHRITTE_KOPF, sechsSchritte, type SatzLand, type SatzSprache } from "@shared/fiaon-global-saetze";
import { ruhigGewuenscht, useEinmalSichtbar } from "@/components/site/global/bewegung";
import { useKinderEinmalSichtbar } from "@/components/site/global/VerkaufProdukt";
import { sauber as W } from "@/components/site/global/VerkaufSatz";
import Auge from "@/components/site/global/Auge";
import { useHaus, useHaussatz, useHausworte } from "@/components/site/global/hausansicht";
import "@/styles/global-tokens.css";
import "@/styles/global-verkauf.css";
import "@/styles/global-schritte-buehne.css";

/** Ab wann die Bühne trägt: breit genug für zwei Spalten, hoch genug für den längsten Schritt (dieselbe Abfrage steht im Stylesheet). */
const BUEHNE_AB = "screen and (min-width: 1100px) and (min-height: 640px)";
const zwei = (n: number) => String(n).padStart(2, "0");
const klemme = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/** Die Überschrift aus zwei kurzen Teilen („Sechs Schritte. Jeder mit seiner Bedingung.“) in ihre zwei Hälften. */
function zweiTeile(h2: string): [string, string] {
  const t = nachPunkt(h2);
  return [t[0] ?? h2, t.slice(1).join(" ")];
}

export default function GlobalSchritte({ sprache, land = "DE", id = "ablauf", mehr }: {
  sprache: SatzSprache;
  /** Für welche Seite: „CH“ und „AT“ zeigen die Fassung der Länderseite (satzLand(pfad) aus shared/fiaon-global-saetze). */
  land?: SatzLand;
  /** Anker des Abschnitts. */
  id?: string;
  /** Beschriftung des Knopfs für „Ihr Teil“ und „Ihr Ergebnis“ am Handy (VERKAUF_TEXTE[s].ablauf.mehr). */
  mehr: string;
}) {
  const kopf = useHaussatz(SCHRITTE_KOPF[sprache]);
  const { schritte, zusatz } = useHaussatz(sechsSchritte(sprache, land));
  const [h2a, h2b] = zweiTeile(kopf.h2);
  const n = schritte.length;
  /** Feine Fassung (E-698): Die Akte wächst. Jeder Schritt legt ein Blatt auf den Stapel, die früheren bleiben darunter liegen. */
  const haus = useHaus();
  const eigen = useHausworte(sprache);
  // So viele gleich lange Wege hat die Bahn. Feine Fassung: je Blatt 39vh, das letzte nur 26vh (startseite-szenen.css rechnet dasselbe).
  const teile = haus ? n - 1 / 3 : n;
  const sprung = useRef(0);
  /**
   * Feine Fassung: Die Blätter kommen einzeln. Wer schnell durchrollt, sieht sie nacheinander auf den Stapel gleiten, statt von 2 auf 5 zu springen;
   * je mehr noch warten, desto dichter folgen sie. `liegt` ist das oberste Blatt, `soll` der Schritt an dieser Stelle der Seite, `weg` der Weg in Schritten.
   */
  const stapel = useRef({ liegt: 0, soll: 0, weg: 0, zuletzt: 0, wecker: 0 });
  const kopfRef = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLElement>(null);
  const reihe = useRef<HTMLElement>(null);
  const bahn = useRef<HTMLDivElement>(null);
  const buehneRef = useRef<HTMLDivElement>(null);
  const szene = useRef<HTMLDivElement>(null);
  const liste = useRef<HTMLOListElement>(null);
  useEinmalSichtbar(ref, 0, "0px 0px -22% 0px");
  useEinmalSichtbar(reihe, 0.6, "0px 0px -8% 0px");
  useKinderEinmalSichtbar(liste, "0px 0px -16% 0px");
  // Am Handy: welche Schritte „Ihr Teil“ und „Ihr Ergebnis“ zeigen (auf breiten Bildschirmen stehen sie immer offen).
  const [offen, setOffen] = useState<readonly number[]>([]);
  // Die Bühne trägt nur, wenn das Fenster breit und hoch genug ist und Bewegung erwünscht ist — sonst bleibt es die Liste.
  const [buehne, setBuehne] = useState(false);
  // Der Schritt, bei dem der Leser gerade ist (−1 = noch davor). Daraus: „vor“ · „aktiv“ · „nach“ je Schritt.
  const [aktiv, setAktiv] = useState(-1);
  /** Fenstergröße, bei der der längste Schritt nicht in die Bühne passte — dort bleibt die Liste, bis sich die Größe ändert. */
  const passtNicht = useRef("");

  const titelId = `${id}-titel`;
  const anker = (nr: number) => `${id}-schritt-${nr}`;
  const lage = (i: number) => (i < aktiv ? "vor" : i === aktiv ? "aktiv" : "nach");

  // 1) Bühne oder Liste? Dieselbe Abfrage wie im Stylesheet, dazu „weniger Bewegung“.
  useEffect(() => {
    if (n < 3 || typeof window.matchMedia !== "function") return;
    const gross = window.matchMedia(BUEHNE_AB);
    const ruhig = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pruefen = () => setBuehne(gross.matches && !ruhig.matches && passtNicht.current !== `${window.innerWidth}x${window.innerHeight}`);
    pruefen();
    gross.addEventListener("change", pruefen);
    ruhig.addEventListener("change", pruefen);
    window.addEventListener("resize", pruefen);
    return () => { gross.removeEventListener("change", pruefen); ruhig.removeEventListener("change", pruefen); window.removeEventListener("resize", pruefen); };
  }, [n]);

  // 2) Passt der längste Schritt in die Bühne? Wenn nicht: Liste (nichts darf unter dem Bildrand unerreichbar liegen).
  useLayoutEffect(() => {
    const b = buehneRef.current, sz = szene.current;
    if (!buehne || !b || !sz) return;
    // Gemessen wird der Kasten der Szene (so hoch wie der längste Schritt) — nicht scrollHeight, das verschobene Teile mitzählt.
    const hoehe = () => sz.getBoundingClientRect().bottom - b.getBoundingClientRect().top;
    const inhalt = hoehe();
    // Feine Fassung: Die Bühne ist genau so hoch wie ihr Inhalt, sonst stand unter den Blättern leeres Papier. Die Schrift kommt nach, das Fenster
    // ändert sich: Der Kasten der Szene meldet jede neue Höhe selbst (sie hängt nicht an der Höhe der Bühne, darum läuft nichts im Kreis).
    // Passt die Überschrift mit ins Fenster, bleibt sie über der Bühne stehen (data-mitkopf; die Maße rechnet startseite-szenen.css daraus).
    let ro: ResizeObserver | null = null;
    const setzen = () => {
      const s = ref.current, k = kopfRef.current;
      if (!s) return;
      const h = Math.ceil(hoehe()) + 2, kopfHoehe = k?.offsetHeight ?? 0;
      s.style.setProperty("--b-hoehe", `min(100svh - 116px, ${h}px)`);
      s.style.setProperty("--k-hoehe", `${kopfHoehe}px`);
      s.toggleAttribute("data-mitkopf", window.innerHeight >= 84 + kopfHoehe + 44 + h + 24);
    };
    if (haus) {
      setzen();
      if (typeof ResizeObserver !== "undefined") { ro = new ResizeObserver(setzen); ro.observe(sz); if (kopfRef.current) ro.observe(kopfRef.current); }
      window.addEventListener("resize", setzen);
    }
    // Ohne Strecke keine Bühne: Kennt ein alter Browser das Maß der Bahn nicht, bliebe sonst Schritt 1 stehen.
    const strecke = (bahn.current?.offsetHeight ?? 0) - b.offsetHeight;
    if (inhalt > b.clientHeight + 1 || strecke < window.innerHeight) { passtNicht.current = `${window.innerWidth}x${window.innerHeight}`; setBuehne(false); }
    const sek = ref.current;
    return () => { ro?.disconnect(); window.removeEventListener("resize", setzen); sek?.style.removeProperty("--b-hoehe"); sek?.style.removeProperty("--k-hoehe"); sek?.removeAttribute("data-mitkopf"); };
  }, [buehne, sprache, land, haus]);

  // 3) Der Lauf: Fortschritt und aktueller Schritt aus der Scroll-Lage — ein Lesevorgang je Bild.
  useEffect(() => {
    const sek = ref.current, b = bahn.current, st = buehneRef.current, sz = szene.current, ol = liste.current;
    if (!sek || !b || !st || !sz || !ol || ruhigGewuenscht()) return;
    // Die zwei Linien bekommen ihren Stand selbst gesagt. Stand er am ganzen Abschnitt, rechnete der Browser bei jedem Bild den Stil aller 200 Elemente
    // darin neu; auf langsamen Telefonen war das die halbe Zeit eines Bildes (E-698).
    const reihenLinie = reihe.current?.querySelector("ol"), lauf = sz.querySelector<HTMLElement>(".vk-sechs-lauf");
    let bild = 0, eilig = 0;
    const st5 = stapel.current;
    // Die Linie wartet am nächsten Punkt, bis dessen Blatt liegt.
    const linieZiehen = () => reihenLinie?.style.setProperty("--f", String(klemme(Math.min(st5.weg, st5.liegt + 1) / n, 0, 1)));
    const legen = () => {
      st5.wecker = 0;
      const offen = st5.soll - st5.liegt;
      if (!offen) return;
      const warte = (Math.abs(offen) > 2 ? 220 : Math.abs(offen) > 1 ? 300 : 360) - (performance.now() - st5.zuletzt);
      if (warte > 4) { st5.wecker = window.setTimeout(legen, warte); return; }
      st5.liegt += Math.sign(offen);
      st5.zuletzt = performance.now();
      setAktiv(st5.liegt);
      linieZiehen();
      if (st5.soll !== st5.liegt) st5.wecker = window.setTimeout(legen, 220);
    };
    const messen = (sofort = false) => {
      bild = 0;
      if (buehne && haus) {
        const oben = parseFloat(getComputedStyle(st).top) || 0;
        const r = b.getBoundingClientRect(), strecke = r.height - st.offsetHeight, letzter = n - 1;
        const weg = (strecke > 0 ? klemme((oben - r.top) / strecke, 0, 1) : 0) * teile;
        st5.soll = Math.min(letzter, Math.floor(weg));
        // Das letzte Blatt hat einen kürzeren Weg; die Linie füllt sein Sechstel trotzdem ganz.
        st5.weg = weg < letzter ? weg : letzter + (weg - letzter) / (teile - letzter);
        // Ist die Strecke zu Ende und die Bühne fährt mit der Seite weg, liegt der Stapel sofort ganz da (data-eilig: ohne Gleiten). Wer schnell
        // weiterscrollt oder zu einem Anker darunter springt, sähe sonst eine Sekunde lang Blätter über dem nächsten Abschnitt.
        const vorbei = weg >= teile && st5.liegt !== st5.soll;
        if (sofort || vorbei || r.bottom < 0 || r.top > window.innerHeight) {
          if (vorbei) { sek.setAttribute("data-eilig", ""); window.clearTimeout(eilig); eilig = window.setTimeout(() => sek.removeAttribute("data-eilig"), 240); }
          window.clearTimeout(st5.wecker); st5.wecker = 0; st5.liegt = st5.soll; setAktiv(st5.liegt);
        } else if (!st5.wecker) legen();
        linieZiehen();
        return;
      }
      if (buehne) {
        const oben = parseFloat(getComputedStyle(st).top) || 0;
        const r = b.getBoundingClientRect();
        const weg = r.height - st.offsetHeight;
        const p = weg > 0 ? klemme((oben - r.top) / weg, 0, 1) : 0;
        reihenLinie?.style.setProperty("--f", String(n > 1 ? klemme((p * n - 0.5) / (n - 1), 0, 1) : 0));
        setAktiv(r.top < window.innerHeight * 0.72 ? Math.min(n - 1, Math.floor(p * n)) : -1);
        return;
      }
      // Liste: die Leselinie liegt etwas unter der Bildmitte; die blaue Linie reicht von der ersten Nummer bis dorthin.
      const linie = window.innerHeight * 0.58;
      const mitten = Array.from(ol.children, (li) => { const k = li.querySelector(".vk-sechs-punkt")?.getBoundingClientRect(); return k ? k.top + k.height / 2 : 0; });
      const y0 = mitten[0] ?? 0, yN = mitten[mitten.length - 1] ?? 0;
      lauf?.style.setProperty("--lauf-oben", `${Math.round(y0 - sz.getBoundingClientRect().top)}px`);
      lauf?.style.setProperty("--lauf-lang", `${Math.max(0, Math.round(yN - y0))}px`);
      lauf?.style.setProperty("--lauf", String(yN > y0 ? klemme((linie - y0) / (yN - y0), 0, 1) : 0));
      let i = -1;
      for (let k = 0; k < mitten.length; k++) if (mitten[k] <= linie) i = k;
      // Die feine Zeitachse gibt jedem Schritt ein Sechstel der Breite; die Reihe mit den Kreisen läuft von Mitte zu Mitte.
      reihenLinie?.style.setProperty("--f", String(haus ? (i + 1) / n : n > 1 ? Math.max(0, i) / (n - 1) : 0));
      setAktiv(i);
    };
    const anstossen = () => { if (!bild) bild = requestAnimationFrame(() => messen()); };
    messen(true);
    window.addEventListener("scroll", anstossen, { passive: true });
    window.addEventListener("resize", anstossen);
    return () => { window.removeEventListener("scroll", anstossen); window.removeEventListener("resize", anstossen); if (bild) cancelAnimationFrame(bild); window.clearTimeout(st5.wecker); st5.wecker = 0; window.clearTimeout(eilig); sek.removeAttribute("data-eilig"); };
  }, [buehne, n, haus, teile]);

  /** Wohin die Seite scrollen muss, damit Schritt i (0 … n−1) auf der Bühne steht. */
  const buehnenLage = (i: number): number | null => {
    const b = bahn.current, st = buehneRef.current;
    if (!b || !st) return null;
    const oben = parseFloat(getComputedStyle(st).top) || 0;
    const r = b.getBoundingClientRect();
    return window.scrollY + r.top - oben + ((i + (haus ? 0.4 : 0.5)) / teile) * (r.height - st.offsetHeight);
  };

  // 4) Wer mit einem Anker auf einen Schritt kommt (…#ablauf-schritt-3), landet auf der Bühne bei diesem Schritt.
  useEffect(() => {
    if (!buehne) return;
    const i = schritte.findIndex((s) => window.location.hash === `#${anker(s.nr)}`);
    const ziel = i >= 0 ? buehnenLage(i) : null;
    if (ziel !== null) window.scrollTo({ top: ziel, behavior: "auto" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buehne]);

  /** Eine Station der Reihe führt weich zu ihrem Schritt; der Schritt bekommt den Fokus (Tastatur und Screenreader). */
  const zumSchritt = (i: number, nr: number) => (ev: MouseEvent<HTMLAnchorElement>) => {
    const ziel = document.getElementById(anker(nr));
    if (!ziel) return;
    ev.preventDefault();
    const weich = ruhigGewuenscht() ? "auto" : "smooth";
    const top = buehne ? buehnenLage(i) : null;
    const sek = ref.current;
    if (top !== null && haus && sek) {
      // Feine Fassung: Die Seite fährt nicht durch alle Blätter. Sie springt, und nur die Linie gleitet zum gewählten Kreis.
      sek.setAttribute("data-sprung", "");
      window.clearTimeout(sprung.current);
      sprung.current = window.setTimeout(() => sek.removeAttribute("data-sprung"), 700);
      window.clearTimeout(stapel.current.wecker);
      Object.assign(stapel.current, { liegt: i, soll: i, wecker: 0, zuletzt: performance.now() });
      setAktiv(i);
      window.scrollTo({ top, behavior: "instant" });
    } else if (top !== null) window.scrollTo({ top, behavior: weich });
    else ziel.scrollIntoView({ behavior: weich, block: "start" });
    ziel.focus({ preventScroll: true });
  };

  return (
    <section className="fg-sek vk-ablauf vk-sechs-sek" id={id} ref={ref} aria-labelledby={titelId} data-buehne={buehne ? "1" : "0"}
      style={{ scrollMarginTop: 72, ["--n" as string]: String(n) } as CSSProperties}>
      <div className="fg-rahmen">
        <div className="fg-kopf" ref={kopfRef}>
          <div><Auge>{kopf.auge}</Auge><h2 className="fg-h2" id={titelId}>{h2a}{h2b && <> <em>{h2b}</em></>}</h2></div>
          <p className="fg-lead">{W(kopf.lead)}</p>
        </div>

        {/* Die Bahn gibt der Bühne ihre Strecke (nur im Bühnen-Modus hoch); in der Liste sind Bahn und Bühne unsichtbare Hüllen. */}
        <div className="vk-sechs-bahn" ref={bahn}>
        <div className="vk-sechs-buehne" ref={buehneRef}>
        {/* Die Reihe: alle Schritte auf einer Linie — nur auf breiten Bildschirmen und nur, wenn es eine Reihe gibt. */}
        {n > 2 && (
          <nav className="vk-sechs-reihe" ref={reihe} aria-labelledby={titelId} style={{ ["--n" as string]: String(n) } as CSSProperties}>
            <ol>
              {schritte.map((s, i) => (
                <li key={s.nr} value={s.nr} data-lage={lage(i)} style={{ ["--i" as string]: String(i) } as CSSProperties}>
                  <a href={`#${anker(s.nr)}`} onClick={zumSchritt(i, s.nr)} aria-current={haus && buehne && i === aktiv ? "step" : undefined}>
                    <span className="vk-sechs-punkt" aria-hidden="true">{s.nr}</span>
                    <span className="vk-sechs-reihe-titel"><span className="vk-nur-sr">{kopf.spalten.schritt} {s.nr}: </span>{s.titel}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {/* Die Szene: die große Ziffer der Bühne (Schmuck), die Schritte, die mitlaufende Linie der Liste (Schmuck). */}
        <div className="vk-sechs-szene" ref={szene} data-da={aktiv >= 0 ? "1" : "0"}>
        <div className="vk-sechs-ziffer" aria-hidden="true">
          <span className="vk-sechs-fenster">
            <span className="vk-sechs-rolle" style={{ ["--a" as string]: String(Math.max(0, aktiv)) } as CSSProperties}>
              {schritte.map((s) => <b key={s.nr}>{zwei(s.nr)}</b>)}
            </span>
          </span>
          <i>/ {zwei(schritte[n - 1]?.nr ?? n)}</i>
        </div>
        {/* Die Schiene: je Schritt Nummer · was wir tun · die Akte. */}
        <ol className="vk-sechs" ref={liste}>
          {schritte.map((s, i) => {
            const auf = offen.includes(s.nr);
            const mehrId = `${id}-mehr-${s.nr}`;
            // Auf dem Stapel steht der Satz zu Schritt 5 links beim Text: So sind alle sechs Blätter gleich groß.
            const links = haus && buehne;
            // „Ihr Teil“ bei Konten und Karten nennt die Wahl mit; die Zeile „Ihre Wahl“ braucht es dann nicht mehr.
            const ihrTeil = eigen && s.ihrTeil === eigen.ihrTeil.quelle ? eigen.ihrTeil[s.nr] ?? s.ihrTeil : s.ihrTeil;
            const folge = s.ausbleiben && (eigen ? (
              // Feine Fassung: Die Garantie steht einmal im vollen Wortlaut, hier nur ihr Name mit der Fundstelle.
              // Liegt das Blatt zu Schritt 5 gerade nicht oben, ist auch der Verweis daneben nicht zu sehen; dann überspringt ihn die Tabulatortaste.
              <p className="hsk-garantie"><a href="#geld-zurueck" tabIndex={links && i !== aktiv ? -1 : undefined}>{W(eigen.garantieVerweis)}</a></p>
            ) : (
              <div className="vk-sechs-folge">
                <h4>{s.ausbleiben.titel}</h4>
                <p>{W(s.ausbleiben.text)}</p>
              </div>
            ));
            return (
              <li key={s.nr} value={s.nr} id={anker(s.nr)} tabIndex={-1} data-lage={lage(i)} style={haus ? ({ ["--t" as string]: String(klemme(aktiv - i, 0, 4)) } as CSSProperties) : undefined}>
                <span className="vk-sechs-punkt" aria-hidden="true">{s.nr}</span>
                <div className="vk-sechs-was">
                  <h3><span className="vk-nur-sr">{kopf.spalten.schritt} {s.nr}: </span>{s.titel}</h3>
                  <p className="vk-sechs-satz">{W(s.satz)}</p>
                  {links && folge}
                </div>
                <div className="vk-sechs-akte">
                  <dl className="vk-sechs-fest">
                    {/* Bei Gründung und Unterlagen steht hier eine Zusage, sonst eine Bedingung. Die feine Startseite nennt beides beim Namen. */}
                    <div><dt>{eigen && s.nr <= 2 ? eigen.gutZuWissen : kopf.teile.bedingung}</dt><dd>{W(s.bedingung)}</dd></div>
                    {!haus && <div className="entscheidet"><dt>{kopf.spalten.entscheidet}</dt><dd>{s.entscheidet}</dd></div>}
                  </dl>
                  <button type="button" className="vk-sechs-knopf" aria-expanded={auf} aria-controls={mehrId}
                    onClick={() => setOffen((alt) => (alt.includes(s.nr) ? alt.filter((n) => n !== s.nr) : [...alt, s.nr]))}>
                    {mehr}<i aria-hidden="true" />
                  </button>
                  <div className="vk-sechs-mehr" id={mehrId} data-auf={auf ? "1" : "0"}>
                    <div>
                      <dl>
                        <div><dt>{kopf.teile.ihrTeil}</dt><dd>{W(ihrTeil)}</dd></div>
                        <div><dt>{kopf.teile.ihrErgebnis}</dt><dd>{W(s.ihrErgebnis)}</dd></div>
                      </dl>
                    </div>
                  </div>
                  {!links && folge}
                </div>
              </li>
            );
          })}
        </ol>
        <span className="vk-sechs-lauf" aria-hidden="true" />
        </div>
        </div>
        </div>
        {zusatz && <p className="vk-sechs-zusatz">{W(zusatz)}</p>}
      </div>
    </section>
  );
}
