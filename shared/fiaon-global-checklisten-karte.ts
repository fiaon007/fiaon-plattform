// Die Checklisten (PDF) für die Seiten — nur, was die Karte zeigt. Der ganze Text steht in fiaon-global-checklisten.ts und kommt
// nie in den Browser; scripts/pruef-checklisten.ts hält Titel und Datei beider Listen gleich. (E-629, 23.12.2026)
export type ChecklistenId = "us-gruendung" | "form-5472";
export interface ChecklistenKarte { id: ChecklistenId; pfad: string; titel: string; text: string; vorschau: string[]; angaben: string }

export const CHECKLISTEN_KARTEN: Record<"de" | "en", Record<ChecklistenId, ChecklistenKarte>> = {
  de: {
    "us-gruendung": {
      id: "us-gruendung", pfad: "/downloads/checkliste-us-gruendung-2027.pdf", titel: "Checkliste US-Gründung 2027",
      text: "Jeder Schritt in der richtigen Reihenfolge, dazu die Termine und amtlichen Beträge für 2027. Zum Ausdrucken und Abhaken.",
      vorschau: ["Vor der Gründung", "Gründung", "Steuernummern", "Geschäft aufnehmen", "Termine 2027"], angaben: "PDF · zwei Seiten · ohne Anmeldung",
    },
    "form-5472": {
      id: "form-5472", pfad: "/downloads/sammelliste-form-5472.pdf", titel: "Sammelliste für Form 5472",
      text: "Diese Angaben sammeln Sie über das Jahr — dann liegt die Akte im April fertig bereit. Mit Feldern zum Ausfüllen.",
      vorschau: ["Die Gesellschaft", "Der Inhaber", "Belege", "Bewegungen", "Einreichen"], angaben: "PDF · zwei Seiten · ohne Anmeldung",
    },
  },
  en: {
    "us-gruendung": {
      id: "us-gruendung", pfad: "/downloads/us-company-formation-checklist-2027.pdf", titel: "US company formation checklist 2027",
      text: "Every step in the right order, with the dates and official amounts for 2027. Made for printing and ticking off.",
      vorschau: ["Before formation", "Formation", "Tax numbers", "Starting business", "Dates in 2027"], angaben: "PDF · two pages · no sign-up",
    },
    "form-5472": {
      id: "form-5472", pfad: "/downloads/form-5472-information-list.pdf", titel: "Information list for Form 5472",
      text: "Collect these details over the year and the file is ready in April. With fields to fill in.",
      vorschau: ["The company", "The owner", "Documents", "Transactions", "Filing"], angaben: "PDF · two pages · no sign-up",
    },
  },
};
