const mongoose = require("mongoose");
const { connectDatabase, disconnectDatabase } = require("../src/config/database");
const Admin = require("../src/models/Admin");

/**
 * Safely migrates any legacy admin records from the `users` collection
 * into the dedicated `admins` collection, preserving `_id` and `passwordHash`.
 *
 * Non-destructive by default: does NOT delete records from `users` unless
 * `--confirm-cleanup` is explicitly passed after verification.
 */
async function migrateAdmins() {
  const confirmCleanup = process.argv.includes("--confirm-cleanup");
  const connected = await connectDatabase();
  if (!connected) {
    console.error("Cannot migrate admins without a valid MONGODB_URI.");
    process.exit(1);
  }

  try {
    const usersCol = mongoose.connection.db.collection("users");
    const legacyAdmins = await usersCol.find({ role: "admin" }).toArray();

    console.log(`Found ${legacyAdmins.length} legacy admin record(s) in 'users'.`);

    let migratedCount = 0;
    let skippedCount = 0;

    for (const record of legacyAdmins) {
      const existingInAdmins = await Admin.findOne({
        $or: [{ _id: record._id }, { email: record.email }],
      });

      if (existingInAdmins) {
        console.log(
          `[skip] '${record.email}' already exists in 'admins' (${existingInAdmins._id}).`
        );
        skippedCount += 1;
        continue;
      }

      await Admin.collection.insertOne({
        _id: record._id,
        name: record.name,
        email: String(record.email).trim().toLowerCase(),
        passwordHash: record.passwordHash,
        status: record.status || "active",
        lastLoginAt: record.lastLoginAt || null,
        createdAt: record.createdAt || new Date(),
        updatedAt: record.updatedAt || new Date(),
      });

      const verified = await Admin.findById(record._id).select("+passwordHash");
      if (!verified || !verified.passwordHash) {
        throw new Error(`Verification failed after migrating '${record.email}'`);
      }

      console.log(
        `[migrated] '${verified.email}' -> 'admins' collection (${verified._id}), hash verified: ${verified.passwordHash.startsWith("$2")}`
      );
      migratedCount += 1;
    }

    if (confirmCleanup && legacyAdmins.length > 0) {
      const verifiedIds = [];
      for (const record of legacyAdmins) {
        const exists = await Admin.findById(record._id);
        if (exists) verifiedIds.push(record._id);
      }
      if (verifiedIds.length > 0) {
        const delResult = await usersCol.deleteMany({
          _id: { $in: verifiedIds },
          role: "admin",
        });
        console.log(
          `[cleanup] Removed ${delResult.deletedCount} verified legacy admin record(s) from 'users'.`
        );
      }
    } else if (legacyAdmins.length > 0) {
      console.log(
        "[note] Legacy admin record(s) preserved in 'users'. Run with --confirm-cleanup after verifying login if you want to remove the old copy from 'users'."
      );
    }

    console.log(
      `Migration summary: migrated=${migratedCount}, skipped=${skippedCount}`
    );
  } finally {
    await disconnectDatabase();
  }
}

migrateAdmins().catch((err) => {
  console.error("Admin migration failed:", err.message);
  process.exit(1);
});
