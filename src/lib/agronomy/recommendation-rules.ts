import { CROP_RESIDUE_SPECS } from "./rpr-constants.ts";

export interface SoilAssessmentInput {
  cropKey: string;
  fieldAreaAcres: number;
  totalResidueTons: number;
  harvestMethod: string;
  daysUntilNextSowing?: number;
  soilOrganicCarbonPct?: number; // e.g. 0.45% (<0.5 is low in Indian tropical soils)
  soilPh?: number; // e.g. 6.8 (neutral), 8.2 (saline/alkaline), 5.4 (acidic)
  soilTexture?: string; // black_cotton, red_loam, sandy_loam, etc.
  irrigationAvailable?: boolean;
  nextCropName?: string;
}

export interface AgronomicRecommendation {
  optionKey: "in_situ_mulch" | "incorporation" | "composting" | "biochar" | "ex_situ_sale";
  title: string;
  teluguTitle: string;
  suitabilityScore: number; // 0 - 100
  badgeLabel: string;
  badgeColor: "emerald" | "amber" | "blue" | "purple" | "slate";
  summary: string;
  teluguSummary: string;
  detailedRationale: string;
  teluguDetailedRationale: string;
  tradeOffs: string[];
  cautions: string[];
  teluguCautions: string[];
  turnaroundDays: number;
  estimatedLaborMachineryCostPerAcre: number;
  nutrientFertilizerValuePerAcre: number;
  rulesetCitation: string;
}

