// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: KERN DER ÜBERFAHRT — KARTE, ZEITLEISTE, URKUNDE (E-542, Kern, 01.12.2026)
//
// Rein — keine Datenbank, kein Netz, kein Browser. Prüft:
//   1  KURVEN       jede Kurve gegen echte GSAP-3.12.5-Werte an Stützstellen (Formeln exakt, CustomEase ≤ 2·10⁻³);
//                   „aufstieg“ schwingt +3,2 % bei 56 %; cssLinear-Form
//   2  ZEITLEISTE   Regeln wie GSAP .to(): Startwert, fromTo, Sprung, Standardkurve, Ende, Überlappung — und die
//                   ganze Haupt-Zeitleiste des Prototyps (36 Bausteine) gegen den Zustand, den GSAP dort hatte
//   3  UHR          Takt, 50-ms-Deckel, Tempo, verborgener Tab, Sprung ans Ende, Abbruch (Umgebung nachgebaut)
//   4  DATEN        Entpacken (Punktzahlen je Ebene), Ausschnitt, Außenkante, nur dynamisch geladen
//   5  PROJEKTION   Mercator, Kamera trifft ihren Bildpunkt, Perspektive, Totale, Fahrt, Bogen, Vorlage, DPR-Deckel
//   6  ZEICHNER     zeichnet mit nachgebautem Canvas ohne Fehler, lässt Unsichtbares weg, keine Gradzahl in Sperrzonen
//   7  URKUNDE      Guilloche schlanker ohne sichtbaren Unterschied (gemessen), Siegel, Wörter DE/EN, Schrift
//   8  WÄNDE        kein GSAP, kein fremder Server, keine neue Abhängigkeit
//
//   sh 10_Nacharbeit/werkzeuge/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-ueberfahrt-kern.ts     (Exit 1 bei ROT)
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import path from "node:path";

process.env.DATABASE_URL = "postgres://pruefstand:ohne@127.0.0.1:1/keine-datenbank";
globalThis.fetch = (async () => { throw new Error("Prüfstand: kein Netz"); }) as typeof fetch;

const Kv = await import("../client/src/components/site/global/ueberfahrt/kurven");
const Z = await import("../client/src/components/site/global/ueberfahrt/zeitleiste");
const P = await import("../client/src/components/site/global/karte/projektion");
const D = await import("../client/src/components/site/global/karte/daten");
const V = await import("../client/src/components/site/global/karte/ueberfahrt-vorlage");
const Zn = await import("../client/src/components/site/global/karte/zeichnen");
const Kt = await import("../client/src/components/site/global/karte/karte");
const O = await import("../client/src/components/site/global/karte/orte");
const UZ = await import("../client/src/components/site/global/ueberfahrt/urkunde-zeichnung");
const T = await import("../shared/fiaon-global-ueberfahrt");
const BS = await import("../shared/fiaon-global-bundesstaaten");
const { UEBERFAHRT_KARTE } = await import("../client/src/lib/karten/ueberfahrt-daten");

const WURZEL = path.resolve(import.meta.dirname ?? ".", "..");
const datei = (p: string) => readFileSync(path.join(WURZEL, p), "utf8");
let gut = 0; const rot: string[] = [];
function ok(bed: boolean, text: string, fund = ""): void { if (bed) { gut++; return; } rot.push(text); console.log(`  ROT   ${text}${fund ? `  →  ${fund}` : ""}`); }
const nahe = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol;
const abschnitt = (t: string) => console.log(`\n── ${t} ${"─".repeat(Math.max(0, 70 - t.length))}`);
const zeige = (t: string) => console.log(`  ·     ${t}`);

