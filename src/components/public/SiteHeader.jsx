"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { toast } from "sonner";
import BrandLogo from "@/components/ui/logo";
import Avatar from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut, useSession } from "@/lib/auth-client";
import { clearAuthCache } from "@/lib/auth-token";
import { ROLE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/donation-requests", label: "Requests" },
  { href: "/search", label: "Find Donors" },
  { href: "/funding", label: "Funding" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const user = session?.user;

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

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      clearAuthCache();
      toast.success("You have been signed out.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not sign out. Please try again.");
    } finally {
      setSigningOut(false);
      setOpen(false);
    }
  };

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-[#eadfd7]/70 bg-[#fbf6f0]/88 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "relative rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                isActive(link.href)
                  ? "bg-[#fff] text-wine shadow-[0_8px_20px_-14px_rgba(76,17,28,0.55)]"
                  : "text-[#5d4b4d] hover:bg-white/60 hover:text-wine",
              )}
            >
              {link.label}
              {isActive(link.href) && (
                <span className="absolute -bottom-[1px] left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-coral" />
              )}
            </Link>
          ))}
          <Link
            href="/#contact"
            className="rounded-full px-4 py-2 text-sm font-semibold text-[#5d4b4d] transition-colors hover:bg-white/60 hover:text-wine"
          >
            Contact
          </Link>
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {isPending ? (
            <div className="h-10 w-28 animate-pulse rounded-full bg-[#f1e5dd]" />
          ) : user ? (
            <>
              <Link href="/dashboard" className="btn btn-primary btn-sm">
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="rounded-full ring-offset-2 ring-offset-[#fbf6f0] transition hover:ring-2 hover:ring-coral/50 focus:outline-none"
                    aria-label="Open account menu"
                  >
                    <Avatar src={user.image} name={user.name} className="h-10 w-10 text-sm" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>
                    <span className="block text-[0.8rem] font-bold normal-case tracking-normal text-ink">
                      {user.name}
                    </span>
                    <span className="block truncate text-[0.72rem] font-medium normal-case tracking-normal text-muted-foreground">
                      {user.email}
                    </span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard">Dashboard</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/profile">Profile</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/funding">Funding</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="danger"
                    onSelect={handleSignOut}
                    disabled={signingOut}
                  >
                    <LogOut className="h-4 w-4" />
                    {signingOut ? "Signing out…" : "Sign out"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm">
                Sign in
              </Link>
              <Link href="/register" className="btn btn-primary btn-sm">
                Join as a donor
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#eadfd7] bg-white/70 text-wine transition hover:bg-coral-soft lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <div
        id="mobile-navigation"
        hidden={!open}
        className="border-t border-[#eadfd7]/70 bg-[#fffaf5]/97 px-4 pb-5 pt-3 shadow-[0_24px_40px_-30px_rgba(60,15,24,0.45)] backdrop-blur-xl lg:hidden"
      >
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-xl px-4 py-3 text-sm font-semibold transition",
                  isActive(link.href)
                    ? "bg-wine text-white"
                    : "text-[#4c3b3d] hover:bg-coral-soft",
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/#contact"
              onClick={() => setOpen(false)}
              className="rounded-xl px-4 py-3 text-sm font-semibold text-[#4c3b3d] transition hover:bg-coral-soft"
            >
              Contact
            </Link>
          </nav>

          <div className="mt-4 border-t border-[#efe2d9] pt-4">
            {user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-2xl bg-white/80 p-3">
                  <Avatar src={user.image} name={user.name} className="h-11 w-11 text-sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {ROLE_LABELS[user.role] || "Donor"} · {user.email}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/dashboard"
                    onClick={() => setOpen(false)}
                    className="btn btn-primary btn-sm"
                  >
                    Dashboard
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSignOut}
                    disabled={signingOut}
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login" onClick={() => setOpen(false)} className="btn btn-outline btn-sm">
                  Sign in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="btn btn-primary btn-sm"
                >
                  Join as a donor
                </Link>
              </div>
            )}
          </div>
        </div>
    </header>
  );
}
