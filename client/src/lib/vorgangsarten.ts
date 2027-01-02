/** Klartext je Vorgangsart: EINE Tabelle für Vollmacht-Umfang, Unterschriftseite und Vorgang. Eigene Datei, damit die Unterschriftseite nicht den ganzen Kundenbereich mitlädt. */
export const ART_KLARTEXT: Record<string, string> = {
  p_konto: "Antrag an Ihre Bank: höherer Schutzbetrag auf dem P-Konto",
  p_konto_umwandlung: "Verlangen an Ihre Bank: Umwandlung in ein P-Konto",
  rundfunk: "Antrag auf Befreiung vom Rundfunkbeitrag",
  wohngeld: "Anschreiben an Ihre Wohngeldstelle",
  kfz: "Kündigung Ihrer Kfz-Versicherung",
  handy: "Kündigung Ihres Handyvertrags",
  selbstauskunft: "Selbstauskunft bei der Auskunftei (Art. 15 DSGVO)",
  brief: "Ihr Brief",
  nachfass: "Erinnerung an die Stelle",
};
export const artKlartext = (art: string | null | undefined): string => (art ? ART_KLARTEXT[art] ?? art : "");
