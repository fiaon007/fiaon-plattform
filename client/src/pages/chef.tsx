// ═══════════════════════════════════════════════════════════════════════════
// /chef — das EINE Chefbüro (E-568, 21.12.2026; vorher 24.08.2026, E-053)
//
// Adressen: /chef → Heute · /chef/<raum> → ein eigener Raum · /chef/s/<slug> → eine übernommene Seite · /akte/<Kennung>
// → die EINE Kundenakte. Wo jede davon im Menü steht, sagt chefbuero-raeume.ts (ortFinden). Davor liegt die persönliche
// Anmeldung (ChefAnmeldung): /chef/status entscheidet — das alte fiaon_admin-Cookie zählt als angemeldeter Inhaber.
// Verdrahtung in App.tsx: /chef, /chef/:raum, /chef/s/:seite, /akte/:kennung (pages/akte-tuer.tsx).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { Lock } from "lucide-react";
import ChefAnmeldung, { type ChefStatus } from "@/components/admin/ChefAnmeldung";
import { ChefShell, ChefRaumSeite, ChefSeitenRahmen, WeiterImRaum, CHEF_RAEUME, raumErlaubt, STUFEN_NAME, type ChefStufe } from "@/components/admin/ChefShell";
import { SEITE_NACH_SLUG } from "@/components/admin/chef-seiten";
import { ortFinden } from "@/components/admin/chefbuero-raeume";
// 26.08.2026: Das Lagezimmer ist keine Kachelliste mehr, sondern der Raum, in
// dem die Zahlen des Unternehmens stehen. Die uebrigen sieben Raeume bleiben
// Kachellisten auf die bestehenden /admin-Seiten — dort ist eine Liste richtig.
import ChefLagezimmer from "@/components/admin/ChefLagezimmer";
// 26.08.2026: Drei weitere Raeume sind eigene Seiten statt Kachellisten —
// Werkstatt, Kundenauflistung und Zahlungszentrale. Sie zeigen Daten, nicht
// Verweise, und dafuer ist eine Kachelliste die falsche Form.
import ChefWerkzeuge from "@/components/admin/ChefWerkzeuge";
import ChefKundenliste from "@/components/admin/ChefKundenliste";
import ChefZahlungen from "@/components/admin/ChefZahlungen";
import ChefRegister from "@/components/admin/ChefRegister";
import ChefBesucher from "@/components/admin/ChefBesucher";
import ChefZahlen from "@/components/admin/ChefZahlen";
import ChefRueckholung from "@/components/admin/ChefRueckholung";
import { Suspense, lazy } from "react";
// E-338: der Global-Arbeitsraum — eigene Seite, erst beim Betreten geladen.
const ChefGlobal = lazy(() => import("@/components/admin/ChefGlobal"));
// E-455: der eigene Raum „Global-Kunden“ im Global-CI — dieselben Daten, eigener Aufbau.
const ChefGlobalKunden = lazy(() => import("@/components/admin/ChefGlobalKunden"));
// E-568: die Startseite „Heute“ (/chef) und die Übersicht des abgeschirmten Privatkunden-Bereichs (/chef/privat).
const ChefHeute = lazy(() => import("@/components/admin/ChefHeute"));
const ChefPrivat = lazy(() => import("@/components/admin/ChefPrivat"));
// E-508: die Global-Lage — der Reiter „Lage & Zahlen“ (/chef/cockpit).
const ChefGlobalLage = lazy(() => import("@/components/admin/ChefGlobalLage"));
// E-409: der Raum „KI-Team“ öffnet auf „Heute“ (Mara und Aras) — dieselbe Seite wie /chef/s/ki-heute.
const ChefKiHeute = lazy(() => import("@/components/admin/ChefKiHeute"));

/**
 * Welche Raeume eine eigene Seite haben statt einer Kachelliste.
 * Die Stufe wird durchgereicht: Das Register blendet aus, was diese Stufe
 * ohnehin nicht oeffnen duerfte — ein Verzeichnis voller gesperrter Tueren
 * waere kein Verzeichnis, sondern eine Liste von Enttaeuschungen.
 */
