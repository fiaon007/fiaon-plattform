// ═══════════════════════════════════════════════════════════════════════════
// /business/angebot/:token — DAS KAPITAL-ANGEBOT, FASSUNG C (PRIVATPERSONEN), Register E-432
//
// Verzweigung: business-angebot.tsx zeigt diese Seite, wenn die Kundensicht art „kapital“, variante „privat“ und status „offen“
// trägt (lazy, eigener Chunk). Angenommene Angebote nutzen die gemeinsame Ansicht „fertig“.
// Justin (27.10.2026): „nur noch Laufzeit, Name und Unterschrift … es muss sich perfekt anfühlen.“
// Reihenfolge (Nachprüfung 27.10.): Willkommen · Ihre Finanzierung (Betrag groß, Eckdaten, Monatsrate, Geld-zurück-Garantie) ·
// Laufzeit-Rechner mit den Konditionen (die EINE Navy-Stelle) · Name der Gesellschaft mit Live-Urkunde · Ihr Paket · Ihr Weg ·
// Ihre Investition (leise: eine Zeile mit allen Beträgen, Einzelheiten zum Aufklappen — Justin 27.10., 17:40) · Ihre Unterlagen ·
// Fragen · Ansprechpartner mit „Ihr Team“ (Raster wie Fassung A/B: Foto oder Initialen, Bildnachweis im Fuß — Justin 27.10., abends) ·
// Vertrag, Widerruf, Informationen · Auftrag. Kein Verwendungszweck auf der Seite (Justin 27.10.).
// Inhalte aus KapitalCKundenSicht (shared/fiaon-global-angebot-kapital-c.ts); die Rate rechnet dieselbe reine Funktion wie
// Vertrag und Server (kapitalCPlan). Hart im Client stehen nur Bedienbeschriftungen. CI Glasblau, kein Gold (.gak/.gkp/.gkc).
// Runde 2 (27.10.2026): Laufzeit, Name, EIN Haken (Fast-Track) und die Unterschrift — der Satz „… gelesen“ steht über der
// Unterschrift, sie bestätigt ihn. Nach der Annahme die ruhige Fertig-Ansicht KapitalCFertig (ohne Website-Menü, Glasblau).
// E-474 (Justin 02.11.2026), genau in dieser Reihenfolge: (1) „Ihre Angaben für den Vertrag“ (datenVomKunden — Name vorbelegt und
// korrigierbar, Geburtsdatum, Anschrift mit Vorschlägen beim Tippen über /api/fiaon/adresse, selbst eintippen geht immer; KEIN Ausweis),
// (2) Fast-Track ja/nein als zwei Karten (fastTrackWahl, nichts vorgewählt; E-475: beide beginnen sofort, der Haken „sofort
// beginnen“ gilt für beide), (3) Unterschrift, (4) ERST DANACH der Reisepass in der
// Fertig-Ansicht (Upload über die Angebotsseite in die Akte). Ohne beide Parameter sieht die Seite aus wie bisher.
// E-550 (Justin 07.12.2026), nur mit den neuen Schlüsseln der Kundensicht — ohne sie bleibt jede Zeile wie bisher:
//   · seite.kostenLeise: am Regler ohne die Zeile „Mit Ihrem Auftrag“, „Ihre Investition“ direkt vor „Ihr Vertrag“; mit
//     seite.fastTrack.kaestchen statt der zwei Karten EIN Kästchen, das NICHT angehakt beginnt (§ 312a Abs. 3 BGB).
//   · pruefAnfrage (Prüfung vor dem Auftrag, zweistufig): Stufe 1 „Zur Prüfung einreichen“ — Angaben, Laufzeit, Name, Fast-Track,
//     „Ihre Auswahl“, ein ruhiger Satz und der Knopf KAPITAL_C_ANFRAGE_KNOPF; KEINE Unterschrift, KEIN „sofort beginnen“, KEIN Knopf
//     „zahlungspflichtig“ (das ist keine Bestellung, § 312j BGB). Danach die Eingangsansicht (die Seite bleibt lesbar, Änderungen
//     gesperrt). Stufe 2 nach unserer Freigabe = der normale Abschluss, vorbelegt, Rahmen auf dem freigegebenen Wert.
//   · Nach der Ablehnung zeigt der Link die ruhige Seite KapitalCSchluss (unten).
// ═══════════════════════════════════════════════════════════════════════════
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ANGEBOT_AUFRUF_HINWEIS } from "@shared/fiaon-global-angebot";
import { PRUEF_LEITUNG_HINWEIS, PRUEF_SPEICHER_HINWEIS, PRUEF_TEAM_HINWEIS, PRUEF_TEAM_UNTERSCHRIFT, PRUEF_WILLKOMMEN, type PruefEntwurf, type PruefSchritt } from "@shared/fiaon-pruef-stand";
import { usePruefStand } from "@/lib/pruef-stand";
import { llcVollname, llcNameFehler, BEGLEIT_LLC_TEXTE, type BegleitLlcWahl } from "@shared/fiaon-global-angebot-begleit";
import { globalWiderrufsbelehrung } from "@shared/fiaon-global-widerruf";
import { NAME_TEXTE, namensVorschlag, titelStufe } from "@shared/fiaon-namen-titel";
import { kapitalCAnfrageAuswahl, KAPITAL_C_ANFRAGE_KNOPF } from "@shared/fiaon-global-angebot-kapital-c-anfrage";
import {
  kapitalCPlan, kapitalCLaufzeiten, kapitalCEurCent, kapitalCUsd, kapitalCProzent, kapitalCLaufzeitZeile, kapitalCLetzteRateAnders,
  kapitalCEur, kapitalCRahmenEuroCents, kapitalCStaffelHonorarCents, kapitalCRahmenGueltig,
  KAPITAL_C_LAUFZEIT_LABEL, KAPITAL_C_NB, KAPITAL_C_REISEPASS, KAPITAL_C_PRUEFUNG,
  type KapitalCKundenSicht, type KapitalCAnnahmeEingabe, type KapitalCPaketKachel, type KapitalCPlan, type KapitalCBestandBlock,
  type KapitalCEingangSicht,
  KAPITAL_C_UNTERNEHMER,
} from "@shared/fiaon-global-angebot-kapital-c";
import Glueckwunsch from "@/components/angebot-firma/Glueckwunsch";
import PhasenZeitstrahl from "@/components/angebot-firma/PhasenZeitstrahl";
import FragenAntworten from "@/components/angebot-firma/FragenAntworten";
import VertragsLeser from "@/components/angebot-firma/VertragsLeser";
import UnterschriftFeld, { type UnterschriftStand } from "@/components/angebot-firma/UnterschriftFeld";
import { Auf, MarkeGlobal, Zeichen, einsetzen, ruhig, tagDe } from "@/components/angebot-firma/gemeinsam";
import "@/styles/global-angebot-firma.css";
import "@/styles/global-angebot-begleit.css";
import "@/styles/global-angebot-koop.css";
import "@/styles/global-angebot-kapital.css";
import "@/styles/global-angebot-kapital-c.css";

const WORTE = {
  seitenTitel: "Ihr persönliches Angebot · FIAON Global",
  seitenTitelPruefung: "Ihre persönliche Prüfungsseite · FIAON Global",
  angebot: "Angebot", gueltig: "gültig bis",
  vertragPdf: "Vertrag mit Widerrufsbelehrung (PDF)",
  vorschau: "Vorschau der Leitung.", vorschauSatz: "Annehmen kann nur der Kunde — aus dem Chefbüro heraus ist der Knopf gesperrt.", fehlt: "Für die Annahme fehlt noch:",
  impressum: "Impressum", datenschutz: "Datenschutzerklärung",
  fehltTitel: "Bitte noch ergänzen:", neuLaden: "Seite neu laden",
  geaendert: "Ihre Seite wurde inzwischen aktualisiert. Bitte laden Sie sie neu und prüfen Sie alles noch einmal.",
  allgemein: "Ihr Auftrag ließ sich gerade nicht speichern — es ist nichts verloren. Bitte tippen Sie noch einmal auf den Knopf.",
  netz: "Die Verbindung war kurz weg — Ihr Auftrag ist noch nicht angekommen. Bitte tippen Sie noch einmal auf den Knopf.",
  vorschauKnopf: "Vorschau der Leitung — annehmen kann nur der Kunde.",
  infoKnopf: "Informationen lesen", infoZu: "Informationen schließen", widerrufZu: "Belehrung schließen",
  zinsenKurz: "Zinsen", restKurz: "Rest",
};
// E-540 (Kritik): Mit Prüfvorbehalt heißt „Annahme“ unsere Entscheidung im Chefbüro — die Vorschau der Leitung sagt das so.
const WORTE_PRUEF = {
  vorschauSatz: "Den Auftrag erteilt nur der Kunde — angenommen wird im Chefbüro.",
  vorschauKnopf: "Vorschau der Leitung — den Auftrag erteilt nur der Kunde.",
  fehlt: "Für den Auftrag fehlt noch:",
};
// E-550: Prüfung vor dem Auftrag — nur Bedienbeschriftungen; alle Sätze der Stufen kommen vom Server (sicht.pruefAnfrage).
const WORTE_ANFRAGE = {
  vorschauSatz: "Einreichen und den Auftrag erteilen kann nur der Kunde — freigegeben wird im Chefbüro.",
  fehlt: "Für den Auftrag fehlt noch:",
  allgemein: "Ihre Auswahl ließ sich gerade nicht übermitteln — es ist nichts verloren. Bitte tippen Sie noch einmal auf den Knopf.",
  netz: "Die Verbindung war kurz weg — Ihre Auswahl ist noch nicht angekommen. Bitte tippen Sie noch einmal auf den Knopf.",
};
type NamenFeld = keyof BegleitLlcWahl;
const NAMEN_FELDER: NamenFeld[] = ["wunsch", "alternative1", "alternative2"];

function useSeitenRahmen(titel: string) {
  useEffect(() => {
    const vorher = document.title;
    document.title = titel;
    let robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const neu = !robots;
    if (!robots) { robots = document.createElement("meta"); robots.name = "robots"; document.head.appendChild(robots); }
    const robotsVorher = robots.content;
    robots.content = "noindex, nofollow";
    document.documentElement.classList.add("fg-dokument", "gaf-seite");
    window.scrollTo(0, 0);
    return () => {
      document.title = vorher;
      if (neu) robots!.remove(); else robots!.content = robotsVorher;
      document.documentElement.classList.remove("fg-dokument", "gaf-seite");
    };
  }, [titel]);
}

function Kopf({ titel, sub, auge }: { titel: string; sub?: string; auge?: string }) {
  return (
    <Auf className="gaf-kopf">
      {auge && <p className="gaf-auge">{auge}</p>}
      <h2 className="gaf-h2">{titel}</h2>
      {sub && <p className="gaf-sub">{sub}</p>}
    </Auf>
  );
}

/** Zu einem Abschnitt springen und das erste sinnvolle Feld fokussieren — im Rechner die GEWÄHLTE Laufzeit, nie die erste. */
const springen = (id: string, mitte = true, fokus = true) => {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ block: mitte ? "center" : "start", behavior: (ruhig() ? "instant" : "smooth") as ScrollBehavior });
  // E-550: Der Knopf im Kopf-Hinweis bringt nur zum Bereich (sonst landete der Fokus auf dem ersten „ändern“).
  if (!fokus) return;
  const feld = el.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]') ?? el.querySelector<HTMLElement>("input, canvas, button") ?? el;
  window.setTimeout(() => feld.focus({ preventScroll: true }), ruhig() ? 0 : 350);
};