export function generateAgronomicRecommendations(
  input: SoilAssessmentInput
): AgronomicRecommendation[] {
  const spec = CROP_RESIDUE_SPECS[input.cropKey] || CROP_RESIDUE_SPECS.paddy;
  const days = input.daysUntilNextSowing ?? 25;
  const oc = input.soilOrganicCarbonPct ?? 0.50; // default 0.5% if missing
  const ph = input.soilPh ?? 7.2;
  const isCotton = input.cropKey === "cotton";
  const isPaddy = input.cropKey === "paddy";
  const isPulses = input.cropKey === "pulses";
  const isLowCarbon = oc < 0.55;
  const isShortTurnaround = days < 20;

  const recommendations: AgronomicRecommendation[] = [];

  // 1. IN-SITU MULCHING (Surface Retention)
  let mulchScore = 70;
  const mulchCautions: string[] = [];
  const mulchTeluguCautions: string[] = [];

  if (isCotton) {
    // ICAR strictly discourages surface retention of cotton stalks due to Pink Bollworm (Pectinophora gossypiella)
    mulchScore = 20;
    mulchCautions.push("CRITICAL PEST RISK: Stalks harbor diapausing Pink Bollworm pupae. ICAR & PJTSAU recommend uprooting or fine-shredding rather than surface mulching.");
    mulchTeluguCautions.push("గులాబీ రంగు పురుగు (పింక్ బోల్‌వార్మ్) ప్రమాదం: పత్తి మోళ్లను పొలంలో ఉంచడం వలన వచ్చే పంటకు పురుగు ఆశిస్తుంది.");
  } else if (isPaddy) {
    if (days >= 15) {
      mulchScore = 88;
      mulchCautions.push("Requires Happy Seeder or Super Seeder for direct sowing of next crop (wheat/pulses) through the residue blanket.");
      mulchTeluguCautions.push("తరువాతి పంట విత్తడానికి హ్యాపీ సీడర్ లేదా జీరో-టిల్ పరికరం అవసరం.");
    } else {
      mulchScore = 55;
      mulchCautions.push("Tight sowing window (<15 days). Thick surface straw blanket may reduce germination if unmanaged.");
      mulchTeluguCautions.push("తక్కువ సమయం ఉండటం వలన విత్తనాల మొలకపై ప్రభావం పడవచ్చు.");
    }
  } else {
    mulchScore = 78;
  }

  recommendations.push({
    optionKey: "in_situ_mulch",
    title: "In-Situ Surface Mulching",
    teluguTitle: "నేలపై ఆచ్ఛాదన (మల్చింగ్)",
    suitabilityScore: mulchScore,
    badgeLabel: mulchScore >= 75 ? "Highly Recommended" : mulchScore >= 50 ? "Feasible" : "Not Advised",
    badgeColor: mulchScore >= 75 ? "emerald" : mulchScore >= 50 ? "blue" : "amber",
    summary: "Retain shredded residue evenly on the soil surface to conserve soil moisture and suppress weeds.",
    teluguSummary: "నేలపై గడ్డి లేదా అవశేషాలను పరచి తేమను కాపాడటం మరియు కలుపును నివారించడం.",
    detailedRationale: `Leaves ~${(spec.standardRPR * 0.8).toFixed(1)} tons of biomass per acre protecting the soil surface against thermal radiation. Conserves 2-3 irrigations, moderates soil temperature by 2-4°C, and prevents weed emergence.`,
    teluguDetailedRationale: `ఎకరానికి సుమారు ${(spec.standardRPR * 0.8).toFixed(1)} టన్నుల జీవద్రవ్యం నేలపై రక్షణగా నిలుస్తుంది. 2-3 తడుల నీటిని ఆదా చేస్తుంది, భూమి ఉష్ణోగ్రతను క్రమబద్ధీకరిస్తుంది.`,
    tradeOffs: [
      "Saves ₹2,500 - ₹3,500/acre in weedicide sprays and fuel.",
      "Requires access to zero-till or Happy Seeder sowing equipment for subsequent crop.",
    ],
    cautions: mulchCautions.length > 0 ? mulchCautions : ["Inspect for termite presence in sandy loam soils during dry spells."],
    teluguCautions: mulchTeluguCautions.length > 0 ? mulchTeluguCautions : ["చెదపురుగుల బెడద ఉన్న నేలల్లో గమనించాలి."],
    turnaroundDays: 0,
    estimatedLaborMachineryCostPerAcre: 800, // shredder / chopper pass
    nutrientFertilizerValuePerAcre: spec.nutrientContentKgPerTon.potassiumK2O * 18 * spec.standardRPR, // K2O value
    rulesetCitation: "ICAR-CRIDA Bulletin No. 44/2023 & PJTSAU Farm Guide",
  });

  // 2. SOIL INCORPORATION (Rotavator / Ploughing in)
  let incorpScore = 75;
  const incorpCautions: string[] = [];
  const incorpTeluguCautions: string[] = [];

  if (isPaddy) {
    if (spec.carbonNitrogenRatio > 70) {
      incorpCautions.push(`HIGH C:N RATIO (${spec.carbonNitrogenRatio}:1): Soil microbes will scavenge available soil nitrogen to decompose high-carbon straw, causing temporary 'Nitrogen Robbing' in the next crop. Apply 15-20 kg supplemental starter Nitrogen (35 kg Urea/acre) or microbial decomposer consortium (Pusa Decomposer) upon incorporation.`);
      incorpTeluguCautions.push(`అధిక కార్బన్-నత్రజని నిష్పత్తి (${spec.carbonNitrogenRatio}:1): భూమిలో నత్రజని లోపం రాకుండా ఉండటానికి ఎకరానికి 30-35 కిలోల యూరియా లేదా వ్యర్థ విఘటన సూక్ష్మజీవుల ద్రావణం (డీకంపోజర్) వాడాలి.`);
    }
    if (isShortTurnaround) {
      incorpScore = 48;
      incorpCautions.push("Short interval to next sowing (<20 days): Incomplete decomposition under anaerobic conditions produces phytotoxic organic acids (acetic/butyric acid) that harm seedlings.");
      incorpTeluguCautions.push("విత్తడానికి 20 రోజుల కంటే తక్కువ సమయం ఉన్నప్పుడు గడ్డి కుళ్ళే క్రమంలో వచ్చే వాయువులు లేత మొలకలను దెబ్బతీస్తాయి.");
    } else {
      incorpScore = 82;
    }
  } else if (isCotton) {
    incorpScore = 85;
    incorpCautions.push("Stalks must be chopped with tractor-drawn flail mower/shredder prior to rotavator incorporation. Burying entire root stumps helps break pest cycle.");
    incorpTeluguCautions.push("పత్తి కట్టెను రోటరీ ష్రెడ్డర్ ద్వారా చిన్న ముక్కలుగా కత్తిరించిన తర్వాతే భూమిలో కలియదున్నాలి.");
  } else if (isPulses) {
    incorpScore = 95; // Pulse residue has low C:N (28:1), naturally fixes nitrogen
    incorpCautions.push("Ideal incorporation material: decomposes rapidly in 10-15 days with zero starter nitrogen required.");
    incorpTeluguCautions.push("పప్పుధాన్యాల అవశేషాలు 10-15 రోజుల్లో త్వరగా కుళ్ళి నేలకు అత్యధిక బలాన్నిస్తాయి.");
  }

  recommendations.push({
    optionKey: "incorporation",
    title: "Soil Incorporation (Rotavator Tillage)",
    teluguTitle: "భూమిలో కలియదున్నడం (రోటవేటర్)",
    suitabilityScore: incorpScore,
    badgeLabel: incorpScore >= 80 ? "Highly Recommended" : incorpScore >= 50 ? "Feasible with Cautions" : "Caution Advised",
    badgeColor: incorpScore >= 80 ? "emerald" : incorpScore >= 50 ? "blue" : "amber",
    summary: "Chop and till residue directly into topsoil to enhance Soil Organic Carbon (SOC) and physical aeration.",
    teluguSummary: "అవశేషాలను రోటవేటర్ సహాయంతో నేలలో కలిపి సేంద్రియ కర్బనాన్ని పెంచడం.",
    detailedRationale: `Directly incorporates ~${(spec.nutrientContentKgPerTon.organicCarbonKg * spec.standardRPR).toFixed(0)} kg of organic matter into the rhizosphere per acre. Elevates active microbial biomass and improves water-holding capacity in ${input.soilTexture || 'loamy'} soil.`,
    teluguDetailedRationale: `ఎకరానికి సుమారు ${(spec.nutrientContentKgPerTon.organicCarbonKg * spec.standardRPR).toFixed(0)} కిలోల సేంద్రియ కర్బనం నేల పొరలలో కలుస్తుంది. సూక్ష్మజీవుల సంఖ్య పెరిగి తేమ నిలుపుదల సామర్థ్యం పెరుగుతుంది.`,
    tradeOffs: [
      "Builds long-term soil structure and cation exchange capacity (CEC).",
      "Requires rotavator diesel pass (₹1,200 - ₹1,600/acre) and temporary nitrogen buffer if C:N is wide.",
    ],
    cautions: incorpCautions,
    teluguCautions: incorpTeluguCautions,
    turnaroundDays: isPulses ? 12 : 25,
    estimatedLaborMachineryCostPerAcre: 1500, // tractor + fuel
    nutrientFertilizerValuePerAcre: (spec.nutrientContentKgPerTon.nitrogen * 12 + spec.nutrientContentKgPerTon.potassiumK2O * 18) * spec.standardRPR,
    rulesetCitation: "IARI Technical Bulletin on In-situ Residue Management 2023",
  });

  // 3. ON-FARM COMPOSTING (Enriched Aerobic Windrow / NADEP)
  let compostScore = 80;
  if (isLowCarbon) compostScore += 10; // Low OC farms benefit enormously from compost
  if (!input.irrigationAvailable) compostScore -= 20; // Needs moisture

  recommendations.push({
    optionKey: "composting",
    title: "Rapid Microbial On-Farm Composting",
    teluguTitle: "సేంద్రియ ఎరువు తయారీ (కంపోస్టింగ్)",
    suitabilityScore: Math.min(compostScore, 92),
    badgeLabel: "High Value Nutrient Builder",
    badgeColor: "purple",
    summary: "Layer chopped residue with animal dung/slurry and fungal decomposer consortia to yield enriched organic humus.",
    teluguSummary: "పేడ నీరు, ట్రైకోడెర్మా లేదా డీకంపోజర్ ద్రావణాన్ని ఉపయోగించి మేలైన సేంద్రియ ఎరువును తయారు చేసుకోవడం.",
    detailedRationale: `Converts raw high-lignin straw into stable humic compost with a balanced C:N ratio of 15:1. Yields ~1.5 to 2.0 tons of high-grade vermicompost/humus per 3 tons residue, worth ₹6,000 - ₹9,000 on farmgate organic markets.`,
    teluguDetailedRationale: `ముడి వ్యర్థాలను 15:1 నిష్పత్తి కలిగిన పోషకాలతో కూడిన సేంద్రియ ఎరువుగా మారుస్తుంది. 3 టన్నుల వ్యర్థాల నుండి సుమారు 2 టన్నుల మేలైన ఎరువు తయారవుతుంది.`,
    tradeOffs: [
      "Highest biological value for soil fertility; zero chemical weed seeds survive thermophilic pile stage.",
      "Requires 35-45 days of curing time and ~400-600 liters of water per ton of biomass.",
    ],
    cautions: [
      "Maintain 50-60% moisture content in the windrow pile; turn pile on Day 15 and Day 30 for oxygenation.",
      "Ensure pile reaches 55°C for 3 consecutive days to sterilize weed seeds and pathogens.",
    ],
    teluguCautions: [
      "ఎరువు గుంతలో 50-60% తేమ ఉండేలా చూసుకోవాలి; 15 మరియు 30వ రోజున తిరగవేయాలి.",
      "కలుపు విత్తనాలు నశించడానికి ఎరువు కుప్ప వేడెక్కేలా తగినంత ఆక్సిజన్ అందించాలి.",
    ],
    turnaroundDays: 40,
    estimatedLaborMachineryCostPerAcre: 1100,
    nutrientFertilizerValuePerAcre: 3500,
    rulesetCitation: "ICAR National Centre for Organic Farming (NCOF) Protocol",
  });

  // 4. PROFESSIONALLY PRODUCED BIOCHAR
  recommendations.push({
    optionKey: "biochar",
    title: "Controlled Pyrolysis Biochar",
    teluguTitle: "బయోచార్ (సేంద్రియ బొగ్గు)",
    suitabilityScore: isCotton || spec.cropName.includes("Stalks") ? 84 : 68,
    badgeLabel: "Centennial Carbon Sink",
    badgeColor: "slate",
    summary: "Thermochemically convert woody residue into recalcitrant porous carbon under oxygen-limited conditions.",
    teluguSummary: "ఆక్సిజన్ లేని నియంత్రిత ఉష్ణోగ్రత వద్ద పత్తి కట్టె వంటి వ్యర్థాలను పోరస్ బొగ్గుగా మార్చడం.",
    detailedRationale: `Locks 70-80% of biomass carbon into recalcitrant aromatic rings that resist microbial degradation for 100+ years. Porous structure boosts Cation Exchange Capacity (CEC) by 25-40% in ${ph > 8.0 ? 'alkaline' : 'acidic'} soils.`,
    teluguDetailedRationale: `భూమిలో 100 సంవత్సరాలకు పైగా స్థిరంగా ఉండే సేంద్రియ కర్బనాన్ని నిలుపుతుంది. నేలలో ఎరువులను నిల్వ ఉంచే సామర్థ్యాన్ని 30% వరకు పెంచుతుంది.`,
    tradeOffs: [
      "Permanent improvement in sandy and depleted soils; outstanding heavy-metal buffering.",
      "Requires professional community pyrolysis kiln or mobile retort; cannot be burned in open trenches.",
    ],
    cautions: [
      "Never burn in open pits: open burning releases toxic polycyclic aromatic hydrocarbons (PAHs) and particulate matter.",
      "Biochar must be 'charged' or inoculated with compost tea or cow dung slurry before application to avoid soaking up soil nitrogen.",
    ],
    teluguCautions: [
      "ఎట్టి పరిస్థితుల్లోనూ బహిరంగ గుంతలలో కాల్చకూడదు; నియంత్రిత కిల్‌న్ ద్వారానే తయారుచేయాలి.",
      "నేలలో చల్లే ముందు బయోచార్‌ను పేడ నీరు లేదా ద్రవ జీవామృతంతో కలపాలి.",
    ],
    turnaroundDays: 7,
    estimatedLaborMachineryCostPerAcre: 1800,
    nutrientFertilizerValuePerAcre: 4200,
    rulesetCitation: "CRIDA Technical Guideline on Biochar Application in Rainfed Soils",
  });

  // 5. EX-SITU SALE TO VERIFIED BUYERS
  let saleScore = 75;
  if (input.totalResidueTons > 8) saleScore += 10; // Commercial lot size
  if (isShortTurnaround) saleScore += 8; // If farmer has no time to incorporate, selling surplus is ideal

  recommendations.push({
    optionKey: "ex_situ_sale",
    title: "Surplus Biomass Sale (Ex-Situ)",
    teluguTitle: "కొనుగోలుదారులకు విక్రయం (ఎక్స్‌-సిటు)",
    suitabilityScore: Math.min(saleScore, 95),
    badgeLabel: "Immediate Cash Flow",
    badgeColor: "emerald",
    summary: "Bale and monetize unneeded residue by connecting directly with verified 2G ethanol, pellet, or biomass power plants.",
    teluguSummary: "మిగిలిన వ్యర్థాలను బేలింగ్ చేసి బయోమాస్ విద్యుత్ కేంద్రాలు లేదా పెల్లెట్ తయారీదారులకు నేరుగా అమ్ముకోవడం.",
    detailedRationale: `Offers ₹1,600 - ₹2,400 per ton ex-farmgate for baled straw. Generates net liquid revenue within 48-72 hours while completely clearing the field for immediate next-crop tillage.`,
    teluguDetailedRationale: `టన్నుకు ₹1,600 నుండి ₹2,400 వరకు ఆదాయం లభిస్తుంది. పొలం వెంటనే ఖాళీ అవుతుంది, తదుపరి పంటకు ఎలాంటి అడ్డంకులు ఉండవు.`,
    tradeOffs: [
      "Zero turnaround waiting time; immediate liquidity for next season seeds & inputs.",
      "Exports nutrients (specifically potassium) from farm; replenish with basal compost or muriate of potash.",
    ],
    cautions: [
      "Maintain moisture below 18% for round bales to prevent microbial heating and fungal spoilage in transit.",
      "Coordinate collection dispatch within 5 days of baling to prevent spontaneous heating or moisture re-absorption.",
    ],
    teluguCautions: [
      "గడ్డి తేమ శాతం 18% కంటే తక్కువగా ఉన్నప్పుడు మాత్రమే బేలింగ్ చేయాలి.",
      "వర్షానికి తడవకుండా 5 రోజుల్లోపు రవాణా పూర్తి చేసుకోవాలి.",
    ],
    turnaroundDays: 2,
    estimatedLaborMachineryCostPerAcre: 600, // custom baler hire
    nutrientFertilizerValuePerAcre: 0,
    rulesetCitation: "CPCB National Clean Air Programme (NCAP) Biomass Supply Protocol",
  });

  // Sort by suitability score descending
  return recommendations.sort((a, b) => b.suitabilityScore - a.suitabilityScore);
}
