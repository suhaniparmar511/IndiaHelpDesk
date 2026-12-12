const express = require("express");
const { z } = require("zod");
const categoryController = require("../controllers/categoryController");
const validate = require("../middleware/validate");
const { authenticate, authorize, optionalAuth } = require("../middleware/auth");
const { ADMIN_ROLES } = require("../constants");
const { objectIdSchema } = require("../validators/commonSchemas");
const {
  createCategorySchema,
  updateCategorySchema,
} = require("../validators/categoryValidators");

const router = express.Router();
const idParamSchema = z.object({ id: objectIdSchema });

router.get("/", optionalAuth, categoryController.list);
router.get("/:slug", optionalAuth, categoryController.getBySlug);

router.post(
  "/",
  authenticate,
  authorize(...ADMIN_ROLES),
  validate(createCategorySchema),
  categoryController.create
);
router.put(
  "/:id",
  authenticate,
  authorize(...ADMIN_ROLES),
  validate(idParamSchema, "params"),
  validate(updateCategorySchema),
  categoryController.update
);
router.delete(
  "/:id",
  authenticate,
  authorize(...ADMIN_ROLES),
  validate(idParamSchema, "params"),
  categoryController.remove
);

module.exports = router;
