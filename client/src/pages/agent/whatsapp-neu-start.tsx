// ═══════════════════════════════════════════════════════════════════════════
// WHATSAPP IM NEUEN OFFICE (E-567) — „Neues Gespräch“ als Fenster aus den Bausteinen
//
// Derselbe Ablauf wie components/whatsapp/NeuesGespraech.tsx (bleibt für Chefbüro und alte Ansicht):
//   GET  …/vorlagen                  freigegebene Vorlagen
//   GET  …/suche?q=…                 Menschen suchen (ab 2 Zeichen, 300 ms nach dem letzten Tastendruck)
//   POST …/starten                   { nummer: "+…", vorlage, personId, leadId, werte }
// Eine getippte Nummer ist ein gültiges Ziel (0… → 49…, 00… ohne 00, 10–15 Ziffern).
// Neu: Fokusfalle und Escape über den Baustein „Dialog“; Fehler stehen IM Fenster — lädt die Vorlagenliste nicht,
// steht das da (mit „Nochmal“) statt eines ewigen „Lädt …“; scheitert die Suche, steht das da statt „Niemand gefunden“;
// scheitert das Senden, steht der Grund direkt unter der Vorlage.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Avatar } from "@/components/whatsapp/Avatar";
import { nummerLesbar, vorlageNameRoh, type Vorlage } from "@/components/whatsapp/wr-format";
import { ZSchliessen, ZSuche } from "@/components/whatsapp/Symbole";
import { Dialog, useMeldung } from "./office-neu/bausteine";
import { fokusZurueck } from "./whatsapp-neu-teile";

type Ziel = { art: string; id: number; name: string; nummer: string };

