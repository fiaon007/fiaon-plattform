// DIE FEINE FASSUNG DER STARTSEITE ALS VORSCHAU (E-698, 01.01.2027)
//
// Kunden sagten, die Website sehe nach KI aus. Die Startseite wird darum im Handwerk verfeinert; Aufbau und Reihenfolge bleiben.
// Bis Justin die neue Fassung freigibt, sieht jeder Besucher die bisherige Seite. Wer fiaon.com/?ansicht=fein öffnet, sieht in diesem
// Fenster die neue, bis er es schließt oder ?ansicht=alt aufruft. Nach der Freigabe fallen dieser Schalter und die alten Zweige weg.
import { createContext, useContext } from "react";
import { haussatz } from "@/components/site/global/haussatz";
import { HAUS_SAETZE } from "@/i18n/startseite-haus";

const MERKER = "fiaon_startseite_ansicht";

/** Einmal beim Laden der Startseite gelesen: Wunsch aus der Adresse, sonst der gemerkte Wunsch dieses Fensters. */
export function feineAnsichtGewuenscht(): boolean {
  if (typeof window === "undefined") return false;
  const wunsch = new URLSearchParams(window.location.search).get("ansicht");
  try {
    if (wunsch === "fein") sessionStorage.setItem(MERKER, "fein");
    else if (wunsch === "alt") sessionStorage.removeItem(MERKER);
    return sessionStorage.getItem(MERKER) === "fein";
  } catch {
    return wunsch === "fein"; // Speicher gesperrt (privates Fenster): Es gilt nur die Adresse.
  }
}

/** Steht nur auf der Startseite auf „wahr“. Dieselben Bausteine auf anderen Seiten bleiben, wie sie sind. */
export const HausAnsicht = createContext(false);
export const useHaus = (): boolean => useContext(HausAnsicht);
/** Die Sätze eines Bausteins, auf der feinen Startseite nach ihrer Satzregel gesetzt (haussatz.ts), sonst unverändert. */
export function useHaussatz<T>(texte: T): T {
  return useHaus() ? haussatz(texte) : texte;
}
/** Wörter, die es nur auf der feinen Startseite gibt; auf jeder anderen Seite `null`. */
export type Hausworte = (typeof HAUS_SAETZE)["de"]["worte"];
export const useHausworte = (sprache: "de" | "en"): Hausworte | null => (useHaus() ? HAUS_SAETZE[sprache].worte : null);
