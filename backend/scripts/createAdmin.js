// Creates an admin account, or resets its password if it exists.
// Run: npm run create-admin
// The password is typed here and hidden. It is never read from .env or the command line.
require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const ask = require("../utils/askHidden");
const { findAdmin, passwordProblem, setAdminPassword } = require("../utils/setAdminPassword");

async function run() {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error("Run this directly in a terminal.");
  }

  const uri =
    process.env.MONGO_URI ||
    (await ask("MongoDB connection string (hidden): ", { hidden: true })).trim();

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  } catch {
    // The original message could repeat part of the connection string.
    throw new Error("Could not connect. Check the connection string and Network Access in Atlas.");
  }
  console.log(`Connected to database "${mongoose.connection.name}" on ${mongoose.connection.host}`);

  const email = (await ask("Admin email: ")).trim().toLowerCase();
  if (!email.includes("@")) throw new Error("Enter a valid email.");

  const exists = await findAdmin(email);
  const question = exists
    ? "This admin exists. Reset the password? (yes/no): "
    : "No admin has this email. Create a NEW admin? (yes/no): ";
  if ((await ask(question)).trim().toLowerCase() !== "yes") {
    throw new Error("Cancelled. Nothing was changed.");
  }

  const password = await ask("New password, 12 characters or more (hidden): ", { hidden: true });
  const problem = passwordProblem(password);
  if (problem) throw new Error(problem);
  if (password !== (await ask("Type it again (hidden): ", { hidden: true }))) {
    throw new Error("The passwords do not match. Nothing was changed.");
  }

  await setAdminPassword(email, password);
  console.log(exists ? "Password changed." : "Admin created.");
}

run()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
