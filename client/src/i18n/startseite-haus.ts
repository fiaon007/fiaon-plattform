// ═══════════════════════════════════════════════════════════════════════════
// DIE SÄTZE DER STARTSEITE (E-698 Teil 4, 01.01.2027)
//
// Viele Sätze der Startseite kommen aus gemeinsamen Quellen (shared/fiaon-global*.ts, shared/fiaon-felder, i18n/global.ts). Dieselben Sätze
// stehen in Angeboten, Mails und Antworten; dort bleibt jedes Zeichen, wie es ist. Hier steht, wie die STARTSEITE sie sagt: jede Tatsache
// an einer guten Stelle, Überschriften ohne Zählwort, keine Formel dreimal.
//
//   ganz   ein ganzer Satz der Quelle → der Satz der Startseite. Ändert sich die Quelle (ein Staat, ein Betrag, eine Bedingung), passt der
//          Schlüssel nicht mehr, und die Seite zeigt von selbst den neuen Satz der Quelle. Sie kann also nie etwas Altes behaupten.
//   teil   ein Satzteil, der mitten in längeren Antworten steht. Der längere Teil steht vor dem kürzeren (der erste Treffer gilt).
//   worte  Wörter, die es nur auf der Startseite gibt.
//
// Beträge werden hier nie getippt. Rechtssätze (Frist, Erstattung, Haftung, Zulassung, Zustandekommen des Vertrags) bleiben wortgleich.
// Gesetzt wird in components/site/global/haussatz.ts; scripts/pruef-startseite-saetze.ts prüft, dass jeder Schlüssel noch in der Quelle
// steht, dass beide Sprachen dieselben Stellen ändern und dass keine Zahl dazukommt.
// ═══════════════════════════════════════════════════════════════════════════
export type Satzpaar = readonly [quelle: string, startseite: string];

