import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import AuthTokenBridge from "@/components/providers/AuthTokenBridge";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/+$/, "");

const SITE_DESCRIPTION =
  "Hemora is a community-powered blood donation network connecting donors, volunteers and recipients across Bangladesh. Find donors, respond to requests, and help save lives.";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Hemora",
  title: {
    default: "Hemora — Every drop finds its way",
    template: "%s | Hemora",
  },
  description: SITE_DESCRIPTION,
  keywords: ["blood donation", "Bangladesh", "donor", "Hemora", "blood bank"],
  openGraph: {
    type: "website",
    siteName: "Hemora",
    title: "Hemora — Every drop finds its way",
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: "Hemora — Every drop finds its way",
    description: SITE_DESCRIPTION,
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: ["/icon.svg"],
  },
};

export const viewport = {
  themeColor: "#6f1d2b",
  colorScheme: "light",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${jakarta.variable} ${fraunces.variable}`}
    >
      <body className="min-h-screen bg-background text-foreground antialiased">
        <a
          href="#main-content"
          className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-wine px-5 py-3 text-sm font-bold text-white shadow-xl transition-transform focus:translate-y-0"
        >
          Skip to main content
        </a>
        <AuthTokenBridge />
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
