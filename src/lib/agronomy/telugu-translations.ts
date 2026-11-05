/**
 * Regional Language Localization System: Telugu (తెలుగు) & English
 * Cultural grounding for Telangana and Andhra Pradesh farmers
 */

export type SupportedLanguage = "te" | "en";

export const DICTIONARY: Record<string, { te: string; en: string }> = {
  // App Core
  appName: {
    te: "కృషి సంరక్షణ (KrishiSanrakshan)",
    en: "KrishiSanrakshan",
  },
  appTagline: {
    te: "పంట వ్యర్థాల సమగ్ర నిర్వహణ & నేల ఆరోగ్య వేదిక",
    en: "Smart Crop Residue Management & Soil Health Platform",
  },

  // Navigation
  navHome: { te: "ప్రధాన పేజీ", en: "Home" },
  navIdentify: { te: "వ్యర్థాల గుర్తింపు", en: "Identify Residue" },
  navEstimate: { te: "పరిమాణం & గణన", en: "Quantity Estimate" },
  navRecommendations: { te: "నేల ఆధారిత సలహాలు", en: "Soil Recommendations" },
  navValue: { te: "విలువ & ప్రణాళిక", en: "Value & Allocation" },
  navMarketplace: { te: "మార్కెట్ & కొనుగోలుదారులు", en: "Marketplace" },
  navOrders: { te: "ఆర్డర్లు & సేకరణ", en: "Orders & Collection" },
  navSoil: { te: "నేల ఆరోగ్యం", en: "Soil Health" },
  navImpact: { te: "పర్యావరణ ప్రభావం", en: "Environmental Impact" },
  navAssistant: { te: "రైతు మిత్ర (AI సలహాదారు)", en: "Rythu Mithra (AI Assistant)" },

  // User Roles
  roleFarmer: { te: "రైతు", en: "Farmer" },
  roleBuyer: { te: "కొనుగోలుదారు / పరిశ్రమ", en: "Buyer / Industry" },
  roleAgronomist: { te: "వ్యవసాయ శాస్త్రవేత్త", en: "Agronomist / Expert" },

  // Core Journey Steps
  stepIdentify: { te: "1. గుర్తించు", en: "1. Identify" },
  stepUnderstand: { te: "2. తెలుసుకో", en: "2. Understand" },
  stepCompare: { te: "3. సరిపోల్చు", en: "3. Compare" },
  stepDecide: { te: "4. వాడు లేదా అమ్ము", en: "4. Reuse or Sell" },
  stepCoordinate: { te: "5. సమన్వయం", en: "5. Coordinate" },
  stepRecord: { te: "6. నమోదు", en: "6. Record" },
  stepTrack: { te: "7. పర్యవేక్షించు", en: "7. Track" },

  // Residue Types
  cropPaddy: { te: "వరి (వరి గడ్డి / కొయ్యలు)", en: "Paddy (Rice Straw/Stubble)" },
  cropCotton: { te: "పత్తి (పత్తి కట్టె / మోళ్లు)", en: "Cotton (Stalks/Residue)" },
  cropMaize: { te: "మొక్కజొన్న (చొప్ప / పిప్పి)", en: "Maize (Corn Stover)" },
  cropWheat: { te: "గోధుమ (గోధుమ గడ్డి)", en: "Wheat (Straw)" },
  cropSugarcane: { te: "చెరకు (ఆకు / తలపులు)", en: "Sugarcane (Trash)" },
  cropPulses: { te: "కందులు / పప్పుధాన్యాలు", en: "Pulses / Pigeonpea Haulms" },

  // Residue Actions
  actionMulch: { te: "నేలపై ఆచ్ఛాదన (మల్చింగ్)", en: "In-Situ Surface Mulch" },
  actionIncorporate: { te: "భూమిలో కలియదున్నడం", en: "Soil Incorporation (Rotavator)" },
  actionCompost: { te: "సేంద్రియ ఎరువు తయారీ", en: "On-Farm Composting" },
  actionBiochar: { te: "సేంద్రియ బొగ్గు (బయోచార్)", en: "Pyrolysis Biochar" },
  actionSale: { te: "పరిశ్రమలకు విక్రయం", en: "Ex-Situ Surplus Sale" },

  // Forms
  formBaledRound: { te: "గుండ్రని బేల్స్ (కట్టలు)", en: "Round Bales" },
  formBaledSquare: { te: "చతురస్ర బేల్స్ (కట్టలు)", en: "Square Bales" },
  formLoose: { te: "వదులుగా ఉన్న గడ్డి", en: "Loose Chopped" },
  formStanding: { te: "పొలంలో ఉన్న మొద్దులు / కొయ్యలు", en: "Standing Stubble" },

  // Soil Parameters
  paramPh: { te: "నేల పి.హెచ్ (pH - ఉదజని సూచిక)", en: "Soil pH (Reaction)" },
  paramOc: { te: "సేంద్రియ కర్బనం (Organic Carbon %)", en: "Organic Carbon (OC %)" },
  paramN: { te: "లభ్య నత్రజని (Available Nitrogen)", en: "Available Nitrogen (N kg/ha)" },
  paramP: { te: "లభ్య భాస్వరం (Available Phosphorus)", en: "Available Phosphorus (P kg/ha)" },
  paramK: { te: "లభ్య పొటాష్ (Available Potassium)", en: "Available Potassium (K kg/ha)" },
  paramEc: { te: "విద్యుత్ వాహకత (EC - లవణీయత)", en: "Electrical Conductivity (EC dS/m)" },

  // Privacy & Safety
  privacyNotice: {
    te: "గోప్యతా భద్రత: కొనుగోలు అభ్యర్థన ఖరారయ్యే వరకు మీ సర్వే నంబర్ మరియు ఖచ్చితమైన జీపీఎస్ స్థానం బహిర్గతం చేయబడదు.",
    en: "Privacy Protected: Exact GPS coordinates and farm survey numbers remain hidden until a purchase request is confirmed.",
  },
  demoDataNotice: {
    te: "గమనిక: ఈ కొనుగోలుదారులు మరియు ధరల వివరాలు పరిశీలనార్థం (డెమో/సిమ్యులేటెడ్) ఉంచబడ్డాయి.",
    en: "Notice: Synthetic buyers, prices, and records are labeled as demo/simulated for platform evaluation.",
  },
  burnFreeBadge: {
    te: "పొగ రహిత స్వచ్ఛమైన వ్యవసాయం",
    en: "Zero-Burning Verified Farm",
  },

  // Units & Currency
  tons: { te: "టన్నులు", en: "Tons" },
  acres: { te: "ఎకరాలు", en: "Acres" },
  rupees: { te: "రూ.", en: "₹" },
  perTon: { te: "టన్నుకు", en: "per ton" },
  perAcre: { te: "ఎకరానికి", en: "per acre" },
};

export function t(key: string, lang: SupportedLanguage = "te"): string {
  if (DICTIONARY[key]) {
    return DICTIONARY[key][lang] || DICTIONARY[key].en;
  }
  return key;
}