// ═══ GSAP-REFERENZ ═══════════════════════════════════════════════════════════
// Herkunft: GSAP 3.12.5 + CustomEase (cdnjs, mit SRI wie im Prototyp), ausgewertet im Fenster des Prototyps V2 „Die Überfahrt“ (Fassung 16:14) am 01.12.2026.
// Ausgelesen mit einem Hilfsskript außerhalb des Repos (Werte unverändert übernommen):
// GSAP_KURVEN = gsap.parseEase(name)(t) an den Stützstellen; GSAP_ZUSTAND = Zustand S der Haupt-Zeitleiste nach seek(t, true).
const GSAP_STELLEN: number[] = [0, 0.001, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.333, 0.35, 0.4, 0.45, 0.5, 0.55, 0.557, 0.58, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1];
const GSAP_KURVEN: Record<string, number[]> = {
  "none": [0, 0.001, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.333, 0.35, 0.4, 0.45, 0.5, 0.55, 0.557, 0.58, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1],
  "power1.in": [0, 0.000001, 0.0025, 0.01, 0.0225, 0.04, 0.0625, 0.09, 0.110889, 0.1225, 0.16, 0.2025, 0.25, 0.3025, 0.310249, 0.3364, 0.36, 0.4225, 0.49, 0.5625, 0.64, 0.7225, 0.81, 0.9025, 1],
  "power1.out": [0, 0.00199899999999997, 0.0975, 0.19, 0.2775, 0.36, 0.4375, 0.51, 0.555111, 0.5775, 0.64, 0.6975, 0.75, 0.7975, 0.803751, 0.8236, 0.84, 0.8775, 0.91, 0.9375, 0.96, 0.9775, 0.99, 0.9975, 1],
  "power1.inOut": [0, 0.000002, 0.005, 0.02, 0.045, 0.08, 0.125, 0.18, 0.221778, 0.245, 0.32, 0.405, 0.5, 0.595, 0.607502, 0.6472, 0.68, 0.755, 0.82, 0.875, 0.92, 0.955, 0.98, 0.995, 1],
  "power2.in": [0, 1e-9, 0.000125, 0.001, 0.003375, 0.008, 0.015625, 0.027, 0.036926037, 0.042875, 0.064, 0.091125, 0.125, 0.166375, 0.172808693, 0.195112, 0.216, 0.274625, 0.343, 0.421875, 0.512, 0.614125, 0.729, 0.857375, 1],
  "power2.out": [0, 0.002997001, 0.142625, 0.271, 0.385875, 0.488, 0.578125, 0.657, 0.703259037, 0.725375, 0.784, 0.833625, 0.875, 0.908875, 0.913061693, 0.925912, 0.936, 0.957125, 0.973, 0.984375, 0.992, 0.996625, 0.999, 0.999875, 1],
  "power2.inOut": [0, 4e-9, 0.0005, 0.004, 0.0135, 0.032, 0.0625, 0.108, 0.147704148, 0.1715, 0.256, 0.3645, 0.5, 0.6355, 0.652246772, 0.703648, 0.744, 0.8285, 0.892, 0.9375, 0.968, 0.9865, 0.996, 0.9995, 1],
  "power3.in": [0, 1e-12, 0.00000625, 0.0001, 0.00050625, 0.0016, 0.00390625, 0.0081, 0.012296370321, 0.01500625, 0.0256, 0.04100625, 0.0625, 0.09150625, 0.096254442001, 0.11316496, 0.1296, 0.17850625, 0.2401, 0.31640625, 0.4096, 0.52200625, 0.6561, 0.81450625, 1],
  "power3.out": [0, 0.00399400399899996, 0.18549375, 0.3439, 0.47799375, 0.5904, 0.68359375, 0.7599, 0.802073777679, 0.82149375, 0.8704, 0.90849375, 0.9375, 0.95899375, 0.961486329999, 0.96888304, 0.9744, 0.98499375, 0.9919, 0.99609375, 0.9984, 0.99949375, 0.9999, 0.99999375, 1],
  "power3.inOut": [0, 8e-12, 0.00005, 0.0008, 0.00405, 0.0128, 0.03125, 0.0648, 0.098370962568, 0.12005, 0.2048, 0.32805, 0.5, 0.67195, 0.691890639992, 0.75106432, 0.7952, 0.87995, 0.9352, 0.96875, 0.9872, 0.99595, 0.9992, 0.99995, 1],
  "sine.in": [0, 0.00000123370029647685, 0.00308266626687204, 0.0123116594048622, 0.0276300796023234, 0.0489434837048465, 0.0761204674887133, 0.108993475811632, 0.133712915552613, 0.147359835645908, 0.190983005625053, 0.239594034399969, 0.292893218813452, 0.350551951669816, 0.358952143075188, 0.387092946347023, 0.412214747707527, 0.477501435284051, 0.546009500260453, 0.61731656763491, 0.690983005625053, 0.766554636144094, 0.843565534959769, 0.921540904272155, 1],
  "sine.out": [0, 0.00157079568083085, 0.078459095727845, 0.156434465040231, 0.233445363855906, 0.309016994374947, 0.38268343236509, 0.453990499739547, 0.499546481640743, 0.522498564715949, 0.587785252292473, 0.649448048330184, 0.707106781186548, 0.760405965600031, 0.767500908880312, 0.79015501237569, 0.809016994374947, 0.852640164354092, 0.891006524188368, 0.923879532511287, 0.951056516295154, 0.972369920397677, 0.987688340595138, 0.996917333733128, 1],
  "sine.inOut": [0, 0.00000246739907089344, 0.00615582970243111, 0.0244717418524232, 0.0544967379058161, 0.0954915028125263, 0.146446609406726, 0.206107373853763, 0.249546687319645, 0.273004750130227, 0.345491502812526, 0.421782767479885, 0.5, 0.578217232520116, 0.589057645132105, 0.624344943582427, 0.654508497187474, 0.726995249869773, 0.793892626146236, 0.853553390593274, 0.904508497187474, 0.945503262094184, 0.975528258147577, 0.993844170297569, 1],
  "expo.out": [0, 0.00690750456296407, 0.292893218813453, 0.5, 0.646446609406726, 0.75, 0.823223304703363, 0.875, 0.900557939530635, 0.911611652351682, 0.9375, 0.955805826175841, 0.96875, 0.97790291308792, 0.978949475361474, 0.982051588203171, 0.984375, 0.98895145654396, 0.9921875, 0.99447572827198, 0.99609375, 0.99723786413599, 0.998046875, 0.998618932067995, 1],
  "back.out(1.6)": [0, 0.00459380260000009, 0.214825, 0.4006, 0.559275, 0.6928, 0.803125, 0.8922, 0.9402958962, 0.961975, 1.0144, 1.051425, 1.075, 1.087075, 1.0879588018, 1.0896112, 1.0896, 1.084525, 1.0738, 1.059375, 1.0432, 1.027225, 1.0134, 1.003675, 1],
  "back.out(1.3)": [0, 0.00429440230000011, 0.2012875, 0.3763, 0.5267625, 0.6544, 0.7609375, 0.8481, 0.8958514851, 0.9176125, 0.9712, 1.0105875, 1.0375, 1.0536625, 1.0551655939, 1.0589176, 1.0608, 1.0606375, 1.0549, 1.0453125, 1.0336, 1.0214875, 1.0107, 1.0029625, 1],
  "glas": [0, 0.00607327920355788, 0.280340413180126, 0.494046538229514, 0.646098016843695, 0.751921988106508, 0.825424872799551, 0.87705490154356, 0.902521368760438, 0.913588560940361, 0.939674957054613, 0.958344592289907, 0.971707596990197, 0.981238336078792, 0.982314873446348, 0.98543709518592, 0.987781029389329, 0.992451505723915, 0.995582439416312, 0.9975946566859, 0.998614485271789, 0.999373671424233, 0.999804420105613, 0.999902210052807, 1],
  "kamera": [0, 0.0000376721020239833, 0.00535463129819241, 0.0233091356028782, 0.0586073200327349, 0.117843922699964, 0.207874119544064, 0.328927548898659, 0.416593886462882, 0.460903384279476, 0.582028251579476, 0.680639586278007, 0.758390407325191, 0.819382390117666, 0.826804692613195, 0.849488490856056, 0.867272010216346, 0.904928613320097, 0.934222992368101, 0.956899903016729, 0.973709147014817, 0.985785470752804, 0.993940097016651, 0.998394738410107, 1],
  "aufstieg": [0, 0.000216894352210226, 0.0220463190233241, 0.0782928223069048, 0.178671626661459, 0.328593045264175, 0.511333772590362, 0.687933898395614, 0.785102160471832, 0.827871128218713, 0.925237434639184, 0.986590404522552, 1.01991375589696, 1.03140597927906, 1.03155557536449, 1.02988183344153, 1.02675210252303, 1.01915191859445, 1.01281020241973, 1.00782189378758, 1.00396799116998, 1.00144915254237, 1.00019030343008, 0.999897792022792, 1],
  "wende": [0, 0.0000283777769148278, 0.00300932778928537, 0.0130194886352968, 0.032618006106807, 0.0663820461474918, 0.121982636082237, 0.215276384837699, 0.307801694908474, 0.366372063837848, 0.541265221174295, 0.676166954000848, 0.768387572121459, 0.833166725526368, 0.840761371944936, 0.863427555833756, 0.880747629224303, 0.916219236673365, 0.942972496836938, 0.962950876126566, 0.977669275996502, 0.988164803398401, 0.99486551225202, 0.998669248595527, 1],
};
const GSAP_ZUSTAND: Record<string, Record<string, number>> = {
  "0.25": { k1: 0, k2: 0, neig: 56, gitter: 0.575962, land: 0.895679, dachLinie: 0.623285, dach: 0, o0: 0, o1: 0, o2: 0, notiz: 0, meer: 0, zu: 0, funken: 0, p: 0, licht: 0, lot: 0, st0: 0, st1: 0, st2: 0, schraffur: 0, staaten: 0, ring: 0, ringS: 0.35, leitAuf: 0, uRx: 62, uOp: 0, uSc: 0.95, uY: 10 },
  "0.60": { k1: 0, k2: 0, neig: 56, gitter: 0.811538, land: 0.977778, dachLinie: 0.962963, dach: 0.586735, o0: 0.906086, o1: 0.695549, o2: 0.292869, notiz: 0, meer: 0, zu: 0, funken: 0, p: 0, licht: 0, lot: 0, st0: 0, st1: 0, st2: 0, schraffur: 0, staaten: 0, ring: 0, ringS: 0.35, leitAuf: 0, uRx: 62, uOp: 0, uSc: 0.95, uY: 10 },
  "0.90": { k1: 0, k2: 0, neig: 56, gitter: 0.938462, land: 1, dachLinie: 1, dach: 0.954082, o0: 1, o1: 0.997938, o2: 0.958774, notiz: 0, meer: 0, zu: 0.049158, funken: 0.9375, p: 0, licht: 0, lot: 0, st0: 0, st1: 0, st2: 0, schraffur: 0, staaten: 0, ring: 0, ringS: 0.35, leitAuf: 0, uRx: 62, uOp: 0, uSc: 0.95, uY: 10 },
  "1.30": { k1: 0, k2: 0, neig: 56, gitter: 1, land: 1, dachLinie: 1, dach: 1, o0: 1, o1: 1, o2: 1, notiz: 0, meer: 0, zu: 0.985435, funken: 1, p: 0, licht: 0.161819, lot: 0, st0: 0, st1: 0, st2: 0, schraffur: 0, staaten: 0, ring: 0, ringS: 0.35, leitAuf: 0, uRx: 62, uOp: 0, uSc: 0.95, uY: 10 },
  "1.60": { k1: 0.226526, k2: 0, neig: 52.375585, gitter: 1, land: 1, dachLinie: 1, dach: 1, o0: 0.339844, o1: 0.339844, o2: 0.339844, notiz: 0, meer: 0, zu: 1, funken: 1, p: 0.012536, licht: 0.99937, lot: 0, st0: 0, st1: 0, st2: 0, schraffur: 0, staaten: 0, ring: 0, ringS: 0.35, leitAuf: 0, uRx: 62, uOp: 0, uSc: 0.95, uY: 10 },
  "2.00": { k1: 0.838641, k2: 0, neig: 42.581747, gitter: 1, land: 1, dachLinie: 1, dach: 1, o0: 0, o1: 0, o2: 0, notiz: 0.330579, meer: 0.096875, zu: 1, funken: 1, p: 0.159914, licht: 1, lot: 0.888889, st0: 0, st1: 0, st2: 0, schraffur: 0, staaten: 0, ring: 0, ringS: 0.35, leitAuf: 0, uRx: 62, uOp: 0, uSc: 0.95, uY: 10 },
  "2.50": { k1: 1, k2: 0, neig: 40, gitter: 1, land: 1, dachLinie: 1, dach: 0.727778, o0: 0, o1: 0, o2: 0, notiz: 1, meer: 0.721875, zu: 1, funken: 1, p: 0.5, licht: 1, lot: 1, st0: 0, st1: 0, st2: 0, schraffur: 0, staaten: 0, ring: 0, ringS: 0.35, leitAuf: 0, uRx: 62, uOp: 0, uSc: 0.95, uY: 10 },
  "3.00": { k1: 1, k2: 0.382178, neig: 43.057424, gitter: 1, land: 1, dachLinie: 1, dach: 0.55, o0: 0, o1: 0, o2: 0, notiz: 1, meer: 0.8, zu: 1, funken: 1, p: 0.840086, licht: 1, lot: 1, st0: 0, st1: 0, st2: 0, schraffur: 0, staaten: 0, ring: 0, ringS: 0.35, leitAuf: 0, uRx: 62, uOp: 0, uSc: 0.95, uY: 10 },
  "3.52": { k1: 1, k2: 0.951016, neig: 47.608124, gitter: 1, land: 1, dachLinie: 1, dach: 0.55, o0: 0, o1: 0, o2: 0, notiz: 1, meer: 0.8, zu: 1, funken: 1, p: 0.999497, licht: 1, lot: 1, st0: 0.948758, st1: 0, st2: 0, schraffur: 0, staaten: 0, ring: 0, ringS: 0.35, leitAuf: 0, uRx: 62, uOp: 0, uSc: 0.95, uY: 10 },
  "3.60": { k1: 1, k2: 0.973709, neig: 47.789673, gitter: 1, land: 1, dachLinie: 1, dach: 0.55, o0: 0, o1: 0, o2: 0, notiz: 1, meer: 0.8, zu: 1, funken: 1, p: 1, licht: 0.968395, lot: 0.968395, st0: 0.997085, st1: 0.540921, st2: 0, schraffur: 0, staaten: 0, ring: 0.73928, ringS: 0.617031, leitAuf: 0, uRx: 62, uOp: 0, uSc: 0.95, uY: 10 },
  "3.75": { k1: 1, k2: 0.996101, neig: 47.968805, gitter: 1, land: 1, dachLinie: 1, dach: 0.55, o0: 0, o1: 0, o2: 0, notiz: 1, meer: 0.8, zu: 1, funken: 1, p: 1, licht: 0.738765, lot: 0.738765, st0: 1, st1: 0.959697, st2: 0.083289, schraffur: 0, staaten: 1, ring: 0.465552, ringS: 1.277198, leitAuf: 0, uRx: 62, uOp: 0, uSc: 0.95, uY: 10 },
  "4.10": { k1: 1, k2: 1, neig: 48, gitter: 1, land: 1, dachLinie: 1, dach: 0.55, o0: 0, o1: 0, o2: 0, notiz: 1, meer: 0.8, zu: 1, funken: 1, p: 1, licht: 0, lot: 0, st0: 1, st1: 1, st2: 1, schraffur: 0.657, staaten: 1, ring: 0.10625, ringS: 2.14375, leitAuf: 0, uRx: 62, uOp: 0, uSc: 0.95, uY: 10 },
  "4.50": { k1: 1, k2: 1, neig: 48, gitter: 1, land: 1, dachLinie: 1, dach: 0.55, o0: 0, o1: 0, o2: 0, notiz: 1, meer: 0.8, zu: 1, funken: 1, p: 1, licht: 0, lot: 0, st0: 1, st1: 1, st2: 1, schraffur: 0.999963, staaten: 1, ring: 0.002155, ringS: 2.394802, leitAuf: 0.018519, uRx: 6.653304, uOp: 1, uSc: 0.994634, uY: 1.073114 },
  "5.00": { k1: 1, k2: 1, neig: 48, gitter: 1, land: 1, dachLinie: 1, dach: 0.55, o0: 0, o1: 0, o2: 0, notiz: 1, meer: 0.8, zu: 1, funken: 1, p: 1, licht: 0, lot: 0, st0: 1, st1: 1, st2: 1, schraffur: 1, staaten: 1, ring: 0, ringS: 2.4, leitAuf: 1, uRx: -0.074085, uOp: 1, uSc: 1.00006, uY: -0.011949 },
  "5.50": { k1: 1, k2: 1, neig: 48, gitter: 1, land: 1, dachLinie: 1, dach: 0.55, o0: 0, o1: 0, o2: 0, notiz: 1, meer: 0.8, zu: 1, funken: 1, p: 1, licht: 0, lot: 0, st0: 1, st1: 1, st2: 1, schraffur: 1, staaten: 1, ring: 0, ringS: 2.4, leitAuf: 1, uRx: 0, uOp: 1, uSc: 1, uY: 0 },
  "5.80": { k1: 1, k2: 1, neig: 48, gitter: 1, land: 1, dachLinie: 1, dach: 0.55, o0: 0, o1: 0, o2: 0, notiz: 1, meer: 0.8, zu: 1, funken: 1, p: 1, licht: 0, lot: 0, st0: 1, st1: 1, st2: 1, schraffur: 1, staaten: 1, ring: 0, ringS: 2.4, leitAuf: 1, uRx: 0, uOp: 1, uSc: 1, uY: 0 },
};

