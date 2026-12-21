// ═══════════════════════════════════════════════════════════════════════════
// /agent/global/:ref › REITER „GRÜNDUNG BESTELLEN“ (E-520, 17.11.2026)
//
// Justin: „Northwest-Bestellung am Zahlungstag automatisch als Aufgabe — überlege dir
// dafür was, sodass es ein Mitarbeiter auch wirklich umsetzen kann.“
//
// Der Auftrag „Gründung bestellen“ (Mail „Neuer Auftrag für dich“) führt genau hierher.
// Die Seite zeigt die Bestellung beim Registered Agent Schritt für Schritt — jedes Feld
// mit seinem Wert und einem Kopieren-Knopf (eine Quelle: shared/fiaon-global-
// arbeitsablauf.ts, dieselbe wie im Chefbüro). Fertig ist man erst mit der
// Bestellnummer: Sie setzt die Station „Gründung eingereicht“, schließt den Auftrag und
// löscht die Ampel. Ohne Nummer bleibt der Auftrag offen — und meldet sich am nächsten
// Werktag um 10 Uhr bei der Leitung.
//
// E-567 (09.12.2026): im neuen Office-Stil (Klassen .r-global-akte-gr-…, office-raum-global-akte.css). Rückmeldungen
// stehen immer im Bild (useAkteMeldung) UND an der Stelle: Ein Haken, der nicht gespeichert wurde, sagt es am Schritt
// (vorher bei Netzfehler gar nichts); nach „Bestellt“ rollt die Seite zur grünen Bestätigung oben (vorher verschwand
// der Kasten unter dem Finger, die Bestätigung stand außer Sicht). onSicht meldet der Akte den Stand für die Kachel.
//
// Der Mitarbeiter wird geduzt; ganz einfache Sätze.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, Copy, ExternalLink, Info } from "lucide-react";
import { api } from "./shared";
import { zeigeFehler, zeigeOben } from "./office-neu/bausteine";
import { useAkteMeldung, Haken } from "./global-akte-hilfen";
import { ABLAUF_LEERSTELLE } from "@shared/fiaon-global-arbeitsablauf";
import { GRUENDUNG_HAKEN, gruendungBestellnummer, type GruendungSchrittSicht } from "@shared/fiaon-global-gruendung-auftrag";

interface Sicht {
  faellig: boolean; bezahltAm: string | null; fastTrack: boolean; gesellschaft: string; bundesstaat: string;
  /** E-554 Nachbesserung: Übernahme (nichts zu gründen) und „Start ab“ (Widerrufsfrist) — dann nichts bestellen. */
  bestand?: boolean; startAb?: string | null;
  eingereichtAm: string | null; bestellnummer: string | null;
  auftrag: { id: number; offen: boolean; bei: string | null } | null;
  schritte: GruendungSchrittSicht[]; fehlend: string[];
  haken: Record<string, { am: string; von: string }>;
}

/** Der Stand in Kurzform — für die Kachel „Gründung“ in der Akte. */
export interface GruendungKurz { faellig: boolean; fertig: boolean; eingereichtAm: string | null; bestand: boolean; startAb: string | null; bezahlt: boolean; fehler: boolean }
const kurzAus = (s: Sicht): GruendungKurz => ({ faellig: !!s.faellig, fertig: !!s.eingereichtAm, eingereichtAm: s.eingereichtAm, bestand: !!s.bestand, startAb: s.startAb ?? null, bezahlt: !!s.bezahltAm, fehler: false });

const tag = (iso: string | null): string => {
  if (!iso) return "";
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }).format(d);
};

