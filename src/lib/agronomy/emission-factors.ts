/**
 * Environmental Impact & Avoided Emissions Calculation Engine
 * 
 * Emission Factors Citation:
 * 1. CPCB (Central Pollution Control Board): Emission Factors for Agricultural Stubble Burning (2020)
 * 2. IPCC Guidelines for National Greenhouse Gas Inventories: Chapter 2.4 - Field Burning of Agricultural Residues
 * 3. ICAR-IARI: Atmospheric Chemistry & Life Cycle Assessment of Crop Residue Interventions (2022)
 * 
 * Version: ICAR-CPCB-2024-v1
 */

export interface EmissionFactorsPerTonBiomass {
  co2EquivalentKg: number; // Global Warming Potential (100-year)
  carbonDioxideKg: number; // Direct CO2
  carbonMonoxideKg: number; // CO
  particulatePM25Kg: number; // Fine particulate matter (PM2.5)
  particulatePM10Kg: number; // Coarse particulate matter (PM10)
  methaneCH4Kg: number; // CH4 (high warming potential)
  nitrousOxideN2OKg: number; // N2O
  nitrogenOxidesNOxKg: number; // NOx
  sulfurDioxideSO2Kg: number; // SO2
  blackCarbonKg: number; // Soot / Black Carbon
  soilOrganicCarbonAddedKg: {
    inSituMulch: number;
    incorporation: number;
    composting: number;
    biochar: number;
    exSituSale: number;
  };
}

export const CROP_EMISSION_FACTORS: Record<string, EmissionFactorsPerTonBiomass> = {
  paddy: {
    co2EquivalentKg: 1490.0, // 1 ton burned paddy straw emits ~1,490 kg CO2-equivalent
    carbonDioxideKg: 1350.0,
    carbonMonoxideKg: 68.0,
    particulatePM25Kg: 6.8, // 6.8 kg PM2.5 per ton burned
    particulatePM10Kg: 9.5,
    methaneCH4Kg: 2.7,
    nitrousOxideN2OKg: 0.12,
    nitrogenOxidesNOxKg: 2.1,
    sulfurDioxideSO2Kg: 0.95,
    blackCarbonKg: 0.65,
    soilOrganicCarbonAddedKg: {
      inSituMulch: 210.0,
      incorporation: 260.0,
      composting: 320.0,
      biochar: 410.0, // recalcitrant carbon
      exSituSale: 0.0, // removed from farm
    },
  },
  cotton: {
    co2EquivalentKg: 1540.0,
    carbonDioxideKg: 1400.0,
    carbonMonoxideKg: 74.0,
    particulatePM25Kg: 7.4,
    particulatePM10Kg: 10.2,
    methaneCH4Kg: 2.9,
    nitrousOxideN2OKg: 0.14,
    nitrogenOxidesNOxKg: 2.4,
    sulfurDioxideSO2Kg: 1.1,
    blackCarbonKg: 0.72,
    soilOrganicCarbonAddedKg: {
      inSituMulch: 190.0,
      incorporation: 250.0,
      composting: 300.0,
      biochar: 430.0,
      exSituSale: 0.0,
    },
  },
  maize: {
    co2EquivalentKg: 1460.0,
    carbonDioxideKg: 1320.0,
    carbonMonoxideKg: 65.0,
    particulatePM25Kg: 6.2,
    particulatePM10Kg: 8.8,
    methaneCH4Kg: 2.5,
    nitrousOxideN2OKg: 0.11,
    nitrogenOxidesNOxKg: 1.9,
    sulfurDioxideSO2Kg: 0.85,
    blackCarbonKg: 0.58,
    soilOrganicCarbonAddedKg: {
      inSituMulch: 220.0,
      incorporation: 270.0,
      composting: 310.0,
      biochar: 390.0,
      exSituSale: 0.0,
    },
  },
  wheat: {
    co2EquivalentKg: 1480.0,
    carbonDioxideKg: 1340.0,
    carbonMonoxideKg: 67.0,
    particulatePM25Kg: 6.6,
    particulatePM10Kg: 9.2,
    methaneCH4Kg: 2.6,
    nitrousOxideN2OKg: 0.12,
    nitrogenOxidesNOxKg: 2.0,
    sulfurDioxideSO2Kg: 0.90,
    blackCarbonKg: 0.62,
    soilOrganicCarbonAddedKg: {
      inSituMulch: 200.0,
      incorporation: 240.0,
      composting: 290.0,
      biochar: 400.0,
      exSituSale: 0.0,
    },
  },
  sugarcane: {
    co2EquivalentKg: 1510.0,
    carbonDioxideKg: 1380.0,
    carbonMonoxideKg: 70.0,
    particulatePM25Kg: 7.1,
    particulatePM10Kg: 9.8,
    methaneCH4Kg: 2.8,
    nitrousOxideN2OKg: 0.13,
    nitrogenOxidesNOxKg: 2.2,
    sulfurDioxideSO2Kg: 1.0,
    blackCarbonKg: 0.68,
    soilOrganicCarbonAddedKg: {
      inSituMulch: 240.0,
      incorporation: 290.0,
      composting: 330.0,
      biochar: 420.0,
      exSituSale: 0.0,
    },
  },
  pulses: {
    co2EquivalentKg: 1420.0,
    carbonDioxideKg: 1290.0,
    carbonMonoxideKg: 62.0,
    particulatePM25Kg: 5.8,
    particulatePM10Kg: 8.2,
    methaneCH4Kg: 2.3,
    nitrousOxideN2OKg: 0.10,
    nitrogenOxidesNOxKg: 1.8,
    sulfurDioxideSO2Kg: 0.80,
    blackCarbonKg: 0.52,
    soilOrganicCarbonAddedKg: {
      inSituMulch: 230.0,
      incorporation: 280.0,
      composting: 340.0,
      biochar: 380.0,
      exSituSale: 0.0,
    },
  },
};

