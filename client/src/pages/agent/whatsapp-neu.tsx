// ═══════════════════════════════════════════════════════════════════════════
// /agent/whatsapp IM NEUEN OFFICE (E-567, 09.12.2026) — Arbeitsplatz wie WhatsApp, im neuen Stil
//
// Justin, 09.12.2026: „es soll nichts mehr Blaues geben – nur noch hochwertigstes Design … JEDE Seite … jeder Knopf,
// jedes Eingabefeld … muss 100 % funktionieren … achte auch auf Scrollfehler … ALLES muss erklärbar sein“.
//
// WARUM EINE EIGENE DATEI: components/whatsapp/WhatsAppRaum.tsx läuft auch im Chefbüro (/chef/s/whatsapp) und in der
// alten Office-Ansicht — dort bleibt er unverändert. Diese Datei trägt DIESELBE Logik (jeder Aufruf, jede Prüfung, der
// 8-Sekunden-Takt, die Bremse, ?nummer=, Entwurf je Nummer, die Sperre gegen Doppelversand, die Handy-Vollfläche) und nutzt
// dieselben Teile (ChatKopf, Verlauf, Eingabe mit Vorlagen-Blatt, Medien, Avatar). WER LOGIK IN WhatsAppRaum.tsx ÄNDERT,
// ÄNDERT SIE HIER MIT. Server-Wege (alle unter /api/fiaon/agent/whatsapp):
//   GET  /gespraeche?suche=&filter=&limit=     Liste (8-s-Takt)        GET  /gespraech/:nummer        ein Gespräch
//   GET  /bremse                               Pause / Meta ROT (60 s) POST /senden {nummer,text|vorlage,werte}
//   POST /gespraech/:nummer/ergebnis {ergebnis}                        POST /gespraech/:nummer/uebernehmen
//   POST /notiz {nummer,notiz}                 POST /mara {nummer,an}  (+ Neues Gespräch: /vorlagen, /suche, /starten)
//
// NEU (nur Aussehen, Ordnung und Rückmeldung):
// · B = Arbeitsplatz: Liste links · Chat · Kontaktinfo rechts; C = dünner Titel. Die Seite rollt nicht — nur Liste,
//   Verlauf und Kontaktinfo rollen (der Raum füllt die Resthöhe des Fensters, auch mit Terminleiste und Hinweisen).
// · Jede Rückmeldung steht im Bild (useMeldung) UND an der Stelle des Klicks; Fehler beim Laden mit „Nochmal“.
// · Mara-Schalter, Notiz und Übernehmen zeigen, dass sie arbeiten, und nehmen keinen zweiten Klick an.
// · Eine ungesicherte Notiz geht beim Gesprächswechsel nicht mehr still verloren (Rückfrage).
// · Handy: Liste → Chat als Vollfläche (folgt der Tastatur) → Kontaktinfo als Blatt; Meldungen stehen darüber.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useSearch } from "wouter";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import { RUNDGANG_WHATSAPP_NEU } from "./whatsapp-neu-rundgang";
import { akteLink } from "@/lib/akte-link";
import {
  ANSICHT_SCHLUESSEL, LIEST_MIT_MS, LISTE_GRENZE, STANDARD_FILTER, ansichtLesen, liestMit, listenEnde, nummerAusAdresse, raumAufteilung,
  type ListenFilter, type RaumAnsicht,
} from "@shared/fiaon-wa-raum";
import { ChatKopf } from "@/components/whatsapp/ChatKopf";
import { Verlauf } from "@/components/whatsapp/Verlauf";
import { Eingabe, TEXT_GRENZE } from "@/components/whatsapp/Eingabe";
import { ZAuge, ZFunke, ZNeu, ZPerson, ZSchloss, ZWarnung } from "@/components/whatsapp/Symbole";
import { eintraegeBauen, nummerLesbar, restZeit, type ChatDaten, type Gespraech, type Nachricht, type Vorlage } from "@/components/whatsapp/wr-format";
import { Dialog, Seitenkopf, istHandy, ohneBewegung, useMeldung } from "./office-neu/bausteine";
import { FILTER_TEXT, WhatsAppListe } from "./whatsapp-neu-liste";
import { WhatsAppKontakt, type KleineMeldung } from "./whatsapp-neu-kontakt";
import { WhatsAppNeuesGespraech } from "./whatsapp-neu-start";
import { AnsichtMenue, Legende, fokusZurueck } from "./whatsapp-neu-teile";
import "@/styles/office-rundgang.css";
import "@/styles/whatsapp-raum.css";
import "@/styles/office-raum-whatsapp.css";

const API = "/api/fiaon/agent/whatsapp";
/** Im Office ruft „Anrufen“ das Softphone (im Chefbüro, im alten Raum, wäre es der tel:-Link). */
const MIT_SOFTPHONE = true;
const ENTWURF_SCHLUESSEL = "fiaon_wa_entwuerfe";
const SCHRITTE_SCHLUESSEL = "fiaon_wa_alle_schritte";
function lesen<T>(k: string, sonst: T): T {
  try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : sonst; } catch { return sonst; }
}
function schreiben(k: string, v: unknown) {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* privates Fenster — dann eben nur im Speicher */ }
}
/**
 * E-567: Bis wann darf man frei schreiben? Die Zeit kommt aus der Liste. Steht das Gespräch dort nicht (Direktsprung,
 * anderer Filter), rechnen wir sie aus dem geladenen Verlauf — genau wie der Server: letzte Kundennachricht + 24 Stunden.
 */
function fensterBisAusVerlauf(verlauf: Nachricht[]): string | null {
  let letzte = 0;
  for (const n of verlauf) {
    if (n.richtung !== "rein" || !n.empfangen_am) continue;
    const t = new Date(n.empfangen_am).getTime();
    if (Number.isFinite(t) && t > letzte) letzte = t;
  }
  return letzte ? new Date(letzte + 24 * 3600_000).toISOString() : null;
}

