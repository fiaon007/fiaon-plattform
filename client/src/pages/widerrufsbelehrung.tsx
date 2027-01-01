// ═══════════════════════════════════════════════════════════════════════════
// /widerrufsbelehrung — EINE QUELLE MIT AGB § 10 UND DEM VERTRAG (05.10.2026, E-283)
//
// Verlinkt aus dem alten Antrag (Bestelluebersicht.tsx), dem Kundenbereich
// (app/Bausteine.tsx), dem Bündel-Sheet des neuen Antrags (antrag-neu/sheets.tsx)
// und von Kaufkarte und Kauflink der Bonitätsauskunft.
//
// Bis heute stand hier ein eigener Wortlaut: ohne Telefonnummer (Pflicht seit
// 2022), mit einem Block „Vorzeitiges Erlöschen … bei digitalen Inhalten“ (die
// Pakete sind Dienstleistungen) und einer zweiten Fassung des Wertersatz-Satzes.
// Jetzt liest die Seite das gesetzliche Muster aus shared/fiaon-global-widerruf.ts
// — wörtlich dasselbe wie AGB § 10 und Anlage 1/2 des neuen Vertrags. Für die
// Bonitätsauskunft kommt der Satz zum vorzeitigen Erlöschen aus ihrer eigenen
// Belehrung (shared/fiaon-auskunft-widerruf.ts) dazu — er gilt nur dort.
// Nicht „verbessern“: Jede Abweichung vom Muster kostet die Musterwirkung.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect } from "react";
import GlassNav from "@/components/GlassNav";
import PremiumFooter from "@/components/PremiumFooter";
import RechtsInhalt from "@/components/site/privat/RechtsInhalt";
import { globalWiderrufsbelehrung } from "@shared/fiaon-global-widerruf";
import { AUSKUNFT_WIDERRUF } from "@shared/fiaon-auskunft-widerruf";

// E-594 (18.12.2026): die aktuelle Belehrung — mit der Hotline (angenommene Verträge tragen ihre eigene Anlage).
const WB = globalWiderrufsbelehrung("de", "hotline");

export default function WiderrufsbelehrungPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="rt">
      <GlassNav />
      <main>

        <div className="rt-rahmen">
          {/* Header */}
          <div className="rt-kopf">
            <h1>Widerrufsbelehrung</h1>
            <p className="rt-zusatz">
              Verbraucherinformation gemäß § 312g BGB i. V. m. Art. 246a EGBGB
            </p>
          </div>

          {/* Content */}
          <RechtsInhalt />
          <div className="rt-text">
            {/* Intro */}
            <div className="rt-teil">
              <div>
                <p>
                  Die folgenden Regelungen zum Widerrufsrecht gelten ausschließlich für Nutzer, die einen Vertrag mit FIAON zu Zwecken abschließen, die überwiegend weder ihrer gewerblichen noch ihrer selbständigen beruflichen Tätigkeit zugerechnet werden können (Verbraucher im Sinne des § 13 BGB). Für Geschäftskunden (Unternehmer im Sinne des § 14 BGB) besteht kein gesetzliches Widerrufsrecht.
                </p>
              </div>
            </div>

            {/* Die Belehrung — Abschnitte aus dem gesetzlichen Muster (Widerrufsrecht, Folgen des Widerrufs) */}
            {WB.abschnitte.map((a, i) => (
              <div key={a.h} className={`rt-teil${i === 0 ? " wichtig" : ""}`}>
                <div>
                  {i === 0 ? (
                    <h2>{a.h}</h2>
                  ) : (
                    <h2>{a.h}</h2>
                  )}
                  {a.absaetze.map((t) => (
                    <p key={t}>{t}</p>
                  ))}
                </div>
              </div>
            ))}

            {/* Wertersatz (ergänzt 02.09.2026, § 357a Abs. 2 BGB). E-283: Der erste Absatz wiederholte den Muster-Satz
                „Haben Sie verlangt …" in eigenen Worten — eine zweite Fassung derselben Regel. Er ist weg; die Erläuterung
                zur Berechnung bleibt, deutlich NACH der Belehrung und als Erläuterung überschrieben. */}
            <div className="rt-teil">
              <h2>Erläuterung zu den Paketen: Berechnung des Wertersatzes</h2>
              <p>
                Maßgeblich für die Berechnung ist die vereinbarte Gesamtvergütung nach § 5 Absatz 2 der Allgemeinen
                Geschäftsbedingungen. Bereits von Ihnen geleistete Zahlungen werden angerechnet; ein darüber hinausgehender
                Betrag wird Ihnen unverzüglich erstattet.
              </p>
            </div>

            {/* Nur für die Bonitätsauskunft: das vorzeitige Erlöschen (§ 356 Abs. 4 BGB) — aus ihrer eigenen Belehrung.
                ── NUR KOMMENTAR, NIE KUNDENTEXT (25.09.2026, E-240) ─────────────────
                Hier stand bis zum 25.09. öffentlich sichtbar eine Umsetzungsnotiz der Anbieterin („… holen wir diese
                Zustimmung … über eine zwingend anzukreuzende Checkbox im Checkout-Prozess ein"). Für die Auskunft war sie
                falsch: Dort ist der Haken freiwillig („Ohne diesen Haken beginnen wir nach Ablauf der Widerrufsfrist"). */}
            <div className="rt-teil wichtig">
              <div>
                <h2>Für die Bonitätsauskunft: {AUSKUNFT_WIDERRUF.erloeschen.h}</h2>
                <p>
                  {AUSKUNFT_WIDERRUF.erloeschen.text}
                </p>
              </div>
            </div>

            {/* Muster-Widerrufsformular — aus derselben Quelle */}
            <div className="rt-teil">
              <div>
                <h2>{WB.formular.titel}</h2>
                <p className="klein">{WB.formular.hinweis}</p>
                <div className="rt-kasten">
                  <p>{WB.formular.an}</p>
                  <div className="rt-formzeilen">
                    {WB.formular.zeilen.map((z) => (
                      <p key={z}>{z}</p>
                    ))}
                  </div>
                  <p className="klein">{WB.formular.fuss}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <PremiumFooter />
    </div>
  );
}
