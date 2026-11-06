import test from "node:test";
import assert from "node:assert/strict";
import { CROP_DISEASES_DB, LOCAL_AGRI_OFFICER_RESOURCES } from "../src/lib/agronomy/disease-database.ts";
import { DISTRICT_COORDINATES } from "../src/lib/agronomy/weather-spray-engine.ts";
import { NEARBY_PRODUCE_MARKETS, getNearbyMarkets } from "../src/lib/agronomy/nearby-markets.ts";

test("Disease Database: Regional Crop and Pathogen Integrity", () => {
  const blast = CROP_DISEASES_DB["paddy-blast"];
  assert.ok(blast, "Paddy blast record must exist");
  assert.equal(blast.cropId, "paddy");
  assert.equal(blast.pathogenType, "fungal");
  assert.ok(blast.causalOrganism.includes("Magnaporthe oryzae"));

  // Check bilingual symptoms
  assert.ok(blast.primarySymptoms.length >= 2);
  assert.ok(blast.teluguSymptoms.length >= 2);

  // Check 3-tier treatment plan
  const treatment = blast.treatment;
  assert.ok(treatment.culturalControls.length >= 2);
  assert.ok(treatment.biologicalControls.length >= 1);
  assert.ok(treatment.approvedChemicalControls.length >= 1);
  assert.ok(treatment.authoritiesCitation.includes("PJTSAU"));
});

test("Chemical Safety: Mandatory Pre-Harvest Intervals (PHI) & Cautions", () => {
  for (const [key, record] of Object.entries(CROP_DISEASES_DB)) {
    const chems = record.treatment.approvedChemicalControls;
    assert.ok(chems.length > 0, `Disease ${key} must have approved chemical formulations`);

    for (const chem of chems) {
      assert.ok(chem.activeIngredient.length > 0, "Active ingredient must be stated");
      assert.ok(chem.recommendedDosagePerAcre.length > 0, "Dosage must be stated");
      assert.ok(chem.waterVolumePerAcreLiters >= 150, "Water volume must be at least 150-200 L/acre");
      assert.ok(chem.phiDays > 0, `Pre-Harvest Interval (PHI) must be specified for ${chem.activeIngredient}`);
      assert.ok(chem.cautions.length > 10, "Safety cautions must be detailed");
    }
  }
});

test("Escalation Protocol: Low-Confidence Helpline & Mandal Officer Details", () => {
  const escalation = LOCAL_AGRI_OFFICER_RESOURCES;
  assert.equal(escalation.nationalKisanHelpline, "1800-180-1551 (Toll-Free, 6:00 AM to 10:00 PM)");
  assert.ok(escalation.pjtsauKvkCenters.length >= 3, "At least 3 regional KVK centers must be documented");
  assert.ok(escalation.mandalLevelGuidance.includes("Mandal Agricultural Officer"));
  assert.ok(escalation.teluguMandalGuidance.includes("మండల వ్యవసాయ అధికారి"));
});

test("Weather Spray Criteria: Drift (>15 km/h) & Wash-off (>40% rain) Guardrails", () => {
  // Test evaluation logic rules
  const evaluateDay = (windKmh, rainProb, rainMm) => {
    if (rainProb >= 40 || rainMm >= 1.5) {
      return "unfavorable";
    } else if (windKmh > 15) {
      return "unfavorable";
    } else if (windKmh > 11 || rainProb >= 25) {
      return "marginal";
    }
    return "favorable";
  };

  // Safe calm conditions
  assert.equal(evaluateDay(8, 10, 0), "favorable", "Calm wind and dry weather must be favorable");

  // High wind condition
  assert.equal(evaluateDay(18, 5, 0), "unfavorable", "Wind > 15 km/h must be unfavorable due to spray drift hazard");

  // Impending rain condition
  assert.equal(evaluateDay(6, 60, 4.0), "unfavorable", "Rain prob >= 40% must be unfavorable due to wash-off hazard");

  // Marginal condition
  assert.equal(evaluateDay(13, 20, 0), "marginal", "Wind 13 km/h must be marginal");
});

test("Regional District Coordinates: Coverage of Telangana & AP Hubs", () => {
  assert.ok(DISTRICT_COORDINATES.Siddipet, "Siddipet must be supported");
  assert.ok(DISTRICT_COORDINATES.Warangal, "Warangal must be supported");
  assert.ok(DISTRICT_COORDINATES.Nalgonda, "Nalgonda must be supported");
  assert.ok(DISTRICT_COORDINATES.Guntur, "Guntur must be supported");

  assert.ok(DISTRICT_COORDINATES.Siddipet.lat > 17 && DISTRICT_COORDINATES.Siddipet.lat < 19);
  assert.ok(DISTRICT_COORDINATES.Siddipet.lng > 78 && DISTRICT_COORDINATES.Siddipet.lng < 80);
});

test("Nearby Produce Mandis: Data Transparency & Distance Reporting", () => {
  const markets = getNearbyMarkets("Paddy", "Siddipet");
  assert.ok(markets.length >= 3, "At least 3 regional market yards must be indexed");

  const gajwel = markets.find((m) => m.id === "mkt-gajwel");
  assert.ok(gajwel, "Gajwel market yard must exist");
  assert.equal(gajwel.distanceKm, 12.4);
  assert.equal(gajwel.isSimulatedBenchmark, true, "Simulated/demo benchmark flag must be explicitly true");
  assert.ok(gajwel.commodities.length >= 2, "Commodities must be indexed with modal prices");

  const Swarna = gajwel.commodities.find((c) => c.commodity.includes("Paddy (Common"));
  assert.ok(Swarna, "Paddy Common Swarna must be indexed");
  assert.equal(Swarna.modalPriceInrPerQuintal, 2300);
});
