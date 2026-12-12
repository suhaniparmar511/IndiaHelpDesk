const express = require("express");
const userController = require("../controllers/userController");
const validate = require("../middleware/validate");
const { authenticateUser } = require("../middleware/auth");
const { updateUserProfileSchema } = require("../validators/authValidators");

const router = express.Router();

router.use(authenticateUser);

router.get("/profile", userController.getProfile);
router.put(
  "/profile",
  validate(updateUserProfileSchema),
  userController.updateProfile
);

module.exports = router;
