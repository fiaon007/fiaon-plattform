import { Children, isValidElement, Suspense, useEffect, useState, type ComponentType, type ReactElement, type ReactNode } from "react";
// 01.01.2027 (E-699): wie React.lazy, aber ohne die halbe Sekunde Platzhalter beim ersten Aufruf (lib/nachladen.tsx).
import { nachladen as lazy } from "@/lib/nachladen";
// Stil des Laders steht inline in index.html (E-287, shared/fiaon-startbuehne.ts) — vorher styles/laden.css.
import { buehnenMotiv, buehneMindestensMs } from "@shared/fiaon-startbuehne";
import { nachtMotiv } from "@shared/fiaon-startbuehne-nacht";
import { OfficeStandbild, hatStandbild } from "@/pages/agent/OfficeStandbild";
import { Umleitung } from "@/components/Umleitung";
import { Switch, Route, Redirect, useLocation } from "wouter";
import { feldAusPfad } from "@shared/fiaon-felder/pfade";
// Das Telefon des Office hängt an der App, nicht an der Seite (09.09.2026, E-169).
import { SoftphoneHost } from "@/components/SoftphoneHost";
import { bereichMerken } from "@/lib/akte-bereich";
import { besuchSeitenwechsel } from "@/lib/besuch";
import { useSeitenTitel } from "@/lib/fiaon-titel";
import { zusatzSchriften } from "@/lib/zusatz-schriften";
import { startbuehneWennFrei } from "@/lib/startbuehne";
import { hausSchrift, istOeffentlich } from "@shared/fiaon-oeffentlich";
import { wegPasst } from "@shared/fiaon-weg-muster";
import { Fehlergrenze } from "@/components/site/global/Fehlergrenze";
import { beiwerkLaden } from "@/components/site/global/schmuck-laden";
import { SeiteKamNicht, SeitenGrenze } from "@/components/SeitenGrenze";
import { FiaonRaum } from "@/components/FiaonRaum";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import MaintenanceBanner from "@/components/MaintenanceBanner";
import { KundenansichtBanner } from "@/components/KundenansichtBanner";
// 29.10.2026 (E-461): Die Privat-Startseite wohnt unter /privat und lädt erst dort (mit ihr three.js für die
// 3D-Szenen) — fiaon.com/ ist FIAON Global, das Hauptpaket trägt die Privat-Bühne nicht mehr mit.
const FiaonHome = lazy(() => import("@/pages/fiaon-home"));
import StartPage from "@/pages/start";
const BusinessPage = lazy(() => import("@/pages/site/business"));
// Antrags- und Kundenstrecken: umfangreich und fuer Agenten irrelevant.
// Sie werden erst beim Aufruf geladen, damit das Agent-Portal auf dem Handy
// nicht die komplette Kundenstrecke mitziehen muss.
const AntragPage = lazy(() => import("@/pages/antrag"));
// E-282 (05.10.2026): der neue Privatantrag — eigener Weg, der alte /antrag bleibt (Weiche: /chef/s/finanzen).
const AntragNeuPage = lazy(() => import("@/pages/antrag-neu"));
const Privacy = lazy(() => import("@/pages/privacy"));
// ── DAS HAUPT-SKRIPT TRÄGT NUR NOCH, WAS JEDE SEITE BRAUCHT (01.01.2027, E-699/E-700) ──
// Anmeldung, Passwort, Zahlungsseite, Rechtstexte und die Fehlerseite standen hier als feste Importe: Jeder Besucher lud sie mit,
// bevor er etwas sah (samt ihren Stilblättern). Sie kommen jetzt wie alle anderen Seiten erst beim Aufruf. /start bleibt fest.
const NotFound = lazy(() => import("@/pages/not-found"));
// Kurzmeldungen (Radix, tailwind-merge: rund 30 KB gepackt) lädt der Browser, wenn er sonst nichts zu tun hat; eine Meldung, die
// vorher ausgelöst wird, wartet in hooks/use-toast und erscheint, sobald der Baustein da ist.
const Toaster = lazy(() => beiwerkLaden("toaster", () => import("@/components/ui/toaster").then((m) => ({ default: m.Toaster }))));
const AdminKundenPage = lazy(() => import("@/pages/admin-kunden"));
const AdminAntraegePage = lazy(() => import("@/pages/admin-antraege"));
const AdminFunktionenPage = lazy(() => import("@/pages/admin-funktionen"));
const ZugangSetzenPage = lazy(() => import("@/pages/zugang-setzen"));
// 08.10.2026: Zugang digital übergeben — Empfängerseite (Token im Anker, Passwort erst nach dem Code).
const ZugangUebergabePage = lazy(() => import("@/pages/zugang-uebergabe"));
// 13.10.2026: Die Buchhaltung bestätigt eine freigegebene Auszahlung (Token-Link aus ihrer Mail).
const AuszahlungAusfuehrenPage = lazy(() => import("@/pages/auszahlung-ausfuehren"));
const WasIstFiaonPage = lazy(() => import("@/pages/site/was-ist-fiaon"));
const PlattformKonzeptPage = lazy(() => import("@/pages/site/plattform-konzept"));
const LoginPage = lazy(() => import("@/pages/login"));
const DashboardPage = lazy(() => import("@/pages/dashboard"));
// Mein Bereich — der neue Kundenbereich (E-013). Bis zur Abnahme unter eigener Route.
const MeinBereichPage = lazy(() => import("@/pages/mein-bereich"));
// /app — der NEUE Kundenbereich mit eigenem Login (05.09.2026). Läuft parallel
// zu /login und /mein-bereich, bis er fertig ist; ersetzt bis dahin nichts.
const AppLogin = lazy(() => import("@/pages/app/Login"));
const AppBereich = lazy(() => import("@/pages/app/Bereich"));
// Unterschrift mit dem Finger — öffentliche Seite ohne Login, signierter Token (Scheibe 5, 05.09.2026).
const AppUnterschrift = lazy(() => import("@/pages/app/Unterschrift"));
// Mitarbeiterseite zu einem Vorgang aus dem Kundenbereich: versenden, Ergebnis, zwei Sätze für den Kunden.
const AgentAppVorgangPage = lazy(() => import("@/pages/agent/app-vorgang"));
const ImpressumPage = lazy(() => import("@/pages/impressum"));
const AGBPage = lazy(() => import("@/pages/agb"));
// E-283 (05.10.2026): frühere Fassungen der AGB unter /agb/<Fassung> — erst beim Aufruf geladen.
const AgbFassungPage = lazy(() => import("@/pages/agb-archiv"));
const WiderrufsbelehrungPage = lazy(() => import("@/pages/widerrufsbelehrung"));
const CookieEinstellungenPage = lazy(() => import("@/pages/cookie-einstellungen"));
import EinwilligungsHinweis from "@/components/site/EinwilligungsHinweis";
const PasswortVergessenPage = lazy(() => import("@/pages/passwort-vergessen"));
const AboKuendigenPage = lazy(() => import("@/pages/abo-kuendigen"));
// E-398: derselbe Vertrag für jeden Abschlussweg (Betreuer-Anlage, alter Antrag) — persönlicher Link.
const VertragBestaetigenPage = lazy(() => import("@/pages/vertrag-bestaetigen"));
// 24.09.2026 (E-240): Die Auskunft wird nur noch auf /bonitaet-antrag bestellt. /bonitaet ist
// die (neu geschriebene, Sie-Form) Vorstellungsseite, deren Knöpfe alle dorthin führen;
// /bonitaet-service und /bonitaet-danke (Du-Form, „Express am selben Werktag", Stripe) leiten dorthin.
// 25.09.2026 (E-241): /bonitaet und /bonitaet-service leiten auf die Übersicht /bonitaetsauskunft —
// mit Abfrage (utm_*, fbclid) und Anker; pages/bonitaet.tsx ist nur noch diese Weiterleitung.
const BonitaetPage = lazy(() => import("@/pages/bonitaet"));
const BonitaetAntragPage = lazy(() => import("@/pages/bonitaet-antrag"));
const InvestorLoginPage = lazy(() => import("@/pages/investor-login"));
const InvestorDashboardPage = lazy(() => import("@/pages/investor-dashboard"));
// E-699 (02.01.2027): Die Seite holt ihren Körper gleich mit (Firmenauftrag hell, Privatkunden dunkel), damit sie fertig dasteht.
const ZahlungPage = lazy(() => import("@/pages/zahlung").then((m) => m.koerperVorladen().then(() => m)));
const ZahlungDankePage = lazy(() => import("@/pages/zahlung").then((m) => m.dankeVorladen().then(() => ({ default: m.ZahlungDankePage }))));
const NummerAktualisierenPage = lazy(() => import("@/pages/nummer-aktualisieren"));
const AdminZahlungenPage = lazy(() => import("@/pages/admin-zahlungen"));
const AdminHubPage = lazy(() => import("@/pages/admin-hub"));
const AdminRechnungenPage = lazy(() => import("@/pages/admin-rechnungen"));
const AdminAbrechnungenPage = lazy(() => import("@/pages/admin-abrechnungen"));
const AdminVerbuchungenPage = lazy(() => import("@/pages/admin-verbuchungen"));
const AdminEventsPage = lazy(() => import("@/pages/admin-events"));
const AdminEinstellungenPage = lazy(() => import("@/pages/admin-einstellungen"));
const AdminAuditPage = lazy(() => import("@/pages/admin-audit"));
const AdminRechtPage = lazy(() => import("@/pages/admin-recht"));
// ── OFFICE UND VERWALTUNG AUS DEM HAUPTBÜNDEL (24.09.2026) ─────────────────
// Diese Seiten standen hier als feste Importe — und zogen samt Telefon
// (Softphone, das AdminShell und der Kalender fest einbinden), Rundgängen und
// dem Update-Archiv (updates-data.ts, 250 KB) rund 800 KB in das Bündel, das
// JEDER Besucher der Startseite lädt, bevor er etwas sieht. Nachgeladen wie
// die übrigen Office-Seiten; SoftphoneHost lädt das Telefon ohnehin selbst.
//
// Ihre Stilblätter bleiben dagegen im Haupt-Stilblatt, in derselben Reihenfolge
// wie vorher: Klassen daraus nutzen auch Seiten, die sie nicht selbst
// einbinden (fi-knopf-primaer, fi-ebene-*, ru-*, of-modal …). Gemessen: das
// gebaute Haupt-Stilblatt ist Byte für Byte dasselbe wie vor der Trennung.
import "@/styles/anruf-buehne.css";
import "@/styles/office-termintreue.css";
import "@/styles/office-einfuehrung.css";
import "@/styles/office.css";
import "@/styles/office-onboarding.css";
import "@/styles/office-ansprueche.css";
import "@/styles/softphone.css";
import "@/styles/agent-anmeldung.css";
import "@/styles/office-rundgang.css";
import "@/styles/whatsapp-raum.css";
const AdminShell = lazy(() => import("@/components/admin/AdminShell"));
// E-568 (21.12.2026): /admin-Seiten, die im Chefbüro als dieselbe Seite laufen, öffnen dort — nur für dort Angemeldete.
const AdminUmzug = lazy(() => import("@/components/admin/AdminUmzug"));
const AgentPortalPage = lazy(() => import("@/pages/agent"));
const AkteTuerPage = lazy(() => import("@/pages/akte-tuer"));
const AgentSetupPage = lazy(() => import("@/pages/agent/setup"));
const AgentPasswortPage = lazy(() => import("@/pages/agent/passwort"));
const AgentSkriptePage = lazy(() => import("@/pages/agent/skripte"));
const AgentMailsPage = lazy(() => import("@/pages/agent/mails"));
const AgentWhatsAppPage = lazy(() => import("@/pages/agent/whatsapp"));
// Nachgeladen statt statisch importiert: Die Seite wird nur von den Agenten
// gebraucht und würde das Hauptbündel für alle anderen Besucher vergrössern.
const TerminPage = lazy(() => import("@/pages/termin"));
// Die Zustimmungsseite: Nur der Kunde selbst darf AGB, Bonitaetspruefung und
// Vertrag bestaetigen (server/lib/fiaon-zustimmung.ts).
const ZustimmungPage = lazy(() => import("@/pages/zustimmung"));
// E-IT-D (08.10.2026, 4c): Unterlagen hochladen ohne Anmeldung — signierter Link aus der Akte (14 Tage).
const UnterlagenLinkPage = lazy(() => import("@/pages/unterlagen-link"));
// E-487 (09.11.2026): „Ihr Vorsorge-Überblick“ — persönlicher Link aus Maras Mail, ohne Anmeldung (Selbstbuchung beim Partner).
const VorsorgePage = lazy(() => import("@/pages/vorsorge"));
// Abschluss der Mitarbeiterzeit (13.09.2026): Kündigung lesen, Erhalt unterschreiben,
// Ausfertigung per Mail — ohne Login, der Token aus dem Login-Schirm ist der Ausweis.
const MitarbeiterAbschlussPage = lazy(() => import("@/pages/mitarbeiter-abschluss"));
const TerminAbsagenPage = lazy(() => import("@/pages/termin").then((m) => ({ default: m.TerminAbsagenPage })));
// Justins eigene Buchungsseite — ohne Token, höchstens drei Zeiten je Tag (E-124).
const GruenderTerminPage = lazy(() => import("@/pages/gruender-termin"));
const AbmeldenPage = lazy(() => import("@/pages/abmelden"));
const AlsKundePage = lazy(() => import("@/pages/als-kunde"));
// Gesperrte Vertragsseite (26.08.2026) — Code, Eingabe im Text, Unterschrift.
const VereinbarungPage = lazy(() => import("@/pages/vereinbarung"));
// Datenraum der Schwarzott Capital Partners AG — eigenes CI, eigene Sitzung.
const ScpDatenraum = lazy(() => import("@/pages/scp-datenraum"));
// ══════════════════════════════════════════════════════════════════════════
// `pages/agent/heute.tsx` UND `pages/agent/meine-kunden.tsx` SIND WEG (19.08.2026)
//
// Beide hingen an KEINER Route mehr: `/agent/heute` leitet seit dem 05.08. auf
// `/agent/start` um, `/agent/meine-kunden` auf `/agent/kunden`. `heute.tsx` war
// hier noch lazy importiert — ein Import ohne Route, also toter Code mit
// Verwechslungsgefahr.
//
// Das ist die Falle, die AGENTS.md zweimal beschreibt: Am 25.08. wurden ein
// Knopf und eine Notizpflicht in `kunden.tsx` gebaut, während `/agent/kunden`
// längst `kunden-neu.tsx` zeigte. Genau dieser Fix wurde beim Aufräumen am
// 28.08. mitgelöscht — und „Erreicht – Sonstiges" ein drittes Mal gemeldet.
//
// `heute.tsx` trug eine eigene Fassung der Ergebnisliste (sieben Werte). Wer
// dort gesucht hätte, hätte sie gefunden und geändert — ohne Wirkung.
// `scripts/pruef-ergebnis-eine-liste.ts` hält die Zahl der Fassungen jetzt fest.
// ══════════════════════════════════════════════════════════════════════════
const AgentStartPage = lazy(() => import("@/pages/agent/start"));
const AgentKundenNeuPage = lazy(() => import("@/pages/agent/kunden-neu"));
const AdminTerminePage = lazy(() => import("@/pages/admin-termine"));
const AdminSchulungPage = lazy(() => import("@/pages/admin-schulung"));
const AgentSpacePage = lazy(() => import("@/pages/agent/space"));
const AdminTeamZentralePage = lazy(() => import("@/pages/admin-team-zentrale"));
const MailZentralePage = lazy(() => import("@/pages/mail-zentrale"));
const AgentVertriebPage = lazy(() => import("@/pages/agent/vertrieb"));
const AgentVerdienstPage = lazy(() => import("@/pages/agent/verdienst"));
const AgentGehaltPage = lazy(() => import("@/pages/agent/gehalt"));
const AgentFlurPage = lazy(() => import("@/pages/agent/flur"));
const AgentSchreibtischPage = lazy(() => import("@/pages/agent/schreibtisch"));
const AgentArbeitszeitenPage = lazy(() => import("@/pages/agent/arbeitszeiten"));
// Office-Räume (23.08.2026, Plan §4): native dunkle Räume; alte Seiten bleiben unter -alt erreichbar
const AgentCalendarPage = lazy(() => import("@/pages/agent/calendar"));
const AgentTasksPage = lazy(() => import("@/pages/agent/tasks"));
const AgentTicketsPage = lazy(() => import("@/pages/agent/tickets"));
const AgentFeedPage = lazy(() => import("@/pages/agent/feed"));
const AgentWalletPage = lazy(() => import("@/pages/agent/wallet"));
const AgentCollectionsPage = lazy(() => import("@/pages/agent/collections"));
// 07.09.2026 (Daniel): Inbox abgeschafft — Seite bleibt im Repo, Route leitet auf /agent.
const AgentMorePage = lazy(() => import("@/pages/agent/more"));
const AgentSpaceNeuPage = lazy(() => import("@/pages/agent/space-neu")); // Team-Feed neu (Justin 24.08.)
const AgentAssistentPage = lazy(() => import("@/pages/agent/assistent")); // FIAON Copilot (30.08.)
const AgentOnboardingRaumPage = lazy(() => import("@/pages/agent/onboarding-raum")); // E-051
const AgentBestandPage = lazy(() => import("@/pages/agent/bestand")); // E-050 Portfolio-Raum
const ChefPage = lazy(() => import("@/pages/chef")); // E-053 Chefbüro
const BuchhaltungPage = lazy(() => import("@/pages/banking")); // E-228 FIAON Banking (vorher E-227 Buchhaltung)
const AgentPraesentationPage = lazy(() => import("@/pages/agent/praesentation")); // E-054
const AgentPipelinePage = lazy(() => import("@/pages/agent/pipeline"));
const AgentTagesberichtPage = lazy(() => import("@/pages/agent/tagesbericht"));
const AgentToolsPage = lazy(() => import("@/pages/agent/tools/index"));
const AgentPaketfinderPage = lazy(() => import("@/pages/agent/tools/paketfinder"));
const AgentGespraechPage = lazy(() => import("@/pages/agent/tools/gespraech"));
const AgentRechtPage = lazy(() => import("@/pages/agent/tools/recht"));
const AgentTagescheckPage = lazy(() => import("@/pages/agent/tools/tagescheck"));
const AgentAcademyPage = lazy(() => import("@/pages/agent/academy"));
const AgentKundenbereichNeuPage = lazy(() => import("@/pages/agent/kundenbereich-neu"));
const AgentAcademyNeuPage = lazy(() => import("@/pages/agent/academy/index")); // Ausbildung (E-040)
const AgentSchulungPage = lazy(() => import("@/pages/agent/schulung"));
const AdminAgentPortalPage = lazy(() => import("@/pages/admin-agent-portal"));
const AdminLeadsPage = lazy(() => import("@/pages/admin-leads"));
const AdminFinanzenPage = lazy(() => import("@/pages/admin-finanzen"));
const AdminKontoabgleichPage = lazy(() => import("@/pages/admin-kontoabgleich"));
const AdminVerbuchungPage = lazy(() => import("@/pages/admin-verbuchung"));
const AdminPersonenPage = lazy(() => import("@/pages/admin-personen"));
const AdminChangelogPage = lazy(() => import("@/pages/admin-changelog"));
const AdminDiagnosePage = lazy(() => import("@/pages/admin-diagnose"));
const AdminDublettenPage = lazy(() => import("@/pages/admin-dubletten"));
const AdminKuendigungenPage = lazy(() => import("@/pages/admin-kuendigungen"));
const AdminInvestorenPage = lazy(() => import("@/pages/admin-investoren"));
const AdminBuchhaltungPage = lazy(() => import("@/pages/admin-buchhaltung"));
const AdminVertraegePage = lazy(() => import("@/pages/admin-vertraege"));
const AdminFahrplanPage = lazy(() => import("@/pages/admin-fahrplan"));
const AdminKarteiPage = lazy(() => import("@/pages/admin-kartei"));
const AdminAuszahlungenPage = lazy(() => import("@/pages/admin-auszahlungen"));
const AdminAufgabenPage = lazy(() => import("@/pages/admin-aufgaben"));
const AdminTodoPage = lazy(() => import("@/pages/admin-todo"));
// Die neue Website (22.08.2026): Startseite + fünf Seiten für Investoren, Presse, Datenraum, Partner, Karriere.
const SiteInvestoren = lazy(() => import("@/pages/site/investoren"));
const AgentFirmenPage = lazy(() => import("@/pages/agent/firmen"));
// FIAON Global im Office (17.09.2026, E-188): Liste und Akte der Global-Aufträge —
// das Werkzeug der zuständigen Person. Zugriff entscheidet der Server (403 für alle anderen).
const AgentGlobalPage = lazy(() => import("@/pages/agent/global"));
const AgentGlobalAktePage = lazy(() => import("@/pages/agent/global-akte"));
// E-554 (08.12.2026): Back Office (alle laufenden Global-Aufträge) und offene Angebote mit Kontakt-Ergebnis.
const AgentBackofficePage = lazy(() => import("@/pages/agent/backoffice"));
const AgentGlobalAngebotePage = lazy(() => import("@/pages/agent/global-angebote"));
const SiteDatenraum = lazy(() => import("@/pages/site/datenraum"));
// E-489 (09.11.2026): der Datenraum für Investoren — Einladungscode, Vereinbarung unterzeichnen, Unterlagen je Projekt.
const DatenraumZugangPage = lazy(() => import("@/pages/datenraum-zugang"));
const SitePartner = lazy(() => import("@/pages/site/partner"));
const SiteKarriere = lazy(() => import("@/pages/site/karriere"));
const SiteTeam = lazy(() => import("@/pages/site/team"));
const SiteDemo = lazy(() => import("@/pages/site/demo"));
const SiteRatgeber = lazy(() => import("@/pages/site/ratgeber"));
const SiteKontakt = lazy(() => import("@/pages/site/kontakt"));
const SitePreise = lazy(() => import("@/pages/site/preise"));
// 17.09.2026 (E-188): FIAON Global IST /business. Der Entwurf unter /global
// (15.09.) und der alte Business-Antrag (/business-antrag, Monatsabos) sind
// ersetzt; beide Adressen leiten weiter.
// E-509 (12.11.2026): /business/start ist der Konfigurator des einen Produkts. Der frühere Direktkauf mit Paketwahl
// (pages/business-start.tsx, E-188) ist nicht mehr geroutet.
const BusinessStartPage = lazy(() => import("@/pages/site/global-konfigurator"));
// 19.09.2026 (E-191): FIAON Global — die Unterseiten und die Anzeigen-Landingpages.
// 23.12.2026 (E-629): Vorlage und Inhalt der einen Seite laden gleichzeitig — ein Fehler beim Inhalt hält die Vorlage nicht auf.
const GlobalSeitePage = lazy(async () => {
  const [vorlage] = await Promise.all([
    import("@/pages/site/global-seite"),
    import("@/lib/global-register").then((m) => m.seiteLaden(window.location.pathname)).catch(() => null),
  ]);
  return vorlage;
});
// E-635 (23.12.2026): Die Leistungsseiten der internationalen Unternehmensberatung haben eigene Bauteile (A-Stil). Welche
// Adresse dazugehört, sagt die kleine Liste shared/fiaon-felder/pfade.ts — erst dann lädt die passende Vorlage samt Inhalt.
const FeldSeitePage = lazy(async () => {
  const seite = await import("@/pages/site/feld-seite");
  await seite.feldSeiteLaden(window.location.pathname)?.catch(() => null);
  return seite;
});
function GlobalOderFeldPage() {
  const [pfad] = useLocation();
  return feldAusPfad(pfad) ? <FeldSeitePage /> : <GlobalSeitePage />;
}
// Auch hier die richtige Hälfte vor dem ersten Zeichnen holen (seiteVorladen).
GlobalOderFeldPage.vorladen = () => (feldAusPfad(window.location.pathname) ? FeldSeitePage : GlobalSeitePage).vorladen();
// 19.09.2026 (E-196): /business/privatpersonen ist eine Startseite, keine Registerseite mehr.
const BusinessPrivatPage = lazy(() => import("@/pages/site/business-privat"));
const GlobalLandingPage = lazy(() => import("@/pages/site/global-lp"));
const GlobalWiderrufPage = lazy(() => import("@/pages/site/global-recht").then((m) => ({ default: m.GlobalWiderrufsbelehrungSeite })));
const GlobalMustervertragPage = lazy(() => import("@/pages/site/global-recht").then((m) => ({ default: m.GlobalMustervertragSeite })));
const BusinessAuftragPage = lazy(() => import("@/pages/business-auftrag"));
// E-423 (22.10.2026): der persönliche Zugang — Anmeldung mit Code, Zugang einrichten, Passwort vergessen, Übersicht.
const BusinessKontoPage = lazy(() => import("@/pages/business-konto"));
// 01.10.2026 (E-268): das persönliche Individualangebot — signierter Link, Annahme per Knopf.
const BusinessAngebotPage = lazy(() => import("@/pages/business-angebot"));
// E-599 (18.12.2026): „Ihr Prüfungsraum“ — Leads starten ihre Prüfung selbst (Link aus der Prüf-Mail).
const BusinessPruefungPage = lazy(() => import("@/pages/business-pruefung"));
const BusinessBereitPage = lazy(() => import("@/pages/business-bereit"));
const BusinessVorfuehrungPage = lazy(() => import("@/pages/business-vorfuehrung"));
// 17.11.2026: bisherige US-Gesellschaft löschen oder übertragen — die Weisung des Kunden nach der Annahme.
const BusinessBestehendeLlcPage = lazy(() => import("@/pages/business-bestehende-llc"));
// E-526 (17.11.2026): der Gründungsbogen — gemeinsame Seite und persönliche Seite je Gesellschafter (signierte Links).
const BusinessGruendungPage = lazy(() => import("@/pages/business-gruendung"));
// E-386 (16.10.2026): Partnerbereich der Kooperation — signierter Link ohne Anmeldung.
const KoopPartnerPage = lazy(() => import("@/pages/koop-partner"));
// E-388 (16.10.2026): Partner-Netzwerk für Privatkunden — Hub + fünf Bereiche, DE und EN (eine Komponente, der Pfad entscheidet).
const SitePartnerNetz = lazy(() => import("@/pages/site/partnernetz"));
// Englische Seiten (02.09.2026): eigene Adressen unter /en, dieselben Bausteine.
const SiteEnStart = lazy(() => import("@/pages/site/en-start"));
const SiteKreditkarte = lazy(() => import("@/pages/site/kreditkarte"));
// 14.10.2026: Konto und Karte mit der Partnerbank DKB — alle Vorteile, zweisprachig.
const SitePartnerbankDkb = lazy(() => import("@/pages/site/partnerbank-dkb"));
const SiteOesterreich = lazy(() => import("@/pages/site/oesterreich"));
const SiteSchweiz = lazy(() => import("@/pages/site/schweiz"));
const SiteSicherheit = lazy(() => import("@/pages/site/sicherheit"));
const WzLoeschfrist = lazy(() => import("@/pages/site/werkzeuge/loeschfrist"));
const WzInkassokosten = lazy(() => import("@/pages/site/werkzeuge/inkassokosten"));
const WzVerjaehrung = lazy(() => import("@/pages/site/werkzeuge/verjaehrung"));
// 02.09.2026 (E-080): zehn weitere Werkzeuge — Briefe, Fristen, Rechner.
const WzWiderspruch = lazy(() => import("@/pages/site/werkzeuge/widerspruch"));
// 02.09.2026 (E-083): sechs neue öffentliche Seiten aus dem Zehn-Seiten-Plan.
const SiteTermin = lazy(() => import("@/pages/site/termin"));
const SiteHilfe = lazy(() => import("@/pages/site/hilfe"));
const SiteVergleich = lazy(() => import("@/pages/site/vergleich"));
const SiteUeberUns = lazy(() => import("@/pages/site/ueber-uns"));
const SiteTransparenz = lazy(() => import("@/pages/site/transparenz"));
const SiteStatus = lazy(() => import("@/pages/site/status"));
const WzMahnbescheid = lazy(() => import("@/pages/site/werkzeuge/mahnbescheid"));
const WzRatenplan = lazy(() => import("@/pages/site/werkzeuge/ratenplan"));
const WzInkassoAntwort = lazy(() => import("@/pages/site/werkzeuge/inkasso-antwort"));
const WzBasiskonto = lazy(() => import("@/pages/site/werkzeuge/basiskonto"));
const WzPfaendungsrechner = lazy(() => import("@/pages/site/werkzeuge/pfaendungsrechner"));
const WzDispoRechner = lazy(() => import("@/pages/site/werkzeuge/dispo-rechner"));
const WzMahngebuehren = lazy(() => import("@/pages/site/werkzeuge/mahngebuehren"));
const WzKartenkosten = lazy(() => import("@/pages/site/werkzeuge/kartenkosten"));
const WzSchuldenplan = lazy(() => import("@/pages/site/werkzeuge/schuldenplan"));
// Acht neue Seiten (26.08.2026): Werkzeugbank, drei Rechner, vier SEO-Pfeiler.
const WerkzeugeHub = lazy(() => import("@/pages/site/werkzeuge-hub"));
const WzKreditrechner = lazy(() => import("@/pages/site/werkzeuge/kreditrechner"));
const WzUmschuldung = lazy(() => import("@/pages/site/werkzeuge/umschuldung"));
const WzSchuldenCheck = lazy(() => import("@/pages/site/werkzeuge/schulden-check"));
const KreditOhneSchufa = lazy(() => import("@/pages/site/kredit-ohne-schufa"));
const SchufaEintragLoeschen = lazy(() => import("@/pages/site/schufa-eintrag-loeschen"));
const BonitaetVerbessern = lazy(() => import("@/pages/site/bonitaet-verbessern"));
const AuskunfteienSeite = lazy(() => import("@/pages/site/auskunfteien"));
// Die zehn Themenseiten (SEO/SEA, 30.08.2026) — Pfeiler + Glossar-Hub.
const SchufaScoreVerstehen = lazy(() => import("@/pages/site/schufa-score-verstehen"));
const BonitaetsauskunftBeantragen = lazy(() => import("@/pages/site/bonitaetsauskunft-beantragen"));
// 25.09.2026 (E-241): die Seitenfamilie der Bonitätsauskunft — Übersicht, drei Länder,
// Unternehmen, Ablauf, Handlungsplan, Fragen (client/src/pages/site/bonitaetsauskunft/).
const BaUebersicht = lazy(() => import("@/pages/site/bonitaetsauskunft/index"));
const BaDeutschland = lazy(() => import("@/pages/site/bonitaetsauskunft/schufa"));
const BaOesterreich = lazy(() => import("@/pages/site/bonitaetsauskunft/oesterreich"));
const BaSchweiz = lazy(() => import("@/pages/site/bonitaetsauskunft/schweiz"));
const BaUnternehmen = lazy(() => import("@/pages/site/bonitaetsauskunft/unternehmen"));
const BaAblauf = lazy(() => import("@/pages/site/bonitaetsauskunft/ablauf"));
const BaHandlungsplan = lazy(() => import("@/pages/site/bonitaetsauskunft/handlungsplan"));
const BaFragen = lazy(() => import("@/pages/site/bonitaetsauskunft/fragen"));
const InkassoBriefErhalten = lazy(() => import("@/pages/site/inkasso-brief-erhalten"));
const EintragVerjaehrung = lazy(() => import("@/pages/site/eintrag-verjaehrung"));
const GirokontoTrotzNegativerBonitaet = lazy(() => import("@/pages/site/girokonto-trotz-negativer-bonitaet"));
const RatenzahlungUndBonitaet = lazy(() => import("@/pages/site/ratenzahlung-und-bonitaet"));
const SelbstauskunftCheckliste = lazy(() => import("@/pages/site/selbstauskunft-checkliste"));
const SchufaNeutralAnfragen = lazy(() => import("@/pages/site/schufa-neutral-anfragen"));
const FiaonErfahrungen = lazy(() => import("@/pages/site/fiaon-erfahrungen"));
// 28.10.2026 (E-445): „Ist FIAON seriös? Die Fakten“ — DE und EN.
const IstFiaonSerioes = lazy(() => import("@/pages/site/ist-fiaon-serioes"));
// 25.11.2026 (E-530): die Personenseite des Gründers — DE und EN, im Rahmen von FIAON Global.
const JustinSchwarzottSeite = lazy(() => import("@/pages/site/justin-schwarzott"));
const GlossarBonitaet = lazy(() => import("@/pages/site/glossar-bonitaet"));
const WzKartenCheck = lazy(() => import("@/pages/site/werkzeuge/karten-check"));
const WzSpielraum = lazy(() => import("@/pages/site/werkzeuge/spielraum"));
const SitePrivatkunden = lazy(() => import("@/pages/site/privatkunden"));
const SiteEintragPruefen = lazy(() => import("@/pages/site/werkzeuge/eintrag-pruefen"));
const SiteSelbstauskunft = lazy(() => import("@/pages/site/werkzeuge/selbstauskunft"));
const SiteRatgeberArtikel = lazy(() => import("@/pages/site/ratgeber-artikel"));
const AdminRatgeberPage = lazy(() => import("@/pages/admin-ratgeber"));
const DemoKundenbereich = lazy(() => import("@/pages/demo-kundenbereich"));

