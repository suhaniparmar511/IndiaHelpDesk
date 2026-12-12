const AdminLog = require("../models/AdminLog");

async function recordAdminLog({
  adminId,
  action,
  entityType,
  entityId = undefined,
  description = "",
}) {
  if (!adminId) return null;
  return AdminLog.create({
    admin: adminId,
    action,
    entityType,
    entityId,
    description,
    timestamp: new Date(),
  });
}

module.exports = {
  recordAdminLog,
};
