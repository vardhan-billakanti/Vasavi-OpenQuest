"use client";

import React from "react";
import { SupportedLanguage } from "@/lib/agronomy/telugu-translations";

interface DemoBannerProps {
  language?: SupportedLanguage;
}

export function DemoBanner({ language = "te" }: DemoBannerProps) {
  return (
    <aside
      aria-label="Demo environment notification"
      className="w-full bg-[#f3f3ef] border-b border-borderline text-ink text-[11px] sm:text-xs py-2 px-4 transition-colors"
    >
      <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-vermilion flex-shrink-0" />
          <span>
            {language === "te" ? (
              <>
                <strong className="font-semibold text-ink">[పరిశీలన మోడ్]:</strong> సిమ్యులేటెడ్ కొనుగోలుదారులు, నేల పరీక్షలు మరియు ప్రామాణిక మార్కెట్ ధరలు స్పష్టంగా గుర్తించబడ్డాయి. ద్రవ్య గణనలు 100% పారదర్శక సూత్రాల ప్రకారం జరుగుతాయి.
              </>
            ) : (
              <>
                <strong className="font-semibold text-ink">[Simulated Evaluation Mode]:</strong> Synthetic buyers, benchmark prices, and soil profiles are explicitly labeled. Financial calculations are 100% deterministic.
              </>
            )}
          </span>
        </div>
        <div className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono text-muted uppercase tracking-wider flex-shrink-0">
          <span>Machinery Rental Excluded</span>
        </div>
      </div>
    </aside>
  );
}
