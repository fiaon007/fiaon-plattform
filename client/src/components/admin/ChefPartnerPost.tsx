// ═══════════════════════════════════════════════════════════════════════════
// PARTNER-AKTE · E-MAILS (E-627, 22.12.2026)
//
// Der ganze Mailwechsel mit einem Partner: Gespräche untereinander, neuestes oben, ein Klick zeigt jede Mail mit Dateien.
// Das jüngste Gespräch ist gleich offen. Zitierter Verlauf ist eingeklappt, Mails von Automaten stehen hinter einem Schalter.
// Server: server/lib/fiaon-partner-post.ts · Regeln: shared/fiaon-partner-post.ts.
// ═══════════════════════════════════════════════════════════════════════════
import { Fragment, useEffect, useMemo, useState, type ReactNode } from "react";
import { API, datumZeit, Fehlermeldung, Geruest } from "./chef-teile";
import { groesse, holen, senden } from "./partner-netz";
import { adressenAus, anzeigeName, lesefassung, zitatTrennen } from "@shared/fiaon-partner-post";
import "@/styles/chef-partner-post.css";

type Datei = { id: number; name: string; groesse: number; hinweis: string | null; ansehbar: boolean };
type Mail = { id: number; von: string; an: string; cc: string; am: string; richtung: "ein" | "aus"; text: string; dateien: Datei[]; gmail: string };
type Gespraech = { id: number; betreff: string; anzahl: number; dateien: number; automatisch: boolean; letzteAm: string; letzteVon: string; letzteRichtung: "ein" | "aus"; anfang: string };
type Uebersicht = { gespraeche: Gespraech[]; mails: number; dateien: (Datei & { am: string; von: string; gespraech: number })[]; abgeglichenAm: string | null; ziele: string[]; laeuft: boolean; bereit: boolean };

const wer = (richtung: "ein" | "aus", von: string) => (richtung === "aus" && /^js@/.test(adressenAus(von)[0] ?? "") ? "Du" : anzeigeName(von));
const mehrzahl = (n: number, eins: string, viele: string) => `${n} ${n === 1 ? eins : viele}`;
const empfaenger = (kopf: string) => kopf.split(/,(?![^<"]*[>"])/).map((x) => anzeigeName(x)).filter(Boolean).join(", ");

/** Adressen im Text anklickbar machen. Lange Zähl-Adressen aus Newslettern stehen gekürzt da, das Ziel bleibt ganz. */
function MitLinks({ text }: { text: string }) {
  const teile: ReactNode[] = text.split(/(https?:\/\/[^\s<>"]+)/g).map((t, i) => {
    if (i % 2 === 0) return <Fragment key={i}>{t}</Fragment>;
    const ende = t.match(/[).,;:!?\]]+$/)?.[0] ?? "";
    const ziel = ende ? t.slice(0, -ende.length) : t;
    const kurz = ziel.replace(/^https?:\/\/(www\.)?/, "");
    return <Fragment key={i}><a href={ziel} target="_blank" rel="noopener noreferrer nofollow" title={ziel}>{kurz.length > 60 ? `${kurz.slice(0, 48)}…` : kurz}</a>{ende}</Fragment>;
  });
  return <>{teile}</>;
}

export function DateiListe({ dateien }: { dateien: (Datei & { am?: string; von?: string })[] }) {
  return (
    <ul className="gpm-dateien">
      {dateien.map((d) => (
        <li key={d.id}>
          {d.hinweis
            ? <span className="gpm-datei aus"><b>{d.name}</b><small>{d.hinweis}</small></span>
            : <a className="gpm-datei" href={`${API}/chef/partner-crm/post-datei/${d.id}${d.ansehbar ? "" : "?laden=1"}`} target={d.ansehbar ? "_blank" : undefined} rel="noreferrer">
                <b>{d.name}</b><small>{[d.von ? anzeigeName(d.von) : "", d.am ? datumZeit(d.am) : "", groesse(d.groesse), d.ansehbar ? "" : "lädt herunter"].filter(Boolean).join(" · ")}</small>
              </a>}
        </li>
      ))}
    </ul>
  );
}

