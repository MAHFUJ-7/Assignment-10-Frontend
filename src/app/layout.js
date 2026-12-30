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

export const metadata = {
  title: {
    default: "Hemora — Every drop finds its way",
    template: "%s | Hemora",
  },
  description:
    "Hemora is a community-powered blood donation network connecting donors, volunteers and recipients across Bangladesh. Find donors, respond to requests, and help save lives.",
  keywords: ["blood donation", "Bangladesh", "donor", "Hemora", "blood bank"],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${fraunces.variable}`}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <AuthTokenBridge />
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
