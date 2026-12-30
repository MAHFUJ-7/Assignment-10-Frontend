"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Eye, EyeOff, HeartPulse, LogIn } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { signIn, signOut } from "@/lib/auth-client";
import { clearAuthCache, getBackendToken } from "@/lib/auth-token";
import { safeCallbackUrl } from "@/lib/utils";

const DEMO_ACCOUNTS = [
  { label: "Admin", email: "admin@hemora.test" },
  { label: "Volunteer", email: "volunteer@hemora.test" },
  { label: "Donor", email: "donor@hemora.test" },
];
const DEMO_PASSWORD = "HemoraDemo#2026";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallbackUrl(searchParams.get("callbackUrl"), "/dashboard");
  const blockedParam = searchParams.get("error") === "blocked";

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(
    blockedParam
      ? "Your account has been blocked. Please contact the Hemora support team if you believe this is a mistake."
      : "",
  );
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (searchParams.get("error") === "blocked") {
      signOut().catch(() => {});
      clearAuthCache();
    }
  }, [searchParams]);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
    if (formError) setFormError("");
  };

  const validate = () => {
    const next = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = "Enter a valid email address.";
    }
    if (!form.password) next.password = "Password is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setFormError("");

    try {
      const { error } = await signIn.email({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      if (error) {
        const message = error.message || "Could not sign you in. Please try again.";
        setFormError(message);
        return;
      }

      clearAuthCache();
      const token = await getBackendToken();
      if (!token) {
        await signOut().catch(() => {});
        clearAuthCache();
        setFormError(
          "This account is currently unavailable. It may have been blocked by an administrator.",
        );
        return;
      }

      toast.success("Welcome back to Hemora!");
      router.replace(callbackUrl);
      router.refresh();
    } catch (error) {
      setFormError(error.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email) => {
    setForm({ email, password: DEMO_PASSWORD });
    setErrors({});
    setFormError("");
  };

  return (
    <div>
      <span className="eyebrow">
        <LogIn className="h-3.5 w-3.5" />
        Welcome back
      </span>
      <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.025em] text-ink sm:text-[2.65rem]">
        Sign in to Hemora
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Access your dashboard, respond to blood requests, and stay connected with your donor
        community.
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

      <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
        <div>
          <label htmlFor="login-email" className="field-label">
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            value={form.email}
            onChange={(event) => updateField("email", event.target.value)}
            placeholder="you@example.com"
            className="field-input"
            autoComplete="email"
            disabled={submitting}
          />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="login-password" className="field-label">
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={(event) => updateField("password", event.target.value)}
              placeholder="Enter your password"
              className="field-input !pr-12"
              autoComplete="current-password"
              disabled={submitting}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-3 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#8a7779] transition hover:bg-coral-soft hover:text-wine"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>

        <Button type="submit" size="lg" disabled={submitting} className="w-full">
          <HeartPulse className="h-4 w-4" />
          {submitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to Hemora?{" "}
        <Link
          href={`/register${callbackUrl !== "/dashboard" ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""}`}
          className="link-underline"
        >
          Create a donor account
        </Link>
      </p>

      <div className="mt-8 rounded-2xl border border-dashed border-[#e5d3c8] bg-white/60 p-4">
        <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#8a7779]">
          Try a demo account
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.email}
              type="button"
              onClick={() => fillDemo(account.email)}
              className="rounded-full border border-[#eadfd7] bg-white px-3.5 py-1.5 text-xs font-bold text-wine transition hover:border-coral hover:bg-coral-soft"
            >
              {account.label}
            </button>
          ))}
        </div>
        <p className="mt-2.5 text-[0.7rem] leading-relaxed text-muted-foreground">
          Fills the form with a seeded account. Password for all demo users:{" "}
          <code className="rounded bg-[#f4e9e2] px-1.5 py-0.5 font-mono text-[0.68rem] text-wine">
            {DEMO_PASSWORD}
          </code>
        </p>
      </div>
    </div>
  );
}
