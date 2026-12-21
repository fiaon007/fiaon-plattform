// /app — Heute (Bauvorlage 3.2): Gruß, Ruhe-Zeile, Band, Rahmen-Karte (das eine
// Navy-Glas), Jetzt-Karte, In Arbeit bei FIAON, Brief-Karte, Ansprechperson.
// Der Primärknopf sitzt NICHT hier, sondern in der Aktionsleiste (Bereich.tsx).
//
// 24.09.2026 (E-240): Das Band kennt die Bonitätsauskunft. Sie ist nicht im
// Paket, und /app zeigte sie nur als optionales Upload-Feld — wer ein bezahltes
// Paket und keine Auskunft hat, las nirgends, dass FIAON sie holen kann. Jetzt
// zwei Zustände: „bestellt, Zahlung offen" (seine eigene Bestellung, immer) und
// „fehlt noch" (Angebot, nur ohne Werbesperre). Beide nach den Pflichtschritten
// Zahlung, Rate, Selbstauskunft und Terminwahl — vor dem Hinweis auf einen schon
// gebuchten Termin, den Zielkarte und „Jetzt dran" ohnehin zeigen.
import { useEffect, useState } from "react";
import { Link } from "wouter";
import type { Rahmenweg } from "@shared/fiaon-rahmenweg";
import type { Bereich, Vorgang } from "./typen";
import { Zielkarte } from "./Weg";
import { api, eur, zeit } from "./Bausteine";
import { LIMIT_TEXTE } from "@shared/fiaon-limit-gespraech";
import { FinanzauswertungKarte } from "@/components/finanzen/Finanzauswertung";
import { AuskunftKaufkarte, fehltText } from "@/components/kunde/AuskunftKauf";
import { PartnerGespraechKarte } from "@/components/kunde/PartnerGespraechKarte";

interface BerichtKurz { monat: string; monatText: string; grosseZahlCents: number; grosseZahlText: string; gelesen: boolean }
const DEMO_BERICHT: BerichtKurz = { monat: "2026-08", monatText: "August 2026", grosseZahlCents: 59742, grosseZahlText: "Im August für Sie geholt: 597,42 € im Monat.", gelesen: false };
const folgemonatText = () => { const d = new Date(); d.setMonth(d.getMonth() + 1, 1); return new Intl.DateTimeFormat("de-DE", { month: "long", timeZone: "Europe/Berlin" }).format(d); };