const EIGENE_SEITE: Record<string, (stufe: ChefStufe) => JSX.Element> = {
  heute: (stufe) => <Suspense fallback={<div className="cl-geruest"><span /><span /><span /><span /></div>}><ChefHeute stufe={stufe} /></Suspense>,
  privat: (stufe) => <Suspense fallback={<div className="cl-geruest"><span /><span /></div>}><ChefPrivat stufe={stufe} /></Suspense>,
  werkzeuge: () => <ChefWerkzeuge />,
  kundenliste: () => <ChefKundenliste />,
  zahlungen: () => <ChefZahlungen />,
  register: (stufe) => <ChefRegister stufe={stufe} />,
  besucher: () => <ChefBesucher />,
  wert: () => <ChefZahlen />,
  rueckholung: () => <ChefRueckholung />,
  "global-regeln": () => <ChefRueckholung nur="global" />,
  ki: () => <Suspense fallback={<div className="cl-geruest"><span /><span /><span /><span /></div>}><div className="cbs-eigen"><ChefKiHeute /></div></Suspense>,
  global: () => <Suspense fallback={<div className="cl-geruest"><span /><span /><span /><span /></div>}><ChefGlobal /></Suspense>,
  "global-kunden": () => <Suspense fallback={<div className="cl-geruest"><span /><span /><span /><span /></div>}><ChefGlobalKunden /></Suspense>,
  cockpit: () => <Suspense fallback={<div className="cl-geruest"><span /><span /><span /><span /></div>}><ChefGlobalLage /></Suspense>,
};

const STUFEN: ChefStufe[] = ["inhaber", "geschaeftsfuehrung", "leitung"];

/**
 * E-568: /chef/<raum> und /chef/s/<seite> sind verschiedene Routen — die Seite entsteht beim Wechsel neu. Ohne diesen Merker
 * fragte sie jedes Mal neu nach der Anmeldung und zeigte kurz „Einen Moment …“. Die Rechte prüft weiter der Server bei jedem Aufruf.
 */
let gemerkterStatus: ChefStatus | null = null;