function MailBlock({ m }: { m: Mail }) {
  const { neu, zitat } = useMemo(() => { const t = zitatTrennen(m.text); return { neu: lesefassung(t.neu), zitat: t.zitat }; }, [m.text]);
  const lang = neu.length > 2400;
  const [ganz, setGanz] = useState(false);
  const [mitZitat, setMitZitat] = useState(false);
  return (
    <article className={`gpm-mail${m.richtung === "aus" ? " wir" : ""}`}>
      <header>
        <b>{wer(m.richtung, m.von)}</b>
        <time dateTime={m.am}>{datumZeit(m.am)}</time>
        <small>an {empfaenger(m.an) || "unbekannt"}{m.cc ? ` · Kopie an ${empfaenger(m.cc)}` : ""}</small>
      </header>
      <p className="gpm-text"><MitLinks text={lang && !ganz ? `${neu.slice(0, 2000).trimEnd()} …` : neu || "(kein Text)"} /></p>
      {m.dateien.length > 0 && <DateiListe dateien={m.dateien} />}
      {mitZitat && <p className="gpm-text gpm-zitat"><MitLinks text={zitat} /></p>}
      <footer>
        {lang && <button type="button" className="gp-link" onClick={() => setGanz(!ganz)}>{ganz ? "Kürzer zeigen" : "Ganze Mail zeigen"}</button>}
        {zitat && <button type="button" className="gp-link gp-leise" onClick={() => setMitZitat(!mitZitat)}>{mitZitat ? "Früheren Verlauf ausblenden" : "Früheren Verlauf zeigen"}</button>}
        <a className="gp-link gp-leise" href={m.gmail} target="_blank" rel="noreferrer">In Gmail öffnen</a>
      </footer>
    </article>
  );
}

function GespraechZeile({ g, firmaId, offen, umschalten }: { g: Gespraech; firmaId: number; offen: boolean; umschalten: () => void }) {
  const [mails, setMails] = useState<Mail[] | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [runde, setRunde] = useState(0);
  useEffect(() => {
    if (!offen) return;
    let weg = false;
    holen(`/chef/partner-crm/firma/${firmaId}/post/${g.id}`).then((j) => {
      if (weg) return;
      if (j.ok) { setMails([...(j.gespraech.mails as Mail[])].reverse()); setFehler(null); } else setFehler(j.error || "Das Gespräch ließ sich nicht laden.");
    });
    return () => { weg = true; };
  }, [offen, firmaId, g.id, g.anzahl, runde]);
  return (
    <li className={offen ? "gpm-gespraech offen" : "gpm-gespraech"}>
      <button type="button" className="gpm-zeile" aria-expanded={offen} onClick={umschalten}>
        <b>{g.betreff}</b>
        <time dateTime={g.letzteAm}>{datumZeit(g.letzteAm)}</time>
        <span>{wer(g.letzteRichtung, g.letzteVon)}{offen ? "" : `: ${g.anfang}`}</span>
        <small>{[mehrzahl(g.anzahl, "Mail", "Mails"), g.dateien ? mehrzahl(g.dateien, "Datei", "Dateien") : ""].filter(Boolean).join(" · ")}</small>
      </button>
      {offen && (fehler ? <Fehlermeldung text={fehler} erneut={() => setRunde((x) => x + 1)} /> : !mails ? <Geruest zeilen={3} /> : <div className="gpm-mails">{mails.map((m) => <MailBlock key={m.id} m={m} />)}</div>)}
    </li>
  );
}

export function usePost(firmaId: number) {
  const [post, setPost] = useState<Uebersicht | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [runde, setRunde] = useState(0);
  useEffect(() => {
    let weg = false;
    holen(`/chef/partner-crm/firma/${firmaId}/post`).then((j) => {
      if (weg) return;
      if (j.ok) { setPost(j as unknown as Uebersicht); setFehler(null); } else setFehler(j.error || "Die E-Mails ließen sich nicht laden.");
    });
    return () => { weg = true; };
  }, [firmaId, runde]);
  // Solange der erste Abgleich dieses Partners läuft, von selbst nachsehen.
  const wartet = !!post && post.laeuft && !post.abgeglichenAm;
  useEffect(() => { if (!wartet) return; const t = setTimeout(() => setRunde((x) => x + 1), 10_000); return () => clearTimeout(t); }, [wartet, runde, post]);
  return { post, fehler, neuLaden: () => setRunde((x) => x + 1) };
}

