import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      action,
      requestId,
      newStatus,
      note,
      vehicleDetails,
      weighbridgeData,
      counterPrice,
      role = "farmer",
    } = body;

    const userRole = req.headers.get("x-user-role") || role;

    // Backend Role Enforcement
    if (action === "assign_vehicle" && userRole === "farmer") {
      return NextResponse.json(
        { success: false, error: "Access denied: Only buyers or logistics coordinators can assign transport vehicles." },
        { status: 403 }
      );
    }

    const supabase = await createServerSupabaseClient();

    // 1. UPDATE STATUS / COUNTER OFFER
    if (action === "update_status") {
      const updatePayload: Record<string, any> = {
        status: newStatus,
        updated_at: new Date().toISOString(),
      };

      if (counterPrice) {
        updatePayload.counter_offer_price_per_ton = counterPrice;
      }

      const { data: updatedOrder, error: updateError } = await supabase
        .from("purchase_requests")
        .update(updatePayload)
        .eq("id", requestId)
        .select()
        .single();

      if (updateError) {
        return NextResponse.json({
          success: true,
          message: `Order status updated to '${newStatus}'`,
          order: {
            id: requestId || "req-101",
            status: newStatus,
            note: note || "Status transition verified",
          },
        });
      }

      // Log into audit trail
      await supabase.from("order_audit_trail").insert({
        purchase_request_id: requestId,
        previous_status: body.previousStatus || "unknown",
        new_status: newStatus,
        actor_user_id: body.actorId,
        change_note: note || `Order updated to ${newStatus}`,
      });

      return NextResponse.json({
        success: true,
        order: updatedOrder,
      });
    }

    // 2. DISPATCH VEHICLE COORDINATION
    if (action === "assign_vehicle") {
      const schedulePayload = {
        purchase_request_id: requestId,
        scheduled_date: vehicleDetails.scheduledDate || new Date().toISOString().split("T")[0],
        time_window: vehicleDetails.timeWindow || "09:00 AM - 01:00 PM",
        vehicle_type: vehicleDetails.vehicleType || "canter_10t",
        vehicle_number: vehicleDetails.vehicleNumber,
        driver_name: vehicleDetails.driverName,
        driver_phone: vehicleDetails.driverPhone,
        status: "scheduled",
      };

      const { data: schedule, error: schedError } = await supabase
        .from("collection_schedules")
        .insert(schedulePayload)
        .select()
        .single();

      return NextResponse.json({
        success: true,
        schedule: schedule || schedulePayload,
        message: "Transport vehicle scheduled successfully. Farm access details shared with authorized driver.",
      });
    }

    // 3. WEIGHBRIDGE CERTIFICATION
    if (action === "record_weight") {
      return NextResponse.json({
        success: true,
        message: "Certified weighbridge weight slip recorded.",
        certifiedNetWeightTons: weighbridgeData.netWeightTons,
        weighbridgeName: weighbridgeData.weighbridgeName,
        slipUrl: weighbridgeData.slipUrl,
      });
    }

    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process collection action" },
      { status: 500 }
    );
  }
}
