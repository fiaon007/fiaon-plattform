// ═══════════════════════════════════════════════════════════════════════════
// DAS ANGEBOT ÜBER JUSTINS EIGENES WHATSAPP (E-615, 21.12.2026)
//
// Justin: „ich will auch ein Knopf haben wo ich ihm das Angebot über MEIN WhatsApp senden kann – alles super
//          menschlich geschrieben (Fließtext mit Abständen, keine Emojis oder Punkte untereinander)“.
//
// Der Knopf steht im Chefbüro an der Karte des Mandanten. Er zeigt den fertigen Text zum Lesen und Ändern und öffnet
// dann WhatsApp auf Justins Gerät (Klick-zum-Chat, wa.me). Die Plattform sendet nichts: Auf „Senden“ tippt er selbst.
// Rein — keine Datenbank, kein Netz. Prüfstand: scripts/pruef-angebot-whatsapp.ts.
// ═══════════════════════════════════════════════════════════════════════════
import type { NachfassArt } from "./fiaon-chef-global-lage";

const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

/** „8. Januar“ — in einer WhatsApp schreibt niemand das Jahr dazu. Leer, wenn der Tag nicht lesbar ist. */
export function whatsappTag(tag: string | null | undefined): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(tag ?? ""));
  const monat = m ? MONATE[Number(m[2]) - 1] : undefined;
  return m && monat ? `${Number(m[3])}. ${monat}` : "";
}

/** Gruß nach der Berliner Uhr: bis 11 Uhr Morgen, ab 18 Uhr Abend. Ohne Anrede oder Nachnamen bleibt der Name weg. */
export function whatsappGruss(k: { anrede?: unknown; nachname?: unknown } | null | undefined, stunde: number): string {
  const zeit = stunde >= 4 && stunde < 11 ? "Guten Morgen" : stunde >= 18 || stunde < 4 ? "Guten Abend" : "Guten Tag";
  const a = String(k?.anrede ?? "").trim(); const n = String(k?.nachname ?? "").trim();
  return (a === "Herr" || a === "Frau") && n ? `${zeit} ${a} ${n}` : zeit;
}

export interface AngebotWhatsapp {
  art: NachfassArt;
  kunde: { anrede?: unknown; nachname?: unknown } | null;
  /** Berliner Stunde (0–23). */
  stunde: number;
  link: string | null;
  gueltigBis: string | null;
  /** true = auf der Seite heißt der Knopf „Prüfung starten“, und erst unsere Annahme schließt den Vertrag (E-540/E-584). */
  pruefung: boolean;
  /** Hat Justin heute oder gestern mit ihm telefoniert? Dann dankt der erste Satz dafür. */
  gespraech: "heute" | "gestern" | null;
}

/** Der fertige Text: ganze Sätze, Absätze mit Leerzeile, keine Aufzählung, keine Emojis. */
export function angebotWhatsappText(e: AngebotWhatsapp): string {
  const bis = whatsappTag(e.gueltigBis);
  // Direkt nach dem Gespräch kommt das Angebot, keine Nachfrage — auch wenn er die Seite aus der Mail schon kennt.
  const art = e.art === "still" && e.gespraech === "heute" ? "ungelesen" : e.art;
  const dank = e.gespraech ? `vielen Dank noch einmal für das Gespräch ${e.gespraech === "heute" ? "heute" : "gestern"}. ` : "";
  const gross = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const absaetze = [`${whatsappGruss(e.kunde, e.stunde)}, hier ist Justin Schwarzott von FIAON Global.`];
  const los = e.pruefung
    ? "Wenn es für Sie passt, tragen Sie dort Ihre Angaben ein und starten die Prüfung. Das kostet Sie nichts, und ein Vertrag kommt erst zustande, wenn wir Ihren Auftrag annehmen."
    : "Wenn es für Sie passt, können Sie direkt auf der Seite starten.";
  if (art === "abgelaufen" || !e.link) {
    absaetze.push(gross(`${dank}${bis && art === "abgelaufen" ? `Ihre persönliche Seite ist am ${bis} ausgelaufen.` : "Ihre persönliche Seite ist ausgelaufen."} Wenn Ihr Vorhaben weiter aktuell ist, stelle ich sie Ihnen gern noch einmal bereit.`));
    absaetze.push("Schreiben Sie mir dafür einfach kurz hier.");
  } else if (art === "laeuft_ab") {
    absaetze.push(gross(`${dank}${bis ? `Ihre persönliche Seite gilt noch bis zum ${bis}` : "Ihre persönliche Seite gilt nur noch kurze Zeit"}, und ich wollte Ihnen rechtzeitig Bescheid geben. Hier ist der Link, damit Sie nicht suchen müssen:`));
    absaetze.push(e.link, los, "Brauchen Sie noch etwas Zeit, schreiben Sie mir kurz, dann verlängere ich gern für Sie.");
  } else if (art === "still") {
    absaetze.push(gross(`${dank}Ich wollte mich kurz melden und fragen, ob zu Ihrem Angebot noch etwas offen ist. Manches klärt sich am schnellsten direkt hier.`));
    absaetze.push("Damit Sie nicht suchen müssen, ist hier noch einmal der Link zu Ihrer Seite:", e.link);
    absaetze.push(`${bis ? `Sie gilt bis zum ${bis}. ` : ""}Schreiben Sie mir einfach, wie es für Sie aussieht, auch wenn Sie noch etwas Zeit brauchen.`);
  } else {
    absaetze.push(gross(`${dank}Ihre persönliche Seite ist fertig. Damit Sie sie auch am Handy gleich zur Hand haben, schicke ich Ihnen den Link hier:`));
    absaetze.push(e.link, `Dort können Sie alles in Ruhe nachlesen, vom Rahmen bis zum ganzen Vertrag. ${los}`);
    absaetze.push(`${bis ? `Lassen Sie sich ruhig Zeit, die Seite gilt bis zum ${bis}. ` : ""}Und wenn eine Frage auftaucht, schreiben Sie mir einfach hier.`);
  }
  absaetze.push("Herzliche Grüße\nJustin Schwarzott");
  return absaetze.join("\n\n");
}

/** Der Klick-zum-Chat-Link. Ohne brauchbare Nummer fragt WhatsApp selbst, an wen die Nachricht gehen soll. */
export function whatsappZiel(e164: string | null | undefined, text: string): string {
  const nr = /^\+[1-9]\d{6,14}$/.test(String(e164 ?? "")) ? String(e164).slice(1) : "";
  return `https://wa.me/${nr}?text=${encodeURIComponent(text)}`;
}
