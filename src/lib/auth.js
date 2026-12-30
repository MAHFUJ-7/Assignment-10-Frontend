import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { MongoClient, ObjectId } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const uri =
  process.env.BETTER_AUTH_MONGODB_URI ||
  process.env.AUTH_MONGODB_URI ||
  process.env.MONGODB_URI;

if (!uri) {
  throw new Error("Missing BETTER_AUTH_MONGODB_URI in the client environment.");
}

const client = new MongoClient(uri);
const db = client.db(process.env.BETTER_AUTH_DB_NAME || "hemora");

export { db as authDb, client as authMongoClient };

function buildTrustedOrigins() {
  const configured = [
    process.env.BETTER_AUTH_TRUSTED_ORIGINS,
    process.env.BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_APP_URL,
  ]
    .filter(Boolean)
    .flatMap((value) => value.split(","))
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  const origins = new Set(configured);
  if (process.env.NODE_ENV !== "production") {
    ["http://localhost:3000", "http://localhost:3100", "http://127.0.0.1:3000"].forEach(
      (origin) => origins.add(origin),
    );
  }
  return [...origins];
}

export const auth = betterAuth({
  baseURL:
    process.env.BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
    "http://localhost:3000",
  trustedOrigins: buildTrustedOrigins(),
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, { client, usePlural: true, transaction: false }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "donor",
        input: false,
      },
      status: {
        type: "string",
        required: false,
        defaultValue: "active",
        input: false,
      },
      bloodGroup: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      district: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      upazila: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: {
            ...user,
            role: "donor",
            status: "active",
          },
        }),
      },
    },
    session: {
      create: {
        before: async (session) => {
          try {
            const userId = session.userId;
            const filter = ObjectId.isValid(String(userId))
              ? { _id: new ObjectId(String(userId)) }
              : { _id: userId };
            const user = await db.collection("users").findOne(filter, {
              projection: { status: 1 },
            });
            if (user?.status === "blocked") {
              throw new APIError("FORBIDDEN", {
                message:
                  "Your account has been blocked. Please contact the Hemora support team.",
              });
            }
          } catch (error) {
            if (error instanceof APIError) throw error;
            console.error("Blocked-user session check failed:", error.message);
          }
        },
      },
    },
  },
});
