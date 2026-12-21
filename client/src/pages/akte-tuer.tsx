// ═══════════════════════════════════════════════════════════════════════════
// DIE TÜR ZUR AKTE: /akte/<Kennung>  (E-315, 09.10.2026)
//
// Justin: „die EINE perfekte zentrale Akte, über die man ALLES steuern kann“. Jeder Link auf einen Menschen — aus
// Aufgaben, Mails, Terminen, WhatsApp, vCards — zeigt auf diese eine Adresse (shared/fiaon-akte-aufloesung.ts:
// akteAdresse/akteLinkFuer). Die Tür entscheidet nach der Sitzung:
//   · Chefbüro angemeldet → die zentrale Akte im Chefbüro (ChefPage erkennt /akte/… selbst)
//   · Office angemeldet   → die Akte der Mitarbeiter (/agent/kunden?person=<Kopf>), Rechte prüft sie selbst
//   · niemand angemeldet  → Auswahl: Chefbüro oder Team-Office
//
// E-567 (21.12.2026): VORHER eine alte dunkle Karte, ohne „Nochmal“, ohne Zeitgrenze, „Bitte anmelden“ auch bei Serverfehler
// oder gesperrtem Zugang, Links mit vollem Neuladen (ein Telefonat brach ab), der Reiter aus dem Link ging verloren.
// NACHHER eine helle Karte im Stil des neuen Office (eigene Datei office-raum-akte-tuer.css, Präfix .r-akte-tuer-):
// je Zustand ein Titel und ein Satz; „Nochmal versuchen“ (dieselbe Prüfung erneut) bei Fehler und nach 10 s Warten;
// Fehlertitel aus akteFehlerAus(); Office zuerst; Links ohne Neuladen; ?reiter= reist in die Office-Akte mit.
// Die Weiche (chef/status → agent/me → akte/aufloesen) und ihre Ziele sind unverändert.
// ═══════════════════════════════════════════════════════════════════════════
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import "@/styles/chefbuero.css";
import "@/styles/office-neu.css";
import "@/styles/office-bausteine.css";
import "@/styles/office-raum-akte-tuer.css";
import { kommtAusOffice } from "@/lib/akte-bereich";
import { akteFehlerAus } from "@/lib/akte-link";

const ChefPage = lazy(() => import("@/pages/chef"));

type Stand = "pruefen" | "chef" | "keiner" | "fehler";

/** wouter entschlüsselt den Pfad schon — ein zweites Entschlüsseln darf bei „%“ im Link nicht die Seite umwerfen. */
const sicherEntschluesselt = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };

