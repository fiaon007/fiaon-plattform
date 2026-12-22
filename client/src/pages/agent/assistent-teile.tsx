// ═══════════════════════════════════════════════════════════════════════════
// /agent/assistent — Teile des Copilot im neuen Office-Stil (E-567, 09.12.2026)
//
// Justin: „Mischung aus B und C … es soll nichts mehr Blaues geben … jeder Knopf, jedes Eingabefeld … 100 % … ALLES
// muss erklärbar sein … PERFEKTE und VIELE Animationen“.
// Hier stehen die Teile, die nur die NEUE Ansicht braucht (Präfix .r-copilot-, CSS office-raum-copilot.css):
//   NeueKarte     — eine Aktionskarte (Werkzeug oder Bestätigung): Status als Punkt + Wort, „gilt bis“, Vorschau,
//                   Ergebnis, Einmal-Passwort verdeckt mit „Anzeigen“ und „Kopieren“.
//   Antworttext   — die Antwort des Copilot lesbar gesetzt (fett, Listen, Zwischentitel) statt **Sternchen**.
//   WesenKachel   — das Wesen (AssistentSzene) in EINER dunklen Graphit-Kachel mit dem Zustand in Worten.
// Dazu Formen, Vorschläge, Hilfen (Zeit, Gruß, klare Fehlertexte) und die selbst gezeichneten Zeichen — die alte
// Ansicht im Chefbüro (assistent.tsx) nimmt dieselben Formen, Vorschläge und Zeichen.
// Keine Logik: Server-Aufrufe macht nur assistent.tsx (die Vorschau lädt die Karte selbst — derselbe Weg wie vorher).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useState, type ReactNode } from "react";
import AssistentSzene, { type SzenenZustand } from "@/components/agent/AssistentSzene";

// ── Formen ───────────────────────────────────────────────────────────────────
export interface Sitzung { id: number; titel: string; person_id: number | null; erstellt_am?: string | null; aktualisiert_am?: string | null }
export interface Karte {
  typ: "werkzeug" | "bestaetigung";
  id: string;
  titel: string;
  status: string; // geplant | laeuft | erledigt | fehlgeschlagen | offen | verworfen | abgelaufen | ausgefuehrt
  zusammenfassung?: string;
  warnung?: string | null;
  fehler?: string | null;
  ergebnis?: any;
  hatVorschau?: boolean;
  /** E-567: bis wann eine vorbereitete Aktion gilt (Server: gueltigBis im Strom, gueltig_bis beim Neuöffnen). */
  gueltigBis?: string | null;
  /** Name des Werkzeugs (so speichert der Server die Karte) — sagt beim Neuöffnen, ob es eine Mail-Vorschau gibt. */
  werkzeug?: string;
}
/**
 * `fehler` (E-567): Dieser Auftrag bekam keine vollständige Antwort.
 *   true      — nichts kam zurück; der Text steht wieder im Feld.
 *   "abbruch" — ein Teil der Antwort kam, dann brach sie ab; der Text steht wieder im Feld.
 *   "teil"    — ein Werkzeug lief schon oder eine Aktion ist vorbereitet; der Text kommt NICHT von selbst zurück
 *               (sonst liefe derselbe Auftrag doppelt, z. B. zwei Notizen in der Akte).
 */
export interface Nachricht { schluessel: string; rolle: "nutzer" | "assistent"; inhalt: string; karten: Karte[]; fehler?: boolean | "teil" | "abbruch" }
export interface WerkzeugInfo { name: string; titel: string; stufe: string; beschreibung: string }
export interface Treffer { personId: number; name: string | null; email: string | null; telefon: string | null }

