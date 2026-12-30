// ═══════════════════════════════════════════════════════════════════════════
// CHEFBÜRO · GLOBAL-AUFTRÄGE → Reiter „Individualangebote"
// Individualangebot (01.10.2026), Register E-268
//
// Keine neue Chef-Seite (Regel „Keine neuen Chef-Seiten"): ein Reiter im Raum
// /chef/s/global-auftraege (?reiter=angebote). Hier legt die Leitung ein
// persönliches Angebot an (Person → Daten aus dem jüngsten Antrag), trägt die
// Pflichtfelder der Bürgin ein, kopiert den signierten Link — und führt nach der
// Annahme die drei Dinge, die nur ein Mensch entscheiden kann:
//   · E-271 (Kreditgarantie, 01.10.2026 abends): „Garantie erfüllt" → Kreditrahmen ≥ Ziel und Karten ≥ Ziel
//     bis zum Fristende eingetragen (Belege intern) — danach kein Garantiefall, keine Fristwarnungen mehr;
//     „Erstattung vormerken" heißt jetzt „Garantiefall" und erstattet ALLES Gezahlte (auch nach dem Meilenstein).
//   · „Meilenstein erreicht" → Rechnung Teil 2 (Zahlungsziel sieben Tage),
//   · „Frist hemmen" → nur mit Aufforderung in Textform und Grund,
//   · „Erstattung vormerken" → erst nach Fristende ohne Meilenstein: Teil 2
//     entfällt, Storno mit Erstattung, dringende Aufgabe an Justin (Geld bewegt
//     nur er, von Hand), Mail an den Kunden.
// Ob ein Knopf frei ist, sagt der Server (knoepfe) — der Grund steht als Text da.
// Server: server/routes/fiaon-global-angebot.ts.
//
// Angebot-Aufrufe (01.10.2026, Justin: „wann er es wie oft und wo geöffnet hat"): je Angebot
// „Geöffnet: n× (zuletzt …)" bzw. „Noch nicht geöffnet", „Kunde zuletzt: …" und die aufklappbare
// Liste (Zeit Berlin, Art, Gerät, Ort, du/Kunde). Alles kommt fertig vom Server (aufrufe) —
// Zeiten schon in Berlin, Ort ehrlich („Ort unbekannt"). Quelle: server/lib/fiaon-global-angebot-aufrufe.ts.
//
// E-301 (07.10.2026): FIRMENANGEBOTE (B2B) stehen in derselben Liste (art „firma“) mit eigenem Block: Firma, Teile
// (Gründung, Monate, Umsatz, Verkauf) mit Fälligkeit/Rechnung/bezahlt, Freigabe Anwalt (Teil der Versandsperre),
// Bedingungen erfüllt (startet die Garantiefrist der ersten Runde), erste Runde erhalten, Frist ruhen, Garantiefall
// (Erstattung der Gründung), Umsatz eintragen, Verkauf eintragen, Kündigung, „Rechnung jetzt stellen“. Angelegt wird
// ein Firmenangebot nur per Skript (scripts/angebot-firma-anlegen.ts). Knopf-Zustände kommen vom Server (knoepfe).
//
// E-273 (02.10.2026): Nach der Annahme bucht das System das Startgespräch selbst (beim nächsten freien Termin, in
// Justins Kalender — server/lib/fiaon-global-angebot-startgespraech.ts). Die Zeile „Startgespräch" zeigt den Termin
// oder rot „nicht gebucht — von Hand buchen" mit dem Grund; „Nachholen" versucht es noch einmal.
//
// E-579 (17.12.2026, Team-Treffen 14./16.12.: „Liste sehr unübersichtlich, keine Namenssuche, offen/abgeschlossen nicht getrennt“),
// vorher → nachher: Vorher standen ALLE Angebote (bis 200) als große Blöcke untereinander, neueste zuerst, ohne Suche. Nachher oben:
//   · „Wartet auf deine Prüfung“ — jeder eingereichte Auftrag (unterschrieben, E-540, oder zur Prüfung eingereicht, E-550) mit
//     „bis wann“ (sieben Tage) und Sprung zum Block; auffällig, auch wenn ein anderer Reiter gewählt ist.
//   · Suche über Name, Vorname, Firma, E-Mail, Telefon und Nummer (shared/fiaon-angebotsliste.ts: Reihenfolge, Groß/klein, Umlaute,
//     Bindestriche egal; Nummern nur nach Ziffern).
//   · Reiter mit Zählern: Offen + eingereicht (Standard) · Zur Prüfung eingereicht · Offen · Angenommen · Abgelaufen/zurückgezogen · Alle.
//   · Die Übersicht: eine Zeile je Angebot im Reiter (Name, Art, Stand, gültig bis) — ein Klick springt zum Block.
//   · Reihenfolge: eingereicht (kürzeste Frist zuerst), offen (läuft zuerst ab), angenommen (jüngstes), beendet (zuletzt beendet).
//   ?angebot=<Nummer> (Global-Lage, Kundenraum) öffnet „Alle“, damit der Sprung jedes Angebot findet. Geschäftspartner: Standard „Alle“.
// ═══════════════════════════════════════════════════════════════════════════
import { PruefStandKarte } from "@/components/pruef/PruefStandKarte";
import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { eur, datum, datumZeit, Geruest, Fehlermeldung, useDaten, API } from "./chef-teile";
import { GeburtsdatumFeld } from "@/components/GeburtsdatumFeld";
// E-IT-G (08.10.2026): das Geburtsdatum im Angebot als drei Felder; der Text ist ISO (auch aus dem Antrag) oder halb getippt — der Server liest beides.
import { geburtTeileAusText, geburtTextAusTeile } from "@shared/fiaon-geburtsdatum";
// E-580 (17.12.2026): „Nicht mehr kontaktieren“ mit der Ablehnung im Prüfvorbehalt (Vorschlag) — Gründe und Texte an einer Stelle.
import { KONTAKT_SPERRE_GRUENDE, KONTAKT_SPERRE_WORTE, SPERRE_TEXT_MIN } from "@shared/fiaon-kontakt-sperre";
import { KOOP_EMPFEHLUNG_TEXTE } from "@shared/fiaon-koop-empfehlung";
import {
  sucheLesen, suchePasst, angebotSuchFelder, angebotGruppe, angeboteOrdnen, sichtPasst, sichtenZaehlen, ANGEBOT_SICHTEN, tagWort, tageBis,
  type AngebotGruppe, type AngebotSicht,
} from "@shared/fiaon-angebotsliste";
import { ANGEBOT_ART_TEXT } from "@shared/fiaon-global-backoffice";

/** „800.000 $" — Kreditrahmen der Garantie (E-271). */
const usd = (n: number) => `${Math.round(n).toLocaleString("de-DE")} $`;

type Teil = {
  nr: number; titel: string; betragCents: number; faelligkeit: string; zahlungszielTage: number; bestellRef: string | null; verwendungszweck: string | null;
  rechnungsnummer: string | null; zahlungsstatus: string | null; faelligAm: string | null; bezahltAm: string | null; meilensteinAm: string | null; meilensteinArt: string | null;
  eingetragenAm: string | null; entfallenAm: string | null; entfallenGrund: string | null; rechnungUrl: string | null; zahlungsseite: string | null;
};
type AufrufZeile = { id: number; am: string; amText: string; art: string; geraet: string; ort: string; ip: string | null; wer: string; kunde: boolean; gemeldet: boolean; meldung: string | null; antwort: number | null };
type Aufrufe = {
  geoeffnet: number; vertragPdf: number; pruefberichtPdf: number; kundeAufrufe: number; besuche: number; intern: number; automatisch: number; gesamt: number;
  kundeZuletzt: { am: string; amText: string; art: string; geraet: string; ort: string } | null; kundeErster: { am: string; amText: string } | null;
  aufgabeSchluessel: string; liste: AufrufZeile[];
  /** E-410: Kundenbesuche mit aktiver Lesezeit und den Abschnitten (neueste zuerst). */
  lesen?: { amText: string; dauer: string; geraet: string; ort: string; abschnitte: string }[];
  /** Gegenprüfung 01.10.2026 (F1): Löschfrist erreicht (90 Tage nach Abschluss) — dann nicht „Noch nicht geöffnet". */
  geloescht?: boolean;
};
type Buergin = { name: string; bundesstaat: string | null; anschrift: string | null; registerstelle: string | null; registernummer: string | null; vertreter: string | null; funktion: string | null; unterzeichnetAm: string | null; bestaetigt: boolean; bestaetigtGrundlage: string | null };
type Angebot = {
  // E-540: „eingereicht“ = Kapital-Angebot Fassung C mit Prüfvorbehalt, vom Kunden unterschrieben, von uns noch nicht angenommen.
  id: number; ref: string; status: "offen" | "angenommen" | "zurueckgezogen" | "abgelaufen" | "eingereicht"; personId: number | null; kundeName: string;
  kunde: Record<string, string>; parameter: Record<string, number>; gesamtCents: number; buergin: Buergin; fehlt: string[]; annahmeBereit: boolean;
  /** Endabnahme 01.10.2026: Grund, warum der Link noch nicht verschickt werden darf (Registernachweis der Bürgin) — null = frei. */
  versandSperre: string | null;
  gueltigBis: string; erstelltAm: string; erstelltVon: string | null; link: string | null; vertragUrl: string; pruefberichtUrl: string | null;
  anlage1Url: string; anlage1Pruefsumme: string;
  pruefbericht: { ergebnis: string; boniPunkte: number | null; boniLabel: string | null; sanktionen: boolean } | null;
  angenommenAm: string | null; ip: string | null; textHash: string | null; schalter: { sofortBeginn: boolean; jahresbetreuung: boolean } | null;
  auftragRef: string | null; officeLink: string | null; fristBeginn: string | null; fristEnde: string | null; fristHemmungTage: number;
  erstattungAusgeloestAm: string | null; erstattetAm: string | null; erstattungNotiz: string | null;
  /** E-271 (Kreditgarantie): erfüllt am/mit, Erstattungsbetrag, und was der Garantiefall heute erstatten würde (rechnet der Server). */
  garantieErfuelltAm: string | null; garantieRahmenUsd: number | null; garantieKarten: number | null; garantieVon: string | null;
  erstattungCents: number | null; erstattungVorschau: { teil2Fall: string; summeCents: number };
  bestaetigungMailAm: string | null; bestaetigungMailFehler: string | null; nacharbeitFehler: string | null;
  zurueckgezogenAm: string | null; zurueckgezogenGrund: string | null; teile: Teil[];
  knoepfe: { meilenstein: string | null; erstattung: string | null; garantie: string | null; hemmung: string | null; aendern: string | null };
  verlauf: { am: string; wer: string; was: string }[];
  /** Angebot-Aufrufe (01.10.2026) — null, wenn die Liste der Aufrufe gerade nicht ladbar ist. */
  aufrufe: Aufrufe | null;
  /** E-273 (02.10.2026): das vom System gebuchte Startgespräch — null bei offenen Angeboten oder wenn es nicht lesbar ist. */
  startgespraech: {
    stand: "gebucht" | "gefuehrt" | "vorbei" | "abgesagt" | "persoenlich" | "folgt" | "keins"; terminId: number | null; neuGebucht: boolean;
    fehler: string | null; versuche: number; versuchAm: string | null; mailAm: string | null; abgesagtVon: string | null;
    terminStatus: string | null; zeile: string | null; beginn: string | null;
  } | null;
};
type Antwort = {
  ok: boolean; angebote: Angebot[];
  vorgaben: { parameter: Record<string, number>; buergin: Buergin; buerginFelder: { schluessel: keyof Buergin; bezeichnung: string; hinweis: string }[]; fassung: string; gueltigTage: number };
};

/** E-273: die Zeile „Startgespräch" am angenommenen Angebot. Rot, solange ein Mensch von Hand buchen muss. */
function StartgespraechZeile({ sg }: { sg: NonNullable<Angebot["startgespraech"]> }) {
  const grund = sg.fehler ? sg.fehler.replace(/^(kein_platz|keine_person|technik):\s*/, "") : null;
  if (sg.stand === "gebucht" || sg.stand === "gefuehrt" || sg.stand === "vorbei") {
    return <p className="cm-klartext" data-startgespraech={sg.stand}>Startgespräch: <b>{sg.zeile}</b> · {sg.stand === "gefuehrt" ? "geführt" : sg.stand === "vorbei" ? "Zeit vorbei — im Kalender abschließen" : "gebucht"}{sg.neuGebucht ? " (neu gebucht)" : ""}{sg.mailAm ? ` · Kunde informiert ${datumZeit(sg.mailAm)}` : " · Kundenmail fehlt noch"}</p>;
  }
  if (sg.stand === "abgesagt") return <p className="cm-klartext cg-rot" data-startgespraech="abgesagt">Startgespräch {sg.zeile ? `(${sg.zeile}) ` : ""}abgesagt {sg.abgesagtVon === "kunde" ? "vom Kunden" : "vom Team"} — neu vereinbaren (Aufgabe bei Justin).</p>;
  // Gegenprüfung E-273 (recht-zeitpunkt, 02.10.2026): „verpasst“ heißt hier, ein Mensch hat im Kalender „kam nicht
  // zustande“ eingetragen — gebucht WAR es, und eine Aufgabe an Justin entsteht dabei nicht (globalTerminErgebnis).
  if (sg.stand === "persoenlich" && sg.terminStatus === "verpasst") return <p className="cm-klartext cg-rot" data-startgespraech="verpasst">Startgespräch{sg.zeile ? ` (${sg.zeile})` : ""} kam nicht zustande — neu vereinbaren.</p>;
  if (sg.stand === "persoenlich") return <p className="cm-klartext cg-rot" data-startgespraech="persoenlich">Startgespräch nicht gebucht{grund ? ` (${grund})` : ""} — von Hand buchen, Aufgabe bei Justin.</p>;
  if (sg.stand === "folgt") return <p className="cm-klartext cg-rot" data-startgespraech="folgt">Startgespräch noch nicht gebucht{grund ? ` (${grund}; ${sg.versuche} Versuch${sg.versuche === 1 ? "" : "e"}, läuft stündlich weiter)` : " — Buchung läuft"}. Notfalls von Hand.</p>;
  return null;
}

// ── E-312 (08.10.2026): DER BEGLEITVERTRAG FÜR BESTANDSKUNDEN — Anlegen nur per Skript (scripts/angebot-begleit-anlegen.ts) ──
type BegleitAngebot = {
  art: "begleit"; id: number; ref: string; status: Angebot["status"]; fassung: string; kundeName: string; gueltigBis: string;
  link: string | null; vertragUrl: string; angenommenAm: string | null; ip: string | null; textHash: string | null; fehlt: string[];
  kunde: { email: string; ort: string };
  schalter: { sofortBeginn: boolean; jahresbetreuung: boolean } | null;
  begleit: { llc: { wunsch: string; alternative1: string; alternative2: string } | null; zeile: string };
  aufrufe: Aufrufe | null; verlauf: { am: string; wer: string; was: string }[];
};
function BegleitAngebotBlock({ a, kopieren }: { a: BegleitAngebot; kopieren: (t: string) => void }) {
  const llc = a.begleit.llc;
  return (
    <section className={`cz-block cg-angebot cg-${a.status}`} data-angebot={a.ref} data-art="begleit">
      <header className="cg-angebot-kopf">
        <div>
          <h3>{a.kundeName} <span className="cg-ref">{a.ref} · Begleitvertrag (Bestandskunde)</span></h3>
          <p className="cm-klartext">{a.begleit.zeile} · gültig bis {datum(a.gueltigBis)} · {a.kunde.email}</p>
          {a.fehlt.length > 0 && <p className="cm-klartext cg-rot">Fehlt für die Annahme: {a.fehlt.join(" · ")}</p>}
        </div>
        <span className={`cg-marke cg-marke-${a.status === "angenommen" ? "gestartet" : a.status === "offen" ? "offen" : "storniert"}`}>{STATUS_TEXT[a.status]}</span>
      </header>
      <div className="cg-links">
        {a.link && <span className="cg-linkzeile"><a href={a.link} target="_blank" rel="noreferrer" title="Vorschau — nimmt nicht an">Kundenseite (Vorschau)</a><button type="button" className="cg-knopf" onClick={() => kopieren(a.link!)}>Link kopieren</button></span>}
        <a href={a.vertragUrl} target="_blank" rel="noreferrer">{a.status === "angenommen" ? "Vertrag mit Annahmevermerk (PDF)" : "Vertragsentwurf (PDF)"}</a>
      </div>
      {a.status === "angenommen" && (
        <div className="cg-begleit-annahme">
          <p className="cm-klartext"><b>Gesellschaft: {llc?.wunsch ?? "—"}</b>{llc && (llc.alternative1 || llc.alternative2) ? ` · Ausweichnamen: ${[llc.alternative1, llc.alternative2].filter(Boolean).join(" · ")}` : " · keine Ausweichnamen"}</p>
          <p className="cm-klartext">Angenommen am {datumZeit(a.angenommenAm)} · IP {a.ip ?? "—"} · Prüfsumme {a.textHash?.slice(0, 16)}… · Beginn {a.schalter?.sofortBeginn ? "sofort" : "nach Widerrufsfrist"} · Jahresbetreuung {a.schalter?.jahresbetreuung ? "ja (699 €/Jahr ab Jahr 2)" : "nein"}</p>
        </div>
      )}
      <AufrufBlock x={a.aufrufe} />
    </section>
  );
}

// ── E-646 (28.12.2026): DER FOLGEVERTRAG — neue Gesellschaft statt der bisherigen; Anlegen nur per Skript (scripts/angebot-folge-anlegen.ts) ──
type FolgeAngebot = {
  art: "folge"; id: number; ref: string; status: Angebot["status"]; kundeName: string; gueltigBis: string;
  link: string | null; vertragUrl: string; angenommenAm: string | null; ip: string | null; textHash: string | null; fehlt: string[];
  kunde: { email: string }; schalter: { sofortBeginn: boolean } | null;
  folge: { llc: { wunsch: string; alternative1: string; alternative2: string } | null; vorschlaege: { wunsch: string; alternative1: string; alternative2: string }; zeile: string };
  auftragRef: string | null; officeLink: string | null; nacharbeitFehler: string | null; aufrufe: Aufrufe | null;
};
function FolgeAngebotBlock({ a, aktion, busy, kopieren }: { a: FolgeAngebot; aktion: (key: string, pfad: string, body: unknown) => Promise<unknown>; busy: string | null; kopieren: (t: string) => void }) {
  const llc = a.folge.llc; const n = llc ?? a.folge.vorschlaege;
  const namen = [n.wunsch, n.alternative1, n.alternative2].filter(Boolean);
  return (
    <section className={`cz-block cg-angebot cg-${a.status}`} data-angebot={a.ref} data-art="folge">
      <header className="cg-angebot-kopf">
        <div>
          <h3>{a.kundeName} <span className="cg-ref">{a.ref} · Folgevertrag (neue Gesellschaft)</span></h3>
          <p className="cm-klartext">{a.folge.zeile} · gültig bis {datum(a.gueltigBis)} · {a.kunde.email}</p>
          <p className="cm-klartext">{llc ? <><b>Gesellschaft: {llc.wunsch}</b>{namen.length > 1 ? ` · Ausweichnamen: ${namen.slice(1).join(" · ")}` : ""}</> : `Namen zur Wahl: ${namen.join(" · ")}`}</p>
          {a.fehlt.length > 0 && <p className="cm-klartext cg-rot">Fehlt für die Unterschrift: {a.fehlt.join(" · ")}</p>}
        </div>
        <span className={`cg-marke cg-marke-${a.status === "angenommen" ? "gestartet" : a.status === "offen" ? "offen" : "storniert"}`}>{STATUS_TEXT[a.status]}</span>
      </header>
      <div className="cg-links">
        {a.link && <span className="cg-linkzeile"><a href={a.link} target="_blank" rel="noreferrer" title="Vorschau — unterschreibt nicht">Kundenseite (Vorschau)</a><button type="button" className="cg-knopf" onClick={() => kopieren(a.link!)}>Link kopieren</button></span>}
        <a href={a.vertragUrl} target="_blank" rel="noreferrer">{a.status === "angenommen" ? "Vertrag mit Unterschrift (PDF)" : "Vertragsentwurf (PDF)"}</a>
        {a.officeLink && <a href={a.officeLink}>Akte öffnen</a>}
      </div>
      {a.status === "angenommen" && (
        <div className="cg-begleit-annahme">
          <p className="cm-klartext">Unterschrieben am {datumZeit(a.angenommenAm)} · IP {a.ip ?? "—"} · Prüfsumme {a.textHash?.slice(0, 16)}… · Beginn {a.schalter?.sofortBeginn ? "sofort" : "nach der Widerrufsfrist"} · Kästchen zu Ziffer 6 angekreuzt</p>
          {a.nacharbeitFehler && <p className="cm-klartext cg-rot">Akte fehlt: {a.nacharbeitFehler} <button type="button" className="cg-knopf" disabled={busy === `n${a.id}`} onClick={() => void aktion(`n${a.id}`, `/admin/global/angebote/${a.id}/nachholen`, {})}>Nachholen</button></p>}
        </div>
      )}
      <AufrufBlock x={a.aufrufe} />
    </section>
  );
}

