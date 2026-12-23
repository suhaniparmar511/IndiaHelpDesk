const express = require("express");
const { z } = require("zod");
const adminController = require("../controllers/adminController");
const adminAiController = require("../controllers/adminAiController");
const serviceController = require("../controllers/serviceController");
const schemeController = require("../controllers/schemeController");
const validate = require("../middleware/validate");
const { authenticateAdmin } = require("../middleware/auth");
const {
  objectIdSchema,
  statusUpdateSchema,
  verificationUpdateSchema,
} = require("../validators/commonSchemas");
const {
  createServiceSchema,
  updateServiceSchema,
} = require("../validators/serviceValidators");
const {
  createSchemeSchema,
  updateSchemeSchema,
} = require("../validators/schemeValidators");
const {
  registerSchema,
  updateUserStatusSchema,
} = require("../validators/authValidators");

const router = express.Router();
const idParamSchema = z.object({ id: objectIdSchema });

router.use(authenticateAdmin);

router.get("/dashboard/stats", adminController.getStats);
router.get("/dashboard/content-overview", adminController.getContentOverview);
router.get("/dashboard/monthly-growth", adminController.getMonthlyGrowth);
router.get(
  "/dashboard/category-distribution",
  adminController.getCategoryDistribution
);
router.get("/dashboard/state-distribution", adminController.getStateDistribution);
router.get(
  "/dashboard/verification-status",
  adminController.getVerificationStatus
);
router.get("/dashboard/recent-activity", adminController.getRecentActivity);
router.get("/dashboard/recent-content", adminController.getRecentContent);

router.get("/admins", adminController.listAdmins);
router.post("/admins", validate(registerSchema), adminController.createAdmin);
router.delete(
  "/admins/:id",
  validate(idParamSchema, "params"),
  adminController.removeAdmin
);

router.get("/users", adminController.listUsers);
router.patch(
  "/users/:id/status",
  validate(idParamSchema, "params"),
  validate(updateUserStatusSchema),
  adminController.updateUserStatus
);

// Admin Services CMS aliases (/api/admin/services/*)
router.get("/services", serviceController.list);
router.post("/services/bulk-import", serviceController.bulkImport);
router.get("/services/:id", validate(idParamSchema, "params"), serviceController.getById);
router.post("/services", validate(createServiceSchema), serviceController.create);
router.put(
  "/services/:id",
  validate(idParamSchema, "params"),
  validate(updateServiceSchema),
  serviceController.update
);
router.patch(
  "/services/:id/status",
  validate(idParamSchema, "params"),
  validate(statusUpdateSchema),
  serviceController.updateStatus
);
router.patch(
  "/services/:id/verification",
  validate(idParamSchema, "params"),
  validate(verificationUpdateSchema),
  serviceController.updateVerification
);
router.delete("/services/:id", validate(idParamSchema, "params"), serviceController.remove);

// Admin Schemes CMS aliases (/api/admin/schemes/*)
router.get("/schemes", schemeController.list);
router.get("/schemes/:id", validate(idParamSchema, "params"), schemeController.getById);
router.post("/schemes", validate(createSchemeSchema), schemeController.create);
router.put(
  "/schemes/:id",
  validate(idParamSchema, "params"),
  validate(updateSchemeSchema),
  schemeController.update
);
router.patch(
  "/schemes/:id/status",
  validate(idParamSchema, "params"),
  validate(statusUpdateSchema),
  schemeController.updateStatus
);
router.patch(
  "/schemes/:id/verification",
  validate(idParamSchema, "params"),
  validate(verificationUpdateSchema),
  schemeController.updateVerification
);
router.delete("/schemes/:id", validate(idParamSchema, "params"), schemeController.remove);

// Admin AI Knowledge & Config Management (/api/admin/ai/*)
const aiConfigUpdateSchema = z.object({
  enabled: z.boolean().optional(),
  supportedLanguages: z.array(z.enum(["en", "hi", "gu"])).min(1).optional(),
  responseLength: z.enum(["concise", "standard", "detailed"]).optional(),
  retrievalLimit: z.number().int().min(1).max(12).optional(),
  confidenceThreshold: z.number().min(0).max(1).optional(),
  suggestedQuestions: z.array(z.string().trim().min(2).max(200)).max(12).optional(),
});

router.get("/ai/stats", adminAiController.getStats);
router.get("/ai/index-status", adminAiController.getIndexStatus);
router.post("/ai/reindex", adminAiController.reindex);
router.get("/ai/config", adminAiController.getConfig);
router.put("/ai/config", validate(aiConfigUpdateSchema), adminAiController.updateConfig);
router.get("/ai/feedback", adminAiController.listFeedback);

module.exports = router;