// Die sechs Vorschläge aus dem echten Alltag — Platzhalter tippt der Mensch.
// Nur, was der Copilot HEUTE kann: seit Scheibe 2 (02.09.2026) auch der
// Tagesbrief, die Fristen, die Anrufvorbereitung und das Nachschlagen (Scheibe 6).
export const VORSCHLAEGE: Array<{ tag: string; text: string }> = [
  { tag: "Tagesbrief", text: "Was steht heute an — und womit fange ich an?" },
  { tag: "Anruf", text: "Bereite den Anruf mit … vor: Lage, Leitfaden, erste zwei Sätze." },
  { tag: "Fristen", text: "Was ist überfällig oder läuft in den nächsten drei Tagen ab?" },
  { tag: "Akte", text: "Was ist bei … los? Lage, Zahlungen, nächster Schritt." },
  { tag: "Zahlung", text: "Sende die Zahlungsdaten an … — mit Vorschau, ich bestätige." },
  { tag: "Wissen", text: "Wie lange bleibt eine erledigte Forderung in der SCHUFA — und was sagt der neue Score dazu?" },
];

export type Punkt = "rot" | "warn" | "gruen" | "blau" | "still";

/** Der Zustand des Copilot in Worten — nicht nur als Bewegung des Wesens. */
export const ZUSTAND_TEXT: Record<SzenenZustand, { wort: string; kurz: string; satz: string; punkt: Punkt }> = {
  idle: { wort: "Bereit.", kurz: "bereit", satz: "Sag mir, was passieren soll.", punkt: "gruen" },
  denkt: { wort: "Denkt nach …", kurz: "denkt nach …", satz: "Liest, sucht und plant.", punkt: "blau" },
  fuehrt_aus: { wort: "Führt aus …", kurz: "führt aus …", satz: "Ein Werkzeug läuft gerade.", punkt: "blau" },
  fertig: { wort: "Fertig.", kurz: "fertig", satz: "Die Antwort steht im Verlauf.", punkt: "gruen" },
  fehler: { wort: "Hat nicht geklappt.", kurz: "nicht geklappt", satz: "Der Grund steht direkt an der Stelle.", punkt: "rot" },
};

/** Werkzeuge mit echter Mail-Vorschau (nur diese liefern beim Server ein vorschauHtml). */
export const MIT_VORSCHAU = new Set(["mail_vorlage_senden", "mail_freitext_senden"]);

/**
 * E-567 Runde 1: „Was der Copilot kann“ in einfachen Worten. Die Beschreibung vom Server ist die Anweisung an das
 * Modell (mit Technik-Wörtern wie personId oder packKey) — sie steht nur noch da, wo es keinen Kurztext gibt.
 */
export const WERKZEUG_EINFACH: Record<string, string> = {
  kunde_suchen: "Findet einen Kunden nach Name, E-Mail, Telefon oder Kundennummer.",
  akte_lesen: "Liest die Kundenakte: Lage, Zahlungen, Unterlagen, nächster Termin und die letzten Einträge.",
  ueberfaellige_heute: "Zeigt deine Kunden mit überfälligen Raten – wer, wie viele und seit wann.",
  notiz_schreiben: "Schreibt eine interne Notiz in die Akte. Der Kunde sieht sie nie.",
  mail_ereignisse: "Zeigt, welche fertigen Mail-Vorlagen du einem Kunden schicken darfst.",
  mail_vorlage_senden: "Schickt eine fertige Mail-Vorlage, z. B. die Zahlungsdaten. Vorher siehst du genau die Mail.",
  mail_freitext_senden: "Schickt eine selbst geschriebene Mail an einen Kunden. Vorher siehst du genau die Mail.",
  termin_buchen: "Bucht einen Termin mit einem Kunden.",
  bonitaet_bestellen: "Bestellt die Bonitätsauskunft (Auskunft über die Kreditwürdigkeit). Der Kunde bekommt die Zahlungsdaten per Mail.",
  paket_anlegen_oder_tauschen: "Legt für einen Kunden ein Paket an oder tauscht es gegen ein anderes.",
  konto_sperren: "Sperrt ein Kundenkonto oder schaltet es wieder frei – immer mit Grund.",
  einmal_passwort: "Erzeugt ein Einmal-Passwort für den Kundenzugang. Das darf nur die Vertriebsleitung.",
  mailwerk_lesen: "Zeigt die Übersicht der Mail-Zentrale (Mailwerk): was wie oft rausging und wie viel nicht ankam. Nur im Chefbüro.",
  mailwerk_einstellen: "Ändert eine Einstellung der Mail-Zentrale (Mailwerk). Nur im Chefbüro.",
  mailwerk_pruefversand: "Schickt eine Probe-Mail aus der Mail-Zentrale (Mailwerk) zum Testen. Nur im Chefbüro.",
  tagesbrief: "Dein Morgenbrief: Termine, Rückrufe, Zahlungszusagen, überfällige Raten und Aufträge für heute.",
  fristen: "Zeigt, was überfällig ist oder bald fällig wird – das Dringendste zuerst.",
  anruf_vorbereiten: "Bereitet einen Anruf vor: Lage in einem Satz, offene Zahlung, passender Leitfaden und die ersten zwei Sätze.",
  wissen_nachschlagen: "Schlägt Fachwissen und Hausregeln nach, z. B. SCHUFA-Fristen – immer mit Stand und Quelle.",
};