// ── E-384/E-386 (16.10.2026): DER KOOPERATIONSVERTRAG — Lieferung in einer Zeile und der Partnerbereich ──
type KoopAngebot = {
  art: "koop"; id: number; ref: string; status: Angebot["status"]; kundeName: string; gueltigBis: string;
  link: string | null; vertragUrl: string; angenommenAm: string | null; ip: string | null; textHash: string | null; fehlt: string[];
  kunde: { email: string };
  koop: { wunschWoche: number | null; zeile: string };
  // E-487 (09.11.2026): `rolle` (wie der Partner auf der Kundenseite „Ihr Vorsorge-Überblick“ heißt, leer = Vorgabe) und `bereich`.
  lieferung?: { zeile: string; partnerLink: string; rolle?: string | null; bereich?: string } | null;
  aufrufe: Aufrufe | null;
  empfehlungen?: KoopEmpfehlungen | null;
};
// E-419: Empfehlungen des Partners an FIAON und seine Provision (der Partner sieht dieselbe Liste in seinem Partnerbereich).
// E-487 (09.11.2026): Stufe mit Datum, Anfrage (die Empfehlung läuft wie ein Lead), automatische Zuordnung und der offene Nachtrag
// mit „Nachtrag jetzt abrechnen“ (Gutschrift + Mail an den Partner, Zahlungsauftrag nur als Entwurf).
// E-487 Nachbesserung (Gutachten): Vorschlag der Automatik füllt das Personen-Feld vor (Justin prüft und drückt „Zuordnen“); Einverständnis
// der Person als Pflicht-Haken für einen Lead (ohne Haken: eingetragen, aber kein Lead, keine Mail, kein Anruf-Auftrag).
type KoopEmpfehlung = { id: number; name: string; telefon: string | null; email: string | null; notiz: string | null; quelle: string; personId: number | null;
  gemeldetText: string; bisText: string; standText: string; umsatz: string; provision: string; ausgezahlt: string; offen: string; ausgezahltCents: number;
  stand?: string; standAmText?: string | null; anfrageId?: number | null; zuordnungText?: string | null; vorschlagPersonId?: number | null; einverstandenText?: string | null };
type KoopNachtrag = { bisMonat: string | null; bisText: string | null; summeCents: number; summe: string; schonDa: { nummer: string } | null; hinweis: string | null;
  posten: { name: string; amText: string; umsatz: string; faellig: string; schon: string; nachtrag: string; nachtragCents: number }[];
  zuViel: { name: string; amText: string; faellig: string; schon: string }[] };
type KoopEmpfehlungen = { prozent: number | null; berechnungAusgesetzt: boolean; monate: number; liste: KoopEmpfehlung[];
  summe: { umsatz: string; provision: string; ausgezahlt: string; offen: string };
  gutschriften?: { id: number; nummer: string; monatText: string; betrag: string; stand: string; art?: string }[]; bank?: { inhaber: string; maske: string } | null; letzterBericht?: { monatText: string; am: string } | null;
  nachtrag?: KoopNachtrag | null };
function KoopEmpfehlungBlock({ a, aktion, busy }: { a: KoopAngebot; busy: string | null; aktion: (schluessel: string, pfad: string, body: unknown, methode?: string) => Promise<any> }) {
  const e = a.empfehlungen;
  const [prozent, setProzent] = useState<string>(e?.prozent != null ? String(e.prozent).replace(".", ",") : "");
  const [neu, setNeu] = useState<{ name: string; telefon: string; email: string; personId: string; notiz: string; einverstanden: boolean }>({ name: "", telefon: "", email: "", personId: "", notiz: "", einverstanden: false });
  const n = e?.nachtrag ?? null;
  const [zeile, setZeile] = useState<Record<number, { personId: string; ausgezahlt: string }>>({});
  const basis = `/admin/global/angebote/${a.id}/koop`;
  const wert = (x: KoopEmpfehlung) => zeile[x.id] ?? { personId: x.personId != null ? String(x.personId) : x.vorschlagPersonId != null ? String(x.vorschlagPersonId) : "", ausgezahlt: (x.ausgezahltCents / 100).toFixed(2).replace(".", ",") };
  return (
    <div className="cg-begleit-annahme" data-koop-empfehlungen={e?.liste.length ?? 0}>
      <p className="cm-klartext"><b>Empfehlungen an FIAON & Provision</b> · zählt {e?.monate ?? 12} Monate ab Meldung, ohne Durchlaufkosten (Gründung, Fast-Track)</p>
      <div className="cg-form cg-form-breit">
        <label>Provision in %<input inputMode="decimal" value={prozent} placeholder="z. B. 30" onChange={(ev) => setProzent(ev.target.value)} /></label>
        <div className="cg-form-knoepfe">
          <button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `kp${a.id}`} onClick={() => aktion(`kp${a.id}`, `${basis}/provision`, { prozent: prozent.trim() === "" ? null : prozent })}>Provision speichern</button>
          <button type="button" className="cg-knopf" disabled={busy === `kb${a.id}`} onClick={() => aktion(`kb${a.id}`, `${basis}/provision`, { berechnungAusgesetzt: !e?.berechnungAusgesetzt })}>
            {e?.berechnungAusgesetzt ? "Berechnung der Kontakte wieder einschalten" : "Berechnung der Kontakte aussetzen (0 €)"}
          </button>
        </div>
        <span className="cm-fein">{e?.berechnungAusgesetzt ? "Ausgesetzt: übermittelte Kontakte kosten 0 €, keine Monatsrechnung, kein Start-Rahmen." : "Kontakte werden nach Vertrag berechnet."}</span>
      </div>
      {e && e.liste.length > 0 && (
        <div className="cm-tab-halter"><table className="cm-tab cg-teile">
          <thead><tr><th>Empfehlung</th><th>Gemeldet</th><th>Person</th><th>Stand</th><th>Umsatz</th><th>Provision</th><th>Ausgezahlt</th><th>Offen</th><th></th></tr></thead>
          <tbody>
            {e.liste.map((x) => (
              <tr key={x.id}>
                <td><b>{x.name}</b>{x.telefon ? ` · ${x.telefon}` : ""}{x.email ? ` · ${x.email}` : ""}{x.notiz ? <span className="cm-fein"><br />{x.notiz}</span> : null}<span className="cm-fein"><br />{x.quelle === "partner" ? "vom Partner gemeldet" : "von FIAON eingetragen"}{x.einverstandenText ? ` · ${x.einverstandenText}` : ""}{x.anfrageId ? ` · läuft als Lead (Anfrage #${x.anfrageId})` : ""}</span></td>
                <td>{x.gemeldetText}<span className="cm-fein"><br />zählt bis {x.bisText}</span></td>
                <td><input style={{ width: 80 }} inputMode="numeric" value={wert(x).personId} placeholder="Nr." onChange={(ev) => setZeile({ ...zeile, [x.id]: { ...wert(x), personId: ev.target.value } })} />
                  <button type="button" className="cg-knopf" disabled={busy === `ke${x.id}`} onClick={() => aktion(`ke${x.id}`, `${basis}/empfehlung/${x.id}`, { personId: wert(x).personId.trim() === "" ? null : Number(wert(x).personId) })}>Zuordnen</button>
                  {x.zuordnungText ? <span className="cm-fein"><br />{x.zuordnungText}</span> : null}</td>
                <td>{x.standText}{x.stand !== "gemeldet" && x.standAmText ? <span className="cm-fein"><br />seit {x.standAmText}</span> : null}</td><td>{x.umsatz}</td><td><b>{x.provision}</b></td>
                <td><input style={{ width: 80 }} inputMode="decimal" value={wert(x).ausgezahlt} onChange={(ev) => setZeile({ ...zeile, [x.id]: { ...wert(x), ausgezahlt: ev.target.value } })} />
                  <button type="button" className="cg-knopf" disabled={busy === `kz${x.id}`} onClick={() => aktion(`kz${x.id}`, `${basis}/empfehlung/${x.id}`, { ausgezahltCents: Math.round(Number(wert(x).ausgezahlt.replace(/\./g, "").replace(",", ".")) * 100) })}>Speichern</button></td>
                <td>{x.offen}</td>
                <td><button type="button" className="cg-knopf" disabled={busy === `kx${x.id}`} onClick={() => { if (window.confirm(`Empfehlung „${x.name}“ entfernen?`)) void aktion(`kx${x.id}`, `${basis}/empfehlung/${x.id}`, { entfernen: true }); }}>Entfernen</button></td>
              </tr>
            ))}
          </tbody>
          <tfoot><tr><td colSpan={4}><b>Summe</b></td><td>{e.summe.umsatz}</td><td><b>{e.summe.provision}</b></td><td>{e.summe.ausgezahlt}</td><td><b>{e.summe.offen}</b></td><td></td></tr></tfoot>
        </table></div>
      )}
      <p className="cm-klartext"><b>Gutschriften</b> (automatisch zum 3. des Folgemonats, Mail an den Partner, Zahlungsauftrag im Banking): {e?.gutschriften?.length ? e.gutschriften.map((g) => <span key={g.id}> <a href={`${API}${basis}/gutschrift/${g.id}.pdf`} target="_blank" rel="noreferrer">{g.nummer}</a> {g.monatText}{g.art === "nachtrag" ? " (Nachtrag)" : ""} · {g.betrag} · {g.stand};</span>) : " noch keine"} · Bankverbindung: {e?.bank ? `${e.bank.inhaber} · ${e.bank.maske}` : "noch nicht hinterlegt (trägt der Partner selbst ein)"}</p>
      {n && (
        <div className="cg-koop-nachtrag" data-fiaon="koop-nachtrag">
          <p className="cm-klartext"><b>Nachtrag</b>{n.bisText ? ` (Zahlungen bis ${n.bisText})` : ""}: {n.posten.length ? <>offen <b>{n.summe}</b> — Provision, die noch in keiner Gutschrift steht (späte Zuordnung oder eine Regel, die sich erhöht hat).</> : n.hinweis}</p>
          {n.posten.length > 0 && (
            <div className="cm-tab-halter"><table className="cm-tab cg-teile">
              <thead><tr><th>Empfehlung</th><th>Zahlungseingang</th><th>Zahlung</th><th>Provision nach Regel</th><th>schon gutgeschrieben</th><th>Nachtrag</th></tr></thead>
              <tbody>{n.posten.map((p, i) => <tr key={i}><td>{p.name}</td><td>{p.amText}</td><td>{p.umsatz}</td><td>{p.faellig}</td><td>{p.schon}</td><td><b>{p.nachtrag}</b></td></tr>)}</tbody>
              <tfoot><tr><td colSpan={5}><b>Summe</b></td><td><b>{n.summe}</b></td></tr></tfoot>
            </table></div>
          )}
          {n.zuViel.length > 0 && <p className="cm-fein">Mehr gutgeschrieben, als die Regel heute ergibt (nichts verrechnet): {n.zuViel.map((z) => `${z.name} (${z.amText}: ${z.schon} statt ${z.faellig})`).join(" · ")}</p>}
          {n.posten.length > 0 && (n.schonDa ? <p className="cm-fein">{n.hinweis}</p> : (
            <div className="cg-form-knoepfe"><button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `kg${a.id}`} onClick={() => {
              if (window.confirm(`Nachtrags-Gutschrift über ${n.summe} anlegen und an den Partner schicken? Der Zahlungsauftrag entsteht nur als Entwurf im Banking — Geld bewegt das System nicht.`)) void aktion(`kg${a.id}`, `${basis}/gutschrift-nachtrag`, {});
            }}>Nachtrag jetzt abrechnen</button><span className="cm-fein">Sonst kommt der Nachtrag automatisch mit der nächsten Monatsabrechnung.</span></div>
          ))}
        </div>
      )}
      <p className="cm-klartext"><b>Monatsbericht</b> (automatisch zum 3., mit Empfehlungen, Stand und Provision; die Gutschrift hängt an): {e?.letzterBericht ? `zuletzt ${e.letzterBericht.monatText}, verschickt am ${e.letzterBericht.am}` : "noch keiner verschickt"} · <a href={`${API}${basis}/monatsbericht.html`} target="_blank" rel="noreferrer">Vorschau laufender Monat</a></p>
      <div className="cg-form cg-form-breit" data-form="koop-empfehlung">
        <label>Name (Person oder Firma)<input value={neu.name} onChange={(ev) => setNeu({ ...neu, name: ev.target.value })} /></label>
        <label>Telefon<input value={neu.telefon} onChange={(ev) => setNeu({ ...neu, telefon: ev.target.value })} /></label>
        <label>E-Mail<input type="email" value={neu.email} onChange={(ev) => setNeu({ ...neu, email: ev.target.value })} /></label>
        <label>Personen-Nr. (wenn schon bei uns)<input inputMode="numeric" value={neu.personId} onChange={(ev) => setNeu({ ...neu, personId: ev.target.value })} /></label>
        <label>Notiz<input value={neu.notiz} placeholder="z. B. Selbständig, 4 Firmen, braucht Liquidität" onChange={(ev) => setNeu({ ...neu, notiz: ev.target.value })} /></label>
        <label className="cg-haken"><input type="checkbox" checked={neu.einverstanden} onChange={(ev) => setNeu({ ...neu, einverstanden: ev.target.checked })} /> {KOOP_EMPFEHLUNG_TEXTE.einverstandenLeitung}</label>
        <span className="cm-fein">Ohne Personen-Nr., mit Telefon oder E-Mail und mit dem Haken läuft die Empfehlung wie ein Lead: Anfrage, Anruf-Auftrag, Dossier — mit E-Mail auch Justins Einladung. Ohne Haken wird sie nur eingetragen.</span>
        <div className="cg-form-knoepfe"><button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `kn${a.id}` || neu.name.trim().length < 3} onClick={async () => {
          const r = await aktion(`kn${a.id}`, `${basis}/empfehlung`, { name: neu.name, telefon: neu.telefon, email: neu.email, notiz: neu.notiz, personId: neu.personId.trim() === "" ? null : Number(neu.personId), einverstanden: neu.einverstanden });
          if (r.ok) setNeu({ name: "", telefon: "", email: "", personId: "", notiz: "", einverstanden: false });
        }}>Empfehlung eintragen</button></div>
      </div>
    </div>
  );
}
function KoopAngebotBlock({ a, aktion, busy, kopieren }: { a: KoopAngebot; busy: string | null; kopieren: (t: string) => void; aktion: (schluessel: string, pfad: string, body: unknown, methode?: string) => Promise<any> }) {
  // E-487 (09.11.2026): die Rolle auf der Kundenseite — nur bei Vorsorge (dort bucht der Kunde selbst, Name und Rolle stehen da).
  const [rolle, setRolle] = useState<string>(a.lieferung?.rolle ?? "");
  return (
    <section className={`cz-block cg-angebot cg-${a.status}`} data-angebot={a.ref} data-art="koop">
      <header className="cg-angebot-kopf">
        <div>
          <h3>{a.kundeName} <span className="cg-ref">{a.ref} · Kooperationsvertrag (Partner)</span></h3>
          <p className="cm-klartext">{a.koop.zeile}{a.koop.wunschWoche ? ` · Wunsch ${a.koop.wunschWoche} je Woche` : ""} · gültig bis {datum(a.gueltigBis)} · {a.kunde.email}</p>
          {a.fehlt.length > 0 && <p className="cm-klartext cg-rot">Fehlt für die Annahme: {a.fehlt.join(" · ")}</p>}
        </div>
        <span className={`cg-marke cg-marke-${a.status === "angenommen" ? "gestartet" : a.status === "offen" ? "offen" : "storniert"}`}>{STATUS_TEXT[a.status]}</span>
      </header>
      <div className="cg-links">
        {a.link && a.status === "offen" && <span className="cg-linkzeile"><a href={a.link} target="_blank" rel="noreferrer" title="Vorschau — nimmt nicht an">Partnerseite (Vorschau)</a><button type="button" className="cg-knopf" onClick={() => kopieren(a.link!)}>Link kopieren</button></span>}
        {a.lieferung && <span className="cg-linkzeile"><a href={a.lieferung.partnerLink} target="_blank" rel="noreferrer">Partnerbereich öffnen</a><button type="button" className="cg-knopf" onClick={() => kopieren(a.lieferung!.partnerLink)}>Link kopieren</button></span>}
        <a href={a.vertragUrl} target="_blank" rel="noreferrer">{a.status === "angenommen" ? "Vertrag mit Annahmevermerk (PDF)" : "Vertragsentwurf (PDF)"}</a>
      </div>
      {a.status === "angenommen" && (
        <div className="cg-begleit-annahme">
          <p className="cm-klartext"><b>Lieferung:</b> {a.lieferung?.zeile ?? "— (nicht ladbar)"}</p>
          {/* E-507: Der Empfehlungspartner bekommt keine Kontakte und keine Rechnung — er nennt FIAON Kunden. */}
          <p className="cm-klartext">Angenommen am {datumZeit(a.angenommenAm)} · IP {a.ip ?? "—"} · Prüfsumme {a.textHash?.slice(0, 16)}… · {a.lieferung?.bereich === "empfehlung" ? "Empfehlungen trägt der Partner auf seiner Partnerseite ein; seine Provision rechnet die Gutschrift zum Monatsanfang ab." : "Kontakte halten Mitarbeiter in der Akte unter „Partner-Termin“ fest; Rechnung automatisch am Monatsersten."}</p>
          {a.lieferung?.bereich === "vorsorge" && (
            <div className="cg-form cg-form-breit" data-koop-rolle>
              <label>Bezeichnung auf der Terminseite „Ihr persönliches Gespräch“
                <input value={rolle} maxLength={60} placeholder="leer = „selbstständiger Berater“" onChange={(ev) => setRolle(ev.target.value)} />
              </label>
              <div className="cg-form-knoepfe">
                <button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `kr${a.id}` || rolle.trim() === (a.lieferung?.rolle ?? "")}
                  onClick={() => aktion(`kr${a.id}`, `/admin/global/angebote/${a.id}/koop/provision`, { rolle: rolle.trim() })}>Bezeichnung speichern</button>
              </div>
              <span className="cm-fein">Steht auf der Terminseite unter dem Namen des Partners: „{rolle.trim() || "selbstständiger Berater"}, Partner von FIAON“. Die Einwilligung des Kunden nennt ihn genauso. Der Partner kann sie auch selbst unter „Mein Profil“ ändern.</span>
            </div>
          )}
        </div>
      )}
      {a.status === "angenommen" && <KoopEmpfehlungBlock a={a} aktion={aktion} busy={busy} />}
      <AufrufBlock x={a.aufrufe} />
    </section>
  );
}

