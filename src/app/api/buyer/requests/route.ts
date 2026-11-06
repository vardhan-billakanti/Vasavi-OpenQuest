import { NextRequest, NextResponse } from "next/server";

interface PurchaseRequest {
  id: string;
  listingId?: string;
  cropType: string;
  cropLabel: string;
  quantityTons: number;
  offeredPricePerTon: number;
  totalAmountInr: number;
  farmerName: string;
  buyerName: string;
  status: "submitted" | "countered" | "accepted" | "coordinating" | "in_transit" | "weighed" | "completed";
  pickupDate: string;
  district: string;
  vehicleNumber?: string;
  driverName?: string;
  driverPhone?: string;
  weighbridgeName?: string;
  certifiedNetWeightTons?: number;
  createdAt: string;
}

// In-memory active buyer requests
let activeBuyerRequests: PurchaseRequest[] = [
  {
    id: "REQ-2026-801",
    cropType: "paddy",
    cropLabel: "Paddy Straw (Round Bales)",
    quantityTons: 10.0,
    offeredPricePerTon: 1950,
    totalAmountInr: 19500,
    farmerName: "K. Malla Reddy",
    buyerName: "Kakatiya Green Bio-Energy Ltd",
    status: "coordinating",
    pickupDate: "2026-11-14",
    district: "Siddipet",
    vehicleNumber: "TS 10 UB 4821",
    driverName: "S. Anjaneyulu",
    driverPhone: "+91 99890 12345",
    weighbridgeName: "Rajiv Gandhi Certified Agro Weighbridge, Warangal",
    certifiedNetWeightTons: 10.25,
    createdAt: "2026-11-05T10:30:00Z",
  },
  {
    id: "REQ-2026-802",
    cropType: "cotton",
    cropLabel: "Cotton Stalks (Bt Chopped)",
    quantityTons: 12.5,
    offeredPricePerTon: 1850,
    totalAmountInr: 23125,
    farmerName: "B. Sambaiah",
    buyerName: "Kakatiya Green Bio-Energy Ltd",
    status: "submitted",
    pickupDate: "2026-11-18",
    district: "Warangal",
    createdAt: "2026-11-06T09:15:00Z",
  },
];

export async function GET(req: NextRequest) {
  try {
    const role = req.headers.get("x-user-role") || "buyer";

    if (role === "farmer") {
      return NextResponse.json(
        { success: false, error: "Access denied. Buyer role required to access buyer purchase requests." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      requests: activeBuyerRequests,
      totalTons: activeBuyerRequests.reduce((acc, r) => acc + r.quantityTons, 0),
      totalCommittedInr: activeBuyerRequests.reduce((acc, r) => acc + r.totalAmountInr, 0),
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch purchase requests" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const role = req.headers.get("x-user-role") || body.role || "buyer";

    // Role Enforcement: Ensure requester is acting as a buyer
    if (role === "farmer") {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Farmers cannot submit buyer procurement requests." },
        { status: 403 }
      );
    }

    const {
      listingId,
      cropType = "paddy",
      cropLabel = "Paddy Straw Bales",
      quantityTons = 5.0,
      offeredPricePerTon = 1950,
      farmerName = "Verified Farmer",
      buyerName = "Kakatiya Green Bio-Energy Ltd",
      pickupDate = new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0],
      district = "Telangana",
    } = body;

    const newRequest: PurchaseRequest = {
      id: `REQ-${Date.now().toString().slice(-6)}`,
      listingId,
      cropType,
      cropLabel,
      quantityTons: Number(quantityTons),
      offeredPricePerTon: Number(offeredPricePerTon),
      totalAmountInr: Number(quantityTons) * Number(offeredPricePerTon),
      farmerName,
      buyerName,
      status: "submitted",
      pickupDate,
      district,
      createdAt: new Date().toISOString(),
    };

    activeBuyerRequests = [newRequest, ...activeBuyerRequests];

    return NextResponse.json({
      success: true,
      message: "Purchase request submitted to farmer successfully. Awaiting confirmation.",
      request: newRequest,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to submit purchase request" },
      { status: 500 }
    );
  }
}
