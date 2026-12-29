/**
 * E-662 (29.12.2026) — GESCHÄFT UNTER UNTERNEHMERN OHNE WIDERRUFSRECHT, nur mit `parameter.ohneWiderruf` (dazu `unternehmer` und
 * `pruefVorbehalt`). Muster „Nachbearbeitung“ wie E-540/E-584: Der bisherige Text-Code bleibt unberührt, das fertige Ergebnis läuft
 * hier durch. Ohne Schalter bleibt jeder Vertrag Zeichen für Zeichen, auch jeder angenommene. Das Fehlen des Widerrufsrechts steht
 * offen da (Ziffer 10, Übersicht, Informationen); nichts wird stillschweigend weggelassen. Rein, ohne Importe.
 */
export const OHNE_WIDERRUF = {
  ziffer10Titel: "Geschäft unter Unternehmern",
  ziffer10: (garantie: string) => [
    `Beide Parteien schließen diesen Vertrag als Unternehmer (§ 14 BGB). Ein Widerrufsrecht besteht deshalb nicht. Die ${garantie} nach Ziffer 4 und das Recht zur Kündigung nach Ziffer 9 bleiben unberührt.`,
    "FIAON beginnt mit der Ausführung, sobald die erste Zahlung eingegangen ist.",
  ],
  uebersichtLabel: "Vertragsart",
  uebersicht: "Geschäft unter Unternehmern, ohne Widerrufsrecht",
  informationTitel: "Geschäft unter Unternehmern",
  information: (garantie: string) => `Sie erteilen diesen Auftrag als Unternehmer. Ein Widerrufsrecht besteht deshalb nicht. Ihre ${garantie} steht in Ziffer 4.`,
  frage: "Kann ich den Vertrag widerrufen?",
  antwort: (garantie: string) => `Nein. Sie schließen den Vertrag als Unternehmer für den Aufbau Ihres Unternehmens in den USA, ein Widerrufsrecht besteht dafür nicht. Dafür haben Sie die ${garantie} (Ziffer 4).`,
  gelesen: "Ich habe den Vertrag und die Informationen vor Vertragsschluss gelesen; ein Widerrufsrecht besteht nicht.",
  mailBeginn: "Wir beginnen mit Ihrem Zahlungseingang.",
} as const;

/** Schaltet nur zusammen mit Unternehmer und Prüfvorbehalt — sonst bleibt alles wie bisher. */
export function ohneWiderruf(par: { ohneWiderruf?: true; unternehmer?: true; pruefVorbehalt?: true } | null | undefined): boolean {
  return !!par && par.ohneWiderruf === true && par.unternehmer === true && par.pruefVorbehalt === true;
}

/** Reihenfolge zählt: ganze Sätze zuerst, danach Satzteile. */
const TAUSCH: [RegExp, string][] = [
  [/ Der Auftraggeber schließt diesen Vertrag als Verbraucher\./g, ""],
  [/ (?:Sein|Das) Widerrufsrecht nach Ziffer 10 bleibt unberührt\./g, ""],
  [/ Beigefügt ist die Anlage \(Widerrufsbelehrung und Muster-Widerrufsformular\)\./g, ""],
  [/ — auf Ihren ausdrücklichen Wunsch vor Ablauf der Widerrufsfrist/g, ""],
  [/ mit Widerrufsbelehrung und Muster-Widerrufsformular als Anlage/g, ""],
  [/, der Widerrufsbelehrung und dem Muster-Widerrufsformular/g, ""],
  [/ — mit Widerrufsbelehrung, Muster-Widerrufsformular und Ihrer Rechnung\./g, " — mit Ihrer Rechnung."],
  [/Ich habe den Vertrag, die Informationen vor Vertragsschluss und die Widerrufsbelehrung mit dem Muster-Widerrufsformular gelesen\./g, OHNE_WIDERRUF.gelesen],
  [/Bitte bestätigen Sie, dass Sie Vertrag, Informationen und Widerrufsbelehrung gelesen haben\./g, "Bitte bestätigen Sie, dass Sie Vertrag und Informationen gelesen haben."],
  [/Vertrag mit Widerrufsbelehrung \(PDF\)/g, "Vertrag (PDF)"],
  [/Sie können den Vertrag binnen vierzehn Tagen ohne Angabe von Gründen widerrufen; .*? zahlen Sie für die bis dahin erbrachten Leistungen einen angemessenen Betrag\./g, OHNE_WIDERRUF.mailBeginn],
  // Der eine Haken („sofort beginnen“) entfällt; in den Einleitungen bleibt „Name, Ihre Wahl zum Fast-Track und Ihre Unterschrift“.
  [/, ein Haken und Ihre Unterschrift/g, " und Ihre Unterschrift"],
];
export function ohneWiderrufTausch<T>(x: T): T {
  const gehe = (v: unknown): unknown => {
    if (typeof v === "string") return TAUSCH.reduce((s, [a, n]) => s.replace(a, n), v);
    if (Array.isArray(v)) return v.map(gehe);
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, w]) => [k, gehe(w)]));
    return v;
  };
  return gehe(x) as T;
}