// ── E-399/E-401 (19.10.2026): DAS KAPITAL-ANGEBOT — Teile mit Rechnung und die zwei Knöpfe „Bürgschaft zugesagt“ / „Finanzierung
// ausgezahlt“. Ohne eigenen Block lief der Eintrag durch den Block des Individualangebots (dort fehlen Anlage 1 und Garantiefelder).
type KapitalTeil = {
  nr: number; titel: string; betragCents: number; bestellRef: string | null; verwendungszweck: string | null; rechnungsnummer: string | null;
  zahlungsstatus: string | null; zahlbarBis: string | null; bezahltAm: string | null; ereignisAm: string | null; entfallenAm: string | null;
  rechnungUrl: string | null; zahlungsseite: string | null;
};
type KapitalAngebot = {
  art: "kapital"; id: number; ref: string; status: Angebot["status"]; fassung: string; kundeName: string; gueltigBis: string;
  /** E-672: wie weit der Kunde in seiner Prüfung ist — derselbe Stand wie im Office und auf seiner Seite. */
  fortschritt?: import("@shared/fiaon-pruef-stand").PruefFortschritt | null;
  link: string | null; vertragUrl: string; pruefberichtUrl: string | null; officeLink: string | null; auftragRef: string | null;
  angenommenAm: string | null; ip: string | null; textHash: string | null; fehlt: string[]; nacharbeitFehler: string | null;
  kunde: { email: string }; pruefbericht: { ampel: string } | null; buergin: { name: string };
  kapital: { llc: { wunsch: string; alternative1: string; alternative2: string } | null; zeile: string };
  gebuehren?: { buergschaftCents: number; auszahlungCents: number; vereinbart: boolean; garantieWochen: number };
  /** E-540: annehmen/ablehnen = null (frei) oder der Grund; hinweis = rot über den Knöpfen (letzter Tag, Vertragstext geändert). */
  /** E-540 (Gegenlese D2): email = null (frei) oder warum „E-Mail korrigieren“ gesperrt ist (Bindung vorbei). */
  teile: KapitalTeil[]; knoepfe: { buergschaft?: string | null; auszahlung?: string | null; annehmen?: string | null; ablehnen?: string | null; hinweis?: string | null; email?: string | null;
    /** E-550: Freigeben/Ablehnen der Prüfung vor dem Auftrag — null (frei) oder der Grund (kapitalCAnfrageEntscheidungPruefen). */
    anfrageFreigeben?: string | null; anfrageAblehnen?: string | null };
  /** E-432: Fassung C (Privatperson) — eigene Knopftexte: „Gesellschaft eingetragen“ (Erfolgshonorar) und „Finanzierung ausgezahlt“ (ohne Rechnung). */
  variante?: "privat";
  /** E-540: nur der Schalter wird hier gelesen — „Prüfung vor Annahme: an“ am offenen Angebot. */
  parameter?: { pruefVorbehalt?: boolean };
  bestaetigungMailAm?: string | null;
  /** E-540: der Prüfvermerk (nur mit Prüfvorbehalt nach dem Auftrag) — Zeilen und Vorschau fertig vom Server (kapitalCListenEintrag). */
  pruefung?: KapitalPruefung;
  /** E-550: die Prüfung VOR dem Auftrag (nur mit dem Schalter oder einer gespeicherten Anfrage) — fertig vom Server (kapitalCAnfrageListe). */
  anfrage?: KapitalAnfrage;
  knopfTexte?: Partial<Record<"buergschaft" | "auszahlung", { knopf: string; datum: string; hinweis: string; ereignis: string; ohneRechnung?: boolean }>>;
  aufrufe: Aufrufe | null; verlauf: { am: string; wer: string; was: string }[];
  zurueckgezogenAm: string | null; zurueckgezogenGrund: string | null;
  /** E-512: Ruhetage der Garantiefrist — erlaubte Gründe nach dem angenommenen Wortlaut, Frist, gezählte Tage, Sperrgrund. */
  /** E-646: „Garantie aufgehoben durch Folgevertrag … vom …“ (nur mit Vermerk). */
  garantieAufgehoben?: string;
  ruhen?: { gruende: { key: string; label: string; hinweis: string }[]; fristBeginn: string | null; fristEnde: string | null; hemmungTage: number; bisher: string | null; sperre: string | null; erweitert: boolean } | null;
};
// ── E-540 (01.12.2026): PRÜFVORBEHALT — der Kunde erteilt den Auftrag, wir nehmen an oder lehnen ab (binnen sieben Tagen ab Eingang).
type KapitalPruefung = {
  fassung: string; eingereichtAm: string; bindungBis: string; tageRest: number;
  ergebnis: "angenommen" | "abgelehnt" | "verfallen" | null; am: string | null; von: string | null; grund: string | null;
  mitteilen: boolean | null; mitgeteiltAm: string | null; mitteilungFehler: string | null;
  eingangMailAm: string | null; eingangVersuche: number; eingangZustellung: string | null; rueckfall: string | null;
  /**
   * Gegenlese M1: die Auftragsbestätigung (= unsere Annahme) laut Akte — auftrag_mail_am/-fehler; NICHT bestaetigungMailAm (das ist bei
   * Fassung C nur die Einmal-Marke der Mail an js@). zuSpaetAm: die Bindung ist vorbei, ohne dass sie ankam (Aufgabe liegt bei Justin).
   */
  auftragMailAm?: string | null; auftragMailFehler?: string | null; zuSpaetAm?: string | null;
  email: string; llc: { wunsch: string; alternative1: string; alternative2: string } | null;
  statusText: string | null; zeile: string; ergebnisZeile: string | null; annehmenHinweis: string;
  ablehnungBetreff: string; ablehnungVorschau: string[];
};
/** Bedienbeschriftungen — wortgleich mit KAPITAL_C_PRUEFUNG.chef (shared/fiaon-global-angebot-kapital-c.ts, Plan 4.8); Sätze kommen vom Server. */
const PRUEF_WORTE = {
  knopfAnnehmen: "Auftrag annehmen", knopfAblehnen: "Ablehnen", knopfEmail: "E-Mail korrigieren",
  annehmenJa: "Ja, Auftrag annehmen", abbrechen: "Abbrechen",
  grundLabel: "Grund (intern, mindestens fünf Zeichen)",
  informieren: "Kunde per E-Mail informieren (Text unten, ohne Grund)",
  ablehnenHinweis: "Kein Vertrag, keine Rechnung, keine Kosten für den Kunden. Der Grund bleibt intern.",
  ablehnenJa: "Ja, ablehnen",
  // Kritik (E-Mail korrigieren): nur hier im Chefbüro.
  emailLabel: "E-Mail-Adresse des Auftraggebers",
  emailHinweis: "Ändert nur die Adresse am Auftrag — sie steht nicht im Vertragstext, die Prüfsumme bleibt. Danach geht die Eingangsbestätigung neu raus; auch eure Annahme geht an diese Adresse.",
  emailJa: "Speichern und neu senden",
  // wortgleich mit KAPITAL_C_PRUEFUNG.intern.vermerkFehltText
  vermerkFehlt: "Das Angebot steht auf „eingereicht“, aber der Prüfvermerk (Eingang, Bindung) ist nicht lesbar. Annehmen und Ablehnen sind gesperrt — bitte der Technik melden.",
  // wortgleich mit KAPITAL_C_PRUEFUNG.chef.mitteilungNicht
  mitteilungNicht: (grund: string) => `Die Mitteilung ging NICHT raus (${grund}) — bitte persönlich Bescheid geben.`,
  schalterAn: "Prüfung vor Annahme: an — der Kunde erteilt den Auftrag, ihr nehmt hier an (bis sieben Tage nach Eingang).",
  pdfAuftrag: "Unterschriebener Auftrag (PDF)", pdfAngenommen: "Vertrag mit Auftrags- und Annahmevermerk (PDF)",
};
/** Meldungen, bei denen ein Mensch etwas tun muss (Mail NICHT raus, Akte hängt, persönlich Bescheid geben, Technik) — rot an der Karte. */
const PRUEF_WARNUNG = /\bNICHT\b|hängen \(|persönlich Bescheid|Technik hat eine Aufgabe/;

// ── E-550 (Justin 07.12.2026): PRÜFUNG VOR DEM AUFTRAG — der Kunde reicht zur Prüfung ein (keine Bestellung, Status bleibt „offen“), du
// gibst frei (seine Seite öffnet die Unterschrift) oder lehnst ab (sein Link zeigt einen ruhigen Satz). Je ein Entwurf in js@, nie eine
// automatische Kundenmail. Sätze und Hinweise fertig vom Server (kapitalCAnfrageListe); hier nur Bedienbeschriftungen.
type KapitalAnfrage = {
  stand: "offen" | "eingereicht" | "freigegeben" | "abgelehnt" | "angenommen"; statusText: string; werktage: number; werktageSatz: string;
  am: string | null; faelligAm: string | null; spaetestens: string | null;
  /** „Prüfung angefragt am … · Entscheidung zugesagt bis … (noch … Werktage)“ */
  zeile: string | null;
  auswahl: { titel: string; zeilen: { label: string; wert: string }[] } | null; angaben: { label: string; wert: string }[] | null;
  ip: string | null; userAgent: string | null;
  eingangMailAm: string | null; eingangVersuche: number; eingangFehler: string | null; aufgabeAm: string | null; pruefMailAm: string | null; pruefMailVersuche?: number; erinnertAm: string | null;
  freigegeben: { am: string; von: string; gueltigBis: string; entwurf?: string; zeile: string } | null;
  abgelehnt: { am: string; von: string; grund?: string; entwurf?: string; zeile: string } | null;
  /** Der Text an den Kunden zum Kopieren (mit Betreff) — nur, wenn der Entwurf in js@ nicht angelegt werden konnte. */
  entwurfText: string | null;
  freigebenHinweis: string; ablehnenHinweis: string;
  /** Nachbesserung: die Prüfliste über den Knöpfen und die sachlichen Gründe fürs Ablehnen (vom Server, eine Quelle). */
  pruefListe?: string; ablehnGruende?: string[];
};
/** Bedienbeschriftungen — Knöpfe wortgleich mit KAPITAL_C_ANFRAGE.chef (shared/fiaon-global-angebot-kapital-c-anfrage.ts; Prüfstand E-550 Teil F). */
const ANFRAGE_WORTE = {
  knopfFreigeben: "Freigeben", knopfAblehnen: "Ablehnen", freigebenJa: "Ja, freigeben", ablehnenJa: "Ja, ablehnen", abbrechen: "Abbrechen",
  grundLabel: "Sachlicher Grund (intern)", grundWaehlen: "Bitte wählen …", notizLabel: "Notiz (intern — bei „Sonstiges“ Pflicht)",
  titel: "Prüfung vor dem Auftrag", auswahl: "Auswahl des Kunden", angaben: "Angaben des Kunden",
  kopierTitel: "Text an den Kunden zum Kopieren — der Entwurf in js@ ließ sich nicht anlegen. In dein Postfach kopieren, lesen, selbst senden.",
  kopieren: "Text kopieren", kopiert: "Kopiert — jetzt in js@ einfügen und selbst senden.", nichtKopiert: "Kopieren ging nicht — bitte den Text von Hand markieren.",
};
/** Der Stand des Entwurfs an der Entscheidung („angelegt“ / „nicht angelegt: Grund“) als ruhiger Satz; rot, wenn er fehlt. */
function anfrageEntwurf(stand?: string): { text: string; rot: boolean } | null {
  if (!stand) return null;
  return stand === "angelegt" ? { text: "Entwurf an den Kunden liegt in js@ (Entwürfe) — lesen, selbst senden.", rot: false }
    : { text: `Entwurf an den Kunden ${stand.replace(/^nicht angelegt/, "NICHT angelegt")} — den Text zum Kopieren findest du hier.`, rot: true };
}
const emailGueltig = (s: string) => s.length <= 160 && /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(s);

const KAPITAL_KNOEPFE = [
  { art: "buergschaft", knopf: "Bürgschaft zugesagt", datum: "Zugesagt am (gegenüber dem Institut)", nr: 2, cents: "buergschaftCents", hinweis: "Ziffer 6 Absatz 2: fällig mit der Zusage der Bürgin an das Institut." },
  { art: "auszahlung", knopf: "Finanzierung ausgezahlt", datum: "Ausgezahlt am", nr: 3, cents: "auszahlungCents", hinweis: "Ziffer 6 Absatz 3: fällig mit der Auszahlung; zahlbar aus den Mitteln." },
] as const;
function kapitalTeilStand(t: KapitalTeil): { text: string; rot?: boolean } {
  if (t.entfallenAm) return { text: "entfallen", rot: true };
  if (t.zahlungsstatus === "paid") return { text: `bezahlt${t.bezahltAm ? ` am ${datum(t.bezahltAm)}` : ""}` };
  if (t.zahlungsstatus === "cancelled" || t.zahlungsstatus === "superseded") return { text: "storniert", rot: true };
  if (t.rechnungUrl) return { text: `offen · zahlbar bis ${datum(t.zahlbarBis)}` };
  if (t.bestellRef || t.nr > 1) return { text: "Rechnung hängt — den Knopf noch einmal drücken", rot: true };
  return { text: "Rechnung folgt mit der Annahme" };
}
function KapitalAngebotBlock({ a, aktion, busy, kopieren }: {
  a: KapitalAngebot; busy: string | null; kopieren: (t: string) => void;
  aktion: (schluessel: string, pfad: string, body: unknown, methode?: string) => Promise<any>;
}) {
  const [offen, setOffen] = useState<"buergschaft" | "auszahlung" | null>(null);
  const [form, setForm] = useState<{ datum: string; beleg: string }>({ datum: "", beleg: "" });
  // E-512: Ruhetage eintragen (eigenes Formular, damit die Knöpfe oben unberührt bleiben).
  const [ruhenOffen, setRuhenOffen] = useState(false);
  const [rf, setRf] = useState<{ grund: string; von: string; bis: string; text: string }>({ grund: "", von: "", bis: "", text: "" });
  // E-540: Prüfvorbehalt — welches Formular offen ist, die Eingaben und die letzte Meldung (bleibt an der Karte stehen).
  const [entscheid, setEntscheid] = useState<"annehmen" | "ablehnen" | "email" | null>(null);
  // E-580: mit der Ablehnung gleich „Nicht mehr kontaktieren“ (Vorschlag: an, Grund „Auftrag nach Prüfung abgelehnt“, Worte = Ablehnungsgrund).
  const [abl, setAbl] = useState<{ grund: string; informieren: boolean; sperre: boolean; sperreArt: string; sperreText: string }>({ grund: "", informieren: true, sperre: true, sperreArt: "abgelehnt_pruefung", sperreText: "" });
  const [neueMail, setNeueMail] = useState("");
  const [ergebnis, setErgebnis] = useState<{ rot: boolean; text: string } | null>(null);
  // E-550: Prüfung vor dem Auftrag — welches Formular offen ist, der interne Grund und der Text zum Kopieren aus der letzten Antwort.
  const [anfrageForm, setAnfrageForm] = useState<"freigeben" | "ablehnen" | null>(null);
  // Nachbesserung (Gegenprüfung Recht): „Ablehnen“ nur mit sachlichem Grund aus der Auswahl (bei „Sonstiges“ mit Notiz) — bleibt intern.
  const [anfrageGrundArt, setAnfrageGrundArt] = useState("");
  const [anfrageGrund, setAnfrageGrund] = useState("");
  const [anfrageText, setAnfrageText] = useState<string | null>(null);
  const [kopiert, setKopiert] = useState<string | null>(null);
  const an = a.anfrage ?? null;
  const kopierText = anfrageText ?? an?.entwurfText ?? null;
  const anfrageEntscheiden = async (art: "freigeben" | "ablehnen") => {
    setErgebnis(null); setAnfrageText(null); setKopiert(null);
    const r = await aktion(`kaf${art}${a.id}`, `/admin/global/angebote/${a.id}/kapital-anfrage-${art}`, art === "ablehnen" ? { grundArt: anfrageGrundArt, notiz: anfrageGrund.trim() } : {});
    setErgebnis(r.ok ? { rot: r.entwurf?.ok === false && !r.schon, text: String(r.meldung || "Gespeichert.") } : { rot: true, text: `Nicht gespeichert: ${r.error || "unbekannter Fehler"}` });
    if (r.ok) { setAnfrageForm(null); setAnfrageGrundArt(""); setAnfrageGrund(""); if (r.entwurf?.text) setAnfrageText(String(r.entwurf.text)); }
  };
  const grundBereit = !!anfrageGrundArt && (anfrageGrundArt !== "Sonstiges" || anfrageGrund.trim().length >= 5);
  const textKopieren = async (t: string) => {
    try { await navigator.clipboard.writeText(t); setKopiert(ANFRAGE_WORTE.kopiert); } catch { setKopiert(ANFRAGE_WORTE.nichtKopiert); }
  };
  const llc = a.kapital.llc; const g = a.gebuehren; const ru = a.ruhen ?? null;
  const ruGrund = ru?.gruende.find((x) => x.key === rf.grund) ?? null;
  const heute = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
  // E-432: Fassung C bringt eigene Knopftexte mit — sonst die der Fassung B.
  const knoepfe = KAPITAL_KNOEPFE.map((x) => ({ ...x, ...(a.knopfTexte?.[x.art] ?? {}) }));
  const k = knoepfe.find((x) => x.art === offen);
  const pr = a.pruefung ?? null;
  const ausweich = llc && (llc.alternative1 || llc.alternative2) ? ` · Ausweichnamen: ${[llc.alternative1, llc.alternative2].filter(Boolean).join(" · ")}` : "";
  // E-540: ein unterschriebener Auftrag ist kein „Vertragsentwurf“ — eingereicht, abgelehnt und verfallen zeigen ihn unverändert.
  const vertragText = a.status === "eingereicht" || (pr && a.status !== "angenommen") ? PRUEF_WORTE.pdfAuftrag
    : a.status === "angenommen" && pr ? (pr.rueckfall ? PRUEF_WORTE.pdfAuftrag : PRUEF_WORTE.pdfAngenommen)
    : a.status === "angenommen" ? "Vertrag mit Annahmevermerk (PDF)" : "Vertragsentwurf (PDF)";
  const nichtZugestellt = !!pr?.eingangZustellung && pr.eingangZustellung !== "zugestellt";
  const alteMail = (pr?.email ?? a.kunde.email ?? "").trim().toLowerCase();
  const mailNeu = neueMail.trim().toLowerCase();
  const entscheiden = async (schluessel: string, pfad: string, body: unknown) => {
    setErgebnis(null);
    const r = await aktion(schluessel, pfad, body);
    setErgebnis(r.ok ? { rot: r.warnung === true || PRUEF_WARNUNG.test(String(r.meldung ?? "")), text: String(r.meldung || "Gespeichert.") } : { rot: true, text: `Nicht gespeichert: ${r.error || "unbekannter Fehler"}` });
    if (r.ok) setEntscheid(null);
  };
  return (
    <section className={`cz-block cg-angebot cg-${a.status}`} data-angebot={a.ref} data-art="kapital">
      <header className="cg-angebot-kopf">
        <div>
          <h3>{a.kundeName} <span className="cg-ref">{a.ref} · Kapital-Angebot</span></h3>
          <p className="cm-klartext">{a.kapital.zeile}{g?.vereinbart && a.variante !== "privat" ? ` · später ${eur(g.buergschaftCents)} bei Bürgschaftszusage, ${eur(g.auszahlungCents)} bei Auszahlung` : ""} · gültig bis {datum(a.gueltigBis)} · {a.kunde.email}</p>
          {/* E-550: nach „Ablehnen“ der Anfrage ist das Angebot geschlossen — dann fehlt nichts mehr für eine Annahme. */}
          {a.fehlt.length > 0 && !an?.abgelehnt && <p className="cm-klartext cg-rot">Fehlt für die Annahme: {a.fehlt.join(" · ")}</p>}
          {a.status === "offen" && a.parameter?.pruefVorbehalt === true && <p className="cm-klartext" data-kapital-pruefung="an">{PRUEF_WORTE.schalterAn}</p>}
        </div>
        {/* E-550: die Marke nennt den Stand der Prüfung vor dem Auftrag — kurz (der ganze Satz steht im Block darunter) */}
        <span className={`cg-marke cg-marke-${a.status === "angenommen" ? "gestartet" : a.status === "offen" || a.status === "eingereicht" ? "offen" : "storniert"}`}>{pr?.statusText ?? (an && a.status === "offen" && an.stand !== "offen" && an.stand !== "angenommen" ? (an.stand === "eingereicht" ? an.statusText : an.statusText.split(" — ")[0]) : null) ?? STATUS_TEXT[a.status]}</span>
      </header>
      <div className="cg-links">
        {a.link && <span className="cg-linkzeile"><a href={a.link} target="_blank" rel="noreferrer" title="Vorschau — nimmt nicht an">Kundenseite (Vorschau)</a><button type="button" className="cg-knopf" onClick={() => kopieren(a.link!)}>Link kopieren</button></span>}
        <a href={a.vertragUrl} target="_blank" rel="noreferrer">{vertragText}</a>
        {a.pruefberichtUrl && <a href={a.pruefberichtUrl} target="_blank" rel="noreferrer">Prüfbericht (PDF){a.pruefbericht ? ` · Ampel ${a.pruefbericht.ampel}` : ""}</a>}
        {a.officeLink && <a href={a.officeLink}>Auftrag im Office ({a.auftragRef})</a>}
      </div>
      {/* Ungeöffnet steht schon als eigene Zeile am Angebot — die Karte kommt erst, wenn es einen Stand zu zeigen gibt. */}
      {a.status === "offen" && a.fortschritt && (a.fortschritt.begonnen || a.fortschritt.zuletztAm) && <PruefStandKarte f={a.fortschritt} name={a.kundeName} />}
      {ergebnis && <p className={`cm-klartext ${ergebnis.rot ? "cg-rot" : "cg-gut"}`} data-kapital-pruefung-meldung>{ergebnis.text}</p>}
      {a.status === "eingereicht" && (
        <div className="cg-annahme" data-kapital-pruefung="eingereicht">
          <p className="cm-klartext">Gesellschaft: {llc?.wunsch ?? "—"}{ausweich} · Bürgin {a.buergin.name}</p>
          {pr ? <p className={`cm-klartext${nichtZugestellt ? " cg-rot" : ""}`}>{pr.zeile}</p> : <p className="cm-klartext cg-rot">{PRUEF_WORTE.vermerkFehlt}</p>}
          {a.knoepfe.hinweis && <p className="cm-klartext cg-rot">{a.knoepfe.hinweis}</p>}
          <div className="cg-knoepfe cg-knoepfe-reihe">
            <span><button type="button" className="cg-knopf cg-knopf-haupt" data-knopf="kapital-annehmen" disabled={!pr || !!a.knoepfe.annehmen} aria-expanded={entscheid === "annehmen"} onClick={() => setEntscheid("annehmen")}>{PRUEF_WORTE.knopfAnnehmen}</button>{a.knoepfe.annehmen && <span className="cm-fein">{a.knoepfe.annehmen}</span>}</span>
            <span><button type="button" className="cg-knopf cg-knopf-storno" data-knopf="kapital-ablehnen" disabled={!pr || !!a.knoepfe.ablehnen} aria-expanded={entscheid === "ablehnen"} onClick={() => { setEntscheid("ablehnen"); setAbl({ grund: "", informieren: true, sperre: true, sperreArt: "abgelehnt_pruefung", sperreText: "" }); }}>{PRUEF_WORTE.knopfAblehnen}</button>{a.knoepfe.ablehnen && <span className="cm-fein">{a.knoepfe.ablehnen}</span>}</span>
            <span><button type="button" className="cg-knopf" data-knopf="kapital-email" disabled={!pr || !!a.knoepfe.email} aria-expanded={entscheid === "email"} onClick={() => { setEntscheid("email"); setNeueMail(alteMail); }}>{PRUEF_WORTE.knopfEmail}</button>{a.knoepfe.email && <span className="cm-fein">{a.knoepfe.email}</span>}</span>
          </div>
          {entscheid === "annehmen" && pr && !a.knoepfe.annehmen && (
            <div className="cg-form" data-form="kapital-annehmen">
              <p className="cm-fein">{pr.annehmenHinweis}</p>
              <div className="cg-form-knoepfe">
                <button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `kpa${a.id}`} onClick={() => void entscheiden(`kpa${a.id}`, `/admin/global/angebote/${a.id}/kapital-annehmen`, {})}>{PRUEF_WORTE.annehmenJa}</button>
                <button type="button" className="cg-knopf" onClick={() => setEntscheid(null)}>{PRUEF_WORTE.abbrechen}</button>
              </div>
            </div>
          )}
          {entscheid === "ablehnen" && pr && !a.knoepfe.ablehnen && (
            <div className="cg-form" data-form="kapital-ablehnen">
              <label>{PRUEF_WORTE.grundLabel}<textarea rows={2} value={abl.grund} onChange={(e) => setAbl({ ...abl, grund: e.target.value })} /></label>
              <label className="cg-haken"><input type="checkbox" checked={abl.informieren} onChange={(e) => setAbl({ ...abl, informieren: e.target.checked })} /> {PRUEF_WORTE.informieren}</label>
              {abl.informieren && (
                <blockquote data-vorschau="ablehnung" style={{ margin: 0, padding: "2px 0 2px 12px", borderLeft: "2px solid rgba(96, 165, 250, .35)", display: "grid", gap: 6 }}>
                  <p className="cm-fein">Betreff: {pr.ablehnungBetreff}</p>
                  {pr.ablehnungVorschau.map((t, i) => <p key={i} className="cm-fein">{t}</p>)}
                </blockquote>
              )}
              {/* E-580: „Nicht mehr kontaktieren“ gleich mit setzen — vorgeschlagen, abwählbar; Grund-Auswahl + Worte (leer = Ablehnungsgrund). */}
              <label className="cg-haken" data-form="kontakt-sperre-vorschlag"><input type="checkbox" checked={abl.sperre} onChange={(e) => setAbl({ ...abl, sperre: e.target.checked })} /> {KONTAKT_SPERRE_WORTE.pruefVorschlag}</label>
              {abl.sperre && (
                <div className="cg-form" data-form="kontakt-sperre" style={{ marginTop: 0 }}>
                  <label>{KONTAKT_SPERRE_WORTE.grundLabel}
                    <select value={abl.sperreArt} onChange={(e) => setAbl({ ...abl, sperreArt: e.target.value })}>
                      {KONTAKT_SPERRE_GRUENDE.map((g) => <option key={g.key} value={g.key}>{g.text}</option>)}
                    </select>
                  </label>
                  <label>{KONTAKT_SPERRE_WORTE.textLabel}<textarea rows={2} value={abl.sperreText} placeholder="Leer = derselbe Text wie der Ablehnungsgrund oben" onChange={(e) => setAbl({ ...abl, sperreText: e.target.value })} /></label>
                  <p className="cm-fein">{KONTAKT_SPERRE_WORTE.pruefVorschlagHinweis}</p>
                </div>
              )}
              <p className="cm-fein">{PRUEF_WORTE.ablehnenHinweis}</p>
              <div className="cg-form-knoepfe">
                <button type="button" className="cg-knopf cg-knopf-storno" disabled={busy === `kpx${a.id}` || abl.grund.trim().length < 5 || (abl.sperre && (abl.sperreText.trim() || abl.grund.trim()).length < SPERRE_TEXT_MIN)} onClick={() => void entscheiden(`kpx${a.id}`, `/admin/global/angebote/${a.id}/kapital-ablehnen`, { grund: abl.grund.trim(), kundeInformieren: abl.informieren, ...(abl.sperre ? { kontaktSperre: { grundArt: abl.sperreArt, grundText: abl.sperreText.trim() || abl.grund.trim() } } : {}) })}>{PRUEF_WORTE.ablehnenJa}</button>
                <button type="button" className="cg-knopf" onClick={() => setEntscheid(null)}>{PRUEF_WORTE.abbrechen}</button>
              </div>
              {abl.grund.trim().length < 5 && <p className="cm-fein">Noch {5 - abl.grund.trim().length} Zeichen.</p>}
              {abl.grund.trim().length >= 5 && abl.sperre && (abl.sperreText.trim() || abl.grund.trim()).length < SPERRE_TEXT_MIN && <p className="cm-fein">Für „Nicht mehr kontaktieren“ bitte den Grund in Worten (mindestens {SPERRE_TEXT_MIN} Zeichen) — oder den Haken abwählen.</p>}
            </div>
          )}
          {entscheid === "email" && pr && !a.knoepfe.email && (
            <div className="cg-form" data-form="kapital-email">
              <label>{PRUEF_WORTE.emailLabel}<input type="email" inputMode="email" autoComplete="off" value={neueMail} onChange={(e) => setNeueMail(e.target.value)} /></label>
              <p className="cm-fein">{PRUEF_WORTE.emailHinweis}</p>
              <div className="cg-form-knoepfe">
                <button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `kpm${a.id}` || !emailGueltig(mailNeu) || mailNeu === alteMail} onClick={() => void entscheiden(`kpm${a.id}`, `/admin/global/angebote/${a.id}/kapital-email`, { email: mailNeu })}>{PRUEF_WORTE.emailJa}</button>
                <button type="button" className="cg-knopf" onClick={() => setEntscheid(null)}>{PRUEF_WORTE.abbrechen}</button>
              </div>
            </div>
          )}
        </div>
      )}
      {/* E-550: Prüfung vor dem Auftrag — der Kunde hat zur Prüfung eingereicht (keine Bestellung); du gibst frei oder lehnst ab. */}
      {an && (
        <div className="cg-annahme cg-anfrage" data-kapital-anfrage={an.stand}>
          <p className="cm-klartext"><b>{ANFRAGE_WORTE.titel}</b> · {an.statusText}</p>
          {an.zeile && <p className={`cm-klartext${an.stand === "eingereicht" && a.status === "offen" && /überfällig|heute fällig/.test(an.zeile) ? " cg-rot" : ""}`} data-anfrage-zeile>{an.zeile}</p>}
          {an.freigegeben && (() => { const e = anfrageEntwurf(an.freigegeben.entwurf); return <p className="cm-klartext cg-gut" data-anfrage-freigegeben>{an.freigegeben.zeile}{e && <span className={e.rot ? "cg-rot" : undefined}> · {e.text}</span>}</p>; })()}
          {an.abgelehnt && (() => { const e = anfrageEntwurf(an.abgelehnt.entwurf); return <p className="cm-klartext" data-anfrage-abgelehnt>{an.abgelehnt.zeile}{e && <span className={e.rot ? "cg-rot" : undefined}> · {e.text}</span>}</p>; })()}
          {(an.auswahl || an.angaben) && (
            <div className="cg-zwei cg-anfrage-zwei">
              {an.auswahl && <div><h4>{ANFRAGE_WORTE.auswahl}</h4><dl className="cg-anfrage-daten">{an.auswahl.zeilen.map((z) => <div key={z.label}><dt>{z.label}</dt><dd>{z.wert}</dd></div>)}</dl></div>}
              {an.angaben && <div><h4>{ANFRAGE_WORTE.angaben}</h4><dl className="cg-anfrage-daten">{an.angaben.map((z) => <div key={z.label}><dt>{z.label}</dt><dd>{z.wert}</dd></div>)}</dl></div>}
            </div>
          )}
          {an.am && (
            <p className={`cm-fein${an.stand === "eingereicht" && !an.eingangMailAm && an.eingangVersuche > 0 ? " cg-rot" : ""}`} data-anfrage-eingang>
              Eingangsmail an den Kunden {an.eingangMailAm ? `raus ${datumZeit(an.eingangMailAm)}` : an.eingangVersuche > 0 ? `NICHT raus${an.eingangFehler ? ` (${an.eingangFehler})` : ""} — Versuch ${an.eingangVersuche} von drei` : "folgt"}
              {" · "}Aufgabe {an.aufgabeAm ? "angelegt" : "folgt"} · Mail an js@ {an.pruefMailAm ? "raus" : (an.pruefMailVersuche ?? 0) > 0 ? `NICHT raus — Versuch ${an.pruefMailVersuche} von drei` : "folgt"}{an.erinnertAm ? ` · erinnert ${datumZeit(an.erinnertAm)}` : ""} · IP {an.ip || "—"}
            </p>
          )}
          {an.stand === "eingereicht" && a.status === "offen" && an.pruefListe && <p className="cm-fein cg-anfrage-pruefliste" data-anfrage-pruefliste>{an.pruefListe}</p>}
          {an.stand === "eingereicht" && (
            <div className="cg-knoepfe cg-knoepfe-reihe">
              <span><button type="button" className="cg-knopf cg-knopf-haupt cg-bg-haupt" data-knopf="kapital-anfrage-freigeben" disabled={!!a.knoepfe.anfrageFreigeben} aria-expanded={anfrageForm === "freigeben"} onClick={() => setAnfrageForm("freigeben")}>{ANFRAGE_WORTE.knopfFreigeben}</button>{a.knoepfe.anfrageFreigeben && <span className="cm-fein">{a.knoepfe.anfrageFreigeben}</span>}</span>
              <span><button type="button" className="cg-knopf cg-knopf-storno cg-bg-storno" data-knopf="kapital-anfrage-ablehnen" disabled={!!a.knoepfe.anfrageAblehnen} aria-expanded={anfrageForm === "ablehnen"} onClick={() => { setAnfrageForm("ablehnen"); setAnfrageGrundArt(""); setAnfrageGrund(""); }}>{ANFRAGE_WORTE.knopfAblehnen}</button>{a.knoepfe.anfrageAblehnen && <span className="cm-fein">{a.knoepfe.anfrageAblehnen}</span>}</span>
            </div>
          )}
          {anfrageForm === "freigeben" && an.stand === "eingereicht" && !a.knoepfe.anfrageFreigeben && (
            <div className="cg-form" data-form="kapital-anfrage-freigeben">
              <p className="cm-fein">{an.freigebenHinweis}</p>
              <div className="cg-form-knoepfe">
                <button type="button" className="cg-knopf cg-knopf-haupt cg-bg-haupt" disabled={busy === `kaffreigeben${a.id}`} onClick={() => void anfrageEntscheiden("freigeben")}>{ANFRAGE_WORTE.freigebenJa}</button>
                <button type="button" className="cg-knopf" onClick={() => setAnfrageForm(null)}>{ANFRAGE_WORTE.abbrechen}</button>
              </div>
            </div>
          )}
          {anfrageForm === "ablehnen" && an.stand === "eingereicht" && !a.knoepfe.anfrageAblehnen && (
            <div className="cg-form" data-form="kapital-anfrage-ablehnen">
              <label>{ANFRAGE_WORTE.grundLabel}
                <select value={anfrageGrundArt} onChange={(e) => setAnfrageGrundArt(e.target.value)} data-anfrage-grund required>
                  <option value="">{ANFRAGE_WORTE.grundWaehlen}</option>
                  {(an.ablehnGruende ?? []).map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </label>
              <label>{ANFRAGE_WORTE.notizLabel}<textarea rows={2} maxLength={400} value={anfrageGrund} onChange={(e) => setAnfrageGrund(e.target.value)} /></label>
              <p className="cm-fein">{an.ablehnenHinweis}</p>
              <div className="cg-form-knoepfe">
                <button type="button" className="cg-knopf cg-knopf-storno cg-bg-storno" disabled={busy === `kafablehnen${a.id}` || !grundBereit} onClick={() => void anfrageEntscheiden("ablehnen")}>{ANFRAGE_WORTE.ablehnenJa}</button>
                <button type="button" className="cg-knopf" onClick={() => setAnfrageForm(null)}>{ANFRAGE_WORTE.abbrechen}</button>
              </div>
            </div>
          )}
          {kopierText && (
            <div className="cg-form cg-anfrage-kopie" data-anfrage-kopie>
              <label>{ANFRAGE_WORTE.kopierTitel}<textarea readOnly rows={9} value={kopierText} onFocus={(e) => e.currentTarget.select()} /></label>
              <div className="cg-form-knoepfe"><button type="button" className="cg-knopf" onClick={() => void textKopieren(kopierText)}>{ANFRAGE_WORTE.kopieren}</button></div>
              {kopiert && <p className="cm-fein" role="status">{kopiert}</p>}
            </div>
          )}
        </div>
      )}
      {a.status === "angenommen" && (
        <div className="cg-annahme" data-kapital-teile={a.teile.length}>
          <p className="cm-klartext"><b>Gesellschaft: {llc?.wunsch ?? "—"}</b>{ausweich} · Bürgin {a.buergin.name}</p>
          <p className="cm-klartext">Angenommen am {datumZeit(a.angenommenAm)} · IP {a.ip ?? "—"} · Prüfsumme {a.textHash?.slice(0, 16)}…{a.garantieAufgehoben ? ` · ${a.garantieAufgehoben}` : g?.garantieWochen ? ` · Garantie (Ziffer 4): Finanzierung binnen ${g.garantieWochen} Wochen ab Auftrag, sonst alles zurück — Frist ruht ohne Zahlung oder Unterlagen` : ""}</p>
          {/* E-540: angenommen nach Prüfung — die Auftragsbestätigung ist die Annahme und muss bis zum Ende der Bindung ankommen.
              Gegenlese M1: der Stand der KUNDENMAIL laut Akte (pr.auftragMailAm/-Fehler), nicht bestaetigungMailAm (Marke der Mail an js@). */}
          {pr && (
            <p className={`cm-klartext${!pr.auftragMailAm || pr.zuSpaetAm || pr.rueckfall ? " cg-rot" : ""}`} data-kapital-pruefung="angenommen">
              Mit Prüfung: Auftrag vom {datumZeit(pr.eingereichtAm)}{pr.von ? `, angenommen durch ${pr.von}` : ""} · Auftragsbestätigung {pr.zuSpaetAm
                ? `kam NICHT bis ${datum(pr.bindungBis)} an — kein Vertrag; die Aufgabe „Annahme kam nicht rechtzeitig an“ liegt bei dir`
                : pr.auftragMailAm ? `raus ${datumZeit(pr.auftragMailAm)}`
                : `NICHT raus${pr.auftragMailFehler ? ` (${pr.auftragMailFehler})` : ""} — sie muss bis ${datum(pr.bindungBis)} beim Kunden ankommen („Auftragsmail nachholen“ im Office)`}{pr.rueckfall ? ` · ${pr.rueckfall}` : ""}
            </p>
          )}
          {/* Gegenlese D3: „Nachholen“ am Kapital-Auftrag mit Prüfvermerk (dieselbe Route wie am Firmenangebot) — Akte, Rechnung, Auftragsbestätigung.
              Gegenlese 2: nur mit Prüfvermerk — ohne ihn bleibt die Karte wie vorher (Fassung B und C ohne Schalter). */}
          {pr && (a.nacharbeitFehler || !a.auftragRef) && !pr.zuSpaetAm && (
            <p className={`cm-klartext${a.nacharbeitFehler ? " cg-rot" : ""}`}>{a.nacharbeitFehler ? `Nach der Annahme hing etwas: ${a.nacharbeitFehler}` : "Akte und Rechnung stehen noch nicht."} <button type="button" className="cg-knopf" data-knopf="kapital-nachholen" disabled={busy === `nach${a.id}`} onClick={async () => {
              setErgebnis(null);
              const r = await aktion(`nach${a.id}`, `/admin/global/angebote/${a.id}/nachholen`, {});
              setErgebnis(r.ok ? { rot: /nicht raus/i.test(String(r.meldung ?? "")), text: String(r.meldung || "Nachgeholt.") } : { rot: true, text: `Nicht nachgeholt: ${r.error || "unbekannter Fehler"}` });
            }}>Nachholen</button></p>
          )}
          <div className="cm-tab-halter"><table className="cm-tab cg-teile">
            <thead><tr><th>Teil</th><th>Posten</th><th>Betrag</th><th>Stand</th><th>Rechnung</th></tr></thead>
            <tbody>
              {a.teile.map((t) => { const st = kapitalTeilStand(t); return (
                <tr key={t.nr} data-teil={t.nr}>
                  <td>{t.nr}</td>
                  <td><b>{t.titel}</b>{t.ereignisAm ? <span className="cm-klartext">{t.nr === 2 ? (a.knopfTexte?.buergschaft?.ereignis ?? "zugesagt") : "ausgezahlt"} am {datum(t.ereignisAm)}</span> : null}</td>
                  <td>{eur(t.betragCents)}</td>
                  <td className={st.rot ? "cg-rot" : undefined}>{st.text}</td>
                  <td>{t.rechnungUrl ? <a href={t.rechnungUrl} target="_blank" rel="noreferrer">{t.rechnungsnummer ?? "Rechnung"}</a> : "—"}{t.verwendungszweck ? <span className="cm-klartext">Zweck {t.verwendungszweck}</span> : null}{t.zahlungsseite && t.rechnungUrl ? <span className="cm-klartext"><a href={t.zahlungsseite} target="_blank" rel="noreferrer">Zahlungsseite</a></span> : null}</td>
                </tr>); })}
            </tbody>
          </table></div>
          <div className="cg-knoepfe cg-knoepfe-reihe">
            {knoepfe.map((x) => { const grund = a.knoepfe[x.art] ?? null; const ohneRechnung = "ohneRechnung" in x && !!x.ohneRechnung; const teil = ohneRechnung ? undefined : a.teile.find((t) => t.nr === x.nr); const nochmal = !!teil && !teil.rechnungUrl && !teil.entfallenAm; return (
              <span key={x.art}><button type="button" className="cg-knopf cg-knopf-haupt" data-knopf={x.art} disabled={!!grund} onClick={() => { setOffen(x.art); setForm({ datum: teil?.ereignisAm ?? heute, beleg: "" }); }}>{x.knopf}{g && !ohneRechnung ? ` → Rechnung ${eur(g[x.cents])}` : ""}{nochmal ? " (fortsetzen)" : ""}</button>{grund && <span className="cm-fein">{grund}</span>}</span>
            ); })}
          </div>
          {k && (
            <div className="cg-form" data-form={k.art}>
              <div className="cg-raster">
                <label>{k.datum}<input type="date" max={heute} value={form.datum} onChange={(e) => setForm({ ...form, datum: e.target.value })} /></label>
                <label>Beleg (intern, freiwillig)<input value={form.beleg} placeholder="z. B. Institut und Zusage per Mail vom …" onChange={(e) => setForm({ ...form, beleg: e.target.value })} /></label>
              </div>
              <p className="cm-fein" title={k.hinweis}>{"ohneRechnung" in k && k.ohneRechnung ? k.hinweis : a.variante === "privat" ? `Legt Teil ${k.nr} an und stellt die Rechnung (Endpreis, Privatperson). Keine Kundenmail — du bekommst Aufgabe und Mail mit dem Zahlungslink.` : `Legt Teil ${k.nr} an und stellt die Rechnung (Reverse Charge wie Teil 1). Keine Kundenmail — du bekommst Aufgabe und Mail mit dem Zahlungslink.`}</p>
              <div className="cg-form-knoepfe"><button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `kg${a.id}${k.art}` || !form.datum} onClick={async () => { const r = await aktion(`kg${a.id}${k.art}`, `/admin/global/angebote/${a.id}/kapital/${k.art}`, form); if (r.ok) setOffen(null); }}>{"ohneRechnung" in k && k.ohneRechnung ? "Eintragen" : "Rechnung stellen"}</button><button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button></div>
            </div>
          )}
          {ru && !a.garantieAufgehoben && (
            <div className="cg-ruhen" data-ruhen={ru.hemmungTage}>
              <p className="cm-klartext"><b>Garantiefrist:</b> {ru.fristBeginn ? `${datum(ru.fristBeginn)} bis ${datum(ru.fristEnde)}` : "läuft noch nicht"} · Ruhetage bisher {ru.hemmungTage}{ru.bisher ? ` (gezählt bis ${datum(ru.bisher)})` : ""}{ru.erweitert ? " · Vertrag mit Behörden- und Warteklausel (E-512)" : ""}</p>
              <span><button type="button" className="cg-knopf" data-knopf="ruhen" disabled={!!ru.sperre} onClick={() => { setRuhenOffen(true); setRf({ grund: ru.gruende[0]?.key ?? "", von: "", bis: "", text: "" }); }}>Ruhetage eintragen</button>{ru.sperre && <span className="cm-fein">{ru.sperre}</span>}</span>
              {ruhenOffen && !ru.sperre && (
                <div className="cg-form" data-form="ruhen">
                  <div className="cg-raster">
                    <label>Grund (nur, was im Vertrag steht)<select value={rf.grund} onChange={(e) => setRf({ ...rf, grund: e.target.value })}>{ru.gruende.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}</select></label>
                    <label>Beginn<input type="date" max={heute} value={rf.von} onChange={(e) => setRf({ ...rf, von: e.target.value })} /></label>
                    <label>Ende (Eingang/Bescheid — leer = läuft noch)<input type="date" max={heute} value={rf.bis} onChange={(e) => setRf({ ...rf, bis: e.target.value })} /></label>
                    <label>Worauf wurde gewartet? (mit Beleg)<input value={rf.text} placeholder="z. B. Bitte um Zwischenzahlen per Mail vom 13.11." onChange={(e) => setRf({ ...rf, text: e.target.value })} /></label>
                  </div>
                  {ruGrund && <p className="cm-fein">{ruGrund.hinweis} Der Tag des Eingangs zählt nicht mehr mit; schon gezählte Tage zählen nie doppelt. Keine Mail an den Kunden.</p>}
                  <div className="cg-form-knoepfe"><button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `kr${a.id}` || !rf.grund || !rf.von || rf.text.trim().length < 20} onClick={async () => { const r = await aktion(`kr${a.id}`, `/admin/global/angebote/${a.id}/kapital-ruhen`, rf); if (r.ok) setRuhenOffen(false); }}>Ruhetage eintragen</button><button type="button" className="cg-knopf" onClick={() => setRuhenOffen(false)}>Abbrechen</button></div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
      {/* E-540: nach „Ablehnen“ bzw. dem Verfall nach sieben Tagen die Zeile des Servers statt „Zurückgezogen am …“. */}
      {/* E-550: nach „Ablehnen“ der Anfrage steht die Zeile oben im Block der Prüfung vor dem Auftrag (nicht doppelt). */}
      {a.status === "zurueckgezogen" && !an?.abgelehnt && (pr?.ergebnisZeile
        ? <p className="cm-klartext" data-kapital-pruefung={pr.ergebnis ?? undefined}>{pr.ergebnisZeile}</p>
        : <p className="cm-klartext">Zurückgezogen am {datum(a.zurueckgezogenAm)}: {a.zurueckgezogenGrund}</p>)}
      {a.status === "zurueckgezogen" && pr?.ergebnis === "abgelehnt" && pr.mitteilen && !pr.mitgeteiltAm && pr.mitteilungFehler && <p className="cm-klartext cg-rot">{PRUEF_WORTE.mitteilungNicht(pr.mitteilungFehler)}</p>}
      <AufrufBlock x={a.aufrufe} />
      {a.verlauf.length > 0 && (
        <details className="cg-verlauf"><summary>Verlauf ({a.verlauf.length})</summary>
          <ul>{a.verlauf.slice().reverse().map((v, i) => <li key={i}><span className="cm-wann">{datumZeit(v.am)} · {v.wer}</span> {v.was}</li>)}</ul>
        </details>
      )}
    </section>
  );
}

const STATUS_TEXT: Record<Angebot["status"], string> = { offen: "Wartet auf Annahme", angenommen: "Angenommen", zurueckgezogen: "Zurückgezogen", abgelaufen: "Abgelaufen", eingereicht: "Eingereicht — bitte prüfen" };
// E-IT-G (08.10.2026): „Geburtsdatum (JJJJ-MM-TT)“ als Freitext ist raus — es steht als eigenes Bauteil darunter.
const KUNDE_FELDER: [string, string][] = [["anrede", "Anrede"], ["vorname", "Vorname"], ["nachname", "Nachname"], ["strasse", "Straße"], ["plz", "PLZ"], ["ort", "Ort"], ["land", "Land (DE/AT/CH)"], ["email", "E-Mail"], ["telefon", "Telefon"]];
const PARAM_FELDER: [string, string, "euro" | "zahl"][] = [["teil1Cents", "Teil 1 „Gründung“ (€)", "euro"], ["teil2Cents", "Teil 2 „Kapital-Begleitung“ (€)", "euro"], ["fristWochen", "Frist in Wochen", "zahl"], ["erstattungTage", "Erstattung binnen Tagen", "zahl"], ["teil2ZielTage", "Zahlungsziel Teil 2 (Tage)", "zahl"], ["kapitalZielUsd", "Garantierter Kreditrahmen (USD)", "zahl"], ["kartenZiel", "Garantierte Karten (Anzahl)", "zahl"], ["buergschaftUsd", "Bürgschaft höchstens (USD)", "zahl"]];

/** Wer hat den persönlichen Link wann, wie oft und wo geöffnet — und wurde Justin benachrichtigt? */
function AufrufBlock({ x }: { x: Aufrufe | null }) {
  if (!x) return <div className="cg-aufrufe" data-aufrufe="fehlt"><p className="cm-fein">Aufrufe gerade nicht ladbar — Seite neu laden.</p></div>;
  const kopf = x.geloescht && x.gesamt === 0
    ? "Aufrufe gelöscht — 90 Tage nach Abschluss"
    : x.geoeffnet > 0
      ? `Geöffnet: ${x.geoeffnet}×${x.kundeZuletzt ? ` (zuletzt ${x.kundeZuletzt.amText})` : ""}`
      : x.kundeAufrufe > 0 ? "Seite noch nicht geöffnet" : "Noch nicht geöffnet";
  const neben = [
    x.vertragPdf ? `Vertrag-PDF ${x.vertragPdf}×` : null,
    x.pruefberichtPdf ? `Prüfbericht-PDF ${x.pruefberichtPdf}×` : null,
    x.besuche > 1 ? `${x.besuche} Besuche` : null,
    x.intern ? `dazu ${x.intern}× du/Team` : null,
    x.automatisch ? `${x.automatisch}× automatisch` : null,
  ].filter(Boolean);
  const letzteMeldung = x.liste.find((z) => z.gemeldet) ?? null;
  return (
    <div className="cg-aufrufe" data-aufrufe-geoeffnet={x.geoeffnet} data-aufrufe-geloescht={x.geloescht ? "ja" : undefined}>
      <p className="cg-aufruf-kopf"><b className={x.kundeAufrufe > 0 ? "cg-gut" : undefined}>{kopf}</b>{neben.length > 0 && <span className="cm-fein"> · {neben.join(" · ")}</span>}</p>
      {x.kundeZuletzt && <p className="cm-klartext">Kunde zuletzt: {x.kundeZuletzt.amText} · {x.kundeZuletzt.art} · {x.kundeZuletzt.geraet} · {x.kundeZuletzt.ort}</p>}
      {x.lesen && x.lesen.length > 0 && (
        <details className="cg-verlauf cg-aufruf-liste" open>
          <summary>Gelesen ({x.lesen.length} Besuch{x.lesen.length === 1 ? "" : "e"})</summary>
          <ul className="cg-lese-liste">
            {x.lesen.map((l, i) => (
              <li key={i} className="cm-klartext"><b>{l.amText}</b> · {l.dauer} aktiv · {l.geraet} · {l.ort}{l.abschnitte && <><br /><span className="cm-fein">{l.abschnitte}</span></>}</li>
            ))}
          </ul>
        </details>
      )}
      {letzteMeldung && <p className="cm-fein">Letzte Meldung an dich: {letzteMeldung.amText} — {letzteMeldung.meldung ?? "läuft gerade"}</p>}
      {x.liste.length > 0 && (
        <details className="cg-verlauf cg-aufruf-liste">
          <summary>Alle Aufrufe ({x.gesamt}{x.gesamt > x.liste.length ? `, hier die letzten ${x.liste.length}` : ""})</summary>
          <div className="cm-tab-halter"><table className="cm-tab cg-aufruf-tab">
            <thead><tr><th>Zeit (Berlin)</th><th>Art</th><th>Gerät</th><th>Ort</th><th>Wer</th></tr></thead>
            <tbody>
              {x.liste.map((z) => (
                <tr key={z.id} className={z.kunde ? "cg-aufruf-kunde" : undefined}>
                  <td>{z.amText}{z.gemeldet && <span className="cm-fein" title={z.meldung ?? undefined}> · gemeldet</span>}</td>
                  <td>{z.art}{z.antwort != null && z.antwort >= 400 && <span className="cg-rot"> (Antwort {z.antwort})</span>}</td>
                  <td>{z.geraet}</td>
                  <td>{z.ort}{z.ip && <span className="cm-fein"> · IP {z.ip}</span>}</td>
                  <td>{z.wer}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </details>
      )}
      <p className="cm-fein" title="Deine eigenen Aufrufe zählen als „du“ und lösen nichts aus. Ort nur laut Netzbetreiber. Die gekürzte IP steht nur hier, nicht in Aufgabe und Mail.">Erster Kundenbesuch und jeder neue nach 30 Min. Pause: Aufgabe + Mail an js@fiaon.com. Nach jedem Besuch: Lesebericht per Mail.</p>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// E-301 — DER BLOCK EINES FIRMENANGEBOTS
// ═══════════════════════════════════════════════════════════════════════════
type FirmaTeil = {
  id: number; nr: number; titel: string; betragCents: number; faelligkeit: "sofort" | "monatlich" | "umsatz" | "verkauf" | string; faelligAm: string | null; zeitraum: string | null;
  bestellRef: string | null; verwendungszweck: string | null; rechnungsnummer: string | null; zahlungsstatus: string | null; zahlbarBis: string | null; bezahltAm: string | null;
  entfallenAm: string | null; entfallenGrund: string | null; bemessungCents: number | null; rechnungUrl: string | null; rechnungKnopf: string | null;
  /** „gesellschafter“ = Verkauf durch Gesellschafter: keine Rechnung an die Firma (Ziffer 12 Absatz 5). */
  schuldner?: string | null;
};
type FirmaKnoepfe = { shopLive?: string | null; freigabe: string | null; aendern: string | null; bedingungen: string | null; kapital: string | null; hemmung: string | null; garantiefall: string | null; umsatz: string | null; verkauf: string | null; kuendigung: string | null; kuendigungOrdentlich?: string | null };
type FirmaAngebot = {
  art: "firma"; id: number; ref: string; status: Angebot["status"]; fassung: string; kundeName: string; vertreter: string; email: string;
  kunde: { firma: { name: string; uid: string; registernummer: string; strasse: string; plz: string; ort: string }; vertretung: { funktion: string } };
  parameter: { startCents: number; monatCents: number; mindestMonate: number; verlaengerungMonate: number; kuendigungMonate: number; umsatzSatzProzent: number; umsatzSchwelleCents: number; verkaufSatzProzent: number; kapitalUsd: number; garantieMonate: number; budgetSpaetestensMonate?: number };
  buergin: Buergin; fehlt: string[]; annahmeBereit: boolean; versandSperre: string | null;
  freigaben: { anwalt?: { name: string; am: string; textHash?: string } | null; bedingungenErfuelltAm?: string | null; kuendigung?: { am: string; zum: string; seite?: "auftraggeberin" | "fiaon"; art?: "ordentlich" | "ausserordentlich"; garantieEntfaellt?: boolean } | null; verkauf?: { am: string; endetUmsatz?: boolean } | null };
  gueltigBis: string; link: string | null; vertragUrl: string;
  /** Nachprüfung 08.10.2026: Versand gesperrt und Stufe unter „Inhaber“ — den Link sieht dann nur Justin. */
  linkNurInhaber?: boolean; pruefberichtUrl: string | null; anlage1Url: string; anlage1Pruefsumme: string; pruefsummeJetzt: string;
  compliance: { ampel: string; titel: string; bereiche: number } | null;
  angenommenAm: string | null; ip: string | null; textHash: string | null; starttag: string | null; startWahl: string | null; auftragRef: string | null; officeLink: string | null;
  /** Runde 2: Tag „Shop live“ (= Starttag des Wachstumsbudgets), Garantie ab Annahme (Fassung C), gespeicherte Unterschrift. */
  shopLiveAm?: string | null; garantieAbAnnahme?: boolean;
  /** Runde 3 (Fassung D): nur die Auszahlung erfüllt die Garantie; spätester Starttag des Wachstumsbudgets (Ziffer 10 Absatz 2). */
  garantieNurAuszahlung?: boolean; spaetesterStart?: string | null;
  unterschrift?: { art: "gezeichnet" | "getippt"; name: string | null; am: string | null; ip: string | null } | null;
  laufzeitEnde: string | null; kuendigungSpaetestens: string | null;
  garantie: { bedingungenErfuelltAm: string | null; fristBeginn: string | null; fristEnde: string | null; ruhtTage: number; erfuelltAm: string | null; betragUsd: number | null; erstattungAusgeloestAm: string | null; erstattungCents: number | null; erstattetAm: string | null; erstattungNotiz: string | null };
  summen: { gestellt: number; bezahlt: number }; teile: FirmaTeil[]; knoepfe: FirmaKnoepfe; nacharbeitFehler: string | null;
  zurueckgezogenAm: string | null; zurueckgezogenGrund: string | null; verlauf: { am: string; wer: string; was: string }[];
  aufrufe: Aufrufe | null; startgespraech: Angebot["startgespraech"];
};
type FirmaForm = "shoplive" | "buergin" | "anwalt" | "bedingungen" | "kapital" | "hemmung" | "garantiefall" | "ueberwiesen" | "umsatz" | "verkauf" | "kuendigung" | "zurueck";

function teilStand(t: FirmaTeil): { text: string; rot?: boolean } {
  if (t.entfallenAm) return { text: `entfallen — ${t.entfallenGrund ?? ""}`, rot: true };
  if (t.schuldner === "gesellschafter") return { text: "vorgemerkt — Gesellschafter schulden, keine Rechnung (Justin klärt)" };
  if (t.zahlungsstatus === "paid") return { text: `bezahlt${t.bezahltAm ? ` am ${datum(t.bezahltAm)}` : ""}` };
  if (t.zahlungsstatus === "cancelled" || t.zahlungsstatus === "superseded") return { text: "storniert", rot: true };
  // Eine Rechnung steht erst ab pending_payment — der Verwendungszweck steht an jeder Bestellzeile schon ab dem Anlegen.
  if (t.bestellRef && (t.zahlungsstatus === "pending_payment" || t.zahlungsstatus === "claimed_paid")) return { text: `offen · zahlbar bis ${datum(t.zahlbarBis)}` };
  if (t.bestellRef) return { text: "Rechnung hängt — „Rechnung jetzt stellen“", rot: true };
  return { text: t.faelligAm ? `fällig am ${datum(t.faelligAm)} — Rechnung kommt automatisch` : "noch nicht fällig" };
}

function FirmaAngebotBlock({ a, aktion, busy, kopieren, buerginFelder }: {
  a: FirmaAngebot; busy: string | null; buerginFelder: Antwort["vorgaben"]["buerginFelder"];
  aktion: (schluessel: string, pfad: string, body: unknown, methode?: string) => Promise<any>; kopieren: (t: string) => void;
}) {
  const [offen, setOffen] = useState<FirmaForm | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const [alleTeile, setAlleTeile] = useState(false);
  const p = a.parameter; const g = a.garantie; const k = a.knoepfe;
  const los = async (schluessel: string, pfad: string, body: unknown, methode = "POST") => { const r = await aktion(schluessel, pfad, body, methode); if (r.ok) { setOffen(null); setForm({}); } };
  const auf = (f: FirmaForm, start: Record<string, any> = {}) => { setOffen(f); setForm(start); };
  const pfad = (x: string) => `/admin/global/angebote/${a.id}/firma/${x}`;
  const wichtig = a.teile.filter((t) => t.faelligkeit !== "monatlich" || t.bestellRef || t.entfallenAm);
  const naechste = a.teile.filter((t) => t.faelligkeit === "monatlich" && !t.bestellRef && !t.entfallenAm).slice(0, 2);
  const zeigen = alleTeile ? a.teile : [...wichtig, ...naechste].sort((x, y) => x.nr - y.nr);
  const Knopf = ({ grund, onClick, children, klasse = "cg-knopf" }: { grund: string | null; onClick: () => void; children: ReactNode; klasse?: string }) => (
    <span><button type="button" className={klasse} disabled={!!grund} onClick={onClick}>{children}</button>{grund && <span className="cm-fein">{grund}</span>}</span>
  );
  return (
    <section className={`cz-block cg-angebot cg-${a.status} cg-firma`} data-angebot={a.ref} data-art="firma">
      <header className="cg-angebot-kopf">
        <div>
          <h3>{a.kundeName} <span className="cg-ref">{a.ref} · Firmenangebot</span></h3>
          <p className="cm-klartext">Vertreten durch {a.vertreter} ({a.kunde.vertretung.funktion}) · UID {a.kunde.firma.uid} · {a.kunde.firma.registernummer}</p>
          <p className="cm-klartext" title="Wachstumsbudget: Die Kundin trägt die Hälfte, FIAON die andere.">Gründung {eur(p.startCents)} · Budget-Anteil {eur(p.monatCents)}/Monat ab „Shop live“{p.budgetSpaetestensMonate ? ` (spätestens ${p.budgetSpaetestensMonate} Mon. nach Annahme)` : ""} · Laufzeit {p.mindestMonate} Mon., dann +{p.verlaengerungMonate}, Kündigung {p.kuendigungMonate} Mon. vorher · {p.umsatzSatzProzent} % über {eur(p.umsatzSchwelleCents)}/Jahr · {p.verkaufSatzProzent} % bei Verkauf · erste Runde {usd(p.kapitalUsd)} in {p.garantieMonate} Mon. {a.garantieAbAnnahme === false ? "nach Bedingungen" : "ab Annahme"} · gültig bis {datum(a.gueltigBis)}</p>
        </div>
        <span className={`cg-marke cg-marke-${a.status === "angenommen" ? "gestartet" : a.status === "offen" ? "offen" : "storniert"}`}>{STATUS_TEXT[a.status]}</span>
      </header>

      <div className="cg-links">
        {a.link && <span className="cg-linkzeile"><a href={a.link} target="_blank" rel="noreferrer" title="Vorschau — nimmt nicht an">Kundenseite (Vorschau)</a>
          {a.status === "offen" && a.versandSperre
            ? <span className="cg-rot" data-versand="gesperrt"><b>Versand gesperrt:</b> {a.versandSperre}</span>
            : <button type="button" className="cg-knopf" onClick={() => kopieren(a.link!)}>Link kopieren</button>}
        </span>}
        {!a.link && a.linkNurInhaber && <span className="cg-linkzeile">
          <span className="cg-rot" data-versand="gesperrt"><b>Versand gesperrt:</b> {a.versandSperre}</span>
          <span className="cm-fein">Link sieht nur Justin, solange gesperrt.</span>
        </span>}
        <a href={a.vertragUrl} target="_blank" rel="noreferrer">{a.status === "angenommen" ? "Vertrag mit Annahmevermerk (PDF)" : "Vertragsentwurf (PDF)"}</a>
        <a href={a.anlage1Url} target="_blank" rel="noreferrer" title="Zum eigenhändigen Unterschreiben">Anlage 1 (PDF) · Prüfsumme {a.anlage1Pruefsumme.slice(0, 12)}…</a>
        {a.pruefberichtUrl && <a href={a.pruefberichtUrl} target="_blank" rel="noreferrer">Anlage 2: Prüfbericht (PDF)</a>}
        {a.officeLink && <a href={a.officeLink}>Auftrag im Office ({a.auftragRef})</a>}
      </div>

      <AufrufBlock x={a.aufrufe ?? null} />

      {a.status === "offen" && (a.fehlt.length > 0
        ? <div className="cg-pflicht"><b>Annahme gesperrt — es fehlt:</b><ul>{a.fehlt.map((f) => <li key={f}>{f}</li>)}</ul></div>
        : <p className="cm-klartext cg-gut">Vollständig — die Kundin kann annehmen.</p>)}

      <div className="cg-zwei">
        <div>
          <h4>Bürgin: {a.buergin.name}</h4>
          <p className="cm-klartext">Register: {a.buergin.registernummer || <span className="cg-rot">fehlt</span>} · eigenhändig unterschrieben: {a.buergin.unterzeichnetAm ? datum(a.buergin.unterzeichnetAm) : <span className="cg-rot">offen</span>} · {a.buergin.bestaetigt ? `bestätigt (${a.buergin.bestaetigtGrundlage ?? "—"})` : <span className="cg-rot">nicht bestätigt</span>}</p>
          <p className="cm-klartext">Freigabe Anwalt: {a.freigaben.anwalt ? <><b>{a.freigaben.anwalt.name}, {datum(a.freigaben.anwalt.am)}</b> · für Prüfsumme {a.freigaben.anwalt.textHash ? `${a.freigaben.anwalt.textHash.slice(0, 12)}…` : "— (ohne Prüfsumme: neu eintragen)"}{a.freigaben.anwalt.textHash && a.freigaben.anwalt.textHash !== a.pruefsummeJetzt ? <span className="cg-rot"> — Vertrag seitdem geändert</span> : null}</> : <span className="cg-rot">fehlt (sperrt den Versand)</span>}</p>
          <p className="cm-fein" title="Steht auch in der Fußzeile des Entwurfs-PDF.">Prüfsumme jetzt: {a.pruefsummeJetzt.slice(0, 12)}… — Freigabe gilt nur für diese Fassung.</p>
          <div className="cg-knoepfe cg-knoepfe-reihe">
            <Knopf grund={k.aendern} onClick={() => auf("buergin", { ...a.buergin })}>Pflichtfelder der Bürgin eintragen</Knopf>
            <Knopf grund={k.freigabe} onClick={() => auf("anwalt", { name: a.freigaben.anwalt?.name ?? "", am: "" })}>Freigabe Anwalt eintragen (nur Justin)</Knopf>
          </div>
        </div>
        <div>
          <h4>Anlage 2: Prüfbericht (Kundenfassung)</h4>
          {a.compliance ? <p className="cm-klartext">Ampel <b>{a.compliance.ampel}</b> — {a.compliance.titel} ({a.compliance.bereiche} Bereiche)</p> : <p className="cm-klartext cg-rot">Kein Prüfbericht — sperrt die Annahme. Import mit --compliance.</p>}
        </div>
      </div>

      {a.status === "angenommen" && (
        <div className="cg-annahme">
          <p className="cm-klartext">Angenommen am {datumZeit(a.angenommenAm)} · IP {a.ip ?? "—"} · Prüfsumme {a.textHash?.slice(0, 16)}…{a.unterschrift ? ` · Unterschrift ${a.unterschrift.art === "gezeichnet" ? "gezeichnet" : `getippt („${a.unterschrift.name ?? ""}“)`}` : ""} · {a.starttag ? <>Starttag („Shop live“) <b>{datum(a.starttag)}</b>{a.startWahl ? " (gewählt)" : ""} · Laufzeit bis {datum(a.laufzeitEnde)}</> : <b>Budget noch nicht gestartet — „Shop live“ eintragen</b>}{a.freigaben.kuendigung ? ` · ${a.freigaben.kuendigung.art === "ausserordentlich" ? "aus wichtigem Grund gekündigt" : "ordentlich gekündigt"}${a.freigaben.kuendigung.seite === "fiaon" ? " (durch FIAON)" : ""} am ${datum(a.freigaben.kuendigung.am)} zum ${datum(a.freigaben.kuendigung.zum)}${a.freigaben.kuendigung.garantieEntfaellt ? " — Garantie entfällt bei Ende vor Fristende" : ""}` : a.kuendigungSpaetestens ? ` · Kündigung spätestens ${datum(a.kuendigungSpaetestens)}` : ""}</p>
          {a.nacharbeitFehler && <p className="cm-klartext cg-rot">Nach der Annahme hing etwas: {a.nacharbeitFehler} <button type="button" className="cg-knopf" disabled={busy === `nach${a.id}`} onClick={() => aktion(`nach${a.id}`, `/admin/global/angebote/${a.id}/nachholen`, {})}>Nachholen</button></p>}
          {a.startgespraech && <StartgespraechZeile sg={a.startgespraech} />}
          <p className="cm-klartext">Erste Runde: {g.fristEnde
            ? <>{a.garantieAbAnnahme === false ? `Bedingungen erfüllt am ${datum(g.bedingungenErfuelltAm)}` : `Garantiefrist ab Annahme (${datum(g.fristBeginn)})${g.bedingungenErfuelltAm ? ` · Bürgschafts-Bedingungen erfüllt ${datum(g.bedingungenErfuelltAm)}` : " · Bürgschafts-Unterlagen offen"}`} · Garantiefrist bis <b>{datum(g.fristEnde)}</b>{g.ruhtTage ? ` (davon ${g.ruhtTage} Tage geruht)` : ""}</>
            : "Garantiefrist beginnt mit „Bedingungen erfüllt“"}
            {g.erfuelltAm ? ` · erhalten am ${datum(g.erfuelltAm)} (${usd(g.betragUsd ?? 0)})` : ""}
            {g.erstattungAusgeloestAm ? ` · Garantiefall am ${datum(g.erstattungAusgeloestAm)}: ${eur(g.erstattungCents ?? 0)} zu erstatten` : ""}
            {g.erstattetAm ? ` · überwiesen am ${datum(g.erstattetAm)} (${g.erstattungNotiz})` : ""}</p>
          <p className="cm-klartext">Gestellt {eur(a.summen.gestellt)} · bezahlt {eur(a.summen.bezahlt)}</p>
          <div className="cm-tab-halter"><table className="cm-tab cg-teile">
            <thead><tr><th>Nr.</th><th>Posten</th><th>Betrag</th><th>Stand</th><th>Rechnung</th></tr></thead>
            <tbody>
              {zeigen.map((t) => { const st = teilStand(t); return (
                <tr key={t.id}>
                  <td>{t.nr}</td>
                  <td><b>{t.titel}</b>{t.zeitraum ? <span className="cm-klartext">{t.zeitraum}</span> : null}{t.bemessungCents != null ? <span className="cm-fein">Bemessung {eur(t.bemessungCents)}</span> : null}</td>
                  <td>{eur(t.betragCents)}</td>
                  <td className={st.rot ? "cg-rot" : undefined}>{st.text}</td>
                  <td>{t.rechnungUrl ? <a href={t.rechnungUrl} target="_blank" rel="noreferrer">{t.rechnungsnummer ?? "Rechnung"}</a> : "—"}{t.verwendungszweck ? <span className="cm-klartext">Zweck {t.verwendungszweck}</span> : null}
                    {!t.rechnungKnopf && <button type="button" className="cg-knopf" disabled={busy === `r${t.id}`} onClick={() => aktion(`r${t.id}`, pfad(`rechnung/${t.id}`), {})}>Rechnung jetzt stellen</button>}</td>
                </tr>); })}
            </tbody>
          </table></div>
          {a.teile.length > zeigen.length || alleTeile ? <button type="button" className="cg-knopf" onClick={() => setAlleTeile(!alleTeile)}>{alleTeile ? "Weniger zeigen" : `Alle ${a.teile.length} Teile zeigen`}</button> : null}
          <div className="cg-knoepfe cg-knoepfe-reihe">
            <Knopf klasse="cg-knopf cg-knopf-haupt" grund={k.shopLive ?? null} onClick={() => auf("shoplive", { am: "", art: "shop-live", verzoegerungFiaon: false })}>Shop live — Wachstumsbudget starten</Knopf>
            <Knopf klasse="cg-knopf cg-knopf-haupt" grund={k.bedingungen} onClick={() => auf("bedingungen", { am: "" })}>Bedingungen der Bürgschaft erfüllt</Knopf>
            <Knopf klasse="cg-knopf cg-knopf-haupt" grund={k.kapital} onClick={() => auf("kapital", { art: "", am: "", betragUsd: "", beleg: "" })}>Erste Runde erhalten</Knopf>
            <Knopf grund={k.hemmung} onClick={() => auf("hemmung", { aufgefordertAm: "", erbrachtAm: "", grund: "" })}>Garantiefrist ruhen lassen</Knopf>
            <Knopf klasse="cg-knopf cg-knopf-storno" grund={k.garantiefall} onClick={() => auf("garantiefall")}>Garantiefall → Erstattung der Gründung</Knopf>
            {g.erstattungAusgeloestAm && !g.erstattetAm && <span><button type="button" className="cg-knopf" onClick={() => auf("ueberwiesen", { am: "", notiz: "" })}>Erstattung überwiesen</button></span>}
            <Knopf grund={k.umsatz} onClick={() => auf("umsatz", { jahr: String(new Date().getFullYear()), quartal: "", kumuliert: "", beleg: "" })}>Umsatz eintragen</Knopf>
            <Knopf grund={k.verkauf} onClick={() => auf("verkauf", { veraeusserer: "", gegenleistung: "", am: "", beleg: "", endetUmsatz: false })}>Verkauf eintragen</Knopf>
            <Knopf grund={k.kuendigung} onClick={() => auf("kuendigung", { am: "", zum: "", seite: "auftraggeberin", art: a.freigaben.kuendigung || k.kuendigungOrdentlich ? "ausserordentlich" : "ordentlich", garantieEntfaellt: true })}>Kündigung eintragen</Knopf>
          </div>
        </div>
      )}
      {a.status === "offen" && <button type="button" className="cg-knopf cg-knopf-storno" onClick={() => auf("zurueck", { grund: "" })}>Angebot zurückziehen</button>}
      {a.status === "zurueckgezogen" && <p className="cm-klartext">Zurückgezogen am {datum(a.zurueckgezogenAm)}: {a.zurueckgezogenGrund}</p>}

      {offen === "buergin" && (
        <div className="cg-form cg-form-breit">
          <div className="cg-raster">{buerginFelder.map((f) => (
            <label key={String(f.schluessel)} title={f.hinweis}>{f.bezeichnung}<input type={f.schluessel === "unterzeichnetAm" ? "date" : "text"} value={String(form[f.schluessel] ?? "")} onChange={(e) => setForm({ ...form, [f.schluessel]: e.target.value })} /><span className="cm-fein">{f.hinweis}</span></label>
          ))}</div>
          <label className="cg-haken"><input type="checkbox" checked={form.bestaetigt === true} onChange={(e) => setForm({ ...form, bestaetigt: e.target.checked })} /> Bundesstaat, Anschrift, Vertretung bestätigt — Grundlage eintragen.</label>
          <div className="cg-form-knoepfe"><button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `fb${a.id}`} onClick={() => los(`fb${a.id}`, `/admin/global/angebote/${a.id}`, { buergin: form }, "PUT")}>Speichern</button><button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button></div>
        </div>
      )}
      {offen === "anwalt" && (
        <div className="cg-form"><div className="cg-raster">
          <label>Anwalt bzw. Kanzlei<input value={form.name ?? ""} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Freigegeben am<input type="date" value={form.am ?? ""} onChange={(e) => setForm({ ...form, am: e.target.value })} /></label>
        </div><p className="cm-fein" title="Ohne Freigabe (und Registerauszug der Bürgin) bleibt der Versand gesperrt. Ändern sich Text oder Angaben der Bürgin, sperrt er wieder.">Gilt nur für Prüfsumme {a.pruefsummeJetzt.slice(0, 12)}… — mit der Fußzeile des geprüften PDF abgleichen.</p>
        <div className="cg-form-knoepfe"><button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `fa${a.id}` || String(form.name || "").trim().length < 3 || !form.am} onClick={() => los(`fa${a.id}`, pfad("freigabe"), form)}>Freigabe eintragen</button><button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button></div></div>
      )}
      {offen === "shoplive" && (() => {
        // Runde 3 (Fassung D, Ziffer 10 Absatz 2): spätester Starttag = Annahme + budgetSpaetestensMonate, es sei denn, die Verzögerung liegt bei FIAON.
        const sp = a.spaetesterStart ?? null; const heute = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
        const spaet = form.art === "spaetestens"; const nachSp = !spaet && !!sp && !!form.am && form.am > sp;
        return (
        <div className="cg-form">
          {sp && <label>Was ist passiert?<select value={form.art} onChange={(e) => setForm({ ...form, art: e.target.value })}><option value="shop-live">Der Shop ist live (Tag eintragen)</option><option value="spaetestens" disabled={heute < sp}>Spätester Starttag {datum(sp)} erreicht (Verzögerung nicht bei FIAON)</option></select></label>}
          {!spaet && <label>Shop live seit (nimmt Bestellungen an)<input type="date" value={form.am ?? ""} onChange={(e) => setForm({ ...form, am: e.target.value })} /></label>}
          {nachSp && <label className="cg-haken"><input type="checkbox" checked={form.verzoegerungFiaon === true} onChange={(e) => setForm({ ...form, verzoegerungFiaon: e.target.checked })} /> Nach dem spätesten Starttag ({datum(sp)}): Verzögerung lag bei FIAON.</label>}
          <p className="cm-fein" title={`Starttag (Ziffer 10 Absatz 2): ${p.mindestMonate} Monatsteile über ${eur(p.monatCents)} entstehen ab diesem Tag, Aufgabe „Rechnung schicken“.${sp ? ` Spätester Starttag ${datum(sp)} — ist der Shop dann nicht live und liegt es nicht an FIAON, gilt dieser Tag.` : ""}`}>Startet Budget und Mindestlaufzeit, erste Monatsrechnung sofort. Nicht rücknehmbar. Keine Auto-Mail — Kundin in Textform informieren.</p>
          <div className="cg-form-knoepfe"><button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `fsl${a.id}` || (!spaet && !form.am) || (nachSp && form.verzoegerungFiaon !== true)} onClick={() => los(`fsl${a.id}`, pfad("shop-live"), spaet ? { art: "spaetestens" } : { am: form.am, verzoegerungFiaon: form.verzoegerungFiaon === true })}>{spaet ? "Spätesten Starttag eintragen" : "Shop live eintragen"}</button><button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button></div></div>
        );
      })()}
      {offen === "bedingungen" && (
        <div className="cg-form"><label>Letzte Bedingung erfüllt am<input type="date" value={form.am ?? ""} onChange={(e) => setForm({ ...form, am: e.target.value })} /></label>
        <p className="cm-fein" title={a.garantieAbAnnahme === false ? "Ziffer 7 Absatz 3" : "Ziffer 8 Absatz 4/5"}>{a.garantieAbAnnahme === false ? `Startet die Garantiefrist (${p.garantieMonate} Monate). Keine Auto-Mail — Beginn und Ende in Textform mitteilen.` : "Bürgschaft wird wirksam, Garantiefrist bleibt. Keine Auto-Mail — Tag in Textform bestätigen."}</p>
        <div className="cg-form-knoepfe"><button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `fbe${a.id}` || !form.am} onClick={() => los(`fbe${a.id}`, pfad("bedingungen"), form)}>Bedingungen erfüllt eintragen</button><button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button></div></div>
      )}
      {offen === "kapital" && (
        <div className="cg-form cg-form-breit"><div className="cg-raster">
          <label>Was ist passiert?<select value={form.art} onChange={(e) => setForm({ ...form, art: e.target.value })}><option value="">Bitte wählen</option><option value="ausgezahlt">Erste Runde ausgezahlt</option>{!a.garantieNurAuszahlung && <option value="zugesagt">Verbindlich zugesagt (Textform)</option>}<option value="abgelehnt">Angeboten und von der Kundin abgelehnt (zählt als erhalten)</option></select></label>
          <label>Am<input type="date" value={form.am} onChange={(e) => setForm({ ...form, am: e.target.value })} /></label>
          <label>Betrag (ganze US-Dollar)<input inputMode="numeric" value={form.betragUsd} placeholder={String(p.kapitalUsd)} onChange={(e) => setForm({ ...form, betragUsd: e.target.value })} /></label>
        </div><label>Beleg (intern, kein Bankname an die Kundin)<textarea rows={2} value={form.beleg} onChange={(e) => setForm({ ...form, beleg: e.target.value })} /></label>
        <div className="cg-form-knoepfe"><button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `fk${a.id}` || !form.art || !form.am || !form.betragUsd || String(form.beleg || "").trim().length < 20} onClick={() => los(`fk${a.id}`, pfad("kapital"), form)}>Erste Runde eintragen</button><button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button></div>
        {String(form.beleg || "").trim().length < 20 && <p className="cm-fein">Noch {20 - String(form.beleg || "").trim().length} Zeichen.</p>}</div>
      )}
      {offen === "hemmung" && (
        <div className="cg-form cg-form-breit"><div className="cg-raster">
          <label>Aufforderung in Textform am<input type="date" value={form.aufgefordertAm} onChange={(e) => setForm({ ...form, aufgefordertAm: e.target.value })} /></label>
          <label>Mitwirkung erbracht am (leer = fehlt noch)<input type="date" value={form.erbrachtAm} onChange={(e) => setForm({ ...form, erbrachtAm: e.target.value })} /></label>
        </div><label>Fehlende Mitwirkung (min. 20 Zeichen)<textarea rows={2} value={form.grund} onChange={(e) => setForm({ ...form, grund: e.target.value })} /></label>
        <p className="cm-fein" title="Ziffer 7 Absatz 4">Ruht ab Aufforderung + 7 Tage bis zur Mitwirkung. Neues Fristende in Textform mitteilen.</p>
        <div className="cg-form-knoepfe"><button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `fh${a.id}` || !form.aufgefordertAm || String(form.grund || "").trim().length < 20} onClick={() => los(`fh${a.id}`, pfad("hemmung"), form)}>Ruhezeit eintragen</button><button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button></div></div>
      )}
      {offen === "garantiefall" && (
        <div className="cg-form cg-form-breit" role="dialog" aria-label="Garantiefall vormerken"><p className="cm-fein"><b>Frist am {datum(g.fristEnde)} abgelaufen, erste Runde fehlt.</b> Zu erstatten: Gründung ({eur(p.startCents)}). Vertrag läuft weiter. Bewegt KEIN Geld — Justin bekommt eine dringende Aufgabe.</p>
        <div className="cg-form-knoepfe"><button type="button" className="cg-knopf cg-knopf-storno" disabled={busy === `fg${a.id}`} onClick={() => los(`fg${a.id}`, pfad("garantiefall"), {})}>Garantiefall jetzt vormerken</button><button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button></div></div>
      )}
      {offen === "ueberwiesen" && (
        <div className="cg-form"><div className="cg-raster">
          <label>Überwiesen am<input type="date" value={form.am} onChange={(e) => setForm({ ...form, am: e.target.value })} /></label>
          <label>Bankreferenz oder Notiz<input value={form.notiz} onChange={(e) => setForm({ ...form, notiz: e.target.value })} /></label>
        </div><div className="cg-form-knoepfe"><button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `fu${a.id}`} onClick={() => los(`fu${a.id}`, `/admin/global/angebote/${a.id}/erstattung-ueberwiesen`, form)}>Eintragen</button><button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button></div></div>
      )}
      {offen === "umsatz" && (
        <div className="cg-form cg-form-breit"><div className="cg-raster">
          <label>Kalenderjahr<input inputMode="numeric" value={form.jahr} onChange={(e) => setForm({ ...form, jahr: e.target.value.replace(/\D/g, "") })} /></label>
          <label>Zeitraum<select value={form.quartal} onChange={(e) => setForm({ ...form, quartal: e.target.value })}><option value="">Bitte wählen</option><option value="1">Q1 (Meldung bis 15.04.)</option><option value="2">Q2 (bis 15.07.)</option><option value="3">Q3 (bis 15.10.)</option><option value="4">Q4 (bis 15.01.)</option><option value="jahr">Jahresabgleich (Jahresabschluss)</option></select></label>
          <label>Kumulierter Netto-Umsatz der Gruppe im Jahr (€)<input inputMode="decimal" value={form.kumuliert} placeholder="z. B. 812.345,00" onChange={(e) => setForm({ ...form, kumuliert: e.target.value })} /></label>
        </div><label>Beleg (z. B. „UVA Q3 im Dokumentenraum“)<input value={form.beleg} onChange={(e) => setForm({ ...form, beleg: e.target.value })} /></label>
        <p className="cm-fein" title={`${p.umsatzSatzProzent} % × (kumuliert − Schwelle, im ersten Jahr anteilig) − schon abgerechnet.`}>Positiv → Rechnung (7 Tage); Jahresabgleich negativ → Gutschrift (Aufgabe an Justin).</p>
        <div className="cg-form-knoepfe"><button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `fum${a.id}` || !form.jahr || !form.quartal || !form.kumuliert || String(form.beleg || "").trim().length < 10} onClick={() => los(`fum${a.id}`, pfad("umsatz"), form)}>Umsatz eintragen und rechnen</button><button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button></div></div>
      )}
      {offen === "verkauf" && (
        <div className="cg-form cg-form-breit"><div className="cg-raster">
          <label>Wer veräußert? (Pflicht)<select value={form.veraeusserer ?? ""} onChange={(e) => setForm({ ...form, veraeusserer: e.target.value })}><option value="">Bitte wählen</option><option value="auftraggeberin">Auftraggeberin (Marke, Betrieb, Anteile an der US-Gesellschaft)</option><option value="gesellschafter">Gesellschafter der Auftraggeberin (ihre Anteile)</option></select></label>
          <label>Zugeflossene Gegenleistung (€)<input inputMode="decimal" value={form.gegenleistung} placeholder="z. B. 2.000.000,00" onChange={(e) => setForm({ ...form, gegenleistung: e.target.value })} /></label>
          <label>Zufluss am<input type="date" value={form.am} onChange={(e) => setForm({ ...form, am: e.target.value })} /></label>
        </div><label>Beleg (Kaufvertrag, Zufluss; min. 20 Zeichen)<textarea rows={2} value={form.beleg} onChange={(e) => setForm({ ...form, beleg: e.target.value })} /></label>
        <label className="cg-haken" title="Ziffer 11 Absatz 8"><input type="checkbox" checked={!!form.endetUmsatz} onChange={(e) => setForm({ ...form, endetUmsatz: e.target.checked })} /> Über die Hälfte der Anteile oder ganzer Betrieb — Umsatzbeteiligung endet zum Quartalsende</label>
        <p className="cm-fein" title="Gesellschafter schulden selbst (Ziffer 12 Absatz 5). Bei Teilverkauf läuft die Umsatzbeteiligung weiter.">{p.verkaufSatzProzent} % der Gegenleistung. Auftraggeberin → Rechnung an die Firma (7 Tage); Gesellschafter → nur vorgemerkt, Aufgabe an Justin. Jeder Zufluss nur einmal.</p>
        <div className="cg-form-knoepfe"><button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `fv${a.id}` || !form.veraeusserer || !form.gegenleistung || !form.am || String(form.beleg || "").trim().length < 20} onClick={() => los(`fv${a.id}`, pfad("verkauf"), form)}>{form.veraeusserer === "gesellschafter" ? "Verkauf vormerken (ohne Rechnung)" : "Verkauf eintragen und rechnen"}</button><button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button></div></div>
      )}
      {offen === "kuendigung" && (
        <div className="cg-form"><div className="cg-raster">
          <label>Wer kündigt<select value={form.seite} onChange={(e) => setForm({ ...form, seite: e.target.value })}><option value="auftraggeberin">Auftraggeberin</option><option value="fiaon">FIAON</option></select></label>
          <label>Art<select value={form.art} onChange={(e) => setForm({ ...form, art: e.target.value })}>{!a.freigaben.kuendigung && !k.kuendigungOrdentlich && <option value="ordentlich">ordentlich (zum Laufzeitende)</option>}<option value="ausserordentlich">aus wichtigem Grund</option></select></label>
          <label>Kündigung eingegangen am (Textform)<input type="date" value={form.am} onChange={(e) => setForm({ ...form, am: e.target.value })} /></label>
          <label>{form.art === "ausserordentlich" ? "Wirksam zum (leer = Tag des Eingangs)" : "Zum (leer = frühestmöglich)"}<input type="date" value={form.zum} onChange={(e) => setForm({ ...form, zum: e.target.value })} /></label>
        </div>
        {form.art === "ausserordentlich" && (
          <label className="cg-haken" title="Ziffer 14 Absatz 3"><input type="checkbox" checked={form.garantieEntfaellt !== false} onChange={(e) => setForm({ ...form, garantieEntfaellt: e.target.checked })} /> Garantie entfällt bei Ende vor Fristende — Haken weg, wenn FIAON den Grund gab.</label>
        )}
        <p className="cm-fein">{form.art === "ausserordentlich" ? `Wirkt zum genannten Tag, spätere Monatsteile entfallen.${!a.starttag ? " Vor „Shop live“ nur diese Art — danach startet kein Budget mehr." : ""}` : `Endet zum Laufzeitende (${p.kuendigungMonate} Monate Frist); Garantie bleibt.`} Eingang schriftlich bestätigen.</p>
        <div className="cg-form-knoepfe"><button type="button" className="cg-knopf cg-knopf-storno" disabled={busy === `fkd${a.id}` || !form.am} onClick={() => los(`fkd${a.id}`, pfad("kuendigung"), form)}>Kündigung eintragen</button><button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button></div></div>
      )}
      {offen === "zurueck" && (
        <div className="cg-form"><label>Grund<textarea rows={2} value={form.grund} onChange={(e) => setForm({ ...form, grund: e.target.value })} /></label>
        <div className="cg-form-knoepfe"><button type="button" className="cg-knopf cg-knopf-storno" disabled={busy === `fz${a.id}` || String(form.grund || "").trim().length < 5} onClick={() => los(`fz${a.id}`, `/admin/global/angebote/${a.id}/zurueckziehen`, form)}>Zurückziehen</button><button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button></div></div>
      )}

      {a.verlauf.length > 0 && (
        <details className="cg-verlauf"><summary>Verlauf ({a.verlauf.length})</summary>
          <ul>{a.verlauf.slice().reverse().map((v, i) => <li key={i}><span className="cm-wann">{datumZeit(v.am)} · {v.wer}</span> {v.was}</li>)}</ul>
        </details>
      )}
    </section>
  );
}

