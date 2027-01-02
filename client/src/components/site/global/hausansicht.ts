// DIE FEINE FASSUNG DER STARTSEITE ALS VORSCHAU (E-698, 01.01.2027)
//
// Kunden sagten, die Website sehe nach KI aus. Die Startseite wird darum im Handwerk verfeinert; Aufbau und Reihenfolge bleiben.
// Welche Fassung für alle gilt, steht in shared/fiaon-startseite-ansicht.ts (derselbe Schalter stellt das HTML vom Server um). Die jeweils
// andere öffnet man mit fiaon.com/?ansicht=fein oder ?ansicht=alt; sie gilt dann in diesem Fenster, bis man es schließt.
import { createContext, useContext } from "react";
import { FEINE_STARTSEITE_FUER_ALLE } from "@shared/fiaon-startseite-ansicht";
import { haussatz, strichsatz } from "@/components/site/global/haussatz";
import { HAUS_SAETZE } from "@/i18n/startseite-haus";

const MERKER = "fiaon_startseite_ansicht";

/** Einmal beim Laden der Startseite gelesen: Wunsch aus der Adresse, sonst der gemerkte Wunsch dieses Fensters. */
export function feineAnsichtGewuenscht(): boolean {
  if (typeof window === "undefined") return FEINE_STARTSEITE_FUER_ALLE;
  const ausAdresse = new URLSearchParams(window.location.search).get("ansicht");
  const wunsch = ausAdresse === "fein" || ausAdresse === "alt" ? ausAdresse : null;
  let gilt: string | null = wunsch;
  try {
    if (wunsch) sessionStorage.setItem(MERKER, wunsch);
    gilt = sessionStorage.getItem(MERKER);
  } catch { /* Speicher gesperrt (privates Fenster): Es gilt nur die Adresse. */ }
  return gilt ? gilt === "fein" : FEINE_STARTSEITE_FUER_ALLE;
}

/**
 * Das feine Kleid. Zwei Seiten tragen es: die Startseite in der feinen Ansicht und /business/start, dort für JEDEN Besucher (E-699,
 * pages/site/global-konfigurator.tsx). Wer am Aussehen etwas ändert, ändert also auch dort etwas sofort für alle.
 */
export const HausAnsicht = createContext(false);
export const useHaus = (): boolean => useContext(HausAnsicht);
/** Die eigenen Sätze und Wörter der Startseite. /business/start stellt sie ab: gleiches Kleid, aber jeder Satz aus der Quelle. */
export const HausWorte = createContext(true);
/** Die Sätze eines Bausteins: auf der feinen Startseite nach ihrer Satzregel, auf /business/start nur mit gesetztem Strich, sonst unverändert. */
export function useHaussatz<T>(texte: T): T {
  const haus = useHaus(), eigene = useContext(HausWorte);
  return haus ? (eigene ? haussatz(texte) : strichsatz(texte)) : texte;
}
/** Wörter, die es nur auf der feinen Startseite gibt; auf jeder anderen Seite `null`. Alles, was den Inhalt ändert, hängt daran, nicht an useHaus. */
export type Hausworte = (typeof HAUS_SAETZE)["de"]["worte"];
export const useHausworte = (sprache: "de" | "en"): Hausworte | null => {
  const haus = useHaus(), eigene = useContext(HausWorte);
  return haus && eigene ? HAUS_SAETZE[sprache].worte : null;
};
