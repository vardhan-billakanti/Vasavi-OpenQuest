import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { CROP_RESIDUE_SPECS } from "@/lib/agronomy/rpr-constants";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages = [], language = "te", userContext = {} } = body;

    const lastMessage = messages[messages.length - 1]?.content || "";
    const apiKey = process.env.GEMINI_API_KEY;
    const hasLiveKey = Boolean(apiKey && apiKey !== "your_gemini_api_key_here");

    if (hasLiveKey) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey!);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const systemPrompt = `You are 'రైతు మిత్ర' (Rythu Mithra - Farmer's Friend), an expert agronomy AI assistant specialized in crop residue management and soil health for Telangana and Andhra Pradesh farmers.
Language instruction: Respond primarily in natural, polite, respectful Telugu (తెలుగు) or English depending on user request or language setting (${language}). Use familiar Telangana agricultural terms (e.g. కలుపు, మోళ్లు, రోటవేటర్, సేంద్రియ కర్బనం, పచ్చిరొట్ట, దుక్కి, బేల్స్).

Authorized Farm Context for this user:
- Farm Name: ${userContext.farmName || "Siddipet Model Farm"}
- District: ${userContext.district || "Siddipet, Telangana"}
- Active Crop: ${userContext.activeCrop || "Paddy (Rice)"}
- Field Area: ${userContext.acres || "4.5"} Acres
- Latest Soil Organic Carbon (OC): ${userContext.soilOc || "0.48% (Low)"}
- Available Biomass: ${userContext.residueTons || "6.2"} Tons

CRITICAL SAFETY & TRACEABILITY RULES:
1. Ground your advice strictly in verified ICAR-CRIDA, PJTSAU, and CPCB scientific recommendations.
2. NEVER invent market prices, baling costs, or promised profits. Always tell the farmer to check the Marketplace tab for actual verified buyer contract offers.
3. If high C:N straw (like paddy) is mentioned for incorporation, ALWAYS caution the farmer about temporary nitrogen lockup ('nitrogen robbing') and recommend 30-35 kg Urea/acre or microbial decomposer consortia.
4. If cotton stalks are mentioned, warn them NEVER to leave standing stalks in the field due to Pink Bollworm pupae carryover.
5. If the farmer asks a question with insufficient details (e.g. "Can I incorporate my straw?"), ask them: "When are you planning to sow your next crop? How many days do you have?" Communicate scientific uncertainty honestly.
6. Machinery rental is out of scope. Do not recommend hiring equipment or rental providers.`;

        // Format conversation history for Gemini
        const formattedHistory = messages.slice(0, -1).map((m: any) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        }));

        const chat = model.startChat({
          history: [
            {
              role: "user",
              parts: [{ text: "System Context & Role Definition: " + systemPrompt }],
            },
            {
              role: "model",
              parts: [{ text: "నమస్కారం రైతు సోదరులారా! నేను రైతు మిత్రను. మీ పొలంలోని పంట వ్యర్థాల సద్వినియోగం మరియు నేల ఆరోగ్యం పెంపొందించడంపై ICAR మరియు PJTSAU నిబంధనల ప్రకారం ఖచ్చితమైన సలహాలు అందించడానికి సిద్ధంగా ఉన్నాను. చెప్పండి, మీ సందేహం ఏమిటి?" }],
            },
            ...formattedHistory,
          ],
        });

        const response = await chat.sendMessage(lastMessage);
        const replyText = response.response.text();

        return NextResponse.json({
          success: true,
          isLiveAI: true,
          provider: "Google Gemini 1.5 Flash (Grounded)",
          reply: replyText,
          language,
        });
      } catch (geminiError: any) {
        console.warn("Live Gemini Assistant error, falling back to grounded rule base:", geminiError?.message);
      }
    }

    // Grounded Agronomic Fallback Assistant (Rule-based domain Q&A)
    const query = lastMessage.toLowerCase();
    let reply = "";

    if (query.includes("వరి") || query.includes("paddy") || query.includes("గడ్డి") || query.includes("straw") || query.includes("parali")) {
      reply = language === "te"
        ? `వరి గడ్డి నిర్వహణపై ICAR & PJTSAU సిఫార్సులు:\n\n` +
          `1. **భూమిలో కలియదున్నడం (రోటవేటర్):** మీ పొలంలో సేంద్రియ కర్బనం తక్కువగా ఉన్నప్పుడు ఇది చాలా మంచిది. అయితే వరి గడ్డిలో కార్బన్-నత్రజని నిష్పత్తి (C:N 80:1) ఎక్కువగా ఉండటం వలన, నేలలోని నత్రజని సూక్ష్మజీవుల ద్వారా లాక్కోబడుతుంది. దీని నివారణకు ఎకరానికి 30-35 కిలోల యూరియా లేదా డీకంపోజర్ ద్రావణాన్ని చల్లి రోటవేటర్‌తో దున్నాలి.\n\n` +
          `2. **మల్చింగ్ (హ్యాపీ సీడర్):** తరువాతి పంటగా శనగ లేదా మినుములు వేస్తున్నట్లయితే గడ్డిని నేలపైనే ఉంచి విత్తుకోవచ్చు. 2-3 తడుల నీరు ఆదా అవుతుంది.\n\n` +
          `3. **బేలింగ్ & విక్రయం:** మీకు దుక్కికి సమయం లేకపోతే (<15 రోజులు), బేల్స్ తయారుచేసి మార్కెట్‌లోని బయో-ఎనర్జీ లేదా పేపర్ మిల్లులకు టన్నుకు ₹1,800 - ₹2,200 కు అమ్ముకోవచ్చు.\n\n` +
          `*సలహా: ఖచ్చితమైన వ్యయాలు మరియు కొనుగోలుదారుల కోసం మన 'మార్కెట్' మరియు 'విలువ' ట్యాబ్‌లను చూడండి.*`
        : `Agronomic Guidance for Paddy Straw (ICAR & PJTSAU Protocol):\n\n` +
          `1. **Soil Incorporation (Rotavator):** Excellent for building Soil Organic Carbon (SOC). However, due to wide C:N ratio (80:1), temporary nitrogen lockup occurs. Apply 30-35 kg Urea/acre or microbial decomposer spray before tilling to prevent nitrogen starvation in the next crop.\n\n` +
          `2. **In-situ Mulching (Happy Seeder):** Ideal for zero-till sowing of pulses or wheat through standing stubble. Conserves 2-3 irrigations and suppresses early weeds.\n\n` +
          `3. **Ex-situ Biomass Sale:** If your turnaround window to the next crop is tight (<15 days), baling and selling to local 2G ethanol or biomass power plants yields immediate cash flow without burning.\n\n` +
          `*Note: Review the Value & Marketplace tabs for exact contract prices and logistics.*`;
    } else if (query.includes("పత్తి") || query.includes("cotton") || query.includes("కట్టె") || query.includes("stalk")) {
      reply = language === "te"
        ? `పత్తి కట్టె నిర్వహణపై కీలక హెచ్చరిక:\n\n` +
          `⚠️ **గులాబీ రంగు పురుగు (పింక్ బోల్‌వార్మ్) నివారణ:** పత్తి కట్టెలను పొలంలో అలాగే ఉంచకూడదు. ఎందుకంటే పురుగు కోశస్థ దశలో కట్టెల లోపల నిద్రావస్థలో ఉండి వచ్చే పంటకు వ్యాపిస్తుంది.\n\n` +
          `✅ **సరైన పద్ధతి:** పత్తి కట్టెను ట్రాక్టర్ ష్రెడ్డర్ ద్వారా చిన్న ముక్కలుగా చేసి భూమిలో కలియదున్నాలి లేదా బయోమాస్ విద్యుత్ కేంద్రాలు, బయోచార్ యూనిట్లకు తరలించాలి.\n\n` +
          `మీ వద్ద ఎంత విస్తీర్ణంలో పత్తి కట్టె ఉంది? దాని ఆధారంగా ఖచ్చితమైన పరిమాణాన్ని లెక్కించవచ్చు.`
        : `Crucial Pest Advisory for Cotton Stalks:\n\n` +
          `⚠️ **Pink Bollworm (Pectinophora gossypiella) Control:** Never leave standing cotton stalks in the field. Diapausing larvae survive inside stalk rinds and carry over to the next season.\n\n` +
          `✅ **Recommended Action:** Shred stalks finely using a flail mower/shredder and incorporate into soil, or bale and supply to biochar or biomass briquetting facilities.\n\n` +
          `What is your field acreage? We can calculate your exact tonnage in the Quantity Estimator.`;
    } else if (query.includes("నేల") || query.includes("soil") || query.includes("carbon") || query.includes("కర్బనం")) {
      reply = language === "te"
        ? `నేల ఆరోగ్యం & సేంద్రియ కర్బనం (Organic Carbon) మెరుగుదల:\n\n` +
          `- తెలంగాణ నేలల్లో సేంద్రియ కర్బనం సాధారణంగా 0.35% నుండి 0.50% వరకు మాత్రమే ఉంటుంది. ఆరోగ్యకరమైన నేలకు కనీసం 0.75% ఉండాలి.\n` +
          `- పంట వ్యర్థాలను తగులబెట్టకుండా పొలంలో కలపడం ద్వారా ఎకరానికి 300-400 కిలోల స్థిర సేంద్రియ కర్బనం నేలకు చేరుతుంది.\n` +
          `- మీ పొలం యొక్క ఖచ్చితమైన నేల పరీక్ష వివరాలను నమోదు చేయడానికి 'నేల ఆరోగ్యం' ట్యాబ్‌ని ఉపయోగించండి.`
        : `Soil Health & Organic Carbon (SOC) Improvement:\n\n` +
          `- Deccan plateau soils frequently register low SOC (0.35% - 0.50%). A healthy, resilient soil requires >0.75% SOC.\n` +
          `- Incorporating or composting crop residue returns 300-400 kg of organic carbon per acre, increasing water-holding capacity by up to 20%.\n` +
          `- Visit the 'Soil Health' tab to enter your soil test values and view comparable multi-season trends.`;
    } else {
      reply = language === "te"
        ? `నమస్కారం! నేను మీ రైతు మిత్రను. మీ పంట వ్యర్థాలను ఎలా నిర్వహించాలో (భూమిలో కలపడం, మల్చింగ్, కంపోస్ట్ లేదా మార్కెట్లో విక్రయం) శాస్త్రీయంగా సహాయం చేయగలను.\n\n` +
          `మీకు సరైన సలహా ఇవ్వడానికి దయచేసి చెప్పండి:\n` +
          `1. మీ పొలంలో ఉన్న పంట ఏది? (వరి, పత్తి, మొక్కజొన్న, మొదలైనవి)\n` +
          `2. తదుపరి పంట వేయడానికి ఎన్ని రోజుల సమయం ఉంది?\n` +
          `3. మీ పొలంలో నీటి వసతి (బోరు/కాలువ) ఉందా?`
        : `Hello! I am Rythu Mithra, your crop residue and soil health agronomy assistant.\n\n` +
          `To provide the most accurate, soil-aware guidance, could you please share:\n` +
          `1. What crop residue is currently in your field? (Paddy, Cotton, Maize, etc.)\n` +
          `2. How many days until you sow your next crop?\n` +
          `3. Do you have irrigation available (borewell/canal)?`;
    }

    return NextResponse.json({
      success: true,
      isLiveAI: false,
      provider: "Agronomic Knowledge Base (Offline Safe Mode - Add GEMINI_API_KEY for dynamic generative chat)",
      reply,
      language,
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
