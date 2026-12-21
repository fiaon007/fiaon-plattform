// ═══════════════════════════════════════════════════════════════════════════
// CHEFBÜRO › HEUTE — die Startseite (E-568, 21.12.2026)
//
// Justin: „Das gesamte Chef- und Admin-Büro ist 100 % ausgelegt auf Global … es muss wirklich geil sein, um darin
// arbeiten zu können.“
//
// Eine Frage, eine Antwort: Was ist als Nächstes dran? Oben EINE dunkle Kachel mit dem wichtigsten Schritt und seinem
// Knopf, darunter, wer wartet, dann wenige Zahlen. Jede Zeile ist einen Klick von der Tat entfernt.
//
// NICHTS wird hier neu gerechnet oder gespeichert: Mandanten, Fristen, Gespräche und Geld kommen aus der Global-Lage
// (GET /chef/global-lage, E-508/E-615), die Anrufe aus der Anrufseite (GET /chef/global-anrufen, E-611, nur Inhaber).
// Eine Zeile „Angebot“ öffnet dieselbe Karte wie in „Lage & Zahlen“ — mit Nachfassen, WhatsApp, Verlängern, Notiz.
// „Anrufen“ wählt über denselben Weg wie die Anrufseite und führt dorthin: Dort steht der Satz zur Aufzeichnung, dort
// wird mitgeschrieben und das Ergebnis eingetragen.
// Privatkunden kommen hier nicht vor. Tastatur: ↑ ↓ durch die Zeilen, Enter öffnet, ⌘K sucht.
// ═══════════════════════════════════════════════════════════════════════════
import { useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ChevronRight, Phone } from "lucide-react";
import { telefonBereit } from "@/lib/office-zustand";
import { tagKurz, tageZwischen, tagPlus, type LageAntwort } from "@shared/fiaon-chef-global-lage";
import type { DialerListe, DialerZeile } from "@shared/fiaon-global-dialer";
import { Fehlermeldung, Hochzaehler, useDaten } from "./chef-teile";
import { MandantKarte } from "./ChefGlobalLage";
import { DIENST, PFAD } from "./global-anrufen/netz";
import { dialer, titelVon } from "./global-anrufen/speicher";
import { istAnrufbar, reiheFiltern, reiheOrdnen } from "./global-anrufen/zustand";
import { uhrzeit } from "./global-anrufen/formate";
import type { ChefStufe } from "./chefbuero-raeume";
import "@/styles/chef-global-lage.css";
import "@/styles/chef-heute.css";

type Mandant = LageAntwort["mandanten"][number];
const NACHLADEN_MS = 60_000;
const geld = (cents: number) => `${Math.round(cents / 100).toLocaleString("de-DE")} €`;

/** Eine Zeile Arbeit — egal, aus welcher Quelle. */
interface Zeile {
  key: string;
  punkt: "rot" | "warn" | "gruen" | "still";
  wer: string;
  /** Was ist zu tun? Ein kurzer Satz. */
  was: string;
  /** Kleine Angabe rechts: Uhrzeit, Frist, „heute“. */
  wann?: string;
  /** Wie dringend ist es? Kleiner = weiter oben. */
  rang: number;
  anrufen?: DialerZeile;
  mandant?: Mandant;
  ziel?: string;
  zielText?: string;
}
interface Gruppe { key: string; titel: string; leer?: string; alle?: { text: string; ziel: string }; zeilen: Zeile[] }

/** Wählen wie auf der Anrufseite und dorthin gehen. Ist das Telefon noch nicht bereit, steht der Lead dort zum Anrufen da. */
function useAnrufen() {
  const [, navigate] = useLocation();
  return (z: DialerZeile) => {
    if (telefonBereit.lesen() && z.waehlbar && !z.nachts && istAnrufbar(z.gruppe)) dialer.anrufen(z);
    navigate(`${PFAD}?lead=${z.key}`);
  };
}

function fristWort(bis: string | null, heute: string): string {
  if (!bis) return "";
  const d = tageZwischen(heute, bis);
  return d < -1 ? `seit ${-d} Tagen` : d === -1 ? "seit gestern" : d === 0 ? "heute" : d === 1 ? "morgen" : `bis ${tagKurz(bis)}`;
}

