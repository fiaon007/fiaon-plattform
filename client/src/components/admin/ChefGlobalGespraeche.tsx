// ═══════════════════════════════════════════════════════════════════════════
// CHEFBÜRO › GLOBAL-KUNDEN › GESPRÄCHE (E-458 Nr. 11, 29.10.2026)
//
// Justin („go Plan“, 29.10.): Kein Global-Gespräch geht mehr verloren. Bis heute
// setzte ein Lauf jedes Gespräch zwölf Stunden nach dem Termin still auf
// „verpasst“ — alle drei, die es je gab, stehen so da, ohne Grund. Jetzt fragt
// das System die zuständige Person nach dem Ergebnis, und am nächsten Werktag
// um 9 Uhr die Leitung. Diese Leiste ist der Ort der Leitung: was ohne Ergebnis
// ist (mit den drei Knöpfen), was geplant ist (mit den Erinnerungen) und was
// zuletzt war. Keine eigene Seite — eine Leiste im Raum Global-Kunden, unter dem
// Kopf. Die Erinnerung an die Leitung verlinkt hierher (?gespraeche=offen).
// Dieselben Wege wie der Kalender: globalTerminErgebnis, globalGespraechVerschieben.
// E-490 F6 (09.11.2026): „Nicht erreicht“ fragt in einer Zeile unter dem Gespräch
// statt in einem Bestätigungsfenster — mit dem Haken „Kunde schon persönlich
// angeschrieben — keine Mail und keine WhatsApp“ (Standard aus, geht als ohneMail
// an den Server; seit der Nachbesserung sperrt er auch die WhatsApp „nicht erreicht“).
// 17.11.2026 (Wunsch Florentine): „Kundenakte öffnen“ neben JEDEM Gespräch (Ergebnis fehlt · Geplant · Zuletzt) — mit einem
// Klick in die Akte statt Namen merken und suchen. Welche Akte, sagt der Server (gespraechAkte in shared/fiaon-global-gespraech.ts):
// Global-Akte hier im Raum vor Personenakte (/akte/…). Ohne zuordenbare Akte kein Knopf, nur ein leiser Hinweis.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useState } from "react";
import { Link, useSearch } from "wouter";
import { useDaten } from "./chef-teile";
import { NACHLADEN_MS, senden } from "./chef-global-kunden-teile";
import {
  GLOBAL_ERGEBNIS_WAHL, KUNDENAKTE_FEHLT, KUNDENAKTE_KNOPF, NICHT_ERREICHT_SATZ, OHNE_MAIL_HAKEN, OHNE_MAIL_HINWEIS,
  type GespraechAkte, type GlobalErgebnisWahl,
} from "@shared/fiaon-global-gespraech";

interface Zeile {
  id: number; beginn: string; dauerMin: number; status: string; herkunft: string | null;
  name: string; firma: string | null; kontakt: string | null; telefon: string | null; email: string | null; wer: string | null;
  vortagAm: string | null; kurzAm: string | null; ergebnisAufgabeAm: string | null; leitungAm: string | null;
  nichtErreichtMailAm: string | null; erledigtAm: string | null; verpasstGrund: string | null;
  /** 17.11.2026: die beste vorhandene Akte (Server) — fehlt bei einem älteren Server-Stand ganz. */
  akte?: GespraechAkte | null;
}
interface Stand { ok: true; offen: Zeile[]; kommend: Zeile[]; zuletzt: Zeile[]; vertretung: { id: number; name: string } | null }

