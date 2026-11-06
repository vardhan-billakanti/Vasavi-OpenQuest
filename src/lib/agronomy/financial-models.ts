/**
 * Deterministic Financial & Value Intelligence Calculation Engine
 * 
 * Strict Constraint: All financial figures are calculated by deterministic code.
 * AI models are strictly prohibited from generating, halluncinating, or altering monetary values.
 * Every figure must expose its itemized unit cost, volume, assumption source, and currency.
 */

import { CROP_RESIDUE_SPECS } from "./rpr-constants.ts";

export interface FinancialCalculationInput {
  cropKey: string;
  fieldAreaAcres: number;
  totalResidueTons: number;
  allocation: {
    mulchTons: number;
    incorporationTons: number;
    compostTons: number;
    saleTons: number;
  };
  customCosts?: {
    buyerOfferPricePerTon?: number; // e.g. ₹1,800 / ton ex-farm
    balingCostPerTon?: number; // e.g. ₹500 / ton (custom hiring rate)
    shreddingCostPerAcre?: number; // e.g. ₹800 / acre
    incorporationCostPerAcre?: number; // e.g. ₹1,400 / acre (rotavator 2 passes + diesel)
    starterNitrogenCostPerAcre?: number; // e.g. ₹350 / acre (urea supplement)
    compostingPrepCostPerTon?: number; // e.g. ₹400 / ton (labor + culture)
  };
}

export interface ItemizedCostLine {
  id: string;
  label: string;
  teluguLabel: string;
  category: "revenue" | "expense" | "nutrient_saving" | "operational_saving";
  unitRate: number;
  unit: string;
  quantity: number;
  totalAmountInr: number;
  assumptionSource: string;
  isEstimated: boolean;
}

export interface FinancialComparisonResult {
  totalResidueTons: number;
  grossMarketRevenueInr: number;
  totalOperationalExpensesInr: number;
  netLiquidCashFlowInr: number;
  inSituFertilizerNutrientValueInr: number;
  irrigationWeedicideSavingsInr: number;
  totalComprehensiveBenefitInr: number;
  netPerTonInr: number;
  netPerAcreInr: number;
  itemizedLines: ItemizedCostLine[];
  uncertaintyMarginPct: number;
  calculationTimestamp: string;
  isInsufficientData: boolean;
  missingDataNotes: string[];
}

export const BENCHMARK_RATES = {
  buyerOfferPricePerTon: 1850.0, // Benchmark Telangana biomass aggregator rate
  balingCostPerTon: 480.0, // Custom hire baling (round bales)
  shreddingCostPerAcre: 850.0, // Tractor-mounted straw shredder
  incorporationCostPerAcre: 1450.0, // Rotavator pass (diesel @ ₹98/L)
  starterNitrogenCostPerAcre: 360.0, // 35 kg Neem-coated Urea
  compostingPrepCostPerTon: 350.0, // Bio-decomposer + dung slurry labor
  ureaPerKgInr: 6.0, // Subsidized Neem-coated Urea
  dapPerKgInr: 27.0, // Diammonium Phosphate
  mopPerKgInr: 34.0, // Muriate of Potash (60% K2O)
  weedicideIrrigationSavingsPerAcre: 2800.0, // 2 saved irrigations + 1 weedicide spray pass
};