// E-331 (12.10.2026): „Ihre Unterlagen" auf der Kundenseite — hier legt die Leitung sie ab (PDF, PNG, JPEG bis 15 MB).
// Titel und Reihenfolge aus dem Dateinamen („03 FIAON LTD – Certificate.pdf" → Platz 3). Der Kunde sieht sie sofort.
interface UnterlageZeile { id: number; titel: string; dateiname: string; mime: string; groesse: number; reihenfolge: number; hochgeladenAm: string; von: string | null }
function AngebotUnterlagen({ angebotId, kundeLink }: { angebotId: number; kundeLink: string | null }) {
  const [liste, setListe] = useState<UnterlageZeile[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [meldung, setMeldung] = useState<{ gut: boolean; text: string } | null>(null);
  const feld = useRef<HTMLInputElement>(null);
  const laden = useCallback(async () => {
    const r = await fetch(`${API}/admin/global/angebote/${angebotId}/unterlagen`, { credentials: "include" }).then((x) => x.json()).catch(() => null);
    setListe(r?.ok ? r.unterlagen : []);
  }, [angebotId]);
  useEffect(() => { void laden(); }, [laden]);
  const hochladen = async (dateien: FileList | null) => {
    if (!dateien || !dateien.length) return;
    const fd = new FormData();
    Array.from(dateien).forEach((d) => fd.append("dateien", d, d.name));
    setBusy(true); setMeldung(null);
    const r = await fetch(`${API}/admin/global/angebote/${angebotId}/unterlagen`, { method: "POST", credentials: "include", body: fd })
      .then(async (x) => x.json().catch(() => ({ ok: false, error: `Antwort ${x.status}` }))).catch(() => ({ ok: false, error: "Keine Verbindung zum Server." }));
    setBusy(false);
    setMeldung(r.ok ? { gut: true, text: r.meldung } : { gut: false, text: r.error || "Nicht hochgeladen." });
    if (feld.current) feld.current.value = "";
    void laden();
  };
  const entfernen = async (u: UnterlageZeile) => {
    if (!window.confirm(`„${u.titel}" von der Kundenseite entfernen?`)) return;
    const r = await post(`/admin/global/angebote/${angebotId}/unterlagen/${u.id}`, {}, "DELETE");
    setMeldung(r.ok ? { gut: true, text: r.meldung } : { gut: false, text: r.error || "Nicht entfernt." });
    void laden();
  };
  return (
    <div className="cg-unterlagen" data-angebot-unterlagen={angebotId}>
      <h4>Unterlagen auf der Kundenseite <span className="cm-fein">({liste?.length ?? "…"})</span></h4>
      <p className="cm-fein" title="Angebotsseite „Ihre Unterlagen“, nach der Annahme in „Mein Auftrag“ › „Nachweise und Sicherheiten“ — nur hinter seinen Links.">Sieht der Kunde sofort. PDF, PNG, JPEG bis 15 MB; Nummer vorn im Dateinamen = Reihenfolge.{kundeLink ? <> <a href={`${kundeLink}#unterlagen`} target="_blank" rel="noreferrer">So sieht er es</a></> : null}</p>
      {liste && liste.length > 0 && (
        <ol className="cg-unterlagen-liste">
          {liste.map((u) => (
            <li key={u.id}>
              <span><b>{String(u.reihenfolge).padStart(2, "0")}</b> {u.titel}</span>
              <span className="cm-fein">{u.mime === "application/pdf" ? "PDF" : "Bild"} · {Math.max(1, Math.round(u.groesse / 1024)).toLocaleString("de-DE")} KB · {datumZeit(u.hochgeladenAm)}{u.von ? ` · ${u.von}` : ""}</span>
              <button type="button" className="cg-knopf cg-knopf-storno" onClick={() => void entfernen(u)}>Entfernen</button>
            </li>
          ))}
        </ol>
      )}
      <label className={`cg-knopf cg-unterlagen-knopf${busy ? " cg-laeuft" : ""}`}>
        {busy ? "Lädt hoch …" : "Unterlagen hinzufügen"}
        <input ref={feld} type="file" multiple accept="application/pdf,image/png,image/jpeg" disabled={busy} onChange={(e) => void hochladen(e.target.files)} hidden />
      </label>
      {meldung && <p className={meldung.gut ? "cm-fein cg-gut" : "cm-fein cg-rot"} role="status">{meldung.text}</p>}
    </div>
  );
}

async function post(pfad: string, body: unknown, methode = "POST"): Promise<any> {
  return fetch(`${API}${pfad}`, { method: methode, credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) })
    .then(async (r) => ({ status: r.status, ...(await r.json().catch(() => ({ ok: false, error: `Antwort ${r.status} ohne Inhalt` }))) }))
    .catch(() => ({ ok: false, error: "Keine Verbindung zum Server." }));
}

