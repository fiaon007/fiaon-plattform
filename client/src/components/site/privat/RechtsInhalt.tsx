// ═══════════════════════════════════════════════════════════════════════════
// DAS INHALTSVERZEICHNIS DER RECHTSSEITEN (E-699, 01.01.2027)
//
// AGB, Datenschutz, Widerruf, Cookies und Impressum sind lange Texte. Am Rechner steht links, was auf der Seite kommt, und zeigt beim Lesen,
// wo man ist; am Telefon klappt dieselbe Liste auf. Sie entsteht aus den Überschriften der Seite (h2), am Wortlaut hängt nichts.
// Hier wird auch das Rollen umgestellt (Dokument statt #root, rollen.ts) und ein Anker in der Adresse angesprungen.
// Stil: styles/privat-recht.css
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from "react";
import { useDokument } from "@/components/site/privat/rollen";
import "@/styles/global-tokens.css";
import "@/styles/global-ueberfahrt-schrift.css";
import "@/styles/privat-recht.css";

interface Punkt { id: string; text: string }

export default function RechtsInhalt() {
  useDokument(true);
  const liste = useRef<HTMLElement>(null);
  const [punkte, setPunkte] = useState<Punkt[]>([]);
  const [hier, setHier] = useState("");
  const [auf, setAuf] = useState(false);

  useEffect(() => {
    const text = liste.current?.parentElement?.querySelector(".rt-text");
    if (!text) return;
    const koepfe = Array.from(text.querySelectorAll<HTMLElement>("h2"));
    const neu = koepfe.map((h, i) => {
      // Trägt der Abschnitt schon eine Kennung (datenschutz#meta), gilt die. Sonst bekommt die Überschrift eine.
      const teil = h.closest<HTMLElement>(".rt-teil");
      if (!teil?.id && !h.id) h.id = `teil-${i + 1}`;
      return { id: teil?.id || h.id, text: h.textContent?.trim() ?? "" };
    });
    setPunkte(neu);
    setHier(neu[0]?.id ?? "");
    const ziel = window.location.hash.slice(1);
    if (ziel.startsWith("teil-")) document.getElementById(ziel)?.scrollIntoView();
    const sichtbar = new Set<number>();
    const wache = new IntersectionObserver((es) => {
      for (const e of es) { const i = koepfe.indexOf(e.target as HTMLElement); if (e.isIntersecting) sichtbar.add(i); else sichtbar.delete(i); }
      // Oberste Überschrift im Lesefeld; steht keine darin, gilt die letzte, die oben hinausgelaufen ist.
      let i = sichtbar.size ? Math.min(...Array.from(sichtbar)) : -1;
      if (i < 0) i = koepfe.reduce((a, h, n) => (h.getBoundingClientRect().top < 140 ? n : a), 0);
      if (neu[i]) setHier(neu[i].id);
    }, { rootMargin: "-88px 0px -62% 0px" });
    koepfe.forEach((h) => wache.observe(h));
    return () => wache.disconnect();
  }, []);

  const en = typeof document !== "undefined" && document.documentElement.lang === "en";
  return (
    <nav ref={liste} className={`rt-inhalt${auf ? " auf" : ""}`} aria-label={en ? "On this page" : "Auf dieser Seite"}>
      {punkte.length > 2 && <>
        <button type="button" aria-expanded={auf} onClick={() => setAuf(!auf)}>{en ? "On this page" : "Auf dieser Seite"}<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></button>
        <ol>
          {punkte.map((p) => <li key={p.id}><a href={`#${p.id}`} aria-current={hier === p.id ? "location" : undefined} onClick={() => setAuf(false)}>{p.text}</a></li>)}
        </ol>
      </>}
    </nav>
  );
}
