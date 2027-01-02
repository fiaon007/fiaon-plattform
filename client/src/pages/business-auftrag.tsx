// ═══════════════════════════════════════════════════════════════════════════
// /business/auftrag/:ref — „MEIN AUFTRAG" BEI FIAON GLOBAL (17.09.2026, E-188)
//
// Justin: „Mach alles fix fertig, keine Platzhalter." Die Pakete nennen einen
// eigenen Dokumentenraum, einen Pflichtenkalender und einen festen Ansprech-
// partner. Diese Seite IST das: eine Akte je Auftrag, die das Unternehmen
// jederzeit öffnen kann — über den Link aus den Mails, ohne Konto, ohne
// Passwort. Wer den Link nicht mehr hat, fordert mit seiner E-Mail-Adresse
// einen neuen an.
//
//   GET  /api/fiaon/global/mein-auftrag/:ref?t=            alles auf einen Blick
//   POST …/dokument?t=   (FormData: datei, art)            Unterlage hochladen
//   GET  …/dokument/:id?t=                                 Dokument öffnen
//   POST …/nachricht?t=  { text }                          Nachricht an die zuständige Person
//   POST /api/fiaon/global/zugang { email }                neuen Link anfordern
//
// Diese Datei ist nur noch die Tür (02.01.2027, E-699): Sie holt den Auftrag, schickt zur Anmeldung, bietet einen neuen Link an und öffnet
// dann das Portal (global-portal.tsx). Die frühere Ansicht darunter erreichte seit dem 30.10.2026 niemand mehr, denn der Server meldet jedem
// `portalNeu`. Sie ist entfernt, mit ihr vier Stilblätter (190 KB), die jede Öffnung des Portals mitlud.
// ═══════════════════════════════════════════════════════════════════════════
import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { useRoute } from "wouter";
import { useWoerter, useSprache } from "@/i18n/sprache";
import { GLOBAL_AUFTRAG_WOERTER } from "@/i18n/global-auftrag";
// E-423 (22.10.2026): der persönliche Zugang — Leiste „Angemeldet als …“ bzw. Banner „Zugang einrichten“ über dem Portal.
import Eingang from "@/components/zugang/Eingang";
import GlobalKontoLeiste, { zurGlobalAnmeldung } from "@/components/site/GlobalKontoLeiste";
import { GLOBAL_KONTO_WOERTER } from "@/i18n/global-konto";
import { startbuehneHalten } from "@/lib/startbuehne";
import { stadtVorladen } from "@/lib/stadt";
// E-338: das Portal, als eigenes Programmstück geladen.
const portalHolen = () => import("./global-portal");
const GlobalPortal = lazy(portalHolen);

