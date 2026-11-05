"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/AppContext";
import { CROP_RESIDUE_SPECS } from "@/lib/agronomy/rpr-constants";
import {
  Camera,
  Upload,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  Info,
  RefreshCw,
} from "lucide-react";

export default function IdentifyResiduePage() {
  const { language } = useApp();
  const router = useRouter();

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [confirmedCrop, setConfirmedCrop] = useState<string>("paddy");
  const [confirmedForm, setConfirmedForm] = useState<string>("standing_stubble");
  const [stubbleHeight, setStubbleHeight] = useState<number>(8.5);
  const [isSaved, setIsSaved] = useState(false);

  // Sample preset field images for immediate 1-click evaluation
  const samplePresets = [
    {
      name: "Paddy Stubble (Combine Harvested)",
      cropKey: "paddy",
      url: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Bt Cotton Stalks (Post Picking)",
      cropKey: "cotton",
      url: "https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Maize Stover & Husks",
      cropKey: "maize",
      url: "https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=800&q=80",
    },
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImagePreview(base64);
        runClassification(base64, file.type, file.name);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectPreset = (preset: typeof samplePresets[0]) => {
    setImagePreview(preset.url);
    setImageFile(null);
    runClassification(null, "image/jpeg", preset.cropKey, preset.cropKey);
  };

  const runClassification = async (
    imageBase64: string | null,
    mimeType: string,
    filename: string,
    userHint?: string
  ) => {
    setIsAnalyzing(true);
    setAnalysisResult(null);
    setIsSaved(false);

    try {
      const res = await fetch("/api/residue/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: imageBase64 ? imageBase64.replace(/^data:image\/\w+;base64,/, "") : null,
          mimeType,
          filename,
          userHint,
        }),
      });

      const json = await res.json();
      if (json.success) {
        setAnalysisResult(json);
        setConfirmedCrop(json.data.classifiedResidueType || "paddy");
        setConfirmedForm(json.data.visibleForm || "standing_stubble");
        setStubbleHeight(json.data.estimatedStubbleHeightInches || 8.5);
      }
    } catch (err) {
      console.error("Classification error:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleProceedToEstimate = () => {
    // Save selected assessment into localStorage for Step 2
    const assessmentData = {
      cropKey: confirmedCrop,
      form: confirmedForm,
      stubbleHeightInches: stubbleHeight,
      photoUrl: imagePreview,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem("ks_current_assessment", JSON.stringify(assessmentData));
    setIsSaved(true);
    router.push(`/residue/estimate?crop=${confirmedCrop}&form=${confirmedForm}`);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header & Agronomic Scope Note */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
          <Camera className="w-3.5 h-3.5" />
          <span>Core Journey: Step 1 of 7 — Identify</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
          {language === "te" ? "పంట వ్యర్థాల గుర్తింపు (Residue Identification)" : "Crop Residue Visual Identification"}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {language === "te"
            ? "మీ పొలంలోని గడ్డి లేదా కొయ్యల ఫోటోను అప్‌లోడ్ చేయండి. AI మోడల్ పంట రకం మరియు రూపాన్ని విశ్లేషిస్తుంది. మీరు ఫలితాన్ని సరిచూసుకోవచ్చు."
            : "Upload a field photo. A configured vision service classifies residue categories and physical form. You maintain full control to confirm or correct."}
        </p>
      </div>

      {/* Mandatory Engineering Constraint Alert Banner */}
      <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
        <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <strong className="font-semibold block">
            {language === "te" ? "ముఖ్యమైన శాస్త్రీయ నిబంధన:" : "Essential Scientific Boundary:"}
          </strong>
          <p className="leading-relaxed">
            {language === "te"
              ? "ఫోటో ద్వారా కేవలం పంట రకం మరియు భౌతిక రూపాన్ని మాత్రమే గుర్తించవచ్చు. ఫోటో ఆధారంగా ఖచ్చితమైన బరువు (టన్నులు) నిర్ణయించబడదు. పరిమాణం కోసం తదుపరి దశలో మీ పొలం విస్తీర్ణం మరియు దిగుబడి ఆధారంగా ఆర్.పి.ఆర్ (RPR) సూత్రం ద్వారా లెక్కించబడుతుంది."
              : "Never claim a photo alone provides an exact residue quantity. Image classification identifies visual categories and physical form. Absolute dry biomass requires farmer-provided inputs (field area, crop yield, and stubble height) in Step 2."}
          </p>
        </div>
      </div>

      {/* Main Upload & Identification Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Upload Box & Sample Presets */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-500 transition-colors text-center space-y-4">
            {imagePreview ? (
              <div className="space-y-4">
                <div className="relative w-full h-64 rounded-2xl overflow-hidden bg-slate-950 border border-slate-800">
                  <Image
                    src={imagePreview}
                    alt="Residue preview"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                  {isAnalyzing && (
                    <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-sm flex flex-col items-center justify-center text-white space-y-2">
                      <RefreshCw className="w-8 h-8 animate-spin text-emerald-400" />
                      <span className="text-xs font-semibold">Running Agronomic Vision Inference...</span>
                    </div>
                  )}
                </div>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold cursor-pointer transition-all">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{language === "te" ? "మరొక ఫోటో ఎంచుకోండి" : "Upload Different Photo"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            ) : (
              <div className="py-8 space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                  <Camera className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">
                    {language === "te" ? "పొలం ఫోటోను అప్‌లోడ్ చేయండి" : "Upload Crop Residue Image"}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Supports JPEG, PNG, WebP from mobile camera or gallery
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md cursor-pointer transition-all">
                  <Upload className="w-4 h-4" />
                  <span>{language === "te" ? "ఫైల్ ఎంచుకోండి" : "Select Image File"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            )}
          </div>

          {/* Preset Samples Strip */}
          <div className="space-y-3">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>{language === "te" ? "లేదా నమూనా ఫోటోతో తనిఖీ చేయండి:" : "Or test with real harvest samples:"}</span>
            </span>
            <div className="grid grid-cols-3 gap-2">
              {samplePresets.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => handleSelectPreset(preset)}
                  className="p-2 rounded-xl text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 transition-all text-[11px] font-medium text-slate-700 dark:text-slate-300 space-y-1"
                >
                  <div className="w-full h-14 rounded-lg relative overflow-hidden bg-slate-100">
                    <Image
                      src={preset.url}
                      alt={preset.name}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                  <span className="truncate block font-semibold">{preset.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: AI Analysis & Mandatory Confirmation Form */}
        <div className="lg:col-span-6 space-y-6">
          {analysisResult ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 space-y-6 shadow-sm">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    {analysisResult.isLiveAI ? "Live Gemini Vision" : "Agronomic Heuristics Engine"}
                  </span>
                </div>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  Confidence: {Math.round(analysisResult.data.confidence * 100)}%
                </span>
              </div>

              {/* Inferred Crop Details */}
              <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Classified Crop Type:</span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white capitalize">
                    {CROP_RESIDUE_SPECS[analysisResult.data.classifiedResidueType]?.cropName || analysisResult.data.classifiedResidueType}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Telugu Identification:</span>
                  <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                    {CROP_RESIDUE_SPECS[analysisResult.data.classifiedResidueType]?.teluguName}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Detected Form:</span>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                    {analysisResult.data.visibleForm.replace("_", " ")}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Estimated Stubble Height:</span>
                  <span className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                    {analysisResult.data.estimatedStubbleHeightInches} inches
                  </span>
                </div>
              </div>

              {/* Farmer Correction & Confirmation Controls */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>
                    {language === "te"
                      ? "ఫలితాన్ని ధృవీకరించండి లేదా సవరించండి (Farmer Confirmation):"
                      : "Confirm or Correct the Classification:"}
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      {language === "te" ? "పంట రకం (Crop):" : "Crop Category:"}
                    </label>
                    <select
                      value={confirmedCrop}
                      onChange={(e) => setConfirmedCrop(e.target.value)}
                      className="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                    >
                      {Object.entries(CROP_RESIDUE_SPECS).map(([key, spec]) => (
                        <option key={key} value={key}>
                          {spec.cropName} — {spec.teluguName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      {language === "te" ? "భౌతిక రూపం (Physical Form):" : "Residue Form in Field:"}
                    </label>
                    <select
                      value={confirmedForm}
                      onChange={(e) => setConfirmedForm(e.target.value)}
                      className="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="standing_stubble">Standing Stubble (పొలంలో ఉన్న కొయ్యలు)</option>
                      <option value="loose_chopped">Loose Chopped / Windrowed (వదులుగా ఉన్న గడ్డి)</option>
                      <option value="baled_round">Round Bales (గుండ్రని బేల్స్)</option>
                      <option value="baled_square">Square Bales (చతురస్ర బేల్స్)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      {language === "te" ? "కొయ్యల ఎత్తు (అంగుళాలు):" : "Stubble Height (Inches):"}
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="1"
                      max="30"
                      value={stubbleHeight}
                      onChange={(e) => setStubbleHeight(Number(e.target.value))}
                      className="w-full text-xs font-mono font-semibold p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                    />
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      Combine harvesters typically leave 8-12 inches; manual harvesting leaves 2-4 inches.
                    </span>
                  </div>
                </div>

                {/* Forward Action Button */}
                <button
                  onClick={handleProceedToEstimate}
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/25 transition-all hover:scale-[1.01]"
                >
                  <span>
                    {language === "te"
                      ? "ధృవీకరించి దశ 2 (పరిమాణ గణన) కు వెళ్ళండి"
                      : "Confirm & Proceed to Step 2 (Quantity Estimation)"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-900/40 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                  {language === "te" ? "విశ్లేషణ కోసం ఫోటోను ఎంచుకోండి" : "Awaiting Photo Upload"}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  {language === "te"
                    ? "ఎడమవైపు ఉన్న బాక్స్‌లో ఫోటోను అప్‌లోడ్ చేయండి లేదా నమూనాను ఎంచుకోండి."
                    : "Upload your field stubble photo or select one of the test samples to view computer vision inference."}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
