// ═══════════════════════════════════════════════════════════════════════════
// /agent/academy — Raum 10: Academy, die Ausbildung zum Bonitätsmanager
// (23.08.2026, Plan §4 Raum 7 / §11 + Nachträge) · im neuen Office-Stil (E-567, 09.12.2026)
//
// Routen: /agent/academy (Übersicht) · /agent/academy/:kapitel/:schritt?
//         /agent/academy/leitfaeden (Leitfäden) · /agent/academy/pruefung
// Zehn Kapitel mit Schritten, Übungen (Rundgang, Zeitleiste, Wortwächter,
// Einwand-Trainer, Simulator, Rechner, geführte Übungen, Fälle), Kapiteltests,
// Abschlussprüfung mit Urkunde. Kapitel schalten sich nacheinander frei; der
// Server misst Lesezeiten (shared/fiaon-academy-lehrplan.ts).
// Server: server/routes/fiaon-office-academy.ts. Die alte Academy (Reisen)
// bleibt unter academy.tsx erreichbar.
//
// E-567 — so sieht der Raum jetzt aus (Justin: „Mischung aus B und C … nichts mehr Blaues“):
//   Reiter oben (raum.tsx): Ausbildung · Leitfäden · Skripte · Prüfung · Schulung (nur Leitung) — echte Links.
//   AUSBILDUNG  C: „Als Nächstes“ (die eine dunkle Stelle) + Kacheln mit dünner Zahl; B: Kapitel links, Akte rechts.
//   KAPITEL     B zum Lesen: Schritte links, Lesefläche rechts, unten Zurück · Lesezeit · Weiter.
//               Nach jedem Schrittwechsel steht der Schritt oben im Bild, die Überschrift hat den Fokus.
//   PRÜFUNG     ruhige Karte; LEITFÄDEN B: Gespräche links, Leitfaden rechts.
//   Rückmeldungen stehen im Bild (useMeldung) UND an der Stelle, an der geklickt wurde.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { ArrowLeft, ArrowRight, Award, BookOpen, Check, ChevronDown, ChevronLeft, Clock, Copy, Download, GraduationCap, Lock, Play, ShieldCheck } from "lucide-react";
import { AgentShell } from "../shared";
import { useNeueSeite, useMeldung, Seite, Zahl, zeigeFehler, istHandy, ohneBewegung } from "../office-neu/bausteine";
import { UEBUNGS_ARTEN } from "@shared/fiaon-academy-lehrplan";
import { KAPITEL, kapitelVoll, type KapitelVoll, type SchrittVoll } from "./inhalte";
import { useAcademyFortschritt, schrittOeffnen, schrittFertig, type Fortschritt, type KapitelStand } from "./fortschritt";
import { Bloecke, Zeitleiste, Rundgang, Wortpruefer, UebungGefuehrt } from "./bausteine";
import { EinwandTrainer, Simulator, Rechner, FallStudie, KapitelTest } from "./uebungen";
import { Pruefung, Urkunde } from "./pruefung";
import { GESPRAECHE, LEITFAEDEN, leitfadenKurzText } from "./leitfaeden";
import { AcademyKopf, ZurueckPille, useIstLeitung, useNeuBleiben, nachOben, obenInsBild, zurZeile, Ring, Haken, LadeFehler, Skelett, inZwischenablage } from "./raum";
// 24.08.2026: Der Seiten-Rundgang (E-063) heißt hier bewusst anders —
// „Rundgang" ist in dieser Datei schon der Name einer Academy-Übung.
import { Rundgang as SeitenRundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "../rundgaenge";
import "@/styles/office-rundgang.css";

export default function AgentAcademyNeuPage() { return <AgentShell><AcademyInnen /></AgentShell>; }

const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;
const zweistellig = (n: number) => String(n).padStart(2, "0");
type F = ReturnType<typeof useAcademyFortschritt>;
/** Gezählt wird überall gleich (wie der Server): die Schritte OHNE den Kapiteltest — der Test steht für sich. */
const inhaltSchritte = (k: KapitelVoll) => k.schritte.filter((s) => s.art !== "test");

/**
 * Der Lernstand — mit dem letzten guten Stand als Rückhalt. Scheitert ein Nachladen (z. B. kurz während eines Updates),
 * bleibt stehen, was schon geladen war — sonst sähe plötzlich alles „nicht erledigt“ aus, und das Ergebnis der Prüfung
 * verschwände. Der Fehler steht trotzdem da (Karte mit „Nochmal laden“). Die Abfrage selbst bleibt dieselbe (fortschritt.ts).
 */
function useFortschrittGemerkt(): F {
  const f = useAcademyFortschritt();
  const letzter = useRef<Fortschritt | null>(null);
  if (f.stand) letzter.current = f.stand;
  const stand = f.stand ?? letzter.current;
  if (stand === f.stand) return f;
  return { ...f, stand, prozent: stand?.prozent ?? 0, zertifiziert: !!stand?.zertifikat, zertifikat: stand?.zertifikat ?? null,
    naechstesKapitel: stand?.kapitel.find((x) => x.frei && !x.testBestanden) ?? null };
}

function AcademyInnen() {
  useNeueSeite("Academy");
  useNeuBleiben("Academy");
  const [, params] = useRoute("/agent/academy/:kapitel/:schritt?");
  const f = useFortschrittGemerkt();
  const leitung = useIstLeitung();
  const kapitelKey = params?.kapitel;
  useEffect(() => { document.title = "Academy — FIAON Office"; }, []);
  // Alle Academy-Adressen teilen sich eine Seite — ohne das bliebe der Scrollstand stehen (Übersicht → Kapitel mitten
  // in der Seite). Neuer Bereich = oben anfangen; den Schrittwechsel im Kapitel regelt die Kapitelseite selbst.
  const vorher = useRef(kapitelKey);
  useEffect(() => { if (vorher.current === kapitelKey) return; vorher.current = kapitelKey; nachOben(); }, [kapitelKey]);
  if (kapitelKey === "leitfaeden") return <LeitfaedenSeite leitung={leitung} />;
  if (kapitelKey === "pruefung") return <PruefungSeite f={f} leitung={leitung} />;
  if (kapitelKey) { const k = kapitelVoll(kapitelKey); if (k) return <KapitelSeite key={k.key} k={k} schrittKey={params?.schritt} f={f} />; }
  return <Uebersicht f={f} leitung={leitung} unbekannt={kapitelKey} />;
}

// ── Übersicht: C (Als Nächstes + Kacheln) und B (Kapitel links, Akte rechts) ──────────────────────────────────────
function Uebersicht({ f, leitung, unbekannt }: { f: F; leitung: boolean; unbekannt?: string }) {
  const stand = f.stand;
  // Ohne Stand (Ladefehler) zeigt die Seite keine Zahlen, die nur geraten wären: „–“ statt „0 %“, keine Schlösser.
  const ohneStand = !f.laedt && !stand;
  const offen = f.laedt || !stand;
  const naechstes = f.naechstesKapitel;
  const naechsterSchritt = useMemo(() => {
    if (!stand || !naechstes) return null;
    const k = kapitelVoll(naechstes.key); if (!k) return null;
    const offen = k.schritte.find((s) => !stand.schritte.some((z) => z.kapitel === k.key && z.schritt === s.key && z.bestanden));
    return { kapitel: k, schritt: offen ?? k.schritte[k.schritte.length - 1] };
  }, [stand, naechstes]);
  const gesamtMin = KAPITEL.reduce((n, k) => n + k.dauerMin, 0);
  const bestanden = stand?.kapitel.filter((k) => k.testBestanden).length ?? 0;
  const pruefungFrei = !!stand?.pruefung.frei;
  const regeln = stand?.pruefung.regeln;

  const [wahl, setWahl] = useState<string | null>(null);
  const [mobilAkte, setMobilAkte] = useState(false);
  const akteRef = useRef<HTMLDivElement>(null);
  const reihen = useMemo(() => [...KAPITEL.map((k) => k.key), "pruefung"], []);
  const gewaehlt = wahl ?? naechstes?.key ?? (pruefungFrei ? "pruefung" : KAPITEL[0].key);
  const gewaehltesKapitel = KAPITEL.find((k) => k.key === gewaehlt) ?? null;

  const waehlen = (key: string) => {
    setWahl(key);
    if (istHandy()) setMobilAkte(true);
    requestAnimationFrame(() => obenInsBild(akteRef.current));
  };
  const tasten = (e: ReactKeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const i = reihen.indexOf(gewaehlt);
    const n = reihen[Math.max(0, Math.min(reihen.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))];
    setWahl(n);
    document.getElementById(`r-academy-k-${n}`)?.focus();
  };

  const titel = f.zertifiziert ? "Du bist Zertifizierter Bonitätsmanager."
    : f.prozent > 0 ? "Weiter auf dem Weg zur Urkunde."
    : "Alles über FIAON – bis du es erklären kannst.";
  const satz = f.laedt ? `${KAPITEL.length} Kapitel, rund ${Math.round(gesamtMin / 60)} Stunden. Am Ende Prüfung, Urkunde und 5 Prozentpunkte mehr Provision.`
    : f.zertifiziert ? "Deine Urkunde kannst du jederzeit laden. Die Leitfäden bleiben für dich da."
    : naechsterSchritt && f.prozent > 0 ? `Du bist bei Kapitel ${naechsterSchritt.kapitel.nr} von ${KAPITEL.length}. Als Nächstes: ${naechsterSchritt.schritt.titel}.`
    : pruefungFrei ? "Alle Kapitel bestanden. Jetzt fehlt nur noch die Abschlussprüfung."
    : `${KAPITEL.length} Kapitel, rund ${Math.round(gesamtMin / 60)} Stunden. Am Ende Prüfung, Urkunde und 5 Prozentpunkte mehr Provision.`;
  const schrittArt = (s: SchrittVoll) => s.art === "test" ? "Kapiteltest" : UEBUNGS_ARTEN.has(s.art) ? "Übung" : `ca. ${Math.max(1, Math.ceil(s.minSekunden / 60))} Min Lesezeit`;

  return (
    <Seite className="r-academy">
      <AcademyKopf aktiv="ausbildung" leitung={leitung} auge="Academy · Ausbildung" titel={titel} unter={satz} />
      {unbekannt && <p className="on-hinweis r-academy-hinweis" role="status"><i className="on-punkt-farbe blau" aria-hidden="true" />Diese Seite gibt es in der neuen Ausbildung nicht mehr. Hier siehst du die {KAPITEL.length} Kapitel.</p>}
      {f.fehler && <LadeFehler titel="Dein Lernstand ließ sich gerade nicht laden."
                               text={stand ? `${f.fehler} Du siehst den zuletzt geladenen Stand – lad neu, damit Haken und Prozent stimmen.` : `${f.fehler} Darum fehlen unten Haken, Prozent und dein nächster Schritt.`}
                               nochmal={f.neu} />}

      <div className="r-academy-kacheln">
        {/* Als Nächstes — die eine dunkle Stelle der Seite */}
        <section className="r-academy-naechst" aria-label="Als Nächstes" style={{ ["--i" as any]: 0 }}>
          {f.laedt ? (
            <>
              <span className="r-academy-naechst-auge">Als Nächstes</span>
              <span className="r-academy-naechst-platz" aria-busy="true" aria-label="Wird geladen" />
            </>
          ) : naechsterSchritt ? (
            <>
              <span className="r-academy-naechst-auge">Als Nächstes · Kapitel {naechsterSchritt.kapitel.nr}</span>
              <span className="r-academy-naechst-nr">{zweistellig(naechsterSchritt.kapitel.nr)}</span>
              <b className="r-academy-naechst-titel">{naechsterSchritt.schritt.titel}</b>
              <span className="r-academy-naechst-text">{naechsterSchritt.kapitel.titel} · {schrittArt(naechsterSchritt.schritt)}</span>
              <div className="r-academy-naechst-knoepfe">
                <Link href={`/agent/academy/${naechsterSchritt.kapitel.key}/${naechsterSchritt.schritt.key}`} className="r-academy-weiss"><Play size={15} aria-hidden="true" />{f.prozent > 0 ? "Weiter lernen" : "Ausbildung beginnen"}</Link>
                <Link href="/agent/academy/leitfaeden" className="r-academy-glas">Leitfäden</Link>
              </div>
            </>
          ) : pruefungFrei && !f.zertifiziert ? (
            <>
              <span className="r-academy-naechst-auge">Als Nächstes · Abschlussprüfung</span>
              <span className="r-academy-naechst-nr"><Award size={40} strokeWidth={1.25} aria-hidden="true" /></span>
              <b className="r-academy-naechst-titel">Zertifizierter Bonitätsmanager</b>
              <span className="r-academy-naechst-text">{regeln ? `${regeln.fragen} Fragen · ${regeln.sekundenJeFrage} Sekunden je Frage · bestanden ab ${Math.round(regeln.schwelle * 100)}\u00a0%` : "25 Fragen · 45 Sekunden je Frage · bestanden ab 85\u00a0%"}</span>
              <div className="r-academy-naechst-knoepfe">
                <Link href="/agent/academy/pruefung" className="r-academy-weiss"><ShieldCheck size={15} aria-hidden="true" />Zur Abschlussprüfung</Link>
                <Link href="/agent/academy/leitfaeden" className="r-academy-glas">Leitfäden</Link>
              </div>
            </>
          ) : f.zertifikat ? (
            // Geschafft: Hier liegt die Urkunde — dieselben zwei Wege wie die Urkunde im Reiter „Prüfung“.
            <>
              <span className="r-academy-naechst-auge">Geschafft · Deine Urkunde</span>
              <span className="r-academy-naechst-nr"><Award size={40} strokeWidth={1.25} aria-hidden="true" /></span>
              <b className="r-academy-naechst-titel">{f.zertifikat.stufe}</b>
              <span className="r-academy-naechst-text">Urkunde {f.zertifikat.nummer} · {new Date(f.zertifikat.bestandenAm).toLocaleDateString("de-DE", { day: "2-digit", month: "long", year: "numeric" })}. Alle Kapitel und die Prüfung sind bestanden.</span>
              <div className="r-academy-naechst-knoepfe">
                {/* „download“: Klappt es nicht, landet die Antwort als Datei — man verlässt das Office nicht. */}
                <a href="/api/fiaon/agent/academy/urkunde.pdf?download=1" download className="r-academy-weiss"><Download size={15} aria-hidden="true" />PDF herunterladen</a>
                <a href="/api/fiaon/agent/academy/urkunde.pdf" target="_blank" rel="noreferrer" className="r-academy-glas" title="Öffnet die Urkunde in einem neuen Tab">Ansehen</a>
                <Link href="/agent/academy/leitfaeden" className="r-academy-glas">Leitfäden</Link>
              </div>
            </>
          ) : ohneStand ? (
            // Ladefehler: nichts raten — sagen, was fehlt und wo es weitergeht (die Karte „Nochmal laden“ steht direkt darüber).
            <>
              <span className="r-academy-naechst-auge">Als Nächstes</span>
              <b className="r-academy-naechst-titel gross">Dein Stand fehlt gerade.</b>
              <span className="r-academy-naechst-text">Oben „Nochmal laden“ – dann steht hier dein nächster Schritt. Die Leitfäden gehen auch ohne.</span>
              <div className="r-academy-naechst-knoepfe">
                <Link href="/agent/academy/leitfaeden" className="r-academy-glas">Leitfäden</Link>
              </div>
            </>
          ) : (
            <>
              <span className="r-academy-naechst-auge">Als Nächstes</span>
              <b className="r-academy-naechst-titel gross">Such dir unten ein Kapitel aus.</b>
              <span className="r-academy-naechst-text">Die Liste zeigt, was offen ist – ein Klick öffnet rechts die Akte des Kapitels.</span>
              <div className="r-academy-naechst-knoepfe">
                <Link href="/agent/academy/leitfaeden" className="r-academy-glas">Leitfäden</Link>
              </div>
            </>
          )}
        </section>

        <div className="on-kennzahl r-academy-kz" style={{ ["--i" as any]: 1 }}>
          <span>Fortschritt</span>
          <div className="r-academy-kz-zeile">
            <b>{offen ? "–" : <><Zahl n={f.prozent} /><em> %</em></>}</b>
            {!offen && <Ring prozent={f.prozent} groesse={52} ohneZahl beschriftung={`${f.prozent} Prozent der Ausbildung geschafft`} />}
          </div>
          <small>{ohneStand ? "Stand gerade nicht geladen" : "der ganzen Ausbildung"}</small>
        </div>
        <div className="on-kennzahl r-academy-kz" style={{ ["--i" as any]: 2 }}>
          <span>Kapitel bestanden</span>
          <b>{offen ? "–" : <><Zahl n={bestanden} /><em> / {KAPITEL.length}</em></>}</b>
          <small>{ohneStand ? "Stand gerade nicht geladen" : `Kapiteltests mit mindestens ${Math.round((stand?.testSchwelle ?? 0.8) * 100)} %`}</small>
        </div>
        <Link href="/agent/academy/pruefung" className="on-kennzahl r-academy-kz r-academy-kz-link breit" style={{ ["--i" as any]: 3 }}
              aria-label={offen ? "Abschlussprüfung – öffnen" : `Abschlussprüfung: ${f.zertifiziert ? "bestanden" : pruefungFrei ? "offen" : "gesperrt"} – öffnen`}>
          <span>Abschlussprüfung</span>
          <b className="r-academy-kz-wort">{offen ? "–" : f.zertifiziert ? "bestanden" : pruefungFrei ? "offen" : "gesperrt"}</b>
          <small>{ohneStand ? "Stand gerade nicht geladen" : f.zertifiziert ? "Urkunde und 5 Prozentpunkte mehr Provision" : pruefungFrei ? `${regeln?.fragen ?? 25} Fragen · ca. ${Math.round((regeln?.sekundenGesamt ?? 1200) / 60)} Minuten` : `Öffnet nach Kapitel ${KAPITEL.length}`}</small>
          <i className="r-academy-kz-pfeil" aria-hidden="true">›</i>
        </Link>
      </div>

      <section className={`on-arbeitsplatz r-academy-platz${mobilAkte ? " akte-offen" : ""}`} aria-label="Die Kapitel">
        <div className="on-arbeitsplatz-liste r-academy-liste">
          <header className="r-academy-liste-kopf">
            <div><h2>Die {KAPITEL.length} Kapitel</h2><p>Sie gehen nacheinander auf. Jeder Schritt braucht seine Lesezeit.</p></div>
            <span className="r-academy-liste-zahl" aria-label={offen ? "Stand nicht geladen" : `${bestanden} von ${KAPITEL.length} bestanden`}>{offen ? "–" : bestanden}<small>/{KAPITEL.length}</small></span>
          </header>
          {f.laedt ? <Skelett zeilen={6} hoehe={52} /> : (
            <div className="on-liste" role="listbox" aria-label="Kapitel und Abschlussprüfung" onKeyDown={tasten}>
              {KAPITEL.map((k, i) => {
                // Ohne Stand: kein Schloss und keine Prozente, die nur geraten wären — nur, was fest steht (Schritte, Dauer).
                const st = stand?.kapitel.find((x) => x.key === k.key); const frei = st?.frei ?? (stand ? i === 0 : true); const an = gewaehlt === k.key;
                const grund = `${inhaltSchritte(k).length} Schritte + Test · ca. ${k.dauerMin} Min`;
                const unter = ohneStand ? grund
                  : st?.testBestanden ? `Bestanden${st.testPunkte != null && st.testGesamt != null ? ` · ${st.testPunkte} von ${st.testGesamt}` : ""}`
                  : !frei ? `Erst Kapitel ${k.nr - 1} bestehen`
                  : (st?.fertigSchritte ?? 0) > 0 ? `${st!.fertigSchritte} von ${st!.gesamtSchritte} Schritten`
                  : grund;
                return (
                  <button key={k.key} id={`r-academy-k-${k.key}`} type="button" role="option" aria-selected={an} tabIndex={an ? 0 : -1}
                          className={`on-zeile r-academy-kzeile${an ? " an" : ""}${frei ? "" : " zu"}`} style={{ ["--i" as any]: i }} onClick={() => waehlen(k.key)}>
                    <span className="r-academy-nr" aria-hidden="true">{zweistellig(k.nr)}</span>
                    <span className="on-zeile-text"><b>{k.titel}</b><small>{unter}</small></span>
                    <span className="on-zeile-meta">
                      {ohneStand ? null
                        : st?.testBestanden ? <><i className="on-punkt-farbe gruen" aria-hidden="true" />bestanden</>
                        : frei ? <><i className="on-punkt-farbe blau" aria-hidden="true" />{st?.prozent ?? 0}{" "}%</>
                        : <><Lock size={13} aria-hidden="true" />zu</>}
                    </span>
                  </button>
                );
              })}
              <button id="r-academy-k-pruefung" type="button" role="option" aria-selected={gewaehlt === "pruefung"} tabIndex={gewaehlt === "pruefung" ? 0 : -1}
                      className={`on-zeile r-academy-kzeile pruefung${gewaehlt === "pruefung" ? " an" : ""}${pruefungFrei || ohneStand ? "" : " zu"}`} style={{ ["--i" as any]: KAPITEL.length }} onClick={() => waehlen("pruefung")}>
                <span className="r-academy-nr" aria-hidden="true"><Award size={18} strokeWidth={1.5} /></span>
                <span className="on-zeile-text"><b>Abschlussprüfung</b><small>{ohneStand ? `Öffnet nach Kapitel ${KAPITEL.length}` : f.zertifiziert ? "Bestanden – Urkunde liegt bereit" : pruefungFrei ? "Offen – du kannst sie jetzt ablegen" : `Öffnet nach Kapitel ${KAPITEL.length}`}</small></span>
                <span className="on-zeile-meta">
                  {ohneStand ? null : f.zertifiziert ? <><i className="on-punkt-farbe gruen" aria-hidden="true" />bestanden</> : pruefungFrei ? <><i className="on-punkt-farbe blau" aria-hidden="true" />offen</> : <><Lock size={13} aria-hidden="true" />zu</>}
                </span>
              </button>
            </div>
          )}
        </div>

        <div className="on-arbeitsplatz-akte r-academy-akte" ref={akteRef} aria-live="polite">
          <button type="button" className="r-academy-zurueck r-academy-nur-handy" onClick={() => { setMobilAkte(false); zurZeile(`r-academy-k-${gewaehlt}`); }}><ChevronLeft size={16} aria-hidden="true" />Alle Kapitel</button>
          {f.laedt ? (
            // Solange geladen wird: auch rechts ein Platzhalter (nicht schon Inhalt, der gleich wieder umspringt).
            <div className="r-academy-akte-innen"><Skelett zeilen={4} hoehe={44} /></div>
          ) : gewaehltesKapitel ? (
            <KapitelAkte key={gewaehltesKapitel.key} k={gewaehltesKapitel} stand={stand} ohneStand={ohneStand} />
          ) : (
            <div className="r-academy-akte-innen on-akte-ein" key="pruefung">
              <span className="r-academy-auge">Abschlussprüfung</span>
              <h2 className="r-academy-akte-titel">Zertifizierter Bonitätsmanager</h2>
              <p className="r-academy-akte-text">
                {regeln ? `${regeln.fragen} Fragen aus dem Pool, ${regeln.sekundenJeFrage} Sekunden je Frage, bestanden ab ${Math.round(regeln.schwelle * 100)} %.` : "25 Fragen aus dem Pool, 45 Sekunden je Frage, bestanden ab 85 %."}
                {" "}Danach: Urkunde, Stufe „Zertifizierter Bonitätsmanager“ und 5 Prozentpunkte mehr Provision.
              </p>
              {ohneStand ? <p className="r-academy-status"><i className="on-punkt-farbe still" aria-hidden="true" />Dein Stand ist gerade nicht geladen. Oben: „Nochmal laden“.</p>
                : f.zertifiziert ? <p className="on-gut r-academy-gut"><Haken />Bestanden. Deine Urkunde liegt hier – und im Reiter „Prüfung“.</p>
                : pruefungFrei ? <p className="r-academy-status"><i className="on-punkt-farbe gruen" aria-hidden="true" />Offen – du kannst sie jetzt ablegen.</p>
                : <p className="r-academy-sperre"><Lock size={15} aria-hidden="true" />Öffnet, wenn alle {KAPITEL.length} Kapiteltests bestanden sind.</p>}
              {/* Die Urkunde steht hier immer, wenn es eine gibt — auch wenn die dunkle Kachel oben gerade ein neues Kapitel zeigt. */}
              {f.zertifikat && <Urkunde z={f.zertifikat} />}
              <div className="r-academy-knoepfe">
                <Link href="/agent/academy/pruefung" className={pruefungFrei && !f.zertifiziert ? "on-knopf" : "on-leise-knopf"}>Zur Abschlussprüfung<ArrowRight size={15} aria-hidden="true" /></Link>
              </div>
            </div>
          )}
        </div>
      </section>
      {/* 24.08.2026: Rundgang je Raum (E-063) — wie bisher erst, wenn der Stand geladen ist. */}
      {!f.laedt && <SeitenRundgang raum="academy" titel={RUNDGAENGE.academy.titel} schritte={RUNDGAENGE.academy.schritte} />}
    </Seite>
  );
}

/** Die Akte eines Kapitels auf der Übersicht: Stand, Schritte, Knöpfe — ohne Seitenwechsel. */
function KapitelAkte({ k, stand, ohneStand }: { k: KapitelVoll; stand: Fortschritt | null; ohneStand: boolean }) {
  const st = stand?.kapitel.find((x) => x.key === k.key);
  const frei = st?.frei ?? (stand ? k.nr === 1 : true);
  const istFertig = (s: SchrittVoll) => !!stand?.schritte.find((z) => z.kapitel === k.key && z.schritt === s.key && z.bestanden);
  const offen = k.schritte.find((s) => !istFertig(s)) ?? k.schritte[0];
  const fertigZahl = st?.fertigSchritte ?? inhaltSchritte(k).filter(istFertig).length;
  const gesamt = st?.gesamtSchritte ?? inhaltSchritte(k).length;
  const prozent = st?.prozent ?? 0;
  const ziel = st?.testBestanden ? k.schritte[0] : offen;
  return (
    <div className="r-academy-akte-innen on-akte-ein">
      <span className="r-academy-auge">Kapitel {k.nr} von {KAPITEL.length} · ca. {k.dauerMin} Min</span>
      <h2 className="r-academy-akte-titel">{k.titel}</h2>
      <p className="r-academy-akte-text">{k.untertitel}</p>
      {!frei && <p className="r-academy-sperre"><Lock size={15} aria-hidden="true" />Gesperrt. Erst den Test von Kapitel {k.nr - 1} bestehen – dann geht dieses Kapitel von selbst auf.</p>}
      {st?.testBestanden && <p className="on-gut r-academy-gut"><Haken />Bestanden{st.testPunkte != null && st.testGesamt != null ? ` – ${st.testPunkte} von ${st.testGesamt} richtig` : ""}. Jeden Schritt und den Test kannst du jederzeit wiederholen.</p>}
      {ohneStand ? (
        <p className="r-academy-status"><i className="on-punkt-farbe still" aria-hidden="true" />Dein Stand ist gerade nicht geladen – darum fehlen Haken und Prozent. Oben: „Nochmal laden“.</p>
      ) : (
        <div className="r-academy-fortschritt">
          <div className="r-academy-balken" aria-hidden="true"><i style={{ width: `${prozent}%` }} /></div>
          <span>{fertigZahl} von {gesamt} Schritten{st?.testBestanden ? " · Test bestanden" : ""} · {prozent}{" "}%</span>
        </div>
      )}
      {frei && (
        <div className="r-academy-knoepfe">
          <Link href={`/agent/academy/${k.key}/${ziel.key}`} className="on-knopf">{ohneStand || st?.testBestanden ? "Kapitel öffnen" : fertigZahl > 0 ? "Weiter lernen" : "Kapitel beginnen"}<ArrowRight size={15} aria-hidden="true" /></Link>
          <Link href={`/agent/academy/${k.key}/test`} className="on-leise-knopf"><ShieldCheck size={15} aria-hidden="true" />Kapiteltest</Link>
        </div>
      )}
      <ol className="r-academy-schrittliste" aria-label="Schritte">
        {k.schritte.map((s, i) => {
          const ok = istFertig(s);
          const inhalt = (
            <>
              <i aria-hidden="true">{ok ? <Check size={13} /> : s.art === "test" ? <ShieldCheck size={13} /> : UEBUNGS_ARTEN.has(s.art) ? <Play size={12} /> : <BookOpen size={12} />}</i>
              <span>{s.titel}</span>
              <small>{ok ? "erledigt" : s.art === "test" ? "Test" : UEBUNGS_ARTEN.has(s.art) ? "Übung" : `${Math.max(1, Math.ceil(s.minSekunden / 60))} Min`}</small>
            </>
          );
          return (
            <li key={s.key} style={{ ["--i" as any]: i }}>
              {frei ? <Link href={`/agent/academy/${k.key}/${s.key}`} className={`r-academy-sl${ok ? " fertig" : ""}`}>{inhalt}</Link>
                : <span className="r-academy-sl zu">{inhalt}</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

// ── Kapitel-Seite: B zum Lesen ────────────────────────────────────────────────────────────────────────────────
function KapitelKopf({ k, prozent }: { k: KapitelVoll; prozent: number }) {
  return (
    <header className="r-academy-kapkopf">
      <Link href="/agent/academy" className="r-academy-zurueck"><ChevronLeft size={16} aria-hidden="true" />Academy</Link>
      <div className="r-academy-kapkopf-zeile">
        <div className="r-academy-kapkopf-text">
          <span className="on-auge">Kapitel {k.nr} von {KAPITEL.length} · ca. {k.dauerMin} Min</span>
          <h1 className="on-titel">{k.titel}</h1>
          <p className="on-unter">{k.untertitel}</p>
        </div>
        <Ring prozent={prozent} groesse={84} beschriftung={`Kapitel zu ${prozent} Prozent geschafft`} />
      </div>
    </header>
  );
}

function KapitelSeite({ k, schrittKey, f }: { k: KapitelVoll; schrittKey?: string; f: F }) {
  const [, setLocation] = useLocation();
  const melden = useMeldung();
  const stand = f.stand;
  const kStand = stand?.kapitel.find((x) => x.key === k.key);
  const schrittIndex = Math.max(0, k.schritte.findIndex((s) => s.key === schrittKey));
  const schritt = k.schritte[schrittIndex];
  const istFertig = (s: SchrittVoll) => !!stand?.schritte.find((z) => z.kapitel === k.key && z.schritt === s.key && z.bestanden);
  const fertig = istFertig(schritt);
  const gesperrt = stand ? !kStand?.frei : false;
  // Gezählt wird wie überall in der Academy: die Schritte OHNE den Kapiteltest („Schritt 2 von 7“, dann „Kapiteltest“).
  const inhalt = inhaltSchritte(k);
  const schrittNr = schritt.art === "test" ? 0 : inhalt.indexOf(schritt) + 1;
  const schrittName = schrittNr ? `Schritt ${schrittNr} von ${inhalt.length}` : "Kapiteltest";

  // Öffnen + Lesezeit (serverseitig gemessen; hier nur die Anzeige)
  const [geoeffnetAm, setGeoeffnetAm] = useState<number | null>(null);
  const [rest, setRest] = useState(0);
  // Ein Hinweis (Restlesezeit, „erst die Übung“) ist kein Fehler: grauer Ton mit Warn-Punkt. Rot nur, wenn etwas schiefging.
  const [meldung, setMeldung] = useState<{ text: string; art: "fehler" | "hinweis" } | null>(null);
  const [oeffnenFehler, setOeffnenFehler] = useState(false);
  const [versuch, setVersuch] = useState(0);
  const [versuchLaeuft, setVersuchLaeuft] = useState(false);
  const versuchLaeuftRef = useRef(false); versuchLaeuftRef.current = versuchLaeuft;
  const [zeigenNr, setZeigenNr] = useState(0);
  const [sendet, setSendet] = useState(false);
  // Übung speichern: genau EIN Aufruf, auch bei Doppelklick; das letzte Ergebnis bleibt für „Nochmal speichern“ liegen
  // (Zeitleiste und Demo-Rundgang speichern von selbst — dort gibt es sonst keinen Knopf für einen zweiten Versuch).
  const [uebungSendet, setUebungSendet] = useState(false);
  const uebungSperre = useRef(false);
  const [nichtGespeichert, setNichtGespeichert] = useState<{ ergebnis: any } | null>(null);
  const weiterKnopf = useRef<HTMLButtonElement>(null);
  const [listeOffen, setListeOffen] = useState(false);
  const flaecheRef = useRef<HTMLElement>(null);
  const titelRef = useRef<HTMLHeadingElement>(null);
  const meldungRef = useRef<HTMLDivElement>(null);
  const istText = !UEBUNGS_ARTEN.has(schritt.art) && schritt.art !== "test";
  useEffect(() => {
    setMeldung(null); setGeoeffnetAm(null); setOeffnenFehler(false); setNichtGespeichert(null);
    if (!stand || gesperrt || schritt.art === "test") { setVersuchLaeuft(false); return; }
    const bereits = stand.schritte.find((z) => z.kapitel === k.key && z.schritt === schritt.key);
    if (bereits?.bestanden) { setVersuchLaeuft(false); return; }
    let an = true;
    // Geht das Öffnen schief, läuft keine Lesezeit. Das steht dann oben im Schritt (mit „Nochmal versuchen“), unten über
    // „Weiter“ UND als Meldung im Bild — niemand liest minutenlang, ohne dass die Zeit zählt.
    const scheitern = (t: string) => { setVersuchLaeuft(false); setMeldung({ text: t, art: "fehler" }); setOeffnenFehler(true); melden(t, "fehler"); };
    schrittOeffnen(k.key, schritt.key)
      .then((r) => {
        if (!an) return;
        const nachVersuch = versuchLaeuftRef.current;
        if (r.ok && r.geoeffnetAm) { setVersuchLaeuft(false); setGeoeffnetAm(new Date(r.geoeffnetAm).getTime()); if (nachVersuch) melden(istText ? "Der Schritt ist geöffnet – die Lesezeit läuft jetzt." : "Der Schritt ist geöffnet."); }
        else if (!r.ok) scheitern(`${r.error || "Der Schritt ließ sich nicht öffnen."}${istText ? " Ohne Öffnen läuft die Lesezeit nicht." : ""}`);
        else setVersuchLaeuft(false);
      })
      .catch(() => { if (an) scheitern(istText ? "Keine Verbindung zum Server – die Lesezeit läuft erst, wenn der Schritt geöffnet ist." : "Keine Verbindung zum Server – der Schritt ist noch nicht geöffnet."); });
    return () => { an = false; };
  }, [k.key, schritt.key, !!stand, gesperrt, versuch]); // eslint-disable-line react-hooks/exhaustive-deps
  const nochmalOeffnen = () => { if (versuchLaeuft) return; setVersuchLaeuft(true); setVersuch((v) => v + 1); };
  useEffect(() => {
    if (!istText || fertig || geoeffnetAm === null) { setRest(0); return; }
    const tick = () => setRest(Math.max(0, schritt.minSekunden - Math.floor((Date.now() - geoeffnetAm) / 1000)));
    tick(); const i = setInterval(tick, 1000); return () => clearInterval(i);
  }, [istText, fertig, geoeffnetAm, schritt.minSekunden]);
  // Lädt der Stand nicht (beim Öffnen oder beim Nachladen nach dem Speichern): Karte oben UND Meldung im Bild —
  // wer gerade unten am „Weiter“ steht, sieht die Karte oben nicht.
  useEffect(() => { if (f.fehler) melden(`${f.fehler} Oben auf der Seite: „Nochmal laden“.`, "fehler"); }, [f.fehler]); // eslint-disable-line react-hooks/exhaustive-deps

  // Ist die Lesezeit um, stimmt der Hinweis „Noch 1:35 …“ nicht mehr — er verschwindet, „Weiter“ ist jetzt frei.
  const restVorher = useRef(0);
  useEffect(() => {
    if (restVorher.current > 0 && rest === 0) setMeldung((m) => (m?.art === "hinweis" ? null : m));
    restVorher.current = rest;
  }, [rest]);

  // Schrittwechsel: den neuen Schritt oben ins Bild holen und die Überschrift fokussieren (beim Öffnen des Kapitels
  // beginnt die Seite ohnehin oben). Am Handy klappt die Schrittwahl wieder zu.
  const erstesMal = useRef(true);
  useEffect(() => {
    setListeOffen(false);
    if (erstesMal.current) { erstesMal.current = false; return; }
    obenInsBild(flaecheRef.current);
    titelRef.current?.focus({ preventScroll: true });
  }, [schritt.key]);
  // Ein Hinweis nach einer Aktion (Restzeit, Fehler beim Speichern) muss im Bild stehen — auch wenn ihn die Pfeiltaste
  // ausgelöst hat. Er steht direkt über dem Weiter-Knopf; dorthin rollen (nicht beim bloßen Öffnen eines Schritts).
  const fehlerZeigen = useCallback((t: string, art: "fehler" | "hinweis" = "fehler") => { setMeldung({ text: t, art }); setOeffnenFehler(false); setZeigenNr((n) => n + 1); }, []);
  useEffect(() => { if (zeigenNr) zeigeFehler(meldungRef.current); }, [zeigenNr]);

  const geh = useCallback((i: number) => { const z = k.schritte[Math.max(0, Math.min(k.schritte.length - 1, i))]; if (z) setLocation(`/agent/academy/${k.key}/${z.key}`); }, [k, setLocation]);

  /** Text-Schritt abschließen (Server prüft Mindestlesezeit) und weitergehen. */
  const weiter = useCallback(async () => {
    if (sendet) return;
    if (fertig || schritt.art === "test") { if (schrittIndex < k.schritte.length - 1) geh(schrittIndex + 1); else setLocation("/agent/academy"); return; }
    if (!istText) { fehlerZeigen("Schließ zuerst die Übung ab – dann geht es weiter.", "hinweis"); return; }
    setSendet(true);
    let r: Awaited<ReturnType<typeof schrittFertig>>;
    try { r = await schrittFertig(k.key, schritt.key); }
    catch { setSendet(false); const t = "Keine Verbindung zum Server – der Schritt ist noch nicht gespeichert. Bitte noch einmal."; fehlerZeigen(t); melden(t, "fehler"); return; }
    setSendet(false);
    if (!r.ok) { if (r.restSekunden) fehlerZeigen(`Noch ${mmss(r.restSekunden)} – der Schritt gilt erst nach der Mindestlesezeit als gelesen.`, "hinweis"); else fehlerZeigen(r.error || "Nicht gespeichert."); return; }
    await f.neu();
    if (schrittIndex < k.schritte.length - 1) geh(schrittIndex + 1);
  }, [sendet, fertig, schritt, istText, k, schrittIndex, geh, setLocation, f, melden, fehlerZeigen]);

  const uebungFertig = useCallback(async (ergebnis: any) => {
    if (uebungSperre.current) return;
    uebungSperre.current = true; setUebungSendet(true);
    try {
      let r: Awaited<ReturnType<typeof schrittFertig>>;
      try { r = await schrittFertig(k.key, schritt.key, { ergebnis }); }
      catch { const t = "Keine Verbindung zum Server – die Übung ist noch nicht gespeichert."; setNichtGespeichert({ ergebnis }); fehlerZeigen(t); melden(t, "fehler"); return; }
      if (!r.ok) { const t = r.error || "Nicht gespeichert."; setNichtGespeichert({ ergebnis }); fehlerZeigen(t); melden(t, "fehler"); return; }
      setMeldung(null); setNichtGespeichert(null); await f.neu();
      melden("Übung gespeichert. Mit „Weiter“ geht es zum nächsten Schritt.");
      // „Übung abschließen“ ist jetzt weg — der Fokus geht auf „Weiter“, wenn er sonst im Nichts läge.
      window.setTimeout(() => { const a = document.activeElement; if (!a || a === document.body) weiterKnopf.current?.focus({ preventScroll: true }); }, 0);
    } finally { uebungSperre.current = false; setUebungSendet(false); }
  }, [k.key, schritt.key, f, melden, fehlerZeigen]);

  /** Kapiteltest speichern. true/false = bestanden/nicht bestanden; null = NICHT gespeichert (der Test bleibt offen). */
  const testErgebnis = useCallback(async (punkte: number, gesamt: number): Promise<boolean | null> => {
    let r: Awaited<ReturnType<typeof schrittFertig>>;
    try { r = await schrittFertig(k.key, "test", { punkte, gesamt }); }
    catch { const t = "Keine Verbindung zum Server – dein Test ist noch nicht gespeichert. Bitte noch einmal abgeben."; fehlerZeigen(t); melden(t, "fehler"); return null; }
    if (!r.ok) { const t = `${r.error || "Nicht gespeichert."} Deine Antworten bleiben stehen – bitte noch einmal abgeben.`; fehlerZeigen(t); melden(r.error || "Der Test ist noch nicht gespeichert.", "fehler"); return null; }
    setMeldung(null);
    await f.neu();
    if (r.bestanden) melden(k.nr < KAPITEL.length ? `Kapitel ${k.nr} bestanden – Kapitel ${k.nr + 1} ist frei.` : `Kapitel ${k.nr} bestanden.`);
    return !!r.bestanden;
  }, [k.key, k.nr, f, melden, fehlerZeigen]);

  // Tastatur ←/→ — nur auf Lese-Schritten (und erledigten Übungen). Still, solange ein Knopf, Link oder Feld den
  // Fokus hat, ein Fenster offen ist (Rundgang, Suche ⌘K, Dialog) oder im Kapiteltest: dort gingen Antworten verloren.
  const weiterRef = useRef(weiter); weiterRef.current = weiter;
  const tastenErlaubt = schritt.art !== "test" && (istText || fertig);
  useEffect(() => {
    if (!tastenErlaubt) return;
    const auf = (e: KeyboardEvent) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      if (t?.closest?.("button, a, [role='option'], [role='listbox'], [role='tab'], summary")) return;
      if (document.querySelector("[role='dialog'], .ru-karte, .on-suche")) return;
      if (e.key === "ArrowRight") { e.preventDefault(); weiterRef.current(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); if (schrittIndex > 0) geh(schrittIndex - 1); }
    };
    window.addEventListener("keydown", auf); return () => window.removeEventListener("keydown", auf);
  }, [schrittIndex, geh, tastenErlaubt]);

  const weiterErlaubt = fertig || schritt.art === "test" || (istText && rest === 0 && geoeffnetAm !== null);
  const letzter = schrittIndex === k.schritte.length - 1;
  const testStand = stand?.schritte.find((z) => z.kapitel === k.key && z.schritt === "test");
  const fertigInhalt = inhalt.filter(istFertig).length;
  // Der Lernstand fehlt (Ladefehler): Karte oben mit „Nochmal laden“. Mit altem Stand bleibt alles lesbar.
  const ladeFehler = f.fehler && !f.laedt ? (
    <LadeFehler titel="Dein Lernstand ließ sich gerade nicht laden."
                text={stand ? `${f.fehler} Du siehst den zuletzt geladenen Stand – lad neu, damit Haken und Lesezeit stimmen.` : `${f.fehler} Ohne deinen Stand läuft keine Lesezeit, und „Weiter“ bleibt grau.`}
                nochmal={f.neu} />
  ) : null;

  if (stand && gesperrt) return (
    <Seite className="r-academy">
      <KapitelKopf k={k} prozent={0} />
      {ladeFehler}
      <section className="on-karte r-academy-gesperrt">
        <div className="on-leer">
          <span className="on-leer-zeichen" aria-hidden="true"><Lock size={18} strokeWidth={1.75} /></span>
          <b>Kapitel {k.nr} ist noch gesperrt.</b>
          <p>Besteh zuerst den Test von Kapitel {k.nr - 1}. Dann geht dieses Kapitel von selbst auf.</p>
          <Link href="/agent/academy" className="on-leise-knopf"><ArrowLeft size={15} aria-hidden="true" />Zur Übersicht</Link>
        </div>
      </section>
    </Seite>
  );

  return (
    <Seite className="r-academy r-academy-kapitel">
      <KapitelKopf k={k} prozent={kStand?.prozent ?? 0} />
      {ladeFehler}

      <button type="button" className="r-academy-schrittwahl" aria-expanded={listeOffen} aria-controls="r-academy-schritte" onClick={() => setListeOffen(!listeOffen)}>
        <span>{schrittName}</span>
        <b>{schritt.titel}</b>
        <ChevronDown size={18} aria-hidden="true" />
      </button>

      <div className="r-academy-lesen">
        <nav id="r-academy-schritte" className={`r-academy-schritte${listeOffen ? " offen" : ""}`} aria-label="Schritte dieses Kapitels">
          <p className="r-academy-schritte-kopf"><span>Schritte</span><span>{fertigInhalt} von {inhalt.length} · Test {testStand?.bestanden ? "bestanden" : "offen"}</span></p>
          <ol>
            {k.schritte.map((s, i) => {
              const ok = istFertig(s); const an = i === schrittIndex; const testGesperrt = s.art === "test" && !kStand?.uebungenFertig;
              return (
                <li key={s.key}>
                  <Link href={`/agent/academy/${k.key}/${s.key}`} aria-current={an ? "step" : undefined} title={s.titel}
                        className={`r-academy-sl${an ? " an" : ""}${ok ? " fertig" : ""}${testGesperrt ? " zu" : ""}`}>
                    <i aria-hidden="true">{ok ? <Check size={13} /> : s.art === "test" ? (testGesperrt ? <Lock size={12} /> : <ShieldCheck size={13} />) : UEBUNGS_ARTEN.has(s.art) ? <Play size={12} /> : <BookOpen size={12} />}</i>
                    <span>{s.titel}</span>
                    {s.minSekunden > 0 && !ok && <small>{Math.ceil(s.minSekunden / 60)} Min</small>}
                    {ok && <small className="on-nur-leser">erledigt</small>}
                  </Link>
                </li>
              );
            })}
          </ol>
        </nav>

        <article ref={flaecheRef} className="on-karte r-academy-flaeche" aria-labelledby="r-academy-schritt-titel">
          {/* key: Beim Schrittwechsel blendet der ganze Kopf weich ein (nicht nur der Inhalt darunter). */}
          <div className="r-academy-schritt-kopf" key={`kopf-${schritt.key}`}>
            <span className={`r-academy-auge${fertig ? "" : " nur-zaehler"}`}>
              <span className="r-academy-schritt-zaehler">{schrittName}</span>
              {fertig && <span className="on-marke-chip r-academy-chip"><i className="on-punkt-farbe gruen" aria-hidden="true" />abgeschlossen</span>}
            </span>
            <h2 id="r-academy-schritt-titel" ref={titelRef} tabIndex={-1} className="r-academy-schritt-titel">{schritt.titel}</h2>
            {(oeffnenFehler || versuchLaeuft) && (
              <div className="r-academy-kopf-hinweis" role="status">
                <i className="on-punkt-farbe rot" aria-hidden="true" />
                <span>{istText ? "Die Lesezeit läuft noch nicht – der Schritt ist nicht geöffnet." : "Der Schritt ist noch nicht geöffnet."}</span>
                <button type="button" className="on-leise-knopf klein" disabled={versuchLaeuft} aria-busy={versuchLaeuft || undefined} onClick={nochmalOeffnen}>{versuchLaeuft ? "Öffnet …" : "Nochmal versuchen"}</button>
              </div>
            )}
            {schritt.inhalt.einleitung && <p className="r-academy-einleitung">{schritt.inhalt.einleitung}</p>}
          </div>

          <div className="r-academy-inhalt" key={`inhalt-${schritt.key}`}>
            {schritt.art === "test" ? (
              <KapitelTest key={k.key} fragen={k.test} schwelle={stand?.testSchwelle ?? 0.8} gesperrt={!kStand?.uebungenFertig} bestanden={!!testStand?.bestanden} letztePunkte={testStand?.punkte != null && testStand?.gesamt != null ? { punkte: testStand.punkte, gesamt: testStand.gesamt } : null} onErgebnis={testErgebnis} />
            ) : (
              <>
                {schritt.inhalt.bloecke && <Bloecke bloecke={schritt.inhalt.bloecke} />}
                {schritt.inhalt.uebung && <UebungAnsicht key={schritt.key} uebung={schritt.inhalt.uebung} fertig={fertig} sendet={uebungSendet} onFertig={uebungFertig} />}
              </>
            )}
          </div>

          {meldung && (
            <div className={`r-academy-meldung${meldung.art === "hinweis" ? " hinweis" : ""}`} ref={meldungRef}>
              {meldung.art === "hinweis"
                ? <p className="r-academy-meldung-text" role="status">{meldung.text}</p>
                : <p className="on-fehlertext" role="alert">{meldung.text}</p>}
              {nichtGespeichert && meldung.art === "fehler" && !oeffnenFehler && <button type="button" className="on-leise-knopf klein" disabled={uebungSendet} aria-busy={uebungSendet || undefined} onClick={() => void uebungFertig(nichtGespeichert.ergebnis)}>{uebungSendet ? "Speichert …" : "Nochmal speichern"}</button>}
              {oeffnenFehler && <button type="button" className="on-leise-knopf klein" disabled={versuchLaeuft} onClick={nochmalOeffnen}>{versuchLaeuft ? "Öffnet …" : "Nochmal versuchen"}</button>}
            </div>
          )}

          <div className="r-academy-nav">
            <button type="button" className="on-leise-knopf" disabled={schrittIndex === 0} onClick={() => geh(schrittIndex - 1)}><ArrowLeft size={15} aria-hidden="true" />Zurück</button>
            <div className="r-academy-nav-mitte">
              {!stand && !f.laedt ? <span className="r-academy-lesezeit"><i className="on-punkt-farbe rot" aria-hidden="true" />Stand nicht geladen – oben „Nochmal laden“</span>
                : <>
                  {istText && !fertig && geoeffnetAm !== null && (rest > 0
                    ? <span className="r-academy-lesezeit"><Clock size={14} aria-hidden="true" />Noch {mmss(rest)} lesen</span>
                    : <span className="r-academy-lesezeit ok"><Check size={14} aria-hidden="true" />Gelesen – weiter</span>)}
                  {istText && !fertig && geoeffnetAm === null && oeffnenFehler && <span className="r-academy-lesezeit"><i className="on-punkt-farbe rot" aria-hidden="true" />Lesezeit läuft noch nicht</span>}
                  {!istText && schritt.art !== "test" && !fertig && <span className="r-academy-lesezeit">Übung abschließen, dann weiter</span>}
                </>}
              {tastenErlaubt && <small className="r-academy-tastatur">Tastatur: ← →</small>}
            </div>
            {letzter && (fertig || testStand?.bestanden)
              ? <Link href="/agent/academy" className="on-knopf r-academy-fertig-knopf" aria-label="Kapitel fertig – zur Übersicht"><Check size={15} aria-hidden="true" /><span className="r-academy-nur-rechner">Kapitel fertig – zur Übersicht</span><span className="r-academy-nur-handy-text">Zur Übersicht</span></Link>
              // Auf dem Test-Schritt führt der Knopf aus dem Test hinaus — darum nur leise; der Hauptknopf dort ist „Test abgeben“.
              : <button ref={weiterKnopf} type="button" className={schritt.art === "test" ? "on-leise-knopf" : "on-knopf"} disabled={!weiterErlaubt || sendet} onClick={weiter}>{sendet ? "Speichert …" : letzter ? "Zur Übersicht" : "Weiter"}<ArrowRight size={15} aria-hidden="true" /></button>}
          </div>
        </article>
      </div>
      {/* 24.08.2026: Rundgang je Raum (E-063). */}
      <SeitenRundgang raum="academy" titel={RUNDGAENGE.academy.titel} schritte={RUNDGAENGE.academy.schritte} />
    </Seite>
  );
}

function UebungAnsicht({ uebung, fertig, sendet, onFertig }: { uebung: NonNullable<SchrittVoll["inhalt"]["uebung"]>; fertig: boolean; sendet: boolean; onFertig: (e: any) => void }) {
  switch (uebung.art) {
    case "zeitleiste": return <Zeitleiste stationen={uebung.stationen} fertig={fertig} onFertig={onFertig} />;
    case "rundgang": return <Rundgang stationen={uebung.stationen} fertig={fertig} onFertig={onFertig} />;
    case "wortpruefer": return <Wortpruefer aufgaben={uebung.aufgaben} fertig={fertig} sendet={sendet} onFertig={onFertig} />;
    case "einwand": return <EinwandTrainer einwaende={uebung.einwaende} fertig={fertig} sendet={sendet} onFertig={onFertig} />;
    case "simulator": return <Simulator fertig={fertig} onFertig={onFertig} />;
    case "rechner": return <Rechner rechner={uebung.rechner} aufgabe={uebung.aufgabe} fertig={fertig} sendet={sendet} onFertig={onFertig} />;
    case "uebung": return <UebungGefuehrt raum={uebung.raum} schritte={uebung.schritte} frage={uebung.frage} fertig={fertig} sendet={sendet} onFertig={onFertig} />;
    case "fall": return <FallStudie fall={uebung.fall} fertig={fertig} sendet={sendet} onFertig={onFertig} />;
    default: return null;
  }
}

// ── Prüfungs-Seite ────────────────────────────────────────────────────────
function PruefungSeite({ f, leitung }: { f: F; leitung: boolean }) {
  const stand = f.stand;
  const [laeuft, setLaeuft] = useState(false);
  const regeln = stand?.pruefung.regeln;
  return (
    <Seite className="r-academy r-academy-pruefung">
      {/* Während der Prüfung: keine Reiter (keine Ablenkung), aber ein Weg zurück — die Prüfung läuft im Server weiter
          und lässt sich mit „Laufende Prüfung fortsetzen“ wieder aufnehmen. */}
      <AcademyKopf aktiv="pruefung" leitung={leitung} ohneReiter={laeuft} auge="Academy · Abschlussprüfung" titel="Zertifizierter Bonitätsmanager"
                   zurueck={laeuft ? <ZurueckPille href="/agent/academy" text="Ausbildung" hilfe="Die Prüfung läuft weiter – mit „Laufende Prüfung fortsetzen“ kommst du zurück." /> : undefined}
                   unter={laeuft ? "Die Prüfung läuft. Eine Frage nach der anderen – die Uhr steht oben in der Karte. Gehst du zurück, läuft die Gesamtzeit weiter."
                     : `${regeln?.fragen ?? 25} situative Fragen, ${regeln?.sekundenJeFrage ?? 45} Sekunden je Frage, bestanden ab ${Math.round((regeln?.schwelle ?? 0.85) * 100)} Prozent. Bestanden: Urkunde und 5 Prozentpunkte mehr Provision.`} />
      <div className="r-academy-pr-rahmen">
        {f.laedt ? <Skelett zeilen={2} hoehe={120} />
          : !stand ? <LadeFehler titel="Dein Lernstand ließ sich gerade nicht laden." text={`${f.fehler || "Der Stand konnte nicht geladen werden."} Ohne ihn lässt sich die Prüfung nicht starten.`} nochmal={f.neu} />
          : <Pruefung lage={stand.pruefung} zertifikat={stand.zertifikat} onNeu={f.neu} onLauf={setLaeuft} />}
      </div>
    </Seite>
  );
}

// ── Leitfäden: B (Gespräche links, Leitfaden rechts) ──────────────────────
function LeitfaedenSeite({ leitung }: { leitung: boolean }) {
  // ── VIER GESPRAECHE, DANN DIE SITUATION (27.08.2026, Team-Punkt 14) ──────
  // „Mitarbeiter wissen nicht mehr eindeutig, welchen Leitfaden sie wann
  // verwenden sollen." Vorher standen alle Stufen als flache Reihe. Jetzt ist
  // die erste Frage die, die am Telefon immer beantwortbar ist: WELCHES
  // Gespraech fuehre ich? Danach erst die Situation darin. Die Texte selbst
  // sind unveraendert.
  const melden = useMeldung();
  const [gespraechArt, setGespraechArt] = useState(GESPRAECHE[0].art);
  const [aktivKey, setAktivKey] = useState<string | null>(null);
  const [lang, setLang] = useState(false);
  const [kopiert, setKopiert] = useState(false);
  const [kopierFehler, setKopierFehler] = useState(false);
  const [mobilAkte, setMobilAkte] = useState(false);
  const akteRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);
  const knoepfeRef = useRef<HTMLDivElement>(null);
  const imGespraech = LEITFAEDEN.filter((x) => x.gespraech === gespraechArt);
  const l = imGespraech.find((x) => x.key === aktivKey) ?? imGespraech[0];
  const gruppe = GESPRAECHE.find((g) => g.art === gespraechArt)!;
  const kopieren = async () => {
    setKopierFehler(false);
    if (await inZwischenablage(leitfadenKurzText(l))) { setKopiert(true); setTimeout(() => setKopiert(false), 1800); melden("Kurzfassung kopiert – du kannst sie jetzt einfügen."); }
    else { setKopierFehler(true); melden("Kopieren ging nicht – markier die Kurzfassung und kopier sie von Hand.", "fehler"); }
  };
  const zeigen = () => { if (istHandy()) setMobilAkte(true); requestAnimationFrame(() => obenInsBild(akteRef.current)); };
  // Die Langfassung geht unter den Knöpfen auf. Liegt sie zu tief, rückt die Knopfreihe nach oben: „Langfassung ausblenden“
  // bleibt sichtbar, direkt darunter beginnt der Text.
  useEffect(() => { if (lang) requestAnimationFrame(() => { const el = langRef.current; if (el && el.getBoundingClientRect().top > window.innerHeight * 0.55) knoepfeRef.current?.scrollIntoView({ block: "start", behavior: ohneBewegung() ? "auto" : "smooth" }); }); }, [lang]);
  const KURZ: Record<string, string> = { vertrieb_antrag: "Vertrieb · mit Antrag", vertrieb_lead: "Vertrieb · Lead", onboarding: "Startgespräch", collections: "Collections" };
  return (
    <Seite className="r-academy r-academy-leitfaeden">
      <AcademyKopf aktiv="leitfaeden" leitung={leitung} auge="Academy · Leitfäden" titel="Vier Gespräche – kurz und kopierbar."
                   unter="Erst wählen, welches Gespräch du führst. Dann die Lage darin. Die ausführlichen Fassungen als PDF liegen unter „Skripte“." />
      <section className={`on-arbeitsplatz r-academy-platz${mobilAkte ? " akte-offen" : ""}`} aria-label="Leitfäden">
        <div className="on-arbeitsplatz-liste r-academy-liste">
          <header className="r-academy-liste-kopf">
            <div><h2>Welches Gespräch?</h2><p>Kunden siezen, keine Garantie, erste Zahlung immer direkt, Termin sofort aus deiner Availability.</p></div>
          </header>
          <div className="on-liste" role="listbox" aria-label="Gespräche">
            {GESPRAECHE.map((g, i) => {
              const an = g.art === gespraechArt; const lagen = LEITFAEDEN.filter((x) => x.gespraech === g.art).length;
              return (
                <button key={g.art} id={`r-academy-g-${g.art}`} type="button" role="option" aria-selected={an} className={`on-zeile r-academy-kzeile${an ? " an" : ""}`} style={{ ["--i" as any]: i }}
                        onClick={() => { setGespraechArt(g.art); setAktivKey(null); setLang(false); zeigen(); }}>
                  <span className="r-academy-nr" aria-hidden="true">{i + 1}</span>
                  <span className="on-zeile-text"><b>{KURZ[g.art] ?? g.titel}</b><small>{g.frage}</small></span>
                  <span className="on-zeile-meta">{lagen > 1 ? `${lagen} Lagen` : "1 Lage"}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="on-arbeitsplatz-akte r-academy-akte" ref={akteRef} aria-live="polite">
          <button type="button" className="r-academy-zurueck r-academy-nur-handy" onClick={() => { setMobilAkte(false); zurZeile(`r-academy-g-${gespraechArt}`); }}><ChevronLeft size={16} aria-hidden="true" />Alle Gespräche</button>
          <div className="r-academy-akte-innen on-akte-ein" key={l.key}>
            <span className="r-academy-auge">{gruppe.titel}</span>
            <h2 className="r-academy-akte-titel">{l.titel}</h2>
            {imGespraech.length > 1 && (
              <div className="r-academy-lagen">
                <span className="r-academy-feldname" id="r-academy-lage-name">Lage im Gespräch</span>
                <div className="on-wahl" role="group" aria-labelledby="r-academy-lage-name">
                  {imGespraech.map((x) => (
                    <button key={x.key} type="button" aria-pressed={x.key === l.key} onClick={() => { setAktivKey(x.key); setLang(false); }}>{x.situation}</button>
                  ))}
                </div>
              </div>
            )}
            <div className="r-academy-wann-ziel">
              <div><small>Wann</small><p>{l.wann}</p></div>
              <div><small>Ziel</small><p>{l.ziel}</p></div>
            </div>
            <ol className="r-academy-kurz">{l.kurz.map((k, i) => <li key={i} style={{ ["--i" as any]: i }}>{k}</li>)}</ol>
            <div className="r-academy-merk"><BookOpen size={18} strokeWidth={1.75} aria-hidden="true" /><p>{l.merke}</p></div>
            {/* Der Fehler steht direkt ÜBER „Kurzfassung kopieren“ — darunter lägen am Handy noch zwei weitere Knöpfe. */}
            {kopierFehler && <p className="on-fehlertext" role="alert">Dein Browser erlaubt das Kopieren gerade nicht. Markier die Kurzfassung oben und kopier sie von Hand.</p>}
            <div className="r-academy-knoepfe r-academy-lf-knoepfe" ref={knoepfeRef}>
              <button type="button" className="on-knopf" onClick={kopieren}>{kopiert ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}{kopiert ? "Kopiert" : "Kurzfassung kopieren"}</button>
              <button type="button" className="on-leise-knopf" aria-expanded={lang} onClick={() => setLang(!lang)}>{lang ? "Langfassung ausblenden" : "Langfassung zeigen"}</button>
              <Link href={`/agent/academy/gespraech/${l.schrittKey}`} className="on-leise-knopf"><GraduationCap size={15} aria-hidden="true" />Im Kapitel üben</Link>
            </div>
            {lang && <div ref={langRef} className="r-academy-lang"><Bloecke bloecke={[{ art: "leitfaden", phasen: l.phasen }]} /></div>}
          </div>
        </div>
      </section>
      {/* Bewusst ohne Seiten-Rundgang (wie vor E-567): Die Leitfäden öffnet man oft mitten im Anruf (Link aus der Akte) —
          dort darf sich keine Erklärung von selbst darüberlegen. Der Rundgang „academy“ erklärt Ausbildung und Prüfung. */}
    </Seite>
  );
}

export { KAPITEL };
export type { Fortschritt, KapitelStand };
