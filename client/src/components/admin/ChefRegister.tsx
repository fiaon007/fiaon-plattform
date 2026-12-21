// ═══════════════════════════════════════════════════════════════════════════
// DAS REGISTER — jede Funktion, alle im Chefbüro (27.08.2026 neu gefasst)
//
// Justin: „Es verlinken noch SEHR viele Seiten auf /admin/kunden. JEDE Seite
//          soll dort laufen, nicht aufs alte Admin Dashboard verlinken!"
//
// Das Register führte bis heute nach `/admin/...` — und weil sechs dieser
// Adressen nur Sprünge auf `/admin/kunden` mit einem Fragezeichen dahinter
// sind, landete man ständig auf derselben Seite. Genau das ist Justin
// aufgefallen.
//
// Jetzt kommt jeder Eintrag aus `chef-seiten.tsx`, also aus derselben Quelle
// wie die Kacheln der Räume: gleicher Name, gleiches Ziel, gleicher Filter.
// Ein Verweis ins Leere kann so gar nicht mehr entstehen.
//
// ── DIE SUCHE IST DER EIGENTLICHE WERT ────────────────────────────────────
// Gesucht wird nicht nur im Namen, sondern auch in der Erklärung und in
// hinterlegten Nebenworten — wer „Ausweis" tippt, findet die KYC-Prüfung,
// obwohl das Wort im Namen nicht vorkommt.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { Search, X, ArrowUpRight, Lock } from "lucide-react";
import { SEITE_NACH_SLUG } from "./chef-seiten";
import { CHEF_RAEUME } from "./ChefShell";
import { CHEFBUERO, PRIVAT_LABEL, bereichName, stufeReicht, tabKey, tabPfad, type ChefStufe } from "./chefbuero-raeume";
import { zahl } from "./chef-teile";

// E-568 (21.12.2026): Das Verzeichnis kommt jetzt aus demselben Plan wie das Menü (chefbuero-raeume.ts) — jeder Reiter genau
// einmal, FIAON Global zuerst, die Privatkunden zuletzt. Namen, Sätze und Nebenworte der Seiten stehen in chef-seiten.tsx.
interface Eintrag { key: string; label: string; satz: string; auch: string; pfad: string; mindest: ChefStufe; frueher: string }
const RAEUME = CHEFBUERO.map((r) => ({
  raum: r,
  eintraege: r.tabs.filter((t) => !t.nurOffen).map((t): Eintrag => {
    const seite = t.slug ? SEITE_NACH_SLUG.get(t.slug) : undefined;
    const alt = t.raum ? CHEF_RAEUME.find((x) => x.key === t.raum) : undefined;
    return { key: tabKey(t), label: t.label, satz: seite?.satz ?? alt?.satz ?? r.satz, auch: seite?.auch ?? "", pfad: tabPfad(t), mindest: t.mindest, frueher: seite?.label ?? alt?.label ?? "" };
  }),
}));
const NAME: Record<ChefStufe, string> = { inhaber: "Inhaber", geschaeftsfuehrung: "Geschäftsführung", leitung: "Leitung" };

export default function ChefRegister({ stufe }: { stufe: string }) {
  const [q, setQ] = useState("");
  const feld = useRef<HTMLInputElement | null>(null);
  useEffect(() => { feld.current?.focus({ preventScroll: true }); }, []);

  const alles = useMemo(() => RAEUME.map((g) => ({ ...g, eintraege: g.eintraege.filter((e) => stufeReicht(stufe as ChefStufe, e.mindest)) })), [stufe]);
  const gesamt = alles.reduce((n, g) => n + g.eintraege.length, 0);
  const verborgen = RAEUME.reduce((n, g) => n + g.eintraege.length, 0) - gesamt;

  const gruppen = useMemo(() => {
    const t = q.trim().toLowerCase();
    return alles.map((g) => ({
      ...g,
      eintraege: g.eintraege.filter((e) => !t || [e.label, e.frueher, e.satz, e.auch, g.raum.label, bereichName(g.raum.bereich)].some((x) => x.toLowerCase().includes(t))),
    })).filter((g) => g.eintraege.length > 0);
  }, [q, alles]);

  const gefunden = gruppen.reduce((s, g) => s + g.eintraege.length, 0);

  return (
    <div className="cl cr">
      <header className="cl-kopf">
        <p className="cl-augenbraue">Register</p>
        <h1>Alles, was diese Plattform kann</h1>
        <p className="cl-untertitel">
          {zahl(gesamt)} Seiten, nach Räumen geordnet. Such nach dem Wort, das dir
          einfällt — auch wenn es im Namen nicht vorkommt.
        </p>
      </header>

      <div className="ck-suche cr-suche">
        <Search size={18} strokeWidth={1.6} aria-hidden="true" />
        <input ref={feld} value={q} onChange={(e) => setQ(e.target.value)}
               placeholder="Zum Beispiel: Ausweis, Mahnung, Provision, Kündigung, Mailbox"
               autoComplete="off" spellCheck={false} />
        {q && <button type="button" className="ck-leeren" onClick={() => setQ("")} aria-label="Suche leeren"><X size={15} strokeWidth={2} /></button>}
      </div>

      <p className="ck-lage" role="status">
        {q
          ? (gefunden === 0
              ? "Dazu findet sich nichts. Vielleicht heißt es hier anders — versuch ein anderes Wort."
              : <><b>{zahl(gefunden)}</b> {gefunden === 1 ? "Treffer" : "Treffer"}</>)
          : <>{zahl(gesamt)} Seiten für deine Stufe
              {verborgen > 0 && <> · {verborgen} weitere öffnen sich erst ab einer höheren Stufe</>}</>}
      </p>

      {gruppen.map((g) => (
        <section key={g.raum.key} className="cr-gruppe">
          <h2>{g.raum.bereich === "privat" ? `${PRIVAT_LABEL} · ${g.raum.label}` : g.raum.label}</h2>
          <p className="cr-gruppensatz">{g.raum.satz}</p>
          <div className="cr-eintraege">
            {g.eintraege.map((e) => (
              <Link key={e.key} href={e.pfad} className="cr-eintrag">
                <span>
                  <b>
                    {e.label}
                    {e.mindest !== "leitung" && <i title={`Ab Stufe ${NAME[e.mindest]}`}><Lock size={12} strokeWidth={1.9} /></i>}
                  </b>
                  <em>{e.satz}{e.frueher && e.frueher !== e.label ? ` · früher „${e.frueher}“` : ""}</em>
                </span>
                <ArrowUpRight size={15} strokeWidth={1.7} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
