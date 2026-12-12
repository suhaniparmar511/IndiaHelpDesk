const jwt = require("jsonwebtoken");
const env = require("../config/env");
const Admin = require("../models/Admin");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return null;
  }
  return header.slice(7).trim();
}

function verifyToken(token) {
  if (!env.jwtSecret) {
    throw new AppError("JWT configuration is missing on server", 500);
  }

  try {
    return jwt.verify(token, env.jwtSecret);
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      throw new AppError("Authentication token expired", 401);
    }
    throw new AppError("Invalid authentication token", 401);
  }
}

async function loadAccountByType(sub, accountType) {
  if (accountType === "admin") {
    const admin = await Admin.findById(sub).select("-passwordHash");
    if (!admin) return null;
    admin.role = "admin";
    return admin;
  }
  if (accountType === "user") {
    const user = await User.findById(sub).select("-passwordHash");
    if (!user) return null;
    user.role = "user";
    return user;
  }
  return null;
}

const authenticate = asyncHandler(async (req, _res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    throw new AppError("Authentication required", 401);
  }

  const decoded = verifyToken(token);
  const accountType = decoded.accountType || decoded.role;
  const account = await loadAccountByType(decoded.sub, accountType);

  if (!account) {
    throw new AppError("Authenticated account no longer exists", 401);
  }
  if (account.status !== "active") {
    throw new AppError("User account is suspended", 403);
  }

  req.user = account;
  req.accountType = accountType;
  next();
});

const authenticateUser = asyncHandler(async (req, _res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    throw new AppError("Authentication required", 401);
  }

  const decoded = verifyToken(token);
  const accountType = decoded.accountType || decoded.role;
  if (accountType !== "user") {
    throw new AppError("Forbidden: user account required", 403);
  }

  const user = await loadAccountByType(decoded.sub, "user");
  if (!user) {
    throw new AppError("Authenticated user no longer exists", 401);
  }
  if (user.status !== "active") {
    throw new AppError("User account is suspended", 403);
  }

  req.user = user;
  req.accountType = "user";
  next();
});

const authenticateAdmin = asyncHandler(async (req, _res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    throw new AppError("Authentication required", 401);
  }

  const decoded = verifyToken(token);
  const accountType = decoded.accountType || decoded.role;
  if (accountType !== "admin") {
    throw new AppError("Forbidden: insufficient permissions for this action", 403);
  }

  const admin = await loadAccountByType(decoded.sub, "admin");
  if (!admin) {
    throw new AppError("Authenticated admin no longer exists", 401);
  }
  if (admin.status !== "active") {
    throw new AppError("User account is suspended", 403);
  }

  req.user = admin;
  req.accountType = "admin";
  next();
});

const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractBearerToken(req);
  if (!token || !env.jwtSecret) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const accountType = decoded.accountType || decoded.role;
    const account = await loadAccountByType(decoded.sub, accountType);
    if (account && account.status === "active") {
      req.user = account;
      req.accountType = accountType;
    }
  } catch {
    // Ignore invalid/expired optional token on public routes
  }

  next();
});

function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user || !req.accountType) {
      return next(new AppError("Authentication required", 401));
    }
    if (!allowedRoles.includes(req.accountType)) {
      return next(
        new AppError("Forbidden: insufficient permissions for this action", 403)
      );
    }
    return next();
  };
}

module.exports = {
  authenticate,
  authenticateUser,
  authenticateAdmin,
  optionalAuth,
  authorize,
};