export default function ChefPartnerPost({ firmaId, geaendert }: { firmaId: number; geaendert: () => void }) {
  const { post, fehler, neuLaden } = usePost(firmaId);
  const [offen, setOffen] = useState<number | null | "erstes">("erstes");
  const [mitAuto, setMitAuto] = useState(false);
  const [busy, setBusy] = useState(false);
  const [meldung, setMeldung] = useState<{ gut: boolean; text: string } | null>(null);
  const abgleichen = async () => {
    setBusy(true); setMeldung(null);
    const r = await senden(`/chef/partner-crm/firma/${firmaId}/post/abgleich`, {});
    setBusy(false);
    setMeldung({ gut: r.ok, text: r.ok ? r.meldung ?? "Abgeglichen." : r.error || "Der Abgleich hat nicht geklappt." });
    if (r.ok) { neuLaden(); geaendert(); }
  };
  if (fehler) return <Fehlermeldung text={fehler} erneut={neuLaden} />;
  if (!post) return <Geruest zeilen={6} />;
  const menschen = post.gespraeche.filter((g) => !g.automatisch);
  const autos = post.gespraeche.length - menschen.length;
  // Gibt es nur automatische Mails, stehen sie gleich da — sonst sähe der Reiter leer aus.
  const zeigen = mitAuto || !menschen.length ? post.gespraeche : menschen;
  const aktiv = offen === "erstes" ? menschen[0]?.id ?? null : offen;
  return (
    <div className="gpm" data-fiaon="partner-post">
      <div className="gpm-kopf">
        <p>{post.mails ? `${mehrzahl(post.mails, "E-Mail", "E-Mails")} in ${mehrzahl(post.gespraeche.length, "Gespräch", "Gesprächen")}` : "Noch keine E-Mails"}{post.dateien.length ? ` · ${mehrzahl(post.dateien.length, "Datei", "Dateien")}` : ""}</p>
        <button type="button" className="cg-knopf" disabled={busy || post.laeuft || !post.bereit} onClick={abgleichen}>{busy || post.laeuft ? "Gleicht ab …" : "Jetzt abgleichen"}</button>
      </div>
      {meldung && <div className={`cm-meldung ${meldung.gut ? "" : "cg-rot"}`} role="status">{meldung.text}</div>}
      {!post.gespraeche.length && (
        <p className="gp-leer">{post.laeuft && !post.abgeglichenAm ? "Der erste Abgleich läuft gerade. Die Mails erscheinen hier in ein paar Minuten von selbst." : post.ziele.length
          ? `Gesucht wird nach ${post.ziele.join(", ")}. Neue Mails erscheinen hier von selbst.`
          : "Diesem Partner fehlt eine E-Mail-Adresse. Trag sie unter „Kontakte“ ein, dann kommen alle Mails von selbst."}</p>
      )}
      <ul className="gpm-liste">
        {zeigen.map((g) => <GespraechZeile key={g.id} g={g} firmaId={firmaId} offen={aktiv === g.id} umschalten={() => setOffen(aktiv === g.id ? null : g.id)} />)}
      </ul>
      {autos > 0 && menschen.length > 0 && (
        <button type="button" className="gp-link gp-leise gpm-auto" onClick={() => setMitAuto(!mitAuto)}>{mitAuto ? "Automatische Nachrichten ausblenden" : `${mehrzahl(autos, "automatische Nachricht", "automatische Nachrichten")} zeigen`}</button>
      )}
    </div>
  );
}

/** Reiter „Dokumente“: alles, was per Mail kam oder ging — ohne es ein zweites Mal abzulegen. */
export function PostDokumente({ firmaId }: { firmaId: number }) {
  const { post, fehler, neuLaden } = usePost(firmaId);
  if (fehler) return <Fehlermeldung text={fehler} erneut={neuLaden} />;
  if (!post?.dateien.length) return null;
  return (
    <div className="gp-feld-block" data-fiaon="post-dokumente">
      <h3>Aus E-Mails</h3>
      <DateiListe dateien={post.dateien} />
    </div>
  );
}
