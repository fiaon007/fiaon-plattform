// Prüfstand E-608 (19.12.2026): Knopf „Justin-Chat" im Chefbüro.
// Rein — keine Datenbank, kein Netz. Aufruf: npx tsx scripts/pruef-e608-justin-chat.ts
import { readFileSync } from "node:fs";
import { JUSTIN_CHAT_URL, JUSTIN_CHAT_FENSTER, justinChatFensterMasse } from "../client/src/lib/justin-chat";

let ok = 0, fehl = 0;
function pruef(name: string, bed: boolean, info = "") {
  if (bed) ok++; else { fehl++; console.log(`✗ ${name}${info ? " — " + info : ""}`); }
}

// 1) Ziel und Fenstername
pruef("Ziel ist claude.ai/code über https", JUSTIN_CHAT_URL === "https://claude.ai/code");
pruef("fester Fenstername", JUSTIN_CHAT_FENSTER === "fiaon-justin-chat");

// 2) Fenstermaße
const mac = justinChatFensterMasse({ breite: 1512, hoehe: 944, links: 0, oben: 25 });
pruef("MacBook: Seitenfenster", !!mac, String(mac));
pruef("MacBook: 40 % Breite = 605", !!mac && mac.includes("width=605"), String(mac));
pruef("MacBook: rechts angedockt (left = 1512 − 605 = 907)", !!mac && mac.includes("left=907"), String(mac));
pruef("MacBook: volle Höhe + oben", !!mac && mac.includes("height=944") && mac.includes("top=25"), String(mac));
pruef("immer noopener", !!mac && mac.includes("noopener=yes"), String(mac));
pruef("immer popup", !!mac && mac.startsWith("popup=yes"), String(mac));
const gross = justinChatFensterMasse({ breite: 2560, hoehe: 1415 });
pruef("großer Bildschirm: höchstens 720 breit", !!gross && gross.includes("width=720") && gross.includes("left=1840"), String(gross));
const klein = justinChatFensterMasse({ breite: 1000, hoehe: 700 });
pruef("kleiner Rechner: mindestens 480 breit", !!klein && klein.includes("width=480") && klein.includes("left=520"), String(klein));
const zweiter = justinChatFensterMasse({ breite: 1920, hoehe: 1080, links: 1512, oben: 0 });
pruef("zweiter Bildschirm: Versatz links zählt mit", !!zweiter && zweiter.includes("left=2712"), String(zweiter));
pruef("Handy (390) → neuer Tab", justinChatFensterMasse({ breite: 390, hoehe: 844 }) === null);
pruef("Tablet hochkant (820) → neuer Tab", justinChatFensterMasse({ breite: 820, hoehe: 1180 }) === null);
pruef("niedrig (1200×400) → neuer Tab", justinChatFensterMasse({ breite: 1200, hoehe: 400 }) === null);
pruef("Unsinn → neuer Tab", justinChatFensterMasse({ breite: Number.NaN, hoehe: 900 }) === null);

// 3) Chefbüro: Knopf nur für den Inhaber, im Kopf UND in der Schublade (Handy)
const shell = readFileSync("client/src/components/admin/ChefShell.tsx", "utf8");
pruef("Import im Chefbüro", shell.includes('import { justinChatOeffnen } from "@/lib/justin-chat";'));
const kopf = shell.indexOf('className="cb-justin-chat"');
const schublade = shell.indexOf('className="cb-schublade-chat"');
pruef("Knopf im Kopf", kopf > 0);
pruef("Knopf in der Schublade", schublade > 0);
const vor = (i: number) => shell.slice(Math.max(0, i - 160), i);
pruef("Kopf-Knopf nur für Inhaber", kopf > 0 && vor(kopf).includes('stufe === "inhaber" &&'));
pruef("Schubladen-Knopf nur für Inhaber", schublade > 0 && vor(schublade).includes('stufe === "inhaber" &&'));
pruef("Schublade schließt vor dem Öffnen", shell.includes("setMenueOffen(false); justinChatOeffnen();"));
pruef("kein Einbetten (iframe) von claude.ai", !/<iframe[^>]*claude\.ai/.test(shell));

// 4) Stil: Handy zeigt nur das Zeichen
const css = readFileSync("client/src/styles/chefbuero.css", "utf8");
pruef("Stil vorhanden", css.includes(".cb-justin-chat{"));
pruef("Handy: Text ausgeblendet", css.includes(".cb-justin-chat span{display:none}"));

console.log(`E-608 Justin-Chat: ${ok} ok, ${fehl} Fehler`);
process.exit(fehl ? 1 : 0);
