"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { SupportedLanguage } from "@/lib/agronomy/telugu-translations";

interface FooterProps {
  language: SupportedLanguage;
}

export const Footer = React.memo(function Footer({ language = "te" }: FooterProps) {
  return (
    <footer className="w-full bg-paper border-t border-borderline mt-20 text-ink">
      {/* Main Footer Metadata */}
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 py-12">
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
                ? "తెలంగాణ రైతుల కోసం రూపొందించబడిన పంట వ్యర్థాల నిర్వహణ, నేల ఆరోగ్యం మరియు పారదర్శక బయోమాస్ విక్రయ వేదిక."
                : "A platform empowering Telangana farmers to manage crop residue, improve soil health, and connect directly with verified biomass buyers."}
            </p>
          </div>

          <div className="md:col-span-3 space-y-2 text-xs">
            <span className="font-semibold text-ink uppercase tracking-wider block mb-2">
              {language === "te" ? "ముఖ్య విభాగాలు" : "Platform Modules"}
            </span>
            <ul className="space-y-1.5 text-muted">
              <li>
                <Link href="/disease" className="hover:text-ink transition-colors">
                  {language === "te" ? "పంట రక్షణ" : "Crop Disease & Protection"}
                </Link>
              </li>
              <li>
                <Link href="/residue/identify" className="hover:text-ink transition-colors">
                  {language === "te" ? "పంట వ్యర్థాలు" : "Crop Residue"}
                </Link>
              </li>
              <li>
                <Link href="/marketplace" className="hover:text-ink transition-colors">
                  {language === "te" ? "బయోమాస్ మార్కెట్" : "Biomass Marketplace"}
                </Link>
              </li>
              <li>
                <Link href="/soil" className="hover:text-ink transition-colors">
                  {language === "te" ? "నేల ఆరోగ్యం" : "Soil Health"}
                </Link>
              </li>
              <li>
                <Link href="/impact" className="hover:text-ink transition-colors">
                  {language === "te" ? "పర్యావరణ నివేదిక" : "Impact Ledger"}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2 text-xs">
            <span className="font-semibold text-ink uppercase tracking-wider block mb-2">
              {language === "te" ? "గోప్యత & భద్రత" : "Privacy & Security"}
            </span>
            <p className="text-muted leading-relaxed">
              {language === "te"
                ? "ఒప్పందం ఖరారయ్యే వరకు పొలం సర్వే నంబర్లు మరియు ఫోన్ నంబర్లు పూర్తిగా గోప్యంగా ఉంచబడతాయి."
                : "Farm survey locations and phone numbers remain private until purchase requests are confirmed."}
            </p>
            <div className="pt-3">
              <span className="inline-block border border-borderline px-3 py-1 text-[11px] font-mono text-ink bg-white">
                Telangana (TS)
              </span>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-borderline flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <span>© 2026 HarithaMila. Built for farmers and verified bio-energy off-takers.</span>
          <div className="flex items-center gap-4 text-[11px] font-mono">
            <span>Telangana State</span>
            <span>•</span>
            <span>Clean Agriculture</span>
          </div>
        </div>
      </div>
    </footer>
  );
});
