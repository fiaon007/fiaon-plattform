/**
 * Aufgabenliste im Chefbüro: Fristen lesen und behalten (31.12.2026).
 * Ausfall: „bis Invalid Date“, „Überfällig“ immer 0, und wer nur die Wichtigkeit änderte, verlor die Frist.
 * Mit örtlicher Prüfdatenbank geht es durch den echten Weg (GET und PATCH /admin/todo), ohne sie nur durch die Quelle.
 */
import { readFileSync } from "node:fs";
let gut = 0, rot = 0; const ok = (b: unknown, t: string) => { if (b) gut++; else { rot++; console.log(`FEHLT: ${t}`); } };
const lies = (f: string) => readFileSync(f, "utf8");
ok(/faellig_am instanceof Date \? berlinToday\(r\.faellig_am\)/.test(lies("server/routes/fiaon-betreiber-todo.ts")), "Aufgabenliste: ein Datum aus der Datenbank wird JJJJ-MM-TT");
ok(!/String\(r\.faellig_am\)\.slice\(0, 10\)\} \(/.test(lies("server/lib/fiaon-postmeister-dossier.ts")), "Akte für Mara: Rate mit lesbarem Tag");
ok(!/String\(rate\.faellig_am\)\.slice/.test(lies("server/lib/fiaon-inkasso.ts")), "Härtefall-Vermerk: Tag wie im Kalender");
if (/@127\.0\.0\.1[:/]/.test(process.env.DATABASE_URL ?? "") && !/:1\/|:9\//.test(process.env.DATABASE_URL ?? "")) {
  const { sqlPool: db } = await import("../server/lib/db-pool");
  const router = (await import("../server/routes/fiaon-betreiber-todo")).default as any;
  const weg = (pfad: string, art: "get" | "patch") => { const s = router.stack.find((l: any) => l.route?.path === pfad && l.route.methods?.[art]); return s.route.stack[s.route.stack.length - 1].handle; };
  const ruf = (pfad: string, art: "get" | "patch", params: any = {}, body: any = {}) => new Promise<any>((fertig) => { const res: any = { status: () => res, json: (j: any) => { fertig(j); return res; } }; void weg(pfad, art)({ params, body, headers: {}, session: {}, query: {} }, res); });
  await ruf("/admin/todo", "get");
  const [n] = (await db`INSERT INTO fiaon_betreiber_todos (titel, bereich, prioritaet, faellig_am, quelle) VALUES ('Prüfstand Frist', 'sonstiges', 2, '2027-01-08', 'betreiber') RETURNING id`) as any[];
  const [a] = (await db`INSERT INTO fiaon_betreiber_todos (titel, bereich, prioritaet, faellig_am, quelle) VALUES ('Prüfstand ohne Frist', 'sonstiges', 2, NULL, 'betreiber') RETURNING id`) as any[];
  const liste = (await ruf("/admin/todo", "get")).todos as any[], z = liste.find((t) => t.id === Number(n.id));
  ok(z?.faelligAm === "2027-01-08", `Liste zeigt die Frist: ${z?.faelligAm}`); ok(liste.find((t) => t.id === Number(a.id))?.faelligAm === null, "ohne Frist bleibt leer");
  ok(liste.filter((t) => t.faelligAm).every((t) => /^\d{4}-\d{2}-\d{2}$/.test(t.faelligAm)), "jede Frist in der Liste ist ein lesbarer Tag");
  // Die Seite schickt beim Speichern die Frist zurück, die sie bekommen hat.
  const p = await ruf("/admin/todo/:id", "patch", { id: String(n.id) }, { prioritaet: 1, faelligAm: z?.faelligAm });
  const [d] = (await db`SELECT faellig_am::text AS f, prioritaet FROM fiaon_betreiber_todos WHERE id = ${n.id}`) as any[];
  ok(p.ok && d.f === "2027-01-08" && Number(d.prioritaet) === 1, `Wichtigkeit ändern behält die Frist: ${d.f}`);
  await db`DELETE FROM fiaon_betreiber_todos WHERE id = ANY(${[Number(n.id), Number(a.id)]}::int[])`; await db.end();
}
console.log(`\n${gut} grün, ${rot} rot`); process.exit(rot ? 1 : 0);
