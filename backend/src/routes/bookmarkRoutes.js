const express = require("express");
const { z } = require("zod");
const bookmarkController = require("../controllers/bookmarkController");
const validate = require("../middleware/validate");
const { authenticateUser } = require("../middleware/auth");
const { objectIdSchema } = require("../validators/commonSchemas");
const { createBookmarkSchema } = require("../validators/bookmarkValidators");

const router = express.Router();
const idParamSchema = z.object({ id: objectIdSchema });

router.use(authenticateUser);

router.get("/", bookmarkController.list);
router.post("/", validate(createBookmarkSchema), bookmarkController.create);
router.delete(
  "/:id",
  validate(idParamSchema, "params"),
  bookmarkController.remove
);

module.exports = router;
