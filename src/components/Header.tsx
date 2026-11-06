"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { SupportedLanguage, t } from "@/lib/agronomy/telugu-translations";
import { Menu, X, ArrowUpRight, Home } from "lucide-react";

interface HeaderProps {
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  activeRole: "farmer" | "buyer" | "agronomist";
  onRoleChange: (role: "farmer" | "buyer" | "agronomist") => void;
}

export const Header = React.memo(function Header({
  language,
  onLanguageChange,
  activeRole,
  onRoleChange,
}: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleRoleChange = (newRole: "farmer" | "buyer" | "agronomist") => {
    onRoleChange(newRole);
    if (newRole === "buyer") {
      if (
        pathname !== "/buyer" &&
        pathname !== "/marketplace" &&
        !pathname.startsWith("/marketplace/orders") &&
        pathname !== "/impact"
      ) {
        router.push("/buyer");
      }
    } else if (newRole === "farmer") {
      if (pathname === "/buyer") {
        router.push("/residue");
      }
    }
  };

  const navLinks = useMemo(() => {
    if (activeRole === "buyer") {
      return [
        { href: "/buyer", label: language === "te" ? "కొనుగోలుదారు పోర్టల్" : "Buyer Portal" },
        { href: "/marketplace", label: language === "te" ? "వ్యర్థాల కొనుగోలు" : "Browse Residue" },
        { href: "/marketplace/orders", label: language === "te" ? "ఆర్డర్లు & రవాణా" : "Orders & Logistics" },
        { href: "/impact", label: language === "te" ? "ఉద్గారాల నివేదిక" : "Impact" },
      ];
    }
    return [
      { href: "/disease", label: language === "te" ? "పంట రక్షణ" : "Crop Disease" },
      { href: "/residue", label: language === "te" ? "పంట వ్యర్థాలు" : "Crop Residue" },
      { href: "/soil", label: language === "te" ? "నేల ఆరోగ్యం" : "Soil Health" },
      { href: "/impact", label: language === "te" ? "ప్రభావం" : "Impact" },
    ];
  }, [language, activeRole]);

  const isLinkActive = (href: string) => {
    if (href === "/residue") {
      return pathname === "/residue" || pathname.startsWith("/residue/") || (activeRole !== "buyer" && pathname.startsWith("/marketplace"));
    }
    if (href === "/disease") {
      return pathname.startsWith("/disease");
    }
    if (href === "/soil") {
      return pathname.startsWith("/soil");
    }
    if (href === "/impact") {
      return pathname.startsWith("/impact");
    }
    if (href === "/buyer") {
      return pathname === "/buyer";
    }
    if (href === "/marketplace") {
      return pathname === "/marketplace";
    }
    if (href === "/marketplace/orders") {
      return pathname.startsWith("/marketplace/orders");
    }
    return pathname === href;
  };

  return (
    <header className="relative z-40 w-full border-b border-borderline bg-paper">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 h-20 sm:h-[88px] flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] gap-4">
        {/* Left: Brand Identity & Dedicated Home Navigation */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-ink no-underline group focus-visible:outline-none"
            aria-label="HarithaMila Homepage"
          >
            <div className="relative h-8 sm:h-9 w-auto flex items-center justify-center shrink-0">
              <Image
                src="/brand/harithamila-logo-trimmed.png"
                alt="HarithaMila Logo"
                width={36}
                height={36}
                className="h-8 sm:h-9 w-auto object-contain"
                priority
              />
            </div>
            <span className="text-lg sm:text-[19px] font-semibold tracking-tight text-ink">
              {language === "te" ? "హరితమిల" : "HarithaMila"}
            </span>
          </Link>
          <Link
            href="/"
            aria-label={language === "te" ? "హోమ్ పేజీకి వెళ్లండి" : "Go to Home page"}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border rounded transition-colors ${
              pathname === "/"
                ? "border-ink bg-ink text-white font-semibold"
                : "border-borderline bg-white text-ink hover:border-ink hover:bg-neutral-50"
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>{language === "te" ? "హోమ్" : "Home"}</span>
          </Link>
        </div>

        {/* Center: Underline Sweep Navigation */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-7" aria-label="Main navigation">
          {navLinks.map((link) => {
            const isActive = isLinkActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link-sweep text-[13px] font-medium tracking-tight transition-colors ${
                  isActive
                    ? "is-active text-ink font-semibold"
                    : "text-[#3a3a38] hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Language Toggle & Role Action Buttons */}
        <div className="flex items-center justify-end gap-2.5 sm:gap-3">
          {/* Language Switcher Pill */}
          <div className="flex items-center border border-ink/80 p-0.5 text-xs font-medium">
            <button
              onClick={() => onLanguageChange("te")}
              className={`px-2 py-1 transition-colors ${
                language === "te" ? "bg-ink text-white font-semibold" : "text-ink hover:text-muted"
              }`}
            >
              తెలుగు
            </button>
            <button
              onClick={() => onLanguageChange("en")}
              className={`px-2 py-1 transition-colors ${
                language === "en" ? "bg-ink text-white font-semibold" : "text-ink hover:text-muted"
              }`}
            >
              EN
            </button>
          </div>

          {/* Role Switcher Button */}
          <div className="hidden sm:inline-flex items-center">
            <select
              value={activeRole}
              onChange={(e) => handleRoleChange(e.target.value as any)}
              className="h-9 px-3 border border-ink text-xs font-medium bg-transparent text-ink cursor-pointer focus:outline-none"
            >
              <option value="farmer">
                {language === "te" ? "రైతు పోర్టల్ (Farmer)" : "Farmer Portal"}
              </option>
              <option value="buyer">
                {language === "te" ? "కొనుగోలుదారు (Buyer)" : "Buyer Portal"}
              </option>
              <option value="agronomist">
                {language === "te" ? "నిపుణుడు (Expert)" : "Agronomist"}
              </option>
            </select>
          </div>

          {/* Assistant Action Button */}
          <Link
            href="/assistant"
            className={`hidden md:inline-flex items-center gap-1.5 h-9 px-3.5 border text-xs font-medium transition-all ${
              pathname === "/assistant"
                ? "border-vermilion bg-vermilion text-white shadow-sm"
                : "border-ink bg-ink text-white hover:bg-vermilion hover:border-vermilion"
            }`}
          >
            <span>{language === "te" ? "రైతు మిత్ర" : "Rythu Mithra"}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-ink border border-borderline rounded hover:border-ink"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Editorial Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-borderline bg-paper px-6 py-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-borderline text-xs font-medium">
            <span className="text-muted">{language === "te" ? "పాత్ర ఎంపిక:" : "Active Role:"}</span>
            <select
              value={activeRole}
              onChange={(e) => handleRoleChange(e.target.value as any)}
              className="border border-borderline px-2 py-1 text-xs bg-white text-ink"
            >
              <option value="farmer">{language === "te" ? "రైతు (Farmer)" : "Farmer Portal"}</option>
              <option value="buyer">{language === "te" ? "కొనుగోలుదారు (Buyer)" : "Buyer Portal"}</option>
              <option value="agronomist">{language === "te" ? "నిపుణుడు (Agronomist)" : "Agronomist"}</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 text-xs font-medium border ${
                  isLinkActive(link.href)
                    ? "border-ink bg-ink text-white"
                    : "border-borderline bg-white text-ink hover:border-ink"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/assistant"
              onClick={() => setMobileMenuOpen(false)}
              className={`col-span-2 px-3.5 py-2.5 text-xs font-medium border flex items-center justify-between transition-colors ${
                pathname === "/assistant"
                  ? "border-vermilion bg-vermilion text-white"
                  : "border-ink bg-ink text-white"
              }`}
            >
              <span>{language === "te" ? "రైతు మిత్ర" : "Rythu Mithra"}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
});
