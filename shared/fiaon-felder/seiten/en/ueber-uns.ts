import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "ueber-uns",
  seo: {
    titel: "About us: business consultancy in London — FIAON Global",
    beschreibung: "FIAON Global is the international business consultancy of FIAON LTD in London. Who leads your engagement, what the register says and how to check us.",
  },
  held: {
    form: "geteilt", bild: "strasse", alt: "Three people lead FIAON Global.",
    bilder: [
      { bild: "p-florentine", name: "Florentine Lombardi", zeile: "Client calls and client care", ziel: "#k-anlaesse" },
      { bild: "p-justin", name: "Justin Schwarzott", zeile: "Founder and director", nachweis: "Portrait created with AI", ziel: "#k-anlaesse" },
      { bild: "p-daniel", name: "Daniel Stripling", zeile: "Your first contact on the telephone", ziel: "#k-anlaesse" },
    ],
    h1: "Three names,", h1b: "one firm.",
    lead: "FIAON Global is an international business consultancy based in London. We are young, we are few, and you know who you are speaking to.",
    werkzeug: { titel: "Check us yourself", zeile: "Six details, each with its source" },
  },
  abschnitte: [
    { art: "satz", ton: "nacht", text: "We help entrepreneurs across borders. From one market into the next, from one generation to another, from the idea to the financing.", dazu: "The focus is on the United States: a company of your own, business credit cards, capital. Around that has grown what owners need along the way." },
    {
      art: "lagen", ton: "tiefe", form: "streifen", auge: "The people", h2: "Who looks after your engagement.",
      punkte: [
        { titel: "Justin Schwarzott", text: "Founded FIAON and is entered as director in the UK companies register. Holds initial calls and is responsible for every engagement. Portrait created with AI.", bild: "p-justin" },
        { titel: "Florentine Lombardi", text: "Holds calls with clients and stays with them after signature. Anyone who has an engagement with us knows her voice.", bild: "p-florentine" },
        { titel: "Daniel Stripling", text: "Takes enquiries, listens and finds out who in the firm is the right person. Arranges your initial call.", bild: "p-daniel" },
      ],
    },
    {
      art: "werkzeug", ton: "papier", auge: "Register and legal notice", h2: "Check us first.", lead: "Six details about us, each with its source: the UK register, which we do not keep, or the legal notice, which you can hold us to.",
      hinweis: "Register details read on 23 December 2026. The UK register records the details filed with it but does not verify that they are correct.",
      klartext: "Company: FIAON LTD, private limited company. Companies House number: 17318250. Incorporated on 3 July 2026, status active. Address: 128 City Road, London EC1V 2NX. Director: Justin Schwarzott. Telephone: +49 89 41434379. The full legal notice is on fiaon.com.",
    },
    {
      art: "text", ton: "tiefe", h2: "Why we exist.",
      absaetze: [
        "A large firm sends you a team and an invoice to match. A form-filling service sends you a link. In between lies the business with ten, thirty or eighty people, whose owner has no use for either.",
        "That owner is who we work for. With a fixed fee, with a person on the telephone and with partners who are licensed for law and tax.",
        "The company was incorporated in July 2026. We write that here because you will find it in the register anyway.",
      ],
      seite: { titel: "In figures", punkte: ["Twenty-three services in seven fields", "One contracting party: FIAON LTD, London", "Telephone numbers in Munich, London and Miami", "Calls in German and English"] },
    },
    { art: "bildband", bild: "strasse", alt: "A quiet London side street after rain; a brick house with tall windows, one of them lit.", satz: "Our registered office is in London. On the telephone we are where you are.", zeile: "Contract and invoice come from FIAON LTD, 128 City Road." },
    {
      art: "grenzen", ton: "tiefe", h2: "What we leave to others.",
      punkte: [
        { titel: "Law and tax", text: "For these there are lawyers and tax advisers who hold their own licence. You instruct them yourself; we supply them with what they need." },
        { titel: "Investments", text: "We do not arrange shareholdings and we do not manage assets. Anyone offering you that on the telephone in our name is not one of us." },
        { titel: "Personal loans", text: "Our services are for companies and for people who are founding one." },
      ],
    },
    {
      art: "fragen", ton: "nacht", h2: "About the firm.",
      fragen: [
        { f: "Who answers legal and tax questions?", a: "Partners who hold their own licence and whom you instruct yourself. We are a business consultancy, not a law firm." },
        { f: "Why a British company?", a: "London lies between Europe and America, and that is where we work. The register is public and can be viewed without signing in." },
        { f: "Are you also based in Munich or Miami?", a: "We have telephone numbers there, not offices. The company’s registered office is London. We arrange meetings wherever it makes sense for your project." },
        { f: "Are the pictures on this page real?", a: "The portraits of Florentine Lombardi and Daniel Stripling are based on photographs; the one of Justin Schwarzott was created with AI from photographs of him. All three are set against the same midnight-blue studio background, which was added afterwards. The scenes and buildings on our service pages are created with AI." },
      ],
    },
  ],
  verwandt: ["so-arbeiten-wir", "erstgespraech", "us-firmengruendung"],
  schluss: { h2: "Get to know us.", text: "Thirty minutes on the telephone or by video. You speak to one of the three people on this page.", bild: "london" },
  quellen: [{ titel: "Companies House, FIAON LTD, company number 17318250", url: "https://find-and-update.company-information.service.gov.uk/company/17318250" }],
};
export default s;
