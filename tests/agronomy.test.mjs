import test from "node:test";
import assert from "node:assert/strict";
import { CROP_RESIDUE_SPECS } from "../src/lib/agronomy/rpr-constants.ts";
import { calculateResidueFinancialPlan } from "../src/lib/agronomy/financial-models.ts";
import { calculateAvoidedEmissions } from "../src/lib/agronomy/emission-factors.ts";
import { generateAgronomicRecommendations } from "../src/lib/agronomy/recommendation-rules.ts";

test("Agronomic Baseline: Paddy RPR and Nutrient Values", () => {
  const paddy = CROP_RESIDUE_SPECS.paddy;
  assert.equal(paddy.standardRPR, 1.4);
  assert.equal(paddy.carbonNitrogenRatio, 80);
  assert.ok(paddy.nutrientContentKgPerTon.potassiumK2O > 20, "Paddy straw should be potassium rich (>20kg/ton)");
});

test("Agronomic Baseline: Cotton Pink Bollworm Risk", () => {
  const cotton = CROP_RESIDUE_SPECS.cotton;
  assert.equal(cotton.standardRPR, 2.8);
  const recs = generateAgronomicRecommendations({
    cropKey: "cotton",
    fieldAreaAcres: 5.0,
    totalResidueTons: 11.2,
    harvestMethod: "combine_without_sms",
    daysUntilNextSowing: 20,
    soilOrganicCarbonPct: 0.45,
  });

  const mulchRec = recs.find(r => r.optionKey === "in_situ_mulch");
  assert.ok(mulchRec, "Mulch recommendation should exist");
  assert.ok(mulchRec.suitabilityScore < 30, "Mulching cotton stalks should score low due to Pink Bollworm risk");
  assert.ok(mulchRec.cautions.some(c => c.includes("Pink Bollworm")), "Caution should explicitly cite Pink Bollworm");
});

test("Agronomic Baseline: Paddy C:N Nitrogen Robbing Warning", () => {
  const recs = generateAgronomicRecommendations({
    cropKey: "paddy",
    fieldAreaAcres: 4.0,
    totalResidueTons: 6.0,
    harvestMethod: "combine_without_sms",
    daysUntilNextSowing: 15,
    soilOrganicCarbonPct: 0.48,
  });

  const incorpRec = recs.find(r => r.optionKey === "incorporation");
  assert.ok(incorpRec, "Incorporation recommendation should exist");
  assert.ok(incorpRec.cautions.some(c => c.includes("HIGH C:N RATIO") || c.includes("Nitrogen Robbing")), "Paddy incorporation must warn of nitrogen robbing");
});

test("Deterministic Financial Engine: Math Consistency", () => {
  const result = calculateResidueFinancialPlan({
    cropKey: "paddy",
    fieldAreaAcres: 4.0,
    totalResidueTons: 10.0,
    allocation: {
      mulchTons: 4.0,
      incorporationTons: 0,
      compostTons: 0,
      saleTons: 6.0,
    },
    customCosts: {
      buyerOfferPricePerTon: 2000,
      balingCostPerTon: 500,
    },
  });

  // Gross sale = 6 tons * 2000 = 12000
  assert.equal(result.grossMarketRevenueInr, 12000);
  // Baling cost = 6 tons * 500 = 3000
  assert.ok(result.totalOperationalExpensesInr >= 3000);
  // Liquid cashflow = Revenue - Expenses
  assert.ok(result.netLiquidCashFlowInr <= 9000);
  // Zero hallucination check: result must contain itemized line for biomass sale
  assert.ok(result.itemizedLines.some(l => l.id === "rev_sale" && l.totalAmountInr === 12000));
});

test("Environmental Impact: IPCC Avoided Emissions Factors", () => {
  const impact = calculateAvoidedEmissions("paddy", 10.0, "confirmed_completed", "exSituSale");
  assert.equal(impact.quantityTons, 10.0);
  assert.equal(impact.avoidedCo2eKg, 14900); // 10 tons * 1490 kg/ton
  assert.equal(impact.avoidedPm25Kg, 68); // 10 tons * 6.8 kg/ton
  assert.ok(impact.treesEquivalentAnnualAbsorption > 0);
  assert.equal(impact.factorVersion, "ICAR-CPCB-2024-v1");
});