export function Heute({ b, rw, basis, post, demo, briefAn = true }: { b: Bereich; rw: Rahmenweg; basis: string; post: Vorgang[] | null; demo: boolean; briefAn?: boolean }) {
  const std = new Date().getHours();
  const gruss = std < 11 ? "Guten Morgen" : std < 18 ? "Guten Tag" : "Guten Abend";
  const startFertig = !!b.onboardingGelaufen || rw.schritte.some((s) => s.key === "startgespraech" && s.stand === "erledigt");
  const terminIso = b.termin?.beginn ? String(b.termin.beginn).slice(0, 10) : null;
  const terminGebucht = !!terminIso && terminIso >= new Date().toISOString().slice(0, 10) && b.termin!.status !== "abgesagt" && b.termin!.status !== "verpasst";
  const laufend = (post ?? []).filter((v) => v.offen).slice(0, 3);
  const briefeGesendet = (post ?? []).filter((v) => v.art === "brief").length;
  const ap = b.ansprechpartner;
  // E-283: Karte zum Limit-Gespräch nur, wenn es JETZT etwas zu sehen gibt — buchbar oder gebucht (kommend).
  const lg = b.limitGespraech ?? null;
  const limitKarte = !!lg && (lg.grund === "frei" || (lg.grund === "gebucht" && !!lg.gebucht && !lg.gebucht.vorbei));
  // Zahl des Monats: nur ein GESPEICHERTER Bericht (Beleg, nicht Anzeige). Isolierter Abruf — fällt er aus, fällt nur diese Karte.
  const [bericht, setBericht] = useState<BerichtKurz | null | undefined>(demo ? DEMO_BERICHT : undefined);
  useEffect(() => {
    if (demo) return;
    api(`/kunde/${encodeURIComponent(b.kunde.ref)}/app/bericht-letzter`).then((r) => setBericht(r.ok && r.json?.ok && r.json.bericht ? r.json.bericht : null)).catch(() => setBericht(null));
  }, [b.kunde.ref, demo]);

  // Band: genau ein Zustand, in dieser Reihenfolge.
  let band: { text: string; zusatz?: string; aktion: string | null; href: string | null; extern?: boolean } | null = null;
  const ak = b.auskunft ?? null;
  if (!b.stufe.bezahlt) band = { text: `Ihre erste Zahlung ist noch offen${b.paket.monatlichCents ? `: ${eur(b.paket.monatlichCents)}` : ""}${b.paket.zahlungsreferenz ? ` · Verwendungszweck ${b.paket.zahlungsreferenz}` : ""}`, aktion: "Jetzt zahlen", href: `${basis}/geld/zahlen` };
  else if (rw.raten.ueberfaellig) band = { text: `Rate ${rw.raten.ueberfaellig.nr} ist${rw.raten.ueberfaellig.seit ? ` seit ${rw.raten.ueberfaellig.seit}` : ""} offen.`, aktion: "Rate zahlen", href: `${basis}/geld/zahlen` };
  // 09.09.2026 (E-168, Punkt 8): Beim ersten Einstieg zuerst die Selbstauskunft — vor dem Startgespräch.
  else if (rw.schritte.some((s) => s.key === "anspruchs_check" && s.stand !== "erledigt")) band = { text: "Ihre Selbstauskunft: Angaben zu Ihrer persönlichen und finanziellen Situation – in Ruhe, eine Frage nach der anderen.", aktion: "Selbstauskunft ausfüllen", href: `${basis}/ansprueche/check` };
  else if (!startFertig && !terminGebucht) band = { text: "Ihr Startgespräch: Wählen Sie eine Zeit. Das Gespräch führen wir am Telefon.", aktion: "Zeit wählen", href: `${basis}/weg` };
  // E-240: seine eigene Bestellung wartet auf Zahlung — die Zahlungsseite ist eine eigene Seite (kein /app-Reiter).
  // E-365: Für die (bezahlte oder im Paket enthaltene) Bonitätsauswertung fehlen Unterlagen — das ist jetzt sein Schritt.
  else if (ak?.auswertung?.stand === "unterlagen_fehlen") band = { text: `Für Ihre Bonitätsauswertung fehlt noch: ${fehltText(ak.auswertung.fehlt)}.`, zusatz: "Ein Handyfoto genügt — dann entwickelt Ihr FIAON-Team Ihren Bericht.", aktion: "Jetzt hochladen", href: `${basis}/unterlagen` };
  else if (ak?.stufe === "offen" && ak.offen && !ak.offen.gemeldet && ak.offen.zahlungsseite && !demo) band = ak.art === "firma"
    ? { text: "Ihre Bonitätsauskunft ist bestellt – die Zahlung ist noch offen.", zusatz: `${ak.offen.betragText} · danach fordern wir Ihre Datenkopien bei ${ak.bei} an.`, aktion: "Zur Zahlung", href: ak.offen.zahlungsseite, extern: true }
    : { text: "Ihre Bonitätsauswertung ist bestellt – die Zahlung ist noch offen.", zusatz: `${ak.offen.betragText} · danach laden Sie Ausweis und Kontoauszüge hoch.`, aktion: "Zur Zahlung", href: ak.offen.zahlungsseite, extern: true };
  // E-240/E-365: kaufbar, keine Werbesperre — die Wahl steht unter Unterlagen.
  else if (ak?.darfKaufen && ak.werbung) band = ak.art === "firma"
    ? { text: "Ihre Bonitätsauskunft fehlt noch.", zusatz: `Wir fordern Ihre Datenkopien bei ${ak.bei} an und erklären jeden Eintrag – ${ak.preisText} einmalig.`, aktion: "Ansehen", href: `${basis}/unterlagen` }
    : { text: "Ihre Bonität aus Sicht einer Bank.", zusatz: `Die FIAON-Bonitätsauswertung aus Ihren eigenen Kontoauszügen – ${ak.preisText} einmalig.`, aktion: "Ansehen", href: `${basis}/unterlagen` };
  else if (!startFertig && terminGebucht) band = { text: `Ihr Startgespräch: ${zeit(b.termin!.beginn)} Uhr am Telefon${b.termin!.agent ? ` mit ${b.termin!.agent}` : ""}. Halten Sie Ihr Handy bereit.`, aktion: null, href: null };

  return (
    <>
      <h1 className="ap-gruss ap-auf">{gruss}, {b.kunde.vorname} {b.kunde.nachname}.</h1>
      <p className="ap-ruhe ap-auf">
        {rw.lage === "kunde_dran" && <><b>Eine Sache wartet auf Sie.</b></>}
        {rw.lage === "fiaon_dran" && <><b>Sie müssen heute nichts tun.</b> Wir arbeiten an: {rw.arbeitAn?.titel}{rw.arbeitAn?.seit ? ` — seit ${rw.arbeitAn.seit}` : ""}.</>}
        {rw.lage === "nichts_offen" && <><b>Sie müssen heute nichts tun.</b> Gerade liegt nichts an.</>}
      </p>

      {band && (band.href && band.extern ? (
        <a href={band.href} className="ap-band ap-auf v1" style={{ textDecoration: "none" }}><div><b>{band.text}</b>{band.zusatz && <span>{band.zusatz}</span>}</div>{band.aktion && <span style={{ color: "var(--fi-primaer)", fontWeight: 500, whiteSpace: "nowrap" }}>{band.aktion} →</span>}</a>
      ) : band.href ? (
        <Link href={band.href} className="ap-band ap-auf v1"><div><b>{band.text}</b>{band.zusatz && <span>{band.zusatz}</span>}</div>{band.aktion && <span style={{ color: "var(--fi-primaer)", fontWeight: 500, whiteSpace: "nowrap" }}>{band.aktion} →</span>}</Link>
      ) : (
        <div className="ap-band ap-auf v1"><div><b>{band.text}</b></div></div>
      ))}

      <Link href={`${basis}/weg`} className="ap-auf v1" style={{ textDecoration: "none", display: "block" }}><Zielkarte rw={rw} /></Link>

      {/* E-IT-D (08.10.2026, 4b): eine neu freigegebene Finanz- und Bonitätsauswertung — bis der Kunde sie geöffnet hat. */}
      <div className="ap-auf v1"><FinanzauswertungKarte kundeRef={b.kunde.ref} demo={demo} href={`${basis}/auswertung`} nurNeu /></div>

      {rw.jetzt && (
        <section className="ap-abschnitt ap-auf v2">
          <h2 className="ap-abschnitt-titel">Jetzt dran</h2>
          <div className="ap-karte">
            <h3>{rw.jetzt.titel}</h3>
            <p>{rw.jetzt.text}</p>
            {rw.jetzt.wer === "fiaon" && <p style={{ fontSize: 14, marginTop: 8 }}>Liegt bei FIAON{rw.arbeitAn?.seit ? ` seit ${rw.arbeitAn.seit}` : ""}. Sie müssen dafür nichts tun.</p>}
          </div>
        </section>
      )}

      <section className="ap-abschnitt ap-auf v3">
        <h2 className="ap-abschnitt-titel">In Arbeit bei FIAON</h2>
        {laufend.length === 0 ? (
          <div className="ap-karte"><p style={{ margin: 0 }}>Noch kein Vorgang. Der erste entsteht in Ihrem Startgespräch – oder mit Ihrem ersten Brief. <Link href={`${basis}/brief`} className="ap-link">Brief fotografieren</Link></p></div>
        ) : (
          <div className="ap-karte" style={{ padding: "4px 16px" }}>
            {laufend.map((v) => (
              <div key={v.id} className="ap-zeile" style={{ minHeight: 56, alignItems: "center", borderTop: "1px solid var(--fi-linie)" }}>
                <span style={{ color: "var(--fi-text)", minWidth: 0 }}>{v.artText}{v.empfaenger ? ` · bei ${v.empfaenger}` : ""}{v.versandtAm ? ` seit ${v.versandtAm}` : v.eingegangenAm ? ` · eingegangen ${v.eingegangenAm}` : ""}</span>
                <b style={{ fontWeight: 500, fontSize: 13, color: v.stand === "nachfrage" ? "var(--fi-warnung)" : "var(--fi-text-leise)" }}>{v.stand === "nachfrage" ? "überfällig — wir haken nach" : v.fristAm ? `Antwort bis ${v.fristAm}` : v.standText}</b>
              </div>
            ))}
            <Link href={`${basis}/vorgaenge`} className="ap-link" style={{ display: "block", padding: "12px 0 8px", fontSize: 15 }}>Alle Vorgänge →</Link>
          </div>
        )}
      </section>

      <section className="ap-abschnitt ap-auf v3">

        {bericht ? (

          <Link href={`${basis}/geld/bericht/${bericht.monat}`} className="ap-karte" style={{ display: "block", textDecoration: "none" }}>

            <h2 className="ap-abschnitt-titel" style={{ padding: 0 }}>{bericht.monatText}</h2>

            <div className="ap-zahl" style={{ marginTop: 6 }}>{eur(bericht.grosseZahlCents)}</div>

            <p style={{ marginTop: 4 }}>{bericht.grosseZahlText}</p>

            <span className="ap-link" style={{ display: "inline-block", marginTop: 8 }}>Nachrechnen →</span>

          </Link>

        ) : bericht === null ? (

          <p className="ap-fuss">Ihr erster Monatsbericht erscheint am 1. {folgemonatText()}.</p>

        ) : null}

      </section>


      {briefeGesendet === 0 && briefAn && (
        <Link href={`${basis}/brief`} className="ap-karte ap-auf v3" style={{ display: "block", textDecoration: "none" }}>
          <h3>Ein Brief macht Ihnen Sorgen?</h3>
          <p>Fotografieren Sie ihn ab – wir ordnen ihn Ihrer Akte zu und sagen Ihnen, was wir daraus machen. Sie müssen nichts erklären.</p>
          <span className="ap-link" style={{ display: "inline-block", marginTop: 10 }}>Brief fotografieren →</span>
        </Link>
      )}

      {/* E-282 (05.10.2026): Ohne persönliche FIAON-PIN eine ruhige Karte — kein Band, denn nichts
          daran ist dringend. Nur bei sicherem „keine PIN“ (false), nie bei unbekanntem Stand, nie in der Demo. */}
      {b.pinGesetzt === false && !demo && (
        <Link href={`${basis}/mehr/pin`} className="ap-karte ap-auf v3" style={{ display: "block", textDecoration: "none" }} data-fiaon="heute-pin">
          <h3>Persönliche PIN festlegen</h3>
          <p>Vier Ziffern, an denen wir Sie am Telefon sicher erkennen. Sie ist nicht die PIN Ihrer Karte.</p>
          <span className="ap-link" style={{ display: "inline-block", marginTop: 10 }}>PIN festlegen →</span>
        </Link>
      )}

      {/* E-283 (05.10.2026): Limit-Gespräch — eine ruhige Karte wie die PIN-Karte, kein Band: Nichts daran ist
          dringend. Nur bei „jetzt buchbar“ oder einem gebuchten, kommenden Gespräch; sonst steht der Stand unter Mehr. */}
      {limitKarte && lg && (
        <Link href={`${basis}/mehr/limit`} className="ap-karte ap-auf v3" style={{ display: "block", textDecoration: "none" }} data-fiaon="heute-limit">
          <h3>{LIMIT_TEXTE.titel}</h3>
          <p>{lg.grund === "frei" ? `${LIMIT_TEXTE.heuteFrei} ${LIMIT_TEXTE.unterzeile(null)}` : lg.gebucht ? LIMIT_TEXTE.gebucht(lg.gebucht) : ""}</p>
          <span className="ap-link" style={{ display: "inline-block", marginTop: 10 }}>{lg.grund === "frei" ? `${LIMIT_TEXTE.knopf} →` : "Ansehen →"}</span>
        </Link>
      )}

      {/* E-386/E-617: das kostenlose Partner-Gespräch. Ob die Karte erscheint, entscheidet der Server (Partner aktiv, keine Sperre,
          kein Global). E-617 (21.12.2026): auch mit überfälliger Rate — vorher sahen sie deshalb fast keine Kunden, und
          genau dort helfen Ordnung und ein guter Rat. */}
      {b.stufe.bezahlt && <PartnerGespraechKarte kundeRef={b.kunde.ref} demo={demo} />}

      <section className="ap-abschnitt ap-auf v4">
        <div className="ap-karte" style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {ap ? (
            <>
              <span className="ap-avatar" style={{ flex: "none" }}>{ap.name.split(" ").map((t) => t[0]).join("").slice(0, 2).toUpperCase()}</span>
              <div style={{ flex: 1, minWidth: 0 }}><span style={{ display: "block" }}>Bei FIAON kümmert sich <b style={{ fontWeight: 500 }}>{ap.name}</b> um Sie.</span><Link href={`${basis}/mehr/hilfe`} className="ap-link" style={{ fontSize: 14 }}>Nachricht schreiben</Link></div>
            </>
          ) : (
            <div style={{ flex: 1 }}><span>Ihr FIAON-Team kümmert sich um Sie.</span></div>
          )}
        </div>
      </section>
      {demo && <p className="ap-fuss">Demo-Ansicht mit festen Vorführdaten – kein echtes Konto.</p>}
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// NUR DIE BONITÄTSAUSWERTUNG (E-365, 14.10.2026)
//
// Wer die Auswertung für 149 € ohne Paket gekauft hat, sah in /app den ganzen Paketweg: Selbstauskunft,
// Startgespräch, elf Schritte zur Karte, Raten. Jetzt sieht er nur, was ihn betrifft: den Stand seiner
// Auswertung (Kaufkarte im Stand), den fertigen Bericht — und danach ruhig den nächsten Schritt mit FIAON
// (eine Seite der Website, keine Werbung per Post).
// ═══════════════════════════════════════════════════════════════════════════
export function NurAuswertungHeute({ b, basis, demo }: { b: Bereich; basis: string; demo: boolean }) {
  const std = new Date().getHours();
  const gruss = std < 11 ? "Guten Morgen" : std < 18 ? "Guten Tag" : "Guten Abend";
  const ak = b.auskunft ?? null;
  const stand = ak?.auswertung?.stand ?? (ak?.stufe === "offen" ? "zahlung_offen" : null);
  const ruhe = stand === "unterlagen_fehlen" ? <><b>Eine Sache wartet auf Sie:</b> Ihre Unterlagen.</>
    : stand === "liegt_vor" ? <><b>Ihre Bonitätsauswertung ist fertig.</b></>
    : stand === "zahlung_offen" ? <><b>Ihre Zahlung ist noch offen.</b></>
    : <><b>Sie müssen heute nichts tun.</b> Ihr FIAON-Team arbeitet an Ihrer Bonitätsauswertung.</>;
  return (
    <>
      <h1 className="ap-gruss ap-auf">{gruss}, {b.kunde.vorname} {b.kunde.nachname}.</h1>
      <p className="ap-ruhe ap-auf">{ruhe}</p>
      {ak && (
        <section className="ap-abschnitt ap-auf v1" data-fiaon="nur-auswertung">
          <div className="ap-karte"><AuskunftKaufkarte kauf={ak} variante="ap" demo={demo} hochladen={`${basis}/unterlagen`} /></div>
        </section>
      )}
      <div className="ap-auf v1"><FinanzauswertungKarte kundeRef={b.kunde.ref} demo={demo} href={`${basis}/auswertung`} /></div>
      {stand === "liegt_vor" && (
        <section className="ap-abschnitt ap-auf v1">
          <h2 className="ap-abschnitt-titel">Ihr nächster Schritt</h2>
          <div className="ap-karte">
            <h3>Konto und Karte mit FIAON</h3>
            <p>Mit einem FIAON-Paket begleitet Sie Ihre Ansprechperson auf dem Weg zu Konto und Karte bei unserer Partnerbank — auf Grundlage Ihrer Bonitätsauswertung.</p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
              <a className="ap-link" href="/privatkunden">Pakete ansehen →</a>
              <a className="ap-link" href="/partnerbank-dkb">Unsere Partnerbank →</a>
            </div>
          </div>
        </section>
      )}
      {b.ansprechpartner && (
        <p className="ap-fuss ap-auf v1" style={{ marginTop: 14 }}>Fragen? Schreiben Sie {b.ansprechpartner.name} unter <Link href={`${basis}/mehr/hilfe`}>Hilfe und Nachricht</Link>.</p>
      )}
    </>
  );
}