// Paket N1: JEDE /admin-Seite läuft in der AdminShell (Sidebar, Breadcrumb,
// Zurück, Cmd+K). Serverseitige Guards bleiben unberührt.
//
// Die Admin-Seiten werden per `lazy` erst beim Aufruf geladen. Vorher lagen
// alle 28 im Haupt-Bundle — ein Agent auf dem Handy hat damit den kompletten
// Admin-Bereich mitgeladen, den er nie zu Gesicht bekommt.

/** E-315: merkt je Tab, ob man zuletzt im Office oder im Chefbüro war — die Tür /akte/… bleibt dann im selben Bereich. */
function BereichMerker() {
  const [pfad] = useLocation();
  useEffect(() => { bereichMerken(pfad); }, [pfad]);
  return null;
}
/**
 * E-378: die eigene Besuchermessung — je Seitenwechsel eine Meldung, ohne Cookie und ohne Speicher im Browser
 * (lib/besuch.ts). Hier im Rahmen und nicht in den Seiten: Keine Seite (auch /start nicht) muss dafür etwas tun.
 */
function BesuchMesser() {
  const [pfad] = useLocation();
  useEffect(() => { besuchSeitenwechsel(pfad); }, [pfad]);
  return null;
}
function admin(Component: ComponentType) {
  return () => (
    <AdminUmzug>
      <AdminShell>
        <Component />
      </AdminShell>
    </AdminUmzug>
  );
}

