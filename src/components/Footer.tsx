"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { SupportedLanguage } from "@/lib/agronomy/telugu-translations";

interface FooterProps {
  language: SupportedLanguage;
}

export const Footer = React.memo(function Footer({ language = "te" }: FooterProps) {
  const authorities = [
    { name: "ICAR-CRIDA", label: "Dryland Research", icon: "rings" },
    { name: "PJTSAU", label: "Telangana State Agronomy", icon: "bars" },
    { name: "ICAR-IARI", label: "Agricultural Engineering", icon: "disc" },
    { name: "CPCB India", label: "Clean Air Protocols", icon: "pill" },
    { name: "NCAP", label: "Zero-Burning Matrix", icon: "chat" },
  ];

  return (
    <footer className="w-full bg-paper border-t border-borderline mt-24 text-ink">
      {/* Scientific Authorities Strip matching the Kexsio partner strip */}
      <div className="w-full border-b border-borderline py-10 px-4 sm:px-8">
        <div className="max-w-[1240px] mx-auto">
          <div className="text-[11px] font-mono uppercase tracking-widest text-muted mb-6 text-center sm:text-left">
            {language === "te" ? "శాస్త్రీయ పరిశోధనా ప్రమాణాలు (Grounded Authorities)" : "Agronomic Science & Emission Benchmarks"}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 items-center">
            {authorities.map((item) => (
              <div key={item.name} className="flex items-center gap-3 text-muted hover:text-ink transition-colors">
                <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[9px] font-mono flex-shrink-0">
                  {item.name[0]}
                </span>
                <div>
                  <span className="block text-sm font-semibold tracking-tight text-ink">{item.name}</span>
                  <span className="block text-[11px] text-muted">{item.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Footer Metadata */}
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2.5">
              <Image
                src="/brand/harithamila-logo-trimmed.png"
                alt="HarithaMila Logo"
                width={32}
                height={32}
                className="h-8 w-auto object-contain"
              />
              <span className="font-semibold text-lg tracking-tight">HarithaMila</span>
            </div>
            <p className="text-sm text-muted leading-relaxed max-w-sm">
              {language === "te"
                ? "తెలంగాణ రైతుల కోసం రూపొందించబడిన పంట వ్యర్థాల నిర్వహణ, నేల సేంద్రియ కర్బన గణన మరియు పారదర్శక బయోమాస్ విక్రయ వ్యవస్థ."
                : "An agronomy platform empowering Telangana farmers to measure dry residue, enrich Soil Organic Carbon, and coordinate transparent biomass trade without open burning."}
            </p>
          </div>

          <div className="md:col-span-3 space-y-2 text-xs">
            <span className="font-semibold text-ink uppercase tracking-wider block mb-2">
              {language === "te" ? "ముఖ్య విభాగాలు" : "Platform Modules"}
            </span>
            <ul className="space-y-1.5 text-muted">
              <li>
                <Link href="/disease" className="hover:text-ink transition-colors">
                  {language === "te" ? "పంట తెగుళ్లు & సస్యరక్షణ" : "Crop Disease & Protection"}
                </Link>
              </li>
              <li>
                <Link href="/residue/identify" className="hover:text-ink transition-colors">
                  {language === "te" ? "పంట వ్యర్థాల గుర్తింపు" : "Residue Identification"}
                </Link>
              </li>
              <li>
                <Link href="/residue/recommendations" className="hover:text-ink transition-colors">
                  {language === "te" ? "నేల ఆధారిత సలహాలు" : "Soil-Aware Guidance"}
                </Link>
              </li>
              <li>
                <Link href="/marketplace" className="hover:text-ink transition-colors">
                  {language === "te" ? "బయోమాస్ మార్కెట్" : "Biomass Marketplace"}
                </Link>
              </li>
              <li>
                <Link href="/soil" className="hover:text-ink transition-colors">
                  {language === "te" ? "నేల ఆరోగ్యం & కర్బనం" : "Soil Health & Carbon"}
                </Link>
              </li>
              <li>
                <Link href="/impact" className="hover:text-ink transition-colors">
                  {language === "te" ? "తెలంగాణ ఉద్గారాల నివేదిక" : "Telangana Emissions Ledger"}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2 text-xs">
            <span className="font-semibold text-ink uppercase tracking-wider block mb-2">
              {language === "te" ? "విశ్వసనీయత & భద్రత" : "System Integrity"}
            </span>
            <p className="text-muted leading-relaxed">
              {language === "te"
                ? "ఆర్థిక విలువలు మరియు వ్యర్థాల పరిమాణం వ్యవసాయ విశ్వవిద్యాలయ ప్రమాణాల ప్రకారం లెక్కించబడతాయి. ఒప్పందం ఖరారయ్యే వరకు పొలం సర్వే నంబర్లు మరియు సంప్రదింపు వివరాలు గోప్యంగా ఉంచబడతాయి."
                : "Monetary values and biomass tonnages are calculated based on certified agricultural university benchmarks. Farm survey coordinates and contact details remain protected behind privacy gates until contract execution."}
            </p>
            <div className="pt-3">
              <span className="inline-block border border-borderline px-3 py-1 text-[11px] font-mono text-ink bg-white">
                Region: Telangana State (TS)
              </span>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-borderline flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <span>© 2026 HarithaMila. Built for farmers and verified bio-energy off-takers.</span>
          <div className="flex items-center gap-4 text-[11px] font-mono">
            <span>WCAG 2.1 AA Compliant</span>
            <span>•</span>
            <span>Zero-Burning Mission</span>
          </div>
        </div>
      </div>
    </footer>
  );
});