// ═══ 1 KURVEN ═══════════════════════════════════════════════════════════════
abschnitt("1 Kurven gegen GSAP 3.12.5");
const EIGENE = new Set(["glas", "kamera", "aufstieg", "wende"]);
for (const [name, werte] of Object.entries(GSAP_KURVEN)) {
  const k = Kv.K[name as keyof typeof Kv.K];
  ok(typeof k === "function", `Kurve ${name} vorhanden`);
  if (!k) continue;
  let max = 0;
  GSAP_STELLEN.forEach((t, i) => { max = Math.max(max, Math.abs(k(t) - werte[i])); });
  const tol = EIGENE.has(name) ? 2e-3 : 1e-12;
  ok(max <= tol, `${name}: höchste Abweichung von GSAP ≤ ${tol}`, max.toExponential(2));
  if (EIGENE.has(name)) zeige(`${name}: GSAP-CustomEase weicht von der exakten Bézier-Kurve um ${max.toExponential(2)} ab (Tabelle in GSAP)`);
}
{
  let max = 0, bei = 0;
  for (let i = 0; i <= 20000; i++) { const x = i / 20000, y = Kv.aufstieg(x); if (y > max) { max = y; bei = x; } }
  ok(nahe(max, 1.0317, 6e-4) && nahe(bei, 0.557, 0.01), "aufstieg schwingt um +3,2 % über, bei 56 % der Zeit", `${max.toFixed(4)} bei ${bei.toFixed(3)}`);
  ok(Kv.aufstieg(0) === 0 && Kv.aufstieg(1) === 1 && nahe(Kv.aufstieg(0.58), 1.03, 1e-9), "aufstieg: 0 → 1, beide Stücke treffen sich bei (0,58 | 1,03)");
  ok(Kv.glas(0) === 0 && Kv.glas(1) === 1 && nahe(Kv.glas(0.167), 0.687, 2e-3), "glas(0,167) ≈ 0,687 (Bericht 2, Anhang)", String(Kv.glas(0.167)));
  ok(Kv.STANDARD_KURVE(0.3) === 1 - 0.7 ** 2, "Standardkurve = power1.out (wie GSAP)");
  const lin = Kv.cssLinear(Kv.glas, 10);
  ok(/^linear\(0, [\d.]+ 10%, .*, 1\)$/.test(lin), "cssLinear: linear(0, … 10%, …, 1)", lin.slice(0, 60));
}

