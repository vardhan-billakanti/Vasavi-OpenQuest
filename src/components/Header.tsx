"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sprout,
  Languages,
  UserCheck,
  Menu,
  X,
  Compass,
  Scale,
  BrainCircuit,
  Sliders,
  ShoppingBag,
  Truck,
  LineChart,
  Leaf,
  MessageSquareQuote,
} from "lucide-react";
import { SupportedLanguage, t } from "@/lib/agronomy/telugu-translations";

interface HeaderProps {
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  activeRole: "farmer" | "buyer" | "agronomist";
  onRoleChange: (role: "farmer" | "buyer" | "agronomist") => void;
}

export function Header({
  language,
  onLanguageChange,
  activeRole,
  onRoleChange,
}: HeaderProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/residue/identify", label: t("navIdentify", language), icon: Compass },
    { href: "/residue/estimate", label: t("navEstimate", language), icon: Scale },
    { href: "/residue/recommendations", label: t("navRecommendations", language), icon: BrainCircuit },
    { href: "/residue/value", label: t("navValue", language), icon: Sliders },
    { href: "/marketplace", label: t("navMarketplace", language), icon: ShoppingBag },
    { href: "/marketplace/orders", label: t("navOrders", language), icon: Truck },
    { href: "/soil", label: t("navSoil", language), icon: LineChart },
    { href: "/impact", label: t("navImpact", language), icon: Leaf },
    { href: "/assistant", label: t("navAssistant", language), icon: MessageSquareQuote, highlight: true },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Platform Name */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                {language === "te" ? "కృషి సంరక్షణ" : "KrishiSanrakshan"}
                <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                  AgriTech
                </span>
              </span>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[200px] sm:max-w-none">
                {language === "te" ? "పంట వ్యర్థాల సమగ్ర నిర్వహణ & నేల ఆరోగ్యం" : "Residue Intelligence & Soil Health"}
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 font-semibold"
                      : link.highlight
                      ? "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Controls: Language Switcher & Role Selector */}
          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => onLanguageChange("te")}
                className={`px-2 py-1 text-xs font-semibold rounded-md transition-all ${
                  language === "te"
                    ? "bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
                title="తెలుగు భాషలోకి మార్చు"
              >
                తెలుగు
              </button>
              <button
                onClick={() => onLanguageChange("en")}
                className={`px-2 py-1 text-xs font-semibold rounded-md transition-all ${
                  language === "en"
                    ? "bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
                title="Switch to English"
              >
                EN
              </button>
            </div>

            {/* Role Selector Pill */}
            <div className="hidden sm:flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
              <UserCheck className="w-3.5 h-3.5 text-slate-500 ml-1 mr-0.5" />
              <select
                value={activeRole}
                onChange={(e) => onRoleChange(e.target.value as any)}
                className="bg-transparent text-xs font-medium text-slate-700 dark:text-slate-300 py-0.5 px-1 rounded border-none focus:ring-0 cursor-pointer"
              >
                <option value="farmer">{language === "te" ? "రైతు (Farmer)" : "Farmer"}</option>
                <option value="buyer">{language === "te" ? "కొనుగోలుదారు (Buyer)" : "Buyer / Industry"}</option>
                <option value="agronomist">{language === "te" ? "వ్యవసాయ నిపుణుడు (Agronomist)" : "Agronomist / Expert"}</option>
              </select>
            </div>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 pt-3 pb-6 space-y-2">
          {/* Mobile Role Switcher */}
          <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 mb-3 border border-slate-200 dark:border-slate-700">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {language === "te" ? "ప్రస్తుత పాత్ర:" : "Current Role:"}
            </span>
            <select
              value={activeRole}
              onChange={(e) => onRoleChange(e.target.value as any)}
              className="text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-transparent"
            >
              <option value="farmer">రైతు (Farmer)</option>
              <option value="buyer">కొనుగోలుదారు (Buyer)</option>
              <option value="agronomist">వ్యవసాయ నిపుణుడు (Agronomist)</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium ${
                    isActive
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 font-semibold"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <Icon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
