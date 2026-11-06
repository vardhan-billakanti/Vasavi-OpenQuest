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
  Scale,
  X,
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
    };
    setTests([...tests, created]);
    setShowAddModal(false);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold px-3 py-1 rounded-full bg-mint/50 text-ink border border-borderline">
            <LineChart className="w-3.5 h-3.5 text-cobalt" />
            <span>{language === "te" ? "నేల ఆరోగ్యం & కర్బన పర్యవేక్షణ" : "Soil Health & Carbon Tracking"}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.04em] text-ink">
            {language === "te" ? "నేల ఆరోగ్యం & పోషకాల పర్యవేక్షణ" : "Soil Health History & Longitudinal Trends"}
          </h1>
          <p className="text-sm text-muted max-w-2xl font-normal leading-relaxed">
            {language === "te"
              ? "ధృవీకరించిన నేల పరీక్షల రికార్డులను నిల్వ చేయండి. ఒకే పొలానికి చెందిన కాలక్రమ ధోరణులను పరిశీలించండి."
              : "Store certified lab reports and track longitudinal soil organic carbon & NPK trends across strictly comparable testing cycles."}
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="btn-editorial-primary text-xs py-3 px-6 shrink-0 self-start sm:self-auto flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>{language === "te" ? "కొత్త నేల పరీక్ష నమోదు" : "Record Certified Soil Test"}</span>
        </button>
      </div>

      {/* Agronomic Testing Guidance (Expandable Details) */}
      <details className="bg-[#fffbf0] border border-[#f0debe] rounded-2xl p-4 text-xs text-ink cursor-pointer">
        <summary className="flex items-center justify-between select-none">
          <div className="flex items-center gap-2.5 font-medium">
            <ShieldAlert className="w-4 h-4 text-cobalt shrink-0" />
            <span className="font-semibold text-ink uppercase text-[11px] tracking-wider">
              {language === "te" ? "వ్యవసాయ మార్గదర్శకాలు (Testing Guidelines)" : "Agronomic Testing Standards & Plot Comparability"}
            </span>
          </div>
          <span className="font-mono text-[10px] text-muted">▼ Details</span>
        </summary>
        <p className="mt-3 pt-3 border-t border-[#f0debe] text-muted leading-relaxed">
          {language === "te"
            ? "నేల సేంద్రియ కర్బనం మరియు పోషకాల సమతుల్యత కాలానుగుణ వర్షపాతం, సాగు పద్ధతులు మరియు పంటల మార్పిడిపై ఆధారపడి ఉంటాయి. ఖచ్చితమైన ధోరణుల విశ్లేషణ కోసం ఒకే పొలం మరియు ప్రామాణిక ల్యాబ్ పరీక్షల ఫలితాలు సరిపోల్చబడతాయి."
            : "Soil biological properties and organic carbon fluctuate with seasonal rainfall, tillage practices, and crop rotation over multi-year cycles. Trends are benchmarked across comparable plot samples and certified laboratory records."}
        </p>
      </details>

      {/* Comparable Trend Highlights Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-borderline shadow-[0_4px_24px_rgba(27,27,27,0.04)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-borderline">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Longitudinal Field Trend • East Field Plot #01 (Siddipet)
            </span>
            <h3 className="font-semibold text-xl text-ink tracking-[-0.03em]">
              Soil Organic Carbon (OC %) Multi-Year Progression
            </h3>
          </div>
          <span className="text-xs bg-paper border border-borderline text-ink px-3 py-1 rounded-full font-mono font-medium self-start sm:self-auto">
            {tests.length} Comparable Cycles Verified
          </span>
        </div>

        {/* Visual Bar Comparison Strip */}
        {tests.length === 0 ? (
          <div className="p-8 text-center text-muted text-xs bg-paper/40 rounded-2xl border border-dashed border-borderline">
            {language === "te"
              ? "ఈ పొలానికి ఇంకా నేల పరీక్ష రికార్డులు లేవు. రికార్డులను నమోదు చేయడానికి పైన ఉన్న 'కొత్త నేల పరీక్ష నమోదు' బటన్‌ను ఉపయోగించండి."
              : "No historical soil test cycles recorded yet. Click 'Record Certified Soil Test' to begin longitudinal trend tracking."}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
            {tests.map((test, index) => {
              const isLatest = index === tests.length - 1;
              const heightPct = Math.round((test.organicCarbonPct / 1.0) * 100);
              return (
                <div
                  key={test.testId}
                  className={`p-5 rounded-2xl border transition-all ${
                    isLatest
                      ? "bg-[#f8f9f6] border-ink shadow-[0_4px_20px_rgba(27,27,27,0.06)] ring-1 ring-ink/10"
                      : "bg-paper/70 border-borderline"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-muted mb-2">
                    <span className="font-mono font-medium text-ink">{test.testDate.split("-")[0]} Cycle</span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-mint text-ink border border-[#b8caa8]">
                      Certified Lab
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2 mb-3">
                    <span className="text-3xl font-bold text-ink font-mono tracking-tight">
                      {test.organicCarbonPct}%
                    </span>
                    <span className="text-xs text-muted font-medium">
                      {test.organicCarbonPct >= 0.6 ? "Moderate/Good" : "Depleted"}
                    </span>
                  </div>

                  {/* Relative visual bar */}
                  <div className="w-full bg-[#e8e8e4] h-2 rounded-full overflow-hidden mb-3">
                    <div
                      className="bg-ink h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(heightPct, 100)}%` }}
                    />
                  </div>

                  <div className="space-y-1 text-[11px] text-muted border-t border-borderline pt-2.5">
                    <div className="flex justify-between">
                      <span>Avail. Nitrogen:</span>
                      <span className="font-mono font-medium text-ink">{test.availableN} kg/ha</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Avail. Phosphorus:</span>
                      <span className="font-mono font-medium text-ink">{test.availableP} kg/ha</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Avail. Potassium:</span>
                      <span className="font-mono font-medium text-ink">{test.availableK} kg/ha</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Historical Test Records Table */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-borderline shadow-[0_4px_24px_rgba(27,27,27,0.04)] space-y-4">
        <div className="flex items-center justify-between pb-4 border-b border-borderline">
          <h4 className="font-semibold text-xs uppercase tracking-wider text-ink">
            {language === "te" ? "నమోదైన నేల పరీక్షల రికార్డులు" : "Certified Lab Test Records"}
          </h4>
          <span className="text-muted text-[11px] font-normal">Standardized to PJTSAU Soil Health Card format</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-paper text-muted uppercase tracking-wider text-[10px] font-semibold border-b border-borderline">
              <tr>
                <th className="p-3">Test Date</th>
                <th className="p-3">Certified Lab</th>
                <th className="p-3">pH</th>
                <th className="p-3">OC %</th>
                <th className="p-3">N (kg/ha)</th>
                <th className="p-3">P (kg/ha)</th>
                <th className="p-3">K (kg/ha)</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderline">
              {tests.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-muted">
                    {language === "te"
                      ? "నేల పరీక్ష రికార్డులు ఏవీ నమోదు కాలేదు."
                      : "No certified soil test records found."}
                  </td>
                </tr>
              ) : (
                tests.map((t) => (
                  <tr key={t.testId} className="hover:bg-paper/40 transition-colors">
                    <td className="p-3 font-mono font-medium text-ink">
                      {t.testDate}
                    </td>
                    <td className="p-3 text-ink font-normal">
                      {t.labName}
                    </td>
                    <td className="p-3 font-mono text-muted">{t.ph}</td>
                    <td className="p-3 font-mono font-bold text-ink">
                      {t.organicCarbonPct}%
                    </td>
                    <td className="p-3 font-mono text-muted">{t.availableN}</td>
                    <td className="p-3 font-mono text-muted">{t.availableP}</td>
                    <td className="p-3 font-mono text-muted">{t.availableK}</td>
                    <td className="p-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-mint text-ink text-[10px] font-semibold border border-[#b8caa8]">
                        Certified
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Soil Test Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-borderline shadow-[0_20px_60px_rgba(27,27,27,0.15)] space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-borderline">
              <div className="space-y-0.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">Lab Intake</span>
                <h3 className="font-semibold text-lg text-ink tracking-[-0.02em]">
                  Record Certified Soil Test
                </h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 rounded-full border border-borderline flex items-center justify-center text-muted hover:text-ink transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSoilTest} className="space-y-4 text-xs">
              <div>
                <label className="text-muted block mb-1 font-semibold text-[11px] uppercase tracking-wider">Testing Date:</label>
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-borderline bg-paper text-ink focus:outline-none focus:border-ink font-sans"
                  required
                />
              </div>

              <div>
                <label className="text-muted block mb-1 font-semibold text-[11px] uppercase tracking-wider">Laboratory Name:</label>
                <input
                  type="text"
                  value={newLab}
                  onChange={(e) => setNewLab(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-borderline bg-paper text-ink focus:outline-none focus:border-ink font-sans"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-muted block mb-1 font-semibold text-[11px] uppercase tracking-wider">Soil pH:</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newPh}
                    onChange={(e) => setNewPh(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-borderline bg-paper text-ink font-mono focus:outline-none focus:border-ink"
                    required
                  />
                </div>
                <div>
                  <label className="text-muted block mb-1 font-semibold text-[11px] uppercase tracking-wider">Organic Carbon (%):</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newOc}
                    onChange={(e) => setNewOc(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-borderline bg-paper text-ink font-mono focus:outline-none focus:border-ink"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-muted block mb-1 font-semibold text-[10px] uppercase tracking-wider">Avail N (kg/ha):</label>
                  <input
                    type="number"
                    value={newN}
                    onChange={(e) => setNewN(e.target.value)}
                    className="w-full p-2 rounded-xl border border-borderline bg-paper text-ink font-mono focus:outline-none focus:border-ink"
                  />
                </div>
                <div>
                  <label className="text-muted block mb-1 font-semibold text-[10px] uppercase tracking-wider">Avail P (kg/ha):</label>
                  <input
                    type="number"
                    value={newP}
                    onChange={(e) => setNewP(e.target.value)}
                    className="w-full p-2 rounded-xl border border-borderline bg-paper text-ink font-mono focus:outline-none focus:border-ink"
                  />
                </div>
                <div>
                  <label className="text-muted block mb-1 font-semibold text-[10px] uppercase tracking-wider">Avail K (kg/ha):</label>
                  <input
                    type="number"
                    value={newK}
                    onChange={(e) => setNewK(e.target.value)}
                    className="w-full p-2 rounded-xl border border-borderline bg-paper text-ink font-mono focus:outline-none focus:border-ink"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="btn-editorial-primary w-full py-3"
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
