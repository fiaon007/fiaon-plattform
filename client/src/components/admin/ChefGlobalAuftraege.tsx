// ═══════════════════════════════════════════════════════════════════════════
// CHEFBÜRO · GLOBAL-AUFTRÄGE — die Liste für die Leitung (17.09.2026, E-188)
//
// Justin: „Direktkauf: Vertrag, Rechnung, Zahlung aufs Bankkonto = Start."
// Ein Unternehmen unterschreibt auf /business/start und überweist 2.499 bis
// 35.999 €. Diese Seite zeigt jeden dieser Aufträge mit dem, was die Leitung
// wissen und tun muss:
//   · Wo steht er? offen → bezahlt → gestartet (oder storniert). „Bezahlt, nicht
//     gestartet" heißt: Die Aufgabe oder die Startmail hing — ein Knopf stößt
//     den Start noch einmal an (er ist wiederholbar, nichts passiert doppelt).
//   · Wer ist zuständig — und wer soll es sein („Zuständig ändern": Aufgabe und
//     Betreuung wandern mit).
//   · Der STICHTAG für Gesellschaft und EIN. An ihm hängt die Geld-zurück-Zusage
//     aus Ziffer 6 des Auftrags; er wird im Startgespräch vereinbart, hier
//     eingetragen und dem Kunden von hier in Textform mitgeteilt.
//   · Vertrag und Rechnung als PDF — dieselben Dateien, die der Kunde hat.
//   · Ob und wann der ruhige Zahlungstakt erinnert hat (Tag 3 und 7 per Mail, Tag 10
//     als Aufgabe „anrufen" an die zuständige Person) — server/lib/fiaon-global-zahlungstakt.ts.
//   · „Auftrag stornieren": Grund ist Pflicht (bezahlt: ein ganzer Satz). „Mit
//     Erstattung" bewegt KEIN Geld — es entsteht eine dringende Aufgabe für Justin,
//     der von Hand überweist. Regeln: server/lib/fiaon-global-storno.ts.
//   · Die Jahresbetreuung (19.09.2026, E-196): Hat der Kunde sie im Auftrag
//     angekreuzt, steht unter dem Paket „Jahresbetreuung gebucht (ab Jahr 2)" mit
//     dem Preis je Betreuungsjahr. Berechnet wird sie gesondert vor jedem Jahr.
// Geld wird hier nicht gebucht: Der Zahlungseingang läuft über den einen Weg
// (Zahlungen verbuchen), und mit ihm startet der Auftrag von selbst.
//
// Die drei Einstellungen dazu (zuständige Person, Provisionssatz, USt-Modus)
// stehen bei den Schaltern im Raum Rückholung. Server: routes/fiaon-global.ts.
//
// ── REITER „INDIVIDUALANGEBOTE" (01.10.2026, E-268) ────────────────────────
// Keine neue Chef-Seite: Das persönliche Angebot (Teil 1 sofort, Teil 2 beim
// Meilenstein, Bürgschaft, Frist mit Erstattung) lebt als zweiter Reiter in
// diesem Raum (?reiter=angebote, ChefGlobalAngebote.tsx). Ein angenommenes
// Angebot erscheint im Reiter „Aufträge" wie jeder Global-Auftrag — mit der
// Marke „Individualangebot" und ohne Stichtag (dort gilt die Frist).
// ═══════════════════════════════════════════════════════════════════════════
import { lazy, Suspense, useState } from "react";
import { eur, datum, Geruest, Fehlermeldung, useDaten, API } from "./chef-teile";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "@/pages/agent/rundgaenge";
import { JAHRESBETREUUNG_MARKE } from "@/pages/agent/global-logik";
import "@/styles/office-rundgang.css";
import "@/styles/chef-zahlen.css";
import "@/styles/chef-mailwerk.css";
import "@/styles/chef-global.css";

const ChefGlobalAngebote = lazy(() => import("./ChefGlobalAngebote"));
const ChefKontaktSperren = lazy(() => import("./ChefKontaktSperren"));
// E-425: das Geschäftspartner-CRM steht im Reiter „Geschäftspartner“ über den Kooperationsverträgen (keine neue Chef-Seite).
const ChefGeschaeftspartner = lazy(() => import("./ChefGeschaeftspartner"));
// E-580 (17.12.2026): Reiter „Kontakt-Sperren“ — „Nicht mehr kontaktieren“ mit Grund (kein neuer Raum, E-568).
type Reiter = "auftraege" | "angebote" | "partner" | "sperren";
const reiterAusAdresse = (): Reiter => {
  try { const r = new URLSearchParams(window.location.search).get("reiter"); return r === "angebote" || r === "partner" || r === "sperren" ? r : "auftraege"; } catch { return "auftraege"; }
};

