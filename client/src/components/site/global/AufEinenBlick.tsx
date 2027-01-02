// ═══════════════════════════════════════════════════════════════════════════
// „AUF EINEN BLICK“ — EIN ABSCHNITT: DREI KACHELN UND VIER ANTWORTEN (E-442 / E-510; seit E-542 eigener Abschnitt)
//
// Bis E-542 hingen die Kacheln ohne Überschrift unter der Glas-Bühne (HeroGlas), danach zwischen Urkunde und Antworten. Seit
// 02.12.2026 ist es EIN Abschnitt mit der Überschrift zuerst — nichts davon fällt weg (E-521: nie streichen, nur veredeln):
//   · Kachel „Ihr Kapitalrahmen“: die Spanne groß und dünn, S9 mit dem Miami-Satz, der Chip „Auch in Europa einsetzbar¹“;
//   · Kachel „Ihr Team“: das ganze Team im Wechsel (2,4 s, Glasblau-Ring, anhalten/fortsetzen) — jetzt mit 164 px großem
//     Porträt; KI-Hinweis am Bild und wörtlich als Fußnote ²; bei „weniger Bewegung“ nur der Ansprechpartner;
//   · Kachel „Ihr Vertrag“: die nachprüfbaren Tatsachen (Register, Vertrag vor der Unterschrift, Zahlung per Rechnung);
//   · Fußnoten ¹ und ² direkt unter ihrer Kachel (am Handy folgen sie ihr im Text — der KI-Hinweis steht beim Bild);
//   · die vier Antworten der 30-Sekunden-Probe (GlobalBlick) als Glasfläche darunter, am Rechner zwei mal zwei.
// Drei gleich hohe Kacheln: oben die Augenzeile, der Inhalt unten — so ist die Luft dazwischen gewollt und überall gleich.
// Der Anker #auf-einen-blick bleibt (verlinkt u. a. von „Ist FIAON seriös?“). Stil: styles/global-auf-einen-blick.css (.hg-…).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from "react";
import { beobachteSichtbar, useEinmalSichtbar, useRuhig } from "@/components/site/global/bewegung";
import { useGeste } from "@/components/site/global/geste";
import { useHaus } from "@/components/site/global/hausansicht";
import { HAUS_SAETZE } from "@/i18n/startseite-haus";
import { KI_PORTRAIT_HINWEIS, portraitMitKi } from "@shared/fiaon-portraits";
import { GLOBAL_BILDER } from "@/lib/global-bilder";
import { GLOBAL_TEAM, GLOBAL_TEAM_TAKT_MS, teamFoto, teamFotoMittel, type GlobalTeamPerson } from "@shared/fiaon-global-team";
import { sauber as W } from "@/components/site/global/VerkaufSatz";
import GlobalBlick, { type GlobalBlickPunkt } from "@/components/site/global/GlobalBlick";
import "@/styles/global-tokens.css";
import "@/styles/global-auf-einen-blick.css";

export interface AufEinenBlickTexte {
  kapitalTitel: string;
  kapitalWert: string;
  kapitalSatz: string;
  /** „Auch in Europa einsetzbar“ mit Fußnotennummer */
  kapitalFrei: string;
  fussnoteNr: number;
  fussnote: string;
  personTitel: string;
  /** „Ihr Team“ — die Kachel zeigt das ganze Team im Wechsel (Justin 28.10.). */
  teamTitel: string;
  /** Fußnote zu den Fotos (der volle KI-Hinweis, wörtlich). */
  teamHinweis: string;
  /** Beschriftung des Foto-Knopfs: „Wechsel anhalten“ / „Wechsel fortsetzen“. */
  teamAnhalten: string;
  teamFortsetzen: string;
  /** Beschriftung des runden Knopfs der Team-Kachel (zum Erstgespräch). */
  knopfGespraech: string;
  /** Kleine Zeile über der Vertragsliste („Ihr Vertrag“). */
  vertragTitel: string;
  /** Die Zeilen der Vertrag-Kachel — je Zeile ein nachprüfbarer Satz, auf Wunsch mit Verweis (aus vertrauensBand). */
  vertrag: { text: string; href?: string; extern?: boolean }[];
  /** Überschrift des Abschnitts („Auf einen Blick“). */
  blickName: string;
  /** Die vier Fragen der 30-Sekunden-Probe mit ihren festen Antworten (VERKAUF_TEXTE.blick). */
  blick?: readonly GlobalBlickPunkt[];
}

