"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useApp } from "@/components/AppContext";
import { calculateResidueFinancialPlan, BENCHMARK_RATES } from "@/lib/agronomy/financial-models";
import { CROP_RESIDUE_SPECS } from "@/lib/agronomy/rpr-constants";
import {
  Sliders,
  Calculator,
  ArrowRight,
  TrendingUp,
  Receipt,
  ShieldCheck,
  Info,
  DollarSign,
  PieChart,
  ShoppingBag,
} from "lucide-react";

function ValueAndAllocationContent() {
  const { language } = useApp();
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialCrop = searchParams.get("crop") || "paddy";
  const initialTons = Number(searchParams.get("tons")) || 6.2;
  const initialAcres = Number(searchParams.get("acres")) || 4.5;

  const [cropKey, setCropKey] = useState<string>(initialCrop);
  const [totalTons, setTotalTons] = useState<number>(initialTons);
  const [fieldAreaAcres, setFieldAreaAcres] = useState<number>(initialAcres);

  // Split allocation percentages (must sum to 100%)
  const [mulchPercent, setMulchPercent] = useState<number>(30);
  const [incorpPercent, setIncorpPercent] = useState<number>(10);
  const [compostPercent, setCompostPercent] = useState<number>(0);
  const [salePercent, setSalePercent] = useState<number>(60);

  // Contract & custom rates
  const [buyerOfferRate, setBuyerOfferRate] = useState<number>(1950);
  const [customBalingRate, setCustomBalingRate] = useState<number>(480);

  const spec = CROP_RESIDUE_SPECS[cropKey] || CROP_RESIDUE_SPECS.paddy;

  // Compute tonnages
  const mulchTons = Math.round(((totalTons * mulchPercent) / 100) * 10) / 10;
  const incorpTons = Math.round(((totalTons * incorpPercent) / 100) * 10) / 10;
  const compostTons = Math.round(((totalTons * compostPercent) / 100) * 10) / 10;
  const saleTons = Math.round(((totalTons * salePercent) / 100) * 10) / 10;

  // Run deterministic calculation engine
  const financialResult = calculateResidueFinancialPlan({
    cropKey,
    fieldAreaAcres,
    totalResidueTons: totalTons,
    allocation: {
      mulchTons,
      incorporationTons: incorpTons,
      compostTons,
      saleTons,
    },
    customCosts: {
      buyerOfferPricePerTon: buyerOfferRate,
      balingCostPerTon: customBalingRate,
    },
  });

  const handleCreateListingForSale = () => {
    // Navigate to Marketplace with sale tons prefilled
    router.push(`/marketplace?action=new_listing&crop=${cropKey}&tons=${saleTons}&price=${buyerOfferRate}`);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
          <Sliders className="w-3.5 h-3.5" />
          <span>Core Journey: Step 4 of 7 — Value Intelligence & Split Allocation</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
          {language === "te" ? "వ్యర్థాల విలువ & విభజన ప్రణాళిక (Value & Split Planner)" : "Residue Value Intelligence & Split Planner"}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {language === "te"
            ? "కొంత భాగాన్ని పొలంలోనే ఉంచి సేంద్రియ బలాన్ని పొందండి, మిగిలిన భాగాన్ని కొనుగోలుదారులకు అమ్మి నగదు సంపాదించండి."
            : "Deterministic financial modeling comparing in-situ nutrient retention vs ex-situ biomass sale cashflow."}
        </p>
      </div>

      {/* Engineering Transparency Notice */}
      <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 flex items-center justify-between gap-4 text-xs text-emerald-900 dark:text-emerald-200">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            <strong>Deterministic Financial Engine:</strong> All monetary values are pure arithmetic functions based on Telangana agro-market benchmarks. No AI hallucination of profits.
          </span>
        </div>
        <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-full">
          Currency: INR (₹)
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Interactive Split Sliders */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-5 shadow-sm">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span>{language === "te" ? "విభజన కేటాయింపులు (Split Allocations):" : "Split Allocation Percentages:"}</span>
              <span className="text-xs font-mono font-bold text-slate-500">{totalTons} Tons Total</span>
            </h3>

            {/* Slider 1: Ex-Situ Sale */}
            <div className="space-y-1.5 bg-emerald-50/50 dark:bg-emerald-950/20 p-3.5 rounded-2xl border border-emerald-200/60 dark:border-emerald-800/40">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
                  🛒 {language === "te" ? "పరిశ్రమలకు విక్రయం (Sale):" : "Biomass Sale to Buyers:"}
                </span>
                <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                  {salePercent}% ({saleTons} Tons)
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={salePercent}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setSalePercent(val);
                  setMulchPercent(Math.max(0, 100 - val - incorpPercent - compostPercent));
                }}
                className="w-full accent-emerald-600"
              />
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                Generates liquid cashflow; exports biomass off-farm
              </span>
            </div>

            {/* Slider 2: In-Situ Surface Mulch */}
            <div className="space-y-1.5 bg-blue-50/50 dark:bg-blue-950/20 p-3.5 rounded-2xl border border-blue-200/60 dark:border-blue-800/40">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-900 dark:text-blue-300">
                  🌿 {language === "te" ? "నేలపై ఆచ్ఛాదన (Mulch):" : "Surface Retention (Mulch):"}
                </span>
                <span className="text-xs font-mono font-bold text-blue-700 dark:text-blue-400">
                  {mulchPercent}% ({mulchTons} Tons)
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={mulchPercent}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setMulchPercent(val);
                  setSalePercent(Math.max(0, 100 - val - incorpPercent - compostPercent));
                }}
                className="w-full accent-blue-600"
              />
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                Saves 2-3 irrigations & stops early weed emergence
              </span>
            </div>

            {/* Slider 3: Soil Incorporation */}
            <div className="space-y-1.5 bg-purple-50/50 dark:bg-purple-950/20 p-3.5 rounded-2xl border border-purple-200/60 dark:border-purple-800/40">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-purple-900 dark:text-purple-300">
                  🚜 {language === "te" ? "భూమిలో కలపడం (Incorporation):" : "Rotavator Incorporation:"}
                </span>
                <span className="text-xs font-mono font-bold text-purple-700 dark:text-purple-400">
                  {incorpPercent}% ({incorpTons} Tons)
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={incorpPercent}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setIncorpPercent(val);
                  setSalePercent(Math.max(0, 100 - mulchPercent - val - compostPercent));
                }}
                className="w-full accent-purple-600"
              />
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                Builds permanent topsoil organic matter
              </span>
            </div>

            {/* Custom Rate Overrides */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                Contract Pricing & Custom Costs:
              </span>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-slate-500 block">Buyer Offer (₹/ton):</label>
                  <input
                    type="number"
                    value={buyerOfferRate}
                    onChange={(e) => setBuyerOfferRate(Number(e.target.value))}
                    className="w-full text-xs font-mono font-semibold p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 block">Custom Baling (₹/ton):</label>
                  <input
                    type="number"
                    value={customBalingRate}
                    onChange={(e) => setCustomBalingRate(Number(e.target.value))}
                    className="w-full text-xs font-mono font-semibold p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Deterministic Net Outcome & Itemized Audit Sheet */}
        <div className="lg:col-span-7 space-y-6">
          {/* Main Net Outcome Highlight Card */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950 rounded-3xl p-6 sm:p-8 text-white border border-emerald-800/40 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                Total Comprehensive Value (మొత్తం ప్రయోజనం)
              </span>
              <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                Cashflow + Agronomic Savings
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-4xl sm:text-5xl font-black text-white">
                ₹{financialResult.totalComprehensiveBenefitInr.toLocaleString("en-IN")}
              </span>
              <span className="text-xs text-slate-400">Net Estimated Benefit</span>
            </div>

            <div className="pt-4 border-t border-slate-800 grid grid-cols-3 gap-3 text-center">
              <div className="bg-slate-800/50 p-2.5 rounded-xl border border-slate-700/60">
                <span className="text-[10px] text-slate-400 block">Liquid Cashflow:</span>
                <span className="text-sm font-bold text-emerald-400 font-mono">
                  ₹{financialResult.netLiquidCashFlowInr.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="bg-slate-800/50 p-2.5 rounded-xl border border-slate-700/60">
                <span className="text-[10px] text-slate-400 block">Fertilizer Saved:</span>
                <span className="text-sm font-bold text-cyan-400 font-mono">
                  ₹{financialResult.inSituFertilizerNutrientValueInr.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="bg-slate-800/50 p-2.5 rounded-xl border border-slate-700/60">
                <span className="text-[10px] text-slate-400 block">Weed/Water Saved:</span>
                <span className="text-sm font-bold text-amber-400 font-mono">
                  ₹{financialResult.irrigationWeedicideSavingsInr.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>

          {/* Itemized Audit Sheet */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
            <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="flex items-center gap-1.5">
                <Receipt className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{language === "te" ? "ఖర్చు & ఆదాయాల పూర్తి వివరాలు (Itemized Sheet):" : "Itemized Audit Breakdown:"}</span>
              </span>
              <span className="text-[11px] font-normal text-slate-400">
                Unit Economics: ₹{financialResult.netPerTonInr}/ton
              </span>
            </h4>

            <div className="space-y-2">
              {financialResult.itemizedLines.map((line) => {
                const isPositive = line.totalAmountInr >= 0;
                return (
                  <div
                    key={line.id}
                    className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs"
                  >
                    <div className="space-y-0.5 max-w-[70%]">
                      <span className="font-semibold text-slate-900 dark:text-white block">
                        {language === "te" ? line.teluguLabel : line.label}
                      </span>
                      <span className="text-[10px] text-slate-400 block">
                        Source: {line.assumptionSource}
                      </span>
                    </div>

                    <div className="text-right">
                      <span
                        className={`font-mono font-bold text-sm ${
                          isPositive ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {isPositive ? `+₹${line.totalAmountInr.toLocaleString("en-IN")}` : `-₹${Math.abs(line.totalAmountInr).toLocaleString("en-IN")}`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Forward CTA to Marketplace */}
          {saleTons > 0 && (
            <button
              onClick={handleCreateListingForSale}
              className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-xl shadow-emerald-600/25 transition-all hover:scale-[1.01]"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>
                {language === "te"
                  ? `ఈ ${saleTons} టన్నుల కోసం మార్కెట్లో లిస్టింగ్ సృష్టించండి (Create Listing)`
                  : `Proceed to Step 5: List ${saleTons} Tons on Marketplace`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ValueAndAllocationPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-400">Loading Value & Allocation Planner...</div>}>
      <ValueAndAllocationContent />
    </Suspense>
  );
}
