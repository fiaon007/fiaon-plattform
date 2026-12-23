// ═══════════════════════════════════════════════════════════════════════════
// DER PARTNERBEREICH FÜR VORSORGE-PARTNER — „IHR TERMINBUCH“ (E-617, 21.12.2026)
//
// Justin (21.12.2026): „für ihn muss jeder, der sich dort einen Termin bucht, perfekt angezeigt werden“. Gerendert von
// client/src/pages/koop-partner.tsx (derselbe signierte Link /partner/<token>), sobald der Server `vorsorge` mitschickt.
//   Termine       der nächste Termin groß als Terminkarte, darunter Tag für Tag; Ergebnis mit einem Klick
//   Kalender      die Woche im Blick, dazu das Abo für iPhone, Mac, Outlook und Google
//   Meine Zeiten  Fenster je Wochentag, Dauer, Luft dazwischen, Urlaub, Menge je Woche — mit Zählung der freien Zeiten
//   Mein Profil   Foto, Satz, Kontakt, Themen, Pflichtangaben — was Kunden auf der Terminseite sehen
//   Empfehlungen  wie bisher (E-419/E-420), dazu Rechnungen, falls berechnet wird
// Neue Buchungen kommen von selbst (Abfrage jede Minute). Ein Termin öffnet sich als Blatt mit allem, was man tun kann.
// Der Partner sieht nur, was der Kunde freigegeben hat; an FIAON geht zurück, OB das Gespräch stattfand, nie worüber.
// Demo (/partner/demo): dieselbe Seite mit erfundenen Daten, ohne Server, ohne Speichern.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { FiaonWortmarke } from "@/components/marke/FiaonWortmarke";
import { Terminkarte } from "@/components/gespraech/Terminkarte";
import { Zeitwahl, Pfeil, type ZeitSlot } from "@/components/gespraech/Zeitwahl";
import { KOOP_ZEITEN_DAUER, KOOP_ZEITEN_PUFFER, koopBeginnzeiten, koopTagPlus, koopTerminTagMoeglich, koopWochentag, koopWocheMontag, koopZeitenAus, type KoopFenster, type KoopPause, type KoopZeiten } from "@shared/fiaon-koop-lieferung";
import { GESPRAECH_ERGEBNISSE, gespraechErgebnisText, gespraechStand, gespraechTag, gespraechTagLang, gespraechTelefonLink, gespraechTerminLang, gespraechUhr, type GespraechProfil, type GespraechStand } from "@shared/fiaon-partner-gespraech";
import "@/styles/partner-raum.css";