type Status = "offen" | "bezahlt" | "gestartet" | "storniert";
type Filter = "laufend" | "offen" | "bezahlt" | "gestartet" | "alle";

interface Zeile {
  /** E-423: dieselbe Person hat einen Kooperationsvertrag (Reiter „Geschäftspartner“). */
  alsPartner?: string | null;
  ref: string; status: Status; ohneAuftrag: boolean;
  firma: string; ort: string; land: string | null;
  ansprechpartner: string; funktion: string | null; email: string | null; telefon: string | null;
  paket: string; paketName: string; betragCents: number; katalogCents: number | null;
  /** E-469: Teilzahlungen auf die offene Rechnung (null ohne) — gebucht im Chefbüro › Konto › Zubuchen. */
  teilBezahltCents?: number | null; offenCents?: number | null; teilzahlungen?: { am: string; cents: number }[];
  erstelltAm: string; alterTage: number; unterschriebenAm: string | null; zahlungGemeldetAm: string | null;
  bezahltAm: string | null; gestartetAm: string | null; faelligAm: string | null;
  verwendungszweck: string | null; rechnungsnummer: string | null; ustModus: string; ustHinweis: string | null;
  zustaendig: { id: number; name: string } | null; betreuer: string | null;
  stichtag: string | null; stichtagMailAm: string | null;
  auftragMailAm: string | null; auftragMailFehler: string | null; startMailAm: string | null; startMailFehler: string | null;
  sprache: string | null; quelle: string | null;
  erinnerung1Am: string | null; erinnerung2Am: string | null; anrufAufgabeAm: string | null; taktHinweis: string | null;
  storniertAm: string | null; storniertVon: string | null; stornoGrund: string | null; stornoErstattung: boolean;
  vertragUrl: string | null; rechnungUrl: string | null; zahlungsseite: string | null;
  /** E-196: im Auftrag angekreuzt; Preis je Betreuungsjahr vom Tag der Bestellung. Fehlt bei alten Antworten. */
  jahresbetreuung?: boolean; jahresbetreuungPreisCents?: number | null;
  /** E-268: Die Akte gehört zu einem Individualangebot — Frist statt Stichtag (Reiter „Individualangebote"). */
  angebotId?: number | null;
  /** E-428 Nachtrag: welche Art Angebot hinter der Akte steht; beim Begleitvertrag die Summe seiner Einzelrechnungen. */
  angebotArt?: "individual" | "begleit" | "folge" | "kapital" | "firma" | null; angebotRef?: string | null;
  rechnungenAnzahl?: number | null; rechnungenOffenCents?: number | null;
}
interface Antwort {
  ok: boolean; zeilen: Zeile[];
  mitarbeiter: { id: number; name: string; rolle: string }[];
  einstellungen: { zustaendigAgentId: number | null; provisionProzent: number; ustModus: string };
}

const ANGEBOT_ART_TEXT: Record<"individual" | "begleit" | "folge" | "kapital" | "firma", string> = { individual: "Individualangebot", begleit: "Begleitvertrag", folge: "Folgevertrag", kapital: "Kapital-Angebot", firma: "Firmenangebot" };

const STATUS_TEXT: Record<Status, string> = { offen: "Wartet auf Zahlung", bezahlt: "Bezahlt, nicht gestartet", gestartet: "Gestartet", storniert: "Storniert" };

