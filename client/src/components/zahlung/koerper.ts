// Die zwei Körper der Zahlungsseite: privat (dunkel) und Firmenauftrag (hell, FIAON Global). Jeder lädt nur sein eigenes Kleid.
// App.tsx holt den richtigen zusammen mit der Seite (koerperVorladen): Kein zweiter Weg zum Server, bevor etwas dasteht.
import { nachladen } from "@/lib/nachladen";
import { istBusinessBereich } from "@/lib/bereich";

export const ZahlungPrivat = nachladen(() => import("@/components/zahlung/ZahlungPrivat"));
export const ZahlungFirma = nachladen(() => import("@/components/zahlung/ZahlungFirma"));
export const DankePrivat = nachladen(() => import("@/components/zahlung/DankePrivat"));
export const DankeFirma = nachladen(() => import("@/components/zahlung/DankeFirma"));

/** ?bereich=business steht an jedem Link aus Auftrag und Mail. Fehlt es, entscheidet die Antwort des Servers (order.firmenauftrag). */
export const imGlobalRahmen = (): boolean => typeof window !== "undefined" && istBusinessBereich(window.location.pathname, window.location.search);

export const koerperVorladen = (): Promise<unknown> => (imGlobalRahmen() ? ZahlungFirma : ZahlungPrivat).vorladen();
export const dankeVorladen = (): Promise<unknown> => (imGlobalRahmen() ? DankeFirma : DankePrivat).vorladen();