export default function AkteTuerPage() {
  const [, params] = useRoute("/akte/:kennung");
  const [, navigate] = useLocation();
  const kennung = params?.kennung ? sicherEntschluesselt(params.kennung) : "";
  const [stand, setStand] = useState<Stand>("pruefen");
  const [fehler, setFehler] = useState("");
  const [fehlerTitel, setFehlerTitel] = useState("Akte nicht geöffnet");
  const [chefWahl, setChefWahl] = useState(false);
  const [runde, setRunde] = useState(0);
  const [langsam, setLangsam] = useState(false);
  const karteRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let an = true;
    setStand("pruefen"); setLangsam(false);
    const uhr = window.setTimeout(() => { if (an) setLangsam(true); }, 10_000);
    (async () => {
      const chef = await fetch("/api/fiaon/chef/status", { credentials: "include" }).then((r) => r.json()).catch(() => null);
      if (!an) return;
      const chefDa = !!(chef?.ok && chef.angemeldet);
      if (chefDa && !kommtAusOffice()) { setStand("chef"); return; }
      const ich = await fetch("/api/fiaon/agent/me", { credentials: "include" }).catch(() => null);
      if (!an) return;
      if (!ich?.ok && chefDa) { setStand("chef"); return; }
      if (ich?.ok) {
        const r = await fetch(`/api/fiaon/agent/akte/aufloesen?id=${encodeURIComponent(kennung)}`, { credentials: "include" }).catch(() => null);
        const j = r ? await r.json().catch(() => ({})) : {};
        if (!an) return;
        if (r?.ok && j.personId) {
          // E-567: Der Reiter aus dem Link (?reiter=geld …) reist mit — die Office-Akte liest ihn aus der Adresse.
          const reiter = new URLSearchParams(window.location.search).get("reiter");
          navigate(`/agent/kunden?person=${j.personId}${reiter ? `&reiter=${encodeURIComponent(reiter)}` : ""}`, { replace: true });
          return;
        }
        const f = akteFehlerAus({ status: r?.status ?? 0, json: j });
        setFehlerTitel(f.titel);
        setFehler(j.error || "Diese Akte ließ sich nicht öffnen.");
        setStand("fehler");
        return;
      }
      // E-567: „Bitte anmelden“ nur, wenn wirklich niemand angemeldet ist (401). Gesperrt, Serverfehler oder kein Netz
      // sagen ihren echten Grund.
      if (!ich || ich.status !== 401) {
        const j = ich ? await ich.json().catch(() => ({})) : {};
        if (!an) return;
        setFehlerTitel(!ich ? "Keine Verbindung zum Server" : ich.status === 403 ? "Dein Zugang ist gerade gesperrt" : "Server-Fehler — bitte gleich nochmal");
        setFehler((j as any)?.error || (!ich ? "Bitte prüfe die Verbindung und versuche es noch einmal." : "Die Anmeldung ließ sich nicht prüfen."));
        setStand("fehler");
        return;
      }
      setStand("keiner");
    })();
    return () => { an = false; window.clearTimeout(uhr); };
  }, [kennung, navigate, runde]);
  // Ein neuer Zustand: der Fokus geht auf die Karte (Bildschirmleser sagen ihn an).
  useEffect(() => { if (stand !== "pruefen") karteRef.current?.focus({ preventScroll: true }); }, [stand]);

  if (stand === "chef" || chefWahl) {
    return (
      <Suspense fallback={<div className="r-akte-tuer"><div className="r-akte-tuer-karte" role="status"><span className="r-akte-tuer-auge">FIAON · Akte</span><h1>Chefbüro wird geöffnet …</h1><span className="on-skelett r-akte-tuer-linie" /></div></div>}>
        <ChefPage />
      </Suspense>
    );
  }
  return (
    <div className="r-akte-tuer">
      <div ref={karteRef} tabIndex={-1} className="r-akte-tuer-karte" role={stand === "pruefen" ? "status" : "alert"} aria-live="polite">
        <span className="r-akte-tuer-auge">FIAON · Akte</span>
        {stand === "pruefen" && (
          <>
            <h1>Akte wird geöffnet …</h1>
            <span className="on-skelett r-akte-tuer-linie" /><span className="on-skelett r-akte-tuer-linie kurz" />
            {langsam && (
              <>
                <p>Das dauert länger als sonst.</p>
                <div className="r-akte-tuer-knoepfe"><button type="button" className="on-knopf" onClick={() => setRunde((n) => n + 1)}>Nochmal versuchen</button></div>
              </>
            )}
          </>
        )}
        {stand === "fehler" && (
          <>
            <h1><i className="on-punkt-farbe rot" aria-hidden="true" /> {fehlerTitel}</h1>
            <p className="on-fehlertext">{fehler}</p>
            <div className="r-akte-tuer-knoepfe">
              <button type="button" className="on-knopf" onClick={() => setRunde((n) => n + 1)}>Nochmal versuchen</button>
              <Link href="/agent/kunden" className="on-leise-knopf">Zu meinen Kunden</Link>
              <Link href="/agent/start" className="on-text-knopf">Zum Dashboard</Link>
            </div>
          </>
        )}
        {stand === "keiner" && (
          <>
            <h1>Bitte anmelden</h1>
            <p>Danach öffnet sich die Akte.</p>
            <div className="r-akte-tuer-wahl">
              <Link href="/agent" className="r-akte-tuer-weg haupt"><b>Office</b><small>für das Team</small></Link>
              <button type="button" className="r-akte-tuer-weg" onClick={() => setChefWahl(true)}><b>Chefbüro</b><small>für die Leitung</small></button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
