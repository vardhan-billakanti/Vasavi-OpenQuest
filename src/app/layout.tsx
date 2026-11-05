import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "KrishiSanrakshan | Smart Crop Residue Management & Soil Health Platform",
  description:
    "End-to-end residue intelligence platform for farmers and biomass buyers in Telangana & Andhra Pradesh: Identify residue, transparent agronomic estimates, soil-aware guidance, verified buyer marketplace, collection coordination, and environmental impact ledger.",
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
    <html lang="te" suppressHydrationWarning>
      <body className="font-sans antialiased bg-slate-50 dark:bg-slate-950">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
