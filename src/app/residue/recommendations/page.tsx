"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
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
  const [soilOcPct, setSoilOcPct] = useState<number>(0.48);
  const [soilPh, setSoilPh] = useState<number>(7.3);
  const [irrigationAvailable, setIrrigationAvailable] = useState<boolean>(true);
  const [nextCropName, setNextCropName] = useState<string>("Groundnut / Pulses (శనగ / వేరుశనగ)");

  const [recommendationsData, setRecommendationsData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const abortCtrlRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (abortCtrlRef.current) {
      abortCtrlRef.current.abort();
    }
    const ctrl = new AbortController();
    abortCtrlRef.current = ctrl;

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch("/api/residue/recommend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: ctrl.signal,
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
      } catch (err: any) {
        if (err.name !== "AbortError") {
          console.error("Failed to fetch recommendations:", err);
        }
      } finally {
        setIsLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [cropKey, fieldAreaAcres, totalTons, daysUntilNextSowing, soilOcPct, soilPh, irrigationAvailable, nextCropName]);

  const handleProceedToValuePlanner = () => {
    router.push(`/residue/value?crop=${cropKey}&tons=${totalTons}&acres=${fieldAreaAcres}`);
  };

  return (
    <div className="max-w-[1240px] mx-auto space-y-10">
      {/* Header */}
      <div className="space-y-3 pb-6 border-b border-borderline">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-muted">
          <span>03. GUIDANCE</span>
          <span>•</span>
          <span>Soil-Aware Agronomic Engine</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-ink">
          {language === "te" ? "నేల ఆధారిత వ్యవసాయ సలహాలు (Soil Recommendations)" : "Soil-Aware Agronomic Guidance"}
        </h1>
        <p className="text-sm text-[#41413f] max-w-2xl leading-relaxed">
          {language === "te"
            ? "మీ నేలలోని సేంద్రియ కర్బనం (OC%), తదుపరి పంటకు ఉన్న సమయం మరియు పంట లక్షణాల ఆధారంగా శాస్త్రీయ మార్గాలను సరిపోల్చండి."
            : "Compares mulch, incorporation, composting, biochar, and sale based on Soil Organic Carbon, pH, turnaround window, and ICAR protocols."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Constraints & Environmental Sliders */}
        <div className="lg:col-span-4 space-y-6">
          <div className="card-editorial p-6 sm:p-7 space-y-5">
            <div className="pb-3 border-b border-borderline flex items-center justify-between">
              <span className="font-semibold text-xs uppercase tracking-wider text-ink">
                {language === "te" ? "నేల & సమయ పరిస్థితులు:" : "Soil & Seasonal Constraints:"}
              </span>
              <SlidersHorizontal className="w-3.5 h-3.5 text-muted" />
            </div>

            {/* Days to Next Sowing */}
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <label className="text-muted font-medium">
                  {language === "te" ? "తదుపరి పంటకు వ్యవధి (రోజులు):" : "Days until Next Sowing:"}
                </label>
                <span className="font-mono font-bold text-ink">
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
                className="w-full accent-ink"
              />
              <div className="flex justify-between text-[10px] font-mono text-muted">
                <span>5d (Urgent)</span>
                <span>25d (Standard)</span>
                <span>60d (Ample)</span>
              </div>
            </div>

            {/* Soil Organic Carbon % */}
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <label className="text-muted font-medium">
                  {language === "te" ? "సేంద్రియ కర్బనం (Organic Carbon %):" : "Soil Organic Carbon (OC %):"}
                </label>
                <span className="font-mono font-bold text-ink">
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
                className="w-full accent-ink"
              />
              <span className={`text-[10px] font-mono block ${soilOcPct < 0.5 ? 'text-vermilion' : 'text-emerald-700'}`}>
                {soilOcPct < 0.5 ? "⚠️ Low (<0.5%) - Soil organic depletion" : "✓ Adequate carbon level"}
              </span>
            </div>

            {/* Soil pH */}
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <label className="text-muted font-medium">
                  {language === "te" ? "నేల పి.హెచ్ (Soil pH):" : "Soil pH:"}
                </label>
                <span className="font-mono font-bold text-ink">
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
                className="w-full accent-ink"
              />
            </div>

            {/* Irrigation Availability */}
            <div className="space-y-1.5 text-xs">
              <label className="text-muted font-medium block">
                {language === "te" ? "నీటి వసతి (Irrigation):" : "Irrigation Availability:"}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIrrigationAvailable(true)}
                  className={`py-2 px-3 text-xs font-medium border transition-colors ${
                    irrigationAvailable
                      ? "bg-ink text-white border-ink font-semibold"
                      : "border-borderline bg-white text-ink hover:border-ink"
                  }`}
                >
                  Borewell / Canal
                </button>
                <button
                  type="button"
                  onClick={() => setIrrigationAvailable(false)}
                  className={`py-2 px-3 text-xs font-medium border transition-colors ${
                    !irrigationAvailable
                      ? "bg-ink text-white border-ink font-semibold"
                      : "border-borderline bg-white text-ink hover:border-ink"
                  }`}
                >
                  Rainfed Only
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Comparative Ranked Cards */}
        <div className="lg:col-span-8 space-y-6">
          {recommendationsData ? (
            <div className="space-y-6">
              {/* Context Summary Header */}
              <div className="card-editorial p-5 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#fcfcfb]">
                <div className="space-y-1">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-muted">
                    Diagnosis: {recommendationsData.cropName} ({totalTons} Tons)
                  </span>
                  <p className="text-xs font-medium text-ink">
                    {recommendationsData.soilContextDiagnosis.carbonStatus} • {recommendationsData.soilContextDiagnosis.nitrogenImmobilizationRisk}
                  </p>
                </div>
                <button
                  onClick={handleProceedToValuePlanner}
                  className="btn-editorial-primary text-xs h-10 flex-shrink-0"
                >
                  <span>{language === "te" ? "విలువ ప్రణాళికకు వెళ్ళండి" : "Plan Split Allocation"}</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </button>
              </div>

              {/* Ranked Options List */}
              <div className="space-y-4">
                {recommendationsData.recommendations.map((rec: any, idx: number) => {
                  const isTopRanked = idx === 0;
                  return (
                    <div
                      key={rec.optionKey}
                      className={`card-editorial p-6 sm:p-7 space-y-4 transition-all ${
                        isTopRanked ? "border-ink shadow-editorial" : ""
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-borderline">
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 h-6 border border-borderline flex items-center justify-center font-mono font-bold text-xs text-ink bg-white">
                            0{idx + 1}
                          </span>
                          <h3 className="font-semibold text-base text-ink">
                            {rec.title}
                          </h3>
                          <span className="text-xs text-muted font-normal">
                            ({rec.teluguTitle})
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono border border-borderline px-2.5 py-0.5 bg-white font-semibold">
                            Fit: {rec.suitabilityScore}%
                          </span>
                          <span className="text-xs font-mono uppercase px-2 py-0.5 bg-mint text-ink font-medium">
                            {rec.badgeLabel}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-3 text-xs leading-relaxed">
                        <p className="text-[#3a3a38] font-normal leading-relaxed">
                          {language === "te" ? rec.teluguDetailedRationale : rec.detailedRationale}
                        </p>

                        {/* Timing & Economics Strip (Key immediate metrics) */}
                        <div className="pt-2 border-t border-borderline flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-muted">
                          <div className="flex items-center gap-1.5 text-ink font-medium">
                            <Clock className="w-3.5 h-3.5 text-muted" />
                            <span>Turnaround: {rec.turnaroundDays} days</span>
                          </div>

                          <div className="text-ink font-medium">
                            <span>Fertilizer Equivalent: ~₹{Math.round(rec.nutrientFertilizerValuePerAcre)}/acre</span>
                          </div>
                        </div>

                        {/* Expandable Agronomic Details, Trade-offs & Cautions */}
                        <details className="group pt-1 border-t border-borderline cursor-pointer">
                          <summary className="text-[11px] font-semibold uppercase tracking-wider text-muted flex items-center justify-between select-none py-1 hover:text-ink">
                            <span>{language === "te" ? "మరిన్ని వివరాలు & జాగ్రత్తలు (Details & Cautions)" : "Agronomic Details & Cautions"}</span>
                            <span className="font-mono text-[10px] group-open:rotate-180 transition-transform">▼</span>
                          </summary>

                          <div className="pt-3 space-y-3">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                              <div className="bg-[#fcfcfb] border border-borderline p-3.5 space-y-1">
                                <span className="font-semibold text-ink block uppercase tracking-wider text-[10px]">
                                  {language === "te" ? "ప్రయోజనాలు & బేరీజు:" : "Trade-offs:"}
                                </span>
                                <ul className="space-y-1 text-muted">
                                  {rec.tradeOffs.map((to: string, i: number) => (
                                    <li key={i}>• {to}</li>
                                  ))}
                                </ul>
                              </div>

                              <div className="bg-[#fff9f6] border border-[#f5d5c6] p-3.5 space-y-1 text-ink">
                                <span className="font-semibold flex items-center gap-1 uppercase tracking-wider text-[10px] text-vermilion">
                                  <AlertTriangle className="w-3 h-3 text-vermilion" />
                                  <span>{language === "te" ? "జాగ్రత్తలు (Cautions):" : "Critical Cautions:"}</span>
                                </span>
                                <ul className="space-y-1 text-muted text-[10.5px]">
                                  {(language === "te" ? rec.teluguCautions : rec.cautions).map((c: string, i: number) => (
                                    <li key={i}>• {c}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>

                            <p className="text-[10px] text-muted italic font-mono">
                              Agronomic Citation: {rec.rulesetCitation}
                            </p>
                          </div>
                        </details>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bottom Agronomic Disclaimer */}
              <div className="text-center text-xs text-muted py-2 font-mono">
                {recommendationsData.traceability.disclaimer}
              </div>
            </div>
          ) : (
            <div className="card-editorial p-12 text-center text-muted font-mono text-xs">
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
    <Suspense fallback={<div className="p-12 text-center text-muted font-mono text-xs">Loading Agronomic Recommendations...</div>}>
      <SoilRecommendationsContent />
    </Suspense>
  );
}
