// ═══════════════════════════════════════════════════════════════════════════
// /zugang/uebergabe#<Token> — DIE EMPFÄNGERSEITE „ZUGANG ÜBERGEBEN" (08.10.2026)
//
// Die digitale Fassung des Übergabe-PDFs: Code eingeben → Willkommen, Zugang,
// Start-Passwort (verdeckt, „Anzeigen", „Kopieren"), drei Schritte, Regeln,
// Ansprechperson → „Ich habe meinen Zugang erhalten und das Passwort geändert".
//
// Das Token steht im ANKER (#…), nicht im Pfad: Ein Anker geht nie an einen
// Server, in kein Zugriffsprotokoll und in keinen Referer. Die Seite schickt es
// nur im Körper ihrer Anfragen (POST /api/fiaon/zugang-uebergabe/…). Ohne den
// Code (getrennt, mündlich) zeigt sie nichts außer dem Stand des Links.
//
// /zugang/:ref (Setz-Link für Kunden, zugang-setzen.tsx) ist eine andere Seite;
// diese Route steht in App.tsx VOR ihr. Gesiezt, wie im PDF. Immer hell.
// Gestaltung (E-699): der gemeinsame Eingang. Erst liegen die Schlüssel bereit,
// nach dem richtigen Code geht die Tür auf. Nur die Passwortzeile hat eigenen Stil.
// Texte: shared/fiaon-zugang-uebergabe.ts (dort prüft sie die Wortwand).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useState } from "react";
import CodeFelder, { LEER6 } from "@/components/zugang/CodeFelder";
import Eingang from "@/components/zugang/Eingang";
import { tuerVorladen } from "@/components/zugang/TuerBild";
import { UEBERGABE_CODE_STELLEN, ZUGANG_UEBERGABE_TEXTE as T, type UebergabeStand } from "@shared/fiaon-zugang-uebergabe";
import "@/styles/zugang-uebergabe.css";

interface Anzeige {
  vorname: string; name: string; rolle: string | null; zugang: string; anmeldeadresse: string; google: boolean;
  passwort: string;
  ansprech: { name: string | null; funktion: string | null; email: string | null; telefon: string | null };
  ausgestelltVon: string | null; ausgestelltAm: string; gueltigBis: string;
}

type Lage =
  | { art: "laedt" }
  | { art: "code"; gueltigBis: string; rest: number }
  | { art: "offen" }
  | { art: "fertig"; vorname: string; wann: string }
  | { art: "zu"; stand: UebergabeStand | "unbekannt" }
  | { art: "zuViele"; minuten: number }
  | { art: "fehler"; text: string };

const zeit = (s: string) => new Date(s).toLocaleString("de-DE", {
  day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin",
}) + " Uhr";

async function senden(pfad: string, koerper: Record<string, unknown>): Promise<{ status: number; json: any }> {
  try {
    const r = await fetch(`/api/fiaon/zugang-uebergabe/${pfad}`, {
      method: "POST", cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(koerper),
    });
    return { status: r.status, json: await r.json().catch(() => null) };
  } catch {
    return { status: 0, json: null };
  }
}

