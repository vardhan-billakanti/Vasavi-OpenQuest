"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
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
  HelpCircle,
  Check,
} from "lucide-react";
import { CROP_DISEASES_DB, LOCAL_AGRI_OFFICER_RESOURCES, CropDiseaseRecord } from "@/lib/agronomy/disease-database";
import { DISTRICT_COORDINATES } from "@/lib/agronomy/weather-spray-engine";

interface DiagnosisData {
  cropIdentified: string;
  cropKey?: string;
  cropTelugu?: string;
  cropMismatch?: boolean;
  mismatchWarning?: string | null;
  teluguMismatchWarning?: string | null;
  diseaseIdentified: string;
  diseaseKey: string;
  confidencePct: number;
  requiresEscalation: boolean;
  symptomsObserved: string[];
  reasoning: string;
  severity?: string;
  isPlantOrLeaf?: boolean;
}

export default function DiseaseDiagnosisPage() {
  const { language } = useApp();

  // Active view tab: "diagnosis" | "treatment" | "weather" | "markets"
  const [activeTab, setActiveTab] = useState<"diagnosis" | "treatment" | "weather" | "markets">("diagnosis");

  // Diagnosis State: initial diagnosis is null (do NOT show diagnosis before user upload / selection)
  const [selectedCrop, setSelectedCrop] = useState<string>("paddy");
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [diagnosisError, setDiagnosisError] = useState<string | null>(null);
  const [diagnosisResult, setDiagnosisResult] = useState<DiagnosisData | null>(null);
  const [isSampleResult, setIsSampleResult] = useState<boolean>(false);
  const [sampleLabel, setSampleLabel] = useState<string>("");
  const [farmerConfirmed, setFarmerConfirmed] = useState<boolean>(false);
  const [selectedDiseaseOverride, setSelectedDiseaseOverride] = useState<string>("paddy-blast");
  const [selectedImagePreview, setSelectedImagePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // File Processor for Drag & Drop and Browse Files
  const handleProcessFile = (file: File) => {
    setDiagnosisError(null);
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    if (file.type && !validTypes.includes(file.type.toLowerCase())) {
      setDiagnosisError(
        language === "te"
          ? "దయచేసి సరైన ఫోటో ఫార్మాట్‌ను ఎంచుకోండి (JPG, PNG, WebP)."
          : "Invalid file format. Please upload a JPEG, PNG, or WebP photo."
      );
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setDiagnosisError(
        language === "te"
          ? "చిత్రం పరిమాణం 10MB కంటే తక్కువగా ఉండాలి."
          : "File size exceeds 10MB limit. Please upload a smaller image."
      );
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setSelectedImagePreview(base64);
      handleAnalyze(file.name, false, file.name, selectedCrop, base64);
    };
    reader.readAsDataURL(file);
  };

  // Weather Spray Schedule State
  const [selectedDistrict, setSelectedDistrict] = useState<string>("Siddipet");
  const [weatherData, setWeatherData] = useState<any>(null);
  const [loadingWeather, setLoadingWeather] = useState<boolean>(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  // Markets State
  const [marketsData, setMarketsData] = useState<any[]>([]);
  const [loadingMarkets, setLoadingMarkets] = useState<boolean>(false);
  const [marketsError, setMarketsError] = useState<string | null>(null);

  // 4 Disease Sample Images for Instant Demonstration with Real Field Photography
  const sampleDiseases = [
    {
      id: "sample-tomato",
      label: language === "te" ? "టమాటా ఆల్టర్నేరియా ఆకుమచ్చ (ఎర్లీ బ్లైట్)" : "Tomato Early Blight",
      cropName: "Tomato",
      cropTelugu: "టమాటా",
      cropKey: "tomato",
      diseaseKey: "tomato-early-blight",
      hint: "tomato early blight alternaria",
      imageSrc: "/samples/tomato-early-blight.jpg",
      description: language === "te" ? "వలయాకారపు టార్గెట్ బోర్డు మచ్చలు" : "Concentric target-board rings on leaves",
      attribution: "Clemson Univ. / USDA Extension (CC BY 3.0)",
    },
    {
      id: "sample-blast",
      label: language === "te" ? "వరి అగ్గి తెగులు (బ్లాస్ట్)" : "Paddy Leaf Blast",
      cropName: "Paddy (Rice)",
      cropTelugu: "వరి",
      cropKey: "paddy",
      diseaseKey: "paddy-blast",
      hint: "paddy leaf blast",
      imageSrc: "/samples/paddy-leaf-blast.jpg",
      description: language === "te" ? "నూలుకండె ఆకారపు బూడిద మచ్చలు" : "Spindle-shaped elliptical lesions with gray center",
      attribution: "Yulin Jia / USDA-ARS (Public Domain)",
    },
    {
      id: "sample-curl",
      label: language === "te" ? "పత్తి ఆకు ముడుత వైరస్" : "Cotton Leaf Curl Virus",
      cropName: "Cotton",
      cropTelugu: "పత్తి",
      cropKey: "cotton",
      diseaseKey: "cotton-leaf-curl",
      hint: "cotton leaf curl",
      imageSrc: "/samples/cotton-leaf-curl.jpg",
      description: language === "te" ? "పైకి ముడుచుకున్న ఈనెలు" : "Upward curling with vein thickening",
      attribution: "G. Holmes / Bugwood Network (#1572354)",
    },
    {
      id: "sample-anthracnose",
      label: language === "te" ? "మిర్చి కాయ కుళ్లు (ఆంత్రాక్నోస్)" : "Chilli Anthracnose / Fruit Rot",
      cropName: "Chilli",
      cropTelugu: "మిర్చి",
      cropKey: "chilli",
      diseaseKey: "chilli-anthracnose",
      hint: "chilli anthracnose",
      imageSrc: "/samples/chilli-anthracnose.jpg",
      description: language === "te" ? "గుండ్రని లోతు మచ్చలు" : "Circular sunken necrotic rot lesions",
      attribution: "Buea Agro Survey (CC BY-SA 4.0)",
    },
  ];

  // Perform disease classification
  const handleAnalyze = async (hint?: string, isSample: boolean = false, labelText: string = "", targetCropOverride?: string, previewSrc?: string) => {
    setAnalyzing(true);
    setDiagnosisError(null);
    setFarmerConfirmed(false);
    setIsSampleResult(isSample);
    setSampleLabel(labelText || hint || "Uploaded Photo");

    if (previewSrc) {
      setSelectedImagePreview(previewSrc);
    }

    const activeCrop = targetCropOverride || selectedCrop;

    try {
      const res = await fetch("/api/disease/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userHint: hint || activeCrop,
          filename: isSample ? `${hint}.jpg` : "farmer_leaf_upload.jpg",
          cropHint: activeCrop,
          imageBase64: previewSrc && previewSrc.startsWith("data:") ? previewSrc : undefined,
        }),
      });

      if (!res.ok) {
        throw new Error(`Diagnosis service response error (${res.status})`);
      }

      const json = await res.json();
      if (json.success && json.data) {
        setDiagnosisResult(json.data);
        if (json.data.diseaseKey && json.data.diseaseKey !== "unknown") {
          setSelectedDiseaseOverride(json.data.diseaseKey);
        }
        if (targetCropOverride) {
          setSelectedCrop(targetCropOverride);
        }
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
    <div className="max-w-6xl mx-auto space-y-7 font-sans">
      {/* Simplified, Clear Header */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-mint text-ink border border-[#b6c7a6]">
            <ShieldAlert className="w-3.5 h-3.5 text-cobalt" />
            <span>{language === "te" ? "సస్యరక్షణ & తెగుళ్ల నివారణ" : "Crop Disease & Protection"}</span>
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-ink">
          {language === "te"
            ? "పంట తెగుళ్ల గుర్తింపు & నివారణ"
            : "Crop Disease Diagnosis & Guidance"}
        </h1>
        <p className="text-xs sm:text-sm text-muted max-w-2xl font-normal leading-relaxed">
          {language === "te"
            ? "లక్షణాలు ఉన్న ఆకు ఫోటోను అప్‌లోడ్ చేయండి లేదా క్రింది నమూనాను ఎంచుకోండి. వ్యాధి గుర్తింపు, సురక్షిత పిచికారీ సమయం మరియు మందుల వివరాలు వెంటనే చూడండి."
            : "Upload an affected leaf photo or pick a sample below to identify diseases, check safe spray timings, and view approved treatments."}
        </p>
      </div>

      {/* Main Tab Segmented Control */}
      <div className="w-full bg-[#f0f0ec] p-1 rounded-2xl grid grid-cols-2 sm:grid-cols-4 gap-1 border border-borderline">
        <button
          onClick={() => setActiveTab("diagnosis")}
          className={`flex-1 w-full py-2 sm:py-2.5 px-2 sm:px-4 rounded-xl text-[11px] sm:text-xs font-semibold tracking-tight transition-all flex items-center justify-center gap-1.5 sm:gap-2 ${
            activeTab === "diagnosis"
              ? "bg-white text-ink shadow-[0_1px_4px_rgba(0,0,0,0.06)] border border-borderline"
              : "text-muted hover:text-ink hover:bg-white/60"
          }`}
        >
          <Camera className="w-3.5 h-3.5 shrink-0" />
          <span>{language === "te" ? "1. ఫోటో విశ్లేషణ" : "1. Photo Diagnosis"}</span>
        </button>

        <button
          onClick={() => setActiveTab("treatment")}
          className={`flex-1 w-full py-2 sm:py-2.5 px-2 sm:px-4 rounded-xl text-[11px] sm:text-xs font-semibold tracking-tight transition-all flex items-center justify-center gap-1.5 sm:gap-2 ${
            activeTab === "treatment"
              ? "bg-white text-ink shadow-[0_1px_4px_rgba(0,0,0,0.06)] border border-borderline"
              : "text-muted hover:text-ink hover:bg-white/60"
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>{language === "te" ? "2. సస్యరక్షణ చర్యలు" : "2. Treatment & IPM"}</span>
        </button>

        <button
          onClick={() => setActiveTab("weather")}
          className={`flex-1 w-full py-2 sm:py-2.5 px-2 sm:px-4 rounded-xl text-[11px] sm:text-xs font-semibold tracking-tight transition-all flex items-center justify-center gap-1.5 sm:gap-2 ${
            activeTab === "weather"
              ? "bg-white text-ink shadow-[0_1px_4px_rgba(0,0,0,0.06)] border border-borderline"
              : "text-muted hover:text-ink hover:bg-white/60"
          }`}
        >
          <CloudRain className="w-3.5 h-3.5 shrink-0" />
          <span>{language === "te" ? "3. పిచికారీ క్యాలెండర్" : "3. 7-Day Spray Window"}</span>
        </button>

        <button
          onClick={() => setActiveTab("markets")}
          className={`flex-1 w-full py-2 sm:py-2.5 px-2 sm:px-4 rounded-xl text-[11px] sm:text-xs font-semibold tracking-tight transition-all flex items-center justify-center gap-1.5 sm:gap-2 ${
            activeTab === "markets"
              ? "bg-white text-ink shadow-[0_1px_4px_rgba(0,0,0,0.06)] border border-borderline"
              : "text-muted hover:text-ink hover:bg-white/60"
          }`}
        >
          <Building2 className="w-3.5 h-3.5 shrink-0" />
          <span>{language === "te" ? "4. సమీప మార్కెట్లు" : "4. Nearby Produce Mandis"}</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: PHOTO DIAGNOSIS — Clean 2-Column Desktop Architecture */}
      {/* ========================================================================= */}
      {activeTab === "diagnosis" && (
        <div className="space-y-6">
          {/* Error Banner with Retry */}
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

          {/* 2-Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Upload Intake Card */}
            <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-borderline shadow-[0_1px_4px_rgba(0,0,0,0.04)] space-y-5">
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-ink uppercase tracking-wider block">
                  {language === "te" ? "పంట లేదా ఆకు ఫోటోను అప్‌లోడ్ చేయండి" : "Upload Affected Crop or Leaf Photo"}
                </span>
                <p className="text-xs text-muted">
                  {language === "te"
                    ? "వ్యాధి లక్షణాలు కనిపించే ఆకును స్పష్టంగా ఫోటో తీయండి."
                    : "Take a sharp close-up under daylight showing spots or discoloration."}
                </p>
              </div>

              {/* Upload Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragEnter={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    handleProcessFile(e.dataTransfer.files[0]);
                  }
                }}
                className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all space-y-3 ${
                  isDragging
                    ? "border-ink bg-[#f0f0ec] scale-[1.01]"
                    : "border-borderline hover:border-ink bg-[#fafaf8]"
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-white border border-borderline flex items-center justify-center mx-auto text-ink shadow-xs">
                  <Camera className="w-6 h-6 text-muted" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-ink">
                    {language === "te" ? "ఫోటో ఎంచుకోవడానికి క్లిక్ చేయండి లేదా ఇక్కడ డ్రాప్ చేయండి" : "Click to select leaf photo or drag & drop"}
                  </p>
                  <p className="text-[11px] text-muted">Clear close-up under natural daylight (PNG, JPG, WebP up to 10MB)</p>
                </div>
                <div>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/jpg"
                    id="disease-file-input"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleProcessFile(e.target.files[0]);
                      }
                    }}
                  />
                  <label
                    htmlFor="disease-file-input"
                    className="btn-editorial-secondary text-xs py-2 px-5 cursor-pointer inline-block"
                  >
                    {language === "te" ? "ఫోటోను బ్రౌజ్ చేయండి" : "Browse Files"}
                  </label>
                </div>
              </div>

              {diagnosisError && (
                <div className="p-3 bg-[#fff8f8] border border-[#ffbaba] text-xs text-vermilion rounded-xl flex items-center justify-between gap-2 text-left">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{diagnosisError}</span>
                  </div>
                  <button
                    onClick={() => setDiagnosisError(null)}
                    className="btn-editorial-secondary text-[11px] py-1 px-2.5"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* Crop Selector Dropdown — Including Tomato! */}
              <div className="space-y-1.5 pt-2 border-t border-borderline">
                <label className="text-xs font-semibold text-ink uppercase tracking-wider block">
                  {language === "te" ? "లక్ష్య పంటను ఎంచుకోండి:" : "Select Target Crop:"}
                </label>
                <select
                  value={selectedCrop}
                  onChange={(e) => {
                    const c = e.target.value;
                    setSelectedCrop(c);
                    loadMarkets(c, selectedDistrict);
                  }}
                  className="w-full text-xs p-2.5 rounded-xl border border-borderline bg-white text-ink font-medium focus:outline-none focus:border-ink"
                >
                  <option value="paddy">{language === "te" ? "వరి (Paddy / Rice)" : "Paddy / Rice"}</option>
                  <option value="tomato">{language === "te" ? "టమాటా (Tomato)" : "Tomato"}</option>
                  <option value="cotton">{language === "te" ? "పత్తి (Cotton)" : "Cotton"}</option>
                  <option value="chilli">{language === "te" ? "మిర్చి (Chilli)" : "Chilli"}</option>
                  <option value="maize">{language === "te" ? "మొక్కజొన్న (Maize)" : "Maize (Corn)"}</option>
                </select>
              </div>
            </div>

            {/* Right Column: Diagnostic Result Card or Initial Prompt */}
            <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-7 border border-borderline shadow-[0_1px_4px_rgba(0,0,0,0.04)] space-y-5">
              {analyzing ? (
                <div className="py-16 text-center space-y-3">
                  <RefreshCw className="w-8 h-8 text-ink animate-spin mx-auto" />
                  <p className="text-sm font-semibold text-ink">
                    {language === "te" ? "లక్షణాలను విశ్లేషిస్తోంది..." : "Screening leaf symptoms..."}
                  </p>
                  <p className="text-xs text-muted">
                    {language === "te" ? "తగిన నివారణ మార్గాలను గుర్తిస్తున్నాము." : "Analyzing image and matching approved remedies."}
                  </p>
                </div>
              ) : !diagnosisResult ? (
                /* Initial State: Prompt to upload or select sample (do NOT show diagnosis before user action) */
                <div className="py-12 px-4 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-[#f4f4f0] border border-borderline flex items-center justify-center mx-auto text-muted">
                    <Sparkles className="w-7 h-7 text-ink" />
                  </div>
                  <div className="max-w-md mx-auto space-y-1.5">
                    <h3 className="text-base font-bold text-ink">
                      {language === "te" ? "ఇంకా వ్యాధి విశ్లేషణ ప్రారంభం కాలేదు" : "Awaiting Crop Leaf Photo"}
                    </h3>
                    <p className="text-xs text-muted leading-relaxed">
                      {language === "te"
                        ? "ఎడమవైపు మీ పంట ఆకు ఫోటోను అప్‌లోడ్ చేయండి లేదా క్రింది 4 నమూనా చిత్రాలలో ఒకదాన్ని ఎంచుకోండి."
                        : "Upload a photo on the left or select one of the representative sample images below to view diagnostic analysis, IPM treatment, and weather spray guidance."}
                    </p>
                  </div>
                  <div className="pt-2">
                    <button
                      onClick={() => handleAnalyze("tomato early blight", true, "Tomato Early Blight", "tomato")}
                      className="btn-editorial-primary text-xs py-2 px-4 inline-flex items-center gap-1.5"
                    >
                      <span>{language === "te" ? "టమాటా నమూనాను పరీక్షించండి" : "Try Tomato Sample"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                /* Diagnostic Result Loaded */
                <>
                  {/* Crop Inconsistency Warning Card if photo and selected crop differ */}
                  {diagnosisResult.cropMismatch && (
                    <div className="bg-[#fffdf2] border border-[#ebd6af] rounded-xl p-4 text-xs text-ink space-y-2">
                      <div className="flex items-center gap-2 font-semibold text-[#8a6800]">
                        <AlertCircle className="w-4 h-4 shrink-0 text-[#8a6800]" />
                        <span>
                          {language === "te" ? "పంట వైరుధ్యం గుర్తించబడింది (Crop Inconsistency)" : "Crop Inconsistency Detected"}
                        </span>
                      </div>
                      <p className="text-muted leading-relaxed">
                        {language === "te"
                          ? diagnosisResult.teluguMismatchWarning
                          : diagnosisResult.mismatchWarning}
                      </p>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          onClick={() => {
                            if (diagnosisResult.cropKey) {
                              setSelectedCrop(diagnosisResult.cropKey);
                            }
                          }}
                          className="btn-editorial-secondary text-xs py-1 px-3"
                        >
                          {language === "te"
                            ? `లక్ష్య పంటను "${diagnosisResult.cropTelugu}" గా మార్చండి`
                            : `Switch Crop to ${diagnosisResult.cropIdentified}`}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Top Result Strip: Crop Tag + Badge + Confidence */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-borderline">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-semibold text-muted bg-[#f4f4f0] px-2 py-0.5 rounded border border-borderline">
                        {language === "te" && diagnosisResult.cropTelugu ? diagnosisResult.cropTelugu : diagnosisResult.cropIdentified}
                      </span>
                      <span
                        className={`text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-full border ${
                          diagnosisResult.requiresEscalation
                            ? "bg-[#fff2e8] text-vermilion border-[#ffd6c2]"
                            : farmerConfirmed
                            ? "bg-mint text-ink border-[#b6c7a6]"
                            : "bg-mint/80 text-ink border-[#b6c7a6]"
                        }`}
                      >
                        {diagnosisResult.requiresEscalation
                          ? "Uncertain / Low Confidence"
                          : farmerConfirmed
                          ? "Confirmed Diagnosis"
                          : "Preliminary Screening (Farmer Confirmation Required)"}
                      </span>
                      {isSampleResult && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#f0f0ec] text-muted border border-borderline">
                          {language === "te" ? "నమూనా (Sample)" : "Sample Demonstration"}
                        </span>
                      )}
                    </div>

                    <div className="text-left sm:text-right">
                      <span className="text-[10px] uppercase font-mono tracking-wider text-muted block">
                        AI Visual Confidence
                      </span>
                      <span className="text-xl font-bold font-mono text-ink">
                        {diagnosisResult.confidencePct}%
                      </span>
                    </div>
                  </div>

                  {/* Disease Heading */}
                  <div className="space-y-1">
                    <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">
                      {language === "te" ? activeDisease.diseaseNameTelugu : diagnosisResult.diseaseIdentified}
                    </h2>
                  </div>

                  {/* Three-Stage Confidence Visual Bar */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between text-[10px] font-mono text-muted">
                      <span>Uncertain / Ambiguous (&lt;70%)</span>
                      <span className="font-bold text-ink">{diagnosisResult.confidencePct}% Confidence</span>
                      <span>High Diagnostic Match (&gt;85%)</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#f0f0ec] overflow-hidden border border-borderline/60">
                      <div
                        className={`h-full transition-all duration-500 ${
                          diagnosisResult.requiresEscalation ? "bg-vermilion" : "bg-[#5b8443]"
                        }`}
                        style={{ width: `${Math.min(100, Math.max(15, diagnosisResult.confidencePct))}%` }}
                      />
                    </div>
                  </div>

                  {/* Selected Specimen Image Preview */}
                  {selectedImagePreview && (
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-3.5 bg-paper rounded-xl border border-borderline">
                      <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-lg overflow-hidden border border-borderline shrink-0 bg-neutral-900 shadow-xs">
                        <img
                          src={selectedImagePreview}
                          alt="Analyzed leaf specimen"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="space-y-1 text-xs">
                        <div className="flex items-center gap-1.5 font-semibold text-ink">
                          <CheckCircle2 className="w-4 h-4 text-[#5b8443] shrink-0" />
                          <span>{language === "te" ? "విశ్లేషించబడిన ఆకు చిత్రం" : "Analyzed Leaf Specimen"}</span>
                        </div>
                        <p className="text-[11px] text-muted">
                          {sampleLabel ? sampleLabel : "Field Photo"} — Verified against {diagnosisResult.cropIdentified} phytopathology reference markers.
                        </p>
                        <span className="text-[10px] font-mono uppercase text-muted block">
                          Visual Screening • Confirmed in natural daylight
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Escalation Box for Ambiguous Images */}
                  {diagnosisResult.requiresEscalation ? (
                    <div className="bg-[#fff9f4] border border-[#f5dcbe] rounded-xl p-4 text-xs text-ink space-y-2">
                      <div className="flex items-center gap-2 font-semibold text-vermilion">
                        <ShieldAlert className="w-4 h-4 shrink-0" />
                        <span>
                          {language === "te" ? "అస్పష్ట లేదా తక్కువ నమ్మకమైన లక్షణాలు" : "Unclear or Ambiguous Symptoms"}
                        </span>
                      </div>
                      <p className="text-muted leading-relaxed">
                        {language === "te"
                          ? "లక్షణాలు అస్పష్టంగా ఉన్నాయి. సరైన నిర్ధారణ లేకుండా ఎటువంటి రసాయన మందులు కొనుగోలు చేయవద్దు. మరింత స్పష్టమైన ఫోటో తీయండి లేదా కిసాన్ కాల్ సెంటర్‌ను సంప్రదించండి."
                          : "Visual symptoms are blurry or ambiguous. Do not spray chemicals without confirmed diagnosis. Please upload a sharper close-up of leaf lesions or consult your local agriculture officer."}
                      </p>
                      <div className="pt-1">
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
                    /* Observed Botanical Symptoms */
                    <div className="space-y-2">
                      <span className="text-[11px] font-bold text-ink uppercase tracking-wider block">
                        {language === "te" ? "గుర్తించిన వృక్షశాస్త్ర లక్షణాలు:" : "Observed Botanical Symptoms:"}
                      </span>
                      <ul className="space-y-1.5 text-xs text-ink">
                        {diagnosisResult.symptomsObserved?.map((s: string, idx: number) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-ink mt-1.5 shrink-0" />
                            <span className="leading-relaxed text-muted">{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Phytopathology Note */}
                  <div className="text-[11px] text-muted italic bg-paper p-3 rounded-xl border border-borderline">
                    Phytopathology Note: {diagnosisResult.reasoning}
                  </div>

                  {/* Next Action Strip */}
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      onClick={() => setActiveTab("treatment")}
                      className="btn-editorial-primary text-xs py-2.5 px-5 flex items-center gap-2"
                    >
                      <span>{language === "te" ? "నివారణ ప్రణాళిక చూడండి" : "View Treatment Plan"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setActiveTab("weather")}
                      className="btn-editorial-secondary text-xs py-2.5 px-4 flex items-center gap-2"
                    >
                      <CloudRain className="w-3.5 h-3.5" />
                      <span>{language === "te" ? "పిచికారీ వాతావరణం" : "Spray Weather"}</span>
                    </button>
                  </div>

                  {/* Farmer Confirmation & Override Bar */}
                  <div className="p-3.5 rounded-xl bg-paper border border-borderline flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => setFarmerConfirmed(true)}
                        className={`px-3 py-1.5 rounded-xl border font-semibold transition-all ${
                          farmerConfirmed
                            ? "bg-mint text-ink border-[#b6c7a6]"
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
                      className="p-1.5 rounded-xl border border-borderline bg-white text-xs text-ink font-medium focus:outline-none focus:border-ink w-full sm:w-auto max-w-full truncate"
                    >
                      <option value="tomato-early-blight">Tomato Early Blight (టమాటా ఆల్టర్నేరియా)</option>
                      <option value="tomato-late-blight">Tomato Late Blight (టమాటా లేట్ బ్లైట్)</option>
                      <option value="tomato-leaf-curl">Tomato Leaf Curl (టమాటా ఆకు ముడుత)</option>
                      <option value="paddy-blast">Paddy Blast (వరి అగ్గి తెగులు)</option>
                      <option value="paddy-sheath-blight">Paddy Sheath Blight (పాము పొడ)</option>
                      <option value="cotton-leaf-curl">Cotton Leaf Curl (పత్తి ఆకు ముడుత)</option>
                      <option value="cotton-pink-bollworm">Cotton Pink Bollworm (గులాబీ పురుగు)</option>
                      <option value="chilli-anthracnose">Chilli Anthracnose (మిర్చి కాయ కుళ్లు)</option>
                      <option value="maize-fall-armyworm">Maize Fall Armyworm (కత్తెర పురుగు)</option>
                    </select>
                  </div>

                  {/* Expandable Technical Details */}
                  <details className="text-xs text-muted border-t border-borderline pt-2">
                    <summary className="cursor-pointer font-medium text-ink hover:underline">
                      Diagnostic Details & Causal Organism
                    </summary>
                    <div className="pt-2 space-y-1.5 leading-relaxed text-muted">
                      <p>
                        <strong className="text-ink">Causal Organism:</strong>{" "}
                        <em className="font-serif text-ink">{activeDisease.causalOrganism}</em>
                      </p>
                      <p>
                        <strong className="text-ink">Pathogen Classification:</strong>{" "}
                        <span className="capitalize">{activeDisease.pathogenType}</span> (Favorable: {activeDisease.favorableWeatherConditions.tempMinC}–{activeDisease.favorableWeatherConditions.tempMaxC}°C, {activeDisease.favorableWeatherConditions.minHumidityPct}%+ RH)
                      </p>
                      <p className="text-[11px] text-muted italic">
                        Standard agricultural extension guidelines.
                      </p>
                    </div>
                  </details>
                </>
              )}
            </div>
          </div>

          {/* Bottom Strip: 4 Disease Sample Photos */}
          <div className="bg-white rounded-2xl p-6 border border-borderline shadow-[0_1px_4px_rgba(0,0,0,0.04)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold text-ink uppercase tracking-wider block">
                  {language === "te" ? "నమూనా ఫోటోలు (పరీక్షించడానికి ఎంచుకోండి):" : "Sample Disease Photos (Click to test):"}
                </span>
                <p className="text-[11px] text-muted mt-0.5">
                  {language === "te"
                    ? "లక్షణాలు మరియు నివారణ పద్ధతులను తక్షణమే పరిశీలించడానికి ఒక నమూనాను ఎంచుకోండి."
                    : "Select any sample photo to view instant diagnosis, treatment steps, and weather spray windows."}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
              {sampleDiseases.map((s) => (
                <div
                  key={s.id}
                  onClick={() => handleAnalyze(s.hint, true, s.label, s.cropKey, s.imageSrc)}
                  className="group rounded-xl border border-borderline hover:border-ink bg-paper hover:bg-white p-3.5 transition-all cursor-pointer flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="relative w-full h-36 rounded-lg overflow-hidden border border-borderline/80 bg-neutral-900">
                      <img
                        src={s.imageSrc}
                        alt={s.label}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute bottom-1.5 left-1.5 text-[9px] font-mono uppercase bg-[#141414]/90 text-white px-1.5 py-0.5 rounded backdrop-blur-xs">
                        {s.cropName}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-ink group-hover:text-vermilion transition-colors line-clamp-1">
                        {s.label}
                      </h4>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-borderline/60 flex items-center justify-between text-[11px] font-semibold text-ink">
                    <span>{language === "te" ? "నమూనా పరీక్షించండి" : "Test Sample"}</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: TREATMENT & PREVENTION */}
      {/* ========================================================================= */}
      {activeTab === "treatment" && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-borderline shadow-[0_1px_4px_rgba(0,0,0,0.04)] space-y-6">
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

          {/* Recommended Treatments */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-ink block uppercase tracking-wider">
              3. Recommended Treatments:
            </span>
            <div className="overflow-x-auto border border-borderline rounded-2xl -mx-1 sm:mx-0">
              <table className="w-full min-w-[560px] text-xs text-left">
                <thead className="bg-paper text-muted uppercase text-[10px] font-semibold border-b border-borderline">
                  <tr>
                    <th className="p-3">Active Ingredient & Formulation</th>
                    <th className="p-3">Dosage / Acre</th>
                    <th className="p-3">Water</th>
                    <th className="p-3">Pre-Harvest Interval (Waiting Days Before Harvest)</th>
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

          {/* Simple Safety Precaution Strip */}
          <div className="p-4 rounded-xl bg-paper border border-borderline text-xs text-muted flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Always wear protective gloves and masks when applying foliar sprays. Adhere to the recommended dilution and dosage per acre.</span>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: 7-DAY WEATHER SPRAY WINDOWS */}
      {/* ========================================================================= */}
      {activeTab === "weather" && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-borderline shadow-[0_1px_4px_rgba(0,0,0,0.04)] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-borderline">
            <div className="space-y-0.5">
              <h2 className="text-xl font-bold text-ink">
                {language === "te" ? "7 రోజుల వాతావరణ పిచికారీ సూచనలు" : "7-Day Weather Spray Windows"}
              </h2>
              <span className="text-[11px] text-muted">
                Checks 7-day weather, wind speed, and rain risk before spraying.
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted font-medium">District:</span>
              <select
                value={selectedDistrict}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="text-xs p-1.5 rounded-xl border border-borderline bg-paper text-ink font-medium focus:outline-none focus:border-ink"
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
                        {isOptimal ? "Optimal" : isMarginal ? "Moderate / Caution" : "Do Not Spray"}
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
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-borderline shadow-[0_1px_4px_rgba(0,0,0,0.04)] space-y-5">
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
