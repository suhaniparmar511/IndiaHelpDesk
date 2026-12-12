const express = require("express");
const { z } = require("zod");
const guideController = require("../controllers/guideController");
const validate = require("../middleware/validate");
const { authenticate, authorize, optionalAuth } = require("../middleware/auth");
const { ADMIN_ROLES } = require("../constants");
const { objectIdSchema } = require("../validators/commonSchemas");
const {
  createGuideSchema,
  updateGuideSchema,
} = require("../validators/guideValidators");

const router = express.Router();
const idParamSchema = z.object({ id: objectIdSchema });
const serviceIdParamSchema = z.object({ serviceId: objectIdSchema });

router.get("/", optionalAuth, guideController.list);
router.get(
  "/service/:serviceId",
  optionalAuth,
  validate(serviceIdParamSchema, "params"),
  guideController.getByServiceId
);
router.get(
  "/id/:id",
  optionalAuth,
  validate(idParamSchema, "params"),
  guideController.getById
);
router.get("/:slug", optionalAuth, guideController.getBySlug);

router.post(
  "/",
  authenticate,
  authorize(...ADMIN_ROLES),
  validate(createGuideSchema),
  guideController.create
);
router.put(
  "/:id",
  authenticate,
  authorize(...ADMIN_ROLES),
  validate(idParamSchema, "params"),
  validate(updateGuideSchema),
  guideController.update
);
router.delete(
  "/:id",
  authenticate,
  authorize(...ADMIN_ROLES),
  validate(idParamSchema, "params"),
  guideController.remove
);

module.exports = router;
