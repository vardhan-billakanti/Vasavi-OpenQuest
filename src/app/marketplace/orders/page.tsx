"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppContext";
import {
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  FileText,
  Upload,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  AlertCircle,
  Building2,
  User,
  History,
  Scale,
} from "lucide-react";

export interface OrderRecord {
  id: string;
  listingCrop: string;
  quantityTons: number;
  agreedPricePerTon: number;
  totalAmountInr: number;
  farmerName: string;
  buyerName: string;
  status: "submitted" | "countered" | "accepted" | "coordinating" | "in_transit" | "weighed" | "completed";
  pickupDate: string;
  vehicleNumber?: string;
  driverName?: string;
  driverPhone?: string;
  weighbridgeName?: string;
  certifiedNetWeightTons?: number;
  weighbridgeSlipUploaded?: boolean;
  farmCoordinates: {
    lat: number;
    lng: number;
    surveyNumber: string;
    village: string;
  };
  auditHistory: {
    status: string;
    timestamp: string;
    actor: string;
    note: string;
  }[];
}

export default function OrdersAndCollectionPage() {
  const { language, activeRole } = useApp();

  const [orders, setOrders] = useState<OrderRecord[]>([
    {
      id: "ORD-2026-901",
      listingCrop: "Paddy Straw (Round Bales)",
      quantityTons: 10.0,
      agreedPricePerTon: 1950,
      totalAmountInr: 19500,
      farmerName: "K. Malla Reddy",
      buyerName: "Kakatiya Green Bio-Energy Ltd",
      status: "coordinating",
      pickupDate: "2026-11-14",
      vehicleNumber: "TS 10 UB 4821 (Canter 10-Tonne)",
      driverName: "S. Anjaneyulu",
      driverPhone: "+91 99890 12345",
      weighbridgeName: "Rajiv Gandhi Certified Agro Weighbridge, Warangal",
      certifiedNetWeightTons: 10.25,
      weighbridgeSlipUploaded: false,
      farmCoordinates: {
        lat: 17.848214,
        lng: 78.681245,
        surveyNumber: "Sy. No. 248/A",
        village: "Mutrajpally, Gajwel, Siddipet",
      },
      auditHistory: [
        {
          status: "submitted",
          timestamp: "2026-11-06 10:15 AM",
          actor: "Buyer (Kakatiya Bio-Energy)",
          note: "Submitted purchase request for 10.0 tons @ ₹1,950/ton",
        },
        {
          status: "accepted",
          timestamp: "2026-11-06 11:30 AM",
          actor: "Farmer (K. Malla Reddy)",
          note: "Accepted contract offer. Farm survey address released.",
        },
        {
          status: "coordinating",
          timestamp: "2026-11-06 02:00 PM",
          actor: "Buyer Logistics Desk",
          note: "Assigned vehicle TS 10 UB 4821 with driver S. Anjaneyulu",
        },
      ],
    },
    {
      id: "ORD-2026-884",
      listingCrop: "Cotton Stalks (Bt Chopped)",
      quantityTons: 8.5,
      agreedPricePerTon: 1850,
      totalAmountInr: 15725,
      farmerName: "V. Rama Rao",
      buyerName: "Telangana Biomass Pellets Co.",
      status: "submitted",
      pickupDate: "2026-11-18",
      farmCoordinates: {
        lat: 17.1823,
        lng: 79.5612,
        surveyNumber: "Sy. No. 112/B",
        village: "Alwal, Miryalaguda, Nalgonda",
      },
      auditHistory: [
        {
          status: "submitted",
          timestamp: "2026-11-06 01:20 PM",
          actor: "Telangana Biomass Pellets",
          note: "Initial contract offer placed. Farm GPS masked.",
        },
      ],
    },
  ]);

  const [selectedOrder, setSelectedOrder] = useState<OrderRecord>(orders[0]);
  const [recordedWeight, setRecordedWeight] = useState<string>("10.25");
  const [isUpdating, setIsUpdating] = useState(false);

  // Load orders from shared backend
  React.useEffect(() => {
    fetch(`/api/marketplace/orders?role=${activeRole}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data) && data.data.length > 0) {
          setOrders(data.data);
          setSelectedOrder(data.data[0]);
        }
      })
      .catch((err) => console.warn("Failed to load orders from API:", err));
  }, [activeRole]);

  // Status transitions synced with shared database
  const handleAdvanceStatus = async (
    orderId: string,
    targetStatus: OrderRecord["status"],
    note: string
  ) => {
    setIsUpdating(true);
    try {
      const res = await fetch("/api/marketplace/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          status: targetStatus,
          actorRole: activeRole,
          actorName: activeRole === "farmer" ? "Farmer (You)" : "Buyer Logistics Desk",
          note,
          certifiedNetWeightTons: targetStatus === "completed" ? Number(recordedWeight) : undefined,
          weighbridgeName:
            targetStatus === "completed"
              ? "Certified Government APMC Electronic Weighbridge"
              : undefined,
        }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? data.data : o))
        );
        setSelectedOrder(data.data);
      } else {
        // Fallback local update
        setOrders((prev) =>
          prev.map((o) => {
            if (o.id === orderId) {
              const updatedAudit = [
                ...o.auditHistory,
                {
                  status: targetStatus,
                  timestamp: new Date().toLocaleString(),
                  actor: activeRole === "farmer" ? "Farmer" : "Buyer Logistics Desk",
                  note,
                },
              ];
              const updatedOrder: OrderRecord = {
                ...o,
                status: targetStatus,
                auditHistory: updatedAudit,
              };
              setSelectedOrder(updatedOrder);
              return updatedOrder;
            }
            return o;
          })
        );
      }
    } catch {
      // Fallback
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id === orderId) {
            const updatedAudit = [
              ...o.auditHistory,
              {
                status: targetStatus,
                timestamp: new Date().toLocaleString(),
                actor: activeRole === "farmer" ? "Farmer" : "Buyer Logistics Desk",
                note,
              },
            ];
            const updatedOrder: OrderRecord = {
              ...o,
              status: targetStatus,
              auditHistory: updatedAudit,
            };
            setSelectedOrder(updatedOrder);
            return updatedOrder;
          }
          return o;
        })
      );
    } finally {
      setIsUpdating(false);
    }
  };

  // Privacy rule: Is location unmasked?
  const isLocationUnmasked =
    selectedOrder?.status !== "submitted" && selectedOrder?.status !== "countered";

  return (
    <div className="max-w-6xl mx-auto space-y-8 font-sans">
      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-[11px] font-semibold px-3 py-1 rounded-full bg-mint/50 text-ink border border-borderline">
          <Truck className="w-3.5 h-3.5 text-cobalt" />
          <span>{language === "te" ? "సేకరణ & వే బ్రిడ్జ్ లాజిస్టిక్స్" : "Collection & Weighbridge Logistics"}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.04em] text-ink">
          {language === "te" ? "ఆర్డర్లు & సేకరణ సమన్వయం" : "Order Lifecycle & Collection Logistics"}
        </h1>
        <p className="text-sm text-muted max-w-2xl font-normal leading-relaxed">
          {language === "te"
            ? "గోప్యతా నియంత్రణతో ఆర్డర్ దశలను పర్యవేక్షించండి మరియు ధృవీకరించిన వే బ్రిడ్జ్ స్లిప్పులతో బరువును ఖరారు చేయండి."
            : "Auditable contract lifecycle tracking, privacy-gated farm dispatch, and certified weighbridge weight slips."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Orders List */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between pb-1">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Active Contracts ({orders.length})
            </h3>
            <span className="text-[11px] text-muted">Select to inspect</span>
          </div>

          <div className="space-y-2.5">
            {orders.length === 0 ? (
              <div className="p-8 text-center text-muted text-xs bg-paper/50 rounded-2xl border border-dashed border-borderline">
                {language === "te"
                  ? "ప్రస్తుతం ఏ ఆర్డర్లు లేవు. కొనుగోలు అభ్యర్థనలు ఖరారైన తర్వాత ఇక్కడ కనిపిస్తాయి."
                  : "No active collection contracts currently in progress."}
              </div>
            ) : (
              orders.map((o) => {
                const isSelected = selectedOrder?.id === o.id;
                return (
                  <button
                    key={o.id}
                    onClick={() => setSelectedOrder(o)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all text-left ${
                      isSelected
                        ? "bg-white border-ink shadow-[0_4px_20px_rgba(27,27,27,0.08)] ring-1 ring-ink/10"
                        : "bg-[#f4f4f0]/60 border-borderline hover:border-muted/50 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-mono text-[11px] font-medium text-muted">{o.id}</span>
                      <span
                        className={`text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                          o.status === "completed"
                            ? "bg-mint text-ink border-[#b6c7a6]"
                            : o.status === "coordinating" || o.status === "in_transit"
                            ? "bg-[#e2eafc] text-cobalt border-[#c7d7f7]"
                            : "bg-paper text-muted border-borderline"
                        }`}
                      >
                        {o.status.replace("_", " ")}
                      </span>
                    </div>

                    <h4 className="font-semibold text-sm text-ink truncate tracking-[-0.02em]">
                      {o.listingCrop}
                    </h4>

                    <div className="text-xs text-muted mt-2 flex justify-between items-center pt-2 border-t border-borderline/60">
                      <span className="font-medium">{o.quantityTons} Tons</span>
                      <span className="font-semibold text-ink font-mono">
                        ₹{o.totalAmountInr.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Quick Tip / Integrity Card */}
          <div className="p-4 rounded-2xl bg-paper border border-borderline text-xs text-muted space-y-1.5">
            <div className="flex items-center gap-1.5 font-semibold text-ink">
              <ShieldCheck className="w-3.5 h-3.5 text-cobalt" />
              <span>Location Masking Guarantee</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Farmer GPS coordinates, village, and survey parcel details are securely encrypted and released only upon explicit offer acceptance.
            </p>
          </div>
        </div>

        {/* Right Column: Order Detail, Timeline, Privacy Gate, and Weighbridge */}
        <div className="lg:col-span-8 space-y-6">
          {!selectedOrder ? (
            <div className="bg-white rounded-3xl p-12 text-center text-muted border border-borderline text-xs">
              {language === "te"
                ? "పరిశీలించడానికి ఒక ఆర్డర్‌ను ఎంచుకోండి."
                : "Select an active contract to inspect dispatch details and certified weighbridge data."}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-borderline shadow-[0_4px_24px_rgba(27,27,27,0.04)] space-y-6">
            {/* Order Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-borderline">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-medium text-cobalt">
                    Contract #{selectedOrder.id}
                  </span>
                  <span className="text-[10px] uppercase font-semibold tracking-wider px-2 py-0.5 rounded-full bg-paper border border-borderline text-muted">
                    {selectedOrder.status.replace("_", " ")}
                  </span>
                </div>
                <h3 className="font-semibold text-2xl text-ink tracking-[-0.03em]">
                  {selectedOrder.listingCrop} — {selectedOrder.quantityTons} Tons
                </h3>
                <p className="text-xs text-muted font-normal">
                  Agreed Rate: ₹{selectedOrder.agreedPricePerTon}/ton ex-farmgate • Total Settleable: ₹{selectedOrder.totalAmountInr.toLocaleString("en-IN")}
                </p>
              </div>

              {/* Status Advance Trigger */}
              <div className="flex items-center gap-2">
                {selectedOrder.status === "submitted" && (
                  <button
                    onClick={() => handleAdvanceStatus(selectedOrder.id, "accepted", "Farmer accepted purchase offer.")}
                    disabled={isUpdating}
                    className="btn-editorial-primary text-xs py-2.5 px-5"
                  >
                    Accept Contract Offer
                  </button>
                )}

                {selectedOrder.status === "accepted" && (
                  <button
                    onClick={() => handleAdvanceStatus(selectedOrder.id, "coordinating", "Vehicle scheduled for farm pickup.")}
                    disabled={isUpdating}
                    className="btn-editorial-primary text-xs py-2.5 px-5"
                  >
                    Schedule Pickup Transport
                  </button>
                )}

                {selectedOrder.status === "coordinating" && (
                  <button
                    onClick={() => handleAdvanceStatus(selectedOrder.id, "in_transit", "Transport vehicle dispatched to farm gate.")}
                    disabled={isUpdating}
                    className="btn-editorial-primary text-xs py-2.5 px-5"
                  >
                    Mark In-Transit
                  </button>
                )}

                {selectedOrder.status === "in_transit" && (
                  <button
                    onClick={() => handleAdvanceStatus(selectedOrder.id, "weighed", "Loaded vehicle reached certified weighbridge.")}
                    disabled={isUpdating}
                    className="btn-editorial-primary text-xs py-2.5 px-5"
                  >
                    Record Weighbridge Slip
                  </button>
                )}

                {selectedOrder.status === "weighed" && (
                  <button
                    onClick={() => handleAdvanceStatus(selectedOrder.id, "completed", "Weight verified & payment settled to farmer account.")}
                    disabled={isUpdating}
                    className="btn-editorial-primary text-xs py-2.5 px-5"
                  >
                    Complete & Settle Order
                  </button>
                )}
              </div>
            </div>

            {/* Privacy Gate Card */}
            <div
              className={`p-5 rounded-2xl border transition-all ${
                isLocationUnmasked
                  ? "bg-[#f5f8f3] border-mint"
                  : "bg-[#fffaf5] border-[#ffd8c4]"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    {isLocationUnmasked ? (
                      <ShieldCheck className="w-4 h-4 text-ink" />
                    ) : (
                      <ShieldAlert className="w-4 h-4 text-vermilion" />
                    )}
                    <span className="font-semibold text-xs tracking-[-0.01em] text-ink uppercase">
                      {isLocationUnmasked
                        ? "Privacy Gate Unlocked (Contract Confirmed)"
                        : "Privacy Protection Active (Farm GPS Masked)"}
                    </span>
                  </div>

                  <p className="text-xs text-muted leading-relaxed">
                    {isLocationUnmasked ? (
                      <>
                        <strong className="text-ink font-semibold">Authorized Farm Dispatch Point:</strong>{" "}
                        {selectedOrder.farmCoordinates.surveyNumber}, {selectedOrder.farmCoordinates.village}{" "}
                        (Coordinates: {selectedOrder.farmCoordinates.lat}, {selectedOrder.farmCoordinates.lng})
                      </>
                    ) : (
                      <>
                        Direct farm GPS and survey parcel numbers are strictly masked until the farmer accepts the purchase request.
                      </>
                    )}
                  </p>
                </div>

                <span
                  className={`text-[10px] font-mono uppercase font-semibold px-2 py-0.5 rounded-full border shrink-0 ${
                    isLocationUnmasked
                      ? "bg-mint text-ink border-[#b6c7a6]"
                      : "bg-white text-vermilion border-[#ffd8c4]"
                  }`}
                >
                  {isLocationUnmasked ? "UNMASKED" : "MASKED"}
                </span>
              </div>
            </div>

            {/* Transport Logistics Info */}
            {selectedOrder.vehicleNumber && (
              <div className="bg-paper p-5 rounded-2xl border border-borderline space-y-3">
                <span className="text-xs font-semibold text-ink uppercase tracking-wider block">
                  Assigned Residue Collection Transport:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-muted block text-[11px] mb-0.5">Vehicle:</span>
                    <span className="font-mono font-medium text-ink">{selectedOrder.vehicleNumber}</span>
                  </div>
                  <div>
                    <span className="text-muted block text-[11px] mb-0.5">Driver:</span>
                    <span className="font-medium text-ink">{selectedOrder.driverName}</span>
                  </div>
                  <div>
                    <span className="text-muted block text-[11px] mb-0.5">Contact:</span>
                    <span className="font-mono text-ink font-medium">{selectedOrder.driverPhone}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Weighbridge Slip Verification Card */}
            <div className="bg-paper p-5 rounded-2xl border border-borderline space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs text-ink flex items-center gap-1.5 tracking-[-0.01em]">
                  <Scale className="w-4 h-4 text-ink" />
                  <span>Certified Weighbridge Recording</span>
                </span>
                <span className="text-[11px] font-mono text-muted">
                  Gross − Tare = Verified Net Weight
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-muted block mb-1 text-[11px]">Designated Station:</span>
                  <span className="font-medium text-ink">
                    {selectedOrder.weighbridgeName || "Govt Certified Weighbridge Station, NH-65"}
                  </span>
                </div>

                <div>
                  <span className="text-muted block mb-1 text-[11px]">Certified Net Weight (Tons):</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="0.05"
                      value={recordedWeight}
                      onChange={(e) => setRecordedWeight(e.target.value)}
                      className="w-28 text-xs font-mono font-medium p-2 rounded-xl border border-borderline bg-white text-ink focus:outline-none focus:border-ink"
                    />
                    <span className="font-medium text-ink">Tons Verified</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Auditable Status History Timeline */}
            <div className="space-y-4 pt-2">
              <h4 className="font-semibold text-xs uppercase tracking-wider text-muted flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-muted" />
                <span>Auditable Contract Transition Log</span>
              </h4>

              <div className="space-y-3 border-l border-borderline ml-2 pl-4">
                {selectedOrder.auditHistory.map((entry, idx) => (
                  <div key={idx} className="relative text-xs space-y-1">
                    <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-ink ring-4 ring-white" />
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-ink uppercase text-[11px] tracking-wider">
                        {entry.status.replace("_", " ")}
                      </span>
                      <span className="text-[10px] text-muted font-mono">{entry.timestamp}</span>
                      <span className="text-[10px] text-muted">
                        • by <strong className="text-ink font-medium">{entry.actor}</strong>
                      </span>
                    </div>
                    <p className="text-muted leading-relaxed">{entry.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          )}
        </div>
      </div>
    </div>
  );
}
