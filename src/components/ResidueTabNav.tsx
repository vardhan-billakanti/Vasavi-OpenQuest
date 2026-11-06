"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Camera, Scale, Sliders, ShoppingBag } from "lucide-react";
import { SupportedLanguage } from "@/lib/agronomy/telugu-translations";
import { useApp } from "@/components/AppContext";

interface ResidueTabNavProps {
  language?: SupportedLanguage;
  activeTab?: "identify" | "estimate" | "value" | "marketplace";
}

export const ResidueTabNav = React.memo(function ResidueTabNav({
  language: propLang,
  activeTab,
}: ResidueTabNavProps) {
  const pathname = usePathname();
  const { language: ctxLang } = useApp();
  const language = propLang || ctxLang || "te";

  const currentTab =
    activeTab ||
    (pathname.includes("/identify")
      ? "identify"
      : pathname.includes("/estimate")
      ? "estimate"
      : pathname.includes("/value") || pathname.includes("/recommendations")
      ? "value"
      : pathname.includes("/marketplace")
      ? "marketplace"
      : "identify");

  const tabs = [
    {
      id: "identify",
      href: "/residue/identify",
      label: language === "te" ? "1. వ్యర్థాల గుర్తింపు" : "1. Identify Residue",
      icon: Camera,
    },
    {
      id: "estimate",
      href: "/residue/estimate",
      label: language === "te" ? "2. పరిమాణ గణన" : "2. Quantity Estimate",
      icon: Scale,
    },
    {
      id: "value",
      href: "/residue/value",
      label: language === "te" ? "3. విలువ & ప్రణాళిక" : "3. Value & Allocation",
      icon: Sliders,
    },
    {
      id: "marketplace",
      href: "/marketplace",
      label: language === "te" ? "4. బయోమాస్ మార్కెట్" : "4. Marketplace",
      icon: ShoppingBag,
    },
  ];

  return (
    <div className="w-full bg-[#f0f0ec] p-1 rounded-2xl flex flex-wrap gap-1 border border-borderline">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = currentTab === tab.id;
        return (
          <Link
            key={tab.id}
            href={tab.href}
            className={`flex-1 min-w-[140px] py-2.5 px-4 rounded-xl text-xs font-semibold tracking-tight transition-all flex items-center justify-center gap-2 no-underline ${
              isActive
                ? "bg-white text-ink shadow-[0_1px_4px_rgba(0,0,0,0.06)] border border-borderline"
                : "text-muted hover:text-ink hover:bg-white/50"
            }`}
          >
            <Icon className={`w-3.5 h-3.5 ${isActive ? "text-cobalt" : "text-muted"}`} />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </div>
  );
});
