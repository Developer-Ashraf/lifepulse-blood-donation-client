import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import SiteShell from "@/components/layout/SiteShell";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "LifePulse — Blood Donation & Emergency Donor Network",
  description:
    "Connect with verified blood donors across Bangladesh, manage urgent blood donation requests, and support life-saving drives.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body className="font-sans min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Toaster position="top-right" richColors closeButton />
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