const de = {
  ganz: [
    // Die Tafel
    ["Ein Haus.", "Was wir für Sie"],
    ["Dreiundzwanzig Leistungen.", "übernehmen"],
    ["Jede Leistung hat ihre eigene Seite, mit einem Werkzeug zum Ausprobieren.", "Zu jeder Leistung gibt es Einzelheiten und ein Werkzeug zum Ausprobieren."],
    ["Finanzierung und Firmenkreditkarten für Ihre US-Gesellschaft, vollständig vorbereitet.", "Finanzierung und Firmenkreditkarten für Ihre US-Gesellschaft: Wir bereiten die Anträge vor."],
    ["Eintritt DE und CH", "Markteintritt DE und CH"],
    // Das Mandat und seine acht Bereiche
    ["Ihre US-LLC:", "Ihre US-LLC"],
    ["ein Mandat, acht Bereiche.", "und was dazugehört"],
    ["Ein Mandat, ein Vertrag, ein Ansprechpartner. Wir legen Ihnen jede Unterlage unterschriftsreif vor.", "Das Mandat umfasst acht Bereiche, von der Gründung bis zur ersten US-Meldung. Jede Unterlage legen wir Ihnen unterschriftsreif vor."],
    ["Sie wählen den Bundesstaat — Delaware, Florida oder Wyoming. Wir gründen Ihre Gesellschaft (LLC), melden sie an und dokumentieren die Gründung.", "Wir gründen Ihre Gesellschaft (LLC) in Delaware, Florida oder Wyoming, melden sie an und dokumentieren die Gründung."],
    ["Ihre Gesellschaft gehört allein Ihnen. FIAON erwirbt keine Anteile.", "FIAON erwirbt keine Anteile an Ihrer Gesellschaft."],
    ["Ihr US-Büro", "US-Büro"],
    ["Wir bereiten jeden Antrag vollständig vor, Sie stellen ihn. Kreditkarten auf Wunsch, ohne zusätzliches Honorar von FIAON.", "Wir bereiten die Anträge vor, Sie stellen sie. Kreditkarten auf Wunsch, ohne zusätzliches Honorar von FIAON."],
    ["Privates US-Konto und Geschäftskonto: jeder Antrag vollständig vorbereitet", "Privates US-Konto und Geschäftskonto: jeder Antrag vorbereitet"],
    ["Sie wählen den Kapitalrahmen. Wir bereiten jeden Antrag vor und begleiten Ihre Gesellschaft auf dem Weg zur Finanzierung.", "Wir bereiten jeden Antrag für den Kapitalrahmen vor, den Sie wählen, und begleiten Ihre Gesellschaft auf dem Weg zur Finanzierung."],
    // Die Presse: der Gründer mit Name und Aufgabe (sein Name führt auf seine Seite)
    ["Justin Schwarzott von der Londoner Unternehmensberatung FIAON ordnet ein, ab welchem US-Umsatz sich eine eigene Gesellschaft in den USA rechnet — und was Exporteure bei Zöllen beachten sollten.", "Justin Schwarzott, Gründer der Londoner Unternehmensberatung FIAON, ordnet ein, ab welchem US-Umsatz sich eine eigene Gesellschaft in den USA rechnet und was Exporteure bei Zöllen beachten sollten."],
    // Auf einen Blick
    ["Sie wählen den Bundesstaat. Wir gründen Ihre US-Gesellschaft, holen jede Unterlage ein und bereiten Ihre Anträge für Konten, auf Wunsch Kreditkarten und Finanzierung vor.", "Wir gründen Ihre US-Gesellschaft in dem Bundesstaat, den Sie wählen, besorgen die Unterlagen und bereiten Ihre Anträge vor: für Konten, Finanzierung und auf Wunsch Kreditkarten."],
    ["Ihr Kapitalrahmen", "Kapitalrahmen"],
    ["Ihr Vertrag", "Vertrag"],
    // Miami
    ["Persönlich in Miami.", "Persönlich in Miami"],
    ["Dasselbe Mandat, dieselben acht Bereiche — und ab einem Kapitalrahmen von 1 Mio. US-Dollar begleiten wir Sie persönlich in Miami. Wie Ablauf und Termine aussehen, besprechen wir im Erstgespräch.", "Ab einem Kapitalrahmen von 1 Mio. US-Dollar begleiten wir Sie persönlich in Miami. Das Mandat umfasst dieselben acht Bereiche; Ablauf und Termine besprechen wir im Erstgespräch."],
    // Die sechs Schritte
    ["Sechs Schritte. Ein Ansprechpartner.", "So läuft Ihr Mandat ab"],
    ["Wir bereiten jeden Antrag vollständig vor — mit einem Menschen, der Ihr Vorhaben von Anfang an kennt.", "Ihre Anträge bereitet jemand vor, der Ihr Vorhaben von Anfang an kennt."],
    ["Ihr Ergebnis", "Ergebnis"],
    ["Ihr Teil und Ihr Ergebnis", "Ihr Teil und das Ergebnis"],
    ["Sie wählen den Bundesstaat: Delaware, Florida oder Wyoming. Wir gründen Ihre US-Gesellschaft (LLC); sie gehört allein Ihnen.", "Wir gründen Ihre US-Gesellschaft (LLC) in Delaware, Florida oder Wyoming."],
    ["Vollständig vorbereitete Kontoanträge.", "Kontoanträge, fertig zum Einreichen."],
    ["Vollständig vorbereitete Kartenanträge.", "Kartenanträge, fertig zum Einreichen."],
    ["Sie wählen Ihren Kapitalrahmen. Wir bereiten jeden Antrag für die Finanzierung vollständig vor und begleiten Ihre Gesellschaft auf dem Weg zur Finanzierung.", "Wir bereiten die Finanzierungsanträge für Ihren Kapitalrahmen vor und begleiten Ihre Gesellschaft auf dem Weg zur Finanzierung."],
    ["Vollständig vorbereitete Finanzierungsanträge und unsere Begleitung auf dem Weg zur Finanzierung.", "Finanzierungsanträge, fertig zum Einreichen."],
    // Der Honorarrechner
    ["für die US-Gesellschaft.", "beginnt hier"],
    ["Sie wählen Ihre Schwerpunkte und Ihren Kapitalrahmen. Der Honorarrechner zeigt Ihr Honorar vollständig: mit Vertragsschluss, mit der Absicherung Ihrer Finanzierung und ab dem zweiten Jahr.", "Wählen Sie Schwerpunkte und Kapitalrahmen. Der Honorarrechner zeigt, was wann anfällt."],
    ["Ihre Schwerpunkte", "Schwerpunkte"],
    ["Ihre Honorarübersicht", "Honorarübersicht"],
    ["Begleitung auf dem Weg zur Finanzierung.", "Für Ihre Gesellschaft, Anträge vorbereitet."],
    // Garantie und Pflichten
    ["Geld-zurück-Garantie.", "Geld-zurück-Garantie"],
    ["Ihre Pflichten als Inhaber", "Pflichten als Inhaber"],
    // Der Stern
    ["Ein Ansprechpartner statt acht Anlaufstellen.", "Ein Ansprechpartner statt acht Anlaufstellen"],
    ["Antrag vollständig vorbereitet", "Antrag vorbereitet"],
    // Die Zuständigkeiten
    ["Was FIAON für Sie tut.", "Wer wofür zuständig ist"],
    ["FIAON Global ist die Unternehmensberatung, die Ihre US-Gesellschaft gründet, betreut und auf dem Weg zur Finanzierung begleitet — in einem Mandat, mit klar benannten Zuständigkeiten.", "FIAON Global ist die Unternehmensberatung, die Ihre US-Gesellschaft gründet, betreut und auf dem Weg zur Finanzierung begleitet."],
    ["Ihr Konto", "Konto"],
    ["Ihre Finanzierung", "Finanzierung"],
    ["Ihre Steuern", "Steuern"],
    ["Recht und Steuern", "Anwälte und Steuerberater"],
    // Der Bogen
    ["Von Europa nach Miami", "Sie bleiben,"],
    ["— und zurück.", "wo Sie sind"],
    ["Sie bleiben, wo Sie sind. Ihre Gesellschaft entsteht in den USA — Ihr Ansprechpartner behält alle sechs Schritte im Blick.", "Für die Gründung und die Steuernummer Ihrer Gesellschaft müssen Sie nicht in die USA reisen. Manche Institute verlangen später einen Termin vor Ort; auch den bereiten wir mit Ihnen vor."],
    // Das Erstgespräch
    ["Dreißig Minuten am Telefon — wir rufen Sie zur gewählten Zeit an.", "Das Gespräch dauert dreißig Minuten. Wir rufen Sie zur gewählten Zeit an."],
  ] as Satzpaar[],
  teil: [
    ["wählen Sie selbst — als Ziel Ihres Mandats. Ab 1 Mio. US-Dollar begleiten wir Sie persönlich in Miami.", "wählen Sie selbst, als Ziel Ihres Mandats."],
    ["wählen Sie selbst — als Ziel Ihres Mandats", "wählen Sie selbst, als Ziel Ihres Mandats"],
    ["koordiniert von Ihrem Ansprechpartner. Ab 1 Mio. US-Dollar Kapitalrahmen begleiten wir Sie persönlich in Miami.", "koordiniert von Ihrem Ansprechpartner."],
    ["Wir holen jede Unterlage ein: Gründungsunterlagen", "Wir besorgen, was Ihre Gesellschaft braucht: Gründungsunterlagen"],
    ["Dreißig Minuten am Telefon — ", "Das Gespräch dauert dreißig Minuten. "],
    ["den Bundesstaat — Delaware, Florida oder Wyoming", "den Bundesstaat: Delaware, Florida oder Wyoming"],
    ["Ihre US-Gesellschaft — mit aktiver Betreuung", "Ihre US-Gesellschaft mit aktiver Betreuung"],
    ["Was kostet es — und wann?", "Was kostet es, und wann?"],
    ["in Europa investieren — im Rahmen", "in Europa investieren, im Rahmen"],
    ["in Projekte dort — im Rahmen", "in Projekte dort, im Rahmen"],
    ["Kreditkartenanträge vor — privat und für Ihre Gesellschaft, ohne", "Kreditkartenanträge vor, privat und für Ihre Gesellschaft, ohne"],
    ["an uns gezahlt haben — binnen vierzehn Tagen", "an uns gezahlt haben, binnen vierzehn Tagen"],
    ["Ihrer Gesellschaft — alle Gebühren inklusive", "Ihrer Gesellschaft, alle Gebühren inklusive"],
    ["die Schritte danach — von EIN", "die Schritte danach, von EIN"],
    ["Finanzierung, Umschuldung — mit einem festen", "Finanzierung und Umschuldung, mit einem festen"],
    ["Was übernimmt FIAON Global — und was tue ich selbst?", "Was übernimmt FIAON Global, und was tue ich selbst?"],
    ["Was kostet das Mandat — und wann zahle ich was?", "Was kostet das Mandat, und wann zahle ich was?"],
    ["Die übrigen Teamfotos — außer Daniel Stripling und Florentine Lombardi — sind", "Die übrigen Teamfotos (außer Daniel Stripling und Florentine Lombardi) sind"],
    ["US-$", "US-Dollar"],
  ] as Satzpaar[],
  worte: {
    /** Der stille Verweis unter dem Mandat; er führt zum Honorarrechner. */
    honorarBerechnen: "Honorar berechnen",
    /** Statt zweier Absätze neben dem Verzeichnis: Die Beträge stehen auf dem Blatt darüber. */
    honorarFein: "Alle Beträge sind Endpreise.",
    /** Die Garantie steht einmal im Wortlaut (#geld-zurueck). Anderswo steht nur ihr Name mit der Fundstelle. */
    garantieVerweis: "Geld-zurück-Garantie nach Ziffer 4 Ihres Vertrags",
    /** Über der Visitenkarte: „Ihr Ansprechpartner“ heißt auf der Seite nur, wer das Mandat führt. */
    gespraechMit: "Ihr Gespräch führt",
    /** Die Fußnote zu „Auch in Europa einsetzbar“; der ganze Satz steht beim Bogen. */
    fussnoteRahmen: "Im Rahmen der Bedingungen des jeweiligen Instituts.",
    /** „Ihr Teil“ bei Konten und Karten: In der Quelle steht bei beiden „Sie stellen jeden Antrag selbst.“ */
    ihrTeil: {
      quelle: "Sie stellen jeden Antrag selbst.",
      3: "Sie entscheiden, welche Konten Sie eröffnen möchten, privat und für Ihre Gesellschaft.",
      4: "Sie entscheiden, ob und welche Kreditkarten Sie möchten, und stellen jeden Antrag selbst.",
    } as Record<"quelle" | number, string>,
    /** Die Hauptseiten zum Weiterlesen, neben den Fragen (E-700). Der Linktext sagt, was auf der Seite steht. */
    nachlesen: {
      titel: "Zum Nachlesen",
      ziele: [
        ["/business/us-firmengruendung", "Firma in den USA gründen"],
        ["/business/wissen/llc-gruenden", "LLC gründen: die Anleitung"],
        ["/business/kosten", "Was eine US-LLC kostet"],
        ["/business/bundesstaaten", "Alle US-Bundesstaaten"],
        ["/business/werkzeuge", "Werkzeuge und Rechner"],
        ["/justin-schwarzott", "Justin Schwarzott, Gründer"],
      ] as (readonly [pfad: string, text: string])[],
    },
  },
};

