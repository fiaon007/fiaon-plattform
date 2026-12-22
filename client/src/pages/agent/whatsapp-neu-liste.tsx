// ═══════════════════════════════════════════════════════════════════════════
// WHATSAPP IM NEUEN OFFICE (E-567) — die Gesprächsliste links
//
// Dieselben Daten und Regeln wie components/whatsapp/Gespraechsliste.tsx (die bleibt für Chefbüro und alte Ansicht):
// Suche (ab vier Zeichen auch Nachrichtentext, beim Suchen ruht „Hat geschrieben“), fünf Filter, Zeilen mit Bild,
// Name, Stufe, Zeit, Häkchen, Vorschau, Mara/Mensch und Ungelesen-Zahl, „Ältere Gespräche laden“, die Schiene.
// Neu im neuen Office:
// · Filter in Alltagssprache („Hat geschrieben“, „Wartet auf Antwort“, „Frei schreiben“) — die Werte bleiben.
// · Lädt die Liste nicht, steht das da (mit „Nochmal“) — vorher blieb das graue Gerüst stumm stehen.
// · Pfeiltasten wandern durch die Zeilen (ohne zu öffnen — Öffnen merkt das Gespräch als gelesen), Enter öffnet.
// · „Was die Zeichen bedeuten“ am Ende der Liste — die Tooltips von vorher sind am Handy unsichtbar.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { LISTEN_FILTER, STANDARD_FILTER, liestMit, wirksamerFilter, type ListenFilter } from "@shared/fiaon-wa-raum";
import { hakenStufe, listenVorschau, listenZeit, nummerLesbar, type Gespraech, type MedienArt } from "@/components/whatsapp/wr-format";
import { Avatar } from "@/components/whatsapp/Avatar";
import {
  ZAuge, ZBild, ZDokument, ZFunke, ZHaken, ZKlappeRechts, ZLaden, ZMikro, ZOrt, ZPerson, ZSchliessen, ZSuche, ZVideo, ZVorlage, ZWarnung,
} from "@/components/whatsapp/Symbole";
import { Legende, StufeChip, fokusZurueck } from "./whatsapp-neu-teile";

/** Was die Filter heißen — in Alltagssprache. Die Werte (und damit die Server-Abfrage) bleiben wie in shared/fiaon-wa-raum.ts. */
export const FILTER_TEXT: Record<ListenFilter, { text: string; titel: string; satz: string }> = {
  antwort: { text: "Hat geschrieben", titel: "Gespräche, in denen der Kunde selbst geschrieben hat", satz: "Hier hat der Kunde selbst geschrieben." },
  alle: { text: "Alle", titel: "Auch Gespräche, in denen bisher nur wir geschrieben haben – z. B. Maras Vorlagen", satz: "Alle Gespräche – auch die, in denen nur wir geschrieben haben." },
  ungelesen: { text: "Ungelesen", titel: "Nachrichten des Kunden, die noch niemand geöffnet hat", satz: "Nachrichten, die noch niemand geöffnet hat." },
  wartet: { text: "Wartet auf Antwort", titel: "Der Kunde hat zuletzt geschrieben und noch keine Antwort bekommen", satz: "Der Kunde hat zuletzt geschrieben – er wartet auf dich." },
  offen: { text: "Frei schreiben", titel: "Der Kunde hat in den letzten 24 Stunden geschrieben – du darfst frei schreiben", satz: "Hier darfst du gerade frei schreiben (24-Stunden-Fenster offen)." },
};

function MedienZeichen({ art }: { art: MedienArt | null }) {
  if (art === "bild" || art === "sticker") return <ZBild g={15} className="r-whatsapp-vz" />;
  if (art === "audio") return <ZMikro g={15} className="r-whatsapp-vz" />;
  if (art === "video") return <ZVideo g={15} className="r-whatsapp-vz" />;
  if (art === "dokument") return <ZDokument g={15} className="r-whatsapp-vz" />;
  if (art === "standort") return <ZOrt g={15} className="r-whatsapp-vz" />;
  if (art === "kontakt") return <ZPerson g={15} className="r-whatsapp-vz" />;
  return null;
}

