"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Droplets,
  FileText,
  Hospital,
  MapPin,
  Save,
  Send,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authedFetch } from "@/lib/client-api";
import { BLOOD_GROUPS } from "@/lib/constants";
import { BD_DISTRICTS, getUpazilas, isValidDistrict, isValidUpazila } from "@/lib/geo";
import { cn, todayInputValue } from "@/lib/utils";
import { isValidDateString } from "@/lib/validation";

function initialForm(initialData) {
  return {
    recipientName: initialData?.recipientName || "",
    recipientDistrict: initialData?.recipientDistrict || "",
    recipientUpazila: initialData?.recipientUpazila || "",
    hospitalName: initialData?.hospitalName || "",
    fullAddress: initialData?.fullAddress || "",
    bloodGroup: initialData?.bloodGroup || "",
    donationDate: initialData?.donationDate || "",
    donationTime: initialData?.donationTime || "",
    requestMessage: initialData?.requestMessage || "",
  };
}

export default function RequestForm({ mode = "create", requestId = null, initialData = null, user }) {
  const router = useRouter();
  const isEdit = mode === "edit";
  const [form, setForm] = useState(() => initialForm(initialData));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const upazilas = useMemo(() => getUpazilas(form.recipientDistrict), [form.recipientDistrict]);
  const backHref =
    user?.role === "donor" || !user?.role
      ? "/dashboard/my-donation-requests"
      : "/dashboard/all-blood-donation-request";
  const successHref = backHref;
  const today = useMemo(() => todayInputValue(), []);

  const updateField = (field, value) => {
    setForm((prev) => {
      if (field === "recipientDistrict") {
        return { ...prev, recipientDistrict: value, recipientUpazila: "" };
      }
      return { ...prev, [field]: value };
    });
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validate = () => {
    const next = {};
    const name = form.recipientName.trim();
    if (name.length < 2 || name.length > 80) {
      next.recipientName = "Recipient name must be between 2 and 80 characters.";
    }
    if (!BLOOD_GROUPS.includes(form.bloodGroup)) next.bloodGroup = "Select the needed blood group.";
    if (!isValidDistrict(form.recipientDistrict)) next.recipientDistrict = "Select a district.";
    if (!isValidUpazila(form.recipientDistrict, form.recipientUpazila)) {
      next.recipientUpazila = "Select an upazila.";
    }
    const hospital = form.hospitalName.trim();
    if (hospital.length < 2 || hospital.length > 140) {
      next.hospitalName = "Hospital name must be between 2 and 140 characters.";
    }
    const address = form.fullAddress.trim();
    if (address.length < 5 || address.length > 240) {
      next.fullAddress = "Full address must be between 5 and 240 characters.";
    }
    if (!isValidDateString(form.donationDate)) {
      next.donationDate = "Choose a valid donation date.";
    } else if (!isEdit && form.donationDate < today) {
      next.donationDate = "Donation date cannot be in the past.";
    }
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(form.donationTime)) {
      next.donationTime = "Choose a donation time.";
    }
    const message = form.requestMessage.trim();
    if (message.length < 10 || message.length > 1200) {
      next.requestMessage = "Message must be between 10 and 1200 characters.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) {
      toast.error("Please fix the highlighted fields before continuing.");
      return;
    }
    setSubmitting(true);
    const payload = {
      recipientName: form.recipientName.trim(),
      recipientDistrict: form.recipientDistrict,
      recipientUpazila: form.recipientUpazila,
      hospitalName: form.hospitalName.trim(),
      fullAddress: form.fullAddress.trim(),
      bloodGroup: form.bloodGroup,
      donationDate: form.donationDate,
      donationTime: form.donationTime,
      requestMessage: form.requestMessage.trim(),
    };

    try {
      const data = await authedFetch(
        isEdit ? `/api/donation-requests/${requestId}` : "/api/donation-requests",
        {
          method: isEdit ? "PUT" : "POST",
          body: JSON.stringify(payload),
        },
      );
      toast.success(
        data.message ||
          (isEdit ? "Donation request updated." : "Donation request created successfully."),
      );
      router.push(successHref);
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Could not save the donation request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-5 xl:grid-cols-[1.12fr_0.88fr]">
      {/* Left: patient & location */}
      <section className="card-surface p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-wine text-[#fff7f1]">
            <UserRound className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">Patient &amp; location</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Tell donors who needs blood and where they should go.
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-5">
          <div>
            <label htmlFor="req-recipient" className="field-label">
              Recipient name
            </label>
            <input
              id="req-recipient"
              value={form.recipientName}
              onChange={(event) => updateField("recipientName", event.target.value)}
              placeholder="e.g. Abdul Karim"
              className="field-input"
              maxLength={80}
              disabled={submitting}
            />
            {errors.recipientName && <p className="field-error">{errors.recipientName}</p>}
          </div>

          <div>
            <span className="field-label">Blood group needed</span>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8" role="radiogroup" aria-label="Blood group needed">
              {BLOOD_GROUPS.map((group) => {
                const active = form.bloodGroup === group;
                return (
                  <button
                    key={group}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => updateField("bloodGroup", group)}
                    disabled={submitting}
                    className={cn(
                      "rounded-xl border px-2 py-2.5 font-display text-sm font-bold transition",
                      active
                        ? "border-wine bg-wine text-[#fff7f1] shadow-[0_12px_22px_-14px_rgba(76,17,28,0.9)]"
                        : "border-[#e7dbd1] bg-[#fffdfb] text-[#6b585a] hover:border-coral hover:bg-coral-soft",
                    )}
                  >
                    {group}
                  </button>
                );
              })}
            </div>
            {errors.bloodGroup && <p className="field-error">{errors.bloodGroup}</p>}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="req-district" className="field-label">
                Recipient district
              </label>
              <select
                id="req-district"
                value={form.recipientDistrict}
                onChange={(event) => updateField("recipientDistrict", event.target.value)}
                className="field-input"
                disabled={submitting}
              >
                <option value="">Select district</option>
                {BD_DISTRICTS.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
              {errors.recipientDistrict && (
                <p className="field-error">{errors.recipientDistrict}</p>
              )}
            </div>
            <div>
              <label htmlFor="req-upazila" className="field-label">
                Recipient upazila
              </label>
              <select
                id="req-upazila"
                value={form.recipientUpazila}
                onChange={(event) => updateField("recipientUpazila", event.target.value)}
                className="field-input"
                disabled={!form.recipientDistrict || submitting}
              >
                <option value="">
                  {form.recipientDistrict ? "Select upazila" : "Choose district first"}
                </option>
                {upazilas.map((upazila) => (
                  <option key={upazila} value={upazila}>
                    {upazila}
                  </option>
                ))}
              </select>
              {errors.recipientUpazila && <p className="field-error">{errors.recipientUpazila}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="req-hospital" className="field-label">
              Hospital name
            </label>
            <div className="relative">
              <Hospital className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a39394]" />
              <input
                id="req-hospital"
                value={form.hospitalName}
                onChange={(event) => updateField("hospitalName", event.target.value)}
                placeholder="e.g. Dhaka Medical College Hospital"
                className="field-input !pl-10"
                maxLength={140}
                disabled={submitting}
              />
            </div>
            {errors.hospitalName && <p className="field-error">{errors.hospitalName}</p>}
          </div>

          <div>
            <label htmlFor="req-address" className="field-label">
              Full address
            </label>
            <textarea
              id="req-address"
              value={form.fullAddress}
              onChange={(event) => updateField("fullAddress", event.target.value)}
              placeholder="Ward, cabin or bed number, road and landmark near the hospital"
              className="field-input min-h-[96px]"
              maxLength={240}
              disabled={submitting}
            />
            {errors.fullAddress && <p className="field-error">{errors.fullAddress}</p>}
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl border border-[#f0e4dc] bg-[#fbf6f0] px-4 py-3 text-xs leading-relaxed text-[#7a686a]">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-coral" />
            Requests appear publicly with limited details. Full address and contact information
            are only visible to signed-in members.
          </div>
        </div>
      </section>

      {/* Right: requester, schedule & message */}
      <div className="space-y-5">
        <section className="card-surface p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-coral-soft text-coral">
              <Droplets className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink">Requester &amp; schedule</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Your account details are attached automatically.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="req-requester" className="field-label">
                Requester name
              </label>
              <input
                id="req-requester"
                value={user?.name || ""}
                className="field-input"
                readOnly
                disabled
              />
            </div>
            <div>
              <label htmlFor="req-requester-email" className="field-label">
                Requester email
              </label>
              <input
                id="req-requester-email"
                value={user?.email || ""}
                className="field-input"
                readOnly
                disabled
              />
            </div>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="req-date" className="field-label">
                Donation date
              </label>
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a39394]" />
                <input
                  id="req-date"
                  type="date"
                  value={form.donationDate}
                  onChange={(event) => updateField("donationDate", event.target.value)}
                  className="field-input !pl-10"
                  min={isEdit ? undefined : today}
                  disabled={submitting}
                />
              </div>
              {errors.donationDate && <p className="field-error">{errors.donationDate}</p>}
            </div>
            <div>
              <label htmlFor="req-time" className="field-label">
                Donation time
              </label>
              <div className="relative">
                <Clock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a39394]" />
                <input
                  id="req-time"
                  type="time"
                  value={form.donationTime}
                  onChange={(event) => updateField("donationTime", event.target.value)}
                  className="field-input !pl-10"
                  disabled={submitting}
                />
              </div>
              {errors.donationTime && <p className="field-error">{errors.donationTime}</p>}
            </div>
          </div>

          <div className="mt-5">
            <label htmlFor="req-message" className="field-label">
              Request message
            </label>
            <div className="relative">
              <FileText className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#a39394]" />
              <textarea
                id="req-message"
                value={form.requestMessage}
                onChange={(event) => updateField("requestMessage", event.target.value)}
                placeholder="Share the patient's condition and why this donation is urgent…"
                className="field-input min-h-[150px] !pl-10"
                maxLength={1200}
                disabled={submitting}
              />
            </div>
            <div className="mt-1 flex items-center justify-between gap-3">
              {errors.requestMessage ? (
                <p className="field-error !mt-0">{errors.requestMessage}</p>
              ) : (
                <p className="field-hint !mt-0">At least 10 characters.</p>
              )}
              <span className="text-[0.7rem] text-muted-foreground">
                {form.requestMessage.length}/1200
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-[#f0e4dc] pt-5 sm:flex-row sm:justify-end">
            <Link href={backHref} className="btn btn-outline btn-sm">
              <ArrowLeft className="h-4 w-4" />
              Cancel
            </Link>
            <Button type="submit" size="sm" disabled={submitting}>
              {isEdit ? <Save className="h-4 w-4" /> : <Send className="h-4 w-4" />}
              {submitting
                ? isEdit
                  ? "Saving…"
                  : "Publishing…"
                : isEdit
                  ? "Update donation request"
                  : "Publish request"}
            </Button>
          </div>
        </section>

        {isEdit && initialData && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
            This request is currently <strong>{initialData.status}</strong>. Updates are visible
            to donors immediately and do not change the request status.
          </div>
        )}
      </div>
    </form>
  );
}
