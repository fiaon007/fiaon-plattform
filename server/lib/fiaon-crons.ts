// ═══════════════════════════════════════════════════════════════════════════
// LAUFEN TAGESLÄUFE IN DIESEM PROZESS?
//
// DER VORFALL (08.08.2026)
// Auf einem Entwicklungsrechner lief `npm run dev` — gegen die
// PRODUKTIONSDATENBANK, denn eine andere gibt es nicht. Zwanzig Minuten später
// feuerte ein frisch eingebauter Tageslauf und markierte 26 echte Kunden als
// „angeschrieben", ohne dass eine einzige Mail rausging: Die
// Entwicklungsmaschine hat keinen Mail-Kanal. Reparabel, aber vermeidbar.
//
// DIE REGEL
// Ein Prozess führt nur dann Tagesläufe aus, wenn er der BETRIEB ist. Das ist
// keine Annahme über die Umgebung, sondern eine ausdrückliche Aussage:
//   NODE_ENV=production  → das hier ist der Betrieb
//   CRONS=an             → ich weiß, was ich tue (lokaler Test)
//
// Alles andere läuft ohne Automatik. Wer einen Lauf prüfen will, ruft ihn von
// Hand über sein Skript oder die Admin-Route auf — dann ist es eine
// Entscheidung und kein Nebeneffekt des Startens.
// ═══════════════════════════════════════════════════════════════════════════

export const CRONS_AN =
  // CRONS=aus schaltet die Läufe auch in Produktion ab — nötig beim Umzug (23.08.2026):
  // Der neue Frankfurt-Service läuft vor der Umschaltung auf einer Datenkopie und darf
  // keine Erinnerungen, Mails oder Buchungen doppelt auslösen.
  String(process.env.CRONS || "").toLowerCase() !== "aus" &&
  (process.env.NODE_ENV === "production" || String(process.env.CRONS || "").toLowerCase() === "an");

let gemeldet = false;

/**
 * Registriert einen Tageslauf — oder eben nicht.
 *
 * Statt jede Aufrufstelle mit einem `if` zu versehen (das man vergessen kann),
 * geht die Registrierung durch diese eine Tür.
 */
export function tageslauf(
  name: string,
  /**
   * Die Arbeit selbst — sie wird ERWARTET (`await fn()`).
   *
   * ── WARUM HIER KEIN `catch` STEHEN DARF (02.09.2026) ──────────────────
   * Bis heute übergab fast jeder Lauf eine Hülle der Form
   *   `() => { arbeit().catch(e => console.error(e)) }`
   * Die kehrt SOFORT zurück. `laufMitHistorie` maß deshalb 0 ms, schrieb
   * jedes Mal 'erfolg' und sah nie einen Fehler — in vierzehn Tagen standen
   * über 12.000 Läufe in der Historie und NULL Fehler, obwohl darunter
   * Ratenmotor, Zahlungserinnerungen und der Postmeister liefen. Auch die
   * Sperre gegen gleichzeitige Läufe war wirkungslos, weil die Zeile sofort
   * auf 'erfolg' drehte.
   *
   * Deshalb: das Promise ZURÜCKGEBEN und den Fehler durchlassen. Die
   * Historie fängt ihn und schreibt 'fehler' mit Text — das ist der Ort, an
   * dem ihn jemand sieht.
   */
  fn: () => void | Promise<unknown>,
  intervallMs: number,
  opts: {
    /**
     * Ein ZWEITER Grund, warum dieser Lauf laufen darf — für Läufe mit eigenem
     * lokalen Testschalter (z. B. `ABO_MOTOR_LOKAL=1`).
     *
     * ── WARUM DAS HIER STEHT UND NICHT DORT (17.08.2026) ─────────────────
     * Der Abo-Motor hatte seine eigene `if (NODE_ENV === "production" ||
     * ABO_MOTOR_LOKAL)`-Zeile. Sie war richtig — aber sie war die vierte
     * Fassung derselben Regel im Haus. GEMESSEN: von sieben zeitgesteuerten
     * Läufen gingen zwei ganz an der Bremse vorbei, zwei prüften selbst, drei
     * nahmen die Registratur.
     *
     * Damit ALLE durch diese eine Tür gehen können, ohne ihren eigenen
     * Testschalter zu verlieren, nimmt die Tür ihn hier auf.
     */
    auchWenn?: boolean;
    /** Einmal kurz nach dem Start laufen (Millisekunden). 0 = nicht. */
    beimStartNach?: number;
    /**
     * Nur ausführen, wenn der letzte ERFOLG länger her ist als so viele Stunden.
     *
     * Das ersetzt starre Uhrzeit-Fenster: Ein Lauf, der einmal am Tag laufen
     * soll, bekommt `alleXStunden: 20` und holt sich beim nächsten Takt selbst
     * ein — auch wenn der Server um 6 Uhr geschlafen hat. Genau daran ist der
     * Folgelauf im August fünfzehn Tage lang gescheitert.
     *
     * Ohne Angabe läuft der Lauf bei jedem Takt (für Läufe, die ihre Arbeit
     * selbst takten).
     */
    alleXStunden?: number;
    /**
     * Nur für Minutentakte, die fast immer nichts zu tun haben (28.09.2026,
     * E-253: wa_zentrale_fortsetzen). Die Arbeit meldet mit `true`, dass sie
     * etwas getan hat — nur dann (oder bei einem Fehler) entsteht eine Zeile in
     * fiaon_lauf_historie. Sonst legte ein Minutentakt je Instanz 1.440 Zeilen
     * am Tag auf eine Tabelle, die niemand aufräumt (gemessen 28.09.: 105.531
     * Zeilen, 11.057 in 24 h). Gleichzeitige Läufe verhindert hier der Prozess
     * selbst; die Arbeit muss über Instanzen hinweg selbst atomar sein.
     */
    nurMitErgebnis?: boolean;
  } = {},
): void {
  if (!CRONS_AN && !opts.auchWenn) {
    if (!gemeldet) {
      console.log("[CRONS] Tagesläufe AUS — kein Produktionsbetrieb. Einschalten mit CRONS=an.");
      gemeldet = true;
    }
    REGISTRIERT.push({ name, intervallMs, laeuft: false });
    return;
  }
  // ── JEDER LAUF GEHT DURCH DIE HISTORIE ────────────────────────────────
  // Auch die, die ihre Arbeit selbst takten (der Abo-Motor prüft sein
  // Versandfenster, die Lead-Strecke ihren Slot). Für sie ist `alleXStunden`
  // nicht gesetzt — sie laufen wie bisher bei jedem Takt, hinterlassen aber
  // eine Spur. Ohne die Spur ist keine Ampel möglich, und ohne Ampel wiederholt
  // sich der 15-Tage-Ausfall vom August.
  // ── Mara-Topsales 08.10.2026 (Justin): DAS ERGEBNIS WIRD GESCHRIEBEN ─────────────────────────
  // Bis heute verwarf diese Hülle, was der Lauf zurückgab: Von 22.236 Historienzeilen in 48 h trugen 3 eine Meldung,
  // alles stand auf „erfolg“ — auch die Abbruch-Kette, die 47 Tage lang keine einzige Mail verschickte, und Mara an
  // Tagen mit 0–2 Mails. Jetzt steht das Ergebnis kurz und ohne Personendaten in `meldung` (laufMeldung), bei den
  // Verkaufsläufen mit der Zahl „versandt“ — daraus alarmiert verkaufsLaeufeWachen.
  const sicher = opts.nurMitErgebnis
    ? () => { void stillerLauf(name, fn).catch((err) => console.error(`[CRONS] ${name}:`, err)); }
    : () => {
      void laufMitHistorie(
        name,
        async () => await fn(),
        { alleXStunden: opts.alleXStunden, meldung: (e) => laufMeldung(name, e) },
      ).catch((err) => console.error(`[CRONS] ${name}:`, err));
    };
  if (opts.beimStartNach && opts.beimStartNach > 0) setTimeout(sicher, opts.beimStartNach);
  setInterval(sicher, intervallMs);
  REGISTRIERT.push({ name, intervallMs, laeuft: true });
}

/**
 * Ein Minutentakt mit `nurMitErgebnis` (E-253): eine Historienzeile nur, wenn die
 * Arbeit `true` meldet (etwas getan) oder scheitert — der Fehler wird wie in
 * laufMitHistorie GESCHRIEBEN, nicht verschluckt. Solange derselbe Prozess noch
 * daran arbeitet, fängt kein zweiter Durchlauf an.
 */
const stillAktiv = new Set<string>();
export async function stillerLauf(name: string, fn: () => void | Promise<unknown>): Promise<void> {
  if (stillAktiv.has(name)) return;
  stillAktiv.add(name);
  const start = Date.now();
  const zeile = async (ergebnis: "erfolg" | "fehler", fehler: string | null) => {
    const { sqlPool } = await import("./db-pool");
    await sqlPool`
      INSERT INTO fiaon_lauf_historie (name, ergebnis, begonnen, beendet, dauer_ms, fehler)
      VALUES (${name}, ${ergebnis}, ${new Date(start)}, NOW(), ${Date.now() - start}, ${fehler})`.catch(() => {});
  };
  try {
    if ((await fn()) === true) await zeile("erfolg", null);
  } catch (err) {
    const text = err instanceof Error ? err.message : String(err);
    console.error(`[CRONS] ${name} FEHLER:`, err);
    await zeile("fehler", text.slice(0, 2000));
  } finally {
    stillAktiv.delete(name);
  }
}

/** E-490 F3: Läufe mit Historie (laufMitHistorie), die in DIESEM Prozess gerade arbeiten — gezählt (Takt und Knopf zugleich). */
const historieAktiv = new Map<string, number>();

/**
 * E-490 F3 (09.11.2026): Arbeitet der Lauf `name` gerade in DIESEM Prozess (ein Takt mit nurMitErgebnis oder ein Lauf über
 * laufMitHistorie)? Für Wächter, die nicht mitten in die Arbeit eines anderen Laufs lesen dürfen — der Ergebnis-Wächter
 * „Lead-Kette“ las sonst, während wa_global_takt noch sendete, und meldete überholte rote Fälle. Ein ZWEITER Prozess (kurz
 * beim Deploy) ist hier unsichtbar; dagegen hilft beim Wächter die zweite Bestätigung (fiaon-lead-takt-regeln.ts).
 */
