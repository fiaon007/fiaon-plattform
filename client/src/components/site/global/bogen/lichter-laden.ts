// Holt die Lichter der Nacht vom Helfer neben der Seite. Einmal gerechnet, danach gemerkt. Kann der Browser keinen Helfer starten, rechnet die Seite selbst.
import type { KartenDaten } from "@/components/site/global/karte/daten";

let gemerkt: Promise<Float32Array> | null = null;

const vomHelfer = (land: KartenDaten["land"]) => new Promise<Float32Array>((gut, schlecht) => {
  if (typeof OffscreenCanvas === "undefined") { schlecht(); return; }
  const h = new Worker(new URL("./lichter-helfer.ts", import.meta.url), { type: "module" }), id = window.setTimeout(schlecht, 5000);
  const zu = () => { window.clearTimeout(id); h.terminate(); };
  h.onmessage = (e: MessageEvent<Float32Array>) => { zu(); gut(e.data); };
  h.onerror = () => { zu(); schlecht(); };
  h.postMessage(land);
});

export function ladeLichter({ land }: KartenDaten): Promise<Float32Array> {
  gemerkt ??= vomHelfer(land).catch(() => import("./lichter-packen").then((m) => m.lichterPacken(land)));
  gemerkt.catch(() => { gemerkt = null; });
  return gemerkt;
}