/** Der Betrag zählt beim ersten Sichtkontakt hoch (ruhig: sofort der Endwert). */
function Zaehler({ text }: { text: string }) {
  const m = text.match(/^([\d.]+)(.*)$/);
  const ziel = m ? Number(m[1].replace(/\./g, "")) : 0;
  const rest = m ? m[2] : "";
  const [wert, setWert] = useState(ruhig() || !ziel ? ziel : 0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (ruhig() || !ziel || !ref.current) return;
    let start = 0; let raf = 0;
    const lauf = (t: number) => {
      if (!start) start = t;
      const p = Math.min(1, (t - start) / 1600);
      setWert(Math.round(ziel * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(lauf);
    };
    const io = new IntersectionObserver((e) => { if (e[0]?.isIntersecting) { raf = requestAnimationFrame(lauf); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(ref.current);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [ziel]);
  if (!m) return <span>{text}</span>;
  return <span ref={ref}>{wert.toLocaleString("de-DE")}{rest}</span>;
}

/** Die Monatsrate gleitet zum neuen Wert (ruhig: springt). Ganze Euro groß, Cent klein. Vorgelesen wird nur der Endwert (siehe Rechner). */
function RateBetrag({ cents }: { cents: number }) {
  const [wert, setWert] = useState(cents);
  const vorher = useRef(cents);
  useEffect(() => {
    if (ruhig() || vorher.current === cents) { setWert(cents); vorher.current = cents; return; }
    const von = vorher.current; let start = 0; let raf = 0;
    const lauf = (t: number) => {
      if (!start) start = t;
      const p = Math.min(1, (t - start) / 520);
      setWert(Math.round(von + (cents - von) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(lauf); else vorher.current = cents;
    };
    raf = requestAnimationFrame(lauf);
    return () => { cancelAnimationFrame(raf); vorher.current = cents; };
  }, [cents]);
  const text = kapitalCEurCent(wert);
  // Zwischen Betrag und € steht ein geschütztes Leerzeichen (KAPITAL_C_NB).
  const m = text.match(/^([\d.]+)(,\d{2})[\s ]€$/);
  if (!m) return <span aria-hidden="true">{text}</span>;
  return <span aria-hidden="true"><span className="gkc-rate-ganz">{m[1]}</span><span className="gkc-rate-cent">{m[2]}{KAPITAL_C_NB}€</span></span>;
}

// ── Die Urkunde: Live-Vorschau des Namens — Glasblau, ohne Siegel (wenig Icons) ─────────────────────
type LlcTexte = KapitalCKundenSicht["seite"]["llc"];
function Urkunde({ t, name, staat }: { t: LlcTexte; name: string; staat: string }) {
  const voll = llcVollname(name);
  return (
    <div className="gab-urkunde" aria-live="polite">
      <div className="gab-urkunde-kopf"><span className="gab-urkunde-auge">Articles of Organization</span></div>
      <p className="gab-urkunde-zeile">{t.vorschauZeile}</p>
      <p className={`gab-urkunde-name${voll ? "" : " leer"}`}>{voll || t.vorschauLeer}</p>
      <div className="gab-urkunde-fuss"><span>State of {staat} · Registernummer nach der Eintragung</span><span>{t.vorschauFuss}</span></div>
    </div>
  );
}

/**
 * Eine Zeile aus Teilen mit „ · “ — am Rechner in einer Zeile, am Handy (Klasse gkc-pz-umbruch) je Teil eine Zeile ohne Punkt,
 * statt dass ein Punkt am Zeilenende hängt („IHRE MONATSRATE · | RECHENBEISPIEL“).
 */
function Punktzeile({ text, leise = false }: { text: string; leise?: boolean }) {
  const teile = text.split(" · ");
  return <>{teile.map((t, i) => (
    <Fragment key={t}>{i > 0 && <span className="gkc-pz-trenner" aria-hidden="true"> · </span>}<span className={`gkc-pz-teil${leise && i > 0 ? " leise" : ""}`}>{t}</span></Fragment>
  ))}</>;
}

/** „Gründung, Konto und Karten 2.790 € · Fast-Track 499 €“ — jeder Teil bleibt ganz (nie „Fast-“ | „Track“). */
// E-493 (10.11.2026): Nur KURZE Stücke bleiben zusammen (Zahl + Einheit, kurze Wortgruppen). Ein langes Stück ohne „ · “ war vorher ein
// einziger Block ohne Umbruch (white-space:nowrap) — die Karte „Mit Fast-Track“ lief um ~360 px aus dem Rahmen, am Handy war sie 689 px
// breit, und die Zeilen „Erfolgshonorar …“ und „Jahresbetreuung …“ unter „Ihre Investition“ waren über 1.100 px breit.
const TEILE_NB_MAX = 36;
function Teile({ text }: { text: string }) {
  return <>{text.split(" · ").map((t, i) => <Fragment key={`${i}-${t}`}>{i > 0 && " · "}<span className={t.length <= TEILE_NB_MAX ? "gkc-nb" : undefined}>{t}</span></Fragment>)}</>;
}
/**
 * E-584 (17.12.2026, Sichtprüfung): „Danke, Herr X. Ihre Angaben sind bei uns.“ bricht zwischen den Sätzen um — vorher teilte die
 * ausgeglichene Zeile den zweiten Satz („… Ihre“ | „Angaben sind bei uns.“). Nur vor „Ihr…“ (so beginnen beide Eingangstitel).
 */
function Saetze({ text }: { text: string }) {
  const i = text.indexOf(". Ihr");
  if (i < 0) return <>{text}</>;
  return <><span className="gkc-satz">{text.slice(0, i + 1)}</span> <span className="gkc-satz">{text.slice(i + 2)}</span></>;
}
/** „Fast-Track“ in Fließtext ohne Trennung am Bindestrich. */
function OhneTrennung({ text, wort = "Fast-Track" }: { text: string; wort?: string }) {
  const teile = text.split(wort);
  return <>{teile.map((t, i) => <Fragment key={i}>{i > 0 && <span className="gkc-nb">{wort}</span>}{t}</Fragment>)}</>;
}

/** Ein Hinweis an einem Namensfeld: „leer“ = es fehlt nur noch (ruhig, blau), sonst ist die Eingabe falsch (ein Rotton). */
type NamenHinweis = { text: string; leer?: boolean };
function NamensFelder({ t, wahl, setWahl, hinweise, idPraefix, nurWunsch = false, onVerlassen, nurLesen = false }: {
  t: LlcTexte; wahl: BegleitLlcWahl; setWahl: (w: BegleitLlcWahl) => void;
  hinweise: Partial<Record<NamenFeld, NamenHinweis>>; idPraefix: string; nurWunsch?: boolean; onVerlassen: (f: NamenFeld) => void;
  /** E-550: eingereicht — die Namen liegen uns zur Prüfung vor (ruhiger Text, nicht änderbar). */
  nurLesen?: boolean;
}) {
  const [ausweichAuf, setAusweichAuf] = useState(() => !!(wahl.alternative1 || wahl.alternative2));
  const ausweichHinweis = !!(hinweise.alternative1 || hinweise.alternative2);
  useEffect(() => { if (ausweichHinweis) setAusweichAuf(true); }, [ausweichHinweis]);
  // E-550 (Nachbesserung, Gegenprüfung Aussehen): eingereicht — der Name liegt uns zur Prüfung vor. Ruhiger Text statt Feldern (am Handy
  // tippte der Kunde sonst in ein Feld, das nichts annimmt); Ausweichnamen nur, wenn es welche gibt.
  if (nurLesen) {
    const aus = [wahl.alternative1, wahl.alternative2].map(llcVollname).filter(Boolean);
    return (
      <div className="gab-namen gkc-namen-fest" data-fiaon="kapital-c-name-fest">
        <p className="gkc-name-fest-label">{t.wunsch}</p>
        <p className="gkc-name-fest-wert" id={`${idPraefix}-wunsch`}>{llcVollname(wahl.wunsch) || "—"}</p>
        {aus.length > 0 && <p className="gkc-name-ausweich">{aus.join(" · ")}</p>}
      </div>
    );
  }
  const feld = (k: NamenFeld, label: string, platz: string, gross = false) => {
    const h = hinweise[k];
    return (
      <label className={`gab-feld${gross ? " gross" : ""}${h ? (h.leer ? " leer" : " fehlt") : ""}`} htmlFor={`${idPraefix}-${k}`}>
        <span className="gab-feld-label">{label}</span>
        <span className="gab-feld-eingabe">
          <input id={`${idPraefix}-${k}`} type="text" value={wahl[k]} placeholder={platz} maxLength={90} autoComplete="off" spellCheck={false}
            aria-invalid={(h && !h.leer) || undefined} aria-describedby={h ? `${idPraefix}-${k}-f` : undefined}
            onChange={(e) => setWahl({ ...wahl, [k]: e.target.value })} onBlur={() => onVerlassen(k)} />
          <span className="gab-feld-llc" aria-hidden="true">LLC</span>
        </span>
        {h && <span className="gab-feld-fehler" id={`${idPraefix}-${k}-f`}>{h.text}</span>}
      </label>
    );
  };
  return (
    <div className="gab-namen">
      {feld("wunsch", t.wunsch, t.wunschPlatz, true)}
      {!nurWunsch && (
        <div className={`gkc-ausweich${ausweichAuf ? " auf" : ""}`}>
          <button type="button" className="gkc-ausweich-knopf" aria-expanded={ausweichAuf} aria-controls={`${idPraefix}-ausweich`} onClick={() => setAusweichAuf((a) => !a)}>
            <span>{ausweichAuf ? t.ausweichZu : t.ausweichAuf}</span><span className="gaf-plus" aria-hidden="true" />
          </button>
          <div className="gaf-klapp" id={`${idPraefix}-ausweich`} {...(ausweichAuf ? {} : { inert: "" })}><div>
            <div className="gab-namen-zwei">
              {feld("alternative1", t.alternative1, "")}
              {feld("alternative2", t.alternative2, "")}
            </div>
            <p className="gaf-fein">{t.alternativenSub}</p>
          </div></div>
        </div>
      )}
    </div>
  );
}

/** Aufklappen, von außen steuerbar (die Wörter im Satz „gelesen“ öffnen Widerruf und Informationen). */
function Klapp({ auf, setAuf, knopf, knopfZu, id, children }: { auf: boolean; setAuf: (a: boolean) => void; knopf: string; knopfZu: string; id: string; children: ReactNode }) {
  return (
    <div className={`gaf-mehr gkc-mehr${auf ? " auf" : ""}`}>
      <button type="button" className="gaf-mehr-knopf" aria-expanded={auf} aria-controls={id} onClick={() => setAuf(!auf)}>
        <span>{auf ? knopfZu : knopf}</span><span className="gaf-plus" aria-hidden="true" />
      </button>
      <div className="gaf-klapp" id={id} {...(auf ? {} : { inert: "" })}><div>{children}</div></div>
    </div>
  );
}

/** Der Satz „Ich habe den Vertrag, die Informationen … und die Widerrufsbelehrung … gelesen.“ — die drei Wörter führen zum Text. */
function GelesenSatz({ satz, links, ziele }: { satz: string; links: Record<"vertrag" | "informationen" | "widerruf", string>; ziele: Record<"vertrag" | "informationen" | "widerruf", () => void> }) {
  const teile: ReactNode[] = [];
  let rest = satz;
  (["vertrag", "informationen", "widerruf"] as const).forEach((k) => {
    const i = rest.indexOf(links[k]);
    if (i < 0) return;
    teile.push(rest.slice(0, i));
    // Ein Verweis in der Beschriftung: preventDefault hält den Haken still (kein Umspringen beim Klick auf das Wort).
    teile.push(<a key={k} href={`#gkc-${k}`} className="gkc-satz-link" onClick={(e) => { e.preventDefault(); e.stopPropagation(); ziele[k](); }}>{links[k]}</a>);
    rest = rest.slice(i + links[k].length);
  });
  teile.push(rest);
  return <>{teile}</>;
}

// ── Die Zinstreppe: am Rechner eine Tabelle, am Handy je Stufe eine Zeile mit zwei Ebenen (CSS) ─────────────
function Zinstreppe({ plan, t }: { plan: KapitalCPlan; t: KapitalCKundenSicht["seite"]["rechner"] }) {
  return (
    <div className="gkc-treppe-halter">
      <table>
        <thead><tr><th scope="col">{t.treppeKopf.zeitraum}</th><th scope="col">{t.treppeKopf.zins}</th><th scope="col">{t.treppeKopf.zinsen}</th><th scope="col">{t.treppeKopf.rest}</th></tr></thead>
        <tbody>
          {plan.treppe.map((s) => (
            <tr key={s.vonMonat}>
              <td className="gkc-tr-zeit">{t.monatPraefix}{KAPITAL_C_NB}{s.vonMonat}{s.bisMonat > s.vonMonat ? `–${s.bisMonat}` : ""}</td>
              <td className="gkc-tr-zins">{s.ratenfrei ? (s.zinsBp === 0 ? t.ratenfreiZinsfrei : `${t.ratenfrei} · ${kapitalCProzent(s.zinsBp)}`) : s.zinsBp === 0 ? t.zinsfrei : kapitalCProzent(s.zinsBp)}</td>
              <td className="gkc-tr-zinsen" data-label={WORTE.zinsenKurz}>{s.zinsenCents ? kapitalCEurCent(s.zinsenCents) : "—"}</td>
              <td className="gkc-tr-rest" data-label={WORTE.restKurz}>{kapitalCEurCent(s.restschuldCents)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Der Laufzeit-Rechner mit den Konditionen: die eine Navy-Stelle der Seite ─────────────────────
function Rechner({ sicht, jahre, setJahre, plan, hinweis = null }: { sicht: KapitalCKundenSicht; jahre: number; setJahre: (j: number) => void; plan: KapitalCPlan; hinweis?: string | null }) {
  const t = sicht.seite.rechner; const K = sicht.seite.konditionen; const k = sicht.konditionen;
  const laufzeiten = useMemo(() => kapitalCLaufzeiten(k), [k]);
  const [treppeAuf, setTreppeAuf] = useState(false);
  const knoepfe = useRef<(HTMLButtonElement | null)[]>([]);
  const waehlen = (n: number) => { setJahre(laufzeiten[n]); knoepfe.current[n]?.focus(); };
  const taste = (e: React.KeyboardEvent, i: number) => {
    const ende = laufzeiten.length - 1;
    const ziel = e.key === "ArrowRight" || e.key === "ArrowDown" ? Math.min(ende, i + 1)
      : e.key === "ArrowLeft" || e.key === "ArrowUp" ? Math.max(0, i - 1)
      : e.key === "Home" ? 0 : e.key === "End" ? ende : null;
    if (ziel == null) return;
    e.preventDefault();
    waehlen(ziel);
  };
  const letzteAnders = kapitalCLetzteRateAnders(plan);
  return (
    <div className="gkc-rechner" data-fiaon="kapital-c-rechner">
      <div className="gkc-rechner-licht" aria-hidden="true"><span /><span /></div>
      <div className="gkc-rechner-raster">
        <div className="gkc-rechner-links">
          <p className="gkc-auge-hell">{t.auge}</p>
          <h2 className="gkc-h2-hell">{t.titel}</h2>
          <p className="gkc-sub-hell">{t.sub}</p>
          <p className="gkc-jahre-label" id="gkc-jahre-label">{t.laufzeitLabel}</p>
          <div className="gkc-jahre" role="radiogroup" aria-labelledby="gkc-jahre-label">
            {laufzeiten.map((j, i) => (
              <button key={j} ref={(el) => { knoepfe.current[i] = el; }} type="button" role="radio" aria-checked={j === jahre} tabIndex={j === jahre ? 0 : -1}
                className={`gkc-jahr${j === jahre ? " an" : ""}`} onClick={() => setJahre(j)} onKeyDown={(e) => taste(e, i)} aria-label={`${j} ${t.jahre}`}>
                {j}
              </button>
            ))}
            <span className="gkc-jahre-zelle" aria-hidden="true">{t.jahre}</span>
          </div>
          <p className="gkc-jahre-einheit" aria-hidden="true">{t.jahre}</p>
          {/* E-550 (Nachbesserung): eingereicht — der Rechner rechnet nur durch; die eingereichte Laufzeit steht hier. */}
          {hinweis && <p className="gkc-jahre-hinweis" data-fiaon="kapital-c-rechner-hinweis">{hinweis}</p>}
        </div>
        <div className="gkc-rechner-rechts">
          <p className="gkc-rate-auge gkc-pz-umbruch"><Punktzeile text={t.rateAuge} leise /></p>
          <p className="gkc-rate-betrag"><RateBetrag cents={plan.monatsrateCents} /></p>
          <p className="gkc-rate-usd"><span className="gkc-nb">{t.usdPraefix}{KAPITAL_C_NB}{kapitalCUsd(plan.usd.monatsrate)}</span> {t.usdImMonat}</p>
          <p className="gkc-rate-raten">
            <span className="gkc-nb gkc-raten-zahl">{plan.raten} {t.werte.raten}</span><span className="gkc-trenner gkc-trenner-erst" aria-hidden="true"> · </span>
            <span className="gkc-nb">{t.monatPraefix}{KAPITAL_C_NB}{plan.ersteRateMonat}–{plan.letzteRateMonat}</span>
            {letzteAnders && <><span className="gkc-trenner" aria-hidden="true"> · </span><span className="gkc-nb">{t.werte.letzteRate} {kapitalCEurCent(plan.letzteRateCents)}</span></>}
          </p>
          <p className="gaf-nur-leser" aria-live="polite">{einsetzen(t.vorlesen, { jahre: String(jahre), rate: kapitalCEurCent(plan.monatsrateCents), zinsen: kapitalCEurCent(plan.zinsenCents) })}</p>
          <dl className="gkc-werte">
            <div><dt>{t.werte.zinsen}</dt><dd>{kapitalCEurCent(plan.zinsenCents)}</dd></div>
            <div><dt>{t.werte.rueckzahlung}</dt><dd>{kapitalCEurCent(plan.rueckzahlungCents)}</dd></div>
            <div><dt>{t.werte.zinsfreiBis}</dt><dd>{t.werte.zinsfreiWert}</dd></div>
          </dl>
        </div>
      </div>
      <div className="gkc-kond" role="group" aria-label={K.auge}>
        <p className="gkc-kond-auge">{K.auge}</p>
        <ol className="gkc-kond-liste">
          {K.schritte.map((x) => (
            <li key={x.titel}><span className="gkc-kond-wann">{x.wann}</span><span className="gkc-kond-titel">{x.titel}</span><span className="gkc-kond-text">{x.text}</span></li>
          ))}
        </ol>
      </div>
      <div className={`gkc-treppe${treppeAuf ? " auf" : ""}`}>
        <button type="button" className="gkc-treppe-knopf" aria-expanded={treppeAuf} aria-controls="gkc-treppe" onClick={() => setTreppeAuf((a) => !a)}>
          <span>{treppeAuf ? t.treppeZu : t.treppeKnopf}</span><span className="gaf-plus" aria-hidden="true" />
        </button>
        <div className="gaf-klapp" id="gkc-treppe" {...(treppeAuf ? {} : { inert: "" })}><div><Zinstreppe plan={plan} t={t} /></div></div>
      </div>
      <div className="gkc-rechner-fuss">
        <p className="gkc-puenktlich">{t.puenktlich}</p>
        <p className="gkc-verantwortung">{t.verantwortung}</p>
        <p>{t.waehrung} {t.kursZeile}.</p>
        <p className="gkc-hinweis">{t.hinweis}</p>
      </div>
    </div>
  );
}

// ── E-506: Ihre bestehende Gesellschaft — jede Einzelheit, die wir geprüft haben (helles Glas, ruhig bewegt) ───────────────────
/** Volle Monate seit dem Eintragungstag (JJJJ-MM-TT) bis heute — das Firmenalter in der Karte. */
function monateSeit(iso: string): number {
  const [j, m, t] = iso.split("-").map(Number);
  if (!j || !m || !t) return 0;
  const heute = new Date();
  let n = (heute.getFullYear() - j) * 12 + (heute.getMonth() + 1 - m);
  if (heute.getDate() < t) n -= 1;
  return Math.max(0, n);
}
/**
 * Statt „Name wählen“: die Gesellschaft des Kunden als Karte (Name, Register, Status, Alter), darunter alle Angaben aus seinen
 * Unterlagen und dem Register, was schon stimmt und was wir in Ordnung bringen. Die Zeilen erscheinen nacheinander, sobald der
 * Abschnitt ins Bild kommt (Klasse „da“); ohne Bewegung (prefers-reduced-motion) steht alles sofort da.
 */
function BestandGesellschaft({ b }: { b: KapitalCBestandBlock }) {
  const ref = useRef<HTMLDivElement>(null);
  const [da, setDa] = useState(() => ruhig());
  useEffect(() => {
    if (da || !ref.current) return;
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setDa(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(ref.current);
    // Sicherheitsnetz: nie eine leere Fläche, falls der Beobachter ausbleibt.
    const netz = window.setTimeout(() => setDa(true), 2600);
    return () => { io.disconnect(); window.clearTimeout(netz); };
  }, [da]);
  const k = b.karte;
  const monate = monateSeit(k.eingetragenAm);
  const stufe = (i: number) => ({ "--gkc-i": i } as React.CSSProperties);
  return (
    <div ref={ref} className={`gkc-bestand${da ? " da" : ""}`} data-fiaon="kapital-c-bestand">
      <div className="gkc-bestand-kopf">
        <div className="gkc-bestand-text">
          <p className="gaf-auge">{b.auge}</p>
          <h2 className="gkc-bestand-titel">{b.titel}</h2>
          <p className="gkc-bestand-sub">{b.sub}</p>
        </div>
        <div className="gkc-bestand-karte" aria-label={k.name}>
          <div className="gkc-bestand-glanz" aria-hidden="true" />
          <p className="gkc-bestand-karte-auge">{k.auge}</p>
          <p className="gkc-bestand-name">{k.name}</p>
          <p className="gkc-bestand-zeile">{k.zeile}</p>
          <div className="gkc-bestand-status">
            <span className="gkc-bestand-punkt" aria-hidden="true" />
            <b>{k.status}</b><span>{k.statusZeile}</span>
          </div>
          <dl className="gkc-bestand-eck">
            <div><dt>{k.seitLabel}</dt><dd>{k.seit}</dd></div>
            <div><dt>{k.alterZeile}</dt><dd>{monate > 0 ? <><Zaehler text={String(monate)} /> {k.alterEinheit}</> : k.seit}</dd></div>
          </dl>
        </div>
      </div>
      {b.daten.length > 0 && (
        <div className="gkc-bestand-block">
          <h3 className="gkc-bestand-h3">{b.datenTitel}</h3>
          <dl className="gkc-bestand-daten">
            {b.daten.map((x, i) => <div key={x.label} className="gkc-bestand-reihe" style={stufe(i)}><dt>{x.label}</dt><dd>{x.wert}</dd></div>)}
          </dl>
        </div>
      )}
      <div className="gkc-bestand-zwei">
        {b.gut.length > 0 && (
          <div className="gkc-bestand-block">
            <h3 className="gkc-bestand-h3">{b.gutTitel}</h3>
            <ul className="gkc-bestand-liste gut">
              {b.gut.map((x, i) => <li key={x} className="gkc-bestand-reihe" style={stufe(i)}><span className="gkc-bestand-marke" aria-hidden="true"><Zeichen art="haken" groesse={13} /></span><span>{x}</span></li>)}
            </ul>
          </div>
        )}
        {b.ordnung.length > 0 && (
          <div className="gkc-bestand-block">
            <h3 className="gkc-bestand-h3">{b.ordnungTitel}</h3>
            <ol className="gkc-bestand-liste ordnung">
              {b.ordnung.map((x, i) => <li key={x} className="gkc-bestand-reihe" style={stufe(i)}><span className="gkc-bestand-marke" aria-hidden="true">{i + 1}</span><span>{x}</span></li>)}
            </ol>
            <p className="gkc-bestand-enthalten"><Zeichen art="haken" groesse={13} /><span>{b.ordnungSub}</span></p>
          </div>
        )}
      </div>
      <p className="gaf-fein gkc-bestand-fuss">{b.fuss}</p>
    </div>
  );
}

// ── E-505: Ihr Kapitalrahmen — der Regler über dem Laufzeit-Rechner (helles Glas; die Navy-Stelle bleibt der Rechner) ───────────
/**
 * Der Kunde schiebt, die Zahlen folgen sofort (dieselben Funktionen wie Server und Vertrag); kurz nach dem Loslassen geht die Wahl
 * an den Server, die Antwort ist die neue Kundensicht (Vertrag und Fingerabdruck mit diesem Rahmen). Immer nur EINE Anfrage
 * unterwegs — steht der Regler danach woanders, folgt die nächste. `onOffen` meldet, solange die Wahl noch nicht am Angebot steht
 * (dann wartet der Annahme-Knopf).
 */
function RahmenRegler({ sicht, usd, setUsd, gesperrt, onNeu, onOffen, ohneHeute = false, hinweis = null, nurVorschau = false }: {
  sicht: KapitalCKundenSicht; usd: number; setUsd: (n: number) => void; gesperrt: boolean; onNeu: (s: KapitalCKundenSicht) => void; onOffen: (offen: boolean) => void;
  /**
   * E-584 (Justin 17.12.2026: „warum kann ich beim Kapitalregler nicht schieben?“): Vorschau der Leitung — der Regler bewegt sich und zeigt
   * Rahmen und Erfolgshonorar, speichert aber NIE (vorher war er für die Leitung ganz gesperrt und wirkte kaputt).
   */
  nurVorschau?: boolean;
  /** E-550 „Kosten leise“: ohne die Zeile „Mit Ihrem Auftrag … Gründung, Konto und Karten …“ (Rahmen und Erfolgshonorar bleiben). */
  ohneHeute?: boolean;
  /** E-550: eingereicht bzw. freigegeben — der Regler steht fest, dieser ruhige Satz sagt warum (statt „gespeichert“). */
  hinweis?: string | null;
}) {
  const R = sicht.rahmen!; const T = sicht.seite.rahmen!; const k = sicht.konditionen;
  const [stand, setStand] = useState<"ruhe" | "sendet" | "gespeichert" | "fehler">("ruhe");
  const [fehler, setFehler] = useState("");
  const [staffelAuf, setStaffelAuf] = useState(false);
  const [falle, setFalle] = useState("");
  const unterwegs = useRef(false);
  const ziel = useRef(usd); ziel.current = usd;
  const amAngebot = useRef(R.gewaehltUsd); amAngebot.current = R.gewaehltUsd;
  const melden = useRef(onNeu); melden.current = onNeu;
  const offen = usd !== R.gewaehltUsd || stand === "sendet";
  useEffect(() => { onOffen(offen); }, [offen, onOffen]);
  const senden = useCallback(async () => {
    if (unterwegs.current || gesperrt || nurVorschau) return;
    const wert = ziel.current;
    if (wert === amAngebot.current) return;
    unterwegs.current = true; setStand("sendet"); setFehler("");
    let gut = false;
    try {
      const r = await fetch(R.speichern, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ usd: wert, falle }) });
      const j = await r.json().catch(() => null);
      if (r.ok && j?.ok) { gut = true; amAngebot.current = wert; melden.current(j as KapitalCKundenSicht); }
      else setFehler(j?.error || T.fehler);
    } catch { setFehler(T.fehler); }
    unterwegs.current = false;
    if (!gut) { setStand("fehler"); return; }
    // Hat der Kunde inzwischen weitergeschoben, folgt genau eine weitere Anfrage mit dem letzten Stand.
    if (ziel.current !== wert) { void senden(); return; }
    setStand("gespeichert");
  }, [R.speichern, T.fehler, falle, gesperrt, nurVorschau]);
  // Kurz nach der letzten Bewegung speichern (Maus, Finger und Pfeiltasten gleich).
  useEffect(() => {
    if (gesperrt || nurVorschau || usd === R.gewaehltUsd) return;
    const zeit = window.setTimeout(() => { void senden(); }, 450);
    return () => window.clearTimeout(zeit);
  }, [usd, R.gewaehltUsd, gesperrt, nurVorschau, senden]);
  const eurCents = kapitalCRahmenEuroCents(usd, k.kursUsdJeEur);
  // E-583: nach der Staffel DIESES Angebots (R.staffel aus rahmenWahl) — dieselbe Zahl, die der Server beim Speichern rechnet.
  const honorarCents = kapitalCStaffelHonorarCents(usd, k.kursUsdJeEur, R.staffel);
  const anteil = ((usd - R.minUsd) / (R.maxUsd - R.minUsd)) * 100;
  const schieben = (roh: string) => {
    const n = Math.round(Number(roh));
    if (kapitalCRahmenGueltig(R, n)) { setUsd(n); if (stand !== "sendet") setStand("ruhe"); }
  };
  return (
    <div className="gkc-rahmen" id="gkc-rahmen" data-fiaon="kapital-c-rahmen">
      <div className="gkc-rahmen-raster">
        <div className="gkc-rahmen-links">
          <p className="gaf-auge">{T.auge}</p>
          <h2 className="gkc-rahmen-titel">{T.titel}</h2>
          <p className="gkc-rahmen-sub">{T.sub}</p>
        </div>
        <div className="gkc-rahmen-rechts">
          <p className="gkc-rahmen-betrag" aria-hidden="true">{kapitalCUsd(usd)}</p>
          <p className="gkc-rahmen-eur" aria-hidden="true"><span className="gkc-nb">{kapitalCEur(eurCents)}</span> {T.kursZeile}</p>
          <label className="gaf-nur-leser" htmlFor="gkc-rahmen-regler">{T.reglerLabel}</label>
          <input id="gkc-rahmen-regler" className="gkc-regler" type="range" min={R.minUsd} max={R.maxUsd} step={R.schrittUsd} value={usd} disabled={gesperrt}
            style={{ "--gkc-anteil": `${anteil}%` } as React.CSSProperties}
            aria-valuetext={`${kapitalCUsd(usd)}, ${T.honorarLabel} ${kapitalCEur(honorarCents)}`}
            onChange={(e) => schieben(e.target.value)} data-fiaon="kapital-c-rahmen-regler" />
          <p className="gkc-regler-enden" aria-hidden="true"><span>{T.von}</span><span>{T.bis}</span></p>
          {/* E-550: eingereicht bzw. freigegeben — der Grund steht direkt am festen Regler */}
          {hinweis && <p className="gkc-rahmen-stand gkc-rahmen-fest" data-fiaon="kapital-c-rahmen-fest"><Zeichen art="haken" groesse={13} /><span>{hinweis}</span></p>}
          <input className="gaf-falle" tabIndex={-1} autoComplete="off" aria-hidden="true" value={falle} onChange={(e) => setFalle(e.target.value)} name="firma_webseite" />
        </div>
      </div>
      <dl className={`gkc-rahmen-werte${ohneHeute ? " gkc-rahmen-werte-eins" : ""}`}>
        <div><dt>{T.honorarLabel}</dt><dd>{kapitalCEur(honorarCents)}</dd><dd className="gkc-rahmen-wert-zeile">{T.honorarZeile}</dd></div>
        {!ohneHeute && <div><dt>{T.heuteLabel}</dt><dd>{kapitalCEur(R.gruendungCents)}</dd><dd className="gkc-rahmen-wert-zeile">{T.heuteZeile}</dd></div>}
      </dl>
      <p className="gaf-nur-leser" aria-live="polite">{einsetzen(T.vorlesen, { usd: kapitalCUsd(usd), eur: kapitalCEur(eurCents), honorar: kapitalCEur(honorarCents) })}</p>
      {!hinweis && nurVorschau && <p className="gkc-rahmen-stand" role="status" data-fiaon="kapital-c-rahmen-vorschau">Vorschau der Leitung — der Regler zeigt die Zahlen, gespeichert wird nichts.</p>}
      {!hinweis && !nurVorschau && (
        <p className={`gkc-rahmen-stand ${stand}`} role="status">
          {stand === "sendet" && T.speichert}
          {stand === "gespeichert" && <><Zeichen art="haken" groesse={13} />{T.gespeichert}</>}
          {stand === "fehler" && <><span>{fehler || T.fehler}</span><button type="button" className="gkc-link" onClick={() => { void senden(); }}>{T.nochmal}</button></>}
        </p>
      )}
      <div className={`gkc-rahmen-staffel${staffelAuf ? " auf" : ""}`}>
        <button type="button" className="gkc-link" aria-expanded={staffelAuf} aria-controls="gkc-rahmen-staffel" onClick={() => setStaffelAuf((a) => !a)}>{staffelAuf ? T.staffelZu : T.staffelKnopf}</button>
        <div className="gaf-klapp" id="gkc-rahmen-staffel" {...(staffelAuf ? {} : { inert: "" })}><div>
          <ul className="gkc-staffel-liste">{T.staffelZeilen.map((z) => <li key={z.teil}><span>{z.teil}</span><b>{z.satz}</b></li>)}</ul>
          <p className="gaf-fein">{T.staffelFuss}</p>
        </div></div>
      </div>
    </div>
  );
}

// ── Ihr Paket: typografische Kacheln, jede klickbar (am Handy eine kompakte Liste) ─────────────────────
function PaketKachel({ k, offen, onKlick, mehr, weniger }: { k: KapitalCPaketKachel; offen: boolean; onKlick: () => void; mehr: string; weniger: string }) {
  const id = `gkc-paket-${k.schluessel}`;
  return (
    <li className={`gkc-kachel${offen ? " auf" : ""}`}>
      <button type="button" className="gkc-kachel-kopf" aria-expanded={offen} aria-controls={id} onClick={onKlick}>
        <span className="gkc-kachel-titel">{k.titel}</span>
        <span className="gkc-kachel-zeile">{k.zeile}</span>
        <span className="gkc-kachel-mehr"><span className="gkc-kachel-mehr-text">{offen ? weniger : mehr}</span><span className="gaf-plus" aria-hidden="true" /></span>
      </button>
      <div className="gaf-klapp" id={id} {...(offen ? {} : { inert: "" })}><div>
        <ul className="gkc-kachel-details">{k.details.map((d) => <li key={d}>{d}</li>)}</ul>
      </div></div>
    </li>
  );
}

// ── E-474: Anschrift mit Vorschlägen beim Tippen (Photon/OpenStreetMap über unseren Server, /api/fiaon/adresse — wie /antrag-neu) ──
// Die Adresse des Kunden geht nie direkt an einen fremden Dienst; ohne Vorschläge tippt der Kunde einfach weiter (PLZ/Ort stehen immer da).
interface AdressVorschlag { strasse: string; plz: string; ort: string; land: "DE" | "AT" | "CH"; vollstaendig: boolean }
type AngabenSicht = NonNullable<KapitalCKundenSicht["angaben"]>;
type AngabenWerte = AngabenSicht["werte"];
type AngabenFeld = keyof AngabenWerte;
function AdressFeld({ wert, land, t, fehler, onTippen, onWahl }: {
  wert: string; land: string; t: AngabenSicht["texte"]; fehler: string | null;
  onTippen: (v: string) => void; onWahl: (v: { strasse: string; plz: string; ort: string; land: "DE" | "AT" | "CH" }) => void;
}) {
  const [liste, setListe] = useState<AdressVorschlag[]>([]);
  const [offen, setOffen] = useState(false);
  const [aktiv, setAktiv] = useState(-1);
  const wrap = useRef<HTMLDivElement>(null);
  const timer = useRef<number | null>(null);
  const ab = useRef<AbortController | null>(null);
  const letzte = useRef("");
  useEffect(() => {
    const h = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOffen(false); };
    document.addEventListener("mousedown", h);
    return () => { document.removeEventListener("mousedown", h); if (timer.current) window.clearTimeout(timer.current); ab.current?.abort(); };
  }, []);
  const suchen = (q: string) => {
    if (timer.current) window.clearTimeout(timer.current);
    const frage = q.trim();
    if (frage.length < 3) { setListe([]); setOffen(false); return; }
    timer.current = window.setTimeout(async () => {
      ab.current?.abort(); const c = new AbortController(); ab.current = c; letzte.current = frage;
      try {
        const r = await fetch(`/api/fiaon/adresse?q=${encodeURIComponent(frage)}&land=${encodeURIComponent(land || "DE")}`, { signal: c.signal });
        const j = await r.json().catch(() => null);
        if (letzte.current !== frage) return;
        const l: AdressVorschlag[] = Array.isArray(j?.vorschlaege) ? j.vorschlaege : [];
        setListe(l); setOffen(l.length > 0); setAktiv(l.length ? 0 : -1);
      } catch { /* abgebrochen oder offline — der Kunde tippt weiter */ }
    }, 180);
  };
  const waehlen = (v: AdressVorschlag) => {
    // Hat der Vorschlag keine Hausnummer, bleibt die getippte („Löwengasse 20“ → Vorschlag „Löwengasse“ → „Löwengasse 20“).
    const getippt = wert.match(/\s(\d+\s?[a-zA-Z]?(?:[\/-]\d+)?)\s*$/);
    onWahl({ strasse: v.vollstaendig ? v.strasse : getippt ? `${v.strasse} ${getippt[1].trim()}` : `${v.strasse} `, plz: v.plz, ort: v.ort, land: v.land });
    setOffen(false); setListe([]);
  };
  const taste = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!offen || !liste.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setAktiv((a) => Math.min(a + 1, liste.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAktiv((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); if (aktiv >= 0) waehlen(liste[aktiv]); }
    else if (e.key === "Escape") setOffen(false);
  };
  return (
    <div className={`gkc-eingabe gkc-eingabe-breit gkc-adresse${fehler ? " fehlt" : ""}`} ref={wrap}>
      <label className="gkc-eingabe-label" htmlFor="gkc-ang-strasse">{t.felder.strasse}</label>
      <input id="gkc-ang-strasse" type="text" value={wert} placeholder={t.strassePlatz} autoComplete="street-address" maxLength={160}
        role="combobox" aria-autocomplete="list" aria-expanded={offen} aria-controls="gkc-adresse-liste" aria-invalid={!!fehler || undefined}
        aria-describedby={fehler ? "gkc-ang-strasse-f" : undefined}
        onChange={(e) => { onTippen(e.target.value); suchen(e.target.value); }} onKeyDown={taste} onFocus={() => { if (liste.length) setOffen(true); }} />
      {offen && liste.length > 0 && (
        <ul className="gkc-adresse-liste" id="gkc-adresse-liste" role="listbox">
          {liste.map((v, i) => (
            <li key={`${v.strasse}|${v.plz}|${v.ort}`} role="option" aria-selected={i === aktiv} className={i === aktiv ? "aktiv" : ""}
              onMouseEnter={() => setAktiv(i)} onMouseDown={(e) => { e.preventDefault(); waehlen(v); }}>
              <b>{v.strasse}</b><span>{[v.plz, v.ort].filter(Boolean).join(" ")} · {t.laender.find((x) => x.wert === v.land)?.text ?? v.land}</span>
            </li>
          ))}
          <li className="gkc-adresse-quelle" aria-hidden="true">{t.quelle}</li>
        </ul>
      )}
      {fehler && <span className="gkc-eingabe-fehler" id="gkc-ang-strasse-f">{fehler}</span>}
    </div>
  );
}

/**
 * E-474: „Ihre Angaben für den Vertrag“ — vor der Unterschrift, nur bei datenVomKunden. Speichern schickt die Angaben an den Server
 * (Prüfung kapitalCAngabenPruefen); die Antwort ist die neue Kundensicht (Vertragstext und Fingerabdruck mit den Angaben). Danach eine
 * ruhige Zusammenfassung mit „ändern“ — bis zur Annahme. Nie ein Ausweisfeld: der Reisepass kommt nach der Unterschrift.
 */
function Angaben({ a, gesperrt, onNeu, start, onTippen }: {
  a: AngabenSicht; gesperrt: boolean; onNeu: (s: KapitalCKundenSicht) => void;
  /** E-672: was der Kunde schon getippt, aber noch nicht übernommen hat · jede Eingabe geht an die Seite, die sie speichert. */
  start?: AngabenWerte | null; onTippen?: (w: AngabenWerte) => void;
}) {
  const T = a.texte;
  const [bearbeiten, setBearbeiten] = useState(() => !!start && !a.fehlen && !gesperrt);
  const [w, setW] = useState<AngabenWerte>(() => namensVorschlag({ ...a.werte, ...(start ?? {}) }, a.werte));
  // E-682: Sieht der Nachname wie ein Titel aus, bestätigt der Kunde ihn wie im Reisepass (geschaut wird beim Verlassen des Feldes).
  const [nameOk, setNameOk] = useState(!!a.nameBestaetigt);
  const [nameFehlt, setNameFehlt] = useState(false);
  const [nachGeprueft, setNachGeprueft] = useState(w.nachname);
  const nameFraglich = (nachname: string) => !!a.nameFrage || titelStufe(nachname) === "unsicher";
  const [feld, setFeld] = useState<{ feld: AngabenFeld; text: string } | null>(null);
  const [sendet, setSendet] = useState(false);
  const [fehler, setFehler] = useState("");
  const [falle, setFalle] = useState("");
  const [danke, setDanke] = useState(false);
  const offen = a.fehlen || bearbeiten;
  // Kommt eine neue Sicht (gespeichert oder neu geladen), stehen ihre Werte im Formular — außer der Kunde tippt gerade.
  const letzte = useRef(a.werte);
  useEffect(() => { if (letzte.current !== a.werte && !bearbeiten) setW(namensVorschlag({ ...a.werte }, a.werte)); letzte.current = a.werte; }, [a.werte, bearbeiten]);
  useEffect(() => { onTippen?.(w); }, [w]); // eslint-disable-line react-hooks/exhaustive-deps
  const setze = (teil: Partial<AngabenWerte>) => { setW((x) => ({ ...x, ...teil })); setFeld(null); setDanke(false); if ("vorname" in teil || "nachname" in teil) setNameOk(false); };
  const speichern = async () => {
    if (sendet || gesperrt) return;
    setNachGeprueft(w.nachname);
    if (nameFraglich(w.nachname) && !nameOk) { setNameFehlt(true); window.setTimeout(() => document.getElementById("gkc-ang-nameok")?.focus(), 30); return; }
    setNameFehlt(false); setSendet(true); setFehler(""); setFeld(null);
    try {
      const r = await fetch(a.speichern, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...w, nameWiePass: nameOk, falle }) });
      const j = await r.json().catch(() => null);
      if (r.ok && j?.ok) { setBearbeiten(false); setDanke(true); onNeu(j as KapitalCKundenSicht); return; }
      if (j?.feld) {
        setFeld({ feld: j.feld as AngabenFeld, text: String(j.error || T.fehler) });
        window.setTimeout(() => document.getElementById(`gkc-ang-${j.feld}`)?.focus(), 30);
        return;
      }
      setFehler(j?.error || T.fehler);
    } catch { setFehler(T.fehler); } finally { setSendet(false); }
  };
  // Ein Eingabefeld — als Funktion, nicht als Komponente (sonst verlöre das Feld bei jedem Tastendruck den Fokus).
  const eingabe = (k: AngabenFeld, opt: { frei?: boolean; typ?: string; auto?: string; platz?: string; liste?: string; breit?: boolean; modus?: "numeric" | "text" } = {}) => {
    const f = feld?.feld === k ? feld.text : null;
    return (
      <div className={`gkc-eingabe${opt.breit ? " gkc-eingabe-breit" : ""}${f ? " fehlt" : ""}`}>
        <label className="gkc-eingabe-label" htmlFor={`gkc-ang-${k}`}>{T.felder[k]}{opt.frei && <small> · {T.freiwillig}</small>}</label>
        <input id={`gkc-ang-${k}`} type={opt.typ ?? "text"} value={w[k]} placeholder={opt.platz} autoComplete={opt.auto} list={opt.liste} inputMode={opt.modus}
          maxLength={k === "plz" ? 5 : 120} aria-invalid={!!f || undefined} aria-describedby={f ? `gkc-ang-${k}-f` : undefined}
          onChange={(e) => setze({ [k]: e.target.value } as Partial<AngabenWerte>)} onBlur={k === "nachname" ? () => setNachGeprueft(w.nachname) : undefined} />
        {f && <span className="gkc-eingabe-fehler" id={`gkc-ang-${k}-f`}>{f}</span>}
      </div>
    );
  };
  const landName = T.laender.find((x) => x.wert === a.werte.land)?.text ?? a.werte.land;
  return (
    <div className={`gkc-angaben${offen ? "" : " fertig"}`} data-fiaon="kapital-c-angaben">
      {offen ? (
        <>
          <div className="gkc-angaben-raster">
            {eingabe("vorname", { auto: "given-name" })}
            {eingabe("nachname", { auto: "family-name" })}
            {eingabe("geburtsdatum", { typ: "date", auto: "bday" })}
            {eingabe("geburtsort", { frei: true })}
            {eingabe("staatsangehoerigkeit", { frei: true, platz: T.staatPlatz, liste: "gkc-staaten" })}
            <datalist id="gkc-staaten">{T.staatVorschlaege.map((x) => <option key={x} value={x} />)}</datalist>
            <div className={`gkc-eingabe${feld?.feld === "land" ? " fehlt" : ""}`}>
              <label className="gkc-eingabe-label" htmlFor="gkc-ang-land">{T.felder.land}</label>
              <select id="gkc-ang-land" value={w.land} onChange={(e) => setze({ land: e.target.value as AngabenWerte["land"] })} autoComplete="country">
                {T.laender.map((x) => <option key={x.wert} value={x.wert}>{x.text}</option>)}
              </select>
              {feld?.feld === "land" && <span className="gkc-eingabe-fehler">{feld.text}</span>}
            </div>
            <AdressFeld wert={w.strasse} land={w.land} t={T} fehler={feld?.feld === "strasse" ? feld.text : null}
              onTippen={(v) => setze({ strasse: v })} onWahl={(v) => setze({ strasse: v.strasse, plz: v.plz, ort: v.ort, land: v.land })} />
            {eingabe("plz", { auto: "postal-code", modus: "numeric" })}
            {eingabe("ort", { auto: "address-level2" })}
          </div>
          {nameFraglich(nachGeprueft) && (
            <div className={`gaf-annahme-feld gaf-haken gkc-haken gkc-name-ok${nameFehlt && !nameOk ? " fehlt" : ""}`} role="group" data-fiaon="kapital-c-name-wie-pass">
              <label className={`gaf-haken-zeile${nameOk ? " an" : ""}`}>
                <input id="gkc-ang-nameok" type="checkbox" checked={nameOk} aria-invalid={(nameFehlt && !nameOk) || undefined} aria-describedby="gkc-ang-nameok-unter" onChange={(e) => setNameOk(e.target.checked)} />
                <span className="gaf-haken-kasten" aria-hidden="true"><Zeichen art="haken" groesse={14} /></span>
                <span>{NAME_TEXTE.frage}<small className="gkc-haken-unter" id="gkc-ang-nameok-unter">{NAME_TEXTE.grund}</small></span>
              </label>
              {nameFehlt && !nameOk && <span className="gkc-eingabe-fehler" role="alert">{NAME_TEXTE.fehlt}</span>}
            </div>
          )}
          <input className="gaf-falle" tabIndex={-1} autoComplete="off" aria-hidden="true" value={falle} onChange={(e) => setFalle(e.target.value)} name="firma_webseite" />
          <p className="gkc-angaben-schutz">{T.datenschutz} <a href="/datenschutz" target="_blank" rel="noreferrer">{T.datenschutzLink}</a></p>
          {fehler && <div className="gaf-fehler" role="alert"><p>{fehler}</p></div>}
          <div className="gkc-angaben-knoepfe">
            <button type="button" className="gkp-knopf" onClick={speichern} disabled={gesperrt} aria-busy={sendet || undefined} data-fiaon="kapital-c-angaben-speichern">
              {sendet ? T.sendet : T.knopf}{!sendet && <Zeichen art="pfeil" groesse={16} />}
            </button>
            {bearbeiten && !a.fehlen && <button type="button" className="gkc-link" onClick={() => { setBearbeiten(false); setW({ ...a.werte }); setFeld(null); }}>{T.abbrechen}</button>}
          </div>
        </>
      ) : (
        <div className="gkc-angaben-kurz">
          <p className="gkc-auge-klein">{T.fertig}</p>
          <p className="gkc-angaben-zeile"><b>{a.werte.vorname} {a.werte.nachname}</b> · {T.geboren} {tagDe(a.werte.geburtsdatum)}{a.werte.geburtsort ? ` ${T.in} ${a.werte.geburtsort}` : ""}</p>
          <p className="gkc-angaben-zeile">{a.werte.strasse}, {a.werte.plz}{KAPITAL_C_NB}{a.werte.ort}, {landName}</p>
          {danke && <p className="gkc-angaben-danke" role="status"><Zeichen art="haken" groesse={14} />{T.gespeichert}</p>}
          {/* E-550: nach dem Einreichen bzw. der Freigabe liegen die Angaben fest — der ruhige Satz sagt, wie man sie trotzdem ändert. */}
          {a.gesperrt && <p className="gkc-angaben-gesperrt">{a.gesperrt}</p>}
          {!gesperrt && <button type="button" className="gkc-link" onClick={() => { setBearbeiten(true); setDanke(false); }}>{T.aendern}</button>}
        </div>
      )}
    </div>
  );
}

/**
 * E-550: der Stand der Prüfung vor dem Auftrag gleich unter der Kopfleiste — eine ruhige Glaszeile mit einem Punkt und EINEM Knopf
 * (eingereicht: „So geht es weiter“; freigegeben: „Zur Unterschrift“). Keine klebende Leiste: sie scrollt mit dem Inhalt.
 */
function KopfBand({ art, text, knopf, onKnopf }: { art: "eingereicht" | "freigegeben"; text: string; knopf: string; onKnopf: () => void }) {
  return (
    <div className="gaf-rahmen">
      <div className={`gkc-band gkc-band-${art}`} role="note" data-fiaon={`kapital-c-band-${art}`}>
        <span className="gkc-band-punkt" aria-hidden="true" />
        <p className="gkc-band-text">{text}</p>
        <button type="button" className="gkc-band-knopf" onClick={onKnopf}><span>{knopf}</span><Zeichen art="pfeil" groesse={14} /></button>
      </div>
    </div>
  );
}

export default function BusinessAngebotKapitalC({ sicht: sichtVomServer, token, onAngenommen, onNeuLaden }: {
  sicht: KapitalCKundenSicht; token: string; onAngenommen: (antwort: unknown) => void; onNeuLaden: () => void;
}) {
  // E-474: Nach „Angaben übernehmen“ kommt die neue Sicht direkt aus der Antwort (Vertrag und Fingerabdruck mit den Angaben) —
  // lädt die Seite neu, gilt wieder die vom Server.
  const [sichtNeu, setSichtNeu] = useState<KapitalCKundenSicht | null>(null);
  useEffect(() => { setSichtNeu(null); }, [sichtVomServer]);
  const sicht = sichtNeu ?? sichtVomServer;
  const S = sicht.seite, A = sicht.annahme, T = S.llc, H = S.hero, I = S.investition;
  const F = S.fastTrack ?? null;
  const AG = sicht.angaben ?? null;
  const k = sicht.konditionen;
  // E-550: „Kosten leise“ (nur Darstellung) und die Prüfung vor dem Auftrag (Stand je Stufe) — ohne die Schlüssel ist alles wie bisher.
  const KL = S.kostenLeise === true;
  const KAE = F?.kaestchen ?? null;
  const PA = sicht.pruefAnfrage ?? null;
  const PT = PA?.texte ?? null;
  const stufe1 = PA?.stand === "offen";
  const eingereicht = PA?.stand === "eingereicht";
  const stufe2 = PA?.stand === "freigegeben";
  // Ihr Team (wie Fassung A/B) — eine ältere Antwort ohne Team zeigt schlicht keinen Abschnitt.
  const team = S.ansprechpartner.team ?? [];
  // E-672 (30.12.2026): genau dort weitermachen — der gespeicherte Stand vom Server (shared/fiaon-pruef-stand.ts). Wer schon begonnen hat oder über
  // „?weiter=1“ kommt, überspringt den Auftakt und landet am ersten offenen Punkt.
  const SD = sichtVomServer.stand ?? null, imTeam = !!sichtVomServer.teamSitzung && !sichtVomServer.vorschauLeitung;
  const E = useMemo<PruefEntwurf>(() => SD?.entwurf ?? {}, []); // eslint-disable-line react-hooks/exhaustive-deps
  const personStart = useMemo<AngabenWerte | null>(() => {
    const p = E.person, da = sichtVomServer.angaben?.werte; if (!p || !da) return null;
    const m = p.geboren.match(/^(\d{2})\.(\d{2})\.(\d{4})$/), { geboren: _g, ...rest } = p, neu: AngabenWerte = { ...da, ...rest, geburtsdatum: m ? `${m[3]}-${m[2]}-${m[1]}` : da.geburtsdatum };
    return (Object.keys(da) as (keyof AngabenWerte)[]).some((x) => String(neu[x] ?? "").trim() !== String(da[x] ?? "").trim()) ? neu : null;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [person, setPerson] = useState<AngabenWerte | null>(() => personStart ?? sichtVomServer.angaben?.werte ?? null);
  const wiederDa = !!SD && (!!SD.stelle || (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("weiter") === "1"));
  const [willkommen, setWillkommen] = useState(!!SD?.stelle && !sichtVomServer.vorschauLeitung && !imTeam);
  useEffect(() => { if (!willkommen) return; const z = window.setTimeout(() => setWillkommen(false), 9000); return () => window.clearTimeout(z); }, [willkommen]);
  // E-599: Wer aus „Ihr Prüfungsraum“ kommt (Sprung zu Angaben/Annahme), hat seine Bühne schon gesehen — kein zweiter Auftakt.
  const [auftakt, setAuftakt] = useState<"offen" | "geht" | "vorbei">(() =>
    wiederDa || typeof window !== "undefined" && (window.location.hash === "#gkc-angaben" || window.location.hash === "#annahme") ? "vorbei" : "offen");
  const [ohneBild, setOhneBild] = useState<Record<string, boolean>>({});
  // E-599 (18.12.2026): Aus „Ihr Prüfungsraum“ (/business/pruefung/<token>) kommt die dort gewählte Laufzeit mit (?laufzeit=N) — nur
  // eine Laufzeit, die dieses Angebot kennt; sonst wie bisher der Vorschlag. Der Sprung zu „#gkc-angaben“ führt direkt zu Angaben,
  // Unterschrift und „Prüfung starten“ (fehlt der Abschnitt, zur Annahme). Ohne Parameter bleibt alles wie bisher.
  const [jahre, setJahre] = useState<number>(() => {
    const n = Number(typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("laufzeit") : NaN);
    return [n, E.jahre].find((x): x is number => !!x && kapitalCLaufzeiten(k).includes(x)) ?? k.laufzeitVorschlagJahre;
  });
  useEffect(() => {
    const h = typeof window !== "undefined" ? window.location.hash : "";
    if (h !== "#gkc-angaben" && h !== "#annahme") return;
    const z = window.setTimeout(() => {
      (document.getElementById(h.slice(1)) ?? document.getElementById("annahme"))?.scrollIntoView({ block: "start", behavior: "auto" });
    }, 350);
    return () => window.clearTimeout(z);
  }, []);
  // E-505: der Stand des Reglers „Ihr Kapitalrahmen“ (null = Angebot ohne Regler). Rechner und Übersicht rechnen sofort mit ihm;
  // am Angebot steht er, sobald der Server geantwortet hat (rahmenOffen = noch unterwegs → der Annahme-Knopf wartet).
  const [rahmenUsd, setRahmenUsd] = useState<number | null>(sichtVomServer.rahmen?.gewaehltUsd ?? null);
  const [rahmenOffen, setRahmenOffen] = useState(false);
  // E-491: Ein Namensvorschlag aus dem Gespräch füllt die Felder vor — der Kunde muss nichts mehr tippen, kann aber ändern.
  const [wahl, setWahl] = useState<BegleitLlcWahl>(() => E.llc ?? sichtVomServer.llcVorschlag ?? { wunsch: "", alternative1: "", alternative2: "" });
  const [beruehrt, setBeruehrt] = useState<Partial<Record<NamenFeld, boolean>>>({});
  const [nameHier, setNameHier] = useState(false);
  const [sofort, setSofort] = useState(false);
  // E-474: die Wahl der zwei Karten — null = noch nicht gewählt (nichts vorgewählt: ein Aufpreis braucht die ausdrückliche Wahl).
  // E-475: Der Haken „sofort beginnen“ gilt mit und ohne Fast-Track (wir beginnen in beiden Fällen mit dem Zahlungseingang).
  const [ft, setFt] = useState<boolean | null>(E.ft ?? null);
  // E-550: Mit dem Kästchen („Kosten leise“) gilt die Wahl von Anfang an als false — NICHT angehakt, kein Pflichtfeld (§ 312a Abs. 3 BGB).
  // Nach der Freigabe (Stufe 2) steht dort die eigene Wahl des Kunden aus seiner Anfrage; er kann sie noch ändern. Gesetzt im ersten
  // Bildaufbau (Startwert aus der Sicht, wie React es für abgeleitete Startwerte vorsieht); ohne die Schlüssel bleibt es bei null.
  const ftVorgabe = sichtVomServer.pruefAnfrage?.vorbelegung?.fastTrack ?? (sichtVomServer.seite.fastTrack?.kaestchen ? false : null);
  const [ftVorgabeDa, setFtVorgabeDa] = useState(ftVorgabe === null || E.ft !== undefined);
  if (!ftVorgabeDa) { setFtVorgabeDa(true); setFt(ftVorgabe); }
  const [sig, setSig] = useState<UnterschriftStand>({ da: false, eingabe: null });
  const [falle, setFalle] = useState("");
  const [zeigeFehlt, setZeigeFehlt] = useState(false);
  const [sendet, setSendet] = useState(false);
  const [fehler, setFehler] = useState("");
  const [serverFeld, setServerFeld] = useState<{ feld: NamenFeld; text: string } | null>(null);
  const [geaendert, setGeaendert] = useState(false);
  const [kachelAuf, setKachelAuf] = useState<string | null>(null);
  const [widerrufAuf, setWiderrufAuf] = useState(false);
  const [infoAuf, setInfoAuf] = useState(false);
  const [investAuf, setInvestAuf] = useState(false);
  const leserOeffnen = useRef<((anker: string | null) => void) | null>(null);
  const fehlerKasten = useRef<HTMLDivElement>(null);
  // E-597 (Meeting 18.12.2026, Justin: „Es ist kein Angebot, sondern die Prüfung“): Seiten mit „Prüfung starten“ heißen „Prüfungsseite“.
  useSeitenRahmen(sicht.annahme?.knopf === KAPITAL_C_UNTERNEHMER.knopf ? WORTE.seitenTitelPruefung : WORTE.seitenTitel);
  const auftaktGeht = useCallback(() => setAuftakt((a) => (a === "offen" ? "geht" : a)), []);
  const auftaktEnde = useCallback(() => setAuftakt("vorbei"), []);
  // E-594: dieselbe Telefonnummer wie die Anlage des Vertrags dieser Fassung (S.widerruf.hotline vom Server).
  const widerrufHotline = S.widerruf.hotline === true;
  const widerruf = useMemo(() => globalWiderrufsbelehrung("de", widerrufHotline ? "hotline" : "alt"), [widerrufHotline]);
  // Nach „Angebot neu laden“ kann sich der Rahmen geändert haben — die Wahl bleibt darin (sonst wirft kapitalCPlan, die Seite wäre leer).
  const jahreIm = Math.min(k.laufzeitMaxJahre, Math.max(k.laufzeitMinJahre, Math.round(jahre)));
  useEffect(() => { if (jahreIm !== jahre) setJahre(jahreIm); }, [jahreIm, jahre]);
  // E-505: Lädt die Seite neu oder kommt eine andere Sicht, steht der Regler auf dem Stand des Angebots — außer der Kunde schiebt gerade.
  const RA = sicht.rahmen ?? null;
  const rahmenIm = RA ? (rahmenUsd != null && kapitalCRahmenGueltig(RA, rahmenUsd) ? rahmenUsd : RA.gewaehltUsd) : null;
  useEffect(() => { if (RA && rahmenUsd == null) setRahmenUsd(RA.gewaehltUsd); }, [RA, rahmenUsd]);
  useEffect(() => { setRahmenUsd(sichtVomServer.rahmen?.gewaehltUsd ?? null); }, [sichtVomServer]);
  // Die Konditionen für Rechner und Übersicht: mit Regler der Betrag seines Stands (derselbe Wert, den der Server danach speichert).
  const kRechnung = useMemo(() => (RA && rahmenIm != null ? { ...k, betragCents: kapitalCRahmenEuroCents(rahmenIm, k.kursUsdJeEur) } : k), [k, RA, rahmenIm]);
  const plan = useMemo(() => kapitalCPlan(kRechnung, jahreIm), [kRechnung, jahreIm]);
  // Ändert sich der Rahmen am Angebot, gilt eine schon gezeichnete Unterschrift nicht mehr für diesen Text — das Feld beginnt neu.
  const rahmenAmAngebot = RA?.gewaehltUsd ?? null;
  const ersterRahmen = useRef(rahmenAmAngebot);
  useEffect(() => { if (ersterRahmen.current !== rahmenAmAngebot) { ersterRahmen.current = rahmenAmAngebot; setSig({ da: false, eingabe: null }); } }, [rahmenAmAngebot]);
  // Nach einem Fehler beim Absenden: Fokus auf den Hinweis (Vorleser und Tastatur landen dort, nicht im Nichts).
  useEffect(() => { if (fehler) fehlerKasten.current?.focus(); }, [fehler]);
  // E-550: Wechselt der Stand der Prüfung ohne neues Laden der Seite (eingereicht → nach „Angebot neu laden“ freigegeben), gilt die
  // Auswahl aus der Anfrage: Laufzeit, Namen und Fast-Track (beim ersten Öffnen übernehmen das schon die Startwerte oben).
  const standVorher = useRef(PA?.stand ?? null);
  useEffect(() => {
    const st = PA?.stand ?? null;
    if (st === standVorher.current) return;
    standVorher.current = st;
    const v = PA?.vorbelegung;
    if (!v) return;
    setJahre(v.laufzeitJahre);
    setWahl({ ...v.llc });
    if (typeof v.fastTrack === "boolean") setFt(v.fastTrack);
  }, [PA]);

  const staat = H.staat;
  const betreff = encodeURIComponent(`${WORTE.angebot} ${sicht.ref}`);
  const gesperrt = !sicht.annahmeBereit || !!sicht.vorschauLeitung || imTeam;
  // E-540: Prüfvorbehalt — nur dann heißt der Knopf im Vertragsleser „Zum Auftrag“ (Annahme-Texte des Servers); ohne bleibt alles wie bisher.
  const mitPruefung = A.leserKnopf === KAPITAL_C_PRUEFUNG.annahme.leserKnopf;

  // ── Namen prüfen: „zu kurz“ und „doppelt“ erst nach dem Verlassen des Felds oder beim Absenden; Umlaute und Zeichen sofort ──
  const hinweise: Partial<Record<NamenFeld, NamenHinweis>> = {};
  NAMEN_FELDER.forEach((f) => {
    const x = llcNameFehler(wahl[f], f === "wunsch");
    if (!x) return;
    if (x === BEGLEIT_LLC_TEXTE.fehltWunsch) { if (zeigeFehlt) hinweise[f] = { text: x, leer: true }; return; }
    if (x === BEGLEIT_LLC_TEXTE.kurz && !(beruehrt[f] || zeigeFehlt)) return;
    hinweise[f] = { text: x };
  });
  const voll = [wahl.wunsch, wahl.alternative1, wahl.alternative2].map(llcVollname);
  if (voll[1] && voll[1] === voll[0] && (beruehrt.alternative1 || zeigeFehlt)) hinweise.alternative1 = { text: T.doppelt };
  if (voll[2] && (voll[2] === voll[0] || voll[2] === voll[1]) && (beruehrt.alternative2 || zeigeFehlt)) hinweise.alternative2 = { text: T.doppelt };
  if (serverFeld && !hinweise[serverFeld.feld]) hinweise[serverFeld.feld] = { text: serverFeld.text };
  const verlassen = (f: NamenFeld) => setBeruehrt((b) => (b[f] ? b : { ...b, [f]: true }));
  const nameNeu = (w: BegleitLlcWahl) => { setWahl(w); setServerFeld(null); };

  // Was zum Absenden fehlt — dieselben Regeln wie der Server (llcWahlPruefen), ohne Zeitpunkt-Bremse. Der Wunschname wird in der
  // Annahme ergänzt; ein Fehler bei einem Ausweichnamen führt nach oben zu genau diesem Feld.
  const doppelt1 = !!voll[1] && voll[1] === voll[0];
  const doppelt2 = !!voll[2] && (voll[2] === voll[0] || voll[2] === voll[1]);
  // E-506: Bei einer bestehenden Gesellschaft steht der Name im Angebot — nichts zu wählen, nichts zu prüfen.
  const BS = S.bestand ?? null;
  const wunschFehler = BS ? null : llcNameFehler(wahl.wunsch, true) ?? (serverFeld?.feld === "wunsch" ? serverFeld.text : null);
  const ausweichFeld: NamenFeld | null = BS ? null : llcNameFehler(wahl.alternative1, false) || doppelt1 || serverFeld?.feld === "alternative1" ? "alternative1"
    : llcNameFehler(wahl.alternative2, false) || doppelt2 || serverFeld?.feld === "alternative2" ? "alternative2" : null;
  const ausweichFehler = ausweichFeld
    ? (llcNameFehler(wahl[ausweichFeld], false) ?? ((ausweichFeld === "alternative1" ? doppelt1 : doppelt2) ? T.doppelt : null) ?? serverFeld?.text ?? T.doppelt)
    : null;
  const nameGut = BS ? true : !!llcVollname(wahl.wunsch) && !wunschFehler && !ausweichFehler;
  const fehlt: { id: string; text: string }[] = [];
  if (wunschFehler) fehlt.push({ id: "gkc-annahme-namen", text: wunschFehler });
  else if (ausweichFehler && ausweichFeld) fehlt.push({ id: `gkc-oben-${ausweichFeld}`, text: ausweichFehler });
  if (RA && rahmenOffen) fehlt.push({ id: "gkc-rahmen", text: "Ihr gewählter Rahmen wird gerade übernommen — bitte einen Moment." });
  if (F && ft === null) fehlt.push({ id: "gkc-ft", text: A.fehltFastTrack ?? "Bitte wählen Sie: mit oder ohne Fast-Track." });
  if (!sofort && !S.widerruf.aus) fehlt.push({ id: "gkc-sofort", text: F ? "Bitte bestätigen Sie, dass wir sofort beginnen (vor Ablauf der Widerrufsfrist)." : "Bitte bestätigen Sie den Fast-Track (Beginn vor Ablauf der Widerrufsfrist)." });
  if (!sig.da || !sig.eingabe) fehlt.push({ id: "gaf-unterschrift", text: A.unterschrift.fehlt });
  // E-550: Stufe 1 „Zur Prüfung einreichen“ — Angaben, Name, Rahmen und (nur bei den Karten) die Wahl zum Fast-Track; KEINE Unterschrift,
  // KEIN „sofort beginnen“: Das Einreichen ist keine Bestellung.
  const fehltPruefung: { id: string; text: string }[] = [];
  if (PT) {
    if (AG?.fehlen) fehltPruefung.push({ id: "gkc-angaben", text: PT.fehltAngaben });
    if (wunschFehler) fehltPruefung.push({ id: "gkc-annahme-namen", text: wunschFehler });
    else if (ausweichFehler && ausweichFeld) fehltPruefung.push({ id: `gkc-oben-${ausweichFeld}`, text: ausweichFehler });
    if (RA && rahmenOffen) fehltPruefung.push({ id: "gkc-rahmen", text: PT.fehltRahmen });
    if (F && ft === null) fehltPruefung.push({ id: "gkc-ft", text: PT.fehltFastTrack });
  }
  // E-672: Der offene Punkt dieser Seite — Angaben, Name, Unterschrift. Jede Eingabe und jeder Wechsel wird von selbst gespeichert.
  const standSchritt: PruefSchritt = AG?.fehlen ? "person" : !nameGut ? "name" : "unterschrift";
  const gespeichert = usePruefStand({
    token, art: "seite", schritt: standSchritt, aktiv: !!SD && !sicht.vorschauLeitung, falle,
    entwurf: {
      ...(person && AG ? { person: { vorname: person.vorname, nachname: person.nachname, geboren: person.geburtsdatum ?? "", geburtsort: person.geburtsort ?? "", staatsangehoerigkeit: person.staatsangehoerigkeit ?? "", strasse: person.strasse, plz: person.plz, ort: person.ort, land: (person.land || "DE") as "DE" | "AT" | "CH" } } : {}),
      ...(BS ? {} : { llc: { wunsch: wahl.wunsch, alternative1: wahl.alternative1 ?? "", alternative2: wahl.alternative2 ?? "" } }), jahre: jahreIm, ...(ft === null ? {} : { ft }),
    },
  });
  useEffect(() => {
    if (!wiederDa || (window.location.hash && window.location.hash !== "#")) return;
    const ziel = standSchritt === "person" ? "gkc-angaben" : standSchritt === "name" ? "gkc-annahme-namen" : F && ft === null ? "gkc-ft" : !S.widerruf.aus && !sofort ? "gkc-sofort" : "gaf-unterschrift";
    const z = window.setTimeout(() => (document.getElementById(ziel) ?? document.getElementById("annahme"))?.scrollIntoView({ block: ziel === "gkc-angaben" ? "start" : "center", behavior: "auto" }), 350);
    return () => window.clearTimeout(z);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const zeig = (id: string) => zeigeFehlt && (stufe1 ? fehltPruefung : fehlt).some((f) => f.id === id);

  // E-474: Mit der Wahl zum Fast-Track zeigt die Übersicht genau deren Beträge (vom Server, beide Fassungen schon in der Sicht).
  const uebersichtBasis = F && ft !== null && sicht.uebersichtJe ? sicht.uebersichtJe[ft ? "mit" : "ohne"] : sicht.uebersicht;
  const uebersicht = uebersichtBasis.zeilen.map((z) => (z.label === KAPITAL_C_LAUFZEIT_LABEL ? { ...z, wert: kapitalCLaufzeitZeile(kRechnung, jahreIm) } : z));
  const zumText = {
    vertrag: () => leserOeffnen.current?.(null),
    informationen: () => { setInfoAuf(true); window.setTimeout(() => springen("informationen", false), 30); },
    widerruf: () => { setWiderrufAuf(true); window.setTimeout(() => springen("widerruf", false), 30); },
  };

  const absenden = async () => {
    if (sendet || gesperrt) return;
    if (fehlt.length) { setZeigeFehlt(true); setFehler(""); springen(fehlt[0].id); return; }
    setSendet(true); setFehler(""); setGeaendert(false); setServerFeld(null);
    const eingabe: KapitalCAnnahmeEingabe & { falle: string } = {
      // „gelesen“: Die Unterschrift bestätigt den Satz direkt darüber (kein eigener Haken mehr, Runde 2).
      textHash: sicht.textHash, llc: wahl, laufzeitJahre: jahreIm, gelesen: true, sofortBeginn: true, unterschrift: sig.eingabe!, falle,
      ...(F ? { fastTrack: ft === true } : {}),
    };
    try {
      const r = await fetch(`/api/fiaon/global/angebot/${encodeURIComponent(token)}/annehmen`, {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(eingabe),
      });
      const j = await r.json().catch(() => null);
      if (r.ok && j?.ok) { onAngenommen(j); return; }
      if (r.status === 409 || j?.code === "GEAENDERT") { setGeaendert(true); setFehler(j?.error || WORTE.geaendert); return; }
      setFehler(j?.error || WORTE.allgemein);
      if (j?.code === "LLC" && j?.feld) {
        setServerFeld({ feld: j.feld, text: j.error }); setZeigeFehlt(true);
        window.setTimeout(() => springen(j.feld === "wunsch" ? "gkc-annahme-namen" : `gkc-oben-${j.feld}`), 60);
      }
      if (j?.code === "LAUFZEIT") springen("gkc-rechner", false);
      if (j?.code === "UNTERSCHRIFT") setZeigeFehlt(true);
      if (j?.code === "FASTTRACK") { setZeigeFehlt(true); springen("gkc-ft"); }
    } catch {
      setFehler(WORTE.netz);
    } finally { setSendet(false); }
  };

  // E-550 Stufe 1: „Zur Prüfung einreichen“ — schickt NUR die Auswahl (Laufzeit, Namen, Fast-Track, der Rahmen am Angebot) und den
  // Fingerabdruck der Seite. Keine Unterschrift, kein „gelesen“, kein „sofort beginnen“. Die Antwort ist die neue Kundensicht im Stand
  // „eingereicht“ (Eingangsansicht auf derselben Seite) — nie die Fertig-Ansicht einer Annahme.
  const einreichen = async () => {
    if (sendet || !PA || !stufe1 || !PA.einreichen || !PA.einreichenBereit || sicht.vorschauLeitung) return;
    if (fehltPruefung.length) { setZeigeFehlt(true); setFehler(""); springen(fehltPruefung[0].id); return; }
    setSendet(true); setFehler(""); setGeaendert(false); setServerFeld(null);
    const eingabe = {
      laufzeitJahre: jahreIm, llc: wahl, ...(F ? { fastTrack: ft === true } : {}), ...(RA ? { rahmenUsd: RA.gewaehltUsd } : {}),
      textHash: sicht.textHash, falle,
    };
    try {
      const r = await fetch(PA.einreichen, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(eingabe) });
      const j = await r.json().catch(() => null);
      if (r.ok && j?.ok) {
        setSichtNeu(j as KapitalCKundenSicht); setZeigeFehlt(false);
        window.setTimeout(() => springen("gkc-eingang", false), 80);
        return;
      }
      setFehler(j?.error || WORTE_ANFRAGE.allgemein);
      if (j?.code === "GEAENDERT" || j?.code === "ENTSCHIEDEN" || j?.code === "NICHT_VORGESEHEN" || j?.code === "NICHT_OFFEN" || r.status === 410) { setGeaendert(true); return; }
      if (j?.code === "LLC" && j?.feld) {
        setServerFeld({ feld: j.feld, text: j.error }); setZeigeFehlt(true);
        window.setTimeout(() => springen(j.feld === "wunsch" ? "gkc-annahme-namen" : `gkc-oben-${j.feld}`), 60);
      }
      if (j?.code === "LAUFZEIT") springen("gkc-rechner", false);
      if (j?.code === "FASTTRACK") { setZeigeFehlt(true); springen("gkc-ft"); }
      if (j?.code === "ANGABEN") springen("gkc-angaben");
    } catch {
      setFehler(WORTE_ANFRAGE.netz);
    } finally { setSendet(false); }
  };
  // Der Sprung am Ende des Vertragslesers: in Stufe 1 zum Bereich „Zur Prüfung einreichen“ (erst was fehlt), eingereicht zur
  // Eingangsansicht, sonst wie bisher zum Auftrag.
  const sprungZiel = () => (eingereicht ? "gkc-eingang"
    : stufe1 ? (AG?.fehlen ? "gkc-angaben" : !nameGut ? "gkc-annahme-namen" : F && ft === null ? "gkc-ft" : "gkc-auswahl")
    : AG?.fehlen ? "gkc-angaben" : !nameGut ? "gkc-annahme-namen" : F && ft === null ? "gkc-ft" : "gkc-sofort");

  // Der Name in der Annahme: eine Zeile mit „ändern“, sobald ein gültiger Wunschname steht — die Felder nur, solange er fehlt,
  // falsch ist oder gerade hier getippt wird (sonst stünden sechs Felder mit demselben Inhalt auf der Seite).
  const nameZeigen = !BS && (!llcVollname(wahl.wunsch) || !!wunschFehler || nameHier);

  // 6 — Ihre Investition: leise (Justin 27.10.2026, 17:40 — „kleiner, weiß auf weiß“). Keine Bühne, keine großen Ziffern, keine Karte:
  // EINE sichtbare Zeile mit allen Beträgen (Endpreise, Gesamtpreis), die Einzelheiten klappen auf. Lesbar bleibt sie: mindestens 13 px,
  // Kontrast mindestens 4,5:1 (Prüfstand). Die Übersicht über dem Knopf nennt alles noch einmal. E-550 „Kosten leise“: derselbe Abschnitt,
  // vollständig (§ 3 PAngV), nur weiter unten — direkt vor „Ihr Vertrag“.
  // aria-label: die Lesemessung (lib/angebot-lesen.ts, E-410) zählt nur section[aria-label] — so sieht Justin auch die Zeit bei den Kosten.
  const investition = (
    <section className="gaf-abschnitt gkc-invest" id="investition" aria-label={I.titel}>
      <div className="gaf-rahmen gaf-rahmen-schmal">
        <div className="gkc-invest-leise">
          <h2 className="gkc-invest-titel" id="gkc-invest-titel">{I.titel}</h2>
          <p className="gkc-invest-zeile">{I.zeile}</p>
          <Klapp auf={investAuf} setAuf={setInvestAuf} knopf={I.knopf} knopfZu={I.knopfZu} id="gkc-invest-einzeln">
            <dl className="gkc-invest-einzeln">
              {I.zeilen.map((z) => (
                <div key={z.wann}>
                  <dt>{z.wann}</dt>
                  <dd><span className="gkc-nb gkc-invest-betrag">{z.betrag}</span> · <Teile text={z.text} /></dd>
                </div>
              ))}
            </dl>
            <p className="gkc-invest-summe">{I.summe}</p>
            <p className="gkc-invest-fein">{I.fein}</p>
          </Klapp>
        </div>
      </div>
    </section>
  );

  // Laufzeit, Name und Fast-Track — dieselben Felder im Auftrag (normal und Stufe 2) und in Stufe 1 „Zur Prüfung einreichen“.
  const laufzeitFeld = (
    <div className="gaf-annahme-feld gkc-wahl">
      <h3 className="gaf-h3">{A.laufzeit}</h3>
      <p className="gkc-wahl-zeile">
        <b>{jahreIm} {S.rechner.jahre}</b><span className="gkc-wahl-trenner" aria-hidden="true">·</span>
        <span className="gkc-wahl-rate">{einsetzen(A.rateZeile, { rate: kapitalCEurCent(plan.monatsrateCents) })}</span>
        <button type="button" className="gkc-link" onClick={() => springen("gkc-rechner", false)}>{A.laufzeitAendern}</button>
      </p>
    </div>
  );
  const namenFeld = (
    <div className={`gaf-annahme-feld gab-annahme-namen${zeig("gkc-annahme-namen") ? " fehlt" : ""}`} id="gkc-annahme-namen"
      onFocus={(e) => { if ((e.target as HTMLElement).tagName === "INPUT") setNameHier(true); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setNameHier(false); }}>
      <h3 className="gaf-h3">{A.name}</h3>
      {nameZeigen ? (
        <NamensFelder t={T} wahl={wahl} setWahl={nameNeu} hinweise={hinweise} idPraefix="gkc-annahme" nurWunsch onVerlassen={verlassen} />
      ) : (
        <>
          <p className="gkc-wahl-zeile gkc-name-zeile">
            <b className="gkc-name-wert">{BS ? BS.karte.name : llcVollname(wahl.wunsch)}</b>
            {!BS && <button type="button" className="gkc-link" onClick={() => springen("gkc-name")}>{A.nameAendern}</button>}
          </p>
          {(wahl.alternative1 || wahl.alternative2) && <p className="gkc-name-ausweich">{[wahl.alternative1, wahl.alternative2].map(llcVollname).filter(Boolean).join(" · ")}</p>}
        </>
      )}
    </div>
  );
  // E-474: Fast-Track ja/nein — zwei Karten wie der Laufzeit-Rechner, die Summe folgt der Wahl.
  // E-550 „Kosten leise“: statt der Karten EIN ruhiges Kästchen an derselben Stelle (Optik wie „sofort beginnen“) — es beginnt NICHT
  // angehakt; nicht angehakt heißt ohne Fast-Track (kein Pflichtfeld), angehakt heißt mit. Eine feine Zeile darunter, sonst nichts.
  const ftFeld = !F ? null : KAE ? (
    <div className="gaf-annahme-feld gaf-haken gkc-ft-kaestchen" id="gkc-ft" role="group" aria-label={F.titel}>
      <label className={`gaf-haken-zeile${ft === true ? " an" : ""}`}>
        <input type="checkbox" checked={ft === true} onChange={(e) => setFt(e.target.checked)} aria-labelledby="gkc-ft-text" aria-describedby="gkc-ft-unter" data-fiaon="kapital-c-ft-kaestchen" />
        <span className="gaf-haken-kasten" aria-hidden="true"><Zeichen art="haken" groesse={14} /></span>
        <span className="gkc-ft-kaestchen-text"><span id="gkc-ft-text"><OhneTrennung text={KAE.text} /></span><small className="gkc-haken-unter gkc-ft-kaestchen-unter" id="gkc-ft-unter"><OhneTrennung text={KAE.unter} /></small></span>
      </label>
    </div>
  ) : (
    <div className={`gaf-annahme-feld gkc-ft-feld${zeig("gkc-ft") ? " fehlt" : ""}`} id="gkc-ft">
      <h3 className="gaf-h3">{F.titel}</h3>
      <p className="gkc-ft-sub">{F.sub}</p>
      <div className="gkc-ft" role="radiogroup" aria-label={F.titel}>
        {F.karten.map((c) => {
          const an = ft !== null && ft === (c.schluessel === "mit");
          return (
            <button key={c.schluessel} type="button" role="radio" aria-checked={an} className={`gkc-ft-karte${an ? " an" : ""}`} data-fiaon={`kapital-c-ft-${c.schluessel}`}
              onClick={() => setFt(c.schluessel === "mit")}
              onKeyDown={(e) => { if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) { e.preventDefault(); setFt(c.schluessel !== "mit"); } }}>
              <span className="gkc-ft-kopf"><span className="gkc-ft-titel"><OhneTrennung text={c.titel} /></span><span className="gkc-ft-punkt" aria-hidden="true" /></span>
              <span className="gkc-ft-betrag">{c.betrag}</span>
              <span className="gkc-ft-zeile">{c.zeile}</span>
              <span className="gkc-ft-punkte">{c.punkte.map((x) => <span key={x}><Teile text={x} /></span>)}</span>
            </button>
          );
        })}
      </div>
      <p className="gkc-ft-summe" aria-live="polite">{F.summeLabel}: <b className="gkc-nb">{ft === null ? `${F.karten[0].betrag} / ${F.karten[1].betrag}` : ft ? F.karten[1].betrag : F.karten[0].betrag}</b></p>
      <p className="gaf-fein"><OhneTrennung text={F.garantie} /></p>
    </div>
  );
  // E-550 Stufe 1: „Ihre Auswahl“ live — dieselbe reine Rechnung wie Server, Eingangsmail und Chefbüro (kapitalCAnfrageAuswahl).
  const auswahl = PA && stufe1 ? kapitalCAnfrageAuswahl(PA.basis, { usd: rahmenIm, laufzeitJahre: jahreIm, llc: BS ? null : wahl, fastTrack: F ? ft : null }) : null;

  return (
    <div className={`gaf gab gak gkp gkc${auftakt === "offen" ? " gaf-wartet" : ""}`} data-fiaon="angebot-kapital-c">
      {auftakt !== "vorbei" && (
        <Glueckwunsch ton="morgen" auge={S.auftakt.auge} gruss={S.auftakt.gruss} zeile={S.auftakt.zeile} weiter={S.auftakt.weiter} onWeg={auftaktGeht} onEnde={auftaktEnde} />
      )}

      <header className="gaf-leiste-oben">
        <div className="gaf-rahmen gaf-leiste-oben-innen">
          <MarkeGlobal hoehe={17} className="gaf-marke" />
          <span className="gaf-leiste-ref"><span className="gkc-leiste-nr"><span className="gkc-nb">{WORTE.angebot} {sicht.ref}</span> · </span><span className="gkc-nb">{WORTE.gueltig} {tagDe(sicht.gueltigBis)}</span></span>
        </div>
      </header>

      {sicht.vorschauLeitung && (
        <div className="gaf-rahmen"><p className="gaf-vorschau" role="note"><b>{WORTE.vorschau}</b> {PA ? WORTE_ANFRAGE.vorschauSatz : mitPruefung ? WORTE_PRUEF.vorschauSatz : WORTE.vorschauSatz}{sicht.fehlt && sicht.fehlt.length > 0 && <> {PA ? WORTE_ANFRAGE.fehlt : mitPruefung ? WORTE_PRUEF.fehlt : WORTE.fehlt} {sicht.fehlt.join(" · ")}.</>}</p></div>
      )}

      {/* E-550: der Stand der Prüfung gleich oben — eingereicht (Ihre Angaben sind bei uns) bzw. freigegeben (bitte unterschreiben). */}
      {eingereicht && PA?.eingang && (
        <KopfBand art="eingereicht" text={PA.eingang.titel} knopf={PA.eingang.schritteTitel} onKnopf={() => springen("gkc-eingang", false)} />
      )}
      {stufe2 && PA?.kopfHinweis && (
        <KopfBand art="freigegeben" text={PA.kopfHinweis} knopf={PA.kopfKnopf ?? A.titel} onKnopf={() => springen("annahme", false, false)} />
      )}

      {/* 1 — Ihre Finanzierung, mit der Monatsrate der gewählten Laufzeit */}
      <section className="gab-hero gkp-hero gkc-hero" aria-label={H.siegel}>
        <div className="gkp-licht" aria-hidden="true"><span /><span /></div>
        <div className="gaf-rahmen gab-hero-raster">
          <div className="gab-hero-text">
            <p className="gaf-auge">{H.auge}</p>
            <h1 className="gaf-h1">{H.titel}</h1>
            <p className="gab-lead">{H.lead}</p>
            <div className="gkp-hero-knoepfe">
              <button type="button" className="gkp-knopf" onClick={() => springen(eingereicht ? "gkc-eingang" : "gkc-rechner", false)}>{H.knopf}<Zeichen art="pfeil" groesse={16} /></button>
              <button type="button" className="gkp-knopf-leise" onClick={() => springen("vertrag", false)}>{H.knopfLeise}</button>
            </div>
          </div>
          <div className="gkp-plan gkc-plan" aria-label={H.siegel}>
            <div className="gkp-plan-ring" aria-hidden="true" />
            <p className="gkp-plan-auge">{H.siegel}</p>
            <p className="gkp-plan-betrag"><Zaehler text={H.betrag} /></p>
            <p className="gkp-plan-usd">{H.umrechnung}</p>
            <p className="gkp-plan-kurs gkc-pz-umbruch"><Punktzeile text={H.kurs} /></p>
            <div className="gkp-plan-linie" aria-hidden="true" />
            <ul className={`gkc-eck${H.eckdaten.length === 4 ? " gkc-eck-vier" : ""}`}>
              {H.eckdaten.map((x) => <li key={x.titel}><b>{x.wert}</b><span>{x.titel}</span></li>)}
            </ul>
            <button type="button" className="gkc-hero-rate" onClick={() => springen("gkc-rechner", false)}>
              <span className="gkc-hero-rate-auge gkc-pz-umbruch"><Punktzeile text={einsetzen(H.rateAuge, { monat: String(plan.ersteRateMonat) })} leise /></span>
              <span className="gkc-hero-rate-zeile">
                <b className="gkc-hero-rate-wert">{kapitalCEurCent(plan.monatsrateCents)}</b>
                <span className="gkc-hero-rate-bei">{einsetzen(H.rateBei, { jahre: String(jahreIm) })}</span>
                <span className="gkc-hero-rate-knopf">{H.rateKnopf}<Zeichen art="pfeil" groesse={14} /></span>
              </span>
            </button>
            <p className="gkp-plan-garantie"><Zeichen art="haken" groesse={13} /><span>{H.garantie}</span></p>
          </div>
        </div>
      </section>

      <main className="gaf-inhalt">
        {/* E-506 — Ihre bestehende Gesellschaft: alles, was wir geprüft haben (statt „Name wählen“) */}
        {BS && (
          <section className="gaf-abschnitt gkc-abschnitt-bestand" id="gkc-name" aria-label={BS.auge}>
            <div className="gaf-rahmen"><BestandGesellschaft b={BS} /></div>
          </section>
        )}

        {/* 2 — Laufzeit, Rate und Konditionen */}
        <section className="gaf-abschnitt gkc-abschnitt-rechner" id="gkc-rechner" aria-label={S.rechner.auge}>
          <div className="gaf-rahmen">
            {RA && sicht.seite.rahmen && rahmenIm != null && (
              <Auf><RahmenRegler sicht={sicht} usd={rahmenIm} setUsd={setRahmenUsd} gesperrt={!!PA?.rahmenHinweis} nurVorschau={!!sicht.vorschauLeitung} onNeu={setSichtNeu} onOffen={setRahmenOffen}
                ohneHeute={KL} hinweis={PA?.rahmenHinweis ?? null} /></Auf>
            )}
            <Auf><Rechner sicht={sicht} jahre={jahreIm} setJahre={setJahre} plan={plan} hinweis={PA?.rechnerHinweis ?? null} /></Auf>
            <div className="gkc-fein-block">{S.konditionen.fein.map((x) => <p key={x} className="gaf-fein">{x}</p>)}</div>
          </div>
        </section>

        {/* 3 — Ihre Gesellschaft (nur bei einer Neugründung: Name wählen) */}
        {!BS && <section className="gaf-abschnitt" id="gkc-name" aria-label={T.titel}>
          <div className="gaf-rahmen gkp-name-raster">
            <div>
              <Kopf titel={T.titel} sub={eingereicht && PA?.nameHinweis ? PA.nameHinweis : sicht.llcVorschlag && T.subVorschlag ? T.subVorschlag : T.sub} />
              <NamensFelder t={T} wahl={wahl} setWahl={nameNeu} hinweise={hinweise} idPraefix="gkc-oben" onVerlassen={verlassen} nurLesen={eingereicht} />
              {!eingereicht && <p className="gab-hinweis">{T.hinweis}</p>}
            </div>
            <Auf><Urkunde t={T} name={wahl.wunsch} staat={staat} /></Auf>
          </div>
        </section>}

        {/* 4 — Ihr Paket */}
        <section className="gaf-abschnitt" id="paket" aria-label={S.paket.auge}>
          <div className="gaf-rahmen">
            <Kopf auge={S.paket.auge} titel={S.paket.titel} sub={S.paket.sub} />
            <div className="gkc-paket">
              {S.paket.gruppen.map((g) => (
                <div key={g.titel} className="gkc-paket-gruppe">
                  <p className="gkc-paket-titel">{g.titel}</p>
                  <ul className="gkc-kacheln">
                    {g.kacheln.map((x) => <PaketKachel key={x.schluessel} k={x} offen={kachelAuf === x.schluessel} mehr={S.paket.mehr} weniger={S.paket.weniger}
                      onKlick={() => setKachelAuf((a) => (a === x.schluessel ? null : x.schluessel))} />)}
                  </ul>
                </div>
              ))}
            </div>
            <p className="gaf-fein gkc-paket-fein">{S.paket.fein}</p>
          </div>
        </section>

        {/* 5 — Ihr Weg */}
        <section className="gaf-abschnitt gaf-abschnitt-weg" id="weg" aria-label={S.weg.auge}>
          <div className="gaf-rahmen">
            <Kopf auge={S.weg.auge} titel={S.weg.titel} sub={S.weg.sub} />
            <PhasenZeitstrahl liste={S.weg.liste} />
          </div>
        </section>

        {/* 6 — Ihre Investition (E-550 „Kosten leise“: weiter unten, direkt vor „Ihr Vertrag“) */}
        {!KL && investition}

        {/* 7 — Ihre Unterlagen liegen vor */}
        {S.unterlagen.liste.length > 0 && (
          <section className="gaf-abschnitt" id="unterlagen" aria-label={S.unterlagen.titel}>
            <div className="gaf-rahmen gaf-rahmen-schmal">
              <Kopf auge={S.unterlagen.auge} titel={S.unterlagen.titel} sub={S.unterlagen.sub} />
              <ul className="gkc-unterlagen">
                {S.unterlagen.liste.map((u, i) => (
                  <Auf als="li" key={u.titel} verz={i * 70} className="gkc-unterlage">
                    <span className="gkc-unterlage-titel">{u.titel}</span>
                    <span className="gkc-unterlage-stand"><Zeichen art="haken" groesse={14} />{u.stand}</span>
                  </Auf>
                ))}
              </ul>
              <p className="gaf-fein">{S.unterlagen.fein}</p>
            </div>
          </section>
        )}

        {/* 8 — Fragen */}
        <section className="gaf-abschnitt" id="fragen" aria-label={S.fragen.titel}>
          <div className="gaf-rahmen gaf-rahmen-schmal">
            <Kopf titel={S.fragen.titel} sub={S.fragen.sub} />
            <FragenAntworten liste={S.fragen.liste} sichtbar={S.fragen.sichtbar} />
          </div>
        </section>

        {/* 9 — Ansprechpartner */}
        <section className="gaf-abschnitt" id="ansprechpartner" aria-label={S.ansprechpartner.titel}>
          <div className="gaf-rahmen">
            <Kopf titel={S.ansprechpartner.titel} sub={S.ansprechpartner.sub} />
            <ul className="gab-personen gkc-personen">
              {sicht.ansprechpartner.map((p, i) => (
                <Auf als="li" key={p.kuerzel} verz={i * 90} className="gab-person">
                  <span className="gab-person-bild">
                    {ohneBild[p.kuerzel]
                      ? <span className="gaf-person-mono" aria-hidden="true">{p.name.split(/\s+/).map((x) => x[0]).join("").slice(0, 2)}</span>
                      : <img src={p.portrait} alt={p.alt || p.name} width={160} height={160} loading="lazy" decoding="async" onError={() => setOhneBild((o) => ({ ...o, [p.kuerzel]: true }))} />}
                  </span>
                  <span className="gab-person-text">
                    <b>{p.name}</b>
                    {(() => {
                      // Am Handy steht der letzte Teil („Director“) bewusst in einer eigenen Zeile — kein Punkt am Zeilenende.
                      const teile = p.rolle.split(" · ");
                      return (
                        <span className="gkc-rolle">
                          <span className="gkc-nb">{teile.slice(0, -1).join(" · ")}</span>
                          {teile.length > 1 && <><span className="gkc-rolle-trenner"> · </span><span className="gkc-rolle-letzt gkc-nb">{teile[teile.length - 1]}</span></>}
                        </span>
                      );
                    })()}
                    {p.kiHinweis && !ohneBild[p.kuerzel] && <small className="gkc-ki-hinweis">{p.kiHinweis}</small>}
                    <a href={`mailto:${p.email}?subject=${betreff}`}><Zeichen art="mail" groesse={16} /><span>{p.email}</span></a>
                    <a href={`tel:${p.telefon.replace(/\s/g, "")}`}><Zeichen art="telefon" groesse={16} /><span>{p.telefon}</span></a>
                  </span>
                </Auf>
              ))}
            </ul>
            {/* Ihr Team — wie Fassung A/B (Raster, Foto oder Initialen, Glasblau über .gkp); leeres Team = kein Abschnitt */}
            {team.length > 0 && (
              <div className="gaf-team gkp-team gkc-team" data-fiaon="kapital-team">
                <Kopf titel={S.ansprechpartner.teamTitel} sub={S.ansprechpartner.teamSub} />
                <ul className="gaf-team-raster">
                  {team.map((t, i) => (
                    <Auf als="li" key={`${i}-${t.name}`} verz={(i % 4) * 70} className="gaf-team-person">
                      <span className="gaf-team-bild">
                        {t.foto && !ohneBild[`team:${i}`]
                          ? <img src={t.foto} alt={t.name} width={240} height={240} loading="lazy" decoding="async" onError={() => setOhneBild((o) => ({ ...o, [`team:${i}`]: true }))} />
                          : <span className="gaf-team-mono" aria-hidden="true">{t.initialen}</span>}
                      </span>
                      <span className="gaf-team-name">{t.name}</span>
                      {/* Wie bei den Ansprechpartnern: kein Punkt am Zeilenende — jeder Teil der Rolle („A · B“) steht in seiner Zeile. */}
                      <span className="gaf-team-rolle">{t.rolle.split(" · ").map((teil, j) => <span key={j} className="gkc-team-rolle-teil">{teil}</span>)}</span>
                    </Auf>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* E-550 „Kosten leise“: 6 — Ihre Investition hier, direkt vor dem Vertrag (leise und vollständig) */}
        {KL && investition}

        {/* 10 — Vertrag, Widerruf, Informationen */}
        <section className="gaf-abschnitt" id="vertrag" aria-label={S.vertrag.titel}>
          <div className="gaf-rahmen">
            <Kopf titel={S.vertrag.titel} sub={S.vertrag.sub} />
            <VertragsLeser v={S.vertrag} html={sicht.html} annehmen={{ knopf: A.leserKnopf, satz: A.leserSatz, onAnnehmen: () => springen(sprungZiel()) }}
              pdfs={[{ titel: WORTE.vertragPdf, href: sicht.vertragPdf }]} oeffner={leserOeffnen} />
            <div className="gkc-recht">
              <div className="gkc-recht-block" id="widerruf">
                <h3 className="gaf-h3">{S.widerruf.titel}</h3>
                <p>{S.widerruf.text}</p>
                {!S.widerruf.aus && <Klapp auf={widerrufAuf} setAuf={setWiderrufAuf} knopf={S.widerruf.knopf} knopfZu={WORTE.widerrufZu} id="gkc-widerruf-text">
                  <div className="gkc-belehrung">
                    {widerruf.abschnitte.map((a) => <div key={a.h}><h4>{a.h}</h4>{a.absaetze.map((x) => <p key={x.slice(0, 40)}>{x}</p>)}</div>)}
                    <h4>{widerruf.formular.titel}</h4>
                    <p>{widerruf.formular.hinweis}</p>
                    <p>{widerruf.formular.an}</p>
                    <ul>{widerruf.formular.zeilen.map((z) => <li key={z}>{z}</li>)}</ul>
                    <p className="gaf-fein">{widerruf.formular.fuss}</p>
                  </div>
                </Klapp>}
              </div>
              <div className="gkc-recht-block" id="informationen">
                <h3 className="gaf-h3">{S.informationen.titel}</h3>
                <p>{S.informationen.sub}</p>
                <Klapp auf={infoAuf} setAuf={setInfoAuf} knopf={WORTE.infoKnopf} knopfZu={WORTE.infoZu} id="gkc-info-text">
                  <dl className="gkc-info">{S.informationen.zeilen.map((z) => <div key={z.titel}><dt>{z.titel}</dt><dd>{z.text}</dd></div>)}</dl>
                </Klapp>
              </div>
            </div>
          </div>
        </section>

        {/* 10b — E-474: Ihre Angaben für den Vertrag (vor der Unterschrift, nur mit datenVomKunden). E-550: In Stufe 1 und nach dem
            Einreichen stehen die Angaben im Bereich „Zur Prüfung einreichen“ bzw. in der Eingangsansicht (unten); nach der Freigabe fest. */}
        {AG && !stufe1 && !eingereicht && (
          <section className="gaf-abschnitt gkc-abschnitt-angaben" id="gkc-angaben" aria-label={AG.texte.titel}>
            <div className="gaf-rahmen gaf-rahmen-schmal">
              <Kopf auge={AG.texte.auge} titel={AG.texte.titel} sub={AG.texte.sub} />
              <Angaben a={AG} gesperrt={!!sicht.vorschauLeitung || !!AG.gesperrt} onNeu={setSichtNeu} start={personStart} onTippen={setPerson} />
            </div>
          </section>
        )}

        {/* 11 — E-550 Stufe 1: Zur Prüfung einreichen. KEINE Bestellung: kein Unterschriftsfeld, kein „sofort beginnen“, kein Knopf
            „zahlungspflichtig“ — Angaben, Laufzeit, Name, Fast-Track, „Ihre Auswahl“, ein ruhiger Satz und der Knopf der Stufe 1. */}
        {stufe1 && PA && PT && (
          <section className="gaf-abschnitt gaf-abschnitt-annahme gkc-abschnitt-pruefung" id="annahme" aria-label={PT.titel}>
            <div className="gaf-rahmen gaf-rahmen-schmal">
              <Kopf titel={PT.titel} sub={PT.sub} auge={PT.auge} />
              {AG && (
                <div className={`gkc-pruef-angaben${zeig("gkc-angaben") ? " fehlt" : ""}`} id="gkc-angaben">
                  <h3 className="gaf-h3 gkc-pruef-h3">{AG.texte.titel}</h3>
                  <Angaben a={AG} gesperrt={!!sicht.vorschauLeitung} onNeu={setSichtNeu} />
                </div>
              )}
              <div className="gaf-annahme gkc-pruefung" data-fiaon="kapital-c-pruefung">
                {laufzeitFeld}
                {namenFeld}
                {ftFeld}
                {auswahl && (
                  <div className="gaf-uebersicht gkc-auswahl" id="gkc-auswahl" data-fiaon="kapital-c-auswahl">
                    <h3 className="gaf-h3">{PT.auswahlTitel}</h3>
                    <dl>{auswahl.zeilen.map((z) => <div key={z.label}><dt>{z.label}</dt><dd>{z.wert}</dd></div>)}</dl>
                  </div>
                )}
                <input className="gaf-falle" tabIndex={-1} autoComplete="off" aria-hidden="true" value={falle} onChange={(e) => setFalle(e.target.value)} name="firma_webseite" />
                {fehler && (
                  <div className="gaf-fehler" role="alert" tabIndex={-1} ref={fehlerKasten}>
                    <p>{fehler}</p>
                    {geaendert && <button type="button" className="gaf-knopf-leise" onClick={onNeuLaden}>{WORTE.neuLaden}</button>}
                  </div>
                )}
                <div className="gaf-knopf-block gkc-pruef-knopf-block" id="gkc-einreichen">
                  <p className="gkc-pruef-satz" id="gkc-pruef-satz">{PT.satz}</p>
                  {PA.einreichenBereit && !sicht.vorschauLeitung ? (
                    <>
                      <button type="button" className={`gaf-knopf-annehmen gkc-knopf-pruefung${sendet ? " sendet" : ""}`} onClick={einreichen} aria-busy={sendet || undefined} aria-disabled={sendet || undefined}
                        aria-describedby="gkc-pruef-satz" data-fiaon="kapital-c-einreichen">
                        <span>{sendet ? PT.knopfSendet : KAPITAL_C_ANFRAGE_KNOPF}</span>{!sendet && <Zeichen art="pfeil" groesse={18} />}
                      </button>
                      {zeigeFehlt && fehltPruefung.length > 0 && (
                        <div className="gaf-fehlt" role="alert">
                          <b>{WORTE.fehltTitel}</b>
                          <ul>{fehltPruefung.map((f) => <li key={f.id}><a href={`#${f.id}`} onClick={(e) => { e.preventDefault(); springen(f.id); }}>{f.text}</a></li>)}</ul>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <button type="button" className="gaf-knopf-annehmen gkc-knopf-pruefung" disabled aria-describedby="gkc-gesperrt">{KAPITAL_C_ANFRAGE_KNOPF}</button>
                      <p className="gaf-gesperrt" id="gkc-gesperrt">{PA.einreichenGesperrt || PT.gesperrt}</p>
                      {AG?.fehlen && !sicht.vorschauLeitung && <button type="button" className="gkc-link gkc-link-links" onClick={() => springen("gkc-angaben", false)}>{AG.texte.titel}</button>}
                    </>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 11 — E-550 eingereicht: die Eingangsansicht. Die übrige Seite bleibt lesbar; Angaben, Rahmen und Namen sind gesperrt. */}
        {eingereicht && PA?.eingang && (
          <section className="gaf-abschnitt gaf-abschnitt-annahme gkc-abschnitt-eingang" id="annahme" aria-label={PA.eingang.titel}>
            <div className="gaf-rahmen gaf-rahmen-schmal">
              <div className="gaf-kopf gkc-eingang-kopf" id="gkc-eingang" tabIndex={-1}>
                <h2 className="gaf-h2 gkc-fertig-titel"><Saetze text={PA.eingang.titel} /></h2>
                <p className="gaf-sub">{PA.eingang.text}</p>
              </div>
              <div className="gkc-fertig-karte" data-fiaon="kapital-c-anfrage-eingang">
                <dl className="gkc-fertig-daten">{PA.eingang.daten.map((x) => <div key={x.label}><dt>{x.label}</dt><dd>{x.wert}</dd></div>)}</dl>
                <div className="gkc-fertig-weiter">
                  <h3 className="gaf-auge">{PA.eingang.schritteTitel}</h3>
                  <ol className="gkc-fertig-schritte">{PA.eingang.schritte.map((x) => <li key={x.titel}><b>{x.titel}</b>{x.text}</li>)}</ol>
                  <p className="gkc-fertig-fuss">{PA.eingang.hinweis}</p>
                </div>
              </div>
              {AG && (
                <div className="gkc-pruef-angaben gkc-eingang-angaben" id="gkc-angaben">
                  <h3 className="gaf-h3 gkc-pruef-h3">{AG.texte.titel}</h3>
                  <Angaben a={AG} gesperrt onNeu={setSichtNeu} />
                </div>
              )}
            </div>
          </section>
        )}

        {/* 11 — Auftrag erteilen (normal; E-550 Stufe 2 nach unserer Freigabe genauso: vorbelegt, Rahmen fest, Knopf „zahlungspflichtig“) */}
        {!stufe1 && !eingereicht && (
          <section className="gaf-abschnitt gaf-abschnitt-annahme" id="annahme" aria-label={A.titel}>
            <div className="gaf-rahmen gaf-rahmen-schmal">
              <Kopf titel={A.titel} sub={A.sub} auge={A.auge} />
              <div className="gaf-annahme" data-fiaon="kapital-c-annahme">
                {laufzeitFeld}

                {namenFeld}

                {ftFeld}

                <div className="gaf-uebersicht">
                  <h3 className="gaf-h3">{sicht.uebersicht.titel}</h3>
                  <dl>{uebersicht.map((z) => <div key={z.label}><dt>{z.label}</dt><dd>{z.wert}</dd></div>)}</dl>
                </div>

                {!S.widerruf.aus && <div className={`gaf-annahme-feld gaf-haken gkc-haken${zeig("gkc-sofort") ? " fehlt" : ""}`} role="group">
                  <label className={`gaf-haken-zeile${sofort ? " an" : ""}`} id="gkc-sofort">
                    <input type="checkbox" checked={sofort} onChange={(e) => setSofort(e.target.checked)} required aria-invalid={(zeig("gkc-sofort") && !sofort) || undefined} aria-describedby="gkc-sofort-unter" />
                    <span className="gaf-haken-kasten" aria-hidden="true"><Zeichen art="haken" groesse={14} /></span>
                    <span><OhneTrennung text={A.sofort} /><small className="gkc-haken-unter" id="gkc-sofort-unter"><OhneTrennung text={A.sofortUnter} /></small></span>
                  </label>
                </div>}

                {/* Kein Haken „gelesen“ (Runde 2): Die Unterschrift bestätigt den Satz direkt darunter — die drei Wörter führen zum Text. */}
                <UnterschriftFeld key={`sig-${rahmenAmAngebot ?? "fest"}`} t={A.unterschrift} fehlt={zeig("gaf-unterschrift")} gesperrt={gesperrt} onAenderung={setSig}
                  zusatz={<p className="gkc-unterschrift-satz" id="gkc-gelesen">{A.gelesenVorsatz} „<GelesenSatz satz={A.gelesen} links={A.gelesenLinks} ziele={zumText} />“</p>} />

                <input className="gaf-falle" tabIndex={-1} autoComplete="off" aria-hidden="true" value={falle} onChange={(e) => setFalle(e.target.value)} name="firma_webseite" />
                {fehler && (
                  <div className="gaf-fehler" role="alert" tabIndex={-1} ref={fehlerKasten}>
                    <p>{fehler}</p>
                    {geaendert && <button type="button" className="gaf-knopf-leise" onClick={onNeuLaden}>{WORTE.neuLaden}</button>}
                  </div>
                )}
                {!gesperrt ? (
                  <div className="gaf-knopf-block">
                    <button type="button" className={`gaf-knopf-annehmen${sendet ? " sendet" : ""}`} onClick={absenden} aria-busy={sendet || undefined} aria-disabled={sendet || undefined} data-fiaon="kapital-c-annehmen">
                      <span>{sendet ? A.knopfSendet : A.knopf}</span>{!sendet && <Zeichen art="pfeil" groesse={18} />}
                    </button>
                    {zeigeFehlt && fehlt.length > 0 && (
                      <div className="gaf-fehlt" role="alert">
                        <b>{WORTE.fehltTitel}</b>
                        <ul>{fehlt.map((f) => <li key={f.id}><a href={`#${f.id}`} onClick={(e) => { e.preventDefault(); springen(f.id); }}>{f.text}</a></li>)}</ul>
                      </div>
                    )}
                    <p className="gaf-unterknopf">{F && ft === false && A.unterKnopfOhne ? A.unterKnopfOhne : A.unterKnopf}</p>
                  </div>
                ) : (
                  <div className="gaf-knopf-block">
                    <button type="button" className="gaf-knopf-annehmen" disabled aria-describedby="gkc-gesperrt">{A.knopf}</button>
                    <p className="gaf-gesperrt" id="gkc-gesperrt">{sicht.vorschauLeitung ? (mitPruefung ? WORTE_PRUEF.vorschauKnopf : WORTE.vorschauKnopf) : imTeam && sicht.annahmeBereit ? PRUEF_TEAM_UNTERSCHRIFT : (sicht.gesperrtGrund || A.gesperrt)}</p>
                    {AG?.fehlen && !sicht.vorschauLeitung && <button type="button" className="gkc-link gkc-link-links" onClick={() => springen("gkc-angaben", false)}>{AG.texte.titel}</button>}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="gaf-fuss">
        <div className="gaf-rahmen">
          <MarkeGlobal hoehe={16} className="gaf-marke" />
          <ul className="gaf-pflicht">{S.pflicht.map((x) => <li key={x}>{x}</li>)}</ul>
          {S.bildnachweis && <p className="gaf-aufruf-hinweis">{S.bildnachweis}</p>}
          {SD && <p className="gaf-aufruf-hinweis">{PRUEF_SPEICHER_HINWEIS}</p>}
          <p className="gaf-aufruf-hinweis">{ANGEBOT_AUFRUF_HINWEIS}</p>
          <p className="gaf-fuss-links"><a href="/impressum">{WORTE.impressum}</a> · <a href="/datenschutz">{WORTE.datenschutz}</a></p>
          <p className="gaf-fuss-ref">{WORTE.angebot} {sicht.ref}</p>
        </div>
      </footer>
      {SD && (wiederDa || imTeam) && (sicht.vorschauLeitung || imTeam || willkommen) ? <p className="gkc-merker" role="status" data-fiaon="pruef-willkommen">{sicht.vorschauLeitung ? PRUEF_LEITUNG_HINWEIS : imTeam ? PRUEF_TEAM_HINWEIS : PRUEF_WILLKOMMEN}</p>
        : gespeichert !== "ruhig" && auftakt === "vorbei" && <p className={`gkc-merker klein ${gespeichert}`} data-fiaon="pruef-gespeichert" data-stand={gespeichert}>{gespeichert === "offen" ? "Speichert, sobald Sie wieder Netz haben" : <><Zeichen art="haken" groesse={12} />Automatisch gespeichert</>}</p>}
    </div>
  );
}


// ═══════════════════════════════════════════════════════════════════════════
// NACH DER ANNAHME — die ruhige Fertig-Ansicht der Fassung C (Runde 2, Gestaltung + Kundensicht)
// Vorher sprang dieselbe Adresse in die Website (Menü „Leistungen / Preise …“, Navy-Knopf „Beauftragen“, drei Ansprechpartner).
// Jetzt: derselbe Rahmen wie die Angebotsseite (Glasblau, Wortmarke, kein Website-Menü), „Zur Zahlungsseite“ im Blau-Verlauf,
// der Verwendungszweck offen, Dateien mit klaren Namen und nur der Ansprechpartner aus dem Angebot (mit KI-Hinweis am Porträt).
// Texte vom Server (kapitalCAngenommenAntwort → privat), hier nur Bedienbeschriftungen.
// ═══════════════════════════════════════════════════════════════════════════
export interface KapitalCFertigDaten {
  ref: string; zahlungsseite: string | null; meinAuftrag: string | null; vertragUrl: string | null; rechnungUrl: string | null;
  fertigTitel: string; fertigText: string; teil1Bezahlt?: boolean; fertigZahlung?: string; fertigFuss?: string;
  llc?: { wunsch: string } | null;
  privat: {
    auge: string; zweck: string | null; knopf: string; meinAuftragKnopf: string; dateien: { vertrag: string; rechnung: string };
    ansprechTitel: string; ansprechpartner: KapitalCKundenSicht["ansprechpartner"]; marke: string;
    /** E-474: datenVomKunden — der Reisepass direkt nach der Annahme (über die Angebotsseite in die Akte); sonst null. */
    reisepass?: { texte: typeof KAPITAL_C_REISEPASS; hochladen: string; da: boolean } | null;
    /**
     * E-540: Auftrag mit Prüfvorbehalt eingereicht (kapitalCEingereichtAntwort) — Daten, „So geht es weiter“, Hinweis. Ohne Schlüssel
     * ist es die Fertig-Ansicht nach der Annahme wie bisher.
     */
    eingang?: KapitalCEingangSicht | null;
  };
}
/** E-474: Reisepass hochladen — eine Datei je Klick (PDF/JPG/PNG, 15 MB), danach „angekommen“ und „weitere Seite“. */
function ReisepassHochladen({ r }: { r: NonNullable<KapitalCFertigDaten["privat"]["reisepass"]> }) {
  const T = r.texte;
  const [da, setDa] = useState(r.da);
  const [sendet, setSendet] = useState(false);
  const [fehler, setFehler] = useState("");
  const feld = useRef<HTMLInputElement>(null);
  const senden = async (f: File | undefined) => {
    if (!f || sendet) return;
    setFehler("");
    if (f.size > 15 * 1024 * 1024) { setFehler(T.zuGross); return; }
    if (f.type && !["application/pdf", "image/jpeg", "image/png"].includes(f.type)) { setFehler(T.falscherTyp); return; }
    setSendet(true);
    try {
      const fd = new FormData(); fd.append("datei", f);
      const antwort = await fetch(r.hochladen, { method: "POST", credentials: "include", body: fd });
      const j = await antwort.json().catch(() => null);
      if (antwort.ok && j?.ok) setDa(true); else setFehler(j?.error || T.falscherTyp);
    } catch { setFehler("Die Verbindung war kurz weg — bitte versuchen Sie es noch einmal."); }
    finally { setSendet(false); if (feld.current) feld.current.value = ""; }
  };
  return (
    <div className={`gkc-pass${da ? " da" : ""}`} data-fiaon="kapital-c-reisepass">
      <p className="gaf-auge">{T.auge}</p>
      <h2 className="gkc-pass-titel">{T.titel}</h2>
      {da ? <p className="gkc-pass-da" role="status"><Zeichen art="haken" groesse={14} />{T.fertig}</p> : <p className="gkc-pass-text">{T.text}</p>}
      <input ref={feld} id="gkc-pass-datei" type="file" accept="application/pdf,image/jpeg,image/png" className="gaf-nur-leser" tabIndex={-1} aria-hidden="true"
        onChange={(e) => { void senden(e.target.files?.[0]); }} />
      <button type="button" className={da ? "gkp-knopf-leise gkc-fertig-leise" : "gkp-knopf"} onClick={() => feld.current?.click()} aria-busy={sendet || undefined} disabled={sendet}>
        {sendet ? T.sendet : da ? T.weitere : T.knopf}{!sendet && !da && <Zeichen art="pfeil" groesse={16} />}
      </button>
      <p className="gkc-pass-fein">{T.erlaubt}{da ? "" : ` ${T.spaeter}`}</p>
      {fehler && <div className="gaf-fehler" role="alert"><p>{fehler}</p></div>}
    </div>
  );
}
const FERTIG_WORTE = { angebot: "Angebot", gesellschaft: "Ihre Gesellschaft", dateien: "Ihre Unterlagen", impressum: "Impressum", datenschutz: "Datenschutzerklärung" };
export function KapitalCFertig({ f }: { f: KapitalCFertigDaten }) {
  useSeitenRahmen(WORTE.seitenTitel);
  const [ohneBild, setOhneBild] = useState<Record<string, boolean>>({});
  const P = f.privat;
  // E-540: eingereicht (Prüfvorbehalt) — dieselbe ruhige Ansicht, aber ohne Zahlung, Rechnung, „Mein Auftrag“ und Reisepass.
  const E = P.eingang ?? null;
  const betreff = encodeURIComponent(`${FERTIG_WORTE.angebot} ${f.ref}`);
  return (
    <div className="gaf gab gak gkp gkc gkc-fertig" data-fiaon="angebot-fertig" data-variante="privat" data-stand={E ? "eingereicht" : undefined}>
      <header className="gaf-leiste-oben">
        <div className="gaf-rahmen gaf-leiste-oben-innen">
          <MarkeGlobal hoehe={17} className="gaf-marke" />
          <span className="gaf-leiste-ref"><span className="gkc-nb">{FERTIG_WORTE.angebot} {f.ref}</span></span>
        </div>
      </header>
      <main className="gaf-inhalt">
        <section className="gaf-abschnitt gkc-fertig-abschnitt" aria-label={f.fertigTitel}>
          <div className="gaf-rahmen gaf-rahmen-schmal">
            <div className="gaf-kopf">
              <p className="gaf-auge">{P.auge}</p>
              <h1 className="gaf-h2 gkc-fertig-titel"><Saetze text={f.fertigTitel} /></h1>
              <p className="gaf-sub">{f.fertigText}</p>
            </div>
            {P.reisepass && <ReisepassHochladen r={P.reisepass} />}
            <div className="gkc-fertig-karte">
              <dl className="gkc-fertig-daten">
                <div><dt>{FERTIG_WORTE.angebot}</dt><dd>{f.ref}</dd></div>
                {f.llc?.wunsch && <div><dt>{FERTIG_WORTE.gesellschaft}</dt><dd>{f.llc.wunsch}</dd></div>}
                {E?.daten.map((x) => <div key={x.label}><dt>{x.label}</dt><dd>{x.wert}</dd></div>)}
              </dl>
              {!f.teil1Bezahlt && f.fertigZahlung && <p className="gkc-fertig-zahlung"><OhneTrennung text={f.fertigZahlung} /></p>}
              {!f.teil1Bezahlt && P.zweck && <p className="gkc-fertig-zweck">{P.zweck}</p>}
              {E && (
                <div className="gkc-fertig-weiter" data-fiaon="kapital-c-eingang">
                  <h2 className="gaf-auge">{E.schritteTitel}</h2>
                  <ol className="gkc-fertig-schritte">
                    {E.schritte.map((s) => <li key={s.titel}><b>{s.titel}</b>{s.text}</li>)}
                  </ol>
                  <p className="gkc-fertig-fuss">{E.hinweis}</p>
                </div>
              )}
              {(!E || f.zahlungsseite || f.meinAuftrag) && (
                <div className="gkc-fertig-knoepfe">
                  {f.zahlungsseite && !f.teil1Bezahlt && <a className="gkp-knopf" href={f.zahlungsseite}>{P.knopf}<Zeichen art="pfeil" groesse={16} /></a>}
                  {f.meinAuftrag && <a className="gkp-knopf-leise gkc-fertig-leise" href={f.meinAuftrag}>{P.meinAuftragKnopf}</a>}
                </div>
              )}
              {(f.vertragUrl || f.rechnungUrl) && (
                <div className="gkc-fertig-dateien">
                  <p className="gaf-auge">{FERTIG_WORTE.dateien}</p>
                  <ul className="gaf-dokumente">
                    {[{ titel: P.dateien.vertrag, href: f.vertragUrl }, { titel: P.dateien.rechnung, href: f.rechnungUrl }].filter((d) => d.href).map((d) => (
                      <li key={d.titel}>
                        <a href={d.href!} target="_blank" rel="noreferrer">
                          <span className="gaf-dok-zeichen"><Zeichen art="dokument" groesse={20} /></span>
                          <span className="gaf-dok-titel">{d.titel}</span>
                          <span className="gaf-dok-aktion"><Zeichen art="pfeil" groesse={14} /></span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {f.fertigFuss && <p className="gkc-fertig-fuss">{f.fertigFuss}</p>}
            </div>
          </div>
        </section>
        {P.ansprechpartner.length > 0 && (
          <section className="gaf-abschnitt" aria-label={P.ansprechTitel}>
            <div className="gaf-rahmen gaf-rahmen-schmal">
              <div className="gaf-kopf"><h2 className="gaf-h2">{P.ansprechTitel}</h2></div>
              <ul className="gab-personen gkc-personen">
                {P.ansprechpartner.map((p) => {
                  const teile = p.rolle.split(" · ");
                  return (
                    <li key={p.kuerzel} className="gab-person">
                      <span className="gab-person-bild">
                        {ohneBild[p.kuerzel]
                          ? <span className="gaf-person-mono" aria-hidden="true">{p.name.split(/\s+/).map((x) => x[0]).join("").slice(0, 2)}</span>
                          : <img src={p.portrait} alt={p.alt || p.name} width={160} height={160} decoding="async" onError={() => setOhneBild((o) => ({ ...o, [p.kuerzel]: true }))} />}
                      </span>
                      <span className="gab-person-text">
                        <b>{p.name}</b>
                        <span className="gkc-rolle">
                          <span className="gkc-nb">{teile.slice(0, -1).join(" · ")}</span>
                          {teile.length > 1 && <><span className="gkc-rolle-trenner"> · </span><span className="gkc-rolle-letzt gkc-nb">{teile[teile.length - 1]}</span></>}
                        </span>
                        {p.kiHinweis && !ohneBild[p.kuerzel] && <small className="gkc-ki-hinweis">{p.kiHinweis}</small>}
                        <a href={`mailto:${p.email}?subject=${betreff}`}><Zeichen art="mail" groesse={16} /><span>{p.email}</span></a>
                        <a href={`tel:${p.telefon.replace(/\s/g, "")}`}><Zeichen art="telefon" groesse={16} /><span>{p.telefon}</span></a>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        )}
      </main>
      <footer className="gaf-fuss">
        <div className="gaf-rahmen">
          <MarkeGlobal hoehe={16} className="gaf-marke" />
          <p className="gaf-aufruf-hinweis">{ANGEBOT_AUFRUF_HINWEIS}</p>
          <p className="gaf-fuss-links"><a href="/impressum">{FERTIG_WORTE.impressum}</a> · <a href="/datenschutz">{FERTIG_WORTE.datenschutz}</a></p>
          <p className="gaf-fuss-ref">{FERTIG_WORTE.angebot} {f.ref}</p>
        </div>
      </footer>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// E-550 (Justin 07.12.2026): NACH DER ABLEHNUNG EINER ANFRAGE — der Link zeigt eine ruhige Seite im Rahmen der Angebotsseite
// (Glasblau, Wortmarke, kein Website-Menü, kein „Erneut laden“): Titel und Satz vom Server (shared kapitalCAnfrageSchlussSicht,
// eine Quelle mit KAPITAL_C_ANFRAGE.meldung.abgelehnt). Kein Vertrag, keine Kosten; die Adresse für Fragen als Verweis.
// ═══════════════════════════════════════════════════════════════════════════
export interface KapitalCSchlussDaten { ref: string; auge: string; titel: string; text: string }
const SCHLUSS_MAIL = "support@fiaon.com";
export function KapitalCSchluss({ s }: { s: KapitalCSchlussDaten }) {
  useSeitenRahmen(WORTE.seitenTitel);
  const teile = String(s.text ?? "").split(SCHLUSS_MAIL);
  return (
    <div className="gaf gab gak gkp gkc gkc-fertig gkc-schluss" data-fiaon="angebot-schluss" data-stand="abgelehnt">
      <header className="gaf-leiste-oben">
        <div className="gaf-rahmen gaf-leiste-oben-innen">
          <MarkeGlobal hoehe={17} className="gaf-marke" />
          <span className="gaf-leiste-ref"><span className="gkc-nb">{FERTIG_WORTE.angebot} {s.ref}</span></span>
        </div>
      </header>
      <main className="gaf-inhalt">
        <section className="gaf-abschnitt gkc-fertig-abschnitt gkc-schluss-abschnitt" aria-label={s.titel}>
          <div className="gaf-rahmen gaf-rahmen-schmal">
            <div className="gkc-fertig-karte gkc-schluss-karte">
              <p className="gaf-auge">{s.auge}</p>
              <h1 className="gaf-h2 gkc-fertig-titel gkc-schluss-titel">{s.titel}</h1>
              <p className="gkc-schluss-text">{teile.map((t, i) => <Fragment key={i}>{i > 0 && <a href={`mailto:${SCHLUSS_MAIL}?subject=${encodeURIComponent(`${FERTIG_WORTE.angebot} ${s.ref}`)}`}>{SCHLUSS_MAIL}</a>}{t}</Fragment>)}</p>
            </div>
          </div>
        </section>
      </main>
      <footer className="gaf-fuss">
        <div className="gaf-rahmen">
          <MarkeGlobal hoehe={16} className="gaf-marke" />
          <p className="gaf-fuss-links"><a href="/impressum">{FERTIG_WORTE.impressum}</a> · <a href="/datenschutz">{FERTIG_WORTE.datenschutz}</a></p>
          <p className="gaf-fuss-ref">{FERTIG_WORTE.angebot} {s.ref}</p>
        </div>
      </footer>
    </div>
  );
}
