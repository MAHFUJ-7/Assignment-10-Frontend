import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, authDb } from "@/lib/auth";
import { normalizeRole } from "@/lib/constants";

export async function getServerUser() {
  const session = await auth.api
    .getSession({ headers: await headers() })
    .catch(() => null);

  const email = session?.user?.email?.toLowerCase();
  if (!email) return null;

  try {
    const user = await authDb.collection("users").findOne({ email });
    if (!user) return null;
    return {
      id: String(user._id),
      name: user.name || "User",
      email,
      image: user.image || "",
      role: normalizeRole(user.role),
      status: user.status || "active",
      bloodGroup: user.bloodGroup || "",
      district: user.district || "",
      upazila: user.upazila || "",
    };
  } catch (error) {
    console.error("Failed to load server user:", error.message);
    return null;
  }
}

export async function requireUser(callbackUrl = "/dashboard") {
  const user = await getServerUser();
  if (!user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  if (user.status !== "active") {
    redirect(`/login?error=blocked&callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  return user;
}

export async function requireRole(allowedRoles, callbackUrl = "/dashboard") {
  const user = await requireUser(callbackUrl);
  if (!allowedRoles.includes(user.role)) {
    redirect("/dashboard");
  }
  return user;
}
