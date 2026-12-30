import AllRequestsClient from "@/components/dashboard/AllRequestsClient";
import { requireRole } from "@/lib/server-auth";

export const metadata = {
  title: "All Blood Donation Requests",
};

export default async function AllBloodDonationRequestsPage() {
  const user = await requireRole(["admin", "volunteer"], "/dashboard/all-blood-donation-request");
  return <AllRequestsClient role={user.role} />;
}
