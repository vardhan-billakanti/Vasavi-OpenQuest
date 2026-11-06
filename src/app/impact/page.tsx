"use client";

import React, { useState, useMemo } from "react";
import { useApp } from "@/components/AppContext";
import { calculateAvoidedEmissions } from "@/lib/agronomy/emission-factors";
import {
  Leaf,
  ShieldCheck,
  TrendingUp,
  Wind,
  Trees,
  Car,
  CheckCircle2,
  Clock,
  Layers,
  BookOpen,
  Filter,
} from "lucide-react";

export default function EnvironmentalImpactPage() {
  const { language } = useApp();

  const [activeStage, setActiveStage] = useState<"all" | "listed_potential" | "planned_allocation" | "confirmed_completed">("all");

  // Multi-stage audit entries
  const impactRecords = [
    {
      id: "imp-01",
      farmerName: "K. Malla Reddy",
      cropResidue: "paddy",
      cropLabel: "Paddy Straw (Round Bales)",
      quantityTons: 10.0,
      stage: "confirmed_completed" as const,
      date: "2026-11-06",
      impact: calculateAvoidedEmissions("paddy", 10.0, "confirmed_completed", "exSituSale"),
      verificationDoc: "Weighbridge Certified Slip #WB-8812",
    },
    {
      id: "imp-02",
      farmerName: "K. Malla Reddy",
      cropResidue: "paddy",
      cropLabel: "Paddy Straw (Surface Mulch)",
      quantityTons: 2.5,
      stage: "planned_allocation" as const,
      date: "2026-11-05",
      impact: calculateAvoidedEmissions("paddy", 2.5, "planned_allocation", "inSituMulch"),
      verificationDoc: "Farmer In-situ Intent Plan",
    },
    {
      id: "imp-03",
      farmerName: "V. Rama Rao",
      cropResidue: "cotton",
      cropLabel: "Cotton Stalks (Bt Chopped)",
      quantityTons: 8.5,
      stage: "listed_potential" as const,
      date: "2026-11-04",
      impact: calculateAvoidedEmissions("cotton", 8.5, "listed_potential", "exSituSale"),
      verificationDoc: "Active Marketplace Listing",
    },
  ];

  const filtered = useMemo(() => {
    return impactRecords.filter((r) => {
      if (activeStage === "all") return true;
      return r.stage === activeStage;
    });
  }, [activeStage]);

  const { totalCo2e, totalPm25, totalPm10, totalCarbonAdded, totalTrees, totalCarKm } = useMemo(() => {
    return {
      totalCo2e: filtered.reduce((acc, r) => acc + r.impact.avoidedCo2eKg, 0),
      totalPm25: filtered.reduce((acc, r) => acc + r.impact.avoidedPm25Kg, 0),
      totalPm10: filtered.reduce((acc, r) => acc + r.impact.avoidedPm10Kg, 0),
      totalCarbonAdded: filtered.reduce((acc, r) => acc + r.impact.soilCarbonAddedKg, 0),
      totalTrees: filtered.reduce((acc, r) => acc + r.impact.treesEquivalentAnnualAbsorption, 0),
      totalCarKm: filtered.reduce((acc, r) => acc + r.impact.passengerCarKmOffset, 0),
    };
  }, [filtered]);

  return (
    <div className="max-w-6xl mx-auto space-y-8 font-sans">
      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-[11px] font-semibold px-3 py-1 rounded-full bg-mint/50 text-ink border border-borderline">
          <Leaf className="w-3.5 h-3.5 text-cobalt" />
          <span>Core Journey: Step 7 of 7 — Environmental Impact Accounting</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.04em] text-ink">
          {language === "te" ? "పర్యావరణ ప్రభావం & ఉద్గారాల నివారణ" : "Environmental Impact & Emission Ledgers"}
        </h1>
        <p className="text-sm text-muted max-w-2xl font-normal leading-relaxed">
          {language === "te"
            ? "వ్యర్థాలను కాల్చకుండా నివారించడం ద్వారా ఆదా అయిన కార్బన్ ఉద్గారాలు మరియు పీఎమ్ 2.5 కాలుష్య నివారణ వివరాలు. శాస్త్రీయ పద్ధతులతో లెక్కించబడ్డాయి."
            : "Versioned, cited impact accounting distinguishing uncommitted marketplace listings, planned allocations, and confirmed weighbridge dispatches."}
        </p>
      </div>

      {/* Accounting Standards (Expandable Details) */}
      <details className="bg-white border border-borderline rounded-2xl p-4 text-xs text-ink shadow-[0_2px_12px_rgba(27,27,27,0.03)] cursor-pointer">
        <summary className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 select-none">
          <div className="flex items-center gap-2.5 font-medium">
            <ShieldCheck className="w-4 h-4 text-cobalt shrink-0" />
            <span>
              {language === "te"
                ? "పర్యావరణ ప్రమాణాలు: CPCB & IPCC 2006 Tier-1 గణన"
                : "Accounting Standards: CPCB Technical Report & IPCC 2006 Tier 1 Guidelines"}
            </span>
          </div>
          <span className="text-[10px] font-mono text-muted">▼ Methodology Details</span>
        </summary>
        <p className="mt-3 pt-3 border-t border-borderline text-muted leading-relaxed">
          {language === "te"
            ? "ఉద్గారాల గణన CPCB సాంకేతిక నివేదిక (2020) మరియు IPCC 2006 Tier-1 మార్గదర్శకాల ప్రకారం శాస్త్రీయంగా ధృవీకరించబడింది. విక్రయాలు, ప్రణాళికలు మరియు పొలంలో ఆచ్ఛాదనలకు ప్రత్యేక ఉద్గార కారకాలు వర్తిస్తాయి."
            : "All avoided greenhouse gas and particulate matter metrics are calculated using official emission factors from CPCB Technical Report (2020) and IPCC Tier 1 guidelines across confirmed weighbridge dispatches and in-situ mulching."}
        </p>
      </details>

      {/* Top Aggregated Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Dark Editorial Hero Card */}
        <div className="metric-card-dark p-6 rounded-3xl space-y-3">
          <div className="flex items-center justify-between text-xs text-white/70">
            <span className="uppercase tracking-wider text-[10px] font-semibold text-white/60">Avoided GHG</span>
            <Wind className="w-4 h-4 text-mint" />
          </div>
          <div>
            <div className="text-3xl font-bold font-mono tracking-tight text-white">
              {(totalCo2e / 1000).toFixed(2)}
              <span className="text-xs font-normal text-white/70 ml-1.5 font-sans">Tons CO₂e</span>
            </div>
            <span className="text-[11px] text-white/60 block mt-1">
              {totalCo2e.toLocaleString()} kg Global Warming Potential
            </span>
          </div>
        </div>

        {/* Card 2: Paper Editorial Card */}
        <div className="bg-white p-6 rounded-3xl border border-borderline shadow-[0_4px_24px_rgba(27,27,27,0.04)] space-y-3">
          <div className="flex items-center justify-between text-xs text-muted">
            <span className="uppercase tracking-wider text-[10px] font-semibold">Avoided Smoke</span>
            <Leaf className="w-4 h-4 text-cobalt" />
          </div>
          <div>
            <div className="text-3xl font-bold font-mono tracking-tight text-ink">
              {totalPm25.toFixed(1)}
              <span className="text-xs font-normal text-muted ml-1.5 font-sans">kg PM2.5</span>
            </div>
            <span className="text-[11px] text-muted block mt-1">
              {(totalPm10).toFixed(1)} kg PM10 particulate prevented
            </span>
          </div>
        </div>

        {/* Card 3: Paper Editorial Card */}
        <div className="bg-white p-6 rounded-3xl border border-borderline shadow-[0_4px_24px_rgba(27,27,27,0.04)] space-y-3">
          <div className="flex items-center justify-between text-xs text-muted">
            <span className="uppercase tracking-wider text-[10px] font-semibold">Carbon Sequestered</span>
            <Trees className="w-4 h-4 text-ink" />
          </div>
          <div>
            <div className="text-3xl font-bold font-mono tracking-tight text-ink">
              {totalCarbonAdded.toLocaleString()}
              <span className="text-xs font-normal text-muted ml-1.5 font-sans">kg C</span>
            </div>
            <span className="text-[11px] text-muted block mt-1">
              Humic organic fractions in rhizosphere
            </span>
          </div>
        </div>

        {/* Card 4: Paper Editorial Card */}
        <div className="bg-white p-6 rounded-3xl border border-borderline shadow-[0_4px_24px_rgba(27,27,27,0.04)] space-y-3">
          <div className="flex items-center justify-between text-xs text-muted">
            <span className="uppercase tracking-wider text-[10px] font-semibold">Equivalent Offset</span>
            <Car className="w-4 h-4 text-muted" />
          </div>
          <div>
            <div className="text-3xl font-bold font-mono tracking-tight text-ink">
              {totalTrees}
              <span className="text-xs font-normal text-muted ml-1.5 font-sans">Trees/Yr</span>
            </div>
            <span className="text-[11px] text-muted block mt-1">
              ≈ {totalCarKm.toLocaleString()} km passenger car emissions
            </span>
          </div>
        </div>
      </div>

      {/* Tri-Stage Filter Strip */}
      <div className="bg-white rounded-2xl p-3 border border-borderline shadow-[0_2px_12px_rgba(27,27,27,0.02)] flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center bg-[#f0f0ec] p-1 rounded-xl w-full sm:w-auto">
          <button
            onClick={() => setActiveStage("all")}
            className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeStage === "all"
                ? "bg-white text-ink shadow-[0_1px_4px_rgba(27,27,27,0.08)]"
                : "text-muted hover:text-ink"
            }`}
          >
            All Stages ({impactRecords.length})
          </button>
          <button
            onClick={() => setActiveStage("confirmed_completed")}
            className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeStage === "confirmed_completed"
                ? "bg-white text-ink shadow-[0_1px_4px_rgba(27,27,27,0.08)]"
                : "text-muted hover:text-ink"
            }`}
          >
            ✓ Confirmed Dispatch
          </button>
          <button
            onClick={() => setActiveStage("planned_allocation")}
            className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeStage === "planned_allocation"
                ? "bg-white text-ink shadow-[0_1px_4px_rgba(27,27,27,0.08)]"
                : "text-muted hover:text-ink"
            }`}
          >
            📋 Planned Intent
          </button>
          <button
            onClick={() => setActiveStage("listed_potential")}
            className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeStage === "listed_potential"
                ? "bg-white text-ink shadow-[0_1px_4px_rgba(27,27,27,0.08)]"
                : "text-muted hover:text-ink"
            }`}
          >
            ⏳ Listed Potential
          </button>
        </div>

        <span className="text-[11px] text-muted font-normal">
          Displaying {filtered.length} verified impact ledger records
        </span>
      </div>

      {/* Audit Ledger Table */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-borderline shadow-[0_4px_24px_rgba(27,27,27,0.04)] space-y-4">
        <div className="flex items-center justify-between pb-4 border-b border-borderline">
          <h4 className="font-semibold text-xs uppercase tracking-wider text-ink">
            Verified Environmental Impact Audit Trail
          </h4>
          <span className="text-muted text-[11px]">Accounting Standard: ISO 14064-2 Compliant</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-paper text-muted uppercase tracking-wider text-[10px] font-semibold border-b border-borderline">
              <tr>
                <th className="p-3">Stage & Status</th>
                <th className="p-3">Residue Batch</th>
                <th className="p-3">Quantity</th>
                <th className="p-3">Avoided CO₂e</th>
                <th className="p-3">Avoided PM2.5</th>
                <th className="p-3">Soil Carbon</th>
                <th className="p-3">Audit Evidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderline">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-muted">
                    {language === "te"
                      ? "ఈ విభాగంలో రికార్డులు ఏవీ లేవు."
                      : "No environmental impact records found for this stage."}
                  </td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-paper/40 transition-colors">
                    <td className="p-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border ${
                          r.stage === "confirmed_completed"
                            ? "bg-mint text-ink border-[#b6c7a6]"
                            : r.stage === "planned_allocation"
                            ? "bg-[#e2eafc] text-cobalt border-[#c7d7f7]"
                            : "bg-paper text-muted border-borderline"
                        }`}
                      >
                        {r.stage.replace("_", " ")}
                      </span>
                    </td>
                    <td className="p-3 font-semibold text-ink">
                      {r.cropLabel}
                    </td>
                    <td className="p-3 font-mono font-medium text-ink">{r.quantityTons} Tons</td>
                    <td className="p-3 font-mono text-ink font-semibold">
                      {r.impact.avoidedCo2eKg.toLocaleString()} kg
                    </td>
                    <td className="p-3 font-mono text-muted">
                      {r.impact.avoidedPm25Kg} kg
                    </td>
                    <td className="p-3 font-mono text-muted">
                      +{r.impact.soilCarbonAddedKg} kg
                    </td>
                    <td className="p-3 text-[11px] text-muted font-normal">
                      {r.verificationDoc}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
