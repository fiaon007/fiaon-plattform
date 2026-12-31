// ═══════════════════════════════════════════════════════════════════════════
// E-670 (30.12.2026): EINE ZEILE DER ANRUFLISTE — rechts im Arbeitsplatz der Startansicht (Back Office)
//
// Vier Schritte untereinander, immer alle sichtbar, nichts zum Aufklappen: Lesen → Anrufen → noch einmal senden → Ergebnis eintragen.
// Gebaut für jemanden, der mit Technik wenig zu tun hat: je Schritt ein Knopf, und nach jedem Klick ein Satz, was passiert ist.
// Rechte und Schreibwege: server/lib/fiaon-anrufliste.ts · Sätze: shared/fiaon-anrufliste.ts
// E-688 (31.12.2026): „Nicht erreicht“ schickt mit demselben Klick E-Mail und WhatsApp (Glückwunsch, Rechnung). Die Gruppe steht jetzt NACH dem Ergebnis.
// E-680 (31.12.2026): Beim Glückwunsch-Anruf (Sorte „annahme“) kommen Frist, Stand im Portal, der Leitfaden zum Vorlesen und die WhatsApp-Gruppe dazu.
// ═══════════════════════════════════════════════════════════════════════════
import { useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { api } from "./shared";
import { RUECKRUF_ZEITEN, rueckrufTage } from "@shared/fiaon-lead-takt";
import type { AnnahmeKarte, VerpasstAngebot } from "@shared/fiaon-annahme-anruf";
import { ANRUF_TEXT, anrufTag, anrufWahlen, type AnrufErgebnis, type AnrufKarte } from "@shared/fiaon-anrufliste";

function Schritt({ nr, titel, ziel, children }: { nr: number; titel: string; ziel: string; children: ReactNode }) {
  return (
    <section className="ar-schritt" data-fiaon={ziel}>
      <span className="ar-nr" aria-hidden="true">{nr}</span>
      <div className="ar-inhalt"><h3>{titel}</h3>{children}</div>
    </section>
  );
}

/** Der Stand im Portal: vor dem Anruf ein Blick, was schon da ist und was fehlt. */
function AnnahmeStand({ a }: { a: AnnahmeKarte }) {
  return (
    <>
      <ul className="ar-stand">{a.stand.map((x, i) => <li key={i} data-ton={x.ton}><i aria-hidden="true">{x.ton === "gut" ? "✓" : "!"}</i><span>{x.text}</span></li>)}</ul>
      <Link href={a.akte} className="on-leise-knopf ar-akte">Akte öffnen</Link>
    </>
  );
}
/** Der Leitfaden: sechs kurze Teile in der Reihenfolge des Gesprächs, danach drei Fragen, die fast jeder stellt. */
function AnnahmeLeitfaden({ a }: { a: AnnahmeKarte }) {
  return (
    <div className="ar-leitfaden">
      <ol>
        {a.leitfaden.map((t, i) => (
          <li key={i}>
            <h4>{t.titel}</h4>
            {t.sagen.map((x, n) => <p key={n} className="ar-satz">„{x}“</p>)}
            {t.tun && <p className="ar-tun">{t.tun}</p>}
          </li>
        ))}
      </ol>
      <h4 className="ar-fragen-titel">Wenn der Kunde fragt</h4>
      {a.fragen.map((f, i) => <div key={i} className="ar-kundenfrage"><b>{f.frage}</b><p>„{f.antwort}“</p></div>)}
    </div>
  );
}
function Kopieren({ text, wort }: { text: string; wort: string }) {
  const [da, setDa] = useState<"ja" | "nein" | null>(null);
  const kopieren = async () => {
    try { await navigator.clipboard.writeText(text); setDa("ja"); } catch { setDa("nein"); }
    window.setTimeout(() => setDa(null), 2500);
  };
  return <button type="button" className="on-leise-knopf" onClick={() => void kopieren()} aria-live="polite">{da === "ja" ? "Kopiert" : da === "nein" ? "Bitte von Hand markieren" : wort}</button>;
}
/** Kontakt fürs Handy: eine kleine Datei, die das Telefon als „Neuer Kontakt“ öffnet. */
function kontaktLaden(name: string, telefon: string): void {
  const sauber = (x: string) => x.replace(/[\\;,]/g, " ").replace(/\s+/g, " ").trim();
  const v = ["BEGIN:VCARD", "VERSION:3.0", `N:${sauber(name)};;;;`, `FN:${sauber(name)} (FIAON Global)`, `TEL;TYPE=CELL:${telefon.replace(/[^\d+]/g, "")}`, "END:VCARD"].join("\r\n");
  const url = URL.createObjectURL(new Blob([v], { type: "text/vcard;charset=utf-8" }));
  const l = document.createElement("a"); l.href = url; l.download = `${sauber(name).replace(/\s+/g, "_") || "Kunde"}.vcf`; document.body.appendChild(l); l.click(); l.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
/** Die WhatsApp-Gruppe: Kontakt, Name, Mitglieder, erste Nachricht — alles zum Kopieren, dann ein Klick „Gruppe steht“. */
function AnnahmeGruppe({ k, a, nurLesen, gespeichert }: { k: AnrufKarte; a: AnnahmeKarte; nurLesen: boolean; gespeichert: (text: string) => Promise<void> }) {
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const melden = async (keine: boolean) => {
    if (laeuft) return;
    setLaeuft(true); setFehler(null);
    try {
      const r = await api(`/agent/global/anrufliste/${k.todoId}/gruppe`, { method: "POST", body: JSON.stringify({ keine }) });
      if (r.ok) await gespeichert(String(r.json?.meldung || "Gespeichert.")); else setFehler(String(r.json?.error || "Das ließ sich nicht speichern."));
    } catch { setFehler("Keine Verbindung zum Server. Bitte noch einmal."); }
    setLaeuft(false);
  };
  if (a.gruppe.erledigt) return <p className="ow-gut" role="status">{a.gruppe.erledigt}</p>;
  if (!a.erreicht) return <p className="ar-klein">Erst telefonieren und oben „Erreicht“ eintragen. Dann steht hier alles für die Gruppe bereit, mit Namen und Begrüßung zum Kopieren.</p>;
  return (
    <>
      <p className="ar-klein">Jetzt auf deinem Handy in WhatsApp. Das dauert zwei Minuten.</p>
      <ol className="ar-gruppe">
        <li><b>Kontakt speichern</b><p>{k.name}{k.telefon ? `, ${k.telefon}` : ""}</p>{k.telefon && <button type="button" className="on-leise-knopf" onClick={() => kontaktLaden(k.name, k.telefon!)}>Kontakt aufs Handy laden</button>}</li>
        <li><b>Neue Gruppe öffnen und alle hinzufügen</b><p>{a.gruppe.mitglieder.join(", ")}</p></li>
        <li><b>Gruppenname einfügen</b><p className="ar-kopie">{a.gruppe.name}</p><Kopieren text={a.gruppe.name} wort="Namen kopieren" /></li>
        <li><b>Diese Begrüßung in die Gruppe schicken</b><p className="ar-kopie">{a.gruppe.text}</p><Kopieren text={a.gruppe.text} wort="Begrüßung kopieren" /></li>
      </ol>
      <div className="ow-form-reihe">
        <button type="button" className="on-knopf" disabled={nurLesen || laeuft} onClick={() => void melden(false)}>{laeuft ? "Speichert …" : "Die Gruppe steht"}</button>
        <button type="button" className="on-leise-knopf" disabled={nurLesen || laeuft} onClick={() => void melden(true)}>Kunde möchte keine Gruppe</button>
      </div>
      {fehler && <p className="oh-fehler" role="alert">{fehler}</p>}
    </>
  );
}

/** E-688: Was bei „Nicht erreicht“ hinausgeht — kurz gesagt, darunter der Text der WhatsApp zum Mitlesen. */
function VerpasstVorschau({ v }: { v: VerpasstAngebot }) {
  const mail = v.mail && !v.mail.heute, wa = v.wa && !v.wa.heute;
  if (!mail && !wa) return <p className="ar-klein">Heute ging schon eine Nachricht hinaus{v.mail?.heute ? `: E-Mail um ${v.mail.heute}` : ""}{v.wa?.heute ? `${v.mail?.heute ? ", " : ": "}WhatsApp um ${v.wa.heute}` : ""}. Morgen geht wieder eine.</p>;
  return (
    <div className="ar-frage">
      <p><b>{mail && wa ? "Der Kunde bekommt gleich eine E-Mail und eine WhatsApp" : mail ? "Der Kunde bekommt gleich eine E-Mail" : "Der Kunde bekommt gleich eine WhatsApp"}</b> mit deinem Glückwunsch und dem Link zur Rechnung.{mail ? ` Die E-Mail geht an ${v.mail!.an}, die Rechnung hängt daran.` : ""}</p>
      {wa && v.wa!.weg === "selbst" && <p>WhatsApp öffnet sich mit dem fertigen Text. Drück dort nur noch auf Senden.</p>}
      <p className="ar-kopie">{wa ? v.waText : v.mailText.join("\n\n")}</p>
    </div>
  );
}

export function AnrufAkte({ k, heute, nurLesen, fertig, gesendet }: {
  k: AnrufKarte; heute: string; nurLesen: boolean;
  /** Ergebnis gespeichert — die Liste lädt neu und springt zur nächsten Zeile. */
  fertig: (text: string) => Promise<void>;
  /** Mail gesendet oder Gruppe erstellt — die Zeile bleibt offen, das Gespräch läuft ja noch. */
  gesendet: (text: string) => Promise<void>;
}) {
  const wahlen = useMemo(() => anrufWahlen(k.sorte, k.helfer), [k.sorte, k.helfer]);
  const tage = useMemo(() => rueckrufTage(heute, 15).filter((t) => !t.endsWith("-01-01")), [heute]);
  const [wahl, setWahl] = useState<AnrufErgebnis | null>(null);
  const [tag, setTag] = useState("");
  const [zeit, setZeit] = useState("");
  const [notiz, setNotiz] = useState("");
  const [laeuft, setLaeuft] = useState<"mail" | "speichern" | "nachricht" | null>(null);
  const [fragt, setFragt] = useState(false);
  const [mailText, setMailText] = useState<{ gut: boolean; text: string } | null>(null);
  const [fehler, setFehler] = useState<{ text: string; feld: string | null } | null>(null);
  const form = useRef<HTMLDivElement>(null);
  const jetzt = wahlen.find((w) => w.key === wahl) ?? null;
  const a = k.annahme ?? null;

  const anrufen = () => { if (k.telefon) window.dispatchEvent(new CustomEvent("fiaon-anrufen", { detail: { nummer: k.telefon, personId: k.personId, firmaId: k.firmaId, angebotId: k.angebotId, name: k.name } })); };
  const senden = async () => {
    if (laeuft) return;
    setLaeuft("mail"); setMailText(null);
    try {
      const r = await api(`/agent/global/anrufliste/${k.todoId}/mail`, { method: "POST", body: "{}" });
      const text = String(r.json?.meldung || r.json?.error || "Das hat nicht geklappt. Bitte noch einmal.");
      setMailText({ gut: r.ok, text }); setFragt(false);
      if (r.ok) await gesendet(text);
    } catch { setMailText({ gut: false, text: "Keine Verbindung zum Server. Bitte noch einmal." }); }
    setLaeuft(null);
  };
  // E-688: Bei „Nicht erreicht“ geht mit demselben Klick die Nachricht hinaus — was heute schon hinausging, nicht noch einmal.
  const v = wahl === "nicht_erreicht" ? a?.verpasst ?? null : null;
  const mailOffen = !!v?.mail && !v.mail.heute, waOffen = !!v?.wa && !v.wa.heute;
  const speichern = async (mitNachricht = false, waSelbst = waOffen && v!.wa!.weg === "selbst") => {
    if (laeuft || !jetzt) return;
    // Das WhatsApp-Fenster muss im Klick selbst aufgehen — nach dem Warten auf den Server hielte der Browser es für Werbung und sperrte es.
    if (mitNachricht && waSelbst) window.open(v!.wa!.link, "_blank", "noopener");
    setLaeuft(mitNachricht ? "nachricht" : "speichern"); setFehler(null);
    try {
      const r = await api(`/agent/global/anrufliste/${k.todoId}/kontakt`, { method: "POST", body: JSON.stringify({ ergebnis: wahl, notiz, ...(jetzt.tag ? { tag, zeit } : {}), ...(mitNachricht ? { nachricht: true, waSelbst } : mailOffen || waOffen ? { nachricht: false } : {}) }) });
      // Erreicht, aber die Gruppe fehlt noch: bei diesem Kunden bleiben (der nächste Schritt steht gleich darunter), nicht zur nächsten Zeile springen.
      if (r.ok) { setLaeuft(null); setWahl(null); setNotiz(""); await (a && (wahl === "zusage" || wahl === "frage") && !a.gruppe.erledigt ? gesendet : fertig)(String(r.json?.meldung || "Gespeichert.")); return; }
      setFehler({ text: String(r.json?.error || "Das ließ sich nicht speichern."), feld: typeof r.json?.feld === "string" ? r.json.feld : null });
    } catch { setFehler({ text: "Keine Verbindung zum Server. Bitte noch einmal.", feld: null }); }
    setLaeuft(null);
  };

  return (
    <div className="ar">
      <Schritt nr={1} titel={a ? ANRUF_TEXT.schritt.leitfaden : ANRUF_TEXT.schritt.lesen} ziel="ar-lesen">
        {a && !a.versucht && <p className="ar-frist">Anrufen: <b>{a.fristText}</b></p>}
        {k.achtung && <p className="ar-achtung">{k.achtung}</p>}
        {a?.antwort && <p className="ar-achtung" role="status">{a.antwort}</p>}
        {a ? <AnnahmeStand a={a} /> : <ul className="ar-wissen">{k.wissen.map((x, i) => <li key={i}>{x}</li>)}</ul>}
        {k.verlauf.length > 0 && <div className="ar-verlauf"><b>Schon eingetragen</b>{k.verlauf.map((x, i) => <p key={i}>{x}</p>)}</div>}
      </Schritt>

      <Schritt nr={2} titel={ANRUF_TEXT.schritt.anrufen} ziel="ar-anrufen">
        {k.telefon
          ? <button type="button" className="on-knopf ar-gross" onClick={anrufen} disabled={nurLesen}>{k.name} anrufen<small>{k.telefon}</small></button>
          : <p className="ar-achtung">Hier fehlt die Telefonnummer. Schreib kurz {k.helfer || "Justin"}.</p>}
        {a ? <AnnahmeLeitfaden a={a} /> : k.sagen.length > 0 && <div className="ar-sagen"><b>Das sagst du</b>{k.sagen.map((x, i) => <p key={i}>{x}</p>)}</div>}
      </Schritt>

      {k.mail && (
        <Schritt nr={3} titel={ANRUF_TEXT.schritt.mail} ziel="ar-mail">
          <p className="ar-klein">{ANRUF_TEXT.mailHinweis[k.sorte]}</p>
          {fragt ? (
            <div className="ar-frage" role="group" aria-label="Wirklich senden?">
              <p>Jetzt an <b>{k.mail.an}</b> senden?</p>
              <div className="ow-form-reihe">
                <button type="button" className="on-knopf" disabled={!!laeuft} onClick={() => void senden()}>{laeuft === "mail" ? "Wird gesendet …" : "Ja, jetzt senden"}</button>
                <button type="button" className="on-leise-knopf" disabled={!!laeuft} onClick={() => setFragt(false)}>Abbrechen</button>
              </div>
            </div>
          ) : <button type="button" className="on-leise-knopf ar-gross" disabled={nurLesen || !!laeuft} onClick={() => { setFragt(true); setMailText(null); }}>{ANRUF_TEXT.mailKnopf[k.sorte]}<small>an {k.mail.an}</small></button>}
          {mailText && <p className={mailText.gut ? "ow-gut" : "oh-fehler"} role="status">{mailText.text}</p>}
          {!mailText && k.mail.zuletzt && <p className="ar-klein">Zuletzt gesendet: {k.mail.zuletzt}.</p>}
        </Schritt>
      )}

      <Schritt nr={k.mail ? 4 : 3} titel={ANRUF_TEXT.schritt.eintragen} ziel="ar-eintragen">
        <div className="ar-form" ref={form}>
          <p className="ar-klein">Was kam beim Anruf heraus? Drück auf das, was passt.</p>
          <div className="on-wahl" role="group" aria-label="Ergebnis">
            {wahlen.map((w) => <button key={w.key} type="button" aria-pressed={wahl === w.key} disabled={nurLesen} onClick={() => { setWahl(w.key); setFehler(null); setTag(""); setZeit(""); }}>{w.text}</button>)}
          </div>
          {jetzt && (
            <>
              <p className="ow-form-hinweis">{jetzt.hinweis}</p>
              {jetzt.tag && (
                <div className="ow-form-reihe">
                  <label className="on-feld" style={{ flex: 1 }}>
                    <span>{jetzt.tag}</span>
                    <select className="on-eingabe" value={tag} onChange={(e) => { setTag(e.target.value); setFehler(null); }} aria-invalid={fehler?.feld === "tag"}>
                      <option value="">Tag wählen …</option>
                      {tage.map((t) => <option key={t} value={t}>{t === heute ? `heute, ${anrufTag(t)}` : anrufTag(t)}</option>)}
                    </select>
                  </label>
                  {wahl === "rueckruf" && (
                    <label className="on-feld" style={{ flex: 1 }}>
                      <span>Uhrzeit (freiwillig)</span>
                      <select className="on-eingabe" value={zeit} onChange={(e) => setZeit(e.target.value)}>
                        <option value="">ohne Uhrzeit</option>
                        {RUECKRUF_ZEITEN.map((t) => <option key={t} value={t}>{t} Uhr</option>)}
                      </select>
                    </label>
                  )}
                </div>
              )}
              <label className="on-feld">
                <span>{jetzt.notizPflicht ? "Notiz: Was möchte der Kunde wissen?" : "Notiz (freiwillig)"}</span>
                <textarea className="on-eingabe" value={notiz} maxLength={1000} onChange={(e) => { setNotiz(e.target.value); setFehler(null); }} aria-invalid={fehler?.feld === "notiz"} placeholder="Ein, zwei Sätze reichen." />
              </label>
              {v && <VerpasstVorschau v={v} />}
              {fehler && <p className="oh-fehler" role="alert">{fehler.text}</p>}
              {mailOffen || waOffen ? (
                <div className="ow-form-reihe">
                  <button type="button" className="on-knopf ar-speichern" disabled={!!laeuft} onClick={() => void speichern(true)}>{laeuft === "nachricht" ? "Wird gesendet …" : mailOffen && waOffen ? "Speichern, E-Mail und WhatsApp senden" : mailOffen ? "Speichern und E-Mail senden" : "Speichern und WhatsApp senden"}</button>
                  <button type="button" className="on-leise-knopf" disabled={!!laeuft} onClick={() => void speichern()}>{laeuft === "speichern" ? "Speichert …" : "Ohne Nachricht speichern"}</button>
                  {waOffen && v!.wa!.weg === "auto" && <button type="button" className="on-leise-knopf" disabled={!!laeuft} onClick={() => void speichern(true, true)}>WhatsApp selbst öffnen</button>}
                </div>
              ) : <button type="button" className="on-knopf ar-speichern" disabled={!!laeuft} onClick={() => void speichern()}>{laeuft === "speichern" ? "Speichert …" : "Speichern"}</button>}
            </>
          )}
        </div>
      </Schritt>

      {a && <Schritt nr={k.mail ? 5 : 4} titel={ANRUF_TEXT.schritt.gruppe} ziel="ar-gruppe"><AnnahmeGruppe k={k} a={a} nurLesen={nurLesen} gespeichert={gesendet} /></Schritt>}
    </div>
  );
}
