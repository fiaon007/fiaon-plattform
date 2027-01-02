// ═══════════════════════════════════════════════════════════════════════════
// DIE FUSSZEILE DER BUSINESS-WELT — FIAON GLOBAL (19.09.2026)
//
// Wie der Kopf (GlobalNav.tsx): nur FIAON Global. Keine Ratgeber zu Einträgen,
// keine Privatkunden-Pakete, kein Kundenbereich der Bonitätslinie. Dafür, was
// ein Geschäftskunde am Ende einer Seite sucht: alle Themen, die drei Standorte
// mit Gesellschaft, der Vertragspartner mit Registernummer, die Verbindung der
// Partner offen gesagt, und die Rechtsseiten — die gemeinsamen öffnen mit
// ?bereich=business, damit auch dort der Business-Rahmen steht (lib/bereich.ts).
//
// E-510 (13.11.2026): Auf den öffentlichen Global-Seiten ist der Fuß HELL (Klasse gf-hell) — so bleibt die eine dunkle
// Fläche der Seite die einzige (Justin wollte die Fußzeile schon am 22.08. hell). Dort stehen keine Knöpfe mehr, nur
// Verweise; der Rollen-Satz kommt wortgleich aus den festen Sätzen (S8, auf der Österreich-Seite S8-AT). „Drei Orte“ und
// der Satz zur verbundenen Gesellschaft stehen im öffentlichen Fuß nicht: Die Partnergesellschaft wird öffentlich nie mit
// einem Ort genannt (Leitfaden, Leitplanke 7); der Satz gehört auf die Partnerseite. Angebot, Auftrag und Konto-Tor
// behalten den bisherigen Fuß.
//
// 17.11.2026 (Justin: „ich will mein altes Design … nichts soll weg“): Der Fuß ist auf allen Global-Seiten wieder NACHTBLAU
// wie bis 13.11., mit den zwei Knöpfen (jetzt „Gespräch vereinbaren“ und „Angebot anfordern“). Die Inhalte von E-510 bleiben:
// öffentlich der Rollen-Satz S8 und KEINE „Drei Orte“ (die verbundene Gesellschaft wird öffentlich nie mit einem Ort genannt).
// ═══════════════════════════════════════════════════════════════════════════
import { useSprache } from "@/i18n/sprache";
import { GLOBAL_FUSS_WOERTER, GLOBAL_WOERTER } from "@/i18n/global";
import { globalMenue } from "@shared/fiaon-global-menue";
import { GLOBAL_VERBUNDEN, GLOBAL_VERBUNDEN_EN } from "@shared/fiaon-global-partner";
import { FIAON_FIRMA } from "@shared/fiaon-firma";
import { HotlineNummern } from "@/components/site/HotlineNummern";
import { SozialeLinks } from "@/components/site/SozialeLinks";
import { globalStartPfad } from "@shared/fiaon-global-wege";
import { schwesterPfad } from "@shared/fiaon-seo-browser/schwester";
import { mitBereich } from "@/lib/bereich";
import { istBusinessPfad, PRIVAT_START } from "@shared/fiaon-business-grenze";
import { GlobalMarke, globalOeffentlich } from "@/components/site/GlobalNav";
import GlobalOrte from "@/components/site/global/GlobalOrte";
import { satz, satzLand } from "@shared/fiaon-global-saetze";
import { useHaussatz } from "@/components/site/global/hausansicht";
import { feinstrich } from "@/lib/feinstrich";
import "@/styles/global-tokens.css";
import "@/styles/global-rahmen.css";
import "@/styles/global-grafik.css";
import "@/styles/global-rahmen-apple.css";

// 19.09.2026 (E-192): Ein Paket heißt „Global Banking" — „Bank" in einer Bezeichnung ist nach § 39 KWG Kreditinstituten
// vorbehalten, außer der Zusammenhang schließt den Anschein von Bankgeschäften aus (§ 41 KWG). Der Satz KEINE_BANK
// (GLOBAL_FUSS_WOERTER.keineBank) steht deshalb auf jeder Seite der Business-Welt, direkt beim Vertragspartner.
// 06.10.2026 (E-293): Alle Wörter des Fußes stehen in i18n/global.ts (GLOBAL_FUSS_WOERTER), damit die Wortwand sie
// liest; die Standort-Liste ist jetzt „Drei Orte“ mit Mini-Uhren (components/site/global/GlobalOrte.tsx).

/** Die Leistungsseiten der Unternehmensberatung (E-645) geben einen eigenen Satz neben der Marke und weitere Leistungen für die erste
 *  Spalte mit. Ohne diese Angaben ist der Fuß auf allen anderen Seiten unverändert; das Menü (shared/fiaon-global-menue.ts) bleibt, wie es ist. */