export function WhatsAppNeu() {
  const melden = useMeldung();

  const [liste, setListe] = useState<Gespraech[] | null>(null);
  const [kopf, setKopf] = useState<{ nummer: string | null; bereit: boolean; ich: number | null; alles: boolean } | null>(null);
  const [suche, setSuche] = useState("");
  // E-IT-H: Die Liste fragt erst 300 ms nach dem letzten Tastendruck.
  const [sucheFest, setSucheFest] = useState("");
  // Justin, 08.10.2026: Standard „Mit Antwort" (hier: „Hat geschrieben"), „Alle" ist ein Klick.
  const [filter, setFilter] = useState<ListenFilter>(STANDARD_FILTER);
  const [grenze, setGrenze] = useState<number>(LISTE_GRENZE.start);
  const [mehr, setMehr] = useState(false);
  // Direktsprung: ?nummer=… wählt das Gespräch schon beim ersten Bild …
  const [gewaehlt, setGewaehlt] = useState<string | null>(() => (typeof window === "undefined" ? null : nummerAusAdresse(window.location.search)));
  // … und danach jede neue Adresse (wouter meldet pushState, replaceState und Zurück/Vor).
  const adresse = useSearch();
  const [chat, setChat] = useState<(ChatDaten & { nummer: string }) | null>(null);
  const [fallOffen, setFallOffen] = useState(false);
  const [fallGeht, setFallGeht] = useState(false);
  const [notizEntwurf, setNotizEntwurf] = useState("");
  const [ergebnisOffen, setErgebnisOffen] = useState(false);
  // E-248 (E4): Der Entwurf gehört der NUMMER — nie wandert Text zum nächsten Kunden.
  const [entwuerfe, setEntwuerfe] = useState<Record<string, string>>(() => lesen(ENTWURF_SCHLUESSEL, {}));
  const [sendet, setSendet] = useState(false);
  const sperre = useRef(false);
  const [sendeFehler, setSendeFehler] = useState<{ nummer: string; text: string } | null>(null);
  const [blattOffen, setBlattOffen] = useState(false);
  const [neuOffen, setNeuOffen] = useState(false);
  const [alleSchritte, setAlleSchritte] = useState<boolean>(() => lesen(SCHRITTE_SCHLUESSEL, false));
  const [zumEnde, setZumEnde] = useState(0);
  const [fokus, setFokus] = useState(0);
  const [breite, setBreite] = useState(1280);
  const [ansicht, setAnsicht] = useState<RaumAnsicht>(() => ansichtLesen(lesen(ANSICHT_SCHLUESSEL, {})));
  const rundgangStart = useRef<(() => void) | null>(null);
  // E-261: Steht die WhatsApp-Bremse (Pause oder Meta ROT)? Nur Anzeige — aktivieren kann nur der Inhaber im Chefbüro.
  const [bremse, setBremse] = useState<{ pause: boolean; art?: string | null; allesGestoppt: boolean; werbungGestoppt: boolean; qualitaet: string | null; satz: string | null } | null>(null);
  const [ungelesenBeimOeffnen, setUngelesenBeimOeffnen] = useState<{ nummer: string; anzahl: number } | null>(null);
  const [fremdSicht, setFremdSicht] = useState<{ nummer: string; name: string; am: number } | null>(null);
  const wrRef = useRef<HTMLDivElement>(null);
  const gewaehltRef = useRef<string | null>(null);
  gewaehltRef.current = gewaehlt;
  // Nur die JÜNGSTE Listenanfrage zählt.
  const listenAnfrage = useRef(0);

  // ── E-567: Zustände der Rückmeldung (nur Anzeige) ─────────────────────────
  const [listeFehler, setListeFehler] = useState<string | null>(null);
  const [listeNochmal, setListeNochmal] = useState(false);
  const [mehrLaedt, setMehrLaedt] = useState(false);
  /** Läuft gerade „Ältere Gespräche laden“? Scheitert es, steht der Fehler unten am Knopf — nicht oben, wo ihn keiner sieht. */
  const mehrAktiv = useRef(false);
  const [mehrFehler, setMehrFehler] = useState<string | null>(null);
  /** Zu welcher Suche und welchem Filter die Zeilen gehören, die gerade dastehen (nur für eine ehrliche Hinweiszeile). */
  const [listeVon, setListeVon] = useState<{ filter: ListenFilter; suche: string } | null>(null);
  const [chatFehler, setChatFehler] = useState<{ nummer: string; text: string } | null>(null);
  /** Leise Abrufe (8-s-Takt), die scheitern, melden sich EINMAL je Störung — nicht alle acht Sekunden. */
  const chatHakt = useRef(false);
  /** Für welche Nummer der erste Abruf geklappt hat (sonst übernimmt der nächste gelungene Abruf Notiz und Fokus). */
  const ersterErfolg = useRef<string | null>(null);
  const [maraLaeuft, setMaraLaeuft] = useState(false);
  const [maraFehler, setMaraFehler] = useState<{ nummer: string; text: string } | null>(null);
  const [notizLaeuft, setNotizLaeuft] = useState(false);
  const [notizMeldung, setNotizMeldung] = useState<{ nummer: string; m: KleineMeldung } | null>(null);
  const [ergebnisMeldung, setErgebnisMeldung] = useState<{ nummer: string; m: KleineMeldung } | null>(null);
  const [uebernehmenLaeuft, setUebernehmenLaeuft] = useState(false);
  const [uebernehmenFehler, setUebernehmenFehler] = useState<{ nummer: string; text: string } | null>(null);
  const uebernehmenRef = useRef<HTMLButtonElement>(null);
  /** Gesprächswechsel mit ungesicherter Notiz: wohin es gehen soll (null = zurück zur Liste). */
  const [wechsel, setWechsel] = useState<{ nach: string | null } | null>(null);
  const [wechselLaeuft, setWechselLaeuft] = useState(false);

  // ── Laden ─────────────────────────────────────────────────────────────────
  const listeLaden = useCallback(async () => {
    const nr = ++listenAnfrage.current;
    try {
      const r = await fetch(`${API}/gespraeche?suche=${encodeURIComponent(sucheFest)}&filter=${filter}&limit=${grenze}`, { credentials: "include" });
      const j = await r.json();
      if (nr !== listenAnfrage.current) return;
      if (j?.ok) { setListe(j.gespraeche); setMehr(!!j.mehr); setKopf({ nummer: j.nummer, bereit: j.bereit, ich: j.ich, alles: j.alles }); setListeFehler(null); setMehrFehler(null); setListeVon({ filter, suche: sucheFest }); }
      else { const t = j?.error || "Die Gespräche ließen sich nicht laden."; setListeFehler(t); if (mehrAktiv.current) setMehrFehler(t); }
    } catch {
      // Der nächste Takt holt es — jetzt aber sichtbar statt still.
      if (nr === listenAnfrage.current) { setListeFehler("Keine Verbindung zum Server."); if (mehrAktiv.current) setMehrFehler("Keine Verbindung zum Server."); }
    } finally {
      if (nr === listenAnfrage.current) { mehrAktiv.current = false; setMehrLaedt(false); setListeNochmal(false); }
    }
  }, [sucheFest, filter, grenze]);

  const chatLaden = useCallback(async (nummer: string, leise = false) => {
    if (!leise) { setChat(null); setChatFehler(null); }
    try {
      const r = await fetch(`${API}/gespraech/${encodeURIComponent(nummer)}`, { credentials: "include" });
      const j = await r.json();
      // Wurde inzwischen ein anderes Gespräch gewählt, gehört diese Antwort nicht mehr hierher.
      if (gewaehltRef.current !== nummer) return;
      if (j?.ok) {
        setChat({
          nummer,
          verlauf: j.verlauf, lage: j.lage, links: j.links ?? null, fensterOffen: j.fensterOffen, maraAn: j.maraAn, maraAusGrund: j.maraAusGrund ?? null,
          notiz: j.notiz, bearbeiter: j.bearbeiter ?? null, ich: j.ich ?? null,
          bearbeiterSeit: j.bearbeiterSeit ?? null, bearbeiterName: j.bearbeiterName ?? null,
          vorlagen: j.vorlagen ?? [], ergebnisse: j.ergebnisse ?? [],
          ereignisse: Array.isArray(j.ereignisse) ? j.ereignisse : [],
        });
        chatHakt.current = false; setChatFehler(null);
        if (liestMit({ id: j.bearbeiter ?? null, seit: j.bearbeiterSeit ?? null }, j.ich ?? null)) {
          setFremdSicht({ nummer, name: String(j.bearbeiterName ?? "").trim().split(/\s+/)[0] || "Jemand", am: Date.now() });
        }
        if (!leise || ersterErfolg.current !== nummer) {
          // Der Fokus springt NUR nach eigenem Öffnen ins Nachrichtenfeld. Holt der 8-Sekunden-Takt das Gespräch nach, tippt der
          // Mitarbeiter vielleicht gerade in der Suche — sein nächstes Enter darf nie eine Nachricht an den Kunden senden.
          setNotizEntwurf(j.notiz ?? ""); if (!leise) setFokus((f) => f + 1);
          // „2 ungelesene Nachrichten": was VOR diesem Öffnen ungelesen war.
          if (typeof j.ungelesenVorher === "number") setUngelesenBeimOeffnen({ nummer, anzahl: j.ungelesenVorher });
        }
        ersterErfolg.current = nummer;
      } else {
        const text = j?.error || "Das Gespräch ließ sich nicht laden.";
        if (!leise) {
          // E-IT-H: Gehört das Gespräch einem anderen oder gibt es noch keins (Direktsprung aus Akte oder Aufgabe),
          // steht nicht ewig „Lädt …" — der Raum geht zurück zur Liste.
          // Der Satz des Servers nennt bei 404 noch „das Plus neben der Suche“ (alter Raum) — hier heißt der Knopf anders.
          if (r.status === 403 || r.status === 404) {
            melden(r.status === 404 ? "Mit dieser Nummer gibt es noch kein WhatsApp-Gespräch. Ein neues beginnst du oben mit „Neues Gespräch“." : text, "fehler");
            setGewaehlt((g) => (g === nummer ? null : g));
          }
          else setChatFehler({ nummer, text });
        } else if (!chatHakt.current) { chatHakt.current = true; melden(text, "fehler"); }
      }
    } catch {
      const text = "Keine Verbindung zum Server.";
      if (!leise) { melden(text, "fehler"); if (gewaehltRef.current === nummer) setChatFehler({ nummer, text }); }
      else if (!chatHakt.current) { chatHakt.current = true; melden(text, "fehler"); }
    }
  }, [melden]);

  useEffect(() => { void listeLaden(); }, [listeLaden]);
  // Neue Suche oder neuer Filter: wieder mit der ersten Seite beginnen (im selben Takt — eine Anfrage, nicht zwei).
  useEffect(() => {
    const id = window.setTimeout(() => {
      setSucheFest(suche.trim()); setGrenze(LISTE_GRENZE.start);
    }, 300);
    return () => window.clearTimeout(id);
  }, [suche]);
  const filterWaehlen = (f: ListenFilter) => { setFilter(f); setGrenze(LISTE_GRENZE.start); setMehrFehler(null); };
  useEffect(() => { schreiben(ANSICHT_SCHLUESSEL, ansicht); }, [ansicht]);
  useEffect(() => {
    const laden = async () => {
      try {
        const r = await fetch(`${API}/bremse`, { credentials: "include" });
        const j = await r.json().catch(() => null);
        if (j?.ok) setBremse(j.bremse ?? null);
      } catch { /* stiller Fehlschlag, der nächste Takt holt es */ }
    };
    void laden();
    const id = window.setInterval(() => { if (!document.hidden) void laden(); }, 60_000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.hidden) return;
      void listeLaden(); if (gewaehltRef.current) void chatLaden(gewaehltRef.current, true);
    }, 8000);
    return () => window.clearInterval(id);
  }, [listeLaden, chatLaden]);
  useEffect(() => {
    setBlattOffen(false); setErgebnisOffen(false);
    setUngelesenBeimOeffnen(null);
    // E-567: Rückmeldungen gehören zum Gespräch — beim Wechsel ist alles frisch.
    ersterErfolg.current = null; chatHakt.current = false;
    setMaraFehler(null); setNotizMeldung(null); setErgebnisMeldung(null); setUebernehmenFehler(null);
    if (gewaehlt) void chatLaden(gewaehlt); else setChat(null);
  }, [gewaehlt, chatLaden]);

  useEffect(() => { const id = window.setTimeout(() => schreiben(ENTWURF_SCHLUESSEL, entwuerfe), 300); return () => window.clearTimeout(id); }, [entwuerfe]);
  // E-567: Schließt sich das Vorlagen-Blatt (×, Escape, gesendet), lag der Fokus darin — er kehrt zum Knopf links neben dem Feld
  // zurück (bzw. zum Riegel „Vorlage wählen“, wenn das Fenster zu ist), statt im Nichts zu landen.
  const blattVorher = useRef(blattOffen);
  useEffect(() => {
    if (blattVorher.current && !blattOffen) {
      // (Die Handy-Vollfläche liegt im Raum selbst — eine Suche im Raum findet den Knopf in beiden Aufteilungen.)
      window.setTimeout(() => fokusZurueck(wrRef.current?.querySelector<HTMLElement>(".wr-plus, .wr-zu-feld")), 0);
    }
    blattVorher.current = blattOffen;
  }, [blattOffen]);
  // E-567: Lädt das Gespräch (wieder) nicht, steht „Nochmal“ bereit — lag der Fokus im Nichts (der alte Knopf ist weg), geht er dorthin.
  useEffect(() => { if (chatFehler) fokusZurueck(wrRef.current?.querySelector<HTMLElement>(".r-whatsapp-chat-fehler button")); }, [chatFehler]);
  useEffect(() => { schreiben(SCHRITTE_SCHLUESSEL, alleSchritte); }, [alleSchritte]);

  const ungelesenHier = ungelesenBeimOeffnen && ungelesenBeimOeffnen.nummer === chat?.nummer ? ungelesenBeimOeffnen.anzahl : 0;
  const eintraege = useMemo(() => (chat ? eintraegeBauen(chat.verlauf, chat.ereignisse, new Date(), { ungelesen: ungelesenHier }) : []), [chat, ungelesenHier]);
  const aktuell = useMemo(() => liste?.find((g) => g.nummer === gewaehlt) ?? null, [liste, gewaehlt]);
  const chatDa = !!chat && chat.nummer === gewaehlt;
  const name = (chatDa ? chat!.lage?.name : null) || aktuell?.name || (gewaehlt ? nummerLesbar(gewaehlt) : "");

  // ── Maße: Modus und Aufteilung nach dem Platz des Raums (dieselben Schwellen wie im alten Raum) ──
  useLayoutEffect(() => {
    const el = wrRef.current; if (!el) return;
    // Breite 0 heißt „gerade nicht gelegt" — nicht „Handy".
    const setzen = (b: number) => { if (b > 0) setBreite(Math.round(b)); };
    setzen(el.clientWidth);
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((e) => setzen(e[0].contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const { modus, listeSchmal, fallSpalte } = raumAufteilung(breite, ansicht);
  // Wechselt der Modus (Fenster schmaler/breiter), schließt eine offene Schublade.
  useEffect(() => { setFallOffen(false); }, [modus]);

  // Handy: der Chat als Vollfläche. Ist nur der Platz am Rechner knapp (schmales Fenster, Leiste offen), steht der Chat an
  // der Stelle der Liste — die Office-Leiste, der Kopf und das Telefon bleiben da; „Zurück“ zeigt wieder die Liste.
  const handy = istHandy();
  const fallAlsSchublade = !fallSpalte;
  const vollbild = handy && modus === "schmal" && !!gewaehlt;
  const nurChat = !handy && modus === "schmal" && !!gewaehlt;

  // E-567: Die Seite rollt nicht — der Raum nimmt die Resthöhe. Was oben fest Platz braucht (Terminleiste, „Du siehst das
  // Portal als …“), schiebt den body per padding-top nach unten; das ziehen wir ab (CSS-Variable am <html>).
  useLayoutEffect(() => {
    const html = document.documentElement;
    html.classList.add("r-whatsapp-da");
    const setzen = () => {
      const p = parseFloat(getComputedStyle(document.body).paddingTop) || 0;
      if (html.style.getPropertyValue("--r-whatsapp-luft") !== `${p}px`) html.style.setProperty("--r-whatsapp-luft", `${p}px`);
    };
    setzen();
    const mo = new MutationObserver(setzen);
    mo.observe(document.body, { attributes: true, attributeFilter: ["class", "style"], childList: true });
    window.addEventListener("resize", setzen);
    return () => { mo.disconnect(); window.removeEventListener("resize", setzen); html.classList.remove("r-whatsapp-da", "wr-vollbild", "r-whatsapp-vollbild", "r-whatsapp-dialog"); html.style.removeProperty("--r-whatsapp-luft"); };
  }, []);
  // Handy: offener Chat = Vollfläche. „wr-vollbild“ (alte Regel aus whatsapp-raum.css) sperrt das Rollen und blendet
  // Telefon- und Rundgangknopf aus; „r-whatsapp-vollbild“ dazu die Aufgaben-Karte.
  useEffect(() => {
    document.documentElement.classList.toggle("wr-vollbild", vollbild);
    document.documentElement.classList.toggle("r-whatsapp-vollbild", vollbild);
  }, [vollbild]);
  // Öffnet sich der Chat an der Stelle der Liste, liegt die geklickte Zeile dahinter — der Fokus geht auf „Zurück“ (ohne Tastatur).
  const chatVorListe = vollbild || nurChat;
  useEffect(() => {
    if (!chatVorListe) return;
    const id = window.setTimeout(() => {
      const f = document.activeElement;
      if (f && f !== document.body && !f.closest(".r-whatsapp-liste")) return;
      wrRef.current?.querySelector<HTMLElement>(".r-whatsapp-chat .wr-zurueck")?.focus({ preventScroll: true });
    }, 0);
    return () => window.clearTimeout(id);
  }, [chatVorListe]);
  // Offene Fenster am Handy: der Telefonknopf (liegt über allem am body) darf die Knöpfe im Blatt nicht verdecken.
  useEffect(() => { document.documentElement.classList.toggle("r-whatsapp-dialog", neuOffen || !!wechsel); }, [neuOffen, wechsel]);

  // Handy: Die Vollfläche folgt dem sichtbaren Bereich — geht die Tastatur auf, rückt das Feld mit.
  useEffect(() => {
    if (!vollbild) return;
    const vv = window.visualViewport;
    const html = document.documentElement;
    const setzen = () => {
      html.style.setProperty("--wr-vv-h", `${Math.round(vv ? vv.height : window.innerHeight)}px`);
      html.style.setProperty("--wr-vv-top", `${Math.round(vv ? vv.offsetTop : 0)}px`);
    };
    setzen();
    vv?.addEventListener("resize", setzen); vv?.addEventListener("scroll", setzen);
    window.addEventListener("resize", setzen);
    return () => {
      vv?.removeEventListener("resize", setzen); vv?.removeEventListener("scroll", setzen);
      window.removeEventListener("resize", setzen);
      html.style.removeProperty("--wr-vv-h"); html.style.removeProperty("--wr-vv-top");
    };
  }, [vollbild]);

  // Ist an der Notiz etwas geändert und noch nicht gesichert? (Ref: der Adress-Sprung unten fragt danach.)
  const notizUngesichert = chatDa && notizEntwurf !== (chat!.notiz ?? "");
  const notizOffenRef = useRef(false);
  notizOffenRef.current = notizUngesichert;

  // ── Direktsprung: die Adresse wählt das Gespräch — auch bei schon offenem Raum ──
  useEffect(() => {
    const n = nummerAusAdresse(adresse);
    if (n === gewaehltRef.current) return;
    // Auch ein Sprung über die Adresse (Akte, Aufgabe, Browser-Zurück) wirft keine ungesicherte Notiz weg.
    if (notizOffenRef.current) { setWechsel({ nach: n }); return; }
    setFallOffen(false); setGewaehlt(n);
  }, [adresse]);

  // ── … und jede Wahl steht in der Adresse (Neuladen und Lesezeichen öffnen dasselbe Gespräch) ──
  useEffect(() => {
    try {
      const u = new URL(window.location.href);
      if (gewaehlt) u.searchParams.set("nummer", gewaehlt); else u.searchParams.delete("nummer");
      if (u.href !== window.location.href) window.history.replaceState(window.history.state, "", u.pathname + u.search + u.hash);
    } catch { /* Adresse bleibt, wie sie ist */ }
  }, [gewaehlt]);

  // ── Handlungen ────────────────────────────────────────────────────────────
  const entwurf = gewaehlt ? entwuerfe[gewaehlt] ?? "" : "";
  const entwurfSetzen = useCallback((nummer: string, t: string | ((alt: string) => string)) => {
    setEntwuerfe((alle) => {
      const neu = typeof t === "function" ? t(alle[nummer] ?? "") : t;
      const kopie = { ...alle };
      if (neu) kopie[nummer] = neu.slice(0, TEXT_GRENZE); else delete kopie[nummer];
      return kopie;
    });
  }, []);

  /** Senden — Freitext oder Vorlage. Die Sperre ist ein Ref: drei Enter im selben Takt = EINE Nachricht. */
  const senden = async (inhalt: { text?: string; vorlage?: string; werte?: string[] }) => {
    const nummer = gewaehlt;
    if (!nummer || sperre.current) return;
    sperre.current = true; setSendet(true); setSendeFehler(null);
    try {
      const r = await fetch(`${API}/senden`, {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nummer, ...inhalt }),
      });
      const j = await r.json().catch(() => null);
      if (!j?.ok) {
        // Ehrlich und sichtbar — der Grund steht über dem Feld, der Text bleibt drin.
        setSendeFehler({ nummer, text: j?.error || `Das ging nicht raus (Fehler ${r.status}).` });
        return;
      }
      // Nur löschen, was gesendet wurde — wer inzwischen weitergetippt hat, behält den Rest.
      if (inhalt.text) entwurfSetzen(nummer, (alt) => (alt.trim() === inhalt.text ? "" : alt));
      setBlattOffen(false);
      setZumEnde((z) => z + 1); setFokus((f) => f + 1);
      await chatLaden(nummer, true); await listeLaden();
    } catch {
      const text = "Keine Verbindung — nichts wurde gesendet. Bitte gleich noch einmal.";
      setSendeFehler({ nummer, text });
      melden(text, "fehler");
    } finally {
      sperre.current = false; setSendet(false);
      // Ging die Vorlage nicht raus, bleibt das Blatt offen — der Fokus kehrt auf „Diese Vorlage senden“ zurück (war gesperrt).
      window.setTimeout(() => fokusZurueck(wrRef.current?.querySelector<HTMLElement>(".wr-karte.auf .wr-karte-senden")), 0);
    }
  };
  /** „Nicht gesendet“ geschlossen: der Fokus geht zum Feld (am Handy zum Knopf daneben — sonst ginge die Tastatur auf). */
  const sendeFehlerZu = () => {
    setSendeFehler(null);
    window.setTimeout(() => fokusZurueck(wrRef.current?.querySelector<HTMLElement>(istHandy() ? ".wr-plus, .wr-zu-feld" : ".wr-feld-text, .wr-zu-feld")), 0);
  };

  const vorlageSenden = (v: Vorlage) => void senden({ vorlage: v.name, werte: [aktuell?.name ?? chat?.lage?.name ?? "und willkommen"] });

  // E-218: Ergebnis buchen und Notiz sichern — beide über die Hauswege.
  const ergebnisBuchen = async (ergebnis: string) => {
    if (!gewaehlt || sperre.current) return;
    const nummer = gewaehlt;
    const text = chat?.ergebnisse.find((e) => e.wert === ergebnis)?.text;
    sperre.current = true; setSendet(true); setErgebnisMeldung(null);
    try {
      const r = await fetch(`${API}/gespraech/${encodeURIComponent(gewaehlt)}/ergebnis`, {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ergebnis }),
      });
      const j = await r.json();
      if (!j?.ok) {
        const t = j?.error || "Das Ergebnis ging nicht durch.";
        // Der Fehler steht direkt unter der Auswahl (und rollt ins Bild) — keine zweite Meldung daneben.
        setErgebnisMeldung({ nummer, m: { art: "fehler", text: t } }); return;
      }
      melden("Gebucht — die Akte und die Pipeline wissen es jetzt.");
      setErgebnisMeldung({ nummer, m: { art: "gut", text: `Gebucht${text ? `: „${text}“` : ""}. Akte und Pipeline wissen es jetzt.` } });
      setErgebnisOffen(false);
      await chatLaden(gewaehlt, true); await listeLaden();
    } catch {
      melden("Keine Verbindung zum Server.", "fehler");
      setErgebnisMeldung({ nummer, m: { art: "fehler", text: "Keine Verbindung zum Server – nichts wurde gebucht. Bitte gleich noch einmal." } });
    } finally { sperre.current = false; setSendet(false); }
  };

  const uebernehmen = async () => {
    if (!gewaehlt || uebernehmenLaeuft) return;
    const nummer = gewaehlt;
    setUebernehmenLaeuft(true); setUebernehmenFehler(null);
    try {
      const r = await fetch(`${API}/gespraech/${encodeURIComponent(gewaehlt)}/uebernehmen`, { method: "POST", credentials: "include" });
      const j = await r.json();
      if (!j?.ok) { setUebernehmenFehler({ nummer, text: j?.error || "Das ließ sich nicht übernehmen." }); return; }
      setFremdSicht(null);
      melden("Du bearbeitest dieses Gespräch.");
      // E-567: Der Knopf ist jetzt weg — der Fokus geht ins Nachrichtenfeld (am Rechner), dort geht es weiter.
      setFokus((f) => f + 1);
      await chatLaden(gewaehlt, true);
    } catch {
      melden("Keine Verbindung zum Server.", "fehler");
      setUebernehmenFehler({ nummer, text: "Keine Verbindung – nichts geändert." });
    } finally {
      setUebernehmenLaeuft(false);
      // Ging es nicht, steht der Knopf wieder bereit — der Fokus kehrt zu ihm zurück (er war während der Arbeit gesperrt).
      window.setTimeout(() => fokusZurueck(uebernehmenRef.current), 0);
    }
  };

  /** Notiz sichern. Gibt zurück, ob es geklappt hat (für „Sichern und weiter“ beim Gesprächswechsel). */
  const notizSpeichern = async (): Promise<boolean> => {
    if (!gewaehlt || notizLaeuft) return false;
    const nummer = gewaehlt;
    setNotizLaeuft(true); setNotizMeldung(null);
    try {
      const r = await fetch(`${API}/notiz`, {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nummer: gewaehlt, notiz: notizEntwurf }),
      });
      const j = await r.json();
      if (!j?.ok) {
        const t = j?.error || "Die Notiz ließ sich nicht sichern.";
        setNotizMeldung({ nummer, m: { art: "fehler", text: t } }); return false;
      }
      melden("Notiz gesichert.");
      setNotizMeldung({ nummer, m: { art: "gut", text: "Gesichert" } });
      await chatLaden(gewaehlt, true);
      return true;
    } catch {
      melden("Keine Verbindung zum Server.", "fehler");
      setNotizMeldung({ nummer, m: { art: "fehler", text: "Keine Verbindung zum Server – die Notiz ist noch nicht gesichert." } });
      return false;
    } finally { setNotizLaeuft(false); }
  };
  // Die kleine Bestätigung „Gesichert“ am Knopf verschwindet nach ein paar Sekunden (die Meldung im Bild bleibt ihre Zeit).
  useEffect(() => {
    if (notizMeldung?.m?.art !== "gut") return;
    const id = window.setTimeout(() => setNotizMeldung((m) => (m?.m?.art === "gut" ? null : m)), 4500);
    return () => window.clearTimeout(id);
  }, [notizMeldung]);

  /** Ist die Kontaktinfo gerade zu sehen (Spalte oder offene Schublade)? */
  const kontaktDa = chatDa && !!chat!.lage && (fallSpalte || fallOffen);
  const maraSchalten = async (an: boolean) => {
    if (!gewaehlt || maraLaeuft) return;
    const nummer = gewaehlt;
    setMaraLaeuft(true); setMaraFehler(null);
    try {
      const r = await fetch(`${API}/mara`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nummer: gewaehlt, an }) });
      const j = await r.json().catch(() => null);
      if (!j?.ok) { const t = j?.error || "Der Schalter ging nicht."; setMaraFehler({ nummer, text: t });
        // Steht die Kontaktinfo offen, steht der Fehler dort am Schalter; sonst (Schalter im Chat-Kopf) braucht es die Meldung.
        if (!kontaktDa) melden(t, "fehler"); return; }
      melden(an ? "Mara antwortet hier wieder." : "Mara hält sich hier heraus.");
      await chatLaden(gewaehlt, true); await listeLaden();
    } catch {
      melden("Der Schalter ging nicht.", "fehler");
      setMaraFehler({ nummer, text: "Der Schalter ging nicht – keine Verbindung zum Server." });
    } finally { setMaraLaeuft(false); }
  };

  const telefonNummer = chatDa ? (chat!.lage?.phone || (gewaehlt ? `+${gewaehlt}` : null)) : null;
  const anrufen = () => {
    if (!telefonNummer) return;
    if (MIT_SOFTPHONE) {
      window.dispatchEvent(new CustomEvent("fiaon-anrufen", {
        detail: { nummer: telefonNummer, personId: chat?.lage && !chat.lage.istLead ? chat.lage.id ?? null : null, name: name.startsWith("+") ? `+${gewaehlt}` : name },
      }));
    } else {
      window.location.href = `tel:${String(telefonNummer).replace(/[^\d+]/g, "")}`;
    }
  };

  // E-567: Ungesicherte Notiz? Dann erst fragen, statt sie still zu verlieren.
  const wechselnZu = (nach: string | null) => { setFallOffen(false); setGewaehlt(nach); };
  const waehlen = (nummer: string) => {
    if (notizUngesichert && nummer !== gewaehlt) { setWechsel({ nach: nummer }); return; }
    wechselnZu(nummer);
  };
  // Zurück zur Liste (Handy): der Fokus kehrt auf die Zeile des Gesprächs zurück.
  const zurZeile = (nummer: string | null) => {
    if (!nummer) return;
    window.setTimeout(() => wrRef.current?.querySelector<HTMLButtonElement>(`[data-nummer="${CSS.escape(nummer)}"]`)?.focus({ preventScroll: true }), 60);
  };
  const zurueck = () => {
    if (notizUngesichert) { setWechsel({ nach: null }); return; }
    const vorher = gewaehlt;
    wechselnZu(null); zurZeile(vorher);
  };
  /** Bleibt man doch im alten Gespräch, zeigt auch die Adresse wieder dieses (sie war beim Sprung schon weiter). */
  const adresseZurueck = () => {
    try {
      const u = new URL(window.location.href);
      if (gewaehlt) u.searchParams.set("nummer", gewaehlt); else u.searchParams.delete("nummer");
      if (u.href !== window.location.href) window.history.replaceState(window.history.state, "", u.pathname + u.search + u.hash);
    } catch { /* Adresse bleibt, wie sie ist */ }
  };
  const wechselAbbrechen = () => { setWechsel(null); adresseZurueck(); };
  const wechselSichern = async () => {
    if (!wechsel) return;
    setWechselLaeuft(true);
    const ok = await notizSpeichern();
    setWechselLaeuft(false);
    const ziel = wechsel.nach;
    const vorher = gewaehlt;
    setWechsel(null);
    if (ok) { wechselnZu(ziel); if (!ziel) zurZeile(vorher); return; }
    // Ging es nicht: im Gespräch bleiben und die Kontaktinfo öffnen — dort steht der Fehler am Notizfeld (rot, mit Fokus).
    adresseZurueck();
    if (fallAlsSchublade) setFallOffen(true);
  };
  const wechselVerwerfen = () => { const ziel = wechsel?.nach ?? null; const vorher = gewaehlt; setWechsel(null); wechselnZu(ziel); if (!ziel) zurZeile(vorher); };

  // Die EINE Akte (E-315): Person → /akte/<id>, Interessent → /akte/lead-<id>; ohne Menschen keine Akte.
  const lage = chatDa ? chat!.lage : null;
  const akte = lage?.id ? akteLink(lage.istLead ? `lead-${lage.id}` : lage.id) : null;
  const maraAn = chatDa ? chat!.maraAn : !!aktuell?.maraAn;
  const maraAusGrund = chatDa ? chat!.maraAusGrund : aktuell?.maraAusGrund ?? null;

  // Die Zeile über dem Feld: darf ich frei schreiben, wer antwortet, wer liest mit — ruhig, ein Punkt Farbe.
  const rest = restZeit(aktuell?.fensterBis ?? (chatDa && chat!.fensterOffen ? fensterBisAusVerlauf(chat!.verlauf) : null));
  const fremd = chatDa && fremdSicht && fremdSicht.nummer === gewaehlt && Date.now() - fremdSicht.am <= LIEST_MIT_MS ? fremdSicht.name : null;
  const lageZeile = chatDa ? (
    <>
      <span className={`r-whatsapp-lage-fenster ${chat!.fensterOffen ? "offen wr-lage-offen" : "zu wr-lage-zu"}`} title={chat!.fensterOffen
        ? "Der Kunde hat in den letzten 24 Stunden geschrieben — du darfst frei schreiben."
        : "Seit über 24 Stunden keine Nachricht vom Kunden — jetzt geht nur eine von Meta freigegebene Vorlage."}>
        {chat!.fensterOffen
          ? <><i className="on-punkt-farbe gruen" aria-hidden="true" />Du darfst frei schreiben{rest ? ` · ${rest}` : ""}</>
          : <><ZSchloss g={13} />Nur eine Vorlage geht</>}
      </span>
      <span className="r-whatsapp-lage-rechts wr-lage-rechts">
        {fremd && (
          <>
            <span className="r-whatsapp-lage-liest"><ZAuge g={13} />{fremd} liest mit</span>
            <button ref={uebernehmenRef} type="button" className="on-text-knopf r-whatsapp-uebernehmen" disabled={uebernehmenLaeuft} aria-busy={uebernehmenLaeuft}
              title="Du schreibst ab jetzt in diesem Gespräch – dein Kollege sieht das." onClick={() => void uebernehmen()}>
              {uebernehmenLaeuft ? "Übernimmt …" : "Übernehmen"}
            </button>
            {uebernehmenFehler && uebernehmenFehler.nummer === gewaehlt && <span className="on-fehlertext r-whatsapp-uebernehmen-fehler" role="alert">Ging nicht: {uebernehmenFehler.text}</span>}
          </>
        )}
        {!fremd && (maraAn ? <span className="r-whatsapp-lage-mara"><ZFunke g={13} />Mara antwortet<span className="wr-lang"> hier</span></span>
          : <span><ZPerson g={13} />{maraAusGrund === "schalter" ? "Mara ist hier aus" : <>Mara pausiert<span className="wr-lang"> – übernimmt nach 15 Min. ohne Antwort</span></>}</span>)}
      </span>
    </>
  ) : null;

  const fallZu = () => {
    // Der Fokus kehrt zum (i) im Chat-Kopf zurück.
    const zumKnopf = () => window.setTimeout(() => wrRef.current?.querySelector<HTMLButtonElement>(".r-whatsapp-chat .wr-fall-knopf")?.focus({ preventScroll: true }), 0);
    if (!fallAlsSchublade) { setAnsicht((a) => ({ ...a, fall: false })); zumKnopf(); return; }
    if (fallGeht) return;
    // Die Schublade gleitet hinaus (nur Bild) — dann ist sie zu.
    if (ohneBewegung()) { setFallOffen(false); zumKnopf(); return; }
    setFallGeht(true);
    window.setTimeout(() => { setFallGeht(false); setFallOffen(false); zumKnopf(); }, 200);
  };
  const nm = (x: { nummer: string; m: KleineMeldung } | null) => (x && x.nummer === gewaehlt ? x.m : null);
  const fall = chatDa && chat!.lage && gewaehlt ? (
    <WhatsAppKontakt chat={chat!} name={name} nummer={gewaehlt} schublade={fallAlsSchublade} geht={fallGeht} onZu={fallZu}
      onAnrufen={anrufen} anrufenMoeglich={!!telefonNummer} sendet={sendet} akteLink={akte}
      ergebnisOffen={ergebnisOffen} setErgebnisOffen={setErgebnisOffen} onErgebnis={(w) => void ergebnisBuchen(w)} ergebnisMeldung={nm(ergebnisMeldung)}
      notizEntwurf={notizEntwurf} setNotizEntwurf={(t) => { setNotizEntwurf(t); setNotizMeldung((m) => (m?.m?.art === "fehler" ? null : m)); }}
      onNotiz={() => void notizSpeichern()} notizLaeuft={notizLaeuft} notizMeldung={nm(notizMeldung)}
      maraAn={maraAn} maraAusGrund={maraAusGrund} onMara={() => void maraSchalten(!maraAn)} maraLaeuft={maraLaeuft}
      maraFehler={maraFehler && maraFehler.nummer === gewaehlt ? maraFehler.text : null}
      schrittSchalter={modus === "schmal"} alleSchritte={alleSchritte} onAlleSchritte={() => setAlleSchritte(!alleSchritte)} />
  ) : null;

  const chatFehlerHier = chatFehler && chatFehler.nummer === gewaehlt && !chatDa ? chatFehler : null;
  const chatFlaeche = (
    <section className={`wr-chat r-whatsapp-chat${gewaehlt ? "" : " leer"}${maraLaeuft ? " r-whatsapp-mara-laeuft" : ""}`} aria-label="Verlauf">
      {!gewaehlt ? (
        <div className="r-whatsapp-nichts">
          <span className="r-whatsapp-nichts-zeichen" aria-hidden="true">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3.8c-4.7 0-8.5 3.3-8.5 7.4 0 2.3 1.2 4.3 3 5.7L5.7 20.2l3.9-1.9c.8.2 1.6.3 2.4.3 4.7 0 8.5-3.3 8.5-7.4S16.7 3.8 12 3.8z" />
              <path d="M8.6 11.4l2.2 2.2 4.6-4.6" />
            </svg>
          </span>
          <h2>{liste?.length === 0 ? "Hier ist gerade kein Gespräch." : listeFehler && !liste ? "Die Gespräche kommen gleich." : "Wähle links ein Gespräch."}</h2>
          {listeFehler && !liste && <p>Sobald die Liste wieder lädt, wählst du hier ein Gespräch.</p>}
          <p>Frei schreiben geht 24 Stunden nach der letzten Nachricht des Kunden. Danach geht nur eine freigegebene Vorlage – der Raum zeigt dir immer, was gerade gilt.</p>
          {liste?.length === 0 && <button type="button" className="on-knopf" onClick={() => setNeuOffen(true)}><ZNeu g={16} />Neues Gespräch beginnen</button>}
          <Legende offen />
        </div>
      ) : (
        <>
          <ChatKopf
            name={name} nummer={gewaehlt}
            stufe={chatDa ? chat!.lage?.stufe ?? aktuell?.stufe ?? null : aktuell?.stufe ?? null}
            betreuer={chatDa ? chat!.lage?.betreuer ?? aktuell?.betreuer ?? null : aktuell?.betreuer ?? null}
            termin={chatDa ? chat!.lage?.termin ?? null : null} terminMitarbeiter={chatDa ? chat!.lage?.termin_mitarbeiter ?? null : null}
            maraAn={maraAn} maraAusGrund={maraAusGrund}
            onMara={() => void maraSchalten(!maraAn)}
            zurueck={modus === "schmal"} onZurueck={zurueck}
            onAnrufen={anrufen} anrufenMoeglich={!!telefonNummer}
            akteLink={akte}
            fallKnopf={chatDa && !!chat!.lage}
            fallOffen={modus === "breit" ? fallSpalte : fallOffen}
            onFall={() => (modus === "breit" ? setAnsicht((a) => ({ ...a, fall: !fallSpalte })) : (fallOffen ? fallZu() : setFallOffen(true)))}
          />
          {chatFehlerHier ? (
            <div className="r-whatsapp-chat-fehler" role="alert">
              <span className="r-whatsapp-leer-zeichen fehler" aria-hidden="true"><ZWarnung g={22} /></span>
              <b>Das Gespräch lädt gerade nicht.</b>
              <p>{chatFehlerHier.text} Wir versuchen es alle 8 Sekunden von selbst.</p>
              <button type="button" className="on-leise-knopf" onClick={() => void chatLaden(chatFehlerHier.nummer)}>Nochmal</button>
            </div>
          ) : (
            <Verlauf key={gewaehlt} nummer={gewaehlt} eintraege={chatDa ? eintraege : []} geladen={chatDa} alleSchritte={alleSchritte} zumEnde={zumEnde} api={API} />
          )}
          {chatDa && (
            <Eingabe
              nummer={gewaehlt} name={name && !name.startsWith("+") ? name : null} fensterOffen={chat!.fensterOffen} lage={lageZeile}
              wert={entwurf} setWert={(t) => entwurfSetzen(gewaehlt, t)} onSenden={(t) => void senden({ text: t })} sendet={sendet}
              vorlagen={chat!.vorlagen} links={chat!.links} onVorlage={vorlageSenden}
              blattOffen={blattOffen} setBlattOffen={setBlattOffen} fokus={fokus}
              fehler={sendeFehler && sendeFehler.nummer === gewaehlt ? sendeFehler.text : null} onFehlerZu={sendeFehlerZu}
            />
          )}
          {fallAlsSchublade && fallOffen && fall}
        </>
      )}
    </section>
  );

  const mitFall = fallSpalte && !!gewaehlt && (!chatDa || !!chat!.lage);
  const bremseZeigen = !!bremse && (bremse.pause || bremse.werbungGestoppt);
  const unterzeile = kopf?.bereit
    ? `Unsere Nummer ${kopf.nummer ?? "—"} – nie dein privates Telefon.`
    : kopf ? "WhatsApp ist hier noch nicht eingerichtet – die Zugangswerte fehlen."
      : listeFehler ? "Die Gespräche laden gerade nicht – mehr dazu links in der Liste." : "Deine Gespräche werden geladen …";

  return (
    <div ref={wrRef} className={`r-whatsapp r-whatsapp-${modus}${gewaehlt ? " r-whatsapp-chat-offen" : ""}${ansicht.schrift === "gross" ? " r-whatsapp-gross" : ""}${kopf && !kopf.bereit ? " r-whatsapp-nicht-bereit" : ""}`} data-fiaon="whatsapp">
      {/* E-IT-H: kein fester Knopf unten rechts — „Rundgang“ steht im Menü „Ansicht“ (die Ecke gehört dem Senden-Knopf). */}
      <Rundgang raum="whatsapp" titel={RUNDGAENGE.whatsapp.titel} schritte={RUNDGANG_WHATSAPP_NEU} knopf="keiner" startRef={rundgangStart} />

      <Seitenkopf
        auge={kopf ? (kopf.alles ? "Alle Gespräche" : "Deine Kunden") : "Gespräche"}
        titel="WhatsApp"
        unter={unterzeile}
        tun={(
          <>
            <button type="button" className="on-knopf wr-neu r-whatsapp-neu-knopf" onClick={() => setNeuOffen(true)} title="Neues Gespräch beginnen – mit einer freigegebenen Vorlage">
              <ZNeu g={16} /><span>Neues Gespräch</span>
            </button>
            <AnsichtMenue wahl={{
              schriftGross: ansicht.schrift === "gross",
              onSchrift: () => setAnsicht((a) => ({ ...a, schrift: a.schrift === "gross" ? "normal" : "gross" })),
              listeSchmal,
              onListe: modus === "schmal" ? undefined : () => setAnsicht((a) => ({ ...a, liste: a.liste === "schmal" ? "voll" : "schmal" })),
              alleSchritte, onAlleSchritte: () => setAlleSchritte(!alleSchritte),
              onRundgang: () => rundgangStart.current?.(),
            }} />
          </>
        )}
      />

      {bremseZeigen && (
        <p className="on-hinweis r-whatsapp-bremse" role="status">
          <i className={`on-punkt-farbe ${bremse!.allesGestoppt || bremse!.pause ? "rot" : "warn"}`} aria-hidden="true" />
          <span>
            {bremse!.allesGestoppt
              ? `WhatsApp pausiert – ${bremse!.art === "zugang" ? "der Meta-Zugang ist abgelaufen" : "Meta hat das Konto gesperrt"}. Gerade geht nichts raus, auch keine Antworten.`
              : bremse!.pause
                ? "WhatsApp pausiert – Vorlagen gehen gerade nicht raus, Antworten im offenen Fenster schon."
                : "Meta-Qualität ROT – Werbe-Vorlagen gehen gerade nicht raus; Monatsrate, Termin und Antworten im offenen Fenster schon."}
            {" "}<b>Was tun:</b> {bremse!.allesGestoppt ? "anrufen statt schreiben."
              : bremse!.pause ? "wer keine offene Nachricht hat, bekommt einen Anruf."
                : "Termin- und Raten-Vorlagen schickst du ganz normal – nur statt Werbung lieber anrufen."}
          </span>
        </p>
      )}

      <div className={`r-whatsapp-platz${listeSchmal ? " liste-schmal" : ""}${mitFall ? " mit-fall" : ""}${nurChat ? " nur-chat" : ""}`}>
        <WhatsAppListe liste={liste} gewaehlt={gewaehlt} onWaehlen={waehlen} suche={suche} setSuche={setSuche}
          filter={filter} setFilter={filterWaehlen} ich={kopf?.ich ?? null}
          schmal={listeSchmal}
          onSchmal={modus === "schmal" ? undefined : (an) => setAnsicht((a) => ({ ...a, liste: an ? "schmal" : "voll" }))}
          mehr={listenEnde(mehr, grenze) === "mehr" || !!mehrFehler} gekappt={listenEnde(mehr, grenze) === "gekappt" && !mehrFehler}
          onMehr={() => {
            mehrAktiv.current = true; setMehrLaedt(true); setMehrFehler(null);
            // Nach einem Fehlschlag steht die größere Grenze schon — dann holt derselbe Abruf sie noch einmal.
            if (mehrFehler) void listeLaden(); else setGrenze((g) => Math.min(LISTE_GRENZE.max, g + LISTE_GRENZE.schritt));
          }} mehrLaedt={mehrLaedt} mehrFehler={mehrFehler}
          alteListe={listeVon && listeVon.filter !== filter ? `„${FILTER_TEXT[filter]?.text ?? filter}“ ließ sich nicht laden – du siehst noch die vorige Liste.`
            : listeVon && listeVon.suche !== sucheFest ? "Die Suche ging gerade nicht – du siehst noch die vorige Liste." : null}
          fehler={listeFehler} onNochmal={() => { setListeNochmal(true); void listeLaden(); }} nochmalLaeuft={listeNochmal} />
        {!vollbild && (modus !== "schmal" || nurChat) && chatFlaeche}
        {mitFall && (chatDa && chat!.lage ? fall : (
          <aside className="r-whatsapp-kontakt spalte" aria-label="Kontaktinfo" aria-busy="true">
            <div className="r-whatsapp-kontakt-leiste"><b>Kontaktinfo</b></div>
            <div className="r-whatsapp-kontakt-laedt" role="status" aria-label="Kontaktinfo wird geladen"><span className="on-skelett rund" /><span className="on-skelett" /><span className="on-skelett" /></div>
          </aside>
        ))}
      </div>

      {/* Handy: der offene Chat als Vollfläche über dem Rahmen — innerhalb des Rahmens, damit die Meldungen (useMeldung)
          und die Fenster darüber stehen; er folgt der Tastatur (--wr-vv-h / --wr-vv-top). */}
      {vollbild && (
        <div className={`r-whatsapp-vollflaeche${ansicht.schrift === "gross" ? " r-whatsapp-gross" : ""}`} role="dialog" aria-modal="true" aria-label={`Chat mit ${name}`}>
          {chatFlaeche}
        </div>
      )}

      {neuOffen && (
        <WhatsAppNeuesGespraech api={API} onZu={() => setNeuOffen(false)}
          onGestartet={(nummer) => { setNeuOffen(false); void listeLaden(); waehlen(nummer); }} />
      )}

      <Dialog offen={!!wechsel} zu={wechselAbbrechen} titel="Notiz noch nicht gesichert"
        unter={`Du hast an der Notiz zu ${name || "diesem Gespräch"} etwas geändert. Soll sie gesichert werden, bevor du wechselst?`}
        fuss={(
          <>
            <button type="button" className="on-leise-knopf" onClick={wechselAbbrechen} disabled={wechselLaeuft}>Abbrechen</button>
            <button type="button" className="on-leise-knopf" onClick={wechselVerwerfen} disabled={wechselLaeuft}>Nicht sichern</button>
            <button type="button" className="on-knopf" onClick={() => void wechselSichern()} disabled={wechselLaeuft} aria-busy={wechselLaeuft}>{wechselLaeuft ? "Sichert …" : "Sichern und weiter"}</button>
          </>
        )}>
        <p className="r-whatsapp-wechsel-notiz">„{notizEntwurf.length > 160 ? `${notizEntwurf.slice(0, 160)}…` : notizEntwurf || "(leer)"}“</p>
      </Dialog>
    </div>
  );
}