export function laufAktiv(name: string): boolean {
  return stillAktiv.has(name) || (historieAktiv.get(name) ?? 0) > 0;
}

/**
 * E-490 F3: warten, bis der Lauf `name` in diesem Prozess fertig ist — alle `schrittMs` (Vorgabe 200) geprüft, höchstens
 * `hoechstensMs` (Vorgabe 30 s). `fertig: false` = die Zeit lief ab; der Aufrufer arbeitet trotzdem weiter (lesen statt hängen).
 */
export async function warteBisLaufFertig(name: string, opt: { hoechstensMs?: number; schrittMs?: number } = {}): Promise<{ fertig: boolean; gewartetMs: number }> {
  const hoechstens = Math.max(0, opt.hoechstensMs ?? 30_000);
  const schritt = Math.max(10, opt.schrittMs ?? 200);
  const start = Date.now();
  while (laufAktiv(name)) {
    if (Date.now() - start >= hoechstens) return { fertig: false, gewartetMs: Date.now() - start };
    await new Promise((r) => setTimeout(r, schritt));
  }
  return { fertig: true, gewartetMs: Date.now() - start };
}

/**
 * Alle registrierten Läufe — für die Admin-Ansicht und den Prüfstand.
 *
 * Eine Regel, die man nicht nachzählen kann, glaubt man nicht. Diese Liste
 * beantwortet „welche Automatik läuft hier eigentlich?" ohne Grep.
 */
export const REGISTRIERT: { name: string; intervallMs: number; laeuft: boolean }[] = [];

// ═══════════════════════════════════════════════════════════════════════════
// SELBSTÜBERWACHUNG UND FÄLLIGKEIT
//
// ── DER VORFALL, AUS DEM DAS HIER ENTSTANDEN IST (30.08.2026) ──────────────
// `followup_last_run` stand fünfzehn Tage still, und niemand hat es gemerkt.
// Zwei Ursachen, die zusammen erst den stillen Ausfall ergeben:
//
//   1. DIE STARRE UHRZEIT. Der Lauf durfte nur in der 6-Uhr-Stunde (Wien)
//      weitermachen. Ein Prozess, der in dieser einen Stunde nicht lebt —
//      Neustart, Deploy, ein schlafender Dienst —, hat den Tag verloren. Und
//      den nächsten. Ein Fenster ohne Nachhol-Logik ist eine Wette darauf, dass
//      der Server zur richtigen Minute wach ist.
//
//   2. KEINE SPUR. Von acht Läufen schrieben drei ihren Stand — jeder anders.
//      Fünf schrieben nichts. „Nicht gelaufen" war von „nichts zu tun" nicht zu
//      unterscheiden, also gab es nichts zu überwachen.
//
// ── DIE ANTWORT ───────────────────────────────────────────────────────────
// Beides gehört in DIESE Datei, nicht in acht Aufrufstellen. Dasselbe Argument
// wie bei der Produktionsbremse darüber: Eine Regel, die jede Aufrufstelle
// selbst kennen muss, wird an der neunten vergessen.
//
//   · `istFaellig` fragt die HISTORIE, nicht die Uhr: „liegt der letzte
//     ERFOLGREICHE Durchlauf länger zurück als das Fenster?" Damit holt ein
//     Lauf sich beim nächsten Takt selbst ein — egal, wann der Server aufwacht.
//   · `laufMitHistorie` schreibt Start, Ende, Dauer und Ergebnis. Auch den
//     Fehler. Besonders den Fehler.
// ═══════════════════════════════════════════════════════════════════════════

/** Ab wann gilt ein Lauf als überfällig? Dieselbe Grenze wie die Ampel. */
export const AMPEL_GELB_STUNDEN = 26;
export const AMPEL_ROT_STUNDEN = 50;

/**
 * Ist dieser Lauf fällig?
 *
 * @param name    Der Name aus `tageslauf(...)`.
 * @param stunden Wie lange darf der letzte ERFOLG zurückliegen?
 *
 * Gezählt wird ab dem letzten Erfolg, nicht ab dem letzten Versuch: Ein Lauf,
 * der dreimal scheitert, ist weiter fällig. Zählte man Versuche, hätte ein
 * kaputter Lauf sich selbst stillgelegt.
 *
 * Kein Eintrag = fällig. Ein Lauf, der noch nie gelaufen ist, soll laufen.
 */
export async function istFaellig(name: string, stunden: number): Promise<boolean> {
  const { sqlPool } = await import("./db-pool");
  try {
    const [r] = (await sqlPool`
      SELECT begonnen FROM fiaon_lauf_historie
      WHERE name = ${name} AND ergebnis = 'erfolg'
      ORDER BY begonnen DESC LIMIT 1
    `) as any[];
    if (!r?.begonnen) return true;
    return Date.now() - new Date(r.begonnen).getTime() >= stunden * 3_600_000;
  } catch (e) {
    // Fehlt die Tabelle (Migration noch nicht gelaufen), darf der Lauf NICHT
    // blockieren: Eine fehlende Überwachung ist ein Grund, mehr zu laufen, nicht
    // weniger.
    console.error(`[CRONS] istFaellig(${name}):`, e instanceof Error ? e.message : e);
    return true;
  }
}

/** Wann lief ein Lauf zuletzt erfolgreich, und was war zuletzt überhaupt? */
export async function laufStand(name: string): Promise<{
  letzterErfolg: string | null; letzterVersuch: string | null;
  letzterFehler: string | null; letzteMeldung: string | null; stundenHer: number | null;
}> {
  const { sqlPool } = await import("./db-pool");
  const [r] = (await sqlPool`
    SELECT
      (SELECT begonnen FROM fiaon_lauf_historie
        WHERE name = ${name} AND ergebnis = 'erfolg' ORDER BY begonnen DESC LIMIT 1) AS erfolg,
      (SELECT begonnen FROM fiaon_lauf_historie
        WHERE name = ${name} AND ergebnis <> 'uebersprungen' ORDER BY begonnen DESC LIMIT 1) AS versuch,
      (SELECT fehler FROM fiaon_lauf_historie
        WHERE name = ${name} AND ergebnis = 'fehler' ORDER BY begonnen DESC LIMIT 1) AS fehler,
      (SELECT meldung FROM fiaon_lauf_historie
        WHERE name = ${name} AND ergebnis = 'erfolg' ORDER BY begonnen DESC LIMIT 1) AS meldung
  `.catch(() => [{}])) as any[];
  const erfolg = r?.erfolg ? new Date(r.erfolg) : null;
  return {
    letzterErfolg: erfolg ? erfolg.toISOString() : null,
    letzterVersuch: r?.versuch ? new Date(r.versuch).toISOString() : null,
    letzterFehler: r?.fehler ?? null,
    letzteMeldung: r?.meldung ?? null,
    stundenHer: erfolg ? Math.round((Date.now() - erfolg.getTime()) / 3_600_000) : null,
  };
}

/**
 * Einen Lauf ausführen und festhalten, was dabei herauskam.
 *
 * ── DIE SPERRE ────────────────────────────────────────────────────────────
 * Zwei Instanzen (oder ein Takt, der einen noch laufenden überholt) würden
 * dasselbe zweimal tun — bei Mahnungen heißt das zwei Mails an denselben
 * Menschen. Die Sperre ist eine Zeile in der Historie mit `ergebnis = 'laeuft'`
 * und einem Alter unter zwei Stunden.
 *
 * Zwei Stunden, weil ein hängengebliebener Lauf sonst für immer sperrt. Eine
 * Sperre ohne Verfall ist eine Sperre, die irgendwann alles anhält.
 */