export default function ChefGlobalAuftraege() {
  const [reiter, setReiter] = useState<Reiter>(reiterAusAdresse);
  const wechseln = (r: Reiter) => {
    setReiter(r);
    try {
      const u = new URL(window.location.href);
      if (r !== "auftraege") u.searchParams.set("reiter", r); else u.searchParams.delete("reiter");
      window.history.replaceState(null, "", u.pathname + u.search);
    } catch { /* Adresse bleibt, der Reiter wechselt trotzdem */ }
  };
  return (
    <div className="cg" data-fiaon="global-auftraege">
      {reiter !== "partner" && <Rundgang raum="global-auftraege" titel="Global-Aufträge" schritte={RUNDGAENGE.globalAuftraege.schritte} />}
      {/* „Partner“ ist ein eigener Raum im Menü: dort stehen die Reiter der Aufträge nicht noch einmal. */}
      {reiter !== "partner" && <div className="cg-filter cg-reiter" role="tablist" aria-label="Global-Aufträge">
        <button type="button" role="tab" aria-selected={reiter === "auftraege"} className={reiter === "auftraege" ? "aktiv" : ""} onClick={() => wechseln("auftraege")}>Aufträge</button>
        <button type="button" role="tab" aria-selected={reiter === "angebote"} className={reiter === "angebote" ? "aktiv" : ""} onClick={() => wechseln("angebote")}>Individualangebote</button>
        <button type="button" role="tab" aria-selected={false} className="" onClick={() => wechseln("partner")}>Geschäftspartner</button>
        <button type="button" role="tab" aria-selected={reiter === "sperren"} className={reiter === "sperren" ? "aktiv" : ""} onClick={() => wechseln("sperren")} data-reiter="kontakt-sperren">Kontakt-Sperren</button>
      </div>}
      {reiter === "auftraege"
        ? <AuftraegeListe />
        : reiter === "sperren"
          ? <Suspense fallback={<Geruest zeilen={4} />}><ChefKontaktSperren /></Suspense>
        : reiter === "partner"
          ? <Suspense fallback={<Geruest zeilen={4} />}><ChefGeschaeftspartner /><ChefGlobalAngebote nur="partner" /></Suspense>
          : <Suspense fallback={<Geruest zeilen={4} />}><ChefGlobalAngebote nur="kunden" /></Suspense>}
    </div>
  );
}