/** Dezenter Platzhalter, solange ein nachgeladener Seitenteil unterwegs ist. */
// Der Lade-Bildschirm beim Seitenwechsel (Justin 23.08.): kein graues Gerippe
// mehr, sondern unsere Weltkugel — dunkel, Glas, ein Satellit auf der Bahn.
// Bewusst reines CSS (keine three.js-Szene): Er erscheint für Sekundenbruchteile
// und darf selbst nichts laden müssen.
//
// 24.09.2026: Hell, wo die Seite hell ist — FIAON Global (Kanzlei) und die
// hellen Rechtstexte. Vorher stand zwischen dem hellen Vorab-HTML bzw. zwei
// hellen Business-Seiten für einen Augenblick die dunkle Weltkugel.
// 25.09.2026 (E-241): /bonitaet ist keine helle Seite mehr, sondern die Weiterleitung auf die dunkle Übersicht.
// 06.10.2026 (E-287): Die Weltkugel ist abgelöst. Zwei Welten, zwei Motive aus Justins Wahl: „Riffelglas“
// (Privat) und „Fassade“ (FIAON Global, Business-Adressen; seit 29.10.2026 „Flüssiges Glas“) — shared/fiaon-startbuehne.ts. Derselbe Bildschirm
// steht beim ersten Aufruf ab dem ersten Byte (Startbühne in index.html). Eine Quelle für beide.
function SeiteLaedt({ pfad }: { pfad: string }) {
  // E-567: Im Office zeigt der Lader das Standbild des hellen Rahmens (gleiche Leiste, ruhige Fläche) statt der
  // dunklen Bühne — der Raumwechsel blitzt nicht mehr (OfficeStandbild.tsx). Ohne Standbild: wie bisher.
  if (hatStandbild(pfad)) return <OfficeStandbild pfad={pfad} />;
  // E-645 (25.12.2026): Die Leistungsseiten beginnen dunkel, darum dort dasselbe Glas in Nachtblau (shared/fiaon-startbuehne-nacht.ts).
  const feld = feldAusPfad(pfad);
  const m = feld ? nachtMotiv(feld.sprache) : buehnenMotiv(pfad, typeof window !== "undefined" ? window.location.search : "");
  return <div className={`${m.klasse} lader`} role="status" aria-label={m.aria} dangerouslySetInnerHTML={{ __html: m.innen }} />;
}