type AndereRolle = { art: "partner" | "kunde" | "auftrag"; ref: string; status: string };
/** E-423: Dieselbe Person in der anderen Rolle — ein Hinweis, keine Doppelung. */
function RolleHinweis({ rollen }: { rollen?: AndereRolle[] }) {
  if (!rollen?.length) return null;
  const text = (r: AndereRolle) => r.art === "partner" ? `Auch Geschäftspartner · Kooperation ${r.ref}` : r.art === "auftrag" ? `Auch Kunde · Auftrag ${r.ref}` : `Auch Kunde · Angebot ${r.ref}`;
  return <p className="cm-klartext cg-rolle">{rollen.map(text).join(" · ")}</p>;
}

// ── E-579: Suche, Reiter, Übersicht ────────────────────────────────────────────
/** Der Berliner Kalendertag (JJJJ-MM-TT) — über formatToParts (Hausregel, Zeit-Falle 01.09.2026). */
function berlinHeute(): string {
  const t: Record<string, string> = {};
  for (const p of new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date())) t[p.type] = p.value;
  return `${t.year}-${t.month}-${t.day}`;
}
type ListenEintrag = { a: Angebot; id: number; gruppe: AngebotGruppe; frist: string | null; gueltigBis: string | null; angenommenAm: string | null; felder: string[] };
/** Gruppe, Frist (bis wann Justin entscheidet) und Suchfelder je Angebot — alles aus dem, was der Server schon schickt. */
function listenEintrag(a: Angebot): ListenEintrag {
  const x = a as unknown as { anfrage?: { stand?: string; faelligAm?: string | null }; pruefung?: { bindungBis?: string | null } };
  const gruppe = angebotGruppe({ status: a.status, anfrageStand: x.anfrage?.stand });
  const frist = gruppe !== "eingereicht" ? null : a.status === "eingereicht" ? (x.pruefung?.bindungBis ?? null) : (x.anfrage?.faelligAm ?? null);
  return { a, id: a.id, gruppe, frist, gueltigBis: a.gueltigBis ?? null, angenommenAm: a.angenommenAm ?? null, felder: angebotSuchFelder({ kundeName: a.kundeName, ref: a.ref, kunde: a.kunde }) };
}
/** Die Art in Worten (Firmen-, Kapital-, Begleit-, Kooperations- oder Individualangebot) — aus dem Feld „art“ der Liste. */
const artVon = (a: Angebot): string => (ANGEBOT_ART_TEXT as Record<string, string>)[String((a as unknown as { art?: string }).art ?? "individuell")] ?? "Angebot";
/** „Eingereicht — bis morgen“, „Offen — gültig bis Fr., 18.12.“ … für die Übersicht. */
function standKurz(e: ListenEintrag, heute: string): { text: string; ton: "warn" | "rot" | "gut" | "still" } {
  if (e.gruppe === "eingereicht") {
    const n = e.frist ? tageBis(heute, e.frist) : null;
    return { text: `Eingereicht — entscheiden${e.frist ? ` bis ${tagWort(e.frist, heute)}` : ""}`, ton: n != null && n <= 1 ? "rot" : "warn" };
  }
  if (e.gruppe === "offen") return { text: `Offen — gültig bis ${e.gueltigBis ? tagWort(e.gueltigBis, heute) : "—"}`, ton: "still" };
  if (e.gruppe === "angenommen") return { text: `Angenommen${e.angenommenAm ? ` ${datum(e.angenommenAm)}` : ""}`, ton: "gut" };
  return { text: STATUS_TEXT[e.a.status] ?? "Beendet", ton: "still" };
}
function Lupe() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></svg>;
}

