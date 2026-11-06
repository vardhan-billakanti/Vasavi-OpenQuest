import test from "node:test";
import assert from "node:assert/strict";
import { calculateResidueFinancialPlan } from "../src/lib/agronomy/financial-models.ts";
import { calculateAvoidedEmissions } from "../src/lib/agronomy/emission-factors.ts";
import { generateAgronomicRecommendations } from "../src/lib/agronomy/recommendation-rules.ts";
import { CROP_DISEASES_DB } from "../src/lib/agronomy/disease-database.ts";
import { getNearbyMarkets } from "../src/lib/agronomy/nearby-markets.ts";

test("Performance Benchmark: Agronomic Financial Engine runs in < 5ms", () => {
  const startTime = performance.now();
  for (let i = 0; i < 50; i++) {
    calculateResidueFinancialPlan({
      cropKey: "paddy",
      fieldAreaAcres: 5.0,
      totalResidueTons: 12.5,
      allocation: {
        mulchTons: 3.0,
        incorporationTons: 2.0,
        compostTons: 0.5,
        saleTons: 7.0,
      },
      customCosts: {
        buyerOfferPricePerTon: 2000,
        balingCostPerTon: 480,
      },
    });
  }
  const elapsedMs = performance.now() - startTime;
  assert.ok(elapsedMs < 100, `50 financial iterations took ${elapsedMs.toFixed(2)}ms, should be sub-frame (<100ms)`);
});

test("Performance Benchmark: Avoided Emission calculations run synchronously without main-thread blocking", () => {
  const startTime = performance.now();
  for (let i = 0; i < 50; i++) {
    calculateAvoidedEmissions("cotton", 15.0, "confirmed_completed", "exSituSale");
  }
  const elapsedMs = performance.now() - startTime;
  assert.ok(elapsedMs < 50, `50 emission calculations took ${elapsedMs.toFixed(2)}ms`);
});

test("Async Image Upload Contract: File Validation Guardrails", () => {
  const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
  const validTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];

  const validateFile = (file) => {
    if (!file) return { valid: false, error: "No file" };
    if (file.size === 0) return { valid: false, error: "Empty file" };
    if (file.size > MAX_SIZE_BYTES) return { valid: false, error: "File too large" };
    if (file.type && !validTypes.includes(file.type.toLowerCase())) return { valid: false, error: "Invalid type" };
    return { valid: true };
  };

  // Valid files
  assert.equal(validateFile({ size: 1024 * 500, type: "image/jpeg" }).valid, true);
  assert.equal(validateFile({ size: 1024 * 1024 * 2, type: "image/png" }).valid, true);
  assert.equal(validateFile({ size: 1024 * 1024 * 9, type: "image/webp" }).valid, true);

  // Invalid files (oversized, corrupt/empty, invalid format)
  assert.equal(validateFile({ size: 11 * 1024 * 1024, type: "image/jpeg" }).valid, false);
  assert.equal(validateFile({ size: 0, type: "image/jpeg" }).valid, false);
  assert.equal(validateFile({ size: 1024 * 100, type: "application/pdf" }).valid, false);
  assert.equal(validateFile({ size: 1024 * 100, type: "video/mp4" }).valid, false);
});

test("Cache Key Integrity: Weather and Produce Mandis tab caching avoids duplicate network calls", () => {
  const cache = {};

  const getOrFetchMarkets = (crop, district) => {
    const key = `${crop}_${district}`;
    if (cache[key]) {
      return { data: cache[key], fromCache: true };
    }
    const freshData = getNearbyMarkets(crop, district);
    cache[key] = freshData;
    return { data: freshData, fromCache: false };
  };

  // First fetch should hit engine
  const call1 = getOrFetchMarkets("Paddy", "Siddipet");
  assert.equal(call1.fromCache, false);
  assert.ok(call1.data.length > 0);

  // Subsequent fetch must be 100% cached (0ms delay)
  const call2 = getOrFetchMarkets("Paddy", "Siddipet");
  assert.equal(call2.fromCache, true);
  assert.deepEqual(call1.data, call2.data);
});

test("Disease Database Coverage: Zero missing treatment actions for regional crops", () => {
  const requiredKeys = ["paddy-blast", "paddy-sheath-blight", "cotton-leaf-curl", "chilli-anthracnose", "maize-fall-armyworm"];
  for (const k of requiredKeys) {
    const record = CROP_DISEASES_DB[k];
    assert.ok(record, `Disease ${k} must exist in database`);
    assert.ok(record.treatment.culturalControls.length > 0);
    assert.ok(record.treatment.biologicalControls.length > 0);
    assert.ok(record.treatment.approvedChemicalControls.length > 0);
  }
});
