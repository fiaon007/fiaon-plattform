// DIE FEINE FASSUNG DER STARTSEITE ALS VORSCHAU (E-698, 01.01.2027)
//
// Kunden sagten, die Website sehe nach KI aus. Die Startseite wird darum im Handwerk verfeinert; Aufbau und Reihenfolge bleiben.
// Welche Fassung für alle gilt, steht in shared/fiaon-startseite-ansicht.ts (derselbe Schalter stellt das HTML vom Server um). Die jeweils
// andere öffnet man mit fiaon.com/?ansicht=fein oder ?ansicht=alt; sie gilt dann in diesem Fenster, bis man es schließt.
import { createContext, useContext } from "react";
import { FEINE_STARTSEITE_FUER_ALLE } from "@shared/fiaon-startseite-ansicht";
import { haussatz } from "@/components/site/global/haussatz";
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
