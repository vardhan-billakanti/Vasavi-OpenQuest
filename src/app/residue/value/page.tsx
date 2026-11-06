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

  const [mulchPercent, setMulchPercent] = useState<number>(30);
  const [incorpPercent, setIncorpPercent] = useState<number>(10);
  const [compostPercent, setCompostPercent] = useState<number>(0);
  const [salePercent, setSalePercent] = useState<number>(60);

  const [buyerOfferRate, setBuyerOfferRate] = useState<number>(1950);
  const [customBalingRate, setCustomBalingRate] = useState<number>(480);

  const spec = CROP_RESIDUE_SPECS[cropKey] || CROP_RESIDUE_SPECS.paddy;

  const mulchTons = Math.round(((totalTons * mulchPercent) / 100) * 10) / 10;
  const incorpTons = Math.round(((totalTons * incorpPercent) / 100) * 10) / 10;
  const compostTons = Math.round(((totalTons * compostPercent) / 100) * 10) / 10;
  const saleTons = Math.round(((totalTons * salePercent) / 100) * 10) / 10;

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
    router.push(`/marketplace?action=new_listing&crop=${cropKey}&tons=${saleTons}&price=${buyerOfferRate}`);
  };

  return (
    <div className="max-w-[1240px] mx-auto space-y-10">
      {/* Header */}
      <div className="space-y-3 pb-6 border-b border-borderline">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-muted">
          <span>04. VALUE & SPLIT</span>
          <span>•</span>
          <span>Economic Planning Model</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-ink">
          {language === "te" ? "వ్యర్థాల విలువ & విభజన ప్రణాళిక (Value & Split Planner)" : "Residue Value Intelligence & Split Planner"}
        </h1>
        <p className="text-sm text-[#41413f] max-w-2xl leading-relaxed">
          {language === "te"
            ? "కొంత భాగాన్ని పొలంలోనే ఉంచి సేంద్రియ బలాన్ని పొందండి, మిగిలిన భాగాన్ని కొనుగోలుదారులకు అమ్మి నగదు సంపాదించండి."
            : "Financial modeling comparing in-situ nutrient retention vs ex-situ biomass sale cashflow."}
        </p>
      </div>

      {/* Valuation Methodology Notice */}
      <div className="card-editorial p-4 flex items-center justify-between gap-4 text-xs bg-[#fbfbf9]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-ink flex-shrink-0" />
          <span className="text-[#41413f]">
            {language === "te" ? (
              <>
                <strong>పారదర్శక ఆర్థిక గణన:</strong> అన్ని వ్యయాలు మరియు ఆదాయాలు వ్యవసాయ విశ్వవిద్యాలయ ప్రమాణాలు మరియు కస్టమ్ హైరింగ్ కేంద్రాల (CHC) అధికారిక ధరల ఆధారంగా లెక్కించబడతాయి.
              </>
            ) : (
              <>
                <strong>Transparent Economics:</strong> All monetary values and operational expenses are calculated using state agricultural university benchmarks and Custom Hiring Center (CHC) standard rates.
              </>
            )}
          </span>
        </div>
        <span className="font-mono text-[11px] text-muted border border-borderline px-2 py-0.5 bg-white">
          Currency: INR (₹)
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Interactive Allocation Sliders */}
        <div className="lg:col-span-5 space-y-6">
          <div className="card-editorial p-6 sm:p-7 space-y-5">
            <div className="pb-3 border-b border-borderline flex items-center justify-between">
              <span className="font-semibold text-xs uppercase tracking-wider text-ink">
                {language === "te" ? "విభజన కేటాయింపులు:" : "Split Allocation Percentages:"}
              </span>
              <span className="text-xs font-mono text-muted">{totalTons} Tons Total</span>
            </div>

            {/* Slider 1: Ex-Situ Sale */}
            <div className="p-4 border border-borderline bg-white space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">
                  🛒 {language === "te" ? "పరిశ్రమలకు విక్రయం (Sale):" : "Biomass Sale to Off-takers:"}
                </span>
                <span className="font-mono font-bold text-ink">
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
                className="w-full accent-ink"
              />
              <span className="text-[10px] text-muted block">
                Generates liquid cashflow; exports biomass off-farm
              </span>
            </div>

            {/* Slider 2: Surface Mulch */}
            <div className="p-4 border border-borderline bg-white space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">
                  🌿 {language === "te" ? "నేలపై ఆచ్ఛాదన (Mulch):" : "Surface Retention (Mulch):"}
                </span>
                <span className="font-mono font-bold text-ink">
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
                className="w-full accent-ink"
              />
              <span className="text-[10px] text-muted block">
                Conserves 2-3 irrigations & stops early weed emergence
              </span>
            </div>

            {/* Slider 3: Soil Incorporation */}
            <div className="p-4 border border-borderline bg-white space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">
                  🚜 {language === "te" ? "భూమిలో కలపడం (Incorporation):" : "Rotavator Incorporation:"}
                </span>
                <span className="font-mono font-bold text-ink">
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
                className="w-full accent-ink"
              />
              <span className="text-[10px] text-muted block">
                Enhances active soil organic carbon
              </span>
            </div>

            {/* Custom Costs Overrides */}
            <div className="pt-3 border-t border-borderline space-y-3">
              <span className="text-xs font-semibold text-ink uppercase tracking-wider block">
                Pricing & Hiring Benchmarks:
              </span>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-[10px] text-muted block">Buyer Offer (₹/ton):</label>
                  <input
                    type="number"
                    value={buyerOfferRate}
                    onChange={(e) => setBuyerOfferRate(Number(e.target.value))}
                    className="w-full p-2 border border-borderline bg-white text-ink font-mono font-medium focus:border-ink focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-muted block">Custom Baling (₹/ton):</label>
                  <input
                    type="number"
                    value={customBalingRate}
                    onChange={(e) => setCustomBalingRate(Number(e.target.value))}
                    className="w-full p-2 border border-borderline bg-white text-ink font-mono font-medium focus:border-ink focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Floating Dark Metric Card & Itemized Audit Sheet */}
        <div className="lg:col-span-7 space-y-6">
          {/* Main Net Outcome Dark Metric Card */}
          <div className="metric-card-dark p-7 sm:p-9 space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-widest text-white/70">
                Total Comprehensive Value (మొత్తం ప్రయోజనం)
              </span>
              <span className="text-[10px] font-mono border border-white/20 px-2 py-0.5 rounded text-white/80">
                Cashflow + Agronomic Credits
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-5xl sm:text-6xl font-bold font-mono text-white tracking-tight">
                ₹{financialResult.totalComprehensiveBenefitInr.toLocaleString("en-IN")}
              </span>
              <span className="text-xs text-white/60">Net Estimated Benefit</span>
            </div>

            <div className="pt-4 border-t border-white/10 grid grid-cols-3 gap-3 text-center">
              <div className="p-2.5 border border-white/10 bg-white/5">
                <span className="text-[10px] text-white/60 font-mono block">Liquid Cashflow:</span>
                <span className="text-base font-bold text-mint font-mono">
                  ₹{financialResult.netLiquidCashFlowInr.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="p-2.5 border border-white/10 bg-white/5">
                <span className="text-[10px] text-white/60 font-mono block">Fertilizer Saved:</span>
                <span className="text-base font-bold text-lavender font-mono">
                  ₹{financialResult.inSituFertilizerNutrientValueInr.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="p-2.5 border border-white/10 bg-white/5">
                <span className="text-[10px] text-white/60 font-mono block">Weed/Water Saved:</span>
                <span className="text-base font-bold text-white font-mono">
                  ₹{financialResult.irrigationWeedicideSavingsInr.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>

          {/* Itemized Audit Sheet */}
          <div className="card-editorial p-6 sm:p-7 space-y-4">
            <div className="pb-3 border-b border-borderline flex items-center justify-between">
              <span className="font-semibold text-xs uppercase tracking-wider text-ink flex items-center gap-1.5">
                <Receipt className="w-3.5 h-3.5 text-muted" />
                <span>{language === "te" ? "ఖర్చు & ఆదాయాల పూర్తి వివరాలు:" : "Itemized Audit Breakdown:"}</span>
              </span>
              <span className="text-[11px] font-mono text-muted">
                Unit Economics: ₹{financialResult.netPerTonInr}/ton
              </span>
            </div>

            <div className="space-y-2">
              {financialResult.itemizedLines.map((line) => {
                const isPositive = line.totalAmountInr >= 0;
                return (
                  <div
                    key={line.id}
                    className="flex items-center justify-between p-3 border border-borderline bg-[#fcfcfb] text-xs"
                  >
                    <div className="space-y-0.5 max-w-[70%]">
                      <span className="font-medium text-ink block">
                        {language === "te" ? line.teluguLabel : line.label}
                      </span>
                      <span className="text-[10px] text-muted block font-mono">
                        Source: {line.assumptionSource}
                      </span>
                    </div>

                    <div className="text-right">
                      <span
                        className={`font-mono font-bold text-sm ${
                          isPositive ? "text-emerald-700" : "text-vermilion"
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
              className="btn-editorial-primary w-full h-14"
            >
              <ShoppingBag className="w-4 h-4 mr-1" />
              <span>
                {language === "te"
                  ? `ఈ ${saleTons} టన్నుల కోసం మార్కెట్లో లిస్టింగ్ సృష్టించండి (Create Listing)`
                  : `Proceed to Step 5: List ${saleTons} Tons on Marketplace`}
              </span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ValueAndAllocationPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-muted font-mono text-xs">Loading Value & Allocation Planner...</div>}>
      <ValueAndAllocationContent />
    </Suspense>
  );
}
