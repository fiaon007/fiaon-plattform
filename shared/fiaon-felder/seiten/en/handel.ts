import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "handel",
  seo: {
    titel: "Retail and e-commerce: selling to the US — FIAON Global",
    beschreibung: "Selling to the US: what is left after customs duty, shipping, fees, returns and currency. With a calculator and the steps to your own US company.",
  },
  held: {
    form: "mitte", bild: "lager", film: "lager", alt: "An endless aisle in a high-bay warehouse, a single box standing in the light at its centre.", lage: "50% 60%",
    h1: "What is left", h1b: "of the box?",
    lead: "A sale to America looks good on the screen; then come customs duty, shipping, fees and returns. Do the sums before you label your goods.",
    werkzeug: { titel: "Cut the box open", zeile: "Layer by layer in US dollars" },
  },
  abschnitte: [
    {
      art: "werkzeug", ton: "nacht", h2: "A box in cross-section.", lead: "Enter a product and the box fills with everything that comes off. What remains at the top belongs to you.",
      hinweis: "A simplified calculation without state sales tax and without advertising. For single shipments, duty is calculated here on the sale value; for pallets, on the value at which the goods pass to your US company. The customs value of your goods is determined by a customs broker.",
      klartext: "Sale value, cost of goods, shipping, duty rate, fees and returns determine what is left per box. Two routes can be compared: shipping every sale individually from Europe, or delivering goods on pallets to your own company in the US and dispatching from there.",
    },
    {
      art: "fakten", ton: "papier", h2: "Small shipments now pay duty too.",
      punkte: [
        { wert: "US$800", label: "Below this value of goods, shipments long entered the country without duty. That exemption has been suspended, since June 2026 with no end date.", quelle: "Federal Register, 24 June 2026", url: "https://www.federalregister.gov/documents/2026/06/24/2026-12670/indefinite-suspension-of-the-de-minimis-exemption-for-merchandise-arriving-through-all-modes-other" },
        { wert: "HTS", label: "This is the name of the US tariff schedule. It holds the base rate for your goods. Additional duties can come on top, and they change.", quelle: "U.S. International Trade Commission", url: "https://hts.usitc.gov/" },
      ],
    },
    { art: "satz", ton: "nacht", text: "Ship one by one from Europe and you pay duty on the sale. Deliver pallets and you pay duty on the goods.", dazu: "The difference sits in every single box. For clothing, cosmetics or accessories it often settles whether selling to the US is worthwhile." },
    {
      art: "lagen", ton: "tiefe", auge: "Four phases", form: "streifen", h2: "From the first shipment to your own brand.",
      punkte: [
        { titel: "First sales", text: "You ship individually, gain experience and see which items come back. You do not need a company for this yet.", bild: "pakete" },
        { titel: "A US company of your own", text: "It becomes the importer, holds the business account in US dollars and is the contracting party for marketplace and warehouse.", bild: "schalter" },
        { titel: "Goods in the country", text: "A service provider stores and ships. Your customers have the goods after a few days and send returns to an American address.", bild: "rampe" },
        { titel: "Brand and shelf", text: "The name is protected in the US, the local retailer asks about quantities. Now the subject is capital for the next season.", bild: "regal" },
      ],
    },
    {
      art: "vergleich", ton: "papier", h2: "Two routes across the Atlantic.", betont: 2, lead: "Neither is always better. It depends on volume, margin and returns.",
      kopf: ["", "Individually from Europe", "Pallet to the US company"],
      zeilen: [
        ["Customs value", "What the customer pays", "What the US company pays your European company"],
        ["Delivery time", "One to two weeks", "A few days"],
        ["Returns", "Back across the Atlantic", "To the warehouse in the US"],
        ["Money tied up", "Little", "Goods for two to three months"],
        ["State sales tax", "Can arise above certain sales thresholds", "As a rule from the first warehouse location"],
        ["Suits you when", "You are testing the market", "You sell there every week"],
      ],
      fuss: "Your US company has to pay for the goods what an unrelated buyer would pay. Your tax adviser and a US accountant (CPA) review this.",
    },
    { art: "bildband", bild: "hafen", film: "hafen", alt: "A container port in the morning mist, a ship coming in.", satz: "Three weeks at sea, three months in the warehouse.", zeile: "Trade is money tied up. That is why we plan goods and financing together." },
    {
      art: "beispiel", ton: "nacht", h2: "What the shipping route changes.", lead: "A leather bag at US$180, cost of goods €48, a duty rate of fifteen per cent, twelve per cent returns.",
      zahlen: [{ wert: "US$35", label: "left per sale when shipping individually from Europe" }, { wert: "US$67", label: "left when delivering on pallets" }, { wert: "US$38,000", label: "the difference per year at a hundred bags a month, rounded" }],
      text: ["The costs of the company, the bookkeeping and the insurance still come off that difference. At ten bags a month it is not worth it. At a hundred it is worth a conversation."],
      vermerk: "Worked example with an invented item, calculated with the assumptions of the calculator above.",
    },
    {
      art: "rollen", ton: "tiefe", h2: "Selling stays your business.", partner: "Customs broker, US accountant (CPA)",
      aufgaben: [["Choose the items to start with", "sie"], ["Draw up the calculation for each item", "fiaon"], ["Determine tariff number and customs value", "partner", "Customs broker"], ["File and set up the US company", "fiaon"], ["Clarify state sales tax", "partner", "US accountant (CPA)"], ["Compare warehouses and return addresses", "fiaon"], ["Maintain marketplace and shop", "sie"], ["Prepare the financing of the goods", "fiaon"]],
    },
    {
      art: "fragen", ton: "nacht", h2: "Before the first box leaves.",
      fragen: [
        { f: "Do I need a US company for the marketplace?", a: "Often not at the start. It makes sense once goods are stored in the US, American retailers require a contracting party in the country, or you want to finance your business there." },
        { f: "Who pays the duty, my customer or me?", a: "Both are possible. If the customer has to pay extra on the doorstep, shipments are more likely to come back. So include the duty in the total your customer pays. The calculator above shows what that means for your margin." },
        { f: "What about product liability?", a: "Settle it before the first sale: does your policy cover the US? Your insurance broker checks that. A US attorney assesses the legal position." },
        { f: "Can the US company finance the goods?", a: "It can apply for business credit cards and financing once it has been set up. How this can be prepared is described on our page on US financing." },
      ],
    },
  ],
  verwandt: ["us-firmengruendung", "firmenkarten-kapital", "us-marke"],
  schluss: { h2: "Which item should cross first?", text: "Give us its sale value, cost and weight. We work through the figures together during the call.", bild: "lager" },
  quellen: [
    { titel: "Federal Register, de minimis exemption for low-value shipments, 24 June 2026", url: "https://www.federalregister.gov/documents/2026/06/24/2026-12670/indefinite-suspension-of-the-de-minimis-exemption-for-merchandise-arriving-through-all-modes-other" },
    { titel: "U.S. International Trade Commission, Harmonized Tariff Schedule (HTS)", url: "https://hts.usitc.gov/" },
  ],
};
export default s;
