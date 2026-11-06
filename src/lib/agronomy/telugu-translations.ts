/**
 * Regional Language Localization System: Telugu (తెలుగు) & English
 * Cultural grounding for Telangana and Andhra Pradesh farmers
 */

export type SupportedLanguage = "te" | "en";

export const DICTIONARY: Record<string, { te: string; en: string }> = {
  // App Core
  appName: {
    te: "హరితమిల (HarithaMila)",
    en: "HarithaMila",
  },
  appTagline: {
    te: "పంట వ్యర్థాల సమగ్ర నిర్వహణ & నేల ఆరోగ్య వేదిక",
    en: "Smart Crop Residue Management & Soil Health Platform",
  },

  // Navigation
  navHome: { te: "ప్రధాన పేజీ", en: "Home" },
  homeButton: { te: "హోమ్", en: "Home" },
  navDisease: { te: "పంట రక్షణ", en: "Crop Disease" },
  navResidue: { te: "పంట వ్యర్థాలు", en: "Crop Residue" },
  navBuyer: { te: "కొనుగోలుదారు పోర్టల్", en: "Buyer Portal" },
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
  roleFarmer: { te: "రైతు పోర్టల్", en: "Farmer Portal" },
  roleBuyer: { te: "కొనుగోలుదారు పోర్టల్", en: "Buyer Portal" },
  roleAgronomist: { te: "వ్యవసాయ శాస్త్రవేత్త", en: "Agronomist / Expert" },

  // Core Journey Steps
  stepIdentify: { te: "1. గుర్తించు", en: "1. Identify" },
  stepUnderstand: { te: "2. తెలుసుకో", en: "2. Understand" },
  stepCompare: { te: "3. సరిపోల్చు", en: "3. Compare" },
  stepDecide: { te: "4. వాడు లేదా అమ్ము", en: "4. Reuse or Sell" },
  stepCoordinate: { te: "5. సమన్వయం", en: "5. Coordinate" },
  stepRecord: { te: "6. నమోదు", en: "6. Record" },
  stepTrack: { te: "7. పర్యవేక్షించు", en: "7. Track" },

  // Residue & Crop Types
  cropPaddy: { te: "వరి (వరి గడ్డి / కొయ్యలు)", en: "Paddy (Rice Straw/Stubble)" },
  cropCotton: { te: "పత్తి (పత్తి కట్టె / మోళ్లు)", en: "Cotton (Stalks/Residue)" },
  cropMaize: { te: "మొక్కజొన్న (చొప్ప / పిప్పి)", en: "Maize (Corn Stover)" },
  cropWheat: { te: "గోధుమ (గోధుమ గడ్డి)", en: "Wheat (Straw)" },
  cropSugarcane: { te: "చెరకు (ఆకు / తలపులు)", en: "Sugarcane (Trash)" },
  cropPulses: { te: "కందులు / పప్పుధాన్యాలు", en: "Pulses / Pigeonpea Haulms" },
  cropTomato: { te: "టమాటా (ఆకులు / కాయలు)", en: "Tomato (Leaves / Fruit)" },
  cropChilli: { te: "మిర్చి (మిరప కాయలు / మొక్కలు)", en: "Chilli (Fruit / Plants)" },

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

  // Disease Module Terms
  diseaseHeading: { te: "పంట తెగుళ్ల గుర్తింపు & శాస్త్రీయ నివారణ", en: "Crop Disease Diagnosis & Weather-Aware Guidance" },
  diseaseSubheading: {
    te: "ఆకులు మరియు పంట భాగాల ఫోటో ఆధారంగా శాస్త్రీయ వ్యాధి గుర్తింపు. PJTSAU నివారణ పద్ధతులు మరియు వాతావరణ పిచికారీ సూచనలు.",
    en: "Scientifically grounded visual screening for leaf and crop symptoms under PJTSAU standards. Includes weather-safe spraying windows."
  },
  tabDiagnosis: { te: "1. ఫోటో విశ్లేషణ", en: "1. Photo Diagnosis" },
  tabTreatment: { te: "2. సస్యరక్షణ చర్యలు", en: "2. Treatment & IPM" },
  tabWeather: { te: "3. పిచికారీ క్యాలెండర్", en: "3. 7-Day Spray Window" },
  tabMarkets: { te: "4. సమీప మార్కెట్లు", en: "4. Nearby Produce Mandis" },
  uploadCardTitle: { te: "పంట లేదా ఆకు ఫోటోను అప్‌లోడ్ చేయండి", en: "Upload Affected Crop or Leaf Photo" },
  browseFilesBtn: { te: "ఫోటోను ఎంచుకోండి", en: "Browse Files" },
  selectCropLabel: { te: "లక్ష్య పంటను ఎంచుకోండి:", en: "Select Target Crop:" },
  viewTreatmentBtn: { te: "నివారణ ప్రణాళిక చూడండి", en: "View Treatment Plan" },
  sprayWeatherBtn: { te: "పిచికారీ వాతావరణం", en: "Spray Weather" },
  confirmDiagnosisBtn: { te: "లక్షణాలను నిర్ధారించండి", en: "Confirm Diagnosis" },
  confirmedBadge: { te: "నిర్ధారించబడింది ✓", en: "Confirmed ✓" },
  preliminaryBadge: { te: "ప్రాథమిక పరిశీలన (రైతు నిర్ధారణ అవసరం)", en: "Preliminary Screening (Farmer Confirmation Required)" },
  testSampleTitle: { te: "పరీక్షించడానికి నమూనా ఫోటోలు:", en: "Test Sample Photos:" },
  testSampleBtn: { te: "నమూనా పరీక్షించండి", en: "Test Sample" },
  noDiagnosisPrompt: {
    te: "ఇంకా ఫోటో విశ్లేషించలేదు. మీ పంట ఆకు ఫోటోను అప్‌లోడ్ చేయండి లేదా క్రింది నమూనాను ఎంచుకోండి.",
    en: "No diagnosis yet. Upload a leaf photo or pick a sample below to diagnose."
  },

  // Environmental Impact Terms
  impactHeading: { te: "తెలంగాణ వార్షిక ఉద్గారాల నివేదిక", en: "Telangana Annual Environmental Accounting" },
  impactSubheading: {
    te: "తెలంగాణ జిల్లాల వారీగా పంట వ్యర్థాలను కాల్చకుండా నివారించడం ద్వారా ఆదా అయిన గ్రీన్‌హౌస్ వాయువులు మరియు పీఎమ్ 2.5 వివరాలు.",
    en: "District-level annual avoided greenhouse gas emissions and PM2.5 smoke reductions across Telangana agricultural hubs."
  },
  selectedYearLabel: { te: "నివేదిక సంవత్సరం:", en: "Reporting Year:" },
  stateScopeBadge: { te: "పరిధి: తెలంగాణ రాష్ట్రం మాత్రమే", en: "Scope: Telangana State Only" },
  allStages: { te: "అన్ని దశలు", en: "All Stages" },
  confirmedDispatch: { te: "ధృవీకరించిన రవాణా (Weighbridge Verified)", en: "Confirmed Dispatch" },
  plannedIntent: { te: "ప్రణాళికాబద్ధ ఉద్దేశం (Rythu Vedika Schedule)", en: "Planned Intent" },
  listedPotential: { te: "అందుబాటులో ఉన్న బయోమాస్ (Marketplace)", en: "Listed Potential" },
  stageAndStatus: { te: "దశ & స్థితి", en: "Stage & Status" },
  districtResidueBatch: { te: "తెలంగాణ జిల్లా & బ్యాచ్", en: "Telangana District & Batch" },
  quantityCol: { te: "పరిమాణం", en: "Quantity" },
  avoidedCo2eCol: { te: "ఆదా అయిన CO₂e", en: "Avoided CO₂e" },
  avoidedPm25Col: { te: "ఆదా అయిన PM2.5", en: "Avoided PM2.5" },
  soilCarbonCol: { te: "నేల కర్బనం", en: "Soil Carbon" },
  auditEvidenceCol: { te: "ఆడిట్ ఆధారం", en: "Audit Evidence" },
  avoidedGhgCard: { te: "ఆదా అయిన ఉద్గారాలు", en: "Avoided GHG" },
  avoidedSmokeCard: { te: "కాలుష్య నివారణ", en: "Avoided Smoke" },
  carbonSequesteredCard: { te: "నేలలో స్థిరీకరించిన కర్బనం", en: "Carbon Sequestered" },
  equivalentOffsetCard: { te: "సరిసమాన ప్రభావం", en: "Equivalent Offset" },
  displayingLedgers: { te: "తెలంగాణ రాష్ట్ర ధృవీకృత రికార్డులు ప్రదర్శించబడుతున్నాయి", en: "Displaying verified Telangana state impact ledger records" },
  noRecordsForYear: { te: "ఎంచుకున్న సంవత్సరానికి తెలంగాణ రికార్డులు ఏవీ లేవు.", en: "No verified Telangana records found for this year and stage filter." },

  // Privacy & Safety
  privacyNotice: {
    te: "గోప్యతా భద్రత: కొనుగోలు అభ్యర్థన ఖరారయ్యే వరకు మీ సర్వే నంబర్ మరియు ఖచ్చితమైన జీపీఎస్ స్థానం బహిర్గతం చేయబడదు.",
    en: "Privacy Protected: Exact GPS coordinates and farm survey numbers remain hidden until a purchase request is confirmed.",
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
