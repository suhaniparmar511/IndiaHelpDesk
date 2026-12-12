const { connectDatabase, disconnectDatabase } = require("../config/database");
const Category = require("../models/Category");

const CORE_CATEGORIES = [
  {
    slug: "identity-and-tax",
    name: { en: "Identity & Tax", hi: "पहचान और कर", gu: "ઓળખ અને કર" },
    description: {
      en: "Identity documents and tax registration portals.",
      hi: "पहचान दस्तावेज़ और कर पंजीकरण पोर्टल।",
      gu: "ઓળખ દસ્તાવેજો અને કર નોંધણી પોર્ટલ.",
    },
    icon: "Fingerprint",
    displayOrder: 1,
    status: "published",
  },
  {
    slug: "certificates",
    name: { en: "Certificates", hi: "प्रमाणपत्र", gu: "પ્રમાણપત્રો" },
    description: {
      en: "State and district citizen certificates.",
      hi: "राज्य और जिला नागरिक प्रमाणपत्र।",
      gu: "રાજ્ય અને જિલ્લા નાગરિક પ્રમાણપત્રો.",
    },
    icon: "FileBadge2",
    displayOrder: 2,
    status: "published",
  },
  {
    slug: "government-schemes",
    name: { en: "Government Schemes", hi: "सरकारी योजनाएँ", gu: "સરકારી યોજનાઓ" },
    description: {
      en: "Central and state welfare programs.",
      hi: "केंद्रीय और राज्य कल्याण कार्यक्रम।",
      gu: "કેન્દ્રીય અને રાજ્ય કલ્યાણ યોજનાઓ.",
    },
    icon: "Landmark",
    displayOrder: 3,
    status: "published",
  },
  {
    slug: "education-and-scholarships",
    name: { en: "Education & Scholarships", hi: "शिक्षा और छात्रवृत्ति", gu: "શિક્ષણ અને શિષ્યવૃત્તિ" },
    description: {
      en: "Student scholarships and educational services.",
      hi: "छात्र छात्रवृत्ति और शैक्षणिक सेवाएँ।",
      gu: "વિદ્યાર્થી શિષ્યવૃત્તિ અને શૈક્ષણિક સેવાઓ.",
    },
    icon: "GraduationCap",
    displayOrder: 4,
    status: "published",
  },
  {
    slug: "driving-and-transport",
    name: { en: "Driving & Transport", hi: "ड्राइविंग और परिवहन", gu: "ડ્રાઇવિંગ અને પરિવહન" },
    description: {
      en: "Driving licence and RTO transport services.",
      hi: "ड्राइविंग लाइसेंस और आरटीओ परिवहन सेवाएँ।",
      gu: "ડ્રાઇવિંગ લાઇસન્સ અને RTO પરિવહન સેવાઓ.",
    },
    icon: "Car",
    displayOrder: 5,
    status: "published",
  },
  {
    slug: "health-and-welfare",
    name: { en: "Health & Welfare", hi: "स्वास्थ्य और कल्याण", gu: "આરોગ્ય અને કલ્યાણ" },
    description: {
      en: "Public health and medical assistance portals.",
      hi: "सार्वजनिक स्वास्थ्य और चिकित्सा सहायता पोर्टल।",
      gu: "જાહેર આરોગ્ય અને તબીબી સહાય પોર્ટલ.",
    },
    icon: "HeartPulse",
    displayOrder: 6,
    status: "published",
  },
  {
    slug: "jobs-and-employment",
    name: { en: "Jobs & Employment", hi: "नौकरी और रोज़गार", gu: "નોકરી અને રોજગાર" },
    description: {
      en: "Employment registration and skill portals.",
      hi: "रोज़गार पंजीकरण और कौशल पोर्टल।",
      gu: "રોજગાર નોંધણી અને કૌશલ્ય પોર્ટલ.",
    },
    icon: "Briefcase",
    displayOrder: 7,
    status: "published",
  },
  {
    slug: "land-and-property",
    name: { en: "Land & Property", hi: "भूमि और संपत्ति", gu: "જમીન અને મિલકત" },
    description: {
      en: "Land record extracts and revenue services.",
      hi: "भूमि अभिलेख उद्धरण और राजस्व सेवाएँ।",
      gu: "જમીન રેકોર્ડ ઉતારા અને મહેસૂલ સેવાઓ.",
    },
    icon: "MapPin",
    displayOrder: 8,
    status: "published",
  },
];

async function seedCategories() {
  const connected = await connectDatabase();
  if (!connected) {
    console.error("Cannot seed categories without a valid MONGODB_URI.");
    process.exit(1);
  }

  try {
    for (const cat of CORE_CATEGORIES) {
      await Category.findOneAndUpdate({ slug: cat.slug }, cat, {
        upsert: true,
        new: true,
      });
    }
    console.log(`Seeded ${CORE_CATEGORIES.length} categories successfully.`);
  } finally {
    await disconnectDatabase();
  }
}

if (require.main === module) {
  seedCategories().catch((err) => {
    console.error("Category seeding failed:", err.message);
    process.exit(1);
  });
}

module.exports = { CORE_CATEGORIES, seedCategories };