export default function ChefGlobalAngebote({ nur = "kunden" }: { nur?: "kunden" | "partner" } = {}) {
  const { daten, fehler, neu } = useDaten<Antwort>("/admin/global/angebote");
  // E-579: Suche und Reiter. Kommt der Aufruf mit ?angebot=<Nummer>, steht „Alle“ — sonst fände der Sprung ein beendetes Angebot nicht.
  const [suche, setSuche] = useState("");
  const [sicht, setSicht] = useState<AngebotSicht>(() => {
    try { if (new URLSearchParams(window.location.search).get("angebot")) return "alle"; } catch { /* Standard */ }
    return nur === "partner" ? "alle" : "aktuell";
  });
  const [sprung, setSprung] = useState<string | null>(null);
  const heute = berlinHeute();
  const [meldung, setMeldung] = useState<{ gut: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [offen, setOffen] = useState<{ id: number; art: "buergin" | "meilenstein" | "garantie" | "hemmung" | "erstattung" | "ueberwiesen" | "zurueck" } | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const [neuOffen, setNeuOffen] = useState(false);
  const [neuForm, setNeuForm] = useState<{ personId: string; kunde: Record<string, string>; parameter: Record<string, string>; gueltigBis: string; hinweise: string[] }>({ personId: "", kunde: {}, parameter: {}, gueltigBis: "", hinweise: [] });
  // E-508 (12.11.2026): Die Global-Lage verweist auf EIN Angebot (?angebot=<Nummer>) — nach dem Laden rollt die Liste einmal dorthin.
  const gerollt = useRef(false);
  useEffect(() => {
    if (!daten || gerollt.current) return;
    let ref: string | null = null;
    try { ref = new URLSearchParams(window.location.search).get("angebot"); } catch { ref = null; }
    if (!ref || !/^[A-Za-z0-9-]+$/.test(ref)) return;
    gerollt.current = true;
    const el = document.querySelector<HTMLElement>(`[data-angebot="${ref}"]`);
    if (!el) return;
    el.scrollIntoView({ block: "start", behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    el.classList.add("cg-angebot-ziel");
    const t = window.setTimeout(() => el.classList.remove("cg-angebot-ziel"), 2600);
    return () => window.clearTimeout(t);
  }, [daten]);
  // E-579: Sprung aus der Übersicht oder aus „Wartet auf deine Prüfung“ — erst nach dem Umschalten des Reiters (nächster Zeichenlauf).
  useEffect(() => {
    if (!sprung) return;
    const el = document.querySelector<HTMLElement>(`[data-angebot="${sprung}"]`);
    setSprung(null);
    if (!el) return;
    el.scrollIntoView({ block: "start", behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    el.classList.add("cg-angebot-ziel");
    window.setTimeout(() => el.classList.remove("cg-angebot-ziel"), 2600);
  }, [sprung, sicht]);

  const aktion = async (schluessel: string, pfad: string, body: unknown, methode = "POST") => {
    setBusy(schluessel); setMeldung(null);
    const r = await post(pfad, body, methode);
    setBusy(null);
    setMeldung(r.ok ? { gut: true, text: r.meldung || "Gespeichert." } : { gut: false, text: `Nicht gespeichert: ${r.error || "unbekannter Fehler"}` });
    // E-301 (Gegenprüfung 07.10.2026): auch nach einem Fehler neu laden — ein schon angelegter Teil (z. B. ein Verkauf, dessen
    // Rechnung hing) steht dann sichtbar in der Liste, statt zu einem zweiten Klick einzuladen.
    if (r.ok) { setOffen(null); setForm({}); }
    neu();
    return r;
  };

  if (fehler) return <Fehlermeldung text={fehler} erneut={neu} />;
  if (!daten) return <Geruest zeilen={4} />;
  const V = daten.vorgaben;
  // E-423: Kunde und Geschäftspartner getrennt — Kooperationsverträge stehen im Reiter „Geschäftspartner“.
  const liste = daten.angebote.filter((a) => ((a as unknown as { art?: string }).art === "koop") === (nur === "partner"));
  // E-579: erst die Suche, dann der Reiter; die Zähler zählen MIT der Suche. „Wartet auf deine Prüfung“ zählt ohne Suche (nie übersehen).
  const eintraege = liste.map(listenEintrag);
  const q = sucheLesen(suche);
  const treffer = q ? eintraege.filter((e) => suchePasst(e.felder, q)) : eintraege;
  const zahl = sichtenZaehlen(treffer.map((e) => e.gruppe));
  const sichtbar = angeboteOrdnen(treffer.filter((e) => sichtPasst(sicht, e.gruppe)));
  const zurPruefung = angeboteOrdnen(eintraege.filter((e) => e.gruppe === "eingereicht"));
  const springen = (e: ListenEintrag) => {
    if (!sichtPasst(sicht, e.gruppe)) setSicht(e.gruppe);
    if (q && !suchePasst(e.felder, q)) setSuche("");
    setSprung(e.a.ref);
  };
  const andere = ANGEBOT_SICHTEN.filter((x) => x.key !== sicht && x.key !== "alle" && x.key !== "aktuell" && zahl[x.key] > 0);

  const vorbelegen = async () => {
    const id = Number(neuForm.personId);
    if (!id) { setMeldung({ gut: false, text: "Bitte eine Personen-Nummer eintragen." }); return; }
    setBusy("vorbelegung"); setMeldung(null);
    const r = await fetch(`${API}/admin/global/angebote/vorbelegung?personId=${id}`, { credentials: "include" }).then((x) => x.json()).catch(() => ({ ok: false, error: "Keine Verbindung zum Server." }));
    setBusy(null);
    if (!r.ok) { setMeldung({ gut: false, text: r.error || "Die Person ließ sich nicht laden." }); return; }
    setNeuForm({ ...neuForm, kunde: Object.fromEntries(Object.entries(r.kunde || {}).map(([k, v]) => [k, String(v ?? "")])), hinweise: r.hinweise || [] });
  };
  const anlegen = async () => {
    const parameter: Record<string, number> = {};
    for (const [k, , art] of PARAM_FELDER) {
      const roh = String(neuForm.parameter[k] ?? "").replace(/\./g, "").replace(",", ".").trim();
      if (roh) parameter[k] = art === "euro" ? Math.round(Number(roh) * 100) : Math.round(Number(roh));
    }
    const r = await aktion("anlegen", "/admin/global/angebote", { personId: Number(neuForm.personId) || null, kunde: neuForm.kunde, parameter, gueltigBis: neuForm.gueltigBis || undefined });
    if (r.ok) { setNeuOffen(false); setNeuForm({ personId: "", kunde: {}, parameter: {}, gueltigBis: "", hinweise: [] }); setMeldung({ gut: true, text: `Angebot ${r.ref} angelegt. Link: ${r.link}` }); }
  };
  const kopieren = async (text: string) => {
    try { await navigator.clipboard.writeText(text); setMeldung({ gut: true, text: "Link in die Zwischenablage kopiert." }); }
    catch { setMeldung({ gut: false, text: `Kopieren ging nicht — bitte von Hand markieren: ${text}` }); }
  };

  return (
    <div className="cg-angebote" data-fiaon="global-angebote">
      {meldung && <div className={`cm-meldung ${meldung.gut ? "" : "cg-rot"}`} role="status">{meldung.text}</div>}
      {nur === "partner" && (
        <section className="cz-block cg-partner-kopf">
          <header>
            {/* E-425: Darüber steht das Geschäftspartner-CRM (ChefGeschaeftspartner) — hier nur noch die Verträge. */}
            <h2>Kooperationsverträge</h2>
            <p>Kooperationen mit Partnern: Kontakte, Empfehlungen, Provision und Gutschriften. Ist ein Partner zugleich Kunde, steht sein Auftrag bei den Kunden — hier nur der Hinweis.</p>
          </header>
          {liste.length === 0 && <p className="cg-leer">Noch kein Kooperationsvertrag.</p>}
        </section>
      )}
      <section className="cz-block" hidden={nur === "partner"}>
        <header>
          <h2>Individualangebote</h2>
          <p title="Mit Bürgschaftszusage. Der Kunde nimmt über einen signierten Link an; danach laufen Rechnung, Zahlungsseite und „Mein Auftrag“ wie bei jedem Global-Auftrag.">Teil 1 sofort, Teil 2 beim Meilenstein — Kreditgarantie in der Frist, sonst alles zurück. Fassung {V.fassung}.</p>
        </header>
        {!neuOffen ? (
          <button type="button" className="cg-knopf cg-knopf-haupt cg-neu-angebot" onClick={() => setNeuOffen(true)}>Neues Individualangebot</button>
        ) : (
          <div className="cg-form cg-form-breit" aria-label="Neues Individualangebot">
            <div className="cg-zeile-form">
              <label>Personen-Nummer<input inputMode="numeric" value={neuForm.personId} onChange={(e) => setNeuForm({ ...neuForm, personId: e.target.value.replace(/\D/g, "") })} placeholder="z. B. 13411" /></label>
              <button type="button" className="cg-knopf" disabled={busy === "vorbelegung" || !neuForm.personId} onClick={vorbelegen}>Daten aus dem Antrag holen</button>
            </div>
            {neuForm.hinweise.length > 0 && <ul className="cg-hinweise">{neuForm.hinweise.map((h) => <li key={h}>{h}</li>)}</ul>}
            <div className="cg-raster">
              {KUNDE_FELDER.map(([k, l]) => (
                <label key={k}>{l}<input value={neuForm.kunde[k] ?? ""} onChange={(e) => setNeuForm({ ...neuForm, kunde: { ...neuForm.kunde, [k]: e.target.value } })} /></label>
              ))}
              <div className="cg-geburt" data-feld="geburtsdatum">Geburtsdatum
                <GeburtsdatumFeld variante="office" kontext="vertrag" klasseEingabe=""
                  teile={geburtTeileAusText(neuForm.kunde.geburtsdatum ?? "")}
                  onTeile={(t) => setNeuForm({ ...neuForm, kunde: { ...neuForm.kunde, geburtsdatum: geburtTextAusTeile(t) } })} />
              </div>
            </div>
            <p className="cm-fein">Teile und Fristen (leer = Vorgabe: {eur(V.parameter.teil1Cents)} + {eur(V.parameter.teil2Cents)}, {V.parameter.fristWochen} Wochen):</p>
            <div className="cg-raster">
              {PARAM_FELDER.map(([k, l, art]) => (
                <label key={k}>{l}<input inputMode="decimal" value={neuForm.parameter[k] ?? ""} placeholder={art === "euro" ? String(V.parameter[k] / 100) : String(V.parameter[k])} onChange={(e) => setNeuForm({ ...neuForm, parameter: { ...neuForm.parameter, [k]: e.target.value } })} /></label>
              ))}
              <label>Gültig bis (leer = {V.gueltigTage} Tage)<input type="date" value={neuForm.gueltigBis} onChange={(e) => setNeuForm({ ...neuForm, gueltigBis: e.target.value })} /></label>
            </div>
            <p className="cm-fein">Bürgin ({V.buergin.name}) und Prüfbericht trägst du danach ein — bis dahin kann der Kunde nur lesen.</p>
            <div className="cg-form-knoepfe">
              <button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === "anlegen"} onClick={anlegen}>Anlegen</button>
              <button type="button" className="cg-knopf" onClick={() => setNeuOffen(false)}>Abbrechen</button>
            </div>
          </div>
        )}
      </section>

      {nur === "kunden" && liste.length === 0 && <p className="cg-leer">Noch kein Individualangebot.</p>}
      {liste.length > 0 && (
        <section className="cz-block cg-al" aria-label="Angebote suchen und ordnen" data-fiaon="angebote-liste">
          {zurPruefung.length > 0 && (
            <div className="cg-al-pruefen" role="status" data-al="pruefen">
              <p><b>{zurPruefung.length === 1 ? "1 Auftrag wartet auf deine Prüfung" : `${zurPruefung.length} Aufträge warten auf deine Prüfung`}</b> — annehmen oder ablehnen, binnen sieben Tagen.</p>
              <ul>
                {zurPruefung.map((e) => {
                  const n = e.frist ? tageBis(heute, e.frist) : null;
                  return (
                    <li key={e.id}>
                      <button type="button" className="cg-al-bg-name" onClick={() => springen(e)}>{e.a.kundeName}</button>
                      <span className="cg-ref">{e.a.ref}</span>
                      <span className={n != null && n <= 1 ? "cg-al-frist rot" : "cg-al-frist"}>{e.frist ? `bis ${tagWort(e.frist, heute)}${n != null && n > 1 ? ` · noch ${n} Tage` : n != null && n < 0 ? " · vorbei" : ""}` : "Frist nicht lesbar"}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          <div className="cg-al-suche">
            <Lupe />
            <input type="search" value={suche} onChange={(e) => setSuche(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape" && suche) { e.preventDefault(); setSuche(""); } }}
                   placeholder="Name, Firma, E-Mail, Telefon oder Angebots-Nr." aria-label="Angebote suchen" />
          </div>
          <div className="cg-al-reiter" role="tablist" aria-label="Angebote nach Stand">
            {ANGEBOT_SICHTEN.map((x) => (
              <button key={x.key} type="button" role="tab" aria-selected={sicht === x.key} data-sicht={x.key}
                      className={`cg-al-bg-reiter${sicht === x.key ? " an" : ""}${x.key === "eingereicht" && zahl.eingereicht > 0 ? " achtung" : ""}`}
                      onClick={() => setSicht(x.key)}>
                {x.text}<em>{zahl[x.key]}</em>
              </button>
            ))}
          </div>
          {sichtbar.length === 0 ? (
            <p className="cg-leer" role="status">
              {q ? `Nichts zu „${suche.trim()}“ in diesem Reiter.` : "In diesem Reiter steht nichts."}
              {andere.length > 0 && <> Treffer in: {andere.map((x) => <button key={x.key} type="button" className="cg-al-bg-mini" onClick={() => setSicht(x.key)}>{x.text} ({zahl[x.key]})</button>)}</>}
            </p>
          ) : (
            <details className="cg-al-uebersicht" open>
              <summary>Übersicht · {sichtbar.length === 1 ? "1 Angebot" : `${sichtbar.length} Angebote`}{q ? ` zu „${suche.trim()}“` : ""}</summary>
              <ol>
                {sichtbar.map((e) => {
                  const st = standKurz(e, heute);
                  return (
                    <li key={e.id} data-al-ref={e.a.ref}>
                      <button type="button" className="cg-al-bg-zeile" onClick={() => springen(e)}>
                        <b>{e.a.kundeName}</b>
                        <span className="cg-al-art">{artVon(e.a)} · <span className="cg-ref">{e.a.ref}</span></span>
                        <span className={`cg-al-stand ${st.ton}`}><i aria-hidden="true" />{st.text}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </details>
          )}
        </section>
      )}
      {sichtbar.map(({ a }) => <Fragment key={`rolle-${a.id}`}><RolleHinweis rollen={(a as unknown as { andereRolle?: AndereRolle[] }).andereRolle} />{((a) => {
        // E-301: Firmenangebote haben ihren eigenen Block (Teile, Garantie, Beteiligungen, Kündigung).
        // E-312: Begleitverträge für Bestandskunden — schlanker Block (LLC-Namen, Wahl, Link, Vertrag).
        if ((a as unknown as { art?: string }).art === "begleit") return <BegleitAngebotBlock key={a.id} a={a as unknown as BegleitAngebot} kopieren={kopieren} />;
        // E-646: der Folgevertrag — neue Gesellschaft, keine Teile.
        if ((a as unknown as { art?: string }).art === "folge") return <FolgeAngebotBlock key={a.id} a={a as unknown as FolgeAngebot} aktion={aktion} busy={busy} kopieren={kopieren} />;
        if ((a as unknown as { art?: string }).art === "koop") return <KoopAngebotBlock key={a.id} a={a as unknown as KoopAngebot} aktion={aktion} busy={busy} kopieren={kopieren} />;
        if ((a as unknown as { art?: string }).art === "kapital") return <KapitalAngebotBlock key={a.id} a={a as unknown as KapitalAngebot} aktion={aktion} busy={busy} kopieren={kopieren} />;
        if ((a as unknown as { art?: string }).art === "firma") return <FirmaAngebotBlock key={a.id} a={a as unknown as FirmaAngebot} aktion={aktion} busy={busy} kopieren={kopieren} buerginFelder={V.buerginFelder} />;
        const t1 = a.teile.find((t) => t.nr === 1); const t2 = a.teile.find((t) => t.nr === 2);
        return (
          <section key={a.id} className={`cz-block cg-angebot cg-${a.status}`} data-angebot={a.ref}>
            <header className="cg-angebot-kopf">
              <div>
                <h3>{a.kundeName} <span className="cg-ref">{a.ref}</span></h3>
                <p className="cm-klartext">{eur(a.gesamtCents)} gesamt · Teil 1 {eur(a.parameter.teil1Cents)} sofort · Teil 2 {eur(a.parameter.teil2Cents)} beim Meilenstein · Frist {a.parameter.fristWochen} Wochen · gültig bis {datum(a.gueltigBis)}</p>
              </div>
              <span className={`cg-marke cg-marke-${a.status === "angenommen" ? "gestartet" : a.status === "offen" ? "offen" : "storniert"}`}>{STATUS_TEXT[a.status]}</span>
            </header>

            <div className="cg-links">
              {/* Endabnahme 01.10.2026: Solange der Registernachweis der Bürgin fehlt, gibt es „Link kopieren" nicht — nur die
                  Vorschau. Der Grund steht daneben; nach der Annahme hat der Kunde den Link ohnehin. */}
              {a.link && <span className="cg-linkzeile"><a href={a.link} target="_blank" rel="noreferrer" title="Vorschau — nimmt nicht an">Kundenseite (Vorschau)</a>
                {a.status === "offen" && a.versandSperre
                  ? <span className="cg-rot" data-versand="gesperrt"><b>Versand gesperrt:</b> {a.versandSperre}</span>
                  : <button type="button" className="cg-knopf" onClick={() => kopieren(a.link!)}>Link kopieren</button>}
              </span>}
              <a href={a.vertragUrl} target="_blank" rel="noreferrer">{a.status === "angenommen" ? "Vertrag mit Annahmevermerk (PDF)" : "Vertragsentwurf (PDF)"}</a>
              {a.pruefberichtUrl && <a href={a.pruefberichtUrl} target="_blank" rel="noreferrer">Anlage 2: Prüfbericht (PDF)</a>}
              {/* Gegenprüfung 01.10.2026: Das Blatt zum eigenhändigen Unterschreiben — mit Prüfsumme dieser Fassung (§ 766 BGB). */}
              <a href={a.anlage1Url} target="_blank" rel="noreferrer" title="Zum eigenhändigen Unterschreiben">Anlage 1 (PDF) · Prüfsumme {a.anlage1Pruefsumme.slice(0, 12)}…</a>
              {a.officeLink && <a href={a.officeLink}>Auftrag im Office ({a.auftragRef})</a>}
            </div>

            <AngebotUnterlagen angebotId={a.id} kundeLink={a.link ?? null} />

            <AufrufBlock x={a.aufrufe ?? null} />

            {a.status === "offen" && (
              a.fehlt.length > 0
                ? <div className="cg-pflicht"><b>Annahme gesperrt — es fehlt:</b><ul>{a.fehlt.map((f) => <li key={f}>{f}</li>)}</ul></div>
                : <p className="cm-klartext cg-gut">Vollständig — der Kunde kann annehmen.</p>
            )}

            <div className="cg-zwei">
              <div>
                <h4>Bürgin: {a.buergin.name}</h4>
                <p className="cm-klartext">{[a.buergin.bundesstaat, a.buergin.anschrift].filter(Boolean).join(" · ") || "—"}</p>
                <p className="cm-klartext">Register: {a.buergin.registernummer || <span className="cg-rot">fehlt</span>} · vertreten durch {a.buergin.vertreter || "—"} ({a.buergin.funktion || <span className="cg-rot">Funktion fehlt</span>}) · eigenhändig unterschrieben: {a.buergin.unterzeichnetAm ? datum(a.buergin.unterzeichnetAm) : <span className="cg-rot">offen</span>} · {a.buergin.bestaetigt ? `bestätigt${a.buergin.bestaetigtGrundlage ? ` (Grundlage: ${a.buergin.bestaetigtGrundlage})` : ""}` : <span className="cg-rot">nicht bestätigt</span>}</p>
                {a.knoepfe.aendern
                  ? <p className="cm-fein">{a.knoepfe.aendern}</p>
                  : <button type="button" className="cg-knopf cg-knopf-buergin" onClick={() => { setOffen({ id: a.id, art: "buergin" }); setForm({ ...a.buergin }); }}>Pflichtfelder der Bürgin eintragen</button>}
              </div>
              <div>
                <h4>Anlage 2: Prüfbericht</h4>
                {a.pruefbericht
                  ? <p className="cm-klartext">{a.pruefbericht.ergebnis}{a.pruefbericht.boniPunkte != null ? ` · Boni-Ampel ${a.pruefbericht.boniPunkte} Punkte (${a.pruefbericht.boniLabel})` : ""}{a.pruefbericht.sanktionen ? "" : " · Sanktionslisten: steht aus"}</p>
                  : <p className="cm-klartext cg-rot">Kein Prüfbericht — sperrt die Annahme.</p>}
                {a.status === "offen" && a.personId && <button type="button" className="cg-knopf" disabled={busy === `pb${a.id}`} onClick={() => aktion(`pb${a.id}`, `/admin/global/angebote/${a.id}/pruefbericht`, {})}>Bonitätsteil aus den Daten neu rechnen</button>}
              </div>
            </div>

            {a.status === "angenommen" && (
              <div className="cg-annahme">
                <p className="cm-klartext">Angenommen am {datumZeit(a.angenommenAm)} · IP {a.ip ?? "—"} · Prüfsumme {a.textHash?.slice(0, 16)}… · sofortiger Beginn: {a.schalter?.sofortBeginn ? "ja" : "nein"} · Jahresbetreuung: {a.schalter?.jahresbetreuung ? "ja" : "nein"}</p>
                {a.nacharbeitFehler && <p className="cm-klartext cg-rot">Nach der Annahme hing etwas: {a.nacharbeitFehler}</p>}
                {a.bestaetigungMailFehler && !a.bestaetigungMailAm && <p className="cm-klartext cg-rot">Bestätigungsmail ging nicht raus: {a.bestaetigungMailFehler}</p>}
                {a.startgespraech && <StartgespraechZeile sg={a.startgespraech} />}
                {(a.nacharbeitFehler || (a.bestaetigungMailFehler && !a.bestaetigungMailAm) || (a.startgespraech && !a.startgespraech.terminId && a.startgespraech.fehler)) && <button type="button" className="cg-knopf" disabled={busy === `nach${a.id}`} onClick={() => aktion(`nach${a.id}`, `/admin/global/angebote/${a.id}/nachholen`, {})}>Nachholen</button>}
                <div className="cm-tab-halter"><table className="cm-tab cg-teile">
                  <thead><tr><th>Teil</th><th>Betrag</th><th>Stand</th><th>Rechnung</th></tr></thead>
                  <tbody>
                    {[t1, t2].filter(Boolean).map((t) => (
                      <tr key={t!.nr}>
                        <td><b>{t!.titel}</b></td>
                        <td>{eur(t!.betragCents)}</td>
                        <td>{t!.entfallenAm ? <span className="cg-rot">entfallen — {t!.entfallenGrund}</span>
                          : t!.zahlungsstatus === "paid" ? <>bezahlt{t!.bezahltAm ? ` am ${datum(t!.bezahltAm)}` : ""}</>
                          : t!.zahlungsstatus === "cancelled" || t!.zahlungsstatus === "superseded" ? <span className="cg-rot">storniert</span>
                          : t!.bestellRef ? <>offen · fällig {datum(t!.faelligAm)}{t!.meilensteinAm ? ` · Meilenstein ${datum(t!.meilensteinAm)} (${t!.meilensteinArt === "karte" ? "Karte" : "Kapital"})` : ""}</>
                          : <span className="cm-wann">erst beim Meilenstein</span>}</td>
                        <td>{t!.rechnungUrl ? <a href={t!.rechnungUrl} target="_blank" rel="noreferrer">{t!.rechnungsnummer ?? "Rechnung"}</a> : "—"}{t!.verwendungszweck ? <span className="cm-klartext">Zweck {t!.verwendungszweck}</span> : null}</td>
                      </tr>
                    ))}
                  </tbody>
                </table></div>
                <p className="cm-klartext">Frist: {a.fristEnde ? <>vom {datum(a.fristBeginn)} bis <b>{datum(a.fristEnde)}</b>{a.fristHemmungTage ? ` (davon ${a.fristHemmungTage} Tage gehemmt)` : ""}</> : "ab Zahlung Teil 1 (ohne Sofortbeginn: nach Widerrufsfrist)"}{a.garantieErfuelltAm ? ` · Garantie erfüllt am ${datum(a.garantieErfuelltAm)} (Kreditrahmen ${usd(a.garantieRahmenUsd ?? 0)}, ${a.garantieKarten} Karten)` : ""}{a.erstattungAusgeloestAm ? ` · Garantiefall vorgemerkt am ${datum(a.erstattungAusgeloestAm)}${a.erstattungCents != null ? ` (${eur(a.erstattungCents)} zu erstatten)` : ""}` : ""}{a.erstattetAm ? ` · überwiesen am ${datum(a.erstattetAm)} (${a.erstattungNotiz})` : ""}</p>
                <div className="cg-knoepfe cg-knoepfe-reihe">
                  <span><button type="button" className="cg-knopf cg-knopf-haupt cg-knopf-meilenstein" disabled={!!a.knoepfe.meilenstein} onClick={() => { setOffen({ id: a.id, art: "meilenstein" }); setForm({ art: "", datum: "", eingetragenAm: "", beleg: "" }); }}>Meilenstein erreicht → Rechnung Teil 2</button>{a.knoepfe.meilenstein && <span className="cm-fein">{a.knoepfe.meilenstein}</span>}</span>
                  <span><button type="button" className="cg-knopf cg-knopf-haupt" disabled={!!a.knoepfe.garantie} onClick={() => { setOffen({ id: a.id, art: "garantie" }); setForm({ erfuelltAm: "", rahmenUsd: "", karten: "", beleg: "" }); }}>Garantie erfüllt (Kreditrahmen ≥ {usd(a.parameter.kapitalZielUsd)} + {a.parameter.kartenZiel} Karten)</button>{a.knoepfe.garantie && <span className="cm-fein">{a.knoepfe.garantie}</span>}</span>
                  <span><button type="button" className="cg-knopf" disabled={!!a.knoepfe.hemmung} onClick={() => { setOffen({ id: a.id, art: "hemmung" }); setForm({ aufgefordertAm: "", erbrachtAm: "", grund: "" }); }}>Frist hemmen</button>{a.knoepfe.hemmung && <span className="cm-fein">{a.knoepfe.hemmung}</span>}</span>
                  <span><button type="button" className="cg-knopf cg-knopf-storno cg-knopf-erstattung" disabled={!!a.knoepfe.erstattung} onClick={() => { setOffen({ id: a.id, art: "erstattung" }); setForm({}); }}>Garantiefall → Erstattung {eur(a.erstattungCents ?? a.erstattungVorschau.summeCents)} vormerken</button>{a.knoepfe.erstattung && <span className="cm-fein">{a.knoepfe.erstattung}</span>}</span>
                  {a.erstattungAusgeloestAm && !a.erstattetAm && <span><button type="button" className="cg-knopf" onClick={() => { setOffen({ id: a.id, art: "ueberwiesen" }); setForm({ am: "", notiz: "" }); }}>Erstattung überwiesen</button></span>}
                </div>
              </div>
            )}

            {a.status === "offen" && <button type="button" className="cg-knopf cg-knopf-storno" onClick={() => { setOffen({ id: a.id, art: "zurueck" }); setForm({ grund: "" }); }}>Angebot zurückziehen</button>}
            {a.status === "zurueckgezogen" && <p className="cm-klartext">Zurückgezogen am {datum(a.zurueckgezogenAm)}: {a.zurueckgezogenGrund}</p>}

            {offen?.id === a.id && offen.art === "buergin" && (
              <div className="cg-form cg-form-breit">
                <div className="cg-raster">
                  {V.buerginFelder.map((f) => (
                    <label key={String(f.schluessel)} title={f.hinweis}>{f.bezeichnung}
                      <input type={f.schluessel === "unterzeichnetAm" ? "date" : "text"} value={String(form[f.schluessel] ?? "")} onChange={(e) => setForm({ ...form, [f.schluessel]: e.target.value })} />
                      <span className="cm-fein">{f.hinweis}</span>
                    </label>
                  ))}
                </div>
                <label className="cg-haken"><input type="checkbox" checked={form.bestaetigt === true} onChange={(e) => setForm({ ...form, bestaetigt: e.target.checked })} /> Bundesstaat, Anschrift, Vertretung bestätigt — Grundlage eintragen (z. B. SS-4, Registerauszug).</label>
                <p className="cm-fein">Anlage 1 von Hand (§ 766 BGB): Original per Post an den Kunden, Scan in die Akte — dann Datum eintragen.</p>
                <div className="cg-form-knoepfe">
                  <button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `b${a.id}`} onClick={() => aktion(`b${a.id}`, `/admin/global/angebote/${a.id}`, { buergin: form }, "PUT")}>Speichern</button>
                  <button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button>
                </div>
              </div>
            )}
            {offen?.id === a.id && offen.art === "meilenstein" && (
              <div className="cg-form cg-form-breit" role="dialog" aria-label="Meilenstein eintragen">
                <div className="cg-raster">
                  <label>Was ist passiert?
                    <select value={form.art} onChange={(e) => setForm({ ...form, art: e.target.value })}>
                      <option value="">Bitte wählen</option>
                      <option value="kapital">Erstes Kapital an die Gesellschaft ausgezahlt</option>
                      <option value="karte">Erste Business-Kreditkarte freigeschaltet</option>
                    </select>
                  </label>
                  <label>Am (Auszahlung bzw. Freischaltung)<input type="date" value={form.datum} onChange={(e) => setForm({ ...form, datum: e.target.value })} /></label>
                  <label>Gesellschaft eingetragen am<input type="date" value={form.eingetragenAm} onChange={(e) => setForm({ ...form, eingetragenAm: e.target.value })} /></label>
                </div>
                <label>Beleg (intern, kein Bankname an den Kunden)<textarea rows={2} value={form.beleg} onChange={(e) => setForm({ ...form, beleg: e.target.value })} placeholder="z. B. Mitteilung des Instituts vom … im Dokumentenraum" /></label>
                <p className="cm-fein">Erzeugt die Rechnung Teil 2 ({eur(a.parameter.teil2Cents)}, {a.parameter.teil2ZielTage} Tage) und mailt sie dem Kunden.</p>
                <div className="cg-form-knoepfe">
                  <button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `m${a.id}` || !form.art || !form.datum || !form.eingetragenAm || String(form.beleg || "").trim().length < 20} onClick={() => aktion(`m${a.id}`, `/admin/global/angebote/${a.id}/meilenstein`, form)}>Rechnung Teil 2 stellen</button>
                  <button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button>
                </div>
                {String(form.beleg || "").trim().length < 20 && <p className="cm-fein">Noch {20 - String(form.beleg || "").trim().length} Zeichen.</p>}
              </div>
            )}
            {offen?.id === a.id && offen.art === "garantie" && (
              <div className="cg-form cg-form-breit" role="dialog" aria-label="Garantie erfüllt eintragen">
                {/* E-271: Garantieziel = Kreditrahmen (Kreditlinien/Darlehen zusammen, ohne Kartenlimits) UND Karten, bis zum Fristende. */}
                <div className="cg-raster">
                  <label>Vollständig erreicht am<input type="date" value={form.erfuelltAm} onChange={(e) => setForm({ ...form, erfuelltAm: e.target.value })} /></label>
                  <label>Kreditrahmen gesamt (USD, ohne Kartenlimits)<input inputMode="numeric" value={form.rahmenUsd} onChange={(e) => setForm({ ...form, rahmenUsd: e.target.value })} placeholder={String(a.parameter.kapitalZielUsd)} /></label>
                  <label>Freigeschaltete Karten<input inputMode="numeric" value={form.karten} onChange={(e) => setForm({ ...form, karten: e.target.value })} placeholder={String(a.parameter.kartenZiel)} /></label>
                </div>
                <label>Belege (intern, kein Bankname an den Kunden)<textarea rows={2} value={form.beleg} onChange={(e) => setForm({ ...form, beleg: e.target.value })} placeholder="z. B. Kreditzusagen und drei Kartenbestätigungen im Dokumentenraum" /></label>
                <p className="cm-fein" title="Garantie aus Ziffer 3 Absatz 1">Fristwarnungen und Garantiefall entfallen. Datum spätestens am Fristende ({datum(a.fristEnde)}).</p>
                <div className="cg-form-knoepfe">
                  <button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `g${a.id}` || !form.erfuelltAm || !form.rahmenUsd || !form.karten || String(form.beleg || "").trim().length < 20} onClick={() => aktion(`g${a.id}`, `/admin/global/angebote/${a.id}/garantie`, form)}>Garantie erfüllt eintragen</button>
                  <button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button>
                </div>
                {String(form.beleg || "").trim().length < 20 && <p className="cm-fein">Noch {20 - String(form.beleg || "").trim().length} Zeichen.</p>}
              </div>
            )}
            {offen?.id === a.id && offen.art === "hemmung" && (
              <div className="cg-form cg-form-breit">
                {/* Gegenprüfung 01.10.2026: Die Ruhezeit wird gerechnet, nicht getippt — Aufforderung + sieben Tage bis zur erbrachten Mitwirkung (oder bis heute). */}
                <div className="cg-raster">
                  <label>Aufforderung in Textform am<input type="date" value={form.aufgefordertAm} onChange={(e) => setForm({ ...form, aufgefordertAm: e.target.value })} /></label>
                  <label>Mitwirkung erbracht am (leer = fehlt noch)<input type="date" value={form.erbrachtAm} onChange={(e) => setForm({ ...form, erbrachtAm: e.target.value })} /></label>
                </div>
                <label>Fehlende Mitwirkung (min. 20 Zeichen, steht in der Kundenmail)<textarea rows={2} value={form.grund} onChange={(e) => setForm({ ...form, grund: e.target.value })} /></label>
                <p className="cm-fein" title="Ziffer 6 Absatz 3: Ruht ab Aufforderung + 7 Tage bis zur Mitwirkung (fehlt sie noch: bis heute). Nichts zählt doppelt.">Nur bei fehlender Mitwirkung des Kunden — nie wegen Behörden, Instituten oder uns. Neues Fristende geht sofort per Mail an ihn.</p>
                <div className="cg-form-knoepfe">
                  <button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `h${a.id}` || !form.aufgefordertAm || String(form.grund || "").trim().length < 20} onClick={() => aktion(`h${a.id}`, `/admin/global/angebote/${a.id}/hemmung`, form)}>Ruhezeit eintragen</button>
                  <button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button>
                </div>
              </div>
            )}
            {offen?.id === a.id && offen.art === "erstattung" && (
              <div className="cg-form cg-form-breit" role="dialog" aria-label="Garantiefall vormerken">
                <p className="cm-fein" title="Teil 1 geht über den Storno-Weg mit Erstattung (Provisionen zurück). Die Aufgabe „Erstattung veranlassen“ nennt Gesamtbetrag und spätestes Datum."><b>Frist am {datum(a.fristEnde)} abgelaufen, Garantie nicht erreicht.</b> Zu erstatten: <b>{eur(a.erstattungVorschau.summeCents)}</b> (alles Gezahlte). Teil 2: {a.erstattungVorschau.teil2Fall === "bezahlt → erstattet" ? "bezahlt → wird mit erstattet" : a.erstattungVorschau.teil2Fall === "offen → storniert" ? "offen → wird storniert" : a.erstattungVorschau.teil2Fall === "schon storniert" ? "schon storniert" : "entfällt"}. Bewegt KEIN Geld — Justin bekommt eine dringende Aufgabe, der Kunde eine Mail.</p>
                <div className="cg-form-knoepfe">
                  <button type="button" className="cg-knopf cg-knopf-storno" disabled={busy === `e${a.id}`} onClick={() => aktion(`e${a.id}`, `/admin/global/angebote/${a.id}/erstattung`, {})}>Garantiefall jetzt vormerken</button>
                  <button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button>
                </div>
              </div>
            )}
            {offen?.id === a.id && offen.art === "ueberwiesen" && (
              <div className="cg-form cg-form-breit">
                <div className="cg-raster">
                  <label>Überwiesen am<input type="date" value={form.am} onChange={(e) => setForm({ ...form, am: e.target.value })} /></label>
                  <label>Bankreferenz oder Notiz<input value={form.notiz} onChange={(e) => setForm({ ...form, notiz: e.target.value })} /></label>
                </div>
                <div className="cg-form-knoepfe">
                  <button type="button" className="cg-knopf cg-knopf-haupt" disabled={busy === `u${a.id}`} onClick={() => aktion(`u${a.id}`, `/admin/global/angebote/${a.id}/erstattung-ueberwiesen`, form)}>Eintragen</button>
                  <button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button>
                </div>
              </div>
            )}
            {offen?.id === a.id && offen.art === "zurueck" && (
              <div className="cg-form">
                <label>Grund<textarea rows={2} value={form.grund} onChange={(e) => setForm({ ...form, grund: e.target.value })} /></label>
                <div className="cg-form-knoepfe">
                  <button type="button" className="cg-knopf cg-knopf-storno" disabled={busy === `z${a.id}` || String(form.grund || "").trim().length < 5} onClick={() => aktion(`z${a.id}`, `/admin/global/angebote/${a.id}/zurueckziehen`, form)}>Zurückziehen</button>
                  <button type="button" className="cg-knopf" onClick={() => setOffen(null)}>Abbrechen</button>
                </div>
              </div>
            )}

            {a.verlauf.length > 0 && (
              <details className="cg-verlauf"><summary>Verlauf ({a.verlauf.length})</summary>
                <ul>{a.verlauf.slice().reverse().map((v, i) => <li key={i}><span className="cm-wann">{datumZeit(v.am)} · {v.wer}</span> {v.was}</li>)}</ul>
              </details>
            )}
          </section>
        );
      })(a)}</Fragment>)}
    </div>
  );
}
