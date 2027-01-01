// Überschriften: Wörter mit Bindestrich („US-LLC“, „US-Gesellschaft“, „foreign-owned“) bleiben ab Tablet-Breite
// zusammen. Der harte Bindestrich ist sonst eine Umbruchstelle, und die Zeile endete auf „US-“ (Gegenprüfung 28.10.,
// /business/wissen/amazon-stripe-paypal-llc bei 1024 und 1280 px). Der Text bleibt Zeichen für Zeichen derselbe
// (Suchmaschinen, Kopieren); nur eine Spanne mit white-space: nowrap (global-apple.css, .fd-wort) liegt darum.
// Am Telefon bleibt der Umbruch erlaubt — ein langes Wort darf dort nie aus dem Bild laufen. Nur Wörter bis 20 Zeichen:
// Lange Zusammensetzungen („Umsatzsteuer-Identifikationsnummer“) dürfen am Bindestrich weiter brechen (Nachprüfung 28.10.).
// E-699: „kurz“ sind Wörter bis 16 Zeichen („US-LLC“, „US-Gesellschaft“) — sie passen auch am Telefon immer in eine Zeile.
import type { ReactNode } from "react";

export function ohneBindestrichBruch(text: string): ReactNode {
  if (!text.includes("-")) return text;
  return text.split(/(\S+-\S+)/).map((teil, i) => (i % 2 === 1 && teil.length <= 20 ? <span key={i} className={teil.length <= 16 ? "fd-wort kurz" : "fd-wort"}>{teil}</span> : teil));
}
