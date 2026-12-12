const express = require("express");
const { z } = require("zod");
const schemeController = require("../controllers/schemeController");
const validate = require("../middleware/validate");
const { authenticate, authorize, optionalAuth } = require("../middleware/auth");
const { ADMIN_ROLES } = require("../constants");
const {
  objectIdSchema,
  statusUpdateSchema,
  verificationUpdateSchema,
} = require("../validators/commonSchemas");
const {
  createSchemeSchema,
  updateSchemeSchema,
} = require("../validators/schemeValidators");

const router = express.Router();
const idParamSchema = z.object({ id: objectIdSchema });

router.get("/", optionalAuth, schemeController.list);
router.get("/categories", schemeController.getCategories);
router.get("/featured", schemeController.getFeatured);
router.get(
  "/category/:categorySlug",
  optionalAuth,
  schemeController.getByCategorySlug
);
router.get(
  "/id/:id",
  optionalAuth,
  validate(idParamSchema, "params"),
  schemeController.getById
);
router.get("/:slug", optionalAuth, schemeController.getBySlug);

router.post(
  "/",
  authenticate,
  authorize(...ADMIN_ROLES),
  validate(createSchemeSchema),
  schemeController.create
);
router.put(
  "/:id",
  authenticate,
  authorize(...ADMIN_ROLES),
  validate(idParamSchema, "params"),
  validate(updateSchemeSchema),
  schemeController.update
);
router.patch(
  "/:id/status",
  authenticate,
  authorize(...ADMIN_ROLES),
  validate(idParamSchema, "params"),
  validate(statusUpdateSchema),
  schemeController.updateStatus
);
router.patch(
  "/:id/verification",
  authenticate,
  authorize(...ADMIN_ROLES),
  validate(idParamSchema, "params"),
  validate(verificationUpdateSchema),
  schemeController.updateVerification
);
router.delete(
  "/:id",
  authenticate,
  authorize(...ADMIN_ROLES),
  validate(idParamSchema, "params"),
  schemeController.remove
);

module.exports = router;
