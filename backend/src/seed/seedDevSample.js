const env = require("../config/env");
const { connectDatabase, disconnectDatabase } = require("../config/database");
const Category = require("../models/Category");
const Service = require("../models/Service");
const Scheme = require("../models/Scheme");

async function seedDevSample() {
  if (env.nodeEnv === "production") {
    throw new Error("Refusing to seed fictional sample data in production.");
  }

  const connected = await connectDatabase();
  if (!connected) {
    console.error("Cannot seed dev sample data without MONGODB_URI.");
    process.exit(1);
  }

  try {
    const category = await Category.findOneAndUpdate(
      { slug: "dev-sample-category" },
      {
        name: {
          en: "[DEV SAMPLE] Citizen Services",
          hi: "[डेव सैंपल] नागरिक सेवाएँ",
          gu: "[ડેવ સેમ્પલ] નાગરિક સેવાઓ",
        },
        slug: "dev-sample-category",
        description: {
          en: "Fictional sample category for local development testing only.",
        },
        status: "draft",
      },
      { upsert: true, new: true }
    );

    await Service.findOneAndUpdate(
      { slug: "dev-sample-service" },
      {
        title: {
          en: "[DEV SAMPLE] Fictional Service Record",
          hi: "[डेव सैंपल] काल्पनिक सेवा रिकॉर्ड",
          gu: "[ડેવ સેમ્પલ] કાલ્પનિક સેવા રેકોર્ડ",
        },
        slug: "dev-sample-service",
        shortDescription: {
          en: "Fictional development sample record. Do not use in production.",
        },
        category: category._id,
        state: "Gujarat",
        serviceType: "state",
        status: "draft",
        verificationStatus: "unverified",
      },
      { upsert: true, new: true }
    );

    await Scheme.findOneAndUpdate(
      { slug: "dev-sample-scheme" },
      {
        name: {
          en: "[DEV SAMPLE] Fictional Scheme Record",
          hi: "[डेव सैंपल] काल्पनिक योजना रिकॉर्ड",
          gu: "[ડેવ સેમ્પલ] કાલ્પનિક યોજના રેકોર્ડ",
        },
        slug: "dev-sample-scheme",
        shortDescription: {
          en: "Fictional development sample scheme. Do not use in production.",
        },
        category: category._id,
        state: "All India",
        schemeType: "central",
        status: "draft",
        verificationStatus: "unverified",
      },
      { upsert: true, new: true }
    );

    console.log("Seeded fictional development sample records (status: draft, verificationStatus: unverified).");
  } finally {
    await disconnectDatabase();
  }
}

if (require.main === module) {
  seedDevSample().catch((err) => {
    console.error("Dev sample seeding failed:", err.message);
    process.exit(1);
  });
}

module.exports = { seedDevSample };
