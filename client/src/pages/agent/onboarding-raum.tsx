// ═══════════════════════════════════════════════════════════════════════════
// /agent/onboarding — Raum „Onboarding“ (24.08.2026, Plan §20 / E-051)
//
// VORHER: Die Startgespräche lebten als Reiter im Calendar — Kennzahl-Kacheln
// ohne Wirkung, „Wartet auf Gespräch 374“ (global statt eigene), und der Raum,
// in dem der Mitarbeiter sein Onboarding MACHT, existierte nicht.
// NACHHER: Dieser Raum führt durch die Onboarding-Termine:
//   · Fokus-Karte „Dein nächstes Onboarding“ mit Countdown, Kunde, Lage-
//     Kurzzeile und großem „Gespräch führen“ (OnboardingCockpit).
//   · Kacheln = Filter (heute geplant · heute erledigt · nicht erschienen ·
//     wartet auf Gespräch) — Klick filtert die Liste darunter. Die Zahlen
//     rechnet der Server seit E-051 auf die EIGENEN Kunden (Rolle agent).
//   · Ziel-Leiste: Er weiß, was er als Nächstes tut, und ist freigeschaltet (09.12.2026, E-472 — vorher
//     „74-€-Auskunftszahlung (10 € Bonus) und Aktivierung“; seit E-365 ist die Bonitätsauswertung für neue
//     Paketkunden enthalten, die 10 € gibt es nur, wenn die Akte einen Preis zeigt und er sie kauft).
//   · Komplette Sektion aus calendar.tsx übernommen: Offen/Erledigt/Wartende,
//     Nachtragen/Nicht erschienen/Einladung, Notiz + Verlauf, Wartende
//     einladen/anrufen, ZusageTafel ton="dunkel" bei 403.
//
// Daten:    GET  /agent/onboarding/termine · /kennzahlen · /wartende
//           GET  /agent/onboarding/person/:id/verlauf · /lage
// Aktionen: POST /agent/onboarding/termine/:id/ergebnis { ergebnis, notiz }
//           POST /agent/onboarding/person/:id/notiz { notiz } · /einladung
//           POST /agent/onboarding/wartende/:id/einladung
//           POST /agent/onboarding/wartende/einladen (E-184: Sammelversand der Leitung)
// Anruf: Ereignis `fiaon-anrufen`. Akte: /agent/kunden?person=<ID>.
// Datei heißt onboarding-raum.tsx, weil onboarding.tsx das Vertrags-Gate ist.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { Phone, Check, ExternalLink, Headset, ChevronRight } from "lucide-react";
import { AgentShell, api } from "./shared";
import { useOffice } from "./OfficeShell";
import { ZusageTafel } from "./vertrieb-zusage";
import { LageTafel } from "./vertrieb-service";
import { OnboardingCockpit } from "@/components/agent/OnboardingCockpit";
// 24.08.2026: Der Weg „Kunde nicht erschienen“ liegt in einem eigenen Bauteil —
// er steht hier auf der Fokus-Karte, unten an der Terminkarte UND im Cockpit.
import { NichtErschienenWahl } from "@/components/agent/NichtErschienen";
import "@/styles/office-onboarding.css";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import "@/styles/office-rundgang.css";

const uhr = (d: Date) => new Date(d).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
const zeitTag = (iso: string) => new Date(iso).toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const datumLang = (d: Date) => d.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Berlin" });
const anrufen = (nummer: string | null | undefined, personId: number | null | undefined, name: string) => { if (!nummer) return; window.dispatchEvent(new CustomEvent("fiaon-anrufen", { detail: { nummer, personId: personId ?? null, name } })); };

interface SgTermin {
  id: number; personId: number; name: string; vorname: string | null; telefon: string | null; email: string | null;
  beginn: string; datum: string; datumText: string; uhrzeit: string; dauerMin: number; status: string; notiz: string | null;
  heute: boolean; vorbei: boolean; erledigtAm?: string | null; abgesagtAm?: string | null; onboardingAbgeschlossenAm?: string | null; quelle?: string | null;
  terminArtText?: string | null; terminArtTon?: string | null;
  agendaStand?: { erledigt?: string[]; notizen?: Record<string, string> } | null;
}
interface Kennzahlen {
  heuteGeplant?: number; heuteErledigt?: number; heuteNoShow?: number; wartend?: number; wartendOhneTermin?: number;
  freigeschaltetWoche?: number; dieseWoche?: number; nurEigene?: boolean;
}
interface Wartender {
  personId: number; name: string; telefon: string | null; email: string | null; paket: string | null; tage: number | null;
  terminAm: string | null; eingeladenAm: string | null; verpasst: number;
  // E-184 (11.09.2026): Betreuer, letzte versandte Einladung, Zahl der Einladungen in 7 Tagen,
  // „Startgespräch gebucht" nach derselben Regel wie der Versand (künftiger Termin, nicht abgesagt).
  betreuer?: string | null; betreuerId?: number | null; terminGebucht?: boolean; naechsterTerminAm?: string | null;
  naechsterTerminQuelle?: string | null;
  letzteEinladung?: string | null; einladungen7?: number;
}
const sgErledigt = (t: SgTermin) => t.status === "erledigt" || t.status === "verpasst" || !!t.erledigtAm || !!t.abgesagtAm;
// P10 (01.09.2026): Gespräch geführt, aber Onboarding noch nicht dokumentiert —
// dieser Kunde ist NICHT fertig; er bleibt im Raum, bis das Cockpit abschließt.
const sgZuDokumentieren = (t: SgTermin) => t.status === "erledigt" && !t.onboardingAbgeschlossenAm && !t.abgesagtAm;
type Filter = "offen" | "heute" | "erledigt" | "noshow" | "wartende" | "dokumentieren";

/** Countdown zum nächsten Gespräch — kurz, menschlich, live (30-s-Takt). */
function countdown(beginn: string, jetzt: Date): { text: string; dran: boolean } {
  const diff = new Date(beginn).getTime() - jetzt.getTime();
  const min = Math.round(Math.abs(diff) / 60000);
  if (diff <= 0) return min < 2 ? { text: "jetzt", dran: true } : { text: `seit ${min < 60 ? `${min} min` : `${Math.floor(min / 60)} Std`} überfällig`, dran: true };
  if (min < 60) return { text: `in ${min} min`, dran: min <= 10 };
  if (min < 24 * 60) return { text: `in ${Math.floor(min / 60)} Std ${min % 60} min`, dran: false };
  return { text: `in ${Math.round(min / (24 * 60))} Tagen`, dran: false };
}

