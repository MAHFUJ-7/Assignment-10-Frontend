import ProfileClient from "@/components/dashboard/ProfileClient";
import { requireUser } from "@/lib/server-auth";

export const metadata = {
  title: "My Profile",
};

export default async function ProfilePage() {
  const user = await requireUser("/dashboard/profile");
  return <ProfileClient initialUser={user} />;
}
