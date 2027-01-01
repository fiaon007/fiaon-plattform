// ═══════════════════════════════════════════════════════════════════════════
// Das Team — drei Gesellschafter, ein Investor (22.08.2026, Angaben von Justin)
//
// Fotos liegen unter client/public/portraits/<vorname>.jpg. Fehlt ein Bild, steht
// das Monogramm auf Glas — so bricht nichts, bis die Bilder da sind.
// Wird auf /team (ausführlich) und /investoren („Wer das baut", kompakt) gezeigt.
// ═══════════════════════════════════════════════════════════════════════════
// 02.09.2026: zweisprachig — Namen, Kontakte und Fotos bleiben hier (eine
// Quelle); die Texte je Person kommen aus client/src/i18n/team.ts in der
// Sprache der Adresse (useWoerter).
import { useState } from "react";
import { useWoerter, useSprache, inSprache } from "@/i18n/sprache";
import { TEAM_WOERTER } from "@/i18n/team";
import { portraitUrl, portraitAlt, portraitMitKi, KI_PORTRAIT_HINWEIS } from "@shared/fiaon-portraits";
// E-309: Mail und Nummer der drei Gesellschafter stehen in shared/fiaon-visitenkarte.ts (auch die Terminkarte liest dort).
import { VISITENKARTEN } from "@shared/fiaon-visitenkarte";

export const PERSONEN = [
  {
    kuerzel: "justin", name: "Justin Schwarzott", rolle: "Gründer · Geschäftsführer · Director",
    kurz: "Führt FIAON seit dem ersten Tag – Produkt, Strategie, Partner. Entscheidungen stehen im Register, jeder Tag im Logbuch.",
    lang: "Justin hat FIAON gegründet, weil er gesehen hat, wie viele Menschen an einem Eintrag scheitern, den niemand erklärt und niemand anfasst. Er verantwortet Produkt, Strategie, Partnerschaften und Finanzen – und führt das Unternehmen so, als würde es morgen geprüft.",
    email: VISITENKARTEN.justin.email, telefon: VISITENKARTEN.justin.telefon,
  },
  {
    kuerzel: "florentine", name: "Florentine Lombardi", rolle: "Geschäftsführerin · Menschen & Onboarding",
    kurz: "Verantwortet Mitarbeiter, Einschulungen und Onboardings – jeder neue Kollege und jeder neue Kunde beginnt bei ihr.",
    lang: "Florentine baut das Team auf und hält es zusammen: Sie schult neue Mitarbeiter in der Academy, begleitet die Onboardings und sorgt dafür, dass jeder Kunde sein Startgespräch mit einem Menschen führt, der die Akte kennt.",
    email: VISITENKARTEN.florentine.email, telefon: VISITENKARTEN.florentine.telefon,
  },
  {
    kuerzel: "daniel", name: "Daniel Stripling", rolle: "Gesellschafter · Leitung Vertrieb",
    kurz: "Leitet den gesamten Vertrieb – vom ersten Anruf bis zum Abschluss, inklusive Provisionsregeln und Qualität der Gespräche.",
    lang: "Daniel führt den Vertrieb: Gesprächsqualität, Ergebnisse, Provisionen, Bestandspflege. Er entscheidet, wer welchen Kunden betreut, und hält die Linie zwischen ‚verkaufen‘ und ‚helfen‘ – bei FIAON ist das dasselbe.",
    email: VISITENKARTEN.daniel.email, telefon: VISITENKARTEN.daniel.telefon,
  },
] as const;

