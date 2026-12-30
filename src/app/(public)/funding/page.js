import FundingClient from "@/components/funding/FundingClient";
import { requireUser } from "@/lib/server-auth";

export const metadata = {
  title: "Hemora Care Fund",
  description:
    "Support the Hemora Care Fund — transparent, ledger-backed contributions for donor kits, emergency transport and district blood camps.",
};

export default async function FundingPage() {
  const user = await requireUser("/funding");
  return <FundingClient user={user} />;
}
