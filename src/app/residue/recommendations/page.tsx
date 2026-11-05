"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useApp } from "@/components/AppContext";
import {
  BrainCircuit,
  SlidersHorizontal,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Droplets,
  Calendar,
  Layers,
} from "lucide-react";

function SoilRecommendationsContent() {
  const { language } = useApp();
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialCrop = searchParams.get("crop") || "paddy";
  const initialTons = Number(searchParams.get("tons")) || 6.2;
  const initialAcres = Number(searchParams.get("acres")) || 4.5;

  const [cropKey, setCropKey] = useState<string>(initialCrop);
  const [totalTons, setTotalTons] = useState<number>(initialTons);
  const [fieldAreaAcres, setFieldAreaAcres] = useState<number>(initialAcres);
  const [daysUntilNextSowing, setDaysUntilNextSowing] = useState<number>(25);
  const [soilOcPct, setSoilOcPct] = useState<number>(0.48); // 0.48% is low, typical of Telangana
  const [soilPh, setSoilPh] = useState<number>(7.3);
  const [irrigationAvailable, setIrrigationAvailable] = useState<boolean>(true);
  const [nextCropName, setNextCropName] = useState<string>("Groundnut / Pulses (శనగ / వేరుశనగ)");

  const [recommendationsData, setRecommendationsData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchRecommendations = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/residue/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cropKey,
          fieldAreaAcres,
          totalResidueTons: totalTons,
          daysUntilNextSowing,
          soilOrganicCarbonPct: soilOcPct,
          soilPh,
          irrigationAvailable,
          nextCropName,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setRecommendationsData(json.data);
      }
    } catch (err) {
      console.error("Failed to fetch recommendations:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, [cropKey, fieldAreaAcres, totalTons, daysUntilNextSowing, soilOcPct, soilPh, irrigationAvailable]);

  const handleProceedToValuePlanner = () => {
    router.push(`/residue/value?crop=${cropKey}&tons=${totalTons}&acres=${fieldAreaAcres}`);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Step Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
          <BrainCircuit className="w-3.5 h-3.5" />
          <span>Core Journey: Step 3 of 7 — Soil-Based Guidance</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
          {language === "te" ? "నేల ఆధారిత వ్యవసాయ సలహాలు (Soil Recommendations)" : "Traceable Soil-Aware Agronomic Guidance"}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {language === "te"
            ? "మీ నేలలోని సేంద్రియ కర్బనం (OC%), తదుపరి పంటకు ఉన్న సమయం మరియు పంట లక్షణాల ఆధారంగా శాస్త్రీయ మార్గాలను సరిపోల్చండి."
            : "Compares mulch, incorporation, composting, biochar, and sale based on Soil Organic Carbon, pH, turnaround window, and ICAR protocols."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Soil & Operational Constraints Panel */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-5 shadow-sm">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span>{language === "te" ? "నేల & సమయ పరిస్థితులు:" : "Soil & Seasonal Constraints:"}</span>
              <SlidersHorizontal className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            </h3>

            {/* Days to Next Sowing */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {language === "te" ? "తదుపరి పంటకు వ్యవధి (రోజులు):" : "Days until Next Sowing:"}
                </label>
                <span className="text-xs font-mono font-bold text-purple-600 dark:text-purple-400">
                  {daysUntilNextSowing} Days
                </span>
              </div>
              <input
                type="range"
                min="5"
                max="60"
                step="1"
                value={daysUntilNextSowing}
                onChange={(e) => setDaysUntilNextSowing(Number(e.target.value))}
                className="w-full accent-purple-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>5d (Urgent)</span>
                <span>25d (Standard)</span>
                <span>60d (Ample)</span>
              </div>
            </div>

            {/* Soil Organic Carbon % */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {language === "te" ? "సేంద్రియ కర్బనం (Organic Carbon %):" : "Soil Organic Carbon (OC %):"}
                </label>
                <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {soilOcPct}%
                </span>
              </div>
              <input
                type="range"
                min="0.25"
                max="1.20"
                step="0.05"
                value={soilOcPct}
                onChange={(e) => setSoilOcPct(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>0.25% (Depleted)</span>
                <span>0.50% (Avg)</span>
                <span>1.0% (Optimal)</span>
              </div>
              <span className={`text-[10px] font-semibold block ${soilOcPct < 0.5 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                {soilOcPct < 0.5 ? "⚠️ Low (<0.5%) - Retaining or composting residue is highly beneficial" : "✓ Adequate carbon level"}
              </span>
            </div>

            {/* Soil pH */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {language === "te" ? "నేల పి.హెచ్ (Soil pH):" : "Soil pH:"}
                </label>
                <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                  {soilPh} ({soilPh > 8.0 ? 'Alkaline' : soilPh < 6.5 ? 'Acidic' : 'Neutral'})
                </span>
              </div>
              <input
                type="range"
                min="5.0"
                max="9.0"
                step="0.1"
                value={soilPh}
                onChange={(e) => setSoilPh(Number(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>

            {/* Irrigation Availability */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                {language === "te" ? "నీటి వసతి (Irrigation):" : "Irrigation Availability:"}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIrrigationAvailable(true)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                    irrigationAvailable
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                  }`}
                >
                  Borewell / Canal
                </button>
                <button
                  type="button"
                  onClick={() => setIrrigationAvailable(false)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                    !irrigationAvailable
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                  }`}
                >
                  Rainfed Only
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Comparative Ranked Recommendations Cards */}
        <div className="lg:col-span-8 space-y-6">
          {recommendationsData ? (
            <div className="space-y-6">
              {/* Context Summary Banner */}
              <div className="bg-slate-900 text-white rounded-3xl p-5 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs text-emerald-400 font-semibold uppercase tracking-wider">
                    Agronomic Diagnosis for {recommendationsData.cropName} ({totalTons} Tons)
                  </span>
                  <p className="text-xs text-slate-300">
                    {recommendationsData.soilContextDiagnosis.carbonStatus} • {recommendationsData.soilContextDiagnosis.nitrogenImmobilizationRisk}
                  </p>
                </div>
                <div className="shrink-0">
                  <button
                    onClick={handleProceedToValuePlanner}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all"
                  >
                    <span>{language === "te" ? "విలువ ప్రణాళికకు వెళ్ళండి" : "Plan Split Allocation"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Ranked Options List */}
              <div className="space-y-4">
                {recommendationsData.recommendations.map((rec: any, idx: number) => {
                  const isTopRanked = idx === 0;
                  return (
                    <div
                      key={rec.optionKey}
                      className={`bg-white dark:bg-slate-900 rounded-3xl p-6 border transition-all ${
                        isTopRanked
                          ? "border-emerald-500/80 shadow-md shadow-emerald-500/10"
                          : "border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-[11px] flex items-center justify-center">
                              #{idx + 1}
                            </span>
                            <h3 className="font-bold text-base text-slate-900 dark:text-white">
                              {rec.title}
                            </h3>
                            <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                              ({rec.teluguTitle})
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            Fit: {rec.suitabilityScore}%
                          </span>
                          <span
                            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                              rec.badgeColor === "emerald"
                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                : rec.badgeColor === "purple"
                                ? "bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300"
                                : "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                            }`}
                          >
                            {rec.badgeLabel}
                          </span>
                        </div>
                      </div>

                      <div className="py-4 space-y-3">
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                          {language === "te" ? rec.teluguDetailedRationale : rec.detailedRationale}
                        </p>

                        {/* Trade-offs & Cautions */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-[11px]">
                          <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl space-y-1 border border-slate-200/60 dark:border-slate-700/60">
                            <span className="font-bold text-slate-700 dark:text-slate-300 block">
                              {language === "te" ? "ప్రయోజనాలు & బేరీజు (Trade-offs):" : "Trade-offs:"}
                            </span>
                            <ul className="space-y-1 text-slate-600 dark:text-slate-400">
                              {rec.tradeOffs.map((to: string, i: number) => (
                                <li key={i}>• {to}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="bg-amber-500/10 p-3 rounded-2xl space-y-1 border border-amber-500/20 text-amber-900 dark:text-amber-200">
                            <span className="font-bold flex items-center gap-1">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                              <span>{language === "te" ? "జాగ్రత్తలు (Agronomic Cautions):" : "Critical Cautions:"}</span>
                            </span>
                            <ul className="space-y-1 text-[10.5px]">
                              {(language === "te" ? rec.teluguCautions : rec.cautions).map((c: string, i: number) => (
                                <li key={i}>• {c}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Timing & Economics Strip */}
                        <div className="pt-2 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>Turnaround: {rec.turnaroundDays} days</span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                            <span>Fertilizer Equiv Value: ~₹{Math.round(rec.nutrientFertilizerValuePerAcre)}/acre</span>
                          </div>

                          <span className="text-[10px] text-slate-400 italic">
                            Rule: {rec.rulesetCitation}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bottom Scientific Disclaimer */}
              <div className="text-center text-xs text-slate-400 py-2">
                {recommendationsData.traceability.disclaimer}
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-900 rounded-3xl p-12 text-center text-slate-400">
              Evaluating soil parameters against ICAR ruleset...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SoilRecommendationsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-400">Loading Agronomic Recommendations...</div>}>
      <SoilRecommendationsContent />
    </Suspense>
  );
}
