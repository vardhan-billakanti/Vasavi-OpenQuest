"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useApp } from "@/components/AppContext";
import {
  MessageSquareQuote,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";

interface HeroPhoto {
  src: string;
  alt: string;
  caption: {
    en: string;
    te: string;
  };
}

// Frame 1: Stubble & Straw Residue Sets (Left Frame)
const FRAME_1_PHOTOS: HeroPhoto[] = [
  {
    src: "/hero/frame1-paddy-stubble.jpg",
    alt: "Paddy field stubble after harvest",
    caption: {
      en: "Paddy Straw • Kharif Stubble",
      te: "వరి గడ్డి • ఖరీఫ్ కొయ్యలు",
    },
  },
  {
    src: "/hero/frame1-straw-bales.jpg",
    alt: "Compacted straw round bales in agricultural field",
    caption: {
      en: "Round Bales • Surplus Biomass",
      te: "గుండ్రని బేల్స్ • నికర బయోమాస్",
    },
  },
  {
    src: "/hero/frame1-maize-stover.jpg",
    alt: "Maize field stover residue after grain harvest",
    caption: {
      en: "Maize Stover • Post-Harvest",
      te: "మొక్కజొన్న చొప్ప • పంట వ్యర్థాలు",
    },
  },
];

// Frame 2: Standing Crops & Cultivation Sets (Right Frame)
const FRAME_2_PHOTOS: HeroPhoto[] = [
  {
    src: "/hero/frame2-cotton-field.jpg",
    alt: "Cotton field with white bolls and dry woody stalks",
    caption: {
      en: "Cotton Stalks • Telangana",
      te: "పత్తి కట్టె • తెలంగాణ పొలాలు",
    },
  },
  {
    src: "/hero/frame2-paddy-transplant.jpg",
    alt: "Farmers cultivating green paddy in wetland field",
    caption: {
      en: "Paddy Cultivation • Kharif Season",
      te: "వరి సాగు • ఖరీఫ్ సీజన్",
    },
  },
  {
    src: "/hero/frame2-crop-residue-soil.jpg",
    alt: "Agricultural field rows with healthy organic enriched soil",
    caption: {
      en: "Enriched Soil • In-Situ Mulch",
      te: "సారవంతమైన నేల • మల్చింగ్ ప్రయోజనం",
    },
  },
];

export default function HomePage() {
  const { language, activeRole, setActiveRole } = useApp();
  const collageRef = useRef<HTMLDivElement | null>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const latestCoordsRef = useRef<{ clientX: number; clientY: number } | null>(null);

  // Separate cycling index states for Frame 1 and Frame 2
  const [frame1Index, setFrame1Index] = useState(0);
  const [frame2Index, setFrame2Index] = useState(0);

  // Alternating cycling: updates Frame 1, waits 3.5s (>= 2.5s), updates Frame 2, waits 3.5s...
  // Never updates both frames simultaneously. Pauses if user prefers reduced motion.
  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      return; // Respect accessibility reduced motion
    }

    let nextTurn: "frame1" | "frame2" = "frame1";

    const timer = setInterval(() => {
      if (nextTurn === "frame1") {
        setFrame1Index((prev) => (prev + 1) % FRAME_1_PHOTOS.length);
        nextTurn = "frame2";
      } else {
        setFrame2Index((prev) => (prev + 1) % FRAME_2_PHOTOS.length);
        nextTurn = "frame1";
      }
    }, 2000);

    return () => clearInterval(timer);
  }, []);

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

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* Hero Section */}
      <section className="relative pt-2 sm:pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(320px,0.92fr)_minmax(420px,1.08fr)] items-center gap-10 xl:gap-16">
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

            <h1 className="text-4xl sm:text-[54px] xl:text-[66px] font-medium leading-[1.12] tracking-tighter text-ink">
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

            <p className="text-[#41413f] text-sm sm:text-base xl:text-[17px] leading-[1.58] tracking-[-0.015em] max-w-[510px]">
              {language === "te"
                ? "మీ పొలంలోని గడ్డి లేదా కొయ్యలను ఫోటో ద్వారా గుర్తించండి. శాస్త్రీయ సూత్రాలతో పరిమాణాన్ని లెక్కించి, మల్చింగ్ లేదా బయోమాస్ కొనుగోలుదారులకు విక్రయించే ప్రణాళికను రూపొందించండి."
                : "Identify field stubble with verified vision models, calculate dry biomass with transparent formulas, receive soil-aware guidance, and connect directly with verified buyers."}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-3">
              <Link href="/disease" className="btn-editorial-primary inline-flex items-center gap-2 w-full sm:w-auto">
                <ShieldAlert className="w-4 h-4 text-mint" />
                <span>
                  {language === "te" ? "పంట వ్యాధుల గుర్తింపు" : "Diagnose Crop Disease"}
                </span>
                <ArrowRight className="w-4 h-4 ml-0.5" />
              </Link>

              <Link href="/residue/identify" className="btn-editorial-secondary inline-flex items-center justify-center gap-1.5 w-full sm:w-auto">
                <span>
                  {language === "te" ? "వ్యర్థాల నిర్వహణ" : "Residue Intelligence"}
                </span>
              </Link>

              <Link
                href="/assistant"
                className="btn-editorial-secondary inline-flex items-center justify-center gap-1.5 w-full sm:w-auto"
              >
                <MessageSquareQuote className="w-4 h-4 text-cobalt" />
                <span>
                  {language === "te" ? "రైతు మిత్ర" : "Rythu Mithra"}
                </span>
              </Link>
            </div>
          </div>

          {/* Right Perspective Collage with Smooth Alternating Crossfade Frames */}
          <div
            ref={collageRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={resetPointer}
            className="relative w-full max-w-[620px] h-[360px] xs:h-[400px] sm:h-[460px] mx-auto lg:ml-auto select-none transition-transform duration-200 ease-out"
            style={{
              perspective: "1200px",
              transformStyle: "preserve-3d",
              transform: "rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))",
            }}
          >
            {/* Photo One: Mint Tinted Frame (Left / Top) with Fixed Size & Smooth Crossfade */}
            <div className="absolute left-1 xs:left-2 sm:left-4 top-3 sm:top-8 z-10 w-[185px] xs:w-[220px] sm:w-[270px] h-[160px] xs:h-[185px] sm:h-[230px] overflow-hidden bg-mint border border-borderline shadow-editorial transition-transform duration-700 hover:scale-[1.02]">
              {FRAME_1_PHOTOS.map((photo, idx) => (
                <div
                  key={photo.src}
                  className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                    idx === frame1Index ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                  }`}
                  aria-hidden={idx !== frame1Index}
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(max-width: 640px) 220px, 270px"
                    className="object-cover mix-blend-multiply filter contrast-[0.96] brightness-[1.08] saturate-[0.8]"
                    priority={idx === 0}
                  />
                  <div className="absolute bottom-2 left-2 z-20 bg-white/95 backdrop-blur-xs px-2 py-0.5 text-[9.5px] sm:text-[10px] font-mono uppercase tracking-wider text-ink border border-borderline shadow-xs">
                    {language === "te" ? photo.caption.te : photo.caption.en}
                  </div>
                </div>
              ))}
            </div>

            {/* Photo Two: Lavender Tinted Frame (Right / Bottom) with Fixed Size & Smooth Crossfade */}
            <div className="absolute right-1 xs:right-2 sm:right-2 bottom-3 sm:bottom-3 z-20 w-[195px] xs:w-[230px] sm:w-[285px] h-[215px] xs:h-[250px] sm:h-[310px] overflow-hidden bg-lavender border border-borderline shadow-editorial transition-transform duration-700 hover:scale-[1.02]">
              {FRAME_2_PHOTOS.map((photo, idx) => (
                <div
                  key={photo.src}
                  className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                    idx === frame2Index ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                  }`}
                  aria-hidden={idx !== frame2Index}
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(max-width: 640px) 230px, 285px"
                    className="object-cover mix-blend-multiply filter contrast-[0.98] brightness-[1.10] saturate-[0.82]"
                    priority={idx === 0}
                  />
                  <div className="absolute bottom-2 left-2 z-20 bg-white/95 backdrop-blur-xs px-2 py-0.5 text-[9.5px] sm:text-[10px] font-mono uppercase tracking-wider text-ink border border-borderline shadow-xs">
                    {language === "te" ? photo.caption.te : photo.caption.en}
                  </div>
                </div>
              ))}
            </div>

            {/* Floating Dark Metric Card */}
            <article className="metric-card-dark absolute top-1 sm:top-2 right-1 sm:right-12 z-30 w-[155px] xs:w-[175px] sm:w-[220px] p-2.5 xs:p-3 sm:p-5 shadow-float animate-[ef-float_5s_ease-in-out_infinite]">
              <div className="text-[9px] sm:text-[11px] text-white/70 uppercase tracking-wider font-mono">
                Avoided Smoke & CO₂e
              </div>
              <div className="flex items-baseline gap-1.5 mt-1 sm:mt-1.5">
                <span className="text-base xs:text-lg sm:text-2xl font-bold tracking-tight font-mono text-white">
                  1,280 Tons
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-2 sm:mt-3 text-[8px] sm:text-[9px] text-white/60 font-mono">
                <span className="w-2.5 h-2.5 rounded-full border border-white/80 inline-flex items-center justify-center text-[7px]">
                  ✓
                </span>
                <span>Telangana State Only</span>
              </div>
            </article>

            {/* Circular Stamp Badge */}
            <div className="badge-stamp absolute left-0 sm:-left-3 bottom-6 sm:bottom-8 z-30 w-[80px] h-[80px] sm:w-[110px] sm:h-[110px] shadow-float animate-[ef-badge-float_4.5s_ease-in-out_infinite]">
              <div className="text-center font-medium">
                <span className="block text-[11px] sm:text-xs font-bold font-mono">100%</span>
                <span className="block text-[8.5px] sm:text-[10px] leading-tight">Zero-Burn<br />Verified</span>
              </div>
            </div>

            {/* Floating Live Biomass Balance Card */}
            <div className="absolute left-6 xs:left-8 sm:left-20 bottom-0 z-30 bg-[#fbfbf8] border border-ink p-2 sm:p-3 shadow-editorial flex items-center gap-2 sm:gap-3 text-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" />
              <div>
                <span className="block font-semibold text-ink text-[10px] sm:text-xs">Active Market Price</span>
                <span className="block font-mono text-muted text-[9px] sm:text-[11px]">₹1,950 / Ton (Ex-Farmgate)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Aggregate Scientific Metric Bar */}
      <section className="border border-borderline bg-white p-5 sm:p-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8">
          <div className="space-y-1">
            <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-widest text-muted block">
              Avoided Greenhouse Gas
            </span>
            <span className="text-xl sm:text-3xl font-bold tracking-tight text-ink font-mono block">
              1,280 tCO₂e
            </span>
            <span className="text-[11px] sm:text-xs text-muted block">Telangana annual total</span>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-widest text-muted block">
              Toxic Smoke Prevented
            </span>
            <span className="text-xl sm:text-3xl font-bold tracking-tight text-ink font-mono block">
              5,840 kg
            </span>
            <span className="text-[11px] sm:text-xs text-muted block">PM2.5 smoke reduction</span>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-widest text-muted block">
              Soil Organic Carbon Retained
            </span>
            <span className="text-xl sm:text-3xl font-bold tracking-tight text-ink font-mono block">
              +420 Tons
            </span>
            <span className="text-[11px] sm:text-xs text-muted block">Recycled through mulch</span>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-widest text-muted block">
              Farmer Direct Revenue
            </span>
            <span className="text-xl sm:text-3xl font-bold tracking-tight text-ink font-mono block">
              ₹24.9 Lakh
            </span>
            <span className="text-[11px] sm:text-xs text-muted block">Direct buyer procurement</span>
          </div>
        </div>
      </section>

      {/* Feature Showcase Grid */}
      <section className="border border-borderline bg-white p-6 sm:p-10 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold px-3 py-1 rounded-full bg-mint/50 text-ink border border-borderline">
              <ShieldAlert className="w-3.5 h-3.5 text-cobalt" />
              <span>{language === "te" ? "సస్యరక్షణ & తెగుళ్ల నివారణ" : "Crop Disease & Protection"}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
              {language === "te"
                ? "పంట వ్యాధుల గుర్తింపు & వాతావరణ ఆధారిత పిచికారీ"
                : "Crop Disease Identification & Weather-Aware Spraying"}
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              {language === "te"
                ? "ఆకులపై కనిపించే మచ్చలు, తెగుళ్ల ఫోటో ఆధారంగా వ్యాధిని విశ్లేషించండి. అనువైన నివారణ పద్ధతులు, గాలి & వర్షం ఆధారిత 7 రోజుల పిచికారీ క్యాలెండర్ మరియు సమీప మార్కెట్ల సమాచారాన్ని పొందండి."
                : "Upload crop leaf photos to identify diseases, get safe spraying times, and view recommended treatments."}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/disease" className="btn-editorial-primary text-xs py-2.5 px-5 flex items-center justify-center gap-2 w-full sm:w-auto">
                <span>{language === "te" ? "వ్యాధి నిర్ధారణ ప్రారంభించండి" : "Launch Disease Diagnosis"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link href="/assistant" className="btn-editorial-secondary text-xs py-2.5 px-4 flex items-center justify-center gap-1.5 w-full sm:w-auto">
                <MessageSquareQuote className="w-3.5 h-3.5 text-cobalt" />
                <span>{language === "te" ? "రైతు మిత్రతో మాట్లాడండి" : "Ask Rythu Mithra"}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 sm:p-4 rounded-2xl bg-paper border border-borderline space-y-1">
              <span className="text-[10px] font-mono text-muted uppercase">Diagnosis</span>
              <span className="font-semibold text-ink block">Visual Screening</span>
              <span className="text-[11px] text-muted block">Blast, sheath blight, curl, rot</span>
            </div>
            <div className="p-3.5 sm:p-4 rounded-2xl bg-paper border border-borderline space-y-1">
              <span className="text-[10px] font-mono text-muted uppercase">Safety Guard</span>
              <span className="font-semibold text-ink block">Unclear Symptoms</span>
              <span className="text-[11px] text-muted block">Toll-free Kisan helpline support</span>
            </div>
            <div className="p-3.5 sm:p-4 rounded-2xl bg-paper border border-borderline space-y-1">
              <span className="text-[10px] font-mono text-muted uppercase">Meteorology</span>
              <span className="font-semibold text-ink block">7-Day Spray Windows</span>
              <span className="text-[11px] text-muted block">Wind drift & rain wash-off rules</span>
            </div>
            <div className="p-3.5 sm:p-4 rounded-2xl bg-paper border border-borderline space-y-1">
              <span className="text-[10px] font-mono text-muted uppercase">Markets</span>
              <span className="font-semibold text-ink block">Nearby APMC Mandis</span>
              <span className="text-[11px] text-muted block">Modal price benchmarks</span>
            </div>
          </div>
        </div>
      </section>

      {/* Role Perspectives Switcher */}
      <section className="card-editorial p-5 sm:p-10 border-borderline space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-borderline">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-widest text-muted mb-1">
              Portal Perspectives
            </div>
            <h3 className="text-xl font-medium tracking-tight text-ink">
              {language === "te" ? "పాత్ర ఆధారిత పోర్టల్" : "Portal View: Farmer & Buyer"}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveRole("farmer")}
              className={`flex-1 sm:flex-none h-9 px-4 text-xs font-medium border transition-colors ${
                activeRole === "farmer"
                  ? "bg-ink text-white border-ink font-semibold"
                  : "border-borderline bg-white text-ink hover:border-ink"
              }`}
            >
              🌱 Farmer View (రైతు)
            </button>
            <button
              onClick={() => setActiveRole("buyer")}
              className={`flex-1 sm:flex-none h-9 px-4 text-xs font-medium border transition-colors ${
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
              <Link href="/residue/value" className="btn-editorial-primary w-full sm:w-auto">
                <span>Plan Residue Split</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            ) : (
              <Link href="/marketplace/orders" className="btn-editorial-primary w-full sm:w-auto">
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
