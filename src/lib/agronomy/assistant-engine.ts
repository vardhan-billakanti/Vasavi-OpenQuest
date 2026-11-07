import { CROP_RESIDUE_SPECS } from "./rpr-constants.ts";
import { CROP_DISEASES_DB } from "./disease-database.ts";
import { DEMO_LISTINGS, DEMO_BUYERS } from "../demo-data.ts";

export interface AssistantAction {
  type: "navigate";
  label: string;
  href: string;
  autoNavigate?: boolean;
}

export interface AssistantResponse {
  reply: string;
  action: AssistantAction | null;
  provider: string;
  language: "te" | "en";
}

// Known HarithaMila Website Routes
export const SITE_ROUTES = [
  {
    href: "/disease",
    keywords: ["disease", "pest", "leaf", "spray", "weather", "mandi", "blast", "blight", "తెగులు", "పురుగు", "ఆకు", "పిచికారీ", "వాతావరణం"],
    labelEn: "Go to Crop Disease Screening",
    labelTe: "పంట వ్యాధుల విశ్లేషణకు వెళ్లండి",
  },
  {
    href: "/residue/identify",
    keywords: ["identify residue", "stubble photo", "camera", "crop residue", "గుర్తింపు", "కొయ్యలు"],
    labelEn: "Go to Residue Identification",
    labelTe: "వ్యర్థాల గుర్తింపుకు వెళ్లండి",
  },
  {
    href: "/residue/estimate",
    keywords: ["estimate", "tonnage", "quantity", "rpr", "how much straw", "biomass", "పరిమాణం", "ఎంత గడ్డి", "గణన", "టన్నులు"],
    labelEn: "Open Quantity Estimator",
    labelTe: "వ్యర్థాల పరిమాణ గణన తెరవండి",
  },
  {
    href: "/residue/value",
    keywords: ["value", "allocation", "mulch vs sale", "split", "cashflow", "విలువ", "విభజన", "ఆదాయం"],
    labelEn: "Open Value & Allocation Planner",
    labelTe: "విలువ & విభజన ప్రణాళిక తెరవండి",
  },
  {
    href: "/marketplace",
    keywords: ["marketplace", "sell", "buyers", "biomass market", "listings", "మార్కెట్", "విక్రయం", "కొనుగోలు"],
    labelEn: "Open Biomass Marketplace",
    labelTe: "బయోమాస్ మార్కెట్‌ప్లేస్ తెరవండి",
  },
  {
    href: "/buyer",
    keywords: ["buyer portal", "buyer dashboard", "procure", "industry", "off-taker", "బయ్యర్", "కొనుగోలుదారు పోర్టల్"],
    labelEn: "Open Buyer Portal",
    labelTe: "కొనుగోలుదారు పోర్టల్ తెరవండి",
  },
  {
    href: "/marketplace/orders",
    keywords: ["orders", "logistics", "collection", "truck", "dispatch", "ఆర్డర్లు", "రవాణా", "లారీ"],
    labelEn: "View Orders & Logistics",
    labelTe: "ఆర్డర్లు & రవాణా వివరాలు చూడండి",
  },
  {
    href: "/soil",
    keywords: ["soil", "organic carbon", "ph", "npk", "fertilizer", "నేల", "కర్బనం", "ఎరువులు"],
    labelEn: "Open Soil Health Module",
    labelTe: "నేల ఆరోగ్యం విభాగం తెరవండి",
  },
  {
    href: "/impact",
    keywords: ["impact", "emissions", "carbon", "smoke", "graph", "telangana annual", "పర్యావరణం", "ఉద్గారాలు", "గ్రాఫ్"],
    labelEn: "View Environmental Impact",
    labelTe: "పర్యావరణ ప్రభావ గ్రాఫ్ చూడండి",
  },
  {
    href: "/",
    keywords: ["home", "homepage", "main page", "హోమ్"],
    labelEn: "Go to Homepage",
    labelTe: "హోమ్‌పేజీకి వెళ్లండి",
  },
];

// Detect Language: Telugu vs English vs Mixed
export function detectLanguage(text: string, preferredLang?: string): "te" | "en" {
  if (/[\u0C00-\u0C7F]/.test(text)) return "te";
  const teluguTranslitWords = [
    "namaskaram", "vari", "gaddi", "cheyali", "cheppandi", "entha", "rogam",
    "purugu", "thoti", "yemi", "ela", "mandhu", "panta", "ekaram",
    "kavoli", "cheyala", "ivvandi", "undi", "ravadam", "leka", "vachindi",
    "em", "thegulu", "tegulu", "koyyalu", "mettani"
  ];
  const hasTranslit = teluguTranslitWords.some((w) => new RegExp(`\\b${w}\\b`, "i").test(text));
  if (hasTranslit) return "te";

  if (preferredLang === "en") return "en";

  const englishWords = [
    "what", "how", "why", "when", "where", "which", "who", "can", "is", "are",
    "do", "does", "tell", "show", "open", "take", "help", "spray", "disease",
    "blast", "leaf", "paddy", "cotton", "residue", "harvest", "fertilizer", "soil",
    "price", "market", "buyer", "orders", "calculate", "estimate", "tons", "quintal"
  ];
  const hasEnglish = englishWords.some((w) => new RegExp(`\\b${w}\\b`, "i").test(text));
  if (hasEnglish) return "en";

  return preferredLang === "en" ? "en" : "te";
}

// Detect Navigation Intent
export function detectNavigationIntent(query: string, lang: "te" | "en"): AssistantAction | null {
  const lower = query.toLowerCase();
  const isNavCommand =
    lower.includes("open") ||
    lower.includes("take me") ||
    lower.includes("go to") ||
    lower.includes("show") ||
    lower.includes("navigate") ||
    lower.includes("తీసుకెళ్ళు") ||
    lower.includes("ఓపెన్") ||
    lower.includes("తెరవండి") ||
    lower.includes("చూపించు") ||
    lower.includes("వెళ్ళు");

  // Check routes
  for (const route of SITE_ROUTES) {
    const matchesKeyword = route.keywords.some((kw) => lower.includes(kw));
    if (matchesKeyword && (isNavCommand || lower.includes("portal") || lower.includes("page") || lower.includes("పోర్టల్"))) {
      return {
        type: "navigate",
        label: lang === "te" ? route.labelTe : route.labelEn,
        href: route.href,
        autoNavigate: isNavCommand,
      };
    }
  }
  return null;
}

