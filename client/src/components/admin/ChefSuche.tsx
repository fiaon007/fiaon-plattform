// ═══════════════════════════════════════════════════════════════════════════
// DIE SUCHE DES CHEFBÜROS — ⌘K (E-336, 12.10.2026)
//
// Justin: „oben im Header das Suchen, was man auch mit Command und K machen
//          sollte — das geht nicht, das Suchfeld!"
//
// Das Feld im Kopf war seit dem 24.08. eine Attrappe („kommt in einer späteren
// Scheibe"). Jetzt öffnet es — per Klick oder ⌘K / Strg+K — diese Palette:
//
// E-568 (21.12.2026): FIAON Global zuerst — Firmenkunden, Räume und Seiten; alles Private steht zuletzt unter seiner
// eigenen Überschrift „Privatkunden“.
//
//   · SEITEN und RÄUME aus derselben Quelle wie das Menü
//     (chefbuero-raeume.ts, Namen und Nebenworte aus chef-seiten.tsx). Gesucht wird in Name, Erklärung und
//     Nebenworten; „ue" und „ü" sind dasselbe. Was die Stufe nicht öffnen darf,
//     erscheint gar nicht erst.
//   · MENSCHEN über GET /api/fiaon/chef/suche — Name, Mail, Telefon, Firma,
//     Referenz, Personen-Nummer. Ein Treffer öffnet die EINE Akte /akte/<id>.
//   · Ohne Eingabe: zuletzt Geöffnetes (nur in diesem Browser) und die Räume.
//
// Pfeiltasten wählen, Enter öffnet, Esc schließt. Die Palette hängt per Portal
// an <body>, damit kein Glas-Elternteil (backdrop-filter) sie einklemmt.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "wouter";
import { Search, CornerDownLeft, UserRound, History, ArrowRight } from "lucide-react";
import { SEITE_NACH_SLUG } from "./chef-seiten";
import type { ChefRaum, ChefStufe } from "./ChefShell";
import { CHEFBUERO, PRIVAT_LABEL, tabKey, tabPfad } from "./chefbuero-raeume";
import { akteLink } from "@/lib/akte-link";
import "@/styles/chefbuero-suche.css";

type Marke = { text: string; ton: "blau" | "grau" | "rot" | "gelb" };
interface Treffer {
  id: string;
  art: "raum" | "seite" | "kunde" | "mehr";
  titel: string;
  satz: string;
  ort?: string;
  pfad: string;
  /** Raum-Schlüssel — daraus kommt das Zeichen der Zeile. */
  raum?: string;
  marken?: Marke[];
  /** Gehört in den Bereich Privatkunden — steht immer unter dessen Überschrift, ganz unten. */
  privat?: boolean;
  /** Nur intern für die Rangfolge. */
  wert?: number;
}
interface Person {
  id: number; name: string; firma: string | null; email: string | null; ort: string | null;
  ref: string | null; mitarbeiter: string | null;
  zahlend: boolean; interessent: boolean; gesperrt: boolean; inkasso: boolean;
  /** E-338: Firmenkunde (FIAON Global) — Treffer führt ins Mandat, nicht in die Privatakte. */
  global?: boolean; globalRef?: string | null;
}

const ZULETZT_SCHLUESSEL = "chef-suche-zuletzt";

// „Rückholung" soll auf „rueck", „rück" und „ruck" passen.
const ae = (t: string) => t.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
const ohne = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss");
const heu = (t: string) => `${ae(t)} ${ohne(t)}`;
const trifft = (hay: string, wort: string) => hay.includes(ae(wort)) || hay.includes(ohne(wort));

function zuletztLesen(): Treffer[] {
  try {
    const roh = JSON.parse(window.localStorage.getItem(ZULETZT_SCHLUESSEL) || "[]");
    return Array.isArray(roh) ? roh.filter((t) => t && typeof t.pfad === "string" && typeof t.titel === "string").slice(0, 5) : [];
  } catch { return []; }
}
function zuletztMerken(t: Treffer) {
  try {
    const ohneDoppel = zuletztLesen().filter((z) => z.pfad !== t.pfad);
    const eintrag: Treffer = { id: `z-${t.pfad}`, art: t.art, titel: t.titel, satz: t.satz, ort: t.ort, pfad: t.pfad, raum: t.raum };
    window.localStorage.setItem(ZULETZT_SCHLUESSEL, JSON.stringify([eintrag, ...ohneDoppel].slice(0, 5)));
  } catch { /* privates Fenster — dann eben ohne Verlauf */ }
}

/** Hebt die getippten Wörter im Namen hervor (einfacher Vergleich, ohne Umlaut-Gleichsetzung). */
function hervor(text: string, woerter: string[]): ReactNode {
  const w = woerter.filter((x) => x.length >= 2).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!w.length) return text;
  const teile = text.split(new RegExp(`(${w.join("|")})`, "ig"));
  return teile.map((t, i) => (i % 2 === 1 ? <mark key={i}>{t}</mark> : t));
}

