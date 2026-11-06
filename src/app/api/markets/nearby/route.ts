import { NextRequest, NextResponse } from "next/server";
import { getNearbyMarkets } from "@/lib/agronomy/nearby-markets";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const crop = searchParams.get("crop") || "";
    const district = searchParams.get("district") || "Siddipet";

    const markets = getNearbyMarkets(crop, district);

    return NextResponse.json({
      success: true,
      count: markets.length,
      cropFilter: crop || "All Commodities",
      district,
      dataNotice: "Benchmark APMC prices are collected from Telangana State Agricultural Marketing Board & Agmarknet bulletins. Actual gate prices vary by daily arrivals, lot moisture %, and trader bidding.",
      teluguNotice: "మార్కెట్ ధరలు వ్యవసాయ మార్కెటింగ్ శాఖ మరియు అగ్‌మార్క్‌నెట్ బులిటెన్ల ఆధారంగా అందించబడ్డాయి. వాస్తవ వేలం ధరలు నాణ్యత మరియు తేమ శాతాన్ని బట్టి మారవచ్చు.",
      markets,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Failed to load nearby produce markets",
      },
      { status: 500 }
    );
  }
}
