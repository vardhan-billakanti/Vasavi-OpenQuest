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
    <div className="max-w-[1240px] mx-auto space-y-10">
      {/* Header */}
      <div className="space-y-3 pb-6 border-b border-borderline">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-muted">
          <span>02. QUANTITY ESTIMATOR</span>
          <span>•</span>
          <span>Traceable RPR Formulas</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-ink">
          {language === "te" ? "పంట వ్యర్థాల పరిమాణ గణన (Quantity Estimation)" : "Transparent Quantity & Biomass Estimator"}
        </h1>
        <p className="text-sm text-[#41413f] max-w-2xl leading-relaxed">
          {language === "te"
            ? "చిత్రం కాకుండా, మీ పొలం విస్తీర్ణం మరియు ధాన్యం దిగుబడి ఆధారంగా ఆర్.పి.ఆర్ సూత్రం ద్వారా వ్యర్థాల బరువును లెక్కించండి."
            : "Deterministic calculation based on farmer-provided field area, grain yield, and certified Residue-to-Product Ratios (RPR)."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Input Parameters Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="card-editorial p-6 sm:p-7 space-y-5">
            <div className="pb-3 border-b border-borderline flex items-center justify-between">
              <span className="font-semibold text-sm text-ink uppercase tracking-wider">
                {language === "te" ? "పొలం వివరాలు (Field Inputs):" : "Field Parameters:"}
              </span>
              <span className="text-[11px] font-mono text-muted">Farmer Direct</span>
            </div>

            {/* Crop Selector */}
            <div className="space-y-1.5 text-xs">
              <label className="text-muted font-medium block">
                {language === "te" ? "పంట రకం (Crop):" : "Crop:"}
              </label>
              <select
                value={cropKey}
                onChange={(e) => setCropKey(e.target.value)}
                className="w-full p-2.5 border border-borderline bg-white text-ink font-medium focus:border-ink focus:outline-none"
              >
                {Object.entries(CROP_RESIDUE_SPECS).map(([key, item]) => (
                  <option key={key} value={key}>
                    {item.cropName} ({item.teluguName})
                  </option>
                ))}
              </select>
            </div>

            {/* Field Area (Acres) */}
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <label className="text-muted font-medium">
                  {language === "te" ? "పొలం విస్తీర్ణం (ఎకరాలు):" : "Field Area (Acres):"}
                </label>
                <span className="font-mono font-bold text-ink">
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
                className="w-full accent-ink"
              />
              <div className="flex justify-between text-[10px] font-mono text-muted">
                <span>0.5 Ac</span>
                <span>5 Ac</span>
                <span>15 Ac</span>
                <span>25 Ac</span>
              </div>
            </div>

            {/* Grain Yield (Quintals/Acre) */}
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <label className="text-muted font-medium">
                  {language === "te" ? "ధాన్యం దిగుబడి (క్వింటాళ్ళు/ఎకరా):" : "Grain Yield (Quintals/Acre):"}
                </label>
                <span className="font-mono font-bold text-ink">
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
                className="w-full p-2.5 border border-borderline bg-white text-ink font-mono font-medium focus:border-ink focus:outline-none"
              />
              <span className="text-[10px] text-muted block">
                Regional reference average: {spec.standardGrainYieldQuintals} qtl/acre
              </span>
            </div>

            {/* Harvesting Method */}
            <div className="space-y-1.5 text-xs">
              <label className="text-muted font-medium block">
                {language === "te" ? "కోత పద్ధతి (Harvesting Method):" : "Harvest Cut Method:"}
              </label>
              <select
                value={harvestMethod}
                onChange={(e) => setHarvestMethod(e.target.value)}
                className="w-full p-2.5 border border-borderline bg-white text-ink font-medium focus:border-ink focus:outline-none"
              >
                <option value="combine_without_sms">Combine Harvester (Standard - leaves 25-35% standing)</option>
                <option value="combine_with_sms">Combine Harvester + SMS (Chopped & spread - 20% standing)</option>
                <option value="manual_sickle">Manual Sickle Cutting (Ground level - 10% standing)</option>
                <option value="mechanical_reaper">Mechanical Reaper (Tractor mounted - 15% standing)</option>
              </select>
            </div>

            {/* Moisture % */}
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <label className="text-muted font-medium">
                  {language === "te" ? "గడ్డి తేమ శాతం (Moisture %):" : "Residue Moisture Content %:"}
                </label>
                <span className="font-mono font-bold text-ink">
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
                className="w-full accent-ink"
              />
            </div>
          </div>
        </div>

        {/* Right: Calculated Biomass, Formula Card & Uncertainty Bounds */}
        <div className="lg:col-span-7 space-y-6">
          {calculatedData ? (
            <div className="space-y-6">
              {/* Metric Card Dark (Matching Kexsio .ef-metric style) */}
              <div className="metric-card-dark p-7 sm:p-9 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase tracking-widest text-white/70">
                    Calculated Dry Biomass (నికర పరిమాణం)
                  </span>
                  <span className="text-[10px] font-mono border border-white/20 px-2 py-0.5 rounded text-white/80">
                    Deterministic Pure Code
                  </span>
                </div>

                <div className="flex items-baseline gap-3">
                  <span className="text-5xl sm:text-6xl font-bold font-mono text-white tracking-tight">
                    {calculatedData.biomassTons.estimated}
                  </span>
                  <span className="text-base text-mint font-medium">Metric Tons (టన్నులు)</span>
                </div>

                {/* Conservative & Optimistic Bounds */}
                <div className="pt-4 border-t border-white/10 grid grid-cols-2 gap-6 text-xs">
                  <div>
                    <span className="text-[10px] font-mono text-white/60 block uppercase tracking-wider">
                      Conservative Minimum:
                    </span>
                    <span className="text-xl font-bold text-lavender font-mono">
                      {calculatedData.biomassTons.min} Tons
                    </span>
                    <span className="text-[10px] text-white/40 block mt-0.5">Lower RPR variance ({spec.rprRange[0]})</span>
                  </div>

                  <div>
                    <span className="text-[10px] font-mono text-white/60 block uppercase tracking-wider">
                      Optimistic Maximum:
                    </span>
                    <span className="text-xl font-bold text-mint font-mono">
                      {calculatedData.biomassTons.max} Tons
                    </span>
                    <span className="text-[10px] text-white/40 block mt-0.5">Upper RPR variance ({spec.rprRange[1]})</span>
                  </div>
                </div>
              </div>

              {/* Mathematical Formula Breakdown Card */}
              <div className="card-editorial p-6 space-y-4">
                <div className="pb-3 border-b border-borderline flex items-center justify-between">
                  <span className="font-semibold text-xs uppercase tracking-wider text-ink flex items-center gap-1.5">
                    <Calculator className="w-3.5 h-3.5 text-muted" />
                    <span>{language === "te" ? "గణన సూత్రం & పద్ధతి:" : "Agronomic Formula Breakdown:"}</span>
                  </span>
                  <span className="text-[10px] font-mono text-muted">ICAR-IARI (2022)</span>
                </div>

                <div className="bg-[#fcfcfb] border border-borderline p-4 font-mono text-xs text-ink space-y-2">
                  <p className="font-bold text-ink">
                    Residue Tons = Area × (Grain Yield × 0.1) × RPR × (1 - Stubble Factor)
                  </p>
                  <div className="text-[11px] text-muted pt-2 border-t border-borderline space-y-1">
                    <div>• Field Area = {fieldAreaAcres} Acres</div>
                    <div>• Total Grain Harvest = {calculatedData.totalGrainHarvestedTons} tons ({grainYieldQuintals} qtl/acre × 0.1)</div>
                    <div>• Standard RPR (Residue:Grain) = {spec.standardRPR} : 1 (Range: {spec.rprRange[0]} - {spec.rprRange[1]})</div>
                    <div>• Workable Biomass Fraction = {calculatedData.formulaExplanation.variables.workableFraction}</div>
                  </div>
                </div>

                <p className="text-[11px] text-muted">
                  <strong>Scientific Authority:</strong> {calculatedData.formulaExplanation.citations} • Carbon-to-Nitrogen Ratio: {spec.carbonNitrogenRatio}:1
                </p>
              </div>

              {/* Forward CTA */}
              <button
                onClick={handleProceedToRecommend}
                className="btn-editorial-primary w-full h-14"
              >
                <span>
                  {language === "te"
                    ? `దశ 3 కు వెళ్ళండి (ఈ ${calculatedData.biomassTons.estimated} టన్నుల కోసం నేల ఆధారిత సలహాలు)`
                    : `Proceed to Step 3: Soil Recommendations for ${calculatedData.biomassTons.estimated} Tons`}
                </span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>
            </div>
          ) : (
            <div className="card-editorial p-12 text-center text-muted font-mono text-xs">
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
    <Suspense fallback={<div className="p-12 text-center text-muted font-mono text-xs">Loading Quantity Estimator...</div>}>
      <QuantityEstimateContent />
    </Suspense>
  );
}
