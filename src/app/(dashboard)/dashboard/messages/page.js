import MessagesClient from "@/components/dashboard/MessagesClient";
import { requireRole } from "@/lib/server-auth";

export const metadata = {
  title: "Contact Messages",
};

export default async function MessagesPage() {
  await requireRole(["admin"], "/dashboard/messages");
  return <MessagesClient />;
}
