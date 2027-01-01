// ═══════════════════════════════════════════════════════════════════════════
// AUS NACHT WIRD MORGEN (E-699, 01.01.2027)
//
// Der Übergang zwischen den dunklen und den hellen Abschnitten der Privat-Seiten. Justin (23.08.2026): „Tiefes Blau und Weiß müssen
// ineinander verschmelzen, so dass man den Verlauf gar nicht merkt.“ Der Himmel geht von Nachtblau über Blau in Papierweiß auf, in
// geglätteten Stufen und mit feinem Korn, damit der Bildschirm keine Streifen zeigt. Das Licht steht tief an einer Seite und wandert mit
// dem Bildlauf ein Stück mit (Compositor, kein JS). Vorher: gepunktete Wellen über einem grauen Streifen. Stil: styles/privat-haus.css
// ═══════════════════════════════════════════════════════════════════════════
export default function Daemmerung({ unten = false }: { unten?: boolean }) {
  return <div className={`daemmerung${unten ? " unten" : ""}`} aria-hidden="true"><i /></div>;
}
