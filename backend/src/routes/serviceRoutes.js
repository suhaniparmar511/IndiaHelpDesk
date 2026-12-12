const express = require("express");
const { z } = require("zod");
const serviceController = require("../controllers/serviceController");
const validate = require("../middleware/validate");
const { authenticate, authorize, optionalAuth } = require("../middleware/auth");
const { ADMIN_ROLES } = require("../constants");
const {
  objectIdSchema,
  statusUpdateSchema,
  verificationUpdateSchema,
} = require("../validators/commonSchemas");
const {
  createServiceSchema,
  updateServiceSchema,
} = require("../validators/serviceValidators");

const router = express.Router();
const idParamSchema = z.object({ id: objectIdSchema });

router.get("/", optionalAuth, serviceController.list);
router.get("/categories", serviceController.getCategories);
router.get("/featured", serviceController.getFeatured);
router.get(
  "/category/:categorySlug",
  optionalAuth,
  serviceController.getByCategorySlug
);
router.get(
  "/id/:id",
  optionalAuth,
  validate(idParamSchema, "params"),
  serviceController.getById
);
router.get("/:slug", optionalAuth, serviceController.getBySlug);

router.post(
  "/",
  authenticate,
  authorize(...ADMIN_ROLES),
  validate(createServiceSchema),
  serviceController.create
);
router.put(
  "/:id",
  authenticate,
  authorize(...ADMIN_ROLES),
  validate(idParamSchema, "params"),
  validate(updateServiceSchema),
  serviceController.update
);
router.patch(
  "/:id/status",
  authenticate,
  authorize(...ADMIN_ROLES),
  validate(idParamSchema, "params"),
  validate(statusUpdateSchema),
  serviceController.updateStatus
);
router.patch(
  "/:id/verification",
  authenticate,
  authorize(...ADMIN_ROLES),
  validate(idParamSchema, "params"),
  validate(verificationUpdateSchema),
  serviceController.updateVerification
);
router.delete(
  "/:id",
  authenticate,
  authorize(...ADMIN_ROLES),
  validate(idParamSchema, "params"),
  serviceController.remove
);

module.exports = router;
