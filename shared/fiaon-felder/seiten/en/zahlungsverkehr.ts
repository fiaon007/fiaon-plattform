import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "zahlungsverkehr",
  seo: {
    titel: "Payments and currency for companies — FIAON Global",
    beschreibung: "Income in dollars, costs in euros: we show what currency exchange costs you each year and reorganise accounts, invoices and international payments.",
  },
  held: {
    form: "mitte", bild: "muenzen", film: "muenzen", alt: "Close-up of a column of coins, their edges gleaming against a dark background.", lage: "60% 50%", lageHandy: "28% 50%",
    h1: "Dollars here,", h1b: "euros there.",
    lead: "Anyone who earns in one currency and pays in another exchanges money all the time. We make visible what is lost along the way, and arrange accounts and payments so that less has to be exchanged.",
    werkzeug: { titel: "Currency calculator", zeile: "Cost of exchange over one year" },
  },
  abschnitte: [
    {
      art: "beispiel", ton: "nacht", h2: "An invoice for 50,000 US dollars.", lead: "A manufacturer pays its supplier overseas. The account statement shows an amount and a charge, but makes no mention of the rest.",
      zahlen: [{ wert: "€46,729", label: "at the reference rate of the day, €1 to US$1.0700" }, { wert: "€47,304", label: "actually debited, at a settlement rate of US$1.0570" }, { wert: "€575", label: "difference that appears on no list of charges" }],
      text: ["With twelve such invoices a year, that comes to around €6,900. The stated charge per transfer comes on top; it is usually the smaller part."],
      vermerk: "Worked example with an invented manufacturer and assumed exchange rates.",
    },
    { art: "werkzeug", ton: "tiefe", h2: "What currency exchange costs you in a year.", lead: "Set what comes in and what goes out in foreign currency. The result shows two routes: exchanging every amount, or only the remainder.", hinweis: "The mark-up is your assumption. The rates are the reference rates of the European Central Bank of 23 December 2026; they serve as orientation and are not a quotation for an exchange.", klartext: "The calculator compares two routes. In the first, every receipt is exchanged into euros and every outgoing payment back again. In the second, receipts stay in their currency, the outgoings are paid from them, and only the remainder is exchanged. The difference equals twice the mark-up on the smaller of the two amounts." },
    {
      art: "lagen", ton: "nacht", auge: "Day to day", form: "streifen", h2: "Where money is lost in the exchange.",
      punkte: [
        { titel: "Buying overseas", text: "The supplier quotes an amount in dollars, your accounts team works in euros. In between lies a rate that nobody chose.", bild: "container" },
        { titel: "Selling in North America", text: "Receipts are exchanged on arrival, although the next dollar invoice is already on the desk.", bild: "stadt" },
        { titel: "Two companies", text: "Parent and subsidiary transfer money to each other, and every time it is exchanged.", bild: "steg" },
        { titel: "Trade fairs, travel, small amounts", text: "Many small card payments in foreign currency add up, by the end of the year, to an item hardly anyone checks.", bild: "terminal" },
      ],
    },
    {
      art: "fakten", ton: "tiefe", h2: "Rate, reporting threshold and deadline.",
      punkte: [
        { wert: "1.0678", label: "US dollars for one euro: the reference rate of 23 December 2026. It serves as a comparison; no institution is obliged to settle at it.", quelle: "European Central Bank, euro foreign exchange reference rates", url: "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html" },
        { wert: "€50,000", label: "Payments above this amount from abroad or to another country are reported to the Bundesbank by companies in Germany. Payments for goods imported or exported are exempt; services are not.", quelle: "§ 67 Außenwirtschaftsverordnung (Foreign Trade and Payments Ordinance), as at December 2026", url: "https://www.gesetze-im-internet.de/awv_2013/__67.html" },
        { wert: "Seventh working day", label: "of the following month: the report must have arrived by then. The date is part of your payment rules.", quelle: "§ 71 Außenwirtschaftsverordnung (Foreign Trade and Payments Ordinance), as at December 2026", url: "https://www.gesetze-im-internet.de/awv_2013/__71.html" },
      ],
    },
    {
      art: "exponat", ton: "papier", form: "tisch", h2: "The file on your payments.",
      lead: "At the end you hold five sheets. The first shows how things run today, the last what has changed.",
      vermerk: "Sample sheets with an invented company, invented amounts and assumed exchange rates.",
      punkte: [
        { titel: "The map of payments", text: "Where money comes from, where it goes, where it changes currency.", blatt: { titel: "Where your money changes currency", unter: "Machine builder, figures for one year", teile: [{ t: "tabelle", kopf: ["Payment", "Currency", "Amount"], z: [["Sales, North America", "US$", "600,000"], ["Parts from Asia", "US$", "180,000"], ["Trade fair and travel", "US$", "24,000"], ["Sales, Switzerland", "CHF", "210,000"], ["Wages and rent", "€", "890,000"]] }, { t: "zwischen", s: "Worth noting" }, { t: "text", s: "Dollars are exchanged into euros on receipt and back again for the parts from Asia." }] } },
        { titel: "The rate comparison", text: "Three settlements, recalculated against the reference rate of the same day.", blatt: { titel: "Settled and compared", unter: "Three payments in US dollars", teile: [{ t: "tabelle", kopf: ["Amount", "Reference", "Settlement", "Extra"], z: [["40,000", "1.0820", "1.0690", "€450"], ["62,000", "1.0750", "1.0620", "€706"], ["35,000", "1.0690", "1.0570", "€372"]] }, { t: "zahl", w: "€1,528", l: "in three payments, excluding charges" }, { t: "text", s: "The mark-up was between 1.1 and 1.2% each time and was shown on none of the settlement notes." }] } },
        { titel: "The overview of bank accounts", text: "Which account holds which currency and what is paid from it.", blatt: { titel: "Three accounts, clear tasks", unter: "Proposal", teile: [{ t: "tabelle", kopf: ["Account", "Incoming", "Outgoing"], z: [["Euro", "Domestic, EU", "Wages, rent, taxes"], ["US dollar", "North America", "Parts, trade fair"], ["Swiss franc", "Sales in francs", "Local sales team"]] }, { t: "zwischen", s: "Rule for the remainder" }, { t: "text", s: "On the first working day of the month, whatever will not be needed in dollars over the next six weeks is exchanged." }] } },
        { titel: "The payment rules", text: "Who approves, what is checked and when a call-back is needed.", blatt: { titel: "Before money goes out", unter: "For every payment abroad", teile: [{ t: "haken", z: [["Two people approve", true], ["New account details confirmed by telephone", true], ["Currency of the invoice checked", true], ["Who bears the charges is settled", true], ["Reporting obligation checked", true]] }, { t: "text", s: "Account details changed by email count only after a call-back on the number already known." }, { t: "stempel", s: "In place" }] } },
        { titel: "The view after one year", text: "What was exchanged, what it cost and why a remainder is left.", blatt: { titel: "Cost of exchange", unter: "Before and after, one year", teile: [{ t: "balken", z: [["Before", 92, "€9,020"], ["After", 45, "€4,440"]] }, { t: "tabelle", z: [["Exchanged, before", "US$804,000"], ["Exchanged, after", "US$396,000"], ["Assumption: mark-up, rate", "1.2%, 1.07"]] }, { t: "text", s: "The remainder arises because wages and rent fall due in euros. It cannot be avoided, only planned." }] } },
      ],
    },
    {
      art: "weg", ton: "tiefe", form: "leiter", h2: "From account statement to fixed rule.",
      schritte: [
        { titel: "Read the statements", zeit: "First week", text: "You give us the account statements and settlement notes for one year. We pull out every payment in which the currency changed." },
        { titel: "Compare the rates", zeit: "Second week", text: "Every settled rate is set beside the reference rate of the same day. That yields the actual mark-up, in euros and in per cent." },
        { titel: "Match the payments", zeit: "Third week", text: "Which receipt can cover which outgoing payment without being exchanged? One additional account and a fixed day in the month can be enough." },
        { titel: "Change over", zeit: "Fourth to sixth week", text: "Invoice templates, account details, approvals, bookkeeping. We accompany the changeover until the first full month has run." },
        { titel: "Measure again", zeit: "After one quarter", text: "The same calculation once more, with new statements. If the result is not right, we change the rule." },
      ],
    },
    { art: "satz", ton: "nacht", text: "Nobody can predict where the dollar will stand in summer. But anyone can stop exchanging it twice.", dazu: "We reduce the number of exchanges. Exchange-rate forecasts are not part of our work." },
    {
      art: "vergleich", ton: "tiefe", h2: "Paying invoices from abroad.", betont: 3,
      kopf: ["", "Invoice in euros", "Exchange with every payment", "Account in the currency"],
      zeilen: [
        ["Who bears the exchange-rate risk", "The supplier, often with a mark-up in the amount", "You, at the rate of the day", "You, but only for the remainder"],
        ["Visible costs", "None", "Charge per payment", "Account maintenance"],
        ["Costs not shown", "Included in the invoice amount", "Mark-up on every amount", "Mark-up on the remainder only"],
        ["Effort", "Low", "Medium", "One changeover, then low"],
        ["Makes sense for", "Individual invoices", "A few payments a year", "Income and spending in the same currency"],
      ],
    },
    {
      art: "rollen", ton: "papier", auge: "With your accounts team", h2: "What you do, what we do.", partner: "Your accounts team",
      aufgaben: [["Provide statements and settlement notes for one year", "sie"], ["Pull out payments involving a currency exchange", "fiaon"], ["Check rates against the reference rate", "fiaon"], ["Draft the overview of bank accounts and the exchange rule", "fiaon"], ["Choose the institution and open the account", "sie"], ["Change invoice templates and account details", "partner"], ["Introduce approvals and the call-back", "fiaon"], ["Record foreign currency on a running basis", "partner"], ["Submit reports to the Bundesbank", "partner"], ["Measure again after one quarter", "fiaon"]],
    },
    { art: "bildband", bild: "hafen", film: "hafen", alt: "Container port from the air, a ship lying at the quay.", satz: "The goods cross the Atlantic once. The money changes currency twice.", zeile: "Dollars into euros, euros back into dollars: every exchange costs, even if nobody records it." },
    {
      art: "umfang", h2: "Accounts and countries set the scope.",
      text: "Three details are enough for a proposal: annual turnover in foreign currency, countries and number of accounts. If the initial call already shows that a changeover does not pay, we say so.",
      enthalten: ["Analysis of the statements for one year", "Rate comparison for every payment involving an exchange", "Overview of bank accounts and exchange rule", "Payment rules with call-back and approval", "Support during the changeover", "Follow-up measurement after one quarter"],
      nicht: ["Executing payments or holding money", "Forecasts of exchange rates", "Day-to-day bookkeeping and reports", "Charges of your institution"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "Where our work ends.",
      punkte: [
        { titel: "We move no money", text: "Payments are executed by authorised institutions, on your instruction. We have no access to your accounts and do not ask for any." },
        { titel: "We do not bet on rates", text: "Transactions to hedge currencies are something you discuss with your institution. We supply the figures for that: how much, when, in which currency." },
        { titel: "We examine what exists, too", text: "Sometimes your present route is the right one. Then the result says so, with the calculation beside it." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Questions about currency and payments.",
      fragen: [
        { f: "How do I spot the mark-up on my settlement note?", a: "Look for the conversion rate and compare it with the reference rate of the European Central Bank for the same day. The gap, divided by the reference rate, is the mark-up. It rarely appears as a line of its own." },
        { f: "Is this worthwhile for small amounts too?", a: "Below about 50,000 in foreign currency a year, the effort is usually greater than the benefit. Work it out in the calculator above; the figure answers the question better than we can." },
        { f: "Do we need a company abroad for this?", a: "As a rule, no. An account in a foreign currency can be held in your own country as well. Which institution is suitable depends on your business." },
        { f: "What changes for the bookkeeping?", a: "One further account, kept in foreign currency and valued at the reporting date. We agree the changeover in advance with your accounts team and your tax adviser." },
        { f: "How do you protect us against forged invoices?", a: "With a rule nobody may skip: changed account details are confirmed by calling back on a number already known, and two people approve. That takes three minutes." },
      ],
    },
  ],
  verwandt: ["kosten-check", "us-pflichten", "finanzleitung-auf-zeit"],
  schluss: { h2: "Bring one settlement note with you.", text: "A single one is enough. In the initial call we work out together what the exchange cost.", bild: "muenzen" },
};
export default s;
