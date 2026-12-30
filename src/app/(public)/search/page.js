import DonorSearchClient from "@/components/public/DonorSearchClient";

export const metadata = {
  title: "Find Donors",
  description:
    "Search verified blood donors across Bangladesh by blood group, district and upazila. Contact matching donors directly.",
};

export default function SearchDonorsPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-[#eadfd7]/70 bg-[#f5ece4]">
        <div className="pointer-events-none absolute inset-0 bg-grid-soft opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="pointer-events-none absolute -left-16 top-0 h-72 w-72 rounded-full bg-coral/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-3xl">
            <span className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-coral" />
              Donor directory
            </span>
            <h1 className="section-title mt-4 text-4xl sm:text-5xl lg:text-[3.4rem]">
              Find a donor near you, by blood group and location.
            </h1>
            <p className="section-copy mt-5 max-w-2xl text-base">
              Hemora&apos;s donor directory covers all 64 districts of Bangladesh. Search by blood
              group, district and upazila to find active donors who can help — results only appear
              after you search.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <DonorSearchClient />
      </section>
    </>
  );
}
