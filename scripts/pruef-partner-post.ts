// ═════════════════════════════════════════════════════════════════════
// PRÜFSTAND PARTNER-POST — REINE REGELN (E-627, 22.12.2026)
// Ohne Datenbank, ohne Netz:  env -i HOME=$HOME PATH=$PATH npx tsx scripts/pruef-partner-post.ts
// Alle Namen und Adressen sind ERFUNDEN (Repo öffentlich, E-242).
// ═════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import {
  adressenAus, anzeigeName, aussortieren, firmenFuerMail, gespraecheBilden, htmlZuText, istAusfuehrbar, istSignaturbild, lesefassung, mailAusGmail, rufname, suchenAus, zieleAus, zieleKennung, zitatTrennen,
  type PostZeile,
} from "../shared/fiaon-partner-post";

let gut = 0; let rot = 0;
const ok = (name: string, b: boolean, info = "") => { if (b) { gut++; console.log(`  ok   ${name}`); } else { rot++; console.log(`  ROT  ${name}${info ? ` — ${info}` : ""}`); } };
const abschnitt = (t: string) => console.log(`\n${t}`);

abschnitt("Suchziele");
const bank = zieleAus({ id: 1, name: "Beispielbank (Partnerprogramm)", email: "hello@beispielbank.com", website: "https://www.beispielbank.com/uk", kontakte: [{ name: "Gina Muster", email: "Gina.Muster@beispielbank.com" }] });
ok("Firmen-Domäne statt einzelner Adressen", bank.domaenen.join() === "beispielbank.com" && bank.adressen.length === 0, JSON.stringify(bank));
const frei = zieleAus({ id: 2, name: "Max Frei", kontakte: [{ name: "Max Frei", email: "max.frei@icloud.com" }, { name: "Mia Frei", email: "mia@ymail.com" }] });
ok("Freemail: nur die genaue Adresse, nie die Domäne", frei.domaenen.length === 0 && frei.adressen.join() === "max.frei@icloud.com,mia@ymail.com", JSON.stringify(frei));
const sammel = zieleAus({ id: 3, name: "Presse", website: "https://verlag-a.example", kontakte: ["a@verlag-a.de", "b@verlag-b.de", "c@verlag-c.de", "d@verlag-d.de"].map((email, i) => ({ name: `Redaktion ${i}`, email })) });
ok("Sammelakte: genaue Adressen, keine Domäne", sammel.domaenen.length === 0 && sammel.adressen.length === 4, JSON.stringify(sammel));
const eigene = zieleAus({ id: 4, name: "Intern", email: "buchhaltung@schwarzott-global.com", website: "https://fiaon.com", kontakte: [] });
ok("Eigene Domänen sind nie ein Ziel", eigene.domaenen.length + eigene.adressen.length === 0, JSON.stringify(eigene));
ok("Neuer Kontakt ändert die Kennung (→ einmal ganz absuchen)", zieleKennung(frei) !== zieleKennung(zieleAus({ id: 2, name: "Max Frei", kontakte: [{ name: "Max Frei", email: "max.frei@icloud.com" }] })));
ok("Rufname ohne Zusatz und Rechtsform", rufname("Beispielbank (Partnerprogramm)") === "Beispielbank" && rufname("Muster Lending LLC") === "Muster Lending" && rufname("OFX") === "");

