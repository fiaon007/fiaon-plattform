// GENERIERT aus daten/*.json — nie von Hand ändern: npx tsx scripts/us-staaten-erzeugen.ts (E-629)
// NUR Server und Prüfstände (alle 51 Datensätze). Der Browser lädt je Seite eine Datei.
import type { StaatDaten } from "../typen";
import AK from "./ak.json";
import AL from "./al.json";
import AR from "./ar.json";
import AZ from "./az.json";
import CA from "./ca.json";
import CO from "./co.json";
import CT from "./ct.json";
import DC from "./dc.json";
import DE from "./de.json";

export const STAAT_DATEN = [AK, AL, AR, AZ, CA, CO, CT, DC, DE] as unknown as readonly StaatDaten[];
