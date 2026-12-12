const express = require("express");
const authController = require("../controllers/authController");
const validate = require("../middleware/validate");
const {
  authenticate,
  authenticateAdmin,
  authenticateUser,
} = require("../middleware/auth");
const { authLimiter } = require("../middleware/rateLimiters");
const {
  loginSchema,
  registerSchema,
} = require("../validators/authValidators");

const router = express.Router();

// Separated User Authentication Routes (queries ONLY `users` collection)
router.post(
  "/user/register",
  authLimiter,
  validate(registerSchema),
  authController.registerUser
);
router.post(
  "/user/login",
  authLimiter,
  validate(loginSchema),
  authController.loginUser
);
router.post("/user/logout", authController.logout);
router.get("/user/me", authenticateUser, authController.getMe);

// Separated Admin Authentication Routes (queries ONLY `admins` collection)
router.post(
  "/admin/login",
  authLimiter,
  validate(loginSchema),
  authController.loginAdmin
);
router.post("/admin/logout", authController.logout);
router.get("/admin/me", authenticateAdmin, authController.getMe);

// Standard aliases (user registration/login only; never exposes admin login)
router.post(
  "/register",
  authLimiter,
  validate(registerSchema),
  authController.registerUser
);
router.post(
  "/login",
  authLimiter,
  validate(loginSchema),
  authController.loginUser
);
router.post("/logout", authController.logout);
router.get("/me", authenticate, authController.getMe);

module.exports = router;