export interface Gespraech {
  id: number; name: string; telefon: string | null; email: string | null; themen: string[]; nachricht: string | null; termin: string; dauerMin: number; art: string; artText: string;
  abgesagt: boolean; abgesagtVon: string | null; ergebnis: string | null; neu: boolean; gebuchtAm: string; verschobenVon: string | null; keinKontakt: boolean; ics: string;
  einwilligung: { am: string | null; selbst: boolean; wortlaut: string | null };
}
export interface VorsorgeSicht {
  neu: true; profil: GespraechProfil;
  profilEingabe: { rolle: string; vorstellung: string; telefon: string; email: string; meldungAn: string; video: string; angaben: string; finanzierungOk: boolean; themenAus: string[] };
  themenAlle: { key: string; titel: string; frage: string; erlaubnis: boolean }[];
  seiteVorschau: string; kalenderAbo: { webcal: string; adresse: string; google: string }; frei: ZeitSlot[]; gespraeche: Gespraech[];
}
/** Nur wenn FIAON je Termin berechnet: Reklamation nach Ziffer 7 des Vertrags. */
export interface Reklamation { gruende: { key: string; text: string }[]; je: Record<number, { bis: string | null; stand: string | null }> }
type Senden = (was: string, pfad: string, body: unknown) => Promise<any>;
type Raum = "termine" | "kalender" | "zeiten" | "profil" | "empfehlungen";
const RAEUME: { key: Raum; text: string }[] = [
  { key: "termine", text: "Termine" }, { key: "kalender", text: "Kalender" }, { key: "zeiten", text: "Meine Zeiten" }, { key: "profil", text: "Mein Profil" }, { key: "empfehlungen", text: "Empfehlungen" },
];
const heuteTag = () => gespraechTag(new Date());
function tagWort(tag: string): string { const h = heuteTag(); return tag === h ? "Heute" : tag === koopTagPlus(h, 1) ? "Morgen" : gespraechTagLang(`${tag}T12:00:00Z`); }
const begonnen = (g: Gespraech) => new Date(g.termin).getTime() <= Date.now() + 15 * 60_000;
const stand = (g: Gespraech): GespraechStand => gespraechStand(g);
const zahlWort = (n: number) => (["kein", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"][n] ?? String(n));
function inWorten(iso: string): string {
  const min = Math.round((new Date(iso).getTime() - Date.now()) / 60_000);
  if (min <= 0) return "läuft gerade";
  if (min < 60) return `in ${min} Minuten`;
  if (gespraechTag(iso) === heuteTag()) return `in ${Math.floor(min / 60)} Std. ${min % 60 ? `${min % 60} Min.` : ""}`.trim();
  const t = tagWort(gespraechTag(iso));
  return t === "Morgen" ? "morgen" : t;
}

export default function PartnerRaum({ v, gruss, ref_, zeiten, wunschWoche, sperre, meldung, laeuft, senden, demo, demoBand, empfehlungen, laden, reklamation = null }: {
  v: VorsorgeSicht; gruss: string; ref_: string; zeiten: KoopZeiten | null; wunschWoche: number; sperre: string | null; meldung: string | null; laeuft: string | null;
  senden: Senden; demo: boolean; demoBand?: ReactNode; empfehlungen: ReactNode; laden: () => Promise<void>; reklamation?: Reklamation | null;
}) {
  const [raum, setRaum] = useState<Raum>(() => {
    const h = typeof window !== "undefined" ? window.location.hash.slice(1) : "";
    return RAEUME.some((r) => r.key === h) ? (h as Raum) : "termine";
  });
  const [offenId, setOffenId] = useState<number | null>(null);
  const [, tick] = useState(0);
  const kennt = useRef<Set<number> | null>(null);
  const [neue, setNeue] = useState<number[]>([]);
  const [ruf, setRuf] = useState<Gespraech | null>(null);
  const g = v.gespraeche;
  const kommend = useMemo(() => g.filter((x) => stand(x) === "kommt").sort((a, b) => a.termin.localeCompare(b.termin)), [g]);
  const ohneErgebnis = useMemo(() => g.filter((x) => stand(x) === "offen").sort((a, b) => b.termin.localeCompare(a.termin)), [g]);
  const frueher = useMemo(() => g.filter((x) => ["erledigt", "abgesagt"].includes(stand(x))).sort((a, b) => b.termin.localeCompare(a.termin)), [g]);
  const heute = kommend.filter((x) => gespraechTag(x.termin) === heuteTag());
  const naechster = kommend[0] ?? null;
  const offen = g.find((x) => x.id === offenId) ?? null;

  // Die Uhr läuft mit („in 12 Minuten“), und neue Buchungen kommen ohne Neuladen.
  useEffect(() => {
    const uhr = window.setInterval(() => tick((n) => n + 1), 30_000);
    const holen = demo ? 0 : window.setInterval(() => { if (!document.hidden) void laden(); }, 60_000);
    const zurueck = () => { if (!demo && !document.hidden) void laden(); };
    document.addEventListener("visibilitychange", zurueck);
    return () => { window.clearInterval(uhr); if (holen) window.clearInterval(holen); document.removeEventListener("visibilitychange", zurueck); };
  }, [demo, laden]);
  // „Neu“ bleibt sichtbar, solange die Seite offen ist; gemeldet wird nur, was während des Besuchs dazukommt.
  useEffect(() => {
    const vomServer = g.filter((x) => x.neu).map((x) => x.id);
    if (kennt.current) { const frisch = g.find((x) => !kennt.current!.has(x.id) && !x.abgesagt); if (frisch) setRuf(frisch); }
    kennt.current = new Set(g.map((x) => x.id));
    if (vomServer.length) setNeue((a) => Array.from(new Set([...a, ...vomServer])));
    if (vomServer.length && !demo) { const t = window.setTimeout(() => void fetch(`/api/fiaon/koop/partner/${encodeURIComponent(tokenAusOrt())}/gesehen`, { method: "POST" }).catch(() => null), 4000); return () => window.clearTimeout(t); }
  }, [g, demo]);
  useEffect(() => { if (!ruf) return; const t = window.setTimeout(() => setRuf(null), 9000); return () => window.clearTimeout(t); }, [ruf]);
  useEffect(() => { document.title = `${neue.length ? `(${neue.length}) ` : ""}Ihr Terminbuch · FIAON`; }, [neue.length]);

  const wechseln = (r: Raum) => { setRaum(r); try { window.history.replaceState(null, "", `#${r}`); } catch { /* eingebettet */ } };
  const lageSatz = heute.length ? `Heute ${heute.length === 1 ? "steht ein Gespräch an" : `stehen ${zahlWort(heute.length)} Gespräche an`}.`
    : naechster ? `Heute ist nichts eingetragen. Ihr nächstes Gespräch ist ${tagWort(gespraechTag(naechster.termin)).replace(/^Morgen$/, "morgen").replace(/^([A-Z]\w+), /, "am $1, ")}.`
      : zeiten ? "Noch ist nichts gebucht. Ihre Zeiten stehen, jede Buchung erscheint hier von selbst." : "Geben Sie einmal Ihre Zeiten frei, dann können Kunden bei Ihnen buchen.";
  const stunde = Number(gespraechUhr(new Date()).slice(0, 2));
  return (
    <main className="pr" data-fiaon="partner-raum">
      {demoBand}
      <header className="pr-auftakt">
        <div className="pr-innen">
          <div className="pr-leiste"><FiaonWortmarke dekorativ hoehe={20} />{v.seiteVorschau !== "#" && <a href={v.seiteVorschau} target="_blank" rel="noreferrer">Ihre Terminseite ansehen</a>}</div>
          <div className={`pr-buehne${naechster ? "" : " leer"}`}>
            <div className="pr-worte">
              <h1>{stunde < 11 ? "Guten Morgen" : stunde < 18 ? "Guten Tag" : "Guten Abend"}, {gruss}.</h1>
              <p>{lageSatz}</p>
              {sperre && zeiten && <p className="pr-sperre">{sperre}</p>}
              <dl className="pr-zahlen">
                <div><dt>stehen an</dt><dd>{kommend.length}</dd></div>
                <div><dt>geführt</dt><dd>{g.filter((x) => x.ergebnis === "gefuehrt" || x.ergebnis === "folgetermin").length}</dd></div>
                <div><dt>freie Zeiten</dt><dd>{v.frei.length}</dd></div>
              </dl>
            </div>
            {naechster && (
              <div className="pr-naechster">
                <button type="button" className="pr-karte-knopf" onClick={() => setOffenId(naechster.id)} aria-label={`${naechster.name}, ${gespraechTerminLang(naechster.termin)}: Termin öffnen`}>
                  <Terminkarte gross neigt dauerMin={naechster.dauerMin} kopf={`Als Nächstes, ${inWorten(naechster.termin)}`} name={naechster.name} iso={naechster.termin} themen={naechster.themen} wie={naechster.artText} fuss={`${naechster.dauerMin} Minuten`} />
                </button>
                <div className="pr-tun">
                  {naechster.telefon && <a className="pr-knopf" href={gespraechTelefonLink(naechster.telefon)}>{naechster.telefon} anrufen</a>}
                  <button type="button" className="pr-knopf still" onClick={() => setOffenId(naechster.id)}>Alles ansehen</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <nav className="pr-raeume" aria-label="Bereiche"><div className="pr-innen">
        {RAEUME.map((r) => <button key={r.key} type="button" aria-current={raum === r.key ? "page" : undefined} onClick={() => wechseln(r.key)}>{r.text}{r.key === "termine" && ohneErgebnis.length > 0 ? <i title="Ergebnis fehlt">{ohneErgebnis.length}</i> : null}</button>)}
      </div></nav>

      <div className="pr-innen pr-inhalt">
        {meldung && <p className="pr-meldung" role="status">{meldung}</p>}
        {raum === "termine" && <Termine kommend={kommend} ohneErgebnis={ohneErgebnis} frueher={frueher} neue={neue} oeffnen={setOffenId} senden={senden} laeuft={laeuft} hatZeiten={!!zeiten} zuZeiten={() => wechseln("zeiten")} vorschau={v.seiteVorschau} />}
        {raum === "kalender" && <Kalender g={g} zeiten={zeiten} oeffnen={setOffenId} abo={v.kalenderAbo} />}
        {raum === "zeiten" && <Zeiten zeiten={zeiten} wunschWoche={wunschWoche} senden={senden} laeuft={laeuft} />}
        {raum === "profil" && <Profil v={v} senden={senden} laeuft={laeuft} />}
        {raum === "empfehlungen" && <div className="kpb pr-alt">{empfehlungen}</div>}
      </div>
      <footer className="pr-innen pr-fuss"><p>Vertrag {ref_}. Dieser Link ist Ihr persönlicher Schlüssel, bitte geben Sie ihn nicht weiter. Fragen: support@fiaon.com</p></footer>

      {ruf && <button type="button" className="pr-ruf" onClick={() => { setOffenId(ruf.id); setRuf(null); }}><small>Neuer Termin</small><b>{ruf.name}</b><span>{gespraechTerminLang(ruf.termin)}</span></button>}
      {offen && <Blatt key={offen.id} g={offen} frei={v.frei} zu={() => setOffenId(null)} senden={senden} laeuft={laeuft} reklamation={reklamation} />}
    </main>
  );
}
function tokenAusOrt(): string { return decodeURIComponent(window.location.pathname.split("/partner/")[1]?.split("/")[0] ?? ""); }

// ═══════════════════════════════════════════════════════════════════════════
// TERMINE
// ═══════════════════════════════════════════════════════════════════════════
function Termine({ kommend, ohneErgebnis, frueher, neue, oeffnen, senden, laeuft, hatZeiten, zuZeiten, vorschau }: {
  kommend: Gespraech[]; ohneErgebnis: Gespraech[]; frueher: Gespraech[]; neue: number[]; oeffnen: (id: number) => void; senden: Senden; laeuft: string | null; hatZeiten: boolean; zuZeiten: () => void; vorschau: string;
}) {
  const [alle, setAlle] = useState(false);
  const tage = Array.from(new Set(kommend.map((x) => gespraechTag(x.termin))));
  return (
    <>
      {ohneErgebnis.length > 0 && (
        <section className="pr-ergebnis" aria-label="Ergebnis fehlt noch">
          <h2>Wie war es?</h2>
          <p className="pr-fein">Ein Klick genügt. FIAON erfährt nur, ob das Gespräch stattgefunden hat.</p>
          <ul>{ohneErgebnis.map((x) => (
            <li key={x.id}>
              <button type="button" className="pr-name" onClick={() => oeffnen(x.id)}><b>{x.name}</b><span>{gespraechTerminLang(x.termin)}</span></button>
              <div className="pr-wahl">{GESPRAECH_ERGEBNISSE.map((e) => <button key={e.key} type="button" disabled={laeuft === `e${x.id}`} onClick={() => void senden(`e${x.id}`, `/kontakt/${x.id}/ergebnis`, { ergebnis: e.key })}>{e.text}</button>)}</div>
            </li>
          ))}</ul>
        </section>
      )}
      {kommend.length === 0 ? (
        <section className="pr-leer">
          <h2>{hatZeiten ? "Ihr Terminbuch ist bereit" : "Noch ein Schritt"}</h2>
          <p>{hatZeiten ? "Sobald ein Kunde bucht, steht er hier: Name, Thema, Zeit und Telefonnummer. Sie bekommen dazu sofort eine E-Mail mit Kalendereintrag." : "Geben Sie Ihre Zeiten frei. Danach können Kunden selbst bei Ihnen buchen."}</p>
          <div className="pr-tun">{hatZeiten ? <a className="pr-knopf" href={vorschau} target="_blank" rel="noreferrer">So sehen Kunden Ihre Seite</a> : <button type="button" className="pr-knopf" onClick={zuZeiten}>Zeiten freigeben</button>}</div>
        </section>
      ) : tage.map((t) => (
        <section key={t} className="pr-tag">
          <h2>{tagWort(t)}{["Heute", "Morgen"].includes(tagWort(t)) && <small>{gespraechTagLang(`${t}T12:00:00Z`)}</small>}</h2>
          <ul>{kommend.filter((x) => gespraechTag(x.termin) === t).map((x) => <Zeile key={x.id} x={x} neu={neue.includes(x.id)} oeffnen={oeffnen} />)}</ul>
        </section>
      ))}
      {frueher.length > 0 && (
        <section className="pr-tag pr-frueher">
          <h2>Bisher</h2>
          <ul>{(alle ? frueher : frueher.slice(0, 6)).map((x) => <Zeile key={x.id} x={x} neu={false} oeffnen={oeffnen} alt />)}</ul>
          {frueher.length > 6 && <button type="button" className="pr-leise" onClick={() => setAlle((a) => !a)}>{alle ? "Weniger zeigen" : `Alle ${frueher.length} zeigen`}</button>}
        </section>
      )}
    </>
  );
}
function Zeile({ x, neu, oeffnen, alt = false }: { x: Gespraech; neu: boolean; oeffnen: (id: number) => void; alt?: boolean }) {
  const s = stand(x);
  return (
    <li className={`pr-zeile${s === "abgesagt" ? " weg" : ""}`}>
      <button type="button" className="pr-zeile-knopf" onClick={() => oeffnen(x.id)}>
        <time dateTime={x.termin}>{alt ? <small>{new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit" }).format(new Date(x.termin))}</small> : null}{gespraechUhr(x.termin)}</time>
        <span className="pr-wer"><b>{x.name}{neu && <em>Neu</em>}{x.verschobenVon === "kunde" && s === "kommt" && <em className="still">neue Zeit</em>}</b><span>{x.themen.join(", ")}</span></span>
        <span className="pr-art">{s === "abgesagt" ? (x.abgesagtVon === "partner" ? "von Ihnen abgesagt" : "abgesagt") : s === "erledigt" ? gespraechErgebnisText(x.ergebnis) : x.artText}</span>
        {x.nachricht && !alt && <span className="pr-notiz">„{x.nachricht}“</span>}
      </button>
      {x.telefon && s === "kommt" && <a className="pr-ruf-knopf" href={gespraechTelefonLink(x.telefon)} aria-label={`${x.name} anrufen, ${x.telefon}`}><Hoerer /></a>}
    </li>
  );
}
function Hoerer() { return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true"><path d="M5.2 4.2h3l1.6 4-2 1.5a11 11 0 006.5 6.5l1.5-2 4 1.6v3a1.6 1.6 0 01-1.7 1.6A15.6 15.6 0 013.6 5.9a1.6 1.6 0 011.6-1.7z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /></svg>; }

// ═══════════════════════════════════════════════════════════════════════════
// DAS BLATT — ein Termin mit allem, was man tun kann
// ═══════════════════════════════════════════════════════════════════════════
function Blatt({ g, frei, zu, senden, laeuft, reklamation }: { g: Gespraech; frei: ZeitSlot[]; zu: () => void; senden: Senden; laeuft: string | null; reklamation: Reklamation | null }) {
  const box = useRef<HTMLDialogElement>(null);
  const [modus, setModus] = useState<"ansehen" | "verschieben" | "absagen" | "keinKontakt" | "reklamieren">("ansehen");
  const [rekl, setRekl] = useState({ grund: "", wahl: "gutschrift", text: "" });
  const rk = reklamation?.je[g.id] ?? null;
  const [tag, setTag] = useState(frei[0]?.tag ?? ""); const [slot, setSlot] = useState("");
  const [wortlaut, setWortlaut] = useState(false);
  useEffect(() => { const d = box.current; if (d && !d.open) d.showModal(); return () => { if (d?.open) d.close(); }; }, []);
  const s = stand(g); const jetzt = begonnen(g); const arbeitet = laeuft === `t${g.id}`;
  const tun = async (pfad: string, body: unknown, danach?: () => void) => { const j = await senden(`t${g.id}`, `/kontakt/${g.id}/${pfad}`, body); if (j) { setModus("ansehen"); setSlot(""); danach?.(); } };
  return (
    <dialog ref={box} className="pr-blatt" aria-label={`Termin mit ${g.name}`} onClose={zu} onClick={(e) => { if (e.target === box.current) zu(); }}>
      <div className="pr-blatt-innen">
        <button type="button" className="pr-zu" onClick={zu} aria-label="Schließen"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg></button>
        <Terminkarte gross neigt dauerMin={g.dauerMin} gebucht={s === "erledigt" && g.ergebnis !== "nicht_erreicht"} kopf={s === "abgesagt" ? "Abgesagt" : s === "erledigt" ? gespraechErgebnisText(g.ergebnis) : s === "offen" ? "Vorbei, wie war es?" : `Ihr Gespräch, ${inWorten(g.termin)}`} name={g.name} iso={g.termin} themen={g.themen} wie={g.artText} fuss={`${g.dauerMin} Minuten`} />
        {s !== "abgesagt" && !g.keinKontakt && (
          <div className="pr-kontakt">
            {g.telefon && <a className="pr-knopf" href={gespraechTelefonLink(g.telefon)}><Hoerer />{g.telefon}</a>}
            {g.email && <a className="pr-knopf still" href={`mailto:${g.email}`}>{g.email}</a>}
          </div>
        )}
        {g.nachricht && <blockquote><small>Nachricht von {g.name}</small>{g.nachricht}</blockquote>}
        {modus === "ansehen" && (
          <>
            {jetzt && s !== "abgesagt" && (
              <div className="pr-abschnitt"><h3>Ergebnis</h3>
                <div className="pr-wahl">{GESPRAECH_ERGEBNISSE.map((e) => <button key={e.key} type="button" aria-pressed={g.ergebnis === e.key} className={g.ergebnis === e.key ? "an" : ""} disabled={arbeitet} onClick={() => void tun("ergebnis", { ergebnis: g.ergebnis === e.key ? null : e.key })}>{e.text}</button>)}</div>
              </div>
            )}
            {(s === "kommt" || g.ergebnis === "nicht_erreicht" || s === "offen") && (
              <div className="pr-tun">
                {frei.length > 0 && <button type="button" className="pr-knopf still" onClick={() => setModus("verschieben")}>Verschieben</button>}
                <a className="pr-knopf still" href={g.ics}>In den Kalender</a>
                {s === "kommt" && <button type="button" className="pr-knopf still" onClick={() => setModus("absagen")}>Absagen</button>}
              </div>
            )}
            <p className="pr-fein">Gebucht am {gespraechTerminLang(g.gebuchtAm)}{g.einwilligung.selbst ? ", vom Kunden selbst" : ""}.{g.einwilligung.wortlaut && <> <button type="button" className="pr-leise" onClick={() => setWortlaut((w) => !w)}>{wortlaut ? "Einwilligung ausblenden" : "Einwilligung lesen"}</button></>}</p>
            {wortlaut && <p className="pr-wortlaut">{g.einwilligung.wortlaut}</p>}
            {!g.keinKontakt && s !== "abgesagt" && <button type="button" className="pr-leise" onClick={() => setModus("keinKontakt")}>Kunde wünscht keinen Kontakt mehr</button>}
            {rk?.stand && <p className="pr-fein">{rk.stand}</p>}
            {rk?.bis && !rk.stand && <button type="button" className="pr-leise" onClick={() => setModus("reklamieren")}>Termin reklamieren</button>}
          </>
        )}
        {modus === "verschieben" && (
          <div className="pr-abschnitt"><h3>Neue Zeit für {g.name}</h3>
            <Zeitwahl slots={frei} tag={tag} setTag={setTag} wert={slot} setWert={setSlot} ohne={g.termin} />
            <p className="pr-fein">{g.name} bekommt sofort eine E-Mail mit der neuen Zeit und kann bei Bedarf eine andere wählen.</p>
            <div className="pr-tun"><button type="button" className="pr-knopf" disabled={!slot || arbeitet} onClick={() => void tun("verschieben", { termin: slot })}>{arbeitet ? "Einen Moment …" : slot ? `Auf ${gespraechTerminLang(slot)} verschieben` : "Neue Zeit wählen"}</button><button type="button" className="pr-leise" onClick={() => setModus("ansehen")}>Doch nicht</button></div>
          </div>
        )}
        {modus === "reklamieren" && reklamation && (
          <div className="pr-abschnitt"><h3>Termin reklamieren</h3>
            <div className="pr-wahl">{reklamation.gruende.map((x) => <button key={x.key} type="button" aria-pressed={rekl.grund === x.key} className={rekl.grund === x.key ? "an" : ""} onClick={() => setRekl({ ...rekl, grund: x.key })}>{x.text}</button>)}</div>
            <h3>Was möchten Sie?</h3>
            <div className="pr-wahl">{[["gutschrift", "Gutschrift"], ["ersatz", "Ersatztermin"]].map(([k, t]) => <button key={k} type="button" aria-pressed={rekl.wahl === k} className={rekl.wahl === k ? "an" : ""} onClick={() => setRekl({ ...rekl, wahl: k })}>{t}</button>)}</div>
            <div className="pr-tun"><button type="button" className="pr-knopf" disabled={!rekl.grund || arbeitet} onClick={() => void tun("reklamation", rekl)}>{arbeitet ? "Einen Moment …" : "Reklamation senden"}</button><button type="button" className="pr-leise" onClick={() => setModus("ansehen")}>Zurück</button></div>
          </div>
        )}
        {modus === "absagen" && (
          <div className="pr-abschnitt"><h3>Termin absagen?</h3><p>{g.name} bekommt sofort eine E-Mail und kann sich selbst eine neue Zeit bei Ihnen aussuchen.</p>
            <div className="pr-tun"><button type="button" className="pr-knopf" disabled={arbeitet} onClick={() => void tun("absagen", {}, zu)}>{arbeitet ? "Einen Moment …" : "Ja, absagen"}</button><button type="button" className="pr-leise" onClick={() => setModus("ansehen")}>Termin behalten</button></div>
          </div>
        )}
        {modus === "keinKontakt" && (
          <div className="pr-abschnitt"><h3>Kein Kontakt mehr gewünscht?</h3><p>Dann endet die Einwilligung für Sie, und ein anstehender Termin entfällt. Bitte rufen Sie danach nicht mehr an.</p>
            <div className="pr-tun"><button type="button" className="pr-knopf" disabled={arbeitet} onClick={() => void tun("kein-kontakt", {}, zu)}>{arbeitet ? "Einen Moment …" : "Ja, so vermerken"}</button><button type="button" className="pr-leise" onClick={() => setModus("ansehen")}>Zurück</button></div>
          </div>
        )}
      </div>
    </dialog>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// KALENDER — die Woche im Blick
// ═══════════════════════════════════════════════════════════════════════════
const minutenVon = (iso: string) => { const [h, m] = gespraechUhr(iso).split(":").map(Number); return h * 60 + m; };
const KURZ = ["", "Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
function Kalender({ g, zeiten, oeffnen, abo }: { g: Gespraech[]; zeiten: KoopZeiten | null; oeffnen: (id: number) => void; abo: VorsorgeSicht["kalenderAbo"] }) {
  const heute = heuteTag();
  const [montag, setMontag] = useState(koopWocheMontag(heute));
  const [tag, setTag] = useState(heute);
  const [kopiert, setKopiert] = useState(false);
  const tage = Array.from({ length: 7 }, (_, i) => koopTagPlus(montag, i));
  const zeigen = g.filter((x) => !x.abgesagt && tage.includes(gespraechTag(x.termin)));
  const min = Math.min(9 * 60, zeiten ? Number(zeiten.von.slice(0, 2)) * 60 : 540, ...zeigen.map((x) => Math.floor(minutenVon(x.termin) / 60) * 60));
  const max = Math.max(18 * 60, zeiten ? Number(zeiten.bis.slice(0, 2)) * 60 + (zeiten.bis.endsWith("00") ? 0 : 60) : 1080, ...zeigen.map((x) => Math.ceil((minutenVon(x.termin) + x.dauerMin) / 60) * 60));
  const pos = (m: number) => `${((m - min) / (max - min)) * 100}%`;
  const stunden = Array.from({ length: (max - min) / 60 }, (_, i) => min + i * 60);
  const woche = (n: number) => { const m = koopTagPlus(montag, n * 7); setMontag(m); setTag(m <= heute && heute <= koopTagPlus(m, 6) ? heute : m); };
  const jetztMin = minutenVon(new Date().toISOString());
  return (
    <section className="pr-kal">
      <div className="pr-kal-kopf">
        <h2>{new Intl.DateTimeFormat("de-DE", { timeZone: "UTC", day: "numeric", month: "long" }).format(new Date(`${montag}T12:00:00Z`))} bis {new Intl.DateTimeFormat("de-DE", { timeZone: "UTC", day: "numeric", month: "long" }).format(new Date(`${tage[6]}T12:00:00Z`))}</h2>
        <span><button type="button" onClick={() => woche(-1)} aria-label="Vorige Woche"><Pfeil links /></button><button type="button" className="pr-leise" onClick={() => { setMontag(koopWocheMontag(heute)); setTag(heute); }}>Heute</button><button type="button" onClick={() => woche(1)} aria-label="Nächste Woche"><Pfeil /></button></span>
      </div>
      <div className="pr-kal-tage" role="group" aria-label="Tag wählen">
        {tage.map((t) => { const n = zeigen.filter((x) => gespraechTag(x.termin) === t).length; return <button key={t} type="button" aria-pressed={tag === t} className={`${tag === t ? "an" : ""}${t === heute ? " heute" : ""}`} onClick={() => setTag(t)}><small>{KURZ[koopWochentag(t)]}</small><b>{Number(t.slice(8))}</b><i>{n || ""}</i></button>; })}
      </div>
      <div className="pr-woche" style={{ ["--stunden" as string]: stunden.length }}>
        <div className="pr-stunden" aria-hidden="true">{stunden.map((m) => <span key={m} style={{ top: pos(m) }}>{String(m / 60).padStart(2, "0")}:00</span>)}</div>
        {tage.map((t) => {
          const freiHeute = zeiten ? koopBeginnzeiten(zeiten, t) : [];
          return (
            <div key={t} className={`pr-spalte${tag === t ? " an" : ""}${freiHeute.length ? "" : " zu"}`}>
              {freiHeute.map((m) => <span key={m} className="pr-frei" style={{ top: pos(m), height: `${((zeiten!.dauerMin) / (max - min)) * 100}%` }} />)}
              {t === heute && jetztMin > min && jetztMin < max && <span className="pr-jetzt" style={{ top: pos(jetztMin) }} />}
              {zeigen.filter((x) => gespraechTag(x.termin) === t).map((x) => (
                <button key={x.id} type="button" className={`pr-block${stand(x) === "kommt" ? "" : " vorbei"}`} style={{ top: pos(minutenVon(x.termin)), height: `${(x.dauerMin / (max - min)) * 100}%` }} onClick={() => oeffnen(x.id)}>
                  <b>{x.name}</b><span>{gespraechUhr(x.termin)}</span><span>{x.themen.join(", ")}</span>
                </button>
              ))}
            </div>
          );
        })}
      </div>
      <div className="pr-abo">
        <div><h2>Alles auch in Ihrem Kalender</h2><p>Einmal verbinden, danach stehen neue, verschobene und abgesagte Termine von selbst in Ihrem Handy.</p></div>
        <div className="pr-tun"><a className="pr-knopf" href={abo.webcal}>iPhone, Mac oder Outlook</a><a className="pr-knopf still" href={abo.google} target="_blank" rel="noreferrer">Google Kalender</a>
          <button type="button" className="pr-leise" onClick={() => { void navigator.clipboard?.writeText(abo.adresse).then(() => setKopiert(true)).catch(() => null); }}>{kopiert ? "Adresse kopiert" : "Adresse kopieren"}</button></div>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MEINE ZEITEN
// ═══════════════════════════════════════════════════════════════════════════
const TAG_LANG = ["", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const START: KoopZeiten = { tage: [1, 2, 3, 4, 5], von: "09:00", bis: "18:00", dauerMin: 60, arten: ["telefon"] };
const wocheAus = (z: KoopZeiten): Record<string, KoopFenster[]> => z.woche ?? Object.fromEntries(z.tage.map((t) => [String(t), [{ von: z.von, bis: z.bis }]]));
function Zeiten({ zeiten, wunschWoche, senden, laeuft }: { zeiten: KoopZeiten | null; wunschWoche: number; senden: Senden; laeuft: string | null }) {
  const basis = zeiten ?? START;
  const [woche, setWoche] = useState<Record<string, KoopFenster[]>>(() => wocheAus(basis));
  const [dauerMin, setDauer] = useState(basis.dauerMin); const [pufferMin, setPuffer] = useState(basis.pufferMin ?? 0);
  const [arten, setArten] = useState<string[]>(basis.arten); const [pausen, setPausen] = useState<KoopPause[]>(basis.pausen ?? []);
  const [menge, setMenge] = useState(wunschWoche || 10);
  const [neu, setNeu] = useState({ von: "", bis: "", vonZeit: "", bisZeit: "" });
  const geprueft = koopZeitenAus({ woche, dauerMin, pufferMin, arten, pausen, tage: [], von: "", bis: "" });
  const frei = useMemo(() => {
    if (!geprueft.ok) return 0;
    const h = heuteTag(); let n = 0;
    for (let i = 1; i <= 21; i++) { const t = koopTagPlus(h, i); if (koopTerminTagMoeglich(t, h)) n += koopBeginnzeiten(geprueft.zeiten, t).length; }
    return n;
  }, [JSON.stringify(geprueft)]); // eslint-disable-line react-hooks/exhaustive-deps
  const setzen = (t: number, f: KoopFenster[]) => setWoche((w) => { const x = { ...w }; if (f.length) x[String(t)] = f; else delete x[String(t)]; return x; });
  const speichern = async () => {
    if (!geprueft.ok) return;
    const j = await senden("zeiten", "/zeiten", { ...geprueft.zeiten, woche, pausen, pufferMin });
    if (j && menge !== wunschWoche) await senden("wunsch", "/wunsch", { wunschWoche: menge });
  };
  const tagText = (p: KoopPause) => { const f = (t: string) => new Intl.DateTimeFormat("de-DE", { timeZone: "UTC", weekday: "short", day: "numeric", month: "long" }).format(new Date(`${t}T12:00:00Z`)); return `${f(p.von)}${p.bis !== p.von ? ` bis ${f(p.bis)}` : ""}${p.vonZeit ? `, ${p.vonZeit} bis ${p.bisZeit} Uhr` : ""}`; };
  return (
    <section className="pr-zeiten">
      <div className="pr-form">
        <h2>Wann dürfen Kunden buchen?</h2>
        <ul className="pr-wochentage">{[1, 2, 3, 4, 5, 6, 7].map((t) => {
          const f = woche[String(t)] ?? []; const an = f.length > 0;
          return (
            <li key={t} className={an ? "an" : ""}>
              <label className="pr-schalter"><input type="checkbox" checked={an} onChange={(e) => setzen(t, e.target.checked ? [{ von: "09:00", bis: "18:00" }] : [])} /><i /><span>{TAG_LANG[t]}</span></label>
              <div>{an ? f.map((x, i) => (
                <span key={i} className="pr-fenster">
                  <input type="time" step={900} value={x.von} aria-label={`${TAG_LANG[t]}, Beginn`} onChange={(e) => setzen(t, f.map((y, k) => (k === i ? { ...y, von: e.target.value } : y)))} /> bis
                  <input type="time" step={900} value={x.bis} aria-label={`${TAG_LANG[t]}, Ende`} onChange={(e) => setzen(t, f.map((y, k) => (k === i ? { ...y, bis: e.target.value } : y)))} />
                  {f.length > 1 && <button type="button" className="pr-leise" onClick={() => setzen(t, f.filter((_, k) => k !== i))}>Entfernen</button>}
                </span>
              )) : <span className="pr-fein">frei</span>}
              {an && f.length < 3 && <button type="button" className="pr-leise" onClick={() => { const l = f[f.length - 1]; setzen(t, f.length === 1 && l.von < "12:00" && l.bis > "13:00" ? [{ von: l.von, bis: "12:00" }, { von: "13:00", bis: l.bis }] : [...f, { von: l.bis, bis: l.bis < "20:00" ? "20:00" : "22:00" }]); }}>{f.length === 1 && f[0].von < "12:00" && f[0].bis > "13:00" ? "Mittagspause" : "Weitere Zeit"}</button>}</div>
            </li>
          );
        })}</ul>
        <Wahl titel="Ein Gespräch dauert" werte={KOOP_ZEITEN_DAUER.map((d) => ({ k: d, t: `${d} Min.` }))} wert={dauerMin} setzen={setDauer} />
        <Wahl titel="Luft dazwischen" werte={KOOP_ZEITEN_PUFFER.map((d) => ({ k: d, t: d ? `${d} Min.` : "keine" }))} wert={pufferMin} setzen={setPuffer} />
        <div className="pr-abschnitt"><h3>So sprechen Sie mit Kunden</h3><div className="pr-wahl">{[["telefon", "Telefon"], ["video", "Video"], ["vor_ort", "In Ihrem Büro"]].map(([k, t]) => <button key={k} type="button" aria-pressed={arten.includes(k)} className={arten.includes(k) ? "an" : ""} onClick={() => setArten((a) => (a.includes(k) ? a.filter((x) => x !== k) : [...a, k]))}>{t}</button>)}</div></div>
        <div className="pr-abschnitt"><h3>Höchstens je Woche</h3><label className="pr-menge"><input type="number" min={1} max={500} value={menge} onChange={(e) => setMenge(Math.max(1, Math.min(500, Number(e.target.value) || 1)))} /> neue Termine</label></div>
      </div>
      <aside className="pr-seite">
        <div className="pr-summe"><b>{geprueft.ok ? frei : 0}</b><span>freie Zeiten in den nächsten drei Wochen, vor Abzug gebuchter Termine</span></div>
        {!geprueft.ok && <p className="pr-meldung schlecht" role="alert">{geprueft.error}</p>}
        <button type="button" className="pr-knopf" disabled={!geprueft.ok || laeuft === "zeiten"} onClick={() => void speichern()}>{laeuft === "zeiten" ? "Speichert …" : "Zeiten speichern"}</button>
        <div className="pr-abschnitt"><h3>Urlaub und freie Zeiten</h3>
          {pausen.length === 0 && <p className="pr-fein">Nichts eingetragen. Feiertage, Heiligabend und Silvester sind von selbst frei.</p>}
          <ul className="pr-pausen">{pausen.map((p) => <li key={p.id}><span>{tagText(p)}</span><button type="button" className="pr-leise" onClick={() => setPausen((a) => a.filter((x) => x.id !== p.id))}>Entfernen</button></li>)}</ul>
          <div className="pr-pause-neu">
            <label>Von<input type="date" min={heuteTag()} value={neu.von} onChange={(e) => setNeu({ ...neu, von: e.target.value, bis: neu.bis && neu.bis >= e.target.value ? neu.bis : e.target.value })} /></label>
            <label>Bis<input type="date" min={neu.von || heuteTag()} value={neu.bis} onChange={(e) => setNeu({ ...neu, bis: e.target.value })} /></label>
            <label>Uhrzeit von<input type="time" step={900} value={neu.vonZeit} onChange={(e) => setNeu({ ...neu, vonZeit: e.target.value })} /></label>
            <label>Uhrzeit bis<input type="time" step={900} value={neu.bisZeit} onChange={(e) => setNeu({ ...neu, bisZeit: e.target.value })} /></label>
          </div>
          <p className="pr-fein">Ohne Uhrzeit gilt der ganze Tag.</p>
          <button type="button" className="pr-knopf still" disabled={!neu.von} onClick={() => { setPausen((a) => [...a, { id: `p${Date.now().toString(36)}`, von: neu.von, bis: neu.bis || neu.von, vonZeit: neu.vonZeit || null, bisZeit: neu.bisZeit || null }]); setNeu({ von: "", bis: "", vonZeit: "", bisZeit: "" }); }}>Freie Zeit eintragen</button>
          <p className="pr-fein">Schon gebuchte Termine bleiben bestehen. Verschieben oder sagen Sie sie bei Bedarf einzeln ab.</p>
        </div>
      </aside>
    </section>
  );
}
function Wahl({ titel, werte, wert, setzen }: { titel: string; werte: { k: number; t: string }[]; wert: number; setzen: (n: number) => void }) {
  return <div className="pr-abschnitt"><h3>{titel}</h3><div className="pr-wahl" role="radiogroup" aria-label={titel}>{werte.map((w) => <button key={w.k} type="button" role="radio" aria-checked={wert === w.k} className={wert === w.k ? "an" : ""} onClick={() => setzen(w.k)}>{w.t}</button>)}</div></div>;
}

// ═══════════════════════════════════════════════════════════════════════════
// MEIN PROFIL — was Kunden sehen
// ═══════════════════════════════════════════════════════════════════════════
async function fotoVerkleinern(datei: File): Promise<string> {
  const url = URL.createObjectURL(datei);
  try {
    const bild = await new Promise<HTMLImageElement>((ja, nein) => { const b = new Image(); b.onload = () => ja(b); b.onerror = nein; b.src = url; });
    const f = Math.min(1, 1800 / Math.max(bild.naturalWidth, bild.naturalHeight));
    const c = document.createElement("canvas"); c.width = Math.round(bild.naturalWidth * f); c.height = Math.round(bild.naturalHeight * f);
    c.getContext("2d")!.drawImage(bild, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.92);
  } finally { URL.revokeObjectURL(url); }
}
function Profil({ v, senden, laeuft }: { v: VorsorgeSicht; senden: Senden; laeuft: string | null }) {
  const [f, setF] = useState(v.profilEingabe);
  const [fotoFehler, setFotoFehler] = useState("");
  const setze = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const wahl = async (datei: File | undefined) => {
    if (!datei) return; setFotoFehler("");
    try { await senden("foto", "/foto", { foto: await fotoVerkleinern(datei) }); } catch { setFotoFehler("Dieses Bild lässt sich nicht lesen. Bitte ein JPG oder PNG wählen."); }
  };
  return (
    <section className="pr-zeiten pr-profil">
      <div className="pr-form">
        <h2>So lernen Kunden Sie kennen</h2>
        <label>Ihre Berufsbezeichnung<input value={f.rolle} maxLength={60} onChange={setze("rolle")} /></label>
        <label>Ihr Satz an die Kunden<textarea rows={3} maxLength={280} value={f.vorstellung} onChange={setze("vorstellung")} placeholder="Ein, zwei Sätze in Ihren Worten. Er steht groß auf Ihrer Terminseite." /></label>
        <div className="pr-zwei">
          <label>Telefon für Kunden<input type="tel" value={f.telefon} onChange={setze("telefon")} /></label>
          <label>E-Mail für Kunden<input type="email" value={f.email} onChange={setze("email")} /></label>
          <label>Link für Videogespräche<input type="url" value={f.video} onChange={setze("video")} placeholder="https://…" /></label>
          <label>Neue Termine zusätzlich an<input type="email" value={f.meldungAn} onChange={setze("meldungAn")} placeholder="zum Beispiel Ihr Büro" /></label>
        </div>
        <div className="pr-abschnitt"><h3>Ihre Themen</h3>
          <label className="pr-haken"><input type="checkbox" checked={f.finanzierungOk} onChange={(e) => setF({ ...f, finanzierungOk: e.target.checked })} /><span>Ich darf zu Krediten beraten (§ 34k oder § 34i GewO) und biete Finanzierung und Immobilie an.</span></label>
          <ul className="pr-themen">{v.themenAlle.map((t) => { const gesperrt = t.erlaubnis && !f.finanzierungOk; const an = !gesperrt && !f.themenAus.includes(t.key); return (
            <li key={t.key}><label className="pr-schalter"><input type="checkbox" checked={an} disabled={gesperrt} onChange={(e) => setF({ ...f, themenAus: e.target.checked ? f.themenAus.filter((x) => x !== t.key) : [...f.themenAus, t.key] })} /><i /><span>{t.titel}<small>{t.frage}</small></span></label></li>); })}</ul>
        </div>
        <label>Ihre Pflichtangaben<textarea rows={3} maxLength={600} value={f.angaben} onChange={setze("angaben")} placeholder="Status, Registernummer, Vergütung. Steht unten auf der Terminseite." /></label>
        <button type="button" className="pr-knopf" disabled={laeuft === "profil"} onClick={() => void senden("profil", "/profil", f)}>{laeuft === "profil" ? "Speichert …" : "Profil speichern"}</button>
      </div>
      <aside className="pr-seite">
        <div className="pr-bild">{v.profil.foto ? <img src={v.profil.foto} alt="Ihr Foto auf der Terminseite" /> : <span>Noch kein Foto</span>}<div><b>{v.profil.name}</b><small>{f.rolle}</small></div></div>
        <label className="pr-knopf still pr-datei"><input type="file" accept="image/jpeg,image/png" onChange={(e) => { void wahl(e.target.files?.[0]); e.target.value = ""; }} />{laeuft === "foto" ? "Wird geladen …" : "Anderes Foto wählen"}</label>
        {fotoFehler && <p className="pr-meldung schlecht" role="alert">{fotoFehler}</p>}
        {v.seiteVorschau !== "#" && <a className="pr-leise" href={v.seiteVorschau} target="_blank" rel="noreferrer">Terminseite ansehen</a>}
        {v.profil.buero && <p className="pr-fein">Ihr Büro: {v.profil.buero.strasse}, {v.profil.buero.plzOrt}. Stimmt die Adresse nicht mehr, schreiben Sie uns kurz.</p>}
      </aside>
    </section>
  );
}