export default function ChefPage() {
  const [location, navigate] = useLocation();
  const [status, setStatusRoh] = useState<ChefStatus | null>(() => gemerkterStatus);
  const setStatus = (st: ChefStatus | null) => { gemerkterStatus = st; setStatusRoh(st); };
  // Mit gemerktem Status steht die Seite sofort — gefragt wird trotzdem, still im Hintergrund: Ist die Anmeldung abgelaufen
  // oder wurde in einem anderen Tab abgemeldet, kommt die Anmeldung (ChefAnmeldung) wieder, nie ein alter Stand.
  // Bei jedem Ortswechsel einmal — eine kleine Antwort, kein Warten für den Nutzer.
  useEffect(() => {
    if (!gemerkterStatus) return;
    let weg = false;
    fetch("/api/fiaon/chef/status", { credentials: "include" })
      .then((r) => r.json())
      .then((j) => { if (!weg && !(j?.ok && j.angemeldet)) setStatus(null); })
      .catch(() => { /* ohne Netz bleibt die Seite stehen — jeder Aufruf prüft der Server ohnehin */ });
    return () => { weg = true; };
  }, [location]); // eslint-disable-line react-hooks/exhaustive-deps
  // Gratulations-Popup (28.08.2026): Bei den ersten sieben Anmeldungen sehen
  // Träger eines neuen Titels ihn als Gratulation — der Server zählt mit.
  const [gratulation, setGratulation] = useState<{ titel: string; mal: number } | null>(null);

  // Raum aus der URL: /chef → Heute, /chef/<raum> → dieser Raum,
  // /chef/s/<slug> → eine übernommene Seite innerhalb ihres Raums.
  const stuecke = location.split("?")[0].split("/").filter(Boolean);
  // E-315 (09.10.2026): Die EINE Akte hat die neutrale Adresse /akte/<Kennung> (Tür: pages/akte-tuer.tsx). Im Chefbüro
  // ist sie die Seite „akte“ im Raum „Alle Kunden“ — das Menü markiert dort, nicht mehr das Lagezimmer.
  const istAkte = stuecke[0] === "akte";
  const istSeite = istAkte || stuecke[1] === "s";
  const slug = istAkte ? "akte" : istSeite ? (stuecke[2] || "") : "";
  const seite = istSeite ? SEITE_NACH_SLUG.get(slug) : undefined;
  const teil = istSeite ? (seite?.raum ?? "") : (stuecke[1] || "");
  const raum = CHEF_RAEUME.find((r) => r.key === teil) ?? CHEF_RAEUME[0];

  // Die Suchangaben beim Betreten der Adresse (…?tab=zugang, ?reiter=partner) — sie entscheiden, welcher Reiter markiert ist.
  const suche = useMemo(() => (typeof window === "undefined" ? "" : window.location.search), [location]);

  if (!status) {
    return <ChefAnmeldung onAngemeldet={(st) => { setStatus(st); if (st.gratulation) setGratulation(st.gratulation); }} />;
  }
  const stufe: ChefStufe = STUFEN.includes(status.stufe as ChefStufe) ? (status.stufe as ChefStufe) : "leitung";
  // E-568: Raum, Reiter und Bereich zur Adresse. Nur beim Ortswechsel bestimmt — wer IN einer Seite filtert, bleibt, wo er ist.
  const ort = ortFinden(location, suche, stufe);

  const abmelden = () => {
    gemerkterStatus = null; // sofort vergessen — auch wenn die Abmeldung beim Server noch unterwegs ist
    fetch("/api/fiaon/chef/abmelden", { method: "POST", credentials: "include" })
      .catch(() => {})
      .finally(() => { setStatus(null); navigate("/chef"); });
  };

  return (
    <ChefShell stufe={stufe} name={status.name} titel={(status as any).titel ?? null} ort={ort} raumKey={raum.key} onAbmelden={abmelden}
               vollflaeche={!!seite?.vollflaeche /* E-IT-H: nur Seiten mit `vollflaeche` (heute /chef/s/whatsapp) */}
               seiteSlug={seite?.slug ?? null} volltext={!!seite?.volltext /* E-342: Kurzmodus aus, wo langer Text Inhalt ist */}>
      {istSeite && !seite ? (
        <div className="cb-hinweis" role="status">
          <b>Diese Seite gibt es hier nicht.</b>
          <p>
            Der Verweis „{slug}" führt ins Leere. Im Verzeichnis findest du
            jede Funktion des Hauses — durchsuchbar, auch nach Nebenworten.
          </p>
          <p style={{ marginTop: 12 }}><a className="cw-knopf" href="/chef/register">Zum Verzeichnis</a></p>
        </div>
      ) : istSeite && seite ? (
        // Reicht die Stufe für DIESE Seite? Der Raum allein genügt nicht —
        // „Provision nachbuchen" liegt im Team-Raum, ist aber Geld.
        (seite.mindest && !raumErlaubt({ ...raum, mindest: seite.mindest }, stufe)) ? (
          <div className="cb-hinweis" role="status">
            <b><Lock size={16} strokeWidth={1.75} /> {seite.label} ist für dich geschlossen.</b>
            <p>Diese Seite gibt es erst ab Stufe {STUFEN_NAME[seite.mindest]} — deine Stufe ist {STUFEN_NAME[stufe]}.</p>
          </div>
        ) : (
          <ChefSeitenRahmen seite={seite} ort={ort} stufe={stufe}>
            <Suspense fallback={<div className="cl-geruest"><span /><span /><span /><span /><span /><span /></div>}>
              <seite.Seite />
            </Suspense>
          </ChefSeitenRahmen>
        )
      ) : raumErlaubt(raum, stufe) ? (
        raum.key === "lage"
          ? <><ChefLagezimmer name={status.name} /><WeiterImRaum ort={ort} stufe={stufe} /></>
          : EIGENE_SEITE[raum.key]
            ? <>{EIGENE_SEITE[raum.key](stufe)}<WeiterImRaum ort={ort} stufe={stufe} /></>
            : <ChefRaumSeite raum={raum} stufe={stufe} />
      ) : (
        <div className="cb-hinweis" role="status">
          <b><Lock size={16} strokeWidth={1.75} /> {raum.label} ist für dich geschlossen.</b>
          <p>
            Diesen Raum gibt es erst ab Stufe {STUFEN_NAME[raum.mindest]} — deine Stufe
            ist {STUFEN_NAME[stufe]}. Wenn du hier hinein musst, sprich mit Justin.
          </p>
        </div>
      )}
      {gratulation && (
        <div className="cb-gratulation-schleier" role="dialog" aria-modal="true" onClick={() => setGratulation(null)}>
          <div className="cb-gratulation" onClick={(e) => e.stopPropagation()}>
            <div className="cb-gratulation-schein" aria-hidden="true" />
            <span className="cb-gratulation-stern" aria-hidden="true">✦</span>
            <p className="cb-gratulation-auftakt">Gratulation{status.name ? `, ${String(status.name).split(" ")[0]}` : ""}!</p>
            <h2>{gratulation.titel}</h2>
            <p className="cb-gratulation-satz">
              Ab sofort steht dieser Titel über deinem Chefbüro — er ist Anerkennung
              für das, was du hier jeden Tag leistest. Danke dir.
            </p>
            <button type="button" className="cw-knopf" onClick={() => setGratulation(null)}>Danke — weiter</button>
          </div>
        </div>
      )}
    </ChefShell>
  );
}