export function WhatsAppNeuesGespraech({ api, onZu, onGestartet }: {
  api: string; onZu: () => void; onGestartet: (nummer: string) => void;
}) {
  const melden = useMeldung();
  const [suche, setSuche] = useState("");
  const [treffer, setTreffer] = useState<(Ziel & { betreuer: string | null })[]>([]);
  const [sucheFehler, setSucheFehler] = useState<string | null>(null);
  const [ziel, setZiel] = useState<Ziel | null>(null);
  const [vorlagen, setVorlagen] = useState<{ vorlagen: Vorlage[]; inPruefung: number } | null>(null);
  const [vorlagenFehler, setVorlagenFehler] = useState<string | null>(null);
  const [sendet, setSendet] = useState(false);
  const [startFehler, setStartFehler] = useState<{ vorlage: string; text: string } | null>(null);
  const [laeuftVorlage, setLaeuftVorlage] = useState<string | null>(null);
  const sperre = useRef(false);
  const zielRef = useRef<HTMLParagraphElement>(null);
  const sucheRef = useRef<HTMLInputElement>(null);
  const fehlerRef = useRef<HTMLParagraphElement>(null);

  const vorlagenLaden = useCallback(() => {
    setVorlagenFehler(null);
    void fetch(`${api}/vorlagen`, { credentials: "include" }).then((r) => r.json())
      .then((j) => { if (j?.ok) setVorlagen(j); else setVorlagenFehler(j?.error || "Die Vorlagen ließen sich nicht laden."); })
      .catch(() => setVorlagenFehler("Keine Verbindung zum Server."));
  }, [api]);
  useEffect(() => { vorlagenLaden(); }, [vorlagenLaden]);
  useEffect(() => {
    if (suche.trim().length < 2) { setTreffer([]); setSucheFehler(null); return; }
    const id = window.setTimeout(() => {
      void fetch(`${api}/suche?q=${encodeURIComponent(suche.trim())}`, { credentials: "include" })
        .then((r) => r.json()).then((j) => { if (j?.ok) { setTreffer(j.treffer); setSucheFehler(null); } else setSucheFehler(j?.error || "Die Suche ging gerade nicht."); })
        .catch(() => setSucheFehler("Keine Verbindung – die Suche ging gerade nicht. Eine Nummer mit Landesvorwahl geht trotzdem."));
    }, 300);
    return () => window.clearTimeout(id);
  }, [suche, api]);

  // Ziel gewählt → der Fokus springt auf die Zeile „An …“ (der geklickte Treffer ist weg); „ändern“ → zurück ins Suchfeld.
  const zielGewaehlt = useRef(false);
  useEffect(() => {
    if (ziel) { zielGewaehlt.current = true; zielRef.current?.focus({ preventScroll: true }); }
    else if (zielGewaehlt.current) sucheRef.current?.focus({ preventScroll: true });
  }, [ziel]);
  useEffect(() => { if (startFehler) fehlerRef.current?.closest(".r-whatsapp-start-karte")?.scrollIntoView({ block: "nearest" }); }, [startFehler]);
  // Der Fokus bleibt im Fenster: Nach „Nochmal“ (der Knopf verschwindet, sobald die Vorlagen da sind) springt er auf die
  // erste Vorlage; nach einem gescheiterten Senden (der Knopf war gesperrt) zurück auf genau diesen Knopf.
  useEffect(() => {
    if (vorlagen?.vorlagen.length) fokusZurueck(document.querySelector<HTMLElement>(".on-dialog .r-whatsapp-start-karte .on-knopf"));
  }, [vorlagen]);

  // E-220: Eine getippte Ziffernfolge ist ein gültiges Ziel — mit oder ohne Pluszeichen, mit oder ohne Leerzeichen.
  // Deutsche 0-Nummern bekommen die 49.
  const freieNummer = useMemo(() => {
    const roh = suche.replace(/[^\d+]/g, "");
    if (!/\d/.test(roh)) return null;
    let z = roh.replace(/\D/g, "");
    if (roh.startsWith("00")) z = z.slice(2);
    else if (roh.startsWith("0")) z = `49${z.slice(1)}`;
    return z.length >= 10 && z.length <= 15 ? z : null;
  }, [suche]);

  const beginnen = async (vorlage: string) => {
    if (!ziel || sperre.current) return;
    sperre.current = true; setSendet(true); setStartFehler(null); setLaeuftVorlage(vorlage);
    try {
      const r = await fetch(`${api}/starten`, {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          // E-230: Die Nummer ist schon fertig und wird als „+…" angezeigt — mit Plus schicken.
          nummer: `+${ziel.nummer}`, vorlage,
          personId: ziel.art === "person" ? ziel.id : null,
          leadId: ziel.art === "lead" ? ziel.id : null,
          // Ohne Namen keine erfundene Anrede — „und willkommen" ist der Weg des Hauses für genau diesen Fall.
          werte: [ziel.art === "frei" ? "und willkommen" : ziel.name],
        }),
      });
      const j = await r.json();
      if (!j?.ok) { setStartFehler({ vorlage, text: j?.error || "Das ging nicht raus." }); return; }
      melden(`Nachricht an ${ziel.art === "frei" ? `+${ziel.nummer}` : ziel.name} ist unterwegs.`);
      onGestartet(j.nummer);
    } catch {
      setStartFehler({ vorlage, text: "Keine Verbindung zum Server – nichts wurde gesendet. Bitte gleich noch einmal." });
    } finally {
      sperre.current = false; setSendet(false); setLaeuftVorlage(null);
      window.setTimeout(() => fokusZurueck(document.querySelector<HTMLElement>(`.on-dialog [data-vorlage="${CSS.escape(vorlage)}"]`)), 0);
    }
  };

  const zielName = ziel ? (ziel.art === "frei" ? `+${ziel.nummer}` : ziel.name) : "";

  return (
    <Dialog offen titel="Neues Gespräch" label="Neues Gespräch" zu={onZu}
      unter="Wer noch nie geschrieben hat, bekommt zuerst eine von Meta freigegebene Vorlage. Antwortet er, dürft ihr 24 Stunden frei schreiben.">
      {!ziel ? (
        <div className="r-whatsapp-start">
          <label className="on-suchfeld r-whatsapp-start-suche">
            <ZSuche g={16} />
            <span className="on-nur-leser">Menschen suchen: Name, E-Mail oder Nummer</span>
            <input ref={sucheRef} type="search" value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="Name, E-Mail oder Nummer" autoComplete="off" enterKeyHint="search" />
            {suche && (
              <button type="button" className="r-whatsapp-such-weg" aria-label="Suche leeren" title="Suche leeren"
                onClick={() => { setSuche(""); sucheRef.current?.focus({ preventScroll: true }); }}><ZSchliessen g={15} /></button>
            )}
          </label>
          {freieNummer && (
            <button type="button" className="r-whatsapp-treffer frei" onClick={() => setZiel({ art: "frei", id: 0, name: freieNummer, nummer: freieNummer })}>
              <span className="r-whatsapp-treffer-text"><b>+{freieNummer}</b><small>frei eingetippt – geht auch ohne Datensatz</small></span>
              <span className="r-whatsapp-treffer-tun">An diese Nummer schreiben ›</span>
            </button>
          )}
          <div className="r-whatsapp-treffer-liste" aria-live="polite">
            {suche.trim().length < 2 ? <p className="r-whatsapp-klein">Tippe einen Namen, eine E-Mail oder eine Nummer. Eine Nummer geht auch ohne Datensatz.</p>
              : sucheFehler ? <p className="on-fehlertext" role="alert">{sucheFehler}</p>
                : treffer.length === 0 && !freieNummer ? <p className="r-whatsapp-klein">Niemand gefunden. Tippe die Nummer mit Landesvorwahl, dann geht es trotzdem.</p>
                  : treffer.map((t) => (
                    <button key={`${t.art}-${t.id}`} type="button" className="r-whatsapp-treffer" onClick={() => setZiel(t)}>
                      <Avatar name={t.name} schluessel={t.nummer} groesse="s" />
                      <span className="r-whatsapp-treffer-text">
                        <b>{t.name}</b>
                        <small>{nummerLesbar(t.nummer)} · {t.art === "lead" ? "Interessent" : "Kunde"}{t.betreuer ? ` · ${t.betreuer}` : ""}</small>
                      </span>
                      <span className="r-whatsapp-treffer-tun" aria-hidden="true">›</span>
                    </button>
                  ))}
          </div>
        </div>
      ) : (
        <div className="r-whatsapp-start">
          <p className="r-whatsapp-ziel" ref={zielRef} tabIndex={-1}>
            <span>An <b>{zielName}</b>{ziel.art !== "frei" && <small> {nummerLesbar(ziel.nummer)}</small>}</span>
            <button type="button" className="on-text-knopf" onClick={() => { setZiel(null); setStartFehler(null); }}>ändern</button>
          </p>
          {!!vorlagen?.vorlagen.length && (
            <p className="r-whatsapp-klein">Wähle die Vorlage, mit der du schreibst. {ziel.art === "frei" ? "Ohne Namen steht in der Anrede „und willkommen“." : "Der Name ist schon eingesetzt."}</p>
          )}
          <div className="r-whatsapp-start-vorlagen">
            {!vorlagen ? (vorlagenFehler ? (
              <div className="r-whatsapp-start-fehler" role="alert">
                <p className="on-fehlertext">Die Vorlagen laden gerade nicht. {vorlagenFehler}</p>
                <button type="button" className="on-leise-knopf klein" onClick={vorlagenLaden}>Nochmal</button>
              </div>
            ) : <div className="r-whatsapp-start-laedt" role="status" aria-label="Vorlagen werden geladen"><span className="on-skelett" /><span className="on-skelett" /></div>)
              : vorlagen.vorlagen.length === 0 ? (
                <p className="r-whatsapp-klein">
                  Noch ist keine Vorlage freigegeben{vorlagen.inPruefung ? ` – ${vorlagen.inPruefung} liegen bei Meta in Prüfung` : ""}.
                  Sobald die erste grün ist, kannst du von hier aus schreiben.
                </p>
              ) : vorlagen.vorlagen.map((v) => (
                <div key={v.name} className="r-whatsapp-start-karte">
                  <div className="r-whatsapp-start-karte-text">
                    <b>{v.klartext ?? vorlageNameRoh(v.name)}</b>
                    {v.zweck && <small>{v.zweck}</small>}
                    <span className="r-whatsapp-vorschau-blase">{(v.text ?? "").replace("{{1}}", ziel.art === "frei" ? "und willkommen" : ziel.name)}</span>
                  </div>
                  <button type="button" className="on-knopf klein" data-vorlage={v.name} disabled={sendet} aria-busy={sendet && laeuftVorlage === v.name} onClick={() => void beginnen(v.name)}>
                    {sendet && laeuftVorlage === v.name ? "Sendet …" : "Senden"}
                  </button>
                  {startFehler?.vorlage === v.name && <p className="on-fehlertext r-whatsapp-start-karte-fehler" role="alert" ref={fehlerRef}>Nicht gesendet. {startFehler.text}</p>}
                </div>
              ))}
          </div>
        </div>
      )}
    </Dialog>
  );
}
