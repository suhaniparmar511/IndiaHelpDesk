const Category = require("../models/Category");
const Service = require("../models/Service");
const Scheme = require("../models/Scheme");
const AppError = require("../utils/AppError");
const { ADMIN_ROLES } = require("../constants");
const { serializeCategory } = require("./serializer");
const { recordAdminLog } = require("./adminLogService");

async function listCategories({ lang = "en", status, user, raw = false }) {
  const isAdmin = user && ADMIN_ROLES.includes(user.role);
  const canRaw = Boolean(isAdmin && raw);
  const filter = {};
  if (isAdmin && status) {
    filter.status = status;
  } else if (!isAdmin) {
    filter.status = "published";
    filter.isActive = { $ne: false };
  }

  const docs = await Category.find(filter).sort({ displayOrder: 1, createdAt: 1 });

  const serviceMatch = isAdmin ? {} : { status: "published" };
  const schemeMatch = isAdmin ? {} : { status: "published" };

  const [serviceCounts, schemeCounts] = await Promise.all([
    Service.aggregate([
      { $match: serviceMatch },
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]),
    Scheme.aggregate([
      { $match: schemeMatch },
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]),
  ]);

  const serviceCountMap = new Map(
    serviceCounts.map((row) => [String(row._id), row.count])
  );
  const schemeCountMap = new Map(
    schemeCounts.map((row) => [String(row._id), row.count])
  );

  return docs.map((doc) => {
    const obj = doc.toObject();
    obj.serviceCount = serviceCountMap.get(String(doc._id)) || 0;
    obj.schemeCount = schemeCountMap.get(String(doc._id)) || 0;
    return serializeCategory(obj, lang, canRaw);
  });
}

async function getCategoryBySlug({ slug, lang = "en", user }) {
  const isAdmin = user && ADMIN_ROLES.includes(user.role);
  const filter = { slug };
  if (!isAdmin) {
    filter.status = "published";
    filter.isActive = { $ne: false };
  }

  const doc = await Category.findOne(filter);
  if (!doc) {
    throw new AppError("Category not found", 404);
  }
  const obj = doc.toObject();
  const countFilter = { category: doc._id };
  if (!isAdmin) countFilter.status = "published";
  obj.serviceCount = await Service.countDocuments(countFilter);
  return serializeCategory(obj, lang);
}

async function createCategory(data, adminUser) {
  const doc = await Category.create(data);
  await recordAdminLog({
    adminId: adminUser._id,
    action: "CREATE",
    entityType: "Category",
    entityId: doc._id,
    description: `Created category '${doc.slug}'`,
  });
  return serializeCategory(doc, "en");
}

async function updateCategory(id, data, adminUser) {
  const doc = await Category.findByIdAndUpdate(id, data, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!doc) {
    throw new AppError("Category not found", 404);
  }
  await recordAdminLog({
    adminId: adminUser._id,
    action: "UPDATE",
    entityType: "Category",
    entityId: doc._id,
    description: `Updated category '${doc.slug}'`,
  });
  return serializeCategory(doc, "en");
}

async function deleteCategory(id, adminUser) {
  const [serviceCount, schemeCount] = await Promise.all([
    Service.countDocuments({ category: id }),
    Scheme.countDocuments({ category: id }),
  ]);

  if (serviceCount > 0 || schemeCount > 0) {
    throw new AppError(
      `Cannot delete category: ${serviceCount} service(s) and ${schemeCount} scheme(s) are still assigned to it.`,
      409
    );
  }

  const doc = await Category.findByIdAndDelete(id);
  if (!doc) {
    throw new AppError("Category not found", 404);
  }
  await recordAdminLog({
    adminId: adminUser._id,
    action: "DELETE",
    entityType: "Category",
    entityId: doc._id,
    description: `Deleted category '${doc.slug}'`,
  });
  return { id: doc._id, slug: doc.slug };
}

module.exports = {
  listCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
};