/**
 * Nimmt die Startbühne aus index.html weg — erst, wenn die erste Seite wirklich steht: Diese Komponente
 * sitzt IN der Suspense-Grenze und wird erst eingehängt, wenn die Seite geladen ist. Mindestens so lange,
 * wie das Motiv für seinen Auftakt braucht. Dann bekommt die Wurzel des sichtbaren Motivs „weg“ (sein
 * eigener Ausgang öffnet die Seite), danach wird die Hülle entfernt. Holt eine Seite erst noch ihre Daten, hält sie die Bühne
 * so lange fest (lib/startbuehne.ts), höchstens sechs Sekunden.
 */
let startbuehneWeg = false;
function StartbuehneWeg() {
  useEffect(() => {
    if (startbuehneWeg) return;
    startbuehneWeg = true;
    const huelle = document.getElementById("fi-start");
    if (!huelle) return;
    const motiv = buehnenMotiv(window.location.pathname, window.location.search);
    startbuehneWennFrei(() => {
      const rest = Math.max(0, buehneMindestensMs(motiv) - performance.now());
      window.setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(() => {
        huelle.classList.add("zu");
        huelle.querySelectorAll(".lader").forEach((l) => l.classList.add("weg"));
        document.documentElement.classList.remove("ld-an");
        window.setTimeout(() => huelle.remove(), 950);
      })), rest);
    });
  }, []);
  return null;
}

// ── E-567 (22.12.2026): ALTE „-alt“-SEITEN FÜHREN IN DEN NEUEN RAUM ──────────────
// Jede Funktion der alten Seite steht im neuen Raum (Abgleich: 10_Nacharbeit/…/alt-seiten-umleitungsplan.json).
// Die Dateien bleiben im Repository (space.tsx und mail-zentrale.tsx laufen weiter unter /admin/…). Suchteil (?…) und
// Sprungmarke (#…) gehen mit — ein Lesezeichen wie /agent/kalender-alt?person=12 landet genau dort. `replace`: Die alte
// Adresse verschwindet aus dem Verlauf, der Zurück-Knopf führt nicht wieder in die Umleitung.
function AltSeiteWeiter({ nach }: { nach: string }) {
  const rest = typeof window !== "undefined" ? `${window.location.search}${window.location.hash}` : "";
  return <Redirect to={`${nach}${rest}`} replace />;
}

