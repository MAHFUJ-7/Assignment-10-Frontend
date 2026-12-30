export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export const REQUEST_STATUSES = ["pending", "inprogress", "done", "canceled"];

export const ROLE_LABELS = {
  donor: "Donor",
  volunteer: "Volunteer",
  admin: "Admin",
};

export const STATUS_META = {
  pending: {
    label: "Pending",
    pill: "bg-amber-50 text-amber-800 border-amber-200",
    dot: "bg-amber-500",
    chart: "#d9a441",
  },
  inprogress: {
    label: "In Progress",
    pill: "bg-sky-50 text-sky-800 border-sky-200",
    dot: "bg-sky-500",
    chart: "#3b82f6",
  },
  done: {
    label: "Done",
    pill: "bg-emerald-50 text-emerald-800 border-emerald-200",
    dot: "bg-emerald-500",
    chart: "#1f8a70",
  },
  canceled: {
    label: "Canceled",
    pill: "bg-rose-50 text-rose-800 border-rose-200",
    dot: "bg-rose-400",
    chart: "#e11d48",
  },
};

export const USER_STATUS_META = {
  active: {
    label: "Active",
    pill: "bg-emerald-50 text-emerald-800 border-emerald-200",
    dot: "bg-emerald-500",
  },
  blocked: {
    label: "Blocked",
    pill: "bg-rose-50 text-rose-800 border-rose-200",
    dot: "bg-rose-500",
  },
};

export const ROLE_META = {
  donor: "bg-[#fbe7e3] text-[#8a2d21] border-[#f3c9c1]",
  volunteer: "bg-teal-50 text-teal-800 border-teal-200",
  admin: "bg-[#f4ead8] text-[#7a5417] border-[#e6d0a7]",
};

export const MAP_LIMIT = 9;

export function normalizeRole(role) {
  if (role === "admin" || role === "volunteer") return role;
  return "donor";
}

export const DASHBOARD_LINKS = {
  donor: [
    { href: "/dashboard", label: "Overview", icon: "dashboard" },
    { href: "/dashboard/my-donation-requests", label: "My Requests", icon: "requests" },
    { href: "/dashboard/create-donation-request", label: "Create Request", icon: "plus" },
    { href: "/funding", label: "Funding", icon: "funding" },
    { href: "/dashboard/profile", label: "Profile", icon: "profile" },
  ],
  volunteer: [
    { href: "/dashboard", label: "Overview", icon: "dashboard" },
    { href: "/dashboard/all-blood-donation-request", label: "All Requests", icon: "requests" },
    { href: "/dashboard/create-donation-request", label: "Create Request", icon: "plus" },
    { href: "/funding", label: "Funding", icon: "funding" },
    { href: "/dashboard/profile", label: "Profile", icon: "profile" },
  ],
  admin: [
    { href: "/dashboard", label: "Overview", icon: "dashboard" },
    { href: "/dashboard/all-users", label: "All Users", icon: "users" },
    { href: "/dashboard/all-blood-donation-request", label: "All Requests", icon: "requests" },
    { href: "/dashboard/messages", label: "Messages", icon: "messages" },
    { href: "/funding", label: "Funding", icon: "funding" },
    { href: "/dashboard/profile", label: "Profile", icon: "profile" },
  ],
};
