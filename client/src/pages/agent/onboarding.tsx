import { useState, useEffect, useCallback, useRef, type ReactNode } from "react";
import { ShieldCheck, ScrollText, FileSignature, Check, ChevronLeft, Lock, AlertTriangle, LogOut, RefreshCw, X, ArrowRight, ArrowDown, PenLine, Type } from "lucide-react";
import { api, fmtD, fmtTime } from "./shared";
// 13.09.2026: Die Leinwand liegt jetzt in components/agent/SignaturPad.tsx —
// der Abschluss der Mitarbeiterzeit (Kündigung unterschreiben) nutzt dieselbe.
import SignaturePad from "@/components/agent/SignaturPad";
import { Zahl, zeigeFehler, ohneBewegung, istHandy } from "./office-neu/bausteine";
import "@/styles/office-raum-eintritt.css";

// ============================================================================
// Onboarding-Gate (Prompt 1) — Pflicht-Flow beim Login.
// Schritt 1: Zustimmung (3 Blöcke, je Checkbox + ausklappbarer Volltext).
// Schritt 2: personalisierter Vertrag (Prompt 2) lesen → digital unterschreiben.
// Nicht wegklickbar, zentriert/modern, mobil als Vollbild-Flow (ab 380 px).
// Erst wenn beides erledigt ist → onComplete() (Portal wird freigeschaltet).
//
// ── E-567 (09.12.2026): im neuen Office-Stil — Präfix .r-eintritt- (styles/office-raum-eintritt.css) ─────────
// Justin: „Mischung aus B und C … nichts Blaues … jeder Knopf, jedes Eingabefeld … achte auf Scrollfehler“.
// VORHER: blaue Schritt-Leiste, blaue Haken und Knöpfe, klebender Kopf, Akkordeon. Ein Fehler beim Zustimmen blieb
//   stumm (kein Wort), „Vertrag wird vorbereitet“ war eine Sackgasse ohne Knopf, im ganzen Gate gab es kein Abmelden,
//   nach einem Netzfehler stand „Wird signiert …“ für immer da, und eine Fehlantwort beim Laden ließ die Seite abstürzen.
// NACHHER: großer dünner Titel und zwei Kacheln mit je einer dünnen Zahl (C: Schritt 1 „x/3 bestätigt“, Schritt 2
//   „x % gelesen“; der aktuelle Schritt ist die EINE dunkle Stelle und sagt „Als Nächstes“). Darunter der Arbeitsplatz
//   (B): links die Hinweise, rechts der gewählte Hinweis mit Volltext und Haken (Handy: Liste → Hinweis mit „Alle
//   Hinweise“); nach jedem Haken steht der nächste offene Hinweis da. Schritt 2: links der Vertrag mit Lese-Balken,
//   rechts die Unterschrift mit der Liste „Das fehlt noch“. Jede Rückmeldung steht im Bild (eigene Meldung unten, am
//   Handy oben — das Gate liegt außerhalb des Office-Rahmens, useMeldung wirkt hier nicht) UND an der Stelle (Fehler
//   am Haken bzw. am Knopf, zeigeFehler). Neu: „Neu prüfen“ (dieselbe Abfrage noch einmal), „Abmelden“
//   (POST /agent/logout, dann /agent — das Gate lässt den Pfad durch), Ladefehler mit „Erneut versuchen“.
//   Logik unverändert: dieselben Aufrufe (Pfad, Methode, Körper), die canSign-Regel, Lesen bis zum Ende,
//   Reihenfolge A → B, onSigned = load() + onComplete().
// ============================================================================

interface DocMeta { key: string; title: string; version: number; summary: string; html: string; }
interface StatusDoc { key: string; title: string; version: number; accepted: boolean; acceptedAt: string | null; }
interface OnbStatus {
  complete: boolean;
  consent: { complete: boolean; docs: StatusDoc[] };
  contract: { complete: boolean; hasActiveTemplate: boolean; templateVersion: number | null; signedAt: string | null; contractId: number | null };
}
interface ContractInfo { hasActiveTemplate: boolean; templateVersion: number | null; title: string | null; html: string | null; missing: string[]; }

const DOC_ICON: Record<string, typeof ShieldCheck> = {
  datenschutz: ShieldCheck,
  verhalten: AlertTriangle,
  nutzung: ScrollText,
};

// ── E-567: Meldungen, die immer im Bild stehen (wie im Office-Rahmen, hier ohne Rahmen) ──
type MeldungArt = "gut" | "fehler" | "info";
type Melden = (text: string, art?: MeldungArt) => void;
interface Meldung { id: number; text: string; art: MeldungArt; geht: boolean }

const VERBINDUNG = "Keine Verbindung. Prüf dein Internet und versuch es noch einmal.";
/** Ein nacktes „Serverfehler“ sagt nicht, was man tun soll — dann mit dem nächsten Schritt. Andere Texte bleiben wörtlich. */
const mitHinweis = (t: string) => (/^\s*serverfehler\s*$/i.test(t) ? "Serverfehler – bitte gleich noch einmal versuchen." : t);
const sanft = (): ScrollBehavior => (ohneBewegung() ? "auto" : "smooth");
const zahlWort = (n: number) => (n === 3 ? "drei" : n === 2 ? "zwei" : String(n));

/** Erst handeln, wenn React neu gezeichnet hat. */
const nachDemZeichnen = (f: () => void) => window.requestAnimationFrame(() => window.requestAnimationFrame(f));

/** Bringt einen Bereich ins Bild und lässt ihn kurz aufleuchten — „Als Nächstes“ zeigt so, wohin es geht. */
function hinUndZeigen(el: HTMLElement | null, block: ScrollLogicalPosition = "nearest") {
  if (!el) return;
  // Läuft noch der Eintritt der Karte, misst der Bildlauf sie ein paar Pixel zu tief — also erst beenden.
  el.getAnimations().forEach((a) => { try { a.finish(); } catch { /* endlose Bewegung – egal */ } });
  el.scrollIntoView({ block, behavior: sanft() });
  el.classList.remove("ruf");
  void el.offsetWidth; // Aufleuchten neu starten
  el.classList.add("ruf");
  window.setTimeout(() => el.classList.remove("ruf"), 1100);
}

