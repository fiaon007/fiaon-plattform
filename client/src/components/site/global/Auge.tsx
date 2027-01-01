// ── DIE KLEINE ZEILE ÜBER EINER ÜBERSCHRIFT (E-698 Teil 3, 01.01.2027) ───────
//
// Bis hierher trug fast jeder Abschnitt eine: „Ablauf“ über „Sechs Schritte“, „Fragen“ über „Fragen zur Gründung“, „Erstgespräch“ über „Ihr
// Erstgespräch“. Elf von vierzehn sagten nur noch einmal, was darunter steht, und dieses Muster verrät den Baukasten. In der feinen Fassung
// steht die Zeile darum nur noch, wo sie etwas Eigenes sagt (`eigen`), zum Beispiel „Ab dem zweiten Jahr“. Alle anderen Seiten bleiben, wie sie sind.
import type { ReactNode } from "react";
import { useHaus } from "@/components/site/global/hausansicht";

export default function Auge({ children, eigen }: { children: ReactNode; eigen?: boolean }) {
  return useHaus() && !eigen ? null : <span className="fg-auge">{children}</span>;
}