export function ChefSuche({ offen, schliessen, raeume, zeichen, darf }: {
  offen: boolean;
  schliessen: () => void;
  /** Die alten Räume — Namen und Sätze der Seiten ohne eigenen Slug. */
  raeume: ChefRaum[];
  /** Das Zeichen je Raum (Schlüssel aus chefbuero-raeume.ts). */
  zeichen: Record<string, any>;
  /** Darf diese Stufe etwas mit dieser Mindeststufe öffnen? */
  darf: (mindest?: ChefStufe) => boolean;
}) {
  const [, navigate] = useLocation();
  const [q, setQ] = useState("");
  const [aktiv, setAktiv] = useState(0);
  const [personen, setPersonen] = useState<Person[] | null>(null);
  const [gesamt, setGesamt] = useState(0);
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [zuletzt, setZuletzt] = useState<Treffer[]>([]);
  const feld = useRef<HTMLInputElement | null>(null);
  const liste = useRef<HTMLDivElement | null>(null);

  // Beim Öffnen: leeres Feld, Fokus hinein, Verlauf frisch lesen. Beim Schließen
  // bekommt das Element den Fokus zurück, das vorher ihn hatte.
  useEffect(() => {
    if (!offen) return;
    const vorher = document.activeElement as HTMLElement | null;
    setQ(""); setAktiv(0); setPersonen(null); setFehler(null);
    setZuletzt(zuletztLesen());
    const t = window.setTimeout(() => feld.current?.focus(), 0);
    return () => { window.clearTimeout(t); vorher?.focus?.(); };
  }, [offen]);

  const woerter = useMemo(() => q.trim().split(/\s+/).filter(Boolean).slice(0, 6), [q]);

  // ── Menschen: erst tippen lassen, dann fragen; die ältere Frage wird abgebrochen.
  useEffect(() => {
    if (!offen) return;
    const text = q.trim();
    if (text.length < 2) { setPersonen(null); setGesamt(0); setLaedt(false); setFehler(null); return; }
    const ab = new AbortController();
    setLaedt(true);
    const t = window.setTimeout(() => {
      fetch(`/api/fiaon/chef/suche?q=${encodeURIComponent(text)}`, { credentials: "include", signal: ab.signal })
        .then(async (r) => {
          const j = await r.json().catch(() => null);
          if (r.status === 401 || r.status === 403) throw new Error("Bitte neu anmelden — dann sucht die Palette auch Kunden.");
          if (!j?.ok) throw new Error(j?.error || "Die Kundensuche antwortet gerade nicht.");
          setPersonen(j.personen || []); setGesamt(Number(j.gesamt || 0)); setFehler(null);
        })
        .catch((e) => { if (e?.name !== "AbortError") { setPersonen([]); setFehler(String(e?.message || "Keine Verbindung zum Server.")); } })
        .finally(() => { if (!ab.signal.aborted) setLaedt(false); });
    }, 180);
    return () => { window.clearTimeout(t); ab.abort(); };
  }, [q, offen]);

  // ── Alles, was diese Stufe öffnen darf: Räume und Seiten.
  const verzeichnis = useMemo<Treffer[]>(() => CHEFBUERO.flatMap((r) => r.tabs
    .filter((t) => !t.nurOffen && darf(t.mindest))
    .map((t, i) => {
      const seite = t.slug ? SEITE_NACH_SLUG.get(t.slug) : undefined;
      const alt = t.raum ? raeume.find((x) => x.key === t.raum) : undefined;
      return {
        id: `tab-${tabKey(t)}`, art: (i === 0 ? "raum" : "seite") as "raum" | "seite", titel: i === 0 ? r.label : t.label,
        satz: i === 0 ? r.satz : seite?.satz ?? alt?.satz ?? r.satz, ort: i === 0 ? undefined : r.label, pfad: tabPfad(t), raum: r.key, privat: r.bereich === "privat",
        // Nebenworte und die früheren Namen werden mitgesucht, aber nicht angezeigt.
        auch: [t.label, seite?.label, alt?.label, seite?.auch, r.label].filter(Boolean).join(" "),
      } as Treffer & { auch: string };
    })), [raeume, darf]);

  const seitenTreffer = useMemo<Treffer[]>(() => {
    if (!woerter.length) return [];
    const ganz = ae(q.trim());
    const bewertet: Treffer[] = [];
    verzeichnis.forEach((t, i) => {
      const titel = heu(t.titel);
      const auch = heu((t as any).auch ?? "");
      const satz = heu(t.satz);
      const ort = heu(t.ort ?? "");
      if (!woerter.every((w) => trifft(`${titel} ${auch} ${satz} ${ort}`, w))) return;
      let wert = ae(t.titel).startsWith(ganz) ? 100 : titel.includes(ganz) ? 70 : 0;
      for (const w of woerter) {
        if (trifft(titel, w)) wert += 20;
        if (trifft(auch, w)) wert += 8;
        if (trifft(ort, w)) wert += 5;
        if (trifft(satz, w)) wert += 2;
      }
      if (t.art === "raum") wert += 3;
      bewertet.push({ ...t, wert: wert - i / 1000 });
    });
    return bewertet.sort((a, b) => (b.wert ?? 0) - (a.wert ?? 0)).filter((t, i, l) => l.slice(0, i).filter((x) => !!x.privat === !!t.privat).length < 7);
  }, [woerter, q, verzeichnis]);

  const kundenTreffer = useMemo<Treffer[]>(() => {
    if (!personen) return [];
    const z: Treffer[] = personen.map((p) => {
      const marken: Marke[] = [];
      // Ein Firmenkunde ist für Privat-Abläufe gesperrt (E-272) — das ist Schutz, kein Makel: Er trägt „Global".
      if (p.global) {
        const satz = [p.firma && p.firma !== p.name ? p.firma : null, p.email, p.globalRef].filter(Boolean).join(" · ");
        return {
          id: `kunde-${p.id}`, art: "kunde" as const, titel: p.name, satz: satz || `Person ${p.id}`, ort: "FIAON Global",
          pfad: p.globalRef ? `/chef/global?mandat=${encodeURIComponent(p.globalRef)}` : "/chef/global",
          marken: [{ text: "Global", ton: "blau" as const }],
        };
      }
      if (p.gesperrt) marken.push({ text: "Gesperrt", ton: "rot" });
      if (p.inkasso) marken.push({ text: "Inkasso", ton: "gelb" });
      if (p.zahlend) marken.push({ text: "Kunde", ton: "blau" });
      else if (p.interessent) marken.push({ text: "Interessent", ton: "grau" });
      else marken.push({ text: "Antrag", ton: "grau" });
      const satz = [p.firma && p.firma !== p.name ? p.firma : null, p.email, p.ort, p.ref].filter(Boolean).join(" · ");
      return {
        id: `kunde-${p.id}`, art: "kunde" as const, titel: p.name, satz: satz || `Person ${p.id}`,
        ort: p.mitarbeiter ? `bei ${p.mitarbeiter.split(" ")[0]}` : undefined, privat: true,
        pfad: akteLink(p.id, "chef") ?? `/akte/${p.id}`, marken,
      };
    });
    if (gesamt > personen.length) {
      z.push({
        id: "mehr-kunden", art: "mehr", titel: `Alle ${gesamt.toLocaleString("de-DE")} Treffer in der Kundenliste`,
        satz: "Mit Filtern, Sortierung und Geldspalten.", privat: true, pfad: `/chef/kundenliste?q=${encodeURIComponent(q.trim())}`, raum: "p-kunden",
      });
    }
    return z;
  }, [personen, gesamt, q]);

  // Abschnitte in der Reihenfolge, in der sie stehen — und die flache Liste für die Pfeiltasten.
  const abschnitte = useMemo(() => {
    if (!woerter.length) {
      return [
        ...(zuletzt.length ? [{ key: "zuletzt", titel: "Zuletzt geöffnet", eintraege: zuletzt }] : []),
        { key: "raeume", titel: "Räume", eintraege: verzeichnis.filter((t) => t.art === "raum" && !t.privat) },
      ];
    }
    // Sieht die Eingabe nach einem Menschen aus (Ziffern, @, Referenz), kommen die Firmenkunden vor den Räumen.
    const kundenZuerst = /[@\d]|fiaon-/i.test(q);
    const seiten = { key: "seiten", titel: "Räume & Seiten", eintraege: seitenTreffer.filter((t) => !t.privat) };
    const global = { key: "global", titel: "Firmenkunden · FIAON Global", eintraege: kundenTreffer.filter((t) => !t.privat) };
    const privat = { key: "kunden", titel: PRIVAT_LABEL, eintraege: [...kundenTreffer.filter((t) => t.privat), ...seitenTreffer.filter((t) => t.privat).slice(0, 4)] };
    return [...(kundenZuerst || global.eintraege.length ? [global, seiten] : [seiten]), privat].filter((a) => a.eintraege.length > 0);
  }, [woerter.length, zuletzt, verzeichnis, q, seitenTreffer, kundenTreffer]);

  const flach = useMemo(() => abschnitte.flatMap((a) => a.eintraege), [abschnitte]);
  useEffect(() => { setAktiv(0); }, [q]);
  useEffect(() => { if (aktiv >= flach.length) setAktiv(Math.max(0, flach.length - 1)); }, [flach.length, aktiv]);
  useEffect(() => {
    liste.current?.querySelector<HTMLElement>(`[data-nr="${aktiv}"]`)?.scrollIntoView({ block: "nearest" });
  }, [aktiv]);

  const oeffnen = (t: Treffer | undefined) => {
    if (!t) return;
    if (t.art !== "mehr") zuletztMerken(t);
    schliessen();
    navigate(t.pfad);
  };

  const taste = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setAktiv((a) => (flach.length ? (a + 1) % flach.length : 0)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAktiv((a) => (flach.length ? (a - 1 + flach.length) % flach.length : 0)); }
    else if (e.key === "Enter") { e.preventDefault(); oeffnen(flach[aktiv]); }
    else if (e.key === "Escape") { e.preventDefault(); schliessen(); }
    else if (e.key === "Tab") { e.preventDefault(); }
  };

  if (!offen || typeof document === "undefined") return null;
  const sucheKunden = q.trim().length >= 2;
  let nr = -1;

  return createPortal(
    <div className="cbk-schleier" onMouseDown={(e) => { if (e.target === e.currentTarget) schliessen(); }}>
      <div className="cbk" role="dialog" aria-modal="true" aria-label="Suchen im Chefbüro">
        <div className={`cbk-feld${laedt ? " laedt" : ""}`}>
          <Search size={18} strokeWidth={1.75} aria-hidden="true" />
          <input
            ref={feld} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={taste}
            placeholder="Kunde, Firma, Raum oder Funktion"
            autoComplete="off" spellCheck={false} aria-label="Suchbegriff"
            role="combobox" aria-expanded="true" aria-controls="cbk-liste"
            aria-activedescendant={flach[aktiv] ? `cbk-${flach[aktiv].id}` : undefined}
          />
          <kbd className="cbk-kbd">Esc</kbd>
        </div>

        <div className="cbk-liste" id="cbk-liste" role="listbox" ref={liste}>
          {abschnitte.map((a) => (
            <section key={a.key} className="cbk-abschnitt">
              <div className="cbk-titel">
                <span>{a.titel}</span>
                {a.key === "kunden" && gesamt > 0 && <span>{gesamt.toLocaleString("de-DE")} {gesamt === 1 ? "Mensch" : "Menschen"}</span>}
              </div>
              {a.eintraege.map((t) => {
                nr += 1;
                const meine = nr;
                const Zeichen = t.art === "kunde" ? UserRound
                  : t.art === "mehr" ? ArrowRight
                  : a.key === "zuletzt" && !t.raum ? History
                  : (t.raum && zeichen[t.raum]) || Search;
                return (
                  <button
                    key={`${a.key}-${t.id}`} type="button" id={`cbk-${t.id}`} data-nr={meine}
                    role="option" aria-selected={aktiv === meine}
                    className={`cbk-zeile${aktiv === meine ? " an" : ""}${t.art === "mehr" ? " mehr" : ""}`}
                    onMouseMove={() => { if (aktiv !== meine) setAktiv(meine); }}
                    onClick={() => oeffnen(t)}
                  >
                    <span className="cbk-icon"><Zeichen size={16} strokeWidth={1.75} /></span>
                    <span className="cbk-text">
                      <b>{hervor(t.titel, woerter)}</b>
                      <small>{t.satz}</small>
                    </span>
                    {t.marken?.map((m) => <span key={m.text} className={`cbk-marke ${m.ton}`}>{m.text}</span>)}
                    {t.ort && <span className="cbk-ort">{t.ort}</span>}
                    <CornerDownLeft className="cbk-enter" size={14} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                );
              })}
            </section>
          ))}

          {woerter.length > 0 && flach.length === 0 && !laedt && (
            <p className="cbk-leer">
              {fehler ?? <>Zu „{q.trim()}“ gibt es keine Seite{sucheKunden ? " und keinen Kunden" : ""}. Versuch ein anderes Wort — oder den Nachnamen allein.</>}
            </p>
          )}
          {woerter.length > 0 && flach.length > 0 && fehler && <p className="cbk-leer klein">{fehler}</p>}
          {woerter.length > 0 && !sucheKunden && seitenTreffer.length > 0 && (
            <p className="cbk-leer klein">Ab zwei Zeichen sucht die Palette auch Kunden.</p>
          )}
        </div>

        <div className="cbk-fuss" aria-hidden="true">
          <span><kbd>↑</kbd><kbd>↓</kbd> wählen</span>
          <span><kbd>↵</kbd> öffnen</span>
          <span><kbd>Esc</kbd> schließen</span>
          <span className="cbk-fuss-rechts">Firmenkunden · Räume · Privatkunden</span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