export default function OnboardingGate({ onComplete }: { onComplete: () => void }) {
  const [status, setStatus] = useState<OnbStatus | null>(null);
  const [documents, setDocuments] = useState<DocMeta[]>([]);
  const [contract, setContract] = useState<ContractInfo | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Dieselbe Abfrage wie bisher. E-567: Sie gibt ihre Antwort zurück („Neu prüfen“ sagt, was dabei herauskam), und
  // ein Netzfehler beendet das Laden (vorher drehte das Ladebild für immer).
  const holen = useCallback(() => {
    return api("/agent/onboarding").then((r) => {
      if (r.ok) {
        setStatus(r.json.status);
        setDocuments(r.json.documents || []);
        setContract(r.json.contract || null);
        if (r.json.status?.complete) onComplete();
      }
      setLoaded(true);
      return r as { ok: boolean; status: number; json: any };
    }, () => { setLoaded(true); return null; });
  }, [onComplete]);
  const load = useCallback(() => { void holen(); }, [holen]);

  useEffect(load, [load]);

  // Scroll sperren, solange das Gate offen ist.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  const step: 1 | 2 = status && status.consent.complete ? 2 : 1;

  // ── Meldungen ──
  const [meldungen, setMeldungen] = useState<Meldung[]>([]);
  const naechsteMeldung = useRef(1);
  const meldungWeg = useCallback((id: number) => {
    setMeldungen((l) => l.map((m) => (m.id === id ? { ...m, geht: true } : m)));
    window.setTimeout(() => setMeldungen((l) => l.filter((m) => m.id !== id)), 320);
  }, []);
  const melden = useCallback<Melden>((text, art = "gut") => {
    const id = naechsteMeldung.current++;
    // Immer nur EINE Meldung: Eine neue ersetzt die alte — sonst steht ein alter Fehler neben dem Erfolg und deckt alles zu.
    setMeldungen([{ id, text, art, geht: false }]);
    window.setTimeout(() => meldungWeg(id), art === "fehler" ? 7000 : 4200);
  }, [meldungWeg]);

  // ── Schritt 1 → 2: oben beginnen, sagen, was jetzt kommt ──
  const buehneRef = useRef<HTMLDivElement>(null);
  const letzterSchritt = useRef<1 | 2 | null>(null);
  useEffect(() => {
    if (!status) return;
    const vorher = letzterSchritt.current;
    letzterSchritt.current = step;
    if (vorher === 1 && step === 2) {
      buehneRef.current?.scrollTo({ top: 0, behavior: sanft() });
      buehneRef.current?.querySelector<HTMLElement>(".r-eintritt-titel")?.focus({ preventScroll: true });
      melden(contract?.hasActiveTemplate ? "Alle Hinweise bestätigt. Jetzt noch der Vertrag." : "Alle Hinweise bestätigt. Dein Vertrag wird gerade vorbereitet.");
    }
  }, [status, step, melden, contract?.hasActiveTemplate]);

  // ── Neu prüfen / Erneut laden (dieselbe Abfrage) ──
  const [pruefe, setPruefe] = useState(false);
  const neuPruefen = () => {
    if (pruefe) return;
    setPruefe(true);
    void holen().then((r) => {
      setPruefe(false);
      if (!r || !r.ok) { melden(r ? "Das hat nicht geklappt. Bitte gleich noch einmal versuchen." : VERBINDUNG, "fehler"); return; }
      if (r.json?.status?.complete) return; // das Office öffnet sich (onComplete)
      if (r.json?.contract?.hasActiveTemplate) {
        melden("Dein Vertrag ist da. Du kannst ihn jetzt lesen.");
        // Die Wartekarte samt Knopf ist weg: gleich zum Vertrag, der Fokus steht im Vertragstext (Pfeiltasten rollen ihn).
        nachDemZeichnen(() => {
          const karte = buehneRef.current?.querySelector<HTMLElement>(".r-eintritt-vertrag-karte") ?? null;
          hinUndZeigen(karte, istHandy() ? "start" : "nearest");
          karte?.querySelector<HTMLElement>(".r-eintritt-vertrag-box")?.focus({ preventScroll: true });
        });
      } else melden("Noch nicht da. Schau etwas später noch einmal rein.", "info");
    });
  };
  const erneutLaden = () => {
    if (pruefe) return;
    setPruefe(true);
    void holen().then((r) => {
      setPruefe(false);
      if (!r || !r.ok) { melden(r ? "Das hat wieder nicht geklappt. Bitte gleich noch einmal versuchen." : VERBINDUNG, "fehler"); return; }
      nachDemZeichnen(() => buehneRef.current?.querySelector<HTMLElement>(".r-eintritt-titel")?.focus({ preventScroll: true }));
    });
  };

  // ── Abmelden (neu): wer warten muss oder am fremden Rechner sitzt, kommt hier heraus. Was schon bestätigt ist, bleibt. ──
  const [meldetAb, setMeldetAb] = useState(false);
  const abmelden = () => {
    if (meldetAb) return;
    setMeldetAb(true);
    void fetch("/api/fiaon/agent/logout", { method: "POST", credentials: "include" })
      .catch(() => null)
      .then((r) => {
        // Ohne Antwort bleibst du angemeldet — dann sagt die Seite das, statt still wieder hier zu landen.
        if (!r || r.status >= 500) { setMeldetAb(false); melden(r ? "Abmelden hat nicht geklappt. Bitte gleich noch einmal versuchen." : VERBINDUNG, "fehler"); return; }
        window.location.assign("/agent");
      });
  };

  return (
    <div ref={buehneRef} className="agent-scope r-eintritt" data-fiaon="eintritt">
      <div className="r-eintritt-buehne">
        <header className="r-eintritt-kopf">
          <div className="on-marke r-eintritt-marke"><b>FIAON</b><span>OFFICE</span></div>
          <div className="r-eintritt-kopf-rechts">
            <span className="r-eintritt-schloss">
              <Lock size={14} strokeWidth={1.8} aria-hidden="true" />
              Office gesperrt, bis beide Schritte erledigt sind
            </span>
            <button type="button" className="on-leise-knopf klein r-eintritt-abmelden" onClick={abmelden} aria-disabled={meldetAb || undefined} aria-busy={meldetAb || undefined}
                    title="Abmelden – was du schon bestätigt hast, bleibt gespeichert.">
              <LogOut size={15} strokeWidth={1.8} aria-hidden="true" />
              {meldetAb ? "Meldet ab …" : "Abmelden"}
            </button>
          </div>
        </header>

        <main className="r-eintritt-inhalt">
          {!loaded ? (
            <Laden />
          ) : !status ? (
            <div className="r-eintritt-schritt">
              <Held auge="Eintritt" titel="Willkommen bei FIAON." satz="Hier bestätigst du drei kurze Hinweise und unterschreibst deinen Vertrag. Danach öffnet sich dein Office." />
              <Still zeichen={<AlertTriangle size={22} strokeWidth={1.6} />} titel="Das hat nicht geladen"
                     text="Wir konnten deinen Stand gerade nicht abrufen. Prüf deine Internetverbindung und versuch es noch einmal.">
                <button type="button" className="on-knopf" onClick={erneutLaden} aria-disabled={pruefe || undefined} aria-busy={pruefe || undefined}>
                  <RefreshCw size={15} strokeWidth={1.8} className={pruefe ? "r-eintritt-dreh" : undefined} aria-hidden="true" />
                  {pruefe ? "Lädt …" : "Erneut versuchen"}
                </button>
              </Still>
            </div>
          ) : step === 1 ? (
            <ConsentStep key="schritt-1" documents={documents} status={status} onChanged={setStatus} melden={melden} />
          ) : (
            <ContractStep key="schritt-2" status={status} contract={contract} melden={melden}
                          neuPruefen={neuPruefen} pruefe={pruefe}
                          onSigned={() => { load(); onComplete(); }} />
          )}
        </main>
      </div>
      <Meldungen liste={meldungen} schliessen={meldungWeg} />
    </div>
  );
}

