import type { FAQItem } from "@/types";

export const GENERAL_FAQS: FAQItem[] = [
  {
    id: "faq-1",
    category: "Platform",
    question: "Is IndiaHelpDesk an official government website?",
    answer:
      "No. IndiaHelpDesk is an independent public-service guidance platform. We help citizens understand requirements, prepare documents, and navigate directly to verified official government portals.",
  },
  {
    id: "faq-2",
    category: "Applications",
    question: "Can I submit my official government application on IndiaHelpDesk?",
    answer:
      "No. All official applications, payments, and certificate issuances happen exclusively on the respective government department portals (such as UIDAI, Digital Gujarat, Parivahan, or NSP).",
  },
  {
    id: "faq-3",
    category: "Languages",
    question: "Which languages are supported on IndiaHelpDesk?",
    answer:
      "IndiaHelpDesk initially supports English, Hindi (हिन्दी), and Gujarati (ગુજરાતી), with architecture designed to expand to additional Indian regional languages.",
  },
  {
    id: "faq-4",
    category: "States",
    question: "Which state services are available right now?",
    answer:
      "Central government services apply across India, and Gujarat is our initial launch state for state-specific certificates and scholarships. More states will be added progressively.",
  },
  {
    id: "faq-5",
    category: "Verification",
    question: "How do I report outdated or incorrect service information?",
    answer:
      "Each service page includes a 'Report Incorrect Information' option, and you can also submit a correction request through our Contact page.",
  },
];