export default function GlobalFuss({ text, mehr = [] }: { text?: string; mehr?: { pfad: string; titel: string }[] } = {}) {
  const sprache = useSprache();
  const en = sprache === "en";
  const w = GLOBAL_FUSS_WOERTER[en ? "en" : "de"];
  const jahr = new Date().getFullYear();
  const recht: [string, string][] = w.recht.map(({ pfad, text }) => [en && !pfad.startsWith("/en/") ? schwesterPfad(pfad, "en") ?? pfad : pfad, text]);
  // Die Business-eigenen Rechtsseiten tragen den Rahmen ohnehin; die gemeinsamen bekommen ?bereich=business.
  const rechtHref = (p: string) => (istBusinessPfad(p) ? p : mitBereich(p));
  const pfad = typeof window !== "undefined" ? window.location.pathname : "";
  const oeffentlich = globalOeffentlich(pfad);
  // Die weiteren Leistungen stehen vor dem letzten Eintrag der Spalte („Alle Leistungen“).
  // Auf diesen Seiten steht „US-“ nie allein am Zeilenende (fester Strich, wie components/felder/feinsatz.ts); überall sonst bleibt der Text, wie er ist.
  const rolle = useHaussatz(satz("S8", en ? "en" : "de", satzLand(pfad)));
  const fest = (s: string) => (mehr.length ? s.replace(/\bUS-/g, "US\u2011") : s);
  const spalten = globalMenue(en ? "en" : "de").map((g, i) => ({ titel: g.titel, eintraege: (i === 0 && mehr.length ? [...g.eintraege.slice(0, -1), ...mehr, ...g.eintraege.slice(-1)] : g.eintraege).map((e) => ({ ...e, titel: fest(e.titel) })) }));

  return (
    <footer className="gf" aria-label={w.label}>
      <div className="gf-rahmen">
        <div className="gf-oben">
          <div className="gf-marke">
            <GlobalMarke en={en} hell />
            <p>{text ?? w.satz}</p>
            <div className="gf-tun">
              <a href={en ? "/en#gespraech" : "/#gespraech"} className="gf-knopf">{w.gespraech}</a>
              {/* E-687: Auf der Zahlungsseite kein „Prüfung starten“ — die Prüfung ist dort schon bestanden. */}
              {!/^\/zahlung\//.test(pfad) && <a href={globalStartPfad(undefined, en ? "en" : "de")} className="gf-knopf hell">{w.beauftragen}</a>}
            </div>
            <p className="gf-kontakt">
              {/* E-585 (18.12.2026): alle Hotlines statt der toten +41-Nummer — eine Quelle (FIAON_HOTLINES). */}
              <HotlineNummern en={en} />
              <span aria-hidden="true">·</span>
              <a href={`mailto:${FIAON_FIRMA.email}`}>{FIAON_FIRMA.email}</a>
              <span aria-hidden="true">·</span>
              <a href={en ? "/en/business/login" : "/business/login"}>{w.auftrag}</a>
              {/* 29.10.2026 (E-461): fiaon.com/ ist FIAON Global — der einzige, leise Weg zur Privat-Startseite, benannt nach dem Angebot.
                  Justin: „Privatkunde“ oben verwirrt, weil auch Privatpersonen die US-Gesellschaft gründen — darum kein Band, kein Kopf-Link. */}
              {/* Auf der Österreich-Seite steht dieser Verweis nicht: Dort wird kein Konto und keine Karte genannt (Leitfaden 5.12). */}
              {satzLand(pfad) !== "AT" && (
                <>
                  <span aria-hidden="true">·</span>
                  <a href={en ? PRIVAT_START.en : PRIVAT_START.de}>{en ? "Credit file, account and card" : "Bonität, Konto und Karte"}</a>
                </>
              )}
            </p>
            <SozialeLinks en={en} className="gf-sozial" />
          </div>

          <nav className="gf-themen" aria-label={w.themen}>
            {/* 24.09.2026 (E-234): dieselben vier Spalten in beiden Sprachen — die Unterseiten gibt es jetzt auch englisch. */}
            {spalten.map((g) => (
              <div key={g.titel} className="gf-spalte">
                <p className="gf-titel">{g.titel}</p>
                <ul>{g.eintraege.map((e) => <li key={e.pfad}><a href={e.pfad}>{e.titel}</a></li>)}</ul>
              </div>
            ))}
          </nav>
        </div>

        {!oeffentlich && <GlobalOrte en={en} label={w.standorte} sie={w.orteSie} sieZusatz={w.orteSieZusatz} rollen={w.orte} uhren={GLOBAL_WOERTER[en ? "en" : "de"].uhren} />}

        <div className="gf-unten">
          <div className="gf-firma">
            <p>© {jahr} {FIAON_FIRMA.name} · {w.registriert}, Company No. {FIAON_FIRMA.companyNo} · {FIAON_FIRMA.strasse}, {FIAON_FIRMA.ortZeile}</p>
            {oeffentlich ? (
              // Der Rollen-Satz, wortgleich auf jeder öffentlichen Seite (Leitfaden 5.3, S8 — Österreich: S8-AT).
              <p className="gf-verbunden">{fest(feinstrich(rolle))}</p>
            ) : (
              <>
                <p className="gf-verbunden">{w.keineBank}</p>
                <p className="gf-verbunden">{en ? GLOBAL_VERBUNDEN_EN : GLOBAL_VERBUNDEN}</p>
              </>
            )}
          </div>
          <nav className="gf-recht" aria-label={w.rechtlich}>
            {recht.map(([p, l]) => <a key={p} href={rechtHref(p)}>{l}</a>)}
            {/* Die Einwilligung lässt sich von jeder Seite aus ändern (components/site/EinwilligungsHinweis.tsx). */}
            <button type="button" onClick={() => window.dispatchEvent(new Event("fiaon-einwilligung-oeffnen"))}>{w.einwilligung}</button>
          </nav>
        </div>
      </div>
    </footer>
  );
}
