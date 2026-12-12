const express = require("express");
const { z } = require("zod");
const feedbackController = require("../controllers/feedbackController");
const validate = require("../middleware/validate");
const { authenticate, authorize } = require("../middleware/auth");
const { ADMIN_ROLES } = require("../constants");
const { objectIdSchema } = require("../validators/commonSchemas");
const {
  createFeedbackSchema,
  updateFeedbackStatusSchema,
} = require("../validators/feedbackValidators");

const router = express.Router();
const idParamSchema = z.object({ id: objectIdSchema });

router.post("/", validate(createFeedbackSchema), feedbackController.submit);

router.get(
  "/",
  authenticate,
  authorize(...ADMIN_ROLES),
  feedbackController.list
);
router.patch(
  "/:id/status",
  authenticate,
  authorize(...ADMIN_ROLES),
  validate(idParamSchema, "params"),
  validate(updateFeedbackStatusSchema),
  feedbackController.updateStatus
);
router.delete(
  "/:id",
  authenticate,
  authorize(...ADMIN_ROLES),
  validate(idParamSchema, "params"),
  feedbackController.remove
);

module.exports = router;
