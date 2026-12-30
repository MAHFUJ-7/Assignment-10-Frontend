"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Camera,
  Check,
  Lock,
  Mail,
  MapPin,
  Pencil,
  RotateCcw,
  Save,
  ShieldAlert,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/dashboard/PageHeader";
import Avatar from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { RolePill, UserStatusPill } from "@/components/ui/badge";
import { BLOOD_GROUPS, ROLE_LABELS } from "@/lib/constants";
import { BD_DISTRICTS, getUpazilas, isValidDistrict, isValidUpazila } from "@/lib/geo";
import { uploadAvatar } from "@/lib/image";
import { authedFetch } from "@/lib/client-api";
import { cn } from "@/lib/utils";

function formFromUser(user) {
  return {
    name: user.name || "",
    image: user.image || "",
    bloodGroup: user.bloodGroup || "",
    district: user.district || "",
    upazila: user.upazila || "",
  };
}

export default function ProfileClient({ initialUser }) {
  const router = useRouter();
  const [profile, setProfile] = useState(initialUser);
  const [form, setForm] = useState(() => formFromUser(initialUser));
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});

  const upazilas = getUpazilas(form.district);
  const display = editing ? form : formFromUser(profile);

  const updateField = (field, value) => {
    setForm((prev) => {
      if (field === "district") return { ...prev, district: value, upazila: "" };
      return { ...prev, [field]: value };
    });
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const startEditing = () => {
    setForm(formFromUser(profile));
    setErrors({});
    setEditing(true);
  };

  const cancelEditing = () => {
    setForm(formFromUser(profile));
    setErrors({});
    setEditing(false);
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const data = await uploadAvatar(file);
      updateField("image", data.url);
      toast.success("Photo ready — save your profile to apply the change.");
    } catch (error) {
      toast.error(error.message || "Could not upload the image.");
    } finally {
      setUploading(false);
    }
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = "Name must be at least 2 characters.";
    if (!BLOOD_GROUPS.includes(form.bloodGroup)) next.bloodGroup = "Select your blood group.";
    if (!isValidDistrict(form.district)) next.district = "Select your district.";
    if (!isValidUpazila(form.district, form.upazila)) next.upazila = "Select your upazila.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const data = await authedFetch("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: form.name.trim(),
          image: form.image,
          bloodGroup: form.bloodGroup,
          district: form.district,
          upazila: form.upazila,
        }),
      });
      setProfile((prev) => ({ ...prev, ...data.user }));
      setForm(formFromUser({ ...profile, ...data.user }));
      setEditing(false);
      toast.success(data.message || "Profile updated successfully.");
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Could not update your profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dashboard-page">
      <PageHeader
        eyebrow="Account"
        title="Your profile"
        description="Review your donor details. Choose Edit profile to make changes, then save — your profile returns to read-only once saved."
        actions={
          editing ? (
            <>
              <Button variant="outline" size="sm" onClick={cancelEditing} disabled={saving}>
                <X className="h-4 w-4" />
                Cancel
              </Button>
              <Button size="sm" onClick={handleSave} disabled={saving || uploading}>
                <Save className="h-4 w-4" />
                {saving ? "Saving…" : "Save changes"}
              </Button>
            </>
          ) : (
            <Button size="sm" onClick={startEditing}>
              <Pencil className="h-4 w-4" />
              Edit profile
            </Button>
          )
        }
      />

      <div className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
        {/* Profile summary card */}
        <aside className="card-surface overflow-hidden">
          <div className="relative h-28 bg-gradient-to-br from-[#4c111c] via-[#6f1d2b] to-[#9a3335]">
            <div className="pointer-events-none absolute inset-0 bg-dots opacity-25" />
            <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-coral/35 blur-2xl" />
          </div>
          <div className="relative px-5 pb-6">
            <div className="-mt-12 flex items-end justify-between gap-3">
              <div className="relative">
                <Avatar
                  src={display.image}
                  name={display.name || profile.name}
                  className="h-24 w-24 border-4 border-white text-2xl shadow-lg"
                />
                {editing && (
                  <label
                    className={cn(
                      "absolute -bottom-1 -right-1 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-coral text-white shadow-md ring-2 ring-white transition hover:bg-[#d84c3f]",
                      uploading && "pointer-events-none opacity-60",
                    )}
                    aria-label="Upload profile photo"
                  >
                    <Camera className="h-4 w-4" />
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={handleAvatarChange}
                      disabled={uploading}
                    />
                  </label>
                )}
              </div>
              <div className="flex flex-wrap justify-end gap-1.5 pb-1">
                <RolePill role={profile.role} />
                <UserStatusPill status={profile.status} />
              </div>
            </div>

            <h2 className="mt-4 font-display text-2xl font-semibold text-ink">
              {display.name || "Unnamed donor"}
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <Mail className="h-3.5 w-3.5" />
              {profile.email}
            </p>

            {editing && (
              <div className="mt-4 flex items-center gap-2">
                <label className="btn btn-soft btn-sm cursor-pointer">
                  <Camera className="h-3.5 w-3.5" />
                  {uploading ? "Uploading…" : "Change photo"}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleAvatarChange}
                    disabled={uploading}
                  />
                </label>
                {form.image && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => updateField("image", "")}
                  >
                    Remove
                  </button>
                )}
              </div>
            )}

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#fbf4ee] p-3.5">
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  Blood group
                </p>
                <p className="mt-1 font-display text-3xl font-semibold text-wine">
                  {profile.bloodGroup || "—"}
                </p>
              </div>
              <div className="rounded-2xl bg-[#fbf4ee] p-3.5">
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  District
                </p>
                <p className="mt-1.5 text-sm font-bold leading-snug text-ink">
                  {profile.district || "Not set"}
                </p>
                <p className="text-xs text-muted-foreground">{profile.upazila || ""}</p>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-teal-200/70 bg-teal-soft/60 px-4 py-3 text-xs leading-relaxed text-teal">
              <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Your profile is visible to patients searching for{" "}
                <strong>{profile.bloodGroup || "your blood group"}</strong> donors in{" "}
                <strong>{profile.district || "your district"}</strong>.
              </span>
            </div>
          </div>
        </aside>

        {/* Details form */}
        <section className="card-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink">Personal details</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {editing
                  ? "You are in edit mode. Make your changes and press Save changes."
                  : "Viewing mode — details are read-only. Press Edit profile to change them."}
              </p>
            </div>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.1em]",
                editing
                  ? "bg-coral-soft text-wine"
                  : "bg-[#f3ebe4] text-[#7a696b]",
              )}
            >
              {editing ? <Pencil className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
              {editing ? "Editing" : "Read only"}
            </span>
          </div>

          <div className="mt-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="profile-name" className="field-label">
                  Full name
                </label>
                <input
                  id="profile-name"
                  value={display.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  className="field-input"
                  readOnly={!editing}
                  disabled={!editing}
                  autoComplete="name"
                />
                {errors.name && <p className="field-error">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="profile-email" className="field-label">
                  Email address
                </label>
                <div className="relative">
                  <input
                    id="profile-email"
                    value={profile.email}
                    className="field-input !pr-10"
                    readOnly
                    disabled
                  />
                  <Lock className="absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#a39394]" />
                </div>
                <p className="field-hint">Email is used for sign-in and can never be changed.</p>
              </div>
            </div>

            <div>
              <span className="field-label">Blood group</span>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                {BLOOD_GROUPS.map((group) => {
                  const active = display.bloodGroup === group;
                  return (
                    <button
                      key={group}
                      type="button"
                      disabled={!editing}
                      onClick={() => updateField("bloodGroup", group)}
                      className={cn(
                        "rounded-xl border px-2 py-2.5 font-display text-sm font-bold transition",
                        active
                          ? "border-wine bg-wine text-[#fff7f1] shadow-[0_12px_22px_-14px_rgba(76,17,28,0.9)]"
                          : "border-[#e7dbd1] bg-[#fffdfb] text-[#6b585a]",
                        editing && !active && "hover:border-coral hover:bg-coral-soft",
                        !editing && "cursor-not-allowed opacity-90",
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
                <label htmlFor="profile-district" className="field-label">
                  District
                </label>
                <select
                  id="profile-district"
                  value={display.district}
                  onChange={(event) => updateField("district", event.target.value)}
                  className="field-input"
                  disabled={!editing}
                >
                  <option value="">{editing ? "Select district" : "Not set"}</option>
                  {BD_DISTRICTS.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
                {errors.district && <p className="field-error">{errors.district}</p>}
              </div>

              <div>
                <label htmlFor="profile-upazila" className="field-label">
                  Upazila
                </label>
                <select
                  id="profile-upazila"
                  value={display.upazila}
                  onChange={(event) => updateField("upazila", event.target.value)}
                  className="field-input"
                  disabled={!editing || !display.district}
                >
                  <option value="">
                    {display.district ? "Select upazila" : "Choose district first"}
                  </option>
                  {upazilas.map((upazila) => (
                    <option key={upazila} value={upazila}>
                      {upazila}
                    </option>
                  ))}
                </select>
                {errors.upazila && <p className="field-error">{errors.upazila}</p>}
              </div>
            </div>

            <div className="grid gap-4 rounded-2xl border border-[#f0e4dc] bg-[#fbf6f0] p-4 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-wine ring-1 ring-[#efe0d6]">
                  <UserRound className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    Role
                  </p>
                  <p className="mt-0.5 flex items-center gap-2 text-sm font-bold text-ink">
                    {ROLE_LABELS[profile.role]}
                    <ShieldAlert className="h-3.5 w-3.5 text-[#b09b9d]" />
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Role changes are managed by administrators.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-wine ring-1 ring-[#efe0d6]">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    Search visibility
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-ink">
                    {profile.status === "active" ? "Listed for donor search" : "Hidden"}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Blocked or incomplete profiles don&apos;t appear in results.
                  </p>
                </div>
              </div>
            </div>

            {editing && (
              <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#f0e4dc] pt-5">
                <Button variant="outline" size="sm" onClick={cancelEditing} disabled={saving}>
                  <RotateCcw className="h-4 w-4" />
                  Discard changes
                </Button>
                <Button size="sm" onClick={handleSave} disabled={saving || uploading}>
                  {saving ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                  {saving ? "Saving…" : "Save changes"}
                </Button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
