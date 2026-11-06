import { NextRequest, NextResponse } from "next/server";
import { fetchWeatherSpraySchedule } from "@/lib/agronomy/weather-spray-engine";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const district = searchParams.get("district") || "Siddipet";

    const result = await fetchWeatherSpraySchedule(district);

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        available: false,
        error: error?.message || "Failed to retrieve weather spray forecast",
        uncertaintyDisclaimer:
          "Weather forecast service is currently unreachable. Follow standard agronomic rule: Do not spray if wind exceeds 15 km/h, temperature exceeds 35°C, or rainfall is expected within 6 hours.",
      },
      { status: 500 }
    );
  }
}
