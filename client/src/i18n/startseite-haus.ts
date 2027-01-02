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
    ["Kernleistung", "Kernleistungen"],
    ["Jede Leistung hat ihre eigene Seite, mit einem Werkzeug zum Ausprobieren.", "Zu jeder Leistung gibt es eine Beschreibung und ein Werkzeug, das Sie ausprobieren können."],
    ["Finanzierung und Firmenkreditkarten für Ihre US-Gesellschaft, vollständig vorbereitet.", "Finanzierung und Firmenkreditkarten für Ihre US-Gesellschaft: Wir bereiten die Anträge vor."],
    ["Eintritt DE und CH", "Markteintritt DE und CH"],
    ["Sie wählen den Bundesstaat. Wir gründen Ihre Gesellschaft – sie gehört allein Ihnen.", "Wir gründen Ihre Gesellschaft in Delaware, Florida oder Wyoming. Sie gehört allein Ihnen."],
    // Das Mandat und seine acht Bereiche
    ["Ihre US-LLC:", "Ihre US-LLC"],
    ["ein Mandat, acht Bereiche.", "und was dazugehört"],
    ["Mit Vertragsschluss · im ersten Jahr enthalten: acht Bereiche", "Mit Vertragsschluss · Gründung und Betreuung im ersten Jahr"],
    ["Urkunde", "Musterurkunde"],
    ["Ein Mandat, ein Vertrag, ein Ansprechpartner. Wir legen Ihnen jede Unterlage unterschriftsreif vor.", "Das Mandat reicht von der Gründung bis zur ersten US-Meldung. Jede Unterlage legen wir Ihnen unterschriftsreif vor."],
    ["Gründung mit aktiver Betreuung im ersten Jahr. Staatsgebühr und eine etwaige Umsatzsteuer sind enthalten.", "Gründung und Betreuung im ersten Jahr. Staatsgebühr und eine etwaige Umsatzsteuer sind enthalten."],
    ["Gründung mit aktiver Betreuung im ersten Jahr", "Gründung und Betreuung im ersten Jahr"],
    ["Sie wählen den Bundesstaat — Delaware, Florida oder Wyoming. Wir gründen Ihre Gesellschaft (LLC), melden sie an und dokumentieren die Gründung.", "Wir gründen Ihre Gesellschaft (LLC) in Delaware, Florida oder Wyoming, melden sie an und dokumentieren die Gründung."],
    ["Ihre Gesellschaft gehört allein Ihnen. FIAON erwirbt keine Anteile.", "FIAON erwirbt keine Anteile an Ihrer Gesellschaft."],
    // Die persönliche Steuernummer gehört nicht fest zum Mandat (Vertrag Ziffer 2 Absatz 4, E-590): auf der Seite „bei Bedarf“, ohne Betrag.
    ["Wir beantragen die EIN Ihrer Gesellschaft und, nach unserem ITIN-Check, Ihre ITIN.", "Wir beantragen die EIN Ihrer Gesellschaft. Ihre ITIN beantragen wir bei Bedarf, nach unserem ITIN-Check."],
    ["Wir verfolgen beide Anträge bis zum Bescheid", "Wir verfolgen jeden Antrag bis zum Bescheid"],
    ["Ihr US-Büro", "US-Büro"],
    ["Wir bereiten jeden Antrag vollständig vor, Sie stellen ihn. Kreditkarten auf Wunsch, ohne zusätzliches Honorar von FIAON.", "Wir bereiten die Anträge vor, Sie stellen sie. Kreditkarten auf Wunsch, ohne zusätzliches Honorar von FIAON."],
    ["Privates US-Konto und Geschäftskonto: jeder Antrag vollständig vorbereitet", "Privates US-Konto und Geschäftskonto: jeder Antrag vorbereitet"],
    ["Sie wählen den Kapitalrahmen. Wir bereiten jeden Antrag vor und begleiten Ihre Gesellschaft auf dem Weg zur Finanzierung.", "Wir bereiten jeden Antrag für den Kapitalrahmen vor, den Sie wählen, und begleiten Ihre Gesellschaft auf dem Weg zur Finanzierung."],
    // Die Presse: der Gründer mit Name und Aufgabe (sein Name führt auf seine Seite)
    ["Justin Schwarzott von der Londoner Unternehmensberatung FIAON ordnet ein, ab welchem US-Umsatz sich eine eigene Gesellschaft in den USA rechnet — und was Exporteure bei Zöllen beachten sollten.", "Justin Schwarzott, Gründer der Londoner Unternehmensberatung FIAON, erläutert, ab welchem US-Umsatz sich eine eigene Gesellschaft in den USA rechnet und was Exporteure bei Zöllen beachten sollten."],
    // Auf einen Blick
    ["Sie wählen den Bundesstaat. Wir gründen Ihre US-Gesellschaft, holen jede Unterlage ein und bereiten Ihre Anträge für Konten, auf Wunsch Kreditkarten und Finanzierung vor.", "Wir gründen Ihre US-Gesellschaft in dem Bundesstaat, den Sie wählen, besorgen die Unterlagen und bereiten Ihre Anträge vor: für Konten, Finanzierung und auf Wunsch Kreditkarten."],
    ["Ihr Kapitalrahmen", "Kapitalrahmen"],
    ["Ihr Vertrag", "Ihr Vertragspartner"],
    ["Was geschieht?", "Was übernimmt FIAON?"],
    ["Ihren Kapitalrahmen wählen Sie selbst — als Ziel Ihres Mandats. Ab 1 Mio. US-Dollar begleiten wir Sie persönlich in Miami.", "Den Kapitalrahmen legen Sie als Ziel Ihres Mandats selbst fest."],
    // Miami
    ["Persönlich in Miami.", "Persönlich in Miami"],
    ["Dasselbe Mandat, dieselben acht Bereiche — und ab einem Kapitalrahmen von 1 Mio. US-Dollar begleiten wir Sie persönlich in Miami. Wie Ablauf und Termine aussehen, besprechen wir im Erstgespräch.", "Ab einem Kapitalrahmen von 1 Mio. US-Dollar als Ziel Ihres Mandats begleiten wir Sie persönlich in Miami. Am Umfang des Mandats ändert sich nichts. Ablauf und Termine besprechen wir im Erstgespräch."],
    // Die sechs Schritte
    ["Sechs Schritte. Ein Ansprechpartner.", "So läuft Ihr Mandat ab"],
    ["Gut zu wissen", "Zu beachten"],
    ["Ihr Teil", "Ihre Aufgabe"],
    ["Wir bereiten jeden Antrag vollständig vor — mit einem Menschen, der Ihr Vorhaben von Anfang an kennt.", "Von der Gründung bis zur Finanzierung, und was Sie in jedem Schritt selbst tun."],
    ["Ihr Ergebnis", "Ergebnis"],
    ["Ihr Teil und Ihr Ergebnis", "Ihre Aufgabe und das Ergebnis"],
    ["Die Anmeldung beim Bundesstaat, Staatsgebühr enthalten; nach der Eintragung die Gründungsunterlagen in Ihrem Portal.", "Ihre Gesellschaft ist beim Bundesstaat angemeldet, die Staatsgebühr ist enthalten. Nach der Eintragung liegen die Gründungsunterlagen in Ihrem Portal."],
    ["Die vollständige Akte Ihrer Gesellschaft und Ihr Pflichtenkalender.", "Die vollständige Akte Ihrer Gesellschaft und Ihr Pflichtenkalender liegen vor."],
    ["Sie wählen den Bundesstaat: Delaware, Florida oder Wyoming. Wir gründen Ihre US-Gesellschaft (LLC); sie gehört allein Ihnen.", "Wir gründen Ihre US-Gesellschaft (LLC) in Delaware, Florida oder Wyoming."],
    ["Vollständig vorbereitete Kontoanträge.", "Ihre Kontoanträge liegen fertig zum Einreichen vor."],
    ["Kreditkarten auf Wunsch", "Kreditkarten"],
    ["Vollständig vorbereitete Kartenanträge.", "Ihre Kartenanträge liegen fertig zum Einreichen vor."],
    ["Sie wählen Ihren Kapitalrahmen. Wir bereiten jeden Antrag für die Finanzierung vollständig vor und begleiten Ihre Gesellschaft auf dem Weg zur Finanzierung.", "Wir bereiten die Finanzierungsanträge für Ihren Kapitalrahmen vor und begleiten Ihre Gesellschaft auf dem Weg zur Finanzierung."],
    ["Vollständig vorbereitete Finanzierungsanträge und unsere Begleitung auf dem Weg zur Finanzierung.", "Ihre Finanzierungsanträge liegen fertig zum Einreichen vor."],
    ["Eine Entscheidungsgrundlage für Sie; auf Ihren Wunsch bereiten wir die Anträge vor.", "Das Ergebnis unserer Prüfung liegt Ihnen vor. Auf Wunsch bereiten wir die Anträge vor."],
    // Der Honorarrechner
    ["Ihre Prüfung", "Ihr Mandat"],
    ["für die US-Gesellschaft.", "zusammenstellen"],
    ["Sie wählen Ihre Schwerpunkte und Ihren Kapitalrahmen. Der Honorarrechner zeigt Ihr Honorar vollständig: mit Vertragsschluss, mit der Absicherung Ihrer Finanzierung und ab dem zweiten Jahr.", "Wählen Sie Schwerpunkte und Kapitalrahmen. Der Honorarrechner zeigt, was wann anfällt."],
    ["Ihre Schwerpunkte", "Schwerpunkte"],
    ["Ihre Honorarübersicht", "Honorarübersicht"],
    ["Begleitung auf dem Weg zur Finanzierung.", "Für Ihre Gesellschaft."],
    ["Ihren Kapitalrahmen wählen Sie selbst — als Ziel Ihres Mandats. Wir begleiten Ihre Gesellschaft auf dem Weg zur Finanzierung.", "Den Kapitalrahmen legen Sie als Ziel Ihres Mandats selbst fest."],
    ["persönlich nach dem Start", "im Gespräch, nach Beginn des Mandats"],
    ["Privat und für Ihre Gesellschaft, Anträge vorbereitet.", "Privat und für Ihre Gesellschaft."],
    // Garantie und Pflichten
    ["Geld-zurück-Garantie.", "Geld-zurück-Garantie"],
    ["Ihre Pflichten als Inhaber", "Pflichten als Inhaber"],
    ["Ab dem zweiten Jahr", "Ab dem zweiten Jahr, auf Wunsch"],
    // Der Stern
    ["Ein Ansprechpartner statt acht Anlaufstellen.", "Ein Ansprechpartner statt acht Anlaufstellen"],
    ["Gründung samt Staatsgebühren", "samt Staatsgebühren"],
    ["Anträge für EIN und ITIN", "Antrag für die EIN"],
    ["Prüfung vor der Gründung", "Prüfung vorab"],
    ["Anwalt für den Gesellschaftsvertrag", "Anwalt für die Verträge"],
    ["US-CPA für die jährliche Meldung", "US-CPA für die US-Meldung"],
    ["Banken für das Geschäftskonto", "Banken für das Konto"],
    ["Ein Gründungsdienst meldet nur die Gesellschaft an. Ihr Mandat umfasst auch die Schritte danach — von EIN und ITIN bis zur ersten US-Meldung.", "Ein Gründungsdienst meldet nur die Gesellschaft an. Ihr Mandat umfasst auch die Schritte danach, von der EIN bis zur ersten US-Meldung."],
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
    ["Sie bleiben, wo Sie sind. Ihre Gesellschaft entsteht in den USA — Ihr Ansprechpartner behält alle sechs Schritte im Blick.", "Für die Gründung und die Steuernummer Ihrer Gesellschaft müssen Sie nicht in die USA reisen. Manche Institute verlangen später einen Termin vor Ort, den wir mit Ihnen vorbereiten."],
    // Das Erstgespräch
    ["Dreißig Minuten am Telefon — wir rufen Sie zur gewählten Zeit an.", "Das Gespräch dauert dreißig Minuten. Wir rufen Sie zur gewählten Zeit an."],
    ["Zuerst Ihre Prüfung", "Beginnen Sie mit der Prüfung"],
    ["Ich brauche vorher Hilfe", "Gesprächstermin wählen"],
    ["Auf WhatsApp mit Mara, der digitalen Assistentin", "Mara, unserer digitalen Assistentin, auf WhatsApp schreiben"],
    ["Kosten Kreditkarten zusätzlich?", "Kosten die Kreditkarten extra?"],
  ] as Satzpaar[],
  teil: [
    ["wählen Sie selbst — als Ziel Ihres Mandats. Ab 1 Mio. US-Dollar begleiten wir Sie persönlich in Miami.", "wählen Sie selbst, als Ziel Ihres Mandats."],
    ["wählen Sie selbst — als Ziel Ihres Mandats", "wählen Sie selbst, als Ziel Ihres Mandats"],
    ["koordiniert von Ihrem Ansprechpartner. Ab 1 Mio. US-Dollar Kapitalrahmen begleiten wir Sie persönlich in Miami.", "koordiniert von Ihrem Ansprechpartner."],
    ["Wir holen jede Unterlage ein: Gründungsunterlagen", "Wir besorgen Gründungsunterlagen"],
    ["Die Steuernummer Ihrer Gesellschaft (EIN) beantragen wir, Ihre persönliche Steuernummer (ITIN) nach unserem ITIN-Check.", "Die Steuernummer Ihrer Gesellschaft (EIN) beantragen wir, Ihre persönliche (ITIN) bei Bedarf und nach unserem ITIN-Check."],
    ["beantragen die Steuernummern und bereiten", "beantragen die Steuernummer Ihrer Gesellschaft (EIN), bei Bedarf auch Ihre persönliche (ITIN), und bereiten"],
    ["Das erste Jahr ist in Ihrem Mandat enthalten. Ab dem zweiten Jahr halten wir", "Ab dem zweiten Jahr halten wir"],
    ["Dreißig Minuten am Telefon — ", "Das Gespräch dauert dreißig Minuten. "],
    ["den Bundesstaat — Delaware, Florida oder Wyoming", "den Bundesstaat: Delaware, Florida oder Wyoming"],
    ["Ihre US-Gesellschaft — mit aktiver Betreuung", "Ihre US-Gesellschaft mit aktiver Betreuung"],
    ["Was kostet es — und wann?", "Was kostet es, und wann?"],
    ["in Europa investieren — im Rahmen", "in Europa investieren, im Rahmen"],
    ["in Projekte dort — im Rahmen", "in Projekte dort, im Rahmen"],
    ["Kreditkartenanträge vor — privat und für Ihre Gesellschaft, ohne", "Kreditkartenanträge vor, privat und für Ihre Gesellschaft, ohne"],
    ["an uns gezahlt haben — binnen vierzehn Tagen", "an uns gezahlt haben, binnen vierzehn Tagen"],
    ["Ihrer Gesellschaft — alle Gebühren inklusive", "Ihrer Gesellschaft, alle Gebühren inklusive"],
    ["Finanzierung, Umschuldung — mit einem festen", "Finanzierung und Umschuldung, mit einem festen"],
    ["Was übernimmt FIAON Global — und was tue ich selbst?", "Was übernimmt FIAON Global, und was tue ich selbst?"],
    ["Was kostet das Mandat — und wann zahle ich was?", "Was kostet das Mandat, und wann zahle ich was?"],
    ["Die übrigen Teamfotos — außer Daniel Stripling und Florentine Lombardi — sind", "Die übrigen Teamfotos (außer Daniel Stripling und Florentine Lombardi) sind"],
    ["Umgerechnet zum Referenzkurs", "Kapitalrahmen und Erfolgshonorar umgerechnet zum Referenzkurs"],
    ["US-$", "US-Dollar"],
    ["Die Anträge bei Instituten stellen Sie selbst; wir bereiten sie vollständig vor.", "Die Anträge bei Instituten bereiten wir vollständig vor, Sie stellen sie selbst."],
    ["Ihr Konto führen allein Sie; FIAON erhält keine Vollmacht darüber.", "Ihr Konto führen allein Sie. FIAON erhält keine Vollmacht darüber."],
    ["Gebühren und Zinsen legt jeder Herausgeber selbst fest; Sie tragen sie.", "Gebühren und Zinsen legt jeder Herausgeber selbst fest und berechnet sie Ihnen."],
    ["Danach öffnet sich Ihre persönliche Prüfung; Ihren Auftrag erteilen Sie online.", "Danach öffnet sich Ihre persönliche Prüfung. Ihren Auftrag erteilen Sie online."],
    ["Wir bereiten jeden Antrag bei Instituten vollständig vor; Sie stellen ihn selbst.", "Wir bereiten jeden Antrag bei Instituten vollständig vor, Sie stellen ihn selbst."],
    ["bereiten Ihre Anträge vor; Kredite vergeben und vermitteln wir nicht.", "bereiten Ihre Anträge vor. Kredite vergeben und vermitteln wir nicht."],
    ["ruft Sie zur gewählten Zeit persönlich an.", "ruft Sie zur gewählten Zeit an."],
    ["Alle Beträge sind Endpreise und stehen auf Ihrer Prüfungsseite, bevor Sie unterzeichnen.", "Alle Beträge sind Endpreise."],
    ["und unterzeichnen die Unterlagen, die wir Ihnen unterschriftsreif vorlegen.", "und unterzeichnen die Unterlagen, die wir Ihnen vorlegen."],
  ] as Satzpaar[],
  worte: {
    /** Über dem Foto in „Auf einen Blick“. Nicht „Ihr Ansprechpartner“: So heißt auf der Prüfungsseite, wer das Mandat wirklich führt. */
    ausDemTeam: "Aus unserem Team",
    /** Der stille Verweis unter dem Mandat; er führt zum Honorarrechner. */
    honorarBerechnen: "Honorar berechnen",
    /** Die Garantie steht einmal im Wortlaut (#geld-zurueck). Anderswo steht nur ihr Name mit der Fundstelle. */
    garantieVerweis: "Geld-zurück-Garantie nach Ziffer 4 Ihres Vertrags",
    /** Im Honorarblatt sagt der Satz dazu, wofür sie gilt (Wortlaut wie Ziffer 8 des Vertrags): davor · Link · danach. */
    garantieBlatt: ["Für die Finanzierung gilt die ", "Geld-zurück-Garantie nach Ziffer 4 Ihres Vertrags", "."],
    /** Über der Visitenkarte: „Ihr Ansprechpartner“ heißt auf der Seite nur, wer das Mandat führt. */
    gespraechMit: "Ihr Gespräch führt",
    /** Die Fußnote zu „Auch in Europa einsetzbar“; der ganze Satz steht beim Bogen. */
    fussnoteRahmen: "Im Rahmen der Bedingungen des jeweiligen Instituts.",
    /** Die Erde neben „Sie bleiben, wo Sie sind“, in Worten für Bildschirmleser. */
    erde: "Die Erde bei Nacht. Ein Lichtbogen führt von Miami über den Atlantik zu Ihrem Wohnsitz in Europa.",
    /** In den Schritten 1 und 2 steht in dieser Zeile eine Zusage, keine Bedingung. */
    gutZuWissen: "Gut zu wissen",
    /** „Ihr Teil“ bei Konten und Karten: In der Quelle steht bei beiden „Sie stellen jeden Antrag selbst.“ */
    ihrTeil: {
      quelle: "Sie stellen jeden Antrag selbst.",
      3: "Sie entscheiden, welche Konten Sie eröffnen möchten, privat und für Ihre Gesellschaft.",
      4: "Sie entscheiden, ob und welche Kreditkarten Sie möchten, und stellen jeden Antrag selbst.",
    } as Record<"quelle" | number, string>,
    /** Jahresbetreuung: zwei feste Termine im Jahr einer LLC mit einem Inhaber. Tage wie in shared/fiaon-global-bundesstaaten.ts. */
    jahr: {
      beginn: "Das erste Jahr ist in Ihrem Mandat enthalten.",
      bild: "Feste US-Termine im Jahr",
      bund: ["15. April", "US-Meldung an die Steuerbehörde"],
      staaten: {
        delaware: ["1. Juni", "Jahressteuer in Delaware"],
        florida: ["1. Mai", "Jahresbericht in Florida"],
        wyoming: ["Gründungsmonat", "Jahresbericht in Wyoming"],
      },
    },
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
    ["One firm.", "What we handle"],
    ["Twenty-three services.", "for you"],
    ["Core service", "Core services"],
    ["Every service has its own page, with a tool to try.", "Each service has a description and a tool you can try."],
    ["Financing and business credit cards for your US company, fully prepared.", "Financing and business credit cards for your US company: we prepare the applications."],
    ["Entry: DE and CH", "Germany and Switzerland"],
    ["Further countries", "Other countries"],
    ["take on your finance lead for a time", "act as your interim finance lead"],
    ["You choose the state. We form your company — it belongs to you alone.", "We form your company in Delaware, Florida or Wyoming. It belongs to you alone."],
    // The engagement and its eight areas
    ["Your US LLC:", "Your US LLC"],
    ["one engagement, eight areas.", "and what comes with it"],
    ["On engagement · included in the first year: eight areas", "On engagement · formation and administration in the first year"],
    ["Certificate", "Sample certificate"],
    ["One engagement, one agreement, one dedicated contact. We present every document ready for your signature.", "Your engagement runs from formation to the first US filing. Every document reaches you ready to sign."],
    ["You choose the state — Delaware, Florida or Wyoming. We form your company (LLC), file it with the state and document the formation.", "We form your company (LLC) in Delaware, Florida or Wyoming, file it with the state and document the formation."],
    ["Your company belongs to you alone. FIAON acquires no interest in it.", "FIAON acquires no interest in your company."],
    // The personal tax number is not a fixed part of the engagement (agreement, clause 2): “where needed” on the page, without a figure.
    ["We apply for your company’s EIN and, following our ITIN check, your ITIN.", "We apply for your company’s EIN. Where you need an ITIN, we apply for it following our ITIN check."],
    ["We follow both applications through until the US tax authority issues its notice", "We follow each application through until the US tax authority (IRS) issues its notice"],
    ["Your US office", "US office"],
    ["We prepare every application in full; you submit it. Credit cards on request, at no additional fee from FIAON.", "We prepare the applications, you submit them. Credit cards on request, at no additional fee from FIAON."],
    ["Personal US account and business account: every application prepared in full", "Personal US account and business account: every application prepared"],
    ["You choose the funding target. We prepare each application and support your company on its way to financing.", "We prepare each application for the funding target you choose and support your company on its way to financing."],
    // The press: the founder by name and role (his name leads to his page)
    ["Justin Schwarzott of the London consultancy FIAON explains from what level of US revenue a company of your own in the United States pays off — and what exporters should watch for with tariffs.", "Justin Schwarzott, founder of the London consultancy FIAON, explains how much US revenue it takes before a US company of your own pays for itself, and what exporters should look out for on tariffs."],
    // At a glance
    ["You choose the state. We form your US company, assemble every document and prepare your applications for accounts, credit cards on request and financing.", "We form your US company in the state you choose, assemble the documents and prepare your applications: for accounts, financing and, on request, credit cards."],
    ["Your funding target", "Funding target"],
    ["Your agreement", "Contracting party"],
    ["You read your complete agreement before you sign", "You can read your complete agreement (in German) before you sign"],
    ["What happens?", "What does FIAON do for me?"],
    ["You choose your own funding target. From US$1 million, we work with you in person in Miami.", "You set the figure yourself, as the goal of your engagement."],
    ["What does it cost — and when?", "What does it cost, and when do I pay?"],
    ["What do I do myself?", "What do I need to do?"],
    ["You choose the state, the name and your funding target, upload your passport and sign the documents we present ready for your signature. You submit the applications to the institutions yourself; we prepare them in full.", "You choose the state, the name and your funding target, upload your passport and sign the finished documents we send you. We prepare the applications in full, and you submit them yourself."],
    // Miami
    ["In person in Miami.", "In person in Miami"],
    ["The same engagement, the same eight areas — and from a funding target of US$1 million, we work with you in person in Miami. We discuss the process and dates in your initial call.", "From a funding target of US$1 million, set by you as the goal of your engagement, we work with you in person in Miami. The scope of the engagement stays the same. We discuss details and dates in your initial call."],
    ["Process", "Details"],
    // The six steps
    ["Six steps. One dedicated contact.", "How your engagement works"],
    ["Worth knowing", "Please note"],
    ["We prepare every application in full — with one person who knows your plans from the outset.", "From formation to financing, and what you do yourself at each step."],
    ["Your outcome", "Outcome"],
    ["Your part and your outcome", "Your part and the outcome"],
    ["The state filing, state fee included; once registered, the formation documents in your portal.", "The formation is filed with the state, state fee included. Once your company is registered, you will find the formation documents in your portal."],
    ["A complete company file and your compliance calendar.", "Your complete company file and your compliance calendar are in place."],
    ["You choose the state: Delaware, Florida or Wyoming. We form your US company (LLC); it belongs to you alone.", "We form your US company (LLC) in Delaware, Florida or Wyoming."],
    ["Fully prepared account applications.", "Your account applications are ready to submit."],
    ["Together with you, we prepare the opening of your personal and business US accounts and support you through each application.", "We prepare your personal and business US account applications with you and support you through each one."],
    ["Credit cards on request", "Credit cards"],
    ["Fully prepared card applications.", "Your card applications are ready to submit."],
    ["You choose your funding target. We prepare every application for financing in full and support your company on its way to financing.", "We prepare the financing applications for your funding target and support your company on its way to financing."],
    ["Fully prepared financing applications and our support on the way to financing.", "Your financing applications are ready to submit."],
    ["A basis for your decision; at your request we prepare the applications.", "You have the result of our review. At your request, we prepare the applications."],
    // The fee calculator
    ["Your assessment", "Set up"],
    ["for a US company.", "your engagement"],
    ["Choose your priorities and your funding target. The fee calculator sets out your fees in full: on engagement, on provision of security for your financing and from the second year.", "Choose your priorities and your funding target. The fee calculator shows what falls due, and when."],
    ["Your priorities", "Priorities"],
    ["Your schedule of fees", "Schedule of fees"],
    ["Support on the way to financing.", "For your company."],
    ["You choose your own funding target. We support your company on its way to financing.", "You set the figure yourself, as the goal of your engagement."],
    ["in person after the start", "one to one, once your engagement begins"],
    ["Personal and business, applications prepared.", "Personal and business."],
    // Commitment and duties
    ["Money-back commitment.", "Money-back commitment"],
    ["Your duties as the owner", "Duties as the owner"],
    ["From the second year", "From the second year, on request"],
    // Annual administration: one name for it on the whole page
    ["Annual care plan", "Annual administration"],
    ["Starts with the second year after formation. Billed annually in advance; the plan does not renew automatically – the next year of care begins when the annual invoice is paid.", "Starts with the second year after formation. Billed annually in advance. It does not renew automatically; the next year begins when the annual invoice is paid."],
    // The star
    ["One contact instead of eight.", "One contact instead of eight"],
    ["formation incl. state fees", "state fees included"],
    ["EIN and ITIN applications", "EIN application"],
    ["review before formation", "review in advance"],
    ["A lawyer for the operating agreement", "A lawyer for the agreements"],
    ["A US CPA for the annual filing", "A US CPA for the US filing"],
    ["Banks for the business account", "Banks for the account"],
    ["a formation service registers the company only. Your engagement also covers the steps after — from EIN and ITIN to the first US filing.", "A formation service registers the company only. Your engagement also covers the steps that follow, from the EIN to the first US filing."],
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
    ["You stay where you are. Your company is formed in the United States — your dedicated contact keeps all six steps in view.", "You do not need to travel to the US for the formation or for your company’s tax identification number. Some institutions later require you to attend in person, and we prepare that appointment with you."],
    // The initial call
    ["Thirty minutes by telephone — we call you at the time you choose.", "Please allow thirty minutes. We call you at the time you choose."],
    ["Your assessment first", "Begin with your assessment"],
    ["I need help first", "Choose a time for a call"],
    ["On WhatsApp with Mara, the digital assistant", "Message Mara, our digital assistant, on WhatsApp"],
  ],
  teil: [
    ["You choose your own funding target. From US$1 million, we work with you in person in Miami.", "You choose your own funding target."],
    ["coordinated by your dedicated contact. From a funding target of US$1 million, we work with you in person in Miami.", "coordinated by your dedicated contact."],
    ["We assemble every document: formation documents", "We arrange formation documents"],
    ["We apply for your company’s tax identification number (EIN) and, following our ITIN check, for your personal number (ITIN).", "We apply for your company’s tax identification number (EIN) and, where needed and following our ITIN check, for your personal number (ITIN)."],
    ["apply for its tax identification numbers and prepare", "apply for its tax identification number (EIN) and, where needed, your personal number (ITIN), and prepare"],
    ["The first year is included in your engagement. From the second year, on request, we keep your company running for", "From the second year, on request, we look after your company for"],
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
    ["financing, refinancing — with one dedicated contact", "financing and refinancing, with one dedicated contact"],
    ["What does FIAON Global do — and what do I do myself?", "What does FIAON Global do, and what do I do myself?"],
    ["What does the engagement cost — and when is each fee due?", "What does the engagement cost, and when is each fee due?"],
    ["Converted at the European Central Bank reference rate", "Funding target and success fee converted at the European Central Bank reference rate"],
    ["The other team photos — except Daniel Stripling and Florentine Lombardi — are", "The other team photos (except Daniel Stripling and Florentine Lombardi) are"],
    ["All fees are stated in full on your assessment page before you sign.", "All fees are stated in full; nothing is added."],
    ["Your account is yours alone; FIAON holds no authority over it.", "You alone operate your account. FIAON holds no authority over it."],
    ["Your personal assessment then opens; you instruct us online.", "Your personal assessment then opens. You instruct us online."],
    ["prepare your applications; we neither lend nor broker loans.", "prepare your applications. We neither lend nor broker loans."],
    ["Your contact then gets in touch with you personally about the result.", "Your contact will then get in touch personally with the result."],
    ["calls you personally at the time you choose.", "will call you at the time you choose."],
    ["we keep your company running for", "we look after your company for"],
    ["with no deadline for you to keep track of", "and you have no deadlines to remember"],
  ],
  worte: {
    ausDemTeam: "From our team",
    honorarBerechnen: "Calculate your fees",
    garantieVerweis: "Money-back commitment under clause 4 of your agreement",
    garantieBlatt: ["The ", "money-back commitment under clause 4 of your agreement", " applies to the financing."],
    gespraechMit: "You will speak to",
    fussnoteRahmen: "Subject to the lender’s terms.",
    erde: "The Earth at night. An arc of light leads from Miami across the Atlantic to your country of residence in Europe.",
    gutZuWissen: "Worth knowing",
    ihrTeil: {
      quelle: "You submit every application yourself.",
      3: "You decide which accounts you wish to open, personally and for your company.",
      4: "You decide whether you want credit cards, and which, and submit every application yourself.",
    },
    jahr: {
      beginn: "The first year is included in your engagement.",
      bild: "Fixed US dates in the year",
      bund: ["15 April", "US filing with the tax authority"],
      staaten: {
        delaware: ["1 June", "Annual tax in Delaware"],
        florida: ["1 May", "Annual report in Florida"],
        wyoming: ["Formation month", "Annual report in Wyoming"],
      },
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
