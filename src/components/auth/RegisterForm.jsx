"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Camera, Eye, EyeOff, UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import Avatar from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { BLOOD_GROUPS } from "@/lib/constants";
import { BD_DISTRICTS, getUpazilas } from "@/lib/geo";
import { uploadAvatar } from "@/lib/image";
import { signUp } from "@/lib/auth-client";
import { clearAuthCache, getBackendToken } from "@/lib/auth-token";
import { cn } from "@/lib/utils";

const INITIAL_FORM = {
  name: "",
  email: "",
  bloodGroup: "",
  district: "",
  upazila: "",
  password: "",
  confirmPassword: "",
};

export default function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState(INITIAL_FORM);
  const [image, setImage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const upazilas = getUpazilas(form.district);

  const updateField = (field, value) => {
    setForm((prev) => {
      if (field === "district") {
        return { ...prev, district: value, upazila: "" };
      }
      return { ...prev, [field]: value };
    });
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
    if (formError) setFormError("");
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const data = await uploadAvatar(file);
      setImage(data.url);
      toast.success(
        data.provider === "imgbb"
          ? "Avatar uploaded to imgBB."
          : "Avatar ready (stored locally — add IMGBB_API_KEY to use imgBB).",
      );
    } catch (error) {
      toast.error(error.message || "Could not upload the image.");
    } finally {
      setUploading(false);
    }
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = "Enter a valid email address.";
    }
    if (!BLOOD_GROUPS.includes(form.bloodGroup)) next.bloodGroup = "Select your blood group.";
    if (!form.district) next.district = "Select your district.";
    if (!form.upazila) next.upazila = "Select your upazila.";
    if (form.password.length < 6) next.password = "Password must be at least 6 characters.";
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = "Passwords do not match.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setFormError("");

    try {
      const { error } = await signUp.email({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        image: image || undefined,
        bloodGroup: form.bloodGroup,
        district: form.district,
        upazila: form.upazila,
      });

      if (error) {
        const message = error.message || "Could not create your account.";
        if (/exist/i.test(message)) {
          setFormError("An account with this email already exists. Try signing in instead.");
        } else {
          setFormError(message);
        }
        return;
      }

      clearAuthCache();
      await getBackendToken();
      toast.success("Welcome to Hemora! Your donor profile is ready.");
      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      setFormError(error.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <span className="eyebrow">
        <UserPlus className="h-3.5 w-3.5" />
        Join the network
      </span>
      <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.025em] text-ink sm:text-[2.65rem]">
        Create your donor profile
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Add a few details so we can match you with nearby requests. It&apos;s free, and it only
        takes a minute.
      </p>

      {formError && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
        <div className="flex items-center gap-4 rounded-2xl border border-[#eee2d9] bg-white/70 p-4">
          <div className="relative">
            <Avatar
              src={image}
              name={form.name || "New donor"}
              className="h-16 w-16 text-lg"
            />
            {image && (
              <button
                type="button"
                onClick={() => setImage("")}
                className="absolute -right-1 -top-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-wine text-white shadow transition hover:bg-wine-dark"
                aria-label="Remove avatar"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-ink">Profile photo</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Optional · JPG, PNG or WebP. We resize it before uploading.
            </p>
            <label
              className={cn(
                "btn btn-soft btn-sm mt-2.5 cursor-pointer",
                uploading && "pointer-events-none opacity-60",
              )}
            >
              <Camera className="h-3.5 w-3.5" />
              {uploading ? "Uploading…" : image ? "Change photo" : "Upload photo"}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={handleAvatarChange}
                disabled={uploading}
              />
            </label>
          </div>
        </div>

        <div>
          <label htmlFor="reg-name" className="field-label">
            Full name
          </label>
          <input
            id="reg-name"
            value={form.name}
            onChange={(event) => updateField("name", event.target.value)}
            placeholder="e.g. Nusrat Jahan"
            className="field-input"
            autoComplete="name"
            disabled={submitting}
          />
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="reg-email" className="field-label">
            Email address
          </label>
          <input
            id="reg-email"
            type="email"
            value={form.email}
            onChange={(event) => updateField("email", event.target.value)}
            placeholder="you@example.com"
            className="field-input"
            autoComplete="email"
            disabled={submitting}
          />
          <p className="field-hint">You&apos;ll use this email to sign in. It can&apos;t be changed later.</p>
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>

        <div>
          <span className="field-label">Blood group</span>
          <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Blood group">
            {BLOOD_GROUPS.map((group) => {
              const active = form.bloodGroup === group;
              return (
                <button
                  key={group}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => updateField("bloodGroup", group)}
                  className={cn(
                    "rounded-xl border px-3 py-2.5 font-display text-sm font-bold transition",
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

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-district" className="field-label">
              District
            </label>
            <select
              id="reg-district"
              value={form.district}
              onChange={(event) => updateField("district", event.target.value)}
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
            {errors.district && <p className="field-error">{errors.district}</p>}
          </div>
          <div>
            <label htmlFor="reg-upazila" className="field-label">
              Upazila
            </label>
            <select
              id="reg-upazila"
              value={form.upazila}
              onChange={(event) => updateField("upazila", event.target.value)}
              className="field-input"
              disabled={!form.district || submitting}
            >
              <option value="">{form.district ? "Select upazila" : "Choose district first"}</option>
              {upazilas.map((upazila) => (
                <option key={upazila} value={upazila}>
                  {upazila}
                </option>
              ))}
            </select>
            {errors.upazila && <p className="field-error">{errors.upazila}</p>}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-password" className="field-label">
              Password
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(event) => updateField("password", event.target.value)}
                placeholder="At least 6 characters"
                className="field-input !pr-11"
                autoComplete="new-password"
                disabled={submitting}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#8a7779] transition hover:bg-coral-soft hover:text-wine"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="field-error">{errors.password}</p>}
          </div>
          <div>
            <label htmlFor="reg-confirm" className="field-label">
              Confirm password
            </label>
            <input
              id="reg-confirm"
              type={showPassword ? "text" : "password"}
              value={form.confirmPassword}
              onChange={(event) => updateField("confirmPassword", event.target.value)}
              placeholder="Repeat your password"
              className="field-input"
              autoComplete="new-password"
              disabled={submitting}
            />
            {errors.confirmPassword && <p className="field-error">{errors.confirmPassword}</p>}
          </div>
        </div>

        <Button type="submit" size="lg" disabled={submitting || uploading} className="w-full">
          <UserPlus className="h-4 w-4" />
          {submitting ? "Creating your profile…" : "Create donor account"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="link-underline">
          Sign in instead
        </Link>
      </p>
    </div>
  );
}
