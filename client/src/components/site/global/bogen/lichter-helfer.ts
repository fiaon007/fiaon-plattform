// ═══════════════════════════════════════════════════════════════════════════
// DER HELFER NEBEN DER SEITE (E-698, Startseite Teil 2, 01.01.2027)
//
// Wo auf der Erde nachts Licht ist, rechnet der Browser rund 60 ms am Stück, auf einem langsamen Telefon 300. Auf der Seite selbst stand so lange das
// Scrollen. Darum rechnet das ein Web Worker (ein eigener Faden neben der Seite) und schickt nur das Ergebnis herüber.
// Die Rechnung malt sich eine Maske auf eine Leinwand: Hier gibt es kein `document`, dafür OffscreenCanvas.
// ═══════════════════════════════════════════════════════════════════════════
import type { KartenDaten } from "@/components/site/global/karte/daten";
import { lichterPacken } from "./lichter-packen";

const helfer = self as unknown as Worker & { document?: unknown };
helfer.document ??= { createElement: () => new OffscreenCanvas(1, 1) };
helfer.onmessage = (e: MessageEvent<KartenDaten["land"]>) => { const f = lichterPacken(e.data); helfer.postMessage(f, [f.buffer]); };