// ── Hilfen ───────────────────────────────────────────────────────────────────
const BERLIN = "Europe/Berlin";

/** Gruß nach Berliner Stunde (formatToParts — nie Number(format()), das ergibt NaN). */
export function gruss(): string {
  const h = Number(new Intl.DateTimeFormat("de-DE", { timeZone: BERLIN, hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).find((x) => x.type === "hour")?.value ?? "12");
  return h < 11 ? "Guten Morgen" : h < 18 ? "Guten Tag" : "Guten Abend";
}

/** „14:35“ — Berliner Zeit. */
export function uhr(wert: string | number | null | undefined): string {
  if (wert == null) return "";
  const d = new Date(wert);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: BERLIN });
}

/** „heute 14:05“, „gestern 09:12“, „Mo., 07.12.“ — wann eine Sitzung zuletzt lief. */
export function wann(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const tag = (x: Date) => new Intl.DateTimeFormat("de-DE", { timeZone: BERLIN, year: "numeric", month: "2-digit", day: "2-digit" }).format(x);
  const t = tag(d);
  if (t === tag(new Date())) return `heute ${uhr(iso)}`;
  if (t === tag(new Date(Date.now() - 86_400_000))) return `gestern ${uhr(iso)}`;
  return d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: BERLIN });
}

/** Fehlertexte ohne Technik — was der Server oder der Browser sagt, in Worten, die man versteht. */
export function klar(text: string | null | undefined): string {
  const t = String(text ?? "").trim();
  if (!t) return "";
  if (/ASSISTENT_API_KEY|Modellzugang/i.test(t)) return "Der Copilot ist gerade nicht eingerichtet. Bitte sag der Leitung Bescheid.";
  if (/^Serverfehler\.?$/i.test(t)) return "Auf dem Server hat etwas nicht geklappt. Bitte versuch es gleich noch einmal.";
  if (/nicht erreichbar \(HTTP \d+\)/i.test(t)) return "Der Copilot ist gerade nicht erreichbar. Bitte versuch es gleich noch einmal.";
  if (/Failed to fetch|NetworkError|Load failed|network/i.test(t)) return "Keine Verbindung zum Server – bitte noch einmal.";
  if (/^personId ist keine Zahl/i.test(t)) return "Diese Akte ließ sich nicht erkennen. Bitte such sie noch einmal.";
  return t
    .replace(/bereits ausgefuehrt/g, "schon ausgeführt")
    .replace(/bereits verworfen/g, "schon abgebrochen")
    .replace(/bereits abgelaufen/g, "schon abgelaufen – bitte den Auftrag neu stellen")
    .replace(/bereits fehlgeschlagen/g, "schon gescheitert – bitte den Auftrag neu stellen")
    .replace(/ausgefuehrt/g, "ausgeführt");
}

