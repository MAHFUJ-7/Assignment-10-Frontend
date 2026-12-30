import AllUsersClient from "@/components/dashboard/AllUsersClient";
import { requireRole } from "@/lib/server-auth";

export const metadata = {
  title: "All Users",
};

export default async function AllUsersPage() {
  const user = await requireRole(["admin"], "/dashboard/all-users");
  return <AllUsersClient currentUserEmail={user.email} />;
}
