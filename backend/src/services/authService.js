const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const User = require("../models/User");
const env = require("../config/env");
const AppError = require("../utils/AppError");

function signAuthToken(account, accountType) {
  if (!env.jwtSecret) {
    throw new AppError("JWT_SECRET is not configured on server", 500);
  }
  if (!["admin", "user"].includes(accountType)) {
    throw new AppError("Invalid account type for token signing", 500);
  }

  return jwt.sign(
    {
      sub: account._id.toString(),
      accountType,
      role: accountType,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: "user",
    authProvider: user.authProvider || "local",
    avatar: user.avatar || "",
    emailVerified: Boolean(user.emailVerified),
    preferredLanguage: user.preferredLanguage,
    status: user.status,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
  };
}

function sanitizeAdmin(admin) {
  return {
    id: admin._id,
    name: admin.name,
    email: admin.email,
    role: "admin",
    status: admin.status,
    lastLoginAt: admin.lastLoginAt,
    createdAt: admin.createdAt,
  };
}

async function registerUser({ name, email, password, preferredLanguage }) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError("An account with this email already exists", 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  // Public registration stores strictly in the users collection
  const user = await User.create({
    name,
    email: normalizedEmail,
    passwordHash,
    preferredLanguage: preferredLanguage || "en",
  });

  const token = signAuthToken(user, "user");
  return { user: sanitizeUser(user), token };
}

async function verifyCredentials(Model, { email, password }, accountLabel) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const account = await Model.findOne({ email: normalizedEmail }).select(
    "+passwordHash"
  );

  if (env.nodeEnv === "development") {
    console.info(`[auth:debug] ${accountLabel} login attempt`, {
      email: normalizedEmail,
      collection: Model.collection.name,
      accountFound: Boolean(account),
      status: account?.status || null,
      hasValidHash: Boolean(
        account?.passwordHash && account.passwordHash.startsWith("$2")
      ),
    });
  }

  if (!account) {
    throw new AppError("Invalid email or password", 401);
  }

  if (account.status !== "active") {
    throw new AppError("User account is suspended", 403);
  }

  if (account.authProvider === "google" && !account.passwordHash) {
    throw new AppError(
      "This account uses Google Sign-In. Please continue with Google.",
      401
    );
  }

  if (!account.passwordHash || !account.passwordHash.startsWith("$2")) {
    throw new AppError(
      "Account password requires reset by an administrator",
      401
    );
  }

  const isMatch = await bcrypt.compare(password, account.passwordHash);
  if (env.nodeEnv === "development") {
    console.info(`[auth:debug] ${accountLabel} bcrypt verification`, {
      email: normalizedEmail,
      passwordMatched: isMatch,
    });
  }

  if (!isMatch) {
    throw new AppError("Invalid email or password", 401);
  }

  account.lastLoginAt = new Date();
  await account.save();
  return account;
}

async function loginUser({ email, password }) {
  const user = await verifyCredentials(User, { email, password }, "user");
  const token = signAuthToken(user, "user");
  return { user: sanitizeUser(user), token };
}

async function loginAdmin({ email, password }) {
  const admin = await verifyCredentials(Admin, { email, password }, "admin");
  const token = signAuthToken(admin, "admin");
  return { user: sanitizeAdmin(admin), token };
}

module.exports = {
  registerUser,
  loginUser,
  loginAdmin,
  sanitizeUser,
  sanitizeAdmin,
  signAuthToken,
};
