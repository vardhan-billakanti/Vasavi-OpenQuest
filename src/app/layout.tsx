import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "KrishiSanrakshan — Crop Residue Management & Soil Health Platform",
  description:
    "An editorial agritech platform for farmers and biomass buyers in Telangana & Andhra Pradesh: Identify residue, calculate dry tonnage, receive soil-aware guidance, trade surplus biomass, coordinate dispatches, and track soil carbon progression.",
  keywords: [
    "crop residue management",
    "soil organic carbon",
    "stubble burning alternative",
    "Telangana agriculture",
    "biomass marketplace",
    "paddy straw baling",
    "happy seeder mulching",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="te" className={dmSans.variable} suppressHydrationWarning>
      <body className="font-sans antialiased text-ink bg-paper min-h-screen">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
