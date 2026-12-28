import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "us-marke",
  seo: {
    titel: "Register a US trade mark: classes and fees — FIAON Global",
    beschreibung: "Register a US trade mark: name and logo filed with the USPTO, classes determined, official fee calculated, through a US-licensed partner attorney.",
  },
  held: {
    form: "mitte", bild: "praegung", film: "praegung", alt: "A steel embossing stamp presses a round mark into dark paper.", lage: "50% 45%", lageHandy: "16% 45%",
    h1: "Your name,", h1b: "protected in America too.",
    lead: "Together with you, we determine the mark and the classes and compile the documents. A US-licensed partner attorney files the application with the US trade mark office (USPTO).",
    werkzeug: { titel: "Determine the classes", zeile: "With the official fee per class" },
  },
  abschnitte: [
    {
      art: "text", ton: "tiefe", h2: "Company registered, trade mark not yet.",
      absaetze: [
        "On formation, Delaware only checks whether another company in the same state has exactly the same name. Nobody there checks whether someone in Texas has long been selling under that name.",
        "The right to the name follows other rules. In the US it arises through use alone, limited to a locality. It takes effect nationwide only with registration at the trade mark office, the USPTO.",
        "That is why the trade mark comes first, before you print packaging and ship goods.",
      ],
      seite: { titel: "What can be protected", punkte: ["The name, regardless of typeface and colour", "The logo in its drawn form", "A slogan, if it points to your business", "In each case only for the goods and services named"] },
    },
    {
      art: "lagen", ton: "nacht", form: "streifen", auge: "Why register early", h2: "When the trade mark is missing.",
      punkte: [
        { titel: "The retailer asks", text: "Before the goods reach the shelf, the purchasing department wants to know who owns the name. A USPTO registration number settles the question.", bild: "regal" },
        { titel: "The marketplace blocks you", text: "Someone else reports your name as theirs. Without registration you argue your case from the weaker position.", bild: "pakete" },
        { titel: "The investor checks", text: "In due diligence the trade mark is on the list of assets. If it still belongs to the founder personally, that is an open point.", bild: "saal" },
        { titel: "The packaging has been printed", text: "Then a company in Ohio writes that the name belongs to it. Labels, photographs and domain have to be redone, at your expense.", bild: "druck" },
      ],
    },
    {
      art: "werkzeug", ton: "tiefe", h2: "Your classes, your official fee.", lead: "The USPTO sorts goods and services into 45 classes and charges its fee per class. Choose an example or tap the classes yourself.",
      hinweis: "USPTO fees for electronic applications, as at 23 December 2026. The attorney’s fee and FIAON’s fee are added. The attorney determines the final classes.",
      klartext: "The class calculator shows the 45 classes of the international classification. The USPTO charges US$350 per class. Added to this are US$200 per class if goods or services are described in your own words instead of being chosen from the official manual, and US$150 for the proof of use if the mark is only planned at the time of application. For maintenance, US$325 per class falls due between the fifth and sixth year, and US$650 per class between the ninth and tenth year.",
    },
    {
      art: "exponat", ton: "papier", form: "tisch", h2: "The application on five sheets.",
      lead: "Before the attorney files, everything the office asks for is in place. You see every sheet and approve it.",
      vermerk: "Sample sheets with an invented trade mark. Fees according to the USPTO, as at December 2026.",
      punkte: [
        { titel: "First search", text: "Similar marks by sound, appearance and meaning. Not a legal assessment, but a clear picture of the situation.", blatt: { titel: "Search of the register", unter: "Word mark “Halmgold”, classes 30, 32 and 35", teile: [{ t: "tabelle", kopf: ["Found", "Class", "Closeness"], z: [["Halm & Gold", "33", "Sound"], ["Goldhalm Foods", "30", "Meaning"], ["Halcyon Gold", "32", "Slight"]] }, { t: "ampel", z: [["Identical marks", "gruen"], ["Similar, same class", "gelb"], ["Use without registration", "gelb"]] }, { t: "text", s: "The attorney assesses “Goldhalm Foods”. Whether the application is filed in this form depends on that." }] } },
        { titel: "Classes and description", text: "Goods and services in the office’s own words. That avoids queries and surcharges.", blatt: { titel: "Goods and services", unter: "Entries from the official manual (ID Manual)", teile: [{ t: "tabelle", kopf: ["Class", "Description"], z: [["30", "Granola"], ["32", "Fruit juices"], ["35", "On-line retail store services featuring granola"]] }, { t: "tabelle", z: [["Three classes at US$350", "US$1,050"], ["Description in own words", "None"]] }] } },
        { titel: "Basis of the application", text: "Do you already use the mark in the US, or do you plan to? What has to be shown later depends on that.", blatt: { titel: "Filing basis", unter: "Section 1(b), intent to use", teile: [{ t: "haken", z: [["Bona fide intention to use", true], ["Business plan for the US enclosed", true], ["Use before the application", false]] }, { t: "zwischen", s: "Consequence" }, { t: "text", s: "After allowance, use must be shown within six months. The period can be extended for a fee." }] } },
        { titel: "Proof of use", text: "A photograph of the goods, a page of the shop: this is how the office sees that the mark is in commerce.", blatt: { titel: "Specimen", unter: "Evidence per class", teile: [{ t: "tabelle", kopf: ["Class", "Evidence", "Date"], z: [["30", "Packaging on the shelf", "2 May 2027"], ["32", "Bottle label", "2 May 2027"], ["35", "Shop with basket", "9 May 2027"]] }, { t: "text", s: "The office does not accept drafts or mock-ups. What is shown is the goods as they are sold." }] } },
        { titel: "The trade mark’s calendar", text: "A trade mark lasts as long as it is used and renewed. The dates lie years apart.", blatt: { titel: "Maintaining the registration", unter: "Example: registered in November 2027", teile: [{ t: "tabelle", kopf: ["Period", "Declaration", "Per class"], z: [["2032 to 2033", "Use", "US$325"], ["2036 to 2037", "Use and renewal", "US$650"], ["Every ten years", "Use and renewal", "US$650"]] }, { t: "stempel", s: "Noted" }] } },
      ],
    },
    { art: "bildband", bild: "hafen", film: "hafen", alt: "Container port from the air, a ship lying at the pier.", satz: "Customs looks out for your trade mark too.", zeile: "A registered trade mark can be recorded with the US customs authority, CBP. The authority can then stop counterfeits at the border." },
    {
      art: "vergleich", ton: "papier", h2: "Company name, domain, trade mark.", lead: "Three entries that are easily confused. Each protects something different.", betont: 3,
      kopf: ["", "Company name", "Domain", "Registered trade mark"],
      zeilen: [
        ["Entered with", "State", "Registrar", "USPTO"],
        ["Applies", "In the state concerned", "To exactly this address", "In all states"],
        ["Prevents", "An identical company name in the register", "The same address", "Confusingly similar marks for similar goods and services"],
        ["Lasts", "As long as the company is maintained", "As long as it is renewed", "As long as the mark is used and renewed"],
        ["Carries weight with", "Authorities and contracting parties", "Visitors", "Retailers, marketplaces, customs and courts"],
      ],
    },
    {
      art: "weg", ton: "nacht", form: "leiter", h2: "From mark to registration.",
      schritte: [
        { titel: "Define the mark", zeit: "With you", text: "Word, logo or both. The word alone protects more broadly; the logo helps when the name merely describes the goods." },
        { titel: "Search and classes", zeit: "Before the application", text: "We look through the register and compile goods and services. The partner attorney assesses the findings and tells you the risk." },
        { titel: "Application", zeit: "Priority date", text: "The attorney files electronically. From that day you take precedence over later applicants, provided the mark is registered." },
        { titel: "Examination by the office", zeit: "On average after four months", text: "An examiner reads the application. If there are objections, three months remain for the response. The attorney words it, you approve it." },
        { titel: "Publication", zeit: "Then thirty days", text: "The mark appears in the Official Gazette. During this time others can oppose." },
        { titel: "Registration", zeit: "On average after ten months", text: "For marks already in use, the certificate follows. Where use is planned, proof that the goods are being sold comes first." },
      ],
    },
    {
      art: "fakten", ton: "tiefe", h2: "What the office requires.",
      punkte: [
        { wert: "US$350", label: "base fee per class, due with the application", quelle: "USPTO, Trademark fee information, December 2026", url: "https://www.uspto.gov/trademarks/trademark-fee-information" },
        { wert: "Attorney", label: "licensed in the US: mandatory for a direct application if your seat or residence is outside the US", quelle: "USPTO, rule for foreign applicants", url: "https://www.uspto.gov/trademarks/laws/trademark-rule-requires-foreign-applicants-and-registrants-have-us" },
        { wert: "Ten", label: "months is the average from application to the conclusion of the proceedings", quelle: "USPTO, Trademarks Dashboard, November 2026", url: "https://www.uspto.gov/trademarks/application-timeline" },
        { wert: "US$190", label: "per class is the cost of recording the registered trade mark with customs", quelle: "U.S. Customs and Border Protection, e-Recordation", url: "https://www.cbp.gov/trade/priority-issues/ipr/protection" },
      ],
    },
    {
      art: "rollen", ton: "nacht", h2: "Before the office, the attorney speaks.", partner: "US-licensed partner attorney",
      aufgaben: [["Describe name, logo and what you sell", "sie"], ["Look through the register for similar marks", "fiaon"], ["Assess the findings in law", "partner"], ["Assign goods and services to the classes", "fiaon"], ["Confirm classes and filing basis", "partner"], ["Approve the application and pay the fee", "sie"], ["File with the USPTO and represent", "partner"], ["Respond to the examiner’s objections", "partner"], ["Collect evidence of use", "fiaon"], ["Keep the dates for maintenance and renewal", "fiaon"]],
    },
    {
      art: "umfang", h2: "What the application covers.",
      text: "Before the application you receive a statement of all three items: our fee, the attorney’s and the USPTO fee.",
      enthalten: ["Search of the register for similar marks", "Assignment of goods and services to classes", "Documents for the partner attorney", "Support during examination", "Dates for use and renewal in the calendar"],
      nicht: ["Official USPTO fees", "The partner attorney’s fee", "Disputes with holders of earlier rights", "Design of the logo"],
    },
    {
      art: "fragen", ton: "nacht", h2: "Questions about the US trade mark.",
      fragen: [
        { f: "Is my German or European trade mark enough?", a: "Not in the US. It can, however, be the basis of the application, and anyone who files in the US within six months of the first application generally keeps its date. The attorney examines which route fits." },
        { f: "Who should own the trade mark, me or the LLC?", a: "Usually the company that uses it. If you hold several companies, a holding company can hold the mark and grant licences. You settle this before the application, because a wrong applicant can hardly be corrected later." },
        { f: "Do I need all the classes right at the start?", a: "No. You apply for what you sell or seriously plan to sell. If goods are added, a further application follows. A pending one cannot be extended afterwards." },
        { f: "When may I use the ® symbol?", a: "Only after registration, and only for the registered goods and services. Until then you may use the ™ symbol." },
        { f: "I have received post with an invoice. Is it from the office?", a: "Applications are public, and private firms then send letters that look official. The USPTO itself warns against them. Show us the post before you transfer anything." },
      ],
    },
  ],
  verwandt: ["website-us-nummer", "us-firmengruendung", "investorenunterlagen"],
  schluss: { h2: "Tell us the name.", text: "Bring your logo and tell us what you sell. In the call we sort out the classes and discuss what the attorney should examine.", bild: "praegung" },
  quellen: [
    { titel: "USPTO, Trademark fee information", url: "https://www.uspto.gov/trademarks/trademark-fee-information" },
    { titel: "USPTO, Application filing basis and priority", url: "https://www.uspto.gov/trademarks/apply/basis" },
    { titel: "USPTO, Trademark process", url: "https://www.uspto.gov/trademarks/basics/trademark-process" },
    { titel: "USPTO, Goods and services", url: "https://www.uspto.gov/trademarks/basics/goods-and-services" },
    { titel: "USPTO, Keeping your registration alive", url: "https://www.uspto.gov/trademarks/maintain/keeping-your-registration-alive" },
    { titel: "USPTO, Search for similar trademarks", url: "https://www.uspto.gov/trademarks/search/comprehensive-clearance-search-similar-trademarks" },
    { titel: "USPTO, Warning about misleading notices", url: "https://www.uspto.gov/trademarks/protect/recognizing-common-scams" },
  ],
};
export default s;
