// ═══════════════════════════════════════════════════════════════════════════
// BERATUNGSFELDER — ALLE LEISTUNGSSEITEN, DEUTSCH UND ENGLISCH, ALS REGISTEREINTRÄGE (E-635, 23.12.2026)
//
// NUR für Server und Prüfstände: Diese Datei lädt den Text aller 31 Seiten in beiden Sprachen. Der Browser liest sie nie —
// er holt die eine offene Seite (client/src/pages/site/feld-seite.tsx). Eingehängt in shared/fiaon-global-seiten/alle.ts.
// Neue Seite: Datei in seiten/ und seiten/en/, Kennung in pfade.ts (FELD_SLUGS), Eintrag in register.ts und register-en.ts,
// Adress-Paar in shared/fiaon-global-pfade.ts, dann hier die zwei Importe und die zwei Zeilen ergänzen.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite } from "../fiaon-global-seiten/typen";
import type { FeldSeite } from "./typen";
import { FELD_SLUGS, type FeldSprache } from "./pfade";
import { feldAlsGlobalSeite, uebersichtAlsGlobalSeite } from "./global";
import { WORTE } from "./worte";
import d_us_firmengruendung from "./seiten/us-firmengruendung";
import d_firmenkarten_kapital from "./seiten/firmenkarten-kapital";
import d_us_gesellschaft_uebernehmen from "./seiten/us-gesellschaft-uebernehmen";
import d_gesellschaften_international from "./seiten/gesellschaften-international";
import d_us_marke from "./seiten/us-marke";
import d_fahrplan_usa from "./seiten/fahrplan-usa";
import d_markteintritt_deutschland_schweiz from "./seiten/markteintritt-deutschland-schweiz";
import d_mitarbeiter_usa from "./seiten/mitarbeiter-usa";
import d_businessplan_e2_visum from "./seiten/businessplan-e2-visum";
import d_firmenfinanzierung from "./seiten/firmenfinanzierung";
import d_investorenunterlagen from "./seiten/investorenunterlagen";
import d_foerdermittel from "./seiten/foerdermittel";
import d_zahlungsverkehr from "./seiten/zahlungsverkehr";
import d_us_pflichten from "./seiten/us-pflichten";
import d_geschaeftspartner_pruefen from "./seiten/geschaeftspartner-pruefen";
import d_standortbestimmung from "./seiten/standortbestimmung";
import d_strategie_mandat from "./seiten/strategie-mandat";
import d_finanzleitung_auf_zeit from "./seiten/finanzleitung-auf-zeit";
import d_kosten_check from "./seiten/kosten-check";
import d_nachfolge from "./seiten/nachfolge";
import d_firmenkauf from "./seiten/firmenkauf";
import d_ki_im_unternehmen from "./seiten/ki-im-unternehmen";
import d_website_us_nummer from "./seiten/website-us-nummer";
import d_so_arbeiten_wir from "./seiten/so-arbeiten-wir";
import d_ueber_uns from "./seiten/ueber-uns";
import d_erstgespraech from "./seiten/erstgespraech";
import d_fuer_steuerberater from "./seiten/fuer-steuerberater";
import d_handwerk from "./seiten/handwerk";
import d_handel from "./seiten/handel";
import d_industrie from "./seiten/industrie";
import d_software from "./seiten/software";
import e_us_firmengruendung from "./seiten/en/us-firmengruendung";
import e_firmenkarten_kapital from "./seiten/en/firmenkarten-kapital";
import e_us_gesellschaft_uebernehmen from "./seiten/en/us-gesellschaft-uebernehmen";
import e_gesellschaften_international from "./seiten/en/gesellschaften-international";
import e_us_marke from "./seiten/en/us-marke";
import e_fahrplan_usa from "./seiten/en/fahrplan-usa";
import e_markteintritt_deutschland_schweiz from "./seiten/en/markteintritt-deutschland-schweiz";
import e_mitarbeiter_usa from "./seiten/en/mitarbeiter-usa";
import e_businessplan_e2_visum from "./seiten/en/businessplan-e2-visum";
import e_firmenfinanzierung from "./seiten/en/firmenfinanzierung";
import e_investorenunterlagen from "./seiten/en/investorenunterlagen";
import e_foerdermittel from "./seiten/en/foerdermittel";
import e_zahlungsverkehr from "./seiten/en/zahlungsverkehr";
import e_us_pflichten from "./seiten/en/us-pflichten";
import e_geschaeftspartner_pruefen from "./seiten/en/geschaeftspartner-pruefen";
import e_standortbestimmung from "./seiten/en/standortbestimmung";
import e_strategie_mandat from "./seiten/en/strategie-mandat";
import e_finanzleitung_auf_zeit from "./seiten/en/finanzleitung-auf-zeit";
import e_kosten_check from "./seiten/en/kosten-check";
import e_nachfolge from "./seiten/en/nachfolge";
import e_firmenkauf from "./seiten/en/firmenkauf";
import e_ki_im_unternehmen from "./seiten/en/ki-im-unternehmen";
import e_website_us_nummer from "./seiten/en/website-us-nummer";
import e_so_arbeiten_wir from "./seiten/en/so-arbeiten-wir";
import e_ueber_uns from "./seiten/en/ueber-uns";
import e_erstgespraech from "./seiten/en/erstgespraech";
import e_fuer_steuerberater from "./seiten/en/fuer-steuerberater";
import e_handwerk from "./seiten/en/handwerk";
import e_handel from "./seiten/en/handel";
import e_industrie from "./seiten/en/industrie";
import e_software from "./seiten/en/software";