export default function BusinessAuftrag() {
  const t = useWoerter(GLOBAL_AUFTRAG_WOERTER);
  const sprache = useSprache();
  const s = sprache === "en" ? "en" : "de";
  const en = s === "en";
  const [, wegDe] = useRoute("/business/auftrag/:ref?");
  const [, wegEn] = useRoute("/en/business/auftrag/:ref?");
  const ref = (wegDe?.ref || wegEn?.ref || "").trim();
  // E-332: Der Server gibt bei Bedarf einen frischen Link aus (`zugang`) — er ersetzt den alten in der Adresse.
  const [token, setToken] = useState(() => new URLSearchParams(window.location.search).get("t") || "");

  const [auftrag, setAuftrag] = useState<Record<string, unknown> | null>(null);
  // E-423: Auch OHNE Link wird geladen — mit der Sitzung des persönlichen Zugangs öffnet der Auftrag ohne ?t=.
  const [stand, setStand] = useState<"laedt" | "da" | "zugang">(ref ? "laedt" : "zugang");
  const [konto, setKonto] = useState<{ email: string; name?: string | null } | null>(null);
  const [zugangEinrichten, setZugangEinrichten] = useState(false);
  // E-699: Die Startbühne bleibt stehen, bis der Bereich wirklich da ist. Daten, Programmteil und Stadtbild laden gleichzeitig.
  const buehneFrei = useRef<() => void>(() => undefined);
  useLayoutEffect(() => { buehneFrei.current = startbuehneHalten(); return () => buehneFrei.current(); }, []);
  useEffect(() => { if (ref) { void portalHolen().catch(() => undefined); if (/^#?(uebersicht)?$/.test(window.location.hash)) stadtVorladen(); } }, [ref]);
  useEffect(() => { if (stand === "zugang") buehneFrei.current(); }, [stand]);
  // Hinter der Startbühne sieht niemand den Rahmen „Ihr Auftrag wird geladen“. Er kommt (mit seinem Bild) erst kurz bevor sie spätestens aufgeht.
  const [verdeckt, setVerdeckt] = useState(() => !!document.getElementById("fi-start"));
  useEffect(() => { if (!verdeckt) return; const uhr = window.setTimeout(() => setVerdeckt(false), Math.max(0, 5500 - performance.now())); return () => window.clearTimeout(uhr); }, [verdeckt]);
  const kw = GLOBAL_KONTO_WOERTER[s];
  const basis = `/api/fiaon/global/mein-auftrag/${encodeURIComponent(ref)}`;
  const mitToken = (pfad: string) => `${basis}${pfad}?t=${encodeURIComponent(token)}`;

  // Ist der Bereich einmal offen, schließt ihn kein kurzer Ausfall (Funkloch, neue Fassung auf dem Server): Er bleibt stehen, der nächste Takt holt den
  // Stand nach. Beim ersten Laden gibt es zwei weitere Versuche. Nur ein klares Nein des Servers führt zu „Zugang zu Ihrem Auftrag“ (02.01.2027).
  const offen = useRef(false);
  const versuche = useRef(0);
  const laden = useCallback(async (): Promise<void> => {
    if (!ref) return;
    const spaeter = async (): Promise<void> => {
      if (offen.current) return;
      if (versuche.current >= 2) { setStand("zugang"); return; }
      versuche.current += 1;
      await new Promise((r) => window.setTimeout(r, 1400));
      return laden();
    };
    try {
      // E-338: Die Vorschau der Leitung (?vorschau=neu aus dem Chefbüro) reist mit — der Server prüft die Anmeldung.
      const vorschau = new URLSearchParams(window.location.search).get("vorschau");
      const r = await fetch(`${mitToken("")}${vorschau ? `&vorschau=${encodeURIComponent(vorschau)}` : ""}`);
      const j = await r.json().catch(() => ({}));
      // E-423: Zur Akte ist ein persönlicher Zugang eingerichtet → der Link führt zur Anmeldung (Adresse vorbelegt).
      if (r.status === 401 && j?.code === "anmelden") { zurGlobalAnmeldung(s, ref, j.email); return; }
      if (r.ok && j.ok && j.auftrag) {
        offen.current = true;
        setAuftrag(j.auftrag); setStand("da");
        setKonto(j.konto ?? null); setZugangEinrichten(!!j.zugangEinrichten);
        // Angemeldet: ein kurzes Token für die Adressen dieser Seite — nur im Speicher, nie in der Adresszeile.
        if (!token && typeof j.sitzungZugang === "string" && j.sitzungZugang) setToken(j.sitzungZugang);
        if (typeof j.zugang === "string" && j.zugang && j.zugang !== token) {
          try { const u = new URL(window.location.href); u.searchParams.set("t", j.zugang); window.history.replaceState(window.history.state, "", u.toString()); } catch { /* Adresse bleibt */ }
          setToken(j.zugang);
        }
      } else if (r.status >= 500) await spaeter();
      else setStand("zugang");
    } catch { await spaeter(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, token]);
  useEffect(() => { laden(); }, [laden]);
  // E-332 (Justin: „immer aktualisiert"): Solange die Seite sichtbar ist, jede Minute frisch — und sofort beim Zurückkehren.
  useEffect(() => {
    if (stand !== "da") return;
    const sichtbar = () => document.visibilityState === "visible";
    const takt = window.setInterval(() => { if (sichtbar()) void laden(); }, 60_000);
    const zurueck = () => { if (sichtbar()) void laden(); };
    document.addEventListener("visibilitychange", zurueck);
    return () => { window.clearInterval(takt); document.removeEventListener("visibilitychange", zurueck); };
  }, [stand, laden]);

  // ── Zugang neu anfordern ────────────────────────────────────────────────
  const [email, setEmail] = useState("");
  const [falle, setFalle] = useState("");
  const [zugangStand, setZugangStand] = useState<"" | "sendet" | "ok">("");
  const zugang = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setZugangStand("sendet");
    try { await fetch("/api/fiaon/global/zugang", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim(), falle }) }); } catch { /* die Antwort ist immer dieselbe */ }
    setZugangStand("ok");
  };

  // E-338: Das Portal hat seinen eigenen Rahmen (Leiste, Bühne, Fuß).
  if (stand === "da" && auftrag) {
    return (
      <Suspense fallback={<div style={{ minHeight: "100vh", background: "#edf3fd" }} />}>
        <GlobalPortal a={auftrag as any} gref={ref} token={token} s={s} t={t as any} laden={laden} onDa={() => buehneFrei.current()}
          konto={<GlobalKontoLeiste s={s} konto={konto} einrichten={zugangEinrichten && token ? { ref, token } : null} />} />
      </Suspense>
    );
  }

  if (stand === "laedt" && verdeckt) return null;

  // Laden und „Zugang zu Ihrem Auftrag“ stehen im gemeinsamen Eingang, wie die Anmeldung (E-699).
  return (
    <Eingang marke="global" s={s} titel={t.metaTitel} halt={zugangStand === "ok" ? 2 : 1} film={stand === "zugang"} satz={kw.bildSatz} sicher={t.zugangSicher}
      rechts={<a href={`/${en ? "" : "en/"}business/auftrag${ref ? `/${encodeURIComponent(ref)}` : ""}${window.location.search}`} hrefLang={en ? "de" : "en"} lang={en ? "de" : "en"}>{en ? "Deutsch" : "English"}</a>}>
      {stand === "laedt" ? <h1 role="status">{t.laedt}</h1> : zugangStand === "ok" ? (
        <div className="ein-schritt" key="ok">
          <h1>{t.zugangOkTitel}</h1>
          <p className="ein-lead" role="status">{t.zugangOk}</p>
          <div className="ein-form"><button type="button" className="ein-knopf zweit" onClick={() => setZugangStand("")}>{t.zugangAndere}</button></div>
        </div>
      ) : (
        <>
          <h1>{t.zugangTitel}</h1>
          <p className="ein-lead">{ref && token ? t.zugangAbgelaufen : t.zugangOhne}</p>
          <form onSubmit={zugang} className="ein-form" noValidate data-fiaon="global-auftrag-zugang">
            <label className="ein-feld"><span>{t.zugangEmail}</span><input type="email" autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false} value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
            <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={falle} onChange={(e) => setFalle(e.target.value)} style={{ position: "absolute", left: -9999, width: 1, height: 1, opacity: 0 }} />
            <button type="submit" className="ein-knopf" disabled={zugangStand === "sendet" || !email.trim()}>{zugangStand === "sendet" ? t.zugangSendet : t.zugangKnopf}</button>
          </form>
          {/* E-423: Wer seinen persönlichen Zugang eingerichtet hat, meldet sich an — der Link wird dann nicht mehr gebraucht. */}
          <div className="ein-weiter"><p>{kw.mitZugang} <a href={en ? "/en/business/login" : "/business/login"}>{kw.anmelden}</a></p></div>
        </>
      )}
    </Eingang>
  );
}
