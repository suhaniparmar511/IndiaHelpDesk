const express = require("express");
const { z } = require("zod");
const sourceController = require("../controllers/sourceController");
const validate = require("../middleware/validate");
const { authenticate, authorize } = require("../middleware/auth");
const { ADMIN_ROLES } = require("../constants");
const {
  objectIdSchema,
  verificationUpdateSchema,
} = require("../validators/commonSchemas");
const {
  createSourceSchema,
  updateSourceSchema,
} = require("../validators/sourceValidators");

const router = express.Router();
const idParamSchema = z.object({ id: objectIdSchema });

router.get("/", sourceController.list);
router.get("/:id", validate(idParamSchema, "params"), sourceController.getById);

router.post(
  "/",
  authenticate,
  authorize(...ADMIN_ROLES),
  validate(createSourceSchema),
  sourceController.create
);
router.put(
  "/:id",
  authenticate,
  authorize(...ADMIN_ROLES),
  validate(idParamSchema, "params"),
  validate(updateSourceSchema),
  sourceController.update
);
router.patch(
  "/:id/verification",
  authenticate,
  authorize(...ADMIN_ROLES),
  validate(idParamSchema, "params"),
  validate(verificationUpdateSchema),
  sourceController.updateVerification
);
router.delete(
  "/:id",
  authenticate,
  authorize(...ADMIN_ROLES),
  validate(idParamSchema, "params"),
  sourceController.remove
);

module.exports = router;
