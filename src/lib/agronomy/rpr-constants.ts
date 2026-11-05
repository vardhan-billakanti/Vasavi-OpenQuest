/**
 * Agronomic Baseline Constants & Residue-to-Product Ratios (RPR)
 * Source Citations:
 * - ICAR-CRIDA: Central Research Institute for Dryland Agriculture, Hyderabad
 * - ICAR-IARI: Indian Agricultural Research Institute, Division of Agricultural Engineering (2022)
 * - PJTSAU: Professor Jayashankar Telangana State Agricultural University Crop Production Guides
 * - CPCB: Central Pollution Control Board Guidelines on Biomass Management
 */

export interface CropResidueSpecification {
  cropName: string;
  teluguName: string;
  hindiName: string;
  standardRPR: number; // Residue to Product (Grain) Ratio
  rprRange: [number, number]; // [min, max] based on agro-climatic variation
  standardGrainYieldQuintals: number; // Typical yield quintals / acre (1 quintal = 100 kg)
  defaultMoisturePct: number; // Harvest moisture %
  safeStorageMoisturePct: number; // Equilibrium storage moisture %
  bulkDensityKgPerM3: {
    loose: number;
    baledRound: number;
    baledSquare: number;
    shredded: number;
  };
  carbonNitrogenRatio: number; // C:N ratio (determines decomposition vs immobilization)
  nutrientContentKgPerTon: {
    nitrogen: number;
    phosphorusP2O5: number;
    potassiumK2O: number;
    sulfur: number;
    organicCarbonKg: number;
  };
  stubbleRetentionRatioByMethod: {
    manualSickle: number; // Sickle leaves 2-5 cm (~10% standing)
    combineWithSMS: number; // Straw Management System chops & spreads (~80% workable, 20% standing)
    combineWithoutSMS: number; // Combine leaves 20-30 cm standing (~35% standing, 65% windrowed)
    mechanicalReaper: number; // Leaves ~15% standing
  };
  industrialDemandFit: string[];
}

