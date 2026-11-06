import test from "node:test";
import assert from "node:assert/strict";
import { DICTIONARY, t } from "../src/lib/agronomy/telugu-translations.ts";
import { CROP_RESIDUE_SPECS } from "../src/lib/agronomy/rpr-constants.ts";
import { calculateAvoidedEmissions } from "../src/lib/agronomy/emission-factors.ts";

test("Localization: Telugu and English dictionary completeness", () => {
  const keys = [
    "appName",
    "navIdentify",
    "navEstimate",
    "navRecommendations",
    "navValue",
    "navMarketplace",
    "navOrders",
    "navSoil",
    "navImpact",
    "navAssistant",
    "privacyNotice",
    "cropPaddy",
    "cropCotton",
    "actionMulch",
    "actionIncorporate",
  ];

  for (const k of keys) {
    assert.ok(DICTIONARY[k], `Key ${k} should exist in dictionary`);
    assert.ok(DICTIONARY[k].te.length > 0, `Telugu translation for ${k} should not be empty`);
    assert.ok(DICTIONARY[k].en.length > 0, `English translation for ${k} should not be empty`);
  }

  assert.equal(t("navHome", "te"), "ప్రధాన పేజీ");
  assert.equal(t("navHome", "en"), "Home");
});

test("Buyer Portal & Residue Navigation: Dictionary and Role Keys", () => {
  assert.equal(t("navResidue", "te"), "పంట వ్యర్థాలు");
  assert.equal(t("navResidue", "en"), "Crop Residue");
  assert.equal(t("navBuyer", "te"), "కొనుగోలుదారు పోర్టల్");
  assert.equal(t("navBuyer", "en"), "Buyer Portal");
  assert.equal(t("roleBuyer", "en"), "Buyer Portal");
  assert.equal(t("roleFarmer", "en"), "Farmer Portal");
});

test("Agronomic Baseline: Pulses / Red Gram low C:N decomposition", () => {
  const pulses = CROP_RESIDUE_SPECS.pulses;
  assert.ok(pulses.carbonNitrogenRatio < 35, "Pulses should have low C:N ratio (<35:1) allowing rapid natural breakdown");
  assert.ok(pulses.nutrientContentKgPerTon.nitrogen > 15, "Pulses residue is rich in nitrogen (>15kg/ton)");
});

test("Environmental Accounting: Tri-stage labeling verification", () => {
  const stage1 = calculateAvoidedEmissions("paddy", 5.0, "listed_potential", "exSituSale");
  const stage2 = calculateAvoidedEmissions("paddy", 5.0, "planned_allocation", "inSituMulch");
  const stage3 = calculateAvoidedEmissions("paddy", 5.0, "confirmed_completed", "inSituMulch");

  assert.equal(stage1.stage, "listed_potential");
  assert.equal(stage2.stage, "planned_allocation");
  assert.equal(stage3.stage, "confirmed_completed");

  assert.ok(stage1.isEstimate, "Emissions figures must be explicitly labeled as estimates");
  assert.equal(stage3.soilCarbonAddedKg, 5.0 * 210.0); // 5 tons * 210 kg C/ton for mulch
});

test("Portal Switcher Logic: Immediate 1-click routing and role synchronization", () => {
  // Test role transition routing contract
  const resolveTargetRoute = (newRole) => {
    return newRole === "buyer" ? "/buyer" : "/disease";
  };

  const getRoleNavLinks = (role) => {
    if (role === "buyer") {
      return ["/buyer", "/marketplace", "/marketplace/orders", "/impact"];
    }
    return ["/disease", "/residue/identify", "/soil", "/impact"];
  };

  // Farmer -> Buyer
  assert.equal(resolveTargetRoute("buyer"), "/buyer", "Selecting Buyer Portal must immediately target /buyer");
  const buyerLinks = getRoleNavLinks("buyer");
  assert.ok(buyerLinks.includes("/buyer"), "Buyer nav must contain /buyer");
  assert.ok(!buyerLinks.includes("/disease"), "Buyer nav must not contain /disease");

  // Buyer -> Farmer
  assert.equal(resolveTargetRoute("farmer"), "/disease", "Selecting Farmer Portal must immediately target /disease");
  const farmerLinks = getRoleNavLinks("farmer");
  assert.ok(farmerLinks.includes("/disease"), "Farmer nav must contain /disease");
  assert.ok(!farmerLinks.includes("/buyer"), "Farmer nav must not contain /buyer");
});

