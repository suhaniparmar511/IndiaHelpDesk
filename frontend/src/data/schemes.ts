import type { SchemeAudience, SchemeItem } from "@/types";

export const SCHEME_AUDIENCES: SchemeAudience[] = [
  "Students",
  "Farmers",
  "Women",
  "Senior Citizens",
  "Entrepreneurs",
  "Employment",
  "Health",
  "Housing",
];

export const SCHEMES: SchemeItem[] = [
  {
    slug: "post-matric-scholarship-gujarat",
    title: "Post-Matric Scholarship (Gujarat)",
    audience: "Students",
    level: "state",
    state: "Gujarat",
    ministry: "Social Justice & Empowerment / Tribal Development Dept., Gujarat",
    shortBenefit:
      "Tuition and maintenance support guidance for eligible diploma, UG, and PG students.",
    overview:
      "State-level post-matric scholarship support administered via the Digital Gujarat portal for eligible students pursuing recognized higher education.",
    benefits: [
      "Tuition fee and maintenance allowance as per scheme category norms",
      "Direct Benefit Transfer (DBT) to Aadhaar-seeded student bank account",
    ],
    eligibilityPreview:
      "Gujarat domicile students enrolled in recognized post-matric courses meeting category & income norms.",
    eligibilityCriteria: [
      "Must be a domicile of Gujarat",
      "Enrolled in a recognized diploma, undergraduate, or postgraduate course",
      "Must satisfy scheme-specific category and annual family income limits",
    ],
    requiredDocuments: [
      "Aadhaar Card & Bank Passbook",
      "Income Certificate & Caste Certificate",
      "Previous Year Marksheet & Fee Receipt",
      "Bonafide Certificate from Institution",
    ],
    applicationProcedure: [
      "Register or log in at digitalgujarat.gov.in",
      "Navigate to Scholarship Services and select the applicable scheme",
      "Upload verified documents and submit for institution approval",
    ],
    importantDates: "Verify active academic year deadlines on Digital Gujarat",
    officialUrl: "https://www.digitalgujarat.gov.in/",
    officialPortalName: "Digital Gujarat",
    lastVerifiedDate: "2026-12-01",
  },
  {
    slug: "pm-kisan-samman-nidhi",
    title: "PM-KISAN Samman Nidhi",
    audience: "Farmers",
    level: "central",
    state: "All India",
    ministry: "Ministry of Agriculture & Farmers Welfare",
    shortBenefit:
      "Direct income support guidance and e-KYC steps for eligible landholding farmer families.",
    overview:
      "Central sector scheme providing income support to eligible landholding farmer families across India, subject to official exclusion criteria and e-KYC completion.",
    benefits: [
      "Periodic DBT installments directly to Aadhaar-linked bank accounts",
      "Online beneficiary status and e-KYC tracking",
    ],
    eligibilityPreview:
      "Eligible landholding farmer families subject to official PM-KISAN criteria.",
    eligibilityCriteria: [
      "Cultivable landholding family as per state revenue records",
      "Not covered under official PM-KISAN exclusion categories",
      "Completed Aadhaar e-KYC and land seeding",
    ],
    requiredDocuments: [
      "Aadhaar Card",
      "Land Ownership / Revenue Record (e.g., 7/12 extract in Gujarat)",
      "Aadhaar-linked Bank Account Details",
    ],
    applicationProcedure: [
      "Visit pmkisan.gov.in or nearest CSC / agriculture office",
      "Complete Farmer Registration and Aadhaar e-KYC",
      "Track approval under 'Know Your Status' on the official portal",
    ],
    importantDates: "Ongoing enrollment; verify installment cycles on pmkisan.gov.in",
    officialUrl: "https://pmkisan.gov.in/",
    officialPortalName: "PM-KISAN Portal",
    lastVerifiedDate: "2026-12-01",
  },
  {
    slug: "mahila-samman-savings-and-welfare",
    title: "Women Welfare & Entrepreneurship Support",
    audience: "Women",
    level: "central",
    state: "All India",
    ministry: "Ministry of Women & Child Development / Partner Ministries",
    shortBenefit:
      "Guidance on verified central and state women empowerment and financial inclusion portals.",
    overview:
      "Centralized reference for women-focused welfare, maternity, and self-help group support programs listed on official national and state portals.",
    benefits: [
      "Access to verified official women welfare scheme directories",
      "Document preparation checklist for state and central portals",
    ],
    eligibilityPreview:
      "Women citizens meeting individual scheme age, residence, and income criteria.",
    eligibilityCriteria: [
      "Eligibility varies by specific central or state women welfare scheme",
      "Check official scheme guidelines on myScheme / Digital Gujarat",
    ],
    requiredDocuments: [
      "Aadhaar Card",
      "Bank Account Details",
      "Residence / Income Proof (as applicable)",
    ],
    applicationProcedure: [
      "Review scheme-specific guidelines on myscheme.gov.in or state portal",
      "Prepare required identity and bank documents",
      "Submit application on the designated official portal",
    ],
    importantDates: "Verify scheme-specific windows on official portals",
    officialUrl: "https://www.myscheme.gov.in/",
    officialPortalName: "myScheme (National Portal)",
    lastVerifiedDate: "2026-12-01",
  },
  {
    slug: "indira-gandhi-national-old-age-pension",
    title: "National Social Assistance Senior Pension",
    audience: "Senior Citizens",
    level: "central",
    state: "All India",
    ministry: "Ministry of Rural Development / State Social Welfare Depts.",
    shortBenefit:
      "Monthly pension guidance for eligible senior citizens under NSAP & state portals.",
    overview:
      "Information on senior citizen social security pension schemes implemented through state social welfare departments and NSAP.",
    benefits: [
      "Monthly financial assistance as per central/state pension norms",
      "Direct transfer to beneficiary bank or post office account",
    ],
    eligibilityPreview:
      "Senior citizens meeting age and BPL / income norms set by the concerned state.",
    eligibilityCriteria: [
      "Must meet minimum age criterion specified by the scheme",
      "Must satisfy household income / BPL criteria as per state rules",
    ],
    requiredDocuments: [
      "Aadhaar Card",
      "Age Proof",
      "Income / BPL Certificate",
      "Bank Passbook",
    ],
    applicationProcedure: [
      "Apply through Digital Gujarat (for Gujarat residents) or local Mamlatdar/Gram Panchayat office",
      "Submit age and income documents for verification",
    ],
    importantDates: "Open year-round through state social welfare portals",
    officialUrl: "https://nsap.nic.in/",
    officialPortalName: "NSAP Portal",
    lastVerifiedDate: "2026-12-01",
  },
  {
    slug: "pm-mudra-yojana",
    title: "Pradhan Mantri MUDRA Yojana (PMMY)",
    audience: "Entrepreneurs",
    level: "central",
    state: "All India",
    ministry: "Ministry of Finance",
    shortBenefit:
      "Micro-enterprise credit guidance (Shishu, Kishore, Tarun) via JanSamarth portal.",
    overview:
      "Official guidance on applying for non-corporate, non-farm small/micro enterprise loans through participating banks and the JanSamarth portal.",
    benefits: [
      "Structured credit categories for micro-businesses and self-employed individuals",
      "Online eligibility check and lender matching via JanSamarth",
    ],
    eligibilityPreview:
      "Indian citizens with a viable non-farm income-generating business plan.",
    eligibilityCriteria: [
      "Non-corporate, non-farm small or micro enterprise",
      "Satisfactory credit and KYC documentation as per lending bank norms",
    ],
    requiredDocuments: [
      "Identity & Address Proof (Aadhaar / PAN / Voter ID)",
      "Business Plan / Activity Proof",
      "Bank Statements (where applicable)",
    ],
    applicationProcedure: [
      "Visit jansamarth.in and select Business Activity Loan (PMMY)",
      "Check preliminary eligibility and submit application to a participating lender",
    ],
    importantDates: "Open year-round via JanSamarth & participating banks",
    officialUrl: "https://www.jansamarth.in/",
    officialPortalName: "JanSamarth Portal",
    lastVerifiedDate: "2026-12-01",
  },
  {
    slug: "national-career-service-and-skill",
    title: "National Career Service & Skill Portal",
    audience: "Employment",
    level: "central",
    state: "All India",
    ministry: "Ministry of Labour & Employment",
    shortBenefit:
      "Job matching, career counseling, and employment exchange registration guidance.",
    overview:
      "Guidance on registering as a jobseeker on the National Career Service (NCS) portal and accessing state employment services.",
    benefits: [
      "Verified job listings and career counseling resources",
      "Digital jobseeker profile and skill program links",
    ],
    eligibilityPreview:
      "Jobseekers, students, and skilled workers across India.",
    eligibilityCriteria: [
      "Valid mobile number and identity details (e.g., Aadhaar/PAN/UAN) for registration",
    ],
    requiredDocuments: [
      "Aadhaar Card / PAN",
      "Educational Qualification Details",
      "Active Mobile Number & Email",
    ],
    applicationProcedure: [
      "Open ncs.gov.in and register as a Jobseeker",
      "Complete profile with education and skill details",
    ],
    importantDates: "Open year-round",
    officialUrl: "https://www.ncs.gov.in/",
    officialPortalName: "National Career Service (NCS)",
    lastVerifiedDate: "2026-12-01",
  },
  {
    slug: "ayushman-bharat-pmjay",
    title: "Ayushman Bharat (PM-JAY)",
    audience: "Health",
    level: "central",
    state: "All India",
    ministry: "National Health Authority (Ministry of Health & Family Welfare)",
    shortBenefit:
      "Check family eligibility and Ayushman card download steps on the NHA Beneficiary Portal.",
    overview:
      "Guidance to check household eligibility and generate an Ayushman Card for cashless secondary and tertiary hospitalization at empaneled hospitals.",
    benefits: [
      "Health coverage for eligible families at empaneled public and private hospitals",
      "Online beneficiary verification and e-KYC card download",
    ],
    eligibilityPreview:
      "Families listed in official SECC / state-approved beneficiary databases.",
    eligibilityCriteria: [
      "Household must appear in the verified PM-JAY / state beneficiary list",
    ],
    requiredDocuments: [
      "Aadhaar Card",
      "Ration Card / Family ID",
      "Registered Mobile Number",
    ],
    applicationProcedure: [
      "Visit beneficiary.nha.gov.in and log in via mobile OTP",
      "Search by State, District, and Aadhaar/Ration Card to verify eligibility",
      "Complete e-KYC to download your Ayushman Card",
    ],
    importantDates: "Open year-round for eligible beneficiaries",
    officialUrl: "https://beneficiary.nha.gov.in/",
    officialPortalName: "NHA Beneficiary Portal",
    lastVerifiedDate: "2026-12-01",
  },
  {
    slug: "pm-awas-yojana-housing",
    title: "Pradhan Mantri Awas Yojana (PMAY)",
    audience: "Housing",
    level: "central",
    state: "All India",
    ministry: "Ministry of Housing & Urban Affairs / Rural Development",
    shortBenefit:
      "Housing assistance eligibility overview and official application tracking.",
    overview:
      "Guidance for understanding PMAY-Urban and PMAY-Gramin eligibility categories, required documents, and official status tracking.",
    benefits: [
      "Financial assistance / credit-linked support as per active PMAY phase norms",
      "Online beneficiary list and status verification",
    ],
    eligibilityPreview:
      "Eligible EWS/LIG/rural households without a pucca house as per official norms.",
    eligibilityCriteria: [
      "Household must meet income and housing ownership criteria defined by MoHUA/MoRD",
    ],
    requiredDocuments: [
      "Aadhaar Card",
      "Income Certificate",
      "Bank Account Details",
      "Land / Residence Proof (as applicable)",
    ],
    applicationProcedure: [
      "Visit pmaymis.gov.in (Urban) or pmayg.nic.in (Rural)",
      "Review current phase guidelines and apply through authorized local bodies or portal",
    ],
    importantDates: "Verify active phase windows on official PMAY portals",
    officialUrl: "https://pmaymis.gov.in/",
    officialPortalName: "PMAY Portal",
    lastVerifiedDate: "2026-12-01",
  },
];
