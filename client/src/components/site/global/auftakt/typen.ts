// ═══════════════════════════════════════════════════════════════════════════
// DIE AUFTAKTE DER UNTERSEITEN — DIE FESTE SCHNITTSTELLE (E-542 Bau-3, 03.12.2026)
//
// Justin (01.12.2026): „Es wird V2 … TOP!“ und zu den Unterseiten: „Warum sehen alle anderen Seiten gleich aus?“
// Jede Unterseite ist darum eine eigene Szene derselben Reise: hinter dem Kopf die feine Karte der Startseite
// (AuftaktSzene), darüber EIN gläserner Gegenstand, der nur zu dieser Seite gehört (AuftaktGegenstand).
// Wer welche Szene bekommt, steht allein in plan.ts — kein Seitentext wird dafür angefasst.
//
// Gegenstände sind reine React-Bausteine mit { sp, … } und bewegen sich NUR über CSS: Der Grundzustand ist das fertige
// Endbild (ohne JS, Druck, „weniger Bewegung“), die Einfahrt hängt an  html .at[data-at="1"] …  ab  var(--at-g).
// ═══════════════════════════════════════════════════════════════════════════
import type { AngebotenerStaat } from "@shared/fiaon-global-bundesstaaten";
import type { SiegelArt } from "@shared/fiaon-global-ueberfahrt";

export type AuftaktSprache = "de" | "en";

/** Die Szene auf der Karte, hinter dem ganzen Kopf. */
export interface AuftaktSzene {
  /** fahrt = Kamera reist mit dem Faden · totale = die ganze Strecke in einem Bild · nah = dicht am Ziel · atlas = ruhiges Gradnetz ohne Flug. */
  kamera: "fahrt" | "totale" | "nah" | "atlas";
  /** Wo die Reise beginnt: dach = Frankfurt · München · Zürich, de, ch, at — usa = kein Flug aus Europa. */
  start: "dach" | "de" | "ch" | "at" | "usa";
  /** Wo sie endet; usa = über dem Land, ohne gewählten Staat. */
  ziel: "delaware" | "florida" | "wyoming" | "miami" | "london" | "usa";
  /**
   * staaten = die drei Bundesstaaten erscheinen nacheinander · punkte = viele feine Punkte über den USA ·
   * zwei-laender = Linie DE ↔ US mit einer Marke in Deutschland · drei-wege = drei Fäden nebeneinander · marke = eine Adress-Marke am Ziel.
   */
  extra?: "staaten" | "punkte" | "zwei-laender" | "drei-wege" | "marke";
}

/** Ein Blatt im Paar (links deutsch, rechts US-Gesellschaft …). */
export interface PaarBlatt { kopf: string; titel: string; zeile?: string }

/** Der eine Gegenstand, der über der Karte schwebt. */
export type AuftaktGegenstand =
  // A2 · Urkunden.tsx
  /** Die gläserne Gründungsurkunde der Startseite; `tippen` = der Name tippt sich beim Auftritt. */
  | { art: "urkunde"; staat: AngebotenerStaat; tippen?: boolean; siegel?: SiegelArt }
  /** Die Urkunde wendet sich einmal zum Mandat mit allen Honorarzeilen — nur /business/kosten. */
  | { art: "mandat" }
  /** Gläserne Belege mit verdeckten Ziffern (••-•••••••) — kein Formular-Nachbau. */
  | { art: "nummern"; welche: readonly ("ein" | "itin")[] }
  /** Unterlagen legen sich deckungsgleich übereinander; `dann` = zum Schluss erscheint das Konto. `verschleiert` = Namen weich verdeckt (Referenzen). */
  | { art: "stapel"; blaetter: readonly string[]; dann?: "konto"; verschleiert?: boolean }
  /** Zwei Blätter nebeneinander mit einer feinen Linie dazwischen (GmbH ↔ LLC, LLC ↔ Corporation …). */
  | { art: "paar"; links: PaarBlatt; rechts: PaarBlatt }
  /** Ein gläserner Vertrag, die Unterschriftslinie zeichnet sich. */
  | { art: "vertrag" }
  /** Drei kleine Urkunden — eine Gesellschaft je Projekt. */
  | { art: "projekte" }
  /** Ein gläserner Karteikasten mit Reitern; die vorderste Karte hebt sich. `karte`/`schild` = Wortlaut der Seite (sonst die Fragen-Seite). */
  | { art: "kasten"; reiter: readonly string[]; karte?: { frage: string; antwort: string }; schild?: string }
  // A3 · Wege.tsx
  /** Die Flugbahn mit Stationen (Titel aus dem ersten Baustein „etappen“ der Seite, 3 bis 10). */
  | { art: "bahn"; stationen: readonly string[]; form?: "bogen" | "treppe" | "pruefliste"; ende?: "urkunde" | "gesicht" | "karte" }
  /** Drei oder vier Glasplatten übereinander, das Fundament unten. `etikett` = „Ebene“ → „EBENE 1“ über dem ersten Titel (A6). */
  | { art: "ebenen"; titel: readonly string[]; etikett?: string }
  /**
   * Der Pflichtenring: zwölf Monate, die Termine leuchten nacheinander (nur aus fakten.ts / fakten-en.ts). A6: `fokus` gibt Seiten mit demselben
   * Ring einen eigenen Zustand — „5472“ = nur die Meldung an die IRS mit ihrem Verlängerungsfenster, „struktur“ = die Formulare nach Struktur.
   */
  | { art: "ring"; staat: AngebotenerStaat | "alle"; fokus?: "5472" | "struktur" }
  /** Das gläserne Firmenkonto „IHRE FIRMA LLC“ (nie auf AT/CH-Seiten). */
  | { art: "konto" }
  /** EINE gläserne Firmenkarte, optional am Ende einer Bahn mit Stationen (nie auf AT/CH-Seiten). */
  | { art: "firmenkarte"; stationen?: readonly string[] }
  /** Die Adress-Marke: ein gläsernes Schild in Urkunden-Schrift, auf Wunsch mit der Telefonzeile darauf — keine echte Adresse, keine Nummer. */
  | { art: "marke"; telefon?: boolean }
  /** Drei gläserne Bahnen nebeneinander (Selbst · Gründungsdienst · FIAON Global) — die Namen im Wortlaut der Vergleichstabelle (A6). */
  | { art: "dreiwege"; wege: readonly [string, string, string] }
  // A4 · Menschen.tsx
  /** Die echten Menschen unter Glas — nur diese drei, KI-Hinweis direkt an Justins Bild. */
  | { art: "team"; personen: readonly ("justin" | "florentine" | "daniel")[]; stationen?: readonly string[] }
  /** Das gläserne Registersiegel: FIAON LTD · London · Companies House. */
  | { art: "register" }
  /** Das gläserne Zeitungsblatt mit EINER leuchtenden Zeile — ohne Zeitungsname, ohne Zitat. */
  | { art: "presse" };

/** Der ganze Auftakt einer Seite. Ohne Gegenstand trägt die Karte das Bild allein (z. B. Redaktionsartikel). */
export interface AuftaktPlan { szene: AuftaktSzene; gegenstand: AuftaktGegenstand | null }

/** Was jeder Gegenstand bekommt — dazu die Felder seiner Art. */
export interface GegenstandBasis { sp: AuftaktSprache }
export type GegenstandEigenschaften<A extends AuftaktGegenstand["art"]> = GegenstandBasis & Omit<Extract<AuftaktGegenstand, { art: A }>, "art">;
