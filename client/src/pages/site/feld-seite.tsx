// ═══════════════════════════════════════════════════════════════════════════
// EINE LEISTUNGSSEITE DER INTERNATIONALEN UNTERNEHMENSBERATUNG AUF FIAON.COM (E-635, 23.12.2026)
//
// Adressen: /business/<kennung> und /en/business/<englisch> sowie die Übersicht /business/leistungen (/en/business/services).
// Welche Adresse hierher gehört, sagt shared/fiaon-felder/pfade.ts (feldAusPfad) — App.tsx fragt dort, bevor die
// Vorlage der Registerseiten lädt. Inhalt: shared/fiaon-felder/seiten (deutsch) und …/seiten/en (englisch), je Seite ein
// eigenes Stück, das erst mit der Seite lädt. Aussehen: client/src/components/felder (A-Stil), Fuß: der von FIAON Global.
// Titel, Beschreibung und Sprache stehen schon im HTML des Servers (Registereintrag aus shared/fiaon-felder/global.ts);
// hier werden sie beim Seitenwechsel im Browser nachgezogen.
// ═══════════════════════════════════════════════════════════════════════════
import { lazy, Suspense, useEffect, useLayoutEffect, useState } from "react";
import { useLocation } from "wouter";
import type { FeldSeite as Daten } from "@shared/fiaon-felder/typen";
import { FELD_UEBERSICHT, feldAusPfad, feldPfad, type FeldSprache } from "@shared/fiaon-felder/pfade";
import { UEBERSICHT_TEXTE } from "@shared/fiaon-felder/global";
import { verzeichnisIn } from "@shared/fiaon-felder/register-en";
import { WORTE } from "@shared/fiaon-felder/worte";
import { FeldWelt, feldWelt } from "@/components/felder/welt";
import FeldSeite from "@/components/felder/FeldSeite";
import GlobalFuss from "@/components/site/GlobalFuss";
import "@/styles/global-rahmen.css";
import "@/styles/felder-einwilligung.css";

/** Je Feld eine Leistung für den Fuß; US-Gesellschaft, Finanzierung und US-Pflichten stehen dort schon. */
const FUSS_LEISTUNGEN = ["fahrplan-usa", "geschaeftspartner-pruefen", "strategie-mandat", "nachfolge", "ki-im-unternehmen"];
const NotFound = lazy(() => import("@/pages/not-found"));
const Uebersicht = lazy(() => import("@/components/felder/Uebersicht"));
const module = import.meta.glob<{ default: Daten }>(["../../../../shared/fiaon-felder/seiten/*.ts", "../../../../shared/fiaon-felder/seiten/en/*.ts"]);
const schluessel = (slug: string, sp: FeldSprache) => `../../../../shared/fiaon-felder/seiten/${sp === "en" ? "en/" : ""}${slug}.ts`;
const fertig = new Map<string, Daten>();

/** Holt den Inhalt einer Leistungsseite (App.tsx stößt das zusammen mit diesem Bauteil an) — null: Übersicht oder keine Leistungsseite. */
export function feldSeiteLaden(pfad: string): Promise<Daten> | null {
  const z = feldAusPfad(pfad); if (!z || z.slug === FELD_UEBERSICHT) return null;
  const k = schluessel(z.slug, z.sprache); const laden = module[k]; if (!laden) return null;
  return laden().then((m) => { fertig.set(k, m.default); return m.default; });
}

/** Titel, Beschreibung, Sprache und dunkle Browser-Leiste — beim Verlassen steht alles wieder wie vorher. */
function useKopf(titel: string | null, beschreibung: string | null, sprache: FeldSprache) {
  useEffect(() => {
    if (!titel || !beschreibung) return;
    const m = document.querySelector<HTMLMetaElement>('meta[name="description"]'); const farbe = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const vorher = { titel: document.title, text: m?.getAttribute("content") ?? "", lang: document.documentElement.lang, farbe: farbe?.getAttribute("content") ?? "" };
    document.title = titel; m?.setAttribute("content", beschreibung); document.documentElement.lang = sprache; farbe?.setAttribute("content", "#050c16");
    return () => { document.title = vorher.titel; m?.setAttribute("content", vorher.text); document.documentElement.lang = vorher.lang || "de"; farbe?.setAttribute("content", vorher.farbe); };
  }, [titel, beschreibung, sprache]);
}

export default function FeldSeitePage() {
  const [ort] = useLocation(); const pfad = typeof window !== "undefined" ? window.location.pathname : ort; const z = feldAusPfad(pfad);
  const slug = z?.slug ?? ""; const sprache: FeldSprache = z?.sprache ?? "de"; const istUebersicht = slug === FELD_UEBERSICHT;
  const k = schluessel(slug, sprache); const [s, setS] = useState<Daten | null>(() => fertig.get(k) ?? null);
  // Die Seiten scrollen im Dokument (wie alle Global-Seiten), nicht in #root: Kopf, Klebeflächen und Fahrten hängen daran.
  useLayoutEffect(() => { document.documentElement.classList.add("fg-dokument"); return () => document.documentElement.classList.remove("fg-dokument"); }, []);
  useEffect(() => {
    if (!z || istUebersicht) return; let weg = false; const da = fertig.get(k);
    if (da) setS(da); else { setS(null); feldSeiteLaden(pfad)?.then((d) => { if (!weg) setS(d); }).catch(() => {}); }
    return () => { weg = true; };
  }, [k]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!window.location.hash) window.scrollTo(0, 0); }, [k]);
  const u = UEBERSICHT_TEXTE[sprache];
  useKopf(istUebersicht ? u.seo.titel : s?.seo.titel ?? null, istUebersicht ? u.seo.beschreibung : s?.seo.beschreibung ?? null, sprache);
  if (!z) return <NotFound />;
  // Der Fuß von FIAON Global, hier mit dem Satz der Unternehmensberatung und einer Leistung aus jedem weiteren Feld.
  const vz = verzeichnisIn(sprache); const fuss = <GlobalFuss text={WORTE[sprache].fuss.satz} mehr={FUSS_LEISTUNGEN.map((k) => ({ pfad: feldPfad(k, sprache), titel: vz.feld(k).name }))} />;
  return (
    <FeldWelt.Provider value={feldWelt(sprache, feldPfad(slug, sprache === "en" ? "de" : "en"))}>
      {istUebersicht ? <Suspense fallback={<div className="fl" style={{ minHeight: "100vh" }} />}><Uebersicht fuss={fuss} /></Suspense>
        : s && s.slug === slug ? <FeldSeite key={k} s={s} fuss={fuss} /> : <div className="fl" style={{ minHeight: "100vh" }} aria-busy="true" />}
    </FeldWelt.Provider>
  );
}