// ═══ 2 ZEITLEISTE ═══════════════════════════════════════════════════════════
abschnitt("2 Zeitleiste");
{
  const zl = Z.baueZeitleiste({ a: 0, b: 5 }, [
    { zahl: "a", ab: 1, dauer: 2, nach: 10, kurve: Kv.linear },
    { zahl: "a", ab: 4, dauer: 1, nach: 4, kurve: Kv.linear },
    { zahl: "b", ab: 0.5, dauer: 0, nach: 7 },
    { zahl: "b", ab: 2, dauer: 1, von: 1, nach: 3, kurve: Kv.linear },
  ]);
  ok(zl.ende === 5, "Ende = letzter Baustein (4 + 1)", String(zl.ende));
  ok(zl.wert("a", 0) === 0 && zl.wert("a", 2) === 5 && zl.wert("a", 3.5) === 10, "vor dem Start Startwert, mittendrin linear, danach Zielwert");
  ok(zl.wert("a", 4.5) === 7, "„von“ fehlt → Wert der Zahl beim Start (10 → 4, halb = 7)", String(zl.wert("a", 4.5)));
  ok(zl.wert("b", 0.4) === 5 && zl.wert("b", 0.5) === 7, "Dauer 0 = Sprung genau beim Start");
  ok(zl.wert("b", 1.9) === 7 && zl.wert("b", 2) === 1 && zl.wert("b", 2.5) === 2, "„von“ gesetzt: bis zum Start der alte Wert, dann von → nach (fromTo ohne immediateRender)");
  const ziel = { a: -1, b: -1 };
  ok(zl.zustandBei(2, ziel) === ziel && ziel.a === 5 && ziel.b === 1, "zustandBei schreibt in das gegebene Objekt (keine neuen Objekte je Bild); bei 2 s gilt schon der neue Startwert 1", JSON.stringify(ziel));
  const std = Z.baueZeitleiste({ x: 0 }, [{ zahl: "x", ab: 0, dauer: 1, nach: 1 }]);
  ok(std.wert("x", 0.3) === Kv.power1Out(0.3), "ohne Kurve: power1.out");
  ok(Z.baueZeitleiste({ x: 0 }, [{ zahl: "x", ab: 0, dauer: 1, nach: 1 }], 5.8).ende === 5.8, "Ende ausdrücklich setzbar");
  const ue = Z.ueberlappungen([{ zahl: "x", ab: 0, dauer: 1, nach: 1 }, { zahl: "x", ab: 0.5, dauer: 1, nach: 0 }, { zahl: "y", ab: 0, dauer: 1, nach: 1 }, { zahl: "y", ab: 1, dauer: 1, nach: 0 }]);
  ok(ue.length === 1 && ue[0].zahl === "x", "ueberlappungen findet x (0–1 und 0,5–1,5), nicht y (stößt nur an)", JSON.stringify(ue));
  let fehler = "";
  try { Z.baueZeitleiste({ x: 0 } as Record<string, number>, [{ zahl: "y", ab: 0, dauer: 1, nach: 1 }]); } catch (e) { fehler = String(e); }
  ok(/unbekannte Zahl/.test(fehler), "unbekannte Zahl wird abgelehnt");
}
{
  // Die Haupt-Zeitleiste des Prototyps V2 (index.html, auftakt(), Rechner) — Baustein für Baustein.
  const k = Kv.K;
  const START = { k1: 0, k2: 0, neig: 56, gitter: 0.35, land: 0.8, dachLinie: 0, dach: 0, o0: 0, o1: 0, o2: 0, notiz: 0, meer: 0, zu: 0, funken: 0, p: 0, licht: 0, lot: 0, st0: 0, st1: 0, st2: 0, schraffur: 0, staaten: 0, ring: 0, ringS: 0.35, leitAuf: 0, uRx: 62, uOp: 0, uSc: 0.95, uY: 10 };
  type ZZ = keyof typeof START;
  const b = (zahl: ZZ, ab: number, dauer: number, nach: number, kurve?: Kv.Kurve, von?: number): Z.Baustein<ZZ> => ({ zahl, ab, dauer, nach, kurve, von });
  const DREHBUCH: Z.Baustein<ZZ>[] = [
    b("gitter", 0, 1.3, 1, k["power1.out"]), b("land", 0, 0.9, 1, k["power1.out"]), b("dachLinie", 0, 0.9, 1, k["power2.out"]),
    b("dach", 0.35, 0.7, 1, k["power1.out"]), b("o0", 0.3, 0.55, 1, k["power2.out"]), b("o1", 0.42, 0.55, 1, k["power2.out"]), b("o2", 0.54, 0.55, 1, k["power2.out"]),
    b("funken", 0.75, 0.2, 1), b("zu", 0.75, 0.65, 1, k["power2.inOut"]), b("licht", 1.28, 0.35, 1, k["power2.out"]),
    b("k1", 1.3, 0.95, 1, k["sine.inOut"]), b("neig", 1.3, 0.95, 40, k["sine.inOut"]),
    b("o0", 1.34, 0.32, 0, k["power1.in"]), b("o1", 1.34, 0.32, 0, k["power1.in"]), b("o2", 1.34, 0.32, 0, k["power1.in"]),
    b("notiz", 1.9, 0.55, 1, k["power1.out"]), b("dach", 2.0, 0.9, 0.55, k["power1.inOut"]), b("p", 1.45, 2.1, 1, k["sine.inOut"]),
    b("lot", 1.6, 0.6, 1, k["power1.out"]), b("meer", 1.95, 0.8, 0.8, k["power1.out"]),
    b("k2", 2.6, 1.25, 1, k.kamera), b("neig", 2.6, 1.25, 48, k.kamera),
    b("licht", 3.52, 0.45, 0, k["power1.in"]), b("lot", 3.52, 0.45, 0, k["power1.in"]),
    b("ring", 3.55, 1.1, 0, k["power2.out"], 0.85), b("ringS", 3.55, 1.1, 2.4, k["power2.out"], 0.35),
    b("st0", 3.3, 0.35, 1, k["power2.out"]), b("st1", 3.52, 0.35, 1, k["power2.out"]), b("st2", 3.74, 0.35, 1, k["power2.out"]),
    b("staaten", 3.6, 0.01, 1), b("schraffur", 3.92, 0.6, 1, k["power2.out"]),
    b("uOp", 4.1, 0.22, 1, k["power1.out"]),
    b("uRx", 4.1, 1.05, 0, k.aufstieg), b("uSc", 4.1, 1.05, 1, k.aufstieg), b("uY", 4.1, 1.05, 0, k.aufstieg),
    b("leitAuf", 4.4, 0.6, 1, k["power2.inOut"]),
  ];
  const zl = Z.baueZeitleiste(START, DREHBUCH, 5.8);
  ok(zl.ende === 5.8, "Prototyp-Drehbuch: Ende 5,80 s (GSAP: 5,8)");
  ok(Z.ueberlappungen(DREHBUCH).length === 0, "Prototyp-Drehbuch: keine Überlappung je Zahl");
  const MIT_EIGENER_KURVE = new Set<ZZ>(["k2", "neig", "uRx", "uSc", "uY"]);
  const spanne: Partial<Record<ZZ, number>> = { neig: 16, uRx: 62, uY: 10, ringS: 2.05 };
  let schlimmst = { zahl: "", t: "", d: 0 };
  let geprueft = 0;
  for (const [t, soll] of Object.entries(GSAP_ZUSTAND)) {
    const ist = zl.zustandBei(+t);
    for (const zahl of Object.keys(START) as ZZ[]) {
      if (!(zahl in soll)) continue;
      const d = Math.abs(ist[zahl] - soll[zahl]);
      // GSAP rundet Werte einfacher Objekte auf 6 Nachkommastellen (_renderPlain) — darum 1e-6 statt exakt.
      const tol = MIT_EIGENER_KURVE.has(zahl) ? 2e-3 * (spanne[zahl] ?? 1) + 1e-6 : 1e-6;
      geprueft++;
      if (d > tol) ok(false, `Zustand ${zahl} bei ${t} s wie GSAP`, `ist ${ist[zahl]}, GSAP ${soll[zahl]}`);
      if (d > schlimmst.d) schlimmst = { zahl, t, d };
    }
  }
  ok(geprueft >= 300, `Zustand an ${Object.keys(GSAP_ZUSTAND).length} Zeitpunkten × ${Object.keys(START).length} Zahlen gegen GSAP geprüft`, String(geprueft));
  zeige(`größte Abweichung: ${schlimmst.zahl} bei ${schlimmst.t} s = ${schlimmst.d.toExponential(2)} (nur Zahlen mit CustomEase-Kurve weichen ab)`);
}

