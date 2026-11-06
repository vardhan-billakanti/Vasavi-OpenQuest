import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  detectLanguage,
  detectNavigationIntent,
  generateAgronomicReply,
} from "../src/lib/agronomy/assistant-engine.ts";

describe("Rythu Mithra Agricultural Assistant & Navigation Engine", () => {
  it("Answers Rice Blast with specific PJTSAU Tricyclazole protocol (not canned)", () => {
    const result = generateAgronomicReply({
      query: "వరిలో అగ్గి తెగులు వచ్చింది, ఏ మందు పిచికారీ చేయాలి?",
      lang: "te",
    });
    assert.equal(result.language, "te");
    assert.ok(result.reply.includes("ట్రైసైక్లాజోల్") || result.reply.includes("Tricyclazole"));
    assert.ok(result.reply.includes("PJTSAU"));
    assert.ok(result.reply.includes("PHI") || result.reply.includes("వ్యవధి"));
  });

  it("Answers Cotton Stalk query with mandatory Pink Bollworm carryover warning", () => {
    const result = generateAgronomicReply({
      query: "Can I leave cotton stalks in the field post harvest?",
      lang: "en",
    });
    assert.equal(result.language, "en");
    assert.ok(result.reply.toLowerCase().includes("pink bollworm"));
    assert.ok(result.reply.toLowerCase().includes("shred") || result.reply.toLowerCase().includes("stalk"));
  });

  it("Paddy straw incorporation cautions on nitrogen robbing and suggests urea", () => {
    const result = generateAgronomicReply({
      query: "వరి గడ్డిని భూమిలో కలియదున్నితే నత్రజని లోపం వస్తుందా?",
      lang: "te",
    });
    assert.equal(result.language, "te");
    assert.ok(result.reply.includes("నత్రజని లోపం") || result.reply.includes("Nitrogen Robbing"));
    assert.ok(result.reply.includes("యూరియా") || result.reply.includes("Urea"));
  });

  it("Asks polite clarifying follow-up when crop or symptom details are missing", () => {
    const result = generateAgronomicReply({
      query: "నా పంటలో తెగులు వచ్చింది, ఏ మందు కొట్టాలి?",
      lang: "te",
    });
    assert.ok(result.reply.includes("ఏ పంట") || result.reply.includes("లక్షణాలు"));
  });

  it("Detects navigation intent: Open Buyer Portal", () => {
    const action = detectNavigationIntent("Open Buyer Portal please", "en");
    assert.ok(action);
    assert.equal(action.href, "/buyer");
    assert.ok(action.label.toLowerCase().includes("buyer portal"));

    const result = generateAgronomicReply({ query: "Open Buyer Portal", lang: "en" });
    assert.ok(result.action);
    assert.equal(result.action.href, "/buyer");
  });

  it("Detects navigation intent: Telugu command for Quantity Estimator", () => {
    const action = detectNavigationIntent("వ్యర్థాల పరిమాణం లెక్కించే పేజీకి తీసుకెళ్ళు", "te");
    assert.ok(action);
    assert.equal(action.href, "/residue/estimate");

    const result = generateAgronomicReply({ query: "వ్యర్థాల పరిమాణం లెక్కించే పేజీకి తీసుకెళ్ళు", lang: "te" });
    assert.ok(result.action);
    assert.equal(result.action.href, "/residue/estimate");
  });

  it("Detects navigation intent: Show orders", () => {
    const action = detectNavigationIntent("Show my orders and truck logistics", "en");
    assert.ok(action);
    assert.equal(action.href, "/marketplace/orders");

    const result = generateAgronomicReply({ query: "Show my orders and truck logistics", lang: "en" });
    assert.ok(result.action);
    assert.equal(result.action.href, "/marketplace/orders");
  });

  it("Supports natural Telugu-English mixed query", () => {
    const lang = detectLanguage("Paddy lo blast rogam vachindi, em spray cheyali?");
    assert.equal(lang, "te");

    const result = generateAgronomicReply({
      query: "Paddy lo blast rogam vachindi, em spray cheyali?",
      lang: "te",
    });
    assert.equal(result.language, "te");
    assert.ok(result.reply.includes("ట్రైసైక్లాజోల్") || result.reply.includes("వరి"));
  });

  it("Weather spraying rules enforce wind drift and rain wash-off guardrails", () => {
    const result = generateAgronomicReply({
      query: "Is it safe to spray pesticides during high wind?",
      lang: "en",
    });
    assert.ok(result.reply.includes("15 km/h"));
    assert.ok(result.reply.toLowerCase().includes("drift"));
  });

  it("Provides live market data and protects farmer private contact", () => {
    const result = generateAgronomicReply({
      query: "What is the marketplace price for paddy straw in Telangana?",
      lang: "en",
    });
    assert.ok(result.reply.includes("₹1,850") || result.reply.includes("₹2,100") || result.reply.includes("₹1,950"));
    assert.ok(result.reply.toLowerCase().includes("privacy") || result.reply.toLowerCase().includes("protected"));
  });
});
