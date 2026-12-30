import OverviewClient from "@/components/dashboard/OverviewClient";
import { requireUser } from "@/lib/server-auth";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  return <OverviewClient user={user} />;
}
