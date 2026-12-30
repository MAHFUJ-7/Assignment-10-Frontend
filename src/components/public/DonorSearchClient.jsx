"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Download,
  Droplets,
  Eraser,
  FileText,
  Mail,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  UserSearch,
} from "lucide-react";
import { toast } from "sonner";
import Avatar from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { RolePill } from "@/components/ui/badge";
import { CardSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { BLOOD_GROUPS, ROLE_LABELS } from "@/lib/constants";
import { BD_DISTRICTS, getUpazilas } from "@/lib/geo";
import { cn } from "@/lib/utils";

const INITIAL_RESULTS = { searched: false, loading: false, error: "", items: [], criteria: null };

export default function DonorSearchClient() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [errors, setErrors] = useState({});
  const [results, setResults] = useState(INITIAL_RESULTS);
  const [pdfLoading, setPdfLoading] = useState(false);

  const upazilas = useMemo(() => getUpazilas(district), [district]);

  const updateDistrict = (value) => {
    setDistrict(value);
    setUpazila("");
    if (errors.district) setErrors((prev) => ({ ...prev, district: "" }));
  };

  const resetForm = () => {
    setBloodGroup("");
    setDistrict("");
    setUpazila("");
    setErrors({});
    setResults(INITIAL_RESULTS);
  };

  const handleSearch = async (event) => {
    event.preventDefault();
    const next = {};
    if (!BLOOD_GROUPS.includes(bloodGroup)) next.bloodGroup = "Choose a blood group.";
    if (!district) next.district = "Choose a district.";
    setErrors(next);
    if (Object.keys(next).length) return;

    const criteria = {
      bloodGroup,
      district,
      upazila,
      upazilaLabel: upazila || "All upazilas",
    };

    setResults((prev) => ({ ...prev, loading: true, error: "" }));
    const params = new URLSearchParams({ bloodGroup, district });
    if (upazila) params.set("upazila", upazila);

    try {
      const data = await apiFetch(`/api/donors/search?${params.toString()}`);
      setResults({
        searched: true,
        loading: false,
        error: "",
        items: data.items || [],
        criteria,
      });
    } catch (error) {
      setResults({
        searched: true,
        loading: false,
        error: error.message || "Could not search donors right now.",
        items: [],
        criteria,
      });
    }
  };

  const handleDownloadPdf = async () => {
    if (!results.items.length || !results.criteria) return;
    setPdfLoading(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 40;

      const drawHeader = (isFirst) => {
        if (isFirst) {
          doc.setFillColor(111, 29, 43);
          doc.rect(0, 0, pageWidth, 92, "F");
          doc.setTextColor(255, 247, 241);
          doc.setFont("helvetica", "bold");
          doc.setFontSize(24);
          doc.text("Hemora", margin, 44);
          doc.setFont("helvetica", "normal");
          doc.setFontSize(10);
          doc.text("Every drop finds its way.", margin, 62);
          doc.setFontSize(9);
          doc.text("Donor search results", pageWidth - margin, 46, { align: "right" });
          doc.text(
            new Date().toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            }),
            pageWidth - margin,
            62,
            { align: "right" },
          );
        }
      };

      drawHeader(true);

      let y = 118;
      doc.setTextColor(36, 26, 28);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.text(
        `${results.criteria.bloodGroup} donors in ${results.criteria.upazilaLabel}, ${results.criteria.district}`,
        margin,
        y,
      );
      y += 18;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(110, 95, 97);
      doc.text(
        `${results.items.length} donor${results.items.length === 1 ? "" : "s"} found · Generated from hemora.org`,
        margin,
        y,
      );
      y += 24;

      doc.setFillColor(250, 245, 239);
      doc.rect(margin, y - 12, pageWidth - margin * 2, 22, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(111, 29, 43);
      doc.text("#", margin + 8, y + 2);
      doc.text("NAME", margin + 32, y + 2);
      doc.text("GROUP", margin + 190, y + 2);
      doc.text("LOCATION", margin + 240, y + 2);
      doc.text("EMAIL", margin + 380, y + 2);
      y += 26;

      doc.setFont("helvetica", "normal");
      results.items.forEach((donor, index) => {
        if (y > pageHeight - 80) {
          doc.addPage();
          y = 60;
        }
        if (index % 2 === 1) {
          doc.setFillColor(253, 249, 245);
          doc.rect(margin, y - 12, pageWidth - margin * 2, 24, "F");
        }
        doc.setTextColor(36, 26, 28);
        doc.setFontSize(8.5);
        doc.text(String(index + 1), margin + 8, y + 2);
        doc.setFont("helvetica", "bold");
        doc.text(String(donor.name || "Donor").slice(0, 30), margin + 32, y + 2);
        doc.text(String(donor.bloodGroup || ""), margin + 190, y + 2);
        doc.setFont("helvetica", "normal");
        doc.text(
          `${donor.upazila || ""}, ${donor.district || ""}`.slice(0, 34),
          margin + 240,
          y + 2,
        );
        doc.text(String(donor.email || "").slice(0, 36), margin + 380, y + 2);
        y += 24;
      });

      const pages = doc.getNumberOfPages();
      for (let page = 1; page <= pages; page += 1) {
        doc.setPage(page);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(140, 122, 124);
        doc.text(
          "For genuine blood donation needs only. Contact donors respectfully. Hemora is a coordination platform, not a medical provider.",
          margin,
          pageHeight - 40,
          { maxWidth: pageWidth - margin * 2 },
        );
        doc.text(`Page ${page} of ${pages}`, pageWidth - margin, pageHeight - 40, {
          align: "right",
        });
      }

      doc.save(
        `hemora-donors-${results.criteria.bloodGroup.replace("+", "pos").replace("-", "neg")}-${results.criteria.district.toLowerCase()}.pdf`,
      );
      toast.success("Donor list downloaded as PDF.");
    } catch (error) {
      toast.error(error.message || "Could not generate the PDF. Please try again.");
    } finally {
      setPdfLoading(false);
    }
  };

  const criteriaLabel = results.criteria
    ? `${results.criteria.bloodGroup} · ${results.criteria.upazilaLabel}, ${results.criteria.district}`
    : "";

  return (
    <div className="space-y-7">
      {/* Search form */}
      <form onSubmit={handleSearch} className="card-surface p-5 sm:p-7" noValidate>
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-wine text-[#fff7f1]">
            <UserSearch className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">Find a matching donor</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Pick the needed blood group and location. Results are never shown until you press
              search — we respect our donors&apos; privacy.
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-5">
          <div>
            <span className="field-label">Blood group needed</span>
            <div
              className="grid grid-cols-4 gap-2 sm:grid-cols-8"
              role="radiogroup"
              aria-label="Blood group needed"
            >
              {BLOOD_GROUPS.map((group) => {
                const active = bloodGroup === group;
                return (
                  <button
                    key={group}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      setBloodGroup(group);
                      if (errors.bloodGroup) setErrors((prev) => ({ ...prev, bloodGroup: "" }));
                    }}
                    className={cn(
                      "rounded-xl border px-2 py-3 font-display text-base font-bold transition",
                      active
                        ? "border-wine bg-wine text-[#fff7f1] shadow-[0_12px_22px_-14px_rgba(76,17,28,0.9)]"
                        : "border-[#e7dbd1] bg-[#fffdfb] text-[#5c4a4c] hover:border-coral hover:bg-coral-soft",
                    )}
                  >
                    {group}
                  </button>
                );
              })}
            </div>
            {errors.bloodGroup && <p className="field-error">{errors.bloodGroup}</p>}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="search-district" className="field-label">
                District
              </label>
              <select
                id="search-district"
                value={district}
                onChange={(event) => updateDistrict(event.target.value)}
                className="field-input"
              >
                <option value="">Select district</option>
                {BD_DISTRICTS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              {errors.district && <p className="field-error">{errors.district}</p>}
            </div>
            <div>
              <label htmlFor="search-upazila" className="field-label">
                Upazila <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <select
                id="search-upazila"
                value={upazila}
                onChange={(event) => setUpazila(event.target.value)}
                className="field-input"
                disabled={!district}
              >
                <option value="">
                  {district ? "All upazilas in district" : "Choose district first"}
                </option>
                {upazilas.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <p className="field-hint">Leave blank to search the whole district.</p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-[#f0e4dc] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-teal" />
            Only active, non-blocked donors are shown.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={resetForm}
              disabled={results.loading}
            >
              <Eraser className="h-4 w-4" />
              Clear
            </Button>
            <Button type="submit" size="sm" disabled={results.loading}>
              {results.loading ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              {results.loading ? "Searching…" : "Search donors"}
            </Button>
          </div>
        </div>
      </form>

      {/* Results / empty state */}
      <AnimatePresence mode="wait">
        {results.loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: 6 }).map((_, index) => (
              <CardSkeleton key={index} />
            ))}
          </motion.div>
        ) : !results.searched ? (
          <motion.div
            key="initial"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="relative overflow-hidden rounded-[1.6rem] border border-dashed border-[#e2d1c6] bg-[#fffdfb] px-6 py-14 text-center sm:px-10"
          >
            <div className="pointer-events-none absolute left-1/2 top-0 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-coral-soft blur-2xl" />
            <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
              <span className="absolute inset-0 rounded-full border border-coral/25" />
              <span className="absolute inset-3 rounded-full border border-coral/35" />
              <span className="relative inline-flex h-14 w-14 items-center justify-center rounded-full bg-wine text-[#fff7f1] shadow-[0_16px_30px_-14px_rgba(76,17,28,0.9)]">
                <Droplets className="h-6 w-6" />
              </span>
            </div>
            <h2 className="relative mt-5 font-display text-3xl font-semibold text-ink">
              Your results will appear here
            </h2>
            <p className="relative mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
              Choose a blood group and district above, then press{" "}
              <strong className="font-semibold text-ink">Search donors</strong>. We&apos;ll show
              matching active donors with their contact email so you can reach out directly.
            </p>
            <div className="relative mx-auto mt-8 grid max-w-2xl gap-3 text-left sm:grid-cols-3">
              {[
                {
                  icon: Sparkles,
                  title: "Pick a blood group",
                  copy: "All eight groups, from A+ to O−.",
                },
                {
                  icon: MapPin,
                  title: "Choose a location",
                  copy: "All 64 districts and 490+ upazilas.",
                },
                {
                  icon: Mail,
                  title: "Contact respectfully",
                  copy: "Reach out only for genuine needs.",
                },
              ].map(({ icon: Icon, title, copy }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-[#f0e4dc] bg-white/80 px-4 py-3.5"
                >
                  <Icon className="h-4 w-4 text-coral" />
                  <p className="mt-2 text-xs font-bold text-ink">{title}</p>
                  <p className="mt-0.5 text-[0.7rem] leading-relaxed text-muted-foreground">
                    {copy}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        ) : results.error ? (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="card-surface flex flex-col items-center px-6 py-12 text-center"
          >
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <RefreshCw className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-display text-xl font-semibold text-ink">
              Search didn&apos;t go through
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-muted-foreground">{results.error}</p>
            <Button size="sm" className="mt-5" onClick={handleSearch}>
              <Search className="h-4 w-4" />
              Try again
            </Button>
          </motion.div>
        ) : results.items.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="card-surface flex flex-col items-center px-6 py-14 text-center"
          >
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
              <UserSearch className="h-7 w-7" />
            </span>
            <h2 className="mt-5 font-display text-3xl font-semibold text-ink">
              No matching donors found
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
              We couldn&apos;t find an active donor for{" "}
              <strong className="text-ink">{criteriaLabel}</strong>. Try widening the search to
              all upazilas, checking a compatible blood group, or posting a request so donors can
              come to you.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              {upazila && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setUpazila("");
                    const criteria = {
                      bloodGroup,
                      district,
                      upazila: "",
                      upazilaLabel: "All upazilas",
                    };
                    setResults((prev) => ({ ...prev, loading: true }));
                    apiFetch(
                      `/api/donors/search?${new URLSearchParams({ bloodGroup, district }).toString()}`,
                    )
                      .then((data) =>
                        setResults({
                          searched: true,
                          loading: false,
                          error: "",
                          items: data.items || [],
                          criteria,
                        }),
                      )
                      .catch((error) =>
                        setResults({
                          searched: true,
                          loading: false,
                          error: error.message,
                          items: [],
                          criteria,
                        }),
                      );
                  }}
                >
                  Search all upazilas
                </Button>
              )}
              <Link href="/register" className="btn btn-primary btn-sm">
                Post a blood request
              </Link>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-5"
          >
            <div className="flex flex-col gap-4 rounded-2xl border border-[#f0e4dc] bg-[#fffdfb] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div>
                <h2 className="font-display text-2xl font-semibold text-ink">
                  {results.items.length} donor{results.items.length === 1 ? "" : "s"} found
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Matching <strong className="text-wine">{criteriaLabel}</strong>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleDownloadPdf}
                  disabled={pdfLoading}
                >
                  {pdfLoading ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  {pdfLoading ? "Preparing PDF…" : "Download PDF"}
                </Button>
                <Button size="sm" variant="soft" onClick={resetForm}>
                  <FileText className="h-4 w-4" />
                  New search
                </Button>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {results.items.map((donor, index) => (
                <motion.article
                  key={donor.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index * 0.04, 0.3) }}
                  className="card-surface flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-coral/30"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar
                        src={donor.image}
                        name={donor.name}
                        className="h-12 w-12 text-sm"
                      />
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-xl font-semibold text-ink">
                          {donor.name}
                        </h3>
                        <p className="mt-1">
                          <RolePill role={donor.role} />
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7d2334] to-[#4c111c] px-2.5 font-display text-sm font-bold text-[#fff7f1]">
                      {donor.bloodGroup}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 text-xs text-[#5c4a4c]">
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-coral" />
                      {donor.upazila ? `${donor.upazila}, ` : ""}
                      {donor.district}
                    </p>
                    <p className="flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-coral" />
                      <span className="truncate">{donor.email}</span>
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#f1e6de] pt-4">
                    <span className="text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                      {ROLE_LABELS[donor.role]} · Active
                    </span>
                    <a href={`mailto:${donor.email}`} className="btn btn-primary btn-sm">
                      <Mail className="h-3.5 w-3.5" />
                      Email donor
                    </a>
                  </div>
                </motion.article>
              ))}
            </div>

            <p className="rounded-2xl border border-[#f0e4dc] bg-[#fbf6f0] px-4 py-3 text-xs leading-relaxed text-[#7a686a]">
              <strong className="text-ink">A gentle reminder:</strong> donors are volunteers.
              Contact them only for genuine blood donation needs, be respectful of their time,
              and never pressure anyone. The hospital will perform its own screening before
              donation.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
