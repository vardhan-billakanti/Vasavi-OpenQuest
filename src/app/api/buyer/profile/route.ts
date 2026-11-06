import { NextRequest, NextResponse } from "next/server";
import { DEMO_BUYERS, DemoBuyer } from "@/lib/demo-data";

// In-memory / server-cached buyer profile state
let currentBuyerProfile: DemoBuyer = {
  ...DEMO_BUYERS[0],
};

export async function GET(req: NextRequest) {
  try {
    const role = req.headers.get("x-user-role") || "buyer";

    // Role Enforcement: Ensure buyer or expert role
    if (role === "farmer") {
      return NextResponse.json(
        { success: false, error: "Access denied. Buyer role required to access procurement profile." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      profile: currentBuyerProfile,
      role: "buyer",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load buyer profile" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const role = req.headers.get("x-user-role") || body.role || "buyer";

    // Role Enforcement: Reject non-buyers from updating procurement profile
    if (role === "farmer") {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Only registered buyers can update procurement preferences." },
        { status: 403 }
      );
    }

    currentBuyerProfile = {
      ...currentBuyerProfile,
      companyName: body.companyName || currentBuyerProfile.companyName,
      facilityLocation: body.facilityLocation || currentBuyerProfile.facilityLocation,
      district: body.district || currentBuyerProfile.district,
      acceptedCrops: body.acceptedCrops || currentBuyerProfile.acceptedCrops,
      offeredPricePerTon: Number(body.offeredPricePerTon) || currentBuyerProfile.offeredPricePerTon,
      minTons: Number(body.minTons) || currentBuyerProfile.minTons,
      contactPerson: body.contactPerson || currentBuyerProfile.contactPerson,
      deliveryPreference: body.deliveryPreference || currentBuyerProfile.deliveryPreference,
    };

    return NextResponse.json({
      success: true,
      message: "Buyer procurement profile updated successfully",
      profile: currentBuyerProfile,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update buyer profile" },
      { status: 500 }
    );
  }
}
