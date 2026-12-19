// Prüfstand E-604: „… ist dem Chat beigetreten“ und **fett** im Nachrichten-Faden des Portals. Rein, ohne Datenbank.
// npx tsx scripts/pruef-e604-faden.ts
import { beitrittSatz, fadenBeitritte, textOhneSterne, textTeile } from "../shared/fiaon-global-faden";

let ok = 0, rot = 0;
const pruef = (name: string, wahr: boolean) => { if (wahr) ok++; else { rot++; console.log("ROT:", name); } };

// Beitritte
const faden = [
  { id: 1, von: "kunde", autor: "Max Muster" },
  { id: 2, von: "fiaon", autor: "Anna Beispiel" },
  { id: 3, von: "fiaon", autor: "Tom Probe (Leitung)" },
  { id: 4, von: "kunde", autor: "Max Muster" },
  { id: 5, von: "fiaon", autor: "Tom Probe" },
  { id: 6, von: "fiaon", autor: "FIAON" },
  { id: 7, von: "fiaon", autor: null },
];
const b = fadenBeitritte(faden, "Anna Beispiel");
pruef("Ansprechperson tritt nicht bei", !b.has("2"));
pruef("andere Person tritt bei ihrer ersten Nachricht bei", b.get("3") === "Tom Probe");
pruef("nur einmal je Person (auch ohne Zusatz „Leitung“)", !b.has("5"));
pruef("„FIAON“ und leerer Autor treten nicht bei", !b.has("6") && !b.has("7"));
pruef("Kunden treten nie bei", !b.has("1") && !b.has("4"));
const ohneAp = fadenBeitritte(faden, null);
pruef("ohne Ansprechperson tritt jede Person einmal bei", ohneAp.has("2") && ohneAp.has("3") && ohneAp.size === 2);
pruef("Groß/klein egal", !fadenBeitritte([{ id: 9, von: "fiaon", autor: "anna beispiel" }], "Anna Beispiel").size);
pruef("Satz deutsch", beitrittSatz("Tom Probe", false) === "Tom Probe ist dem Chat beigetreten");
pruef("Satz englisch", beitrittSatz("Tom Probe", true) === "Tom Probe joined the chat");

// Fett
const t = textTeile("**Wo wir stehen:**\nIhre Gesellschaft **ABC LLC** liegt vor.");
pruef("zwei fette Teile", t.filter((x) => x.fett).map((x) => x.t).join("|") === "Wo wir stehen:|ABC LLC");
pruef("Text bleibt vollständig", textOhneSterne("**Wo wir stehen:**\nIhre Gesellschaft **ABC LLC** liegt vor.") === "Wo wir stehen:\nIhre Gesellschaft ABC LLC liegt vor.");
pruef("einzelne Sternchen bleiben stehen", textOhneSterne("5 * 3 und ** offen") === "5 * 3 und ** offen");
pruef("fett nicht über Zeilen", textTeile("**a\nb**").every((x) => !x.fett));
pruef("leerer Text", textTeile("").length === 1 && textTeile("")[0].t === "");
pruef("kein HTML entsteht", textTeile("**<b>x</b>**")[0].t === "<b>x</b>");

console.log(`${ok} ok, ${rot} rot`);
process.exit(rot ? 1 : 0);