// ── „Ihr Team“ (Justin 28.10.2026): Die Kachel zeigt das ganze Team im Wechsel — Daniel, Florentine, Justin, Mag. Sarah
// Anderst und alle weiteren (shared/fiaon-global-team.ts). Jede Person steht 2,4 s; ein feiner Glasblau-Ring um das Foto
// zeigt, wann die nächste kommt — sein Ende (animationend) löst den Wechsel aus, so bleiben Ring und Wechsel immer gleich.
// Foto und Zeilen blenden weich über (alt nach oben, neu von unten, Apple-artig). Alle Personen liegen übereinander im
// selben Raster: Die Kachel ist immer so hoch wie der längste Eintrag, nichts springt. Fotos lädt sie einzeln voraus (das
// nächste steht schon bereit) — nicht zwölf auf einmal. Neben dem großen Foto warten die nächsten drei klein in einer Reihe
// (02.12.2026, Justins Durchsicht: die Kachel wirkte leer): Mit jedem Wechsel rückt die Reihe auf, der Erste geht ins Foto.
// Gegenprüfung 28.10.: Start erst, wenn die Kachel aufgetaucht ist (Daniel zuerst, volle 2,4 s); Pause bei Maus darüber,
// bei Tastatur-Fokus (nicht nach Klick/Tippen — sonst blieb der Wechsel nach dem Pfeil für immer stehen), außer Sicht
// und Tab hinten; das Foto ist ein Knopf „Wechsel anhalten / fortsetzen“ (WCAG 2.2.2, auch am Telefon). Justins
// KI-Porträt trägt den Hinweis am Bild (wie auf /team), die Fußnote nennt alle Fotos genau. Screenreader lesen die ganze
// Liste einmal. Bei „weniger Bewegung“ (auch später umgeschaltet): kein Wechsel, Daniel als Ansprechpartner.
/** Am Bild: Das Gesicht ist erfunden, nicht die Person dieses Namens (KI-VO Art. 50 Abs. 4). */
const SYMBOLBILD_HINWEIS = { de: "Symbolbild, mit KI erstellt", en: "Illustrative image, created with AI" } as const;
type TeamTexte = { titel: string; titelRuhig: string; nr: number; knopf: string; anhalten: string; fortsetzen: string };
function TeamKachel({ en, ruhig, x, onGespraech }: { en: boolean; ruhig: boolean; x: TeamTexte; onGespraech: () => void }) {
  const sp = en ? "en" : "de";
  const haus = useHaus();
  const [i, setI] = useState(0);
  const [vorher, setVorher] = useState(-1);
  // bereit = aufgetaucht und im Bild; gehalten = Maus über der Kachel oder Tastatur-Fokus darin (nicht auf dem Foto-Knopf).
  const [bereit, setBereit] = useState(false);
  const [gehalten, setGehalten] = useState(false);
  const [angehalten, setAngehalten] = useState(false);
  // Wer ausdrücklich „fortsetzen“ wählt, dem läuft der Wechsel sofort — auch mit der Maus über der Kachel (APG-Karussell).
  const [nutzerStart, setNutzerStart] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || ruhig) return;
    let sicht = false, maus = false, fokus = false;
    const knopf = el.querySelector("button.hg-w-bild");
    // Erst wenn der Abschnitt aufgetaucht und die Kachel fertig hochgeglitten ist (hg-hoch), beginnt der Takt.
    const blick = el.closest(".hg-blick");
    let offen = !blick || blick.getAttribute("data-an") === "1";
    const pruefen = () => { setBereit(offen && sicht); setGehalten(maus || fokus); };
    let warte = 0;
    const aufgetaucht = () => { if (offen) return; offen = true; window.clearTimeout(warte); pruefen(); };
    const perEnde = (e: AnimationEvent) => { if (e.target === el && e.animationName === "hg-hoch") aufgetaucht(); };
    el.addEventListener("animationend", perEnde);
    const mo = new MutationObserver(() => {
      if (blick?.getAttribute("data-an") !== "1") return;
      mo.disconnect();
      warte = window.setTimeout(aufgetaucht, 1300); // falls kein animationend kommt
    });
    if (!offen && blick) mo.observe(blick, { attributes: true, attributeFilter: ["data-an"] });
    const weg = beobachteSichtbar(el, (s) => { sicht = s; if (!s) fokus = false; pruefen(); });
    // Der Foto-Knopf selbst hält nicht an (sonst könnte „fortsetzen“ nie wirken, solange man darauf zeigt).
    const rein = (e: PointerEvent) => { maus = !knopf?.contains(e.target as Node | null); pruefen(); };
    const raus = () => { maus = false; pruefen(); };
    const fRein = (e: FocusEvent) => { const z = e.target as Element | null; fokus = !!z?.matches?.(":focus-visible") && !knopf?.contains(z); pruefen(); };
    const fRaus = (e: FocusEvent) => { if (!el.contains(e.relatedTarget as Node | null)) { fokus = false; pruefen(); } };
    el.addEventListener("pointerover", rein); el.addEventListener("pointerleave", raus);
    el.addEventListener("focusin", fRein); el.addEventListener("focusout", fRaus);
    return () => {
      weg(); mo.disconnect(); window.clearTimeout(warte);
      el.removeEventListener("animationend", perEnde);
      el.removeEventListener("pointerover", rein); el.removeEventListener("pointerleave", raus);
      el.removeEventListener("focusin", fRein); el.removeEventListener("focusout", fRaus);
    };
  }, [ruhig]);
  // Bis zu welcher Person sind die Fotos geladen? Immer eines im Voraus.
  const [bis, setBis] = useState(1);
  const weiter = () => { const n = (i + 1) % GLOBAL_TEAM.length; setVorher(i); setI(n); setBis((b) => Math.max(b, n + 1)); };
  const knopfEl = (
    <button type="button" className="hg-w-knopf" aria-label={x.knopf} onClick={onGespraech}>
      {haus ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.5 4.5L12 8l-3.5 3.5" /></svg> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>}
    </button>
  );
  // Feine Fassung (E-698 Teil 3): ein Mensch, groß und echt. Sein Foto füllt die Kachel, der Name steht auf dem weißen Hemd.
  if (haus) {
    const p = GLOBAL_TEAM[0], b = GLOBAL_BILDER.ansprechpartner;
    return (
      <div className="hg-widget hg-w-person hsp" style={{ ["--i" as string]: 1 }}>
        <img className="hsp-bild" src={`${b.pfad}-${b.breiten[1]}.webp?v=${b.version}`} srcSet={b.breiten.map((x) => `${b.pfad}-${x}.webp?v=${b.version} ${x}w`).join(", ")} sizes="(max-width: 920px) 92vw, 400px"
          alt={b.alt[sp]} width={b.masse[0]} height={b.masse[1]} loading="lazy" decoding="async" />
        <span className="hg-w-auge">{HAUS_SAETZE[sp].worte.ausDemTeam}</span>
        <div className="hg-w-zeile"><div className="hg-w-wer"><b>{p.name}</b><small>{p.rolle[sp]}</small></div>{knopfEl}</div>
      </div>
    );
  }
  if (ruhig) {
    const p = GLOBAL_TEAM[0];
    return (
      <div className="hg-widget hg-w-person" style={{ ["--i" as string]: 1 }}>
        <span className="hg-w-auge">{x.titelRuhig}</span>
        <div className="hg-w-foto"><span className="hg-w-bild"><img className="an" src={teamFotoMittel(p.kuerzel)} alt="" width={164} height={164} loading="lazy" decoding="async" /></span></div>
        <div className="hg-w-zeile"><div className="hg-w-wer"><b>{p.name}</b><small>{p.rolle[sp]}</small></div>{knopfEl}</div>
      </div>
    );
  }
  const stand = (k: number) => (k === i ? "an" : k === vorher ? "weg" : undefined);
  // Der Hinweis steht am Bild selbst — auch bei den Symbolbildern (E-542 Nachtrag 1; vorher nur bei Justin, sonst allein in der Fußnote).
  const ki = (p: GlobalTeamPerson) => (portraitMitKi(p.kuerzel) ? KI_PORTRAIT_HINWEIS[sp] : p.ki ? SYMBOLBILD_HINWEIS[sp] : null);
  return (
    <div ref={ref} className="hg-widget hg-w-person hg-w-team" data-lauf={bereit && !angehalten && (nutzerStart || !gehalten) ? "1" : "0"} data-angehalten={angehalten ? "1" : undefined}
      style={{ ["--i" as string]: 1, ["--takt" as string]: `${GLOBAL_TEAM_TAKT_MS}ms` }}>
      <span className="hg-w-auge">{x.titel}<sup>{x.nr}</sup></span>
      {/* Ein Umschalter mit festem Namen „Wechsel anhalten“: „gedrückt“ heißt angehalten (APG-Knopfmuster — Name und Zustand
          nie doppelt und gegenläufig). Der Tooltip sagt, was ein Klick tut. */}
      <div className="hg-w-foto">
        <button type="button" className="hg-w-bild" aria-pressed={angehalten} aria-label={x.anhalten} title={angehalten ? x.fortsetzen : x.anhalten}
          onClick={() => { const neu = !angehalten; setAngehalten(neu); setNutzerStart(!neu); }}>
          {GLOBAL_TEAM.map((p, k) => (k <= bis ? <img key={p.kuerzel} className={stand(k)} src={teamFotoMittel(p.kuerzel)} alt="" aria-hidden="true" width={164} height={164} loading="lazy" decoding="async" /> : null))}
          <svg className="hg-w-ring" viewBox="0 0 176 176" aria-hidden="true">
            <circle className="spur" cx="88" cy="88" r="87" />
            <circle key={i} className="lauf" cx="88" cy="88" r="87" pathLength={100} onAnimationEnd={weiter} />
          </svg>
          <span className="hg-w-halt" aria-hidden="true">
            {angehalten
              ? <svg viewBox="0 0 12 12"><path d="M4 2.6v6.8L9.4 6z" /></svg>
              : <svg viewBox="0 0 12 12"><path d="M4 3v6M8 3v6" /></svg>}
          </span>
        </button>
        {/* Wer als Nächstes kommt — nur Schmuck; die ganze Liste steht unten für Vorleseprogramme. */}
        <span className="hg-w-reihe" aria-hidden="true">
          {GLOBAL_TEAM.map((p, k) => {
            const d = (k - i + GLOBAL_TEAM.length) % GLOBAL_TEAM.length;
            return d <= 4 ? <img key={p.kuerzel} data-platz={d} src={teamFoto(p.kuerzel)} alt="" width={48} height={48} loading="lazy" decoding="async" /> : null;
          })}
        </span>
      </div>
      <div className="hg-w-zeile">
        <div className="hg-w-wer">
          <span className="hg-w-stapel" aria-hidden="true">
            {GLOBAL_TEAM.map((p, k) => (
              <span key={p.kuerzel} className={`hg-w-eintrag${stand(k) ? ` ${stand(k)}` : ""}`}>
                <b>{p.name}</b><small>{p.rolle[sp]}</small>{ki(p) && <small className="hg-w-ki">{ki(p)}</small>}
              </span>
            ))}
          </span>
          <span className="hg-sr">{GLOBAL_TEAM.map((p) => `${p.name}, ${p.rolle[sp]}${ki(p) ? ` (${ki(p)})` : ""}`).join("; ")}.</span>
        </div>
        {knopfEl}
      </div>
    </div>
  );
}

