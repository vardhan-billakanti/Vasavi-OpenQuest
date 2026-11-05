"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useApp } from "@/components/AppContext";
import { CROP_RESIDUE_SPECS } from "@/lib/agronomy/rpr-constants";
import {
  Scale,
  Calculator,
  ArrowRight,
  Info,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Sparkles,
} from "lucide-react";

function QuantityEstimateContent() {
  const { language } = useApp();
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialCrop = searchParams.get("crop") || "paddy";
  const initialForm = searchParams.get("form") || "standing_stubble";

  const [cropKey, setCropKey] = useState<string>(initialCrop);
  const [fieldAreaAcres, setFieldAreaAcres] = useState<number>(4.5);
  const [grainYieldQuintals, setGrainYieldQuintals] = useState<number>(22.0);
  const [harvestMethod, setHarvestMethod] = useState<string>("combine_without_sms");
  const [moisturePct, setMoisturePct] = useState<number>(15.0);
  const [calculatedData, setCalculatedData] = useState<any>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const spec = CROP_RESIDUE_SPECS[cropKey] || CROP_RESIDUE_SPECS.paddy;

  const runCalculation = async () => {
    setIsCalculating(true);
    try {
      const res = await fetch("/api/residue/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cropKey,
          fieldAreaAcres,
          grainYieldQuintalsPerAcre: grainYieldQuintals,
          harvestMethod,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setCalculatedData(json.data);
      }
    } catch (err) {
      console.error("Calculation fetch failed:", err);
    } finally {
      setIsCalculating(false);
    }
  };

  useEffect(() => {
    runCalculation();
  }, [cropKey, fieldAreaAcres, grainYieldQuintals, harvestMethod]);

  const handleProceedToRecommend = () => {
    if (calculatedData) {
      // Store in localStorage for Step 3
      const payload = {
        cropKey,
        fieldAreaAcres,
        totalResidueTons: calculatedData.biomassTons.estimated,
        harvestMethod,
      };
      localStorage.setItem("ks_estimate_result", JSON.stringify(payload));
      router.push(`/residue/recommendations?crop=${cropKey}&tons=${calculatedData.biomassTons.estimated}&acres=${fieldAreaAcres}`);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Step Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
          <Scale className="w-3.5 h-3.5" />
          <span>Core Journey: Step 2 of 7 — Understand Quantity</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
          {language === "te" ? "పంట వ్యర్థాల పరిమాణ గణన (Quantity Estimation)" : "Transparent Quantity & Biomass Estimator"}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {language === "te"
            ? "చిత్రం కాకుండా, మీ పొలం విస్తీర్ణం మరియు ధాన్యం దిగుబడి ఆధారంగా ఆర్.పి.ఆర్ సూత్రం ద్వారా వ్యర్థాల బరువును లెక్కించండి."
            : "Deterministic calculation based on farmer-provided field area, grain yield, and certified Residue-to-Product Ratios (RPR)."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Farmer Input Parameters Form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-5 shadow-sm">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span>{language === "te" ? "పొలం వివరాలు (Field Inputs):" : "Field Parameters:"}</span>
              <span className="text-[11px] font-normal text-emerald-600 dark:text-emerald-400">Step 2 Input</span>
            </h3>

            {/* Crop Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {language === "te" ? "పంట రకం (Crop):" : "Crop:"}
              </label>
              <select
                value={cropKey}
                onChange={(e) => setCropKey(e.target.value)}
                className="w-full text-xs font-medium p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              >
                {Object.entries(CROP_RESIDUE_SPECS).map(([key, item]) => (
                  <option key={key} value={key}>
                    {item.cropName} ({item.teluguName})
                  </option>
                ))}
              </select>
            </div>

            {/* Field Area (Acres) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {language === "te" ? "పొలం విస్తీర్ణం (ఎకరాలు):" : "Field Area (Acres):"}
                </label>
                <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {fieldAreaAcres} Acres
                </span>
              </div>
              <input
                type="range"
                min="0.5"
                max="25.0"
                step="0.5"
                value={fieldAreaAcres}
                onChange={(e) => setFieldAreaAcres(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>0.5 Ac</span>
                <span>5 Ac</span>
                <span>15 Ac</span>
                <span>25 Ac</span>
              </div>
            </div>

            {/* Grain Yield (Quintals/Acre) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {language === "te" ? "ధాన్యం దిగుబడి (క్వింటాళ్ళు/ఎకరా):" : "Grain Yield (Quintals/Acre):"}
                </label>
                <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {grainYieldQuintals} Qtl/Ac
                </span>
              </div>
              <input
                type="number"
                step="0.5"
                min="1"
                max="100"
                value={grainYieldQuintals}
                onChange={(e) => setGrainYieldQuintals(Number(e.target.value))}
                className="w-full text-xs font-mono font-semibold p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
              <span className="text-[10px] text-slate-400 block">
                Typical regional average: {spec.standardGrainYieldQuintals} quintals/acre
              </span>
            </div>

            {/* Harvesting Method */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {language === "te" ? "కోత పద్ధతి (Harvesting Method):" : "Harvest Method:"}
              </label>
              <select
                value={harvestMethod}
                onChange={(e) => setHarvestMethod(e.target.value)}
                className="w-full text-xs font-medium p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              >
                <option value="combine_without_sms">Combine Harvester (Standard - leaves 25-35% standing)</option>
                <option value="combine_with_sms">Combine Harvester + SMS (Chopped & spread - 20% standing)</option>
                <option value="manual_sickle">Manual Sickle Cutting (Ground level - 10% standing)</option>
                <option value="mechanical_reaper">Mechanical Reaper (Tractor mounted - 15% standing)</option>
              </select>
            </div>

            {/* Moisture % */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {language === "te" ? "గడ్డి తేమ శాతం (Moisture %):" : "Straw Moisture Content %:"}
                </label>
                <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                  {moisturePct}%
                </span>
              </div>
              <input
                type="range"
                min="10"
                max="35"
                step="1"
                value={moisturePct}
                onChange={(e) => setMoisturePct(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>10% (Dry Bales)</span>
                <span>18% (Equilibrium)</span>
                <span>35% (Fresh Harvest)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Calculated Results, Formula Card & Uncertainty Bounds */}
        <div className="lg:col-span-7 space-y-6">
          {calculatedData ? (
            <div className="space-y-6">
              {/* Primary Output Highlight Box */}
              <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 rounded-3xl p-6 sm:p-8 text-white border border-emerald-800/40 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                    Calculated Dry Biomass (నికర వ్యర్థాల పరిమాణం)
                  </span>
                  <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                    Deterministic Math
                  </span>
                </div>

                <div className="flex items-baseline gap-3">
                  <span className="text-4xl sm:text-5xl font-black text-white">
                    {calculatedData.biomassTons.estimated}
                  </span>
                  <span className="text-lg text-emerald-300 font-semibold">Metric Tons (టన్నులు)</span>
                </div>

                {/* Uncertainty Range */}
                <div className="pt-3 border-t border-slate-800 grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Conservative Minimum:</span>
                    <span className="text-base font-bold text-amber-300 font-mono">
                      {calculatedData.biomassTons.min} tons
                    </span>
                    <span className="text-[10px] text-slate-500 block">Lower RPR variance ({spec.rprRange[0]})</span>
                  </div>

                  <div>
                    <span className="text-[11px] text-slate-400 block">Optimistic Maximum:</span>
                    <span className="text-base font-bold text-cyan-300 font-mono">
                      {calculatedData.biomassTons.max} tons
                    </span>
                    <span className="text-[10px] text-slate-500 block">Upper RPR variance ({spec.rprRange[1]})</span>
                  </div>
                </div>
              </div>

              {/* Formula & Assumptions Card */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>{language === "te" ? "గణన సూత్రం & పద్ధతి (Formula & Assumptions):" : "Agronomic Formula Breakdown:"}</span>
                </h4>

                <div className="bg-slate-50 dark:bg-slate-800/80 rounded-2xl p-4 font-mono text-xs text-slate-800 dark:text-slate-200 space-y-2 border border-slate-200 dark:border-slate-700">
                  <p className="font-bold text-emerald-700 dark:text-emerald-400">
                    Residue Tons = Area × (Grain Yield × 0.1) × RPR × (1 - Stubble Factor)
                  </p>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200 dark:border-slate-700/80 space-y-1">
                    <div>• Field Area = {fieldAreaAcres} Acres</div>
                    <div>• Total Grain = {calculatedData.totalGrainHarvestedTons} tons ({grainYieldQuintals} qtl/acre × 0.1)</div>
                    <div>• Standard RPR (Residue:Grain) = {spec.standardRPR} : 1 (Range: {spec.rprRange[0]} - {spec.rprRange[1]})</div>
                    <div>• Workable Fraction = {calculatedData.formulaExplanation.variables.workableFraction}</div>
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-1 pt-1">
                  <p>
                    <strong>Scientific Authority:</strong> {calculatedData.formulaExplanation.citations}
                  </p>
                  <p>
                    <strong>C:N Ratio:</strong> {spec.carbonNitrogenRatio}:1 ({spec.carbonNitrogenRatio > 70 ? "Wide ratio requires supplemental N" : "Narrow ratio decomposes readily"})
                  </p>
                </div>
              </div>

              {/* Forward Action to Step 3 */}
              <button
                onClick={handleProceedToRecommend}
                className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-xl shadow-emerald-600/25 transition-all hover:scale-[1.01]"
              >
                <span>
                  {language === "te"
                    ? `దశ 3 కు వెళ్ళండి (ఈ ${calculatedData.biomassTons.estimated} టన్నుల కోసం నేల ఆధారిత సలహాలు)`
                    : `Proceed to Step 3: Soil Recommendations for ${calculatedData.biomassTons.estimated} Tons`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-900 rounded-3xl p-12 text-center text-slate-400">
              Calculating biomass parameters...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function QuantityEstimatePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-400">Loading Quantity Estimator...</div>}>
      <QuantityEstimateContent />
    </Suspense>
  );
}
