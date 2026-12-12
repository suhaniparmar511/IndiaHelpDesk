import type { ServiceItem } from "@/types";

export const SERVICES: ServiceItem[] = [
  {
    slug: "aadhaar-services",
    title: "Aadhaar Services",
    shortDescription:
      "Address updates, PVC card requests, and Aadhaar status tracking via UIDAI.",
    overview:
      "Access official guidance for updating demographic details, ordering an Aadhaar PVC card, or checking enrolment and update status through the official UIDAI portal.",
    categorySlug: "identity-and-tax",
    categoryName: "Identity & Tax",
    level: "central",
    state: "All India",
    department: "Unique Identification Authority of India (UIDAI)",
    languages: ["en", "hi", "gu"],
    whoCanApply: [
      "Residents of India with an existing Aadhaar number or enrolment ID",
      "Applicants seeking demographic updates or PVC card reprint",
    ],
    eligibilityConditions: [
      "Valid Aadhaar number (for online self-service updates)",
      "Active mobile number linked to Aadhaar for OTP verification",
      "Supporting proof document as listed by UIDAI",
    ],
    requiredDocuments: [
      "Existing Aadhaar Number / Enrolment ID",
      "Registered Mobile Number for OTP",
      "Valid Proof of Address (for address update)",
    ],
    optionalDocuments: [
      "Proof of Identity (for offline Aadhaar Seva Kendra updates)",
    ],
    applicationFees: "Verify current UIDAI fee schedule on the official portal",
    processingTime: "As per UIDAI standard processing timeline",
    steps: [
      {
        stepNumber: 1,
        title: "Visit Official UIDAI Portal",
        description:
          "Open myaadhaar.uidai.gov.in and sign in using your Aadhaar number and OTP.",
      },
      {
        stepNumber: 2,
        title: "Select Required Service",
        description:
          "Choose Address Update, Order Aadhaar PVC Card, or Check Enrolment/Update Status.",
      },
      {
        stepNumber: 3,
        title: "Upload Supporting Document",
        description:
          "Attach a clear scan of a UIDAI-accepted proof document and review details.",
      },
      {
        stepNumber: 4,
        title: "Save Service Request Number (SRN)",
        description:
          "Complete any applicable official fee payment and save the SRN for tracking.",
      },
    ],
    trackingGuide:
      "Use the Service Request Number (SRN) or Update Request Number (URN) on myaadhaar.uidai.gov.in to check real-time status.",
    faqs: [
      {
        id: "aadhaar-1",
        question: "Can I update my mobile number online?",
        answer:
          "Mobile number updates require biometric authentication at an authorized Aadhaar Seva Kendra.",
      },
      {
        id: "aadhaar-2",
        question: "Does IndiaHelpDesk process Aadhaar updates?",
        answer:
          "No. IndiaHelpDesk only provides step-by-step guidance and links to the official UIDAI portal.",
      },
    ],
    officialUrl: "https://myaadhaar.uidai.gov.in/",
    officialPortalName: "myAadhaar (UIDAI)",
    verificationStatus: "Verified Reference",
    lastVerifiedDate: "2026-12-01",
    isPopular: true,
  },
  {
    slug: "pan-card",
    title: "PAN Card",
    shortDescription:
      "Apply for a new PAN card, request corrections, or reprint via official portals.",
    overview:
      "Guidance for Permanent Account Number (PAN) applications, corrections, and e-PAN downloads through Protean (NSDL) or UTIITSL authorized portals.",
    categorySlug: "identity-and-tax",
    categoryName: "Identity & Tax",
    level: "central",
    state: "All India",
    department: "Income Tax Department (CBDT)",
    languages: ["en", "hi", "gu"],
    whoCanApply: [
      "Indian citizens applying for a new PAN (Form 49A)",
      "Existing PAN holders requesting name, DOB, or address correction",
    ],
    eligibilityConditions: [
      "Valid Proof of Identity, Address, and Date of Birth",
      "Aadhaar number (for paperless e-KYC application, where applicable)",
    ],
    requiredDocuments: [
      "Proof of Identity (e.g., Aadhaar Card, Passport, Voter ID)",
      "Proof of Address",
      "Proof of Date of Birth",
      "Recent passport-size photograph (if not using Aadhaar e-KYC)",
    ],
    optionalDocuments: ["Existing PAN copy (for correction/reprint requests)"],
    applicationFees: "Verify current application fee on Protean / UTIITSL portal",
    processingTime: "As per Income Tax Department / Protean processing schedule",
    steps: [
      {
        stepNumber: 1,
        title: "Choose Official Application Portal",
        description:
          "Open the Protean (onlineservices.nsdl.com) or UTIITSL PAN portal.",
      },
      {
        stepNumber: 2,
        title: "Select Application Type",
        description:
          "Select Form 49A for Indian citizens (New PAN) or Changes/Correction in existing PAN.",
      },
      {
        stepNumber: 3,
        title: "Complete KYC & Document Upload",
        description:
          "Submit personal details, choose e-KYC or document upload, and review carefully.",
      },
      {
        stepNumber: 4,
        title: "Pay Official Fee & Note Acknowledgement",
        description:
          "Pay the prescribed fee on the official portal and save your 15-digit acknowledgement number.",
      },
    ],
    trackingGuide:
      "Track your PAN status using the 15-digit acknowledgement number on the respective Protean or UTIITSL tracking page.",
    faqs: [
      {
        id: "pan-1",
        question: "What is the difference between e-PAN and physical PAN?",
        answer:
          "e-PAN is a digitally signed PDF issued electronically, while a physical PAN card is dispatched by post if requested.",
      },
    ],
    officialUrl: "https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html",
    officialPortalName: "Protean (NSDL) PAN Services",
    verificationStatus: "Verified Reference",
    lastVerifiedDate: "2026-12-01",
    isPopular: true,
  },
  {
    slug: "income-certificate",
    title: "Income Certificate",
    shortDescription:
      "Apply for a Gujarat state Income Certificate via Digital Gujarat portal.",
    overview:
      "Step-by-step guidance to apply for an official Income Certificate in Gujarat through the Digital Gujarat citizen portal or nearest Jan Seva Kendra.",
    categorySlug: "certificates",
    categoryName: "Certificates",
    level: "state",
    state: "Gujarat",
    department: "Revenue / Social Justice Department, Government of Gujarat",
    languages: ["en", "hi", "gu"],
    whoCanApply: [
      "Permanent residents of Gujarat requiring proof of annual family income",
      "Students and citizens applying for scholarships or welfare schemes",
    ],
    eligibilityConditions: [
      "Applicant must reside in Gujarat",
      "Supporting income declaration and residence proof as per state norms",
    ],
    requiredDocuments: [
      "Aadhaar Card of Applicant",
      "Ration Card / Residence Proof",
      "Self-Declaration / Income Proof (Salary slip or Talati verification as applicable)",
      "Passport-size Photograph",
    ],
    optionalDocuments: ["Electricity Bill / Property Tax Receipt"],
    applicationFees: "Verify current state service fee on Digital Gujarat portal",
    processingTime: "As per Gujarat Revenue Department service timeline",
    steps: [
      {
        stepNumber: 1,
        title: "Sign In to Digital Gujarat",
        description:
          "Visit digitalgujarat.gov.in and log in with your Citizen profile.",
      },
      {
        stepNumber: 2,
        title: "Locate Income Certificate Service",
        description:
          "Navigate to Revenue / Citizen Services and select Income Certificate.",
      },
      {
        stepNumber: 3,
        title: "Fill Application & Upload Documents",
        description:
          "Enter family income details accurately and upload required scanned documents.",
      },
      {
        stepNumber: 4,
        title: "Submit & Download Receipt",
        description:
          "Submit the form online (or via Jan Seva Kendra) and note the Application ID.",
      },
    ],
    trackingGuide:
      "Log in to Digital Gujarat and open 'Application Status' with your Application ID to track approval and download the signed certificate.",
    faqs: [
      {
        id: "income-1",
        question: "Do requirements vary by state?",
        answer:
          "Yes. Income certificate rules, forms, and validity periods are governed by each state's revenue department.",
      },
    ],
    officialUrl: "https://www.digitalgujarat.gov.in/",
    officialPortalName: "Digital Gujarat Portal",
    verificationStatus: "Verified Reference",
    lastVerifiedDate: "2026-12-01",
    isPopular: true,
  },
  {
    slug: "caste-certificate",
    title: "Caste Certificate",
    shortDescription:
      "Guidance for SC/ST/SEBC/OBC caste certificate applications in Gujarat.",
    overview:
      "Understand the document checklist and Digital Gujarat application workflow for obtaining a state-verified Caste Certificate.",
    categorySlug: "certificates",
    categoryName: "Certificates",
    level: "state",
    state: "Gujarat",
    department: "Social Justice & Empowerment / Tribal Development Dept., Gujarat",
    languages: ["en", "hi", "gu"],
    whoCanApply: [
      "Eligible residents of Gujarat belonging to notified SC, ST, or SEBC/OBC categories",
    ],
    eligibilityConditions: [
      "Applicant must meet state-specific caste and domicile documentation rules",
    ],
    requiredDocuments: [
      "Aadhaar Card",
      "School Leaving Certificate / Birth Certificate",
      "Father's or Paternal Relative's Caste Proof / Old Revenue Record",
      "Ration Card / Residence Proof",
    ],
    optionalDocuments: ["Affidavit as prescribed by the issuing authority"],
    applicationFees: "Verify current state service fee on Digital Gujarat portal",
    processingTime: "As per issuing Mamlatdar / Social Welfare authority",
    steps: [
      {
        stepNumber: 1,
        title: "Prepare Lineage & Residence Proof",
        description:
          "Gather school leaving certificates, birth proof, and paternal caste records.",
      },
      {
        stepNumber: 2,
        title: "Apply on Digital Gujarat",
        description:
          "Select the relevant SC/ST/SEBC Caste Certificate service on digitalgujarat.gov.in.",
      },
      {
        stepNumber: 3,
        title: "Upload Scans & Submit",
        description:
          "Upload legible copies of all documents and submit for verification.",
      },
    ],
    trackingGuide:
      "Track verification progress inside your Digital Gujarat citizen dashboard using the application reference number.",
    faqs: [
      {
        id: "caste-1",
        question: "Can I apply through a local center?",
        answer:
          "Yes, citizens in Gujarat can also apply via authorized Jan Seva Kendras or Taluka offices.",
      },
    ],
    officialUrl: "https://www.digitalgujarat.gov.in/",
    officialPortalName: "Digital Gujarat Portal",
    verificationStatus: "Verified Reference",
    lastVerifiedDate: "2026-12-01",
    isPopular: true,
  },
  {
    slug: "driving-licence",
    title: "Driving Licence",
    shortDescription:
      "Learner licence, new DL, and driving licence renewal via Parivahan Sarathi.",
    overview:
      "Official step-by-step guidance for Learner Licence (LL), Driving Licence (DL), and DL Renewal across Indian RTOs using the Ministry of Road Transport & Highways Parivahan portal.",
    categorySlug: "driving-and-transport",
    categoryName: "Driving & Transport",
    level: "central",
    state: "All India",
    department: "Ministry of Road Transport & Highways (Parivahan)",
    languages: ["en", "hi", "gu"],
    whoCanApply: [
      "Eligible citizens meeting minimum age norms for vehicle class",
      "Existing DL holders applying for renewal or address change",
    ],
    eligibilityConditions: [
      "Valid Learner Licence (for new permanent DL)",
      "Medical certificate (Form 1A) where required by age or vehicle class",
    ],
    requiredDocuments: [
      "Aadhaar Card / Proof of Identity & Address",
      "Age Proof (Birth Certificate / School Certificate / PAN)",
      "Passport-size Photographs & Signature scan",
      "Existing Learner/Driving Licence (for new DL or renewal)",
    ],
    optionalDocuments: ["Form 1A Medical Certificate (if applicable)"],
    applicationFees: "Verify current state RTO fee on sarathi.parivahan.gov.in",
    processingTime: "As per concerned RTO verification and test schedule",
    steps: [
      {
        stepNumber: 1,
        title: "Open Parivahan Sarathi Portal",
        description:
          "Visit sarathi.parivahan.gov.in and select your state (e.g., Gujarat).",
      },
      {
        stepNumber: 2,
        title: "Choose Licence Service",
        description:
          "Select Apply for Learner Licence, New Driving Licence, or DL Renewal.",
      },
      {
        stepNumber: 3,
        title: "Upload Documents & Book Slot",
        description:
          "Complete Aadhaar/non-Aadhaar verification, upload documents, pay fee, and book an RTO slot if required.",
      },
    ],
    trackingGuide:
      "Use 'Application Status' on sarathi.parivahan.gov.in with your Application Number and Date of Birth.",
    faqs: [
      {
        id: "dl-1",
        question: "Is contactless Aadhaar-based renewal available?",
        answer:
          "Many services on Parivahan Sarathi support contactless Aadhaar authentication depending on state RTO rules.",
      },
    ],
    officialUrl: "https://sarathi.parivahan.gov.in/",
    officialPortalName: "Parivahan Sarathi",
    verificationStatus: "Verified Reference",
    lastVerifiedDate: "2026-12-01",
    isPopular: true,
  },
  {
    slug: "scholarships",
    title: "Scholarships",
    shortDescription:
      "Central (NSP) and Digital Gujarat student scholarship application guidance.",
    overview:
      "Find how students can register, verify eligibility, and submit applications on the National Scholarship Portal (NSP) and Digital Gujarat Scholarship Portal.",
    categorySlug: "education-and-scholarships",
    categoryName: "Education & Scholarships",
    level: "central",
    state: "All India",
    department: "Ministry of Electronics & IT / State Education Departments",
    languages: ["en", "hi", "gu"],
    whoCanApply: [
      "School, diploma, undergraduate, and postgraduate students meeting scheme rules",
    ],
    eligibilityConditions: [
      "Enrollment in a recognized institution",
      "Income, category, and academic merit criteria vary by individual scheme",
    ],
    requiredDocuments: [
      "Aadhaar Card & Student Bank Account (Aadhaar-seeded)",
      "Previous Academic Marksheets",
      "Bonafide / Fee Receipt from Institution",
      "Income Certificate & Caste Certificate (as applicable)",
    ],
    optionalDocuments: ["Hostel Certificate (for hosteller schemes)"],
    applicationFees: "Verify on official scholarship portal (typically no fee)",
    processingTime: "As per academic year verification cycle",
    steps: [
      {
        stepNumber: 1,
        title: "Complete One-Time Registration (OTR)",
        description:
          "Register on scholarships.gov.in (NSP) or digitalgujarat.gov.in for state schemes.",
      },
      {
        stepNumber: 2,
        title: "Select Matching Scholarship Scheme",
        description:
          "Review eligibility conditions for your course, category, and income bracket.",
      },
      {
        stepNumber: 3,
        title: "Upload Documents & Submit for Institute Verification",
        description:
          "Submit the form before the official deadline and follow up with your institution nodal officer.",
      },
    ],
    trackingGuide:
      "Sign in to the NSP or Digital Gujarat student dashboard to track institute, district, and disbursement status.",
    faqs: [
      {
        id: "sch-1",
        question: "Why is Aadhaar-seeded bank account important?",
        answer:
          "Most Direct Benefit Transfer (DBT) scholarships disburse funds directly to Aadhaar-seeded bank accounts.",
      },
    ],
    officialUrl: "https://scholarships.gov.in/",
    officialPortalName: "National Scholarship Portal (NSP)",
    verificationStatus: "Verified Reference",
    lastVerifiedDate: "2026-12-01",
    isPopular: true,
  },
  {
    slug: "passport-services",
    title: "Passport Services",
    shortDescription:
      "Fresh passport, reissue, and Passport Seva Kendra appointment guidance.",
    overview:
      "Step-by-step guidance for applying for a fresh Indian passport, passport renewal/reissue, and booking Passport Seva Kendra (PSK) appointments.",
    categorySlug: "identity-and-tax",
    categoryName: "Identity & Tax",
    level: "central",
    state: "All India",
    department: "Ministry of External Affairs (Passport Seva)",
    languages: ["en", "hi", "gu"],
    whoCanApply: [
      "Indian citizens applying for a fresh passport or passport reissue/renewal",
    ],
    eligibilityConditions: [
      "Valid Proof of Address and Proof of Date of Birth as per MEA list",
    ],
    requiredDocuments: [
      "Proof of Present Address (Aadhaar, Utility Bill, Bank Passbook, etc.)",
      "Proof of Date of Birth (Birth Certificate, 10th Marksheet, PAN, etc.)",
      "Old Passport (for reissue/renewal)",
    ],
    optionalDocuments: ["Annexure documents (for minors or name change)"],
    applicationFees: "Verify current passport fee schedule on passportindia.gov.in",
    processingTime: "As per PSK appointment and police verification timeline",
    steps: [
      {
        stepNumber: 1,
        title: "Register on Passport Seva",
        description:
          "Create an account on passportindia.gov.in and select Fresh or Re-issue.",
      },
      {
        stepNumber: 2,
        title: "Fill Online Application Form",
        description:
          "Enter personal, family, and address details accurately matching your documents.",
      },
      {
        stepNumber: 3,
        title: "Pay Fee & Book PSK/POPSK Appointment",
        description:
          "Schedule an appointment at your nearest Passport Seva Kendra and carry original documents.",
      },
    ],
    trackingGuide:
      "Use 'Track Application Status' on passportindia.gov.in with your 15-digit File Number and Date of Birth.",
    faqs: [
      {
        id: "pass-1",
        question: "Do I need original documents at the PSK?",
        answer:
          "Yes, original documents must be presented for verification during your PSK appointment.",
      },
    ],
    officialUrl: "https://www.passportindia.gov.in/",
    officialPortalName: "Passport Seva (MEA)",
    verificationStatus: "Verified Reference",
    lastVerifiedDate: "2026-12-01",
    isPopular: true,
  },
  {
    slug: "voter-id",
    title: "Voter ID",
    shortDescription:
      "New voter registration (Form 6), correction, and EPIC download via ECI.",
    overview:
      "Guidance for enrolling as a new voter, updating electoral roll details, or downloading your e-EPIC through the Election Commission of India Voters' Service Portal.",
    categorySlug: "identity-and-tax",
    categoryName: "Identity & Tax",
    level: "central",
    state: "All India",
    department: "Election Commission of India (ECI)",
    languages: ["en", "hi", "gu"],
    whoCanApply: [
      "Indian citizens aged 18 years or above on the qualifying date",
    ],
    eligibilityConditions: [
      "Must be an ordinary resident of the constituency where applying",
    ],
    requiredDocuments: [
      "Proof of Age (Birth Certificate / Marksheet / Aadhaar / Passport)",
      "Proof of Residence (Aadhaar / Utility Bill / Bank Passbook)",
      "Recent Passport-size Photograph",
    ],
    optionalDocuments: ["Existing EPIC number (for Form 8 correction/transfer)"],
    applicationFees: "Verify on voters.eci.gov.in (standard registration is free)",
    processingTime: "As per Electoral Registration Officer (ERO) verification",
    steps: [
      {
        stepNumber: 1,
        title: "Visit Voters' Service Portal",
        description:
          "Go to voters.eci.gov.in and sign up or log in with your mobile number.",
      },
      {
        stepNumber: 2,
        title: "Choose Form 6 or Form 8",
        description:
          "Select Form 6 for new voter registration or Form 8 for shifting/corrections.",
      },
      {
        stepNumber: 3,
        title: "Submit & Track Reference ID",
        description:
          "Upload age and address proofs, submit the form, and keep the Reference ID.",
      },
    ],
    trackingGuide:
      "Check application status on voters.eci.gov.in under 'Track Application Status' using your Reference ID and State.",
    faqs: [
      {
        id: "voter-1",
        question: "Can I download a digital Voter ID?",
        answer:
          "Yes, once approved and linked with a unique mobile number, you can download e-EPIC from voters.eci.gov.in.",
      },
    ],
    officialUrl: "https://voters.eci.gov.in/",
    officialPortalName: "Voters' Service Portal (ECI)",
    verificationStatus: "Verified Reference",
    lastVerifiedDate: "2026-12-01",
    isPopular: true,
  },
];
