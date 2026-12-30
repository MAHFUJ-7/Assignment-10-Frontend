import { Suspense } from "react";
import SandboxPaymentClient from "@/components/funding/SandboxPaymentClient";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/server-auth";

export const metadata = {
  title: "Sandbox Checkout",
  description: "Complete a Hemora Care Fund contribution in sandbox demo mode.",
};

function SandboxFallback() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="mt-5 h-10 w-2/3 max-w-md" />
      <div className="mt-8 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <Skeleton className="h-[360px] rounded-[1.6rem]" />
        <Skeleton className="h-[360px] rounded-[1.6rem]" />
      </div>
    </div>
  );
}

export default async function SandboxPaymentPage() {
  const user = await requireUser("/payment/sandbox");
  return (
    <Suspense fallback={<SandboxFallback />}>
      <SandboxPaymentClient user={user} />
    </Suspense>
  );
}
