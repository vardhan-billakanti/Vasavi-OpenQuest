"use client";

import React from "react";
import { Info, ShieldAlert } from "lucide-react";

interface DemoBannerProps {
  language?: "te" | "en";
}

export function DemoBanner({ language = "te" }: DemoBannerProps) {
  return (
    <aside
      aria-label="Demo environment notification"
      className="bg-amber-500/10 border-b border-amber-500/20 text-amber-900 dark:text-amber-200 text-xs px-4 py-2 transition-all"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>
            {language === "te" ? (
              <>
                <strong className="font-semibold">[పరిశీలన మోడ్ / డెమో డేటా]:</strong> కొనుగోలుదారుల వివరాలు, నమూనా నేల పరీక్షలు మరియు ప్రామాణిక మార్కెట్ ధరలు స్పష్టంగా లేబుల్ చేయబడ్డాయి. AI ఎప్పుడూ ధరలను స్వయంగా సృష్టించదు.
              </>
            ) : (
              <>
                <strong className="font-semibold">[Simulated Evaluation Mode]:</strong> Synthetic buyers, soil tests, and benchmark prices are explicitly labeled. Financial calculations are 100% deterministic.
              </>
            )}
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded-full text-[11px] font-medium border border-emerald-500/20">
          <ShieldAlert className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Machinery Rental Excluded by Design</span>
        </div>
      </div>
    </aside>
  );
}