/** Das Team im Betrieb — vollständige Namen, Bereich. Fotos unter /portraits/<kuerzel>.jpg, sonst Monogramm. */
export const MITARBEITER = [
  { kuerzel: "nikita", name: "Nikita Boychenko", rolle: "Vertrieb", titel: "Der erste Anruf",
    text: "Nikita ist oft die erste Stimme, die ein Kunde von FIAON hört. Er erklärt in fünf Minuten, was eine Auskunft ist, was sie nicht ist – und welches Paket zu der Lage des Menschen passt, nicht zu seinem Wunsch." },
  { kuerzel: "lucas", name: "Lucas Böhnert", rolle: "Vertrieb", titel: "Klartext statt Verkaufsdruck",
    text: "Lucas führt Gespräche so, wie er sie selbst gern hätte: ehrlich, ohne Versprechen, mit einem klaren nächsten Schritt. Wer bei ihm ‚Nein‘ sagt, bekommt trotzdem einen Rat, was er selbst tun kann." },
  { kuerzel: "angelique", name: "Angelique Laukert", rolle: "Vertrieb", titel: "Die Brücke zur Akte",
    text: "Angelique sorgt dafür, dass aus einem Interessenten ein Kunde mit vollständigen Unterlagen wird – Paket, Zahlung, Termin. Nichts bleibt liegen, und niemand muss zweimal dasselbe erzählen." },
  { kuerzel: "viktoria", name: "Viktoria Reichert", rolle: "Onboarding", titel: "Das Startgespräch",
    text: "Viktoria führt die ersten fünfzehn Minuten eines jeden Kunden: Bereich gemeinsam öffnen, Fahrplan erklären, Unterlagen klären. Danach weiß der Kunde, wo er steht – und kennt seine Ansprechpartnerin mit Namen." },
  { kuerzel: "rifka", name: "Rifka Rovcanin", rolle: "Onboarding", titel: "Die ersten Wochen",
    text: "Rifka begleitet Kunden von der Zahlung bis zur ersten Auskunft: Sie erinnert an fehlende Unterlagen, erklärt Wartezeiten ehrlich und meldet sich, bevor der Kunde fragen muss." },
  { kuerzel: "diana", name: "Diana Zeller", rolle: "Forderungsmanagement", titel: "Fristen, die jemand hält",
    text: "Diana behält jede Frist und jede Antwort im Blick: Löschanträge, Widersprüche, Ratenvereinbarungen. Wenn eine Gegenseite schweigt, ist sie diejenige, die nachfasst – freundlich, bestimmt, dokumentiert." },
  { kuerzel: "hans-juergen", name: "Hans-Jürgen Gerhold", rolle: "Forderungsmanagement", titel: "Erfahrung am Telefon mit Gläubigern",
    text: "Hans-Jürgen verhandelt mit Inkassounternehmen und Gläubigern auf Augenhöhe: Vergleiche, Ratenpläne, Erledigungsvermerke. Er kennt die Abläufe auf der anderen Seite – und nutzt das für unsere Kunden." },
] as const;

export const INVESTOR = {
  name: "Schwarzott Group",
  adresse: ["Zürich", "Schweiz"],
  // 30.10.2026 (E-466, Justin): öffentlich „Schwarzott Group“ — ohne Anschrift und Postfach der Gesellschaft.
  email: null as string | null,
  text: "Hat in FIAON investiert und damit den Aufbau ermöglicht – Partner seit dem ersten Tag.",
};

/** Hochformat 4:5, ohne Ring und Schein (E-699). Fehlt das Foto, stehen die Anfangsbuchstaben im selben Rahmen. */
function Portrait({ kuerzel, name }: { kuerzel: string; name: string }) {
  const [fehlt, setFehlt] = useState(false);
  const initialen = name.split(" ").map((t) => t[0]).join("").slice(0, 2);
  const sprache = useSprache() === "en" ? "en" : "de";
  const ki = portraitMitKi(kuerzel);
  return (
    <figure className="tm-portrait">
      <div className="rahmen">
        {!fehlt
          ? <img src={portraitUrl(kuerzel)} alt={portraitAlt(kuerzel, name, sprache)} title={ki ? KI_PORTRAIT_HINWEIS[sprache] : undefined} width={800} height={800} loading="lazy" decoding="async" onError={() => setFehlt(true)} />
          : <span aria-hidden="true">{initialen}</span>}
      </div>
      {ki && !fehlt && <figcaption>{KI_PORTRAIT_HINWEIS[sprache]}</figcaption>}
    </figure>
  );
}