abschnitt("Zuordnung");
const kapital = zieleAus({ id: 5, name: "Kapitalwerk (Broker)", kontakte: [{ name: "Kira Rosen", email: null }] });
const alle = [bank, frei, sammel, eigene, kapital];
const m = (von: string, an: string, betreff = "Hallo", text = "", cc = "") => ({ von, an, cc, betreff, text });
ok("Eingang von der Firma", firmenFuerMail(m("Gina <gina@beispielbank.com>", "js@fiaon.com"), alle).join() === "1");
ok("Unterdomäne gehört dazu", firmenFuerMail(m("x@mail.beispielbank.com", "js@fiaon.com"), alle).join() === "1");
ok("Ähnliche Domäne gehört NICHT dazu", firmenFuerMail(m("x@nichtbeispielbank.com", "js@fiaon.com"), alle).length === 0);
ok("Unsere Mail an den Partner", firmenFuerMail(m("js@fiaon.com", "Max <max.frei@icloud.com>"), alle).join() === "2");
ok("Fremde iCloud-Adresse bleibt draußen", firmenFuerMail(m("jemand@icloud.com", "js@fiaon.com"), alle).length === 0);
ok("Kopie zählt", firmenFuerMail(m("js@fiaon.com", "kunde@example.org", "Hallo", "", "gina@beispielbank.com"), alle).join() === "1");
ok("Eine Mail an zwei Partner hängt an beiden", firmenFuerMail(m("js@fiaon.com", "gina@beispielbank.com, b@verlag-b.de"), alle).join() === "1,3");
ok("Vermittler: Partner im Betreff", firmenFuerMail(m("PartnerStack <hello@partnerstackmail.com>", "js@fiaon.com", "Ihre Bewerbung bei Beispielbank"), alle).join() === "1");
ok("Vermittler: Ansprechpartner im Betreff", firmenFuerMail(m("hello@partnerstackmail.com", "js@fiaon.com", "Kira Rosen sent new message"), alle).join() === "5");
ok("Vermittler: Sammelmail mit vielen Namen bleibt draußen", firmenFuerMail(m("hello@partnerstackmail.com", "js@fiaon.com", "20 Programme", "Beispielbank, Kapitalwerk und mehr"), alle).length === 0);
const suchen = suchenAus(alle);
ok("Suche: nie eine ganze Freemail-Domäne", suchen.every((q) => !/from:(icloud|ymail)\.com/.test(q)) && suchen.some((q) => q.includes("from:max.frei@icloud.com")), suchen.join(" | "));

abschnitt("Was draußen bleibt");
const ein = (von: string, betreff: string) => aussortieren({ von, betreff, richtung: "ein" });
for (const b of ["Your Verification Code - Expires in 15 Minutes", "Ihr Bestätigungscode lautet 123456", "Password Reset Notification", "Set your password", "Security alert: New login to your account", "Ein neues Gerät wurde für die Anmeldung genutzt", "Verify your email address"]) ok(`Code/Anmeldung: „${b}“`, !!ein("noreply@beispielbank.com", b));
ok("Geldeingangs-Meldung", !!ein("support@info.airwallex.com", "You received a payment"));
ok("Antwort eines Menschen bleibt drin", ein("help@beispielbank.com", "Re: Question about the login code") === null);
ok("Normale Mail bleibt drin", ein("gina@beispielbank.com", "Referral terms and commission") === null && ein("gina@beispielbank.com", "Bestätigung unserer Zusammenarbeit") === null);
ok("Unsere eigenen Mails bleiben immer", aussortieren({ von: "js@fiaon.com", betreff: "Password reset for client", richtung: "aus" }) === null);