/** Alle Wege der Anwendung. Eine reine Funktion ohne Haken: seiteVorladen() (unten) sucht darin die Seite zur Adresse. */
const wege = () => (
    <Switch>
      {/* 29.10.2026 (E-461, Justin: „wenn man fiaon.com aufmacht sollte Business kommen nicht mehr Privat“):
          / und /en sind FIAON Global, die Privat-Startseite zieht auf /privat und /en/private. /business und
          /en/business leitet der Server dauerhaft (301) auf / und /en; die Unterseiten /business/… bleiben. */}
      <Route path="/" component={BusinessPage} />
      <Route path="/privat" component={FiaonHome} />
      <Route path="/investoren" component={SiteInvestoren} />
      <Route path="/presse"><Redirect to="/business/presse" replace /></Route>
      <Route path="/datenraum" component={SiteDatenraum} />
      <Route path="/datenraum/zugang" component={DatenraumZugangPage} />
      <Route path="/datenraum/raum" component={DatenraumZugangPage} />
      <Route path="/partner" component={SitePartner} />
      <Route path="/karriere" component={SiteKarriere} />
      <Route path="/team" component={SiteTeam} />
      <Route path="/demo" component={SiteDemo} />
      <Route path="/ratgeber" component={SiteRatgeber} />
      <Route path="/kontakt" component={SiteKontakt} />
      <Route path="/preise" component={SitePreise} />
      {/* Englisch (02.09.2026): /en und /en/pricing — die Seite liest ihre Sprache aus der Adresse. */}
      <Route path="/en" component={BusinessPage} />
      <Route path="/en/private" component={SiteEnStart} />
      <Route path="/en/pricing" component={SitePreise} />
      <Route path="/en/what-is-fiaon" component={WasIstFiaonPage} />
      <Route path="/en/personal" component={SitePrivatkunden} />
      <Route path="/en/business"><Redirect to="/en" /></Route>
      <Route path="/en/business/start" component={BusinessStartPage} />
      <Route path="/en/business/auftrag/:ref?" component={BusinessAuftragPage} />
      <Route path="/en/business/login" component={BusinessKontoPage} />
      <Route path="/en/business/forgot-password" component={BusinessKontoPage} />
      <Route path="/en/business/access" component={BusinessKontoPage} />
      <Route path="/en/business/account" component={BusinessKontoPage} />
      <Route path="/en/business/widerrufsbelehrung" component={GlobalWiderrufPage} />
      <Route path="/en/business/mustervertrag" component={GlobalMustervertragPage} />
      {/* 24.09.2026 (E-234): die englischen Unterseiten — NACH start/auftrag/widerrufsbelehrung/mustervertrag, sonst schluckt :slug sie. */}
      <Route path="/en/business/private-individuals" component={BusinessPrivatPage} />
      <Route path="/en/business/knowledge/:slug" component={GlobalSeitePage} />
      <Route path="/en/business/:slug" component={GlobalOderFeldPage} />
      <Route path="/en/credit-card" component={SiteKreditkarte} />
      <Route path="/en/partner-bank-dkb" component={SitePartnerbankDkb} />
      <Route path="/en/about" component={SiteUeberUns} />
      <Route path="/en/team" component={SiteTeam} />
      <Route path="/en/contact" component={SiteKontakt} />
      <Route path="/en/book-a-call" component={SiteTermin} />
      <Route path="/en/compare" component={SiteVergleich} />
      <Route path="/en/security" component={SiteSicherheit} />
      <Route path="/en/transparency" component={SiteTransparenz} />
      <Route path="/en/help" component={SiteHilfe} />
      <Route path="/en/how-fiaon-works" component={FiaonErfahrungen} />
      <Route path="/en/is-fiaon-legit" component={IstFiaonSerioes} />
      <Route path="/en/justin-schwarzott" component={JustinSchwarzottSeite} />
      <Route path="/en/strengthen-your-credit-file" component={BonitaetVerbessern} />
      <Route path="/en/loans-without-schufa" component={KreditOhneSchufa} />
      <Route path="/en/credit-bureaus" component={AuskunfteienSeite} />
      <Route path="/en/austria" component={SiteOesterreich} />
      <Route path="/en/switzerland" component={SiteSchweiz} />
      <Route path="/en/schufa-score" component={SchufaScoreVerstehen} />
      <Route path="/en/request-your-credit-report" component={BonitaetsauskunftBeantragen} />
      <Route path="/en/debt-collection-letter" component={InkassoBriefErhalten} />
      <Route path="/en/entries-and-limitation" component={EintragVerjaehrung} />
      <Route path="/en/current-account-despite-poor-credit" component={GirokontoTrotzNegativerBonitaet} />
      <Route path="/en/instalments-and-credit-file" component={RatenzahlungUndBonitaet} />
      <Route path="/en/reading-your-credit-report" component={SelbstauskunftCheckliste} />
      <Route path="/en/schufa-neutral-enquiries" component={SchufaNeutralAnfragen} />
      <Route path="/en/delete-a-schufa-entry" component={SchufaEintragLoeschen} />
      <Route path="/en/credit-glossary" component={GlossarBonitaet} />
      <Route path="/en/how-the-platform-works" component={PlattformKonzeptPage} />
      <Route path="/en/tools/basic-account" component={WzBasiskonto} />
      <Route path="/en/tools/card-costs" component={WzKartenkosten} />
      <Route path="/en/tools/debt-free-plan" component={WzSchuldenplan} />
      <Route path="/en/tools/overdraft-calculator" component={WzDispoRechner} />
      <Route path="/en/tools/attachment-calculator" component={WzPfaendungsrechner} />
      <Route path="/en/tools/deletion-request" component={WzWiderspruch} />
      <Route path="/en/tools/court-payment-order" component={WzMahnbescheid} />
      <Route path="/en/tools/reply-to-debt-collector" component={WzInkassoAntwort} />
      <Route path="/en/tools/reminder-fees" component={WzMahngebuehren} />
      <Route path="/en/tools/instalment-plan" component={WzRatenplan} />
      <Route path="/en/tools" component={WerkzeugeHub} />
      <Route path="/en/status" component={SiteStatus} />
      <Route path="/en/careers" component={SiteKarriere} />
      <Route path="/en/partners" component={SitePartner} />
      <Route path="/en/press"><Redirect to="/en/business/press" replace /></Route>
      <Route path="/en/tools/deletion-deadline" component={WzLoeschfrist} />
      <Route path="/en/tools/limitation-check" component={WzVerjaehrung} />
      <Route path="/en/tools/debt-collection-costs" component={WzInkassokosten} />
      <Route path="/en/tools/check-my-entry" component={SiteEintragPruefen} />
      <Route path="/en/tools/request-your-data-copy" component={SiteSelbstauskunft} />
      <Route path="/en/tools/loan-calculator" component={WzKreditrechner} />
      <Route path="/en/tools/debt-consolidation" component={WzUmschuldung} />
      <Route path="/en/tools/debt-check" component={WzSchuldenCheck} />
      <Route path="/en/tools/monthly-headroom" component={WzSpielraum} />
      <Route path="/en/tools/card-check" component={WzKartenCheck} />
      <Route path="/kreditkarte" component={SiteKreditkarte} />
      <Route path="/partnerbank-dkb" component={SitePartnerbankDkb} />
      <Route path="/oesterreich" component={SiteOesterreich} />
      <Route path="/schweiz" component={SiteSchweiz} />
      <Route path="/sicherheit" component={SiteSicherheit} />
      <Route path="/werkzeuge/loeschfrist" component={WzLoeschfrist} />
      <Route path="/werkzeuge/inkassokosten" component={WzInkassokosten} />
      <Route path="/werkzeuge/verjaehrung" component={WzVerjaehrung} />
      <Route path="/werkzeuge/widerspruch" component={WzWiderspruch} />
      <Route path="/termin" component={SiteTermin} />
      <Route path="/hilfe" component={SiteHilfe} />
      <Route path="/vergleich" component={SiteVergleich} />
      <Route path="/ueber-uns" component={SiteUeberUns} />
      <Route path="/transparenz" component={SiteTransparenz} />
      <Route path="/status" component={SiteStatus} />
      <Route path="/werkzeuge/mahnbescheid" component={WzMahnbescheid} />
      <Route path="/werkzeuge/ratenplan" component={WzRatenplan} />
      <Route path="/werkzeuge/inkasso-antwort" component={WzInkassoAntwort} />
      <Route path="/werkzeuge/basiskonto" component={WzBasiskonto} />
      <Route path="/werkzeuge/pfaendungsrechner" component={WzPfaendungsrechner} />
      <Route path="/werkzeuge/dispo-rechner" component={WzDispoRechner} />
      <Route path="/werkzeuge/mahngebuehren" component={WzMahngebuehren} />
      <Route path="/werkzeuge/kartenkosten" component={WzKartenkosten} />
      <Route path="/werkzeuge/schuldenplan" component={WzSchuldenplan} />
      <Route path="/werkzeuge" component={WerkzeugeHub} />
      <Route path="/werkzeuge/kreditrechner" component={WzKreditrechner} />
      <Route path="/werkzeuge/umschuldung" component={WzUmschuldung} />
      <Route path="/werkzeuge/schulden-check" component={WzSchuldenCheck} />
      <Route path="/kredit-ohne-schufa" component={KreditOhneSchufa} />
      <Route path="/schufa-eintrag-loeschen" component={SchufaEintragLoeschen} />
      <Route path="/bonitaet-verbessern" component={BonitaetVerbessern} />
      <Route path="/auskunfteien" component={AuskunfteienSeite} />
      <Route path="/schufa-score-verstehen" component={SchufaScoreVerstehen} />
      <Route path="/bonitaetsauskunft-beantragen" component={BonitaetsauskunftBeantragen} />
      <Route path="/bonitaetsauskunft" component={BaUebersicht} />
      <Route path="/bonitaetsauskunft/schufa" component={BaDeutschland} />
      <Route path="/bonitaetsauskunft/oesterreich" component={BaOesterreich} />
      <Route path="/bonitaetsauskunft/schweiz" component={BaSchweiz} />
      <Route path="/bonitaetsauskunft/unternehmen" component={BaUnternehmen} />
      <Route path="/bonitaetsauskunft/ablauf" component={BaAblauf} />
      <Route path="/bonitaetsauskunft/handlungsplan" component={BaHandlungsplan} />
      <Route path="/bonitaetsauskunft/fragen" component={BaFragen} />
      <Route path="/inkasso-brief-erhalten" component={InkassoBriefErhalten} />
      <Route path="/eintrag-verjaehrung" component={EintragVerjaehrung} />
      <Route path="/girokonto-trotz-negativer-bonitaet" component={GirokontoTrotzNegativerBonitaet} />
      <Route path="/ratenzahlung-und-bonitaet" component={RatenzahlungUndBonitaet} />
      <Route path="/selbstauskunft-checkliste" component={SelbstauskunftCheckliste} />
      <Route path="/schufa-neutral-anfragen" component={SchufaNeutralAnfragen} />
      <Route path="/fiaon-erfahrungen" component={FiaonErfahrungen} />
      <Route path="/ist-fiaon-serioes" component={IstFiaonSerioes} />
      <Route path="/justin-schwarzott" component={JustinSchwarzottSeite} />
      <Route path="/glossar-bonitaet" component={GlossarBonitaet} />
      <Route path="/werkzeuge/karten-check" component={WzKartenCheck} />
      <Route path="/werkzeuge/spielraum" component={WzSpielraum} />
      <Route path="/werkzeuge/eintrag-pruefen" component={SiteEintragPruefen} />
      <Route path="/werkzeuge/selbstauskunft" component={SiteSelbstauskunft} />
      <Route path="/ratgeber/:slug" component={SiteRatgeberArtikel} />
      <Route path="/demo/kundenbereich" component={DemoKundenbereich} />
      <Route path="/demo/produkt" component={MeinBereichPage} />
      <Route path="/start" component={StartPage} />
      <Route path="/karte-sichern" component={StartPage} />
      <Route path="/business"><Redirect to="/" /></Route>
      <Route path="/business/start" component={BusinessStartPage} />
      <Route path="/business/auftrag/:ref?" component={BusinessAuftragPage} />
      <Route path="/business/login" component={BusinessKontoPage} />
      <Route path="/business/passwort-vergessen" component={BusinessKontoPage} />
      <Route path="/business/zugang" component={BusinessKontoPage} />
      <Route path="/business/konto" component={BusinessKontoPage} />
      <Route path="/business/angebot/:token/bestehende-gesellschaft" component={BusinessBestehendeLlcPage} />
      <Route path="/business/angebot/:token" component={BusinessAngebotPage} />
      <Route path="/business/pruefung/:token" component={BusinessPruefungPage} />
      <Route path="/business/bereit">{() => <BusinessBereitPage />}</Route>
      <Route path="/business/vorfuehrung/:key" component={BusinessVorfuehrungPage} />
      <Route path="/business/gruendung/:bt/m/:mt" component={BusinessGruendungPage} />
      <Route path="/business/gruendung/:bt" component={BusinessGruendungPage} />
      <Route path="/partner/:token" component={KoopPartnerPage} />
      <Route path="/partnernetzwerk" component={SitePartnerNetz} />
      <Route path="/partnernetzwerk/vorsorge" component={SitePartnerNetz} />
      <Route path="/partnernetzwerk/recht" component={SitePartnerNetz} />
      <Route path="/partnernetzwerk/steuern" component={SitePartnerNetz} />
      <Route path="/partnernetzwerk/energie" component={SitePartnerNetz} />
      <Route path="/partnernetzwerk/telekommunikation" component={SitePartnerNetz} />
      <Route path="/en/partner-network" component={SitePartnerNetz} />
      <Route path="/en/partner-network/financial-planning" component={SitePartnerNetz} />
      <Route path="/en/partner-network/legal" component={SitePartnerNetz} />
      <Route path="/en/partner-network/tax" component={SitePartnerNetz} />
      <Route path="/en/partner-network/energy" component={SitePartnerNetz} />
      <Route path="/en/partner-network/telecoms" component={SitePartnerNetz} />
      <Route path="/business/lp/:slug" component={GlobalLandingPage} />
      <Route path="/business/widerrufsbelehrung" component={GlobalWiderrufPage} />
      <Route path="/business/mustervertrag" component={GlobalMustervertragPage} />
      <Route path="/business/privatpersonen" component={BusinessPrivatPage} />
      <Route path="/business/wissen/:slug" component={GlobalSeitePage} />
      <Route path="/business/:slug" component={GlobalOderFeldPage} />
      <Route path="/global"><Redirect to="/" /></Route>
      <Route path="/privatkunden" component={SitePrivatkunden} />
      <Route path="/antrag" component={AntragPage} />
      <Route path="/antrag-neu" component={AntragNeuPage} />
      <Route path="/business-antrag"><Redirect to="/business/start" /></Route>
      <Route path="/login" component={LoginPage} />
      <Route path="/app/login" component={AppLogin} />
      <Route path="/app/unterschrift/:token" component={AppUnterschrift} />
      {/* wouter 3: `*?` = alles unterhalb von /app, auch /app selbst. Die Reiter
          (/app/weg, /app/demo/weg …) liest die Seite selbst aus der Adresse. */}
      <Route path="/app/*?" component={AppBereich} />
      {/* Seit 22.08.2026 (E-013): /dashboard IST der neue Bereich. Das alte Dashboard
          bleibt unter /dashboard-alt erreichbar, bis die letzten Funktionen (KYC-
          Prüfansicht, Bank-Anleitungen) in den neuen Bereich gewandert sind. */}
      <Route path="/dashboard" component={MeinBereichPage} />
      <Route path="/mein-bereich" component={MeinBereichPage} />
      <Route path="/dashboard-alt" component={DashboardPage} />
      {/* Nach der Anmeldung landet auch der Vorgesetzte im SPACE — dort steht,
          was das Haus heute gemacht hat. Das Dashboard bleibt als eigener
          Punkt erreichbar: /admin/dashboard. */}
      <Route path="/admin" component={() => <Umleitung nach="/admin/space" />} />
      <Route path="/admin/dashboard" component={admin(AdminHubPage)} />
      <Route path="/admin/ratgeber" component={admin(AdminRatgeberPage)} />
      {/* ── UMGEZOGEN (09.08.2026) ────────────────────────────────────
          „Anträge & KYC" ist in der Kunden-Zentrale aufgegangen. Der Filter
          „KYC zu prüfen" zeigt genau die Arbeit, für die es die Seite gab. */}
      <Route path="/admin/database" component={() => <Umleitung nach="/admin/kunden?kycOffen=1" />} />
      <Route path="/admin/kunden" component={admin(AdminKundenPage)} />
      {/* E-315: Die alte Verwaltungsakte führt in die EINE Akte (Kennung reist mit). */}
      <Route path="/admin/kunde/:id">{(p: { id?: string }) => <Redirect to={`/akte/${encodeURIComponent(decodeURIComponent(p?.id ?? ""))}`} replace />}</Route>
      <Route path="/admin/zahlungen" component={admin(AdminZahlungenPage)} />
      {/* Eigene Seite: Auszahlungen an Mitarbeiter waren vorher eine Sektion der
          Zahlungszentrale — zwei Geldrichtungen in einer Ansicht. */}
      <Route path="/admin/auszahlungen" component={admin(AdminAuszahlungenPage)} />
      {/* Notizen und Aufgaben an Personen — eigene und ans Team vergebene. */}
      <Route path="/admin/aufgaben" component={admin(AdminAufgabenPage)} />
      {/* Justins eigene Liste — was nur der Betreiber tun kann (E-025). */}
      <Route path="/admin/todo" component={admin(AdminTodoPage)} />
      <Route path="/admin/finanzen" component={admin(AdminFinanzenPage)} />
      <Route path="/admin/kontoabgleich" component={admin(AdminKontoabgleichPage)} />
      <Route path="/admin/verbuchung" component={admin(AdminVerbuchungPage)} />
      {/* „Kunden & Zuordnung" war eine reine Lesesicht auf Mehrfach-
          Zuständigkeiten — das ist jetzt der Dubletten-Filter. */}
      <Route path="/admin/personen" component={() => <Umleitung nach="/admin/kunden?dubletten=1" />} />
      {/* Die Lead-LISTE steht in der Zentrale unter Stufe C. Die
          Nachfass-Automatik (Sendefenster, Bulk-Versand, Verteilung, Import)
          bleibt vollständig erhalten und liegt unter /admin/lead-automatik —
          sie wegzuwerfen wäre kein Aufräumen, sondern ein Verlust. */}
      <Route path="/admin/leads" component={() => <Umleitung nach="/admin/kunden?stufe=C" />} />
      <Route path="/admin/lead-automatik" component={admin(AdminLeadsPage)} />
      <Route path="/admin/dubletten" component={admin(AdminDublettenPage)} />
      {/* Kündigungen sind ein Filter, keine Seite. Die Bearbeitung selbst
          (bestätigen/ablehnen) liegt in der Akte. */}
      <Route path="/admin/kuendigungen" component={() => <Umleitung nach="/admin/kunden?kuendigungen=1" />} />
      <Route path="/admin/investoren" component={admin(AdminInvestorenPage)} />
      <Route path="/admin/rechnungen" component={admin(AdminRechnungenPage)} />
      {/* Abrechnungs-Zentrale (19.08.2026) — die Provisionsabrechnungen lagen in
          der Datenbank, ohne Ort zum Ansehen. */}
      <Route path="/admin/abrechnungen" component={admin(AdminAbrechnungenPage)} />
      <Route path="/admin/verbuchungen" component={admin(AdminVerbuchungenPage)} />
      <Route path="/admin/buchhaltung" component={admin(AdminBuchhaltungPage)} />
      <Route path="/admin/events" component={admin(AdminEventsPage)} />
      {/* ── DIE TERMIN-ZENTRALE (26.08.2026) ────────────────────────────────
          Alle Termine aller Mitarbeiter mit dem Quoten-Vergleich, der bisher
          in keiner Ansicht stand. */}
      <Route path="/admin/termine" component={admin(AdminTerminePage)} />
      {/* ══════════════════════════════════════════════════════════════════
          DIE FIAON ACADEMY (26.08.2026)

          Die Einschulungs-Bühne: Der Betreiber teilt den Bildschirm und führt
          neue Mitarbeiter durch den perfekten Ablauf ihrer Abteilung.

          MIT `admin(...)`-Hülle, obwohl die Bühne bildschirmfüllend gedacht ist.

          Der erste Entwurf wollte sie ohne Hülle zeigen — schöner, aber
          UNGESCHÜTZT: Die Zugangsschleuse (Zahlencode) sitzt IN `AdminShell`
          (dort, Zeile 286 ff.). Ohne sie wäre /admin/schulung für jeden offen.
          Ein eigenes Gate daneben wäre die zweite Fassung derselben Wand —
          AGENTS.md: „Eine Wand für zwei Dinge, nicht zwei Wände."

          Vollflächig wird es beim Vorführen: Der Knopf „Präsentieren" geht in
          echtes Vollbild, und dann ist die Navigation ohnehin weg.

          Beide Adressen auf dieselbe Seite — sie entscheidet über den
          Routen-Parameter, ob Übersicht oder Reise. */}
      <Route path="/admin/schulung" component={admin(AdminSchulungPage)} />
      <Route path="/admin/schulung/:reise" component={admin(AdminSchulungPage)} />
      <Route path="/admin/einstellungen" component={admin(AdminEinstellungenPage)} />
      <Route path="/admin/audit" component={admin(AdminAuditPage)} />
      <Route path="/admin/recht" component={admin(AdminRechtPage)} />
      <Route path="/admin/funktionen" component={admin(AdminFunktionenPage)} />
      <Route path="/admin/fahrplan" component={admin(AdminFahrplanPage)} />
      {/* Die Kartei ist seit 03.08.2026 stillgelegt (fiaon-kartei.ts, 410). */}
      <Route path="/admin/kartei" component={() => <Umleitung nach="/admin/kunden" />} />
      <Route path="/agent" component={AgentPortalPage} />
      <Route path="/agent/setup/:token" component={AgentSetupPage} />
      <Route path="/agent/passwort" component={AgentPasswortPage} />
      <Route path="/agent/profil"><Redirect to="/agent/more/profil" /></Route>
      <Route path="/agent/profil-alt">{() => <AltSeiteWeiter nach="/agent/more/profil" />}</Route>
      <Route path="/agent/auszahlung"><Redirect to="/agent/wallet/auszahlung" /></Route>
      <Route path="/agent/auszahlung-alt">{() => <AltSeiteWeiter nach="/agent/wallet/auszahlung" />}</Route>
      <Route path="/agent/skripte" component={AgentSkriptePage} />
      <Route path="/agent/mails" component={AgentMailsPage} />
      {/* 23.09.2026 (E-210): Der WhatsApp-Raum für die Mitarbeiter. */}
      <Route path="/agent/whatsapp" component={AgentWhatsAppPage} />
      <Route path="/agent/assistent">{() => <AgentAssistentPage />}</Route>
      <Route path="/agent/kalender" component={AgentCalendarPage} />
      <Route path="/agent/kalender-alt">{() => <AltSeiteWeiter nach="/agent/kalender" />}</Route>
      <Route path="/agent/partner-programm"><Redirect to="/agent/wallet/partner" /></Route>
      <Route path="/agent/partner-programm-alt">{() => <AltSeiteWeiter nach="/agent/wallet/partner" />}</Route>
      {/* Offene Kartei (neu) — löst /agent/leads und /agent/kunden ab. */}
      {/* Die Arbeitsseite, die die offene Kartei abloest: zugewiesene Kunden
          nach Dringlichkeit statt gemeinsamer Bestand. */}
      {/* ── UMSTELLUNG 05.08.2026 ────────────────────────────────────────────
          Aus der Tagesliste "Heute" wurde die Startseite. Die alte Adresse
          bleibt bestehen und leitet um — gemerkte Links und offene Browser-Tabs
          duerfen nicht ins Leere laufen. */}
      <Route path="/agent/start" component={AgentSchreibtischPage} />
      <Route path="/agent/start-alt" component={AgentStartPage} />
      <Route path="/agent/heute"><Redirect to="/agent/start" /></Route>
      {/* Der Space — fuer jede Mitarbeiterrolle. */}
      {/* Forderungsmanagement — nur fuer die Rolle 'inkasso'. Wer sie nicht
          hat, bekommt vom Server 404 und die Seite zeigt „gibt es nicht". */}
      <Route path="/agent/inkasso" component={AgentCollectionsPage} />
      <Route path="/agent/collections" component={AgentCollectionsPage} />
      <Route path="/agent/inkasso-alt">{() => <AltSeiteWeiter nach="/agent/inkasso" />}</Route>
      <Route path="/agent/space">{() => <AgentSpaceNeuPage />}</Route>
      <Route path="/agent/space-alt">{() => <AltSeiteWeiter nach="/agent/space" />}</Route>
      {/* Mail-Zentrale — Team und Vorgesetzter. Die Rolle entscheidet der Server:
          ein Teammitglied sieht nur eigene Kunden und darf an höchstens zehn. */}
      <Route path="/agent/mail-zentrale"><Redirect to="/agent/inbox" /></Route>
      {/* 07.09.2026 (Daniel): Inbox abgeschafft — alte Adresse führt auf den Schreibtisch. */}
      <Route path="/agent/inbox">{() => <Redirect to="/agent" />}</Route>
      <Route path="/agent/mail-zentrale-alt" component={MailZentralePage} />
      {/* Der Vorgesetzte hat SEINE Mail-Zentrale: gleiche Oberflaeche, gleiche
          Bausteine, aber ohne Agent-Anmeldung und ohne 10-Empfaenger-Grenze.
          Der Menuepunkt zeigte bis zum 11.08.2026 auf die Team-Fassung und
          verlangte einen Zugang, den der Vorgesetzte nicht hat. */}
      <Route path="/admin/mail-zentrale" component={admin(MailZentralePage)} />
      {/* Der Space, aus der Sicht des Vorgesetzten: derselbe Feed, dieselbe
          Oberfläche, volle Rechte. Eine zweite Seite wäre eine zweite Seite
          zum Pflegen — und die eine würde bei jeder Änderung vergessen. */}
      <Route path="/admin/space" component={admin(() => <AgentSpacePage alsAdmin />)} />
      {/* Die Startgespräche. Der Pfad heißt bewusst NICHT /agent/onboarding —
          das ist seit jeher die Vertrags-Schranke für neue Mitarbeiter. Zwei
          Dinge mit demselben Namen sind eine Fehlerquelle mit Ansage. */}
      <Route path="/agent/onboarding" component={AgentOnboardingRaumPage} />
      <Route path="/agent/startgespraeche" component={AgentOnboardingRaumPage} />
      <Route path="/agent/startgespraeche-alt">{() => <AltSeiteWeiter nach="/agent/startgespraeche" />}</Route>
      <Route path="/agent/vertrieb" component={AgentVertriebPage} />
      {/* Aufgaben und Hinweise, die die Verwaltung dem Mitarbeiter zuweist. */}
      <Route path="/agent/aufgaben" component={AgentTasksPage} />
      <Route path="/agent/aufgaben-alt">{() => <AltSeiteWeiter nach="/agent/aufgaben" />}</Route>
      <Route path="/agent/anliegen" component={AgentTicketsPage} />
      <Route path="/agent/anliegen-alt">{() => <AltSeiteWeiter nach="/agent/anliegen" />}</Route>
      {/* Die Kartei ist abgeschaltet. Beide Pfade zeigen NICHT mehr auf sie,
          sondern leiten weiter — ein Lesezeichen darf nicht auf einer Seite
          landen, deren Endpunkte mit 410 antworten. Die Seiten selbst bleiben
          im Repository, damit die Umschaltung rückholbar bleibt. */}
      <Route path="/agent/kartei"><Redirect to="/agent/start" /></Route>
      {/* /agent/meine-kunden speist sich aus /agent/kartei/meine — ebenfalls 410. */}
      {/* Führt auf die EINE Kundenliste — nicht auf die Startseite. Wer „meine
          Kunden" tippt, will Kunden sehen, keine Kennzahlen. */}
      <Route path="/agent/meine-kunden"><Redirect to="/agent/kunden" /></Route>
      {/* Alte Ansichten bleiben erreichbar, bis die Kartei im Betrieb bestätigt
          ist — kein Zwischenzustand, in dem ein Agent seine Akten nicht findet. */}
      {/* Die EINE Arbeitsliste (personenbasiert). Die alte, bestellungsbasierte
          Ansicht bleibt unter /agent/meine-kunden erreichbar, damit nichts
          verloren geht. */}
      <Route path="/agent/kunden" component={AgentPipelinePage} />
      <Route path="/agent/firmen" component={AgentFirmenPage} />
      <Route path="/agent/backoffice" component={AgentBackofficePage} />
      <Route path="/agent/global-angebote" component={AgentGlobalAngebotePage} />
      <Route path="/agent/global" component={AgentGlobalPage} />
      <Route path="/agent/global/:ref" component={AgentGlobalAktePage} />
      <Route path="/agent/pipeline" component={AgentPipelinePage} />
      {/* E-216: der Tagesabschluss. */}
      <Route path="/agent/tagesbericht" component={AgentTagesberichtPage} />
      <Route path="/agent/bestand" component={AgentBestandPage} />
      <Route path="/agent/praesentation" component={AgentPraesentationPage} />
      {/* E-227 (23.09.2026): eigener Zugang, eigenes Kassenbuch, Vier-Augen-Freigabe.
          Bewusst außerhalb von /chef und /agent — wer hier arbeitet, arbeitet am Geld. */}
      {/* /banking gehört dem Investoren-Portal (weiter unten) — die zweite Adresse der Buchhaltung
          hatte seit E-228 dessen Anmeldung verdeckt. */}
      <Route path="/buchhaltung" component={BuchhaltungPage} />
      {/* E-484 (06.11.2026): Kurzlink zum Reiter „Auszahlungsplan“ im FIAON Banking — keine eigene Seite, nur die Adresse. */}
      <Route path="/auszahlungsplan"><Redirect to="/buchhaltung?reiter=auszahlungsplan" replace /></Route>
      {/* E-315 (09.10.2026): DIE EINE Akte — Tür nach Sitzung (Chefbüro / Office), shared/fiaon-akte-aufloesung.ts */}
      <Route path="/akte/:kennung" component={AkteTuerPage} />
      <Route path="/chef" component={ChefPage} />
      <Route path="/chef/:raum" component={ChefPage} />
      {/* 27.08.2026: Jede übernommene Admin-Seite läuft unter /chef/s/<slug>
          im Chefbüro — Justin: „JEDE Seite soll dort laufen." */}
      <Route path="/chef/s/:seite" component={ChefPage} />
      <Route path="/agent/kunden-alt" component={AgentKundenNeuPage} />
      <Route path="/agent/tools" component={AgentToolsPage} />
      <Route path="/agent/tools/paketfinder" component={AgentPaketfinderPage} />
      <Route path="/agent/tools/gespraech" component={AgentGespraechPage} />
      <Route path="/agent/tools/recht" component={AgentRechtPage} />
      <Route path="/agent/tools/tagescheck" component={AgentTagescheckPage} />
      {/* ══════════════════════════════════════════════════════════════════
          DIE ALTE KUNDENSEITE IST WEG (28.08.2026)

          `pages/agent/kunden.tsx` lag hier unter /agent/meine-kunden-alt. Am
          25.08. hat sie in die Irre geführt: Ein Knopf und eine Notizpflicht
          wurden DORT eingebaut, während /agent/kunden längst `kunden-neu.tsx`
          zeigt. Erst ein Screenshot verriet es.

          Zwei Dateien mit fast gleichem Namen, von denen eine niemand mehr
          braucht, sind eine Falle. Die Adresse leitet jetzt um — ein
          Lesezeichen soll nicht ins Leere laufen, aber auch nicht auf einen
          Stand von vor drei Wochen.
          ══════════════════════════════════════════════════════════════════ */}
      <Route path="/agent/meine-kunden-alt"><Redirect to="/agent/kunden" /></Route>
      {/* /agent/leads war seit der Kartei unerreichbar (kein Menüpunkt, 711
          Zeilen im Hauptbündel, zweites Ergebnis-Bauteil, Knopf im Kreis).
          Gelöscht am 22.08.2026 (E-022, Scheibe 3); gemerkte Links landen in
          der einen Arbeitsliste. */}
      <Route path="/agent/leads" component={() => <Umleitung nach="/agent/kunden?filter=leads" />} />
      <Route path="/agent/verdienst"><Redirect to="/agent/wallet" /></Route>
      <Route path="/agent/wallet/:reiter?" component={AgentWalletPage} />
      <Route path="/agent/verdienst-alt" component={AgentVerdienstPage} />
      <Route path="/agent/gehalt" component={AgentGehaltPage} />
      <Route path="/agent/app-vorgaenge/:id" component={AgentAppVorgangPage} />
      <Route path="/agent/flur" component={AgentFlurPage} />
      <Route path="/agent/arbeitszeiten" component={AgentArbeitszeitenPage} />
      <Route path="/agent/updates" component={AgentFeedPage} />
      <Route path="/agent/updates-alt">{() => <AltSeiteWeiter nach="/agent/updates" />}</Route>
      <Route path="/agent/feedback" component={AgentFeedPage} />
      <Route path="/agent/feedback-alt">{() => <AltSeiteWeiter nach="/agent/feedback" />}</Route>
      <Route path="/agent/mehr"><Redirect to="/agent/more" /></Route>
      <Route path="/agent/more/:bereich?" component={AgentMorePage} />
      <Route path="/agent/mehr-alt">{() => <AltSeiteWeiter nach="/agent/more" />}</Route>
      {/* ── DIE ACADEMY FÜR DAS TEAM (28.08.2026) ──────────────────────────
          Jede Rolle bekommt IHRE Reise. Die Filterung liegt im SERVER
          (fiaon-academy.ts): Wer die Adresse einer fremden Reise eintippt,
          bekommt 404 — nicht die Reise. Das ist keine Geheimhaltung, sondern
          Klarheit: Wer die Inkasso-Reise durchklickt, hält sie hinterher für
          seine Aufgabe. */}
      {/* ── DIE LEITUNGS-SCHULUNG (29.08.2026) ─────────────────────────────
          Florentine und Daniel schulen selbst. Die Seite prüft `istLeitung`,
          das der Server liefert — kein eigener Rollen-Vergleich in der Anzeige. */}
      <Route path="/agent/schulung" component={AgentSchulungPage} />
      <Route path="/agent/academy" component={AgentAcademyNeuPage} />
      {/* 06.09.2026: „Was ist neu" — der neue Kundenbereich, für Kunden und Team erklärt (Justins Auftrag). */}
      <Route path="/agent/kundenbereich-neu" component={AgentKundenbereichNeuPage} />
      <Route path="/agent/academy/:kapitel" component={AgentAcademyNeuPage} />
      <Route path="/agent/academy/:kapitel/:schritt" component={AgentAcademyNeuPage} />
      <Route path="/agent/academy-alt" component={AgentAcademyPage} />
      <Route path="/agent/academy-alt/:reise" component={AgentAcademyPage} />
      <Route path="/agent/dokumente"><Redirect to="/agent/more/dokumente" /></Route>
      <Route path="/agent/dokumente-alt">{() => <AltSeiteWeiter nach="/agent/more/dokumente" />}</Route>
      <Route path="/admin/agent-portal" component={admin(AdminAgentPortalPage)} />
      <Route path="/admin/team" component={admin(AdminTeamZentralePage)} />
      {/* ── ZWEITER WEG ENTFERNT (10.08.2026) ──────────────────────────
          /admin/team-alt und /admin/nachbuchung-alt sind weg. Zwei Wege zur
          selben Sache heißt: Zwei Stellen, die man ändern muss, und eine, die
          man vergisst. Wer die alten Adressen im Lesezeichen hat, landet in
          der Zentrale. */}
      {/* Am 10.08.2026 ersatzlos entfernt. Erst wurden die vier fehlenden
          Funktionsblöcke in die Zentrale gezogen (Skripte, Partner-Anfragen,
          Meilenstein-Prämien, Einstellungen) — dann die Altseite gelöscht.
          Diese Reihenfolge ist der Punkt: Zuerst umziehen, dann abreißen. */}
      <Route path="/admin/team-alt" component={() => <Umleitung nach="/admin/team" />} />
      <Route path="/admin/vertraege" component={admin(AdminVertraegePage)} />
      {/* Provisionen nachbuchen sitzt jetzt im Mitarbeiter-Detail der
          Team-Zentrale — dort, wo auch der Provisionssatz steht. */}
      <Route path="/admin/nachbuchung" component={() => <Umleitung nach="/admin/team?tab=nachbuchung" />} />
      {/* ── UMGEZOGEN (11.08.2026) ──────────────────────────────────────
          „Leistung" war eine eigene Seite mit denselben Zahlen, die die
          Team-Zentrale je Mitarbeiter ohnehin zeigt. Der Vorgesetzte hat den
          Umzug zweimal angeordnet — hier ist er vollständig: Die Rangliste
          liegt in der Zentrale, die Detailzahlen im Mitarbeiter-Reiter. */}
      <Route path="/admin/leistung" component={() => <Umleitung nach="/admin/team?rang=1" />} />
      <Route path="/admin/changelog" component={admin(AdminChangelogPage)} />
      <Route path="/admin/diagnose" component={admin(AdminDiagnosePage)} />
      <Route path="/agent/leistung"><Redirect to="/agent/wallet/leistung" /></Route>
      <Route path="/agent/leistung-alt">{() => <AltSeiteWeiter nach="/agent/wallet/leistung" />}</Route>
      {/* Terminbuchung — oeffentlich, kein Login. Das signierte Token im Pfad
          ist der Ausweis (Muster der signierten Rechnungs-Links). */}
      {/* Die Schleuse in die Kundensicht (Verwaltung/Leitung, Nur-Ansicht). */}
      <Route path="/als-kunde" component={AlsKundePage} />
      <Route path="/vereinbarung" component={VereinbarungPage} />
      <Route path="/scp-datenraum" component={ScpDatenraum} />
      {/* Abmeldung von der Lead-Strecke — kein Login, ein Klick. */}
      <Route path="/abmelden/:schluessel" component={AbmeldenPage} />
      {/* Ausführung einer freigegebenen Auszahlung durch die Buchhaltung — kein Login, das Token ist der Ausweis. */}
      <Route path="/auszahlung-ausfuehren/:token" component={AuszahlungAusfuehrenPage} />
      <Route path="/termin/absagen/:stornoToken" component={TerminAbsagenPage} />
      {/* Vor /termin/:token — sonst hielte der Platzhalter „justin" für ein Token. */}
      <Route path="/justin" component={GruenderTerminPage} />
      <Route path="/termin/justin" component={GruenderTerminPage} />
      <Route path="/termin/:token" component={TerminPage} />
      <Route path="/zustimmung/:token" component={ZustimmungPage} />
      <Route path="/unterlagen/:token" component={UnterlagenLinkPage} />
      {/* E-617: /gespraech/<persönlicher Link> ist die neue Adresse; /vorsorge/… aus älteren Mails gilt weiter. */}
      <Route path="/gespraech/:token" component={VorsorgePage} />
      <Route path="/vorsorge/:token" component={VorsorgePage} />
      <Route path="/mitarbeiter/abschluss/:token" component={MitarbeiterAbschlussPage} />
      <Route path="/zahlung/:paymentRef/danke" component={ZahlungDankePage} />
      <Route path="/zahlung/:paymentRef" component={ZahlungPage} />
      <Route path="/nummer-aktualisieren" component={NummerAktualisierenPage} />
      <Route path="/was-ist-fiaon" component={WasIstFiaonPage} />
      <Route path="/plattform-konzept" component={PlattformKonzeptPage} />
      {/* E-283 (05.10.2026): /terms zeigte einen fremden ARAS-Text (andere Firma, „garantiert"). Der Server leitet
          mit 301 auf /agb um (UMGEZOGEN in server/routes.ts); hier nur der Rückfall für die Navigation im Browser. */}
      <Route path="/terms"><Redirect to="/agb" replace /></Route>
      <Route path="/privacy" component={Privacy} />
      {/* 06.09.2026: /datenschutz stand in jeder Kundenmail (geruest.ts), im Kundenbereich und auf
          /sicherheit — und lief auf „Diese Seite existiert nicht". Alias auf dieselbe Seite. */}
      <Route path="/datenschutz" component={Privacy} />
      <Route path="/impressum" component={ImpressumPage} />
      <Route path="/agb" component={AGBPage} />
      <Route path="/agb/:fassung" component={AgbFassungPage} />
      <Route path="/widerrufsbelehrung" component={WiderrufsbelehrungPage} />
      <Route path="/cookie-einstellungen" component={CookieEinstellungenPage} />
      <Route path="/passwort-vergessen" component={PasswortVergessenPage} />
      {/* 06.09.2026: Der Setz-Link aus „Zugang retten“ (Mitarbeiter) führte bis heute auf die 404-Seite —
          der Server kannte /zugang/:ref/pruefen und /setzen, der Browser keine Seite dazu. */}
      {/* 08.10.2026: VOR /zugang/:ref — sonst nähme der Setz-Link für Kunden „uebergabe“ als Kundennummer. */}
      <Route path="/zugang/uebergabe" component={ZugangUebergabePage} />
      <Route path="/zugang/:ref" component={ZugangSetzenPage} />
      <Route path="/abo-kuendigen" component={AboKuendigenPage} />
      <Route path="/vertrag-bestaetigen/:token" component={VertragBestaetigenPage} />
      {/* E-240: Die alten Auskunft-Seiten versprachen „Express am selben Werktag" und eine
          „garantierte" Bearbeitung (Wortwand) — Service und Danke führen jetzt auf die eine
          Bestellseite. /bonitaet bleibt: Sie ist neu geschrieben, steht im SEO-Register
          (canonical /bonitaetsauskunft-beantragen) und ist Ziel alter Kampagnen-Links.
          E-241 (25.09.2026): /bonitaet und /bonitaet-service leiten mit Abfrage auf die
          Übersicht /bonitaetsauskunft (pages/bonitaet.tsx); Danke weiter auf die Bestellseite. */}
      <Route path="/bonitaet" component={BonitaetPage} />
      <Route path="/bonitaet-antrag" component={BonitaetAntragPage} />
      <Route path="/bonitaet-service" component={BonitaetPage} />
      <Route path="/bonitaet-danke"><Redirect to="/bonitaet-antrag" replace /></Route>
      <Route path="/banking" component={InvestorLoginPage} />
      <Route path="/banking/dashboard" component={InvestorDashboardPage} />
      <Route component={NotFound} />
    </Switch>
);

