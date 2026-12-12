const readline = require("node:readline");
const bcrypt = require("bcryptjs");
const { connectDatabase, disconnectDatabase } = require("../src/config/database");
const Admin = require("../src/models/Admin");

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

async function createInitialAdmin() {
  const connected = await connectDatabase();
  if (!connected) {
    console.error("Cannot create admin without a valid MONGODB_URI.");
    process.exit(1);
  }

  try {
    const existingAdmin = await Admin.findOne();
    if (existingAdmin) {
      console.log(
        `An admin account already exists in 'admins' (${existingAdmin.email}). Skipping automatic creation.`
      );
      return;
    }

    const name = process.env.ADMIN_NAME || (await prompt("Admin Name: "));
    const email = (
      process.env.ADMIN_EMAIL || (await prompt("Admin Email: "))
    ).toLowerCase();
    const password =
      process.env.ADMIN_PASSWORD ||
      (await prompt("Admin Password (min 8 chars): "));

    if (!name || !email || !password || password.length < 8) {
      throw new Error(
        "Valid name, email, and password (min 8 characters) are required."
      );
    }

    const existingEmail = await Admin.findOne({ email });
    if (existingEmail) {
      console.log(`An admin with email '${email}' already exists in 'admins'.`);
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const admin = await Admin.create({
      name,
      email,
      passwordHash,
      status: "active",
    });

    console.log(
      `Initial admin account created in 'admins': ${admin.email} (${admin._id})`
    );
  } finally {
    await disconnectDatabase();
  }
}

createInitialAdmin().catch((err) => {
  console.error("Failed to create initial admin:", err.message);
  process.exit(1);
});