/** Die Kontextzeile des Servers („personId 4711 · Name … · E-Mail … · Telefon …“) in ihre Teile zerlegt. */
export function akteTeile(zeile: string): { name: string | null; email: string | null; telefon: string | null; paket: string | null; lage: string | null } {
  const teile = String(zeile || "").split(" · ").map((s) => s.trim());
  const nach = (vor: string) => { const p = teile.find((s) => s.startsWith(vor)); return p ? p.slice(vor.length).trim() || null : null; };
  return { name: nach("Name "), email: nach("E-Mail "), telefon: nach("Telefon "), paket: nach("Paket "), lage: nach("Lage:") };
}

/**
 * Eine vorbereitete Aktion, deren Frist abgelaufen ist — NUR Anzeige, der Server entscheidet (410 = abgelaufen).
 * `jetzt` ist die Zeit des SERVERS (assistent.tsx rechnet die Abweichung der Rechner-Uhr heraus). Die Knöpfe
 * verschwinden deswegen nie — eine falsch gestellte Uhr darf keine Aktion sperren (E-567 Runde 1).
 */
export function istAbgelaufen(k: Karte, jetzt: number): boolean {
  if (k.typ !== "bestaetigung" || k.status !== "offen" || !k.gueltigBis) return false;
  const bis = Date.parse(k.gueltigBis);
  return Number.isFinite(bis) && jetzt > bis;
}

// ── Die Antwort, lesbar gesetzt ──────────────────────────────────────────────
// Das Modell schreibt manchmal Markdown (**fett**, „- “-Listen, „### “-Titel). VORHER standen die Zeichen roh da.
// NACHHER wird ein kleiner, sicherer Teil davon gesetzt — nur React-Elemente, nie HTML aus dem Text.
function zeileSetzen(t: string): ReactNode[] {
  return t.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter((s) => s !== "").map((s, i) => {
    if (s.length > 4 && s.startsWith("**") && s.endsWith("**")) return <b key={i}>{s.slice(2, -2)}</b>;
    if (s.length > 2 && s.startsWith("`") && s.endsWith("`")) return <code key={i}>{s.slice(1, -1)}</code>;
    return s;
  });
}

export function Antworttext({ text }: { text: string }) {
  const bloecke: ReactNode[] = [];
  let liste: { art: "ul" | "ol"; punkte: string[]; start: number } | null = null;
  const listeAbschliessen = (schluessel: string) => {
    if (!liste) return;
    const l = liste;
    const punkte = l.punkte.map((p, i) => <li key={i}>{zeileSetzen(p)}</li>);
    bloecke.push(l.art === "ul" ? <ul key={schluessel}>{punkte}</ul> : <ol key={schluessel} start={l.start}>{punkte}</ol>);
    liste = null;
  };
  text.split("\n").forEach((roh, i) => {
    const z = roh.replace(/\s+$/, "");
    const punkt = /^\s*[-*•]\s+(.*)$/.exec(z);
    const nummer = /^\s*(\d+)[.)]\s+(.*)$/.exec(z);
    if (punkt) {
      if (!liste || liste.art !== "ul") { listeAbschliessen(`l${i}`); liste = { art: "ul", punkte: [], start: 1 }; }
      liste.punkte.push(punkt[1]);
      return;
    }
    if (nummer) {
      if (!liste || liste.art !== "ol") { listeAbschliessen(`l${i}`); liste = { art: "ol", punkte: [], start: Number(nummer[1]) || 1 }; }
      liste.punkte.push(nummer[2]);
      return;
    }
    listeAbschliessen(`l${i}`);
    const titel = /^\s*#{1,6}\s+(.*)$/.exec(z);
    if (titel) { bloecke.push(<p key={i} className="r-copilot-md-titel">{zeileSetzen(titel[1].replace(/\*\*/g, ""))}</p>); return; }
    if (!z.trim()) { if (bloecke.length) bloecke.push(<span key={i} className="r-copilot-md-luft" aria-hidden="true" />); return; }
    bloecke.push(<p key={i}>{zeileSetzen(z)}</p>);
  });
  listeAbschliessen("l-ende");
  return <>{bloecke}</>;
}

