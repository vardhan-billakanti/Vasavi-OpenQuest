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
      markets,
      source: "Directorate of Marketing & Inspection (Agmarknet) / e-NAM",
      hasLivePrices: false,
      statusMessage: "Physical market yards verified. Daily live auction bidding feeds require connected Agmarknet mandi gateway.",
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