/** Das Token aus dem Anker — nur die erlaubte Form, sonst leer. */
function tokenAusAnker(): string {
  const roh = typeof window === "undefined" ? "" : decodeURIComponent(window.location.hash.replace(/^#/, "")).trim();
  return /^[A-Za-z0-9_-]{43}$/.test(roh) ? roh : "";
}

/** Die Anmeldeadresse als Link, wenn sie wie eine Adresse im Netz aussieht (die Leitung trägt sie frei ein). */
function adresse(roh: string): string | null {
  const a = roh.trim();
  if (!/^(https:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/[^\s<>"]*)?$/i.test(a)) return null;
  return /^https:/i.test(a) ? a : `https://${a}`;
}

export default function ZugangUebergabePage() {
  // AGENTS.md: alle Haken oben, vor dem ersten return.
  const [token] = useState(tokenAusAnker);
  const [lage, setLage] = useState<Lage>({ art: "laedt" });
  const [code, setCode] = useState<string[]>(LEER6);
  const [codeFehler, setCodeFehler] = useState<string | null>(null);
  const [codeFalsch, setCodeFalsch] = useState(false);
  const [laeuft, setLaeuft] = useState(false);
  const [anzeige, setAnzeige] = useState<Anzeige | null>(null);
  const [sichtbar, setSichtbar] = useState(false);
  const [kopiert, setKopiert] = useState<"ja" | "nein" | null>(null);
  const [geaendert, setGeaendert] = useState(false);
  const [bestFehler, setBestFehler] = useState<string | null>(null);

  // Kopf: Titel, keine Suchmaschine, kein Referer. Beim Verlassen zurücksetzen.
  useEffect(() => {
    const vorher = document.title;
    document.title = T.seitenTitel;
    const metas: [string, string][] = [["robots", "noindex, nofollow"], ["referrer", "no-referrer"]];
    const alt = metas.map(([name, wert]) => {
      let m = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
      const neu = !m;
      if (!m) { m = document.createElement("meta"); m.name = name; document.head.appendChild(m); }
      const war = m.content;
      m.content = wert;
      return { m, neu, war };
    });
    return () => {
      document.title = vorher;
      for (const a of alt) { if (a.neu) a.m.remove(); else a.m.content = a.war; }
    };
  }, []);

  useEffect(() => {
    if (!token) { setLage({ art: "zu", stand: "unbekannt" }); return; }
    let an = true;
    void senden("stand", { token }).then(({ status, json }) => {
      if (!an) return;
      if (status === 429) return setLage({ art: "zuViele", minuten: Number(json?.minuten) || 15 });
      if (status === 404) return setLage({ art: "zu", stand: "unbekannt" });
      if (status === 0 || !json) return setLage({ art: "fehler", text: T.verbindung });
      if (!json.ok) return setLage({ art: "fehler", text: json.error || T.verbindung });
      if (json.stand === "offen" || json.stand === "angesehen") setLage({ art: "code", gueltigBis: json.gueltigBis, rest: Number(json.rest) });
      else setLage({ art: "zu", stand: json.stand });
    });
    return () => { an = false; };
  }, [token]);

  // Während der Code getippt wird, kommt schon die Tür: Danach geht sie ohne Pause auf.
  useEffect(() => { if (lage.art === "code") tuerVorladen(); }, [lage.art]);

  const oeffnen = async (wert?: string) => {
    if (laeuft) return;
    setCodeFehler(null); setCodeFalsch(false);
    const c = wert ?? code.join("");
    if (c.length !== UEBERGABE_CODE_STELLEN) { setCodeFehler(T.codeUnvollstaendig); return; }
    setLaeuft(true);
    const { status, json } = await senden("oeffnen", { token, code: c });
    setLaeuft(false);
    if (status === 200 && json?.ok) { setCode(c.split("")); setAnzeige(json.anzeige); setLage({ art: "offen" }); window.scrollTo(0, 0); return; }
    if (status === 401) { setCode(LEER6); setCodeFalsch(true); setCodeFehler(T.codeFalsch(Number(json?.rest) || 1)); return; }
    if (status === 410) { setCode(LEER6); setLage({ art: "zu", stand: json?.stand ?? "abgelaufen" }); return; }
    if (status === 404) { setLage({ art: "zu", stand: "unbekannt" }); return; }
    if (status === 429) { setLage({ art: "zuViele", minuten: Number(json?.minuten) || 15 }); return; }
    if (status === 400) { setCodeFehler(T.codeUnvollstaendig); return; }
    setCodeFehler(json?.error || T.verbindung);
  };

  const kopieren = async () => {
    if (!anzeige) return;
    try { await navigator.clipboard.writeText(anzeige.passwort); setKopiert("ja"); window.setTimeout(() => setKopiert(null), 2400); }
    catch { setKopiert("nein"); }
  };

  const bestaetigen = async () => {
    setBestFehler(null);
    setLaeuft(true);
    const { status, json } = await senden("bestaetigen", { token, code: code.join("") });
    setLaeuft(false);
    if (status === 200 && json?.ok) {
      // Das Passwort verlässt auch den Speicher dieser Seite.
      setAnzeige(null); setCode(LEER6); setSichtbar(false);
      setLage({ art: "fertig", vorname: json.vorname || "", wann: zeit(json.bestaetigtAm) }); window.scrollTo(0, 0);
      return;
    }
    if (status === 410) { setAnzeige(null); setCode(LEER6); setLage({ art: "zu", stand: json?.stand ?? "abgelaufen" }); return; }
    if (status === 429) { setLage({ art: "zuViele", minuten: Number(json?.minuten) || 15 }); return; }
    setBestFehler(json?.error || T.verbindung);
  };

  const zustand = (titel: string, satz: string, nochmal = false) => (
    <div className="ein-schritt" key={titel}>
      <h1>{titel}</h1>
      <p className="ein-lead">{satz}</p>
      {nochmal && <div className="ein-form"><button type="button" className="ein-knopf" onClick={() => window.location.reload()}>{T.nochmal}</button></div>}
    </div>
  );

  let inhalt: JSX.Element;
  if (lage.art === "laedt") {
    inhalt = <h1 role="status">{T.laedt}</h1>;
  } else if (lage.art === "code") {
    inhalt = (
      <>
        <h1>{T.codeTitel}</h1>
        <p className="ein-lead">{T.codeSatz}</p>
        <form className="ein-form" onSubmit={(e) => { e.preventDefault(); void oeffnen(); }} noValidate>
          <div className="ein-feld">
            <span>{T.codeFeld}</span>
            <CodeFelder werte={code} setzen={(w) => { setCode(w); setCodeFehler(null); setCodeFalsch(false); }} fertig={(c) => void oeffnen(c)} falsch={codeFalsch}
              aus={laeuft} label={T.codeFeld} ziffer={T.codeZiffer} />
          </div>
          {codeFehler && <p className="ein-meldung fehler" role="alert">{codeFehler}</p>}
          <button type="submit" className="ein-knopf" disabled={laeuft || code.some((z) => !z)}>{laeuft ? T.codePrueft : T.codeKnopf}</button>
          <p className="ein-hinweis">{T.gilt(zeit(lage.gueltigBis))}</p>
        </form>
      </>
    );
  } else if (lage.art === "offen" && anzeige) {
    const a = anzeige;
    const ziel = adresse(a.anmeldeadresse);
    inhalt = (
      <div className="ein-schritt" key="offen">
        <h1>{T.willkommen(a.vorname)}</h1>
        <p className="ein-lead">{T.unter}</p>
        <dl className="ein-angaben">
          <div><dt>{T.metaFuer}</dt><dd>{a.name}</dd></div>
          {a.rolle && <div><dt>{T.metaRolle}</dt><dd>{a.rolle}</dd></div>}
          {a.ausgestelltVon && <div><dt>{T.metaVon}</dt><dd>{a.ausgestelltVon}</dd></div>}
          <div><dt>{T.metaBis}</dt><dd>{zeit(a.gueltigBis)}</dd></div>
        </dl>

        <h2>{T.zugangTitel}</h2>
        <dl className="ein-angaben">
          <div><dt>{T.feldZugang}</dt><dd>{a.zugang}</dd></div>
          <div><dt>{T.feldAnmeldung}</dt><dd>{ziel ? <a href={ziel} target="_blank" rel="noopener noreferrer">{a.anmeldeadresse}</a> : a.anmeldeadresse}</dd></div>
        </dl>
        <div className="ein-form">
          <div className="ein-feld">
            <span>{T.feldPasswort}</span>
            {/* data-clarity-mask: zusätzlich zur Messsperre (EinwilligungsHinweis) — keine Aufzeichnung sieht diese Zeile. */}
            <span className="zu-pw" data-clarity-mask="True">
              {sichtbar
                ? <code aria-label={T.feldPasswort}>{a.passwort}</code>
                : <code className="verdeckt" aria-label={`${T.feldPasswort} verdeckt`}>{"•".repeat(Math.min(14, Math.max(8, a.passwort.length)))}</code>}
              <button type="button" className="ein-zeigen" onClick={() => setSichtbar((v) => !v)} aria-pressed={sichtbar}>{sichtbar ? T.verbergen : T.anzeigen}</button>
            </span>
            <small>{T.passwortHinweis}</small>
          </div>
          <button type="button" className="ein-knopf zweit" onClick={() => void kopieren()}>{kopiert === "ja" ? T.kopiert : T.kopieren}</button>
          {kopiert === "nein" && <p className="ein-meldung fehler" role="alert">{T.kopierenGeht}</p>}
        </div>

        <h2>{T.schritteTitel}</h2>
        <ol className="ein-folge">
          <li>{T.schritt1(a.anmeldeadresse)}</li>
          <li>{T.schritt2}</li>
          <li>{T.schritt3(a.google)}</li>
        </ol>

        <h2>{T.sicherTitel}</h2>
        <ul className="ein-regeln">{T.sicher.map((s) => <li key={s}>{s}</li>)}</ul>

        {a.ansprech.name && (
          <>
            <h2>{T.ansprechTitel}</h2>
            <p>{T.ansprechSatz}</p>
            <dl className="ein-angaben">
              <div><dt>{a.ansprech.funktion || "Name"}</dt><dd>{a.ansprech.name}</dd></div>
              {a.ansprech.email && <div><dt>E-Mail</dt><dd><a href={`mailto:${a.ansprech.email}`}>{a.ansprech.email}</a></dd></div>}
              {a.ansprech.telefon && <div><dt>Telefon</dt><dd><a href={`tel:${a.ansprech.telefon.replace(/[^+\d]/g, "")}`}>{a.ansprech.telefon}</a></dd></div>}
            </dl>
          </>
        )}

        <h2>{T.bestaetigenTitel}</h2>
        <p>{T.bestaetigenSatz}</p>
        <form className="ein-form" onSubmit={(e) => { e.preventDefault(); void bestaetigen(); }}>
          <label className="ein-haken">
            <input type="checkbox" checked={geaendert} onChange={(e) => setGeaendert(e.target.checked)} />
            <span><b>{T.bestaetigenHaken}</b></span>
          </label>
          {bestFehler && <p className="ein-meldung fehler" role="alert">{bestFehler}</p>}
          <button type="submit" className="ein-knopf" disabled={laeuft || !geaendert}>{laeuft ? T.bestaetigenLaeuft : T.bestaetigenKnopf}</button>
        </form>
      </div>
    );
  } else if (lage.art === "fertig") {
    inhalt = zustand(T.fertigTitel(lage.vorname), T.fertigSatz(lage.wann));
  } else if (lage.art === "zuViele") {
    inhalt = zustand(T.zuVieleTitel, T.zuVieleSatz(lage.minuten));
  } else if (lage.art === "fehler") {
    inhalt = zustand(T.fehlerTitel, lage.text, true);
  } else {
    const stand = lage.art === "zu" ? lage.stand : "unbekannt";
    inhalt = stand === "abgelaufen" ? zustand(T.abgelaufenTitel, T.abgelaufenSatz)
      : stand === "gesperrt" ? zustand(T.gesperrtTitel, T.gesperrtSatz)
      : stand === "bestaetigt" ? zustand(T.bestaetigtTitel, T.bestaetigtSatz)
      : stand === "zurueckgezogen" || stand === "ersetzt" ? zustand(T.zurueckTitel, T.zurueckSatz)
      : zustand(T.unbekanntTitel, T.unbekanntSatz);
  }

  const auf = lage.art === "offen" || lage.art === "fertig";
  return <Eingang bild={auf ? undefined : "/licht/schluessel"} halt={3} sicher={T.vertraulich}>{inhalt}</Eingang>;
}