const wann = (iso: string) => new Date(iso).toLocaleString("de-DE", {
  timeZone: "Europe/Berlin", weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit",
});
/** Berliner Wandzeit im Format von datetime-local — vorgefüllt mit der bisherigen Zeit (wie im Kalender, 26.08.2026). */
function feldWert(iso: string): string {
  try {
    return new Intl.DateTimeFormat("sv-SE", {
      timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false,
    }).format(new Date(iso)).replace(" ", "T").slice(0, 16);
  } catch { return ""; }
}
const GRUND: Record<string, string> = {
  nicht_erschienen: "nicht erreicht", nummer_falsch: "Nummer stimmte nicht", abgesagt: "abgesagt", kein_interesse: "kein Interesse",
};
function ausgang(z: Zeile): string {
  if (z.status === "erledigt") return "Stattgefunden";
  if (z.status === "abgesagt") return "Abgesagt";
  if (z.status === "verpasst") return `Kam nicht zustande · ${GRUND[z.verpasstGrund ?? ""] ?? "nicht erreicht"}${z.nichtErreichtMailAm ? " · Mail ging raus" : ""}`;
  return z.status;
}
const folge = (k: GlobalErgebnisWahl) => GLOBAL_ERGEBNIS_WAHL.find((w) => w.key === k)?.folge ?? "";

/**
 * 17.11.2026 (Florentine): der Knopf „Kundenakte öffnen“ — bleibt in der App (Link, kein neuer Tab; Strg/⌘-Klick öffnet
 * trotzdem einen). Die Global-Akte geht hier im Raum auf: dann zur Akte rollen. Die Personenakte ist eine eigene Seite: nach oben.
 */
function AkteKnopf({ akte }: { akte?: GespraechAkte | null }) {
  if (!akte) return <small className="cgg-ohne-akte">{KUNDENAKTE_FEHLT}</small>;
  const hinrollen = (art: GespraechAkte["art"]) => () => window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
    if (art === "mandat") { document.querySelector(".cgn-akte")?.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    window.scrollTo(0, 0);
    const r = document.getElementById("root"); if (r) r.scrollTop = 0;
  }));
  return (
    <>
      <Link href={akte.pfad} className="cgn-knopf klein" title={akte.titel} data-cgn="termin-akte" onClick={hinrollen(akte.art)}>{KUNDENAKTE_KNOPF}</Link>
      {akte.personPfad && (
        <Link href={akte.personPfad} className="cgn-link leise cgg-person" title="Die Personenakte: Kontaktdaten, E-Mails, Gespräche und Notizen." onClick={hinrollen("person")}>Personenakte</Link>
      )}
    </>
  );
}

