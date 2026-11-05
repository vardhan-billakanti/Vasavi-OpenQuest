"use client";

import React, { useState } from "react";
import { useApp } from "@/components/AppContext";
import { DEMO_SOIL_HISTORY } from "@/lib/demo-data";
import {
  LineChart,
  FileText,
  Upload,
  Plus,
  TrendingUp,
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Calendar,
  Building,
} from "lucide-react";

export default function SoilHealthPage() {
  const { language } = useApp();

  const [tests, setTests] = useState(DEMO_SOIL_HISTORY);
  const [showAddModal, setShowAddModal] = useState(false);

  // New soil test entry form state
  const [newDate, setNewDate] = useState("2026-11-01");
  const [newLab, setNewLab] = useState("PJTSAU Regional Agricultural Research Station, Warangal");
  const [newPh, setNewPh] = useState("7.2");
  const [newOc, setNewOc] = useState("0.64");
  const [newN, setNewN] = useState("255.0");
  const [newP, setNewP] = useState("32.5");
  const [newK, setNewK] = useState("390.0");
  const [newZinc, setNewZinc] = useState("0.75");
  const [isCertified, setIsCertified] = useState(true);

  const handleAddSoilTest = (e: React.FormEvent) => {
    e.preventDefault();
    const created = {
      testId: `soil-test-${Date.now()}`,
      fieldId: "field-01",
      fieldName: "East Field (పొలము - తూర్పు ఖండం)",
      testDate: newDate,
      labName: newLab,
      isCertifiedLab: isCertified,
      ph: Number(newPh),
      electricalConductivity: 0.32,
      organicCarbonPct: Number(newOc),
      availableN: Number(newN),
      availableP: Number(newP),
      availableK: Number(newK),
      zincPpm: Number(newZinc),
      ironPpm: 5.8,
      isDemo: true,
    };
    setTests([...tests, created]);
    setShowAddModal(false);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
            <LineChart className="w-3.5 h-3.5" />
            <span>Core Journey: Step 6 of 7 — Soil Health Tracking</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {language === "te" ? "నేల ఆరోగ్యం & పోషకాల పర్యవేక్షణ (Soil Health)" : "Soil Health History & Comparable Trends"}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {language === "te"
              ? "ధృవీకరించిన నేల పరీక్షల రికార్డులను నిల్వ చేయండి. ఒకే పొలానికి చెందిన కాలక్రమ ధోరణులను పరిశీలించండి."
              : "Store certified lab reports and track longitudinal soil organic carbon & NPK trends across comparable testing cycles."}
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4" />
          <span>{language === "te" ? "కొత్త నేల పరీక్ష నమోదు" : "Record Soil Test"}</span>
        </button>
      </div>

      {/* Mandatory Agronomic Integrity Disclaimer Banner */}
      <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
        <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <strong className="font-semibold block">
            {language === "te" ? "శాస్త్రీయ సమగ్రత నిబంధన (Agronomic Integrity):" : "Longitudinal Scientific Causality Boundary:"}
          </strong>
          <p className="leading-relaxed">
            {language === "te"
              ? "నేల సేంద్రియ కర్బనం మరియు పోషకాల స్థాయిలు అనేక సంవత్సరాల సాగు పద్ధతులు, వర్షపాతం మరియు పంటల మార్పిడిపై ఆధారపడి ఉంటాయి. ఒకే ఒక్క వ్యర్థాల నిర్వహణ చర్య వలన మాత్రమే నేలలో మార్పు వచ్చిందని ఎప్పుడూ చెప్పలేము. ధోరణులు ఒకే పొలం మరియు ప్రామాణిక ప్రయోగశాల పరీక్షల మధ్య మాత్రమే సరిపోల్చబడతాయి."
              : "Soil biological properties fluctuate with seasonal weather, crop rotation, and holistic management. Trends are displayed only for strictly comparable field records. We do not claim a single residue intervention exclusively caused a specific soil change."}
          </p>
        </div>
      </div>

      {/* Comparable Trend Highlights Card */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950 rounded-3xl p-6 sm:p-8 text-white border border-emerald-800/40 shadow-xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Longitudinal Field Trend (East Field Plot #01 - Siddipet)
            </span>
            <h3 className="font-bold text-lg text-white">
              Organic Carbon (OC %) Multi-Year Progression
            </h3>
          </div>
          <span className="text-xs bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full font-mono">
            3 Comparable Cycles
          </span>
        </div>

        {/* Visual Bar Comparison Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          {tests.map((test, index) => {
            const isLatest = index === tests.length - 1;
            const heightPct = Math.round((test.organicCarbonPct / 1.0) * 100);
            return (
              <div
                key={test.testId}
                className={`p-4 rounded-2xl border transition-all ${
                  isLatest
                    ? "bg-slate-800/80 border-emerald-500 shadow-lg shadow-emerald-500/10"
                    : "bg-slate-800/40 border-slate-700/60"
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span className="font-mono">{test.testDate.split("-")[0]} Cycle</span>
                  <span className="text-[10px] bg-slate-700 text-slate-300 px-2 py-0.5 rounded">
                    Certified Lab
                  </span>
                </div>

                <div className="flex items-baseline gap-2 mb-3">
                  <span className="text-3xl font-black text-white font-mono">
                    {test.organicCarbonPct}%
                  </span>
                  <span className="text-xs text-emerald-400 font-semibold">
                    {test.organicCarbonPct >= 0.6 ? "Moderate/Good" : "Depleted/Low"}
                  </span>
                </div>

                {/* Relative visual bar */}
                <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden mb-3">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all"
                    style={{ width: `${Math.min(heightPct, 100)}%` }}
                  />
                </div>

                <div className="space-y-1 text-[11px] text-slate-400 border-t border-slate-700/60 pt-2">
                  <div className="flex justify-between">
                    <span>Avail. N:</span>
                    <span className="font-mono text-slate-200">{test.availableN} kg/ha</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Avail. P:</span>
                    <span className="font-mono text-slate-200">{test.availableP} kg/ha</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Avail. K:</span>
                    <span className="font-mono text-slate-200">{test.availableK} kg/ha</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Historical Test Records Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
        <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300 pb-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span>{language === "te" ? "నమోదైన నేల పరీక్షల చరిత్ర:" : "Certified Lab Test History:"}</span>
          <span className="text-slate-400 font-normal text-[11px]">Source: PJTSAU Soil Health Card</span>
        </h4>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3">Test Date</th>
                <th className="p-3">Testing Lab</th>
                <th className="p-3">pH</th>
                <th className="p-3">OC %</th>
                <th className="p-3">N (kg/ha)</th>
                <th className="p-3">P (kg/ha)</th>
                <th className="p-3">K (kg/ha)</th>
                <th className="p-3">Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {tests.map((t) => (
                <tr key={t.testId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="p-3 font-mono font-bold text-slate-900 dark:text-white">
                    {t.testDate}
                  </td>
                  <td className="p-3 text-slate-700 dark:text-slate-300">
                    {t.labName}
                  </td>
                  <td className="p-3 font-mono">{t.ph}</td>
                  <td className="p-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    {t.organicCarbonPct}%
                  </td>
                  <td className="p-3 font-mono">{t.availableN}</td>
                  <td className="p-3 font-mono">{t.availableP}</td>
                  <td className="p-3 font-mono">{t.availableK}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] font-semibold border border-emerald-200 dark:border-emerald-800">
                      Certified
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Soil Test Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Record Certified Soil Test
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 font-bold">
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSoilTest} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">Testing Date:</label>
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  required
                />
              </div>

              <div>
                <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">Laboratory Name:</label>
                <input
                  type="text"
                  value={newLab}
                  onChange={(e) => setNewLab(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">Soil pH:</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newPh}
                    onChange={(e) => setNewPh(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">Organic Carbon (%):</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newOc}
                    onChange={(e) => setNewOc(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">Avail N (kg/ha):</label>
                  <input
                    type="number"
                    value={newN}
                    onChange={(e) => setNewN(e.target.value)}
                    className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">Avail P (kg/ha):</label>
                  <input
                    type="number"
                    value={newP}
                    onChange={(e) => setNewP(e.target.value)}
                    className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">Avail K (kg/ha):</label>
                  <input
                    type="number"
                    value={newK}
                    onChange={(e) => setNewK(e.target.value)}
                    className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md transition-all"
                >
                  Save Soil Test Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
