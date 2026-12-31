"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardList,
  FilePlus2,
  Globe,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import Avatar from "@/components/ui/avatar";
import BrandLogo, { DropMark } from "@/components/ui/logo";
import { DASHBOARD_LINKS, ROLE_LABELS } from "@/lib/constants";
import { signOut } from "@/lib/auth-client";
import { clearAuthCache } from "@/lib/auth-token";
import { cn } from "@/lib/utils";

const ICONS = {
  dashboard: LayoutDashboard,
  requests: ClipboardList,
  plus: FilePlus2,
  users: Users,
  funding: HeartHandshake,
  profile: UserRound,
  messages: MessageSquareText,
};

function SidebarContent({ user, pathname, onNavigate, onSignOut, signingOut }) {
  const links = DASHBOARD_LINKS[user.role] || DASHBOARD_LINKS.donor;

  return (
    <div className="flex h-full flex-col bg-[#3a0d16] text-[#f6e9e2]">
      <div className="flex items-center justify-between px-6 pb-5 pt-6">
        <BrandLogo tone="light" href="/" compact />
        <button
          type="button"
          onClick={onNavigate}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mx-5 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5">
        <div className="flex items-center gap-3">
          <Avatar src={user.image} name={user.name} className="h-11 w-11 text-sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">{user.name}</p>
            <p className="mt-0.5 truncate text-[0.7rem] text-[#d8b9b2]">{user.email}</p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e45b4e]/20 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#ffc4b8]">
            <DropMark className="h-3.5 w-3.5 rounded-md" />
            {ROLE_LABELS[user.role] || "Donor"}
          </span>
          {user.bloodGroup && (
            <span className="rounded-full border border-white/15 px-2.5 py-1 font-display text-xs font-bold text-white">
              {user.bloodGroup}
            </span>
          )}
        </div>
      </div>

      <nav className="pretty-scroll mt-5 flex-1 space-y-1 overflow-y-auto px-4" aria-label="Dashboard">
        <p className="px-3 pb-2 text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[#b78f8a]">
          Workspace
        </p>
        {links.map((link) => {
          const Icon = ICONS[link.icon] || LayoutDashboard;
          const active =
            pathname === link.href ||
            (link.href !== "/dashboard" &&
              link.href !== "/funding" &&
              pathname.startsWith(`${link.href}/`));
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onNavigate}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition",
                active
                  ? "bg-[#fff7f1] text-[#4c111c] shadow-[0_12px_26px_-16px_rgba(0,0,0,0.7)]"
                  : "text-[#e2c8c1] hover:bg-white/10 hover:text-white",
              )}
            >
              <Icon
                className={cn(
                  "h-[1.125rem] w-[1.125rem] shrink-0 transition",
                  active ? "text-coral" : "text-[#d9a9a1] group-hover:text-white",
                )}
              />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-white/10 px-4 py-4">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#e2c8c1] transition hover:bg-white/10 hover:text-white"
        >
          <Globe className="h-[1.125rem] w-[1.125rem] text-[#d9a9a1]" />
          Back to public site
        </Link>
        <button
          type="button"
          onClick={onSignOut}
          disabled={signingOut}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#ffc4b8] transition hover:bg-[#e45b4e]/20 hover:text-white disabled:opacity-60"
        >
          <LogOut className="h-[1.125rem] w-[1.125rem]" />
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </div>
  );
}

export default function DashboardShell({ user, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const handleEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      clearAuthCache();
      toast.success("Signed out. See you again soon!");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Could not sign out. Please try again.");
      setSigningOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fbf6f0]">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[276px] lg:block">
        <SidebarContent
          user={user}
          pathname={pathname}
          onNavigate={() => setOpen(false)}
          onSignOut={handleSignOut}
          signingOut={signingOut}
        />
      </aside>

      {/* Mobile drawer */}
      <div
        id="dashboard-navigation"
        hidden={!open}
        className="fixed inset-0 z-50 lg:hidden"
      >
          <button
            type="button"
            className="absolute inset-0 bg-[#1f0a0e]/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-label="Close sidebar overlay"
          />
          <aside className="absolute inset-y-0 left-0 w-[284px] max-w-[86vw] shadow-2xl">
            <SidebarContent
              user={user}
              pathname={pathname}
              onNavigate={() => setOpen(false)}
              onSignOut={handleSignOut}
              signingOut={signingOut}
            />
          </aside>
      </div>

      <div className="lg:pl-[276px]">
        {/* Mobile utility bar (sidebar trigger) */}
        <div className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#eadfd7]/80 bg-[#fbf6f0]/92 px-4 backdrop-blur-xl lg:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#eadfd7] bg-white/70 text-wine transition hover:bg-coral-soft"
            aria-label="Open dashboard menu"
            aria-expanded={open}
            aria-controls="dashboard-navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <BrandLogo compact href="/" />
          <Avatar src={user.image} name={user.name} className="h-9 w-9 text-xs" />
        </div>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1200px] px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-9"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
