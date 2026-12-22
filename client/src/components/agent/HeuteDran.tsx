// ═══════════════════════════════════════════════════════════════════════════
// „HEUTE DRAN“ — der Block auf dem Schreibtisch (E-406 A, 19.10.2026)
//
// Eine Liste für heute: höchstens 25 Einträge, nach Wirkung sortiert, die
// Menge nach deiner Arbeitszeit. Ein Klick öffnet die Stelle, an der die
// Arbeit schon liegt (Akte, Inkasso, Termin, Auftrag, Anliegen). Abhaken
// musst du nichts: „erledigt“ liest der Server aus der Sache selbst (Rate
// bezahlt, Auftrag zu, Termin geführt …). Was nicht passt, steht als Rückstau
// darunter — aufklappbar, nie still verloren.
//
// Daten: GET /agent/heute-dran (alle zwei Minuten neu). Regeln:
// shared/fiaon-heute-dran.ts. Keine KI — läuft auch in der KI-Pause.
//
// E-567 (09.12.2026): im neuen Office-Stil als Arbeitsplatz (B) — links die Liste, rechts die Einzelheiten der
// gewählten Zeile mit dem Knopf „Öffnen“; am Handy Liste → Einzelheiten mit „Zurück“. Der Block ist ein Reiter des
// Schreibtischs (aktiv = sichtbar) und meldet ihm, ob es eine Tagesliste gibt und wie viele offen sind.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { api } from "@/pages/agent/shared";
import { HEUTE_DRAN_HOECHSTENS, berlinTag, leerSatz } from "@shared/fiaon-heute-dran";
import { Leer, ohneBewegung } from "@/pages/agent/office-neu/bausteine";
import { useStAuswahl, StFlaeche, StListenKopf, StZeile, StGruppe, StAkte, StSkelett, StHaken, type StAuswahl, type StMeldungArt } from "@/pages/agent/schreibtisch-teile";
import "@/styles/office-raum-schreibtisch.css";

interface Zeile {
  schluessel: string; quelle: string; name: string; grund: string; weitere: string[];
  betragCents: number | null; ziel: string; zeit: string | null; stufe: number; verteilt: boolean; erledigt: boolean;
  vertretungFuer?: string | null;
}
interface Antwort {
  ok: boolean; stand: string; fehlend: string[]; hinweis?: string;
  person: null | {
    name: string; minuten: number; kapazitaet: number; hinweis: string | null;
    zahlen: { heuteDran: number; erledigt: number; rueckstau: number };
    offen: Zeile[]; erledigt: Zeile[]; rueckstau: Zeile[]; rueckstauGesamt: number;
  };
}
/** Was der Schreibtisch vom Block wissen muss: Gibt es eine Tagesliste (sonst kein Reiter), und wie viele sind offen? */
export interface HeuteDranStand { geladen: boolean; sichtbar: boolean; offen: number; fehler?: boolean }

const QUELLE_KURZ: Record<string, string> = {
  termin: "Termin", rueckruf: "Rückruf", auftrag: "Auftrag", inkasso: "Rate", zahlung: "Zahlung",
  kyc: "Ausweis", anliegen: "Anliegen", hitze: "Anruf", bonitaet: "Bonität",
};
// Warum steht die Zeile hier? Die Reihenfolge nach Wirkung aus shared/fiaon-heute-dran.ts — in einfachen Worten.
const STUFE_KURZ: Record<number, string> = {
  1: "Uhrzeit heute", 2: "Geld frisch", 3: "Frist", 4: "Frischer Kunde", 5: "Bonität", 6: "Weitere Arbeit", 7: "Altbestand",
};
const STUFE_SATZ: Record<number, string> = {
  1: "Termin oder Rückruf mit Uhrzeit – darum steht er ganz oben.",
  2: "Geld frisch: eine Rate oder Zahlungsmeldung aus den letzten Tagen.",
  3: "Ein Fall mit Frist: Kündigung, Widerruf, Beschwerde oder Anwalt.",
  4: "Ein frischer Kunde aus der Pipeline.",
  5: "Eine bezahlte Bonitätsauswertung, die wartet.",
  6: "Weitere Arbeit für heute.",
  7: "Inkasso-Altbestand – älter als 30 Tage, darum ganz unten.",
};
/** Ziel des Rundgangs „dashboard“ (Schritt „Heute dran ist dein Tagesplan“). */
const RUNDGANG_ZIEL = "st-heute";
const uhr = (iso: string) => new Date(iso).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
const tagMonat = (iso: string) => new Date(iso).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", timeZone: "Europe/Berlin" });
const euro = (c: number) => (c / 100).toLocaleString("de-DE", { style: "currency", currency: "EUR" });