abschnitt("Gmail-Nachricht → Mail");
const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64url");
const roh = {
  id: "g1", threadId: "t1", internalDate: "1798000000000", labelIds: ["INBOX"], snippet: "Hi",
  payload: {
    mimeType: "multipart/mixed", headers: [{ name: "From", value: "\"Muster, Gina\" <gina@beispielbank.com>" }, { name: "To", value: "Justin <js@fiaon.com>" }, { name: "Cc", value: "x@example.org" }, { name: "Subject", value: "Re: Terms" }, { name: "Message-ID", value: "<a1@bank>" }, { name: "References", value: "<r1@f> <r2@f>" }, { name: "In-Reply-To", value: "<r2@f>" }],
    parts: [
      { mimeType: "multipart/related", parts: [
        { mimeType: "text/html", body: { data: b64("<style>p{}</style><p>Grüße aus&nbsp;Köln &amp; Bonn</p><p>Zweiter<br>Absatz &#8364;</p><a href=\"https://x.example/a\">Zum Vertrag</a><img src=\"cid:logo1\">") } },
        { mimeType: "image/png", filename: "image001.png", headers: [{ name: "Content-ID", value: "<logo1>" }], body: { attachmentId: "A1", size: 14000 } },
      ] },
      { mimeType: "application/pdf", filename: "Vertrag.pdf", headers: [{ name: "Content-Disposition", value: "attachment" }], body: { attachmentId: "A2", size: 90000 } },
      { mimeType: "message/rfc822", filename: "", headers: [], body: { attachmentId: "A3", size: 900 }, parts: [{ mimeType: "text/plain", body: { data: b64("innen") } }] },
    ],
  },
};
const mail = mailAusGmail(roh);
ok("HTML wird Text mit Absätzen und Umlauten", mail.text === "Grüße aus Köln & Bonn\nZweiter\nAbsatz €\nZum Vertrag (https://x.example/a)", JSON.stringify(mail.text));
ok("Anhang ja, Signaturbild nein, weitergeleitete Mail als Datei", mail.anhaenge.map((a) => a.name).join("|") === "Vertrag.pdf|Weitergeleitete Nachricht.eml", JSON.stringify(mail.anhaenge));
ok("Kopf vollständig", mail.cc === "x@example.org" && mail.vonAdresse === "gina@beispielbank.com" && mail.bezug.length === 2 && mail.richtung === "ein" && !mail.automatisch);
ok("Automat erkannt", mailAusGmail({ payload: { headers: [{ name: "From", value: "noreply@beispielbank.com" }] } }).automatisch);
ok("Reiner Text schlägt HTML", mailAusGmail({ payload: { mimeType: "multipart/alternative", headers: [], parts: [{ mimeType: "text/plain", body: { data: b64("Das ist der reine Text der Mail.") } }, { mimeType: "text/html", body: { data: b64("<p>HTML</p>") } }] } }).text === "Das ist der reine Text der Mail.");
ok("Skript im HTML fällt weg", !htmlZuText("<script>alert(1)</script><p>da</p>").includes("alert"));
ok("Bildschirmfoto im Text bleibt ein Anhang", !istSignaturbild({ name: "Screenshot.png", typ: "image/png", groesse: 240000, cid: "s", fest: false }, "<img src=cid:s>"));
ok("Ausführbares wird nicht gespeichert", istAusfuehrbar("rechnung.pdf.exe") && istAusfuehrbar("a.html") && !istAusfuehrbar("Vertrag.docx"));

abschnitt("Gespräche");
const z = (id: number, faden: string, nachrichtId: string, bezug: string[], am: string, richtung: "ein" | "aus" = "ein", automatisch = false, betreff = "Re: Terms"): PostZeile => ({ id, faden, nachrichtId, bezug, am, richtung, automatisch, von: "", betreff });
const g = gespraecheBilden([
  z(1, "js:t1", "<1>", [], "2026-12-01T10:00:00Z", "aus", false, "Terms"), z(2, "js:t1", "<2>", ["<1>"], "2026-12-02T10:00:00Z"),
  z(3, "fl:t9", "<3>", ["<1>", "<2>"], "2026-12-03T10:00:00Z"), z(4, "js:t2", "<4>", [], "2026-12-04T10:00:00Z", "ein", true, "News"), z(5, "js:t3", "<5>", [], "2026-11-01T10:00:00Z", "aus", true, "Frage"),
]);
ok("Zwei Postfächer, ein Gespräch", g.length === 3 && g.find((x) => x.betreff === "Terms")?.mails.map((x) => x.id).join() === "1,2,3", JSON.stringify(g.map((x) => [x.betreff, x.mails.length])));
ok("Neuestes Gespräch zuerst", g[0].betreff === "News" && g[2].betreff === "Frage");
ok("Automatisch nur ohne Beteiligung von uns", g[0].automatisch && !g[1].automatisch && !g[2].automatisch);