export const FELD_SEITEN: Record<FeldSprache, Record<string, FeldSeite>> = {
  de: { "us-firmengruendung": d_us_firmengruendung, "firmenkarten-kapital": d_firmenkarten_kapital, "us-gesellschaft-uebernehmen": d_us_gesellschaft_uebernehmen, "gesellschaften-international": d_gesellschaften_international, "us-marke": d_us_marke, "fahrplan-usa": d_fahrplan_usa, "markteintritt-deutschland-schweiz": d_markteintritt_deutschland_schweiz, "mitarbeiter-usa": d_mitarbeiter_usa, "businessplan-e2-visum": d_businessplan_e2_visum, "firmenfinanzierung": d_firmenfinanzierung, "investorenunterlagen": d_investorenunterlagen, "foerdermittel": d_foerdermittel, "zahlungsverkehr": d_zahlungsverkehr, "us-pflichten": d_us_pflichten, "geschaeftspartner-pruefen": d_geschaeftspartner_pruefen, "standortbestimmung": d_standortbestimmung, "strategie-mandat": d_strategie_mandat, "finanzleitung-auf-zeit": d_finanzleitung_auf_zeit, "kosten-check": d_kosten_check, "nachfolge": d_nachfolge, "firmenkauf": d_firmenkauf, "ki-im-unternehmen": d_ki_im_unternehmen, "website-us-nummer": d_website_us_nummer, "so-arbeiten-wir": d_so_arbeiten_wir, "ueber-uns": d_ueber_uns, "erstgespraech": d_erstgespraech, "fuer-steuerberater": d_fuer_steuerberater, "handwerk": d_handwerk, "handel": d_handel, "industrie": d_industrie, "software": d_software },
  en: { "us-firmengruendung": e_us_firmengruendung, "firmenkarten-kapital": e_firmenkarten_kapital, "us-gesellschaft-uebernehmen": e_us_gesellschaft_uebernehmen, "gesellschaften-international": e_gesellschaften_international, "us-marke": e_us_marke, "fahrplan-usa": e_fahrplan_usa, "markteintritt-deutschland-schweiz": e_markteintritt_deutschland_schweiz, "mitarbeiter-usa": e_mitarbeiter_usa, "businessplan-e2-visum": e_businessplan_e2_visum, "firmenfinanzierung": e_firmenfinanzierung, "investorenunterlagen": e_investorenunterlagen, "foerdermittel": e_foerdermittel, "zahlungsverkehr": e_zahlungsverkehr, "us-pflichten": e_us_pflichten, "geschaeftspartner-pruefen": e_geschaeftspartner_pruefen, "standortbestimmung": e_standortbestimmung, "strategie-mandat": e_strategie_mandat, "finanzleitung-auf-zeit": e_finanzleitung_auf_zeit, "kosten-check": e_kosten_check, "nachfolge": e_nachfolge, "firmenkauf": e_firmenkauf, "ki-im-unternehmen": e_ki_im_unternehmen, "website-us-nummer": e_website_us_nummer, "so-arbeiten-wir": e_so_arbeiten_wir, "ueber-uns": e_ueber_uns, "erstgespraech": e_erstgespraech, "fuer-steuerberater": e_fuer_steuerberater, "handwerk": e_handwerk, "handel": e_handel, "industrie": e_industrie, "software": e_software },
};
const alle = (sp: FeldSprache): GlobalSeite[] => [uebersichtAlsGlobalSeite(sp, WORTE[sp].uebersicht), ...FELD_SLUGS.map((s, i) => feldAlsGlobalSeite(FELD_SEITEN[sp][s], sp, i + 1))];
/** Übersicht und 31 Leistungsseiten als Registereinträge der Art „feld“. */
export const FELD_GLOBAL_DE: GlobalSeite[] = alle("de");
export const FELD_GLOBAL_EN: GlobalSeite[] = alle("en");