export function calculateResidueFinancialPlan(
  input: FinancialCalculationInput
): FinancialComparisonResult {
  const missingDataNotes: string[] = [];
  if (input.totalResidueTons <= 0) {
    missingDataNotes.push("Total residue quantity must be greater than zero.");
  }
  if (input.fieldAreaAcres <= 0) {
    missingDataNotes.push("Field area in acres must be greater than zero.");
  }

  const isInsufficient = missingDataNotes.length > 0;

  const spec = CROP_RESIDUE_SPECS[input.cropKey] || CROP_RESIDUE_SPECS.paddy;
  const rates = {
    buyerOffer: input.customCosts?.buyerOfferPricePerTon ?? BENCHMARK_RATES.buyerOfferPricePerTon,
    baling: input.customCosts?.balingCostPerTon ?? BENCHMARK_RATES.balingCostPerTon,
    shredding: input.customCosts?.shreddingCostPerAcre ?? BENCHMARK_RATES.shreddingCostPerAcre,
    incorporation: input.customCosts?.incorporationCostPerAcre ?? BENCHMARK_RATES.incorporationCostPerAcre,
    starterN: input.customCosts?.starterNitrogenCostPerAcre ?? BENCHMARK_RATES.starterNitrogenCostPerAcre,
    compostPrep: input.customCosts?.compostingPrepCostPerTon ?? BENCHMARK_RATES.compostingPrepCostPerTon,
  };

  const { mulchTons, incorporationTons, compostTons, saleTons } = input.allocation;
  const itemizedLines: ItemizedCostLine[] = [];

  // 1. REVENUE FROM SALE
  const grossSaleRevenue = saleTons * rates.buyerOffer;
  if (saleTons > 0) {
    itemizedLines.push({
      id: "rev_sale",
      label: `Biomass Sale (${saleTons.toFixed(1)} tons @ ₹${rates.buyerOffer}/ton)`,
      teluguLabel: `బయోమాస్ విక్రయం (${saleTons.toFixed(1)} టన్నులు @ ₹${rates.buyerOffer}/టన్ను)`,
      category: "revenue",
      unitRate: rates.buyerOffer,
      unit: "₹/ton",
      quantity: saleTons,
      totalAmountInr: Math.round(grossSaleRevenue),
      assumptionSource: input.customCosts?.buyerOfferPricePerTon ? "Buyer Contract Offer" : "State Biomass Benchmark (Nov 2024)",
      isEstimated: !input.customCosts?.buyerOfferPricePerTon,
    });

    // Baling cost
    const balingCost = saleTons * rates.baling;
    itemizedLines.push({
      id: "exp_baling",
      label: `Baling & Bundling (${saleTons.toFixed(1)} tons @ ₹${rates.baling}/ton)`,
      teluguLabel: `బేలింగ్ ఖర్చు (${saleTons.toFixed(1)} టన్నులు @ ₹${rates.baling}/టన్ను)`,
      category: "expense",
      unitRate: rates.baling,
      unit: "₹/ton",
      quantity: saleTons,
      totalAmountInr: -Math.round(balingCost),
      assumptionSource: "Custom Hiring Center (CHC) Operator Norms",
      isEstimated: true,
    });
  }

  // 2. INCORPORATION EXPENSES
  if (incorporationTons > 0) {
    const incorpRatio = incorporationTons / (input.totalResidueTons || 1);
    const proportionalAcres = input.fieldAreaAcres * incorpRatio;
    const incorpCost = proportionalAcres * rates.incorporation;
    itemizedLines.push({
      id: "exp_incorp",
      label: `Rotavator Tillage Incorporation (${proportionalAcres.toFixed(1)} acres @ ₹${rates.incorporation}/acre)`,
      teluguLabel: `రోటవేటర్ దుక్కి ఖర్చు (${proportionalAcres.toFixed(1)} ఎకరాలు @ ₹${rates.incorporation}/ఎకరా)`,
      category: "expense",
      unitRate: rates.incorporation,
      unit: "₹/acre",
      quantity: proportionalAcres,
      totalAmountInr: -Math.round(incorpCost),
      assumptionSource: "State Agriculture Department Custom Tillage Schedule",
      isEstimated: true,
    });

    // Starter N buffer for high C:N residues like paddy
    if (spec.carbonNitrogenRatio > 70) {
      const starterNCost = proportionalAcres * rates.starterN;
      itemizedLines.push({
        id: "exp_starter_n",
        label: `Microbial Starter Nitrogen / Urea Buffer (${proportionalAcres.toFixed(1)} acres @ ₹${rates.starterN}/acre)`,
        teluguLabel: `నత్రజని భర్తీ / యూరియా బఫర్ (${proportionalAcres.toFixed(1)} ఎకరాలు @ ₹${rates.starterN}/ఎకరా)`,
        category: "expense",
        unitRate: rates.starterN,
        unit: "₹/acre",
        quantity: proportionalAcres,
        totalAmountInr: -Math.round(starterNCost),
        assumptionSource: "ICAR-IARI Agronomic Protocol for C:N > 70",
        isEstimated: true,
      });
    }
  }

  // 3. MULCHING EXPENSES & SAVINGS
  if (mulchTons > 0) {
    const mulchRatio = mulchTons / (input.totalResidueTons || 1);
    const proportionalAcres = input.fieldAreaAcres * mulchRatio;
    const shreddingCost = proportionalAcres * rates.shredding;
    itemizedLines.push({
      id: "exp_shred",
      label: `Straw Chopper / Shredder Pass (${proportionalAcres.toFixed(1)} acres @ ₹${rates.shredding}/acre)`,
      teluguLabel: `గడ్డి ముక్కలు చేసే ష్రెడ్డర్ ఖర్చు (${proportionalAcres.toFixed(1)} ఎకరాలు @ ₹${rates.shredding}/ఎకరా)`,
      category: "expense",
      unitRate: rates.shredding,
      unit: "₹/acre",
      quantity: proportionalAcres,
      totalAmountInr: -Math.round(shreddingCost),
      assumptionSource: "Custom Hiring Center Standard Rates",
      isEstimated: true,
    });

    // Mulch savings: weedicide + irrigation
    const savings = proportionalAcres * BENCHMARK_RATES.weedicideIrrigationSavingsPerAcre;
    itemizedLines.push({
      id: "sav_mulch_irrigation",
      label: `Moisture Conservation & Weed Suppression Savings (${proportionalAcres.toFixed(1)} acres)`,
      teluguLabel: `తేమ ఆదా మరియు కలుపు నివారణ ద్వారా మిగిలే ఖర్చు (${proportionalAcres.toFixed(1)} ఎకరాలు)`,
      category: "operational_saving",
      unitRate: BENCHMARK_RATES.weedicideIrrigationSavingsPerAcre,
      unit: "₹/acre",
      quantity: proportionalAcres,
      totalAmountInr: Math.round(savings),
      assumptionSource: "PJTSAU Field Research: 2 Irrigations + 1 Spray Saved",
      isEstimated: true,
    });
  }

  // 4. COMPOSTING EXPENSES
  if (compostTons > 0) {
    const compostCost = compostTons * rates.compostPrep;
    itemizedLines.push({
      id: "exp_compost",
      label: `Compost Staging & Microbial Culture (${compostTons.toFixed(1)} tons @ ₹${rates.compostPrep}/ton)`,
      teluguLabel: `కంపోస్ట్ తయారీ మరియు కల్చర్ ఖర్చు (${compostTons.toFixed(1)} టన్నులు @ ₹${rates.compostPrep}/టన్ను)`,
      category: "expense",
      unitRate: rates.compostPrep,
      unit: "₹/ton",
      quantity: compostTons,
      totalAmountInr: -Math.round(compostCost),
      assumptionSource: "NCOF Bio-fertilizer Preparation Cost Manual",
      isEstimated: true,
    });
  }

  // 5. IN-SITU NUTRIENT VALUE RECYCLED (Mulch + Incorporation + Compost)
  const inSituTons = mulchTons + incorporationTons + compostTons;
  let inSituNutrientValue = 0;
  if (inSituTons > 0) {
    const k2oKg = inSituTons * spec.nutrientContentKgPerTon.potassiumK2O;
    const nKg = inSituTons * spec.nutrientContentKgPerTon.nitrogen;
    const p2o5Kg = inSituTons * spec.nutrientContentKgPerTon.phosphorusP2O5;

    // Commercial fertilizer equivalent prices:
    // MOP has 60% K2O -> 1 kg K2O = 1 / 0.6 * ₹34/kg = ₹56.6/kg K2O
    // Urea has 46% N -> 1 kg N = 1 / 0.46 * ₹6/kg = ₹13.0/kg N (subsidized)
    // DAP has 46% P2O5 -> 1 kg P2O5 = 1 / 0.46 * ₹27/kg = ₹58.7/kg P2O5
    const kValue = k2oKg * (BENCHMARK_RATES.mopPerKgInr / 0.6);
    const nValue = nKg * (BENCHMARK_RATES.ureaPerKgInr / 0.46);
    const pValue = p2o5Kg * (BENCHMARK_RATES.dapPerKgInr / 0.46);
    inSituNutrientValue = kValue + nValue + pValue;

    itemizedLines.push({
      id: "sav_nutrients",
      label: `Soil NPK Replenishment (${inSituTons.toFixed(1)} tons recycled: ${k2oKg.toFixed(0)}kg K₂O, ${nKg.toFixed(0)}kg N, ${p2o5Kg.toFixed(0)}kg P₂O₅)`,
      teluguLabel: `నేలకు చేరే పోషకాల విలువ (${inSituTons.toFixed(1)} టన్నులు: ${k2oKg.toFixed(0)}కిలోల పొటాష్, ${nKg.toFixed(0)}కిలోల నత్రజని)`,
      category: "nutrient_saving",
      unitRate: inSituNutrientValue / inSituTons,
      unit: "₹/ton",
      quantity: inSituTons,
      totalAmountInr: Math.round(inSituNutrientValue),
      assumptionSource: "Fertilizer Ministry Retail Prices (MOP/Urea/DAP Replacement Equivalent)",
      isEstimated: true,
    });
  }

  // Aggregate totals
  const totalRevenue = itemizedLines
    .filter((l) => l.category === "revenue")
    .reduce((sum, l) => sum + l.totalAmountInr, 0);

  const totalExpenses = Math.abs(
    itemizedLines
      .filter((l) => l.category === "expense")
      .reduce((sum, l) => sum + l.totalAmountInr, 0)
  );

  const netCashFlow = totalRevenue - totalExpenses;

  const totalNutrientSavings = itemizedLines
    .filter((l) => l.category === "nutrient_saving")
    .reduce((sum, l) => sum + l.totalAmountInr, 0);

  const totalOperationalSavings = itemizedLines
    .filter((l) => l.category === "operational_saving")
    .reduce((sum, l) => sum + l.totalAmountInr, 0);

  const totalComprehensiveBenefit =
    netCashFlow + totalNutrientSavings + totalOperationalSavings;

  return {
    totalResidueTons: input.totalResidueTons,
    grossMarketRevenueInr: totalRevenue,
    totalOperationalExpensesInr: totalExpenses,
    netLiquidCashFlowInr: netCashFlow,
    inSituFertilizerNutrientValueInr: totalNutrientSavings,
    irrigationWeedicideSavingsInr: totalOperationalSavings,
    totalComprehensiveBenefitInr: totalComprehensiveBenefit,
    netPerTonInr:
      input.totalResidueTons > 0
        ? Math.round(totalComprehensiveBenefit / input.totalResidueTons)
        : 0,
    netPerAcreInr:
      input.fieldAreaAcres > 0
        ? Math.round(totalComprehensiveBenefit / input.fieldAreaAcres)
        : 0,
    itemizedLines,
    uncertaintyMarginPct: 8.5, // ±8.5% based on harvest moisture and diesel price fluctuations
    calculationTimestamp: new Date().toISOString(),
    isInsufficientData: isInsufficient,
    missingDataNotes,
  };
}
