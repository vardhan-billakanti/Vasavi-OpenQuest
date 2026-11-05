"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "@/components/AppContext";
import { t } from "@/lib/agronomy/telugu-translations";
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
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  MapPin,
  Sparkles,
} from "lucide-react";

export default function HomePage() {
  const { language, activeRole, setActiveRole } = useApp();

  const journeySteps = [
    {
      num: "1",
      key: "stepIdentify",
      title: language === "te" ? "గుర్తించు (Identify)" : "Identify Residue",
      desc: language === "te" ? "ఫోటో అప్‌లోడ్ చేసి పంట రకం, కొయ్యల ఎత్తు మరియు రూపాన్ని విశ్లేషించండి." : "Upload a photo to detect residue type, form, and stubble height with AI vision.",
      href: "/residue/identify",
      icon: Camera,
      color: "from-blue-500 to-blue-700",
    },
    {
      num: "2",
      key: "stepUnderstand",
      title: language === "te" ? "తెలుసుకో (Understand)" : "Estimate Quantity",
      desc: language === "te" ? "ఆర్.పి.ఆర్ నిష్పత్తి & విస్తీర్ణంతో ఖచ్చితమైన బరువు, అనిశ్చితి పరిధిని గణించండి." : "Calculate biomass tonnage with transparent RPR formulas and uncertainty bands.",
      href: "/residue/estimate",
      icon: Scale,
      color: "from-emerald-500 to-emerald-700",
    },
    {
      num: "3",
      key: "stepCompare",
      title: language === "te" ? "సరిపోల్చు (Compare)" : "Soil Recommendations",
      desc: language === "te" ? "మల్చింగ్, దుక్కి, కంపోస్టింగ్, బయోచార్ మరియు విక్రయ మార్గాలను బేరీజు వేయండి." : "Compare in-situ mulch, incorporation, composting, biochar, and surplus sale.",
      href: "/residue/recommendations",
      icon: BrainCircuit,
      color: "from-purple-500 to-purple-700",
    },
    {
      num: "4",
      key: "stepDecide",
      title: language === "te" ? "వాడు / అమ్ము (Plan Value)" : "Value & Split Allocation",
      desc: language === "te" ? "కొంత నేలకు మల్చింగ్, మిగిలినది మార్కెట్లో విక్రయించేలా నికర లాభాన్ని ప్లాన్ చేయండి." : "Plan split allocation (e.g. 40% mulch + 60% sell) with deterministic ₹ math.",
      href: "/residue/value",
      icon: Sliders,
      color: "from-amber-500 to-amber-700",
    },
    {
      num: "5",
      key: "stepCoordinate",
      title: language === "te" ? "సమన్వయం (Market & Pickup)" : "Market & Collection",
      desc: language === "te" ? "ధృవీకరించిన కొనుగోలుదారులతో కనెక్ట్ అవ్వండి; వే బ్రిడ్జ్ స్లిప్పులతో వాహనాలను సమన్వయం చేయండి." : "Connect with verified industrial buyers; coordinate transport and certified weighbridge slips.",
      href: "/marketplace",
      icon: ShoppingBag,
      color: "from-cyan-500 to-cyan-700",
    },
    {
      num: "6",
      key: "stepRecord",
      title: language === "te" ? "నమోదు (Soil Lab History)" : "Record Soil Health",
      desc: language === "te" ? "సేంద్రియ కర్బనం (OC%), పోషకాల లభ్యత కార్డులను అప్‌లోడ్ చేసి కాలక్రమేణా ట్రాక్ చేయండి." : "Store certified soil test reports and inspect multi-year organic carbon trends.",
      href: "/soil",
      icon: LineChart,
      color: "from-rose-500 to-rose-700",
    },
    {
      num: "7",
      key: "stepTrack",
      title: language === "te" ? "పర్యవేక్షించు (Track Impact)" : "Track Impact & Assistance",
      desc: language === "te" ? "నివారించిన పొగ, కార్బన్ క్రెడిట్స్ మరియు తెలుగు AI సలహాదారు 'రైతు మిత్ర' సహాయం పొందండి." : "Audit avoided PM2.5/CO2e emissions with IPCC factors; consult Rythu Mithra in Telugu.",
      href: "/impact",
      icon: Leaf,
      color: "from-teal-500 to-teal-700",
    },
  ];

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900 via-slate-900 to-slate-950 text-white p-8 sm:p-12 border border-emerald-800/40 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              {language === "te"
                ? "తెలంగాణ & ఆంధ్రప్రదేశ్ రైతుల కోసం ప్రత్యేక సాంకేతిక వేదిక"
                : "Decentralized Agricultural Residue & Soil Platform"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            {language === "te" ? (
              <>
                పంట వ్యర్థాలను <span className="text-emerald-400">తగులబెట్టవద్దు</span>. <br />
                బంగారంగా మార్చుకోండి.
              </>
            ) : (
              <>
                Stop Burning Residue. <br />
                <span className="text-emerald-400">Enrich Soil & Monetize Surplus.</span>
              </>
            )}
          </h1>

          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
            {language === "te"
              ? "మీ పొలంలోని గడ్డి, కొయ్యలను ఫోటో తీసి గుర్తించండి, నేల ఆరోగ్యానికి ఏది శ్రేయస్కరమో శాస్త్రీయంగా తెలుసుకోండి, కొనుగోలుదారులతో సమన్వయం చేసుకుని అదనపు ఆదాయం పొందండి."
              : "Identify crop residue from photos, calculate traceable dry biomass, receive soil-aware agronomic guidance, plan split allocations, and connect securely with verified bio-energy buyers."}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/residue/identify"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all hover:scale-[1.02]"
            >
              <Camera className="w-4 h-4" />
              <span>{language === "te" ? "ఫోటోతో ప్రారంభించండి" : "Identify Residue Photo"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/assistant"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-white font-semibold text-sm border border-slate-700 transition-all hover:scale-[1.02]"
            >
              <MessageSquareQuote className="w-4 h-4 text-emerald-400" />
              <span>{language === "te" ? "రైతు మిత్ర (తెలుగు AI)" : "Ask Rythu Mithra"}</span>
            </Link>
          </div>
        </div>

        {/* Live Aggregated Statistics Pill Strip */}
        <div className="relative z-10 mt-10 pt-8 border-t border-slate-800/80 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-800/40 backdrop-blur p-4 rounded-2xl border border-slate-700/50">
            <span className="text-xs text-slate-400 block mb-1">Avoided Emissions</span>
            <span className="text-2xl font-black text-emerald-400">1,280 tons</span>
            <span className="text-[11px] text-slate-400 block mt-0.5">CO₂e greenhouse gases saved</span>
          </div>

          <div className="bg-slate-800/40 backdrop-blur p-4 rounded-2xl border border-slate-700/50">
            <span className="text-xs text-slate-400 block mb-1">Avoided Toxic Smoke</span>
            <span className="text-2xl font-black text-cyan-400">5.8 tons</span>
            <span className="text-[11px] text-slate-400 block mt-0.5">PM2.5 particulate prevented</span>
          </div>

          <div className="bg-slate-800/40 backdrop-blur p-4 rounded-2xl border border-slate-700/50">
            <span className="text-xs text-slate-400 block mb-1">Soil Carbon Sequestered</span>
            <span className="text-2xl font-black text-amber-400">340 tons</span>
            <span className="text-[11px] text-slate-400 block mt-0.5">Active organic humus added</span>
          </div>

          <div className="bg-slate-800/40 backdrop-blur p-4 rounded-2xl border border-slate-700/50">
            <span className="text-xs text-slate-400 block mb-1">Farmer Gross Revenue</span>
            <span className="text-2xl font-black text-purple-400">₹16.4 Lakhs</span>
            <span className="text-[11px] text-slate-400 block mt-0.5">Clean biomass trade facilitated</span>
          </div>
        </div>
      </section>

      {/* Core Journey Interactive Strip */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <span className="w-2.5 h-6 rounded bg-emerald-500 inline-block" />
              {language === "te" ? "రైతు సమగ్ర ప్రయాణం (Core Journey)" : "The End-to-End Farmer Journey"}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {language === "te"
                ? "గుర్తింపు నుండి నేల ఆరోగ్యం ట్రాకింగ్ వరకు 7 దశల శాస్త్రీయ మార్గదర్శకం:"
                : "From initial field photo to verified industrial dispatch and long-term soil carbon gains:"}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800">
            <ShieldCheck className="w-4 h-4" />
            <span>Traceable ICAR-CRIDA Protocols</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {journeySteps.map((step) => {
            const Icon = step.icon;
            return (
              <Link
                key={step.num}
                href={step.href}
                className="group relative bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${step.color} text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-slate-400 group-hover:text-emerald-500 transition-colors">
                      Phase 0{step.num}
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    {step.title}
                  </h3>

                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {step.desc}
                  </p>
                </div>

                <div className="mt-6 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <span>{language === "te" ? "ప్రారంభించు" : "Explore Step"}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Role-Specific Quick Entry Cards */}
      <section className="bg-slate-100 dark:bg-slate-900/60 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              {language === "te" ? "పాత్ర ఆధారిత పోర్టల్ (Role Portals)" : "Switch Evaluation Perspectives"}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {language === "te"
                ? "రైతు లేదా బయోమాస్ కొనుగోలుదారు దృష్టికోణంలో వేదికను పరీక్షించండి."
                : "Seamlessly test the platform as an agricultural producer or an industrial off-taker."}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveRole("farmer")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeRole === "farmer"
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                  : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
              }`}
            >
              🌱 Farmer View (రైతు)
            </button>
            <button
              onClick={() => setActiveRole("buyer")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeRole === "buyer"
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                  : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
              }`}
            >
              🏭 Buyer View (కొనుగోలుదారు)
            </button>
          </div>
        </div>

        {/* Dynamic Context Card based on Active Role */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              Active: {activeRole === "farmer" ? "రైతు ప్రొఫైల్ (K. Malla Reddy - 5.5 Acres, Siddipet)" : "కొనుగోలుదారు ప్రొఫైల్ (Kakatiya Green Bio-Energy Ltd)"}
            </span>
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              {activeRole === "farmer"
                ? "Ready to assess Paddy Straw (BPT-5204) from Kharif Harvest"
                : "Accepting Baled Paddy & Cotton Biomass for 15 MW Generation Facility"}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl">
              {activeRole === "farmer"
                ? "Your field has approximately 6.2 tons of workable residue. Run the Value Planner to determine how much to mulch for soil fertility vs sell to the Warangal bio-energy plant."
                : "You have 1 active RFQ offering ₹1,950/ton ex-farm for dry bales (<18% moisture). View incoming purchase requests and manage truck dispatches."}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeRole === "farmer" ? (
              <Link
                href="/residue/value"
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all"
              >
                Plan Residue Split
              </Link>
            ) : (
              <Link
                href="/marketplace/orders"
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all"
              >
                Manage Dispatches
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
