require("dotenv").config({
  path: require("node:path").resolve(__dirname, "../.env"),
});
const { connectDatabase, disconnectDatabase } = require("../src/config/database");
const Category = require("../src/models/Category");
const Service = require("../src/models/Service");
const Geography = require("../src/models/Geography");

(async () => {
  await connectDatabase();
  const cats = await Category.find({
    status: "published",
    isActive: { $ne: false },
  })
    .sort({ displayOrder: 1 })
    .lean();
  const svcs = await Service.find().lean();
  const geos = await Geography.find().lean();

  const summary = {
    totalCategories: cats.length,
    totalSubcategories: cats.reduce(
      (acc, c) => acc + (Array.isArray(c.subcategories) ? c.subcategories.length : 0),
      0
    ),
    totalGeo: geos.length,
    totalServices: svcs.length,
    published: svcs.filter((s) => s.status === "published").length,
    draft: svcs.filter((s) => s.status === "draft").length,
    archived: svcs.filter((s) => s.status === "archived").length,
    verified: svcs.filter((s) => s.verificationStatus === "verified").length,
    unverified: svcs.filter((s) => s.verificationStatus !== "verified").length,
    byLevel: svcs.reduce((a, s) => {
      const k = s.governmentLevel || "central";
      a[k] = (a[k] || 0) + 1;
      return a;
    }, {}),
    byState: svcs.reduce((a, s) => {
      const k = s.state || "All India";
      a[k] = (a[k] || 0) + 1;
      return a;
    }, {}),
    byCategory: cats.map((c) => ({
      slug: c.slug,
      name: c.name.en,
      count: svcs.filter(
        (s) => String(s.category) === String(c._id) && s.status === "published"
      ).length,
    })),
  };

  console.log(JSON.stringify(summary, null, 2));
  await disconnectDatabase();
})();