// ═══ 3 UHR ══════════════════════════════════════════════════════════════════
abschnitt("3 Uhr");
function nachgebauteUmgebung() {
  let jetzt = 0, id = 1, verborgen = false;
  const warten = new Map<number, (t: number) => void>();
  const hoerer = new Set<() => void>();
  return {
    umgebung: {
      bildAnfordern: (fn: (t: number) => void) => { const n = id++; warten.set(n, fn); return n; },
      bildAbbrechen: (n: number) => { warten.delete(n); },
      jetzt: () => jetzt,
      verborgen: () => verborgen,
      beiSichtwechsel: (fn: () => void) => { hoerer.add(fn); return () => { hoerer.delete(fn); }; },
    } satisfies Z.UhrUmgebung,
    bild(ms: number, stempelVersatz = 0) { jetzt += ms; const f = [...warten.values()]; warten.clear(); f.forEach((fn) => fn(jetzt + stempelVersatz)); },
    verbergen(v: boolean) { verborgen = v; hoerer.forEach((h) => h()); },
    offen: () => warten.size,
    hoerer: () => hoerer.size,
  };
}
{
  const n = nachgebauteUmgebung();
  const bilder: number[] = []; let enden = 0;
  const uhr = Z.neueUhr({ beiBild: (t) => bilder.push(t), ende: 1, beiEnde: () => enden++, umgebung: n.umgebung });
  uhr.los();
  ok(bilder.length === 1 && bilder[0] === 0, "los() zeichnet sofort das Bild bei 0 s");
  n.bild(16);
  ok(nahe(uhr.zeit, 0.016, 1e-12) && uhr.laeuft, "ein Bild à 16 ms → 0,016 s");
  n.bild(500);
  ok(nahe(uhr.zeit, 0.066, 1e-12), "Ruckler von 500 ms zählt höchstens 50 ms (Deckel)", String(uhr.zeit));
  uhr.tempo = 0.9;
  n.bild(20);
  ok(nahe(uhr.zeit, 0.066 + 0.018, 1e-12), "Tempo 0,9: 20 ms → 0,018 s", String(uhr.zeit));
  const vorher = uhr.zeit;
  n.verbergen(true);
  ok(!uhr.laeuft && n.offen() === 0, "verborgener Tab: kein Bild angefordert");
  n.bild(3000);
  ok(uhr.zeit === vorher, "verborgen: die Zeit steht");
  n.verbergen(false);
  ok(uhr.laeuft && n.offen() === 1, "wieder sichtbar: läuft weiter");
  n.bild(16);
  ok(nahe(uhr.zeit, vorher + 0.016 * 0.9, 1e-12), "nach dem Zurückkommen kein Sprung (nur das eine Bild)", String(uhr.zeit - vorher));
  uhr.tempo = 1;
  for (let i = 0; i < 200 && !uhr.fertig; i++) n.bild(16);
  ok(uhr.fertig && enden === 1 && bilder[bilder.length - 1] === 1 && !uhr.laeuft && n.offen() === 0, "am Ende: letztes Bild genau bei 1 s, beiEnde einmal, kein Bild mehr");
  uhr.springeZumEnde();
  ok(enden === 1, "Sprung ans Ende nach dem Ende ruft beiEnde nicht noch einmal");
  uhr.abbrechen();
  ok(n.hoerer() === 0, "Abbruch meldet den Sichtbarkeits-Zuhörer ab");
}
{
  const n = nachgebauteUmgebung();
  const bilder: number[] = []; let enden = 0;
  const uhr = Z.neueUhr({ beiBild: (t) => bilder.push(t), ende: 8.8, beiEnde: () => enden++, umgebung: n.umgebung });
  uhr.los(); n.bild(16); n.bild(16);
  uhr.springeZumEnde();
  ok(bilder[bilder.length - 1] === 8.8 && uhr.fertig && enden === 1 && n.offen() === 0, "Sprung ans Ende: Bild bei 8,8 s, fertig, beiEnde einmal, Uhr steht");
  const r = nachgebauteUmgebung();
  const ur = Z.neueUhr({ beiBild: () => {}, ende: 5, umgebung: r.umgebung });
  r.bild(100); ur.los(); r.bild(0, -5);
  ok(ur.zeit === 0, "Zeitstempel vor dem Start (erstes Bild) zählt 0 — nie rückwärts", String(ur.zeit));
  r.bild(16);
  ok(nahe(ur.zeit, 0.021, 1e-12), "… und das nächste Bild misst ab dem Bildstempel", String(ur.zeit));
  ur.abbrechen();
  const m = nachgebauteUmgebung();
  const b2: number[] = [];
  const u2 = Z.neueUhr({ beiBild: (t) => b2.push(t), ende: 8.8, umgebung: m.umgebung, tempo: 1.25 });
  u2.los(4.1); m.bild(16);
  ok(b2[0] === 4.1 && nahe(u2.zeit, 4.1 + 0.02, 1e-12), "Kurzfassung: los(4,1) mit Tempo 1,25 (16 ms → 0,02 s)", String(u2.zeit));
  u2.springe(2);
  ok(u2.zeit === 2 && b2[b2.length - 1] === 2 && u2.laeuft, "springe(2): Bild bei 2 s, läuft weiter");
  u2.abbrechen(); m.bild(16);
  ok(u2.zeit === 2 && m.offen() === 0 && m.hoerer() === 0, "Abbruch: keine Bilder, keine Zuhörer mehr");
  u2.los(0);
  ok(u2.zeit === 2, "nach dem Abbruch startet die Uhr nicht wieder");
  const v = nachgebauteUmgebung(); v.verbergen(true);
  const b3: number[] = [];
  const u3 = Z.neueUhr({ beiBild: (t) => b3.push(t), ende: 1, umgebung: v.umgebung });
  u3.los();
  ok(b3.length === 1 && !u3.laeuft && v.offen() === 0, "Start bei verborgenem Tab: Startbild ja, Takt erst, wenn sichtbar");
  v.verbergen(false);
  ok(u3.laeuft && v.offen() === 1, "… und sobald sichtbar, läuft sie");
  u3.abbrechen();
}

// ═══ 4 DATEN ════════════════════════════════════════════════════════════════
abschnitt("4 Kartendaten");
{
  const roh = UEBERFAHRT_KARTE;
  const punkte = (l: readonly string[]) => l.reduce((n, s) => n + s.split(",").length / 2, 0);
  const soll: [string, readonly string[], number, number][] = [
    ["land", roh.land, 140, 5467], ["kueste", roh.kueste, 151, 6925], ["grenzen", roh.grenzen, 86, 1682],
    ["staatenNetz", roh.staatenNetz, 54, 367], ["dach", roh.dach, 6, 383],
  ];
  for (const [n, l, linien, p] of soll) ok(l.length === linien && punkte(l) === p, `${n}: ${linien} Linien, ${p} Punkte (wie Prototyp)`, `${l.length} / ${punkte(l)}`);
  ok(roh.st.length === 3 && roh.st[0].length === 1 && roh.st[1].length === 5 && roh.st[2].length === 1 && roh.st.reduce((n, l) => n + punkte(l), 0) === 185, "Staaten: Delaware 1, Florida 5, Wyoming 1 Ring — 185 Punkte");
  ok(!("dachRand" in roh), "kein doppeltes dachRand in den Daten (wird aus dach gebaut)");
  const d = D.kartendatenAus(roh);
  ok(d.punkte === 15009, "15.009 Punkte entpackt (Prototyp 15.392 = 15.009 + 383 doppelte)", String(d.punkte));
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, alle = 0;
  for (const s of [...d.land, ...d.kueste, ...d.grenzen, ...d.netz, ...d.dach, ...d.staaten.delaware, ...d.staaten.florida, ...d.staaten.wyoming]) {
    x0 = Math.min(x0, s.b[0]); y0 = Math.min(y0, s.b[1]); x1 = Math.max(x1, s.b[2]); y1 = Math.max(y1, s.b[3]); alle += s.p.length / 2;
  }
  ok(x0 >= -140.05 && x1 <= 34.05 && y0 >= P.mercY(80) - 0.05 && y1 <= P.mercY(10) + 0.05, "alles im Ausschnitt 140° W … 34° O, 10° … 80° N", `${x0.toFixed(2)} … ${x1.toFixed(2)} / ${P.breiteAus(y1).toFixed(2)}° … ${P.breiteAus(y0).toFixed(2)}° N`);
  ok(d.kueste.every((s) => s.p.length <= D.STUECK_PUNKTE * 2) && d.kueste.length > roh.kueste.length, "Küsten in Stücke zu höchstens 90 Punkten geteilt", `${d.kueste.length} Stücke`);
  ok(alle >= d.punkte, "Stücke überlappen um je einen Punkt (keine Lücke)");
  ok(d.dachRand.length === 6 && d.dachRand[0].pts.length === 328 && d.dachRand.every((w, i) => i === 0 || w.len <= d.dachRand[0].len), "Außenkante: 6 Ringe, der längste (327 Punkte + Schluss) zuerst");
  const r0 = D.entpacke(roh.dach[0]);
  ok(d.dachRand[0].pts[0][0] === r0[0] && d.dachRand[0].pts[0][1] === r0[1] && d.dachRand[0].pts[327][0] === r0[0], "Außenkante = Fläche, geschlossen");
  const f = D.entpacke("100,-50,3,4,-1,-2");
  ok(f.length === 6 && f[0] === 2 && f[1] === -1 && nahe(f[2], 2.06, 1e-6) && nahe(f[3], -0.92, 1e-6) && nahe(f[4], 2.04, 1e-6) && nahe(f[5], -0.96, 1e-6), "Delta-Entpacken: Summe / 50 (Float32)", Array.from(f).join(","));
  // Nur dynamisch geladen: keine statische Einbindung irgendwo in client/src
  const statisch: string[] = [];
  const gehe = (p: string) => {
    for (const e of readdirSync(path.join(WURZEL, p))) {
      const v = `${p}/${e}`;
      if (statSync(path.join(WURZEL, v)).isDirectory()) gehe(v);
      else if (/\.(tsx?|jsx?|mjs)$/.test(e)) {
        const t = datei(v);
        const re = /(?:^|\n)\s*(?:import|export)\s+(?!type\b)[^;]*?from\s*["']([^"']*ueberfahrt-daten)["']/g;
        for (const m of t.matchAll(re)) statisch.push(`${v} → ${m[1]}`);
      }
    }
  };
  gehe("client/src");
  ok(statisch.length === 0, "Kartendaten nirgends statisch eingebunden (nur import())", statisch.join("; "));
  ok(/import\("@\/lib\/karten\/ueberfahrt-daten"\)/.test(datei("client/src/components/site/global/karte/daten.ts")), "daten.ts lädt sie per import()");
  ok(!/^\s*import\s/m.test(datei("client/src/lib/karten/ueberfahrt-daten.ts")), "die Datendatei bindet selbst nichts ein");
}

