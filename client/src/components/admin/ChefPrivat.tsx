// ═══════════════════════════════════════════════════════════════════════════
// CHEFBÜRO › PRIVATKUNDEN — die Übersicht des abgeschirmten Bereichs (E-568, 21.12.2026)
//
// Justin: „Die Privatkunden sollen kaum bis wenig Aufmerksamkeit bekommen, irgendwo eine eigene Seite, abgeschirmt von
// dem Ganzen, falls man dort mal was nachsehen will.“
//
// Oben die Suche nach einem Menschen (öffnet „Alle Kunden“ mit dem Suchwort), darunter ruhige Kacheln: jeder Raum des
// Bereichs mit seinen Seiten, zuletzt die Stellen, an denen Privates in einer gemeinsamen Seite steckt. Keine Zahlen,
// keine Warnfarben. Der Plan kommt aus chefbuero-raeume.ts — eine neue Seite dort steht von selbst hier.
// ═══════════════════════════════════════════════════════════════════════════
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ChevronRight, Search } from "lucide-react";
import { PRIVAT_IN_ANDEREN, raeumeVon, stufeReicht, tabKey, tabPfad, tabsFuer, type ChefStufe } from "./chefbuero-raeume";

export default function ChefPrivat({ stufe }: { stufe: ChefStufe }) {
  const [, navigate] = useLocation();
  const [q, setQ] = useState("");
  const raeume = raeumeVon("privat").filter((r) => r.key !== "p-start" && tabsFuer(r, stufe).length > 0);
  const andere = PRIVAT_IN_ANDEREN.filter((x) => stufeReicht(stufe, x.mindest));
  return (
    <div className="cbn-privatseite">
      <form className="on-suchfeld" role="search" onSubmit={(e) => { e.preventDefault(); navigate(`/chef/kundenliste${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`); }}>
        <Search size={17} strokeWidth={1.75} aria-hidden="true" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Privatkunde suchen — Name, E-Mail, Telefon oder Referenz" aria-label="Privatkunde suchen" autoComplete="off" />
        <button type="submit" className="on-knopf klein">Suchen</button>
      </form>
      <div className="cbn-kacheln">
        {raeume.map((r, i) => tabsFuer(r, stufe).length === 1 ? (
          <Link key={r.key} href={tabPfad(tabsFuer(r, stufe)[0])} className="cbn-kachel" style={{ ["--i" as any]: i }}><span><b>{r.label}</b><small>{r.satz}</small></span><ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" /></Link>
        ) : (
          <section key={r.key} className="cbn-kachel raum" style={{ ["--i" as any]: i }}>
            <b>{r.label}</b><small>{r.satz}</small>
            <ul>{tabsFuer(r, stufe).map((t) => <li key={tabKey(t)}><Link href={tabPfad(t)}>{t.label}<ChevronRight size={14} strokeWidth={1.75} aria-hidden="true" /></Link></li>)}</ul>
          </section>
        ))}
        {andere.length > 0 && (
          <section className="cbn-kachel raum" style={{ ["--i" as any]: raeume.length }}>
            <b>In gemeinsamen Seiten</b><small>Diese Stellen liegen im Chefbüro — der Link führt genau dorthin.</small>
            <ul>{andere.map((x) => <li key={x.pfad}><Link href={x.pfad} title={x.satz}>{x.label}<ChevronRight size={14} strokeWidth={1.75} aria-hidden="true" /></Link></li>)}</ul>
          </section>
        )}
      </div>
    </div>
  );
}
