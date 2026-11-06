/**
 * KrishiSanrakshan — Scientific Crop Disease & Integrated Pest Management (IPM) Knowledge Base
 * 
 * Standards & Grounding Authorities:
 * - Professor Jayashankar Telangana State Agricultural University (PJTSAU) Package of Practices
 * - ICAR - Central Research Institute for Dryland Agriculture (CRIDA), Hyderabad
 * - Central Insecticide Board & Registration Committee (CIB&RC), Govt of India
 * 
 * Invariants:
 * - Never provide unsupported pesticide claims or invented dosages.
 * - Prioritize Cultural and Biological management before chemical intervention.
 * - Include mandatory Pre-Harvest Intervals (PHI) and Personal Protective Equipment (PPE).
 */

export interface DiseaseTreatmentPlan {
  culturalControls: string[];
  biologicalControls: string[];
  approvedChemicalControls: {
    activeIngredient: string;
    formulation: string;
    recommendedDosagePerAcre: string;
    waterVolumePerAcreLiters: number;
    phiDays: number; // Pre-Harvest Interval
    cautions: string;
  }[];
  preventionTips: string[];
  authoritiesCitation: string;
}

export interface CropDiseaseRecord {
  id: string;
  cropId: string;
  cropName: string;
  cropNameTelugu: string;
  diseaseName: string;
  diseaseNameTelugu: string;
  pathogenType: "fungal" | "bacterial" | "viral" | "insect_pest" | "deficiency";
  causalOrganism: string;
  primarySymptoms: string[];
  teluguSymptoms: string[];
  favorableWeatherConditions: {
    tempMinC: number;
    tempMaxC: number;
    minHumidityPct: number;
    rainSensitivity: "high" | "moderate" | "low";
  };
  treatment: DiseaseTreatmentPlan;
}