export default function AgentOnboardingRaumPage() { return <AgentShell><OnboardingInnen /></AgentShell>; }

function OnboardingInnen() {
  const { dunkel, titel } = useOffice();
  useEffect(() => { dunkel(true); titel("Onboarding"); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const [termine, setTermine] = useState<SgTermin[]>([]);
  const [zahlen, setZahlen] = useState<Kennzahlen | null>(null);
  const [laedt, setLaedt] = useState(true);
  const [fehler, setFehler] = useState<string | null>(null);
  const [zusageOffen, setZusageOffen] = useState(false);
  const [filter, setFilter] = useState<Filter>("offen");
  const [offen, setOffen] = useState<number | null>(null);
  const [cockpit, setCockpit] = useState<SgTermin | null>(null);
  const [meldung, setMeldung] = useState<{ text: string; warn?: boolean } | null>(null);
  const [jetzt, setJetzt] = useState(() => new Date());
  useEffect(() => { const i = setInterval(() => setJetzt(new Date()), 30_000); return () => clearInterval(i); }, []);
  const flash = (text: string, warn = false) => { setMeldung({ text, warn }); setTimeout(() => setMeldung(null), 4500); };

  const laden = useCallback(async () => {
    const r = await api("/agent/onboarding/termine");
    if (r.status === 403 && r.json?.code === "zusage_erforderlich") { setZusageOffen(true); setLaedt(false); return; }
    if (r.status === 404) { setFehler("Dieser Raum steht deiner Rolle nicht zur Verfügung."); setLaedt(false); return; }
    if (r.ok) { setTermine(r.json.termine || []); setFehler(null); }
    else setFehler(r.json?.error || "Die Termine konnten nicht geladen werden.");
    const k = await api("/agent/onboarding/kennzahlen");
    if (k.ok) setZahlen(k.json);
    setLaedt(false);
  }, []);
  useEffect(() => { void laden(); }, [laden]);

  // ── AUS DEM KALENDER DIREKT INS GESPRAECH (27.08.2026, Team-P.11) ──────
  // Der Kalender verlinkt Onboarding-Termine mit ?person=<id> hierher.
  // Liegt zu dieser Person ein Termin in der Liste, oeffnet sich das Cockpit
  // von selbst — ohne weiteren Klick im richtigen Gespraech. Einmalig je
  // Seitenaufruf, damit das Schliessen nicht sofort wieder aufgeht.
  const [autoGeoeffnet, setAutoGeoeffnet] = useState(false);
  useEffect(() => {
    if (autoGeoeffnet || laedt || termine.length === 0) return;
    try {
      const pid = Number(new URLSearchParams(window.location.search).get("person"));
      if (!pid) { setAutoGeoeffnet(true); return; }
      const t = termine.find((x) => Number(x.personId) === pid && x.status !== "erledigt")
        ?? termine.find((x) => Number(x.personId) === pid);
      if (t) setCockpit(t);
      setAutoGeoeffnet(true);
    } catch { setAutoGeoeffnet(true); }
  }, [autoGeoeffnet, laedt, termine]);

  // ── 24.08.2026: DIE KACHELN ZÄHLTEN HEUTE, DIE LISTEN ZEIGTEN DREISSIG TAGE
  // ────────────────────────────────────────────────────────────────────────
  // VORHER liest die Kachel „Heute erledigt" den Serverwert `heuteErledigt`
  // (nur der heutige Tag), der Klick darauf zeigte aber ALLE abgeschlossenen
  // Gespräche des 30-Tage-Fensters. Dasselbe bei „Nicht erschienen".
  // GEMESSEN bei Rifka Rovcanin (Konto 811) am 24.08.2026: Kachel
  // „Heute erledigt" stand auf 0 — die Liste darunter hatte 54 Zeilen. Kachel
  // „Nicht erschienen" stand auf 0 — die Liste hatte 21 Zeilen.
  // NACHHER zeigt die Liste denselben Tag, den die Kachel zählt.
  const heuteBerlin = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
  const amHeute = (iso: string | null | undefined) => !!iso
    && new Date(iso).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }) === heuteBerlin;
  const offene = useMemo(() => termine.filter((t) => !sgErledigt(t)), [termine]);
  const zuDokumentieren = useMemo(() => termine.filter(sgZuDokumentieren)
    .sort((a, b) => +new Date(b.erledigtAm ?? b.beginn) - +new Date(a.erledigtAm ?? a.beginn)), [termine]);
  const erledigte = useMemo(() => termine.filter((t) => sgErledigt(t) && amHeute(t.erledigtAm ?? t.abgesagtAm))
    .sort((a, b) => +new Date(b.erledigtAm ?? b.beginn) - +new Date(a.erledigtAm ?? a.beginn)), [termine, heuteBerlin]); // eslint-disable-line react-hooks/exhaustive-deps
  const heutige = useMemo(() => termine.filter((t) => t.heute), [termine]);
  const noshows = useMemo(() => termine.filter((t) => t.status === "verpasst" && amHeute(t.erledigtAm)), [termine, heuteBerlin]); // eslint-disable-line react-hooks/exhaustive-deps
  // Das Herz der Seite: der nächste offene Termin (überfällige zuerst — die sind JETZT dran).
  const naechster = offene.find((t) => t.status === "gebucht") ?? null;

  const liste = filter === "erledigt" ? erledigte : filter === "heute" ? heutige : filter === "noshow" ? noshows : filter === "dokumentieren" ? zuDokumentieren : offene;
  const tage = useMemo(() => {
    const map = new Map<string, SgTermin[]>();
    for (const t of liste) { const l = map.get(t.datum) || []; l.push(t); map.set(t.datum, l); }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [liste]);

  if (zusageOffen) return <div className="ob"><div className="ob-hell"><ZusageTafel basis="/agent/onboarding/zusage" ton="dunkel" onAngenommen={() => { setZusageOffen(false); setLaedt(true); void laden(); }} /></div></div>;

  const kacheln: { k: Filter; label: string; wert: number | undefined; hinweis: string }[] = [
    { k: "heute", label: "Heute geplant", wert: zahlen?.heuteGeplant, hinweis: "Startgespräche, die heute stattfinden sollen. Klick zeigt den heutigen Tag." },
    // 24.08.2026: Beide Beschriftungen sagen jetzt „heute" — und die Liste
    // darunter zeigt genau diesen Tag (vorher: 30 Tage, siehe oben).
    { k: "erledigt", label: "Heute erledigt", wert: zahlen?.heuteErledigt, hinweis: "Heute geführte Gespräche – jedes hat ein Konto freigeschaltet. Klick zeigt sie." },
    { k: "noshow", label: "Heute nicht erschienen", wert: zahlen?.heuteNoShow, hinweis: "Heute nicht erschienen. Diese Kunden werden automatisch erneut eingeladen. Klick zeigt sie." },
    { k: "wartende", label: "Wartet auf Gespräch", wert: zahlen?.wartend, hinweis: "Bezahlte Kunden, deren Konto bis zum Startgespräch eingeschränkt bleibt. Klick öffnet die Liste zum Einladen." },
    // P10: Gespräch geführt, Doku fehlt — erst der Cockpit-Abschluss vergütet.
    { k: "dokumentieren", label: "Zu dokumentieren", wert: zuDokumentieren.length, hinweis: "Gespräch hat stattgefunden, das Onboarding ist aber noch nicht dokumentiert. Cockpit öffnen, Agenda nachtragen — damit kommt auch die Vergütung." },
  ];

  return (
    <div className="ob">
      <section className="ob-kopf">
        <span className="ob-pille">{datumLang(jetzt)} · Onboarding</span>
        <h1>{naechster ? <>Dein nächstes <span className="ob-verlauf">Onboarding</span>.</> : (zahlen?.wartend ?? 0) > 0 ? <><span className="ob-verlauf">{zahlen?.wartend}</span> {zahlen?.wartend === 1 ? "Kunde wartet" : "Kunden warten"} auf ihr Gespräch.</> : <>Alle Gespräche <span className="ob-verlauf">geführt.</span></>}</h1>
        <p>Hier machst du deine Startgespräche: Cockpit öffnen, Gespräch führen, Konto freischalten. Wer noch keinen Termin hat, bekommt mit einem Klick die Einladung.</p>
      </section>

      {fehler && <p className="ob-fehler">{fehler}</p>}
      {meldung && <p className={`ob-meldung${meldung.warn ? " warn" : ""}`}>{meldung.text}</p>}

      {!fehler && (
        <section className={`ob-fokus${naechster ? "" : " leer"}`} aria-label="Dein nächstes Onboarding">
          {laedt ? <p className="ob-lade">Lade …</p> : naechster ? (
            <FokusKarte t={naechster} jetzt={jetzt} onCockpit={() => setCockpit(naechster)}
                        onFertig={() => void laden()} flash={flash} />
          ) : (
            <div className="ob-fokus-leer">
              <b>Kein offenes Startgespräch.</b>
              <span>{(zahlen?.wartendOhneTermin ?? 0) > 0 ? `${zahlen?.wartendOhneTermin} Wartende haben noch keinen Termin – lade sie unten ein.` : "Sobald ein Kunde bucht, steht das Gespräch hier."}</span>
              {(zahlen?.wartendOhneTermin ?? 0) > 0 && <button type="button" className="ob-knopf" onClick={() => setFilter("wartende")}>Wartende ansehen <ChevronRight size={15} /></button>}
            </div>
          )}
        </section>
      )}

      <p className="ob-ziel">Ziel jedes Gesprächs: <b>Er weiß, was er als Nächstes tut</b> — und sein Kundenbereich ist freigeschaltet. Die Bonitätsauswertung ist für neue Paketkunden im Paket enthalten; zeigt die Akte einen Preis und er kauft sie, sind das 10 € für dich.</p>

      <section className="ob-kacheln" aria-label="Kennzahlen und Filter">
        {kacheln.map((k) => (
          <button key={k.k} type="button" title={k.hinweis} className={`ob-kachel${filter === k.k ? " an" : ""}${k.k === "wartende" ? " hervor" : ""}`}
                  onClick={() => setFilter(filter === k.k ? "offen" : k.k)} aria-pressed={filter === k.k}>
            <small>{k.label}</small>
            <b>{zahlen ? (k.wert ?? 0) : "–"}</b>
            {k.k === "wartende" && zahlen != null && <span>{zahlen.wartendOhneTermin ?? 0} ohne Termin{zahlen.nurEigene === false ? " · Leitung: alle Mitarbeiter" : ""}</span>}
          </button>
        ))}
      </section>
      {zahlen && <p className="ob-fussnote">{zahlen.nurEigene ? "Zahlen aus deinem Bestand" : "Zahlen hausweit · Leitung: alle Mitarbeiter"} · Freigeschaltet in 7 Tagen: {zahlen.freigeschaltetWoche ?? 0}{filter !== "offen" ? " · Kachel erneut klicken = alle offenen" : ""}</p>}

      {filter === "wartende" && <Wartende onGeaendert={() => void laden()} flash={flash} />}

      {filter !== "wartende" && (
        <section className="ob-liste">
          {laedt && <p className="ob-lade">Lade …</p>}
          {!laedt && tage.length === 0 && (
            <div className="ob-block"><p className="ob-leer">{filter === "erledigt" ? "Heute noch nichts abgeschlossen. Geführte und verpasste Gespräche von heute stehen hier – mit Haken und Uhrzeit." : filter === "noshow" ? "Heute ist niemand ausgeblieben. Gut so." : filter === "heute" ? "Heute steht kein Startgespräch an." : `Kein offenes Startgespräch. Bezahlte Kunden werden beim ersten Login eingeladen und wählen ihre Zeit selbst.${erledigte.length ? ` ${erledigte.length} heute bearbeitete stehen unter „Heute erledigt“.` : ""}`}</p></div>
          )}
          {!laedt && tage.map(([datum, dl]) => (
            <div key={datum}>
              <span className={`ob-tag-titel${dl[0].heute ? " heute" : ""}`}>{dl[0].heute ? "Heute" : dl[0].datumText}</span>
              <div className="ob-liste">
                {dl.map((t) => <SgKarte key={t.id} t={t} offen={offen === t.id} onOeffnen={() => setOffen(offen === t.id ? null : t.id)} onFertig={() => void laden()} onCockpit={() => setCockpit(t)} flash={flash} />)}
              </div>
            </div>
          ))}
        </section>
      )}

      {cockpit && (
        <OnboardingCockpit
          termin={{ id: cockpit.id, personId: cockpit.personId, name: cockpit.name, telefon: cockpit.telefon ?? null, email: cockpit.email ?? null, beginn: cockpit.beginn, datumText: cockpit.datumText, uhrzeit: cockpit.uhrzeit, dauerMin: cockpit.dauerMin, status: cockpit.status }}
          onZu={() => setCockpit(null)}
          // 24.08.2026: VORHER stand vor JEDER Meldung „Startgespräch
          // abgeschlossen." — auch vor „Nicht erschienen …". NACHHER steht
          // da, was der Server wirklich getan hat; und `warn` färbt die
          // Meldung bernstein, wenn die E-Mail an den Kunden nicht rausging.
          onFertig={(m, warn) => { setCockpit(null); flash(m || "Festgehalten.", warn); void laden(); }}
          onAnrufen={(nummer, personId, name) => anrufen(nummer, personId, name)}
        />
      )}
      {/* 24.08.2026 (Justin): Jeder Raum erklaert sich beim ersten
          Betreten selbst — danach jederzeit ueber den Knopf unten links. */}
      <Rundgang raum="onboarding" titel={RUNDGAENGE.onboarding.titel} schritte={RUNDGAENGE.onboarding.schritte} />
    </div>
  );
}

// ── Fokus-Karte: nächster Termin, Countdown, Lage-Kurzzeile, großer Knopf ────
function FokusKarte({ t, jetzt, onCockpit, onFertig, flash }: {
  t: SgTermin; jetzt: Date; onCockpit: () => void;
  onFertig: () => void; flash: (text: string, warn?: boolean) => void;
}) {
  // 24.08.2026: Die Grund-Wahl klappt UNTER der Karte auf — sie ersetzt die
  // Karte nicht. Wer sie versehentlich öffnet, sieht weiter, um wen es geht.
  const [neOffen, setNeOffen] = useState(false);
  useEffect(() => { setNeOffen(false); }, [t.id]);
  const [lage, setLage] = useState<{ paket?: string | null; zahlungsstand?: string | null; bonitaet?: string | null } | null>(null);
  useEffect(() => {
    let weg = false;
    setLage(null);
    void api(`/agent/onboarding/person/${t.personId}/lage`).then((r) => { if (!weg && r.ok) setLage(r.json); });
    return () => { weg = true; };
  }, [t.personId]);
  const cd = countdown(t.beginn, jetzt);
  const kurz = lage ? [lage.paket, lage.zahlungsstand, lage.bonitaet].filter(Boolean).join(" · ") : null;
  return (
    <>
    <div className="ob-fokus-innen">
      <div className="ob-fokus-links">
        <small>Dein nächstes Onboarding</small>
        <b className="ob-fokus-name">{t.name}</b>
        <span className="ob-fokus-zeit">{t.heute ? "Heute" : t.datumText} · {t.uhrzeit} Uhr · {t.dauerMin} min{t.terminArtText ? <em className="ob-marke blau" style={t.terminArtTon ? { color: t.terminArtTon, borderColor: `${t.terminArtTon}66` } : undefined}>{t.terminArtText}</em> : null}</span>
        <span className="ob-fokus-lage">{kurz || (lage === null ? "Lade Lage …" : "Lage in der Karte unten")}</span>
      </div>
      <div className="ob-fokus-rechts">
        <b className={`ob-countdown${cd.dran ? " dran" : ""}`}>{cd.text}</b>
        <div className="ob-fokus-knoepfe">
          <button type="button" className="ob-knopf gross" onClick={onCockpit}><Headset size={17} strokeWidth={1.75} /> Gespräch führen</button>
          {t.telefon && <button type="button" className="ob-knopf still" onClick={() => anrufen(t.telefon, t.personId, t.name)}><Phone size={15} strokeWidth={1.75} /> Anrufen</button>}
          <Link href={`/agent/kunden?person=${t.personId}`} className="ob-knopf still"><ExternalLink size={15} strokeWidth={1.75} /> Akte</Link>
          {/* ── 24.08.2026 (Auftrag des Inhabers) ────────────────────────────
              VORHER: Auf dieser Karte gab es nur „Gespräch führen“, „Anrufen“
              und „Akte“. Wer allein am Hörer saß, hatte hier keinen Weg — er
              musste die Karte unten aufklappen und fand dort einen einzigen
              Knopf mit einer einzigen Folge.
              NACHHER: der leise Knopf hier, und die Gründe klappen darunter
              auf. LEISE mit Absicht: Das Ziel ist das Gespräch, nicht der
              No-Show. */}
          <button type="button" className="ob-knopf leise" aria-expanded={neOffen}
                  onClick={() => setNeOffen((v) => !v)}>
            {neOffen ? "Doch nicht" : "Kunde nicht erschienen"}
          </button>
        </div>
      </div>
    </div>
    {neOffen && (
      <NichtErschienenWahl
        termin={{ id: t.id, name: t.name }}
        onAbbruch={() => setNeOffen(false)}
        onFertig={(hinweis, warn) => { setNeOffen(false); flash(hinweis, warn); onFertig(); }}
      />
    )}
    </>
  );
}

// ── Eine Terminkarte (übernommen aus calendar.tsx, E-051) ────────────────────
function SgKarte({ t, offen, onOeffnen, onFertig, onCockpit, flash }: { t: SgTermin; offen: boolean; onOeffnen: () => void; onFertig: () => void; onCockpit: () => void; flash: (text: string, warn?: boolean) => void }) {
  const [notiz, setNotiz] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [verlauf, setVerlauf] = useState<any[] | null>(null);
  const [notizFehler, setNotizFehler] = useState<string | null>(null);
  // 24.08.2026: derselbe Weg wie auf der Fokus-Karte, damit niemand zwei
  // verschiedene Bedeutungen von „nicht erschienen“ lernen muss.
  const [neOffen, setNeOffen] = useState(false);
  useEffect(() => {
    if (!offen) return;
    let weg = false;
    void api(`/agent/onboarding/person/${t.personId}/verlauf`).then((r) => { if (!weg) setVerlauf(r.ok ? (r.json.verlauf ?? []) : []); });
    return () => { weg = true; };
  }, [offen, t.personId]);
  const notizSpeichern = async () => {
    const text = notiz.trim();
    if (text.length < 2) { setNotizFehler("Bitte etwas mehr als ein Zeichen."); return; }
    setBusy("notiz"); setNotizFehler(null);
    const r = await api(`/agent/onboarding/person/${t.personId}/notiz`, { method: "POST", body: JSON.stringify({ notiz: text }) });
    setBusy(null);
    if (!r.ok) { setNotizFehler(r.json?.error || "Die Notiz wurde nicht gespeichert."); return; }
    setNotiz(""); setVerlauf(r.json.verlauf ?? []); flash("Notiz gespeichert – sie steht im Verlauf des Kunden.");
  };
  // 24.08.2026: Nur noch „Nachtragen: geführt“ geht diesen Weg. „Nicht
  // erschienen“ läuft über die Grund-Wahl — siehe unten.
  const dokumentieren = async (ergebnis: "erledigt") => {
    setBusy(ergebnis);
    const r = await api(`/agent/onboarding/termine/${t.id}/ergebnis`, { method: "POST", body: JSON.stringify({ ergebnis, notiz: notiz.trim() || undefined }) });
    setBusy(null);
    if (!r.ok) { flash(r.json?.error || "Nicht gespeichert – bitte erneut versuchen.", true); return; }
    flash(r.json.hinweis || "Festgehalten."); setNotiz(""); onFertig();
  };
  const einladen = async () => {
    setBusy("einladung");
    const r = await api(`/agent/onboarding/person/${t.personId}/einladung`, { method: "POST" });
    setBusy(null);
    flash(r.ok ? `Einladung verschickt an ${t.email}` : (r.json?.error || r.json?.grund || "Nicht verschickt – bitte später erneut."), !r.ok);
  };
  return (
    <div className={`ob-karte${t.heute ? " heute" : ""}`}>
      <div className="ob-karte-kopf">
        <div className="ob-zeit"><b>{t.uhrzeit}</b><small>{t.dauerMin} min</small></div>
        <div className="ob-wer" onClick={onOeffnen} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter") onOeffnen(); }}>
          <b>{t.name}</b>
          <small>
            {t.terminArtText && <span className="ob-marke blau" style={t.terminArtTon ? { color: t.terminArtTon, borderColor: `${t.terminArtTon}66` } : undefined}>{t.terminArtText}</span>}
            <span>{t.telefon || "keine Nummer hinterlegt"}</span>
            {t.status === "erledigt" && !sgZuDokumentieren(t) && <span className="ob-marke kunde"><Check size={10} style={{ marginRight: 3 }} />erledigt{t.erledigtAm ? ` · ${uhr(new Date(t.erledigtAm))}` : ""}</span>}
            {/* P10: geführt, aber noch nicht dokumentiert — auffällig, mit Weg. */}
            {sgZuDokumentieren(t) && <span className="ob-marke" style={{ background: "rgba(251,191,36,.16)", color: "#fbbf24" }}>zu dokumentieren</span>}
            {t.status === "verpasst" && <span className="ob-marke warn">nicht erschienen</span>}
            {!!t.abgesagtAm && <span className="ob-marke">vom Kunden abgesagt · {zeitTag(t.abgesagtAm)}</span>}
          </small>
        </div>
        <div className="ob-aktion">
          {t.status === "gebucht" && <button type="button" className="ob-knopf klein" onClick={onCockpit}>Gespräch führen</button>}
          {/* P10: Das Cockpit trägt die Agenda nach und schließt ab — erst
              damit verschwindet die Karte und die Vergütung wird gebucht. */}
          {sgZuDokumentieren(t) && <button type="button" className="ob-knopf klein" onClick={onCockpit}>Doku nachtragen &amp; abschließen</button>}
          {t.telefon && <button type="button" className="ob-knopf klein still" onClick={() => anrufen(t.telefon, t.personId, t.name)}><Phone size={14} strokeWidth={1.75} /> Anrufen</button>}
          <button type="button" className="ob-knopf klein still" onClick={onOeffnen}>{offen ? "Zu" : "Mehr"}</button>
        </div>
      </div>
      {offen && (
        <div className="ob-auf">
          <div><span className="ob-titel">Lage des Kunden</span><div className="ob-hell"><LageTafel personId={t.personId} basis="/agent/onboarding/person" /></div></div>
          {t.status === "gebucht" && (
            <div>
              <span className="ob-titel">Ergebnis festhalten</span>
              <div className="ob-aktion" style={{ justifyContent: "flex-start" }}>
                <button type="button" className="ob-knopf klein" onClick={onCockpit} disabled={!!busy}>Gespräch führen</button>
                <button type="button" className="ob-knopf klein still" onClick={() => void dokumentieren("erledigt")} disabled={!!busy}>{busy === "erledigt" ? "…" : "Nachtragen: geführt"}</button>
                {/* VORHER (bis 24.08.2026): Dieser Knopf schickte sofort und
                    ohne Rückfrage die Mail „Termin verpasst“ — auch wenn der
                    Kunde in Wahrheit abgesagt hatte oder die Nummer falsch war.
                    NACHHER klappt derselbe Weg wie auf der Fokus-Karte auf: erst
                    der Grund, dann die dazu passende Folge.
                    GRUND: Auftrag des Inhabers vom 24.08.2026. */}
                <button type="button" className="ob-knopf klein still" aria-expanded={neOffen}
                        onClick={() => setNeOffen((v) => !v)} disabled={!!busy}>
                  {neOffen ? "Doch nicht" : "Kunde nicht erschienen"}
                </button>
                <button type="button" className="ob-knopf klein still" onClick={() => void einladen()} disabled={!!busy}>{busy === "einladung" ? "…" : "Einladung erneut senden"}</button>
              </div>
              {neOffen ? (
                <NichtErschienenWahl
                  termin={{ id: t.id, name: t.name }}
                  onAbbruch={() => setNeOffen(false)}
                  onFertig={(hinweis, warn) => { setNeOffen(false); flash(hinweis, warn); onFertig(); }}
                />
              ) : (
                <p className="ob-lade" style={{ marginTop: 8 }}>Nicht zustande gekommen? Der Grund entscheidet, was der Kunde bekommt — neuer Termin, Bitte um die richtige Nummer, oder gar nichts.</p>
              )}
            </div>
          )}
          <div>
            <span className="ob-titel">Notiz zum Kunden</span>
            <textarea className="ob-feld" rows={2} value={notiz} onChange={(e) => { setNotiz(e.target.value); setNotizFehler(null); }} placeholder="Was ist zu wissen? Steht danach im Verlauf des Kunden." aria-label="Notiz zum Kunden" />
            <div className="ob-form-knoepfe" style={{ marginTop: 8 }}>
              <button type="button" className="ob-knopf klein still" onClick={() => void notizSpeichern()} disabled={busy === "notiz" || notiz.trim().length < 2}>{busy === "notiz" ? "Speichert …" : "Notiz speichern"}</button>
              {notizFehler && <small style={{ color: "#f87171" }} role="alert">{notizFehler}</small>}
            </div>
            {!verlauf && <p className="ob-lade" style={{ marginTop: 8 }}>Lade Verlauf …</p>}
            {verlauf && verlauf.length === 0 && <p className="ob-lade" style={{ marginTop: 8 }}>Noch kein Eintrag.</p>}
            {verlauf && verlauf.length > 0 && <ul className="ob-verlauf-liste">{verlauf.map((v: any, i: number) => <li key={i}><b>{zeitTag(v.am)}</b> · <span>{v.agent_name || "System"}</span>{v.notiz && <> — {v.notiz}</>}</li>)}</ul>}
          </div>
          {t.notiz && <p className="ob-notiz">Gesprächsnotiz: {String(t.notiz).replace(/^Gesprächsnotiz:\s*/i, "")}</p>}
          <Link href={`/agent/kunden?person=${t.personId}`} className="ob-link"><ExternalLink size={14} /> Zur Akte</Link>
        </div>
      )}
    </div>
  );
}

// ── Die Wartenden (übernommen aus calendar.tsx, E-051) ───────────────────────
// E-184 (11.09.2026, Team-Feedback Punkt 4): Die Leitung sieht hier ALLE
// Kunden aller Mitarbeiter ohne gebuchtes Startgespräch — Chips „Kein
// Startgespräch gebucht" (Standard) / „Alle", „Noch nie eingeladen" / „Länger
// als 7 Tage nicht" / „Egal", Auswahlfeld je Betreuer — und lädt per
// Sammelversand ein: erst die Vorschau (wer geht, wer wird warum
// übersprungen), dann „Jetzt senden". Jede Einladung steht danach in der Akte.
// Für alle anderen Rollen bleibt die Liste, wie sie war: eigene Kunden,
// Einzelknopf je Zeile. Der Server bildet die Empfängermenge selbst — die
// Haken hier sind ein Wunsch, keine Wahrheit.
type SgFilter = "kein_startgespraech" | "alle";
type EingeladenFilter = "nie" | "aelter7" | "alle";
interface BetreuerEintrag { id: number | null; name: string; anzahl: number }
interface SammelZeile { personId: number; name: string; grund: string }
interface SammelVorschau { wuerdenGehen: number; uebersprungen: SammelZeile[]; namen: string[]; alle: boolean; personIds: number[]; stand: { filter: SgFilter; eingeladen: EingeladenFilter; betreuer: string } }
interface SammelErgebnis { gesendet: number; uebersprungen: SammelZeile[]; fehlgeschlagen: SammelZeile[]; meldung: string }
const SG_CHIPS: [SgFilter, string][] = [["kein_startgespraech", "Kein Startgespräch gebucht"], ["alle", "Alle"]];
const EIN_CHIPS: [EingeladenFilter, string][] = [["nie", "Noch nie eingeladen"], ["aelter7", "Länger als 7 Tage nicht"], ["alle", "Egal"]];
const tageSeit = (iso: string) => Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));
const vorTagen = (n: number) => n === 0 ? "heute" : n === 1 ? "gestern" : `vor ${n} Tagen`;

