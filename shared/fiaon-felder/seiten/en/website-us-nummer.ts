import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "website-us-nummer",
  seo: {
    titel: "Website, domain and US number for your LLC — FIAON Global",
    beschreibung: "English website, domain, email, a US phone number and telephone answering for your US company: designed, set up and held in its name.",
  },
  held: {
    form: "weit", bild: "schaufenster", film: "schaufenster", alt: "A lit, empty shop window in a stone façade on a rainy evening.", lage: "50% 60%",
    h1: "Reachable", h1b: "in American.",
    lead: "An English website, a US number, email under your own domain and someone who picks up. We design your company’s presence and set all of it up.",
    werkzeug: { titel: "Assemble your presence", zeile: "With a preview under your name" },
  },
  abschnitte: [
    { art: "satz", ton: "tiefe", text: "Before an American buyer replies, they look you up: website, number, address. If they find a German dialling code and an empty legal notice, the email goes unanswered.", dazu: "A presence does not replace a business. It makes sure yours is taken seriously." },
    {
      art: "lagen", ton: "nacht", form: "zeilen", auge: "Your first visitors", h2: "Who looks you up before saying yes.",
      punkte: [
        { titel: "The institution.", text: "When an account is being opened, the institution looks at the website. What you sell, the address and the company name should match what the application says.", bild: "lift" },
        { titel: "The buyer.", text: "They have one minute and are comparing three suppliers. Delivery time, measurements in inches and a contact in their time zone count for more than the company history.", bild: "hafen" },
        { titel: "The payment provider.", text: "Accepting cards requires details on the site: returns, shipping, contact and the name of the company.", bild: "muenzen" },
        { titel: "The applicant.", text: "Anyone looking for a job in Tampa reads the site first. A translated version of the German one is seldom enough for them.", bild: "florida" },
      ],
    },
    {
      art: "fakten", ton: "papier", auge: "Rules with sources", h2: "What is expected in the United States.",
      punkte: [
        { wert: "ADA", label: "The Department of Justice expects businesses open to the public to make their websites accessible", quelle: "U.S. Department of Justice, Web Guidance", url: "https://www.ada.gov/resources/web-guidance/" },
        { wert: "4.5:1", label: "is the minimum contrast of text against background for normal text in the WCAG standard, level AA", quelle: "W3C, WCAG 2.1, Success Criterion 1.4.3", url: "https://www.w3.org/TR/WCAG21/#contrast-minimum" },
        { wert: "Address", label: "A valid postal address must appear in every marketing email to recipients in the United States", quelle: "15 U.S.C. § 7704, CAN\u2011SPAM Act", url: "https://www.law.cornell.edu/uscode/text/15/7704" },
        { wert: "Ten", label: "business days remain to act on an opt-out from marketing emails", quelle: "Federal Trade Commission, CAN\u2011SPAM Compliance Guide", url: "https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business" },
      ],
    },
    {
      art: "werkzeug", ton: "nacht", h2: "This is how it could look.", lead: "Enter your name and choose what belongs to it. The preview changes with every entry.",
      hinweis: "The preview is a sketch. Domain and telephone number are placeholders: we check beforehand whether the domain you want is still available.",
      klartext: "The selection shows the presence of a US company as a preview: website with a title image, domain and email, US mobile number, digital or personal telephone answering and a private US address. For each component it states whether it is charged once, monthly or yearly, and what you supply for it.",
    },
    {
      art: "exponat", ton: "papier", form: "stapel", bild: "loft", h2: "From the first draft to the first call.",
      lead: "The presence takes shape on paper before anything is published. You see texts, images and announcements beforehand.",
      vermerk: "Sample sheets with an invented company. Telephone numbers from the range reserved for examples in the United States.",
      punkte: [
        { titel: "Structure of the website", text: "Which pages there are, what they say and what the visitor does next.", blatt: { titel: "Structure of the website", unter: "Nordhobel Tools Inc., tools for joiners", teile: [{ t: "tabelle", kopf: ["Page", "Purpose"], z: [["Home", "What is sold in one sentence, one image"], ["Products", "Measurements in inches, delivery time from stock"], ["Service", "Spare parts, sharpening service"], ["About", "Workshop, people, origins"], ["Contact", "Number, hours, address"]] }, { t: "text", s: "Privacy Policy, Terms and Shipping & Returns are added to these." }] } },
        { titel: "Texts in English", text: "Written afresh for the American reader. Shorter, more concrete and with the answer at the start.", blatt: { titel: "Rethought from the German", unter: "Home page, first paragraph", teile: [{ t: "zwischen", s: "Before, translated word for word" }, { t: "text", s: "For generations we have stood for the highest quality and have made our planes by hand in the traditional way." }, { t: "zwischen", s: "New" }, { t: "text", s: "Hand planes for cabinetmakers. Sharp out of the box. Ships from Ohio in two days." }] } },
        { titel: "Greeting on the telephone", text: "What callers hear when nobody is there to pick up, and what happens to the message afterwards.", blatt: { titel: "Announcement and procedure", unter: "Digital telephone answering", teile: [{ t: "text", s: "“Thank you for calling Nordhobel Tools. You’ve reached our automated assistant. How can I help you today?”" }, { t: "liste", z: ["Take down name, company and request", "Suggest a time for the conversation with you", "Send a note to service@"] }] } },
        { titel: "Note of the call", text: "Every call becomes a short message, including the one at three in the morning German time.", blatt: { titel: "Call at 9:04 pm ET", unter: "Note from the telephone answering", teile: [{ t: "tabelle", z: [["Caller", "Joinery in Columbus, Ohio"], ["Number", "(614) 555-0127"], ["Request", "Twelve planes, delivery time"], ["Asked for", "A call tomorrow, 10 am ET"]] }, { t: "stempel", s: "Done" }] } },
        { titel: "Handover", text: "Domain, mailboxes and number are held in the name of your company or in your own name. The access details are with you.", blatt: { titel: "Handover of the presence", unter: "Holders and access", teile: [{ t: "tabelle", kopf: ["Component", "Holder"], z: [["Domain", "The company"], ["Mailboxes", "The company"], ["US mobile number", "You personally"], ["Website", "The company"]] }, { t: "haken", z: [["Access details handed over", true], ["Tested on phone and keyboard", true], ["Renewal in the calendar", true]] }] } },
      ],
    },
    {
      art: "weg", ton: "tiefe", form: "klebend", h2: "A presence in four rounds.",
      schritte: [
        { titel: "Opening conversation", zeit: "Round one", text: "What do you sell, to whom, and what should the visitor do? After that, the structure, the tone and the list of images are settled.", bild: "saal" },
        { titel: "Draft and text", zeit: "Round two", text: "Our studio designs the home page and one inner page. You read the English texts with an explanation in German.", bild: "tisch" },
        { titel: "Build and set-up", zeit: "Round three", text: "All pages are built, along with domain, mailboxes, number and announcements. Testing is done on the phone and on the computer.", bild: "loft" },
        { titel: "Publication", zeit: "Round four", text: "You approve, the site goes online. Access details and renewals go into your file.", bild: "schaufenster" },
      ],
    },
    { art: "bildband", bild: "empfang", film: "empfang", alt: "A reception desk of dark stone with a telephone; behind the windows, a city at night.", satz: "In Florida it is three in the afternoon. Where you are, nine in the evening.", zeile: "Half the American working day falls after you have gone home. That is what telephone answering is for." },
    {
      art: "vergleich", ton: "papier", h2: "Three ways of being reachable.", lead: "You need the mobile number for codes and accounts. For callers, one of the two answering services is added.",
      kopf: ["", "US mobile number", "Digital answering", "Personal answering"],
      zeilen: [
        ["Who picks up", "You yourself", "A digital voice in the name of the company", "A person in the United States"],
        ["Hours", "Whenever you wish", "Round the clock", "During American business hours"],
        ["Good for", "Confirmation codes, sign-ups, short calls", "First questions, messages, night hours", "Appointments, follow-up questions, call transfer"],
        ["Afterwards", "A message on your phone", "A note of every call", "A note, an appointment or a transfer"],
        ["Charged", "Once", "Monthly", "Monthly"],
      ],
      fuss: "The mobile number runs as an eSIM in your name. Codes reach only you; we cannot read them either.",
    },
    {
      art: "beispiel", ton: "tiefe", auge: "Example: two time zones", h2: "A toolmaker answers calls from Ohio.", lead: "Two people in Solingen, an LLC in Delaware, stock held with a service provider. The presence is meant to win retailers without keeping anyone on the phone in the evening.",
      zahlen: [{ wert: "One", label: "website in English, with measurements in inches and amounts in US dollars" }, { wert: "At night", label: "the digital telephone answering takes calls from Ohio and writes a note of each" }, { wert: "Next morning", label: "two people in Solingen read who called and what it was about" }],
      vermerk: "Example with an invented company.",
    },
    {
      art: "rollen", ton: "nacht", h2: "You know what you sell. We take on the rest.", partner: "Technical partners",
      aufgaben: [["Name what you sell, the images and your contact", "sie"], ["Write the structure and the English texts", "fiaon"], ["Design and build the website", "fiaon"], ["Approve draft and texts", "sie"], ["Check the domain and enter it in the company’s name", "fiaon"], ["Provide the mobile number in your name", "partner"], ["Activate the eSIM on your own phone", "sie"], ["Set up announcement and procedure for telephone answering", "fiaon"], ["Personal answering during US business hours", "partner"], ["Keep watch over renewals", "fiaon"]],
    },
    {
      art: "umfang", h2: "Each component on its own.",
      text: "You choose what you need. Everything else can be added later without the website having to be rebuilt.",
      stufenArt: "wahl", stufen: [{ name: "US mobile number", text: "As an eSIM in your name, for codes and calls." }, { name: "Digital telephone answering", text: "Round the clock, with a note of every call." }, { name: "Personal telephone answering", text: "During US business hours, with appointments and call transfer." }, { name: "Private US address", text: "We discuss the running costs beforehand." }, { name: "Domain and email", text: "The domain you want and the company’s mailboxes." }, { name: "Website upkeep", text: "Small changes, backups and updates." }],
      enthalten: ["Opening conversation and structure", "English texts for all pages", "Design for phone and computer", "Contact form and domain set\u2011up", "Handover of the access details"],
      nicht: ["Online shop with payment and stock", "Photography on location", "Legal texts: they come from the partner attorney", "Advertising and ongoing content"],
    },
    {
      art: "fragen", ton: "nacht", h2: "Questions about your website and number.",
      fragen: [
        { f: "Do I need a US company for the website?", a: "Not for the website itself. But address, number and email look coherent only once they belong to a registered company. That is why the presence is usually built shortly after formation." },
        { f: "Can I receive codes on the US mobile number?", a: "Yes, that is what it is for. You receive a real mobile number as an eSIM. Your phone must support eSIM. Whether a particular service accepts the number is determined by that service itself." },
        { f: "Does the digital answering understand a strong accent too?", a: "It is set up for that. If it does not understand something, it asks again or takes a message. You read every note and see where the announcement needs sharpening." },
        { f: "Is the website mine afterwards?", a: "Texts, images and domain belong to your company. If you later wish to work with another studio, we hand over content and access details." },
        { f: "Is a translation of my German site enough?", a: "Seldom. Measurements, delivery times, returns and forms of address follow different habits in the United States. We keep what carries over and write the rest anew." },
        { f: "Can a German version be produced alongside?", a: "Yes. Both languages share structure and design. We state the additional work in the proposal." },
      ],
    },
  ],
  verwandt: ["us-marke", "ki-im-unternehmen", "us-firmengruendung"],
  schluss: { h2: "Show us what you have today.", text: "Send us your current website as well. In the call we go through it with the eyes of an American buyer.", bild: "schaufenster" },
  quellen: [
    { titel: "U.S. Department of Justice, ADA Web Guidance", url: "https://www.ada.gov/resources/web-guidance/" },
    { titel: "W3C, WCAG 2.1", url: "https://www.w3.org/TR/WCAG21/" },
    { titel: "FTC, CAN\u2011SPAM Compliance Guide", url: "https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business" },
  ],
};
export default s;
