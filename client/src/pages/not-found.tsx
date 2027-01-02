import { Link, useLocation } from "wouter";
import { Compass } from "lucide-react";
import { istBusinessBereich } from "@/lib/bereich";
import { PRIVAT_START } from "@shared/fiaon-business-grenze";
import { FiaonWortmarke, MARKE_NAVY } from "@/components/marke/FiaonWortmarke";
import { Dunkel } from "@/components/site/DunkleBuehne";
import LichtBild from "@/components/site/privat/LichtBild";
import "@/styles/login.css";
import "@/styles/privat-recht.css";

// ═══════════════════════════════════════════════════════════════════
// Rollenbewusste 404 (Paket N4): Statt Sackgasse zeigt die Seite je
// nach URL-Kontext (/admin, /agent, öffentlich) die passenden Auswege.
// 19.09.2026 (E-192): Unter /business führen die Auswege zu FIAON Global —
// nie zur Startseite, zum Login oder zu „Was ist FIAON?" der Privatkunden.
// ═══════════════════════════════════════════════════════════════════

const ACCENT = "#2563eb";

export default function NotFound() {
  const [location] = useLocation();
  const isAdmin = location.startsWith("/admin");
  const isAgent = location.startsWith("/agent");
  const business = !isAdmin && !isAgent && istBusinessBereich(location, typeof window !== "undefined" ? window.location.search : "");
  const en = location.startsWith("/en/") || location === "/en";

  if (business) {
    // 29.10.2026 (E-461): Die Übersicht von FIAON Global ist die Startseite fiaon.com/ (und /en).
    const start = en ? "/en" : "/";
    // E-509 (12.11.2026): ein Produkt statt vier Pakete — der erste Weg führt zum Konfigurator (vorher „Pakete und Preise“).
    const wege = en
      ? [{ href: "/en/business/start", label: "Start your assessment" }, { href: `${start}#gespraech`, label: "Arrange a first call" }, { href: "/en/business/faq", label: "Questions and answers" }]
      : [{ href: "/business/start", label: "Prüfung starten" }, { href: `${start}#gespraech`, label: "Erstgespräch vereinbaren" }, { href: "/business/fragen", label: "Fragen und Antworten" }];
    return (
      <Dunkel seite="business" titel={en ? "Page not found — FIAON Global" : "Seite nicht gefunden — FIAON Global"} beschreibung={en ? "This page does not exist." : "Diese Seite existiert nicht."} sprache={en ? "en" : "de"}>
        <div className="rt rt-leer">
          <div className="rt-rahmen">
            <div className="rt-kopf">
              <h1>{en ? "This page does not exist" : "Diese Seite existiert nicht"}</h1>
              <p className="rt-zusatz">{en ? "The address " : "Die Adresse "}<b className="rt-fett">{location}</b>{en ? " leads nowhere – perhaps a typo or an outdated link." : " führt ins Leere – vielleicht ein Tippfehler oder ein veralteter Link."}</p>
              <a href={start} className="rt-knopf">{en ? "Go to FIAON Global" : "Zu FIAON Global"}</a>
              <p className="rt-wege">{wege.map((w) => <a key={w.href} href={w.href}>{w.label}</a>)}</p>
            </div>
          </div>
        </div>
      </Dunkel>
    );
  }

  const primary = isAdmin
    ? { href: "/admin", label: "Zum Admin-Dashboard" }
    : isAgent
      ? { href: "/agent", label: "Zum Mitarbeiter-Portal" }
      : { href: PRIVAT_START.de, label: "Zur Startseite" };

  const secondary = isAdmin
    ? [{ href: "/admin/zahlungen", label: "Zahlungszentrale" }, { href: "/admin/team", label: "Team" }, { href: "/", label: "Startseite" }]
    : isAgent
      ? [{ href: "/agent/kalender", label: "Kalender" }, { href: "/agent/profil", label: "Profil" }, { href: "/", label: "Startseite" }]
      : [{ href: "/login", label: "Kunden-Login" }, { href: "/was-ist-fiaon", label: "Was ist FIAON?" }];

  // E-699 (01.01.2027): Öffentlich steht die 404 in der Welt der Privat-Seiten — mit Kopf und Fuß, also mit allen Wegen. Vorher ein kleiner Kasten ohne Menü.
  if (!isAdmin && !isAgent) {
    return (
      <Dunkel seite="kontakt" titel={en ? "Page not found" : "Seite nicht gefunden"} beschreibung={en ? "This page does not exist." : "Diese Seite existiert nicht."}>
        <section className="dk-hero lg-hero">
          <LichtBild motiv="tuer" />
          <div className="dk-rahmen">
            <div>
              <span className="dk-pille">404</span>
              <h1 className="dk-h1">{en ? "This page does not exist" : "Diese Seite existiert nicht"}</h1>
              <p className="lg-fehlt">{en ? "The address " : "Die Adresse "}<b>{location}</b>{en ? " leads nowhere – perhaps a typo or an outdated link." : " führt ins Leere – vielleicht ein Tippfehler oder ein veralteter Link."}</p>
              <div className="dk-knoepfe"><a href={en ? PRIVAT_START.en : PRIVAT_START.de} className="dk-knopf">{en ? "Go to the home page" : "Zur Startseite"}</a></div>
              <p className="lg-wege">
                {(en
                  ? [{ href: "/login", label: "Customer login" }, { href: "/en/what-is-fiaon", label: "What is FIAON?" }]
                  : [{ href: "/login", label: "Kunden-Login" }, { href: "/was-ist-fiaon", label: "Was ist FIAON?" }, { href: "/kontakt", label: "Kontakt" }]
                ).map((s) => <Link key={s.href} href={s.href}>{s.label}</Link>)}
              </p>
            </div>
          </div>
        </section>
      </Dunkel>
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 text-center">
        <p className="text-xl leading-none mb-5" style={{ color: MARKE_NAVY }}><FiaonWortmarke /></p>
        <span className="inline-flex w-12 h-12 rounded-full border border-slate-200 items-center justify-center text-slate-400 mb-4">
          <Compass size={20} strokeWidth={1.7} />
        </span>
        <h1 className="text-[16px] font-bold text-slate-900 mb-1.5">Diese Seite existiert nicht</h1>
        <p className="text-[13px] text-slate-500 leading-relaxed mb-6">
          Die Adresse <span className="font-mono text-slate-600 break-all">{location}</span> führt ins Leere —
          vielleicht ein Tippfehler oder ein veralteter Link.
        </p>
        <Link
          href={primary.href}
          className="inline-block w-full px-5 py-3 rounded-xl text-white text-[13px] font-semibold mb-3"
          style={{ background: ACCENT }}
        >
          {primary.label}
        </Link>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          {secondary.map((s) => (
            <Link key={s.href} href={s.href} className="text-[12px] font-semibold text-slate-400 hover:text-slate-700">
              {s.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