// ═══ 5 PROJEKTION ═══════════════════════════════════════════════════════════
abschnitt("5 Projektion und Kamera");
{
  ok(nahe(P.mercY(0), 0, 1e-12) && nahe(P.mercY(45), -50.49899, 1e-5) && nahe(P.breiteAus(P.mercY(48.9)), 48.9, 1e-9), "Mercator: 0° → 0, 45° → −50,499, Umkehrung stimmt");
  const pc = P.buehneMessen(1440, 900, false), handy = P.buehneMessen(390, 844, true);
  ok(pc.P === 1150 && nahe(pc.Py, 90, 1e-9) && handy.P === 860 && nahe(handy.Py, 844 * 0.34, 1e-9), "Bühne PC/Handy wie Prototyp (P 1150/860, Fluchtpunkt 10 %/34 %)");
  const k = P.neueKamera(), q = [0, 0, 1];
  let schlecht = 0;
  for (const b of [pc, handy]) for (const neig of [40, 48, 56]) for (const e of [P.einstellungAuf(O.ORTE.dover, b.vw * 0.7, b.vh * 0.75, 10.4), P.einstellungAuf(O.ORTE.muenchen, b.vw * 0.5, b.vh * 0.6, 44)]) {
    P.kameraSetzen(b, k, e, neig); P.projiziere(b, k, e.x, e.y, 0, q);
    if (!nahe(q[0], e.fx, 1e-6) || !nahe(q[1], e.fy, 1e-6)) schlecht++;
  }
  ok(schlecht === 0, "Kamera: der Zielpunkt liegt genau auf seinem Bildpunkt (12 Fälle)", String(schlecht));
  P.kameraSetzen(pc, k, P.einstellungAuf(O.ORTE.treff, 720, 500, 20), 48);
  const sued = P.projiziere(pc, k, 9.4, P.mercY(45), 0, [0, 0, 1]), nord = P.projiziere(pc, k, 9.4, P.mercY(55), 0, [0, 0, 1]), mitte = P.projiziere(pc, k, 9.4, P.mercY(50), 0, [0, 0, 1]);
  ok(nord[1] < mitte[1] && mitte[1] < sued[1] && nord[2] > sued[2], "Perspektive: Norden liegt oben und weiter weg (kleiner)");
  ok(mitte[1] - nord[1] < sued[1] - mitte[1], "Perspektive: oben stehen die Breitengrade enger");
  const hoch = P.projiziere(pc, k, 9.4, P.mercY(50), 40, [0, 0, 1]);
  ok(hoch[1] < mitte[1], "Höhe über der Karte hebt den Punkt im Bild");
  const A = P.merc(O.ORTE.dover), B = P.merc(O.ORTE.muenchen);
  const t = P.totale(pc, A, B, 700, 1374, 540, 40);
  P.kameraSetzen(pc, k, t, 40);
  const qa = P.projiziere(pc, k, A[0], A[1], 0, [0, 0, 1]), qb = P.projiziere(pc, k, B[0], B[1], 0, [0, 0, 1]);
  ok(nahe(qa[0], 700, 0.5) && nahe(qb[0], 1374, 0.5), "Totale: Delaware und München genau auf die Spalten 700/1374 px", `${qa[0].toFixed(2)} / ${qb[0].toFixed(2)}`);
  const E1 = P.einstellungAuf(O.ORTE.treff, 900, 540, 44), E2 = P.einstellungAuf(O.ORTE.dover, 1050, 675, 10.4);
  ok(P.zwischen(E1, E2, 0) === E1 && P.zwischen(E1, E2, 1) === E2, "Fahrt: Anfang und Ende genau");
  let monoton = true, alt = Infinity;
  for (let i = 1; i < 20; i++) { const z = P.zwischen(E1, E2, i / 20).ppg; if (z > alt) monoton = false; alt = z; }
  ok(monoton && nahe(P.zwischen(E1, E2, 0.5).ppg, Math.sqrt(44 * 10.4), 1e-9), "Fahrt: Zoom logarithmisch (Mitte = geometrisches Mittel), stetig");
  ok(P.entlang([E1, E2, E1], [1, 0]) === E2 && P.entlang([E1, E2, E1], [0, 0]) === E1, "Kette von Einstellungen wie im Prototyp");
  const w = P.grosskreis(O.ORTE.treff, O.ORTE.dover, 220);
  ok(w.pts.length === 221 && nahe(w.pts[0][0], 9.4, 1e-9) && nahe(w.pts[220][0], -75.524, 1e-9) && nahe(w.pts[220][1], P.mercY(39.158), 1e-9), "Großkreis: 221 Punkte, trifft Start und Ziel");
  const mitteW = P.amWeg(w, 0.5);
  ok(P.breiteAus(mitteW[1]) > 50, "Großkreis biegt nach Norden aus (Mitte über 50° N)", P.breiteAus(mitteW[1]).toFixed(2));
  const aus: number[] = [];
  P.kameraSetzen(pc, k, t, 40);
  const kopf = P.bogenPunkte(pc, k, w, 1, 9, aus);
  ok(nahe(kopf[0], kopf[2], 1e-6) && nahe(kopf[1], kopf[3], 1e-6) && aus.length === 221 * 2, "Bogen: bei p = 1 landet der Kopf am Boden; 221 Punkte (220 + Kopf, wie der Prototyp)", `${aus.length / 2}`);
  const halb = P.bogenPunkte(pc, k, w, 0.5, 9, aus);
  ok(halb[1] < halb[3] - 5, "Bogen: in der Mitte schwebt der Kopf deutlich über dem Boden");
  // Vorlage: Prototyp 1440 × 900, Textblock rechts 620 / unten 680 (gemessen im Prüfstand-Foto)
  const lage = V.ueberfahrtLage(pc, { textRechts: 620, textUnten: 680, kopf: 54, randvermerkBreite: 190 });
  ok(nahe(lage.urkunde.breite, 417.6, 0.05) && lage.urkunde.hoch === 150 && lage.urkunde.verhaeltnis === 1.5, "Vorlage PC: Urkunde 29 vw = 417,6 px, schwebt 150 px, 1,5 : 1");
  P.kameraSetzen(pc, k, lage.K3, 48);
  const d3 = P.projiziere(pc, k, V.UEBERFAHRT_ZIELE.delaware[0], V.UEBERFAHRT_ZIELE.delaware[1], 0, [0, 0, 1]);
  ok(nahe(d3[0], lage.urkunde.x, 1e-6) && nahe(d3[1], lage.urkunde.y, 1e-6), "Vorlage: in K3 liegt Delaware genau unter der Urkunde");
  ok(lage.urkunde.links >= 620 + 36 - 1e-9 && lage.urkunde.rechts <= 1440 - 24, "Vorlage: Urkunde rechts vom Text (≥ 36 px), im Bild");
  P.kameraSetzen(pc, k, lage.K2, 40);
  const d2 = P.projiziere(pc, k, A[0], A[1], 0, [0, 0, 1]), m2 = P.projiziere(pc, k, B[0], B[1], 0, [0, 0, 1]);
  ok(nahe(d2[0], Math.max(660, 1440 * 0.485), 0.5) && nahe(m2[0], 1440 - 66, 0.5), "Vorlage: Totale passt Delaware und München in den freien Bühnenteil", `${d2[0].toFixed(1)} / ${m2[0].toFixed(1)}`);
  const lh = V.ueberfahrtLage(handy, { textRechts: 370, textUnten: 420 });
  ok(lh.urkunde.breite === 236 && lh.urkunde.hoch === 72 && lh.urkunde.verhaeltnis === 1.85 && lh.urkunde.versatz === 0, "Vorlage Handy: Urkunde 236 px, schwebt 72 px, 1,85 : 1, kein Versatz");
  const klein = V.ueberfahrtLage(P.buehneMessen(375, 667, true), { textRechts: 355, textUnten: 400 });
  ok(klein.urkunde.breite === 200, "Vorlage kleines Handy (≤ 740 px hoch): Urkunde 200 px");
  const z = V.ueberfahrtSperrzonen(pc, lage, { atlantik: [800, 600, 1], urkunde: true });
  ok(z.length === 3 && z[0].x1 === 648 && z[0].y1 === 692 && z[1].x0 === 800 - 114 && z[2].y1 === lage.urkunde.unten + 16, "Sperrzonen der Gradzahlen wie im Prototyp (Text, Atlantik, Glas)");
  ok(nahe(Kt.gedeckelteDpr(2, 1440, 900), 1.7568, 1e-4) && nahe(Kt.gedeckelteDpr(2, 1920, 1080), 1.3889, 1e-4) && nahe(Kt.gedeckelteDpr(2, 2560, 1440), 1.0417, 1e-4) && Kt.gedeckelteDpr(3, 390, 844) === 2 && Kt.gedeckelteDpr(1, 3000, 2000) === 1,
    "DPR-Deckel ≈ 4 MP: 1440×900 → 1,76 · 1920×1080 → 1,39 · 2560×1440 → 1,04 · Handy → 2 · nie unter 1");
  ok(Object.keys(O.ORTE).length === 14 && ["wien", "london", "miami", "tallahassee", "cheyenne"].every((o) => o in O.ORTE), "Orte: Prototyp-Werte plus Wien, London, Miami und die Hauptstädte");
  ok(O.ORTE.florida[0] === -81.55 && O.ORTE.wyoming[1] === 43.0 && O.ORTE.dover[0] === -75.524 && O.ORTE.treff[0] === 9.4, "Orte: Landepunkte genau wie im Prototyp");
}

