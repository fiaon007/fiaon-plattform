// Bedienteile der englischen Werkzeuge (E-635): dieselben Bauteile, Zahlen und Währungen britisch geschrieben.
// Wichtig: Regler und Lauf bekommen in englischen Werkzeugen ihr `format` immer ausdrücklich (die Vorgabe in ../teile ist deutsch).
export { Werk, Regler, Wahl, Haken, Lauf, Ergebnis, Zeilen } from "../teile";
export const zahl = (n: number, stellen = 0) => n.toLocaleString("en-GB", { minimumFractionDigits: stellen, maximumFractionDigits: stellen });
export const euro = (n: number) => `€${zahl(Math.round(n))}`;
export const dollar = (n: number) => `US$${zahl(Math.round(n))}`;