export const CROP_RESIDUE_SPECS: Record<string, CropResidueSpecification> = {
  paddy: {
    cropName: "Paddy (Rice)",
    teluguName: "వరి (వరి గడ్డి / కొయ్యలు)",
    hindiName: "धान (पुआल / पराली)",
    standardRPR: 1.4, // 1 ton paddy grain produces ~1.4 tons straw
    rprRange: [1.2, 1.6],
    standardGrainYieldQuintals: 22.0, // ~2.2 tons grain/acre
    defaultMoisturePct: 18.0,
    safeStorageMoisturePct: 14.0,
    bulkDensityKgPerM3: {
      loose: 50,
      baledRound: 140,
      baledSquare: 170,
      shredded: 90,
    },
    carbonNitrogenRatio: 80, // High C:N ratio: high risk of N immobilization if incorporated without starter N
    nutrientContentKgPerTon: {
      nitrogen: 6.2,
      phosphorusP2O5: 2.3,
      potassiumK2O: 24.5, // Paddy straw is exceptionally rich in Potassium (K)
      sulfur: 1.1,
      organicCarbonKg: 400.0,
    },
    stubbleRetentionRatioByMethod: {
      manualSickle: 0.10,
      combineWithSMS: 0.20,
      combineWithoutSMS: 0.35,
      mechanicalReaper: 0.15,
    },
    industrialDemandFit: ["2g_ethanol", "biomass_power", "pellet_briquette_plant", "mushroom_cultivation", "cardboard_packaging"],
  },
  cotton: {
    cropName: "Cotton (Stalks)",
    teluguName: "పత్తి (పత్తి కట్టె / మోళ్లు)",
    hindiName: "कपास (डंठल)",
    standardRPR: 2.8, // 1 ton raw seed-cotton generates ~2.8 tons woody stalks
    rprRange: [2.3, 3.2],
    standardGrainYieldQuintals: 8.0, // ~0.8 ton seed cotton/acre
    defaultMoisturePct: 22.0,
    safeStorageMoisturePct: 12.0,
    bulkDensityKgPerM3: {
      loose: 40,
      baledRound: 120,
      baledSquare: 150,
      shredded: 110,
    },
    carbonNitrogenRatio: 65,
    nutrientContentKgPerTon: {
      nitrogen: 11.5,
      phosphorusP2O5: 3.8,
      potassiumK2O: 14.2,
      sulfur: 1.4,
      organicCarbonKg: 440.0,
    },
    stubbleRetentionRatioByMethod: {
      manualSickle: 0.05,
      combineWithSMS: 0.15,
      combineWithoutSMS: 0.25,
      mechanicalReaper: 0.10,
    },
    industrialDemandFit: ["biomass_power", "pellet_briquette_plant", "biochar_facility", "particle_board"],
  },
  maize: {
    cropName: "Maize (Corn Stover)",
    teluguName: "మొక్కజొన్న (మొక్కజొన్న చొప్ప / పిప్పి)",
    hindiName: "मक्का (कड़बी / डंठल)",
    standardRPR: 1.3,
    rprRange: [1.1, 1.5],
    standardGrainYieldQuintals: 25.0,
    defaultMoisturePct: 20.0,
    safeStorageMoisturePct: 14.0,
    bulkDensityKgPerM3: {
      loose: 60,
      baledRound: 150,
      baledSquare: 180,
      shredded: 120,
    },
    carbonNitrogenRatio: 55,
    nutrientContentKgPerTon: {
      nitrogen: 8.8,
      phosphorusP2O5: 3.1,
      potassiumK2O: 16.0,
      sulfur: 1.2,
      organicCarbonKg: 420.0,
    },
    stubbleRetentionRatioByMethod: {
      manualSickle: 0.08,
      combineWithSMS: 0.18,
      combineWithoutSMS: 0.30,
      mechanicalReaper: 0.12,
    },
    industrialDemandFit: ["dairy_fodder", "biomass_power", "silage", "pellet_briquette_plant"],
  },
  wheat: {
    cropName: "Wheat",
    teluguName: "గోధుమ (గోధుమ గడ్డి / తుఫాన్)",
    hindiName: "गेहूं (भूसा / पराली)",
    standardRPR: 1.3,
    rprRange: [1.1, 1.45],
    standardGrainYieldQuintals: 18.0,
    defaultMoisturePct: 14.0,
    safeStorageMoisturePct: 12.0,
    bulkDensityKgPerM3: {
      loose: 55,
      baledRound: 145,
      baledSquare: 175,
      shredded: 100,
    },
    carbonNitrogenRatio: 75,
    nutrientContentKgPerTon: {
      nitrogen: 6.8,
      phosphorusP2O5: 2.1,
      potassiumK2O: 18.5,
      sulfur: 1.0,
      organicCarbonKg: 410.0,
    },
    stubbleRetentionRatioByMethod: {
      manualSickle: 0.10,
      combineWithSMS: 0.22,
      combineWithoutSMS: 0.35,
      mechanicalReaper: 0.15,
    },
    industrialDemandFit: ["dairy_fodder", "cardboard_packaging", "biomass_power"],
  },
  sugarcane: {
    cropName: "Sugarcane (Trash & Tops)",
    teluguName: "చెరకు (చెరకు ఆకు / తలపులు)",
    hindiName: "गन्ना (खोई / पत्तियां)",
    standardRPR: 0.18, // ~0.18 tons trash per ton cane harvested
    rprRange: [0.15, 0.22],
    standardGrainYieldQuintals: 350.0, // ~35 tons cane/acre
    defaultMoisturePct: 28.0,
    safeStorageMoisturePct: 15.0,
    bulkDensityKgPerM3: {
      loose: 45,
      baledRound: 130,
      baledSquare: 160,
      shredded: 95,
    },
    carbonNitrogenRatio: 90,
    nutrientContentKgPerTon: {
      nitrogen: 5.5,
      phosphorusP2O5: 1.8,
      potassiumK2O: 12.0,
      sulfur: 0.9,
      organicCarbonKg: 430.0,
    },
    stubbleRetentionRatioByMethod: {
      manualSickle: 0.05,
      combineWithSMS: 0.12,
      combineWithoutSMS: 0.20,
      mechanicalReaper: 0.10,
    },
    industrialDemandFit: ["biomass_power", "co-generation", "biochar_facility", "mulching_in_situ"],
  },
  pulses: {
    cropName: "Pulses / Red Gram (Pigeonpea / Chickpea)",
    teluguName: "కందులు / పప్పుధాన్యాల అవశేషాలు",
    hindiName: "दालें / अरहर डंठल",
    standardRPR: 1.5,
    rprRange: [1.2, 1.8],
    standardGrainYieldQuintals: 6.0,
    defaultMoisturePct: 16.0,
    safeStorageMoisturePct: 12.0,
    bulkDensityKgPerM3: {
      loose: 50,
      baledRound: 135,
      baledSquare: 165,
      shredded: 115,
    },
    carbonNitrogenRatio: 28, // Low C:N ratio: rapid decomposition, high natural nitrogen contribution
    nutrientContentKgPerTon: {
      nitrogen: 18.2, // Very high Nitrogen
      phosphorusP2O5: 4.5,
      potassiumK2O: 15.0,
      sulfur: 2.1,
      organicCarbonKg: 420.0,
    },
    stubbleRetentionRatioByMethod: {
      manualSickle: 0.08,
      combineWithSMS: 0.15,
      combineWithoutSMS: 0.25,
      mechanicalReaper: 0.10,
    },
    industrialDemandFit: ["dairy_fodder", "composting", "soil_incorporation", "biomass_power"],
  },
};
