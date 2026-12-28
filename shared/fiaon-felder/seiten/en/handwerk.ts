import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "handwerk",
  seo: {
    titel: "Business consultancy for skilled trades — FIAON Global",
    beschreibung: "Full books, empty account: where skilled trades businesses begin, with a calculator for interim payments, bank file, grants, succession and telephone.",
  },
  held: {
    form: "weit", bild: "dachstuhl", film: "dachstuhl", alt: "A newly built roof frame in the morning light, a spirit level resting on one of the beams.", lage: "50% 45%", lageHandy: "36% 45%",
    h1: "Full books,", h1b: "empty account?",
    lead: "Materials and wages are paid; only the customer’s money has not arrived yet. In the trades, plenty of work often means laying out plenty in advance. That is where we start.",
    werkzeug: { titel: "Run the figures for a job", zeile: "What you advance to your customers" },
  },
  abschnitte: [
    {
      art: "werkzeug", ton: "papier", h2: "This is how much you lend your customer.", lead: "One job, from the first materials to payment. Change the interim payments and see what happens to your account.",
      hinweis: "Model calculation excluding VAT: costs of 86% of the contract value, sixty per cent of the materials paid at the start and forty per cent at the halfway point, wages spread evenly. Your figures will differ.",
      klartext: "Contract value, share of materials, construction time and payment period produce a curve: how far the account goes into the red for this job and when it is back in the black. Three ways of invoicing can be compared: a final invoice only, two interim payments and a final invoice, or an invoice every two weeks.",
    },
    {
      art: "fakten", ton: "nacht", auge: "Three statutory rules", h2: "What you are entitled to in Germany.",
      punkte: [
        { wert: "§ 632a", label: "For work performed in accordance with the contract you may demand interim payments, supported by a verifiable statement. For materials delivered, only if the customer receives ownership or security.", quelle: "German Civil Code (BGB)", url: "https://www.gesetze-im-internet.de/bgb/__632a.html" },
        { wert: "§ 286", label: "A customer is in default no later than thirty days after the due date and receipt of the invoice. For consumers, only if the invoice expressly says so.", quelle: "German Civil Code (BGB), default", url: "https://www.gesetze-im-internet.de/bgb/__286.html" },
        { wert: "€40", label: "Flat sum you may claim in addition from a business customer in default. On an interim payment too.", quelle: "§ 288 BGB", url: "https://www.gesetze-im-internet.de/bgb/__288.html" },
      ],
    },
    {
      art: "beispiel", ton: "papier", h2: "The same roof, invoiced differently.", lead: "A carpentry firm with eleven people, a job worth €96,000, six weeks on site.",
      zahlen: [{ wert: "€82,560", label: "advanced when there is only one invoice, at the end" }, { wert: "€67,840", label: "with two interim payments, each paid after fourteen days" }, { wert: "€0", label: "difference when the customer takes thirty days to pay" }],
      text: ["The last point comes as a surprise: at thirty days, the first interim payment arrives when the roof is already covered. On a six-week job, interim payments only take effect together with a short payment period. Try it in the calculator above."],
      vermerk: "Worked example with an invented business: 86% costs on a contract value of €96,000, materials forty per cent of the contract value, excluding VAT.",
    },
    {
      art: "lagen", ton: "tiefe", form: "zeilen", h2: "Where you could begin.", lead: "Five situations. For each of them we have a service of its own, which you will find in the menu.",
      punkte: [
        { titel: "The premises are too small.", text: "A bank file your bank can work with and, before that, the question of which grant you have to apply for before you award any contract.", bild: "enge" },
        { titel: "You are the master craftsman and want to step down.", text: "Your children, your own craftsmen or an outside buyer: succession takes years, not weeks. The earlier you start, the more options you have.", bild: "schluessel" },
        { titel: "The neighbouring business is for sale.", text: "With its people, its customer base and its machinery. We work out whether it will earn back what you pay for it.", bild: "steg" },
        { titel: "The telephone rings while you are on the roof.", text: "An AI answers, asks for the address and the request and puts the appointment in the diary. In the evening you call back the right people.", bild: "dach" },
        { titel: "Too little is left over.", text: "Insurance, leasing, materials, waste disposal: contracts nobody has looked at for a long time.", bild: "belege" },
      ],
    },
    { art: "bildband", bild: "werkstatt", film: "werkstatt", alt: "An old workshop in the morning, a bunch of keys lying in the light on the workbench.", satz: "You can tell a good business by the fact that someone wants to take it over.", zeile: "For that, the figures have to be right long before the keys change hands." },
    {
      art: "weg", ton: "papier", form: "linie", h2: "No paperwork on site.",
      schritte: [
        { titel: "Call", zeit: "Before or after work", text: "Thirty minutes, early in the morning or late in the afternoon if you like. You talk, we take notes." },
        { titel: "Documents", zeit: "Once", text: "Even if it is a shoebox: you give us your management reports, contracts and open items. We do the sorting." },
        { titel: "Our questions", zeit: "One appointment", text: "A conversation with you and the person in the office who writes the invoices." },
        { titel: "Three steps", zeit: "In writing", text: "One page: what comes first, what it achieves, who does it. Nothing more." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Questions about working with us.",
      fragen: [
        { f: "My tax adviser already does my figures.", a: "Your tax adviser prepares the annual accounts and the tax returns. We look ahead: which job ties up how much money, what does the bank need, who takes over the business? We start from your tax adviser’s reports." },
        { f: "Is it worth it for a business with six people?", a: "Sometimes yes, sometimes one conversation is enough. If interim payments and an orderly reminder routine are your subject, we tell you in the initial call how to set that up yourself." },
        { f: "Will we lose customers if we ask for interim payments?", a: "Interim payments are customary in construction, and the law provides for them. What matters is that they are in your quotation from the outset and do not come up for the first time in the third week." },
        { f: "Do you also help in a dispute over an invoice?", a: "No, that belongs with a lawyer. We put your documents in order so that your lawyer does not have to search for them first." },
      ],
    },
  ],
  verwandt: ["firmenfinanzierung", "nachfolge", "ki-im-unternehmen"],
  schluss: { h2: "Would an appointment after work suit you?", text: "Tell us about the job that is tying up the most money right now. Afterwards you know where to begin.", bild: "dachstuhl" },
  quellen: [
    { titel: "§ 632a BGB, interim payments", url: "https://www.gesetze-im-internet.de/bgb/__632a.html" },
    { titel: "§ 286 BGB, default of the debtor", url: "https://www.gesetze-im-internet.de/bgb/__286.html" },
    { titel: "§ 288 BGB, default interest and other damage caused by default", url: "https://www.gesetze-im-internet.de/bgb/__288.html" },
  ],
};
export default s;
