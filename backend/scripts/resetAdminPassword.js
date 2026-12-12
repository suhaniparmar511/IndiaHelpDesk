const readline = require("node:readline");
const bcrypt = require("bcryptjs");
const { connectDatabase, disconnectDatabase } = require("../src/config/database");
const Admin = require("../src/models/Admin");
const AdminLog = require("../src/models/AdminLog");

function prompt(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function resetAdminPassword() {
  const connected = await connectDatabase();
  if (!connected) {
    console.error("Cannot reset password without a valid MONGODB_URI.");
    process.exit(1);
  }

  try {
    const email = (
      process.env.ADMIN_EMAIL || (await prompt("Existing Admin Email: "))
    )
      .trim()
      .toLowerCase();
    const newPassword =
      process.env.ADMIN_NEW_PASSWORD ||
      (await prompt("New Admin Password (min 8 chars): "));

    if (!email || !newPassword || newPassword.length < 8) {
      throw new Error(
        "Valid admin email and new password (min 8 characters) are required."
      );
    }

    const admin = await Admin.findOne({ email }).select("+passwordHash");
    if (!admin) {
      throw new Error(`No admin account found in 'admins' for '${email}'.`);
    }

    admin.passwordHash = await bcrypt.hash(newPassword, 12);
    await admin.save();

    await AdminLog.create({
      admin: admin._id,
      action: "RESET_ADMIN_PASSWORD",
      entityType: "Admin",
      entityId: admin._id,
      description: `Reset password hash for admin '${admin.email}'`,
      timestamp: new Date(),
    });

    console.log(`Password updated securely in 'admins' for: ${admin.email}`);
  } finally {
    await disconnectDatabase();
  }
}

resetAdminPassword().catch((err) => {
  console.error("Failed to reset admin password:", err.message);
  process.exit(1);
});