const en: typeof de = {
  ganz: [
    // The board
    ["One firm.", "What we take on"],
    ["Twenty-three services.", "for you"],
    ["Every service has its own page, with a tool to try.", "Each service comes with details and a tool to try."],
    ["Financing and business credit cards for your US company, fully prepared.", "Financing and business credit cards for your US company: we prepare the applications."],
    ["Entry: DE and CH", "Market entry DE and CH"],
    // The engagement and its eight areas
    ["Your US LLC:", "Your US LLC"],
    ["one engagement, eight areas.", "and what comes with it"],
    ["One engagement, one agreement, one dedicated contact. We present every document ready for your signature.", "Your engagement covers eight areas, from formation to the first US filing. We present every document ready for your signature."],
    ["You choose the state — Delaware, Florida or Wyoming. We form your company (LLC), file it with the state and document the formation.", "We form your company (LLC) in Delaware, Florida or Wyoming, file it with the state and document the formation."],
    ["Your company belongs to you alone. FIAON acquires no interest in it.", "FIAON acquires no interest in your company."],
    ["Your US office", "US office"],
    ["We prepare every application in full; you submit it. Credit cards on request, at no additional fee from FIAON.", "We prepare the applications; you submit them. Credit cards on request, at no additional fee from FIAON."],
    ["Personal US account and business account: every application prepared in full", "Personal US account and business account: every application prepared"],
    ["You choose the funding target. We prepare each application and support your company on its way to financing.", "We prepare each application for the funding target you choose and support your company on its way to financing."],
    // The press: the founder by name and role (his name leads to his page)
    ["Justin Schwarzott of the London consultancy FIAON explains from what level of US revenue a company of your own in the United States pays off — and what exporters should watch for with tariffs.", "Justin Schwarzott, founder of the London consultancy FIAON, explains from what level of US revenue a company of your own in the United States pays off and what exporters should watch for with tariffs."],
    // At a glance
    ["You choose the state. We form your US company, assemble every document and prepare your applications for accounts, credit cards on request and financing.", "We form your US company in the state you choose, assemble the documents and prepare your applications: for accounts, financing and, on request, credit cards."],
    ["Your funding target", "Funding target"],
    ["Your agreement", "Agreement"],
    // Miami
    ["In person in Miami.", "In person in Miami"],
    ["The same engagement, the same eight areas — and from a funding target of US$1 million, we work with you in person in Miami. We discuss the process and dates in your initial call.", "From a funding target of US$1 million, we work with you in person in Miami. The engagement covers the same eight areas; we discuss the process and dates in your initial call."],
    // The six steps
    ["Six steps. One dedicated contact.", "How your engagement works"],
    ["We prepare every application in full — with one person who knows your plans from the outset.", "Your applications are prepared by someone who knows your plans from the outset."],
    ["Your outcome", "Outcome"],
    ["Your part and your outcome", "Your part and the outcome"],
    ["You choose the state: Delaware, Florida or Wyoming. We form your US company (LLC); it belongs to you alone.", "We form your US company (LLC) in Delaware, Florida or Wyoming."],
    ["Fully prepared account applications.", "Account applications, ready to submit."],
    ["Fully prepared card applications.", "Card applications, ready to submit."],
    ["You choose your funding target. We prepare every application for financing in full and support your company on its way to financing.", "We prepare the financing applications for your funding target and support your company on its way to financing."],
    ["Fully prepared financing applications and our support on the way to financing.", "Financing applications, ready to submit."],
    // The fee calculator
    ["for a US company.", "starts here"],
    ["Choose your priorities and your funding target. The fee calculator sets out your fees in full: on engagement, on provision of security for your financing and from the second year.", "Choose your priorities and your funding target. The fee calculator shows what falls due, and when."],
    ["Your priorities", "Priorities"],
    ["Your schedule of fees", "Schedule of fees"],
    ["Support on the way to financing.", "For your company, applications prepared."],
    // Commitment and duties
    ["Money-back commitment.", "Money-back commitment"],
    ["Your duties as the owner", "Duties as the owner"],
    // Annual administration: one name for it on the whole page
    ["Annual care plan", "Annual administration"],
    // The star
    ["One contact instead of eight.", "One contact instead of eight"],
    ["Application prepared in full", "Application prepared"],
    // Responsibilities
    ["What FIAON does for you.", "Who is responsible for what"],
    ["FIAON Global is the business consultancy that forms and administers your US company and supports it on its way to financing — under one engagement, with clear responsibilities.", "FIAON Global is the business consultancy that forms and administers your US company and supports it on its way to financing."],
    ["Your account", "Account"],
    ["Your financing", "Financing"],
    ["Your taxes", "Tax"],
    ["Legal and tax", "Lawyers and accountants"],
    // The arc
    ["From Europe to Miami", "You stay"],
    ["— and back.", "where you are"],
    ["You stay where you are. Your company is formed in the United States — your dedicated contact keeps all six steps in view.", "You do not need to travel to the US for the formation or for your company’s tax identification number. Some institutions later require you to attend in person; we prepare that appointment with you as well."],
    // The initial call
    ["Thirty minutes by telephone — we call you at the time you choose.", "Please allow thirty minutes. We call you at the time you choose."],
  ],
  teil: [
    ["You choose your own funding target. From US$1 million, we work with you in person in Miami.", "You choose your own funding target."],
    ["coordinated by your dedicated contact. From a funding target of US$1 million, we work with you in person in Miami.", "coordinated by your dedicated contact."],
    ["We assemble every document: formation documents", "We arrange what your company needs: formation documents"],
    ["Thirty minutes by telephone — ", "Please allow thirty minutes. "],
    ["You choose the state — Delaware, Florida or Wyoming", "You choose the state: Delaware, Florida or Wyoming"],
    ["Your US company — formed and administered", "Your US company, formed and administered"],
    ["What does it cost — and when?", "What does it cost, and when?"],
    ["your funding target — at least", "your funding target, at least"],
    ["in Europe — within the terms", "in Europe, within the terms"],
    ["in projects there — within the terms", "in projects there, within the terms"],
    ["card applications — at no additional fee", "card applications, at no additional fee"],
    ["paid to us — within fourteen days", "paid to us, within fourteen days"],
    ["on an ongoing basis — all fees included", "on an ongoing basis, all fees included"],
    ["a year — all fees included", "a year, all fees included"],
    ["covers the steps after — from EIN", "covers the steps that follow, from EIN"],
    ["financing, refinancing — with one dedicated contact", "financing and refinancing, with one dedicated contact"],
    ["What does FIAON Global do — and what do I do myself?", "What does FIAON Global do, and what do I do myself?"],
    ["What does the engagement cost — and when is each fee due?", "What does the engagement cost, and when is each fee due?"],
    ["The other team photos — except Daniel Stripling and Florentine Lombardi — are", "The other team photos (except Daniel Stripling and Florentine Lombardi) are"],
  ],
  worte: {
    honorarBerechnen: "Calculate your fees",
    honorarFein: "All fees are stated in full; nothing is added.",
    garantieVerweis: "Money-back commitment under clause 4 of your agreement",
    gespraechMit: "You will speak to",
    fussnoteRahmen: "Within the terms of the institution concerned.",
    ihrTeil: {
      quelle: "You submit every application yourself.",
      3: "You decide which accounts you wish to open, personally and for your company.",
      4: "You decide whether you want credit cards, and which, and submit every application yourself.",
    },
    nachlesen: {
      titel: "Further reading",
      ziele: [
        ["/en/business/us-company-formation", "Set up a company in the USA"],
        ["/en/business/knowledge/form-a-us-llc", "How to form a US LLC"],
        ["/en/business/costs", "What a US LLC costs"],
        ["/en/business/us-states", "All US states and D.C."],
        ["/en/business/tools", "Tools and calculators"],
        ["/en/justin-schwarzott", "Justin Schwarzott, founder"],
      ],
    },
  },
};

export const HAUS_SAETZE = { de, en };