abschnitt("Anzeige");
ok("Zitat (englisch) getrennt", JSON.stringify(zitatTrennen("Danke!\n\nOn Tue, 22 Dec 2026 at 10:10, Gina <g@b.com> wrote:\n> alt")) === JSON.stringify({ neu: "Danke!", zitat: "On Tue, 22 Dec 2026 at 10:10, Gina <g@b.com> wrote:\n> alt" }));
ok("Zitat über zwei Zeilen getrennt", zitatTrennen("Ok.\nAm Di., 22. Dez. 2026 um 10:10 Uhr schrieb Gina Muster\n<gina@beispielbank.com>:\n> alt").neu === "Ok.");
ok("Outlook-Kopfblock getrennt", zitatTrennen("Passt.\n\nVon: Gina <g@b.com>\nGesendet: Dienstag\nAn: Justin\nBetreff: X\n\nalt").neu === "Passt.");
ok("Weiterleitung ohne eigenen Text bleibt ganz", zitatTrennen("---------- Forwarded message ---------\nFrom: x\nInhalt").zitat === "");
ok("„On Monday we …“ ist kein Zitat", zitatTrennen("On Monday we start.\nBest").zitat === "");
ok("„… schrieb am …:“ und „… hat … geschrieben:“ getrennt", zitatTrennen("Ja.\nGina Muster schrieb am 22.12.2026 10:10 (GMT +1:00):\nalt").neu === "Ja." && zitatTrennen("Ja.\n22. Dezember 2026 um 10:10 hat Gina <g@b.com> Folgendes geschrieben:\nalt").neu === "Ja.");
ok("Harte Umbrüche glätten, Punkte und Absätze behalten", lesefassung("Can you please remove the link you created for the US? It is incorrectly\ntagged to an offer.\n\n*Two points*\n1. Eins\n2. Zwei") === "Can you please remove the link you created for the US? It is incorrectly tagged to an offer.\n\nTwo points\n1. Eins\n2. Zwei");
ok("Kurze Zeilen (Grußformel) bleiben getrennt", lesefassung("Best,\nGina\nBeispielbank") === "Best,\nGina\nBeispielbank");
ok("Name aus der Kopfzeile", anzeigeName("\"Muster, Gina\" <gina@b.com>") === "Muster, Gina" && anzeigeName("<g@b.com>") === "g@b.com");
ok("Adressen ohne Doppelte", adressenAus("A <a@b.de>, a@B.de", "c@d.de").join() === "a@b.de,c@d.de");

abschnitt("Türen und Verdrahtung");
const lies = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const routen = lies("server/routes/fiaon-partner-crm.ts");
for (const weg of ["firma/:id/post\"", "firma/:id/post/:postId\"", "firma/:id/post/abgleich\"", "post-datei/:id\""]) ok(`Nur Inhaber: ${weg.replace("\"", "")}`, new RegExp(`/chef/partner-crm/${weg.replace(/[/:]/g, "\\$&")}, postWache,`).test(routen));
ok("postWache verlangt die Stufe „inhaber“", /const postWache = requireChef\("inhaber"\)/.test(routen));
ok("Akte und Liste geben Post nur an den Inhaber", /const post = siehtPost\(req\) \? await import/.test(routen) && /const post = siehtPost\(req\) \? \(await/.test(routen));
ok("Datei im Browser nur PDF und Bild, sonst Download ohne Typ", /ansehbar \? d\.mime : "application\/octet-stream"/.test(routen) && /X-Content-Type-Options", "nosniff"/.test(routen));
const lib = lies("server/lib/fiaon-partner-post.ts");
ok("Der Abgleich schreibt nichts in die Postfächer", !/(entwurfAnlegen|labelSetzen|\/modify|\/send|trash\()/.test(lib));
ok("Takt und Beschreibung vorhanden", /tageslauf\('partner_post'/.test(lies("server/routes.ts")) && /partner_post: \{/.test(lies("server/lib/fiaon-crons.ts")));
const mig = lies("db/migrations/148_partner_post.sql").replace(/\s+/g, " ");
ok("Migration = DDL im Code", Array.from(lib.matchAll(/await lauf`\s*(CREATE[\s\S]*?)`;/g)).every((x) => mig.includes(x[1].replace(/\s+/g, " ").trim())));

console.log(`\n${gut} ok, ${rot} rot`);
process.exit(rot ? 1 : 0);
