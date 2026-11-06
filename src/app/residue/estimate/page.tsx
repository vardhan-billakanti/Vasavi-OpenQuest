"use client";

import React, { useState, useEffect, useRef, Suspense, useCallback } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useApp } from "@/components/AppContext";
import { ResidueTabNav } from "@/components/ResidueTabNav";
import { CROP_RESIDUE_SPECS } from "@/lib/agronomy/rpr-constants";
import {
  Scale,
  Calculator,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Volume2,
  VolumeX,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Sparkles,
  Sliders,
  ChevronRight,
  Leaf,
} from "lucide-react";

interface StepOption {
  key: string;
  labelEn: string;
  labelTe: string;
  subEn?: string;
  subTe?: string;
  icon?: string;
}

const CROP_OPTIONS: StepOption[] = [
  { key: "paddy", labelEn: "Paddy / Rice", labelTe: "వరి (Paddy / Rice)", subEn: "Straw & Stubble", subTe: "వరి గడ్డి & కొయ్యలు" },
  { key: "cotton", labelEn: "Cotton", labelTe: "పత్తి (Cotton)", subEn: "Woody Stalks", subTe: "పత్తి కట్టె & మొద్దులు" },
  { key: "maize", labelEn: "Maize / Corn", labelTe: "మొక్కజొన్న (Maize)", subEn: "Stover & Husks", subTe: "మొక్కజొన్న చొప్ప" },
  { key: "wheat", labelEn: "Wheat", labelTe: "గోధుమ (Wheat)", subEn: "Straw Stubble", subTe: "గోధుమ గడ్డి" },
  { key: "pulses", labelEn: "Pulses / Red Gram", labelTe: "కందులు / పప్పుధాన్యాలు", subEn: "Green Pod Haulms", subTe: "కంది కట్టె & ఆకులు" },
];

const HARVEST_OPTIONS: StepOption[] = [
  {
    key: "combine_without_sms",
    labelEn: "Combine Harvester (Standard)",
    labelTe: "కంబైన్ హార్వెస్టర్ (సాధారణ పద్ధతి)",
    subEn: "Leaves 25-35% standing stubble in field",
    subTe: "పొలంలో 25-35% కొయ్యలను మిగుల్చుతుంది",
  },
  {
    key: "combine_with_sms",
    labelEn: "Combine with SMS Attachment",
    labelTe: "ఎస్‌ఎమ్‌ఎస్ అమర్చిన కంబైన్ హార్వెస్టర్",
    subEn: "Stubble Management System - chopped and spread",
    subTe: "గడ్డిని చిన్న ముక్కలుగా చేసి పొలమంతా చల్లుతుంది",
  },
  {
    key: "manual_sickle",
    labelEn: "Manual Sickle Harvesting",
    labelTe: "చేతితో కొడవలి కోత (కూలీల ద్వారా)",
    subEn: "Cuts close to ground level (Leaves <10% stubble)",
    subTe: "భూమికి దగ్గరగా కోత (10% కంటే తక్కువ కొయ్యలు)",
  },
  {
    key: "mechanical_reaper",
    labelEn: "Tractor-Mounted Reaper",
    labelTe: "ట్రాక్టర్ మెకానికల్ రీపర్",
    subEn: "Uniform cut leaving ~15% low stubble",
    subTe: "సమానంగా కోసి వరుసలుగా అమర్చుతుంది",
  },
];

