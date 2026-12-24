// Vorschau des Klienten-Portals (E-645): die echte Komponente mit einer Beispiel-Akte aus der lokalen Prüf-Datenbank (muster.json).
// ?en zeigt die englische Fassung, ?wer=justin|florentine|daniel|keiner wechselt den Ansprechpartner. Nichts wird gesendet.
import { createRoot } from "react-dom/client";
import GlobalPortal from "@/pages/global-portal";
import { GLOBAL_AUFTRAG_WOERTER } from "@/i18n/global-auftrag";
import { portraitUrl } from "@shared/fiaon-portraits";
import "@/index.css";
import "@/styles/global-start.css";
import "@/styles/global-auftrag.css";
import "@/styles/global-apple.css";
import muster from "./muster.json";

const q = new URLSearchParams(location.search); const s = q.has("en") ? "en" : "de"; const wer = q.get("wer") ?? "florentine";
const MENSCHEN: Record<string, object | null> = {
  florentine: { name: "Florentine Lombardi", vorname: "Florentine", email: "florentine@fiaon.com", telefon: "+49 89 41434379", bild: portraitUrl("florentine") },
  justin: { name: "Justin Schwarzott", vorname: "Justin", email: "js@fiaon.com", telefon: "+49 89 41434379", bild: portraitUrl("justin"), bildKi: true },
  daniel: { name: "Daniel Stripling", vorname: "Daniel", email: "daniel@fiaon.com", telefon: "+49 89 41434379", bild: portraitUrl("daniel") },
  keiner: null,
};
const a = { ...(muster as any).auftrag, sprache: s, ansprechpartner: MENSCHEN[wer] ?? null };
// Die Vorschau lädt nichts nach und sendet nichts.
const echt = window.fetch.bind(window);
window.fetch = ((u: RequestInfo | URL, o?: RequestInit) => (String(u).includes("/api/") ? Promise.resolve(new Response(JSON.stringify({ ok: false, error: "Vorschau" }), { status: 503, headers: { "content-type": "application/json" } })) : echt(u, o))) as typeof fetch;
createRoot(document.getElementById("root")!).render(<GlobalPortal a={a} gref={(muster as any).ref} token={(muster as any).token} s={s} t={(GLOBAL_AUFTRAG_WOERTER as any)[s]} laden={() => {}} />);