// Pure Agronomic and Platform Knowledge & Reasoning Engine
export function generateAgronomicReply(options: {
  query: string;
  lang?: string;
  currentPage?: string;
  userRole?: string;
  userContext?: any;
}): AssistantResponse {
  const { query, lang: rawLang = "en" } = options;
  const effectiveLang = detectLanguage(query, rawLang);
  const lowerQuery = query.toLowerCase();

  const activeListingsCount = DEMO_LISTINGS.filter((l) => l.status === "active").length;
  let action: AssistantAction | null = detectNavigationIntent(query, effectiveLang);
  let reply = "";

  // 1. Direct Navigation Actions
  if (action && (lowerQuery.includes("open") || lowerQuery.includes("take me") || lowerQuery.includes("go to") || lowerQuery.includes("ఓపెన్") || lowerQuery.includes("వెళ్ళు") || lowerQuery.includes("తీసుకెళ్ళు"))) {
    if (action.href === "/buyer") {
      reply = effectiveLang === "te"
        ? `ఖచ్చితంగా, కొనుగోలుదారు పోర్టల్ (Buyer Portal) తెరవబడుతోంది. ఇక్కడ పారిశ్రామిక కొనుగోలుదారులు అందుబాటులో ఉన్న పంట వ్యర్థాలను పరిశీలించవచ్చు, కొనుగోలు అభ్యర్థనలను సమర్పించవచ్చు మరియు రవాణాను సమన్వయం చేసుకోవచ్చు.`
        : `Certainly! Navigating to the Buyer Portal. Here industrial buyers can browse verified biomass listings, issue purchase requests, and coordinate transport collection.`;
    } else if (action.href === "/residue/estimate") {
      reply = effectiveLang === "te"
        ? `ఖచ్చితంగా, పంట వ్యర్థాల పరిమాణ గణన (Quantity Estimator) తెరవబడుతోంది. మీ పంట, విస్తీర్ణం, దిగుబడి మరియు కోత పద్ధతిని నమోదు చేసి ఖచ్చితమైన బయోమాస్ టన్నులను తెలుసుకోండి.`
        : `Navigating to the Crop Residue Quantity Estimator. Answer four simple questions regarding your harvest to calculate exact biomass tonnage using ICAR formulas.`;
    } else if (action.href === "/marketplace/orders") {
      reply = effectiveLang === "te"
        ? `మీ ఆర్డర్లు & రవాణా (Orders & Logistics) విభాగానికి తీసుకెళ్తున్నాను. ఇక్కడ ధృవీకరించిన కాంట్రాక్టులు, వాహన కేటాయింపు మరియు ధర్మకాంటా రసీదులను పరిశీలించవచ్చు.`
        : `Navigating to Orders & Logistics. Here you can inspect active purchase requests, assigned transport trucks, and weighbridge weight certificates.`;
    } else if (action.href === "/disease") {
      reply = effectiveLang === "te"
        ? `పంట వ్యాధుల విశ్లేషణ (Crop Disease Screening) విభాగానికి తీసుకెళ్తున్నాను. అక్కడ మీ పంట ఆకు ఫోటోను అప్‌లోడ్ చేసి PJTSAU సిఫార్సుల ప్రకారం మందుల వివరాలు మరియు 7 రోజుల వాతావరణ పిచికారీ క్యాలెండర్‌ను చూడవచ్చు.`
        : `Navigating to Crop Disease Screening. Upload a clear leaf photo to receive diagnostic guidance under PJTSAU protocols, safe chemical dosages, and the 7-day weather spray calendar.`;
    } else if (action.href === "/marketplace") {
      reply = effectiveLang === "te"
        ? `బయోమాస్ మార్కెట్‌ప్లేస్ తెరవబడుతోంది. తెలంగాణలోని ధృవీకరించిన పారిశ్రామిక కొనుగోలుదారులు మరియు ప్రస్తుత కొనుగోలు ధరలను ఇక్కడ చూడవచ్చు.`
        : `Opening the Biomass Marketplace. Browse active farm listings and verified industrial off-takers across Telangana.`;
    } else if (action.href === "/soil") {
      reply = effectiveLang === "te"
        ? `నేల ఆరోగ్యం (Soil Health) విభాగానికి తీసుకెళ్తున్నాను. మీ పొలం నేల పరీక్ష వివరాలను నమోదు చేసి సేంద్రియ కర్బనం (SOC) మరియు పోషకాల అవసరాలను పరిశీలించండి.`
        : `Opening the Soil Health module. Input your soil test parameters to inspect soil organic carbon trends and recommended management practices.`;
    } else if (action.href === "/impact") {
      reply = effectiveLang === "te"
        ? `పర్యావరణ ప్రభావం (Environmental Impact) విభాగానికి తీసుకెళ్తున్నాను. తెలంగాణలో ఆదా అయిన గ్రీన్‌హౌస్ ఉద్గారాలు, పొగ నివారణ మరియు నేల కర్బనం యొక్క వార్షిక గ్రాఫ్‌ను ఇక్కడ చూడవచ్చు.`
        : `Opening the Environmental Impact section. Inspect the Telangana-wide year-by-year graph for avoided GHG emissions, smoke reduction, and living soil carbon.`;
    } else {
      reply = effectiveLang === "te"
        ? `హరితమిళ హోమ్‌పేజీకి తీసుకెళ్తున్నాను.`
        : `Navigating to the HarithaMila homepage.`;
    }
  }
  // 2. Orders & Logistics queries
  else if (
    lowerQuery.includes("order") ||
    lowerQuery.includes("ఆర్డర్") ||
    lowerQuery.includes("లారీ") ||
    lowerQuery.includes("truck") ||
    lowerQuery.includes("dispatch") ||
    lowerQuery.includes("collection status")
  ) {
    reply = effectiveLang === "te"
      ? `ప్రస్తుత ఆర్డర్లు & రవాణా వివరాలు:\n\n` +
        `- యాక్టివ్ ఆర్డర్: #ORD-2026-901 (వరి గడ్డి బేల్స్ 10.0 టన్నులు @ ₹1,950/టన్ను).\n` +
        `- కొనుగోలుదారు: కాకతయ్య గ్రీన్ బయో-ఎనర్జీ లిమిటెడ్.\n` +
        `- ప్రస్తుత స్థితి: రవాణా వాహనం TS 10 UB 4821 కేటాయించబడింది. ధర్మకాంటా వద్ద తూకం వేసిన తర్వాత తుది రసీదు అప్‌లోడ్ చేయబడుతుంది.\n\n` +
        `*ఆర్డర్లు & రవాణా విభాగంలో పూర్తి ట్రాకింగ్ మరియు వేబిల్ రికార్డులను చూడవచ్చు.*`
      : `Active Order & Transport Status:\n\n` +
        `- Order ID: #ORD-2026-901 (Paddy Straw Round Bales, 10.0 Tons @ ₹1,950/Ton).\n` +
        `- Buyer: Kakatiya Green Bio-Energy Ltd.\n` +
        `- Status: Transport vehicle TS 10 UB 4821 assigned. Weighbridge slip certification pending pickup.\n\n` +
        `*View full contract and live collection steps in Orders & Logistics.*`;
    action = { type: "navigate", label: effectiveLang === "te" ? "ఆర్డర్ల వివరాలు చూడండి" : "View Orders", href: "/marketplace/orders" };
  }
  // 3. Marketplace, Buyers & Benchmark Prices (even if crop is mentioned)
  else if (
    lowerQuery.includes("మార్కెట్") ||
    lowerQuery.includes("market") ||
    lowerQuery.includes("కొనుగోలుదారు") ||
    lowerQuery.includes("buyer") ||
    lowerQuery.includes("ధర") ||
    lowerQuery.includes("price") ||
    lowerQuery.includes("mandi") ||
    lowerQuery.includes("off-taker")
  ) {
    reply = effectiveLang === "te"
      ? `తెలంగాణ బయోమాస్ మార్కెట్‌ప్లేస్ ముఖ్యాంశాలు:\n\n` +
        `- ప్రస్తుతం **${activeListingsCount} ధృవీకరించిన పంట వ్యర్థాల లాట్లు** అందుబాటులో ఉన్నాయి.\n` +
        `- ధృవీకరించిన కొనుగోలుదారులు: కాకతీయ గ్రీన్ బయో-ఎనర్జీ (సిద్దిపేట), ఎనుమాముల బయో-పెల్లెట్ ప్లాంట్ (వరంగల్), మరియు ఖమ్మం బయోఫ్యూయెల్స్.\n` +
        `- సగటు ధరలు: వరి గడ్డి బేల్స్ ₹1,850 - ₹2,100/టన్ను; పత్తి కట్టె ₹1,750 - ₹1,950/టన్ను; మొక్కజొన్న చొప్ప ₹1,650 - ₹1,850/టన్ను.\n` +
        `- ఆర్డర్ ఖరారయ్యే వరకు రైతుల వ్యక్తిగత ఫోన్ నంబర్లు మరియు పొలం సర్వే నంబర్లు గోప్యంగా ఉంచబడతాయి.\n\n` +
        `మీ పంట వ్యర్థాలను అమ్మడానికి కొత్త లిస్టింగ్ సృష్టించాలనుకుంటున్నారా?`
      : `Telangana Biomass Marketplace Highlights:\n\n` +
        `- Currently **${activeListingsCount} verified farm residue listings** available.\n` +
        `- Active Industrial Buyers: Kakatiya Green Bio-Energy, Enumamula Bio-Pellet Facility, and Khammam Biofuels.\n` +
        `- Farmgate Benchmarks: Paddy Straw Round Bales ₹1,850 - ₹2,100/Ton; Shredded Cotton Stalks ₹1,750 - ₹1,950/Ton; Maize Stover ₹1,650 - ₹1,850/Ton.\n` +
        `- Farmer contact and survey numbers remain privacy-protected until contracts are mutually confirmed.\n\n` +
        `Would you like to browse active listings or create a new listing for your harvest?`;
    action = { type: "navigate", label: effectiveLang === "te" ? "మార్కెట్‌ప్లేస్ తెరవండి" : "Open Marketplace", href: "/marketplace" };
  }
  // 4. Weather & Spraying Safety (wind, rain, drift, weather thresholds)
  else if (
    lowerQuery.includes("weather") ||
    lowerQuery.includes("వాతావరణం") ||
    lowerQuery.includes("wind") ||
    lowerQuery.includes("గాలి") ||
    lowerQuery.includes("rain") ||
    lowerQuery.includes("వర్షం") ||
    (lowerQuery.includes("spray") && (lowerQuery.includes("when") || lowerQuery.includes("safe") || lowerQuery.includes("time") || lowerQuery.includes("సమయం") || lowerQuery.includes("ఎప్పుడు")))
  ) {
    reply = effectiveLang === "te"
      ? `శాస్త్రీయ వాతావరణ పిచికారీ నిబంధనలు (PJTSAU & ICAR-CRIDA):\n\n` +
        `1. **గాలి వేగం పరిమితి (Wind Drift):** గాలి వేగం గంటకు 15 కిలోమీటర్ల కంటే ఎక్కువ (15 km/h) ఉన్నప్పుడు పిచికారీ చేయకూడదు. మందు కొట్టుకుపోయి వృథా కావడమే కాక సమీప పంటలు, పశువులకు ప్రమాదం కలిగిస్తుంది.\n` +
        `2. **వర్షం ప్రమాదం (Wash-off):** పిచికారీ చేసిన తర్వాత కనీసం 4-6 గంటల పాటు వర్షం పడకుండా ఉండాలి. వర్ష సూచన 40% కంటే ఎక్కువ ఉంటే పిచికారీ వాయిదా వేయాలి.\n` +
        `3. **సరైన సమయం:** ఉదయం 6:30 నుండి 9:30 వరకు లేదా సాయంత్రం 4:30 నుండి 6:00 వరకు ఉత్తమం. ఉష్ణోగ్రత 32°C దాటినప్పుడు ఆకులు మాడిపోయే ప్రమాదం ఉంది.\n\n` +
        `*మీ ప్రాంతానికి సంబంధించిన 7-రోజుల వాతావరణ పిచికారీ క్యాలెండర్‌ను 'పంట వ్యాధులు' ట్యాబ్‌లో పరిశీలించవచ్చు.*`
      : `Weather-Aware Spraying Guardrails (ICAR-CRIDA & PJTSAU Standards):\n\n` +
        `1. **Wind Drift Threshold:** Never spray if wind speed exceeds 15 km/h. Droplets drift away from the target canopy and risk contamination.\n` +
        `2. **Rain Wash-off Window:** Require at least 4-6 hours of rain-free drying time for foliar uptake. Postpone spraying if rain probability exceeds 40%.\n` +
        `3. **Optimal Spray Hours:** Early morning (6:30 - 9:30 AM) or late afternoon (4:30 - 6:00 PM) when humidity is favorable and ambient temperature is below 32°C.\n\n` +
        `*Check your mandal's 7-Day Weather Spray Calendar in the Crop Disease module.*`;
    action = { type: "navigate", label: effectiveLang === "te" ? "వాతావరణ క్యాలెండర్ చూడండి" : "View Spray Calendar", href: "/disease" };
  }
  // 2. Paddy / Rice Inquiries
  else if (
    lowerQuery.includes("వరి") ||
    lowerQuery.includes("paddy") ||
    lowerQuery.includes("rice") ||
    lowerQuery.includes("గడ్డి") ||
    lowerQuery.includes("straw")
  ) {
    if (lowerQuery.includes("blast") || lowerQuery.includes("అగ్గి") || lowerQuery.includes("మచ్చ")) {
      reply = effectiveLang === "te"
        ? `వరి అగ్గి తెగులు (Leaf Blast) నివారణపై PJTSAU శాస్త్రీయ సిఫార్సులు:\n\n` +
          `1. **లక్షణాలు:** ఆకులపై కంటి ఆకారపు (స్పిండిల్) మచ్చలు, మధ్యలో బూడిద రంగు మరియు అంచులు గోధుమ రంగులో ఉంటాయి.\n` +
          `2. **సేంద్రియ నివారణ:** సూడోమోనాస్ ఫ్లోరోసెన్స్ @ 10 గ్రాములు లీటరు నీటికి కలిపి పిచికారీ చేయాలి. నత్రజని ఎరువులను ఒకేసారి కాకుండా 3 దఫాలుగా వేయాలి.\n` +
          `3. **రసాయన నివారణ (ఆమోదితం):** ట్రైసైక్లాజోల్ 75% WP @ 120-150 గ్రాములు ఎకరానికి 200 లీటర్ల నీటిలో కలిపి పిచికారీ చేయాలి. కనీసం 30 రోజుల వ్యవధి (PHI) పాటించాలి.\n` +
          `4. **వాతావరణ నియమం:** గాలి వేగం 15 కి.మీ/గం దాటినప్పుడు లేదా 4 గంటల్లో వర్ష సూచన ఉన్నప్పుడు పిచికారీ చేయకూడదు.\n\n` +
          `*సలహా: ఫోటో ద్వారా ఖచ్చితమైన విశ్లేషణ కోసం మన 'పంట వ్యాధులు' విభాగంలో ఆకు చిత్రాన్ని అప్‌లోడ్ చేయండి.*`
        : `Scientific Management of Rice Blast (PJTSAU & ICAR Protocol):\n\n` +
          `1. **Symptoms:** Elliptical spindle-shaped lesions with grayish-white centers and dark brown margins.\n` +
          `2. **Biological & Cultural:** Spray Pseudomonas fluorescens @ 10g/L water; avoid excess nitrogen by splitting doses.\n` +
          `3. **Approved Chemical:** Tricyclazole 75% WP @ 120-150 g/acre in 200 L water. Observe a mandatory 30-day Pre-Harvest Interval (PHI).\n` +
          `4. **Spray Safety:** Never spray if winds exceed 15 km/h or rain is expected within 4 hours.\n\n` +
          `*Tip: Upload a leaf photo to the Crop Disease tab for instant confirmation.*`;
      action = { type: "navigate", label: effectiveLang === "te" ? "పంట వ్యాధులకు వెళ్ళండి" : "Open Crop Disease", href: "/disease" };
    } else if (lowerQuery.includes("కలియదున్న") || lowerQuery.includes("incorporat") || lowerQuery.includes("నత్రజని") || lowerQuery.includes("nitrogen") || lowerQuery.includes("robbing")) {
      reply = effectiveLang === "te"
        ? `వరి గడ్డిని భూమిలో కలియదున్నేటప్పుడు (Rotavator Incorporation) పాటించవలసిన ముఖ్య నియమం:\n\n` +
          `⚠️ **నత్రజని లోపం హెచ్చరిక (Nitrogen Robbing):** వరి గడ్డిలో కార్బన్-నత్రజని నిష్పత్తి (C:N 80:1) ఎక్కువగా ఉంటుంది. దీనివల్ల నేలలోని సూక్ష్మజీవులు గడ్డిని కుళ్ళింపజేసే ప్రక్రియలో నేలలోని నత్రజనిని గ్రహిస్తాయి, తద్వారా తదుపరి పంటకు నత్రజని లోపం వస్తుంది.\n\n` +
          `✅ **పరిష్కారం:** రోటవేటర్‌తో దున్నే ముందు ఎకరానికి **30 నుండి 35 కిలోల యూరియా** లేదా డీకంపోజర్ ద్రావణాన్ని చల్లి నీరు పెట్టి దున్నాలి. ఇది 15-20 రోజుల్లో గడ్డిని సేంద్రియ ఎరువుగా మారుస్తుంది.\n\n` +
          `మీ పొలంలో ఎంత విస్తీర్ణంలో వరి కోశారు? ఆ వివరాలు చెబితే ఖచ్చితమైన యూరియా మరియు వ్యర్థాల పరిమాణాన్ని లెక్కిస్తాను.`
        : `Critical Advisory: Paddy Straw Soil Incorporation & Nitrogen Robbing:\n\n` +
          `⚠️ **Nitrogen Immobilization Warning:** Paddy straw possesses a wide C:N ratio (80:1). Soil decomposing microbes consume native soil nitrogen, causing temporary nitrogen starvation in the next crop.\n\n` +
          `✅ **Corrective Practice:** Broadcast **30-35 kg Urea/acre** (or microbial consortium) across the stubble prior to rotavator tilling under moist conditions. This accelerates decomposition and prevents nutrient lockup.\n\n` +
          `What is your field acreage? I can calculate your exact biomass and nutrient balancing requirements.`;
      action = { type: "navigate", label: effectiveLang === "te" ? "పరిమాణ గణన తెరవండి" : "Open Quantity Estimator", href: "/residue/estimate" };
    } else {
      reply = effectiveLang === "te"
        ? `వరి పంట వ్యర్థాల నిర్వహణపై మూడు అనుకూల పద్ధతులు:\n\n` +
          `1. **భూమిలో కలియదున్నడం:** సేంద్రియ కర్బనం తక్కువగా ఉన్న నేలలకు ఉత్తమం. 30-35 కిలోల యూరియాతో కలిపి రోటవేటర్‌తో దున్నాలి.\n` +
          `2. **నేలపై ఆచ్ఛాదన (Mulching):** హ్యాపీ సీడర్ ద్వారా తదుపరి పంటను విత్తుకుంటే 2-3 తడుల నీరు ఆదా అవుతుంది, కలుపు అణచివేయబడుతుంది.\n` +
          `3. **బేలింగ్ & మార్కెట్ విక్రయం:** తదుపరి పంటకు వ్యవధి తక్కువగా ఉంటే (<15 రోజులు), గడ్డిని బేల్స్ చేసి స్థానిక బయోమాస్ కొనుగోలుదారులకు టన్నుకు ₹1,800 - ₹2,200 కు అమ్ముకోవచ్చు.\n\n` +
          `మీరు ఎంత విస్తీర్ణంలో వరి కోశారు? వివరాలు తెలిపితే లభించే బయోమాస్ టన్నులను వెంటనే లెక్కిస్తాను.`
        : `Management Options for Paddy Straw (Zero-Burn Protocols):\n\n` +
          `1. **Soil Incorporation:** Excellent for low-carbon soils. Incorporate with 30-35 kg Urea/acre to avoid nitrogen robbing.\n` +
          `2. **Surface Mulching:** Retain standing stubble for zero-till sowing (Happy Seeder), saving 2-3 irrigations.\n` +
          `3. **Ex-situ Baling & Sale:** Supply baled straw to biomass energy or paper plants at ₹1,800 - ₹2,200/ton.\n\n` +
          `How many acres did you harvest? Share your acreage to estimate your exact tonnage.`;
      action = { type: "navigate", label: effectiveLang === "te" ? "పరిమాణ గణన తెరవండి" : "Calculate Tonnage", href: "/residue/estimate" };
    }
  }
  // 3. Cotton Stalk Management & Pink Bollworm
  else if (
    lowerQuery.includes("పత్తి") ||
    lowerQuery.includes("cotton") ||
    lowerQuery.includes("కట్టె") ||
    lowerQuery.includes("stalk") ||
    lowerQuery.includes("bollworm")
  ) {
    reply = effectiveLang === "te"
      ? `పత్తి కట్టె నిర్వహణపై వ్యవసాయ విశ్వవిద్యాలయ (PJTSAU) అత్యవసర హెచ్చరిక:\n\n` +
        `⚠️ **గులాబీ రంగు పురుగు (Pink Bollworm) నివారణ:** పత్తి కోత పూర్తయిన తర్వాత కట్టెలను ఎట్టిపరిస్థితుల్లోనూ పొలంలో అలాగే వదిలివేయకూడదు. పురుగు లార్వాలు కట్టెల లోపల నిద్రావస్థలో ఉండి వచ్చే సీజన్ పంటకు వ్యాపిస్తాయి.\n\n` +
        `✅ **సిఫార్సు చేసిన చర్యలు:**\n` +
        `1. ట్రాక్టర్ ష్రెడ్డర్ ద్వారా కట్టెలను చిన్న ముక్కలుగా చేసి పొలంలో కలియదున్నాలి, లేదా\n` +
        `2. బయోచార్ యూనిట్లకు లేదా బ్రిక్వెటింగ్ కేంద్రాలకు టన్నుకు ₹1,750 - ₹1,950 ధరతో సరఫరా చేయవచ్చు.\n\n` +
        `మీ పొలంలో పత్తి కట్టె ఎన్ని ఎకరాలలో అందుబాటులో ఉంది?`
      : `Crucial Agronomic Advisory for Cotton Stalks (ICAR Protocol):\n\n` +
        `⚠️ **Pink Bollworm (Pectinophora gossypiella) Threat:** Never leave standing cotton stalks post-harvest. Overwintering diapausing pupae shelter within stalk rinds and infestate next season's crop.\n\n` +
        `✅ **Recommended Actions:**\n` +
        `1. Shred stalks finely using a flail mower and incorporate into the soil, or\n` +
        `2. Bale and supply shredded stalks to verified biochar or briquetting plants at ₹1,750 - ₹1,950/ton.\n\n` +
        `How many acres of cotton stalks do you have available?`;
    action = { type: "navigate", label: effectiveLang === "te" ? "మార్కెట్లో కొనుగోలుదారులు" : "View Off-takers", href: "/marketplace" };
  }
  // 4. Crop Disease & Pest Management
  else if (
    lowerQuery.includes("తెగులు") ||
    lowerQuery.includes("వ్యాధి") ||
    lowerQuery.includes("disease") ||
    lowerQuery.includes("pest") ||
    lowerQuery.includes("పురుగు") ||
    lowerQuery.includes("ముడుత") ||
    lowerQuery.includes("మచ్చ") ||
    lowerQuery.includes("కుళ్లు")
  ) {
    if (lowerQuery.includes("మిర్చి") || lowerQuery.includes("chilli") || lowerQuery.includes("anthracnose") || lowerQuery.includes("కొమ్మ ఎండు")) {
      reply = effectiveLang === "te"
        ? `మిరప కొమ్మ ఎండు & కాయ కుళ్లు (Anthracnose / Fruit Rot) నివారణ:\n\n` +
          `1. **లక్షణాలు:** పండిన కాయలపై గుండ్రటి గుంటల వంటి మచ్చలు, కొమ్మలు పైనుండి కిందికి ఎండిపోవడం.\n` +
          `2. **నివారణ చర్యలు:** వ్యాధిగ్రస్థ కొమ్మలను తుంచి కాల్చివేయాలి. డ్రిప్ పద్ధతిని వాడాలి.\n` +
          `3. **ఆమోదిత మందులు:** అజోక్సిస్ట్రోబిన్ + డైఫెనోకోనజోల్ @ 200 మి.లీ / ఎకరానికి (200 లీటర్ల నీటిలో) లేదా కాపర్ ఆక్సిక్లోరైడ్ 50% WP @ 500 గ్రా/ఎకరానికి పిచికారీ చేయాలి. కనీసం 7 రోజుల వ్యవధి (PHI) పాటించాలి.\n\n` +
          `*హెచ్చరిక: వర్షం వచ్చే సూచన ఉన్నప్పుడు పిచికారీ చేయకూడదు.*`
        : `Management of Chilli Anthracnose & Fruit Rot (Dieback):\n\n` +
          `1. **Symptoms:** Sunken circular lesions on ripe pods and necrotic dieback of twigs progressing downwards.\n` +
          `2. **Sanitation:** Prune and destroy dried twigs; minimize foliage wetting.\n` +
          `3. **Approved Fungicides:** Azoxystrobin + Difenoconazole @ 200 ml/acre in 200 L water, or Copper Oxychloride 50% WP @ 500 g/acre. Pre-Harvest Interval (PHI): 7 days.\n\n` +
          `*Precaution: Ensure 4-6 hours rain-free drying window.*`;
    } else if (lowerQuery.includes("టమాటా") || lowerQuery.includes("tomato") || lowerQuery.includes("early blight")) {
      reply = effectiveLang === "te"
        ? `టమాటా ఆకు మాడ తెగులు (Early Blight) నివారణ:\n\n` +
          `1. **లక్షణాలు:** ఆకులపై లక్ష్యపు పలక (టార్గెట్ బోర్డ్) వంటి ఏకకేంద్ర వలయాలతో కూడిన ముదురు గోధుమ మచ్చలు.\n` +
          `2. **నివారణ మందులు:** మ్యాంకోజెబ్ 75% WP @ 600 గ్రాములు లేదా క్లోరోథలోనిల్ 75% WP @ 400 గ్రాములు ఎకరానికి 200 లీటర్ల నీటిలో కలిపి పిచికారీ చేయాలి.\n` +
          `3. కనీసం 7 రోజుల PHI వ్యవధి పాటించాలి. ఉదయం వేళల్లో పిచికారీ చేయడం ఉత్తమం.`
        : `Management of Tomato Early Blight (Alternaria solani):\n\n` +
          `1. **Symptoms:** Dark brown concentric target-board rings on mature lower leaves.\n` +
          `2. **Approved Fungicides:** Mancozeb 75% WP @ 600 g/acre or Chlorothalonil 75% WP @ 400 g/acre in 200 L water.\n` +
          `3. Maintain 7-day PHI and spray during calm morning hours.`;
    } else {
      reply = effectiveLang === "te"
        ? `మీ పంటలో ఏ భాగంపై (ఆకులు, కాండం, కాయలు) సమస్య కనిపిస్తోంది? అలాగే మీరు ఏ పంట సాగు చేస్తున్నారు (వరి, పత్తి, మిరప, లేదా టమాటా)?\n\n` +
          `ఈ వివరాలు తెలిపితే సరియైన నివారణ మందు మరియు మోతాదును సూచించగలను. లేదా మన 'పంట వ్యాధులు' విభాగంలో ఆకు ఫోటోను అప్‌లోడ్ చేసి క్షణాల్లో ఖచ్చితమైన విశ్లేషణను పొందవచ్చు.\n\n` +
          `*గమనిక: రోగ లక్షణాలు అస్పష్టంగా ఉన్నప్పుడు మార్కెట్ మందులు వాడకూడదు. స్థానిక మండల వ్యవసాయ అధికారి (MAO) లేదా కిసాన్ కాల్ సెంటర్ (1800-180-1551) ను సంప్రదించండి.*`
        : `Which crop are you cultivating (Paddy, Cotton, Chilli, or Tomato), and which plant part shows symptoms (leaf spots, wilting, or fruit rot)?\n\n` +
          `Please share these details so I can provide the exact approved chemical or biological dosage. You can also upload a leaf photo in our Crop Disease tab for instant screening.\n\n` +
          `*Safety Note: Never apply unverified chemicals on uncertain symptoms. For ambiguous cases, consult your Mandal Agricultural Officer (MAO) or the Toll-Free Kisan Helpline (1800-180-1551).*`;
    }
    action = { type: "navigate", label: effectiveLang === "te" ? "పంట వ్యాధుల విశ్లేషణ తెరవండి" : "Open Disease Screening", href: "/disease" };
  }
  // 5. Weather & Spraying Safety
  else if (
    lowerQuery.includes("పిచికారీ") ||
    lowerQuery.includes("spray") ||
    lowerQuery.includes("weather") ||
    lowerQuery.includes("వాతావరణం") ||
    lowerQuery.includes("గాలి") ||
    lowerQuery.includes("wind") ||
    lowerQuery.includes("వర్షం") ||
    lowerQuery.includes("rain")
  ) {
    reply = effectiveLang === "te"
      ? `శాస్త్రీయ వాతావరణ పిచికారీ నిబంధనలు (PJTSAU & ICAR-CRIDA):\n\n` +
        `1. **గాలి వేగం పరిమితి (Wind Drift):** గాలి వేగం గంటకు 15 కిలోమీటర్ల కంటే ఎక్కువ ఉన్నప్పుడు పిచికారీ చేయకూడదు. మందు కొట్టుకుపోయి వృథా కావడమే కాక సమీప పంటలు, పశువులకు ప్రమాదం కలిగిస్తుంది.\n` +
        `2. **వర్షం ప్రమాదం (Wash-off):** పిచికారీ చేసిన తర్వాత కనీసం 4-6 గంటల పాటు వర్షం పడకుండా ఉండాలి. వర్ష సూచన 40% కంటే ఎక్కువ ఉంటే పిచికారీ వాయిదా వేయాలి.\n` +
        `3. **సరైన సమయం:** ఉదయం 6:30 నుండి 9:30 వరకు లేదా సాయంత్రం 4:30 నుండి 6:00 వరకు ఉత్తమం. ఉష్ణోగ్రత 32°C దాటినప్పుడు ఆకులు మాడిపోయే ప్రమాదం ఉంది.\n\n` +
        `*మీ ప్రాంతానికి సంబంధించిన 7-రోజుల వాతావరణ పిచికారీ క్యాలెండర్‌ను 'పంట వ్యాధులు' ట్యాబ్‌లో పరిశీలించవచ్చు.*`
      : `Weather-Aware Spraying Guardrails (ICAR-CRIDA & PJTSAU Standards):\n\n` +
        `1. **Wind Drift Threshold:** Never spray if wind speed exceeds 15 km/h. Droplets drift away from the target canopy and risk contamination.\n` +
        `2. **Rain Wash-off Window:** Require at least 4-6 hours of rain-free drying time for foliar uptake. Postpone spraying if rain probability exceeds 40%.\n` +
        `3. **Optimal Spray Hours:** Early morning (6:30 - 9:30 AM) or late afternoon (4:30 - 6:00 PM) when humidity is favorable and ambient temperature is below 32°C.\n\n` +
        `*Check your mandal's 7-Day Weather Spray Calendar in the Crop Disease module.*`;
    action = { type: "navigate", label: effectiveLang === "te" ? "వాతావరణ క్యాలెండర్ చూడండి" : "View Spray Calendar", href: "/disease" };
  }
  // 6. Marketplace, Buyers & Orders
  else if (
    lowerQuery.includes("మార్కెట్") ||
    lowerQuery.includes("market") ||
    lowerQuery.includes("కొనుగోలుదారు") ||
    lowerQuery.includes("buyer") ||
    lowerQuery.includes("ధర") ||
    lowerQuery.includes("price") ||
    lowerQuery.includes("order") ||
    lowerQuery.includes("ఆర్డర్")
  ) {
    if (lowerQuery.includes("order") || lowerQuery.includes("ఆర్డర్") || lowerQuery.includes("లారీ") || lowerQuery.includes("truck")) {
      reply = effectiveLang === "te"
        ? `ప్రస్తుత ఆర్డర్లు & రవాణా వివరాలు:\n\n` +
          `- యాక్టివ్ ఆర్డర్: #ORD-2026-901 (వరి గడ్డి బేల్స్ 10.0 టన్నులు @ ₹1,950/టన్ను).\n` +
          `- కొనుగోలుదారు: కాకతీయ గ్రీన్ బయో-ఎనర్జీ లిమిటెడ్.\n` +
          `- ప్రస్తుత స్థితి: రవాణా వాహనం TS 10 UB 4821 కేటాయించబడింది. ధర్మకాంటా వద్ద తూకం వేసిన తర్వాత తుది రసీదు అప్‌లోడ్ చేయబడుతుంది.\n\n` +
          `*ఆర్డర్లు & రవాణా విభాగంలో పూర్తి ట్రాకింగ్ మరియు వేబిల్ రికార్డులను చూడవచ్చు.*`
        : `Active Order & Transport Status:\n\n` +
          `- Order ID: #ORD-2026-901 (Paddy Straw Round Bales, 10.0 Tons @ ₹1,950/Ton).\n` +
          `- Buyer: Kakatiya Green Bio-Energy Ltd.\n` +
          `- Status: Transport vehicle TS 10 UB 4821 assigned. Weighbridge slip certification pending pickup.\n\n` +
          `*View full contract and live collection steps in Orders & Logistics.*`;
      action = { type: "navigate", label: effectiveLang === "te" ? "ఆర్డర్ల వివరాలు చూడండి" : "View Orders", href: "/marketplace/orders" };
    } else {
      reply = effectiveLang === "te"
        ? `తెలంగాణ బయోమాస్ మార్కెట్‌ప్లేస్ ముఖ్యాంశాలు:\n\n` +
          `- ప్రస్తుతం **${activeListingsCount} ధృవీకరించిన పంట వ్యర్థాల లాట్లు** అందుబాటులో ఉన్నాయి.\n` +
          `- ధృవీకరించిన కొనుగోలుదారులు: కాకతీయ గ్రీన్ బయో-ఎనర్జీ (సిద్దిపేట), ఎనుమాముల బయో-పెల్లెట్ ప్లాంట్ (వరంగల్), మరియు ఖమ్మం బయోఫ్యూయెల్స్.\n` +
          `- సగటు ధరలు: వరి గడ్డి బేల్స్ ₹1,850 - ₹2,100/టన్ను; పత్తి కట్టె ₹1,750 - ₹1,950/టన్ను; మొక్కజొన్న చొప్ప ₹1,650 - ₹1,850/టన్ను.\n` +
          `- ఆర్డర్ ఖరారయ్యే వరకు రైతుల వ్యక్తిగత ఫోన్ నంబర్లు మరియు పొలం సర్వే నంబర్లు గోప్యంగా ఉంచబడతాయి.\n\n` +
          `మీ పంట వ్యర్థాలను అమ్మడానికి కొత్త లిస్టింగ్ సృష్టించాలనుకుంటున్నారా?`
        : `Telangana Biomass Marketplace Highlights:\n\n` +
          `- Currently **${activeListingsCount} verified farm residue listings** available.\n` +
          `- Active Industrial Buyers: Kakatiya Green Bio-Energy, Enumamula Bio-Pellet Facility, and Khammam Biofuels.\n` +
          `- Farmgate Benchmarks: Paddy Straw Round Bales ₹1,850 - ₹2,100/Ton; Shredded Cotton Stalks ₹1,750 - ₹1,950/Ton; Maize Stover ₹1,650 - ₹1,850/Ton.\n` +
          `- Farmer contact and survey numbers remain privacy-protected until contracts are mutually confirmed.\n\n` +
          `Would you like to browse active listings or create a new listing for your harvest?`;
      action = { type: "navigate", label: effectiveLang === "te" ? "మార్కెట్‌ప్లేస్ తెరవండి" : "Open Marketplace", href: "/marketplace" };
    }
  }
  // 7. Quantity Estimation
  else if (
    lowerQuery.includes("పరిమాణం") ||
    lowerQuery.includes("ఎంత గడ్డి") ||
    lowerQuery.includes("estimate") ||
    lowerQuery.includes("tonnage") ||
    lowerQuery.includes("rpr") ||
    lowerQuery.includes("లెక్కించ")
  ) {
    reply = effectiveLang === "te"
      ? `హరితమిళలో పంట వ్యర్థాల పరిమాణాన్ని 4 సులభమైన దశలలో లెక్కిస్తాము (ICAR RPR సూత్రం ప్రకారం):\n\n` +
        `1. **పంట రకం:** వరి, పత్తి, మొక్కజొన్న, గోధుమ, లేదా కందులు.\n` +
        `2. **పొలం విస్తీర్ణం:** ఎన్ని ఎకరాలలో కోత కోశారు.\n` +
        `3. **ధాన్యం దిగుబడి:** ఎకరాకు వచ్చిన దిగుబడి (క్వింటాళ్లలో).\n` +
        `4. **కోత పద్ధతి:** కంబైన్ హార్వెస్టర్ (సాధారణ / SMS) లేదా చేతితో కొడవలి కోత.\n\n` +
        `ఈ వివరాలు నమోదు చేయగానే మీ పొలంలోని నికర పొడి బయోమాస్ టన్నులు మరియు అనిశ్చితి పరిధిని వెంటనే లెక్కిస్తాము. వాయిస్ సపోర్ట్ కూడా అందుబాటులో ఉంది.`
      : `Harvest Residue Quantity Estimation (Verified ICAR Formulas):\n\n` +
        `Our 4-step conversational estimator calculates dry biomass tonnage using standard Residue-to-Product Ratios (RPR):\n` +
        `1. Harvested Crop Type (Paddy, Cotton, Maize, Wheat, Pulses)\n` +
        `2. Total Harvested Land Area (in Acres)\n` +
        `3. Grain Yield per Acre (in Quintals)\n` +
        `4. Harvesting Method (Combine Harvester standard/SMS or Manual Sickle)\n\n` +
        `Includes read-aloud voice speaker support in Telugu and English.`;
    action = { type: "navigate", label: effectiveLang === "te" ? "పరిమాణ గణన ప్రారంభించండి" : "Open Quantity Estimator", href: "/residue/estimate" };
  }
  // 8. Soil Health & Carbon
  else if (
    lowerQuery.includes("నేల") ||
    lowerQuery.includes("soil") ||
    lowerQuery.includes("carbon") ||
    lowerQuery.includes("కర్బనం")
  ) {
    reply = effectiveLang === "te"
      ? `తెలంగాణ నేలల్లో సేంద్రియ కర్బనం (Soil Organic Carbon - SOC) పెంపుదల:\n\n` +
        `- తెలంగాణ దక్కన్ పీఠభూమి నేలల్లో సేంద్రియ కర్బనం సగటున 0.35% నుండి 0.50% వరకు మాత్రమే ఉంటుంది. నాణ్యమైన దిగుబడులకు కనీసం 0.75% ఉండాలి.\n` +
        `- పంట వ్యర్థాలను తగులబెట్టకుండా పొలంలో కలపడం వల్ల ఎకరానికి 300-400 కిలోల స్థిర సేంద్రియ కర్బనం నేలకు చేరి, తేమను నిలిపి ఉంచే శక్తి 15-20% పెరుగుతుంది.\n` +
        `- మీ నేల పరీక్ష ఫలితాలను నమోదు చేసి ఖచ్చితమైన ఎరువుల ప్రణాళికను చూడడానికి 'నేల ఆరోగ్యం' విభాగాన్ని ఉపయోగించండి.`
      : `Soil Organic Carbon (SOC) Improvement in Telangana:\n\n` +
        `- Regional soils frequently register low SOC (0.35% - 0.50%). A resilient topsoil requires >0.75% SOC.\n` +
        `- Retaining and incorporating crop residue returns 300-400 kg of humic organic carbon per acre, increasing water-holding capacity by up to 20%.\n` +
        `- Visit our Soil Health module to record soil test parameters and generate balanced fertilizer schedules.`;
    action = { type: "navigate", label: effectiveLang === "te" ? "నేల ఆరోగ్యం తెరవండి" : "Open Soil Health", href: "/soil" };
  }
  // 9. Environmental Impact & Telangana Totals
  else if (
    lowerQuery.includes("impact") ||
    lowerQuery.includes("emissions") ||
    lowerQuery.includes("పర్యావరణ") ||
    lowerQuery.includes("గ్రాఫ్") ||
    lowerQuery.includes("ఉద్గార")
  ) {
    reply = effectiveLang === "te"
      ? `హరితమిళ పర్యావరణ ప్రభావ నివేదిక (తెలంగాణ రాష్ట్ర పరిధి మాత్రమే):\n\n` +
        `- తగులబెట్టకుండా నివారించిన గ్రీన్‌హౌస్ ఉద్గారాలు (CO₂e), పొగ నివారణ (PM2.5), మరియు నేలలో స్థిరీకరించిన సేంద్రియ కర్బనం వివరాలను సంవత్సరాల వారీ గ్రాఫ్‌లో చూడవచ్చు.\n` +
        `- అన్ని లెక్కలు ధర్మకాంటా రసీదులు మరియు CPCB 2020 / IPCC నిబంధనల ప్రకారం ధృవీకరించబడ్డాయి.\n` +
        `- రికార్డులు లేని సంవత్సరాలు సున్నాగా చూపబడకుండా లభ్యం కాలేదు అని స్పష్టంగా గుర్తించబడతాయి.`
      : `Telangana Environmental Impact Reporting:\n\n` +
        `- Measures avoided greenhouse gas emissions (CO₂e), particulate smoke prevention (PM2.5), and sequestered soil carbon across Telangana districts.\n` +
        `- All figures are derived from verified agro weighbridge slips and CPCB / IPCC Tier-1 coefficients.\n` +
        `- The interactive year-by-year graph lets you toggle between CO₂e, smoke PM2.5, and soil carbon. Missing years are clearly identified as unavailable.`;
    action = { type: "navigate", label: effectiveLang === "te" ? "ప్రభావ గ్రాఫ్ చూడండి" : "View Impact Graph", href: "/impact" };
  }
  // 10. Default Respectful Greeting
  else {
    reply = effectiveLang === "te"
      ? `నమస్కారం! నేను రైతు మిత్రను — హరితమిళ వేదిక యొక్క డిజిటల్ వ్యవసాయ సహాయకుడిని.\n\n` +
        `నేను మీకు ఈ క్రింది అంశాలలో ఖచ్చితంగా సహాయపడగలను:\n` +
        `1. **పంట వ్యాధుల గుర్తింపు & మందులు:** ఆకు మచ్చలు, తెగుళ్లు, PJTSAU ఆమోదిత మందులు మరియు సురక్షిత మోతాదులు.\n` +
        `2. **వాతావరణ పిచికారీ మార్గదర్శకాలు:** గాలి వేగం మరియు వర్షం ఆధారంగా పిచికారీ చేయడానికి అనుకూల సమయం.\n` +
        `3. **పంట వ్యర్థాల గణన & విక్రయం:** వరి గడ్డి, పత్తి కట్టెల టన్నుల లెక్కింపు మరియు ధృవీకరించిన కొనుగోలుదారులు.\n` +
        `4. **పోర్టల్ మార్గదర్శకత్వం:** కొనుగోలుదారు పోర్టల్, ఆర్డర్ల నిర్వహణ లేదా నేల ఆరోగ్యం విభాగాలకు నేరుగా నావిగేషన్.\n\n` +
        `మీకు ఏ పంటపై లేదా ఏ విషయంపై సహాయం కావాలి?`
      : `Namaskaram! I am Rythu Mithra, your HarithaMila agronomy and platform assistant.\n\n` +
        `I can assist you with:\n` +
        `1. **Crop Disease Screening & Approved Sprays:** Leaf blast, blight, curl virus, dosages, and PHI safety.\n` +
        `2. **Weather-Aware Spray Advisory:** Drift thresholds (<15 km/h) and rain-free drying windows.\n` +
        `3. **Residue Management & Biomass Sales:** Estimating straw tonnage and connecting with verified buyers.\n` +
        `4. **Platform Navigation:** Direct access to Buyer Portal, Orders, Soil Health, or Impact modules.\n\n` +
        `What question or task can I assist you with today?`;
  }

  return {
    reply,
    action,
    provider: "HarithaMila Verified Agronomy Engine",
    language: effectiveLang,
  };
}
