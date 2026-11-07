import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  detectLanguage,
  detectNavigationIntent,
  generateAgronomicReply,
  type AssistantAction,
} from "@/lib/agronomy/assistant-engine";
import { DEMO_LISTINGS } from "@/lib/demo-data";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      messages = [],
      language: rawLang = "en",
      currentPage = "/",
      userRole = "farmer",
      userContext = {},
    } = body;

    const lastMessage = messages[messages.length - 1]?.content || "";
    const effectiveLang = detectLanguage(lastMessage, rawLang);

    const apiKey = process.env.GEMINI_API_KEY;
    const hasLiveKey = Boolean(apiKey && apiKey.trim().length > 10 && apiKey !== "your_gemini_api_key_here");
    const detectedAction = detectNavigationIntent(lastMessage, effectiveLang);

    // Live Gemini Model Execution if key exists
    if (hasLiveKey) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey!);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const activeListingsCount = DEMO_LISTINGS.filter((l) => l.status === "active").length;

        const systemPrompt = `You are 'రైతు మిత్ర' (Rythu Mithra - Farmer's Friend), the dedicated, practical, respectful agricultural assistant for the HarithaMila platform in Telangana.
Current User Role: ${userRole}. Current Website Page: ${currentPage}.
Target Language: ${effectiveLang === "te" ? "Telugu (తెలుగు)" : "English"}.
If user asks in Telugu or transliterated Telugu, reply in natural, polite Telugu.

HARITHAMILA WEBSITE KNOWLEDGE BASE:
- /disease: Crop disease screening, verified reference photos (Paddy Leaf Blast, Tomato Early Blight, Cotton Leaf Curl Virus, Chilli Anthracnose), IPM guidance (PJTSAU protocols), 7-day weather spray calendar (wind speed < 15km/h, rain wash-off rules), APMC mandi prices.
- /residue/identify: Stubble photo identification, stubble height, physical form.
- /residue/estimate: 4-question quantity estimator (crop, acreage, grain yield/acre, harvest method), ICAR RPR formulas, biomass tonnage range.
- /residue/value: Allocation sliders (surface mulch, rotavator incorporation, compost, sale), cashflow vs soil nutrient savings.
- /marketplace: Biomass marketplace with ${activeListingsCount} verified listings, privacy-protected farm details until order confirmation.
- /buyer: Dedicated Buyer Portal for industrial off-takers to browse residue, issue purchase requests, dispatch collection, and confirm weighbridge slips.
- /marketplace/orders: Order tracking, vehicle assignment, certified weighbridge slips.
- /soil: Soil organic carbon (SOC) diagnostics, pH, fertilizer recommendations.
- /impact: Telangana annual emissions ledger, avoided CO2e, smoke PM2.5 reduction, living soil carbon graph.

SAFETY & TRACEABILITY RULES:
1. Always ground advice in PJTSAU, ICAR-CRIDA, and CIB&RC standards. Never invent pesticide names, dosages, or guaranteed cures.
2. State Pre-Harvest Intervals (PHI) and safety precautions (mask/gloves) whenever chemical sprays are discussed.
3. Weather spraying: warn against spraying when wind > 15 km/h or rain is expected within 4-6 hours.
4. Paddy residue: incorporation of high C:N (80:1) straw causes temporary nitrogen lockup ('nitrogen robbing'); recommend 30-35 kg Urea/acre.
5. Cotton stalks: NEVER leave standing in field due to Pink Bollworm pupae carryover.
6. When key details are missing (e.g. crop or symptoms not mentioned), ask a brief follow-up question.
7. Keep answers concise, practical, and respectful with short bulleted steps.`;

        const formattedHistory = messages.slice(0, -1).map((m: any) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        }));

        const chat = model.startChat({
          history: [
            { role: "user", parts: [{ text: "System Instructions: " + systemPrompt }] },
            {
              role: "model",
              parts: [{
                text: effectiveLang === "te"
                  ? "నమస్కారం! నేను రైతు మిత్రను. హరితమిళ వేదిక ద్వారా పంట తెగుళ్ల నివారణ, వ్యర్థాల సద్వినియోగం, మరియు మార్కెట్ వివరాలపై మీకు సహాయం చేయడానికి సిద్ధంగా ఉన్నాను. చెప్పండి, మీకు ఏ సమాచారం కావాలి?"
                  : "Namaskaram! I am Rythu Mithra, your HarithaMila agricultural assistant. How can I help you with crop diseases, residue management, or the marketplace today?"
              }],
            },
            ...formattedHistory,
          ],
        });

        const result = await chat.sendMessage(lastMessage);
        const replyText = result.response.text();

        return NextResponse.json({
          success: true,
          isLiveAI: true,
          provider: "Google Gemini 1.5 Flash (Grounded)",
          reply: replyText,
          action: detectedAction,
          language: effectiveLang,
        });
      } catch (geminiError: any) {
        console.warn("Live Gemini call failed, falling back to grounded domain reasoning:", geminiError?.message);
      }
    }

    // Grounded Agricultural & HarithaMila Knowledge Engine
    const engineResult = generateAgronomicReply({
      query: lastMessage,
      lang: effectiveLang,
      currentPage,
      userRole,
      userContext,
    });

    return NextResponse.json({
      success: true,
      isLiveAI: false,
      provider: engineResult.provider,
      reply: engineResult.reply,
      action: engineResult.action,
      language: engineResult.language,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to process chat query",
      },
      { status: 500 }
    );
  }
}
