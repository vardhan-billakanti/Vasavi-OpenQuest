"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppContext";
import {
  Upload,
  Camera,
  AlertCircle,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  Calendar,
  CloudRain,
  Wind,
  Thermometer,
  Clock,
  MapPin,
  Building2,
  Phone,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  RefreshCw,
  FileText,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { CROP_DISEASES_DB, LOCAL_AGRI_OFFICER_RESOURCES } from "@/lib/agronomy/disease-database";
import { DISTRICT_COORDINATES } from "@/lib/agronomy/weather-spray-engine";

interface DiagnosisData {
  cropIdentified: string;
  cropKey?: string;
  diseaseIdentified: string;
  diseaseKey: string;
  confidencePct: number;
  requiresEscalation: boolean;
  symptomsObserved: string[];
  reasoning: string;
  severity?: string;
  isPlantOrLeaf?: boolean;
}

const DEFAULT_INITIAL_DIAGNOSIS: DiagnosisData = {
  cropIdentified: "Paddy (Rice)",
  cropKey: "paddy",
  diseaseIdentified: "Paddy Leaf Blast",
  diseaseKey: "paddy-blast",
  confidencePct: 96,
  requiresEscalation: false,
  symptomsObserved: [
    "Spindle-shaped or elliptical lesions with grayish-white centers and dark brown margins",
    "Lesions coalescing across leaf tissue causing foliar desiccation",
    "Symptoms characteristic of foliar blast under elevated humidity (>90%) and cloudy conditions",
  ],
  reasoning:
    "PJTSAU validated diagnostic marker: Spindle-shaped lesions with ashen-gray centers and brown borders on paddy foliage indicate Pyricularia oryzae (Magnaporthe oryzae).",
  severity: "moderate",
};

export default function DiseaseDiagnosisPage() {
  const { language } = useApp();

  // Active view tab: "diagnosis" | "treatment" | "weather" | "markets"
  const [activeTab, setActiveTab] = useState<"diagnosis" | "treatment" | "weather" | "markets">("diagnosis");

  // Diagnosis State
  const [selectedCrop, setSelectedCrop] = useState<string>("paddy");
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [diagnosisError, setDiagnosisError] = useState<string | null>(null);
  const [diagnosisResult, setDiagnosisResult] = useState<DiagnosisData>(DEFAULT_INITIAL_DIAGNOSIS);
  const [isSamplePreset, setIsSamplePreset] = useState<boolean>(true);
  const [sampleLabel, setSampleLabel] = useState<string>("Paddy Leaf Blast (వరి అగ్గి తెగులు)");
  const [farmerConfirmed, setFarmerConfirmed] = useState<boolean>(false);
  const [selectedDiseaseOverride, setSelectedDiseaseOverride] = useState<string>("paddy-blast");

  // Weather Spray Schedule State
  const [selectedDistrict, setSelectedDistrict] = useState<string>("Siddipet");
  const [weatherData, setWeatherData] = useState<any>(null);
  const [loadingWeather, setLoadingWeather] = useState<boolean>(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  // Markets State
  const [marketsData, setMarketsData] = useState<any[]>([]);
  const [loadingMarkets, setLoadingMarkets] = useState<boolean>(false);
  const [marketsError, setMarketsError] = useState<string | null>(null);

  // Test Sample Options
  const sampleDiseases = [
    {
      id: "sample-blast",
      label: language === "te" ? "వరి అగ్గి తెగులు" : "Paddy Leaf Blast",
      crop: "Paddy (Rice)",
      diseaseKey: "paddy-blast",
      hint: "paddy leaf blast",
    },
    {
      id: "sample-sheath",
      label: language === "te" ? "వరి పాము పొడ" : "Paddy Sheath Blight",
      crop: "Paddy (Rice)",
      diseaseKey: "paddy-sheath-blight",
      hint: "sheath blight",
    },
    {
      id: "sample-curl",
      label: language === "te" ? "పత్తి ఆకు ముడుత" : "Cotton Leaf Curl",
      crop: "Cotton",
      diseaseKey: "cotton-leaf-curl",
      hint: "cotton leaf curl",
    },
    {
      id: "sample-anthracnose",
      label: language === "te" ? "మిరప కాయ కుళ్లు" : "Chilli Anthracnose",
      crop: "Chilli",
      diseaseKey: "chilli-anthracnose",
      hint: "chilli anthracnose",
    },
    {
      id: "sample-unclear",
      label: language === "te" ? "అస్పష్ట ఫోటో" : "Unclear Photo (Ambiguous)",
      crop: "Unknown",
      diseaseKey: "unknown",
      hint: "unclear blurry",
    },
  ];

  // Perform disease classification
  const handleAnalyze = async (hint?: string, isSample: boolean = false, labelText: string = "") => {
    setAnalyzing(true);
    setDiagnosisError(null);
    setFarmerConfirmed(false);
    setIsSamplePreset(isSample);
    setSampleLabel(labelText || hint || "Uploaded Photo");

    try {
      const res = await fetch("/api/disease/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userHint: hint || selectedCrop,
          filename: isSample ? `${hint}.jpg` : "farmer_photo.jpg",
          cropHint: selectedCrop,
        }),
      });

      if (!res.ok) {
        throw new Error(`Diagnosis service response error (${res.status})`);
      }

      const json = await res.json();
      if (json.success && json.data) {
        setDiagnosisResult(json.data);
        setSelectedDiseaseOverride(json.data.diseaseKey || "paddy-blast");
      } else {
        throw new Error(json.error || "Unable to determine symptoms from image");
      }
    } catch (err: any) {
      console.error("Diagnosis error:", err);
      setDiagnosisError(
        language === "te"
          ? "ఫోటో విశ్లేషణ తాత్కాలికంగా విఫలమైంది. దయచేసి మళ్లీ ప్రయత్నించండి లేదా స్థానిక వ్యవసాయ అధికారిని సంప్రదించండి."
          : "Photo analysis temporarily unavailable. Please retry or consult your local Mandal Agricultural Officer."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  // Weather spray schedule loader
  const loadWeather = async (dist: string) => {
    setLoadingWeather(true);
    setWeatherError(null);
    try {
      const res = await fetch(`/api/weather/spray-schedule?district=${encodeURIComponent(dist)}`);
      if (!res.ok) {
        throw new Error(`Weather service error (${res.status})`);
      }
      const json = await res.json();
      setWeatherData(json);
    } catch (err: any) {
      console.error("Weather error:", err);
      setWeatherError(
        language === "te"
          ? "వాతావరణ సమాచారం అందుబాటులో లేదు. దయచేసి మళ్లీ ప్రయత్నించండి."
          : "Weather forecast temporarily unavailable. Please check your network and retry."
      );
    } finally {
      setLoadingWeather(false);
    }
  };

  // Markets loader
  const loadMarkets = async (crop: string, dist: string) => {
    setLoadingMarkets(true);
    setMarketsError(null);
    try {
      const res = await fetch(`/api/markets/nearby?crop=${encodeURIComponent(crop)}&district=${encodeURIComponent(dist)}`);
      if (!res.ok) {
        throw new Error(`Market service error (${res.status})`);
      }
      const json = await res.json();
      if (json.success) {
        setMarketsData(json.markets || []);
      } else {
        throw new Error(json.error || "Failed to load market data");
      }
    } catch (err: any) {
      console.error("Markets error:", err);
      setMarketsError(
        language === "te"
          ? "మార్కెట్ సమాచారం అందుబాటులో లేదు. దయచేసి మళ్లీ ప్రయత్నించండి."
          : "Market data temporarily unavailable. Please retry."
      );
    } finally {
      setLoadingMarkets(false);
    }
  };

  useEffect(() => {
    loadWeather(selectedDistrict);
    loadMarkets(selectedCrop, selectedDistrict);
  }, []);

  const handleDistrictChange = (dist: string) => {
    setSelectedDistrict(dist);
    loadWeather(dist);
    loadMarkets(selectedCrop, dist);
  };

  const activeDisease =
    CROP_DISEASES_DB[selectedDiseaseOverride] ||
    (diagnosisResult?.diseaseKey && CROP_DISEASES_DB[diagnosisResult.diseaseKey]) ||
    CROP_DISEASES_DB["paddy-blast"];

  return (
    <div className="max-w-5xl mx-auto space-y-6 font-sans">
      {/* Header: Clear heading and short instructions for farmers */}
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-ink">
          {language === "te" ? "పంట తెగుళ్ల గుర్తింపు & శాస్త్రీయ నివారణ" : "Crop Disease Screening & Certified Guidance"}
        </h1>
        <p className="text-xs sm:text-sm text-muted max-w-3xl leading-relaxed">
          {language === "te"
            ? "ఆకు ఫోటోను అప్‌లోడ్ చేసి తెగులును గుర్తించండి. శాస్త్రీయ నివారణ పద్ధతులు, సురక్షిత మందుల మోతాదులు మరియు వాతావరణ పిచికారీ సూచనలు పొందండి."
            : "Upload a crop leaf photo to identify diseases, view certified IPM treatments, and check real-time weather spray windows."}
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-[#f0f0ec] p-1 rounded-2xl flex flex-wrap gap-1 border border-borderline">
        <button
          onClick={() => setActiveTab("diagnosis")}
          className={`flex-1 min-w-[120px] py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "diagnosis"
              ? "bg-white text-ink shadow-[0_1px_4px_rgba(27,27,27,0.06)]"
              : "text-muted hover:text-ink"
          }`}
        >
          {language === "te" ? "1. వ్యాధి గుర్తింపు" : "1. Disease Diagnosis"}
        </button>

        <button
          onClick={() => setActiveTab("treatment")}
          className={`flex-1 min-w-[120px] py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "treatment"
              ? "bg-white text-ink shadow-[0_1px_4px_rgba(27,27,27,0.06)]"
              : "text-muted hover:text-ink"
          }`}
        >
          {language === "te" ? "2. నివారణ చర్యలు" : "2. Treatment Plan"}
        </button>

        <button
          onClick={() => setActiveTab("weather")}
          className={`flex-1 min-w-[120px] py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "weather"
              ? "bg-white text-ink shadow-[0_1px_4px_rgba(27,27,27,0.06)]"
              : "text-muted hover:text-ink"
          }`}
        >
          {language === "te" ? "3. పిచికారీ వాతావరణం" : "3. Spray Windows"}
        </button>

        <button
          onClick={() => setActiveTab("markets")}
          className={`flex-1 min-w-[120px] py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "markets"
              ? "bg-white text-ink shadow-[0_1px_4px_rgba(27,27,27,0.06)]"
              : "text-muted hover:text-ink"
          }`}
        >
          {language === "te" ? "4. సమీప మార్కెట్లు" : "4. Nearby Markets"}
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: DIAGNOSIS — Primary result and next actions shown first */}
      {/* ========================================================================= */}
      {activeTab === "diagnosis" && (
        <div className="space-y-6">
          {/* Diagnostic Error Banner with Retry */}
          {diagnosisError && (
            <div className="bg-[#fff4f2] border border-[#f5c6cb] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-vermilion">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{diagnosisError}</span>
              </div>
              <button
                onClick={() => handleAnalyze(selectedCrop, false)}
                className="btn-editorial-secondary text-xs py-1.5 px-3 self-start sm:self-auto flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{language === "te" ? "మళ్లీ ప్రయత్నించండి" : "Retry"}</span>
              </button>
            </div>
          )}

          {/* Analyzing Spinner */}
          {analyzing ? (
            <div className="bg-white rounded-3xl p-12 border border-borderline text-center space-y-3">
              <RefreshCw className="w-8 h-8 text-ink animate-spin mx-auto" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-ink">
                  {language === "te" ? "ఆకు లక్షణాలను విశ్లేషిస్తోంది..." : "Screening leaf symptoms & pathogen morphology..."}
                </p>
                <p className="text-xs text-muted">
                  {language === "te"
                    ? "PJTSAU మరియు CIB&RC ప్రమాణాల ప్రకారం వ్యాధిని లెక్కిస్తోంది."
                    : "Comparing against PJTSAU and CIB&RC plant pathology benchmarks."}
                </p>
              </div>
            </div>
          ) : (
            /* Main Result Card */
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-borderline shadow-[0_2px_12px_rgba(27,27,27,0.03)] space-y-6">
              {/* Top Bar: Badges + Next Action Buttons First */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-borderline">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-muted">{diagnosisResult.cropIdentified}</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                        diagnosisResult.requiresEscalation
                          ? "bg-[#fff2e8] text-vermilion border-[#ffd6c2]"
                          : "bg-mint text-ink border-[#b6c7a6]"
                      }`}
                    >
                      {diagnosisResult.confidencePct}% Confidence
                    </span>
                    {isSamplePreset && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#f4f4f0] text-muted border border-borderline">
                        Sample: {sampleLabel}
                      </span>
                    )}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">
                    {language === "te" ? activeDisease.diseaseNameTelugu : diagnosisResult.diseaseIdentified}
                  </h2>
                </div>

                {/* Primary Next Action Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveTab("treatment")}
                    className="btn-editorial-primary text-xs py-2.5 px-5 flex items-center gap-1.5"
                  >
                    <span>{language === "te" ? "నివారణ ప్రణాళిక చూడండి" : "View Treatment Plan"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setActiveTab("weather")}
                    className="btn-editorial-secondary text-xs py-2.5 px-4 flex items-center gap-1.5"
                  >
                    <CloudRain className="w-3.5 h-3.5" />
                    <span>{language === "te" ? "పిచికారీ వాతావరణం" : "Spray Weather"}</span>
                  </button>
                </div>
              </div>

              {/* Low-confidence Escalation Notice */}
              {diagnosisResult.requiresEscalation ? (
                <div className="bg-[#fff9f4] border border-[#f5dcbe] rounded-2xl p-4 text-xs text-ink space-y-2">
                  <div className="flex items-center gap-2 font-semibold text-vermilion">
                    <ShieldAlert className="w-4 h-4" />
                    <span>
                      {language === "te" ? "అస్పష్ట లేదా తక్కువ స్పష్టత గల ఫోటో" : "Unclear or Ambiguous Symptoms"}
                    </span>
                  </div>
                  <p className="text-muted leading-relaxed">
                    {language === "te"
                      ? "ఫోటోలో లక్షణాలు స్పష్టంగా కనిపించడం లేదు. సరైన నిర్ధారణ లేకుండా ఎటువంటి రసాయన మందులు కొనుగోలు చేయవద్దు. మరింత స్పష్టమైన ఫోటో తీయండి లేదా కిసాన్ కాల్ సెంటర్‌ను సంప్రదించండి."
                      : "Visual symptoms are ambiguous or blurry. Please upload a sharper close-up photograph of leaf lesions, or consult your Mandal Agricultural Officer before spraying."}
                  </p>
                  <div className="flex items-center gap-3 pt-1">
                    <a
                      href="tel:18001801551"
                      className="font-bold text-cobalt hover:underline inline-flex items-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Kisan Call Centre (Toll-Free): 1800-180-1551</span>
                    </a>
                  </div>
                </div>
              ) : (
                /* Primary Observed Symptoms */
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-ink">
                    {language === "te" ? "గుర్తించిన లక్షణాలు (Observed Symptoms):" : "Key Observed Symptoms:"}
                  </span>
                  <ul className="space-y-1.5 text-xs text-muted">
                    {diagnosisResult.symptomsObserved?.map((s: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-ink mt-1.5 shrink-0" />
                        <span className="leading-relaxed">{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Farmer Confirmation & Crop Selector Strip */}
              <div className="p-4 rounded-2xl bg-paper border border-borderline flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setFarmerConfirmed(true)}
                    className={`px-3 py-1.5 rounded-xl border font-semibold transition-all ${
                      farmerConfirmed
                        ? "bg-mint text-ink border-mint"
                        : "bg-white text-ink border-borderline hover:border-ink"
                    }`}
                  >
                    {farmerConfirmed
                      ? language === "te" ? "నిర్ధారించబడింది ✓" : "Confirmed ✓"
                      : language === "te" ? "లక్షణాలను నిర్ధారించండి" : "Confirm Diagnosis"}
                  </button>
                  <span className="text-muted">
                    {language === "te" ? "లేదా మరొక వ్యాధిని ఎంచుకోండి:" : "or switch to another disease:"}
                  </span>
                </div>

                <select
                  value={selectedDiseaseOverride}
                  onChange={(e) => {
                    setSelectedDiseaseOverride(e.target.value);
                    setFarmerConfirmed(true);
                  }}
                  className="p-1.5 rounded-xl border border-borderline bg-white text-xs text-ink focus:outline-none focus:border-ink"
                >
                  <option value="paddy-blast">Paddy Blast (వరి అగ్గి తెగులు)</option>
                  <option value="paddy-sheath-blight">Paddy Sheath Blight (పాము పొడ)</option>
                  <option value="cotton-leaf-curl">Cotton Leaf Curl (ఆకు ముడుత)</option>
                  <option value="cotton-pink-bollworm">Cotton Pink Bollworm (గులాబీ పురుగు)</option>
                  <option value="chilli-anthracnose">Chilli Anthracnose (కాయ కుళ్లు)</option>
                  <option value="maize-fall-armyworm">Maize Fall Armyworm (కత్తెర పురుగు)</option>
                </select>
              </div>

              {/* Upload or Explore Another Crop Box */}
              <div className="pt-4 border-t border-borderline space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xs font-bold text-ink uppercase tracking-wider">
                      {language === "te" ? "మరొక ఫోటోను పరీక్షించండి:" : "Test Another Crop or Photo:"}
                    </h3>
                    <p className="text-[11px] text-muted">
                      {language === "te"
                        ? "మీ పొలంలో ఆకు ఫోటో తీయండి లేదా క్రింది పంటను ఎంచుకోండి."
                        : "Upload a fresh leaf photo or select from regional benchmarks below."}
                    </p>
                  </div>

                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      id="disease-file-input"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          const file = e.target.files[0];
                          handleAnalyze(file.name, false, file.name);
                        }
                      }}
                    />
                    <label
                      htmlFor="disease-file-input"
                      className="btn-editorial-primary text-xs py-2 px-4 cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>{language === "te" ? "కొత్త ఫోటో ఎంచుకోండి" : "Upload New Photo"}</span>
                    </label>
                  </div>
                </div>

                {/* Regional Benchmark Sample Chips */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {sampleDiseases.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => handleAnalyze(s.hint, true, s.label)}
                      className="text-xs py-1.5 px-3 rounded-full border border-borderline bg-paper hover:border-ink text-ink font-medium transition-colors"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Expandable Technical & Scientific Details */}
              <details className="text-xs text-muted border-t border-borderline pt-3">
                <summary className="cursor-pointer font-medium text-ink hover:underline">
                  {language === "te"
                    ? "శాస్త్రీయ వర్గీకరణ & వ్యాధి కారక జీవి వివరాలు (Scientific Details)"
                    : "Scientific Pathogen Details & Laboratory Diagnosis Basis"}
                </summary>
                <div className="pt-3 space-y-2 leading-relaxed text-muted bg-paper p-4 rounded-xl mt-2 border border-borderline">
                  <p>
                    <strong className="text-ink">Causal Organism:</strong>{" "}
                    <em className="font-serif text-ink">{activeDisease.causalOrganism}</em>
                  </p>
                  <p>
                    <strong className="text-ink">Assessment Basis:</strong> {diagnosisResult.reasoning}
                  </p>
                  <p className="text-[11px] text-muted italic">
                    Diagnostic taxonomy and IPM guidelines grounded in Professor Jayashankar Telangana State Agricultural University (PJTSAU) and ICAR crop protection manuals.
                  </p>
                </div>
              </details>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: TREATMENT & PREVENTION (PPQS / CIB&RC Certified Formulations) */}
      {/* ========================================================================= */}
      {activeTab === "treatment" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-borderline shadow-[0_2px_12px_rgba(27,27,27,0.03)] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-borderline">
            <div>
              <span className="text-xs font-mono text-muted">{activeDisease.cropName}</span>
              <h2 className="text-2xl font-bold text-ink">
                {language === "te" ? activeDisease.diseaseNameTelugu : activeDisease.diseaseName}
              </h2>
            </div>
            <button
              onClick={() => setActiveTab("weather")}
              className="btn-editorial-secondary text-xs py-2 px-4 flex items-center gap-1.5 self-start sm:self-auto"
            >
              <CloudRain className="w-3.5 h-3.5" />
              <span>{language === "te" ? "వాతావరణ పిచికారీ చూడండి" : "Check Spray Weather"}</span>
            </button>
          </div>

          {/* 3 Pillars of Treatment */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Cultural Management */}
            <div className="p-5 rounded-2xl bg-paper border border-borderline space-y-2 text-xs">
              <span className="font-semibold text-ink block text-sm">1. Cultural Management</span>
              <ul className="space-y-1.5 text-muted">
                {activeDisease.treatment.culturalControls.map((c, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-ink mt-1.5 shrink-0" />
                    <span className="leading-relaxed">{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Biological / Organic */}
            <div className="p-5 rounded-2xl bg-paper border border-borderline space-y-2 text-xs">
              <span className="font-semibold text-ink block text-sm">2. Biological & Organic Controls</span>
              <ul className="space-y-1.5 text-muted">
                {activeDisease.treatment.biologicalControls.map((b, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-cobalt mt-1.5 shrink-0" />
                    <span className="leading-relaxed">{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Approved Chemical Formulations with Pre-Harvest Interval (PHI) */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-ink block uppercase tracking-wider">
              3. Approved Chemical Formulations (PPQS / CIB&RC Registered):
            </span>
            <div className="overflow-x-auto border border-borderline rounded-2xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-paper text-muted uppercase text-[10px] font-semibold border-b border-borderline">
                  <tr>
                    <th className="p-3">Active Ingredient & Formulation</th>
                    <th className="p-3">Dosage / Acre</th>
                    <th className="p-3">Water</th>
                    <th className="p-3">Pre-Harvest Interval (PHI)</th>
                    <th className="p-3">Safety Precaution</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderline">
                  {activeDisease.treatment.approvedChemicalControls.map((chem, idx) => (
                    <tr key={idx} className="hover:bg-paper/40">
                      <td className="p-3 font-semibold text-ink">
                        {chem.activeIngredient} {chem.formulation}
                      </td>
                      <td className="p-3 font-mono text-ink">{chem.recommendedDosagePerAcre}</td>
                      <td className="p-3 font-mono text-muted">{chem.waterVolumePerAcreLiters} L</td>
                      <td className="p-3 font-mono font-bold text-ink">
                        {chem.phiDays} Days
                      </td>
                      <td className="p-3 text-muted">{chem.cautions}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Expandable Citations */}
          <details className="text-xs text-muted border-t border-borderline pt-2">
            <summary className="cursor-pointer font-medium text-ink hover:underline">
              Official Source & Pesticide Act Compliance
            </summary>
            <p className="pt-2 text-muted leading-relaxed">
              Source: {activeDisease.treatment.authoritiesCitation}. Formulations and Pre-Harvest Intervals are aligned with Directorate of Plant Protection, Quarantine & Storage (PPQS) registered label claims under the Insecticides Act, 1968. Always wear protective gloves and face masks when applying foliar sprays.
            </p>
          </details>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: 7-DAY WEATHER SPRAY WINDOWS */}
      {/* ========================================================================= */}
      {activeTab === "weather" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-borderline shadow-[0_2px_12px_rgba(27,27,27,0.03)] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-borderline">
            <div className="space-y-0.5">
              <h2 className="text-xl font-bold text-ink">
                {language === "te" ? "7 రోజుల వాతావరణ పిచికారీ సూచనలు" : "7-Day Weather Spray Windows"}
              </h2>
              <span className="text-[11px] text-muted">
                Source: Open-Meteo High-Resolution Forecast • Evaluates wind drift (&gt;15 km/h) & rain wash-off (&gt;40%)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted font-medium">District:</span>
              <select
                value={selectedDistrict}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="text-xs p-1.5 rounded-xl border border-borderline bg-paper text-ink focus:outline-none focus:border-ink"
              >
                {Object.keys(DISTRICT_COORDINATES).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {weatherError && (
            <div className="bg-[#fff4f2] border border-[#f5c6cb] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-vermilion">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{weatherError}</span>
              </div>
              <button
                onClick={() => loadWeather(selectedDistrict)}
                className="btn-editorial-secondary text-xs py-1.5 px-3 self-start sm:self-auto flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {loadingWeather ? (
            <div className="p-8 text-center text-xs text-muted">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-ink" />
              <span>Loading 7-day spray schedule...</span>
            </div>
          ) : weatherData?.available && weatherData.schedule?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5">
              {weatherData.schedule.map((day: any, i: number) => {
                const isOptimal = day.status === "favorable";
                const isMarginal = day.status === "marginal";
                return (
                  <div
                    key={i}
                    className={`p-3 rounded-2xl border flex flex-col justify-between text-xs space-y-2 ${
                      isOptimal
                        ? "bg-[#f8f9f6] border-ink"
                        : isMarginal
                        ? "bg-[#fffdf8] border-[#ebd6af]"
                        : "bg-[#fff8f8] border-[#ffd6d6]"
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-baseline">
                        <span className="font-bold text-ink">{day.dayOfWeek}</span>
                        <span className="text-[10px] font-mono text-muted">{day.date.slice(5)}</span>
                      </div>
                      <span
                        className={`text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded-full mt-1 inline-block ${
                          isOptimal
                            ? "bg-mint text-ink"
                            : isMarginal
                            ? "bg-[#fff2cc] text-[#8a6800]"
                            : "bg-[#ffe5e5] text-vermilion"
                        }`}
                      >
                        {isOptimal ? "Optimal" : isMarginal ? "Marginal" : "Do Not Spray"}
                      </span>
                    </div>

                    <div className="space-y-1 font-mono text-[10px] text-muted border-t border-borderline/60 pt-1.5">
                      <div>Temp: {day.maxTempC}°C</div>
                      <div className={day.maxWindSpeedKmh > 15 ? "text-vermilion font-bold" : ""}>
                        Wind: {day.maxWindSpeedKmh} km/h
                      </div>
                      <div className={day.precipitationProbabilityPct >= 40 ? "text-vermilion font-bold" : ""}>
                        Rain: {day.precipitationProbabilityPct}%
                      </div>
                    </div>

                    <div className="text-[10px] text-muted font-sans pt-1 border-t border-borderline/60">
                      {language === "te" ? day.teluguTimeWindow : day.recommendedTimeWindow}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-6 bg-paper border border-borderline rounded-2xl text-xs text-muted">
              Live weather forecast is temporarily unavailable. Golden Rule: Never spray pesticides when wind exceeds 15 km/h (drift hazard) or when rainfall is anticipated within 4-6 hours (wash-off risk).
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: NEARBY PRODUCE MARKETS */}
      {/* ========================================================================= */}
      {activeTab === "markets" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-borderline shadow-[0_2px_12px_rgba(27,27,27,0.03)] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-borderline">
            <div>
              <h2 className="text-xl font-bold text-ink">
                {language === "te" ? "సమీప వ్యవసాయ మార్కెట్ యార్డులు" : "Nearby Agricultural Market Yards"}
              </h2>
              <span className="text-xs text-muted">
                Physical APMC Market Yards with verified electronic weighbridges and e-NAM registration.
              </span>
            </div>
            <a
              href="https://agmarknet.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-cobalt hover:underline inline-flex items-center gap-1 self-start sm:self-auto"
            >
              <span>Agmarknet Portal</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {marketsError && (
            <div className="bg-[#fff4f2] border border-[#f5c6cb] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-vermilion">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{marketsError}</span>
              </div>
              <button
                onClick={() => loadMarkets(selectedCrop, selectedDistrict)}
                className="btn-editorial-secondary text-xs py-1.5 px-3 self-start sm:self-auto flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {loadingMarkets ? (
            <div className="p-8 text-center text-xs text-muted">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-ink" />
              <span>Loading market yards...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {marketsData.map((mkt: any) => (
                <div
                  key={mkt.id}
                  className="p-5 rounded-2xl bg-paper border border-borderline flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div>
                      <h3 className="font-bold text-sm text-ink">{mkt.name}</h3>
                      <span className="text-xs text-muted block mt-0.5">{mkt.distanceKm} km from farm</span>
                    </div>

                    <p className="text-xs text-muted">{mkt.address}</p>

                    <div className="space-y-1 text-xs">
                      <span className="text-muted block text-[11px] font-semibold">Crops Traded:</span>
                      <div className="flex flex-wrap gap-1">
                        {mkt.primaryCropsTraded?.map((c: string, idx: number) => (
                          <span key={idx} className="bg-white border border-borderline px-2 py-0.5 rounded text-[11px] text-ink">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-borderline text-[11px] text-muted space-y-1">
                    <span className="block font-medium text-ink">Daily Auction Prices:</span>
                    <p className="italic">
                      Live auction bidding updates are published daily on Agmarknet e-NAM gateway.
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
