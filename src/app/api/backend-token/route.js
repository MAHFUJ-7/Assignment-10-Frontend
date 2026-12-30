import { headers } from "next/headers";
import jwt from "jsonwebtoken";
import { auth, authDb } from "@/lib/auth";
import { normalizeRole } from "@/lib/constants";

export const runtime = "nodejs";

export async function POST() {
  const session = await auth.api
    .getSession({ headers: await headers() })
    .catch(() => null);

  const email = session?.user?.email?.toLowerCase();
  if (!email) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  let user;
  try {
    user = await authDb.collection("users").findOne({ email });
  } catch {
    return Response.json({ message: "Database unavailable" }, { status: 503 });
  }

  if (!user) {
    return Response.json({ message: "Account no longer exists" }, { status: 401 });
  }
  if ((user.status || "active") !== "active") {
    return Response.json(
      { message: "Your account has been blocked. Please contact support." },
      { status: 403 },
    );
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return Response.json({ message: "JWT_SECRET is not configured" }, { status: 500 });
  }

  const role = normalizeRole(user.role);
  const token = jwt.sign(
    {
      uid: String(user._id),
      email,
      name: user.name || "User",
      role,
    },
    secret,
    {
      expiresIn: "1d",
      issuer: process.env.JWT_ISSUER || "hemora:auth",
      audience: process.env.JWT_AUDIENCE || "hemora:api",
    },
  );

  return Response.json({ token, role, status: user.status || "active" });
}