// Links steht, was die Zeile ist: die Uhrzeit bei Terminen und Rückrufen heute (der Tag, wenn sie schon von
// einem früheren Tag überfällig sind), „Frist“ bei Fristfällen, sonst die Art.
function markeVon(z: Zeile): string {
  return z.stufe === 1 && z.zeit
    ? (berlinTag(z.zeit) === berlinTag(new Date()) ? uhr(z.zeit) : tagMonat(z.zeit))
    : z.stufe === 3 ? "Frist" : (QUELLE_KURZ[z.quelle] ?? "Heute");
}
function zusatzVon(z: Zeile): string {
  return [
    ...(z.weitere.length ? [`auch: ${z.weitere.join(", ")}`] : []),
    ...(z.vertretungFuer ? [`in Vertretung für ${z.vertretungFuer}`] : z.verteilt ? ["ohne Betreuer – heute für dich"] : []),
  ].join(" · ");
}
const punktVon = (z: Zeile) => (z.erledigt ? "gruen" : z.stufe === 1 ? "blau" : z.stufe === 3 ? "warn" : "still");

type Gruppe = "offen" | "erledigt" | "stau";
interface Eintrag { id: string; z: Zeile; gruppe: Gruppe }

function HeuteZeile({ e, i, auswahl }: { e: Eintrag; i: number; auswahl: StAuswahl }) {
  const { z } = e;
  return (
    <StZeile auswahl={auswahl} id={e.id} i={i} punkt={z.erledigt ? undefined : punktVon(z)} leise={z.erledigt}
             marke={z.erledigt ? <><StHaken /><span className="on-nur-leser">erledigt</span></> : markeVon(z)}
             markeKlein={z.betragCents ? euro(z.betragCents) : null}
             titel={z.name} text={z.grund} />
  );
}

/** Die Einzelheiten einer Zeile — mit dem einen Knopf, der zur Arbeit führt. */
function HeuteAkte({ e, auswahl }: { e: Eintrag; auswahl: StAuswahl }) {
  const { z } = e;
  const zusatz = zusatzVon(z);
  const zeitGross = z.stufe === 1 && z.zeit ? markeVon(z) : null;
  return (
    <StAkte auswahl={auswahl} zurueckText="Heute dran"
            auge={<>{QUELLE_KURZ[z.quelle] ?? "Heute dran"}{e.gruppe === "stau" ? " · Rückstau" : ""}{z.erledigt ? " · erledigt" : ""}</>}
            zeit={zeitGross} titel={z.name} text={z.grund}
            chips={(
              <>
                {z.erledigt
                  ? <span className="on-marke-chip"><i className="on-punkt-farbe gruen" aria-hidden="true" />heute erledigt</span>
                  : <span className="on-marke-chip" title={STUFE_SATZ[z.stufe] ?? ""}><i className={`on-punkt-farbe ${punktVon(z)}`} aria-hidden="true" />{STUFE_KURZ[z.stufe] ?? "Heute"}</span>}
                {z.betragCents ? <span className="on-marke-chip">{euro(z.betragCents)}</span> : null}
                {e.gruppe === "stau" && <span className="r-schreibtisch-chip-leise">Rückstau</span>}
              </>
            )}
            knoepfe={(
              <Link href={z.ziel} className={z.erledigt ? "on-leise-knopf" : "on-knopf"} aria-label={`${z.name}: ${z.grund} – öffnen`}>
                {z.erledigt ? "Ansehen" : "Öffnen"}
              </Link>
            )}
            tipp={z.erledigt
              ? "Erledigt zählt von selbst – Rate bezahlt, Auftrag zu oder Termin geführt. Du musst nichts abhaken."
              : "Abhaken musst du nichts: Ist es erledigt, zählt es von selbst. „Öffnen“ bringt dich direkt an die richtige Stelle."}>
      {STUFE_SATZ[z.stufe] && !z.erledigt && <p className="r-schreibtisch-akte-warum"><b>Warum hier?</b> {STUFE_SATZ[z.stufe]}</p>}
      {e.gruppe === "stau" && <p className="r-schreibtisch-akte-warum"><b>Rückstau:</b> Passt heute nicht mehr in deine Plätze – nach Wichtigkeit sortiert. Nimm es dir, wenn du Zeit hast.</p>}
      {zusatz && <p className="r-schreibtisch-akte-zusatz">{zusatz}</p>}
    </StAkte>
  );
}

