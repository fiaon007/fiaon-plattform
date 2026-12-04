// ═══════════════════════════════════════════════════════════════════════════
// FAMILIE „URKUNDEN“ — EIN NACHGELADENER BÜNDEL-TEIL (E-542 Bau-3, A5 Zusammenbau, 03.12.2026)
//
// Jede Seite braucht EINEN Gegenstand — also lädt sie nur die Werkstatt, aus der er kommt (register.tsx). So trägt das Bündel der Vorlage
// keine fremden Stilblätter: Text und Knöpfe (LCP) stehen, bevor die Werkstatt ankommt; ihr Platz ist von Anfang an fest (CLS 0).
// Das Konto vor dem Stapel (/business/us-geschaeftskonto) wohnt in der Werkstatt „Wege“ — es kommt erst zum Schluss ins Bild und darf
// darum selbst nachgeladen werden.
// ═══════════════════════════════════════════════════════════════════════════
import { Suspense, lazy } from "react";
import { Fehlergrenze } from "../../Fehlergrenze";
import { schmuckLaden } from "../../schmuck-laden";
import type { AuftaktGegenstand, AuftaktSprache } from "../typen";
import { GKasten, GMandat, GNummern, GPaar, GProjekte, GStapel, GUrkunde, GVertrag } from "./Urkunden";

const GKonto = lazy(() => schmuckLaden("Wege", () => import("./Wege")).then((m) => ({ default: m.GKonto })));

export default function FamilieUrkunden({ g, sp }: { g: AuftaktGegenstand; sp: AuftaktSprache }) {
  switch (g.art) {
    case "urkunde": return <GUrkunde sp={sp} staat={g.staat} tippen={g.tippen} siegel={g.siegel} />;
    case "mandat": return <GMandat sp={sp} />;
    case "nummern": return <GNummern sp={sp} welche={g.welche} />;
    case "stapel": return (
      <GStapel sp={sp} blaetter={g.blaetter} verschleiert={g.verschleiert}
        dannBild={g.dann === "konto" ? <Fehlergrenze><Suspense fallback={null}><GKonto sp={sp} /></Suspense></Fehlergrenze> : undefined} />
    );
    case "paar": return <GPaar sp={sp} links={g.links} rechts={g.rechts} />;
    case "vertrag": return <GVertrag sp={sp} />;
    case "projekte": return <GProjekte sp={sp} />;
    case "kasten": return <GKasten sp={sp} reiter={g.reiter} karte={g.karte} schild={g.schild} />;
    default: return null;
  }
}