/** Pfeiltasten: der Fokus wandert durch die Zeilen (öffnet nichts — erst Enter oder Klick öffnet das Gespräch). */
function zeilenTasten(e: ReactKeyboardEvent<HTMLDivElement>) {
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
  const l = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("[data-zeile]"));
  if (!l.length) return;
  e.preventDefault();
  const i = l.indexOf(document.activeElement as HTMLButtonElement);
  const n = e.key === "Home" ? 0 : e.key === "End" ? l.length - 1 : e.key === "ArrowDown" ? Math.min(l.length - 1, i + 1) : Math.max(0, i - 1);
  l[n]?.focus({ preventScroll: true });
  l[n]?.scrollIntoView({ block: "nearest" });
}

export function WhatsAppListe({
  liste, gewaehlt, onWaehlen, suche, setSuche, filter, setFilter, ich, schmal, onSchmal, mehr, gekappt, onMehr, mehrLaedt,
  mehrFehler, alteListe, fehler, onNochmal, nochmalLaeuft,
}: {
  liste: Gespraech[] | null; gewaehlt: string | null; onWaehlen: (nummer: string) => void;
  suche: string; setSuche: (s: string) => void; filter: ListenFilter; setFilter: (f: ListenFilter) => void;
  ich: number | null;
  schmal: boolean; onSchmal?: (an: boolean) => void;
  mehr: boolean; gekappt: boolean; onMehr: () => void; mehrLaedt: boolean;
  /** „Ältere Gespräche laden“ ging nicht (steht direkt am Knopf). */
  mehrFehler: string | null;
  /** Ein neuer Filter oder eine neue Suche ging nicht: sagt, dass noch die vorige Liste dasteht. */
  alteListe: string | null;
  /** Warum die Liste gerade nicht lädt (null = alles gut). */
  fehler: string | null; onNochmal: () => void; nochmalLaeuft: boolean;
}) {
  const jetzt = Date.now();

  // Nach „Nochmal“: Der Knopf war während des Ladens gesperrt (oder ist jetzt weg, weil die Liste da ist) — der Fokus geht
  // auf den Knopf zurück, falls es wieder nicht ging, sonst auf die erste Zeile. Nie ins Nichts.
  const zeilenRef = useRef<HTMLDivElement>(null);
  const nochmalVorher = useRef(nochmalLaeuft);
  useEffect(() => {
    if (nochmalVorher.current && !nochmalLaeuft) {
      const haus = zeilenRef.current?.closest(".r-whatsapp-liste");
      fokusZurueck(haus?.querySelector<HTMLElement>(".r-whatsapp-liste-fehler button, .r-whatsapp-liste-hakt button, .r-whatsapp-rund-knopf.fehler")
        ?? haus?.querySelector<HTMLElement>("[data-zeile][aria-current]") ?? haus?.querySelector<HTMLElement>("[data-zeile]"));
    }
    nochmalVorher.current = nochmalLaeuft;
  }, [nochmalLaeuft]);
  // Nach „Ältere Gespräche laden“: der Fokus geht auf die erste neue Zeile (oder zurück auf den Knopf, wenn es nicht ging).
  const mehrVorher = useRef(mehrLaedt);
  const anzahlVorher = useRef(0);
  useEffect(() => {
    const zeilen = zeilenRef.current?.querySelectorAll<HTMLElement>("[data-zeile]");
    if (!mehrVorher.current && mehrLaedt) anzahlVorher.current = zeilen?.length ?? 0;
    if (mehrVorher.current && !mehrLaedt) fokusZurueck((mehrFehler ? null : zeilen?.[anzahlVorher.current]) ?? zeilenRef.current?.querySelector<HTMLElement>(".r-whatsapp-mehr button, .r-whatsapp-mehr-knopf"));
    mehrVorher.current = mehrLaedt;
  }, [mehrLaedt]); // eslint-disable-line react-hooks/exhaustive-deps
  /** „Alle Gespräche zeigen“ verschwindet mit dem Klick — der Fokus geht auf den Filter „Alle“ oben. */
  const alleZeigen = () => {
    const haus = zeilenRef.current?.closest(".r-whatsapp-liste");
    setFilter("alle");
    window.setTimeout(() => fokusZurueck(haus?.querySelector<HTMLElement>(".r-whatsapp-reiter button.an")), 0);
  };

  // ── Die Schiene: nur Bilder (Name und Vorschau im Titel) ──────────────────
  if (schmal) {
    return (
      <aside className="wr-liste r-whatsapp-liste schmal" aria-label="Gespräche (schmal)">
        <div className="r-whatsapp-schiene-kopf">
          {onSchmal && (
            <button type="button" className="r-whatsapp-rund-knopf wr-liste-klapp" title="Liste wieder breit zeigen" aria-label="Liste ausklappen"
              onClick={() => {
                onSchmal(false);
                // Der Knopf verschwindet mit der Schiene — der Fokus geht ins Suchfeld der breiten Liste, nicht ins Nichts.
                window.setTimeout(() => fokusZurueck(document.querySelector<HTMLElement>(".r-whatsapp-liste .r-whatsapp-suche input")), 0);
              }}>
              <ZKlappeRechts g={18} />
            </button>
          )}
        </div>
        <div className="r-whatsapp-zeilen" ref={zeilenRef} onKeyDown={zeilenTasten}>
          {!liste ? (fehler
            ? <button type="button" className="r-whatsapp-rund-knopf fehler" onClick={onNochmal} disabled={nochmalLaeuft} title={`Die Gespräche laden gerade nicht. ${fehler} – Nochmal`} aria-label="Gespräche laden nicht – nochmal versuchen"><ZWarnung g={18} /></button>
            : [0, 1, 2, 3, 4].map((i) => <span key={i} className="r-whatsapp-rund-geruest" aria-hidden="true" />))
            : liste.map((g, i) => {
              const v = listenVorschau(g);
              const name = g.name ?? nummerLesbar(g.nummer);
              const an = g.nummer === gewaehlt;
              return (
                <button key={g.nummer} type="button" data-zeile data-nummer={g.nummer} className={`r-whatsapp-rund${an ? " an" : ""}`} style={{ ["--i" as any]: Math.min(i, 14) }}
                  onClick={() => onWaehlen(g.nummer)} aria-current={an ? "true" : undefined}
                  title={`${name} — ${v.wer ? `${v.wer}: ` : ""}${v.text}`}
                  aria-label={`${name}${g.ungelesen ? `, ${g.ungelesen} ungelesen` : ""}${g.fensterBis ? ", du darfst frei schreiben" : ""}`}>
                  <Avatar name={g.name} schluessel={g.nummer} offen={!!g.fensterBis} />
                  {g.ungelesen > 0 && <span className="r-whatsapp-zahl" aria-hidden="true">{g.ungelesen}</span>}
                </button>
              );
            })}
          {liste && mehr && (
            <button type="button" className={`r-whatsapp-rund-knopf r-whatsapp-mehr-knopf${mehrFehler ? " hakt" : ""}`} onClick={onMehr} disabled={mehrLaedt} title={mehrFehler ? `Ältere Gespräche ließen sich nicht laden. ${mehrFehler} – Nochmal` : "Ältere Gespräche laden"}
              aria-label={mehrFehler ? "Ältere Gespräche ließen sich nicht laden – nochmal versuchen" : "Ältere Gespräche laden"}>
              <ZLaden g={18} />
            </button>
          )}
        </div>
      </aside>
    );
  }

  // ── Die volle Liste ──────────────────────────────────────────────────────
  const sucht = suche.trim() !== "";
  const wirksam = wirksamerFilter(filter, suche);
  const filterName = FILTER_TEXT[wirksam]?.text ?? "";
  const leer = sucht
    ? wirksam === "alle"
      ? { titel: "Nichts gefunden.", text: "Auch nicht in Gesprächen ohne Antwort. Gesucht wird nach Name und Nummer, ab vier Zeichen auch in allen Nachrichten.", zeichen: "suche" }
      : { titel: `Unter „${filterName}“ nichts gefunden.`, text: "In allen Gesprächen suchen? Ein Klick unten.", zeichen: "suche" }
    : filter === "antwort"
      ? { titel: "Noch niemand hat selbst geschrieben.", text: "Gespräche, in denen nur wir geschrieben haben, stehen unter „Alle“.", zeichen: "chat" }
      : filter === "wartet" ? { titel: "Niemand wartet auf eine Antwort.", text: "Stark – alles beantwortet.", zeichen: "fertig" }
        : filter === "ungelesen" ? { titel: "Alles gelesen.", text: "Neue Nachrichten erscheinen hier von selbst.", zeichen: "fertig" }
          : filter !== "alle" ? { titel: "Nichts gefunden.", text: "Unter „Alle“ stehen alle Gespräche.", zeichen: "chat" }
            : { titel: "Noch kein Gespräch.", text: "Sobald jemand schreibt oder Mara jemanden anschreibt, steht es hier.", zeichen: "chat" };

  return (
    <aside className="wr-liste r-whatsapp-liste" aria-label="Gespräche">
      <div className="r-whatsapp-liste-oben">
        <label className="on-suchfeld r-whatsapp-suche">
          <ZSuche g={16} />
          <span className="on-nur-leser">Gespräche durchsuchen: Name, Nummer oder Text</span>
          <input type="search" value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="Name, Nummer oder Text"
            title="Name und Nummer – ab vier Zeichen auch Wörter aus allen Nachrichten" enterKeyHint="search" autoComplete="off" />
          {sucht && (
            <button type="button" className="r-whatsapp-such-weg" onClick={() => setSuche("")} aria-label="Suche leeren" title="Suche leeren"><ZSchliessen g={15} /></button>
          )}
        </label>
        <div className="wr-filter r-whatsapp-filter">
          <div className="on-reiter r-whatsapp-reiter" role="group" aria-label="Filter">
            {LISTEN_FILTER.map((f) => {
              const t = FILTER_TEXT[f.wert] ?? { text: f.text, titel: f.titel };
              // Beim Suchen kann „Hat geschrieben“ nichts ändern — dann ruht er, statt ins Leere zu klicken.
              const still = sucht && f.wert === "antwort";
              const an = wirksam === f.wert;
              return (
                <button key={f.wert} type="button" className={an ? "an" : ""} aria-pressed={an} disabled={still}
                  title={still ? "Beim Suchen zählen alle Gespräche – ohne Suchtext gilt wieder „Hat geschrieben“" : t.titel} onClick={() => setFilter(f.wert)}>
                  {t.text}
                </button>
              );
            })}
          </div>
          {fehler && liste ? (
            /* Steht hier oben und nicht in der rollenden Liste: So sieht man ihn auch, wenn man weit heruntergerollt ist. */
            <div className="r-whatsapp-liste-hakt" role="status">
              <i className="on-punkt-farbe warn" aria-hidden="true" />
              <span>{alteListe ?? "Die Liste ist gerade nicht aktuell – wir versuchen es von selbst weiter."}</span>
              <button type="button" className="on-text-knopf" onClick={onNochmal} disabled={nochmalLaeuft}>{nochmalLaeuft ? "Lädt …" : "Nochmal"}</button>
            </div>
          ) : (
            <p className="r-whatsapp-filter-satz" aria-live="polite">
              {sucht && wirksam !== filter ? "Die Suche läuft über alle deine Gespräche, auch die ohne Antwort." : FILTER_TEXT[wirksam]?.satz}
            </p>
          )}
        </div>
      </div>

      <div className="r-whatsapp-zeilen" ref={zeilenRef} onKeyDown={zeilenTasten}>
        {!liste ? (fehler ? (
          <div className="r-whatsapp-liste-fehler" role="alert">
            <span className="r-whatsapp-leer-zeichen fehler" aria-hidden="true"><ZWarnung g={20} /></span>
            <b>Die Gespräche laden gerade nicht.</b>
            <p>{fehler} Wir versuchen es alle 8 Sekunden von selbst.</p>
            <button type="button" className="on-leise-knopf" onClick={onNochmal} disabled={nochmalLaeuft}>{nochmalLaeuft ? "Lädt …" : "Nochmal"}</button>
          </div>
        ) : (
          <div className="r-whatsapp-geruest" aria-label="Gespräche werden geladen" role="status">
            {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="r-whatsapp-geruest-zeile"><span className="on-skelett" /><span><i className="on-skelett" /><i className="on-skelett" /></span></div>)}
          </div>
        )) : liste.length === 0 ? (
          <div className="r-whatsapp-leer">
            <span className="r-whatsapp-leer-zeichen" aria-hidden="true">
              {leer.zeichen === "suche" ? <ZSuche g={20} /> : leer.zeichen === "fertig" ? <ZHaken doppelt={false} /> : <ZFunke g={20} />}
            </span>
            <b>{leer.titel}</b>
            <p>{leer.text}</p>
            {wirksam !== "alle" && (
              <button type="button" className="on-leise-knopf klein" onClick={alleZeigen}>
                {sucht ? "In allen Gesprächen suchen" : "Alle Gespräche zeigen"}
              </button>
            )}
          </div>
        ) : (
          <div className="r-whatsapp-zeilen-liste">
            {liste.map((g, i) => {
              const v = listenVorschau(g);
              const raus = g.letzte.richtung === "raus";
              const haken = raus ? hakenStufe(g.letzte) : null;
              const fremd = liestMit(g.bearbeiter, ich, jetzt) ? (g.bearbeiter?.name?.split(/\s+/)[0] || "Jemand") : null;
              const name = g.name ?? nummerLesbar(g.nummer);
              const an = g.nummer === gewaehlt;
              const maraTitel = g.maraAn ? "Mara antwortet hier" : g.maraAusGrund === "schalter" ? "Mara ist hier aus – ein Mensch antwortet" : "Mara pausiert – ein Mensch schreibt";
              return (
                <button key={g.nummer} type="button" data-zeile data-nummer={g.nummer} className={`r-whatsapp-zeile${an ? " an" : ""}${g.ungelesen ? " ungelesen" : ""}`}
                  style={{ ["--i" as any]: Math.min(i, 14) }} onClick={() => onWaehlen(g.nummer)} aria-current={an ? "true" : undefined}>
                  <Avatar name={g.name} schluessel={g.nummer} offen={!!g.fensterBis}
                    offenTitel={g.fensterBis ? `Fenster offen bis ${listenZeit(g.fensterBis)} – du darfst frei schreiben` : undefined} />
                  <span className="r-whatsapp-zeile-text">
                    <span className="r-whatsapp-zeile-kopf">
                      <b className="r-whatsapp-zeile-name">{name}</b>
                      <StufeChip stufe={g.stufe} />
                      <time className="r-whatsapp-zeile-zeit" dateTime={g.letzte.am}>{listenZeit(g.letzte.am)}</time>
                    </span>
                    <span className="r-whatsapp-zeile-unten">
                      <span className={`r-whatsapp-vorschau${g.letzte.auto ? " auto" : ""}`}>
                        {fremd && (
                          <span className="r-whatsapp-liest" title={`${fremd} hat das Gespräch gerade offen – nicht doppelt antworten`}>
                            <ZAuge g={14} /><span className="on-nur-leser">{fremd} hat das Gespräch gerade offen. </span>
                          </span>
                        )}
                        {haken === "fehler" ? <ZWarnung g={14} className="r-whatsapp-vz fehler" />
                          : haken ? <ZHaken doppelt={haken !== "gesendet"} className={`r-whatsapp-vz-haken${haken === "gelesen" ? " gelesen" : ""}`} /> : null}
                        {v.wer && <em>{v.wer}{v.wer === "Automatische Antwort" ? " · " : ": "}</em>}
                        {v.vorlage && <ZVorlage g={14} className="r-whatsapp-vz" />}
                        <MedienZeichen art={v.medien} />
                        <span className="r-whatsapp-vorschau-text">{v.text}</span>
                      </span>
                      <span className="r-whatsapp-zeile-zeichen">
                        <span className={`r-whatsapp-wer ${g.maraAn ? "mara" : "mensch"}`} title={maraTitel}>
                          {g.maraAn ? <ZFunke g={14} /> : <ZPerson g={14} />}<span className="on-nur-leser">{maraTitel}</span>
                        </span>
                        {g.ungelesen > 0 && <span className="r-whatsapp-zahl"><span aria-hidden="true">{g.ungelesen}</span><span className="on-nur-leser">{g.ungelesen} ungelesen</span></span>}
                      </span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
        {liste && liste.length > 0 && mehr && (
          <div className="r-whatsapp-mehr">
            <button type="button" className="on-leise-knopf klein" onClick={onMehr} disabled={mehrLaedt} aria-busy={mehrLaedt}>
              {mehrLaedt ? "Lädt ältere …" : mehrFehler ? "Nochmal versuchen" : "Ältere Gespräche laden"}
            </button>
            {mehrFehler && <p className="on-fehlertext" role="alert">Ältere Gespräche ließen sich nicht laden. {mehrFehler}</p>}
          </div>
        )}
        {liste && liste.length > 0 && gekappt && <p className="r-whatsapp-ende">Ältere Gespräche findest du über die Suche.</p>}
        {liste && liste.length > 0 && !mehr && !gekappt && filter === STANDARD_FILTER && !sucht && (
          <p className="r-whatsapp-ende">Das sind alle Gespräche, in denen der Kunde geschrieben hat. Nur angeschrieben, ohne Antwort: Filter „Alle“.</p>
        )}
        {liste && <Legende />}
      </div>
    </aside>
  );
}
