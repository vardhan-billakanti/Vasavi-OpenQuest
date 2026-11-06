import { NextRequest, NextResponse } from "next/server";
import { getMarketplaceListings, addMarketplaceListing } from "@/lib/marketplace-store";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const crop = searchParams.get("crop");
    const district = searchParams.get("district");

    let listings = await getMarketplaceListings();

    if (crop && crop !== "all") {
      listings = listings.filter((l) => l.cropType.toLowerCase() === crop.toLowerCase());
    }
    if (district && district !== "all") {
      listings = listings.filter((l) => l.district.toLowerCase() === district.toLowerCase());
    }

    return NextResponse.json({
      success: true,
      data: listings,
    });
  } catch (err: any) {
    console.error("Listings API error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to fetch listings" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body.cropType || !body.quantityTons) {
      return NextResponse.json(
        { success: false, error: "cropType and quantityTons are required" },
        { status: 400 }
      );
    }

    const created = await addMarketplaceListing(body);

    return NextResponse.json({
      success: true,
      data: created,
    });
  } catch (err: any) {
    console.error("Create listing API error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to create listing" },
      { status: 500 }
    );
  }
}
