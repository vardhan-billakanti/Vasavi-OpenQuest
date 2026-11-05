import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const timestamp = new Date().toISOString();
  let dbStatus = "unknown";
  let dbError = null;
  let activeTablesCount = 0;

  try {
    const supabase = await createServerSupabaseClient();
    const { count, error } = await supabase
      .from("marketplace_listings")
      .select("*", { count: "exact", head: true });

    if (error) {
      dbStatus = "error";
      dbError = error.message;
    } else {
      dbStatus = "connected";
      activeTablesCount = count || 0;
    }
  } catch (err: any) {
    dbStatus = "unreachable";
    dbError = err.message || "Failed to initialize Supabase client";
  }

  const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "your_gemini_api_key_here");

  return NextResponse.json({
    status: dbStatus === "connected" ? "healthy" : "degraded",
    environment: process.env.NODE_ENV || "development",
    timestamp,
    services: {
      database: {
        provider: "Supabase PostgreSQL 17",
        status: dbStatus,
        region: "ap-south-1 (Mumbai)",
        error: dbError,
      },
      storage: {
        buckets: ["residue-photos", "soil-reports", "weighbridge-slips"],
        status: "active",
      },
      aiEngine: {
        provider: hasGeminiKey ? "Google Gemini 1.5/2.5 Flash" : "Agronomic Heuristics Engine (Offline Safe Mode)",
        isLiveAI: hasGeminiKey,
        supportedLanguages: ["te (Telugu)", "en (English)"],
      },
      agronomicGuidance: {
        authorities: ["ICAR-CRIDA", "ICAR-IARI", "PJTSAU", "CPCB"],
        rulesetVersion: "ICAR-CPCB-2024-v1",
      },
    },
    privacyRules: {
      locationMasking: "Enforced until purchase request is accepted",
      roleEscalationGuards: "Enforced via Row-Level Security",
    },
    machineryRentalScope: "Excluded by design",
  });
}