function Wartende({ onGeaendert, flash }: { onGeaendert: () => void; flash: (text: string, warn?: boolean) => void }) {
  const [zeilen, setZeilen] = useState<Wartender[] | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [sgFilter, setSgFilter] = useState<SgFilter>("kein_startgespraech");
  const [eingeladen, setEingeladen] = useState<EingeladenFilter>("alle");
  const [betreuer, setBetreuer] = useState("");
  const [leitung, setLeitung] = useState(false);
  const [betreuerListe, setBetreuerListe] = useState<BetreuerEintrag[]>([]);
  const [auswahl, setAuswahl] = useState<Set<number>>(() => new Set());
  const [busy, setBusy] = useState<number | null>(null);
  const [link, setLink] = useState<Record<number, string>>({});
  const [vorschau, setVorschau] = useState<SammelVorschau | null>(null);
  const [ergebnis, setErgebnis] = useState<SammelErgebnis | null>(null);
  const [sammelBusy, setSammelBusy] = useState(false);

  const laden = useCallback(async () => {
    const q = new URLSearchParams({ filter: sgFilter, eingeladen });
    if (betreuer) q.set("betreuer", betreuer);
    const r = await api(`/agent/onboarding/wartende?${q.toString()}`);
    if (r.ok) {
      const neu: Wartender[] = r.json.wartende || [];
      setZeilen(neu); setLeitung(!!r.json.leitung); setBetreuerListe(r.json.betreuerListe || []); setFehler(null);
      // Die Auswahl darf nur enthalten, was gerade sichtbar ist.
      setAuswahl((a) => new Set(Array.from(a).filter((id) => neu.some((z) => z.personId === id))));
      // Eine stehende Vorschau gehört zu einer anderen Empfängermenge — weg damit.
      setVorschau(null);
    } else setFehler(r.json?.error || `Die Liste kam nicht (HTTP ${r.status}).`);
  }, [sgFilter, eingeladen, betreuer]);
  useEffect(() => { void laden(); }, [laden]);

  const einladen = async (w: Wartender) => {
    setBusy(w.personId);
    const r = await api(`/agent/onboarding/wartende/${w.personId}/einladung`, { method: "POST" });
    setBusy(null);
    if (r.json?.terminLink) setLink((l) => ({ ...l, [w.personId]: r.json.terminLink }));
    if (r.ok) { flash(`Einladung verschickt – ${w.name} hat den Terminlink per E-Mail bekommen.`); void laden(); onGeaendert(); }
    else flash(r.json?.error || r.json?.grund || "Nicht verschickt – bitte anrufen und den Link durchgeben.", true);
  };

  // ── Sammelversand (nur Leitung) ────────────────────────────────────────
  const sichtbar = zeilen ?? [];
  const alleGewaehlt = sichtbar.length > 0 && sichtbar.every((w) => auswahl.has(w.personId));
  const umschalten = (id: number) => setAuswahl((a) => { const n = new Set(a); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const alleWaehlen = () => setAuswahl(alleGewaehlt ? new Set() : new Set(sichtbar.map((w) => w.personId)));
  // Der Filterstand wird in die Vorschau EINGEFROREN: Was die Leitung gesehen
  // hat, wird gesendet — nicht, was sie danach noch umgeschaltet hat.
  type SammelStand = SammelVorschau["stand"];
  const sammelBody = (alle: boolean, personIds: number[], schreiben: boolean, stand: SammelStand) => JSON.stringify(alle
    ? { alle: true, filter: stand.filter, eingeladen: stand.eingeladen, betreuer: stand.betreuer || undefined, schreiben }
    : { personIds, filter: stand.filter, schreiben });
  const sammelVorschau = async (alle: boolean) => {
    const personIds = alle ? [] : Array.from(auswahl);
    if (!alle && personIds.length === 0) return;
    const stand: SammelStand = { filter: sgFilter, eingeladen, betreuer };
    setSammelBusy(true); setErgebnis(null);
    const r = await api("/agent/onboarding/wartende/einladen", { method: "POST", body: sammelBody(alle, personIds, false, stand) });
    setSammelBusy(false);
    if (!r.ok) { flash(r.json?.error || "Die Vorschau kam nicht – bitte erneut versuchen.", true); return; }
    setVorschau({ wuerdenGehen: Number(r.json.wuerdenGehen || 0), uebersprungen: r.json.uebersprungen || [], namen: r.json.namen || [], alle, personIds, stand });
  };
  const sammelSenden = async () => {
    if (!vorschau || vorschau.wuerdenGehen === 0) return;
    setSammelBusy(true);
    const r = await api("/agent/onboarding/wartende/einladen", { method: "POST", body: sammelBody(vorschau.alle, vorschau.personIds, true, vorschau.stand) });
    setSammelBusy(false);
    if (!r.ok) { flash(r.json?.error || "Der Versand ist nicht durchgelaufen – bitte die Liste neu laden und prüfen.", true); return; }
    setVorschau(null); setAuswahl(new Set());
    setErgebnis({ gesendet: Number(r.json.gesendet || 0), uebersprungen: r.json.uebersprungen || [], fehlgeschlagen: r.json.fehlgeschlagen || [], meldung: r.json.meldung || "" });
    flash(r.json.meldung || `${r.json.gesendet} Einladungen verschickt.`, Number(r.json.gesendet || 0) === 0);
    void laden(); onGeaendert();
  };

  const gesamt = betreuerListe.reduce((s, b) => s + b.anzahl, 0);
  return (
    <section className="ob-block">
      <div className="ob-block-kopf">
        <div><b>Bezahlt, aber noch kein Startgespräch</b><br /><small>{leitung ? "Leitung: alle Kunden aller Mitarbeiter. Haken setzen und die Auswahl einladen – oder alle offenen auf einmal. Jede Einladung steht danach in der Akte." : "Nach Wartezeit sortiert. Ohne Termin: Terminlink mit einem Klick. Ohne Reaktion: anrufen."}</small></div>
        <div className="ob-wartend-filter" role="group" aria-label="Startgespräch">{SG_CHIPS.map(([k, l]) => <button key={k} type="button" className={sgFilter === k ? "an" : ""} aria-pressed={sgFilter === k} onClick={() => setSgFilter(k)}>{l}</button>)}</div>
      </div>
      <div className="ob-wartend-leiste">
        <div className="ob-wartend-filter klein" role="group" aria-label="Einladung">{EIN_CHIPS.map(([k, l]) => <button key={k} type="button" className={eingeladen === k ? "an" : ""} aria-pressed={eingeladen === k} onClick={() => setEingeladen(k)}>{l}</button>)}</div>
        {leitung && (
          <select className="ob-select" value={betreuer} onChange={(e) => setBetreuer(e.target.value)} aria-label="Betreuer">
            <option value="">Alle Mitarbeiter ({gesamt})</option>
            {betreuerListe.map((b) => <option key={b.id ?? "ohne"} value={b.id ?? "ohne"}>{b.name} ({b.anzahl})</option>)}
          </select>
        )}
      </div>
      {leitung && (
        <div className="ob-sammel-kopf">
          <label className="ob-wahl"><input type="checkbox" checked={alleGewaehlt} onChange={alleWaehlen} disabled={sichtbar.length === 0} /> Alle sichtbaren wählen ({sichtbar.length})</label>
          <div className="ob-aktion">
            <button type="button" className="ob-knopf klein" disabled={auswahl.size === 0 || sammelBusy} onClick={() => void sammelVorschau(false)}>{sammelBusy ? "Prüft …" : `Einladung an Auswahl (${auswahl.size})`}</button>
            <button type="button" className="ob-knopf klein still" disabled={sammelBusy || sichtbar.length === 0} onClick={() => void sammelVorschau(true)}>Alle offenen einladen</button>
          </div>
        </div>
      )}
      {vorschau && (
        <div className="ob-vorschau" role="region" aria-label="Sammelversand prüfen">
          <b>{vorschau.wuerdenGehen === 0 ? "Keine Einladung würde rausgehen" : `${vorschau.wuerdenGehen} ${vorschau.wuerdenGehen === 1 ? "Einladung würde" : "Einladungen würden"} jetzt rausgehen`}{vorschau.alle ? " (alle offenen in dieser Ansicht)" : " (deine Auswahl)"}.</b>
          {vorschau.namen.length > 0 && <p className="ob-vorschau-namen">{vorschau.namen.join(", ")}</p>}
          {vorschau.uebersprungen.length > 0 && (
            <details open={vorschau.wuerdenGehen === 0}>
              <summary>{vorschau.uebersprungen.length} {vorschau.uebersprungen.length === 1 ? "wird" : "werden"} übersprungen – warum</summary>
              <ul>{vorschau.uebersprungen.map((u) => <li key={u.personId}><b>{u.name}</b> — {u.grund}</li>)}</ul>
            </details>
          )}
          <div className="ob-form-knoepfe">
            <button type="button" className="ob-knopf klein" disabled={vorschau.wuerdenGehen === 0 || sammelBusy} onClick={() => void sammelSenden()}>{sammelBusy ? "Sendet …" : `Jetzt senden (${vorschau.wuerdenGehen})`}</button>
            <button type="button" className="ob-knopf klein still" disabled={sammelBusy} onClick={() => setVorschau(null)}>Abbrechen</button>
            <small>Höchstens eine Einladung je 7 Tage – wer kürzlich eine bekam, bleibt außen vor. Jede versandte Mail steht in der Akte des Kunden.</small>
          </div>
        </div>
      )}
      {ergebnis && (
        <div className="ob-vorschau fertig" role="status">
          <b>{ergebnis.meldung || `${ergebnis.gesendet} Einladungen verschickt.`}</b>
          {ergebnis.fehlgeschlagen.length > 0 && (
            <details open>
              <summary>{ergebnis.fehlgeschlagen.length} fehlgeschlagen – der Kunde hat nichts erhalten</summary>
              <ul>{ergebnis.fehlgeschlagen.map((u) => <li key={u.personId}><b>{u.name}</b> — {u.grund}</li>)}</ul>
            </details>
          )}
          {ergebnis.uebersprungen.length > 0 && (
            <details>
              <summary>{ergebnis.uebersprungen.length} übersprungen</summary>
              <ul>{ergebnis.uebersprungen.map((u) => <li key={u.personId}><b>{u.name}</b> — {u.grund}</li>)}</ul>
            </details>
          )}
          <div className="ob-form-knoepfe"><button type="button" className="ob-knopf klein still" onClick={() => setErgebnis(null)}>Schließen</button></div>
        </div>
      )}
      {fehler && <p className="ob-fehler">{fehler} <button type="button" className="ob-knopf klein still" style={{ marginLeft: 8 }} onClick={() => void laden()}>Noch einmal laden</button></p>}
      {!zeilen && !fehler && <p className="ob-lade">Lade …</p>}
      {zeilen && sichtbar.length === 0 && <p className="ob-leer">{sgFilter === "kein_startgespraech" ? "Niemand ohne gebuchtes Startgespräch" : "Niemand wartet"}{eingeladen === "nie" ? ", der noch nie eingeladen wurde" : eingeladen === "aelter7" ? ", der länger als 7 Tage nicht eingeladen wurde" : ""}.</p>}
      {sichtbar.map((w) => {
        const gebucht = w.terminGebucht ?? !!w.terminAm;
        const gewaehlt = auswahl.has(w.personId);
        const q = w.naechsterTerminQuelle;
        // E-283 (05.10.2026): das Limit-Gespräch eigens — es ist nie das Startgespräch.
        const terminArt = q === "onboarding_call" || !q ? "Startgespräch gebucht" : q === "inkasso_call" ? "Termin (Inkasso) gebucht — kein Startgespräch" : q === "support" ? "Termin (Support) gebucht — kein Startgespräch" : q === "limit_gespraech" ? "Limit-Gespräch gebucht — kein Startgespräch" : "Termin gebucht — kein Startgespräch";
        const stand = gebucht ? { ton: q === "onboarding_call" || !q ? "gut" : "warn", text: `${terminArt}: ${zeitTag(w.naechsterTerminAm || w.terminAm || "")}` }
          : w.terminAm ? { ton: "warn", text: `Termin war ${zeitTag(w.terminAm)} — ohne Ergebnis` }
          : w.eingeladenAm ? { ton: "warn", text: `Eingeladen am ${zeitTag(w.eingeladenAm)} — noch keine Buchung` }
          : { ton: "rot", text: "Noch nie eingeladen" };
        return (
          <div key={w.personId} className={`ob-zeile${leitung ? " mit-wahl" : ""}${gewaehlt ? " gewaehlt" : ""}`}>
            {leitung && <label className="ob-wahl"><input type="checkbox" checked={gewaehlt} onChange={() => umschalten(w.personId)} aria-label={`${w.name} auswählen`} /></label>}
            <div className="ob-wer">
              <b>{w.name}</b>
              <small>
                <span>{w.paket || "Paket"}</span>
                {w.betreuer && <span className="ob-betreuer">· {w.betreuer}</span>}
                {w.tage != null && <span>· bezahlt vor {w.tage} {w.tage === 1 ? "Tag" : "Tagen"}</span>}
                {w.verpasst > 0 && <span>· {w.verpasst}× nicht erschienen</span>}
                {w.letzteEinladung && <span>· zuletzt eingeladen {vorTagen(tageSeit(w.letzteEinladung))}{(w.einladungen7 ?? 0) > 1 ? ` (${w.einladungen7}× in 7 Tagen)` : ""}</span>}
              </small>
              <span className={`ob-stand ${stand.ton}`}>{stand.text}</span>
              {link[w.personId] && <span className="ob-code">Terminlink zum Durchgeben: {link[w.personId]}</span>}
            </div>
            <div className="ob-aktion">
              {w.telefon && <button type="button" className="ob-knopf klein" onClick={() => anrufen(w.telefon, w.personId, w.name)}><Phone size={14} strokeWidth={1.75} /> Anrufen</button>}
              {!gebucht && <button type="button" className="ob-knopf klein still" disabled={busy === w.personId} onClick={() => void einladen(w)}>{busy === w.personId ? "Sendet …" : (w.eingeladenAm || w.letzteEinladung) ? "Erneut einladen" : "Einladung senden"}</button>}
              <Link href={`/agent/kunden?person=${w.personId}`} className="ob-knopf klein still">Akte</Link>
            </div>
          </div>
        );
      })}
    </section>
  );
}
