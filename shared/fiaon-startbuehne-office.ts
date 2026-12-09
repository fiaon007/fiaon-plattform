/**
 * DIE STARTBÜHNE DES OFFICE (E-567, 09.12.2026) — der Ladebildschirm für /agent und /akte.
 *
 * Justin, 09.12.2026: „es soll nichts mehr Blaues geben – nur noch hochwertigstes Design“.
 * VORHER bekam das Office beim Neuladen das Privat-Motiv „Riffelglas“ (dunkles Navy mit Blau, mindestens 1,25 s), danach
 * die helle Ladefläche der Hülle, danach den hellen Rahmen — dunkel → hell → hell.
 * NACHHER: ein eigenes, ruhiges Motiv in den Farben des neuen Office — Weiß und helles Grau, die Wortmarke dünn und
 * gesperrt, darunter eine feine Graphit-Linie, die läuft. Kein Blau. Kurze Standzeit (Mitarbeiter wollen arbeiten).
 * Dasselbe Bild zeigt die Hülle, solange sie die Anmeldung prüft (shared.tsx, Ladeflaeche) — ein durchgehender Übergang.
 * Von Hand geschrieben (nicht aus der Werkbank erzeugt); alle Regeln unter der Wurzelklasse .fo-lader.
 */
import type { BuehnenMotiv } from "./fiaon-startbuehne-motive";

export const MOTIV_OFFICE: BuehnenMotiv = {
  quelle: "E-567 Office (von Hand)",
  klasse: "fo-lader",
  aria: "FIAON Office wird geladen",
  mindestensMs: 500,
  stil: [
    ".fo-lader{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;",
    "background:radial-gradient(1200px 640px at 50% -10%,#ffffff 0%,#f5f5f7 58%,#ececf0 100%);color:#1d1d1f;",
    "font-family:Inter,-apple-system,BlinkMacSystemFont,'SF Pro Text','Helvetica Neue',Arial,sans-serif;animation:fo-ein .45s cubic-bezier(.2,.8,.2,1) both}",
    ".fo-lader .fo-marke{display:flex;align-items:center;gap:12px}",
    ".fo-lader .fo-marke b{font-weight:300;font-size:26px;letter-spacing:.32em;margin-right:-.32em}",
    ".fo-lader .fo-marke span{font-weight:500;font-size:11px;letter-spacing:.24em;padding:5px 10px 5px 12px;border:1px solid rgba(0,0,0,.14);border-radius:999px;color:#3a3a3c}",
    ".fo-lader .fo-linie{width:148px;height:2px;border-radius:2px;background:rgba(0,0,0,.08);overflow:hidden}",
    ".fo-lader .fo-linie i{display:block;width:40%;height:100%;border-radius:2px;background:#1d1d1f;animation:fo-lauf 1.15s cubic-bezier(.65,0,.35,1) infinite}",
    ".fo-lader.weg{animation:fo-weg .42s ease forwards}",
    "@keyframes fo-ein{from{opacity:0}to{opacity:1}}",
    "@keyframes fo-lauf{0%{transform:translateX(-110%)}100%{transform:translateX(260%)}}",
    "@keyframes fo-weg{to{opacity:0;visibility:hidden}}",
    "@media (prefers-reduced-motion:reduce){.fo-lader,.fo-lader .fo-linie i,.fo-lader.weg{animation:none}.fo-lader .fo-linie i{width:100%;opacity:.5}.fo-lader.weg{opacity:0;visibility:hidden}}",
  ].join(""),
  innen: '<div class="fo-marke" aria-hidden="true"><b>FIAON</b><span>OFFICE</span></div><div class="fo-linie" aria-hidden="true"><i></i></div>',
};