export default function GlobalGruendung({ basis, sichtbar, onStand, onSicht, frisch }: {
  basis: string; sichtbar: boolean; onStand: (offen: boolean) => void; onSicht?: (kurz: GruendungKurz) => void; frisch: () => void;
}) {
  const melden = useAkteMeldung();
  const [sicht, setSicht] = useState<Sicht | null>(null);
  const [fehler, setFehler] = useState("");
  const [kopiert, setKopiert] = useState<string | null>(null);
  const [nummer, setNummer] = useState("");
  const [laeuft, setLaeuft] = useState<string | null>(null);
  const [hakenFehler, setHakenFehler] = useState<{ schritt: string; text: string } | null>(null);
  const [hakenGut, setHakenGut] = useState<string | null>(null);
  const [bestellFehler, setBestellFehler] = useState("");
  const [gut, setGut] = useState("");
  const wurzel = useRef<HTMLDivElement>(null);
  const beleg = useRef<HTMLDivElement>(null);

  const zeigen = (s: Sicht) => { setSicht(s); onSicht?.(kurzAus(s)); };
  const laden = useCallback(async () => {
    try {
      const r = await api(`${basis}/gruendung`);
      if (r.ok && r.json?.gruendung) { const s = r.json.gruendung as Sicht; setSicht(s); onSicht?.(kurzAus(s)); setFehler(""); onStand(!!r.json.gruendung.faellig); return; }
      setFehler(String(r.json?.error || "Die Anleitung ließ sich nicht laden."));
    } catch { setFehler("Keine Verbindung zum Server."); }
    onSicht?.({ faellig: false, fertig: false, eingereichtAm: null, bestand: false, startAb: null, bezahlt: false, fehler: true });
  }, [basis]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { void laden(); }, [laden]);
  useEffect(() => { if (!hakenGut) return; const t = window.setTimeout(() => setHakenGut(null), 2600); return () => window.clearTimeout(t); }, [hakenGut]);

  const kopieren = async (id: string, text: string) => {
    try { await navigator.clipboard.writeText(text); setKopiert(id); window.setTimeout(() => setKopiert((k) => (k === id ? null : k)), 1600); }
    catch { melden("Nicht kopiert. Bitte den Wert von Hand markieren und kopieren.", "fehler"); }
  };

  // E-567: Erfolg steht am Häkchen („gespeichert“) UND als Meldung im Bild; danach steht der Fokus wieder auf dem Häkchen
  // (es war während des Speicherns gesperrt — vorher landete der Fokus im Nichts).
  // E-607: Der Fehlersatz am Schritt kommt ins Bild (vorher stand er unter dem Rand, im Bild war nur die Meldung).
  const zeigeSchritt = (schritt: string) => window.setTimeout(() => zeigeFehler(wurzel.current?.querySelector(`input[data-schritt="${CSS.escape(schritt)}"]`)?.closest<HTMLElement>("li") ?? null), 40);
  const haken = async (schritt: string, erledigt: boolean, titel = "") => {
    setLaeuft(schritt); setHakenFehler(null); setHakenGut(null);
    try {
      const r = await api(`${basis}/gruendung/haken`, { method: "POST", body: JSON.stringify({ schritt, erledigt }) });
      if (!r.ok) {
        const text = `Nicht gespeichert: ${String(r.json?.error || "Bitte noch einmal.")}`;
        setHakenFehler({ schritt, text }); zeigeSchritt(schritt);
      } else { setHakenGut(schritt); melden(erledigt ? `Abgehakt${titel ? `: ${titel}` : ""}.` : `Wieder offen${titel ? `: ${titel}` : ""}.`); }
      await laden();
    } catch {
      // E-567: vorher ohne catch — bei Netzfehler passierte sichtbar nichts.
      const text = "Nicht gespeichert: Keine Verbindung zum Server. Bitte noch einmal.";
      setHakenFehler({ schritt, text }); melden(text, "fehler"); zeigeSchritt(schritt);
    } finally {
      setLaeuft(null);
      window.setTimeout(() => {
        const a = document.activeElement;
        if (!a || a === document.body) wurzel.current?.querySelector<HTMLInputElement>(`input[data-schritt="${CSS.escape(schritt)}"]`)?.focus({ preventScroll: true });
      }, 40);
    }
  };

  const nummerGut = gruendungBestellnummer(nummer);
  const bestellt = async () => {
    if (!nummerGut) return;
    setLaeuft("bestellt"); setBestellFehler("");
    try {
      const r = await api(`${basis}/gruendung/bestellt`, { method: "POST", body: JSON.stringify({ bestellnummer: nummerGut }) });
      if (!r.ok) {
        const text = `Nicht gespeichert: ${String(r.json?.error || "Bitte noch einmal.")}`;
        setBestellFehler(text); zeigeFehler(beleg.current);
        return;
      }
      const satz = String(r.json?.meldung || "Der Auftrag ist erledigt.");
      melden(`Bestellung eingetragen. ${satz}`);
      setGut(`Bestellung eingetragen. ${satz}`);
      setNummer("");
      // Der Server schickt den neuen Stand gleich mit — die Seite zeigt ihn, ohne noch einmal zu fragen.
      if (r.json?.gruendung) { zeigen(r.json.gruendung as Sicht); onStand(false); } else await laden();
      // Der Beleg-Kasten verschwindet — die Bestätigung steht oben: dorthin rollen, damit man sie sieht.
      window.setTimeout(() => zeigeOben(wurzel.current), 40);
      frisch();
    } catch {
      const text = "Nicht gespeichert: Keine Verbindung zum Server. Es wurde nichts gespeichert.";
      setBestellFehler(text); melden(text, "fehler"); zeigeFehler(beleg.current);
    } finally { setLaeuft(null); }
  };

  if (!sichtbar) return null;
  if (fehler && !sicht) return (
    <div className="r-global-akte-block r-global-akte-gr" role="alert">
      <p className="on-fehlertext">{fehler}</p>
      <div className="r-global-akte-tun"><button type="button" className="on-leise-knopf" onClick={() => void laden()}>Noch einmal laden</button></div>
    </div>
  );
  if (!sicht) return <div className="r-global-akte-block r-global-akte-gr" aria-busy="true"><p className="r-global-akte-leise">Lade die Anleitung …</p><div className="on-skelett" /></div>;

  const fertig = !!sicht.eingereichtAm;
  // E-554 Nachbesserung: Bei einer Übernahme oder solange der Start wartet, gibt es nichts zu bestellen — kein „heute bestellen“, kein Beleg-Feld.
  const nichtBestellen = !fertig && (!!sicht.bestand || !!sicht.startAb);
  return (
    <div className="r-global-akte-gr" data-fiaon="global-gruendung" ref={wurzel}>
      {/* ── Wo wir stehen: ein Satz ─────────────────────────────────────────── */}
      {fertig ? (
        <p className="r-global-akte-gr-stand fertig"><Check size={16} aria-hidden="true" />
          <span>Bestellt und eingereicht am {tag(sicht.eingereichtAm)}{sicht.bestellnummer ? ` · Bestellnummer ${sicht.bestellnummer}` : ""}. Hier ist nichts mehr zu tun.</span></p>
      ) : sicht.bestand ? (
        <p className="r-global-akte-gr-stand"><AlertTriangle size={16} aria-hidden="true" />
          <span><b>Übernahme einer bestehenden Gesellschaft — nichts gründen.</b> Bitte nichts beim Gründungspartner bestellen.</span></p>
      ) : sicht.startAb ? (
        <p className="r-global-akte-gr-stand"><Info size={16} aria-hidden="true" />
          <span><b>Start ab {tag(sicht.startAb)} — noch nichts bestellen.</b> Bis dahin keine Gebühren auslösen; danach bekommst du den Auftrag von selbst.</span></p>
      ) : !sicht.bezahltAm ? (
        <p className="r-global-akte-gr-stand"><Info size={16} aria-hidden="true" />
          <span>Noch nicht bezahlt. Bestellt wird erst nach dem Zahlungseingang — dann bekommst du den Auftrag von selbst.</span></p>
      ) : (
        <p className="r-global-akte-gr-stand heute"><i className="on-punkt-farbe warn" aria-hidden="true" />
          <span>Bezahlt am {tag(sicht.bezahltAm)} — bitte <b>heute</b> bestellen. Dauer: etwa 10 Minuten.
            {sicht.fastTrack ? " Fast-Track ist gebucht: Diese Bestellung hat Vorrang." : ""}</span></p>
      )}
      {gut && <p className="on-gut r-global-akte-gut" role="status"><Haken />{gut}</p>}

      {!fertig && !nichtBestellen && sicht.fehlend.length > 0 && (
        <ul className="r-global-akte-wand" role="status">
          <li><i className="on-punkt-farbe warn" aria-hidden="true" /><b>Es fehlt noch etwas für die Bestellung:</b></li>
          {sicht.fehlend.map((k) => <li key={k}>{ABLAUF_LEERSTELLE[k] ?? k}</li>)}
          <li>Bestell trotzdem, was geht — und schreib das Fehlende als Frage in deinen Auftrag.</li>
        </ul>
      )}

      {/* ── Die Schritte: jedes Feld mit Wert und Kopieren-Knopf ─────────────── */}
      <ol className="r-global-akte-gr-schritte">
        {sicht.schritte.map((s, i) => {
          const vonHand = (GRUENDUNG_HAKEN as readonly string[]).includes(s.key);
          const ab = !!sicht.haken[s.key] || fertig;
          return (
            <li key={s.key} className={`r-global-akte-gr-schritt${ab ? " ab" : ""}`} style={{ ["--i" as any]: i }}>
              <div className="r-global-akte-gr-kopf">
                <span className="r-global-akte-gr-nr" aria-hidden="true">{ab ? <Check size={14} /> : s.nr}</span>
                <h4>{s.titel}</h4>
                {vonHand && !fertig && (
                  <label className="r-global-akte-gr-haken">
                    <input type="checkbox" data-schritt={s.key} aria-label={`${s.titel} — erledigt`} checked={!!sicht.haken[s.key]} disabled={laeuft === s.key} onChange={(e) => void haken(s.key, e.target.checked, s.titel)} />
                    <span>{laeuft === s.key ? "speichert …" : "erledigt"}</span>
                    {hakenGut === s.key && <em className="r-global-akte-gr-gespeichert" role="status"><Check size={13} aria-hidden="true" />gespeichert</em>}
                  </label>
                )}
              </div>
              <p className="r-global-akte-gr-text">{s.text}</p>
              {hakenFehler?.schritt === s.key && <p className="on-fehlertext" role="alert">{hakenFehler.text}</p>}
              {s.felder.length > 0 && (
                <dl className="r-global-akte-gr-felder">
                  {s.felder.map((f, j) => {
                    const id = `${s.key}:${j}`;
                    return (
                      <div key={id} className={f.fehlt ? "fehlt" : ""}>
                        <dt>{f.feld}</dt>
                        <dd>
                          <span className="r-global-akte-gr-wert">{f.wert}</span>
                          {f.kopieren && (
                            <button type="button" className={`r-global-akte-gr-kopie${kopiert === id ? " an" : ""}`} onClick={() => void kopieren(id, f.wert)} aria-label={`${f.feld} kopieren`}>
                              {kopiert === id ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}<span>{kopiert === id ? "Kopiert" : "Kopieren"}</span>
                            </button>
                          )}
                          {f.hinweis && <em>{f.hinweis}</em>}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              )}
              {s.hinweise.map((h, j) => (
                <p key={j} className={`r-global-akte-gr-hinweis ${h.ton}`}>{h.ton === "warnung" ? <AlertTriangle size={15} aria-hidden="true" /> : <Info size={15} aria-hidden="true" />}<span>{h.text}</span></p>
              ))}
              {s.links.length > 0 && (
                <p className="r-global-akte-gr-links">
                  {s.links.map((l) => <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">{l.titel}<ExternalLink size={13} aria-hidden="true" /></a>)}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      {/* ── Der Beleg: ohne Bestellnummer ist der Auftrag nicht erledigt ─────── */}
      {!fertig && !nichtBestellen && sicht.bezahltAm && (
        <div className="r-global-akte-gr-beleg" ref={beleg}>
          <h4>Fertig? Dann die Bestellnummer eintragen</h4>
          <p className="r-global-akte-leise">Sie steht in der Bestätigung des Registered Agent (Mail und im Konto unter „Orders“). Mit der Nummer ist dein Auftrag erledigt, und der Kunde sieht „Gründung eingereicht“ in seinem Portal.</p>
          <div className="r-global-akte-gr-zeile">
            <label className="on-feld"><span>Bestellnummer</span>
              <input type="text" className="on-eingabe" inputMode="text" autoComplete="off" autoCapitalize="characters" maxLength={20} value={nummer}
                     aria-invalid={(nummer.trim() !== "" && !nummerGut) || !!bestellFehler || undefined}
                     onChange={(e) => { setNummer(e.target.value); setBestellFehler(""); }} placeholder="z. B. AB12C3D4" />
            </label>
            <button type="button" className="on-knopf" disabled={!nummerGut || laeuft === "bestellt"} onClick={() => void bestellt()}>
              {laeuft === "bestellt" ? "Speichere …" : "Bestellt — Auftrag abschließen"}
            </button>
          </div>
          {nummer.trim() !== "" && !nummerGut && <p className="r-global-akte-grund warn">So sieht keine Bestellnummer aus: Buchstaben und Ziffern, 5 bis 14 Zeichen.</p>}
          {nummer.trim() === "" && <p className="r-global-akte-grund">Der Knopf geht, sobald eine Bestellnummer eingetragen ist.</p>}
          {bestellFehler && <p className="on-fehlertext" role="alert">{bestellFehler}</p>}
          <p className="r-global-akte-leise">Kommst du nicht weiter (Zugang, Name vergeben, ein Wert fehlt)? Schreib es als Frage in deinen Auftrag unter „Aufgaben“ — nicht liegen lassen. Am nächsten Werktag um 10 Uhr fragt das System sonst bei der Leitung nach.</p>
        </div>
      )}
    </div>
  );
}
