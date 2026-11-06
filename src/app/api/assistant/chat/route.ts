import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { CROP_RESIDUE_SPECS } from "@/lib/agronomy/rpr-constants";
import { CROP_DISEASES_DB } from "@/lib/agronomy/disease-database";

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

        const systemPrompt = `You are 'రైతు మిత్ర' (Rythu Mithra - Farmer's Friend), an expert agronomy and crop protection AI assistant specialized in:
1. Crop residue management and soil organic carbon (SOC) enhancement.
2. Crop disease identification, leaf symptoms, and Integrated Pest Management (IPM) for Telangana and Andhra Pradesh farmers (PJTSAU & ICAR protocols).
3. Weather-safe spraying advisory (temperature, wind drift, rain wash-off rules).
4. Physical produce marketing at local APMC mandis.

Language instruction: Respond primarily in natural, polite, respectful Telugu (తెలుగు) or English depending on user request or language setting (${language}). Use familiar Telangana agricultural terms (e.g. తెగులు, పురుగు, పిచికారీ, ఆకు మచ్చలు, కొమ్మ ఎండు, ముడుత, కలుపు, రోటవేటర్, సేంద్రియ కర్బనం, పచ్చిరొట్ట, దుక్కి, బేల్స్).

Authorized Farm Context for this user:
- Farm Name: ${userContext.farmName || "Siddipet Model Farm"}
- District: ${userContext.district || "Siddipet, Telangana"}
- Active Crop: ${userContext.activeCrop || "Paddy (Rice)"}
- Field Area: ${userContext.acres || "4.5"} Acres
- Latest Soil Organic Carbon (OC): ${userContext.soilOc || "0.48% (Low)"}
- Available Biomass: ${userContext.residueTons || "6.2"} Tons

CRITICAL SAFETY & TRACEABILITY RULES:
1. Ground your advice strictly in verified ICAR-CRIDA, PJTSAU, and CIB&RC scientific recommendations.
2. NEVER invent pesticide active ingredients, unsupported chemical dosages, or guaranteed cure promises. Always prioritize Cultural (sanitation, spacing) and Biological (Trichoderma, Pseudomonas, NSKE) controls alongside approved chemicals.
3. Always mention Pre-Harvest Intervals (PHI) and Personal Protective Equipment (PPE) when chemical sprays are discussed.
4. Weather Spray Rule: Warn farmers never to spray when wind speeds exceed 15 km/h (drift hazard) or when rainfall is anticipated within 4-6 hours (wash-off risk).
5. Residue Rule: If high C:N straw (like paddy) is mentioned for incorporation, ALWAYS caution the farmer about temporary nitrogen lockup ('nitrogen robbing') and recommend 30-35 kg Urea/acre.
6. Cotton Rule: Never leave standing cotton stalks due to Pink Bollworm pupae carryover.
7. Machinery rental is out of scope. Do not recommend hiring equipment or rental providers.`;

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
              parts: [{ text: "నమస్కారం రైతు సోదరులారా! నేను రైతు మిత్రను. మీ పొలంలోని పంట వ్యర్థాల సద్వినియోగం, పంట తెగుళ్ల నివారణ మరియు నేల ఆరోగ్యం పెంపొందించడంపై ICAR మరియు PJTSAU నిబంధనల ప్రకారం ఖచ్చితమైన సలహాలు అందించడానికి సిద్ధంగా ఉన్నాను. చెప్పండి, మీ సందేహం ఏమిటి?" }],
            },
            ...formattedHistory,
          ],
        });

        const response = await chat.sendMessage(lastMessage);
        const replyText = response.response.text();

        return NextResponse.json({
          success: true,
          isLiveAI: true,
          provider: "Google Gemini 1.5 Flash (Grounded Agronomy & IPM)",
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

    // 1. Crop Disease / Pest Queries
    if (
      query.includes("తెగులు") ||
      query.includes("వ్యాధి") ||
      query.includes("disease") ||
      query.includes("blast") ||
      query.includes("blight") ||
      query.includes("మచ్చ") ||
      query.includes("పురుగు") ||
      query.includes("pest") ||
      query.includes("ముడుత") ||
      query.includes("కాయ కుళ్లు")
    ) {
      if (query.includes("వరి") || query.includes("paddy") || query.includes("blast") || query.includes("అగ్గి")) {
        reply = language === "te"
          ? `వరి అగ్గి తెగులు (Blast) నివారణపై PJTSAU శాస్త్రీయ సిఫార్సులు:\n\n` +
            `🔍 **లక్షణాలు:** ఆకులపై కంటి ఆకారపు మచ్చలు ఏర్పడి, మధ్యలో బూడిద రంగు మరియు అంచులు గోధుమ రంగులో ఉంటాయి.\n\n` +
            `🌱 **సాగు & జీవ నియంత్రణ:**\n` +
            `- నత్రజని ఎరువులను అధికంగా వాడకూడదు; ఆకు రంగు చార్ట్ (LCC) ఆధారంగా 3 దఫాలుగా వేయాలి.\n` +
            `- సూడోమోనాస్ ఫ్లోరోసెన్స్ @ 10 గ్రాములు లీటరు నీటికి కలిపి పిచికారీ చేయాలి.\n\n` +
            `💊 **ఆమోదిత రసాయన నియంత్రణ (PJTSAU):**\n` +
            `- ట్రైసైక్లాజోల్ 75% WP @ 120-150 గ్రాములు 200 లీటర్ల నీటిలో కలిపి ఎకరానికి పిచికారీ చేయాలి.\n` +
            `- లేదా ఐసోప్రోథియోలేన్ 40% EC @ 300 మి.లీ / ఎకరానికి వాడవచ్చు.\n` +
            `- కనీసం 30 రోజుల వ్యవధి (PHI) పాటించాలి. గాలి తక్కువగా ఉన్న ఉదయం వేళల్లో మాత్రమే పిచికారీ చేయాలి.`
          : `Scientific Management of Rice Blast (PJTSAU & ICAR Protocol):\n\n` +
            `🔍 **Diagnostic Symptoms:** Spindle-shaped/eye-shaped elliptical lesions with gray centers and brown margins on leaves and blackening at panicle neck.\n\n` +
            `🌱 **Cultural & Biological Control:**\n` +
            `- Split nitrogen application into 3 doses using Leaf Color Chart (LCC); avoid heavy single doses.\n` +
            `- Foliar spray of Pseudomonas fluorescens @ 10g/L water at early tillering.\n\n` +
            `💊 **Approved Chemical Control (CIB&RC Registered):**\n` +
            `- Tricyclazole 75% WP @ 120-150 g/acre in 200 liters of water at first symptom onset.\n` +
            `- Or Isoprothiolane 40% EC @ 300 ml/acre.\n` +
            `- Observe a 30-day Pre-Harvest Interval (PHI). Wear protective mask and avoid spraying against wind.`;
      } else if (query.includes("మిర్చి") || query.includes("chilli") || query.includes("కొమ్మ") || query.includes("rot")) {
        reply = language === "te"
          ? `మిరప కొమ్మ ఎండు & కాయ కుళ్లు (Anthracnose) నివారణ:\n\n` +
            `- **లక్షణాలు:** పండిన కాయలపై గుండ్రటి గుంటల వంటి నల్లటి చుక్కలు మరియు కొమ్మలు పైనుండి కిందికి ఎండిపోవడం.\n` +
            `- **యాజమాన్యం:** వ్యాధి సోకిన కొమ్మలను తుంచి కాల్చివేయాలి. డ్రిప్ విధానాన్ని అనుసరించాలి.\n` +
            `- **నివారణ మందులు:** అజోక్సిస్ట్రోబిన్ + డైఫెనోకోనజోల్ @ 200 మి.లీ / ఎకరానికి (200 లీటర్ల నీటిలో) లేదా కాపర్ ఆక్సిక్లోరైడ్ 50% WP @ 500 గ్రా/ఎకరానికి పిచికారీ చేయాలి.\n` +
            `- వర్ష సూచన ఉన్నప్పుడు పిచికారీ చేయకూడదు.`
          : `Management of Chilli Anthracnose & Dieback:\n\n` +
            `- **Symptoms:** Sunken circular lesions with concentric black rings on ripe pods, accompanied by twigs drying downwards.\n` +
            `- **Cultural Sanitation:** Prune and destroy dead twigs; adopt drip irrigation to avoid wet foliage.\n` +
            `- **Approved Fungicides:** Azoxystrobin + Difenoconazole @ 200 ml/acre in 200 L water, or Copper Oxychloride 50% WP @ 500 g/acre.\n` +
            `- Observe 7-day Pre-Harvest Interval (PHI).`;
      } else {
        reply = language === "te"
          ? `పంట తెగుళ్ల గుర్తింపు & సమగ్ర సస్యరక్షణ (IPM):\n\n` +
            `మీ పంటలో ఏ భాగంపై (ఆకులు, కాండం, కాయలు) సమస్య కనిపిస్తోంది? దయచేసి వివరంగా చెప్పండి లేదా మన **'పంట వ్యాధులు' (Crop Disease)** ట్యాబ్‌లో ఫోటోను అప్‌లోడ్ చేసి విశ్లేషించుకోండి.\n\n` +
            `ముఖ్య గమనిక: లక్షణాలు అస్పష్టంగా ఉంటే అనుమానాస్పద రోగ నిర్ధారణ చేయకూడదు. స్థానిక మండల వ్యవసాయ అధికారి (MAO) లేదా కిసాన్ కాల్ సెంటర్ (1800-180-1551) ను సంప్రదించండి.`
          : `Crop Disease & Integrated Pest Management Guidance:\n\n` +
            `Which crop and plant part (leaf, stem, pod/boll) shows symptoms? You can also upload a clear photo in our dedicated **Crop Disease** tab for visual screening.\n\n` +
            `Important: Never apply unapproved pesticides on uncertain symptoms. For ambiguous cases, consult your Mandal Agricultural Officer (MAO) or call the Toll-Free Kisan Helpline (1800-180-1551).`;
      }
    }
    // 2. Weather & Spraying Safety
    else if (
      query.includes("పిచికారీ") ||
      query.includes("spray") ||
      query.includes("వాతావరణం") ||
      query.includes("weather") ||
      query.includes("గాలి") ||
      query.includes("wind") ||
      query.includes("వర్షం") ||
      query.includes("rain")
    ) {
      reply = language === "te"
        ? `వాతావరణ ఆధారిత పిచికారీ మార్గదర్శకాలు (PJTSAU నిబంధనలు):\n\n` +
          `1. **గాలి వేగం నిబంధన:** గాలి వేగం గంటకు 15 కిలోమీటర్ల కంటే ఎక్కువ ఉన్నప్పుడు పిచికారీ చేయకూడదు. మందు పొరుగు పొలాల్లోకి లేదా నీటి వనరుల్లోకి కొట్టుకుపోయే ప్రమాదం ఉంది.\n` +
          `2. **వర్షం ప్రమాదం:** పిచికారీ చేసిన తర్వాత కనీసం 4-6 గంటల పాటు వర్షం పడకుండా ఉండాలి. లేదంటే మందు కడిగిపోయి ఖర్చు వృథా అవుతుంది.\n` +
          `3. **ఉత్తమ సమయం:** ఉదయం 6:30 నుండి 9:30 వరకు లేదా సాయంత్రం 4:30 నుండి 6:00 వరకు అనుకూలమైన సమయం. మధ్యాహ్నం ఎండలో ఆకులు మాడిపోయే ప్రమాదం ఉంది.\n\n` +
          `*మీ ప్రాంతానికి సంబంధించిన రాబోయే 7 రోజుల వాతావరణ పిచికారీ క్యాలెండర్‌ను 'పంట వ్యాధులు' ట్యాబ్‌లోని Weather Schedule లో చూడవచ్చు.*`
        : `Weather-Aware Spraying Guidelines (ICAR-CRIDA Standards):\n\n` +
          `1. **Wind Drift Threshold:** Never spray if wind speed exceeds 15 km/h. Droplets drift away from the target canopy and risk environmental contamination.\n` +
          `2. **Rain Wash-off Window:** Fungicides/insecticides require 4-6 hours rain-free drying time to bind to foliage. Avoid spraying if rain probability exceeds 40%.\n` +
          `3. **Optimal Hours:** Spray early morning (6:30 – 9:30 AM) or late afternoon (4:30 – 6:00 PM) when humidity is favorable and temperatures are below 32°C.\n\n` +
          `*Inspect the live 7-Day Spray Schedule in our Crop Disease tab for your mandal.*`;
    }
    // 3. Markets & Produce Prices
    else if (
      query.includes("మార్కెట్") ||
      query.includes("ధర") ||
      query.includes("market") ||
      query.includes("mandi") ||
      query.includes("price") ||
      query.includes("bazaar") ||
      query.includes("యార్డ్")
    ) {
      reply = language === "te"
        ? `సమీప వ్యవసాయ మార్కెట్ యార్డులు & ధాన్యం ధరల సమాచారం:\n\n` +
          `- **గజ్వేల్ మార్కెట్ యార్డ్ (12 కి.మీ):** వరి సాధారణ రకం క్వింటాలుకు ₹2,280 - ₹2,320, సన్న రకం (తెలంగాణ సోనా) ₹2,580 మోడల్ ధర.\n` +
          `- **సిద్దిపేట APMC యార్డ్ (18 కి.మీ):** పత్తి (మీడియం స్టేపుల్) ₹7,100 - ₹7,550/క్వింటాలు, కందులు ₹7,600 మోడల్ ధర.\n` +
          `- **వరంగల్ ఎనుమాముల యార్డ్ (48 కి.మీ):** పత్తి, మిరప (తేజ ₹16,800/క్వింటాలు) కొనుగోలుకు రాష్ట్రంలోనే అతిపెద్ద కేంద్రం.\n\n` +
          `*గమనిక: ఈ ధరలు తెలంగాణ మార్కెటింగ్ శాఖ మరియు అగ్‌మార్క్‌నెట్ బులిటెన్ల ఆధారంగా అందించబడ్డాయి. పూర్తి వివరాలు 'పంట వ్యాధులు' ట్యాబ్‌లోని Mandi Prices విభాగంలో లభిస్తాయి.*`
        : `Nearby Agricultural Produce Markets (APMC Mandis):\n\n` +
          `- **Gajwel Market Yard (~12 km):** Paddy Common ₹2,280 - ₹2,320/Qtl, Telangana Sona ₹2,580/Qtl modal benchmark.\n` +
          `- **Siddipet APMC Major Yard (~18 km):** Cotton medium staple ₹7,100 - ₹7,550/Qtl, Red Gram ₹7,600/Qtl.\n` +
          `- **Warangal Enumamula Yard (~48 km):** Major Asian terminal for Cotton & Dry Chilli (Teja ₹16,800/Qtl modal).\n\n` +
          `*Data Source: TS Agricultural Marketing Board benchmark bulletins. View complete yard amenities and distances in the Nearby Mandis section.*`;
    }
    // 4. Paddy Residue Management
    else if (query.includes("వరి") || query.includes("paddy") || query.includes("గడ్డి") || query.includes("straw") || query.includes("parali")) {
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
    }
    // 5. Cotton Stalk Management
    else if (query.includes("పత్తి") || query.includes("cotton") || query.includes("కట్టె") || query.includes("stalk")) {
      reply = language === "te"
        ? `పత్తి కట్టె నిర్వహణపై కీలక హెచ్చరిక:\n\n` +
          `⚠️ **గులాబీ రంగు పురుగు (పింక్ బోల్‌వార్మ్) నివారణ:** పత్తి కట్టెలను పొలంలో అలాగే ఉంచకూడదు. ఎందుకంటే పురుగు కోశస్థ దశలో కట్టెల లోపల నిద్రావస్థలో ఉండి వచ్చే పంటకు వ్యాపిస్తుంది.\n\n` +
          `✅ **సరైన పద్ధతి:** పత్తి కట్టెను ట్రాక్టర్ ష్రెడ్డర్ ద్వారా చిన్న ముక్కలుగా చేసి భూమిలో కలియదున్నాలి లేదా బయోమాస్ విద్యుత్ కేంద్రాలు, బయోచార్ యూనిట్లకు తరలించాలి.\n\n` +
          `మీ వద్ద ఎంత విస్తీర్ణంలో పత్తి కట్టె ఉంది? దాని ఆధారంగా ఖచ్చితమైన పరిమాణాన్ని లెక్కించవచ్చు.`
        : `Crucial Pest Advisory for Cotton Stalks:\n\n` +
          `⚠️ **Pink Bollworm (Pectinophora gossypiella) Control:** Never leave standing cotton stalks in the field. Diapausing larvae survive inside stalk rinds and carry over to the next season.\n\n` +
          `✅ **Recommended Action:** Shred stalks finely using a flail mower/shredder and incorporate into soil, or bale and supply to biochar or biomass briquetting facilities.\n\n` +
          `What is your field acreage? We can calculate your exact tonnage in the Quantity Estimator.`;
    }
    // 6. Soil Carbon & Health
    else if (query.includes("నేల") || query.includes("soil") || query.includes("carbon") || query.includes("కర్బనం")) {
      reply = language === "te"
        ? `నేల ఆరోగ్యం & సేంద్రియ కర్బనం (Organic Carbon) మెరుగుదల:\n\n` +
          `- తెలంగాణ నేలల్లో సేంద్రియ కర్బనం సాధారణంగా 0.35% నుండి 0.50% వరకు మాత్రమే ఉంటుంది. ఆరోగ్యకరమైన నేలకు కనీసం 0.75% ఉండాలి.\n` +
          `- పంట వ్యర్థాలను తగులబెట్టకుండా పొలంలో కలపడం ద్వారా ఎకరానికి 300-400 కిలోల స్థిర సేంద్రియ కర్బనం నేలకు చేరుతుంది.\n` +
          `- మీ పొలం యొక్క ఖచ్చితమైన నేల పరీక్ష వివరాలను నమోదు చేయడానికి 'నేల ఆరోగ్యం' ట్యాబ్‌ని ఉపయోగించండి.`
        : `Soil Health & Organic Carbon (SOC) Improvement:\n\n` +
          `- Deccan plateau soils frequently register low SOC (0.35% - 0.50%). A healthy, resilient soil requires >0.75% SOC.\n` +
          `- Incorporating or composting crop residue returns 300-400 kg of organic carbon per acre, increasing water-holding capacity by up to 20%.\n` +
          `- Visit the 'Soil Health' tab to enter your soil test values and view comparable multi-season trends.`;
    }
    // Default greeting with full platform capabilities
    else {
      reply = language === "te"
        ? `నమస్కారం! నేను మీ రైతు మిత్రను. నేను మీకు క్రింది అంశాలలో శాస్త్రీయంగా సహాయం చేయగలను:\n\n` +
          `1. **పంట వ్యాధులు & సస్యరక్షణ:** ఆకు మచ్చలు, తెగుళ్లు మరియు పురుగుల గుర్తింపు, సేంద్రియ & రసాయన నివారణ పద్ధతులు.\n` +
          `2. **వాతావరణ పిచికారీ క్యాలెండర్:** గాలి వేగం మరియు వర్షం ఆధారంగా మందు పిచికారీ చేయడానికి అనువైన సమయం.\n` +
          `3. **పంట వ్యర్థాల నిర్వహణ:** వరి గడ్డి, పత్తి కట్టెల సద్వినియోగం, నేలలో కలియదున్నడం లేదా బయోమాస్ అమ్మకం.\n` +
          `4. **మార్కెట్ యార్డులు & ధరలు:** సమీప APMC మార్కెట్లలో ధాన్యం, పత్తి, మిరప ప్రస్తుత ధరలు.\n\n` +
          `మీకు ఏ విషయంపై సలహా కావాలి?`
        : `Hello! I am Rythu Mithra, your comprehensive agronomy, crop protection, and residue management assistant.\n\n` +
          `I can assist you with:\n` +
          `1. **Crop Disease & Pest Management:** Symptom analysis, biological & approved chemical controls, and PHI guidelines.\n` +
          `2. **Weather-Aware Spraying Advisory:** Assessing wind speed and rainfall hazards for safe spraying windows.\n` +
          `3. **Residue & Soil Carbon Guidance:** High C:N management, mulching, composting, and zero-burn biomass trading.\n` +
          `4. **Nearby Produce Mandis:** APMC market yards, distance, and daily modal price benchmarks.\n\n` +
          `How can I help your farm today?`;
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
