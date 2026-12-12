const { z } = require("zod");
const { SUPPORTED_LANGUAGES, USER_STATUSES } = require("../constants");

// Note: Public registration strictly disallows role selection (always 'user').
const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100),
  preferredLanguage: z.enum(SUPPORTED_LANGUAGES).optional().default("en"),
});

const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

const updateUserStatusSchema = z.object({
  status: z.enum(USER_STATUSES),
});

const updateUserProfileSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  preferredLanguage: z.enum(SUPPORTED_LANGUAGES).optional(),
});

module.exports = {
  registerSchema,
  loginSchema,
  updateUserStatusSchema,
  updateUserProfileSchema,
};