function AuftraegeListe() {
  const { daten, fehler, neu } = useDaten<Antwort>("/admin/global/auftraege");
  const [filter, setFilter] = useState<Filter>("laufend");
  const [meldung, setMeldung] = useState<string | null>(null);
  const [offen, setOffen] = useState<{ ref: string; art: "stichtag" | "zustaendig" | "storno" } | null>(null);
  const [wert, setWert] = useState("");
  const [mitteilen, setMitteilen] = useState(true);
  const [erstattung, setErstattung] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const senden = async (ref: string, pfad: string, body: Record<string, unknown>) => {
    setBusy(`${ref}:${pfad}`); setMeldung(null);
    const r = await fetch(`${API}/admin/global/auftraege/${encodeURIComponent(ref)}/${pfad}`, {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    }).then((x) => x.json()).catch(() => ({ ok: false, error: "Keine Verbindung zum Server." }));
    setBusy(null);
    setMeldung(r.ok ? (r.meldung || "Gespeichert.") : `Nicht gespeichert: ${r.error}`);
    if (r.ok) { setOffen(null); setWert(""); neu(); }
  };

  if (fehler) return <Fehlermeldung text={fehler} erneut={neu} />;
  if (!daten) return <Geruest zeilen={6} />;

  const alle = daten.zeilen;
  const zaehler = {
    offen: alle.filter((z) => z.status === "offen").length,
    bezahlt: alle.filter((z) => z.status === "bezahlt").length,
    gestartet: alle.filter((z) => z.status === "gestartet").length,
    // E-268: Ein Individualangebot hat keinen Stichtag — es zählt hier nicht als Alarm.
    ohneStichtag: alle.filter((z) => z.status === "gestartet" && !z.stichtag && z.angebotId == null).length,
  };
  // E-469: offen ist nach einer Teilzahlung nur der Rest.
  const offenerWert = alle.filter((z) => z.status === "offen").reduce((s, z) => s + (z.offenCents ?? z.betragCents), 0);
  const sichtbar = alle.filter((z) =>
    filter === "alle" ? true : filter === "laufend" ? z.status !== "storniert" : z.status === filter);
  const zustaendigName = daten.mitarbeiter.find((m) => m.id === daten.einstellungen.zustaendigAgentId)?.name;

  return (
    <>
      {meldung && <div className="cm-meldung" role="status">{meldung}</div>}

      <section className="cz-block cg-kopf">
        {/* E-338: Der Arbeitsraum je Firmenkunde (Tresor, Post, Anfragen, Kapital, Kundenportal-Vorschau). */}
        <header>
          <h2>Global-Aufträge</h2>
          <p title="Pakete starten mit dem Zahlungseingang von selbst (Aufgabe „US-Struktur starten“, danach Startmail).">Pakete von /business/start, Individualangebote und Begleitverträge — jede Akte an einer Stelle.</p>
        </header>
        <div className="cg-zahlen">
          <div><b>{zaehler.offen}</b><span>offen · {eur(offenerWert)}</span></div>
          <div className={zaehler.bezahlt ? "cg-warn" : ""}><b>{zaehler.bezahlt}</b><span>bezahlt, nicht gestartet</span></div>
          <div><b>{zaehler.gestartet}</b><span>gestartet</span></div>
          <div className={zaehler.ohneStichtag ? "cg-warn" : ""}><b>{zaehler.ohneStichtag}</b><span>ohne Stichtag</span></div>
        </div>
        <p className="cm-fein cg-einstellungen">
          Neue an <b>{zustaendigName ?? "die Vertriebsleitung"}</b> · Provision {daten.einstellungen.provisionProzent} % · {daten.einstellungen.ustModus === "reverse_charge" ? "Reverse Charge" : "ohne Steuerausweis"} · <a href="/chef/rueckholung" title="Rückholung → FIAON Global">ändern</a>
        </p>
      </section>

      <section className="cz-block">
        <div className="cg-filter" role="tablist">
          {([["laufend", "Laufend"], ["offen", "Offen"], ["bezahlt", "Bezahlt, nicht gestartet"], ["gestartet", "Gestartet"], ["alle", "Alle"]] as [Filter, string][]).map(([k, t]) => (
            <button key={k} type="button" role="tab" aria-selected={filter === k} className={filter === k ? "aktiv" : ""} onClick={() => setFilter(k)}>{t}</button>
          ))}
        </div>

        {sichtbar.length === 0 ? (
          <p className="cg-leer">{alle.length === 0 ? "Noch kein Global-Auftrag." : "Hier liegt gerade nichts."}</p>
        ) : (
          // Am Handy (chefbuero-handy.css, .hk): je Auftrag eine Karte, jede Zelle mit ihrer Spaltenüberschrift.
          <div className="cm-tab-halter"><table className="cm-tab cg-tab hk">
            <thead><tr><th>Firma</th><th>Paket</th><th>Stand</th><th>Zuständig</th><th>Stichtag</th><th>Dokumente</th><th></th></tr></thead>
            <tbody>
              {sichtbar.map((z) => (
                <tr key={z.ref} className={`cg-zeile cg-${z.status}`}>
                  <td className="hk-titel">
                    <b>{z.firma}</b>
                    <span className="cm-klartext">{[z.ort, z.land].filter(Boolean).join(", ")}{z.ansprechpartner ? ` · ${z.ansprechpartner}${z.funktion ? `, ${z.funktion}` : ""}` : ""}</span>
                    <span className="cm-klartext">{[z.email, z.telefon].filter(Boolean).join(" · ") || "—"}</span>
                    <span className="cm-klartext cg-ref">{z.ref}{z.verwendungszweck ? ` · Verwendungszweck ${z.verwendungszweck}` : ""}</span>
                    {z.alsPartner && <span className="cm-klartext cg-rolle">Auch Geschäftspartner · Kooperation {z.alsPartner}</span>}
                  </td>
                  <td data-label="Paket">
                    <b>{z.paketName.replace(/^FIAON /, "")}</b>
                    {z.angebotArt === "begleit"
                      ? <span className="cm-klartext cm-zahl">{eur(z.betragCents)} · {z.rechnungenAnzahl ?? 0} {z.rechnungenAnzahl === 1 ? "Rechnung" : "Rechnungen"}{z.rechnungenOffenCents ? ` · ${eur(z.rechnungenOffenCents)} offen` : " · alle bezahlt"}</span>
                      : z.angebotArt === "folge" ? <span className="cm-klartext">ohne Rechnung — die Gründung trägt FIAON</span>
                      : <span className={`cm-klartext cm-zahl ${z.katalogCents != null && z.katalogCents !== z.betragCents ? "rot" : ""}`}>{eur(z.betragCents)} einmalig</span>}
                    {z.teilBezahltCents ? <span className="cm-klartext cm-zahl" data-fiaon="global-teilzahlung">{eur(z.teilBezahltCents)} bezahlt · {eur(z.offenCents ?? 0)} offen{z.faelligAm ? ` bis ${datum(z.faelligAm)}` : ""}{z.teilzahlungen?.length ? ` (${z.teilzahlungen.map((t) => `${eur(t.cents)} am ${datum(t.am)}`).join(", ")})` : ""}</span> : null}
                    {z.katalogCents != null && z.katalogCents !== z.betragCents && <span className="cm-klartext cg-rot">Katalog sagt {eur(z.katalogCents)} — vor Buchung klären.</span>}
                    {z.ustHinweis && <span className="cm-klartext cg-rot">USt-IdNr. fehlt — Rechnung ohne Steuerausweis.</span>}
                    {z.jahresbetreuung === true && <span className="cm-klartext cg-jahr">{JAHRESBETREUUNG_MARKE}{z.jahresbetreuungPreisCents ? ` · ${eur(z.jahresbetreuungPreisCents)} je Betreuungsjahr` : ""}</span>}
                    {z.angebotId != null && <span className="cm-klartext cg-jahr" title="Angebot, Vertrag und Teile im Reiter „Individualangebote“">{ANGEBOT_ART_TEXT[z.angebotArt ?? "individual"]}{z.angebotRef && z.angebotArt !== "begleit" && z.angebotArt !== "folge" ? ` · ${z.angebotRef}` : ""}</span>}
                  </td>
                  <td data-label="Stand">
                    <span className={`cg-marke cg-marke-${z.status}`}>{STATUS_TEXT[z.status]}</span>
                    <span className="cm-klartext">
                      {z.status === "offen" && <>seit {z.alterTage === 0 ? "heute" : `${z.alterTage} ${z.alterTage === 1 ? "Tag" : "Tagen"}`}{z.faelligAm ? ` · zahlbar bis ${datum(z.faelligAm)}` : ""}{z.zahlungGemeldetAm ? ` · Überweisung gemeldet ${datum(z.zahlungGemeldetAm)}` : ""}</>}
                      {z.status === "bezahlt" && <>bezahlt am {datum(z.bezahltAm)} — Aufgabe oder Startmail fehlt</>}
                      {z.status === "gestartet" && (z.angebotArt === "begleit"
                        ? <>Begleitvertrag seit {datum(z.unterschriebenAm)}{z.gestartetAm ? ` · Akte seit ${datum(z.gestartetAm)}` : ""}</>
                        : z.angebotArt === "folge" ? <>Folgevertrag seit {datum(z.unterschriebenAm)}{z.gestartetAm ? ` · Akte seit ${datum(z.gestartetAm)}` : ""}</>
                        : <>bezahlt am {datum(z.bezahltAm)} · gestartet am {datum(z.gestartetAm)}</>)}
                      {z.status === "storniert" && <>angelegt am {datum(z.erstelltAm)}{z.storniertAm ? ` · storniert am ${datum(z.storniertAm)}${z.storniertVon ? ` von ${z.storniertVon}` : ""}` : ""}</>}
                    </span>
                    {z.status === "storniert" && z.stornoGrund && <span className="cm-klartext">Grund: {z.stornoGrund}{z.stornoErstattung ? " · Erstattung: Aufgabe bei Justin" : z.bezahltAm ? " · ohne Erstattung" : ""}</span>}
                    {z.status === "offen" && (z.erinnerung1Am || z.erinnerung2Am || z.anrufAufgabeAm) && (
                      <span className="cm-klartext">
                        {[z.erinnerung1Am ? `Erinnerung 1 am ${datum(z.erinnerung1Am)}` : null, z.erinnerung2Am ? `Erinnerung 2 am ${datum(z.erinnerung2Am)}` : null, z.anrufAufgabeAm ? `Aufgabe „anrufen“ am ${datum(z.anrufAufgabeAm)}` : null].filter(Boolean).join(" · ")}
                      </span>
                    )}
                    {z.status === "offen" && z.taktHinweis && <span className="cm-klartext cg-rot">Zahlungstakt: {z.taktHinweis}</span>}
                    {z.ohneAuftrag && <span className="cm-klartext cg-rot" title="Nicht über /business/start angelegt.">Kein unterschriebener Auftrag.</span>}
                    {z.auftragMailFehler && !z.auftragMailAm && <span className="cm-klartext cg-rot">Vertrag + Rechnung nicht raus: {z.auftragMailFehler}</span>}
                    {z.startMailFehler && !z.startMailAm && <span className="cm-klartext cg-rot">Startmail ging nicht raus: {z.startMailFehler}</span>}
                  </td>
                  <td data-label="Zuständig">
                    {z.zustaendig ? <b>{z.zustaendig.name}</b> : z.angebotArt === "begleit" ? <b title="Den Begleitvertrag führt die Leitung persönlich.">Leitung</b> : <span className="cg-rot">niemand</span>}
                    {z.betreuer && z.betreuer !== z.zustaendig?.name && <span className="cm-klartext">Betreuer: {z.betreuer}</span>}
                  </td>
                  <td data-label="Stichtag">
                    {z.stichtag ? <b>{datum(z.stichtag)}</b> : <span className="cm-wann">{z.status === "gestartet" ? "fehlt" : "—"}</span>}
                    {z.stichtag && <span className="cm-klartext">{z.stichtagMailAm ? `mitgeteilt am ${datum(z.stichtagMailAm)}` : "noch nicht mitgeteilt"}</span>}
                  </td>
                  <td data-label="Dokumente">
                    <div className="cg-links">
                      {z.vertragUrl ? <a href={z.vertragUrl} target="_blank" rel="noreferrer">Vertrag (PDF)</a> : <span className="cm-wann">kein Vertrag</span>}
                      {z.rechnungUrl && <a href={z.rechnungUrl} target="_blank" rel="noreferrer">Rechnung{z.rechnungsnummer ? ` ${z.rechnungsnummer.replace(/^FIAON-INV-/, "")}` : ""} (PDF)</a>}
                      {z.zahlungsseite && z.status === "offen" && <a href={z.zahlungsseite} target="_blank" rel="noreferrer">Zahlungsseite</a>}
                      <a href={`/chef/global?mandat=${encodeURIComponent(z.ref)}`} title="Arbeitsraum mit Kundenportal-Vorschau"><b>Arbeitsraum</b></a>
                    </div>
                  </td>
                  <td className="hk-voll">
                    <div className="cg-knoepfe">
                      {/* Der Grund steht als TEXT da, nicht im Tooltip (AGENTS.md: ein gesperrter Knopf ohne sichtbaren Grund ist ein Rätsel). */}
                      {!z.ohneAuftrag && z.status === "offen" && z.angebotId == null && <span className="cm-klartext" title="Wird im Startgespräch festgelegt.">Stichtag erst nach Zahlungseingang.</span>}
                      {z.angebotId != null && z.angebotArt !== "begleit" && z.angebotArt !== "folge" && <span className="cm-klartext" title="Frist mit Kreditgarantie (sonst alles zurück).">Kein Stichtag — hier gilt die Frist.</span>}
                      {z.angebotArt === "begleit" && <span className="cm-klartext" title="Der Begleitvertrag hat keinen Stichtag.">Begleitvertrag — kein Stichtag.</span>}
                      {z.angebotArt === "folge" && <span className="cm-klartext" title="Der Folgevertrag hat keinen Stichtag und keine Garantie.">Folgevertrag — kein Stichtag, keine Frist.</span>}
                      {!z.ohneAuftrag && z.angebotId == null && (z.status === "bezahlt" || z.status === "gestartet") && (
                        <button type="button" className="cg-knopf cg-knopf-stichtag"
                          onClick={() => { setOffen({ ref: z.ref, art: "stichtag" }); setWert(z.stichtag ?? ""); setMitteilen(true); }}>
                          {z.stichtag ? "Stichtag ändern" : "Stichtag setzen"}
                        </button>
                      )}
                      {!z.ohneAuftrag && z.status !== "storniert" && (
                        <button type="button" className="cg-knopf cg-knopf-zustaendig" onClick={() => { setOffen({ ref: z.ref, art: "zustaendig" }); setWert(z.zustaendig ? String(z.zustaendig.id) : ""); }}>
                          Zuständig ändern
                        </button>
                      )}
                      {z.status === "bezahlt" && (
                        <button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `${z.ref}:start`} onClick={() => senden(z.ref, "start", {})}>
                          Start anstoßen
                        </button>
                      )}
                      {!z.ohneAuftrag && !z.auftragMailAm && z.status === "offen" && (
                        <button type="button" className="cg-knopf" disabled={busy === `${z.ref}:auftragsmail`} onClick={() => senden(z.ref, "auftragsmail", {})}>
                          Vertrag + Rechnung senden
                        </button>
                      )}
                      {z.status !== "storniert" && (
                        <button type="button" className="cg-knopf cg-knopf-storno" onClick={() => { setOffen({ ref: z.ref, art: "storno" }); setWert(""); setErstattung(false); }}>
                          Auftrag stornieren
                        </button>
                      )}
                    </div>
                    {offen?.ref === z.ref && offen.art === "storno" && (() => {
                      const bezahlt = !!z.bezahltAm;
                      const mindest = bezahlt ? 10 : 3;
                      return (
                        <div className="cg-form" role="dialog" aria-label={`Auftrag ${z.firma} stornieren`}>
                          <p className="cm-fein"><b>{z.firma}</b> · {z.paketName.replace(/^FIAON /, "")} · {eur(z.betragCents)} — {bezahlt ? `bezahlt am ${datum(z.bezahltAm)}` : "nicht bezahlt"}.</p>
                          <label>Grund{bezahlt ? " (ganzer Satz, da bezahlt)" : ""}
                            <textarea rows={3} value={wert} maxLength={1000} onChange={(e) => setWert(e.target.value)} placeholder={bezahlt ? "z. B. Kunde beendet vor der Gründung, Rückzahlung mit Justin abgestimmt." : "z. B. Kunde will den Auftrag nicht mehr."} />
                          </label>
                          {bezahlt && (
                            <label className="cg-haken"><input type="checkbox" checked={erstattung} onChange={(e) => setErstattung(e.target.checked)} /> mit Erstattung von {eur(z.betragCents)}</label>
                          )}
                          <p className="cm-fein">
                            {bezahlt
                              ? (erstattung
                                ? "Bewegt KEIN Geld: Justin bekommt die Aufgabe „Erstattung veranlassen“. Provisionen werden zurückgenommen."
                                : "Zahlung und Provision bleiben — storniert wird nur der Auftrag.")
                              : "Keine Erinnerungen mehr."}
                            {" "}Zuständige Person bekommt eine Aufgabe, der Kunde keine Mail.
                          </p>
                          <div className="cg-form-knoepfe">
                            <button type="button" className="cg-knopf cg-knopf-storno" disabled={wert.trim().length < mindest || busy === `${z.ref}:storno`} onClick={() => senden(z.ref, "storno", { grund: wert.trim(), erstattung: bezahlt && erstattung })}>Jetzt stornieren</button>
                            <button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button>
                          </div>
                          {wert.trim().length < mindest && <p className="cm-fein">Noch {mindest - wert.trim().length} Zeichen.</p>}
                        </div>
                      );
                    })()}
                    {offen?.ref === z.ref && offen.art === "stichtag" && (
                      <div className="cg-form">
                        <label>Stichtag für Gesellschaft und EIN
                          <input type="date" value={wert} onChange={(e) => setWert(e.target.value)} />
                        </label>
                        <label className="cg-haken" title="Der Auftrag sagt die Textform zu."><input type="checkbox" checked={mitteilen} onChange={(e) => setMitteilen(e.target.checked)} /> dem Kunden per Mail mitteilen</label>
                        <div className="cg-form-knoepfe">
                          <button type="button" className="cg-knopf cg-knopf-haupt" disabled={!wert || busy === `${z.ref}:stichtag`} onClick={() => senden(z.ref, "stichtag", { stichtag: wert, mitteilen })}>Speichern</button>
                          <button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button>
                        </div>
                      </div>
                    )}
                    {offen?.ref === z.ref && offen.art === "zustaendig" && (
                      <div className="cg-form">
                        <label>Zuständige Person
                          <select value={wert} onChange={(e) => setWert(e.target.value)}>
                            <option value="">Bitte wählen</option>
                            {daten.mitarbeiter.map((m) => <option key={m.id} value={String(m.id)}>{m.name}{m.rolle === "vertriebsleiter" ? " · Vertriebsleitung" : ""}</option>)}
                          </select>
                        </label>
                        <p className="cm-fein" title="Als Betreuer wird sie nur eingetragen, wenn bisher niemand oder die alte zuständige Person eingetragen war.">Offene Aufgabe wandert mit, die Person bekommt eine Mail.</p>
                        <div className="cg-form-knoepfe">
                          <button type="button" className="cg-knopf cg-knopf-haupt" disabled={!wert || busy === `${z.ref}:zustaendig`} onClick={() => senden(z.ref, "zustaendig", { agentId: Number(wert) })}>Übergeben</button>
                          <button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button>
                        </div>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </section>
    </>
  );
}
