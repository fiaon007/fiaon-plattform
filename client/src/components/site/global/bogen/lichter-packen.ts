// Die Lichter der Nacht in einem Stück, je Licht sechs Zahlen: x, y (Mercator), Halbmesser, Helligkeit, Hof, Farbton. So gehen sie ohne Kopie
// vom Helfer (lichter-helfer.ts) zur Seite.
import type { KartenDaten } from "@/components/site/global/karte/daten";
import { lichterRechnen } from "@/components/site/global-seite/nachtflug/lichter";

export function lichterPacken(land: KartenDaten["land"]): Float32Array {
  const { alteWelt, neueWelt } = lichterRechnen({ land } as KartenDaten), alle = [...neueWelt, ...alteWelt], f = new Float32Array(alle.length * 6);
  alle.forEach((l, i) => f.set([l.x, l.y, l.r, l.hell, l.hof, l.ton], i * 6));
  return f;
}
