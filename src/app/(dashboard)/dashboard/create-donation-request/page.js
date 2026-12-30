import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import RequestForm from "@/components/requests/RequestForm";
import { requireUser } from "@/lib/server-auth";

export const metadata = {
  title: "Create Donation Request",
};

export default async function CreateDonationRequestPage() {
  const user = await requireUser("/dashboard/create-donation-request");
  const backHref =
    user.role === "donor" ? "/dashboard/my-donation-requests" : "/dashboard/all-blood-donation-request";

  return (
    <div className="dashboard-page">
      <PageHeader
        eyebrow="New request"
        title="Create a donation request"
        description="Share the patient's blood group, hospital and schedule. Verified donors nearby will be able to see it and pledge to donate."
        actions={
          <Link href={backHref} className="btn btn-outline btn-sm">
            <ArrowLeft className="h-4 w-4" />
            Back to requests
          </Link>
        }
      />
      <RequestForm mode="create" user={user} />
    </div>
  );
}
