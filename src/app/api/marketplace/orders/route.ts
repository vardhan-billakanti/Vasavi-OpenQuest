import { NextRequest, NextResponse } from "next/server";
import {
  getMarketplaceOrders,
  createMarketplaceOrder,
  updateMarketplaceOrder,
  applyPrivacyMask,
} from "@/lib/marketplace-store";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const roleParam = searchParams.get("role") || req.headers.get("x-user-role") || "farmer";
    const viewerRole = roleParam === "buyer" ? "buyer" : "farmer";

    const orders = await getMarketplaceOrders(viewerRole);

    return NextResponse.json({
      success: true,
      role: viewerRole,
      data: orders,
    });
  } catch (err: any) {
    console.error("Orders API error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body.cropType || !body.quantityTons || !body.agreedPricePerTon) {
      return NextResponse.json(
        { success: false, error: "Missing required order fields (cropType, quantityTons, agreedPricePerTon)" },
        { status: 400 }
      );
    }

    const newOrder = await createMarketplaceOrder(body);

    const viewerRole = body.viewerRole === "buyer" ? "buyer" : "farmer";
    return NextResponse.json({
      success: true,
      data: applyPrivacyMask(newOrder, viewerRole),
      message: "Purchase request submitted successfully. Awaiting farmer acceptance.",
    });
  } catch (err: any) {
    console.error("Create order API error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to submit purchase request" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderId, status, actorRole = "farmer", actorName, note, vehicleNumber, driverName, driverPhone, weighbridgeName, certifiedNetWeightTons } = body;

    if (!orderId) {
      return NextResponse.json({ success: false, error: "orderId is required" }, { status: 400 });
    }

    // Role-based validation
    if (status === "coordinating" && actorRole === "farmer") {
      return NextResponse.json(
        { success: false, error: "Only buyers or logistics coordinators can assign transport vehicles" },
        { status: 403 }
      );
    }

    const updated = await updateMarketplaceOrder(orderId, {
      status,
      actorRole,
      actorName,
      note,
      vehicleNumber,
      driverName,
      driverPhone,
      weighbridgeName,
      certifiedNetWeightTons,
    });

    if (!updated) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: applyPrivacyMask(updated, actorRole),
      message: `Order ${orderId} successfully transitioned to '${status}'.`,
    });
  } catch (err: any) {
    console.error("Update order API error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update order" },
      { status: 500 }
    );
  }
}