// ── Kleine Teile ─────────────────────────────────────────────────────────────
function Held({ auge, titel, satz }: { auge: ReactNode; titel: ReactNode; satz: ReactNode }) {
  return (
    <header className="r-eintritt-held">
      <span className="r-eintritt-auge">{auge}</span>
      <h1 className="r-eintritt-titel" tabIndex={-1}>{titel}</h1>
      <p className="r-eintritt-satz">{satz}</p>
    </header>
  );
}

function Kachel({ i, jetzt, fertig, auge, zahl, zahlSatz, zeichen, titel, satz, tun, label }: {
  i: number; jetzt?: boolean; fertig?: boolean; auge: ReactNode; zahl?: ReactNode; zahlSatz?: ReactNode; zeichen?: ReactNode;
  titel: ReactNode; satz: ReactNode; tun?: ReactNode; label: string;
}) {
  return (
    <section className={`r-eintritt-kachel${jetzt ? " jetzt" : ""}${fertig ? " fertig" : ""}`} style={{ ["--i" as any]: i }}
             aria-label={label} aria-current={jetzt ? "step" : undefined}>
      <div className="r-eintritt-kachel-kopf">
        <span className="r-eintritt-kachel-auge">{auge}</span>
        {zahl != null ? (
          <span className="r-eintritt-kachel-zahl-block">
            <span className="r-eintritt-kachel-zahl">{zahl}</span>
            {zahlSatz && <span className="r-eintritt-kachel-zahl-satz">{zahlSatz}</span>}
          </span>
        ) : zeichen ? <span className="r-eintritt-kachel-zeichen" aria-hidden="true">{zeichen}</span> : null}
      </div>
      <div className="r-eintritt-kachel-unten">
        <div className="r-eintritt-kachel-text">
          <div className="r-eintritt-kachel-titel">{titel}</div>
          <p className="r-eintritt-kachel-satz">{satz}</p>
        </div>
        {tun}
      </div>
    </section>
  );
}

function Still({ zeichen, titel, text, children }: { zeichen: ReactNode; titel: ReactNode; text: ReactNode; children?: ReactNode }) {
  return (
    <section className="r-eintritt-still">
      <span className="r-eintritt-still-zeichen" aria-hidden="true">{zeichen}</span>
      <h2>{titel}</h2>
      <p>{text}</p>
      {children && <div className="r-eintritt-still-tun">{children}</div>}
    </section>
  );
}

function Laden() {
  return (
    <div className="r-eintritt-laden" role="status" aria-busy="true" aria-label="Dein Eintritt wird geladen">
      <div className="on-skelett" style={{ height: 14, width: 220, borderRadius: 8 }} />
      <div className="on-skelett" style={{ height: 54, width: "min(560px, 86%)", borderRadius: 14 }} />
      <div className="r-eintritt-laden-kacheln">
        <div className="on-skelett" style={{ height: 186, borderRadius: 28 }} />
        <div className="on-skelett" style={{ height: 186, borderRadius: 28 }} />
      </div>
      <div className="on-skelett" style={{ height: 420, borderRadius: 28 }} />
    </div>
  );
}

