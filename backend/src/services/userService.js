const User = require("../models/User");
const AppError = require("../utils/AppError");
const { sanitizeUser } = require("./authService");

async function getUserProfile(userId) {
  const user = await User.findById(userId).select("-passwordHash");
  if (!user) {
    throw new AppError("User profile not found", 404);
  }
  return sanitizeUser(user);
}

async function updateUserProfile(userId, { name, preferredLanguage }) {
  const update = {};
  if (name !== undefined) {
    update.name = name;
  }
  if (preferredLanguage !== undefined) {
    update.preferredLanguage = preferredLanguage;
  }

  const user = await User.findByIdAndUpdate(userId, update, {
    returnDocument: "after",
    runValidators: true,
  }).select("-passwordHash");

  if (!user) {
    throw new AppError("User profile not found", 404);
  }

  return sanitizeUser(user);
}

module.exports = {
  getUserProfile,
  updateUserProfile,
};