/** Aus zwei Antworten des Servers die Arbeit des Tages — nur ordnen, nichts rechnen. */
function arbeit(l: LageAntwort, d: DialerListe | null): Gruppe[] {
  const reihe = d ? reiheFiltern(reiheOrdnen(d.zeilen), null).map((p) => p.zeile).filter((z) => z.waehlbar) : [];
  const zuAngebot = new Map((d?.zeilen ?? []).filter((z) => z.angebotId && z.waehlbar && istAnrufbar(z.gruppe)).map((z) => [z.angebotId!, z]));
  const mandant = (m: Mandant, rang: number, punkt: Zeile["punkt"]): Zeile => ({
    key: m.schluessel, punkt, rang, wer: m.name, was: m.schritt.schritt, wann: fristWort(m.schritt.bis, l.heute), mandant: m,
    anrufen: m.angebotId ? zuAngebot.get(m.angebotId) : undefined,
    ziel: m.ziele.akte ?? m.ziele.angebot ?? undefined, zielText: m.phase === "pruefen" ? "Annehmen oder ablehnen" : m.anfrageWartet ? "Anfrage prüfen" : m.ziele.akte ? "Akte öffnen" : "Angebot öffnen",
  });
  const uns = l.mandanten.filter((m) => m.schritt.ton === "uns");
  const pruefen = uns.filter((m) => m.phase === "pruefen" || m.anfrageWartet);
  const rest = uns.filter((m) => !pruefen.includes(m));
  const rueckrufe = reihe.filter((z) => z.gruppe === "rueckruf");
  const leads = reihe.filter((z) => z.gruppe !== "rueckruf" && !(z.angebotId && rest.some((m) => m.angebotId === z.angebotId)));
  const lead = (z: DialerZeile, rang: number): Zeile => ({ key: `l:${z.key}`, punkt: z.faelligUm ? "rot" : z.gruppe === "neu" ? "warn" : "still", rang, wer: titelVon(z), was: z.stand, wann: z.faelligUm ? uhrzeit(z.faelligUm) : undefined, anrufen: z, ziel: `${PFAD}?lead=${z.key}`, zielText: "Lead öffnen" });
  const bald = tagPlus(l.heute, 2);
  const fristen: Zeile[] = [...l.wartet, ...l.partner.liste].filter((w) => w.ueberfaellig || (w.bis && w.bis <= bald)).map((w) => ({
    key: w.schluessel, punkt: w.ueberfaellig ? "rot" as const : "still" as const, rang: w.art === "wiedervorlage" ? (w.ueberfaellig || w.bis === l.heute ? 45 : 75) : w.ueberfaellig ? 60 : 80,
    wer: w.wer, was: w.worauf, wann: fristWort(w.bis, l.heute), mandant: w.mandant ? l.mandanten.find((m) => m.schluessel === w.mandant) : undefined,
    ziel: w.ziel ?? undefined, zielText: w.art === "partner" ? "Partner öffnen" : "Öffnen",
  }));
  return [
    { key: "pruefen", titel: "Zur Prüfung bei dir", zeilen: pruefen.map((m) => mandant(m, 10, "rot")), alle: { text: "Angebote", ziel: "/chef/s/global-auftraege?reiter=angebote" } },
    { key: "offen", titel: "Gespräch eintragen", zeilen: (d?.offen ?? []).filter((o) => !o.kiLaeuft).map((o) => ({ key: `o:${o.callId}`, punkt: "warn" as const, rang: 30, wer: o.titel, was: "Das Gespräch ist vorbei — Ergebnis bestätigen.", wann: uhrzeit(o.am), ziel: `${PFAD}?lead=${o.key}&anruf=${o.callId}`, zielText: "Ergebnis eintragen" })) },
    { key: "rueckrufe", titel: "Rückrufe", zeilen: rueckrufe.map((z) => lead(z, z.faelligUm ? 0 : 40)) },
    { key: "gespraeche", titel: "Gespräche", zeilen: l.termine.filter((t) => t.tag <= tagPlus(l.heute, 1)).map((t) => ({
      key: `t:${t.id}`, punkt: t.tag === l.heute ? "warn" as const : "still" as const, rang: t.tag === l.heute ? 35 : 90, wer: t.name, was: [t.mit ? `mit ${t.mit}` : "", t.thema ?? ""].filter(Boolean).join(" · ") || "Gespräch",
      wann: `${t.tag === l.heute ? "" : "morgen "}${t.uhr}`, ziel: t.ziel ?? "/chef/global-kunden?gespraeche=offen", zielText: "Akte öffnen",
    })) },
    { key: "uns", titel: "Wir sind dran", zeilen: rest.map((m) => mandant(m, m.schritt.ueberfaellig ? 50 : 65, m.schritt.ueberfaellig ? "rot" : "still")), alle: { text: "Alle Mandanten", ziel: "/chef/cockpit" } },
    { key: "leads", titel: "Leads anrufen", zeilen: leads.map((z) => lead(z, z.gruppe === "neu" ? (z.temperatur === "heiss" ? 20 : 55) : 70)), alle: { text: "Der Reihe nach anrufen", ziel: PFAD } },
    { key: "fristen", titel: "Fristen", zeilen: fristen, alle: { text: "Wir warten auf", ziel: "/chef/cockpit" } },
  ].filter((g) => g.zeilen.length > 0);
}

