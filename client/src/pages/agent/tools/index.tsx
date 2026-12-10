// ═══════════════════════════════════════════════════════════════════════════
// /agent/tools — Tools: Werkzeuge für Bonitätsmanager (23.08.2026, Plan §4/§11)
//
// Der Hub mit Karten. Jedes Werkzeug ist eine eigene Unterseite:
//   /agent/tools/paketfinder   Situation des Kunden → passendes Paket + Provision
//   /agent/tools/gespraech     Live-Leitfaden während des Anrufs
//   /agent/tools/recht         Löschfrist, Verjährung, Inkassokosten
//   /agent/tools/tagescheck    Mein Tag in Zahlen, Ziel 5 Abschlüsse
//   /ratgeber                  öffentlicher Ratgeber (neuer Tab) — Team-Wunsch
//                              01.09.2026 (P5): zum Nachschlagen und um dem
//                              Kunden im Gespräch einen Artikel zu schicken
//
// E-567 (09.12.2026, neues Office): VORHER dunkle Fläche mit blauen Kacheln und drei Sätzen je Werkzeug.
// NACHHER (C) große dünne Begrüßung und je Werkzeug eine Kachel mit EINER dünnen Zahl aus dem Code (keine neue
// Abfrage) und einem kurzen Satz; oben die Werkzeug-Reiter, mit denen man ohne Umweg wechselt (die Adressen bleiben).
// Die Liste der Werkzeuge steht in ./tools-teile.tsx (WERKZEUG_LISTE) — dieselbe Quelle für Kacheln und Reiter.
// ═══════════════════════════════════════════════════════════════════════════
import { Link } from "wouter";
import { AgentShell } from "../shared";
import { useNeueSeite, Seite, Seitenkopf, Zahl } from "../office-neu/bausteine";
import { WERKZEUG_LISTE, ToolsReiter, type Werkzeug } from "./tools-teile";

export const WERKZEUGE = WERKZEUG_LISTE;

export default function AgentToolsPage() { return <AgentShell><ToolsInnen /></AgentShell>; }

function KachelInhalt({ w }: { w: Werkzeug }) {
  return (
    <>
      <span className="r-tools-kachel-kopf">
        <span className="r-tools-kachel-zeichen" aria-hidden="true"><w.Icon size={21} strokeWidth={1.6} /></span>
        <span className={`r-tools-kachel-zahl${w.zahl == null ? " ohne" : ""}`}>
          {w.zahl != null && <b><Zahl n={w.zahl} /></b>}
          {w.zahlText && <small>{w.zahlText}</small>}
        </span>
      </span>
      <span className="r-tools-kachel-auge">{w.hinweis}</span>
      <span className="r-tools-kachel-name">{w.titel}</span>
      <span className="r-tools-kachel-text">{w.text}</span>
      <span className="r-tools-kachel-fuss"><span className="r-tools-kachel-pfeil">{w.extern ? "Im neuen Tab öffnen ↗" : "Öffnen ›"}</span></span>
    </>
  );
}

function ToolsInnen() {
  useNeueSeite("Tools");
  return (
    <div className="r-tools" data-fiaon="tools" lang="de">
      <Seite className="r-tools-seite">
        <Seitenkopf auge="Tools · Werkzeuge für Bonitätsmanager" titel="Deine Werkzeuge."
          unter="Alles, was du am Telefon brauchst – ohne zu rechnen oder zu suchen. Kunden werden gesiezt, du wirst geduzt." />
        <ToolsReiter aktiv="/agent/tools" />
        <section className="r-tools-kacheln" aria-label="Werkzeuge">
          {WERKZEUG_LISTE.map((w, i) => {
            const klasse = `r-tools-kachel${i < 2 ? " gross" : ""}`;
            const stil = { ["--i" as any]: i };
            return w.extern ? (
              <a key={w.href} href={w.href} className={klasse} style={stil} target="_blank" rel="noreferrer" aria-label={`${w.titel} – ${w.text} Öffnet in neuem Tab.`}>
                <KachelInhalt w={w} />
              </a>
            ) : (
              <Link key={w.href} href={w.href} className={klasse} style={stil} aria-label={`${w.titel} öffnen – ${w.text}`}>
                <KachelInhalt w={w} />
              </Link>
            );
          })}
        </section>
        <p className="r-tools-unterzeile">Tipp: Mit den Reitern oben wechselst du direkt von Werkzeug zu Werkzeug. Gespeichert wird nur, was du im Gesprächs-Begleiter ins Kontaktprotokoll schreibst – alles andere rechnet nur hier im Browser.</p>
      </Seite>
    </div>
  );
}
