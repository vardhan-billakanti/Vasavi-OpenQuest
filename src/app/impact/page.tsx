"use client";

import React, { useState } from "react";
import { useApp } from "@/components/AppContext";
import { calculateAvoidedEmissions, CROP_EMISSION_FACTORS } from "@/lib/agronomy/emission-factors";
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

  const filtered = impactRecords.filter((r) => {
    if (activeStage === "all") return true;
    return r.stage === activeStage;
  });

  const totalCo2e = filtered.reduce((acc, r) => acc + r.impact.avoidedCo2eKg, 0);
  const totalPm25 = filtered.reduce((acc, r) => acc + r.impact.avoidedPm25Kg, 0);
  const totalPm10 = filtered.reduce((acc, r) => acc + r.impact.avoidedPm10Kg, 0);
  const totalCarbonAdded = filtered.reduce((acc, r) => acc + r.impact.soilCarbonAddedKg, 0);
  const totalTrees = filtered.reduce((acc, r) => acc + r.impact.treesEquivalentAnnualAbsorption, 0);
  const totalCarKm = filtered.reduce((acc, r) => acc + r.impact.passengerCarKmOffset, 0);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="space-y-1">
        <div className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
          <Leaf className="w-3.5 h-3.5" />
          <span>Core Journey: Step 7 — Environmental Impact Tracking</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
          {language === "te" ? "పర్యావరణ ప్రభావం & పొగ నివారణ (Environmental Impact)" : "Environmental Impact & Avoided Emissions"}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {language === "te"
            ? "వ్యర్థాలను కాల్చకుండా నివారించడం ద్వారా ఆదా అయిన కార్బన్ ఉద్గారాలు మరియు పీఎమ్ 2.5 కాలుష్య నివారణ వివరాలు."
            : "Versioned, cited impact accounting distinguishing uncommitted listings, planned allocations, and confirmed dispatches."}
        </p>
      </div>

      {/* Engineering Citation Transparency Alert */}
      <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 flex items-center justify-between gap-4 text-xs text-emerald-900 dark:text-emerald-200">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            <strong>Versioned Scientific Standard:</strong> Emission factors cited from <em>CPCB Technical Report (2020)</em> and <em>IPCC 2006 Tier 1 Agronomic Guidelines</em>. All values explicitly labeled as scientific estimates.
          </span>
        </div>
        <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-full shrink-0">
          Factor Ruleset: ICAR-CPCB-2024-v1
        </span>
      </div>

      {/* Top Aggregated Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-emerald-950 to-slate-900 p-6 rounded-3xl border border-emerald-800/40 text-white space-y-2 shadow-lg">
          <div className="flex items-center justify-between text-xs text-emerald-400">
            <span>Avoided Greenhouse Gases</span>
            <Wind className="w-4 h-4" />
          </div>
          <div className="text-3xl font-black font-mono">
            {(totalCo2e / 1000).toFixed(2)}
            <span className="text-sm font-normal text-slate-300 ml-1">Tons CO₂e</span>
          </div>
          <span className="text-[10px] text-slate-400 block">
            {totalCo2e.toLocaleString()} kg Global Warming Potential avoided
          </span>
        </div>

        <div className="bg-gradient-to-br from-cyan-950 to-slate-900 p-6 rounded-3xl border border-cyan-800/40 text-white space-y-2 shadow-lg">
          <div className="flex items-center justify-between text-xs text-cyan-400">
            <span>Avoided Toxic Smoke (PM2.5)</span>
            <Leaf className="w-4 h-4" />
          </div>
          <div className="text-3xl font-black font-mono">
            {totalPm25.toFixed(1)}
            <span className="text-sm font-normal text-slate-300 ml-1">kg PM2.5</span>
          </div>
          <span className="text-[10px] text-slate-400 block">
            {(totalPm10).toFixed(1)} kg PM10 coarse particulate prevented
          </span>
        </div>

        <div className="bg-gradient-to-br from-amber-950 to-slate-900 p-6 rounded-3xl border border-amber-800/40 text-white space-y-2 shadow-lg">
          <div className="flex items-center justify-between text-xs text-amber-400">
            <span>Soil Carbon Sequestered</span>
            <Trees className="w-4 h-4" />
          </div>
          <div className="text-3xl font-black font-mono">
            {totalCarbonAdded.toLocaleString()}
            <span className="text-sm font-normal text-slate-300 ml-1">kg C</span>
          </div>
          <span className="text-[10px] text-slate-400 block">
            Recalcitrant active organic humus locked into rhizosphere
          </span>
        </div>

        <div className="bg-gradient-to-br from-purple-950 to-slate-900 p-6 rounded-3xl border border-purple-800/40 text-white space-y-2 shadow-lg">
          <div className="flex items-center justify-between text-xs text-purple-400">
            <span>Equivalent Absorption</span>
            <Car className="w-4 h-4" />
          </div>
          <div className="text-3xl font-black font-mono">
            {totalTrees}
            <span className="text-sm font-normal text-slate-300 ml-1">Trees/Yr</span>
          </div>
          <span className="text-[10px] text-slate-400 block">
            Equivalent to {totalCarKm.toLocaleString()} km passenger car driving offset
          </span>
        </div>
      </div>

      {/* Tri-Stage Filter Strip */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-full sm:w-auto">
          <button
            onClick={() => setActiveStage("all")}
            className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeStage === "all"
                ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            All Stages ({impactRecords.length})
          </button>
          <button
            onClick={() => setActiveStage("confirmed_completed")}
            className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeStage === "confirmed_completed"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            ✓ Confirmed Realized
          </button>
          <button
            onClick={() => setActiveStage("planned_allocation")}
            className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeStage === "planned_allocation"
                ? "bg-cyan-600 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            📋 Planned Intent
          </button>
          <button
            onClick={() => setActiveStage("listed_potential")}
            className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeStage === "listed_potential"
                ? "bg-amber-600 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            ⏳ Listed Potential
          </button>
        </div>

        <span className="text-xs text-slate-500">
          Showing {filtered.length} verified stage records
        </span>
      </div>

      {/* Audit Ledger Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
        <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300 pb-3 border-b border-slate-100 dark:border-slate-800">
          Verified Environmental Impact Audit Trail:
        </h4>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase tracking-wider text-[10px]">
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
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        r.stage === "confirmed_completed"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                          : r.stage === "planned_allocation"
                          ? "bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                      }`}
                    >
                      {r.stage.replace("_", " ")}
                    </span>
                  </td>
                  <td className="p-3 font-semibold text-slate-900 dark:text-white">
                    {r.cropLabel}
                  </td>
                  <td className="p-3 font-mono font-bold">{r.quantityTons} Tons</td>
                  <td className="p-3 font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                    {r.impact.avoidedCo2eKg.toLocaleString()} kg
                  </td>
                  <td className="p-3 font-mono text-cyan-600 dark:text-cyan-400">
                    {r.impact.avoidedPm25Kg} kg
                  </td>
                  <td className="p-3 font-mono text-amber-600 dark:text-amber-400">
                    +{r.impact.soilCarbonAddedKg} kg
                  </td>
                  <td className="p-3 text-[11px] text-slate-500 dark:text-slate-400">
                    {r.verificationDoc}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