export interface EnvironmentalImpactResult {
  cropKey: string;
  quantityTons: number;
  stage: "listed_potential" | "planned_allocation" | "confirmed_completed";
  stageLabel: string;
  avoidedCo2eKg: number;
  avoidedPm25Kg: number;
  avoidedPm10Kg: number;
  avoidedCoKg: number;
  avoidedNoxKg: number;
  soilCarbonAddedKg: number;
  treesEquivalentAnnualAbsorption: number; // 1 mature tree absorbs ~22 kg CO2/year
  passengerCarKmOffset: number; // Average Indian car emits ~0.14 kg CO2/km
  factorVersion: string;
  isEstimate: boolean;
  citation: string;
}

export function calculateAvoidedEmissions(
  cropKey: string,
  quantityTons: number,
  stage: "listed_potential" | "planned_allocation" | "confirmed_completed",
  actionType: "inSituMulch" | "incorporation" | "composting" | "biochar" | "exSituSale" = "inSituMulch"
): EnvironmentalImpactResult {
  const factors = CROP_EMISSION_FACTORS[cropKey] || CROP_EMISSION_FACTORS.paddy;
  const avoidedCo2e = quantityTons * factors.co2EquivalentKg;
  const avoidedPm25 = quantityTons * factors.particulatePM25Kg;
  const avoidedPm10 = quantityTons * factors.particulatePM10Kg;
  const avoidedCo = quantityTons * factors.carbonMonoxideKg;
  const avoidedNox = quantityTons * factors.nitrogenOxidesNOxKg;
  const soilCarbon = quantityTons * factors.soilOrganicCarbonAddedKg[actionType];

  const stageLabels = {
    listed_potential: "Listed Potential (Uncommitted)",
    planned_allocation: "Planned Allocation (Farmer Intent)",
    confirmed_completed: "Confirmed Realized (Verified Utilization / Dispatch)",
  };

  return {
    cropKey,
    quantityTons,
    stage,
    stageLabel: stageLabels[stage],
    avoidedCo2eKg: Math.round(avoidedCo2e),
    avoidedPm25Kg: Math.round(avoidedPm25 * 10) / 10,
    avoidedPm10Kg: Math.round(avoidedPm10 * 10) / 10,
    avoidedCoKg: Math.round(avoidedCo * 10) / 10,
    avoidedNoxKg: Math.round(avoidedNox * 10) / 10,
    soilCarbonAddedKg: Math.round(soilCarbon),
    treesEquivalentAnnualAbsorption: Math.round(avoidedCo2e / 22),
    passengerCarKmOffset: Math.round(avoidedCo2e / 0.14),
    factorVersion: "ICAR-CPCB-2024-v1",
    isEstimate: true,
    citation: "CPCB Stubble Emission Matrix (2020) & IPCC Tier 1 Agronomic Factors",
  };
}