export function HeuteDranBlock({ aktiv = true, onStand, melden }: {
  /** Ist der Reiter „Heute dran“ gewählt? (sonst bleibt der Block geladen, aber verborgen) */
  aktiv?: boolean;
  onStand?: (s: HeuteDranStand) => void;
  melden?: (text: string, art?: StMeldungArt) => void;
} = {}) {
  const [daten, setDaten] = useState<Antwort | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [stauAuf, setStauAuf] = useState(false);
  const [fertigAuf, setFertigAuf] = useState(false);
  const [laedtNeu, setLaedtNeu] = useState(false);
  const an = useRef(true);
  const laden = useCallback(() => api("/agent/heute-dran").then((r) => {
    if (!an.current) return false;
    if (r.ok) { setDaten(r.json); setFehler(null); return true; }
    setFehler(r.json?.error || "„Heute dran“ konnte gerade nicht geladen werden.");
    return false;
  }).catch(() => { if (an.current) setFehler("Keine Verbindung."); return false; }), []);
  useEffect(() => {
    an.current = true;
    laden();
    const i = setInterval(laden, 120_000);
    return () => { an.current = false; clearInterval(i); };
  }, [laden]);
  const panelRef = useRef<HTMLDivElement>(null);
  const nochmal = async () => {
    if (laedtNeu) return;
    setLaedtNeu(true);
    const ok = await laden();
    setLaedtNeu(false);
    melden?.(ok ? "„Heute dran“ ist wieder da." : "„Heute dran“ lässt sich gerade nicht laden. Versuch es gleich noch einmal.", ok ? "gut" : "fehler");
    // Geklappt: Der Knopf verschwindet — der Fokus geht auf die Liste, nicht ins Leere.
    if (ok) window.requestAnimationFrame(() => panelRef.current?.focus({ preventScroll: true }));
  };

  const p = daten?.person ?? null;
  // Dem Schreibtisch sagen, ob es den Reiter gibt: ohne Tagesliste (Geschäftsführung, Testkonten) kein Reiter.
  const offenAnzahl = p?.offen.length ?? 0;
  useEffect(() => {
    onStand?.({ geladen: !!daten || !!fehler, sichtbar: daten ? !!p : true, offen: offenAnzahl, fehler: !daten && !!fehler });
  }, [daten, fehler, offenAnzahl]); // eslint-disable-line react-hooks/exhaustive-deps

  const eintraege: Eintrag[] = useMemo(() => (p ? [
    ...p.offen.map((z) => ({ id: z.schluessel, z, gruppe: "offen" as Gruppe })),
    ...(fertigAuf ? p.erledigt.map((z) => ({ id: `e${z.schluessel}`, z, gruppe: "erledigt" as Gruppe })) : []),
    ...(stauAuf ? p.rueckstau.map((z) => ({ id: `r${z.schluessel}`, z, gruppe: "stau" as Gruppe })) : []),
  ] : []), [p, fertigAuf, stauAuf]);
  const zugeklappt = useRef(false);
  const auswahl = useStAuswahl("heute", eintraege.map((e) => e.id), { aktiv, melden, still: zugeklappt });
  const gewaehlt = eintraege.find((e) => e.id === auswahl.gewaehlt) ?? null;

  // Aufgeklappt (Erledigt / Rückstau): Der ANFANG der neuen Gruppe kommt ins Bild (Überschrift und zwei Zeilen). Die ganze
  // Gruppe wäre oft höher als das Bild — dann rutschte der eben geklickte Knopf oben hinaus.
  const zeigeAnfang = (el: HTMLElement | null) => {
    const zeilen = el?.querySelectorAll<HTMLElement>(".r-schreibtisch-zeile");
    (zeilen?.[1] ?? zeilen?.[0] ?? el)?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" });
  };
  const fertigRef = useRef<HTMLDivElement>(null);
  const stauRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (fertigAuf) zeigeAnfang(fertigRef.current); }, [fertigAuf]);
  useEffect(() => { if (stauAuf) zeigeAnfang(stauRef.current); }, [stauAuf]);

  const panel = (kind: ReactNode) => (
    <div ref={panelRef} tabIndex={-1} id="st-panel-heute" role="tabpanel" aria-labelledby="st-reiter-heute" hidden={!aktiv} className={`r-schreibtisch-panel ${RUNDGANG_ZIEL}`}>
      {kind}
    </div>
  );

  if (!daten) {
    if (!fehler) return panel(<StSkelett zeilen={4} label="„Heute dran“ wird geladen" />);
    return panel(
      <section className="on-karte r-schreibtisch-leer-karte">
        <StListenKopf titel="Heute dran" hinweis="Deine Liste für heute – nach Wichtigkeit sortiert." />
        <p className="on-fehlertext" role="alert">
          {fehler.startsWith("„Heute dran“") ? fehler : `„Heute dran“ konnte gerade nicht geladen werden (${fehler.replace(/[.\s]+$/, "")}).`} Die anderen Listen gehen weiter.
        </p>
        <div className="r-schreibtisch-reihe">
          {/* aria-disabled statt disabled: Der Fokus bleibt auf dem Knopf, während er lädt. */}
          <button type="button" className="on-leise-knopf klein" aria-disabled={laedtNeu} onClick={() => void nochmal()}>{laedtNeu ? "Lädt …" : "Nochmal laden"}</button>
        </div>
      </section>,
    );
  }
  if (!p) return null; // Konten ohne Tagesliste (Geschäftsführung, Testkonten) sehen den Block nicht.
  const { heuteDran, erledigt, rueckstau } = p.zahlen;
  const anteil = heuteDran > 0 ? Math.round((erledigt / heuteDran) * 100) : 0;
  const kopf = (
    <StListenKopf titel="Heute dran" zahl={p.offen.length}
                  hinweis={heuteDran > 0 ? `${erledigt} von ${heuteDran} erledigt · nach Wichtigkeit sortiert` : "noch nichts · nach Wichtigkeit sortiert"}>
      {heuteDran > 0 && (
        <div className="r-schreibtisch-balken" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={anteil} aria-label="Heute erledigt">
          <i style={{ width: `${anteil}%` }} />
        </div>
      )}
    </StListenKopf>
  );
  const fehlendHinweis = daten.fehlend.length > 0 && (
    <p className="r-schreibtisch-klein-hinweis"><i className="on-punkt-farbe warn" aria-hidden="true" />Gerade nicht lesbar: {daten.fehlend.join(", ")} — die Liste zeigt den Rest.</p>
  );
  const stand = <p className="r-schreibtisch-stand">Stand {uhr(daten.stand)} Uhr · {p.kapazitaet} Plätze nach deiner Arbeitszeit</p>;
  const knoepfe = (erledigt > 0 || rueckstau > 0) && (
    <div className="r-schreibtisch-auf-knoepfe">
      {erledigt > 0 && (
        <button type="button" className="r-schreibtisch-auf" aria-expanded={fertigAuf} onClick={() => setFertigAuf((v) => { zugeklappt.current = v; return !v; })}>
          {fertigAuf ? "Erledigte zuklappen" : `Erledigt heute: ${erledigt}`}<i aria-hidden="true">›</i>
        </button>
      )}
      {rueckstau > 0 && (
        <button type="button" className="r-schreibtisch-auf" aria-expanded={stauAuf} onClick={() => setStauAuf((v) => { zugeklappt.current = v; return !v; })}
                title={`Passt heute nicht mehr in deine ${p.kapazitaet || HEUTE_DRAN_HOECHSTENS} Plätze — nach Wichtigkeit sortiert.`}>
          {stauAuf ? "Rückstau zuklappen" : `Rückstau: ${rueckstau}`}<i aria-hidden="true">›</i>
        </button>
      )}
    </div>
  );

  // Ganz leer (nichts offen, nichts erledigt, kein Rückstau): eine ruhige Karte statt einer leeren Liste mit leerer Spalte.
  if (eintraege.length === 0 && !knoepfe) {
    const satz = leerSatz({ offen: 0, erledigt, rueckstau });
    return panel(
      <section className="on-karte r-schreibtisch-leer-karte">
        {kopf}
        <Leer titel={p.hinweis ? "Heute steht nichts auf deiner Liste." : (satz ?? "Heute steht nichts an.")}
              text={p.hinweis ?? "Neue Arbeit erscheint hier von selbst – die Liste wird alle zwei Minuten frisch geholt."}
              // Ohne Arbeitszeit heute (Plätze 0) ist die Liste leer — der Weg dorthin, wo man sie einträgt.
              knopf={p.kapazitaet === 0 ? <Link href="/agent/arbeitszeiten" className="on-leise-knopf klein" title="Öffnet Availability – dort stehen deine Arbeitszeiten">Arbeitszeiten ansehen</Link> : undefined} />
        {fehlendHinweis}
        {stand}
      </section>,
    );
  }

  let i = 0;
  const offenZeilen = eintraege.filter((e) => e.gruppe === "offen");
  const fertigZeilen = eintraege.filter((e) => e.gruppe === "erledigt");
  const stauZeilen = eintraege.filter((e) => e.gruppe === "stau");
  return panel(
    <StFlaeche auswahl={auswahl} label="Heute dran"
      liste={(
        <>
          {kopf}
          {p.hinweis && <p className="r-schreibtisch-leer-satz">{p.hinweis}</p>}
          {!p.hinweis && p.offen.length === 0 && <p className="r-schreibtisch-leer-satz">{leerSatz({ offen: 0, erledigt, rueckstau })}</p>}
          <div className="r-schreibtisch-zeilen">{offenZeilen.map((e) => <HeuteZeile key={e.id} e={e} i={i++} auswahl={auswahl} />)}</div>
          {fehlendHinweis}
          {knoepfe}
          {fertigAuf && fertigZeilen.length > 0 && (
            <div ref={fertigRef} className="r-schreibtisch-zeilen r-schreibtisch-aufgeklappt">
              <StGruppe titel="Erledigt heute" text="Zählt von selbst – du musst nichts abhaken." />
              {fertigZeilen.map((e) => <HeuteZeile key={e.id} e={e} i={i++} auswahl={auswahl} />)}
            </div>
          )}
          {stauAuf && (
            <div ref={stauRef} className="r-schreibtisch-zeilen r-schreibtisch-aufgeklappt stau">
              <StGruppe titel="Rückstau" text="Passt heute nicht mehr in deine Plätze – nach Wichtigkeit sortiert." />
              {stauZeilen.map((e) => <HeuteZeile key={e.id} e={e} i={i++} auswahl={auswahl} />)}
              {p.rueckstauGesamt > p.rueckstau.length && (
                <p className="r-schreibtisch-klein-hinweis">… und {p.rueckstauGesamt - p.rueckstau.length} weitere — sie stehen in Tasks, Inkasso und in der Pipeline.</p>
              )}
            </div>
          )}
          {stand}
        </>
      )}
      akte={gewaehlt
        ? <HeuteAkte key={gewaehlt.id} e={gewaehlt} auswahl={auswahl} />
        : <Leer titel="Wähle eine Zeile aus der Liste." text="Dann steht hier alles dazu – mit dem Knopf, der dich direkt zur Arbeit bringt." />}
    />,
  );
}