function Meldungen({ liste, schliessen }: { liste: Meldung[]; schliessen: (id: number) => void }) {
  return (
    <div className="on-meldungen" role="status" aria-live="polite">
      {liste.map((m) => (
        <div key={m.id} role={m.art === "fehler" ? "alert" : undefined} className={`on-meldung${m.art === "fehler" ? " fehler" : m.art === "info" ? " info" : ""}${m.geht ? " geht" : ""}`}>
          <span className="on-meldung-zeichen" aria-hidden="true">
            {m.art !== "gut"
              ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 7v6M12 17h.01" /></svg>
              : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.2 4.2L19 7" /></svg>}
          </span>
          <span>{m.text}</span>
          <button type="button" aria-label="Meldung schließen" title="Meldung schließen" onClick={() => schliessen(m.id)}>×</button>
        </div>
      ))}
    </div>
  );
}

function Haken({ className }: { className: string }) {
  return (
    <svg className={className} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.2 4.2L19 7" />
    </svg>
  );
}

// ── Schritt 1: Zustimmung ────────────────────────────────────────────────────
function ConsentStep({ documents, status, onChanged, melden }: {
  documents: DocMeta[];
  status: OnbStatus;
  onChanged: (s: OnbStatus) => void;
  melden: Melden;
}) {
  const accepted = (key: string) => status.consent.docs.find((d) => d.key === key)?.accepted;
  // E-567: Start beim ersten noch offenen Hinweis (vorher immer beim ersten) — wer zurückkommt, macht dort weiter.
  const [open, setOpen] = useState<string | null>(() => (documents.find((d) => !accepted(d.key)) ?? documents[0])?.key || null);
  const [busy, setBusy] = useState<string | null>(null);
  // E-567: Fehler beim Zustimmen — vorher blieb er stumm.
  const [fehler, setFehler] = useState<{ key: string; text: string } | null>(null);
  const flaecheRef = useRef<HTMLDivElement>(null);
  const akteRef = useRef<HTMLDivElement>(null);
  const hakenRef = useRef<HTMLLabelElement>(null);
  const titelFokus = useRef(false);

  /** E-567: Rückmeldung nach dem Haken und — wie in Tasks — danach der nächste offene Hinweis, nicht ins Leere. */
  const bestaetigt = (key: string, neu: OnbStatus | undefined) => {
    if (!neu?.consent || neu.consent.complete) return; // Schritt 2 übernimmt (oben beginnen + Meldung)
    const titel = documents.find((d) => d.key === key)?.title || "Hinweis";
    const offen = documents.filter((d) => !neu.consent.docs.find((x) => x.key === d.key)?.accepted);
    melden(`„${titel}“ bestätigt. Noch ${offen.length} ${offen.length === 1 ? "Hinweis" : "Hinweise"}.`);
    const ab = documents.findIndex((d) => d.key === key);
    const naechster = offen.find((d) => documents.indexOf(d) > ab) ?? offen[0];
    // kurz warten, damit man den gesetzten Haken noch sieht; nur weiter, wenn man noch auf demselben Hinweis steht
    if (naechster) window.setTimeout(() => setOpen((o) => {
      if (o !== key) return o;
      titelFokus.current = true; // Fokus auf den neuen Hinweis (der Haken ist jetzt gesperrt, der Fokus fiele sonst ins Leere)
      return naechster.key;
    }), ohneBewegung() ? 0 : 650);
  };

  const accept = async (key: string) => {
    if (accepted(key)) return;
    setBusy(key);
    setFehler(null);
    let r: any = null;
    try {
      r = await api("/agent/onboarding/consent", { method: "POST", body: JSON.stringify({ docKey: key }) });
    } catch { r = null; }
    setBusy(null);
    if (r?.ok) {
      onChanged(r.json.status);
      bestaetigt(key, r.json.status);
    } else {
      const text: string = r ? mitHinweis(r.json?.error || "Das hat nicht geklappt. Bitte noch einmal versuchen.") : VERBINDUNG;
      setFehler({ key, text });
      melden(text, "fehler");
    }
  };

  // Fehler: an den Haken scrollen und ihn in den Fokus nehmen.
  useEffect(() => { if (fehler) zeigeFehler(hakenRef.current); }, [fehler]);

  // Ein anderer Hinweis geht auf (Zeile, „Als Nächstes“, nach dem Haken) → dorthin scrollen; am Handy an den Anfang.
  const vorherOffen = useRef(open);
  useEffect(() => {
    if (vorherOffen.current === open) return; // nur bei einem echten Wechsel (nicht beim ersten Zeichnen)
    const vorher = vorherOffen.current;
    vorherOffen.current = open;
    const ziel = open ? akteRef.current : flaecheRef.current;
    if (!ziel) return;
    const fokus = titelFokus.current;
    titelFokus.current = false;
    const t = window.requestAnimationFrame(() => {
      ziel.scrollIntoView({ block: istHandy() ? "start" : "nearest", behavior: sanft() });
      // Fokus nie ins Leere: neuer Hinweis → sein Titel (nach dem Haken; am Handy auch nach dem Antippen, weil die Liste
      // verschwindet); zurück zur Liste / Hinweis zu → die Zeile, von der man kam.
      if (open && (fokus || istHandy())) ziel.querySelector<HTMLElement>(".r-eintritt-akte-titel")?.focus({ preventScroll: true });
      if (!open && vorher) flaecheRef.current?.querySelector<HTMLElement>(`[data-hinweis="${CSS.escape(vorher)}"]`)?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(t);
  }, [open]);

  const zumHinweis = (key: string) => {
    const schonOffen = open === key;
    if (!schonOffen) titelFokus.current = true; // der Wechsel-Effekt setzt den Fokus auf den Titel
    setOpen(key);
    window.requestAnimationFrame(() => {
      hinUndZeigen(akteRef.current, istHandy() ? "start" : "nearest");
      if (schonOffen) akteRef.current?.querySelector<HTMLElement>(".r-eintritt-akte-titel")?.focus({ preventScroll: true });
    });
  };

  const allDone = status.consent.complete;
  const fertigZahl = documents.filter((d) => accepted(d.key)).length;
  const offen = documents.filter((d) => !accepted(d.key));
  const naechster = (open && !accepted(open) ? documents.find((d) => d.key === open) : undefined) ?? offen[0];
  const doc = documents.find((d) => d.key === open) || null;
  const nr = doc ? documents.indexOf(doc) + 1 : 0;
  const sd = doc ? status.consent.docs.find((d) => d.key === doc.key) : undefined;
  const ok = doc ? !!accepted(doc.key) : false;
  const weiterDoc = doc && ok ? (offen.find((d) => documents.indexOf(d) > documents.indexOf(doc)) ?? offen[0]) : undefined;

  return (
    <div className="r-eintritt-schritt">
      <Held auge="Eintritt · Schritt 1 von 2" titel="Willkommen bei FIAON."
            satz={`Bevor du echte Kundendaten siehst, bestätigst du ${zahlWort(documents.length)} kurze Hinweise. Danach unterschreibst du deinen Vertrag – dann öffnet sich dein Office.`} />

      <div className="r-eintritt-kacheln">
        <Kachel i={0} jetzt label="Schritt 1 von 2: Hinweise bestätigen" auge="Schritt 1 von 2 · Jetzt"
                zahl={<><Zahl n={fertigZahl} /><small>/{documents.length}</small></>} zahlSatz="bestätigt"
                titel="Hinweise bestätigen"
                satz={naechster ? `Als Nächstes: „${naechster.title}“ lesen und bestätigen.` : "Alle Zustimmungen erteilt — weiter zum Vertrag."}
                tun={naechster && (
                  <button type="button" className="r-eintritt-weiss" onClick={() => zumHinweis(naechster.key)}>
                    {open === naechster.key ? "Zum Hinweis" : "Jetzt lesen"}
                    <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                )} />
        <Kachel i={1} label="Schritt 2 von 2: Vertrag unterschreiben" auge="Schritt 2 von 2 · Danach"
                zeichen={<Lock size={18} strokeWidth={1.6} />}
                titel="Vertrag unterschreiben" satz="Öffnet sich, sobald alle Hinweise bestätigt sind." />
      </div>

      <div ref={flaecheRef} className={`r-eintritt-flaeche${doc ? " akte-offen" : ""}`}>
        <div className="r-eintritt-liste">
          <div className="r-eintritt-liste-kopf">
            <div>
              <h2>Die Hinweise</h2>
              <p>Tipp einen an, lies ihn und setz den Haken.</p>
            </div>
            <span className="r-eintritt-liste-zahl" aria-label={`${fertigZahl} von ${documents.length} bestätigt`}>{fertigZahl}<small>/{documents.length}</small></span>
          </div>
          <ul className="r-eintritt-zeilen">
            {documents.map((d, i) => {
              const Icon = DOC_ICON[d.key] || ScrollText;
              const isOpen = open === d.key;
              const dOk = !!accepted(d.key);
              return (
                <li key={d.key} className={isOpen ? "an" : undefined}>
                  <button type="button" className="r-eintritt-zeile" style={{ ["--i" as any]: i }} aria-expanded={isOpen} aria-controls="r-eintritt-hinweis" data-hinweis={d.key}
                          onClick={() => setOpen(isOpen ? null : d.key)}>
                    <span className="r-eintritt-zeile-zeichen" aria-hidden="true">
                      <Icon size={17} strokeWidth={1.7} />
                      {dOk && <i className="on-punkt-farbe gruen" />}
                    </span>
                    <span className="r-eintritt-zeile-text"><b>{d.title}</b><small>{d.summary}</small></span>
                    <span className="r-eintritt-zeile-stand">
                      {busy === d.key ? "speichert …" : dOk ? <><Check size={13} strokeWidth={2.4} aria-hidden="true" />bestätigt</> : "offen"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="r-eintritt-liste-fuss">
            {allDone ? "Alle Zustimmungen erteilt — weiter zum Vertrag." : `Bitte allen ${zahlWort(documents.length)} Hinweisen zustimmen, um fortzufahren.`}
          </p>
        </div>

        <div ref={akteRef} id="r-eintritt-hinweis" className="r-eintritt-akte">
          {doc ? (
            <div key={doc.key} className="r-eintritt-akte-innen">
              <div className="r-eintritt-akte-kopf">
                <button type="button" className="r-eintritt-zurueck" onClick={() => setOpen(null)}>
                  <ChevronLeft size={17} strokeWidth={1.8} aria-hidden="true" />Alle Hinweise
                </button>
                <span className="r-eintritt-akte-auge">Hinweis {nr} von {documents.length}{ok ? " · bestätigt" : ""}</span>
                <button type="button" className="r-eintritt-zu" onClick={() => setOpen(null)} aria-label="Hinweis schließen" title="Hinweis schließen">
                  <X size={16} strokeWidth={1.8} aria-hidden="true" />
                </button>
              </div>
              <h2 className="r-eintritt-akte-titel" tabIndex={-1}>{doc.title}</h2>
              <p className="r-eintritt-akte-satz">{doc.summary}</p>
              <div className="onb-doc r-eintritt-text" dangerouslySetInnerHTML={{ __html: doc.html }} />
              <label ref={hakenRef} className={`r-eintritt-zustimmen${ok ? " an" : ""}${fehler?.key === doc.key ? " ungueltig" : ""}`}>
                <input
                  type="checkbox"
                  checked={ok}
                  disabled={ok || busy === doc.key}
                  onChange={() => accept(doc.key)}
                  aria-invalid={fehler?.key === doc.key ? true : undefined}
                  aria-describedby="r-eintritt-protokoll"
                />
                <span className="r-eintritt-kasten" aria-hidden="true"><Haken className="r-eintritt-kasten-haken" /></span>
                <span className="r-eintritt-zustimmen-text">Ich habe „{doc.title}“ gelesen und stimme zu.</span>
                {busy === doc.key && <span className="r-eintritt-zustimmen-stand">speichert …</span>}
              </label>
              {fehler?.key === doc.key && <p className="on-fehlertext r-eintritt-fehler" role="alert">{fehler.text}</p>}
              <p id="r-eintritt-protokoll" className="r-eintritt-protokoll">
                {ok && sd?.acceptedAt ? (
                  <><i className="on-punkt-farbe gruen" aria-hidden="true" />Bestätigt am {fmtD(sd.acceptedAt)} um {fmtTime(sd.acceptedAt)} Uhr (Berlin) · Version {sd.version}</>
                ) : "Deine Zustimmung wird mit Datum, Uhrzeit (Berlin) und Version gespeichert."}
              </p>
              {weiterDoc && (
                <button type="button" className="on-leise-knopf r-eintritt-weiter" onClick={() => zumHinweis(weiterDoc.key)}>
                  Weiter: „{weiterDoc.title}“<ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
                </button>
              )}
            </div>
          ) : (
            <div className="r-eintritt-ueberblick">
              <span className="r-eintritt-still-zeichen" aria-hidden="true"><ShieldCheck size={22} strokeWidth={1.6} /></span>
              <b>Wähl links einen Hinweis.</b>
              <p>Lies ihn in Ruhe und setz dann den Haken. Nach dem letzten Haken geht es weiter zum Vertrag.</p>
              {naechster && (
                <button type="button" className="on-knopf" onClick={() => zumHinweis(naechster.key)}>
                  „{naechster.title}“ lesen<ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Schritt 2: Vertrag lesen + unterschreiben ────────────────────────────────
function ContractStep({ status, contract, onSigned, melden, neuPruefen, pruefe }: {
  status: OnbStatus;
  contract: ContractInfo | null;
  onSigned: () => void;
  melden: Melden;
  neuPruefen: () => void;
  pruefe: boolean;
}) {
  const [readEnd, setReadEnd] = useState(false);
  const [name, setName] = useState("");
  const [mode, setMode] = useState<"drawn" | "typed">("drawn");
  const [sigData, setSigData] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // E-567: Zurück auf „Zeichnen“ heißt: neue, leere Leinwand. Vorher blieb die alte Zeichnung unsichtbar im Speicher —
  // die Liste zeigte „unterschrieben“ bei leerem Feld, und genau diese unsichtbare Zeichnung wäre mitgeschickt worden.
  useEffect(() => { if (mode === "drawn") setSigData(null); setError(null); /* alter Fehler gehört zur alten Art */ }, [mode]);
  // E-567 — nur für die Anzeige:
  const [gelesen, setGelesen] = useState(0);          // wie weit gelesen (höchster Stand, Prozent)
  const [nameBeruehrt, setNameBeruehrt] = useState(false);
  const [fertig, setFertig] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const padRef = useRef<HTMLDivElement>(null);
  const hakenRef = useRef<HTMLLabelElement>(null);
  const knopfRef = useRef<HTMLButtonElement>(null);
  const fehlerRef = useRef<HTMLParagraphElement>(null);
  const freiGemeldet = useRef(false);

  // Bis zum Ende gelesen → sagen, dass es jetzt weitergeht (einmal).
  useEffect(() => {
    if (!readEnd || freiGemeldet.current) return;
    freiGemeldet.current = true;
    melden("Ganz gelesen. Jetzt kannst du unterschreiben.");
  }, [readEnd, melden]);

  // Fehler vom Server: am passenden Feld markieren (Name, Haken, Zeichenfeld), hinscrollen, Fokus dorthin — sonst auf die Fehlerzeile.
  const fehlerFeld = !error ? null : /namen/i.test(error) ? "name" : /bestätigung/i.test(error) ? "haken" : /signaturbild/i.test(error) ? "pad" : null;
  /** Sobald du etwas korrigierst, verschwindet der alte Fehler (nur Anzeige — die Prüfung bleibt beim Server). */
  const fehlerWeg = () => { if (error) setError(null); };
  useEffect(() => {
    if (!error) return;
    zeigeFehler(fehlerFeld === "name" ? nameRef.current : fehlerFeld === "haken" ? hakenRef.current : fehlerFeld === "pad" ? padRef.current : fehlerRef.current);
  }, [error]); // eslint-disable-line react-hooks/exhaustive-deps

  const hinweisZahl = status.consent.docs.length;
  const erledigtAm = status.consent.docs.map((d) => d.acceptedAt).filter((x): x is string => !!x).sort().pop() || null;
  const kachelEins = (
    <Kachel i={0} fertig label="Schritt 1 von 2: erledigt" auge="Schritt 1 von 2 · Erledigt"
            zahl={<>{hinweisZahl}<small>/{hinweisZahl}</small></>} zahlSatz="bestätigt"
            titel={<><i className="on-punkt-farbe gruen" aria-hidden="true" />Hinweise bestätigt</>}
            satz={erledigtAm ? `Gespeichert am ${fmtD(erledigtAm)} um ${fmtTime(erledigtAm)} Uhr.` : "Alles gespeichert."} />
  );

  if (!contract?.hasActiveTemplate) {
    return (
      <div className="r-eintritt-schritt">
        <Held auge="Eintritt · Schritt 2 von 2" titel="Fast geschafft."
              satz="Alle Hinweise sind bestätigt. Jetzt fehlt nur noch dein Vertrag – und der wird gerade vorbereitet." />
        <div className="r-eintritt-kacheln zwei-jetzt">
          {kachelEins}
          <Kachel i={1} jetzt label="Schritt 2 von 2: Vertrag wird vorbereitet" auge="Schritt 2 von 2 · Jetzt"
                  zeichen={<Lock size={18} strokeWidth={1.6} />}
                  titel="Dein Vertrag" satz="Wird gerade vorbereitet. Sobald er da ist, liest und unterschreibst du ihn hier." />
        </div>
        <Still zeichen={<Lock size={22} strokeWidth={1.6} />} titel="Vertrag wird vorbereitet"
               text="Dein persönlicher Vertrag wird gerade vom FIAON-Team fertiggestellt. Sobald er bereitsteht, kannst du ihn hier lesen und unterschreiben. Schau einfach etwas später noch einmal rein – mit „Neu prüfen“ siehst du sofort, ob er da ist.">
          <button type="button" className="on-knopf" onClick={neuPruefen} aria-disabled={pruefe || undefined} aria-busy={pruefe || undefined}>
            <RefreshCw size={15} strokeWidth={1.8} className={pruefe ? "r-eintritt-dreh" : undefined} aria-hidden="true" />
            {pruefe ? "Prüfe …" : "Neu prüfen"}
          </button>
        </Still>
      </div>
    );
  }

  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 40) setReadEnd(true);
    // E-567 (nur Anzeige): Lese-Stand für Kachel und Balken — die Freigabe oben bleibt genau dieselbe Regel.
    const strecke = el.scrollHeight - el.clientHeight - 40;
    const p = strecke <= 0 ? 100 : Math.max(0, Math.min(100, Math.floor((el.scrollTop / strecke) * 100))); // abgerundet: 100 % steht erst da, wenn wirklich freigegeben ist
    setGelesen((g) => (p > g ? p : g));
  };

  const canSign = readEnd && confirmed && name.trim().length >= 3 && (mode === "typed" || !!sigData);

  const sign = async () => {
    setError(null);
    setBusy(true);
    let r: any = null;
    try {
      r = await api("/agent/onboarding/sign", {
        method: "POST",
        body: JSON.stringify({
          signatureName: name.trim(),
          signatureMode: mode,
          signaturePng: mode === "drawn" ? sigData : null,
          confirm: true,
        }),
      });
    } catch { r = null; }
    setBusy(false);
    if (r?.ok) {
      setFertig(true);
      melden("Unterschrieben. Dein Office öffnet sich gleich.");
      // E-567: kurz stehen lassen, damit man „Unterschrieben“ auch sieht — gespeichert ist es schon. Danach wie bisher weiter.
      window.setTimeout(onSigned, 1200);
    } else {
      const text: string = r ? mitHinweis(r.json?.error || "Signatur fehlgeschlagen") : VERBINDUNG;
      setError(text);
      melden(text, "fehler");
    }
  };

  // ── „Als Nächstes“ und „Das fehlt noch“ (nur Anzeige, gleiche Bedingungen wie canSign) ──
  const nameOk = name.trim().length >= 3;
  const nameZuKurz = nameBeruehrt && name.trim().length > 0 && !nameOk;
  const sigOk = mode === "typed" || !!sigData;
  const zuKnopf = () => { knopfRef.current?.scrollIntoView({ block: "center", behavior: sanft() }); knopfRef.current?.focus({ preventScroll: true }); };
  const schritte = [
    { key: "lesen", ok: readEnd, text: "Vertrag bis zum Ende lesen", knopf: "Zum Vertrag",
      tun: () => { const b = boxRef.current; if (!b) return; hinUndZeigen(b, istHandy() ? "start" : "nearest"); b.focus({ preventScroll: true }); } },
    { key: "name", ok: nameOk, text: "Vollen Namen eintragen", knopf: "Zum Namen",
      tun: () => { nameRef.current?.scrollIntoView({ block: "center", behavior: sanft() }); nameRef.current?.focus({ preventScroll: true }); } },
    ...(mode === "drawn" ? [{ key: "unterschrift", ok: sigOk, text: "Im Feld unterschreiben", knopf: "Zur Unterschrift",
      tun: () => hinUndZeigen(padRef.current, "center") }] : []),
    { key: "haken", ok: confirmed, text: "Haken zur Bestätigung setzen", knopf: "Zum Haken",
      tun: () => { const l = hakenRef.current; l?.scrollIntoView({ block: "center", behavior: sanft() }); l?.querySelector("input")?.focus({ preventScroll: true }); } },
  ];
  const naechster = schritte.find((s) => !s.ok);
  const zurUnterschrift = () => hinUndZeigen(panelRef.current, "start");

  return (
    <div className="r-eintritt-schritt">
      <Held auge="Eintritt · Schritt 2 von 2" titel="Dein Vertrag."
            satz="Lies deinen Handelsvertretervertrag bis zum Ende (Handelsvertreter = du arbeitest selbstständig, nicht angestellt). Dann unterschreibst du digital – mit Finger oder Maus." />

      <div className="r-eintritt-kacheln zwei-jetzt">
        {kachelEins}
        <Kachel i={1} jetzt label="Schritt 2 von 2: Vertrag lesen und unterschreiben" auge="Schritt 2 von 2 · Jetzt"
                zahl={<>{gelesen}<small>%</small></>} zahlSatz="gelesen"
                titel="Vertrag lesen und unterschreiben"
                satz={fertig ? "Unterschrieben. Dein Office öffnet sich gleich." : busy ? "Wird signiert …" : naechster ? `Als Nächstes: ${naechster.text}.` : "Alles bereit. Jetzt unterschreiben."}
                tun={!fertig && (
                  <button type="button" className="r-eintritt-weiss" onClick={naechster ? naechster.tun : zuKnopf} disabled={busy}>
                    {naechster ? naechster.knopf : "Zum Unterschreiben"}
                    <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                )} />
      </div>

      <div className="r-eintritt-vertrag">
        <section className="r-eintritt-karte r-eintritt-vertrag-karte" style={{ ["--i" as any]: 0 }} aria-labelledby="r-eintritt-vertrag-titel">
          <div className="r-eintritt-karte-kopf">
            <div>
              <span className="r-eintritt-akte-auge">Vertrag{contract.templateVersion ? ` · Version ${contract.templateVersion}` : ""}</span>
              <h2 id="r-eintritt-vertrag-titel">{contract.title || "Dein Handelsvertretervertrag"}</h2>
              <p>Bitte lies den Vertrag vollständig durch (bis zum Ende scrollen) und unterschreibe anschließend digital.</p>
            </div>
          </div>

          {contract.missing.length > 0 && (
            <p className="on-hinweis r-eintritt-fehlt">
              <i className="on-punkt-farbe warn" aria-hidden="true" />
              <span>
                Hinweis: Einige Vertragsangaben fehlen noch ({contract.missing.join(", ")}). Du kannst den Vertrag trotzdem
                lesen. Prüf die Angaben und frag bei Fragen das FIAON-Team.
              </span>
            </p>
          )}

          <div className="r-eintritt-lesen" role="progressbar" aria-label="So viel hast du gelesen" aria-valuemin={0} aria-valuemax={100} aria-valuenow={gelesen}
               style={{ ["--p" as any]: `${gelesen}%` }}><i /></div>
          <div
            ref={boxRef}
            onScroll={onScroll}
            tabIndex={0}
            aria-label="Vertragstext – bis zum Ende scrollen"
            className="onb-contract r-eintritt-vertrag-box"
            dangerouslySetInnerHTML={{ __html: contract.html || "" }}
          />
          <div className={`r-eintritt-lese-stand${readEnd ? " gelesen" : ""}`}>
            {readEnd ? (
              <span><Haken className="r-eintritt-haken-zeichen" />Vollständig gelesen</span>
            ) : (
              <span>Bitte bis zum Ende scrollen, um die Signatur freizuschalten.</span>
            )}
            {readEnd ? (
              <button type="button" className="on-text-knopf r-eintritt-zur-unterschrift" onClick={zurUnterschrift}>
                Weiter zur Unterschrift<ArrowDown size={14} strokeWidth={1.8} aria-hidden="true" />
              </button>
            ) : (
              <span className="r-eintritt-lese-zahl">Gelesen: {gelesen} %</span>
            )}
          </div>
        </section>

        <section ref={panelRef} className={`r-eintritt-karte r-eintritt-unterschrift${readEnd ? " r-eintritt-frei" : ""}`} style={{ ["--i" as any]: 1 }}
                 aria-labelledby="r-eintritt-unterschrift-titel">
          <div className="r-eintritt-karte-kopf">
            <div>
              <span className="r-eintritt-akte-auge">Unterschrift</span>
              <h2 id="r-eintritt-unterschrift-titel">Digitale Signatur</h2>
            </div>
            <span className="r-eintritt-kachel-zeichen" aria-hidden="true"><FileSignature size={18} strokeWidth={1.6} /></span>
          </div>

          {!readEnd && (
            <p className="r-eintritt-sperre">
              <Lock size={15} strokeWidth={1.8} aria-hidden="true" />
              Erst lesen, dann unterschreiben: Roll den Vertrag bis zum Ende. Dann geht es hier weiter.
            </p>
          )}

          <fieldset className="r-eintritt-feldsatz" disabled={!readEnd}>
            <legend className="on-nur-leser">Deine Unterschrift</legend>
            <label className="r-eintritt-feld">
              <span>Vollständiger Name</span>
              <input
                ref={nameRef}
                value={name}
                onChange={(e) => { setName(e.target.value); fehlerWeg(); }}
                onBlur={() => setNameBeruehrt(true)}
                placeholder="Vor- und Nachname"
                autoComplete="name"
                className="on-eingabe r-eintritt-name"
                aria-invalid={fehlerFeld === "name" || nameZuKurz ? true : undefined}
                aria-describedby="r-eintritt-name-hilfe"
              />
              <small id="r-eintritt-name-hilfe" className={nameZuKurz || fehlerFeld === "name" ? "on-fehlertext" : undefined} role={fehlerFeld === "name" ? "alert" : undefined}>
                {fehlerFeld === "name" ? error : nameZuKurz ? "Bitte Vor- und Nachnamen eintragen – mindestens 3 Zeichen." : "So, wie du unterschreibst: Vor- und Nachname."}
              </small>
            </label>

            <div className="r-eintritt-feld">
              <span className="r-eintritt-feld-titel" id="r-eintritt-art-titel">So unterschreibst du</span>
              <div className="on-segment gross r-eintritt-art" role="group" aria-labelledby="r-eintritt-art-titel">
                <ModeButton active={mode === "drawn"} onClick={() => setMode("drawn")}>
                  <PenLine size={15} strokeWidth={1.8} aria-hidden="true" />Zeichnen
                </ModeButton>
                <ModeButton active={mode === "typed"} onClick={() => setMode("typed")}>
                  <Type size={15} strokeWidth={1.8} aria-hidden="true" />Name tippen
                </ModeButton>
              </div>
              <small>{mode === "drawn" ? "Mit Finger oder Maus ins Feld unten. Klappt das nicht? Dann tipp deinen Namen." : "Dein getippter Name gilt als rechtsgültige Unterschrift."}</small>
            </div>

            {mode === "drawn" ? (
              <div ref={padRef} tabIndex={-1} className={`r-eintritt-pad${fehlerFeld === "pad" ? " ungueltig" : ""}`}>
                <SignaturePad onChange={(png) => { setSigData(png); fehlerWeg(); }} />
                {fehlerFeld === "pad" && <p className="on-fehlertext r-eintritt-fehler" role="alert">{error} – bitte unterschreib noch einmal im Feld.</p>}
              </div>
            ) : (
              <div className="r-eintritt-getippt">
                <span className={`r-eintritt-getippt-name${name ? "" : " leer"}`}>{name || "Dein Name"}</span>
                <small>Getippte Namensbestätigung als rechtsgültige Signatur.</small>
              </div>
            )}

            <label ref={hakenRef} className={`r-eintritt-zustimmen r-eintritt-bestaetigen${fehlerFeld === "haken" ? " ungueltig" : ""}`}>
              <input type="checkbox" checked={confirmed} onChange={(e) => { setConfirmed(e.target.checked); fehlerWeg(); }}
                     aria-invalid={fehlerFeld === "haken" ? true : undefined} />
              <span className="r-eintritt-kasten" aria-hidden="true"><Haken className="r-eintritt-kasten-haken" /></span>
              <span className="r-eintritt-zustimmen-text">
                I sign this agreement legally and bindingly. / Ich unterzeichne diesen Vertrag rechtsverbindlich.
              </span>
            </label>
            {fehlerFeld === "haken" && <p className="on-fehlertext r-eintritt-fehler r-eintritt-fehler-eng" role="alert">{error}</p>}
          </fieldset>

          <div className="r-eintritt-pruef">
            <span className="r-eintritt-pruefliste-titel">{canSign ? "Alles bereit" : "Das fehlt noch"}</span>
            <ul className="r-eintritt-pruefliste">
              {schritte.map((s) => (
                <li key={s.key} className={s.ok ? "ok" : undefined}>
                  <i className={`on-punkt-farbe ${s.ok ? "gruen" : "still"}`} aria-hidden="true" />
                  <span>{s.text}</span>
                  <span className="on-nur-leser">{s.ok ? " – erledigt" : " – offen"}</span>
                </li>
              ))}
            </ul>
          </div>

          {error && !fehlerFeld && <p ref={fehlerRef} tabIndex={-1} className="on-fehlertext r-eintritt-fehler" role="alert">{error}</p>}
          {fertig && (
            <p className="on-gut" role="status"><Check size={16} strokeWidth={2.2} aria-hidden="true" />Unterschrieben. Dein Office öffnet sich gleich.</p>
          )}

          <button
            ref={knopfRef}
            type="button"
            disabled={!canSign || busy || fertig}
            onClick={sign}
            className="on-knopf r-eintritt-unterschreiben"
          >
            {busy ? "Wird signiert …" : "Vertrag rechtsverbindlich unterschreiben"}
          </button>
          <p className="r-eintritt-knopf-satz">Mit dem Klick unterschreibst du verbindlich. Danach öffnet sich dein Office.</p>
        </section>
      </div>
    </div>
  );
}

function ModeButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}>
      {children}
    </button>
  );
}