export default function ChefGlobalGespraeche() {
  const such = useSearch();
  const ausLink = (() => { try { return new URLSearchParams(such).get("gespraeche") === "offen"; } catch { return false; } })();
  const { daten, fehler, neu } = useDaten<Stand>("/chef/global/gespraeche", [], NACHLADEN_MS);
  const [auf, setAuf] = useState(ausLink);
  const [laeuft, setLaeuft] = useState<number | null>(null);
  const [meldung, setMeldung] = useState<{ text: string; gut: boolean } | null>(null);
  const [schieben, setSchieben] = useState<{ id: number; wert: string } | null>(null);
  // E-490 F6: die offene Rückfrage „Nicht erreicht“ (je Gespräch) mit dem Haken „schon persönlich angeschrieben“.
  const [nichtErreicht, setNichtErreicht] = useState<{ id: number; ohneMail: boolean } | null>(null);
  const offen = daten?.offen ?? []; const kommend = daten?.kommend ?? []; const zuletzt = daten?.zuletzt ?? [];

  // Fehlt irgendwo ein Ergebnis, steht die Leiste offen — das ist die Arbeit.
  useEffect(() => { if (offen.length) setAuf(true); }, [offen.length]);
  useEffect(() => {
    if (ausLink && daten) window.requestAnimationFrame(() => document.getElementById("cgg")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }, [ausLink, !!daten]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!meldung) return; const t = window.setTimeout(() => setMeldung(null), 9000); return () => window.clearTimeout(t); }, [meldung]);

  // E-490 F6: „Nicht erreicht“ kommt erst aus der Rückfrage-Zeile (nichtErreichtFeld) — mit ohneMail, wenn der Haken sitzt.
  const eintragen = async (z: Zeile, wahl: "stattgefunden" | "nicht_erreicht", ohneMail = false) => {
    setLaeuft(z.id); setMeldung(null);
    const j = await senden(`/chef/global/gespraeche/${z.id}/ergebnis`, "POST", { ergebnis: wahl, ...(wahl === "nicht_erreicht" && ohneMail ? { ohneMail: true } : {}) });
    setLaeuft(null);
    setMeldung({ text: j.ok ? String(j.meldung ?? "Vermerkt.") : String(j.error), gut: j.ok });
    if (j.ok) { setNichtErreicht(null); neu(); }
  };
  const verschieben = async () => {
    if (!schieben?.wert) return;
    setLaeuft(schieben.id); setMeldung(null);
    const j = await senden(`/chef/global/gespraeche/${schieben.id}/verschieben`, "POST", { beginn: schieben.wert });
    setLaeuft(null);
    setMeldung({ text: j.ok ? String(j.meldung ?? "Verschoben.") : String(j.error), gut: j.ok });
    if (j.ok) { setSchieben(null); neu(); }
  };

  const schiebenFeld = (z: Zeile) => schieben?.id === z.id && (
    <div className="cgg-schieben">
      <input type="datetime-local" value={schieben.wert} aria-label="Neue Zeit (deutsche Zeit)"
        onChange={(e) => setSchieben({ id: z.id, wert: e.target.value })} />
      <button type="button" className="cgn-knopf klein haupt" disabled={laeuft === z.id || !schieben.wert} onClick={() => void verschieben()}>Neue Zeit speichern</button>
      <button type="button" className="cgn-link leise" onClick={() => setSchieben(null)}>abbrechen</button>
      <small>{folge("verschoben")}</small>
    </div>
  );
  // E-490 F6: die Rückfrage vor „Nicht erreicht“ — der Satz, der Haken (Standard aus), Eintragen oder abbrechen.
  const nichtErreichtFeld = (z: Zeile) => nichtErreicht?.id === z.id && (
    <div className="cgg-ne" data-cgn="nicht-erreicht" role="group" aria-label="Nicht erreicht eintragen">
      <p className="cgg-ne-satz">{NICHT_ERREICHT_SATZ}</p>
      <label className="cgg-ne-haken">
        <input type="checkbox" checked={nichtErreicht.ohneMail} onChange={(e) => setNichtErreicht({ id: z.id, ohneMail: e.target.checked })} />
        <span>{OHNE_MAIL_HAKEN}</span>
      </label>
      <button type="button" className="cgn-knopf klein haupt" disabled={laeuft === z.id} onClick={() => void eintragen(z, "nicht_erreicht", nichtErreicht.ohneMail)}>
        {nichtErreicht.ohneMail ? "Nicht erreicht — ohne Nachricht eintragen" : "Nicht erreicht eintragen"}
      </button>
      <button type="button" className="cgn-link leise" onClick={() => setNichtErreicht(null)}>abbrechen</button>
      <small>{nichtErreicht.ohneMail ? OHNE_MAIL_HINWEIS : folge("nicht_erreicht")}</small>
    </div>
  );

  return (
    <section className="cgg" id="cgg" aria-label="Global-Gespräche" data-cgn="gespraeche">
      <button type="button" className="cgg-kopf" aria-expanded={auf} onClick={() => setAuf((v) => !v)}>
        <span className="cgn-auge">Gespräche</span>
        <span className="cgg-zahl"><b className={offen.length ? "an" : ""}>{offen.length}</b> ohne Ergebnis</span>
        <span className="cgg-zahl"><b>{kommend.length}</b> geplant</span>
        <span className="cgg-pfeil">{auf ? "ausblenden" : "zeigen"}</span>
      </button>

      {auf && (
        <div className="cgg-inhalt">
          {fehler && <p className="cgn-fehler" role="alert">{fehler}</p>}

          {offen.length > 0 && (
            <div className="cgg-gruppe" data-cgn="gespraeche-offen">
              <span className="cgg-titel">Ergebnis fehlt</span>
              {offen.map((z) => (
                <div key={z.id} className="cgg-zeile offen">
                  <div className="cgg-wer">
                    <b>{z.name}</b>
                    <small>{wann(z.beginn)} Uhr · {z.wer ?? "—"}{z.leitungAm ? " · Leitung erinnert" : z.ergebnisAufgabeAm ? " · Aufgabe gestellt" : ""}{z.telefon ? ` · ${z.telefon}` : ""}</small>
                  </div>
                  <div className="cgg-knoepfe">
                    <AkteKnopf akte={z.akte} />
                    {GLOBAL_ERGEBNIS_WAHL.map((w) => (
                      <button key={w.key} type="button" title={w.folge} disabled={laeuft === z.id || (w.key === "verschoben" && z.status !== "gebucht")}
                        className={`cgn-knopf klein${w.key === "stattgefunden" ? " haupt" : ""}`}
                        onClick={() => {
                          if (w.key === "verschoben") { setNichtErreicht(null); setSchieben({ id: z.id, wert: feldWert(z.beginn) }); }
                          else if (w.key === "nicht_erreicht") { setSchieben(null); setNichtErreicht({ id: z.id, ohneMail: false }); }
                          else void eintragen(z, "stattgefunden");
                        }}>
                        {w.text}
                      </button>
                    ))}
                  </div>
                  {schiebenFeld(z)}
                  {nichtErreichtFeld(z)}
                </div>
              ))}
            </div>
          )}

          <div className="cgg-gruppe">
            <span className="cgg-titel">Geplant</span>
            {kommend.length === 0 && <p className="cgg-leer">Gerade ist kein Gespräch gebucht.</p>}
            {kommend.map((z) => (
              <div key={z.id} className="cgg-zeile">
                <div className="cgg-wer">
                  <b>{z.name}</b>
                  <small>{wann(z.beginn)} Uhr · {z.wer ?? "—"}{z.vortagAm ? " · am Vortag erinnert" : ""}{z.kurzAm ? " · 1 Std. vorher erinnert" : ""}</small>
                </div>
                <div className="cgg-knoepfe">
                  <AkteKnopf akte={z.akte} />
                  <button type="button" className="cgn-knopf klein" title={folge("verschoben")} disabled={laeuft === z.id}
                    onClick={() => setSchieben({ id: z.id, wert: feldWert(z.beginn) })}>Verschieben</button>
                </div>
                {schiebenFeld(z)}
              </div>
            ))}
          </div>

          {zuletzt.length > 0 && (
            <div className="cgg-gruppe">
              <span className="cgg-titel">Zuletzt</span>
              {zuletzt.map((z) => (
                <div key={z.id} className="cgg-zeile still">
                  <div className="cgg-wer"><b>{z.name}</b><small>{wann(z.beginn)} Uhr · {z.wer ?? "—"}</small></div>
                  <span className="cgg-ausgang">{ausgang(z)}</span>
                  <div className="cgg-knoepfe"><AkteKnopf akte={z.akte} /></div>
                </div>
              ))}
            </div>
          )}

          <p className="cgg-fuss">
            Erinnerungen am Vortag und eine Stunde vorher gehen von selbst. Fehlt ein Ergebnis am nächsten Werktag um 9 Uhr, erinnert dich das System.
            {" "}Vertretung: <b>{daten?.vertretung?.name ?? "keine"}</b> · <a href="/chef/global-regeln">festlegen</a>
          </p>
        </div>
      )}
      {meldung && <p className={`cgg-meldung${meldung.gut ? " gut" : ""}`} role="status">{meldung.text}</p>}
    </section>
  );
}