// ═══ 6 ZEICHNER ═════════════════════════════════════════════════════════════
abschnitt("6 Zeichner (nachgebautes Canvas)");
{
  const d = D.kartendatenAus(UEBERFAHRT_KARTE);
  const zaehler = { lineTo: 0, fillText: [] as [string, number, number][], stroke: 0, fill: 0 };
  const folge: string[] = []; // Reihenfolge der Schritte, die für die ruhigen Zonen zählen
  const ctx = new Proxy({}, {
    get: (_z, name: string) => {
      if (name === "lineTo") return () => { zaehler.lineTo++; };
      if (name === "fillText") return (t: string, x: number, y: number) => { zaehler.fillText.push([t, x, y]); };
      if (name === "stroke") return () => { zaehler.stroke++; };
      if (name === "fill") return () => { zaehler.fill++; };
      if (name === "drawImage") return () => { folge.push("nebel"); };
      if (name === "clip") return () => { folge.push("staat"); };
      if (name === "createLinearGradient" || name === "createRadialGradient") return () => ({ addColorStop() {} });
      return () => {};
    },
    set: (_z, name: string, wert: unknown) => { if (name === "globalCompositeOperation") folge.push(String(wert)); return true; },
  }) as unknown as CanvasRenderingContext2D;
  const pc = P.buehneMessen(1440, 900, false);
  const lage = V.ueberfahrtLage(pc, { textRechts: 620, textUnten: 680 });
  const k = P.neueKamera();
  const bild = { ...Zn.LEERES_BILD, gitter: 1, land: 1, dach: 0.55, dachLinie: 1, zufluesse: V.UEBERFAHRT_ZUFLUESSE, zufluss: 1, bodenspur: V.UEBERFAHRT_WEGE.delaware, bodenspurAnteil: 1,
    flaechen: (["delaware", "florida", "wyoming"] as const).map((s, i) => ({ stuecke: d.staaten[s], kontur: 1, schraffur: i === 0 ? 1 : 0 })) };
  let fehler = "";
  const lauf = (e: typeof lage.K1, neig: number, extra: Partial<typeof bild> = {}) => {
    zaehler.lineTo = 0; zaehler.fillText = [];
    P.kameraSetzen(pc, k, e, neig);
    try { Zn.zeichneKarte(ctx, pc, k, d, { ...bild, ...extra }, 1.76); } catch (err) { fehler = String(err); }
    return zaehler.lineTo;
  };
  const totale = lauf(lage.K2, 40), nah = lauf(lage.K1, 56), ziel = lauf(lage.K3, 48);
  ok(!fehler, "zeichnet Totale, Frankfurt-Bild und Delaware ohne Fehler", fehler);
  ok(nah < totale * 0.7, "nur Sichtbares: im nahen Bild (K1) deutlich weniger Linienstücke als in der Totale", `${nah} vs. ${totale}`);
  zeige(`Linienstücke je Bild: Totale ${totale} · K1 ${nah} · Delaware ${ziel}`);
  const zonen = V.ueberfahrtSperrzonen(pc, lage, { atlantik: null, urkunde: true });
  lauf(lage.K3, 48, { sperrzonen: zonen });
  const imText = zaehler.fillText.filter(([, x, y]) => zonen.some((zz) => x > zz.x0 && x < zz.x1 && y > zz.y0 && y < zz.y1));
  ok(zaehler.fillText.length > 0 && imText.length === 0, "Gradzahlen: gedruckt, aber keine in Text oder hinter dem Glas", `${zaehler.fillText.length} gezeigt, ${imText.length} in Sperrzonen`);
  lauf(lage.K2, 40, { orte: [{ ort: O.ORTE.london, deckkraft: 1, name: "London" }], lichter: [{ ort: O.ORTE.treff, staerke: 1 }], boegen: [{ weg: V.UEBERFAHRT_WEGE.delaware, anteil: 0.5, hoehe: 9 }] });
  ok(!fehler && zaehler.fillText.some(([t]) => t === "London"), "Unterseiten-Ebenen: Stadt mit Namen, Lichtpunkt und Bogen im Canvas");
  // Ruhige Zonen unter dem Text (02.12.2026): Nur die Grundkarte verschwindet, die Staaten kommen danach.
  folge.length = 0;
  lauf(lage.K3, 48, { nebel: { bild: {} as CanvasImageSource, x: 0, y: 0, b: 600, h: 400 } });
  ok(!fehler && folge.join(" ") === "destination-out nebel staat", "ruhige Zonen: Grundkarte ausgestanzt, bevor die Staaten gezeichnet werden", folge.join(" "));
  folge.length = 0;
  lauf(lage.K3, 48);
  ok(folge.join(" ") === "staat", "ohne ruhige Zonen wird nichts ausgestanzt", folge.join(" "));
}