/** Holt die Seite zur Adresse, bevor React das erste Mal zeichnet (main.tsx). Feste Seiten (/start) und Umleitungen: sofort fertig. */
export async function seiteVorladen(adresse: string): Promise<void> {
  const kinder = Children.toArray((wege() as ReactElement<{ children: ReactNode }>).props.children);
  for (const k of kinder) {
    if (!isValidElement<{ path?: string; component?: { vorladen?: () => Promise<unknown> } }>(k) || !k.props.path || !wegPasst(k.props.path, adresse)) continue;
    await k.props.component?.vorladen?.();
    return;
  }
}

function Router() {
  // Der Tab bekommt den Bereichsnamen. Vorher trug jeder Tab denselben
  // Werbetitel — bei drei offenen Tabs half das niemandem.
  const [tabPfad] = useLocation();
  useSeitenTitel(tabPfad);
  // Outfit, JetBrains Mono, Fraunces, Newsreader kursiv: nur, wo sie gebraucht werden (01.01.2027, lib/zusatz-schriften.ts).
  useEffect(() => zusatzSchriften(tabPfad), [tabPfad]);
  // „FIAON Inter“ auch für den Seitenkörper (shared/fiaon-oeffentlich.ts). Der Server setzt die Klasse schon, hier folgt sie dem Seitenwechsel.
  useEffect(() => { document.body.classList.toggle("fi-haus", hausSchrift(tabPfad)); }, [tabPfad]);

  return (
    <>
    <SeitenGrenze pfad={tabPfad} ersatz={<SeiteKamNicht en={/^\/en(\/|$)/.test(tabPfad)} davor={<StartbuehneWeg />} />}>
    <Suspense fallback={<SeiteLaedt pfad={tabPfad} />}>
    <StartbuehneWeg />
    {wege()}
    </Suspense>
    </SeitenGrenze>
    {/* Außerhalb des Schalters: Ein Seitenwechsel im Office baut das Telefon
        nicht mehr ab — ein laufendes Gespräch bleibt stehen (E-169). */}
    <SoftphoneHost />
    <BereichMerker />
    <BesuchMesser />
    </>
  );
}

