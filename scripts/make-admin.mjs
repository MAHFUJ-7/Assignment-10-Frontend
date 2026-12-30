/**
 * Promote an existing Hemora user to admin.
 *
 * Usage (from the client/ directory):
 *   npm run make-admin -- someone@example.com
 *   # or: node --env-file=.env.local scripts/make-admin.mjs someone@example.com
 *
 * The user must have registered through the app already. Their existing
 * sessions stay valid, and the Express API re-reads the role from MongoDB on
 * every request, so admin permissions take effect immediately.
 */
import { authDb, authMongoClient } from "../src/lib/auth.js";

const email = String(process.argv[2] || "").trim().toLowerCase();

if (!email) {
  console.error("Usage: npm run make-admin -- <email-address>");
  process.exit(1);
}

async function main() {
  await authMongoClient.connect();
  const users = authDb.collection("users");
  const user = await users.findOne({ email });

  if (!user) {
    console.error(`No Hemora account found for ${email}. Ask them to register first.`);
    process.exitCode = 1;
    return;
  }

  if (user.status === "blocked") {
    console.error(`${email} is currently blocked. Unblock them from the admin dashboard first.`);
    process.exitCode = 1;
    return;
  }

  if (user.role === "admin") {
    console.log(`${email} is already an admin. Nothing to change.`);
    return;
  }

  await users.updateOne(
    { _id: user._id },
    { $set: { role: "admin", updatedAt: new Date() } },
  );
  console.log(`✔ ${user.name || email} (${email}) is now an admin.`);
  console.log("  They can sign out and back in, or simply refresh — permissions apply immediately.");
}

main()
  .catch((error) => {
    console.error("Could not promote user:", error?.message || error);
    process.exitCode = 1;
  })
  .finally(async () => {
    try {
      await authMongoClient.close();
    } catch {
      // ignore
    }
  });