// ═══ 7 URKUNDE ══════════════════════════════════════════════════════════════
abschnitt("7 Urkunde, Wörter, Schrift");
{
  const g = UZ.guillochePfad();
  ok(UZ.guillochePfad() === g, "Guilloche wird einmal gerechnet und gemerkt");
  const PROTOTYP_ZEICHEN = 133633;
  ok(g.length < PROTOTYP_ZEICHEN * 0.35, `Guilloche: ${g.length.toLocaleString("de-DE")} statt 133.633 Zeichen (−${Math.round(100 - (100 * g.length) / PROTOTYP_ZEICHEN)} %)`);
  // Pfad lesen (M, c, s) und gegen die ideale Kurve messen
  const tok = g.match(/[Mcs]|-?(?:\d+\.?\d*|\.\d+)/g) ?? [];
  const schleifen: number[][][] = [];
  let i = 0, cx = 0, cy = 0, c2x = 0, c2y = 0, stuecke = 0;
  const num = () => +tok[i++];
  while (i < tok.length) {
    const cmd = tok[i++];
    if (cmd === "M") { cx = num(); cy = num(); schleifen.push([]); continue; }
    let x1: number, y1: number;
    if (cmd === "c") { x1 = cx + num(); y1 = cy + num(); } else { x1 = 2 * cx - c2x; y1 = 2 * cy - c2y; }
    const x2 = cx + num(), y2 = cy + num(), ex = cx + num(), ey = cy + num();
    schleifen[schleifen.length - 1].push([cx, cy, x1, y1, x2, y2, ex, ey]);
    c2x = x2; c2y = y2; cx = ex; cy = ey; stuecke++;
  }
  ok(schleifen.length === 19 && stuecke === 11 * 78 + 8 * 108, "Guilloche: 19 Schleifen, 1.722 Kurvenstücke (Prototyp 10.279 Linienstücke)", `${schleifen.length} / ${stuecke}`);
  let maxAbw = 0;
  const baender = UZ.GUILLOCHE_BAENDER;
  let s = 0;
  for (const [R, A, kk, n] of baender) for (let j = 0; j < n; j++, s++) {
    const ph = (j * 2 * Math.PI) / n;
    const kurve = (th: number) => { const r = R + A * Math.sin(kk * th + ph); return [100 + r * Math.cos(th), 100 + r * Math.sin(th)]; };
    const N = schleifen[s].length, h = (2 * Math.PI) / N;
    schleifen[s].forEach((seg, m) => {
      for (let st = 1; st < 8; st++) {
        const u = st / 8, v = 1 - u;
        const bx = v * v * v * seg[0] + 3 * v * v * u * seg[2] + 3 * v * u * u * seg[4] + u * u * u * seg[6];
        const by = v * v * v * seg[1] + 3 * v * v * u * seg[3] + 3 * v * u * u * seg[5] + u * u * u * seg[7];
        let best = Infinity;
        for (let q = -24; q <= 24; q++) { const p = kurve((m + u) * h + (q * h) / 48); best = Math.min(best, Math.hypot(bx - p[0], by - p[1])); }
        maxAbw = Math.max(maxAbw, best);
      }
    });
  }
  const px = (maxAbw * 275) / 200;
  ok(px < 0.1, "Guilloche: Abweichung von der idealen Kurve unter 0,1 px bei der größten Darstellung (275 px)", `${maxAbw.toFixed(4)} Einheiten = ${px.toFixed(3)} px`);
  zeige(`Guilloche: höchste Abweichung ${px.toFixed(3)} px (Prototyp-Polylinie selbst ≈ 0,057 px)`);
  const sg = UZ.siegelGeometrie();
  ok((sg.zacken.match(/M/g) ?? []).length === 72 && (sg.stern.match(/[ML]/g) ?? []).length === 16 && sg.stern.endsWith("Z"), "Siegel: 72 Zacken, Stern mit 16 Spitzen");
  const tsx = datei("client/src/components/site/global/ueberfahrt/Siegel.tsx");
  ok(/useId\(\)/.test(tsx) && !/id="(?!\{)/.test(tsx), "Siegel: Kennungen nur über useId()");
  const urk = datei("client/src/components/site/global/ueberfahrt/Urkunde.tsx");
  const jsxText = urk.replace(/\/\/.*$/gm, "").match(/>\s*([A-Za-zÄÖÜäöü][^<>{}]*?)\s*</g) ?? [];
  ok(jsxText.length === 0, "Urkunde: kein fest geschriebener sichtbarer Text (alles über Eigenschaften)", jsxText.join(" | "));
  // Wörter
  for (const k of BS.STAATEN_ANGEBOTEN) ok(T.UEBERFAHRT_STAATEN[k].name === BS.BUNDESSTAATEN[k].name && T.UEBERFAHRT_STAATEN[k].kopf.de === `State of ${BS.BUNDESSTAATEN[k].name}`, `Wörter ${k}: Name aus der Staaten-Quelle`);
  ok(T.UEBERFAHRT_STAATEN.delaware.titel.en === "Certificate of Formation" && T.UEBERFAHRT_STAATEN.delaware.feld.de === "Authorized Person"
    && T.UEBERFAHRT_STAATEN.florida.feld.en === "Authorized Representative" && T.UEBERFAHRT_STAATEN.wyoming.feld.de === "Organizer"
    && T.UEBERFAHRT_STAATEN.florida.titel.de === "Articles of Organization", "Titel und Feld je Staat wie im Prototyp (STAATEN)");
  ok(T.UEBERFAHRT_STAATEN_REIHE.map((x) => x.schluessel).join() === "delaware,florida,wyoming", "Reihenfolge der Wahl: Delaware, Florida, Wyoming");
  const de = T.urkundeWoerter("florida", "de"), en = T.urkundeWoerter("florida", "en"), at = T.urkundeWoerter("delaware", "de", "ohne-beratung");
  ok(Object.values(de).every((x) => x.length > 0) && Object.keys(de).join() === Object.keys(en).join(), "urkundeWoerter: alle acht Felder, Deutsch und Englisch gleich gebaut");
  ok(de.name === "IHRE FIRMA LLC" && en.name === "YOUR COMPANY LLC" && en.feldWert === "Your name", "Platzhalter: IHRE FIRMA LLC / YOUR COMPANY LLC");
  ok(!/BERATUNG|CONSULTANCY/.test(at.siegelText) && /UNTERNEHMENSBERATUNG/.test(de.siegelText), "Siegel der Österreich-Seite ohne „Unternehmensberatung“");
  ok(Math.abs(T.SIEGEL_TEXTE.de.fiaon.length - T.SIEGEL_TEXTE.en.fiaon.length) <= 1 && Math.abs(T.SIEGEL_TEXTE.de.ohneBeratung.length - T.SIEGEL_TEXTE.de.fiaon.length) <= 2, "Siegeltexte gleich lang (Ring geschlossen)");
  ok(T.KARTEN_WOERTER.en.orte.muenchen === "Munich" && T.KARTEN_WOERTER.en.orte.wien === "Vienna" && T.KARTEN_WOERTER.en.atlantik === "Atlantic", "Karte englisch: Munich, Zurich, Vienna, Atlantic");
  ok(O.STAEDTE.every((s) => s in T.KARTEN_WOERTER.de.orte && s in T.KARTEN_WOERTER.en.orte), "jede Stadt des Kartenkerns hat Wörter DE/EN");
  // Schrift
  const woff = "client/src/assets/fonts/inter-var-latin.woff2";
  const css = datei("client/src/styles/global-ueberfahrt-schrift.css");
  ok(existsSync(path.join(WURZEL, woff)) && statSync(path.join(WURZEL, woff)).size === 65032 && readFileSync(path.join(WURZEL, woff)).subarray(0, 4).toString("ascii") === "wOF2", "Schrift: inter-var-latin.woff2 (65.032 B, WOFF2) im Repo");
  ok(/font-family:\s*"FIAON Inter"/.test(css) && /url\("\.\.\/assets\/fonts\/inter-var-latin\.woff2"\)/.test(css) && /font-weight:\s*200 500/.test(css) && /font-display:\s*swap/.test(css) && /SIL Open Font\s+License, Version 1\.1/.test(css), "@font-face: eigener Name, eigene Datei, Gewicht 200–500 (wie die Datei), swap, Lizenz SIL OFL 1.1");
  ok(/\.ue-schrift\s*\{[^}]*font-family:\s*var\(--ue-schrift\)/.test(css) && !/:root/.test(css.replace(/\/\*[\s\S]*?\*\//g, "")), "Schrift gilt nur mit .ue-schrift (nicht für die ganze Seite)");
}

// ═══ 8 WÄNDE ════════════════════════════════════════════════════════════════
abschnitt("8 Wände");
{
  const eigene = [
    ...readdirSync(path.join(WURZEL, "client/src/components/site/global/karte")).map((d) => `client/src/components/site/global/karte/${d}`),
    ...readdirSync(path.join(WURZEL, "client/src/components/site/global/ueberfahrt")).map((d) => `client/src/components/site/global/ueberfahrt/${d}`),
    "client/src/styles/global-ueberfahrt-urkunde.css", "client/src/styles/global-ueberfahrt-schrift.css", "shared/fiaon-global-ueberfahrt.ts",
  ];
  const ohneKommentar = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const gsap = eigene.filter((d) => /from\s+["']gsap|gsap\./i.test(ohneKommentar(datei(d))));
  ok(gsap.length === 0, "kein GSAP", gsap.join(", "));
  const fremd = eigene.filter((d) => /https?:\/\//.test(ohneKommentar(datei(d))));
  ok(fremd.length === 0, "kein fremder Server (keine Adresse außerhalb von Kommentaren)", fremd.join(", "));
  const fm = eigene.filter((d) => /from\s+["']framer-motion/.test(datei(d)));
  ok(fm.length === 0, "nicht einmal framer-motion nötig: Kurven exakt selbst gerechnet", fm.join(", "));
  const pkg = JSON.parse(datei("package.json"));
  ok(!("gsap" in (pkg.dependencies ?? {})) && !("gsap" in (pkg.devDependencies ?? {})), "package.json ohne GSAP (keine neue Abhängigkeit)");
}

console.log(`\n${rot.length ? "ROT" : "GRÜN"} — ${gut} geprüft, ${rot.length} rot`);
if (rot.length) process.exitCode = 1;