export const CROP_DISEASES_DB: Record<string, CropDiseaseRecord> = {
  "paddy-blast": {
    id: "paddy-blast",
    cropId: "paddy",
    cropName: "Paddy (Rice)",
    cropNameTelugu: "వరి",
    diseaseName: "Rice Blast (Leaf & Neck Blast)",
    diseaseNameTelugu: "వరి అగ్గి తెగులు (బ్లాస్ట్)",
    pathogenType: "fungal",
    causalOrganism: "Magnaporthe oryzae (Pyricularia oryzae)",
    primarySymptoms: [
      "Spindle-shaped or eye-shaped lesions with grayish-white centers and dark brown margins on leaf blades",
      "Lesions coalesce causing complete leaf blighting and drying resembling fire burns",
      "Blackening of neck node during panicle emergence causing chaffy grains (Neck Blast)",
    ],
    teluguSymptoms: [
      "ఆకులపై కంటి లేదా నూలుకండె ఆకారంలో మచ్చలు ఏర్పడి, మధ్యలో బూడిద రంగు మరియు అంచులు గోధుమ రంగులో ఉంటాయి",
      "మచ్చలు కలిసిపోయి ఆకులు ఎండిపోయి అగ్ని తగిలినట్లు కాలిపోతాయి",
      "వెన్ను మెడ వద్ద నల్లబడి విరిగిపోవడం (మెడ విరుపు తెగులు)",
    ],
    favorableWeatherConditions: {
      tempMinC: 18,
      tempMaxC: 26,
      minHumidityPct: 85,
      rainSensitivity: "high",
    },
    treatment: {
      culturalControls: [
        "Avoid excessive nitrogenous fertilizer application; apply nitrogen in 3 split doses based on Leaf Color Chart (LCC).",
        "Maintain thin water layer in field; avoid prolonged drought stress followed by submergence.",
        "Burn or deeply incorporate severely infected stubbles after harvest to eliminate overwintering conidia.",
      ],
      biologicalControls: [
        "Pseudomonas fluorescens @ 10g/L water as foliar spray at early tillering and boot leaf stage.",
        "Seed treatment with Trichoderma viride @ 10g/kg seed before nursery sowing.",
      ],
      approvedChemicalControls: [
        {
          activeIngredient: "Tricyclazole",
          formulation: "75% WP",
          recommendedDosagePerAcre: "120 - 150 grams",
          waterVolumePerAcreLiters: 200,
          phiDays: 30,
          cautions: "Spray at initial appearance of leaf lesions; repeat at 50% flowering if panicle emergence is threatened. Wear face mask.",
        },
        {
          activeIngredient: "Isoprothiolane",
          formulation: "40% EC",
          recommendedDosagePerAcre: "300 ml",
          waterVolumePerAcreLiters: 200,
          phiDays: 60,
          cautions: "Do not spray against wind. Avoid spraying if rain is expected within 3 hours. PPQS official label specifies 60-day PHI.",
        },
      ],
      preventionTips: [
        "Use resistant varieties recommended by PJTSAU (e.g., MTU 1010, RNR 15048 / Telangana Sona, KNM 118).",
        "Adopt seed soaking in carbendazim solution @ 1g/kg seed.",
      ],
      authoritiesCitation: "PJTSAU Vyavasaya Panchangam (Rice Protection Guidelines) & ICAR-IIRR Hyderabad",
    },
  },

  "paddy-sheath-blight": {
    id: "paddy-sheath-blight",
    cropId: "paddy",
    cropName: "Paddy (Rice)",
    cropNameTelugu: "వరి",
    diseaseName: "Sheath Blight",
    diseaseNameTelugu: "వరి పాము పొడ తెగులు (షీత్ బ్లైట్)",
    pathogenType: "fungal",
    causalOrganism: "Rhizoctonia solani",
    primarySymptoms: [
      "Greenish-gray water-soaked spots with irregular margins on leaf sheaths near the water level",
      "Spots enlarge and form snake-skin like banded pattern with dark brown borders",
      "Sclerotial bodies (mustard-seed like brown structures) appear on infected sheaths",
    ],
    teluguSymptoms: [
      "నీటి మట్టానికి దగ్గరగా ఉన్న ఆకు తొడుగులపై ఆకుపచ్చని-బూడిద రంగు పాము చర్మం వంటి మచ్చలు",
      "మచ్చలు పైకి పాకి ఆకులను మరియు వెన్నును ఆవరిస్తాయి",
      "తొడుగులపై ఆవాల గింజల వంటి గోధుమ రంగు స్క్లెరోషియా కనిపిస్తాయి",
    ],
    favorableWeatherConditions: {
      tempMinC: 28,
      tempMaxC: 32,
      minHumidityPct: 90,
      rainSensitivity: "moderate",
    },
    treatment: {
      culturalControls: [
        "Provide alleyways of 30 cm after every 2 meters of planting to facilitate sunlight and aeration in thick stands.",
        "Avoid stagnant water; provide intermittent drainage during maximum tillering stage.",
        "Remove and destroy weeds (Echinochloa, Cyperus) which act as collateral hosts.",
      ],
      biologicalControls: [
        "Foliar spray with Pseudomonas fluorescens @ 5 ml/L water or Trichoderma harzianum @ 1 kg/acre mixed in vermicompost.",
      ],
      approvedChemicalControls: [
        {
          activeIngredient: "Hexaconazole",
          formulation: "5% EC",
          recommendedDosagePerAcre: "400 ml",
          waterVolumePerAcreLiters: 200,
          phiDays: 30,
          cautions: "Direct spray towards the lower canopy and leaf sheaths where lesions initiate. PPQS label specifies 30-day PHI.",
        },
        {
          activeIngredient: "Validamycin",
          formulation: "3% L",
          recommendedDosagePerAcre: "400 ml",
          waterVolumePerAcreLiters: 200,
          phiDays: 14,
          cautions: "Highly effective during early lesion development. Safe for natural predators.",
        },
      ],
      preventionTips: [
        "Apply balanced NPK fertilization (recommended 100:60:40 kg/ha); avoid over-fertilizing with nitrogen.",
      ],
      authoritiesCitation: "PJTSAU Rice Pathology Division & ICAR-CRIDA Rainfed Rice IPM",
    },
  },

  "cotton-leaf-curl": {
    id: "cotton-leaf-curl",
    cropId: "cotton",
    cropName: "Cotton",
    cropNameTelugu: "పత్తి",
    diseaseName: "Cotton Leaf Curl Virus (CLCuV)",
    diseaseNameTelugu: "పత్తి ఆకు ముడుత వైరస్ తెగులు",
    pathogenType: "viral",
    causalOrganism: "Cotton leaf curl begomovirus (transmitted by Whitefly - Bemisia tabaci)",
    primarySymptoms: [
      "Upward or downward curling of leaf margins accompanied by thick, swollen veins",
      "Enation (small leaf-like cup-shaped outgrowth) on the underside of main veins",
      "Severe stunting of plants with reduced flowering and boll formation",
    ],
    teluguSymptoms: [
      "ఆకులు పైకి లేదా కిందికి ముడుచుకుపోవడం మరియు ఈనెలు ఉబ్బి లావుగా మారడం",
      "ఆకుల అడుగు భాగంలో చిన్న ఆకు వంటి కప్పు ఆకారపు బుడిపెలు ఏర్పడటం",
      "మొక్కలు గిడసబారిపోయి పూత, కాయలు రాలిపోవడం",
    ],
    favorableWeatherConditions: {
      tempMinC: 24,
      tempMaxC: 36,
      minHumidityPct: 60,
      rainSensitivity: "low",
    },
    treatment: {
      culturalControls: [
        "Rogue out and destroy infected viral plants immediately during early vegetative stage (up to 45 DAS).",
        "Erect yellow sticky traps @ 10-15 per acre to monitor and capture whitefly vector population.",
        "Maintain weed-free borders; eradicate weed hosts like Parthenium and Abutilon indicum.",
      ],
      biologicalControls: [
        "Spray Neem Seed Kernel Extract (NSKE) 5% or Azadirachtin 10,000 ppm @ 2 ml/L water against whitefly nymphs.",
        "Conserve natural predators like Chrysoperla carnea and Coccinellid beetles.",
      ],
      approvedChemicalControls: [
        {
          activeIngredient: "Diafenthiuron",
          formulation: "50% WP",
          recommendedDosagePerAcre: "240 grams",
          waterVolumePerAcreLiters: 200,
          phiDays: 30,
          cautions: "Target underside of leaves where whiteflies colonize. Spray during calm morning hours.",
        },
        {
          activeIngredient: "Afidopyropen",
          formulation: "50 g/L DC",
          recommendedDosagePerAcre: "400 ml",
          waterVolumePerAcreLiters: 200,
          phiDays: 21,
          cautions: "Rapid feeding cessation of sucking pests. Rotate insecticides to prevent resistance.",
        },
      ],
      preventionTips: [
        "Sow certified tolerant Bt hybrids approved by PJTSAU.",
        "Avoid close spacing; maintain 90x60 cm or 120x45 cm spacing.",
      ],
      authoritiesCitation: "ICAR-Central Institute for Cotton Research (CICR) Nagpur & PJTSAU Cotton Research Station, Adilabad",
    },
  },

  "cotton-pink-bollworm": {
    id: "cotton-pink-bollworm",
    cropId: "cotton",
    cropName: "Cotton",
    cropNameTelugu: "పత్తి",
    diseaseName: "Pink Bollworm Infestation & Boll Rot",
    diseaseNameTelugu: "పత్తి గులాబీ రంగు పురుగు మరియు కాయ కుళ్లు",
    pathogenType: "insect_pest",
    causalOrganism: "Pectinophora gossypiella & secondary fungal rots (Fusarium/Colletotrichum)",
    primarySymptoms: [
      "Rosetted flowers ('rosette blooms') where petals fail to open normally due to larval webbing",
      "Small entry holes plugged with frass on 20-30 day old green bolls",
      "Premature opening of defective bolls with stained lint and damaged seeds",
    ],
    teluguSymptoms: [
      "గులాబీ పురుగు లార్వా దారాలతో చుట్టడం వలన పువ్వులు సరిగ్గా విచ్చుకోక 'గులాబీ పువ్వు' ఆకారంలో మారడం",
      "లేత కాయలపై చిన్న తొలుపు రంధ్రాలు మరియు లోపల గింజలు తినేయడం",
      "కాయలు మురిగిపోయి పత్తి నాణ్యత దెబ్బతినడం",
    ],
    favorableWeatherConditions: {
      tempMinC: 22,
      tempMaxC: 34,
      minHumidityPct: 70,
      rainSensitivity: "moderate",
    },
    treatment: {
      culturalControls: [
        "Strict crop termination by December/January; NEVER extend cotton into ratoon crop.",
        "Shred standing stalks immediately after final picking; do not store stalk heaps near fields.",
        "Deep summer ploughing to expose diapausing pupae to hot sun and predatory birds.",
      ],
      biologicalControls: [
        "Install Pheromone traps @ 8 per acre for monitoring (ETL: 8 moths/trap/night for 3 consecutive days).",
        "Release Trichogramma bactrae egg parasitoids @ 60,000/acre at weekly intervals.",
      ],
      approvedChemicalControls: [
        {
          activeIngredient: "Spinetoram",
          formulation: "11.7% SC",
          recommendedDosagePerAcre: "170 ml",
          waterVolumePerAcreLiters: 200,
          phiDays: 30,
          cautions: "Apply when rosette flower incidence exceeds 5-10%. Observe 30-day PHI on cotton per PPQS registered label.",
        },
        {
          activeIngredient: "Chlorantraniliprole",
          formulation: "18.5% SC",
          recommendedDosagePerAcre: "60 ml",
          waterVolumePerAcreLiters: 200,
          phiDays: 9,
          cautions: "Target young larvae before they bore into the bolls. PPQS registered label specifies 9-day PHI on cotton.",
        },
      ],
      preventionTips: [
        "Monitor pheromone trap catches diligently starting from 45 days after sowing.",
      ],
      authoritiesCitation: "CICR Pink Bollworm Management Protocol 2024 & PJTSAU Entomology Advisory",
    },
  },

  "chilli-anthracnose": {
    id: "chilli-anthracnose",
    cropId: "chilli",
    cropName: "Chilli",
    cropNameTelugu: "మిర్చి",
    diseaseName: "Chilli Anthracnose / Dieback & Fruit Rot",
    diseaseNameTelugu: "మిరప కొమ్మ ఎండు & కాయ కుళ్లు తెగులు (ఆంథ్రాక్నోస్)",
    pathogenType: "fungal",
    causalOrganism: "Colletotrichum capsici / Colletotrichum gloeosporioides",
    primarySymptoms: [
      "Circular or sunken spots with concentric rings on ripe fruits (ripe fruit rot)",
      "Black acervuli (dots) arranged in concentric rings inside the fruit sunken lesions",
      "Drying of twigs from top downwards resembling fire dieback condition",
    ],
    teluguSymptoms: [
      "పండిన మిరప కాయలపై గుండ్రటి గుంటల వంటి మచ్చలు మరియు వలయాకారపు నల్లటి చుక్కలు",
      "కొమ్మలు పైనుండి కిందికి ఎండిపోతూ చనిపోవడం (కొమ్మ ఎండు తెగులు)",
      "కాయలు బూడిద లేదా లేత గోధుమ రంగులోకి మారి నాణ్యత కోల్పోవడం",
    ],
    favorableWeatherConditions: {
      tempMinC: 22,
      tempMaxC: 30,
      minHumidityPct: 80,
      rainSensitivity: "high",
    },
    treatment: {
      culturalControls: [
        "Collect and destroy diseased fruits and dieback twigs during each harvest picking.",
        "Avoid overhead sprinkler irrigation; prefer drip irrigation to keep fruit surface dry.",
        "Provide wide plant spacing and raised beds with silver-black mulch film.",
      ],
      biologicalControls: [
        "Seed treatment with Trichoderma viride @ 4g/kg seed.",
        "Foliar spray with Bacillus subtilis @ 5g/L water at pre-flowering and fruit initiation.",
      ],
      approvedChemicalControls: [
        {
          activeIngredient: "Azoxystrobin + Difenoconazole",
          formulation: "18.2% + 11.4% SC",
          recommendedDosagePerAcre: "200 ml",
          waterVolumePerAcreLiters: 200,
          phiDays: 5,
          cautions: "Spray at first sign of fruit spotting or twig dieback. PPQS registered label specifies 5-day PHI on chilli.",
        },
        {
          activeIngredient: "Copper Oxychloride",
          formulation: "50% WP",
          recommendedDosagePerAcre: "500 grams",
          waterVolumePerAcreLiters: 200,
          phiDays: 15,
          cautions: "Preventive broad-spectrum contact fungicide. Observe 15-day PHI per registered label.",
        },
      ],
      preventionTips: [
        "Procure certified disease-free seeds or seedlings from accredited PJTSAU nurseries.",
      ],
      authoritiesCitation: "PJTSAU Horticultural Research Station, Lam, Guntur & ICAR-IIHR Bengaluru",
    },
  },

  "maize-fall-armyworm": {
    id: "maize-fall-armyworm",
    cropId: "maize",
    cropName: "Maize (Corn)",
    cropNameTelugu: "మొక్కజొన్న",
    diseaseName: "Fall Armyworm (FAW) Infestation",
    diseaseNameTelugu: "మొక్కజొన్న కత్తెర పురుగు (ఫాల్ ఆర్మీవార్మ్)",
    pathogenType: "insect_pest",
    causalOrganism: "Spodoptera frugiperda",
    primarySymptoms: [
      "Shot-hole and pinhole feeding patterns on emerging whorl leaves",
      "Heavy saw-dust like fecal frass accumulated inside the central leaf whorl",
      "Destruction of growing tassel and ear shank leading to severe skeletonization",
    ],
    teluguSymptoms: [
      "సుడులలోని ఆకులపై తుపాకీ గుండ్ల వంటి రంధ్రాలు మరియు గీతలు ఏర్పడటం",
      "మొక్క సుడిలో చెక్క పొట్టు వంటి పురుగు మలం ముద్దగా పేరుకుపోవడం",
      "కత్తెరతో కత్తిరించినట్లు ఆకులు మరియు కంకులు కొరికివేయబడటం",
    ],
    favorableWeatherConditions: {
      tempMinC: 20,
      tempMaxC: 35,
      minHumidityPct: 50,
      rainSensitivity: "moderate",
    },
    treatment: {
      culturalControls: [
        "Deep ploughing prior to sowing to expose pupae to predatory birds.",
        "Hand-picking and crushing of egg masses and early instar larvae in smallholder plots.",
        "Intercropping maize with cowpea or pigeonpea to encourage natural parasitoids.",
      ],
      biologicalControls: [
        "Whol application of dry sand mixed with neem seed powder (9:1 ratio) inside central whorls.",
        "Spray Metarhizium rileyi / Nomuraea rileyi @ 5g/L water during early larval stages.",
      ],
      approvedChemicalControls: [
        {
          activeIngredient: "Emamectin Benzoate",
          formulation: "5% SG",
          recommendedDosagePerAcre: "80 grams",
          waterVolumePerAcreLiters: 200,
          phiDays: 14,
          cautions: "Crucial: Direct spray nozzle into the central whorl of each plant. PPQS label specifies 14-day PHI on maize.",
        },
        {
          activeIngredient: "Chlorantraniliprole",
          formulation: "18.5% SC",
          recommendedDosagePerAcre: "60 ml",
          waterVolumePerAcreLiters: 200,
          phiDays: 14,
          cautions: "Apply at economic threshold into whorls. PPQS label specifies 14-day PHI on maize.",
        },
      ],
      preventionTips: [
        "Synchronized community planting within 10-15 days in an agricultural cluster.",
      ],
      authoritiesCitation: "ICAR-Indian Institute of Maize Research (IIMR) & PJTSAU FAW Taskforce",
    },
  },
};