function QuantityEstimateContent() {
  const { language } = useApp();
  const searchParams = useSearchParams();
  const router = useRouter();

  // Wizard state: Step 1 to 4, then Step 5 is calculation result
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Form State
  const [cropKey, setCropKey] = useState<string>(searchParams.get("crop") || "paddy");
  const [fieldAreaAcres, setFieldAreaAcres] = useState<number>(4.5);
  const [grainYieldQuintals, setGrainYieldQuintals] = useState<number>(22.0);
  const [harvestMethod, setHarvestMethod] = useState<string>("combine_without_sms");
  const [moisturePct, setMoisturePct] = useState<number>(15.0);

  // Result state
  const [calculatedData, setCalculatedData] = useState<any>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  // Voice Speaker State
  const [speechEnabled, setSpeechEnabled] = useState<boolean>(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  const spec = CROP_RESIDUE_SPECS[cropKey] || CROP_RESIDUE_SPECS.paddy;

  // Speak Question Function
  const speakQuestion = useCallback((stepNumber: number) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSpeechNotice(language === "te" ? "ఈ బ్రౌజర్‌లో వాయిస్ సపోర్ట్ లేదు." : "Audio playback is not supported on this browser.");
      return;
    }

    window.speechSynthesis.cancel();

    let textToSpeak = "";
    if (stepNumber === 1) {
      textToSpeak = language === "te"
        ? "మొదటి ప్రశ్న: మీరు ఏ పంటను కోశారు? వరి, పత్తి, లేదా మొక్కజొన్నను ఎంచుకోండి."
        : "Question 1: What crop did you harvest? Select your crop from the choices below.";
    } else if (stepNumber === 2) {
      textToSpeak = language === "te"
        ? `రెండవ ప్రశ్న: ఎంత విస్తీర్ణంలో పంట కోశారు? ఎకరాలలో సంఖ్యను నమోదు చేయండి.`
        : "Question 2: How much land did you harvest? Enter the total field area in acres.";
    } else if (stepNumber === 3) {
      textToSpeak = language === "te"
        ? `మూడవ ప్రశ్న: ఎకరాకు ధాన్యం దిగుబడి ఎంత వచ్చింది? క్వింటాళ్లలో తెలపండి.`
        : `Question 3: What was the grain yield per acre in quintals?`;
    } else if (stepNumber === 4) {
      textToSpeak = language === "te"
        ? "నాల్గవ ప్రశ్న: పంటను ఏ పద్ధతిలో కోశారు? కంబైన్ హార్వెస్టర్ లేదా కొడవలి కోతను ఎంచుకోండి."
        : "Question 4: How was the crop harvested? Choose the harvesting method.";
    }

    if (!textToSpeak) return;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = 0.95;

    const voices = window.speechSynthesis.getVoices();
    if (language === "te") {
      const teluguVoice = voices.find(
        (v) => v.lang === "te-IN" || v.lang.startsWith("te") || v.name.toLowerCase().includes("telugu")
      );
      if (teluguVoice) {
        utterance.voice = teluguVoice;
        utterance.lang = "te-IN";
      } else {
        // Fallback notice without breaking the flow
        setSpeechNotice("గమనిక: పరికరంలో తెలుగు వాయిస్ లేదు. ప్రశ్న టెక్స్ట్ రూపంలో స్పష్టంగా ఉంది.");
        setTimeout(() => setSpeechNotice(null), 5000);
        return;
      }
    } else {
      utterance.lang = "en-IN";
    }

    utterance.onend = () => setSpeechNotice(null);
    utterance.onerror = () => setSpeechNotice(null);

    window.speechSynthesis.speak(utterance);
  }, [language]);

  // Read aloud on step change if speaker is toggled on
  useEffect(() => {
    if (speechEnabled && currentStep <= 4) {
      speakQuestion(currentStep);
    }
  }, [currentStep, speechEnabled, speakQuestion]);

  // Clean up speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Compute Calculation
  const runCalculation = async () => {
    setIsCalculating(true);
    setValidationError(null);
    try {
      const res = await fetch("/api/residue/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cropKey,
          fieldAreaAcres,
          grainYieldQuintalsPerAcre: grainYieldQuintals,
          harvestMethod,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setCalculatedData(json.data);
        setCurrentStep(5); // Show results
      } else {
        throw new Error(json.error || "Calculation failed");
      }
    } catch (err: any) {
      // Deterministic client fallback if offline
      const grainYieldTonsPerAcre = grainYieldQuintals * 0.1;
      const totalGrainTons = fieldAreaAcres * grainYieldTonsPerAcre;
      const workable = harvestMethod === "combine_without_sms" ? 0.70 : harvestMethod === "combine_with_sms" ? 0.80 : 0.90;
      const estimated = Math.round(totalGrainTons * spec.standardRPR * workable * 10) / 10;
      const min = Math.round(totalGrainTons * spec.rprRange[0] * workable * 10) / 10;
      const max = Math.round(totalGrainTons * spec.rprRange[1] * workable * 10) / 10;
      setCalculatedData({
        biomassTons: { estimated, min, max },
        totalGrainHarvestedTons: Math.round(totalGrainTons * 10) / 10,
        formulaExplanation: { variables: { workableFraction: workable } },
      });
      setCurrentStep(5);
    } finally {
      setIsCalculating(false);
    }
  };

  // Step Validation & Forward Navigation
  const handleNext = () => {
    setValidationError(null);

    if (currentStep === 1) {
      if (!cropKey) {
        setValidationError(language === "te" ? "దయచేసి మీ పంటను ఎంచుకోండి." : "Please select the crop you harvested.");
        return;
      }
      // Set typical default yield for selected crop
      setGrainYieldQuintals(spec.standardGrainYieldQuintals || 22.0);
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (!fieldAreaAcres || fieldAreaAcres <= 0) {
        setValidationError(language === "te" ? "దయచేసి సరైన పొలం విస్తీర్ణాన్ని నమోదు చేయండి (> 0 ఎకరాలు)." : "Please enter a valid land area greater than 0 acres.");
        return;
      }
      setCurrentStep(3);
    } else if (currentStep === 3) {
      if (!grainYieldQuintals || grainYieldQuintals <= 0) {
        setValidationError(language === "te" ? "దయచేసి సరైన ధాన్యం దిగుబడిని నమోదు చేయండి (> 0 క్వింటాళ్లు)." : "Please enter a valid grain yield greater than 0 quintals/acre.");
        return;
      }
      setCurrentStep(4);
    } else if (currentStep === 4) {
      if (!harvestMethod) {
        setValidationError(language === "te" ? "దయచేసి కోత పద్ధతిని ఎంచుకోండి." : "Please select how the crop was harvested.");
        return;
      }
      runCalculation();
    }
  };

  const handleBack = () => {
    setValidationError(null);
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleReset = () => {
    setValidationError(null);
    setCurrentStep(1);
    setCropKey("paddy");
    setFieldAreaAcres(4.5);
    setGrainYieldQuintals(22.0);
    setHarvestMethod("combine_without_sms");
    setCalculatedData(null);
  };

  const handleProceedToValue = () => {
    if (calculatedData) {
      router.push(`/residue/value?crop=${cropKey}&tons=${calculatedData.biomassTons.estimated}&acres=${fieldAreaAcres}`);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-7 font-sans">
      {/* Header */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-mint text-ink border border-[#b6c7a6]">
              <Leaf className="w-3.5 h-3.5 text-cobalt" />
              <span>{language === "te" ? "పంట వ్యర్థాల నిర్వహణ" : "Crop Residue Management"}</span>
            </span>
          </div>

          {/* Voice Speaker Toggle */}
          <button
            onClick={() => {
              const nextState = !speechEnabled;
              setSpeechEnabled(nextState);
              if (nextState && currentStep <= 4) {
                speakQuestion(currentStep);
              } else if (!nextState && typeof window !== "undefined" && "speechSynthesis" in window) {
                window.speechSynthesis.cancel();
              }
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border flex items-center gap-1.5 transition-all ${
              speechEnabled
                ? "bg-cobalt text-white border-cobalt shadow-xs"
                : "bg-white text-muted hover:text-ink border-borderline hover:border-ink"
            }`}
            aria-label="Toggle voice speaker"
          >
            {speechEnabled ? <Volume2 className="w-3.5 h-3.5 text-white" /> : <VolumeX className="w-3.5 h-3.5 text-muted" />}
            <span>{language === "te" ? (speechEnabled ? "వాయిస్ ఆన్" : "వాయిస్ చదవండి") : (speechEnabled ? "Voice On" : "Read Aloud")}</span>
          </button>
        </div>

        <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-ink">
          {language === "te" ? "పంట వ్యర్థాల పరిమాణ గణన" : "Quantity & Biomass Estimator"}
        </h1>
        <p className="text-xs sm:text-sm text-muted max-w-2xl font-normal leading-relaxed">
          {language === "te"
            ? "నాలుగు సరళమైన ప్రశ్నలకు సమాధానమిచ్చి మీ పొలంలో లభించే నికర వ్యర్థాల బరువును వెంటనే తెలుసుకోండి."
            : "Answer four simple questions to calculate your harvest residue tonnage based on verified formulas."}
        </p>
      </div>

      {/* Unified Residue Navigation Tabs */}
      <ResidueTabNav language={language} activeTab="estimate" />

      {/* Speech Fallback Notice */}
      {speechNotice && (
        <div className="bg-[#fff9f4] border border-[#f5dcbe] text-ink rounded-xl p-3 text-xs flex items-center justify-between animate-in fade-in">
          <span>{speechNotice}</span>
          <button onClick={() => setSpeechNotice(null)} className="text-muted hover:text-ink text-sm ml-2">✕</button>
        </div>
      )}

      {/* Conversational Assistant Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-borderline shadow-[0_4px_24px_rgba(27,27,27,0.03)] space-y-7">
        {/* Progress Bar & Step Label */}
        {currentStep <= 4 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-muted">
              <span className="font-semibold text-ink">
                {language === "te" ? `ప్రశ్న ${currentStep} / 4` : `Question ${currentStep} of 4`}
              </span>
              <span>{currentStep * 25}% {language === "te" ? "పూర్తయింది" : "Complete"}</span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#f0f0ec] overflow-hidden">
              <div
                className="h-full bg-ink transition-all duration-300 ease-out"
                style={{ width: `${currentStep * 25}%` }}
              />
            </div>
          </div>
        )}

        {/* Validation Error Banner */}
        {validationError && (
          <div className="p-3.5 bg-[#fff4f2] border border-[#f5c6cb] text-vermilion rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* ========================================================================= */}
        {/* QUESTION 1: WHAT CROP DID YOU HARVEST? */}
        {/* ========================================================================= */}
        {currentStep === 1 && (
          <div className="space-y-5 animate-in fade-in duration-200">
            <div className="space-y-1">
              <span className="text-[11px] font-mono text-muted uppercase tracking-wider block">Question 1</span>
              <h2 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
                {language === "te" ? "1. మీరు ఏ పంటను కోశారు?" : "1. What crop did you harvest?"}
              </h2>
              <p className="text-xs text-muted">
                {language === "te" ? "క్రింది వాటిలో మీరు కోసిన పంటను ఎంచుకోండి:" : "Select the crop category from your field:"}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
              {CROP_OPTIONS.map((c) => {
                const isSelected = cropKey === c.key;
                return (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => {
                      setCropKey(c.key);
                      setValidationError(null);
                    }}
                    className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between space-y-2 ${
                      isSelected
                        ? "border-ink bg-[#f9f9f6] shadow-sm ring-1 ring-ink"
                        : "border-borderline bg-white hover:border-ink/60 hover:bg-[#fafaf8]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-ink">
                        {language === "te" ? c.labelTe : c.labelEn}
                      </span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />}
                    </div>
                    <span className="text-xs text-muted block">
                      {language === "te" ? c.subTe : c.subEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* QUESTION 2: HOW MUCH LAND DID YOU HARVEST? */}
        {/* ========================================================================= */}
        {currentStep === 2 && (
          <div className="space-y-5 animate-in fade-in duration-200">
            <div className="space-y-1">
              <span className="text-[11px] font-mono text-muted uppercase tracking-wider block">Question 2</span>
              <h2 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
                {language === "te" ? "2. ఎంత విస్తీర్ణంలో పంట కోశారు?" : "2. How much land did you harvest?"}
              </h2>
              <p className="text-xs text-muted">
                {language === "te" ? "ఎకరాలలో మీ పొలం విస్తీర్ణం తెలపండి:" : "Enter your harvested land area in acres:"}
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-paper border border-borderline max-w-xl space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-ink uppercase tracking-wider">
                  {language === "te" ? "విస్తీర్ణం (ఎకరాలు):" : "Harvest Area (Acres):"}
                </label>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold font-mono text-ink">{fieldAreaAcres}</span>
                  <span className="text-xs text-muted">Acres</span>
                </div>
              </div>

              <input
                type="number"
                min="0.25"
                max="100"
                step="0.25"
                value={fieldAreaAcres || ""}
                onChange={(e) => {
                  setFieldAreaAcres(Number(e.target.value));
                  setValidationError(null);
                }}
                className="w-full p-3 rounded-xl border border-borderline bg-white text-ink font-mono font-medium text-base focus:outline-none focus:border-ink"
                placeholder="e.g. 4.5"
              />

              {/* Quick Presets */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[11px] text-muted mr-1">Presets:</span>
                {[1, 2, 3, 5, 10, 15].map((ac) => (
                  <button
                    key={ac}
                    type="button"
                    onClick={() => {
                      setFieldAreaAcres(ac);
                      setValidationError(null);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-mono transition-all ${
                      fieldAreaAcres === ac
                        ? "bg-ink text-white font-semibold"
                        : "bg-white border border-borderline text-ink hover:border-ink"
                    }`}
                  >
                    {ac} Ac
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* QUESTION 3: WHAT WAS THE GRAIN YIELD PER ACRE? */}
        {/* ========================================================================= */}
        {currentStep === 3 && (
          <div className="space-y-5 animate-in fade-in duration-200">
            <div className="space-y-1">
              <span className="text-[11px] font-mono text-muted uppercase tracking-wider block">Question 3</span>
              <h2 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
                {language === "te" ? "3. ఎకరాకు ధాన్యం దిగుబడి ఎంత వచ్చింది?" : "3. What was the grain yield per acre?"}
              </h2>
              <p className="text-xs text-muted">
                {language === "te"
                  ? `ఎకరాకు క్వింటాళ్లలో దిగుబడిని నమోదు చేయండి (తెలంగాణ సగటు: ${spec.standardGrainYieldQuintals} క్వింటాళ్లు):`
                  : `Enter your yield in quintals per acre (Regional modal average: ${spec.standardGrainYieldQuintals} Qtl/Acre):`}
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-paper border border-borderline max-w-xl space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-ink uppercase tracking-wider">
                  {language === "te" ? "దిగుబడి (క్వింటాళ్ళు / ఎకరా):" : "Yield (Quintals / Acre):"}
                </label>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold font-mono text-ink">{grainYieldQuintals}</span>
                  <span className="text-xs text-muted">Qtl/Ac</span>
                </div>
              </div>

              <input
                type="number"
                min="1"
                max="100"
                step="0.5"
                value={grainYieldQuintals || ""}
                onChange={(e) => {
                  setGrainYieldQuintals(Number(e.target.value));
                  setValidationError(null);
                }}
                className="w-full p-3 rounded-xl border border-borderline bg-white text-ink font-mono font-medium text-base focus:outline-none focus:border-ink"
                placeholder="e.g. 22"
              />

              {/* Quick Yield Presets */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[11px] text-muted mr-1">Typical:</span>
                {[15, 20, 22, 25, 30].map((yld) => (
                  <button
                    key={yld}
                    type="button"
                    onClick={() => {
                      setGrainYieldQuintals(yld);
                      setValidationError(null);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-mono transition-all ${
                      grainYieldQuintals === yld
                        ? "bg-ink text-white font-semibold"
                        : "bg-white border border-borderline text-ink hover:border-ink"
                    }`}
                  >
                    {yld} Qtl
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* QUESTION 4: HOW WAS THE CROP HARVESTED? */}
        {/* ========================================================================= */}
        {currentStep === 4 && (
          <div className="space-y-5 animate-in fade-in duration-200">
            <div className="space-y-1">
              <span className="text-[11px] font-mono text-muted uppercase tracking-wider block">Question 4</span>
              <h2 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
                {language === "te" ? "4. పంటను ఏ పద్ధతిలో కోశారు?" : "4. How was the crop harvested?"}
              </h2>
              <p className="text-xs text-muted">
                {language === "te" ? "కోత పద్ధతిని బట్టి పొలంలో మిగిలే వ్యర్థాల శాతం మారుతుంది:" : "Harvesting method determines workable stubble height and biomass recovery:"}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {HARVEST_OPTIONS.map((h) => {
                const isSelected = harvestMethod === h.key;
                return (
                  <button
                    key={h.key}
                    type="button"
                    onClick={() => {
                      setHarvestMethod(h.key);
                      setValidationError(null);
                    }}
                    className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between space-y-2 ${
                      isSelected
                        ? "border-ink bg-[#f9f9f6] shadow-sm ring-1 ring-ink"
                        : "border-borderline bg-white hover:border-ink/60 hover:bg-[#fafaf8]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-ink">
                        {language === "te" ? h.labelTe : h.labelEn}
                      </span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />}
                    </div>
                    <span className="text-xs text-muted block leading-relaxed">
                      {language === "te" ? h.subTe : h.subEn}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Optional Collapsible Advanced Settings (Moisture Assumption) */}
            <details className="mt-4 p-4 rounded-2xl bg-paper border border-borderline text-xs">
              <summary className="font-semibold text-ink cursor-pointer hover:underline flex items-center justify-between select-none">
                <span className="flex items-center gap-2">
                  <Sliders className="w-3.5 h-3.5 text-muted" />
                  <span>{language === "te" ? "అదనపు వివరాలు & తేమ శాతం (Optional Settings)" : "Advanced Settings & Moisture Assumption"}</span>
                </span>
                <span className="text-[10px] font-mono text-muted">15% default</span>
              </summary>
              <div className="pt-3 space-y-3 border-t border-borderline/60 mt-3 text-muted">
                <div className="flex items-center justify-between">
                  <span>Residue Moisture Content:</span>
                  <span className="font-mono font-bold text-ink">{moisturePct}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="35"
                  step="1"
                  value={moisturePct}
                  onChange={(e) => setMoisturePct(Number(e.target.value))}
                  className="w-full accent-ink"
                />
                <p className="text-[11px]">
                  Standard regional harvest moisture assumption is 15%. Adjusting this modifies dry-matter fraction.
                </p>
              </div>
            </details>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 5: CALCULATION RESULTS & ACTIONABLE UNCERTAINTY RANGE */}
        {/* ========================================================================= */}
        {currentStep === 5 && calculatedData && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="p-4 rounded-2xl bg-[#edf6eb] border border-[#c4e3be] text-[#24591a] flex items-center gap-2 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {language === "te"
                  ? "4 ప్రశ్నల ఆధారంగా మీ పంట వ్యర్థాల పరిమాణం ఖచ్చితంగా లెక్కించబడింది!"
                  : "Biomass estimate successfully calculated based on your 4 answers!"}
              </span>
            </div>

            {/* Dark Metric Card with Clear Uncertainty Range */}
            <div className="metric-card-dark p-7 sm:p-9 rounded-3xl space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-widest text-white/70">
                  {language === "te" ? "నికర పొడి వ్యర్థాల బరువు" : "Calculated Dry Biomass"}
                </span>
                <span className="text-[10px] font-mono border border-white/20 px-2.5 py-0.5 rounded-full text-white/90">
                  {cropKey.toUpperCase()} • {fieldAreaAcres} ACRES
                </span>
              </div>

              <div className="flex items-baseline gap-3">
                <span className="text-5xl sm:text-6xl font-bold font-mono text-white tracking-tight">
                  {calculatedData.biomassTons.estimated}
                </span>
                <span className="text-base text-mint font-medium">
                  {language === "te" ? "టన్నులు (Metric Tons)" : "Metric Tons"}
                </span>
              </div>

              {/* Uncertainty Range */}
              <div className="pt-4 border-t border-white/10 grid grid-cols-2 gap-6 text-xs">
                <div>
                  <span className="text-[10px] font-mono text-white/60 block uppercase tracking-wider">
                    {language === "te" ? "కనిష్ట పరిమాణం (Min):" : "Conservative Minimum:"}
                  </span>
                  <span className="text-xl font-bold text-lavender font-mono">
                    {calculatedData.biomassTons.min} Tons
                  </span>
                  <span className="text-[10px] text-white/40 block mt-0.5">Lower harvest bound</span>
                </div>

                <div>
                  <span className="text-[10px] font-mono text-white/60 block uppercase tracking-wider">
                    {language === "te" ? "గరిష్ట పరిమాణం (Max):" : "Optimistic Maximum:"}
                  </span>
                  <span className="text-xl font-bold text-mint font-mono">
                    {calculatedData.biomassTons.max} Tons
                  </span>
                  <span className="text-[10px] text-white/40 block mt-0.5">Upper harvest bound</span>
                </div>
              </div>
            </div>

            {/* Next Action CTA */}
            <div className="space-y-3">
              <button
                onClick={handleProceedToValue}
                className="btn-editorial-primary w-full h-13 text-sm flex items-center justify-center gap-2"
              >
                <span>
                  {language === "te"
                    ? `దశ 3: విలువ & కేటాయింపులకు వెళ్ళండి (${calculatedData.biomassTons.estimated} టన్నులు)`
                    : `Proceed to Step 3: Value & Allocation (${calculatedData.biomassTons.estimated} Tons)`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  onClick={() => setCurrentStep(1)}
                  className="text-muted hover:text-ink font-medium inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{language === "te" ? "సమాధానాలను మార్చండి" : "Edit Your Answers"}</span>
                </button>

                <button
                  onClick={handleReset}
                  className="text-muted hover:text-vermilion font-medium inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{language === "te" ? "కొత్త గణన ప్రారంభించండి" : "Start New Calculation"}</span>
                </button>
              </div>
            </div>

            {/* Expandable Technical Calculation Details */}
            <details className="border border-borderline rounded-2xl bg-paper p-5 cursor-pointer text-xs">
              <summary className="font-semibold text-ink flex items-center justify-between select-none">
                <span className="flex items-center gap-2">
                  <Calculator className="w-3.5 h-3.5 text-muted" />
                  <span>{language === "te" ? "శాస్త్రీయ సూత్రం & లెక్కించిన విధానం (Details)" : "Calculation Details & Reference Ratio"}</span>
                </span>
                <span className="text-muted font-mono">▼</span>
              </summary>
              <div className="pt-3 space-y-2 border-t border-borderline mt-3 text-muted font-mono text-[11px]">
                <div>• Formula: Residue (Tons) = Area ({fieldAreaAcres} Ac) × Grain Yield ({grainYieldQuintals} qtl × 0.1) × RPR ({spec.standardRPR}) × Workable Fraction</div>
                <div>• Total Grain Output: {calculatedData.totalGrainHarvestedTons} tons</div>
                <div>• Conversion Standards: ICAR & PJTSAU Crop Residue Factors</div>
              </div>
            </details>
          </div>
        )}

        {/* Wizard Controls: Back, Next, Reset */}
        {currentStep <= 4 && (
          <div className="pt-4 border-t border-borderline flex items-center justify-between gap-4">
            <div>
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="btn-editorial-secondary text-xs h-10 px-4 inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{language === "te" ? "వెనుకకు (Back)" : "Back"}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-xs text-muted hover:text-ink font-medium inline-flex items-center gap-1 px-2"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{language === "te" ? "మొదటినుండి" : "Reset"}</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="hidden sm:inline-flex text-xs text-muted hover:text-ink font-medium px-2"
              >
                {language === "te" ? "రీసెట్" : "Reset"}
              </button>

              <button
                type="button"
                onClick={handleNext}
                disabled={isCalculating}
                className="btn-editorial-primary text-xs h-10 px-6 inline-flex items-center gap-2"
              >
                <span>
                  {currentStep === 4
                    ? (language === "te" ? (isCalculating ? "లెక్కిస్తోంది..." : "పరిమాణాన్ని లెక్కించండి") : (isCalculating ? "Calculating..." : "Calculate Estimate"))
                    : (language === "te" ? "తరువాత (Next)" : "Next")}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function QuantityEstimatePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-muted font-mono text-xs">Loading Quantity Estimator...</div>}>
      <QuantityEstimateContent />
    </Suspense>
  );
}