export async function laufMitHistorie<T>(
  name: string,
  fn: () => Promise<T>,
  opts: { alleXStunden?: number; meldung?: (e: T) => string | null; sperreMinuten?: number } = {},
): Promise<{ gelaufen: boolean; grund?: string; ergebnis?: T }> {
  const { sqlPool } = await import("./db-pool");

  if (opts.alleXStunden && !(await istFaellig(name, opts.alleXStunden))) {
    return { gelaufen: false, grund: "noch nicht fällig" };
  }

  // ── WIE LANGE EINE SPERRE GILT (02.09.2026) ──────────────────────────────
  // Bis heute galten pauschal zwei Stunden. Das war zu grob, und es hat an
  // diesem Abend real geschadet: Ein Postmeister-Lauf wurde vom Neustart des
  // Dienstes mitten in der Arbeit unterbrochen. Seine Zeile blieb auf
  // 'laeuft' stehen — und sperrte den Agenten anschließend ZWEI STUNDEN,
  // obwohl sein Takt fünf Minuten beträgt und der Prozess, der ihn hielt,
  // längst nicht mehr existierte.
  //
  // Vor dem Umbau der Läufe konnte das nicht passieren: Die Zeile drehte
  // sofort auf 'erfolg', also gab es nie ein Waisenkind. Die neue Genauigkeit
  // hat diese Möglichkeit überhaupt erst geschaffen — sie muss also auch die
  // Antwort mitbringen.
  //
  // Die Frist richtet sich jetzt nach dem Takt: dreimal das Intervall, aber
  // mindestens 15 Minuten und höchstens zwei Stunden. Ein Fünf-Minuten-Lauf
  // ist damit nach einer Viertelstunde wieder frei, ein Sechs-Stunden-Lauf
  // behält seine zwei Stunden Schutz.
  const takt = REGISTRIERT.find((r) => r.name === name)?.intervallMs ?? 0;
  const minuten = opts.sperreMinuten
    ?? Math.min(120, Math.max(15, Math.round((takt * 3) / 60_000)));
  const [offen] = (await sqlPool`
    SELECT id, begonnen FROM fiaon_lauf_historie
    WHERE name = ${name} AND ergebnis = 'laeuft'
      AND begonnen > NOW() - (${minuten} || ' minutes')::interval
    LIMIT 1
  `.catch(() => [])) as any[];
  if (offen) return { gelaufen: false, grund: "läuft bereits" };

  // Was älter ist als die Frist, war ein Abbruch — kein Prozess arbeitet noch
  // daran. Die Zeile wird als solche gekennzeichnet, statt stumm liegen zu
  // bleiben: Eine Historie voller ewiger 'laeuft'-Zeilen verschweigt, dass
  // etwas mittendrin gestorben ist. (Am 02.09. stand die älteste seit 13 Tagen.)
  await sqlPool`
    UPDATE fiaon_lauf_historie
       SET ergebnis = 'abgebrochen', beendet = NOW(),
           fehler = COALESCE(fehler, 'Der Dienst wurde während des Laufs beendet (Neustart oder Absturz).')
     WHERE name = ${name} AND ergebnis = 'laeuft'
       AND begonnen <= NOW() - (${minuten} || ' minutes')::interval
  `.catch(() => {});

  const [zeile] = (await sqlPool`
    INSERT INTO fiaon_lauf_historie (name, ergebnis) VALUES (${name}, 'laeuft')
    RETURNING id
  `.catch(() => [{ id: null }])) as any[];
  const id = zeile?.id ?? null;
  const start = Date.now();

  // E-490 F3: für laufAktiv — dieser Prozess arbeitet jetzt an `name` (bis zum finally unten).
  historieAktiv.set(name, (historieAktiv.get(name) ?? 0) + 1);
  try {
    const ergebnis = await fn();
    const dauer = Date.now() - start;
    if (id) {
      // Mara-Topsales 08.10.2026: Eine Meldung, die nichts zu sagen hat (null), bleibt leer — nicht der Text „null“.
      let meldung: string | null = null;
      try { const m = opts.meldung ? opts.meldung(ergebnis) : null; meldung = m == null ? null : String(m).slice(0, 2000); } catch { meldung = null; }
      await sqlPool`
        UPDATE fiaon_lauf_historie
        SET ergebnis = 'erfolg', beendet = NOW(), dauer_ms = ${dauer},
            meldung = ${meldung}
        WHERE id = ${id}
      `.catch(() => {});
    }
    return { gelaufen: true, ergebnis };
  } catch (err) {
    const dauer = Date.now() - start;
    const text = err instanceof Error ? `${err.message}` : String(err);
    // Der Fehler wird GESCHRIEBEN, nicht verschluckt. Genau dieses stille
    // `.catch()` hat den Ausfall vom August unsichtbar gemacht.
    console.error(`[CRONS] ${name} FEHLER:`, err);
    if (id) {
      await sqlPool`
        UPDATE fiaon_lauf_historie
        SET ergebnis = 'fehler', beendet = NOW(), dauer_ms = ${dauer},
            fehler = ${text.slice(0, 2000)}
        WHERE id = ${id}
      `.catch(() => {});
    }
    return { gelaufen: false, grund: `Fehler: ${text}` };
  } finally {
    const rest = (historieAktiv.get(name) ?? 1) - 1;
    if (rest > 0) historieAktiv.set(name, rest); else historieAktiv.delete(name);
  }
}

/**
 * Läufe, die zu lange ausbleiben — mit dem Satz, was dadurch ausfällt.
 *
 * Der Satz steht HIER und nicht in der Oberfläche: Eine Ampel ohne Folge ist
 * eine Farbe. Wer „rot" sieht und nicht weiß, was liegen bleibt, priorisiert
 * nicht.
 */