// ── Die Wesen-Kachel: die EINE dunkle Stelle der Seite ───────────────────────
export function WesenKachel({ zustand, kompakt = false, ansagen = true }: { zustand: SzenenZustand; kompakt?: boolean; ansagen?: boolean }) {
  const z = ZUSTAND_TEXT[zustand] ?? ZUSTAND_TEXT.idle;
  return (
    <div className={`r-copilot-wesen${kompakt ? " kompakt" : ""}`} data-zustand={zustand}>
      <AssistentSzene zustand={zustand} ton="graphit" />
      <span className="r-copilot-wesen-schleier" aria-hidden="true" />
      <div className="r-copilot-wesen-text" {...(ansagen ? { role: "status", "aria-live": "polite" as const } : {})}>
        <span className="r-copilot-wesen-auge"><i className={`r-copilot-wesen-punkt ${z.punkt}`} aria-hidden="true" />Dein Copilot</span>
        <b key={zustand} className="r-copilot-wesen-wort">{z.wort}</b>
        <small key={`s-${zustand}`}>{z.satz}</small>
      </div>
    </div>
  );
}

// ── Die Aktionskarte ─────────────────────────────────────────────────────────
const STATUS: Record<string, { wort: string; punkt: Punkt; puls?: boolean }> = {
  geplant: { wort: "geplant", punkt: "still" },
  laeuft: { wort: "läuft …", punkt: "blau", puls: true },
  erledigt: { wort: "erledigt", punkt: "gruen" },
  ausgefuehrt: { wort: "erledigt", punkt: "gruen" },
  fehlgeschlagen: { wort: "nicht geklappt", punkt: "rot" },
  offen: { wort: "wartet auf dich", punkt: "warn" },
  verworfen: { wort: "verworfen", punkt: "still" },
  abgelaufen: { wort: "nicht mehr offen", punkt: "still" },
};

