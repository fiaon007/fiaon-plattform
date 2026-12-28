import type { FeldSeite } from "../../typen";

const KFW = "https://www.kfw.de/%C3%9Cber-die-KfW/Newsroom/Aktuelles/Pressemitteilungen-Details_876352.html";
const s: FeldSeite = {
  slug: "nachfolge",
  seo: {
    titel: "Business succession and company sale — FIAON Global",
    beschreibung: "Business succession planning: we work out the value, prepare the documents, seek buyers or successors, support the talks and see the handover through.",
  },
  held: {
    form: "weit", bild: "werkstatt", film: "werkstatt", alt: "An old workshop in evening light, with tools lying on the workbench.", lage: "60% 70%", lageHandy: "78% 70%",
    h1: "A life’s work,", h1b: "handed over well.",
    lead: "You built the company. We prepare the ground for it to carry on without you: with a value backed by evidence, suitable successors and a handover at your pace.",
    werkzeug: { titel: "See the value range", zeile: "Five points that move it" },
  },
  abschnitte: [
    { art: "satz", ton: "nacht", text: "At some point the question arises of who unlocks the door in the morning when you no longer do. That question deserves more than a sales brochure: time, figures and someone who listens.", dazu: "Five years before the handover is a good time to begin. But even those who want to hand over this year have more options than it first appears." },
    {
      art: "fakten", ton: "papier", h2: "You are not alone in asking.",
      punkte: [
        { wert: "545,000", label: "small and medium-sized companies in Germany want to settle their succession by the end of 2029.", quelle: "KfW Research, 9 January 2026", url: KFW },
        { wert: "569,000", label: "do not plan for the business to continue in the same period. For the first time, that is more than those looking for a successor.", quelle: "KfW Research, 9 January 2026", url: KFW },
        { wert: "€375,000", label: "is what owners expect at the median: half count on a higher sale figure, half on a lower one.", quelle: "KfW Research, 9 January 2026", url: KFW },
      ],
    },
    {
      art: "lagen", ton: "tiefe", auge: "On an owner’s mind", form: "paar", h2: "What we talk about first.", lead: "Before the figures come questions that appear on no balance sheet.",
      punkte: [
        { titel: "What becomes of my people?", text: "When a business is transferred, the employment relationships pass to the new owner with all their rights. Beyond that, much can be agreed if it is raised early." },
        { titel: "Does my name stay on the door?", text: "That is yours to decide. For some owners it is a condition; for others it is a relief when the name comes down." },
        { titel: "Will it be enough for the years afterwards?", text: "We work backwards: what you need each month and what the business would have to bring in to cover it. Your tax adviser will tell you how much goes in tax." },
        { titel: "And if nobody is found?", text: "An orderly closure is a dignified ending too. We tell you early if that route is the better one." },
      ],
    },
    {
      art: "werkzeug", ton: "nacht", h2: "What your business might be worth.",
      lead: "Buyers pay for what goes on being earned after you have left. So we first replace your own salary with a market-rate one and then see what carries the business.",
      hinweis: "Assumption for orientation: two to three times the adjusted earnings, plus 0.4 for each point met. The actual sum paid emerges in negotiation and depends on sector, region and timing. Nothing you enter is sent.",
      klartext: "The calculator adds the owner’s salary to the profit, deducts a market-rate salary, multiplies the result by an assumed range of multiples and deducts bank debt. Five points shift the range: management without the owner, a broad customer base, recurring work, tidy accounts and a team that stays.",
    },
    {
      art: "exponat", ton: "tiefe", auge: "The sales file", form: "stapel", bild: "mappe", h2: "What speaks for your business.",
      lead: "Anyone who wants to take over asks the same questions every time. Well prepared, you answer them once, in writing and without haste.",
      vermerk: "Sample sheets with an invented business.",
      punkte: [
        { titel: "The adjusted earnings", text: "What the business earns once private items and one-offs are taken out and your salary is replaced by a market-rate one. Everything else rests on this figure.", blatt: { titel: "Adjusted earnings", unter: "Sample joinery, average of three years", teile: [{ t: "tabelle", z: [["Profit before tax", "€142,000"], ["+ Owner’s salary", "€48,000"], ["+ Vehicle used privately", "€11,000"], ["+ One-off roof repair", "€19,000"], ["− Market-rate salary for a managing director", "€90,000"]] }, { t: "zahl", w: "€130,000", l: "is what the business earns under new management" }] } },
        { titel: "The value range", text: "Not a single figure but a range with reasons: what pulls it up and what pulls it down.", blatt: { titel: "Value range with reasons", unter: "Assumption: three to four and a half times earnings", teile: [{ t: "tabelle", kopf: ["", "Lower", "Upper"], z: [["Earnings times multiple", "€390,000", "€585,000"], ["Less bank loan", "€60,000", "€60,000"], ["Value range", "€330,000", "€525,000"]] }, { t: "zwischen", s: "What moves the range" }, { t: "balken", z: [["Books full of work", 84, "raises"], ["A team that works well together", 76, "raises"], ["Everything goes through the owner", 41, "lowers"], ["Lease only until 2028", 33, "lowers"]] }] } },
        { titel: "The short profile without a name", text: "One page with which we approach interested parties. Only after signing a confidentiality agreement do they learn who it concerns.", blatt: { titel: "Joinery with a tradition", unter: "Southern Germany, reference 14", teile: [{ t: "text", s: "Interior fit-out for medical practices and hotels, since 1987. Fourteen employees, three of them master craftsmen. Rented workshop building." }, { t: "tabelle", z: [["Turnover", "€1.9 million"], ["Orders in hand", "Seven months"], ["Reason for handing over", "Age"], ["Handover period", "Twelve months offered"]] }, { t: "stempel", s: "Confidential" }] } },
        { titel: "The list of interested parties", text: "Who has enquired, how serious it is and what is missing. You see every name before that person learns yours.", blatt: { titel: "Interested parties, state of the talks", unter: "Names for the owner only", teile: [{ t: "ampel", z: [["Master craftsman from within the business", "gruen"], ["Business from the neighbouring district", "gruen"], ["Engineer, first takeover", "gelb"], ["Financial buyer", "gelb"], ["Enquiry without proof of funds", "rot"]] }, { t: "text", s: "Two parties on the shortlist. With both you talk about people first and figures afterwards." }] } },
        { titel: "The handover plan", text: "What happens on the first day, what in the first year, and when you hand over the key for good.", blatt: { titel: "Twelve months of handover", unter: "Agreed in the purchase agreement", teile: [{ t: "plan", spalten: ["Q1", "Q2", "Q3", "Q4"], z: [["Introduce customers", 1, 2], ["Explain the costing", 1, 1], ["Suppliers", 2, 1], ["On call only", 3, 2]] }, { t: "haken", z: [["Team informed in person", true], ["Signing authority at the bank changed", true], ["Last key handed over", false]] }] } },
      ],
    },
    {
      art: "vergleich", ton: "papier", h2: "Family, employees or an outside buyer?", lead: "Almost everything that follows depends on who takes over. We think each route through to the end with you before you choose one.",
      kopf: ["", "Family", "Employees", "Outside buyer"],
      zeilen: [
        ["Knows the business", "Since childhood", "From daily work", "From the documents"],
        ["Where the money comes from", "Gift, instalments or an annuity", "Own funds, bank, instalments to you", "Own funds and bank"],
        ["What it needs most", "An open conversation with all the children", "Time to learn to lead", "Confidentiality to the very end"],
        ["What tends to be overlooked", "Taxes and compulsory shares of the estate", "Who fills the gap in the team", "How long you will still be needed"],
        ["Your role afterwards", "Point of contact for a time", "Mentor with a fixed end date", "Agreed handover period"],
      ],
      fuss: "On inheritance law and taxes you speak to your lawyer and your tax adviser. We prepare the figures for those conversations.",
    },
    {
      art: "weg", ton: "nacht", form: "klebend", h2: "From the first cup of coffee to the key.", lead: "How long it takes depends on you, the business and the interested parties. Think in quarters rather than weeks.",
      schritte: [
        { titel: "Sort out", zeit: "Preparation", text: "We read three sets of annual accounts, the contracts and the personnel records. Whatever a buyer would object to, you put right beforehand, not during the negotiation.", bild: "archiv" },
        { titel: "Search", zeit: "The approach", text: "First within the business and among people you know, then among suitable businesses and through business transfer platforms. Always anonymous until you agree.", bild: "frankfurt" },
        { titel: "Meet and negotiate", zeit: "The talks", text: "We prepare every meeting, check that the funding is evidenced and record what was discussed. Your lawyer drafts the purchase agreement.", bild: "zuzweit" },
        { titel: "Hand over", zeit: "The first year", text: "Customers, suppliers and employees learn of it in the right sequence. We see the agreed plan through, so that your successor can then manage alone.", bild: "schluessel" },
      ],
    },
    {
      art: "rollen", ton: "tiefe", h2: "You run the business. We run the project.", partner: "Lawyer and tax adviser",
      aufgaben: [["Say what matters to you in the handover", "sie"], ["Provide three sets of annual accounts, contracts and the lease", "sie"], ["Adjust the earnings and give reasons for the value range", "fiaon"], ["Write the short profile and the full file", "fiaon"], ["Approach interested parties and ask for proof of funds", "fiaon"], ["Collect and file confidentiality agreements", "fiaon"], ["Calculate the tax consequences", "partner", "Tax adviser"], ["Draft and negotiate the purchase agreement", "partner", "Lawyer"], ["Draw up the handover plan and see it through", "fiaon"], ["Choose the successor", "sie"]],
    },
    {
      art: "umfang", h2: "You decide afresh after each part.",
      text: "After the preparation you hold a complete file in your hands. It is yours, even if you then carry on alone or wait a while longer.",
      stufen: [{ name: "Preparation", text: "Adjusted earnings, value range, short profile, full file." }, { name: "Search and talks", text: "For as long as the search and the negotiations last. Can be ended at any month end." }, { name: "Completion", text: "Negotiation, coordination with lawyer and tax adviser, handover plan." }],
      enthalten: ["Value range with reasons", "Anonymous short profile and sales file", "Approaching and vetting interested parties", "Support at every meeting", "Handover plan for the first year, with our support throughout"],
      nicht: ["Purchase agreement and company law: that is for your lawyer", "Calculating the taxes: that is for your tax adviser", "Sale of land and buildings: that is for a notary and an estate agent", "A formal valuation report"],
    },
    { art: "bildband", bild: "pass", film: "pass", alt: "A road winds over a mountain pass into the next valley.", satz: "A good farewell is one after which everyone comes to work on Monday." },
    {
      art: "grenzen", ton: "tiefe", h2: "What you should know beforehand.",
      punkte: [
        { titel: "Not every business finds someone", text: "Some businesses find a successor within months, some never do. After the preparation we give you our assessment before any further costs arise." },
        { titel: "No sales out of a crisis", text: "If a business cannot pay its debts or is close to that point, it belongs first with an insolvency lawyer. We say so in the initial call." },
        { titel: "Germany and Switzerland", text: "These are the two countries in which we support successions. For other countries we tell you, on request, who is responsible there." },
      ],
    },
    {
      art: "fragen", ton: "nacht", h2: "Questions before the handover.",
      fragen: [
        { f: "Will anyone find out that I want to sell?", a: "Only those you approve. The short profile gives neither name nor place. Every interested party signs a confidentiality agreement, and you see their name before they see yours." },
        { f: "When do I tell my employees?", a: "Usually shortly before or shortly after signing, in person and by you. Key people can be brought in earlier. We set the timing together." },
        { f: "My tax adviser has already named a value. Do I need this again?", a: "Often that is a value for tax purposes, for a gift for instance. It follows fixed rules of calculation and need not match what a buyer pays. We take it as the starting point and explain the difference." },
        { f: "Can I be paid in instalments?", a: "Yes, that is common, above all with employees and within the family. What matters is what happens if an instalment is missed. Your lawyer sets out that protection in the contract." },
        { f: "I own the building as well. What happens to it?", a: "You can keep it and let it, or sell it separately. The argument for keeping it is the rent, as regular income. The sale of the property goes through a notary and an estate agent." },
        { f: "I am not yet sure whether I want to stop.", a: "Then the preparation is still not time lost. A business that could be handed over usually runs more calmly for you as well." },
      ],
    },
  ],
  verwandt: ["standortbestimmung", "firmenkauf", "firmenfinanzierung"],
  schluss: { h2: "Tell us about your business.", text: "The initial call is about how things should go on and what matters to you along the way. The figures come later.", bild: "werkstatt" },
};
export default s;
