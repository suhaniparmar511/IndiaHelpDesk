module.exports = [
  {
    slug: "aadhaar-and-identity",
    name: { en: "Aadhaar and Identity", hi: "आधार और पहचान", gu: "આધાર અને ઓળખ" },
    description: {
      en: "Aadhaar enrolment and updates, PAN card, Voter ID, Passport, and DigiLocker identity services.",
      hi: "आधार नामांकन और अपडेट, पैन कार्ड, वोटर आईडी, पासपोर्ट और डिजिलॉकर पहचान सेवाएँ।",
      gu: "આધાર નોંધણી અને અપડેટ, PAN કાર્ડ, મતદાર ઓળખપત્ર, પાસપોર્ટ અને DigiLocker ઓળખ સેવાઓ.",
    },
    icon: "Fingerprint",
    displayOrder: 1,
    subcategories: [
      { slug: "aadhaar", name: { en: "Aadhaar", hi: "आधार", gu: "આધાર" } },
      { slug: "pan-tax-id", name: { en: "PAN Card", hi: "पैन कार्ड", gu: "PAN કાર્ડ" } },
      { slug: "voter-id", name: { en: "Voter ID", hi: "वोटर आईडी", gu: "મતદાર ઓળખપત્ર" } },
      { slug: "passport", name: { en: "Passport", hi: "पासपोर्ट", gu: "પાસપોર્ટ" } },
      { slug: "digilocker", name: { en: "DigiLocker & Digital Docs", hi: "डिजिलॉकर", gu: "DigiLocker અને ડિજિટલ દસ્તાવેજો" } },
    ],
  },
  {
    slug: "certificates",
    name: { en: "Certificates", hi: "प्रमाणपत्र", gu: "પ્રમાણપત્રો" },
    description: {
      en: "Income, caste, non-creamy layer, EWS, domicile, residence, birth, and death certificates.",
      hi: "आय, जाति, नॉन-क्रीमी लेयर, ईडब्ल्यूएस, निवास, जन्म और मृत्यु प्रमाणपत्र।",
      gu: "આવક, જાતિ, નોન-ક્રીમી લેયર, EWS, ડોમિસાઇલ, રહેઠાણ, જન્મ અને મરણ પ્રમાણપત્રો.",
    },
    icon: "FileBadge2",
    displayOrder: 2,
    subcategories: [
      { slug: "revenue-certificates", name: { en: "Revenue Certificates", hi: "राजस्व प्रमाणपत्र", gu: "મહેસૂલી પ્રમાણપત્રો" } },
      { slug: "municipal-certificates", name: { en: "Birth & Death Certificates", hi: "जन्म और मृत्यु प्रमाणपत्र", gu: "જન્મ અને મરણ પ્રમાણપત્રો" } },
    ],
  },
  {
    slug: "agriculture",
    name: { en: "Agriculture", hi: "कृषि", gu: "કૃષિ" },
    description: {
      en: "Farmer registration, iKhedut subsidies, crop insurance, PM-KISAN, and irrigation assistance.",
      hi: "किसान पंजीकरण, आई-खेड़ूत सब्सिडी, फसल बीमा, पीएम-किसान और सिंचाई सहायता।",
      gu: "ખેડૂત નોંધણી, iKhedut સહાય, પાક વીમો, PM-KISAN અને સિંચાઈ સહાય.",
    },
    icon: "Sprout",
    displayOrder: 3,
    subcategories: [
      { slug: "farmer-registration", name: { en: "Farmer Registration", hi: "किसान पंजीकरण", gu: "ખેડૂત નોંધણી" } },
      { slug: "farm-subsidies", name: { en: "Equipment & Irrigation", hi: "कृषि उपकरण और सिंचाई", gu: "કૃષિ સાધનો અને સિંચાઈ" } },
    ],
  },
  {
    slug: "education-and-scholarships",
    name: { en: "Education and Scholarships", hi: "शिक्षा और छात्रवृत्ति", gu: "શિક્ષણ અને શિષ્યવૃત્તિ" },
    description: {
      en: "Pre-matric, post-matric, merit scholarships via Digital Gujarat and National Scholarship Portal.",
      hi: "डिजिटल गुजरात और राष्ट्रीय छात्रवृत्ति पोर्टल के माध्यम से प्री-मैट्रिक, पोस्ट-मैट्रिक और मेरिट छात्रवृत्ति।",
      gu: "Digital Gujarat અને નેશનલ સ્કોલરશિપ પોર્ટલ દ્વારા પ્રી-મેટ્રિક, પોસ્ટ-મેટ્રિક અને મેરિટ શિષ્યવૃત્તિ.",
    },
    icon: "GraduationCap",
    displayOrder: 4,
    subcategories: [
      { slug: "state-scholarships", name: { en: "Gujarat Scholarships", hi: "गुजरात छात्रवृत्ति", gu: "ગુજરાત શિષ્યવૃત્તિ" } },
      { slug: "national-scholarships", name: { en: "Central Scholarships", hi: "केंद्रीय छात्रवृत्ति", gu: "કેન્દ્રીય શિષ્યવૃત્તિ" } },
    ],
  },
  {
    slug: "health",
    name: { en: "Health", hi: "स्वास्थ्य", gu: "આરોગ્ય" },
    description: {
      en: "Ayushman Bharat PM-JAY health coverage and state medical assistance programmes.",
      hi: "आयुष्मान भारत पीएम-जेएवाई स्वास्थ्य सुरक्षा और राज्य चिकित्सा सहायता कार्यक्रम।",
      gu: "આયુષ્માન ભારત PM-JAY આરોગ્ય કવચ અને રાજ્ય તબીબી સહાય યોજનાઓ.",
    },
    icon: "HeartPulse",
    displayOrder: 5,
    subcategories: [
      { slug: "health-insurance", name: { en: "Health Coverage", hi: "स्वास्थ्य बीमा", gu: "આરોગ્ય વીમો" } },
    ],
  },
  {
    slug: "women-and-children",
    name: { en: "Women and Children", hi: "महिला और बाल विकास", gu: "મહિલા અને બાળ વિકાસ" },
    description: {
      en: "Girl child welfare, maternal nutrition, women empowerment, and financial assistance schemes.",
      hi: "बालिका कल्याण, मातृ पोषण, महिला सशक्तिकरण और वित्तीय सहायता योजनाएँ।",
      gu: "બાળકી કલ્યાણ, માતૃ પોષણ, મહિલા સશક્તિકરણ અને નાણાકીય સહાય યોજનાઓ.",
    },
    icon: "Users",
    displayOrder: 6,
    subcategories: [
      { slug: "girl-child", name: { en: "Girl Child Welfare", hi: "बालिका कल्याण", gu: "દીકરી કલ્યાણ" } },
      { slug: "maternal-nutrition", name: { en: "Maternal & Child Nutrition", hi: "मातृ एवं शिशु पोषण", gu: "માતૃ અને બાળ પોષણ" } },
    ],
  },
  {
    slug: "senior-citizens",
    name: { en: "Senior Citizens", hi: "वरिष्ठ नागरिक", gu: "વરિષ્ઠ નાગરિકો" },
    description: {
      en: "Old age pension, NSAP social security, and Atal Pension Yojana retirement support.",
      hi: "वृद्धावस्था पेंशन, एनएसएपी सामाजिक सुरक्षा और अटल पेंशन योजना सहायता।",
      gu: "વૃદ્ધાવસ્થા પેન્શન, NSAP સામાજિક સુરક્ષા અને અટલ પેન્શન યોજના.",
    },
    icon: "HeartHandshake",
    displayOrder: 7,
    subcategories: [
      { slug: "pensions", name: { en: "Pension Schemes", hi: "पेंशन योजनाएँ", gu: "પેન્શન યોજનાઓ" } },
    ],
  },
  {
    slug: "disability-welfare",
    name: { en: "Disability Welfare", hi: "दिव्यांग कल्याण", gu: "દિવ્યાંગ કલ્યાણ" },
    description: {
      en: "Divyang financial assistance, education support, and e-SamajKalyan disability schemes.",
      hi: "दिव्यांग वित्तीय सहायता, शिक्षा सहायता और ई-समाजकल्याण योजनाएँ।",
      gu: "દિવ્યાંગ નાણાકીય સહાય, શિક્ષણ સહાય અને e-SamajKalyan યોજનાઓ.",
    },
    icon: "Accessibility",
    displayOrder: 8,
    subcategories: [
      { slug: "divyang-assistance", name: { en: "Disability Assistance", hi: "दिव्यांग सहायता", gu: "દિવ્યાંગ સહાય" } },
    ],
  },
  {
    slug: "employment-and-government-jobs",
    name: { en: "Employment and Government Jobs", hi: "रोजगार और सरकारी नौकरी", gu: "રોજગાર અને સરકારી નોકરી" },
    description: {
      en: "OJAS, GPSC, GSSSB job portals, National Career Service, e-Shram, EPFO, MGNREGA, and skill training.",
      hi: "ओजस, जीपीएससी, जीएसएसएसबी भर्ती पोर्टल, एनसीएस, ई-श्रम, ईपीएफओ, मनरेगा और कौशल प्रशिक्षण।",
      gu: "OJAS, GPSC, GSSSB ભરતી, નેશનલ કરિયર સર્વિસ, e-Shram, EPFO, મનરેગા અને કૌશલ્ય તાલીમ.",
    },
    icon: "Briefcase",
    displayOrder: 9,
    subcategories: [
      { slug: "recruitment-portals", name: { en: "Gujarat Recruitment", hi: "गुजरात भर्ती", gu: "ગુજરાત ભરતી" } },
      { slug: "labour-epf", name: { en: "EPF, e-Shram & Employment", hi: "ईपीएफ, ई-श्रम और रोजगार", gu: "EPF, e-Shram અને રોજગાર" } },
    ],
  },
  {
    slug: "business-and-finance",
    name: { en: "Business and Finance", hi: "व्यवसाय और वित्त", gu: "વ્યવસાય અને નાણાં" },
    description: {
      en: "Udyam MSME registration, GST, Income Tax ITR, PM Mudra, PM Vishwakarma, and PM SVANidhi.",
      hi: "उद्यम एमएसएमई पंजीकरण, जीएसटी, आयकर आईटीआर, पीएम मुद्रा, पीएम विश्वकर्मा और पीएम स्वनिधि।",
      gu: "ઉદ્યમ MSME નોંધણી, GST, આવકવેરા ITR, PM મુદ્રા, PM વિશ્વકર્મા અને PM સ્વનિધિ.",
    },
    icon: "Building2",
    displayOrder: 10,
    subcategories: [
      { slug: "tax-and-msme", name: { en: "Tax, GST & MSME", hi: "कर, जीएसटी और एमएसएमई", gu: "ટેક્સ, GST અને MSME" } },
      { slug: "enterprise-loans", name: { en: "Loans & Artisan Support", hi: "ऋण और कारीगर सहायता", gu: "લોન અને કારીગર સહાય" } },
    ],
  },
  {
    slug: "housing",
    name: { en: "Housing", hi: "आवास", gu: "આવાસ" },
    description: {
      en: "PM Awas Yojana Urban and Gramin, PM Surya Ghar rooftop solar, and rural/urban housing assistance.",
      hi: "पीएम आवास योजना शहरी और ग्रामीण, पीएम सूर्य घर रूफटॉप सोलर और आवास सहायता।",
      gu: "PM આવાસ યોજના શહેરી અને ગ્રામીણ, PM સૂર્ય ઘર સોલાર અને આવાસ સહાય.",
    },
    icon: "Home",
    displayOrder: 11,
    subcategories: [
      { slug: "housing-subsidies", name: { en: "Urban & Rural Housing", hi: "शहरी और ग्रामीण आवास", gu: "શહેરી અને ગ્રામીણ આવાસ" } },
    ],
  },
  {
    slug: "land-and-property",
    name: { en: "Land and Property", hi: "भूमि और संपत्ति", gu: "જમીન અને મિલકત" },
    description: {
      en: "AnyRoR 7/12, 8A, VF-6 records, iORA land revenue, GARVI registration, e-Milkat, and property tax.",
      hi: "एनीआरओआर 7/12, 8ए, वीएफ-6 रिकॉर्ड, आईओआरए, गार्वी पंजीकरण, ई-मिलकत और संपत्ति कर।",
      gu: "AnyRoR 7/12, 8A, VF-6 ઉતારા, iORA મહેસૂલ, GARVI દસ્તાવેજ નોંધણી, e-Milkat અને પ્રોપર્ટી ટેક્સ.",
    },
    icon: "MapPin",
    displayOrder: 12,
    subcategories: [
      { slug: "land-records", name: { en: "7/12, 8A & Mutation", hi: "7/12, 8ए और नामांतरण", gu: "7/12, 8A અને ફેરફાર નોંધ" } },
      { slug: "property-registration", name: { en: "Property Registration & Tax", hi: "संपत्ति पंजीकरण और कर", gu: "મિલકત નોંધણી અને કર" } },
    ],
  },
  {
    slug: "transport",
    name: { en: "Transport", hi: "परिवहन", gu: "પરિવહન" },
    description: {
      en: "Learner & permanent driving licence, DL renewal, Vahan RC services, and e-Challan payments.",
      hi: "लर्नर और स्थायी ड्राइविंग लाइसेंस, नवीनीकरण, वाहन आरसी सेवाएँ और ई-चालान भुगतान।",
      gu: "લર્નર અને કાયમી ડ્રાઇવિંગ લાઇસન્સ, રિન્યૂઅલ, વાહન RC અને e-Challan ચુકવણી.",
    },
    icon: "Car",
    displayOrder: 13,
    subcategories: [
      { slug: "driving-licence", name: { en: "Driving Licence (Sarathi)", hi: "ड्राइविंग लाइसेंस", gu: "ડ્રાઇવિંગ લાઇસન્સ (સારથી)" } },
      { slug: "vehicle-rc", name: { en: "Vehicle & e-Challan", hi: "वाहन और ई-चालान", gu: "વાહન અને e-Challan" } },
    ],
  },
  {
    slug: "food-and-ration",
    name: { en: "Food and Ration", hi: "खाद्य और राशन", gu: "ખોરાક અને રેશન" },
    description: {
      en: "Ration card application, member addition, correction, status, and PM Ujjwala LPG support.",
      hi: "राशन कार्ड आवेदन, सदस्य जोड़ना, सुधार, स्थिति और पीएम उज्ज्वला एलपीजी सहायता।",
      gu: "રેશન કાર્ડ અરજી, સભ્ય ઉમેરો, સુધારો, સ્થિતિ અને PM ઉજ્જવલા LPG સહાય.",
    },
    icon: "Utensils",
    displayOrder: 14,
    subcategories: [
      { slug: "ration-card", name: { en: "Ration Card Services", hi: "राशन कार्ड सेवाएँ", gu: "રેશન કાર્ડ સેવાઓ" } },
    ],
  },
  {
    slug: "social-welfare",
    name: { en: "Social Welfare", hi: "सामाजिक कल्याण", gu: "સામાજિક કલ્યાણ" },
    description: {
      en: "SC/ST/SEBC welfare, grievance portals (SWAGAT, CPGRAMS), UMANG, and citizen empowerment schemes.",
      hi: "एससी/एसटी/एसईबीसी कल्याण, शिकायत पोर्टल (स्वागत, सीपीजीआरएएमएस), उमंग और नागरिक कल्याण।",
      gu: "SC/ST/SEBC કલ્યાણ, ફરિયાદ પોર્ટલ (SWAGAT, CPGRAMS), UMANG અને નાગરિક કલ્યાણ.",
    },
    icon: "Landmark",
    displayOrder: 15,
    subcategories: [
      { slug: "grievance-portals", name: { en: "Grievance & SSO Portals", hi: "शिकायत और नागरिक पोर्टल", gu: "ફરિયાદ અને SSO પોર્ટલ" } },
      { slug: "social-justice", name: { en: "Social Justice & Insurance", hi: "सामाजिक न्याय और बीमा", gu: "સામાજિક ન્યાય અને વીમો" } },
    ],
  },
];
