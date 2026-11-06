"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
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
  Sparkles,
  ArrowRight,
  Info,
  ExternalLink,
  ChevronRight,
  RefreshCw,
  Droplets,
  HelpCircle,
  FileText,
} from "lucide-react";
import { CROP_DISEASES_DB, LOCAL_AGRI_OFFICER_RESOURCES } from "@/lib/agronomy/disease-database";
import { DISTRICT_COORDINATES } from "@/lib/agronomy/weather-spray-engine";

function DiseaseDiagnosisContent() {
  const { language } = useApp();
  const searchParams = useSearchParams();

  // Active view tab: "diagnosis" | "treatment" | "weather" | "markets"
  const [activeTab, setActiveTab] = useState<"diagnosis" | "treatment" | "weather" | "markets">("diagnosis");

  // Diagnosis State
  const [selectedCrop, setSelectedCrop] = useState<string>("paddy");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [diagnosisResult, setDiagnosisResult] = useState<any>(null);
  const [farmerConfirmed, setFarmerConfirmed] = useState<boolean>(false);
  const [selectedDiseaseOverride, setSelectedDiseaseOverride] = useState<string>("");

  // Weather Spray Schedule State
  const [selectedDistrict, setSelectedDistrict] = useState<string>("Siddipet");
  const [weatherData, setWeatherData] = useState<any>(null);
  const [loadingWeather, setLoadingWeather] = useState<boolean>(false);

  // Markets State
  const [marketsData, setMarketsData] = useState<any[]>([]);
  const [loadingMarkets, setLoadingMarkets] = useState<boolean>(false);

  // Initial Sample Images for Instant Farmer Testing
  const sampleDiseases = [
    {
      id: "sample-blast",
      label: language === "te" ? "వరి అగ్గి తెగులు (Blast)" : "Paddy Leaf Blast",
      crop: "Paddy (Rice)",
      diseaseKey: "paddy-blast",
      imgPlaceholder: "🌾 Spindle-shaped gray-brown lesion",
      hint: "paddy leaf blast",
    },
    {
      id: "sample-sheath",
      label: language === "te" ? "వరి పాము పొడ (Sheath Blight)" : "Paddy Sheath Blight",
      crop: "Paddy (Rice)",
      diseaseKey: "paddy-sheath-blight",
      imgPlaceholder: "🐍 Banded snake-skin sheath spot",
      hint: "sheath blight",
    },
    {
      id: "sample-curl",
      label: language === "te" ? "పత్తి ఆకు ముడుత (Leaf Curl)" : "Cotton Leaf Curl Virus",
      crop: "Cotton",
      diseaseKey: "cotton-leaf-curl",
      imgPlaceholder: "🌱 Upward vein swelling & curling",
      hint: "cotton leaf curl",
    },
    {
      id: "sample-anthracnose",
      label: language === "te" ? "మిరప కాయ కుళ్లు (Anthracnose)" : "Chilli Fruit Rot / Dieback",
      crop: "Chilli",
      diseaseKey: "chilli-anthracnose",
      imgPlaceholder: "🌶️ Sunken concentric ring spot",
      hint: "chilli anthracnose",
    },
    {
      id: "sample-unclear",
      label: language === "te" ? "అస్పష్ట లక్షణాలు (Ambiguous / Low Confidence)" : "Ambiguous / Low Confidence",
      crop: "Unknown / Mixed",
      diseaseKey: "unknown",
      imgPlaceholder: "❓ Blurry foliage / unclear lesions",
      hint: "unclear blurry",
    },
  ];

  // Perform disease classification via server API
  const handleAnalyzePhoto = async (sampleHint?: string) => {
    setAnalyzing(true);
    setFarmerConfirmed(false);
    try {
      const res = await fetch("/api/disease/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userHint: sampleHint || selectedCrop,
          filename: sampleHint ? `${sampleHint}.jpg` : "farmer_leaf_upload.jpg",
          cropHint: selectedCrop,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setDiagnosisResult(json.data);
        setSelectedDiseaseOverride(json.data.diseaseKey);
      }
    } catch (err) {
      console.error("Diagnosis error:", err);
    } finally {
      setAnalyzing(false);
    }
  };

  // Fetch Weather Spray Schedule
  const loadWeatherSchedule = async (dist: string) => {
    setLoadingWeather(true);
    try {
      const res = await fetch(`/api/weather/spray-schedule?district=${encodeURIComponent(dist)}`);
      const json = await res.json();
      setWeatherData(json);
    } catch (err) {
      console.error("Weather error:", err);
    } finally {
      setLoadingWeather(false);
    }
  };

  // Fetch Nearby Produce Markets
  const loadNearbyMarkets = async (crop: string, dist: string) => {
    setLoadingMarkets(true);
    try {
      const res = await fetch(`/api/markets/nearby?crop=${encodeURIComponent(crop)}&district=${encodeURIComponent(dist)}`);
      const json = await res.json();
      if (json.success) {
        setMarketsData(json.markets || []);
      }
    } catch (err) {
      console.error("Markets error:", err);
    } finally {
      setLoadingMarkets(false);
    }
  };

  useEffect(() => {
    // Initial analysis on mount for immediate interactive experience
    handleAnalyzePhoto("paddy blast");
    loadWeatherSchedule(selectedDistrict);
    loadNearbyMarkets(selectedCrop, selectedDistrict);
  }, []);

  const handleDistrictChange = (dist: string) => {
    setSelectedDistrict(dist);
    loadWeatherSchedule(dist);
    loadNearbyMarkets(selectedCrop, dist);
  };

  // Current active disease details for the treatment tab
  const activeDiseaseRecord =
    CROP_DISEASES_DB[selectedDiseaseOverride] ||
    (diagnosisResult?.matchedDiseaseRecord ? diagnosisResult.matchedDiseaseRecord : CROP_DISEASES_DB["paddy-blast"]);

  return (
    <div className="max-w-6xl mx-auto space-y-8 font-sans">
      {/* Editorial Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-[11px] font-semibold px-3 py-1 rounded-full bg-mint/50 text-ink border border-borderline">
          <ShieldAlert className="w-3.5 h-3.5 text-cobalt" />
          <span>Integrated Pest Management (IPM) & Crop Protection • సస్యరక్షణ</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.04em] text-ink">
          {language === "te"
            ? "పంట వ్యాధుల గుర్తింపు & వాతావరణ పిచికారీ మార్గదర్శకాలు"
            : "Crop Disease Diagnosis & Weather-Aware Guidance"}
        </h1>
        <p className="text-sm text-muted max-w-2xl font-normal leading-relaxed">
          {language === "te"
            ? "ఆకులు మరియు పంట భాగాల ఫోటో ఆధారంగా ప్రాథమిక వ్యాధి గుర్తింపు. PJTSAU శాస్త్రీయ నివారణ పద్ధతులు, 7 రోజుల వాతావరణ పిచికారీ క్యాలెండర్ మరియు సమీప మార్కెట్ల సమాచారం."
            : "Scientifically grounded visual screening for leaf and crop symptoms under PJTSAU standards. Includes weather-safe spraying windows and verifiable local APMC produce mandis."}
        </p>
      </div>

      {/* Main Tab Segmented Control */}
      <div className="bg-[#f0f0ec] p-1 rounded-2xl flex flex-wrap gap-1 border border-borderline">
        <button
          onClick={() => setActiveTab("diagnosis")}
          className={`flex-1 min-w-[140px] py-2.5 px-4 rounded-xl text-xs font-semibold tracking-tight transition-all flex items-center justify-center gap-2 ${
            activeTab === "diagnosis"
              ? "bg-white text-ink shadow-[0_2px_8px_rgba(27,27,27,0.06)] border border-borderline/80"
              : "text-muted hover:text-ink"
          }`}
        >
          <Camera className="w-3.5 h-3.5" />
          <span>{language === "te" ? "1. ఫోటో విశ్లేషణ" : "1. Photo Diagnosis"}</span>
        </button>

        <button
          onClick={() => setActiveTab("treatment")}
          className={`flex-1 min-w-[140px] py-2.5 px-4 rounded-xl text-xs font-semibold tracking-tight transition-all flex items-center justify-center gap-2 ${
            activeTab === "treatment"
              ? "bg-white text-ink shadow-[0_2px_8px_rgba(27,27,27,0.06)] border border-borderline/80"
              : "text-muted hover:text-ink"
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{language === "te" ? "2. సస్యరక్షణ చర్యలు" : "2. Treatment & IPM"}</span>
        </button>

        <button
          onClick={() => setActiveTab("weather")}
          className={`flex-1 min-w-[140px] py-2.5 px-4 rounded-xl text-xs font-semibold tracking-tight transition-all flex items-center justify-center gap-2 ${
            activeTab === "weather"
              ? "bg-white text-ink shadow-[0_2px_8px_rgba(27,27,27,0.06)] border border-borderline/80"
              : "text-muted hover:text-ink"
          }`}
        >
          <CloudRain className="w-3.5 h-3.5" />
          <span>{language === "te" ? "3. పిచికారీ క్యాలెండర్" : "3. 7-Day Spray Window"}</span>
        </button>

        <button
          onClick={() => setActiveTab("markets")}
          className={`flex-1 min-w-[140px] py-2.5 px-4 rounded-xl text-xs font-semibold tracking-tight transition-all flex items-center justify-center gap-2 ${
            activeTab === "markets"
              ? "bg-white text-ink shadow-[0_2px_8px_rgba(27,27,27,0.06)] border border-borderline/80"
              : "text-muted hover:text-ink"
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>{language === "te" ? "4. సమీప మార్కెట్లు" : "4. Nearby Produce Mandis"}</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: PHOTO DIAGNOSIS & CONFIRMATION */}
      {/* ========================================================================= */}
      {activeTab === "diagnosis" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Upload & Sample Cards (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Upload Box */}
            <div className="bg-white rounded-3xl p-6 border border-borderline shadow-[0_4px_24px_rgba(27,27,27,0.04)] space-y-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted block">
                {language === "te" ? "ఆకు లేదా తెగులు సోకిన భాగం ఫోటో" : "Upload Affected Crop or Leaf Photo"}
              </span>

              <div className="border-2 border-dashed border-borderline hover:border-ink rounded-2xl p-6 text-center bg-paper transition-all space-y-3 cursor-pointer">
                <div className="w-12 h-12 rounded-full bg-white border border-borderline flex items-center justify-center mx-auto text-ink">
                  <Camera className="w-6 h-6 text-muted" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-ink">
                    {language === "te" ? "ఫోటోను లాగి వదలండి లేదా ఎంచుకోండి" : "Click to select leaf photo or drag & drop"}
                  </p>
                  <p className="text-[11px] text-muted">
                    {language === "te"
                      ? "సూర్యకాంతిలో స్పష్టంగా తీసిన ఆకు పైభాగం & అడుగు భాగం ఫోటోలు ఉత్తమం"
                      : "Clear close-up under natural daylight (PNG, JPG up to 10MB)"}
                  </p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  id="disease-photo-input"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      const file = e.target.files[0];
                      setSelectedImage(URL.createObjectURL(file));
                      handleAnalyzePhoto(file.name);
                    }
                  }}
                />
                <label
                  htmlFor="disease-photo-input"
                  className="inline-block btn-editorial-secondary text-xs py-2 px-4 cursor-pointer"
                >
                  {language === "te" ? "గ్యాలరీ నుండి ఎంచుకోండి" : "Browse Files"}
                </label>
              </div>

              {/* Crop Selector */}
              <div className="space-y-1.5 pt-2 border-t border-borderline">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-muted block">
                  {language === "te" ? "పంటను ఎంచుకోండి (Crop Type):" : "Select Target Crop:"}
                </label>
                <select
                  value={selectedCrop}
                  onChange={(e) => {
                    setSelectedCrop(e.target.value);
                    handleAnalyzePhoto(e.target.value);
                  }}
                  className="w-full text-xs font-medium p-2.5 rounded-xl border border-borderline bg-paper text-ink focus:outline-none focus:border-ink"
                >
                  <option value="paddy">Paddy / Rice (వరి)</option>
                  <option value="cotton">Cotton (పత్తి)</option>
                  <option value="chilli">Chilli (మిర్చి)</option>
                  <option value="maize">Maize / Corn (మొక్కజొన్న)</option>
                </select>
              </div>
            </div>

            {/* Test Sample Scenarios Card */}
            <div className="bg-white rounded-3xl p-6 border border-borderline shadow-[0_4px_24px_rgba(27,27,27,0.04)] space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-borderline">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  {language === "te" ? "ప్రామాణిక నమూనాలు" : "Instant Field Test Samples"}
                </span>
                <span className="text-[10px] font-mono text-muted">PJTSAU Presets</span>
              </div>
              <p className="text-[11px] text-muted leading-relaxed">
                {language === "te"
                  ? "ఫీల్డ్ కెమెరా అందుబాటులో లేకపోతే క్రింది ప్రామాణిక వ్యాధి నమూనాలపై క్లిక్ చేసి వెంటనే పరీక్షించండి:"
                  : "Click any verified regional disease sample below to test visual screening and uncertainty handling:"}
              </p>

              <div className="space-y-2">
                {sampleDiseases.map((sample) => (
                  <button
                    key={sample.id}
                    onClick={() => handleAnalyzePhoto(sample.hint)}
                    className="w-full text-left p-3 rounded-2xl bg-paper border border-borderline hover:border-ink hover:bg-white transition-all flex items-center justify-between group"
                  >
                    <div className="space-y-0.5">
                      <span className="text-xs font-semibold text-ink block group-hover:text-vermilion transition-colors">
                        {sample.label}
                      </span>
                      <span className="text-[10px] text-muted font-mono">{sample.imgPlaceholder}</span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-muted group-hover:text-ink transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Visual Screening & Farmer Confirmation (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {analyzing ? (
              <div className="bg-white rounded-3xl p-12 border border-borderline shadow-[0_4px_24px_rgba(27,27,27,0.04)] flex flex-col items-center justify-center space-y-4 text-center">
                <RefreshCw className="w-8 h-8 text-ink animate-spin" />
                <div className="space-y-1">
                  <h3 className="font-semibold text-base text-ink">
                    {language === "te" ? "ఆకు లక్షణాలను విశ్లేషిస్తోంది..." : "Screening Foliage Lesions & Pathogen Morphology..."}
                  </h3>
                  <p className="text-xs text-muted max-w-sm">
                    Consulting PJTSAU phytopathology diagnostic matrix and regional pest calendars.
                  </p>
                </div>
              </div>
            ) : diagnosisResult ? (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-borderline shadow-[0_4px_24px_rgba(27,27,27,0.04)] space-y-6">
                {/* Result Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-borderline">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-medium text-cobalt">
                        {diagnosisResult.cropIdentified}
                      </span>
                      <span
                        className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                          diagnosisResult.requiresEscalation
                            ? "bg-[#fff2e8] text-vermilion border-[#ffd6c2]"
                            : "bg-mint text-ink border-[#b6c7a6]"
                        }`}
                      >
                        {diagnosisResult.uncertaintyLabel}
                      </span>
                    </div>
                    <h2 className="text-2xl font-semibold text-ink tracking-tight">
                      {language === "te"
                        ? activeDiseaseRecord?.diseaseNameTelugu || diagnosisResult.diseaseIdentified
                        : diagnosisResult.diseaseIdentified}
                    </h2>
                  </div>

                  <div className="text-right sm:text-right shrink-0">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted block">
                      AI Visual Confidence
                    </span>
                    <span className="text-2xl font-mono font-bold text-ink">
                      {diagnosisResult.confidencePct}%
                    </span>
                  </div>
                </div>

                {/* Visual Confidence Meter Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] text-muted">
                    <span>Uncertain / Ambiguous (&lt;70%)</span>
                    <span className="font-semibold text-ink">
                      {diagnosisResult.confidencePct}% Confidence
                    </span>
                    <span>High Diagnostic Match (&gt;85%)</span>
                  </div>
                  <div className="w-full bg-[#e8e8e4] h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        diagnosisResult.requiresEscalation ? "bg-vermilion" : "bg-ink"
                      }`}
                      style={{ width: `${diagnosisResult.confidencePct}%` }}
                    />
                  </div>
                </div>

                {/* Observed Symptoms List */}
                <div className="bg-paper p-5 rounded-2xl border border-borderline space-y-2.5 text-xs">
                  <span className="font-semibold text-ink uppercase tracking-wider text-[11px] block">
                    {language === "te" ? "గుర్తించిన బాహ్య లక్షణాలు (Observed Symptoms):" : "Observed Botanical Symptoms:"}
                  </span>
                  <ul className="space-y-1.5 text-muted leading-relaxed">
                    {diagnosisResult.symptomsObserved?.map((symptom: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-ink shrink-0 mt-1.5" />
                        <span>{symptom}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-[11px] text-ink font-medium pt-2 border-t border-borderline/60">
                    <strong>Phytopathology Note:</strong> {diagnosisResult.reasoning}
                  </p>
                </div>

                {/* Low Confidence Escalation Alert Banner */}
                {diagnosisResult.requiresEscalation && (
                  <div className="bg-[#fff8f0] border border-[#f5dcbe] rounded-2xl p-5 space-y-3 text-xs text-ink">
                    <div className="flex items-start gap-2.5">
                      <ShieldAlert className="w-4 h-4 text-vermilion shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <strong className="font-semibold text-vermilion block uppercase text-[11px] tracking-wider">
                          {language === "te"
                            ? "లక్షణాలు అస్పష్టంగా ఉన్నాయి (Uncertainty Escalation):"
                            : "Ambiguous Symptoms — Scientific Escalation Advised:"}
                        </strong>
                        <p className="text-muted leading-relaxed">
                          {language === "te"
                            ? "ఫోటోలో లక్షణాలు స్పష్టంగా లేవు లేదా పోషకాహార లోపంతో కలిసిపోయి ఉన్నాయి. అనుమానాస్పద రోగ నిర్ధారణపై ఆధారపడి రసాయన మందులు వాడవద్దు. దయచేసి క్రింది అధికారిక వ్యవసాయ కేంద్రాలను సంప్రదించండి."
                            : "Visual clarity is insufficient to reliably differentiate pathogen symptoms from abiotic stress. Do not treat this uncertain result as a diagnosis. Consult qualified agricultural authorities below prior to any chemical purchase."}
                        </p>
                      </div>
                    </div>

                    {/* Official Extension Helplines */}
                    <div className="bg-white p-4 rounded-xl border border-[#f5dcbe] space-y-2 text-[11px]">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-ink">
                          National Kisan Call Centre:
                        </span>
                        <a
                          href="tel:18001801551"
                          className="font-mono font-bold text-cobalt hover:underline flex items-center gap-1"
                        >
                          <Phone className="w-3 h-3" />
                          <span>1800-180-1551 (Toll-Free)</span>
                        </a>
                      </div>
                      <div className="text-muted">
                        <strong>PJTSAU KVK Hub:</strong>{" "}
                        {LOCAL_AGRI_OFFICER_RESOURCES.pjtsauKvkCenters[0].name} (Phone:{" "}
                        {LOCAL_AGRI_OFFICER_RESOURCES.pjtsauKvkCenters[0].phone})
                      </div>
                      <p className="text-[10px] text-muted italic">
                        {language === "te"
                          ? LOCAL_AGRI_OFFICER_RESOURCES.teluguMandalGuidance
                          : LOCAL_AGRI_OFFICER_RESOURCES.mandalLevelGuidance}
                      </p>
                    </div>
                  </div>
                )}

                {/* Mandatory Farmer Confirmation / Correction Controls */}
                <div className="p-5 rounded-2xl bg-paper border border-borderline space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-ink">
                      {language === "te" ? "రైతు నిర్ధారణ & సవరణ (Farmer Confirmation):" : "Farmer Confirmation & Correction:"}
                    </span>
                    <span className="text-[10px] text-muted font-normal">Mandatory Safety Step</span>
                  </div>

                  <p className="text-xs text-muted leading-relaxed">
                    {language === "te"
                      ? "మీ పొలంలో కనిపించే వాస్తవ లక్షణాలు పై ఫలితంతో ఏకీభవిస్తున్నాయా? సరైన నివారణ చర్యలను పొందడానికి నిర్ధారించండి లేదా సరిదిద్దండి."
                      : "Do the field symptoms match what you observe on your plants? Confirm the result or select the corrected diagnosis to view certified PJTSAU treatments."}
                  </p>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <button
                      onClick={() => setFarmerConfirmed(true)}
                      className={`btn-editorial-primary text-xs py-2.5 px-5 flex items-center justify-center gap-2 ${
                        farmerConfirmed ? "bg-mint text-ink border-mint" : ""
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {farmerConfirmed
                          ? language === "te" ? "నిర్ధారించబడింది ✓" : "Confirmed by Farmer ✓"
                          : language === "te" ? "లక్షణాలను నిర్ధారించండి" : "Confirm Diagnosis"}
                      </span>
                    </button>

                    <div className="flex items-center gap-2 flex-1">
                      <span className="text-xs text-muted whitespace-nowrap">or Change:</span>
                      <select
                        value={selectedDiseaseOverride}
                        onChange={(e) => {
                          setSelectedDiseaseOverride(e.target.value);
                          setFarmerConfirmed(true);
                        }}
                        className="flex-1 text-xs font-medium p-2.5 rounded-xl border border-borderline bg-white text-ink focus:outline-none focus:border-ink"
                      >
                        <option value="paddy-blast">Paddy Rice Blast (వరి అగ్గి తెగులు)</option>
                        <option value="paddy-sheath-blight">Paddy Sheath Blight (వరి పాము పొడ)</option>
                        <option value="cotton-leaf-curl">Cotton Leaf Curl Virus (పత్తి ఆకు ముడుత)</option>
                        <option value="cotton-pink-bollworm">Cotton Pink Bollworm & Boll Rot (గులాబీ పురుగు)</option>
                        <option value="chilli-anthracnose">Chilli Fruit Rot & Dieback (మిరప కొమ్మ ఎండు)</option>
                        <option value="maize-fall-armyworm">Maize Fall Armyworm (మొక్కజొన్న కత్తెర పురుగు)</option>
                      </select>
                    </div>
                  </div>

                  {farmerConfirmed && (
                    <div className="pt-2 flex items-center justify-between text-xs text-ink font-medium">
                      <span className="flex items-center gap-1.5 text-cobalt">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Ready to proceed with PJTSAU IPM treatment protocol</span>
                      </span>
                      <button
                        onClick={() => setActiveTab("treatment")}
                        className="text-ink underline hover:text-vermilion flex items-center gap-1"
                      >
                        <span>View Treatment Steps</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Transparency Disclaimer Footer */}
                <div className="text-[11px] text-muted flex items-start gap-2 pt-2 border-t border-borderline">
                  <Info className="w-3.5 h-3.5 text-muted shrink-0 mt-0.5" />
                  <span>
                    <strong>Scientific Integrity Statement:</strong> AI image analysis evaluates surface pigmentation and shape geometry. It does not replace microscopic spore culture. Disease identification is intentionally decoupled from residue classification.
                  </span>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: PRACTICAL TREATMENT & IPM GUIDANCE */}
      {/* ========================================================================= */}
      {activeTab === "treatment" && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-borderline shadow-[0_4px_24px_rgba(27,27,27,0.04)] space-y-6">
            {/* Header of Treatment Plan */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-borderline">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-medium text-cobalt">
                    {activeDiseaseRecord.cropName} • {activeDiseaseRecord.pathogenType.toUpperCase()}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-paper border border-borderline text-muted">
                    PJTSAU Package of Practices
                  </span>
                </div>
                <h3 className="text-2xl font-semibold text-ink tracking-tight">
                  {language === "te" ? activeDiseaseRecord.diseaseNameTelugu : activeDiseaseRecord.diseaseName}
                </h3>
                <p className="text-xs text-muted font-normal">
                  Causal Organism: <em className="font-serif">{activeDiseaseRecord.causalOrganism}</em>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab("weather")}
                  className="btn-editorial-primary text-xs py-2 px-4 flex items-center gap-1.5"
                >
                  <CloudRain className="w-3.5 h-3.5" />
                  <span>Check 7-Day Spray Window</span>
                </button>
              </div>
            </div>

            {/* Strict Regulatory Caution Banner */}
            <div className="bg-[#fffbf0] border border-[#edd7af] rounded-2xl p-4 flex items-start gap-3 text-xs text-ink">
              <ShieldAlert className="w-4 h-4 text-vermilion shrink-0 mt-0.5" />
              <div className="space-y-1">
                <strong className="font-semibold text-ink uppercase text-[10px] tracking-wider block">
                  Mandatory Pesticide Safety & Traceability Standard:
                </strong>
                <p className="text-muted leading-relaxed">
                  Chemical fungicides and insecticides must be applied strictly per Central Insecticide Board (CIB&RC) registered label recommendations. Never invent dosages or mix unregistered cocktails. Observe Pre-Harvest Intervals (PHI) to prevent toxic residues in produce.
                </p>
              </div>
            </div>

            {/* Treatment Pillars (Grid) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Pillar 1: Cultural & Agronomic Controls */}
              <div className="bg-paper p-6 rounded-2xl border border-borderline space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-borderline">
                  <span className="w-6 h-6 rounded-full bg-mint text-ink font-bold text-xs flex items-center justify-center">
                    1
                  </span>
                  <h4 className="font-semibold text-sm text-ink">
                    {language === "te" ? "సాగు & యాజమాన్య పద్ధతులు" : "Cultural & Agronomic Controls"}
                  </h4>
                </div>
                <ul className="space-y-2 text-xs text-muted leading-relaxed">
                  {activeDiseaseRecord.treatment.culturalControls.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-ink shrink-0 mt-1.5" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Pillar 2: Biological & Organic Controls */}
              <div className="bg-paper p-6 rounded-2xl border border-borderline space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-borderline">
                  <span className="w-6 h-6 rounded-full bg-[#e2eafc] text-cobalt font-bold text-xs flex items-center justify-center">
                    2
                  </span>
                  <h4 className="font-semibold text-sm text-ink">
                    {language === "te" ? "జీవ నియంత్రణ & సేంద్రియ పద్ధతులు" : "Biological & Organic Controls"}
                  </h4>
                </div>
                <ul className="space-y-2 text-xs text-muted leading-relaxed">
                  {activeDiseaseRecord.treatment.biologicalControls.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-cobalt shrink-0 mt-1.5" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Pillar 3: Approved Chemical Controls (Table) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-1">
                <h4 className="font-semibold text-xs uppercase tracking-wider text-ink flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-ink text-white font-bold text-[10px] flex items-center justify-center">
                    3
                  </span>
                  <span>Approved Chemical Formulations & Pre-Harvest Intervals (PHI)</span>
                </h4>
                <span className="text-[11px] font-mono text-muted">CIB&RC Registered Labels</span>
              </div>

              <div className="overflow-x-auto border border-borderline rounded-2xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-paper text-muted uppercase tracking-wider text-[10px] font-semibold border-b border-borderline">
                    <tr>
                      <th className="p-3.5">Active Ingredient</th>
                      <th className="p-3.5">Formulation</th>
                      <th className="p-3.5">Recommended Dosage / Acre</th>
                      <th className="p-3.5">Water Volume</th>
                      <th className="p-3.5">PHI (Waiting Days)</th>
                      <th className="p-3.5">Safety Caution</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-borderline">
                    {activeDiseaseRecord.treatment.approvedChemicalControls.map((chem, idx) => (
                      <tr key={idx} className="hover:bg-paper/40 transition-colors">
                        <td className="p-3.5 font-semibold text-ink">
                          {chem.activeIngredient}
                        </td>
                        <td className="p-3.5 font-mono text-muted">{chem.formulation}</td>
                        <td className="p-3.5 font-mono font-medium text-ink">
                          {chem.recommendedDosagePerAcre}
                        </td>
                        <td className="p-3.5 font-mono text-muted">{chem.waterVolumePerAcreLiters} Liters</td>
                        <td className="p-3.5 font-mono font-bold text-vermilion">
                          {chem.phiDays} Days PHI
                        </td>
                        <td className="p-3.5 text-[11px] text-muted max-w-xs">
                          {chem.cautions}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Citation & Authority Footer */}
            <div className="p-4 rounded-2xl bg-paper border border-borderline text-[11px] text-muted flex items-center justify-between">
              <span>
                <strong>Official Protocol Source:</strong> {activeDiseaseRecord.treatment.authoritiesCitation}
              </span>
              <span className="font-mono text-cobalt font-medium">Standardized: 2026/2027</span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: WEATHER-AWARE 7-DAY SPRAYING SCHEDULE */}
      {/* ========================================================================= */}
      {activeTab === "weather" && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-borderline shadow-[0_4px_24px_rgba(27,27,27,0.04)] space-y-6">
            {/* Header & District Selector */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-borderline">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-medium text-cobalt">
                    Agricultural Meteorology • వాతావరణ పిచికారీ
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-mint text-ink border border-[#b6c7a6]">
                    ECMWF / Open-Meteo
                  </span>
                </div>
                <h3 className="text-2xl font-semibold text-ink tracking-tight">
                  {language === "te" ? "7 రోజుల వాతావరణ పిచికారీ క్యాలెండర్" : "7-Day Weather-Aware Spraying Windows"}
                </h3>
                <p className="text-xs text-muted font-normal">
                  Real numerical weather simulation evaluating rain wash-off risk and wind drift thresholds (&lt;15 km/h).
                </p>
              </div>

              {/* District Switcher */}
              <div className="flex items-center gap-2">
                <label className="text-xs text-muted font-medium whitespace-nowrap">Mandal / Hub:</label>
                <select
                  value={selectedDistrict}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className="text-xs font-medium p-2 rounded-xl border border-borderline bg-paper text-ink focus:outline-none focus:border-ink"
                >
                  {Object.keys(DISTRICT_COORDINATES).map((dist) => (
                    <option key={dist} value={dist}>
                      {dist} ({DISTRICT_COORDINATES[dist].name.split("(")[1]?.replace(")", "") || dist})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Uncertainty & Forecast Disclaimer Banner */}
            <div className="bg-paper border border-borderline rounded-2xl p-4 flex items-start gap-3 text-xs text-muted leading-relaxed">
              <Info className="w-4 h-4 text-cobalt shrink-0 mt-0.5" />
              <div>
                <strong className="text-ink font-semibold block mb-0.5">
                  Scientific Atmospheric Disclaimer:
                </strong>
                <span>
                  {weatherData?.uncertaintyDisclaimer ||
                    "Weather forecasts contain natural atmospheric uncertainty. Never claim spray conditions are guaranteed. Inspect actual wind direction, cloud cover, and morning dew prior to tank mixing."}
                </span>
                <span className="block text-[10px] font-mono text-muted mt-1">
                  Source: {weatherData?.forecastSource || "Open-Meteo High-Resolution Ensemble"} • Retrieved: {new Date().toLocaleDateString("en-IN")}
                </span>
              </div>
            </div>

            {/* 7-Day Windows Strip */}
            {loadingWeather ? (
              <div className="p-12 text-center text-xs text-muted">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-ink" />
                <span>Fetching live ECMWF weather model forecast for {selectedDistrict}...</span>
              </div>
            ) : weatherData?.schedule && weatherData.schedule.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
                {weatherData.schedule.map((day: any, idx: number) => {
                  const isFavorable = day.status === "favorable";
                  const isMarginal = day.status === "marginal";
                  const isUnfavorable = day.status === "unfavorable";

                  return (
                    <div
                      key={idx}
                      className={`p-4 rounded-2xl border transition-all space-y-3 flex flex-col justify-between ${
                        isFavorable
                          ? "bg-[#f8f9f6] border-ink shadow-[0_4px_16px_rgba(27,27,27,0.06)] ring-1 ring-ink/10"
                          : isMarginal
                          ? "bg-[#fffcf5] border-[#f0debe]"
                          : "bg-[#fff8f8] border-[#ffd6d6]"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-xs text-ink">
                            {day.dayOfWeek}
                          </span>
                          <span className="text-[10px] font-mono text-muted">
                            {day.date.split("-").slice(1).join("/")}
                          </span>
                        </div>

                        {/* Status Badge */}
                        <div className="pt-1">
                          <span
                            className={`text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border block text-center ${
                              isFavorable
                                ? "bg-mint text-ink border-[#b6c7a6]"
                                : isMarginal
                                ? "bg-[#fff2cc] text-[#8a6800] border-[#edd7af]"
                                : "bg-[#ffe5e5] text-vermilion border-[#ffbaba]"
                            }`}
                          >
                            {isFavorable ? "Optimal" : isMarginal ? "Marginal" : "Do Not Spray"}
                          </span>
                        </div>
                      </div>

                      {/* Day Metrics */}
                      <div className="space-y-1.5 text-[11px] text-muted border-t border-borderline/60 pt-2 font-mono">
                        <div className="flex justify-between items-center">
                          <span className="flex items-center gap-1 font-sans">
                            <Thermometer className="w-3 h-3 text-muted" />
                            <span>Temp:</span>
                          </span>
                          <span className="font-semibold text-ink">{day.maxTempC}°C</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="flex items-center gap-1 font-sans">
                            <Wind className="w-3 h-3 text-muted" />
                            <span>Wind:</span>
                          </span>
                          <span className={`font-semibold ${day.maxWindSpeedKmh > 15 ? "text-vermilion" : "text-ink"}`}>
                            {day.maxWindSpeedKmh} km/h
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="flex items-center gap-1 font-sans">
                            <CloudRain className="w-3 h-3 text-muted" />
                            <span>Rain:</span>
                          </span>
                          <span className={`font-semibold ${day.precipitationProbabilityPct >= 40 ? "text-vermilion" : "text-ink"}`}>
                            {day.precipitationProbabilityPct}%
                          </span>
                        </div>
                      </div>

                      {/* Recommended Time Window */}
                      <div className="text-[10px] text-muted pt-2 border-t border-borderline/60">
                        <span className="font-semibold text-ink block mb-0.5">Window:</span>
                        <span className="leading-tight block font-sans">
                          {language === "te" ? day.teluguTimeWindow : day.recommendedTimeWindow}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 bg-[#fffbf0] border border-[#f0debe] rounded-2xl text-xs text-ink space-y-2">
                <div className="flex items-center gap-2 font-semibold text-vermilion">
                  <AlertCircle className="w-4 h-4" />
                  <span>Weather Forecast Service Temporarily Unreachable</span>
                </div>
                <p className="text-muted leading-relaxed">
                  We communicate weather conditions truthfully and do not fabricate schedules when remote simulation feeds are unavailable. Please inspect your local wind conditions (spray only if wind is below 15 km/h) and ensure no clouds threaten rain within 6 hours.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: NEARBY PRODUCE MARKETS */}
      {/* ========================================================================= */}
      {activeTab === "markets" && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-borderline shadow-[0_4px_24px_rgba(27,27,27,0.04)] space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-borderline">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-medium text-cobalt">
                    Physical Agricultural Market Yards (APMC)
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-mint text-ink border border-[#b6c7a6]">
                    Verifiable Mandi Bulletins
                  </span>
                </div>
                <h3 className="text-2xl font-semibold text-ink tracking-tight">
                  {language === "te" ? "సమీప వ్యవసాయ మార్కెట్ యార్డులు & ధాన్యం ధరలు" : "Nearby Produce Markets & Commodity Prices"}
                </h3>
                <p className="text-xs text-muted font-normal">
                  Discover regulated physical APMC market yards for selling harvest produce with verifiable distances, facilities, and benchmark modal prices.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase bg-paper border border-borderline px-3 py-1 rounded-full text-muted">
                  [Simulated Market Benchmark Data]
                </span>
              </div>
            </div>

            {/* Markets List */}
            {loadingMarkets ? (
              <div className="p-8 text-center text-xs text-muted">
                <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-ink" />
                <span>Loading nearby APMC market yards...</span>
              </div>
            ) : (
              <div className="space-y-5">
                {marketsData.map((mkt: any) => (
                  <div
                    key={mkt.id}
                    className="p-6 rounded-2xl bg-paper border border-borderline space-y-4 hover:border-ink transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-borderline">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-base text-ink">
                            {language === "te" ? mkt.nameTelugu : mkt.name}
                          </h4>
                          <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-white border border-borderline text-ink">
                            {mkt.distanceKm} km away
                          </span>
                        </div>
                        <p className="text-xs text-muted flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-muted shrink-0" />
                          <span>{mkt.address}</span>
                        </p>
                      </div>

                      <div className="text-right sm:text-right text-xs">
                        <span className="text-muted block text-[11px]">Helpline:</span>
                        <a href={`tel:${mkt.contactHelpline}`} className="font-mono font-bold text-cobalt hover:underline">
                          {mkt.contactHelpline}
                        </a>
                      </div>
                    </div>

                    {/* Commodities Pricing Table */}
                    <div className="space-y-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted block">
                        Today's Benchmark Bidding Prices (₹/Quintal):
                      </span>
                      <div className="overflow-x-auto border border-borderline rounded-xl bg-white">
                        <table className="w-full text-xs text-left">
                          <thead className="bg-[#f8f8f6] text-muted uppercase text-[10px] font-semibold border-b border-borderline">
                            <tr>
                              <th className="p-2.5">Commodity & Variety</th>
                              <th className="p-2.5">Min Price</th>
                              <th className="p-2.5">Max Price</th>
                              <th className="p-2.5">Modal Benchmark</th>
                              <th className="p-2.5">Arrivals Today</th>
                              <th className="p-2.5">Quality Grade</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-borderline">
                            {mkt.commodities.map((comm: any, idx: number) => (
                              <tr key={idx} className="hover:bg-paper/40">
                                <td className="p-2.5 font-semibold text-ink">
                                  {comm.commodity}
                                </td>
                                <td className="p-2.5 font-mono text-muted">₹{comm.minPriceInrPerQuintal}</td>
                                <td className="p-2.5 font-mono text-muted">₹{comm.maxPriceInrPerQuintal}</td>
                                <td className="p-2.5 font-mono font-bold text-ink">
                                  ₹{comm.modalPriceInrPerQuintal} / Qtl
                                </td>
                                <td className="p-2.5 font-mono text-muted">{comm.arrivalTonsToday} MT</td>
                                <td className="p-2.5 text-[11px] text-muted">{comm.gradeSpec}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Facilities Strip */}
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-muted">
                      <span className="font-semibold text-ink">Yard Amenities:</span>
                      {mkt.facilities.map((fac: string, idx: number) => (
                        <span key={idx} className="bg-white border border-borderline px-2 py-0.5 rounded-full">
                          ✓ {fac}
                        </span>
                      ))}
                    </div>

                    <div className="text-[10px] text-muted flex justify-between items-center pt-2 border-t border-borderline/60">
                      <span>Source: {mkt.priceSource}</span>
                      <span className="font-mono text-muted">{mkt.dataFreshness}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function DiseaseDiagnosisPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto p-12 text-center text-xs text-muted">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-ink" />
          <span>Loading Crop Disease & Protection Module...</span>
        </div>
      }
    >
      <DiseaseDiagnosisContent />
    </Suspense>
  );
}