/**
 * Escalate when visual confidence is insufficient or non-diagnostic
 */
export const LOCAL_AGRI_OFFICER_RESOURCES = {
  nationalKisanHelpline: "1800-180-1551 (Toll-Free, 6:00 AM to 10:00 PM)",
  telanganaAgriDepartmentPortal: "https://agri.telangana.gov.in",
  pjtsauKvkCenters: [
    {
      district: "Siddipet / Medak",
      name: "PJTSAU Krishi Vigyan Kendra, Wyra / Rudrur Hub",
      phone: "+91 8455 285322",
      address: "Agricultural Research Station, Regional Outreach Desk",
    },
    {
      district: "Warangal",
      name: "PJTSAU Regional Agricultural Research Station (RARS), Warangal",
      phone: "+91 870 2452263",
      address: "Mulugu Road, Warangal, Telangana 506007",
    },
    {
      district: "Nalgonda / Suryapet",
      name: "PJTSAU Krishi Vigyan Kendra, Kampasagar",
      phone: "+91 8689 248220",
      address: "Tripuraram Mandal, Nalgonda District",
    },
  ],
  mandalLevelGuidance: "Visit your local Mandal Agricultural Officer (MAO) or Rythu Vedika center with fresh leaf samples sealed in a paper envelope (do not seal in plastic bag to prevent sample rot).",
  teluguMandalGuidance: "తాజా వ్యాధి సోకిన ఆకులను కాగితపు కవరులో పెట్టి మీ మండల వ్యవసాయ అధికారి (MAO) లేదా స్థానిక రైతు వేదికలోని వ్యవసాయ విస్తరణ అధికారి (AEO) కి చూపించండి.",
};