const ZEILEN = 5;

export default function ChefHeute({ stufe }: { stufe: ChefStufe }) {
  const { daten: l, laedt, fehler, neu } = useDaten<LageAntwort>("/chef/global-lage", [], NACHLADEN_MS);
  const { daten: d, neu: dNeu } = useDaten<DialerListe>(stufe === "inhaber" ? DIENST : null, [], NACHLADEN_MS);
  const [offen, setOffen] = useState<string | null>(null);
  const [ganz, setGanz] = useState<ReadonlySet<string>>(new Set());
  const anrufen = useAnrufen();
  const gruppen = useMemo(() => (l ? arbeit(l, d) : []), [l, d]);
  const erste = useMemo(() => gruppen.flatMap((g) => g.zeilen.map((z) => ({ z, g }))).sort((a, b) => a.z.rang - b.z.rang)[0] ?? null, [gruppen]);
  const nachladen = () => { neu(); dNeu(); };
  const karte = (m: Mandant) => l && <div className="cgl ch-karte"><MandantKarte m={m} heute={l.heute} darfVerlaengern={l.stufe !== "leitung"} neu={nachladen} markiert={false} /></div>;

  /** ↑ ↓ springen von Zeile zu Zeile; Enter drückt den Knopf selbst. */
  const tasten = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    if ((e.target as HTMLElement).closest("input, textarea, select")) return;
    const alle = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[data-zeile]"));
    const i = alle.indexOf((e.target as HTMLElement).closest<HTMLElement>("[data-zeile]") ?? alle[0]);
    const ziel = alle[Math.min(alle.length - 1, Math.max(0, i + (e.key === "ArrowDown" ? 1 : -1)))];
    if (ziel) { e.preventDefault(); ziel.focus(); ziel.scrollIntoView({ block: "nearest" }); }
  };

  if (fehler && !l) return <Fehlermeldung text={fehler} erneut={nachladen} />;
  if (!l) return <div className="ch" aria-busy={laedt}><div className="ch-next leer on-skelett" /><div className="ch-raster"><div className="on-skelett ch-skelett" /><div className="on-skelett ch-skelett" /></div></div>;

  const f = l.fixkosten;
  const zahlen: { titel: string; wert: ReactNode; satz: string; ziel: string }[] = [
    { titel: "Auftragswert draußen", wert: <Hochzaehler ziel={l.auftragswert.draussenCents} formatieren={geld} />, satz: `FIAON Global · ${geld(l.auftragswert.zugesagtCents)} schon zugesagt`, ziel: "/chef/cockpit" },
    ...(f ? [
      { titel: "Fixkosten gedeckt", wert: `${f.deckungProzent ?? 0} %`, satz: f.fehltCents > 0 ? `alle Eingänge · es fehlen ${geld(f.fehltCents)}` : "alle Eingänge · der Monat ist gedeckt", ziel: "/chef/cockpit" },
      { titel: "Eingang im Monat", wert: <Hochzaehler ziel={f.globalMonatCents} formatieren={geld} />, satz: `FIAON Global · alles zusammen ${geld(f.monatCents)}`, ziel: "/chef/zahlungen" },
    ] : []),
    ...(d ? [{ titel: "Heute angerufen", wert: String(d.heute.angerufen), satz: `${d.heute.erreicht} erreicht · ${d.heute.interesse} mit Interesse`, ziel: PFAD }] : []),
  ];

  return (
    <div className="ch" onKeyDown={tasten}>
      {/* 1 · DIE eine dunkle Kachel */}
      <section className="ch-next" aria-label="Als Nächstes" data-ch="next">
        <span className="ch-next-auge">Als Nächstes{erste ? ` · ${erste.g.titel}` : ""}</span>
        {erste ? (
          <>
            <h2>{erste.z.wer}</h2>
            <p>{erste.z.was}{erste.z.wann ? <em>{erste.z.wann}</em> : null}</p>
            <div className="ch-next-tun">
              {erste.z.anrufen && erste.g.key !== "pruefen"
                ? <button type="button" className="ch-haupt" onClick={() => anrufen(erste.z.anrufen!)}><Phone size={16} strokeWidth={1.75} aria-hidden="true" />Anrufen</button>
                : erste.z.ziel && <Link href={erste.z.ziel} className="ch-haupt">{erste.z.zielText}</Link>}
              {erste.z.anrufen && erste.g.key !== "pruefen" && erste.z.ziel && <Link href={erste.z.ziel} className="ch-neben">{erste.z.zielText}</Link>}
              {erste.z.mandant && <button type="button" className="ch-neben" aria-expanded={offen === "next"} onClick={() => setOffen(offen === "next" ? null : "next")}>{offen === "next" ? "Schließen" : "Mail, WhatsApp, Notiz"}</button>}
            </div>
            {erste.z.anrufen && d?.hinweisSatz && <small className="ch-satz">Sag am Anfang: {d.hinweisSatz}</small>}
          </>
        ) : (
          <>
            <h2>Alles erledigt.</h2>
            <p>Gerade wartet niemand auf dich.</p>
            <div className="ch-next-tun"><Link href={stufe === "inhaber" ? PFAD : "/chef/global-kunden"} className="ch-haupt">{stufe === "inhaber" ? "Leads ansehen" : "Zu den Kunden"}</Link></div>
          </>
        )}
      </section>
      {offen === "next" && erste?.z.mandant && karte(erste.z.mandant)}
      {l.luecken.length > 0 && <p className="ch-luecke" role="status"><i className="on-punkt-farbe warn" aria-hidden="true" />Gerade nicht geladen: {l.luecken.join(", ")}. <button type="button" className="on-text-knopf" onClick={nachladen}>Nochmal versuchen</button></p>}

      {/* 2 · Wer wartet */}
      {gruppen.length > 0 && (
        <div className="ch-raster">
          {gruppen.map((g, gi) => {
            const alle = ganz.has(g.key); const zeigen = alle ? g.zeilen : g.zeilen.slice(0, ZEILEN);
            return (
              <section key={g.key} className="ch-gruppe" style={{ ["--i" as any]: gi }} data-ch={g.key}>
                <header><h3>{g.titel}</h3><em>{g.zeilen.length}</em>{g.alle && <Link href={g.alle.ziel}>{g.alle.text}</Link>}</header>
                <ul>
                  {zeigen.map((z) => {
                    const auf = offen === z.key;
                    const text = <><i className={`on-punkt-farbe ${z.punkt}`} aria-hidden="true" /><span className="ch-text"><b>{z.wer}</b><small>{z.was}</small></span>{z.wann && <time>{z.wann}</time>}</>;
                    return (
                      <li key={z.key} className={auf ? "auf" : undefined}>
                        <div className="ch-zeile">
                          {z.mandant
                            ? <button type="button" data-zeile className="ch-weg" aria-expanded={auf} onClick={() => setOffen(auf ? null : z.key)}>{text}<ChevronRight className="ch-pfeil" size={16} strokeWidth={1.75} aria-hidden="true" /></button>
                            : z.ziel ? <Link data-zeile href={z.ziel} className="ch-weg">{text}<ChevronRight className="ch-pfeil" size={16} strokeWidth={1.75} aria-hidden="true" /></Link>
                            : <div className="ch-weg still">{text}</div>}
                          {z.anrufen && <button type="button" className="ch-ruf" onClick={() => anrufen(z.anrufen!)} aria-label={`${z.wer} anrufen`} title="Anrufen"><Phone size={16} strokeWidth={1.75} /></button>}
                        </div>
                        {auf && z.mandant && karte(z.mandant)}
                      </li>
                    );
                  })}
                </ul>
                {g.zeilen.length > ZEILEN && <button type="button" className="ch-mehr" onClick={() => setGanz((v) => { const n = new Set(v); if (alle) n.delete(g.key); else n.add(g.key); return n; })}>{alle ? "Weniger" : `Alle ${g.zeilen.length} zeigen`}</button>}
              </section>
            );
          })}
        </div>
      )}

      {/* 3 · Wenige, dünne Zahlen — jede sagt, was wirklich darin steckt */}
      <div className="ch-zahlen">
        {zahlen.map((z, i) => <Link key={z.titel} href={z.ziel} className="ch-zahl" style={{ ["--i" as any]: i }}><span>{z.titel}</span><b>{z.wert}</b><small>{z.satz}</small></Link>)}
      </div>
    </div>
  );
}