export const LAUF_FOLGEN: Record<string, { zweck: string; folge: string; fenster: number }> = {
  "followup-und-termine": {
    zweck: "Einstufung, Zuteilung herrenloser Zahlungsmelder, Eskalation überfälliger Zahlungszusagen",
    folge: "Bezahlbereite Kunden liegen in niemandes Liste, gebrochene Zusagen werden "
      + "nicht eskaliert, und die Stufen veralten.",
    fenster: 24,
  },
  // 27.08.2026: Der Clarity-Lauf gehört in DIESEN Katalog, nicht nur in die
  // Registratur. Die Ampel-Liste liest hier — ein Lauf, der nur registriert
  // ist, fällt beim Ausfall niemandem auf. Genau daran ist der Folgelauf im
  // August fünfzehn Tage lang gescheitert.
  "clarity-besucher": {
    zweck: "Besucherzahlen und Ärgernis-Metriken von Microsoft Clarity holen und ablegen",
    folge: "Das Besucher-Dashboard bleibt auf dem alten Stand stehen — und weil Clarity "
      + "nur die letzten drei Tage herausgibt, entsteht eine Lücke im Verlauf, die sich "
      + "nicht mehr schließen lässt.",
    // 30 statt 24: Der Lauf holt bewusst nur alle 20 Stunden, und Clarity setzt
    // sein Tageslimit um Mitternacht UTC zurück. Bei 24 stünde die Ampel jeden
    // zweiten Tag kurz auf Gelb, ohne dass etwas fehlt.
    fenster: 30,
  },
  // E-454 (28.10.2026): Google Search Console — holt ab 05:00 Berlin einmal am Tag. Ein Abruf ohne Daten (Zugang
  // fehlt, Google antwortet nicht) wirft und steht als Fehler in der Historie, nie als Erfolg.
  "google-search-console": {
    zweck: "Google-Zahlen (Klicks, Suchanfragen, Sitemaps, URL-Prüfung) aus der Search Console holen und ablegen",
    folge: "Chefbüro › Besucher › Google bleibt auf dem alten Stand — „Neu bei Google“ und „Fast auf Seite 1“ "
      + "veralten, und neu aufgenommene Seiten fallen niemandem auf.",
    fenster: 30,
  },
  // E-378: Die eigene Messung verspricht in der Datenschutzerklärung (III a) eine Löschfrist.
  "besuch-aufraeumen": {
    zweck: "Eigene Besuchermessung nach 400 Tagen löschen (Datenschutzerklärung III a)",
    folge: "Messdaten bleiben länger liegen, als die Datenschutzerklärung zusagt.",
    fenster: 50,
  },
  "betreuer-kopie-angleich": {
    zweck: "Betreuer-Kopie am Antrag stuendlich an die Person angleichen (eine Wahrheit)",
    folge: "Management und Telefon nennen wieder verschiedene Betreuer — Kunden werden "
      + "faelschlich als frei oder als vergeben behandelt.",
    fenster: 3,
  },
  "abo-motor": {
    zweck: "Raten anlegen, Rechnungen stellen, überfällig stellen, Inkasso zuteilen",
    folge: "Kunden bekommen keine Abo-Rechnung — es fehlt Geld, das niemand anmahnt.",
    fenster: 2,
  },
  auszahlungstag: {
    zweck: "Vorgemerkte Buchungen (Gehalt) am Freigabetag bestätigen; ab dem 15. das bestätigte Guthaben aller in die Auszahlung stellen",
    folge: "Gehalt bleibt vorgemerkt, Provisionen bleiben liegen — die Mitarbeiter sehen ihr Geld nicht kommen.",
    fenster: 26,
  },
  zahlungserinnerungen: {
    zweck: "Zahlungserinnerungen an Kunden mit offener Rechnung",
    folge: "Offene Rechnungen werden nicht angemahnt.",
    fenster: 24,
  },
  "lead-nachfass-und-verteilung": {
    zweck: "Lead-Strecke versenden, neue Leads zuweisen",
    folge: "Neue Leads bekommen keine Nachfassmail und liegen bei niemandem.",
    fenster: 24,
  },
  "rueckruf-eskalation": {
    zweck: "Rückrufwünsche eskalieren, deren 24-Stunden-Frist gerissen ist",
    folge: "Ein Kunde, der um Rückruf bittet, wartet unbegrenzt auf eine Antwort.",
    fenster: 24,
  },
  "agent-rueckruf-erinnerungen": {
    zweck: "Den Zuständigen an seinen eigenen Rückruftermin erinnern",
    folge: "Der Agent erfährt nichts von seinem Termin — der Kunde wartet.",
    fenster: 24,
  },
  "warten-nummern-nachtragen": {
    zweck: "Wartezustände nachtragen (Nummernkorrektur, Terminbitte)",
    folge: "Kunden stehen in Arbeitslisten, obwohl auf sie gewartet wird.",
    fenster: 24,
  },
  "aufnahmen-aufraeumen": {
    zweck: "Gesprächsaufnahmen nach Ablauf der Frist löschen (DSGVO)",
    folge: "Aufnahmen liegen länger als erlaubt — ein Datenschutzverstoß, der wächst.",
    fenster: 24,
  },
  // E-585 (17.12.2026): Guthaben-Wächter der Telefonie — liest stündlich das Twilio-Guthaben.
  "hotline-waechter": {
    zweck: "Stündlich prüfen: Twilio-Konto aktiv, Hotline-Nummer richtig eingestellt (Notfall-Weg, Status), Ansage erreichbar",
    folge: "Fällt die Hotline-Ansage aus, merkt es niemand — Kunden rufen ins Leere, bis sich jemand beschwert.",
    fenster: 3,
  },
  "london-hotline": {
    zweck: "Stündlich: Hat Twilio den UK-Firmennachweis freigegeben? Dann die Londoner Hotline-Nummer kaufen und wie die 089 einstellen; gelbe Zeile zum Eintragen auf der Website",
    folge: "Die London-Nummer (wichtig für FIAON LTD) bleibt nach der Freigabe ungekauft, bis es jemand bemerkt.",
    fenster: 3,
  },
  "hotline-klienten-info": {
    zweck: "EINMAL (Sperre in fiaon_settings): im Portal jedes laufenden Mandats den Satz „Sie erreichen uns jetzt auch telefonisch …“ mit allen Hotlines",
    folge: "Klienten erfahren nicht, dass FIAON jetzt telefonisch erreichbar ist (Portal und Mail nicht synchron).",
    fenster: 3,
  },
  "telefon-guthaben": {
    zweck: "Twilio-Guthaben stündlich lesen; unter 30 $ rote Zeile in der Alarm-Tafel",
    folge: "Das Guthaben läuft unbemerkt auf 0 — dann stehen Hotline, Office-Telefon und Handy-Brücke still.",
    fenster: 3,
  },
  // E-379 (15.10.2026): Der Ratgeber-Lauf stand bis heute NICHT hier — sechs Wochen ohne einen Artikel fielen niemandem
  // auf. „erfolg" heißt jetzt: Für den Tag (vor 06:00: den Vortag) ist je Bereich ein Artikel erschienen. Fehlt einer,
  // schreibt der Lauf „fehler" (ratgeberLaufPruefen) — bleibt das 26 Stunden so, wird die Ampel gelb und warnt.
  // E-380 (15.10.2026): Meta-Automatik. Ohne Posting-Rechte läuft der Posten-Lauf leer (Erfolg) — er
  // gehört trotzdem in den Katalog: Fällt er aus, stehen geplante Posts still, und niemand merkt es.
  // E-382: Ohne diesen Lauf bleibt eine Guthaben-Pause nach dem Aufladen stehen, bis jemand den Knopf drückt.
  // E-386 (16.10.2026): Lieferstrecke der Partner-Kooperation. Fällt der Lauf aus, bleibt die Monatsrechnung liegen.
  koop_liefer_lauf: {
    zweck: "Partner-Kooperation: hängende Übermittlungen nachholen, Partnerbereich nach der Annahme schicken, Monatsrechnung am Monatsersten, Zahlungserinnerung",
    folge: "Kontakte erreichen den Partner nicht, und die Monatsrechnung für gelieferte Kontakte entsteht nicht — Geld bleibt liegen.",
    fenster: 3,
  },
  // E-617 (21.12.2026): Gespräch beim Vorsorge-Partner.
  koop_gespraech: {
    zweck: "Gespräch beim Vorsorge-Partner: Erinnerung an den Kunden (Vortag, eine Stunde vorher) und Morgenüberblick an den Partner, alle 10 Minuten",
    folge: "Kunden vergessen ihren Termin, und der Partner beginnt den Tag ohne seine Liste.",
    fenster: 2,
  },
  // E-487 (09.11.2026): Ohne diesen Lauf bleibt eine Partner-Empfehlung ohne Person — ihre Zahlungen zählen nicht für die Provision.
  koop_empfehlung_zuordnen: {
    zweck: "Partner-Empfehlungen ohne Person zuordnen (Anfrage, E-Mail, Telefon, Name, Angebot); unklare Fälle als Aufgabe an Justin; alte Empfehlungen mit Telefon einmal an die zuständige Person",
    folge: "Zahlende Kunden aus einer Empfehlung stehen im Partnerbereich mit 0,00 € — die Provision des Partners fehlt in der Gutschrift.",
    fenster: 3,
  },
  // E-487 (09.11.2026): Maras Mail „Ihr Vorsorge-Überblick“. Ohne Freigabe läuft der Takt leer (Erfolg) — er gehört trotzdem
  // in den Katalog: Fällt er nach der Freigabe aus, geht keine Einladung raus, und niemand merkt es.
  vorsorge_mail: {
    zweck: "Maras Mail „Ihr Vorsorge-Überblick“ nach Justins Freigabe: alle 30 Minuten, 09–19 Uhr, höchstens 60 am Tag, je Mensch eine",
    folge: "Nach der Freigabe im Mailwerk geht keine Einladung raus — der Vorsorge-Überblick und die Termine beim Partner bleiben ungenutzt.",
    fenster: 2,
  },
  ki_selbstheilung: {
    zweck: "Automatische KI-Pause (Guthaben leer) alle 10 Minuten per Probe prüfen und von selbst aufheben, sobald wieder abgebucht wird",
    folge: "Nach dem Aufladen bleibt die KI pausiert — Mara, Postmeister, Ratgeber und Belegerkennung stehen, bis jemand „KI wieder aktivieren“ drückt.",
    fenster: 1,
  },
  social_meta_posten: {
    zweck: "Freigegebene Posts aus dem Social-Studio zur Planzeit auf Instagram und Facebook veröffentlichen und im Studio melden",
    folge: "Geplante Posts gehen nicht raus — Instagram und Facebook bleiben still, obwohl im Studio alles freigegeben ist.",
    fenster: 2,
  },
  social_web_bilder: {
    zweck: "Kleine Bilder (480 px) für das Instagram-Fenster der Website rechnen",
    folge: "Neue Beiträge laden auf der Startseite als großes Original — die Seite wird am Handy langsam.",
    fenster: 3,
  },
  meta_utm: {
    zweck: "Jede laufende Meta-Anzeige, die auf fiaon.com führt, bekommt einmal die utm-Parameter (Kampagne, Anzeigengruppe, Anzeige)",
    folge: "Neue Website-Anzeigen landen in Chefbüro › Besucher nur als „Facebook/Instagram“ — Kampagne und Kosten je Kauf sind nicht zuzuordnen.",
    fenster: 3,
  },
  "ratgeber-tagesartikel": {
    zweck: "Ratgeber: jeden Tag ab 06:00 einen neuen, aktuellen Artikel für Business (FIAON Global, /business/wissen) recherchieren, schreiben, streng prüfen und veröffentlichen (Privat seit E-531 ohne Tagesartikel)",
    folge: "Auf /business/wissen erscheinen keine neuen Ratgeber; die Seiten veralten, und der organische Kanal von FIAON Global bekommt keinen Nachschub.",
    fenster: 26,
  },
  // 17.09.2026 (E-188): „Mein Auftrag" von FIAON Global. Die Pakete sagen Pflichtenkalender und
  // monatlichen Durchgang zu — bleibt dieser Lauf aus, bleibt beides stumm, und niemand merkt es,
  // weil ein Firmenkunde sich nicht über eine Erinnerung beschwert, die er nie bekommen hat.
  // 19.09.2026: Firmen-Radar — sucht stündlich (6–20 Uhr Berlin) bis zu drei Mal, bis 50 geprüfte Firmen im Radar stehen.
  firmen_radar: {
    zweck: "Firmen-Radar: rund um die Uhr bis 50 QUALIFIZIERTE Firmen am Tag (Kapitalsignal ≥ 3, E-337) aus DE/AT/CH suchen, Website, Impressum und Entscheider prüfen, höchstens 30 Suchläufe am Tag",
    folge: "Im Chefbüro stehen keine neuen Firmen für persönliche Mails; der Vertrieb von FIAON Global bekommt keinen Nachschub.",
    fenster: 26,
  },
  // E-337 (12.10.2026): Firmen-Radar → Vertrieb. Antworten lesen und einordnen, Mara antwortet, Nachfassen, erste Mails.
  radar_post: {
    zweck: "Firmen-Radar: Antworten und Rückläufer in Radar-Fäden lesen und einordnen (Absage → Sperrliste, Interesse → Lead + Maras Antwort + Aufgabe), Termine/Aufträge zurückholen",
    folge: "Antworten von Firmen bleiben ungelesen im Postfach, Absagen landen nicht auf der Sperrliste, Interessenten warten auf eine Antwort — der B2B-Vertrieb verliert seine Leads.",
    fenster: 2,
  },
  // E-627 (22.12.2026): Partner-Post — der Mailwechsel mit Anhängen an der Partner-Akte.
  partner_post: {
    zweck: "Partner-Post: Mails und Anhänge der Geschäftspartner aus unseren Postfächern an ihre Akte hängen (Chefbüro › Geschäftspartner › E-Mails); neue Partner werden einmal ganz abgesucht",
    folge: "In den Partner-Akten fehlen neue Mails und Anhänge — wer dort nachsieht, kennt den letzten Stand nicht.",
    fenster: 2,
  },
  radar_versand: {
    zweck: "Firmen-Radar: zweimal kurz nachfassen (Tag 3, Tag 8) und Wiedervorlagen schreiben — im Fenster des Mail-Motors; erste Mails sendet seit E-458 allein der Mail-Motor",
    folge: "Angeschriebene Firmen bekommen kein Nachfassen, Wiedervorlagen bleiben liegen — und der Wächter der Verkaufsläufe sieht nicht mehr, ob erste Mails hinausgehen.",
    fenster: 26,
  },
  // E-458 (29.10.2026): der Mail-Motor — zwei Ströme (Firmen mit Kapitalbedarf, Kooperationspartner), je Stunde gleichmäßig.
  radar_motor_vorbereiten: {
    zweck: "Mail-Motor: rund um die Uhr Firmen und Partner vorbereiten (Signal prüfen, Entscheider finden, Mail schreiben, Prüf-KI) und fertige Mails in die Warteschlange legen — bis zum Puffer; hängende Versuche gleicht er mit dem Gesendet-Ordner ab (nie doppelt)",
    folge: "Die Warteschlange läuft leer: Im Sendefenster geht keine erste Mail mehr hinaus, obwohl Mara eingeschaltet ist.",
    fenster: 2,
  },
  radar_motor_senden: {
    zweck: "Mail-Motor: im Sendefenster je Strom die nächste geprüfte Mail senden, gleichmäßig über die Stunde (Zeile bei Versand und einmal je Stunde)",
    folge: "Fertige Mails bleiben in der Warteschlange liegen und veralten — keine ersten Mails, keine neuen Leads und Partner.",
    fenster: 2,
  },
  // E-339 (12.10.2026): Brief statt Mail — Firmen mit Kapitalsignal ohne persönliche Entscheider-Adresse bekommen einen Brief.
  radar_brief: {
    zweck: "Firmen-Radar: mit Schalter Briefe an Geschäftsführer (Kapitalsignal ≥ 3, ohne persönliche Adresse) im Tageskontingent an Pingen/LetterXpress übergeben und den Stand übergebener Briefe nachfragen",
    folge: "Firmen ohne persönliche Mailadresse bekommen keinen Brief — der Kanal, der die meisten Entscheider erreicht, steht still; übergebene Briefe zeigen keinen Stand.",
    fenster: 26,
  },
  // 19.09.2026 (E-196): dazu Schritt (d) — die Aufgabe, die Rechnung für das zweite Jahr der Jahresbetreuung zu stellen.
  global_tageslauf: {
    zweck: "FIAON Global: Kunden an Termine des Pflichtenkalenders erinnern (rund einen Monat und eine Woche vorher), "
      + "den monatlichen Durchgang als Aufgabe einstellen, bei fehlenden Unterlagen nach fünf Tagen nachfassen lassen, "
      + "bei gebuchter Jahresbetreuung rund einen Monat vor dem ersten Jahrestag die Aufgabe „Rechnung für das zweite Betreuungsjahr stellen“ vergeben",
    folge: "Firmenkunden werden nicht an US-Meldungen und Staatstermine erinnert, der zugesagte monatliche "
      + "Durchgang findet nicht statt, Aufträge ohne Unterlagen bleiben unbemerkt liegen, und die Rechnung für "
      + "das zweite Jahr der Jahresbetreuung wird nicht gestellt — die Betreuung beginnt dann nicht.",
    fenster: 26,
  },
  // E-188 (17.09.2026): Der Lauf tickt halbstündlich und arbeitet nur im Sendefenster (Berlin 8–20 Uhr,
  // Mo–Sa) — außerhalb kehrt er sofort zurück und zählt trotzdem als gelaufen. Steht er, steht der Takt.
  // 22.10.2026 (erster Begleitvertrag): Läuft halbstündlich, ohne Sendefenster (schreibt keine Mail, nur Akte und Verlauf).
  global_begleit_name: {
    zweck: "FIAON Global: den geprüften Namen eines Begleitvertrags aus der Gründungs- bzw. Fast-Track-Rechnung in die Akte übernehmen und „Name geprüft“ erledigen; bei bezahlter Löschungsrechnung die Station „Frühere Gesellschaft gelöscht“ anlegen",
    folge: "Das Kundenportal zeigt weiter den vorgemerkten Wunschnamen — auch wenn er im Register vergeben war — und „Vor dem Start“: Der Kunde sieht falsche Daten.",
    fenster: 2,
  },
  global_zahlung_takt: {
    zweck: "FIAON Global: offene Firmenaufträge am 3. und 7. Tag ruhig an die Überweisung erinnern, am 10. Tag eine dringende Aufgabe „anrufen“ an die zuständige Person",
    folge: "Ein unterschriebener Firmenauftrag über 2.499 € und mehr bleibt ohne Zahlung liegen, und niemand fasst nach — "
      + "die Erinnerungen der Privatkunden gelten für FIAON Global bewusst nicht.",
    fenster: 24,
  },
  // E-467 (30.10.2026): Takt alle 5 Minuten, Historienzeile nur bei Versand und einmal je Stunde (nurMitErgebnis).
  global_neuigkeiten_mail: {
    zweck: "FIAON Global: was im Kundenportal neu ist („Neu für Sie“) gebündelt per Mail an den Kunden — frühestens 10 Minuten nach der letzten neuen Sache, höchstens eine je Auftrag und Stunde, Berlin 8–20 Uhr, Mo–Sa",
    folge: "Firmenkunden erfahren erst beim nächsten Besuch im Portal von ihrer US-Nummer, EIN, Urkunde, Post oder einer Unterschrift, die auf sie wartet.",
    fenster: 3,
  },
  // E-476 (05.11.2026): Takt alle 2 Minuten, Historienzeile nur bei Arbeit und einmal je Stunde (nurMitErgebnis + Puls).
  lead_dossier: {
    zweck: "FIAON Global: das Lead-Dossier an Justin — zu jedem Business-Lead (Meta-Formular, Website-Anfrage, Global-Buchung) eine Mail an js@ mit Klartext, Kontakt, kostenlosem Check (Register, Impressum, Mail, Telefon-Land), Bestand und KI-Hintergrund mit Quellen; holt Fehlversuche und den KI-Nachtrag nach, schickt einmal die Sammel-Mail für den Altbestand",
    folge: "Justin erfährt von neuen Business-Leads nichts und ruft ohne Vorwissen an — wer die Firma ist, ob sie seriös und wie groß sie ist, steht nirgends.",
    fenster: 3,
  },
  // E-481 (05.11.2026): Takt alle 5 Minuten, nurMitErgebnis + Stundenpuls.
  wa_global_takt: {
    zweck: "FIAON Global auf WhatsApp (Mara Business): die Begrüßung neuer Business-Leads mit der Wahl des Gesprächswegs, die Bestätigung "
      + "und Erinnerung des Gesprächs mit Justin, „nicht erreicht“ mit dem persönlichen Link und eine einzige Nachfrage — nur mit Ja zu WhatsApp",
    folge: "Business-Leads hören auf WhatsApp nichts von Mara: keine Wahl Telefon/E-Mail/WhatsApp, keine Termin-Nachricht, keine Nachfrage.",
    fenster: 3,
  },
  // E-499 (12.11.2026): Takt alle 10 Minuten, nurMitErgebnis + Puls alle 6 Stunden — gesendet wird einmal je Tag ab 20 Uhr (Tagesmerker).
  mara_tagesbericht: {
    zweck: "Maras Tagesbericht: jeden Abend ab 20 Uhr ihr Arbeitstag der letzten 24 Stunden als PDF per Mail an Justin — was sie selbst erledigt hat, "
      + "Kündigungen (gebucht und nicht gebucht mit Grund), Geld, was auf Justin wartet, wo es im Team hängt, KI-Kosten und der Verlauf",
    folge: "Justin bekommt abends keinen Bericht von Mara und sieht nur im Chefbüro, was sie getan hat.",
    fenster: 8,
  },
  // E-499 (12.11.2026): Takt alle 30 Minuten, nurMitErgebnis + Puls alle 6 Stunden. Vorgabe des Schalters: trocken.
  kuendigung_nachholen: {
    zweck: "Klare Kündigungen aus alten Kundenmails nachholen, die Mara vor E-499 nicht gebucht hat: den Plan rechnen (immer) und — nur mit "
      + "Schalter „an“ — höchstens fünf je Lauf über den normalen Vorgang buchen (Wirkung, Urkunde, Bestätigung), zum Tag der Mail",
    folge: "Kunden, die längst klar gekündigt haben, bleiben ohne Buchung und ohne Bestätigung — sie bekommen weiter Rechnungen und Mahnungen.",
    fenster: 8,
  },
  // E-501 (12.11.2026): Takt alle 15 Minuten, nurMitErgebnis + Puls alle 6 Stunden. Vorgabe des Schalters: trocken.
  kuendigung_antraege: {
    zweck: "Die wartenden Kündigungs-Anträge aus dem Formular abarbeiten (Karten „Kündigung nie gebucht“, nur Anträge vor dem Stichtag): "
      + "den Plan mit Probe-Buchung rechnen (immer) und — nur mit Schalter „an“ — höchstens drei Karten je Lauf so ausführen wie ein Klick "
      + "des Inhabers (buchen zum Eingangstag mit Urkunde und Bestätigung, oder den Antrag schließen)",
    folge: "Kündigungs-Anträge aus dem Formular bleiben ungebucht liegen — die Kunden bekommen weiter Rechnungen, obwohl sie gekündigt haben.",
    fenster: 8,
  },
  // E-476 Scheibe 4 (05.11.2026): Takt alle 2 Minuten, nurMitErgebnis + Stundenpuls.
  lead_post: {
    zweck: "FIAON Global: Justins Willkommens-Mail an jeden neuen Business-Lead (aus js@, mit seinen Antworten und dem persönlichen Terminlink, "
      + "nach 10 Minuten Ruhe, rund um die Uhr) und das Lesen der Antworten in js@ (Cockpit-Zeile, Nachfass-Stopp, Meldung an Justin, Rückruf-Auftrag)",
    folge: "Ein neuer Business-Lead hört nach dem Formular nichts von uns (wie vor E-476), und eine Antwort an Justin bleibt ungesehen im Postfach — "
      + "das Nachfassen liefe weiter, obwohl der Lead schon geantwortet hat.",
    fenster: 3,
  },
  // E-476 Scheibe 4: Takt alle 10 Minuten mit Meldung (Verkaufslauf — „versandt“, „faellig“; Gutachten 0, Mangel 11).
  lead_nachfass: {
    zweck: "FIAON Global: Justins Nachfass-Mails N1–N3 an Business-Leads ohne Termin und ohne Antwort (+1/+3/+7 Werktage, Mo–Fr 9–18 Uhr, im selben Faden)",
    folge: "Wer den Terminlink nicht gleich nutzt, hört nie wieder von uns — die meisten Leads buchen erst nach einer Erinnerung.",
    fenster: 2,
  },
  // E-487 (09.11.2026): einmal 4 Minuten nach dem Deploy, danach stündlich; Historienzeile mit Zahlen bei Arbeit, neuem Plan der
  // Trockenprobe, sonst alle 6 Stunden (Puls). Nachbesserung (Gutachten): Vorgabe trocken, höchstens 5 Trennungen je Lauf.
  firmen_trennen: {
    zweck: "Firmen-Cockpit: Karten, deren Firmenfeld keine eindeutige Firma benennt („Selbständig“, „Kleingewerbe“, „GmbH“ …) und auf denen "
      + "Anfragen fremder Menschen liegen, sicher trennen — jede fremde Person auf ihre eigene Karte (vorhandene oder neue) mit Auftrag, "
      + "Termin-Auftrag, Dossier, Lead-Weg, Takt, Gespräch und Notiz-Block; Stand der Quelle aus dem letzten eigenen Ereignis; Protokoll mit "
      + "Rückweg (fiaon_firmen_trennung), Schalter „firmen_trennen“ (trocken | an | aus, Vorgabe trocken), höchstens 5 Trennungen je Lauf",
    folge: "Fremde Leads bleiben auf der Karte eines anderen Menschen: Daniels Auftrag öffnet dessen Karte (mit dessen Nummer, Notizen und Vermerken), "
      + "Ergebnisse und Mails landen bei der falschen Person — und ein weiterer Lead mit demselben Firmenfeld würde nicht mehr getrennt.",
    fenster: 8,
  },
  // E-476 Scheibe 5 (05.11.2026): Takt alle 5 Minuten, Historienzeile nur bei Arbeit und einmal je Stunde (nurMitErgebnis + Puls;
  // Gutachten 0, Mangel 11) — die Übersicht 18:30 über einen atomaren Tagesmerker.
  lead_takt: {
    zweck: "FIAON Global: Daniels Takt — die Lead-Meldung an die Adresse „Lead-Meldungen an“ nachholen, die Erinnerungen nach 15/60/120 "
      + "Dienstminuten (Daniel, eine Zeile an Justin, Rückruf an die Vertretung, Zusage-Wächter), die Übersicht um 18:30 an Justin und Daniel "
      + "und die Lead-Wächter im Lagezimmer (Kalender leer bei laufender Werbung, Lead ohne Dossier, Lead-Mail gescheitert)",
    folge: "Ein Lead wartet, und niemand merkt es: keine Erinnerung an Daniel, keine Zeile an Justin, abends keine Übersicht — "
      + "und ein leerer Kalender oder eine gescheiterte Lead-Mail fällt erst auf, wenn ein Kunde sich beschwert.",
    fenster: 3,
  },
  // E-458 Nr. 11 + E-476 Scheibe 3 (05.11.2026): Takt alle 10 Minuten, Historienzeile nur bei Arbeit und einmal je Stunde
  // (nurMitErgebnis + Puls — Gutachten 0, Mangel 11: sonst stand der Lauf an ruhigen Tagen auf Rot).
  global_gespraeche: {
    zweck: "FIAON Global: Erinnerung an das Unternehmen am Vortag und eine Stunde vorher, nach dem Gespräch die Aufgabe „Ergebnis fehlt“ "
      + "(bei Lead-Gesprächen bei Justin am nächsten Werktag um 9 Uhr an die zuständige Person), dazu an Justin „Termin steht“ (nachholen) "
      + "und 60 Minuten vor jedem Lead-Gespräch die Anruf-Karte",
    folge: "Das Unternehmen wird nicht an sein Gespräch erinnert, kein Ergebnis wird nachgehalten — und Justin ruft einen Lead ohne Anruf-Karte an "
      + "(keine Nummer, keine Antworten, nicht, was der Lead Daniel erzählt hat).",
    fenster: 2,
  },
  global_widerruf_start: {
    zweck: "FIAON Global: bezahlte Privataufträge ohne den Wunsch nach sofortigem Beginn nach Ablauf der Widerrufsfrist starten (Aufgabe „US-Struktur starten“, Startmail)",
    folge: "Ein bezahlter Privatauftrag bleibt nach der Widerrufsfrist liegen: keine Start-Aufgabe, keine Startmail, der Kunde wartet.",
    fenster: 24,
  },
  "followup-und-termine-tageswerk": {
    zweck: "Das Tageswerk im Folgelauf: Zuteilung, Eskalation (einmal täglich; der alte Nachschub ist seit 11.09.2026 abgeschaltet)",
    folge: "Gebrochene Zahlungszusagen werden nicht eskaliert und herrenlose Kunden "
      + "nicht verteilt. GENAU DIESER Lauf stand im August 15 Tage still.",
    fenster: 24,
  },
  // E-244 (26.09.2026): Zahlungserinnerung offener Bonitätsauskünfte. Das Fenster ist 24 h: Der Lauf
  // arbeitet nur 07:00–20:30, meldet sich aber jede halbe Stunde (auch außerhalb, dann ohne Versand).
  // E-246 (27.09.2026, Nachprüfung): Die Nachhol-Takte der KI-Pause. In der Pause kehren sie sofort
  // zurück und zählen trotzdem als gelaufen — rot heißt also: der Takt selbst steht (z. B. Schemafehler).
  kontoauszug_nachholen: {
    zweck: "Kontoauszüge auswerten, die nie, nur halb oder während der KI-Pause ausgewertet wurden (alle 20 Min.)",
    folge: "Kunden sehen „Ihre Auswertung wird vorbereitet“ ohne Ende; Fotoseiten bleiben ungelesen, Pause-Fälle werden nie nachgeholt.",
    fenster: 2,
  },
  schufa_nachholen: {
    zweck: "SCHUFA-Auswertungen und Dokumentprüfungen nachholen, die an der KI-Pause hingen (alle 20 Min.)",
    folge: "Auskünfte aus der Pause bleiben ohne Auswertung, Ausweis-/Auskunft-Prüfungen ohne KI-Urteil — Betreuer arbeiten mit einem halben Bild.",
    fenster: 2,
  },
  transkript_nachholen: {
    zweck: "Offene und liegen gebliebene Anruf-Transkripte nachbereiten (alle 10 Min.; nie bei Widerspruch gegen die Aufzeichnung)",
    folge: "Anrufe aus der KI-Pause oder nach einem Neustart bekommen kein Transkript und keinen Aktenvermerk.",
    fenster: 2,
  },
  // E-IT-D (08.10.2026, 4a): die Liegezeit-Wache der Auskunft-Beschaffung (alle 6 Stunden).
  auskunft_liegezeit_wache: {
    zweck: "Bezahlte Auskünfte, die beschaffbar sind und seit drei Werktagen liegen, als Aufgabe an die benannte Verantwortung (zehn Werktage: dringend); unbestätigte Auftragsbestätigungen als Anruf-Aufgabe an den Betreuer",
    folge: "Bezahlte Bonitätsauskünfte liegen wieder wochenlang unbeschafft, ohne dass jemand namentlich daran erinnert wird — der Rückstand vom 29.09. wiederholt sich.",
    fenster: 14,
  },
  auskunft_erinnerung: {
    zweck: "Zahlungserinnerung an offene Bonitätsauskünfte (Tag 1/4/10/18, dann wöchentlich), ab Tag 30 Aufgabe „anrufen oder stornieren“ bzw. „stornieren?“",
    folge: "Bestellte Auskünfte werden nicht bezahlt, und niemand erinnert — die Paket-Mahnmaschine nimmt sie seit E-244 nicht mehr.",
    fenster: 24,
  },
  // ── Mara-Topsales 08.10.2026 (Justin): DIE VERKAUFSLÄUFE GEHÖREN IN DEN KATALOG ──────────────────
  // Keiner der fünf stand hier — die Ampel sah sie nicht, und ein Ausfall fiel niemandem auf (die Abbruch-Kette war
  // 47 Tage tot). Dazu prüft verkaufsLaeufeWachen, ob sie in 24 h überhaupt etwas verschickt haben.
  "antrag-erinnerungen": {
    zweck: "Abbruch-Kette (E-023): bis zu sieben Erinnerungen an Menschen, die den Antrag begonnen und nicht abgeschickt haben",
    folge: "Die wärmste Gruppe nach A/B — rund zehn neue Abbrecher am Tag — hört nichts mehr von uns und bleibt beim halben Antrag stehen.",
    fenster: 2,
  },
  mara_aktion: {
    zweck: "Maras Aktion: persönliche Mails an Stufe A (Klärung der Meldung) und B (Aktivierung offen), 08–21 Uhr",
    folge: "Menschen mit fertigem Antrag und offener erster Rate bekommen keine persönliche Mail mehr — der größte Geldhebel steht.",
    fenster: 2,
  },
  // ── E-408 (19.10.2026): ARAS, der KI-Kollege am Telefon ─────────────────
  "aras_plan_fuellen": {
    zweck: "ARAS: Warteschlange aus der Akte füllen (Termine bei Aras, Zuruf-JA, Zahlung gemeldet, Rate fällig, Zusage nachfassen)",
    folge: "ARAS hat niemanden zum Anrufen — Raten bleiben unangesprochen, Zusagen werden nicht nachgefasst.",
    fenster: 24,
  },
  "aras_waehler": {
    zweck: "ARAS: alle 20 s wählen, was wartet — mit allen Wänden (an, Notaus, Deckel, Fenster, Sperre, Einwilligung, Versuche je Person)",
    folge: "Kein ARAS-Anruf. Solange aras_an = aus ist, ist das gewollt (eine Zeile nur bei Wahl).",
    fenster: 24,
  },
  "aras_nachbereitung": {
    zweck: "ARAS: hängende Wählversuche schließen (Twilio hat nie zurückgemeldet)",
    folge: "Geister in fiaon_calls — die Deploy-Wache hält den Push, Versuche werden doppelt gezählt.",
    fenster: 24,
  },
  "aras_stufe_ampel": {
    zweck: "ARAS: Stufen-Ampel je Tag — bei Rot eine Stufe zurück + Karte an Justin, nach 3/5 grünen Tagen eine hoch (nie aus 0, nie über 3)",
    folge: "Rote Werte (Abbrüche, Prüf-Fehler) bremsen Aras nicht mehr von selbst; grüne Tage schalten nicht hoch.",
    fenster: 24,
  },
  // E-408 Scheibe 3 (22.10.2026). aras_zahltag steht bewusst NICHT hier: Er schreibt nur an Tagen mit Zusage eine Zeile — die
  // Ampel meldete sonst jeden Tag „ausgeblieben“ (eine Bremse, die falsch auslöst, ist gefährlicher als keine).
  "aras_aufbewahrung": {
    zweck: "ARAS: Aufnahmen (bei Twilio) und Abschriften von ARAS-Gesprächen nach 90 Tagen löschen — außer Streitfall oder Beschwerde offen",
    folge: "Aufnahmen und Abschriften von ARAS-Gesprächen bleiben über die 90 Tage hinaus liegen — ein Datenschutzverstoß, der wächst.",
    fenster: 24,
  },
  wa_zentrale_takt: {
    zweck: "WhatsApp-Automatik: Vorlagen an die freigegebenen Gruppen, bei ROT nur die Monatsrate (Service)",
    folge: "Fällige Monatsraten werden nicht per WhatsApp erinnert, neue Leads nicht begrüßt.",
    fenster: 2,
  },
  rueckholung: {
    zweck: "Rückholung: Klärmails S1–S4 und Dauerpflege an offene Bestellungen (mit Mahnstopp)",
    folge: "Gemeldete und offene Zahlungen werden nicht mehr geklärt — die Dauerpflege bleibt stehen.",
    fenster: 2,
  },
  mara_wa_nachfass: {
    zweck: "Mara fasst auf WhatsApp einmal nach (4–23 h nach seiner letzten Nachricht, im offenen 24-Stunden-Fenster)",
    folge: "Gespräche, die mit „mache ich später“ enden, verlaufen im Sand — die kostenlose Nachricht im offenen Fenster bleibt ungenutzt.",
    fenster: 2,
  },
  // E-409 (19.10.2026): Prüf-Mara — die zweite KI prüft Maras Mails/WhatsApps (Stichprobe) und jeden Aras-Anruf.
  ki_pruefung: {
    zweck: "Prüf-Mara: Wortwand, Ton, Druck, Telefon-Pflichten — Befunde in fiaon_ki_pruefung, Karten nur bei Auffälligem",
    folge: "Niemand prüft mehr, was Mara und Aras an Kunden schicken — Fehler fallen erst beim Kunden auf.",
    fenster: 2,
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// Mara-Topsales 08.10.2026 (Justin): DIE MELDUNG JE LAUF UND DER WÄCHTER DER VERKAUFSLÄUFE
//
// laufMeldung macht aus dem Rückgabewert eines Laufs eine kurze Zeile (JSON, höchstens 400 Zeichen) — nur Zahlen,
// Wahrheitswerte und die Felder grund/hinweis (Adressen und lange Ziffernfolgen geschwärzt). Keine Personendaten.
// Bei den Verkaufsläufen (VERKAUFSLAEUFE) steht dazu "versandt": n und, wenn der Lauf abgeschaltet ist, "aus": true.
//
// verkaufsLaeufeWachen (aus laeufeUeberwachen, alle 20 Minuten): Hat ein Verkaufslauf in den letzten 24 Stunden
// gelaufen (mindestens eine Meldung mit "versandt", die erste vor über 20 Stunden), aber zusammen 0 verschickt, und
// war er dabei nicht abgeschaltet, entsteht EINE Betreiber-Aufgabe je Lauf und Tag (Schlüssel lauf:<name>:null-versand:<Tag>).
// ═══════════════════════════════════════════════════════════════════════════
type Zahl = number | null;
const zahl0 = (v: unknown): Zahl => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** Wie viel ein Verkaufslauf verschickt hat — und ob er abgeschaltet war. Der Lauf-Name aus tageslauf(…). */
export const VERKAUFSLAEUFE: Record<string, (e: any) => { versandt: Zahl; aus: boolean }> = {
  mara_aktion: (e) => ({ versandt: zahl0(e?.gesendet), aus: e?.grund === "aus" }),
  wa_zentrale_takt: (e) => ({ versandt: zahl0(e?.gesendet), aus: e?.grund === "aus" }),
  rueckholung: (e) => (Array.isArray(e)
    // 02.01.2027: „Nichts zu prüfen“ (kein Fall in keinem Segment) ist Ruhe, kein stummer Lauf. Vorher stand der Alarm Tag für Tag rot.
    ? { versandt: e.reduce((n: number, x: any) => n + (Number(x?.verschickt) || 0), 0), aus: e.length > 0 && e.every((x: any) => /abgeschaltet/.test(String(x?.grund ?? "")) || !(Number(x?.geprueft) > 0)) }
    : { versandt: null, aus: false }),
  // 02.01.2027: Der Lauf nennt, wie viele Erinnerungen fällig waren. Keine fällig heißt ruhig, nicht stumm. (Zahl allein: alter Stand.)
  "antrag-erinnerungen": (e) => (e && typeof e === "object" ? { versandt: zahl0(e.versandt), aus: !(Number(e.faellig) > 0) } : { versandt: zahl0(e), aus: false }),
  // Die Lead-Strecke läuft nur zu ihren Slots — dazwischen gibt der Takt null zurück (kein „versandt“, zählt nicht als gelaufen).
  "lead-nachfass-und-verteilung": (e) => ({ versandt: e && typeof e === "object" ? zahl0(e.sent) : null, aus: !!e?.skippedWindow && zahl0(e?.sent) === 0 }),
  mara_wa_nachfass: (e) => ({ versandt: zahl0(e?.gesendet), aus: !!e?.uebersprungen?.schalter_aus }),
  // E-337: Außerhalb des Sendefensters liefert der Lauf versandt 0 mit grund — das zählt nicht als „stumm“ (aus).
  radar_versand: (e) => ({ versandt: zahl0(e?.versandt), aus: !!e?.aus || /Sendefenster|kein Radar-Postfach/.test(String(e?.grund ?? "")) }),
  // E-339: Im Testmodus geht kein echter Brief hinaus (versandt 0) — das ist gewollt, kein „stummer“ Lauf.
  radar_brief: (e) => ({ versandt: zahl0(e?.versandt), aus: !!e?.aus || Number(e?.test) > 0 || /Sendefenster|Versanddienst/.test(String(e?.grund ?? "")) }),
  // E-476 Scheibe 4: „stumm“ heißt nur: fällige Nachfass-Mails gingen 24 h nicht hinaus. Nichts fällig, außerhalb Mo–Fr 9–18 Uhr
  // oder Schalter aus zählt nicht (aus).
  lead_nachfass: (e) => ({ versandt: zahl0(e?.versandt), aus: !!e?.aus || !(Number(e?.faellig) > 0) }),
};

/** Schlüssel, die eine Person oder einen Vorgang benennen können — sie stehen nie in der Meldung (auch nicht als Summe). */
const KENNUNG_SCHLUESSEL = /(^id$|_id$|Id$|person|^ref|_ref$|nummer|telefon|phone|email|adresse|iban|name)/i;

function schwaerzen(t: string): string {
  return t.replace(/[^\s@]+@[^\s@]+/g, "…@…").replace(/\+?\d[\d\s/-]{5,}\d/g, "…").slice(0, 80);
}

/** Das Ergebnis eines Laufs als kurze Meldung — ohne Personendaten. null = nichts zu sagen. Rein. */
export function laufMeldung(name: string, erg: unknown): string | null {
  const aus: Record<string, unknown> = {};
  const nimm = (k: string, v: unknown, tiefe = 0) => {
    if (Object.keys(aus).length >= 14 || KENNUNG_SCHLUESSEL.test(k.split(".").pop() ?? k)) return;
    if (typeof v === "number" && Number.isFinite(v)) aus[k] = v;
    else if (typeof v === "boolean") aus[k] = v;
    else if (typeof v === "string" && /(^|\.)(grund|hinweis)$/.test(k)) aus[k] = schwaerzen(v);
    else if (v && typeof v === "object" && !Array.isArray(v) && tiefe < 1) for (const [k2, v2] of Object.entries(v)) nimm(`${k}.${k2}`, v2, tiefe + 1);
  };
  if (typeof erg === "number" || typeof erg === "boolean") aus.wert = erg;
  else if (Array.isArray(erg)) {
    aus.anzahl = erg.length;
    for (const x of erg) if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) {
      if (typeof v === "number" && Number.isFinite(v) && !KENNUNG_SCHLUESSEL.test(k) && (k in aus || Object.keys(aus).length < 14)) aus[k] = (Number(aus[k]) || 0) + v;
    }
  } else if (erg && typeof erg === "object") for (const [k, v] of Object.entries(erg)) nimm(k, v);
  const verkauf = VERKAUFSLAEUFE[name];
  if (verkauf) {
    const v = verkauf(erg);
    if (v.versandt != null) aus.versandt = v.versandt;
    if (v.aus) aus.aus = true;
  }
  if (!Object.keys(aus).length) return null;
  return JSON.stringify(aus).slice(0, 400);
}

/** Wie viele Stunden ein Verkaufslauf vollständig gelaufen sein muss, bevor „0 verschickt“ zählt. */
export const VERKAUF_STUMM_STUNDEN = 24;

/**
 * Der Wächter der Verkaufsläufe. Gibt die Namen der stummen Läufe zurück; `nichtSenden` legt keine Aufgabe an (Prüfstand).
 */
export async function verkaufsLaeufeWachen(opts: { nichtSenden?: boolean } = {}): Promise<string[]> {
  const { sqlPool } = await import("./db-pool");
  const stumm: string[] = [];
  for (const name of Object.keys(VERKAUFSLAEUFE)) {
    const [z] = (await sqlPool`
      SELECT COUNT(*) FILTER (WHERE meldung NOT LIKE '%"aus":true%')::int AS liefen,
             COUNT(*) FILTER (WHERE meldung LIKE '%"aus":true%')::int AS ruhig,
             COALESCE(SUM((substring(meldung from '"versandt":([0-9]+)'))::int), 0)::int AS versandt,
             MIN(begonnen) FILTER (WHERE meldung NOT LIKE '%"aus":true%') AS erster
        FROM fiaon_lauf_historie
       WHERE name = ${name} AND ergebnis = 'erfolg'
         AND begonnen > NOW() - make_interval(hours => ${VERKAUF_STUMM_STUNDEN})
         AND meldung LIKE '%"versandt":%'
    `.catch(() => [])) as any[];
    const liefen = Number(z?.liefen || 0);
    const erster = z?.erster ? new Date(z.erster).getTime() : null;
    // E-397 (19.10.2026): Hat der Lauf wieder verschickt, ist der Alarm vorbei — die Zeile in der Tafel geht aus,
    // alte Tages-Aufträge „lauf:<name>:null-versand:<Tag>“ schließen mit „Alarm vorbei“.
    if (liefen && Number(z?.versandt || 0) > 0 && !opts.nichtSenden) {
      const { alarmVorbei } = await import("./fiaon-system-alarme");
      await alarmVorbei(`lauf:${name}:null-versand`, `verschickt wieder (${Number(z?.versandt)} in 24 h)`, sqlPool,
        { auftraege: { quelle: "lauf-waechter", schluesselWie: `lauf:${name}:null-versand:%` } });
    }
    // 02.01.2027: 24 Stunden lang war nichts fällig (oder der Lauf ist aus). Dann geht ein alter Alarm aus; vorher blieb er für immer
    // rot, weil nur ein neuer Versand ihn löschte („lead_nachfass“ seit dem neuen Lead-Ablauf vom 31.12.).
    if (!liefen && Number(z?.ruhig || 0) > 0 && !opts.nichtSenden) {
      const { alarmVorbei } = await import("./fiaon-system-alarme");
      await alarmVorbei(`lauf:${name}:null-versand`, "in den letzten 24 Stunden war nichts fällig", sqlPool,
        { auftraege: { quelle: "lauf-waechter", schluesselWie: `lauf:${name}:null-versand:%` } });
    }
    if (!liefen || Number(z?.versandt || 0) > 0 || erster == null || Date.now() - erster < (VERKAUF_STUMM_STUNDEN - 4) * 3_600_000) continue;
    stumm.push(name);
    if (opts.nichtSenden) continue;
    try {
      // E-397: EINE Zeile in der Alarm-Tafel (Ampel im Lagezimmer) statt eines Auftrags je Tag.
      const { alarmMelden } = await import("./fiaon-system-alarme");
      await alarmMelden(`lauf:${name}:null-versand`, {
        quelle: "lauf-waechter", stufe: "rot", link: "/admin/hub",
        titel: `Verkaufslauf „${name}“: seit 24 Stunden nichts verschickt`,
        text: `Der Lauf „${name}“ lief in den letzten 24 Stunden ${liefen}-mal ohne Fehler, hat aber keine einzige Nachricht verschickt. `
          + `Zweck: ${LAUF_FOLGEN[name]?.zweck ?? name}. Was ausfällt: ${LAUF_FOLGEN[name]?.folge ?? "—"} `
          + "Bitte prüfen: Schalter, KI-Pause, Deckel, WhatsApp-Bremse, Auswahl (Meldungen in fiaon_lauf_historie, Stand unter /admin/hub).",
      });
      console.warn(`[CRONS] Verkaufslauf ${name}: 24 h ohne Versand — Alarm in der Tafel.`);
    } catch (e) {
      console.error(`[CRONS] Wächter ${name}:`, e instanceof Error ? e.message : e);
    }
  }
  return stumm;
}

/** Die Ampel eines Laufs — dieselbe Rechnung für Karte, Warnung und Prüfstand. */
export type Ampel = "gruen" | "gelb" | "rot" | "unbekannt";

export function ampelFuer(stundenHer: number | null): Ampel {
  if (stundenHer == null) return "unbekannt";
  if (stundenHer < AMPEL_GELB_STUNDEN) return "gruen";
  if (stundenHer < AMPEL_ROT_STUNDEN) return "gelb";
  return "rot";
}

export interface LaufAmpel {
  name: string;
  zweck: string;
  folge: string;
  letzterErfolg: string | null;
  letzterVersuch: string | null;
  letzterFehler: string | null;
  letzteMeldung: string | null;
  stundenHer: number | null;
  ampel: Ampel;
  registriert: boolean;
}

/**
 * Der Stand ALLER bekannten Läufe — für die Karte und die Warnung.
 *
 * Die Liste kommt aus `LAUF_FOLGEN`, nicht aus `REGISTRIERT`: Ein Lauf, der
 * wegen eines Fehlers gar nicht mehr registriert wird, muss ERST RECHT
 * auffallen. Wer nur zeigt, was sich angemeldet hat, sieht das Fehlen nicht.
 */
export async function alleLaufAmpeln(): Promise<LaufAmpel[]> {
  const namen = Object.keys(LAUF_FOLGEN);
  const raus: LaufAmpel[] = [];
  for (const name of namen) {
    const s = await laufStand(name);
    raus.push({
      name,
      zweck: LAUF_FOLGEN[name].zweck,
      folge: LAUF_FOLGEN[name].folge,
      letzterErfolg: s.letzterErfolg,
      letzterVersuch: s.letzterVersuch,
      letzterFehler: s.letzterFehler,
      letzteMeldung: s.letzteMeldung,
      stundenHer: s.stundenHer,
      ampel: ampelFuer(s.stundenHer),
      registriert: REGISTRIERT.some((r) => r.name === name && r.laeuft),
    });
  }
  return raus;
}

/**
 * Bleibt ein Lauf zu lange aus, bekommt der Betreiber eine Mail.
 *
 * ── WARUM DIREKT ÜBER BREVO ───────────────────────────────────────────────
 * Der übliche Weg geht über einen Make-Zweig. Für DIESE Mail wäre das falsch:
 * Sie meldet, dass die Automatik steht — und der Make-Zweig ist selbst Teil der
 * Automatik. Eine Störungsmeldung, die denselben Weg nimmt wie das Gestörte,
 * kommt genau dann nicht an, wenn man sie braucht.
 *
 * ── HÖCHSTENS EINE MAIL JE LAUF UND TAG ───────────────────────────────────
 * Der Folgelauf tickt alle 20 Minuten. Ohne Sperre wären das 72 Mails am Tag,
 * und die 73. würde ungelesen weggewischt — samt der echten Meldung darin.
 */
export async function laeufeUeberwachen(
  opts: { nichtSenden?: boolean } = {},
): Promise<{ geprueft: number; ueberfaellig: LaufAmpel[]; gewarnt: string[]; stumm: string[] }> {
  const { sqlPool } = await import("./db-pool");
  const ampeln = await alleLaufAmpeln();
  // „unbekannt" heißt: noch nie gelaufen, seit es die Historie gibt. Am ersten
  // Tag nach dem Einbau trifft das auf ALLE zu — eine Warnlawine über einen
  // Zustand, den der Einbau selbst erzeugt hat, wäre der sichere Weg, die
  // Warnung dauerhaft zu ignorieren. Gewarnt wird deshalb nur über Läufe, die
  // schon einmal liefen und dann ausblieben.
  const ueberfaellig = ampeln.filter((a) => a.ampel === "rot" || a.ampel === "gelb");
  const gewarnt: string[] = [];

  for (const a of ueberfaellig) {
    const [letzte] = (await sqlPool`
      SELECT gewarnt_am FROM fiaon_lauf_warnungen WHERE name = ${a.name}
    `.catch(() => [])) as any[];
    if (letzte?.gewarnt_am && Date.now() - new Date(letzte.gewarnt_am).getTime() < 24 * 3_600_000) {
      continue;
    }
    if (opts.nichtSenden) { gewarnt.push(a.name); continue; }

    try {
      const { eigeneMailSenden } = await import("./fiaon-brevo");
      const betreff = `FIAON: Der Lauf „${a.name}“ ist seit ${a.stundenHer} Stunden ausgeblieben`;
      const text = [
        `Der automatische Lauf „${a.name}“ ist überfällig.`,
        "",
        `Letzter Erfolg: ${a.letzterErfolg ? new Date(a.letzterErfolg).toLocaleString("de-DE", { timeZone: "Europe/Berlin" }) : "keiner bekannt"}`,
        `Das sind ${a.stundenHer} Stunden.`,
        a.letzterFehler ? `Letzter Fehler: ${a.letzterFehler}` : "",
        "",
        `Zweck: ${a.zweck}`,
        `WAS DADURCH AUSFÄLLT: ${a.folge}`,
        "",
        a.registriert
          ? "Der Lauf ist registriert — er kommt also nur nicht durch."
          : "ACHTUNG: Der Lauf ist in diesem Prozess gar nicht registriert. "
            + "Entweder läuft der Dienst nicht, oder CRONS ist aus.",
        "",
        "Stand aller Läufe: /admin/hub",
      ].filter(Boolean).join("\n");
      const an = process.env.BETREIBER_MAIL || process.env.ADMIN_EMAIL || "";
      if (!an) {
        // Ohne Adresse gibt es keine Mail — aber der Protokolleintrag unten
        // entsteht trotzdem. „Konnte nicht warnen" ist etwas anderes als
        // „musste nicht warnen", und beides darf nicht gleich aussehen.
        console.error("[CRONS] Keine Betreiber-Adresse (BETREIBER_MAIL) — Warnung nur im Protokoll.");
      } else {
        const versand = await eigeneMailSenden({ an, betreff, text });
        if (!versand.ok) console.error(`[CRONS] Warnmail an ${an} scheiterte: ${versand.grund}`);
      }
      gewarnt.push(a.name);
      await sqlPool`
        INSERT INTO fiaon_lauf_warnungen (name, gewarnt_am, stunden)
        VALUES (${a.name}, NOW(), ${a.stundenHer})
        ON CONFLICT (name) DO UPDATE SET gewarnt_am = NOW(), stunden = ${a.stundenHer}
      `.catch(() => {});
      // Und ins Protokoll — eine Mail kann im Spam landen, ein Eintrag nicht.
      await sqlPool`
        INSERT INTO fiaon_agent_events (agent_id, type, meta, actor, reason)
        VALUES (NULL, 'lauf_ausgeblieben',
                ${JSON.stringify({ lauf: a.name, stunden: a.stundenHer, folge: a.folge })},
                'System',
                ${`Der Lauf „${a.name}“ ist seit ${a.stundenHer} Stunden ausgeblieben. ${a.folge}`})
      `.catch(() => {});
    } catch (e) {
      console.error(`[CRONS] Warnung für ${a.name} konnte nicht raus:`, e);
    }
  }

  if (ueberfaellig.length > 0) {
    console.warn(`[CRONS] ${ueberfaellig.length} Lauf/Läufe überfällig: `
      + ueberfaellig.map((a) => `${a.name} (${a.stundenHer} h)`).join(", "));
  }
  // Mara-Topsales 08.10.2026: dazu die Verkaufsläufe, die laufen, aber nichts verschicken.
  const stumm = await verkaufsLaeufeWachen({ nichtSenden: opts.nichtSenden }).catch(() => [] as string[]);
  return { geprueft: ampeln.length, ueberfaellig, gewarnt, stumm };
}
