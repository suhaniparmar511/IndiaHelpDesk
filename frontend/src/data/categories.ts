import type { ServiceCategory } from "@/types";

export const CATEGORIES: ServiceCategory[] = [
  {
    slug: "identity-and-tax",
    name: "Identity & Tax",
    description:
      "Aadhaar updates, PAN card applications, Voter ID registration, and tax identity portals.",
    iconName: "Fingerprint",
    serviceCountLabel: "Core citizen identity",
  },
  {
    slug: "certificates",
    name: "Certificates",
    description:
      "Income, caste, domicile, birth, and marriage certificates via state e-governance portals.",
    iconName: "FileBadge2",
    serviceCountLabel: "State & district portals",
  },
  {
    slug: "government-schemes",
    name: "Government Schemes",
    description:
      "Central and state welfare programs for families, housing, pensions, and social security.",
    iconName: "Landmark",
    serviceCountLabel: "Central & state welfare",
  },
  {
    slug: "education-and-scholarships",
    name: "Education & Scholarships",
    description:
      "Post-matric, pre-matric, merit scholarships, and digital academic document services.",
    iconName: "GraduationCap",
    serviceCountLabel: "Students & institutions",
  },
  {
    slug: "driving-and-transport",
    name: "Driving & Transport",
    description:
      "Learner licence, driving licence renewal, RC services, and Parivahan portal guidance.",
    iconName: "Car",
    serviceCountLabel: "RTO & Parivahan",
  },
  {
    slug: "health-and-welfare",
    name: "Health & Welfare",
    description:
      "Public health cards, Ayushman Bharat guidance, and state medical assistance portals.",
    iconName: "HeartPulse",
    serviceCountLabel: "Healthcare access",
  },
  {
    slug: "jobs-and-employment",
    name: "Jobs & Employment",
    description:
      "Employment exchange registration, skill portals, and youth apprenticeship programs.",
    iconName: "Briefcase",
    serviceCountLabel: "Career & skill portals",
  },
  {
    slug: "land-and-property",
    name: "Land & Property",
    description:
      "Land record extracts (7/12), property registration portals, and revenue records.",
    iconName: "MapPin",
    serviceCountLabel: "Revenue & land records",
  },
];