export function NeueKarte({ karte, basis, jetzt, beschaeftigt, hervor, hinweis, onBestaetigen, onVerwerfen, onKopieren }: {
  karte: Karte; basis: string; jetzt: number;
  /** Welche Aktion dieser Karte gerade beim Server liegt (sonst null). */
  beschaeftigt: "bestaetigen" | "verwerfen" | null;
  /** Kurz hervorheben (Sprung aus „Wartet auf dich“). */
  hervor: boolean;
  /** Rückmeldung an der Karte selbst (z. B. „Abbrechen hat nicht geklappt“, „Kopiert.“). */
  hinweis: { text: string; art: "gut" | "fehler" } | null;
  onBestaetigen: () => void; onVerwerfen: () => void; onKopieren: (wert: string) => void;
}) {
  const [vorschau, setVorschau] = useState<string | null>(null);
  const [vorschauGeladen, setVorschauGeladen] = useState(false);
  const [vorschauFertig, setVorschauFertig] = useState(false);
  const [vorschauFehlt, setVorschauFehlt] = useState(false);
  const [zeigen, setZeigen] = useState(false);

  // Die Mail-Vorschau lädt die Karte selbst — derselbe Weg wie bisher (GET …/vorbereitungen/:id/vorschau).
  useEffect(() => {
    if (!karte.hatVorschau || karte.status !== "offen" || vorschauGeladen) return;
    setVorschauGeladen(true);
    fetch(`${basis}/vorbereitungen/${karte.id}/vorschau`, { credentials: "include" })
      .then((r) => r.json())
      .then((j) => { if (j?.ok && j.html) setVorschau(String(j.html)); else if (!j?.ok) setVorschauFehlt(true); })
      .catch(() => { setVorschauFehlt(true); /* Die Karte funktioniert auch ohne Vorschau. */ })
      .finally(() => setVorschauFertig(true));
  }, [karte.hatVorschau, karte.status, karte.id, basis, vorschauGeladen]);

  const bestaetigung = karte.typ === "bestaetigung";
  const abgelaufen = istAbgelaufen(karte, jetzt);
  // E-567 Runde 1: Die Knöpfe hängen NUR am Status vom Server. Ist die Frist nach unserer Rechnung vorbei, steht ein
  // Hinweis da — „Ausführen“ und „Abbrechen“ bleiben (der Server sagt im Zweifel selbst „abgelaufen“).
  const offen = bestaetigung && karte.status === "offen";
  const frisch = offen && !abgelaufen;
  const stand = abgelaufen ? { wort: "wohl abgelaufen", punkt: "still" as Punkt } : (STATUS[karte.status] ?? { wort: karte.status, punkt: "still" as Punkt });
  const ergebnis = karte.ergebnis && typeof karte.ergebnis === "object" ? karte.ergebnis : null;
  const meldung = ergebnis ? (ergebnis.meldung || ergebnis.hinweis || null) : null;
  const passwort = ergebnis && ergebnis.passwort ? String(ergebnis.passwort) : null;
  const fertig = karte.status === "erledigt" || karte.status === "ausgefuehrt";
  const bis = karte.gueltigBis ? Date.parse(karte.gueltigBis) : NaN;
  const minuten = Number.isFinite(bis) ? Math.max(0, Math.ceil((bis - jetzt) / 60_000)) : null;
  const titel = karte.titel || (bestaetigung ? "Aktion" : "Werkzeug");

  return (
    <article
      id={`r-copilot-karte-${karte.typ}-${karte.id}`}
      className={`r-copilot-karte ${bestaetigung ? "bestaetigung" : "werkzeug"}${frisch ? " wartet" : ""}${abgelaufen ? " vorbei" : ""}${hervor ? " hervor" : ""}`}
      data-fiaon={`assistent-karte-${karte.typ}`}
      data-status={abgelaufen ? "abgelaufen" : karte.status}
      tabIndex={-1}
      aria-label={`${bestaetigung ? "Aktion" : "Werkzeug"}: ${titel} – ${frisch ? "braucht deinen Klick" : stand.wort}`}
    >
      {frisch && <span className="r-copilot-karte-auge">Braucht deinen Klick</span>}
      <div className="r-copilot-karte-kopf">
        <span className="r-copilot-karte-zeichen" aria-hidden="true">{bestaetigung ? <ZeichenSchild /> : <ZeichenBlitz />}</span>
        <b>{titel}</b>
        <span className={`r-copilot-status${stand.puls ? " puls" : ""}`}><i className={`on-punkt-farbe ${stand.punkt}`} aria-hidden="true" />{stand.wort}</span>
      </div>

      {karte.zusammenfassung && <p className="r-copilot-karte-satz">{karte.zusammenfassung}</p>}
      {karte.warnung && <p className="r-copilot-karte-warnung"><i className="on-punkt-farbe warn" aria-hidden="true" />{karte.warnung}</p>}
      {karte.fehler && <p className="on-fehlertext r-copilot-karte-fehler">{klar(karte.fehler)}</p>}

      {offen && vorschauGeladen && !vorschauFertig && <div className="on-skelett r-copilot-vorschau-laedt" aria-label="Vorschau lädt" />}
      {offen && vorschau && (
        <figure className="r-copilot-vorschau">
          <figcaption>So kommt die Mail an</figcaption>
          <iframe title="E-Mail-Vorschau" sandbox="" srcDoc={vorschau} />
        </figure>
      )}
      {offen && vorschauFehlt && <p className="r-copilot-karte-leise">Die Vorschau ließ sich nicht laden – die Aktion selbst geht trotzdem.</p>}

      {fertig && meldung && <p className="r-copilot-karte-ergebnis">{String(meldung)}</p>}
      {fertig && passwort && (
        <div className="r-copilot-geheim">
          <span>Einmal-Passwort</span>
          <code aria-live="polite">{zeigen ? passwort : "•".repeat(Math.min(12, Math.max(8, passwort.length)))}</code>
          <button type="button" className="on-leise-knopf klein" aria-pressed={zeigen} onClick={() => setZeigen(!zeigen)}>{zeigen ? "Verbergen" : "Anzeigen"}</button>
          <button type="button" className="on-leise-knopf klein" onClick={() => onKopieren(passwort)}>Kopieren</button>
        </div>
      )}
      {bestaetigung && karte.status === "ausgefuehrt" && !meldung && !passwort && (
        <p className="r-copilot-karte-leise">Ausgeführt. Das Ergebnis steht weiter unten im Verlauf.</p>
      )}
      {karte.status === "verworfen" && <p className="r-copilot-karte-leise">Verworfen – es wurde nichts ausgeführt.</p>}
      {bestaetigung && karte.status === "abgelaufen" && (
        <p className="r-copilot-karte-leise">Nicht mehr offen – abgebrochen oder nach 15 Minuten abgelaufen. Wurde sie ausgeführt, steht das Ergebnis weiter unten.</p>
      )}

      {offen && (
        <>
          {abgelaufen
            ? <p className="r-copilot-karte-leise">Wahrscheinlich abgelaufen – eine vorbereitete Aktion gilt 15 Minuten. Du kannst es trotzdem versuchen. Klappt es nicht, stell den Auftrag einfach neu.</p>
            : <p className="r-copilot-karte-leise">Prüf die Angaben. Erst dein Klick auf „Ausführen“ löst die Aktion aus.</p>}
          <div className="r-copilot-karte-tun">
            <button type="button" className="on-knopf" onClick={onBestaetigen} disabled={!!beschaeftigt} data-fiaon="assistent-ausfuehren">
              {beschaeftigt === "bestaetigen" ? "Wird ausgeführt …" : "Ausführen"}
            </button>
            <button type="button" className="on-leise-knopf" onClick={onVerwerfen} disabled={!!beschaeftigt} data-tun="abbrechen">
              {beschaeftigt === "verwerfen" ? "Wird abgebrochen …" : "Abbrechen"}
            </button>
            {minuten != null && (
              <span className={`r-copilot-frist${!abgelaufen && minuten <= 2 ? " knapp" : ""}`}>
                <i className={`on-punkt-farbe ${!abgelaufen && minuten <= 2 ? "warn" : "still"}`} aria-hidden="true" />
                {abgelaufen ? "Frist vorbei" : minuten <= 1 ? "Gilt nur noch 1 Minute" : `Gilt noch ${minuten} Minuten`} · bis {uhr(bis)}
              </span>
            )}
          </div>
        </>
      )}
      {hinweis && <p className={hinweis.art === "fehler" ? "on-fehlertext" : "r-copilot-karte-gut"} role={hinweis.art === "fehler" ? "alert" : "status"}>{hinweis.text}</p>}
    </article>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Selbst gezeichnete Zeichen — 1,5-px-Strich, currentColor (AGENTS.md:
// keine Icon-Bibliotheken in neuem Code).
// ═══════════════════════════════════════════════════════════════════════════
export function ZeichenSenden() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>;
}
export function ZeichenPlus() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>;
}
export function ZeichenStift() {
  return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17 3l4 4L8 20l-5 1 1-5L17 3Z" /></svg>;
}
export function ZeichenArchiv() {
  return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 7h18M5 7v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V7M10 11h4" /></svg>;
}
export function ZeichenKreuz() {
  return <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>;
}
export function ZeichenNadel() {
  return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 17v5M7 4h10l-1.5 7.5L18 14H6l2.5-2.5L7 4Z" /></svg>;
}
export function ZeichenLeiste() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h10M4 18h16" /></svg>;
}
export function ZeichenSchild() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3Z" /></svg>;
}
export function ZeichenBlitz() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" /></svg>;
}
/** Das Zeichen des Copilot (wie in der Leiste des Office) — für „Copilot“ über jeder Antwort. */
export function ZeichenCopilot({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="2.6" />
      <path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3" />
      <path d="M18.4 5.6a9 9 0 0 1 0 12.8M5.6 18.4a9 9 0 0 1 0-12.8" />
    </svg>
  );
}
export function ZeichenSuche() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></svg>;
}
export function ZeichenRunter() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg>;
}
/** Neu laden (Kreispfeil) — z. B. an der eingeklappten Sitzungsliste, wenn sie nicht laden konnte. */
export function ZeichenNeuLaden() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.34-5.66" /><path d="M20 4v4.5h-4.5" /></svg>;
}
export function ZeichenHaken() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>;
}
