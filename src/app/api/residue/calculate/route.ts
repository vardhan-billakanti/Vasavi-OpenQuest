import { NextRequest, NextResponse } from "next/server";
import { CROP_RESIDUE_SPECS } from "@/lib/agronomy/rpr-constants";
import { calculateResidueFinancialPlan } from "@/lib/agronomy/financial-models";
import { calculateAvoidedEmissions } from "@/lib/agronomy/emission-factors";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      cropKey = "paddy",
      fieldAreaAcres = 4.0,
      grainYieldQuintalsPerAcre = 22.0,
      harvestMethod = "combine_without_sms",
      allocation,
      customCosts,
    } = body;

    const acres = Number(fieldAreaAcres) || 0;
    const yieldQuintals = Number(grainYieldQuintalsPerAcre) || 0;
    const spec = CROP_RESIDUE_SPECS[cropKey] || CROP_RESIDUE_SPECS.paddy;

    // Convert quintals to metric tons of grain: 1 quintal = 0.1 metric ton
    const grainTonsPerAcre = yieldQuintals * 0.1;
    const totalGrainTons = acres * grainTonsPerAcre;

    // Harvest stubble ratio
    const stubbleMap: Record<string, number> = spec.stubbleRetentionRatioByMethod;
    const stubbleFactor = stubbleMap[harvestMethod] ?? 0.25;
    const workableResidueRatio = 1 - stubbleFactor;

    // Standardized biomass calculation
    const standardBiomassTons = totalGrainTons * spec.standardRPR * workableResidueRatio;
    const minBiomassTons = totalGrainTons * spec.rprRange[0] * workableResidueRatio;
    const maxBiomassTons = totalGrainTons * spec.rprRange[1] * workableResidueRatio;

    // Default allocation if none supplied: 40% mulch/incorporate, 60% sell
    const effectiveTotalTons = Math.round(standardBiomassTons * 10) / 10;
    const alloc = allocation || {
      mulchTons: Math.round(effectiveTotalTons * 0.25 * 10) / 10,
      incorporationTons: Math.round(effectiveTotalTons * 0.15 * 10) / 10,
      compostTons: 0,
      saleTons: Math.round(effectiveTotalTons * 0.60 * 10) / 10,
    };

    // Calculate financials using state benchmarks
    const financialResult = calculateResidueFinancialPlan({
      cropKey,
      fieldAreaAcres: acres,
      totalResidueTons: effectiveTotalTons,
      allocation: alloc,
      customCosts,
    });

    // Calculate emissions avoided
    const impactResult = calculateAvoidedEmissions(
      cropKey,
      effectiveTotalTons,
      "planned_allocation",
      alloc.saleTons > 0 ? "exSituSale" : "inSituMulch"
    );

    return NextResponse.json({
      success: true,
      data: {
        cropKey,
        cropName: spec.cropName,
        teluguName: spec.teluguName,
        fieldAreaAcres: acres,
        grainYieldQuintalsPerAcre: yieldQuintals,
        harvestMethod,
        totalGrainHarvestedTons: Math.round(totalGrainTons * 10) / 10,
        biomassTons: {
          estimated: effectiveTotalTons,
          min: Math.round(minBiomassTons * 10) / 10,
          max: Math.round(maxBiomassTons * 10) / 10,
          unit: "metric tons",
        },
        formulaExplanation: {
          formulaText: "Residue Tons = Field Area (acres) × [Grain Yield (q/acre) × 0.1] × RPR × (1 - Stubble Retention Factor)",
          teluguFormulaText: "వ్యర్థాల పరిమాణం = ఎకరాలు × ధాన్యం దిగుబడి (టన్నుల్లో) × ఆర్.పి.ఆర్ నిష్పత్తి × సేకరించదగిన గడ్డి శాతం",
          variables: {
            fieldAreaAcres: acres,
            grainTonsPerAcre: Math.round(grainTonsPerAcre * 100) / 100,
            residueToProductRatio: spec.standardRPR,
            rprRange: spec.rprRange,
            harvestStubbleRetentionFactor: stubbleFactor,
            workableFraction: Math.round(workableResidueRatio * 100) + "%",
          },
          citations: "ICAR-IARI Division of Agricultural Engineering Bulletin 2022",
        },
        allocation: alloc,
        financials: financialResult,
        environmentalImpact: impactResult,
        uncertaintyFactors: [
          "Harvest cutting height variations (manual vs combine)",
          "Field edge border effects & moisture variation at baling",
          "Regional varietal differences in straw-to-grain index",
        ],
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to calculate residue metrics",
      },
      { status: 500 }
    );
  }
}