/** Die Kurzmeldungen kommen nach der Seite: erst, wenn der Browser Luft hat, spätestens nach vier Sekunden. */
function Kurzmeldungen() {
  const [da, setDa] = useState(false);
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (n: number) => void };
    if (w.requestIdleCallback) { const n = w.requestIdleCallback(() => setDa(true), { timeout: 4000 }); return () => w.cancelIdleCallback?.(n); }
    const t = window.setTimeout(() => setDa(true), 1500);
    return () => window.clearTimeout(t);
  }, []);
  // Fällt das Nachladen aus, fehlen nur die Kurzmeldungen, nie die Seite (Fehlergrenze).
  return da ? <Fehlergrenze><Suspense fallback={null}><Toaster /></Suspense></Fehlergrenze> : null;
}

/** Öffentliche Seiten haben ihren eigenen Grund. Der Film lag dort ganz verdeckt und lud trotzdem (am Handy 460 KB, 01.01.2027). */
function Raum() {
  const [pfad] = useLocation();
  return istOeffentlich(pfad) ? null : <FiaonRaum />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      {/* Der Raum liegt HINTER allem — eine Ebene, für Verwaltung, Team-Portal und Kundenportal.
          Er lädt nach dem Inhalt und verschwindet bei reduzierter Bewegung oder Datensparmodus ganz. */}
      <Raum />
      <div className="relative min-h-screen" style={{ background: "transparent" }}>
        <MaintenanceBanner />
        {/* ── DIE KUNDENSICHT-WARNUNG ─────────────────────────────────────
            Hier und nicht in `dashboard.tsx`: Die Ansicht umfasst das GANZE
            Portal — Unterlagen, Rechnungen, Fahrplan, Konto. Ein Banner, der
            nur auf der Übersicht steht, wäre auf jeder Unterseite weg, und
            genau dort klickt man dann etwas an.

            Die Komponente zeigt sich selbst nur, wenn wirklich eine Ansicht
            läuft — sonst gibt sie `null` zurück und kostet nichts. */}
        <KundenansichtBanner />
        <Kurzmeldungen />
        <Router />
        {/* 19.09.2026 (E-191): Einwilligung vor jeder Messung — Clarity, Google Analytics, Google Ads. */}
        <EinwilligungsHinweis />
      </div>
    </QueryClientProvider>
  );
}

export default App;