/** Feine Fassung: Ein Link sind nur die Worte, zu denen er führt, nicht der ganze Satz. */
const LINKWORTE = ["Companies House", "vollständigen Vertrag", "complete agreement"];
function NurDasWort({ x }: { x: { text: string; href?: string; extern?: boolean } }) {
  const wort = LINKWORTE.find((w) => x.text.includes(w)) ?? x.text, i = x.text.indexOf(wort);
  return <span>{W(x.text.slice(0, i))}<a href={x.href} {...(x.extern ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{W(wort)}</a>{W(x.text.slice(i + wort.length))}</span>;
}

export default function AufEinenBlick({ t, en, onGespraech }: { t: AufEinenBlickTexte; en: boolean; onGespraech: () => void }) {
  // Eine Quelle für Team-Kachel und Fußnote ² (auch wenn „weniger Bewegung“ später umgeschaltet wird).
  // Feine Fassung (E-698): kein Gesichterwechsel von selbst; in der Kachel steht der Ansprechpartner mit seinem echten Foto.
  const haus = useHaus();
  const ruhig = useRuhig() || haus;
  const spanne = useRef<HTMLElement>(null);
  useGeste(spanne, 1, 0.2);
  // Die Kacheln gleiten beim Hineinscrollen hoch (E-442, 28.10.: „erst wenn man scrollt, die Kacheln“).
  const blick = useRef<HTMLElement>(null);
  useEinmalSichtbar(blick, 0, "0px 0px -18% 0px");
  return (
    <section ref={blick} id="auf-einen-blick" className="hg-blick" tabIndex={-1} aria-labelledby="hg-blick-titel" style={{ scrollMarginTop: 72 }}>
      <h2 className="hg-blick-titel" id="hg-blick-titel">{t.blickName}</h2>
      {/* Reihenfolge im Text: Kachel, dann ihre Fußnote — am Rechner stehen die drei Kacheln nebeneinander, die Fußnoten darunter. */}
      <div className="hg-widgets">
        <div className="hg-widget hg-w-kapital" style={{ ["--i" as string]: 0 }}>
          <span className="hg-w-auge">{t.kapitalTitel}</span>
          <div className="hg-w-unten">
            <b>{t.kapitalWert}</b>
            <i ref={spanne} className="hg-w-spanne" aria-hidden="true" />
            <small>{W(t.kapitalSatz)}</small>
            <span className="hg-w-chip">{t.kapitalFrei}<sup>{t.fussnoteNr}</sup></span>
          </div>
        </div>
        <p className="hg-fussnote hg-fussnote-kapital"><sup>{t.fussnoteNr}</sup> {W(t.fussnote)}</p>
        <TeamKachel en={en} ruhig={ruhig} onGespraech={onGespraech}
          x={{ titel: t.teamTitel, titelRuhig: t.personTitel, nr: t.fussnoteNr + 1, knopf: t.knopfGespraech, anhalten: t.teamAnhalten, fortsetzen: t.teamFortsetzen }} />
        {!ruhig && <p className="hg-fussnote hg-fussnote-team"><sup>{t.fussnoteNr + 1}</sup> {W(t.teamHinweis)}</p>}
        <div className="hg-widget hg-w-vertrag" style={{ ["--i" as string]: 2 }}>
          <span className="hg-w-auge">{t.vertragTitel}</span>
          <ul className="hg-w-unten">
            {t.vertrag.map((x) => (
              <li key={x.text}>{x.href ? (haus ? <NurDasWort x={x} /> : <a href={x.href} {...(x.extern ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{W(x.text)}</a>) : <span>{W(x.text)}</span>}</li>
            ))}
          </ul>
        </div>
      </div>
      {/* Die vier Antworten der 30-Sekunden-Probe (E-510) — die Überschrift steht oben über dem ganzen Abschnitt. */}
      {t.blick && t.blick.length > 0 && (
        <div className="hg-blick-fragen"><GlobalBlick titelId="hg-blick-titel" punkte={t.blick} /></div>
      )}
    </section>
  );
}
