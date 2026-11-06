"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/AppContext";
import { ResidueTabNav } from "@/components/ResidueTabNav";
import { CROP_RESIDUE_SPECS } from "@/lib/agronomy/rpr-constants";
import {
  Camera,
  Upload,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Info,
  RefreshCw,
  X,
  Leaf,
} from "lucide-react";

export default function IdentifyResiduePage() {
  const { language } = useApp();
  const router = useRouter();

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [confirmedCrop, setConfirmedCrop] = useState<string>("paddy");
  const [confirmedForm, setConfirmedForm] = useState<string>("standing_stubble");
  const [stubbleHeight, setStubbleHeight] = useState<number>(8.5);
  const [isSaved, setIsSaved] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const abortCtrlRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      if (abortCtrlRef.current) {
        abortCtrlRef.current.abort();
      }
    };
  }, []);

  const samplePresets = [
    {
      name: "Paddy Stubble (Combine Harvested)",
      cropKey: "paddy",
      url: "/hero/frame1-paddy-stubble.jpg",
    },
    {
      name: "Bt Cotton Stalks (Post Picking)",
      cropKey: "cotton",
      url: "/hero/frame2-cotton-field.jpg",
    },
    {
      name: "Maize Stover & Husks",
      cropKey: "maize",
      url: "/hero/frame1-maize-stover.jpg",
    },
  ];

  const processFile = (file: File) => {
    if (!file) return;
    setUploadError(null);
    if (file.size > 10 * 1024 * 1024) {
      setUploadError(
        language === "te"
          ? "చిత్రం పరిమాణం 10MB కంటే ఎక్కువగా ఉంది. దయచేసి చిన్న ఫోటోను ఎంచుకోండి."
          : "Image size exceeds 10MB limit. Please choose a smaller photo."
      );
      return;
    }
    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    if (file.type && !validTypes.includes(file.type.toLowerCase())) {
      setUploadError(
        language === "te"
          ? "దయచేసి సరైన ఫోటో ఫార్మాట్‌ను ఎంచుకోండి (JPG, PNG, WebP)."
          : "Invalid file format. Please upload a JPG, PNG, or WebP photo."
      );
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setImagePreview(base64);
      runClassification(base64, file.type, file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleSelectPreset = (preset: typeof samplePresets[0]) => {
    setUploadError(null);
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
    if (abortCtrlRef.current) {
      abortCtrlRef.current.abort();
    }
    const ctrl = new AbortController();
    abortCtrlRef.current = ctrl;

    setIsAnalyzing(true);
    setAnalysisResult(null);
    setIsSaved(false);

    try {
      const res = await fetch("/api/residue/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ctrl.signal,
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
    } catch (err: any) {
      if (err.name !== "AbortError") {
        console.error("Classification error:", err);
        setUploadError(
          language === "te"
            ? "విశ్లేషణ విఫలమైంది. దయచేసి మళ్లీ ప్రయత్నించండి."
            : "Classification request failed. Please retry."
        );
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleProceedToEstimate = () => {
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
    <div className="max-w-6xl mx-auto space-y-7 font-sans">
      {/* Simplified, Clear Header */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-mint text-ink border border-[#b6c7a6]">
            <Leaf className="w-3.5 h-3.5 text-cobalt" />
            <span>{language === "te" ? "పంట వ్యర్థాల నిర్వహణ" : "Crop Residue Management"}</span>
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-ink">
          {language === "te" ? "పంట వ్యర్థాల గుర్తింపు" : "Crop Residue Identification"}
        </h1>
        <p className="text-xs sm:text-sm text-muted max-w-2xl font-normal leading-relaxed">
          {language === "te"
            ? "పొలం ఫోటోను అప్‌లోడ్ చేయండి లేదా నమూనాను ఎంచుకుని పంట రకం మరియు కొయ్యల ఎత్తును సులభంగా గుర్తించండి."
            : "Upload a field photo or select a sample below to identify crop type, stubble height, and form."}
        </p>
      </div>

      {/* Unified Residue Navigation Tabs */}
      <ResidueTabNav language={language} activeTab="identify" />

      {/* Friendly Field Notice */}
      <div className="card-editorial p-3.5 flex items-center gap-2.5 bg-[#fbfbf9] text-xs text-[#41413f]">
        <ShieldCheck className="w-4 h-4 text-cobalt shrink-0" />
        <span>
          {language === "te"
            ? "గమనిక: ఫోటో ద్వారా పంట రకం మరియు రూపాన్ని గుర్తిస్తాము. ఖచ్చితమైన టన్నుల కోసం తదుపరి దశలో పొలం విస్తీర్ణం నమోదు చేయండి."
            : "Note: Photo identifies the crop and residue form. Enter your field acreage in Step 2 to calculate exact tonnage."}
        </span>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Upload Container & Test Samples */}
        <div className="lg:col-span-6 space-y-6">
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
                processFile(e.dataTransfer.files[0]);
              }
            }}
            className={`card-editorial p-6 border-dashed border-2 transition-all text-center space-y-4 ${
              isDragging ? "border-ink bg-[#f0f0ec] scale-[1.01]" : "border-borderline hover:border-ink bg-white"
            }`}
          >
            {imagePreview ? (
              <div className="space-y-4">
                <div className="relative w-full h-72 overflow-hidden bg-mint border border-borderline">
                  <Image
                    src={imagePreview}
                    alt="Uploaded field residue"
                    fill
                    className="object-cover mix-blend-multiply filter contrast-[0.98] brightness-[1.08] saturate-[0.8]"
                    unoptimized
                  />
                  {isAnalyzing && (
                    <div className="absolute inset-0 bg-ink/75 backdrop-blur-sm flex flex-col items-center justify-center text-white space-y-2">
                      <RefreshCw className="w-7 h-7 animate-spin text-mint" />
                      <span className="text-xs font-mono uppercase tracking-wider">Analyzing Visual Stubble Features...</span>
                    </div>
                  )}
                </div>
                <label className="btn-editorial-secondary text-xs h-9 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{language === "te" ? "మరొక ఫోటో ఎంచుకోండి" : "Upload Different Image"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            ) : (
              <div className="py-10 space-y-4">
                <div className="w-14 h-14 bg-mint border border-borderline flex items-center justify-center mx-auto text-ink">
                  <Camera className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-base text-ink">
                    {language === "te" ? "పొలం ఫోటోను అప్‌లోడ్ చేయండి" : "Upload Stubble Image"}
                  </h3>
                  <p className="text-xs text-muted mt-1">
                    JPEG, PNG, WebP from mobile camera or storage
                  </p>
                </div>
                <label className="btn-editorial-primary text-xs cursor-pointer inline-flex">
                  <Upload className="w-3.5 h-3.5 mr-1" />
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

            {uploadError && (
              <div className="p-3 bg-[#fff8f8] border border-[#ffbaba] text-xs text-vermilion rounded-lg flex items-center justify-between gap-2 text-left">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{uploadError}</span>
                </div>
                <button
                  onClick={() => setUploadError(null)}
                  className="p-1 text-muted hover:text-ink"
                  aria-label="Dismiss error"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Reference Samples */}
          <div className="space-y-3">
            <span className="text-xs font-mono uppercase tracking-wider text-muted block">
              {language === "te" ? "లేదా నమూనా ఫోటోతో చూడండి:" : "Or select reference field photos:"}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
              {samplePresets.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => handleSelectPreset(preset)}
                  className="card-editorial p-2.5 text-left border-borderline hover:border-ink transition-all text-[11px] space-y-1.5"
                >
                  <div className="w-full h-20 sm:h-16 relative overflow-hidden bg-mint border border-borderline">
                    <Image
                      src={preset.url}
                      alt={preset.name}
                      fill
                      className="object-cover mix-blend-multiply filter contrast-[0.96] brightness-[1.08] saturate-[0.8]"
                      unoptimized
                    />
                  </div>
                  <span className="truncate block font-semibold text-ink">{preset.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: AI Analysis & Farmer Confirmation Controls */}
        <div className="lg:col-span-6 space-y-6">
          {analysisResult ? (
            <div className="card-editorial p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-borderline">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-vermilion animate-pulse" />
                  <span className="text-xs font-mono uppercase tracking-wider text-ink">
                    {analysisResult.isLiveAI ? "Gemini Vision Model" : "Agronomic Vision Classifier"}
                  </span>
                </div>
                <span className="text-xs font-mono border border-borderline px-2.5 py-0.5 bg-paper font-semibold">
                  Confidence: {Math.round(analysisResult.data.confidence * 100)}%
                </span>
              </div>

              {/* Selected Stubble Image Preview */}
              {imagePreview && (
                <div className="flex items-center gap-3.5 p-3 bg-paper rounded-xl border border-borderline">
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-borderline shrink-0 bg-neutral-900">
                    <img
                      src={imagePreview}
                      alt="Selected stubble photo"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="space-y-0.5 text-xs">
                    <span className="font-semibold text-ink block">
                      {language === "te" ? "పరిశీలించిన పంట వ్యర్థాల చిత్రం" : "Selected Residue Specimen"}
                    </span>
                    <p className="text-[11px] text-muted">
                      {CROP_RESIDUE_SPECS[analysisResult.data.classifiedResidueType]?.cropName || "Residue"} • {analysisResult.data.visibleForm.replace("_", " ")}
                    </p>
                  </div>
                </div>
              )}

              {/* Detected Visual Features */}
              <div className="bg-[#fcfcfb] border border-borderline p-4 space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted">Detected Crop Category:</span>
                  <span className="font-semibold text-ink capitalize">
                    {CROP_RESIDUE_SPECS[analysisResult.data.classifiedResidueType]?.cropName || analysisResult.data.classifiedResidueType}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Telugu Specification:</span>
                  <span className="font-semibold text-ink">
                    {CROP_RESIDUE_SPECS[analysisResult.data.classifiedResidueType]?.teluguName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Visible Physical Form:</span>
                  <span className="font-mono uppercase text-ink">
                    {analysisResult.data.visibleForm.replace("_", " ")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Estimated Stubble Height:</span>
                  <span className="font-mono font-bold text-ink">
                    {analysisResult.data.estimatedStubbleHeightInches} inches
                  </span>
                </div>
              </div>

              {/* Farmer Confirmation & Correction Form */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-ink uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>
                    {language === "te"
                      ? "ఫలితాన్ని ధృవీకరించండి లేదా మార్చండి:"
                      : "Confirm or Adjust Classification:"}
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-muted mb-1 font-medium">
                      {language === "te" ? "నిజమైన పంట రకం (Crop):" : "Actual Crop Category:"}
                    </label>
                    <select
                      value={confirmedCrop}
                      onChange={(e) => setConfirmedCrop(e.target.value)}
                      className="w-full p-2.5 border border-borderline bg-white text-ink font-medium focus:border-ink focus:outline-none"
                    >
                      {Object.entries(CROP_RESIDUE_SPECS).map(([key, item]) => (
                        <option key={key} value={key}>
                          {item.cropName} — {item.teluguName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-muted mb-1 font-medium">
                      {language === "te" ? "గడ్డి రూపం (Field Form):" : "Residue Physical Form:"}
                    </label>
                    <select
                      value={confirmedForm}
                      onChange={(e) => setConfirmedForm(e.target.value)}
                      className="w-full p-2.5 border border-borderline bg-white text-ink font-medium focus:border-ink focus:outline-none"
                    >
                      <option value="standing_stubble">Standing Stubble (పొలంలో ఉన్న కొయ్యలు)</option>
                      <option value="loose_chopped">Loose Chopped / Windrowed (వదులుగా ఉన్న గడ్డి)</option>
                      <option value="baled_round">Round Bales (గుండ్రని బేల్స్)</option>
                      <option value="baled_square">Square Bales (చతురస్ర బేల్స్)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-muted mb-1 font-medium">
                      {language === "te" ? "కొయ్యల ఎత్తు (అంగుళాలు):" : "Stubble Height (Inches):"}
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="1"
                      max="30"
                      value={stubbleHeight}
                      onChange={(e) => setStubbleHeight(Number(e.target.value))}
                      className="w-full p-2.5 border border-borderline bg-white text-ink font-mono font-medium focus:border-ink focus:outline-none"
                    />
                  </div>
                </div>

                {/* Forward Button */}
                <button
                  onClick={handleProceedToEstimate}
                  className="btn-editorial-primary w-full"
                >
                  <span>
                    {language === "te"
                      ? "ధృవీకరించి దశ 2 (పరిమాణ గణన) కు వెళ్ళండి"
                      : "Confirm & Proceed to Step 2 (Quantity Estimation)"}
                  </span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </button>
              </div>
            </div>
          ) : (
            <div className="card-editorial p-10 text-center space-y-3 bg-[#fbfbf9]">
              <div className="w-10 h-10 border border-borderline flex items-center justify-center mx-auto text-muted">
                <HelpCircle className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-sm text-ink">
                {language === "te" ? "విశ్లేషణ కోసం ఫోటోను ఎంచుకోండి" : "Awaiting Photo Selection"}
              </h4>
              <p className="text-xs text-muted max-w-sm mx-auto">
                {language === "te"
                  ? "ఎడమవైపు బాక్స్‌లో ఫోటోను అప్‌లోడ్ చేయండి లేదా నమూనాను ఎంచుకోండి."
                  : "Upload a field photo or select a reference sample on the left to identify crop residue."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
