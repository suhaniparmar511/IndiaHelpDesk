require("dotenv").config({
  path: require("node:path").resolve(__dirname, "../.env"),
});
const { connectDatabase, disconnectDatabase } = require("../src/config/database");
const Category = require("../src/models/Category");
const Service = require("../src/models/Service");
const Scheme = require("../src/models/Scheme");
const Geography = require("../src/models/Geography");
const INDIA_GEOGRAPHY = require("../src/data/indiaGeography");
const CATEGORIES_20 = require("./allIndiaCatalog/categories20");
const SERVICES_BATCH_1 = require("./allIndiaCatalog/servicesBatch1");

// Safe mapping from legacy 15-category slugs to the new 20-category slugs
// so existing Gujarat services and schemes are preserved without data loss.
const LEGACY_CATEGORY_MAP = {
  "aadhaar-and-identity": "aadhaar-identity",
  "identity-and-tax": "aadhaar-identity",
  certificates: "certificates-civil-registration",
  agriculture: "agriculture-farmer-services",
  "education-and-scholarships": "education-scholarships",
  health: "health-medical",
  "health-and-welfare": "health-medical",
  "women-and-children": "women-child-welfare",
  "senior-citizens": "pension-senior-citizens",
  "disability-welfare": "disability-welfare",
  "employment-and-government-jobs": "employment-government-jobs",
  "jobs-and-employment": "employment-government-jobs",
  "business-and-finance": "business-startup",
  housing: "housing-rural-development",
  "land-and-property": "land-property-legal",
  transport: "driving-licence-transport",
  "driving-and-transport": "driving-licence-transport",
  "food-and-ration": "food-public-distribution",
  "social-welfare": "digital-government-citizen-services",
  "government-schemes": "digital-government-citizen-services",
};

async function runMigration() {
  const connected = await connectDatabase();
  if (!connected) {
    console.error("[migrate:all-india] Failed to connect to MongoDB.");
    process.exit(1);
  }

  try {
    console.log("[migrate:all-india] 1. Upserting 20 canonical categories...");
    const categoryIdBySlug = new Map();
    for (const catData of CATEGORIES_20) {
      const doc = await Category.findOneAndUpdate(
        { slug: catData.slug },
        { $set: catData },
        { upsert: true, returnDocument: "after", runValidators: true }
      );
      categoryIdBySlug.set(catData.slug, doc._id);
    }

    console.log(
      "[migrate:all-india] 2. Reassigning any legacy category references (preserving all existing records)..."
    );
    let reassignedServices = 0;
    let reassignedSchemes = 0;
    for (const [oldSlug, newSlug] of Object.entries(LEGACY_CATEGORY_MAP)) {
      if (oldSlug === newSlug) continue;
      const oldCat = await Category.findOne({ slug: oldSlug });
      const newCatId = categoryIdBySlug.get(newSlug);
      if (oldCat && newCatId) {
        const sRes = await Service.updateMany(
          { category: oldCat._id },
          { $set: { category: newCatId } }
        );
        const scRes = await Scheme.updateMany(
          { category: oldCat._id },
          { $set: { category: newCatId } }
        );
        reassignedServices += sRes.modifiedCount || 0;
        reassignedSchemes += scRes.modifiedCount || 0;
        await Category.updateOne(
          { _id: oldCat._id },
          { $set: { status: "archived", isActive: false } }
        );
      }
    }

    console.log("[migrate:all-india] 3. Upserting 28 States + 8 Union Territories...");
    for (const geo of INDIA_GEOGRAPHY) {
      await Geography.findOneAndUpdate(
        { slug: geo.slug },
        { $set: { ...geo, isActive: true } },
        { upsert: true, returnDocument: "after" }
      );
    }

    console.log("[migrate:all-india] 4. Upserting verified All-India baseline services...");
    let insertedOrUpdated = 0;
    for (const svc of SERVICES_BATCH_1) {
      const categoryId = categoryIdBySlug.get(svc.categorySlug);
      if (!categoryId) {
        console.warn(`Skipping ${svc.slug}: unknown categorySlug ${svc.categorySlug}`);
        continue;
      }
      const { categorySlug: _omit, ...rest } = svc;
      await Service.findOneAndUpdate(
        { slug: svc.slug },
        {
          $set: {
            ...rest,
            category: categoryId,
            publishedAt: new Date(),
            lastVerifiedAt: new Date(),
          },
        },
        { upsert: true, returnDocument: "after", runValidators: true }
      );
      insertedOrUpdated += 1;
    }

    console.log("[migrate:all-india] Completed successfully:", {
      categoriesUpserted: CATEGORIES_20.length,
      geographyRegionsUpserted: INDIA_GEOGRAPHY.length,
      reassignedServices,
      reassignedSchemes,
      servicesUpserted: insertedOrUpdated,
    });
  } finally {
    await disconnectDatabase();
  }
}

runMigration().catch((err) => {
  console.error("[migrate:all-india] Migration failed:", err);
  process.exit(1);
});
