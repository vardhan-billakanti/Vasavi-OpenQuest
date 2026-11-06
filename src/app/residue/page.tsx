"use client";

import React, { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/components/AppContext";
import { ResidueTabNav } from "@/components/ResidueTabNav";
import {
  Camera,
  Scale,
  Sliders,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Layers,
  Leaf,
} from "lucide-react";

function ResidueHubContent() {
  const { language } = useApp();
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as any) || "identify";
  const [activeTab, setActiveTab] = useState<"identify" | "estimate" | "value" | "marketplace">(
    ["identify", "estimate", "value", "marketplace"].includes(initialTab) ? initialTab : "identify"
  );

  useEffect(() => {
    const tabParam = searchParams.get("tab") as any;
    if (tabParam && ["identify", "estimate", "value", "marketplace"].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const steps = [
    {
      id: "identify",
      stepNum: "01",
      title: language === "te" ? "వ్యర్థాల గుర్తింపు (Identify)" : "Identify Residue",
      desc:
        language === "te"
          ? "పొలం ఫోటో తీసి పంట రకం, కొయ్యల ఎత్తు మరియు గడ్డి రూపాన్ని వెంటనే గుర్తించండి."
          : "Upload field photo to classify stubble category, height, and physical form with confidence scoring.",
      actionText: language === "te" ? "ఫోటో తీసి గుర్తించండి" : "Open Camera / Identify",
      href: "/residue/identify",
      icon: Camera,
      badge: "Vision Engine",
    },
    {
      id: "estimate",
      stepNum: "02",
      title: language === "te" ? "పరిమాణ గణన (Estimate)" : "Quantity Estimator",
      desc:
        language === "te"
          ? "విస్తీర్ణం మరియు ధాన్యం దిగుబడి ఆధారంగా టన్నుల్లో పొడి జీవద్రవ్యాన్ని లెక్కించండి."
          : "Calculate dry biomass tonnages using transparent ICAR residue-to-product (RPR) university formulas.",
      actionText: language === "te" ? "టన్నులను లెక్కించండి" : "Calculate Dry Tonnage",
      href: "/residue/estimate",
      icon: Scale,
      badge: "ICAR RPR Formula",
    },
    {
      id: "value",
      stepNum: "03",
      title: language === "te" ? "విలువ & ప్రణాళిక (Value)" : "Value & Allocation",
      desc:
        language === "te"
          ? "కొంత నేలపై ఉంచి, మిగిలినది మార్కెట్లో విక్రయించేలా ఖచ్చితమైన లాభాన్ని ప్లాన్ చేయండి."
          : "Plan multi-option splits (e.g. 40% mulch + 60% sale) with custom baling costs and soil nutrient credits.",
      actionText: language === "te" ? "లాభాన్ని ప్లాన్ చేయండి" : "Plan Value & Split",
      href: "/residue/value",
      icon: Sliders,
      badge: "State Benchmarks",
    },
    {
      id: "marketplace",
      stepNum: "04",
      title: language === "te" ? "బయోమాస్ మార్కెట్ (Marketplace)" : "Residue Marketplace",
      desc:
        language === "te"
          ? "ధృవీకరించిన బయో-ఎనర్జీ మరియు పెల్లెట్ కొనుగోలుదారులతో కనెక్ట్ అవ్వండి."
          : "Connect directly with verified industrial off-takers with privacy-gated farm coordinates.",
      actionText: language === "te" ? "మార్కెట్లో విక్రయించండి" : "Browse & Sell",
      href: "/marketplace",
      icon: ShoppingBag,
      badge: "Verified Buyers",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-7 font-sans">
      {/* Header */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-mint text-ink border border-[#b6c7a6]">
            <Leaf className="w-3.5 h-3.5 text-cobalt" />
            <span>{language === "te" ? "పంట వ్యర్థాల నిర్వహణ" : "Crop Residue Management"}</span>
          </span>
          <span className="text-[11px] font-mono text-muted border border-borderline px-2.5 py-0.5 rounded-full bg-white">
            ICAR-CRIDA / PJTSAU Protocols
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-ink">
          {language === "te"
            ? "పంట వ్యర్థాల సమగ్ర నిర్వహణ"
            : "Crop Residue Workspace & Intelligence"}
        </h1>
        <p className="text-xs sm:text-sm text-muted max-w-2xl font-normal leading-relaxed">
          {language === "te"
            ? "కొయ్యలను గుర్తించండి, ఎకరానికి పొడి బరువును లెక్కించండి, నేల ఆచ్ఛాదన లేదా మార్కెట్ అమ్మకాన్ని ప్లాన్ చేయండి."
            : "Identify field stubble, calculate dry biomass tons, plan field mulching, and connect with verified buyers."}
        </p>

        {/* Optional Methodology Drawer */}
        <details className="bg-white border border-borderline rounded-2xl p-3.5 text-xs text-muted shadow-xs cursor-pointer">
          <summary className="font-medium text-ink select-none flex items-center justify-between">
            <span className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cobalt" />
              <span>
                {language === "te"
                  ? "వ్యర్థాల నిర్వహణ శాస్త్రీయ సూత్రాలు (వివరాలు చూడండి)"
                  : "Agronomic Formulas & Sourcing Standards (Click to expand)"}
              </span>
            </span>
            <span className="text-[10px] font-mono text-muted">▼ Details</span>
          </summary>
          <div className="mt-3 pt-3 border-t border-borderline space-y-2 leading-relaxed">
            <p>
              {language === "te"
                ? "వరి, పత్తి, మొక్కజొన్న వ్యర్థాల గణన ICAR మరియు PJTSAU నిర్ధారించిన Residue-to-Product Ratios (RPR) ఆధారంగా జరుగుతుంది. అధిక C:N నిష్పత్తి గల వరి గడ్డిని నేలలో కలియదున్నేటప్పుడు నత్రజని లోపం రాకుండా ఎకరానికి 30-35 కిలోల యూరియా సిఫార్సు చేయబడింది."
                : "Biomass estimation utilizes official Residue-to-Product Ratio (RPR) coefficients from ICAR and PJTSAU agronomy packages. For in-situ incorporation of high C:N straw (e.g. paddy 80:1), a starter dose of 30-35 kg urea/acre is factored to prevent microbial nitrogen lockup."}
            </p>
          </div>
        </details>
      </div>

      {/* Unified 4-Step Residue Tab Navigation */}
      <ResidueTabNav language={language} activeTab={activeTab} />

      {/* 4 Interactive Operational Step Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
        {steps.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.id}
              className="card-editorial p-6 sm:p-7 flex flex-col justify-between space-y-5 bg-white border border-borderline rounded-3xl hover:border-ink transition-all group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-paper border border-borderline flex items-center justify-center text-ink group-hover:bg-ink group-hover:text-white transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-muted uppercase tracking-wider block">
                        STEP {s.stepNum}
                      </span>
                      <h3 className="text-base font-semibold text-ink tracking-tight">
                        {s.title}
                      </h3>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono uppercase bg-[#f0f0ec] text-muted px-2 py-0.5 rounded border border-borderline">
                    {s.badge}
                  </span>
                </div>

                <p className="text-xs text-muted leading-relaxed">
                  {s.desc}
                </p>
              </div>

              <div className="pt-4 border-t border-borderline flex items-center justify-between">
                <Link
                  href={s.href}
                  className="btn-editorial-primary text-xs py-2 px-4 inline-flex items-center gap-1.5"
                >
                  <span>{s.actionText}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <span className="text-[11px] font-mono text-muted">
                  {language === "te" ? "దశ" : "Stage"} {s.stepNum}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function ResidueHubPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs text-muted">Loading Crop Residue Workspace...</div>}>
      <ResidueHubContent />
    </Suspense>
  );
}