/** kompakt: drei Personen nebeneinander (Investoren, Was ist FIAON). Sonst: je Person eine Zeile mit Text, Kontakt und darunter der Investor. */
export function Team({ kompakt = false }: { kompakt?: boolean }) {
  const t = useWoerter(TEAM_WOERTER);
  return (
    <>
      <div className={`team-leute${kompakt ? " kompakt" : ""}`}>
        {PERSONEN.map((p) => (
          <article key={p.kuerzel} className="tm-person">
            <Portrait kuerzel={p.kuerzel} name={p.name} />
            <div className="tm-kopf">
              <h3 className="dk-h3">{p.name}</h3>
              <p className="tm-rolle">{t.personen[p.kuerzel]?.rolle ?? p.rolle}</p>
            </div>
            <div className="tm-rest">
              <p className="dk-text">{kompakt ? (t.personen[p.kuerzel]?.kurz ?? p.kurz) : (t.personen[p.kuerzel]?.lang ?? p.lang)}</p>
              {!kompakt && (
                <p className="tm-weg">
                  <a href={`mailto:${p.email}`}>{p.email}</a>
                  {p.telefon && <a href={`tel:${p.telefon.replace(/\s/g, "")}`}>{p.telefon}</a>}
                </p>
              )}
            </div>
          </article>
        ))}
        {!kompakt && (
          <article className="tm-person ohne">
            <div className="tm-kopf">
              <h3 className="dk-h3">{INVESTOR.name}</h3>
              <p className="tm-rolle">{t.investorTag}</p>
            </div>
            <div className="tm-rest">
              <p className="dk-text">{t.investorText}</p>
              <p className="tm-weg">
                <span>{INVESTOR.adresse.join(", ")}</span>
                {INVESTOR.email && <a href={`mailto:${INVESTOR.email}`}>{INVESTOR.email}</a>}
              </p>
            </div>
          </article>
        )}
      </div>
      {kompakt && <p className="dk-leise" style={{ marginTop: 24 }}>{t.investorKompaktA}<span className="tm-name">{INVESTOR.name}</span>{t.investorKompaktB}</p>}
    </>
  );
}

/** Die Mitarbeiterinnen und Mitarbeiter — präsentiert wie die Gesellschafter: großes Porträt, Name, Bereich, ein Satz. */
const BEREICH_SATZ: Record<string, string> = {
  "Vertrieb": "Führt das erste Gespräch: erklärt die Auskunft, findet das passende Paket, legt den ersten Schritt fest.",
  "Onboarding": "Begleitet neue Kunden vom Startgespräch an – Zahlung, Auskunft, Fahrplan, fester Ansprechpartner.",
  "Forderungsmanagement": "Begleitet Raten und Fristen, findet Lösungen mit Kunden und Gläubigern, bevor etwas platzt.",
};
export function Mitarbeiter() {
  const t = useWoerter(TEAM_WOERTER);
  const sprache = useSprache();
  return (
    <div className="team-ma">
      {MITARBEITER.map((m) => (
        <article key={m.kuerzel} className="tm-person">
          <Portrait kuerzel={m.kuerzel} name={m.name} />
          <div className="tm-kopf">
            <h3 className="dk-h3">{m.name}</h3>
            <p className="tm-rolle">{t.mitarbeiter[m.kuerzel]?.rolle ?? m.rolle}</p>
          </div>
          <div className="tm-rest">
            <p className="tm-satz">{t.mitarbeiter[m.kuerzel]?.titel ?? m.titel}</p>
            <p className="dk-text">{t.mitarbeiter[m.kuerzel]?.text ?? m.text}</p>
          </div>
        </article>
      ))}
      <a href={inSprache("/karriere", sprache)} className="tm-person du">
        <div className="tm-portrait"><div className="rahmen"><span aria-hidden="true">{t.duPlatz}</span></div></div>
        <div className="tm-kopf">
          <h3 className="dk-h3">{t.duTitel}</h3>
          <p className="tm-rolle">{t.duTag}</p>
        </div>
        <div className="tm-rest">
          <p className="tm-satz">{t.duUntertitel}</p>
          <p className="dk-text">{t.duText}</p>
          <span className="hw-mehr">{t.duKnopf}</span>
        </div>
      </a>
    </div>
  );
}
