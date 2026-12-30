import RequestDetailsClient from "@/components/requests/RequestDetailsClient";
import { requireUser } from "@/lib/server-auth";

export const metadata = {
  title: "Donation Request Details",
};

export default async function DonationRequestDetailsPage({ params }) {
  const { id } = await params;
  await requireUser(`/donation-requests/${id}`);
  return <RequestDetailsClient id={id} />;
}
