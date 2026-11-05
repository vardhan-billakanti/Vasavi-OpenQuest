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
} from "lucide-react";

export interface DemoOrder {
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

  const [orders, setOrders] = useState<DemoOrder[]>([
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

  const [selectedOrder, setSelectedOrder] = useState<DemoOrder>(orders[0]);
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [recordedWeight, setRecordedWeight] = useState<string>("10.25");
  const [isUpdating, setIsUpdating] = useState(false);

  // Status transitions
  const handleAdvanceStatus = (orderId: string, targetStatus: DemoOrder["status"], note: string) => {
    setIsUpdating(true);
    setTimeout(() => {
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id === orderId) {
            const updatedAudit = [
              ...o.auditHistory,
              {
                status: targetStatus,
                timestamp: new Date().toLocaleString(),
                actor: activeRole === "farmer" ? "Farmer" : "Buyer Desk",
                note,
              },
            ];
            const updatedOrder: DemoOrder = {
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
      setIsUpdating(false);
    }, 400);
  };

  const handleUploadWeightSlip = (e: React.FormEvent) => {
    e.preventDefault();
    handleAdvanceStatus(
      selectedOrder.id,
      "weighed",
      `Certified weighbridge weight slip recorded: ${recordedWeight} Tons`
    );
  };

  // Privacy rule: Is location unmasked?
  const isLocationUnmasked =
    selectedOrder.status !== "submitted" && selectedOrder.status !== "countered";

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="space-y-1">
        <div className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800">
          <Truck className="w-3.5 h-3.5" />
          <span>Core Journey: Step 5 (Coordination & Weighbridge Verification)</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
          {language === "te" ? "ఆర్డర్లు & సేకరణ సమన్వయం (Collection Coordination)" : "Order Lifecycle & Collection Logistics"}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {language === "te"
            ? "గోప్యతా నియంత్రణతో ఆర్డర్ దశలను పర్యవేక్షించండి. వే బ్రిడ్జ్ స్లిప్పులతో బరువును నిర్ధారించండి."
            : "Auditable state machine tracking contracts, privacy-gated farm dispatch, and certified weighbridge weight slips."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Orders List */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500">
            Active Purchase Contracts ({orders.length})
          </h3>

          <div className="space-y-3">
            {orders.map((o) => {
              const isSelected = selectedOrder.id === o.id;
              return (
                <button
                  key={o.id}
                  onClick={() => setSelectedOrder(o)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                    isSelected
                      ? "bg-white dark:bg-slate-900 border-emerald-500 shadow-md ring-2 ring-emerald-500/20"
                      : "bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-[11px] font-bold text-slate-500">{o.id}</span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        o.status === "completed"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                          : o.status === "coordinating" || o.status === "in_transit"
                          ? "bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                      }`}
                    >
                      {o.status}
                    </span>
                  </div>

                  <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                    {o.listingCrop}
                  </h4>

                  <div className="text-xs text-slate-500 mt-1 flex justify-between">
                    <span>{o.quantityTons} Tons</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                      ₹{o.totalAmountInr.toLocaleString("en-IN")}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Order Detail, Timeline, Privacy Gate, and Weighbridge */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 space-y-6 shadow-sm">
            {/* Order Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-1">
                <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  Contract #{selectedOrder.id}
                </span>
                <h3 className="font-black text-xl text-slate-900 dark:text-white">
                  {selectedOrder.listingCrop} — {selectedOrder.quantityTons} Tons
                </h3>
                <p className="text-xs text-slate-500">
                  Agreed Price: ₹{selectedOrder.agreedPricePerTon}/ton ex-farmgate (Total: ₹{selectedOrder.totalAmountInr.toLocaleString("en-IN")})
                </p>
              </div>

              {/* Status Advance Trigger */}
              <div className="flex items-center gap-2">
                {selectedOrder.status === "submitted" && (
                  <button
                    onClick={() => handleAdvanceStatus(selectedOrder.id, "accepted", "Farmer accepted purchase offer.")}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all"
                  >
                    Accept Contract Offer
                  </button>
                )}

                {selectedOrder.status === "accepted" && (
                  <button
                    onClick={() => handleAdvanceStatus(selectedOrder.id, "coordinating", "Vehicle scheduled for farm pickup.")}
                    className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-md transition-all"
                  >
                    Schedule Pickup Transport
                  </button>
                )}

                {selectedOrder.status === "coordinating" && (
                  <button
                    onClick={() => handleAdvanceStatus(selectedOrder.id, "in_transit", "Transport vehicle dispatched to farm gate.")}
                    className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-md transition-all"
                  >
                    Mark In-Transit
                  </button>
                )}

                {selectedOrder.status === "in_transit" && (
                  <button
                    onClick={() => handleAdvanceStatus(selectedOrder.id, "weighed", "Loaded vehicle reached certified weighbridge.")}
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-md transition-all"
                  >
                    Record Weighbridge Slip
                  </button>
                )}

                {selectedOrder.status === "weighed" && (
                  <button
                    onClick={() => handleAdvanceStatus(selectedOrder.id, "completed", "Weight verified & payment settled to farmer account.")}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all"
                  >
                    Complete & Settle Order
                  </button>
                )}
              </div>
            </div>

            {/* Privacy Gate Card */}
            <div className={`p-5 rounded-2xl border transition-all ${
              isLocationUnmasked
                ? "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800"
                : "bg-amber-50/50 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800"
            }`}>
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {isLocationUnmasked ? (
                      <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    )}
                    <span className="font-bold text-xs uppercase tracking-wider">
                      {isLocationUnmasked
                        ? "Privacy Gate Unlocked (Contract Confirmed)"
                        : "Privacy Protection Gate Active"}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {isLocationUnmasked ? (
                      <>
                        <strong>Authorized Farm Dispatch Point:</strong> {selectedOrder.farmCoordinates.surveyNumber}, {selectedOrder.farmCoordinates.village} (GPS: {selectedOrder.farmCoordinates.lat}, {selectedOrder.farmCoordinates.lng})
                      </>
                    ) : (
                      <>
                        Direct farm GPS and survey numbers are strictly hidden until the farmer accepts the purchase request.
                      </>
                    )}
                  </p>
                </div>

                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white dark:bg-slate-800 border">
                  {isLocationUnmasked ? "UNMASKED" : "MASKED"}
                </span>
              </div>
            </div>

            {/* Transport Logistics Info */}
            {selectedOrder.vehicleNumber && (
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl space-y-2 text-xs">
                <span className="font-bold text-slate-800 dark:text-slate-200 block">
                  Assigned Transport Logistics (Residue Collection Only):
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-slate-600 dark:text-slate-300">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Vehicle:</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">{selectedOrder.vehicleNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Driver:</span>
                    <span className="font-bold text-slate-900 dark:text-white">{selectedOrder.driverName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Contact:</span>
                    <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">{selectedOrder.driverPhone}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Weighbridge Slip Verification Card */}
            <div className="bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-700/60 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Certified Weighbridge Weight Recording:</span>
                </span>
                <span className="text-[10px] text-slate-400">
                  Gross - Tare = Net Verified Weight
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-500 block mb-1">Designated Weighbridge:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {selectedOrder.weighbridgeName || "Govt Certified Weighbridge Station, NH-65"}
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 block mb-1">Certified Net Weight:</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="0.05"
                      value={recordedWeight}
                      onChange={(e) => setRecordedWeight(e.target.value)}
                      className="w-24 text-xs font-mono font-bold p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                    />
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">Tons</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Auditable Status History Timeline */}
            <div className="space-y-3 pt-2">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <History className="w-4 h-4 text-slate-500" />
                <span>Auditable Contract Transition Log:</span>
              </h4>

              <div className="space-y-2 border-l-2 border-slate-200 dark:border-slate-800 ml-2 pl-4">
                {selectedOrder.auditHistory.map((entry, idx) => (
                  <div key={idx} className="relative text-xs space-y-0.5">
                    <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-white dark:ring-slate-900" />
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white uppercase text-[11px]">
                        {entry.status}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">{entry.timestamp}</span>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                        ({entry.actor})
                      </span>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400">{entry.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
