import { NextRequest, NextResponse } from "next/server";
import { generateAgronomicRecommendations } from "@/lib/agronomy/recommendation-rules";
import { CROP_RESIDUE_SPECS } from "@/lib/agronomy/rpr-constants";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      cropKey = "paddy",
      fieldAreaAcres = 4.0,
      totalResidueTons = 6.0,
      harvestMethod = "combine_without_sms",
      daysUntilNextSowing = 25,
      soilOrganicCarbonPct = 0.48,
      soilPh = 7.3,
      soilTexture = "black_cotton",
      irrigationAvailable = true,
      nextCropName = "Groundnut / Pulses",
    } = body;

    const recommendations = generateAgronomicRecommendations({
      cropKey,
      fieldAreaAcres: Number(fieldAreaAcres),
      totalResidueTons: Number(totalResidueTons),
      harvestMethod,
      daysUntilNextSowing: Number(daysUntilNextSowing),
      soilOrganicCarbonPct: Number(soilOrganicCarbonPct),
      soilPh: Number(soilPh),
      soilTexture,
      irrigationAvailable: Boolean(irrigationAvailable),
      nextCropName,
    });

    const spec = CROP_RESIDUE_SPECS[cropKey] || CROP_RESIDUE_SPECS.paddy;

    return NextResponse.json({
      success: true,
      data: {
        cropKey,
        cropName: spec.cropName,
        teluguName: spec.teluguName,
        fieldParameters: {
          fieldAreaAcres,
          totalResidueTons,
          daysUntilNextSowing,
          soilOrganicCarbonPct,
          soilPh,
          soilTexture,
          carbonNitrogenRatio: spec.carbonNitrogenRatio,
        },
        recommendations,
        soilContextDiagnosis: {
          carbonStatus: soilOrganicCarbonPct < 0.5 ? "Low (<0.5%) - Soil organic matter depletion" : "Moderate to Good",
          teluguCarbonStatus: soilOrganicCarbonPct < 0.5 ? "తక్కువ (<0.5%) - నేలలో సేంద్రియ కర్బన లోపం ఉంది" : "మధ్యస్థం నుండి సంతృప్తికరం",
          phReaction: soilPh > 8.0 ? "Alkaline / Calcareous" : soilPh < 6.0 ? "Acidic" : "Optimal Neutral",
          nitrogenImmobilizationRisk: spec.carbonNitrogenRatio > 70 ? "HIGH - Supplemental Nitrogen or Decomposer Spray Essential" : "LOW - Minimal nitrogen lockup risk",
        },
        traceability: {
          citations: [
            "ICAR-CRIDA Bulletin No. 44: Residue Management in Rainfed Agro-Ecosystems",
            "PJTSAU Crop Production Guide (Telangana State Agricultural University)",
            "IARI Division of Microbiology: Fungal Consortia for Stubble Degradation",
          ],
          disclaimer: "Traceable agronomic guidance based on published ICAR/PJTSAU research. These recommendations do not replace direct field inspections by a certified agricultural officer.",
        },
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to generate recommendations",
      },
      { status: 500 }
    );
  }
}
