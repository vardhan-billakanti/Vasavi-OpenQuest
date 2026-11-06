"use client";

import React, { useRef, useState, useMemo, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useApp } from "@/components/AppContext";
import {
  Camera,
  Scale,
  BrainCircuit,
  Sliders,
  ShoppingBag,
  Truck,
  LineChart,
  Leaf,
  MessageSquareQuote,
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  ShieldAlert,
  CloudRain,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

export default function HomePage() {
  const { language, activeRole, setActiveRole } = useApp();
  const collageRef = useRef<HTMLDivElement | null>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const latestCoordsRef = useRef<{ clientX: number; clientY: number } | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!collageRef.current) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    latestCoordsRef.current = { clientX: e.clientX, clientY: e.clientY };
    if (animFrameIdRef.current === null) {
      animFrameIdRef.current = requestAnimationFrame(() => {
        if (collageRef.current && latestCoordsRef.current) {
          const rect = collageRef.current.getBoundingClientRect();
          const x = (latestCoordsRef.current.clientX - rect.left) / rect.width - 0.5;
          const y = (latestCoordsRef.current.clientY - rect.top) / rect.height - 0.5;
          collageRef.current.style.setProperty("--ry", `${x * 4.5}deg`);
          collageRef.current.style.setProperty("--rx", `${y * -4.5}deg`);
        }
        animFrameIdRef.current = null;
      });
    }
  };

  const resetPointer = () => {
    if (animFrameIdRef.current !== null) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }
    if (!collageRef.current) return;
    collageRef.current.style.setProperty("--ry", "0deg");
    collageRef.current.style.setProperty("--rx", "0deg");
  };

  useEffect(() => {
    return () => {
      if (animFrameIdRef.current !== null) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, []);

  const journeySteps = useMemo(() => [
    {
      num: "01",
      title: language === "te" ? "గుర్తించు" : "Identify Residue",
      sub: language === "te" ? "ఫోటో విశ్లేషణ" : "AI Vision & Manual Correction",
      desc: language === "te" ? "పొలం ఫోటో తీసి పంట రకం, కొయ్యల ఎత్తు మరియు గడ్డి రూపాన్ని గుర్తించండి." : "Upload field photography to classify crop stubble categories and physical form with confidence scoring.",
      href: "/residue/identify",
      icon: Camera,
      tag: "Vision Service",
    },
    {
      num: "02",
      title: language === "te" ? "గణించు" : "Quantity Estimator",
      sub: language === "te" ? "ఆర్.పి.ఆర్ సూత్రం" : "RPR Formula & Uncertainty",
      desc: language === "te" ? "విస్తీర్ణం, ధాన్యం దిగుబడి ఆధారంగా టన్నుల్లో పొడి జీవద్రవ్యాన్ని లెక్కించండి." : "Biomass calculation based on farmer-entered acres, grain yield, and ICAR stubble retention ratios.",
      href: "/residue/estimate",
      icon: Scale,
      tag: "ICAR RPR Formula",
    },
    {
      num: "03",
      title: language === "te" ? "సరిపోల్చు" : "Soil Recommendations",
      sub: language === "te" ? "శాస్త్రీయ సలహాలు" : "Soil-Aware Decision Engine",
      desc: language === "te" ? "మల్చింగ్, దుక్కి, కంపోస్టింగ్, బయోచార్ మరియు విక్రయ మార్గాల పోలిక." : "Evaluates in-situ mulch, rotavator incorporation, microbial composting, biochar, and surplus sale with C:N warnings.",
      href: "/residue/recommendations",
      icon: BrainCircuit,
      tag: "ICAR-CRIDA Rules",
    },
    {
      num: "04",
      title: language === "te" ? "విలువ & విభజన" : "Value & Split Planner",
      sub: language === "te" ? "నికర ఆదాయం" : "Multi-Option Allocation",
      desc: language === "te" ? "కొంత నేలకు ఉంచి, మిగిలినది మార్కెట్లో విక్రయించేలా నికర లాభాన్ని ప్లాన్ చేయండి." : "Plan proportional split allocations (e.g. 40% mulch + 60% sale) with itemized CHC baling costs and nutrient credits.",
      href: "/residue/value",
      icon: Sliders,
      tag: "State Benchmarks",
    },
    {
      num: "05",
      title: language === "te" ? "మార్కెట్ & రవాణా" : "Market & Logistics",
      sub: language === "te" ? "కొనుగోలుదారులు" : "Privacy-Gated Trading",
      desc: language === "te" ? "ధృవీకరించిన బయో-ఎనర్జీ కొనుగోలుదారులతో కనెక్ట్ అవ్వండి; వే బ్రిడ్జ్ స్లిప్పులతో సమన్వయం చేయండి." : "Connect with verified industrial off-takers; precise farm survey coordinates unlock only upon contract confirmation.",
      href: "/marketplace",
      icon: ShoppingBag,
      tag: "Privacy Protected",
    },
    {
      num: "06",
      title: language === "te" ? "నేల ఆరోగ్యం" : "Soil Health History",
      sub: language === "te" ? "ల్యాబ్ రికార్డులు" : "Comparable Trend Tracking",
      desc: language === "te" ? "సేంద్రియ కర్బనం (OC%), ఎన్.పి.కె ల్యాబ్ కార్డులను నిల్వ చేసి కాలక్రమేణా ట్రాక్ చేయండి." : "Store certified soil test cards and visualize multi-season organic carbon trends across comparable field plots.",
      href: "/soil",
      icon: LineChart,
      tag: "Certified Labs",
    },
    {
      num: "07",
      title: language === "te" ? "పర్యావరణ ప్రభావం" : "Impact & Assistant",
      sub: language === "te" ? "పొగ నివారణ" : "IPCC Ledger & Rythu AI",
      desc: language === "te" ? "ఆదా అయిన కార్బన్ ఉద్గారాలను లెక్కించండి; తెలుగు AI సలహాదారు 'రైతు మిత్ర' సహాయం పొందండి." : "Audit avoided PM2.5 and CO2e emissions with cited CPCB factors, and consult Rythu Mithra in Telugu or English.",
      href: "/impact",
      icon: Leaf,
      tag: "IPCC Tier 1",
    },
  ], [language]);

  return (
    <div className="space-y-20">
      {/* Hero Section matching Kexsio / Echoform layout */}
      <section className="relative pt-2 sm:pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(420px,0.92fr)_minmax(520px,1.08fr)] items-center gap-10 xl:gap-16">
          {/* Left Editorial Copy */}
          <div className="relative z-10 max-w-[590px] space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 border border-borderline bg-white text-xs font-mono tracking-tight text-ink">
              <span className="w-2 h-2 rounded-full bg-vermilion" />
              <span>
                {language === "te"
                  ? "పంట వ్యర్థాల నిర్వహణ & నేల ఆరోగ్య వ్యవస్థ"
                  : "Agronomic Residue Intelligence Platform"}
              </span>
            </div>

            <h1 className="text-[44px] sm:text-[56px] xl:text-[66px] font-medium leading-[1.12] tracking-tighter text-ink">
              {language === "te" ? (
                <>
                  వ్యర్థాలను కాల్చకండి. <br />
                  <span className="italic font-normal">నేలకు బలం,</span> <br />
                  రైతుకు ఆదాయం.
                </>
              ) : (
                <>
                  Turn crop residue <br />
                  into <span className="italic font-normal">living soil</span> <br />
                  and liquid value.
                </>
              )}
            </h1>

            <p className="text-[#41413f] text-base sm:text-[17px] leading-[1.58] tracking-[-0.015em] max-w-[510px]">
              {language === "te"
                ? "మీ పొలంలోని గడ్డి లేదా కొయ్యలను ఫోటో ద్వారా గుర్తించండి. శాస్త్రీయ సూత్రాలతో పరిమాణాన్ని లెక్కించి, మల్చింగ్, కంపోస్టింగ్ లేదా బయోమాస్ కొనుగోలుదారులకు విక్రయించే ప్రణాళికను రూపొందించండి."
                : "Identify field stubble with verified vision models, calculate dry biomass with transparent RPR formulas, receive soil-aware guidance, and connect directly with verified industrial buyers."}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-3">
              <Link href="/disease" className="btn-editorial-primary inline-flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-mint" />
                <span>
                  {language === "te" ? "పంట వ్యాధుల గుర్తింపు" : "Diagnose Crop Disease"}
                </span>
                <ArrowRight className="w-4 h-4 ml-0.5" />
              </Link>

              <Link href="/residue/identify" className="btn-editorial-secondary inline-flex items-center gap-1.5">
                <span>
                  {language === "te" ? "వ్యర్థాల నిర్వహణ" : "Residue Intelligence"}
                </span>
              </Link>

              <Link
                href="/assistant"
                className="btn-editorial-secondary inline-flex items-center gap-1.5"
              >
                <MessageSquareQuote className="w-4 h-4 text-cobalt" />
                <span>
                  {language === "te" ? "రైతు మిత్ర" : "Rythu Mithra"}
                </span>
              </Link>
            </div>
          </div>

          {/* Right Perspective Collage with 3D Tilt */}
          <div
            ref={collageRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={resetPointer}
            className="relative w-full max-w-[620px] h-[460px] mx-auto lg:ml-auto select-none transition-transform duration-200 ease-out"
            style={{
              perspective: "1200px",
              transformStyle: "preserve-3d",
              transform: "rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))",
            }}
          >
            {/* Photo One: Mint Tinted Farm Stubble */}
            <div className="absolute left-4 top-8 z-10 w-[270px] h-[230px] overflow-hidden bg-mint border border-borderline shadow-editorial transition-transform duration-700 hover:scale-[1.03]">
              <Image
                src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80"
                alt="Paddy field stubble"
                fill
                className="object-cover mix-blend-multiply filter contrast-[0.96] brightness-[1.08] saturate-[0.8]"
                unoptimized
              />
              <div className="absolute bottom-2 left-2 z-20 bg-white/90 backdrop-blur px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-ink border border-borderline">
                Paddy Straw • Kharif
              </div>
            </div>

            {/* Photo Two: Lavender Tinted Agronomic Inspection */}
            <div className="absolute right-2 bottom-3 z-20 w-[285px] h-[310px] overflow-hidden bg-lavender border border-borderline shadow-editorial transition-transform duration-700 hover:scale-[1.03]">
              <Image
                src="https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=800&q=80"
                alt="Cotton stalks post harvest"
                fill
                className="object-cover mix-blend-multiply filter contrast-[0.98] brightness-[1.10] saturate-[0.82]"
                unoptimized
              />
              <div className="absolute bottom-2 left-2 z-20 bg-white/90 backdrop-blur px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-ink border border-borderline">
                Cotton Stalks • Shredded
              </div>
            </div>

            {/* Floating Dark Metric Card */}
            <article className="metric-card-dark absolute top-2 right-12 z-30 w-[220px] p-5 shadow-float animate-[ef-float_5s_ease-in-out_infinite]">
              <div className="text-[11px] text-white/70 uppercase tracking-wider font-mono">
                Avoided Smoke & CO₂e
              </div>
              <div className="flex items-baseline gap-1.5 mt-1.5">
                <span className="text-2xl font-bold tracking-tight font-mono text-white">
                  1,280 Tons
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-3 text-[9px] text-white/60 font-mono">
                <span className="w-2.5 h-2.5 rounded-full border border-white/80 inline-flex items-center justify-center text-[7px]">
                  ✓
                </span>
                <span>CPCB / IPCC Tier-1 Verified</span>
              </div>
            </article>

            {/* Circular Stamp Badge */}
            <div className="badge-stamp absolute -left-3 bottom-8 z-30 w-[110px] h-[110px] shadow-float animate-[ef-badge-float_4.5s_ease-in-out_infinite]">
              <div className="text-center font-medium">
                <span className="block text-xs font-bold font-mono">100%</span>
                <span className="block text-[10px] leading-tight">Zero-Burn<br />Verified</span>
              </div>
            </div>

            {/* Floating Live Biomass Balance Card */}
            <div className="absolute left-20 bottom-0 z-30 bg-[#fbfbf8] border border-ink p-3 shadow-editorial flex items-center gap-3 text-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" />
              <div>
                <span className="block font-semibold text-ink">Active Market Price</span>
                <span className="block font-mono text-muted text-[11px]">₹1,950 / Ton (Ex-Farmgate)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Aggregate Scientific Metric Bar */}
      <section className="border border-borderline bg-white p-6 sm:p-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 divide-y sm:divide-y-0 sm:divide-x divide-borderline">
          <div className="pt-4 sm:pt-0 sm:pr-6">
            <span className="text-[11px] font-mono uppercase tracking-widest text-muted block mb-1">
              Avoided Greenhouse Gas
            </span>
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-ink font-mono block">
              1,280 tCO₂e
            </span>
            <span className="text-xs text-muted mt-1 block">Based on IPCC emission factors</span>
          </div>

          <div className="pt-4 sm:pt-0 sm:px-6">
            <span className="text-[11px] font-mono uppercase tracking-widest text-muted block mb-1">
              Toxic Smoke Prevented
            </span>
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-ink font-mono block">
              5,840 kg
            </span>
            <span className="text-xs text-muted mt-1 block">Avoided PM2.5 particulate matter</span>
          </div>

          <div className="pt-4 sm:pt-0 sm:px-6">
            <span className="text-[11px] font-mono uppercase tracking-widest text-muted block mb-1">
              Soil Organic Carbon
            </span>
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-ink font-mono block">
              340 Tons
            </span>
            <span className="text-xs text-muted mt-1 block">Recalcitrant active carbon returned</span>
          </div>

          <div className="pt-4 sm:pt-0 sm:pl-6">
            <span className="text-[11px] font-mono uppercase tracking-widest text-muted block mb-1">
              Farmer Value Facilitated
            </span>
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-ink font-mono block">
              ₹16.4 L
            </span>
            <span className="text-xs text-muted mt-1 block">Gross contract revenue & savings</span>
          </div>
        </div>
      </section>

      {/* Featured Primary Capability: Crop Disease & Protection Spotlight */}
      <section className="bg-white border border-borderline rounded-3xl p-6 sm:p-8 shadow-[0_4px_24px_rgba(27,27,27,0.04)] relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold px-3 py-1 rounded-full bg-mint/50 text-ink border border-borderline">
              <ShieldAlert className="w-3.5 h-3.5 text-cobalt" />
              <span>{language === "te" ? "కొత్త ప్రధాన సదుపాయం • సస్యరక్షణ" : "Primary Agricultural Capability • Crop Protection"}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
              {language === "te"
                ? "పంట వ్యాధుల గుర్తింపు & వాతావరణ ఆధారిత పిచికారీ"
                : "Crop Disease Identification & Weather-Aware Spraying"}
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              {language === "te"
                ? "ఆకులపై కనిపించే మచ్చలు, తెగుళ్ల ఫోటో ఆధారంగా వ్యాధిని విశ్లేషించండి. PJTSAU శాస్త్రీయ నివారణ పద్ధతులు, గాలి వేగం & వర్షం ఆధారిత 7 రోజుల పిచికారీ క్యాలెండర్, మరియు సమీప APMC మార్కెట్ యార్డుల సమాచారాన్ని పొందండి."
                : "Upload affected leaf photographs for preliminary phytopathological screening. Access certified PJTSAU IPM treatment protocols, 7-day weather spraying windows, and local APMC produce mandis."}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/disease" className="btn-editorial-primary text-xs py-2.5 px-5 flex items-center gap-2">
                <span>{language === "te" ? "వ్యాధి నిర్ధారణ ప్రారంభించండి" : "Launch Disease Diagnosis"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link href="/assistant" className="btn-editorial-secondary text-xs py-2.5 px-4 flex items-center gap-1.5">
                <MessageSquareQuote className="w-3.5 h-3.5 text-cobalt" />
                <span>{language === "te" ? "రైతు మిత్రతో మాట్లాడండి" : "Ask Rythu Mithra"}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-paper border border-borderline space-y-1">
              <span className="text-[10px] font-mono text-muted uppercase">Diagnosis</span>
              <span className="font-semibold text-ink block">Visual Screening</span>
              <span className="text-[11px] text-muted block">Blast, sheath blight, curl, FAW</span>
            </div>
            <div className="p-4 rounded-2xl bg-paper border border-borderline space-y-1">
              <span className="text-[10px] font-mono text-muted uppercase">Safety Guard</span>
              <span className="font-semibold text-ink block">Uncertainty Escalation</span>
              <span className="text-[11px] text-muted block">Direct MAO & KVK referral</span>
            </div>
            <div className="p-4 rounded-2xl bg-paper border border-borderline space-y-1">
              <span className="text-[10px] font-mono text-muted uppercase">Meteorology</span>
              <span className="font-semibold text-ink block">7-Day Spray Windows</span>
              <span className="text-[11px] text-muted block">Wind drift & rain wash-off rules</span>
            </div>
            <div className="p-4 rounded-2xl bg-paper border border-borderline space-y-1">
              <span className="text-[10px] font-mono text-muted uppercase">Markets</span>
              <span className="font-semibold text-ink block">Nearby APMC Mandis</span>
              <span className="text-[11px] text-muted block">Modal price benchmarks</span>
            </div>
          </div>
        </div>
      </section>

      {/* Core Journey 7-Phase Section */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-borderline">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-widest text-muted mb-1">
              Standardized Operating Flow
            </div>
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-ink">
              {language === "te" ? "రైతు సమగ్ర ప్రయాణం (Core Journey)" : "The End-to-End Farmer Journey"}
            </h2>
          </div>
          <span className="text-xs font-mono text-muted border border-borderline px-3 py-1 bg-white">
            Identify → Understand → Compare → Plan → Coordinate → Record → Track
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {journeySteps.map((step) => {
            const Icon = step.icon;
            return (
              <Link
                key={step.num}
                href={step.href}
                className="card-editorial p-6 flex flex-col justify-between group no-underline text-ink transition-all"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="w-7 h-7 border border-borderline flex items-center justify-center font-bold text-ink group-hover:bg-ink group-hover:text-white transition-colors">
                      {step.num}
                    </span>
                    <span className="text-[10px] text-muted uppercase tracking-wider">
                      {step.tag}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-semibold tracking-tight text-ink group-hover:text-vermilion transition-colors">
                      {step.title}
                    </h3>
                    <span className="text-xs text-muted block mt-0.5">{step.sub}</span>
                  </div>

                  <p className="text-xs text-[#52524f] leading-relaxed">
                    {step.desc}
                  </p>
                </div>

                <div className="pt-4 mt-6 border-t border-borderline flex items-center justify-between text-xs font-medium text-ink">
                  <span>{language === "te" ? "ప్రారంభించండి" : "Open Step"}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Role Perspectives Switcher */}
      <section className="card-editorial p-6 sm:p-10 border-borderline space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-borderline">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-widest text-muted mb-1">
              Portal Perspectives
            </div>
            <h3 className="text-xl font-medium tracking-tight text-ink">
              {language === "te" ? "పాత్ర ఆధారిత పోర్టల్" : "Portal View: Farmer & Industrial Buyer"}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveRole("farmer")}
              className={`h-9 px-4 text-xs font-medium border transition-colors ${
                activeRole === "farmer"
                  ? "bg-ink text-white border-ink font-semibold"
                  : "border-borderline bg-white text-ink hover:border-ink"
              }`}
            >
              🌱 Farmer View (రైతు)
            </button>
            <button
              onClick={() => setActiveRole("buyer")}
              className={`h-9 px-4 text-xs font-medium border transition-colors ${
                activeRole === "buyer"
                  ? "bg-ink text-white border-ink font-semibold"
                  : "border-borderline bg-white text-ink hover:border-ink"
              }`}
            >
              🏭 Buyer View (కొనుగోలుదారు)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-8 space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-muted">
              <span>ACTIVE CONTEXT:</span>
              <span className="font-semibold text-ink">
                {activeRole === "farmer"
                  ? "K. Malla Reddy Farm • 4.5 Acres • Siddipet District"
                  : "Kakatiya Green Bio-Energy Ltd • 15 MW Generation Facility"}
              </span>
            </div>
            <p className="text-sm text-[#41413f] leading-relaxed">
              {activeRole === "farmer"
                ? "Your paddy field has ~6.2 tons of workable stubble. Use the Value & Split Planner to test mulching 40% for moisture retention while selling 60% as round bales to the Warangal bio-energy facility."
                : "Your facility has 1 open procurement RFQ offering ₹1,950/ton ex-farm for baled paddy or cotton biomass (<18% moisture). View incoming farmer offers and assign collection trucks."}
            </p>
          </div>

          <div className="md:col-span-4 flex justify-start md:justify-end">
            {activeRole === "farmer" ? (
              <Link href="/residue/value" className="btn-editorial-primary">
                <span>Plan Residue Split</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            ) : (
              <Link href="/marketplace/orders" className="btn-editorial-primary">
                <span>Manage Logistics</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
