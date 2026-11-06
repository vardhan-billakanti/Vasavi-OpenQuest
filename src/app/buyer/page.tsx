"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppContext";
import { DEMO_LISTINGS, DEMO_BUYERS, DemoListing, DemoBuyer } from "@/lib/demo-data";
import {
  Building2,
  ShoppingBag,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  Calendar,
  Filter,
  Plus,
  ArrowRight,
  ShieldCheck,
  Edit2,
  Save,
  Scale,
  RefreshCw,
  Phone,
  AlertCircle,
  FileText,
} from "lucide-react";

interface BuyerRequest {
  id: string;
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
}

export default function BuyerPortalPage() {
  const { language, activeRole, setActiveRole } = useApp();

  // Ensure buyer role is active when directly mounting the buyer portal
  useEffect(() => {
    if (activeRole !== "buyer") {
      setActiveRole("buyer");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Buyer Profile State
  const [profile, setProfile] = useState<DemoBuyer>(DEMO_BUYERS[0]);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editCompanyName, setEditCompanyName] = useState(profile.companyName);
  const [editFacilityLocation, setEditFacilityLocation] = useState(profile.facilityLocation);
  const [editOfferedPrice, setEditOfferedPrice] = useState(profile.offeredPricePerTon);
  const [editMinTons, setEditMinTons] = useState(profile.minTons);
  const [editContact, setEditContact] = useState(profile.contactPerson);
  const [profileSavedNotice, setProfileSavedNotice] = useState(false);

  // Active Requests State
  const [requests, setRequests] = useState<BuyerRequest[]>([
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
    },
  ]);

  // Listings State
  const [listings, setListings] = useState<DemoListing[]>(DEMO_LISTINGS);
  const [selectedCrop, setSelectedCrop] = useState<string>("all");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("all");

  // Load shared marketplace listings and orders from API
  useEffect(() => {
    fetch("/api/marketplace/listings")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          setListings(data.data);
        }
      })
      .catch((err) => console.warn("Failed to load listings:", err));

    fetch("/api/marketplace/orders?role=buyer")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          setRequests(
            data.data.map((o: any) => ({
              id: o.id,
              cropType: o.cropType,
              cropLabel: o.listingCrop || o.cropLabel,
              quantityTons: o.quantityTons,
              offeredPricePerTon: o.agreedPricePerTon,
              totalAmountInr: o.totalAmountInr,
              farmerName: o.farmerName,
              buyerName: o.buyerName,
              status: o.status,
              pickupDate: o.pickupDate,
              district: o.district,
              vehicleNumber: o.vehicleNumber,
              driverName: o.driverName,
              driverPhone: o.driverPhone,
              weighbridgeName: o.weighbridgeName,
              certifiedNetWeightTons: o.certifiedNetWeightTons,
            }))
          );
        }
      })
      .catch((err) => console.warn("Failed to load orders:", err));
  }, []);

  // Purchase Request Modal State
  const [activeListingForModal, setActiveListingForModal] = useState<DemoListing | null>(null);
  const [orderQuantity, setOrderQuantity] = useState<number>(10.0);
  const [orderPrice, setOrderPrice] = useState<number>(1950);
  const [orderDate, setOrderDate] = useState<string>("2026-11-20");
  const [requestNotice, setRequestNotice] = useState<string | null>(null);

  // Dispatch Logistics Modal State
  const [dispatchModalOrder, setDispatchModalOrder] = useState<BuyerRequest | null>(null);
  const [truckNumber, setTruckNumber] = useState("TS 09 UB 5521");
  const [driverName, setDriverName] = useState("K. Ramesh");
  const [driverPhone, setDriverPhone] = useState("+91 98490 88211");

  // Weighbridge Modal State
  const [weighbridgeModalOrder, setWeighbridgeModalOrder] = useState<BuyerRequest | null>(null);
  const [wbName, setWbName] = useState("Kakatiya Agro Weighbridge #04");
  const [netWeight, setNetWeight] = useState("10.35");

  // Filtered listings
  const filteredListings = useMemo(() => {
    return listings.filter((l) => {
      if (selectedCrop !== "all" && l.cropType !== selectedCrop) return false;
      if (selectedDistrict !== "all" && l.district !== selectedDistrict) return false;
      return true;
    });
  }, [listings, selectedCrop, selectedDistrict]);

  // Aggregate Metrics
  const metrics = useMemo(() => {
    const totalTons = requests.reduce((acc, r) => acc + r.quantityTons, 0);
    const totalCommitted = requests.reduce((acc, r) => acc + r.totalAmountInr, 0);
    const activeCount = requests.filter((r) => r.status !== "completed").length;
    return { totalTons, totalCommitted, activeCount };
  }, [requests]);

  // Handle Submit Purchase Request
  const handleSubmitPurchaseRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeListingForModal) return;

    try {
      const res = await fetch("/api/marketplace/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: activeListingForModal.id,
          cropType: activeListingForModal.cropType,
          listingCrop: activeListingForModal.cropLabel,
          quantityTons: orderQuantity,
          agreedPricePerTon: orderPrice,
          farmerName: activeListingForModal.farmerName,
          buyerName: profile.companyName,
          pickupDate: orderDate,
          district: activeListingForModal.district,
          viewerRole: "buyer",
        }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        const o = data.data;
        const newReq: BuyerRequest = {
          id: o.id,
          cropType: o.cropType,
          cropLabel: o.listingCrop || o.cropLabel,
          quantityTons: o.quantityTons,
          offeredPricePerTon: o.agreedPricePerTon,
          totalAmountInr: o.totalAmountInr,
          farmerName: o.farmerName,
          buyerName: o.buyerName,
          status: o.status,
          pickupDate: o.pickupDate,
          district: o.district,
        };
        setRequests([newReq, ...requests]);
      } else {
        const newReq: BuyerRequest = {
          id: `REQ-${Date.now().toString().slice(-6)}`,
          cropType: activeListingForModal.cropType,
          cropLabel: activeListingForModal.cropLabel,
          quantityTons: orderQuantity,
          offeredPricePerTon: orderPrice,
          totalAmountInr: orderQuantity * orderPrice,
          farmerName: activeListingForModal.farmerName,
          buyerName: profile.companyName,
          status: "submitted",
          pickupDate: orderDate,
          district: activeListingForModal.district,
        };
        setRequests([newReq, ...requests]);
      }
    } catch {
      const newReq: BuyerRequest = {
        id: `REQ-${Date.now().toString().slice(-6)}`,
        cropType: activeListingForModal.cropType,
        cropLabel: activeListingForModal.cropLabel,
        quantityTons: orderQuantity,
        offeredPricePerTon: orderPrice,
        totalAmountInr: orderQuantity * orderPrice,
        farmerName: activeListingForModal.farmerName,
        buyerName: profile.companyName,
        status: "submitted",
        pickupDate: orderDate,
        district: activeListingForModal.district,
      };
      setRequests([newReq, ...requests]);
    }

    setActiveListingForModal(null);
    setRequestNotice(
      language === "te"
        ? `కొనుగోలు అభ్యర్థన (${orderQuantity} టన్నులు) రైతుకు పంపబడింది. ధృవీకరణ కొరకు వేచి ఉంది.`
        : `Purchase request for ${orderQuantity} Tons submitted to ${activeListingForModal.farmerName}. Awaiting confirmation.`
    );
    setTimeout(() => setRequestNotice(null), 5000);
  };

  // Handle Save Buyer Profile
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated: DemoBuyer = {
      ...profile,
      companyName: editCompanyName,
      facilityLocation: editFacilityLocation,
      offeredPricePerTon: Number(editOfferedPrice),
      minTons: Number(editMinTons),
      contactPerson: editContact,
    };
    setProfile(updated);
    setIsEditingProfile(false);
    setProfileSavedNotice(true);
    setTimeout(() => setProfileSavedNotice(false), 4000);

    // Call API with role validation
    try {
      await fetch("/api/buyer/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-role": "buyer",
        },
        body: JSON.stringify(updated),
      });
    } catch (err) {
      console.warn("API profile sync skipped:", err);
    }
  };

  // Handle Dispatch Vehicle
  const handleConfirmDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispatchModalOrder) return;

    try {
      await fetch("/api/marketplace/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: dispatchModalOrder.id,
          status: "in_transit",
          actorRole: "buyer",
          actorName: profile.companyName,
          vehicleNumber: truckNumber,
          driverName,
          driverPhone,
        }),
      });
    } catch (err) {
      console.warn("Failed to patch dispatch order:", err);
    }

    setRequests((prev) =>
      prev.map((r) =>
        r.id === dispatchModalOrder.id
          ? {
              ...r,
              status: "in_transit",
              vehicleNumber: truckNumber,
              driverName,
              driverPhone,
            }
          : r
      )
    );
    setDispatchModalOrder(null);
  };

  // Handle Record Weight
  const handleRecordWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!weighbridgeModalOrder) return;

    try {
      await fetch("/api/marketplace/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: weighbridgeModalOrder.id,
          status: "completed",
          actorRole: "buyer",
          actorName: profile.companyName,
          weighbridgeName: wbName,
          certifiedNetWeightTons: Number(netWeight),
        }),
      });
    } catch (err) {
      console.warn("Failed to patch weighbridge order:", err);
    }

    setRequests((prev) =>
      prev.map((r) =>
        r.id === weighbridgeModalOrder.id
          ? {
              ...r,
              status: "completed",
              weighbridgeName: wbName,
              certifiedNetWeightTons: Number(netWeight),
            }
          : r
      )
    );
    setWeighbridgeModalOrder(null);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-9 font-sans">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-borderline">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-mint text-ink border border-[#b6c7a6]">
              <Building2 className="w-3.5 h-3.5 text-cobalt" />
              <span>{language === "te" ? "కొనుగోలుదారు పోర్టల్" : "Industrial Buyer Portal"}</span>
            </span>
            <span className="text-[11px] font-mono text-muted border border-borderline px-2.5 py-0.5 rounded-full bg-white">
              Verified Off-taker Desk
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-ink">
            {profile.companyName}
          </h1>
          <p className="text-xs sm:text-sm text-muted max-w-2xl leading-relaxed">
            {language === "te"
              ? "తెలంగాణ రైతుల నుండి ధృవీకరించిన పంట వ్యర్థాలను సేకరించండి, కొనుగోలు అభ్యర్థనలు పంపండి మరియు రవాణా సమన్వయం చేయండి."
              : "Procure verified crop residue directly from farmers, issue contract purchase requests, dispatch transport, and certify weighbridge weights."}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/marketplace/orders"
            className="btn-editorial-secondary text-xs h-10 inline-flex items-center gap-1.5"
          >
            <Truck className="w-4 h-4" />
            <span>{language === "te" ? "ఆర్డర్లు & రవాణా" : "Orders & Logistics"}</span>
          </Link>
          <a
            href="#browse-feed"
            className="btn-editorial-primary text-xs h-10 inline-flex items-center gap-1.5"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{language === "te" ? "వ్యర్థాల కొనుగోలు" : "Browse Residue"}</span>
          </a>
        </div>
      </div>

      {/* Notice Banner */}
      {requestNotice && (
        <div className="bg-[#eef4ff] border border-[#c5dcfe] text-cobalt rounded-2xl p-4 flex items-center justify-between text-xs font-medium">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-cobalt" />
            <span>{requestNotice}</span>
          </div>
          <button onClick={() => setRequestNotice(null)} className="text-muted hover:text-ink text-sm">
            ✕
          </button>
        </div>
      )}

      {profileSavedNotice && (
        <div className="bg-[#f0f9eb] border border-[#c2e7b0] text-[#2b641e] rounded-2xl p-4 flex items-center gap-2 text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            {language === "te"
              ? "కొనుగోలు ప్రొఫైల్ విజయవంతంగా అప్‌డేట్ చేయబడింది."
              : "Buyer procurement profile updated successfully."}
          </span>
        </div>
      )}

      {/* KPI Overview Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-borderline shadow-xs space-y-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-muted block">
            {language === "te" ? "క్రియాశీల ఒప్పందాలు" : "Active Contracts"}
          </span>
          <div className="text-2xl font-bold font-mono text-ink">
            {metrics.activeCount}
            <span className="text-xs font-normal text-muted ml-1.5 font-sans">
              {language === "te" ? "ఆర్డర్లు" : "Orders"}
            </span>
          </div>
          <span className="text-[11px] text-muted block">
            {language === "te" ? "రవాణా & సేకరణ ప్రక్రియలో" : "In collection & transit"}
          </span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-borderline shadow-xs space-y-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-muted block">
            {language === "te" ? "సేకరించిన బయోమాస్" : "Procured Biomass"}
          </span>
          <div className="text-2xl font-bold font-mono text-ink">
            {metrics.totalTons.toFixed(1)}
            <span className="text-xs font-normal text-muted ml-1.5 font-sans">
              {language === "te" ? "టన్నులు" : "Tons"}
            </span>
          </div>
          <span className="text-[11px] text-muted block">
            {language === "te" ? "వరి & పత్తి వ్యర్థాలు" : "Across Telangana hubs"}
          </span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-borderline shadow-xs space-y-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-muted block">
            {language === "te" ? "కేటాయించిన బడ్జెట్" : "Committed Budget"}
          </span>
          <div className="text-2xl font-bold font-mono text-ink">
            ₹{metrics.totalCommitted.toLocaleString()}
          </div>
          <span className="text-[11px] text-muted block">
            {language === "te" ? "ధర్మకాంటా చెల్లింపులకు సిద్ధం" : "Ex-farmgate contract value"}
          </span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-borderline shadow-xs space-y-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-muted block">
            {language === "te" ? "నెలవారీ లక్ష్యం" : "Monthly Target"}
          </span>
          <div className="text-2xl font-bold font-mono text-ink">
            500
            <span className="text-xs font-normal text-muted ml-1.5 font-sans">Tons</span>
          </div>
          <div className="w-full bg-[#f0f0ec] h-1.5 rounded-full overflow-hidden mt-1">
            <div
              className="bg-cobalt h-full rounded-full"
              style={{ width: `${Math.min(100, Math.round((metrics.totalTons / 500) * 100))}%` }}
            />
          </div>
        </div>
      </div>

      {/* SECTION 1: Active Purchase Requests & Orders */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-borderline shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-borderline">
          <div>
            <h3 className="font-semibold text-base text-ink">
              {language === "te" ? "మీ కొనుగోలు అభ్యర్థనలు & కాంట్రాక్టులు" : "Active Purchase Requests & Collection Status"}
            </h3>
            <p className="text-xs text-muted">
              {language === "te"
                ? "రైతుల ధృవీకరణ, వాహన కేటాయింపు మరియు వే బ్రిడ్జ్ స్లిప్పుల నిర్వహణ."
                : "Manage status transitions, assign transport vehicles, and record weighbridge certifications."}
            </p>
          </div>
          <span className="text-xs font-mono text-muted">
            {requests.length} {language === "te" ? "రికార్డులు" : "Contracts"}
          </span>
        </div>

        {requests.length === 0 ? (
          <div className="p-8 text-center text-xs text-muted bg-paper/50 rounded-2xl border border-dashed border-borderline">
            {language === "te" ? "ఇంకా కొనుగోలు అభ్యర్థనలు లేవు." : "No active purchase requests yet."}
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((req) => (
              <div
                key={req.id}
                className="p-5 rounded-2xl border border-borderline bg-paper/30 hover:bg-white hover:border-ink transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-ink">{req.id}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border ${
                        req.status === "completed"
                          ? "bg-mint text-ink border-[#b6c7a6]"
                          : req.status === "in_transit"
                          ? "bg-[#e2eafc] text-cobalt border-[#c7d7f7]"
                          : req.status === "coordinating"
                          ? "bg-[#fff3cd] text-[#856404] border-[#ffeeba]"
                          : "bg-white text-muted border-borderline"
                      }`}
                    >
                      {req.status.replace("_", " ")}
                    </span>
                    <span className="text-[11px] text-muted">
                      • {req.district} District
                    </span>
                  </div>

                  <h4 className="font-semibold text-sm text-ink">{req.cropLabel}</h4>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
                    <span>
                      {language === "te" ? "పరిమాణం:" : "Quantity:"} <strong>{req.quantityTons} Tons</strong>
                    </span>
                    <span>
                      {language === "te" ? "ధర:" : "Rate:"} <strong>₹{req.offeredPricePerTon}/Ton</strong>
                    </span>
                    <span>
                      {language === "te" ? "మొత్తం:" : "Total:"} <strong>₹{req.totalAmountInr.toLocaleString()}</strong>
                    </span>
                    <span>
                      {language === "te" ? "రైతు:" : "Farmer:"} <strong>{req.farmerName}</strong>
                    </span>
                  </div>

                  {req.vehicleNumber && (
                    <div className="text-[11px] font-mono text-cobalt flex items-center gap-2 pt-1">
                      <Truck className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        Transport: {req.vehicleNumber} ({req.driverName} - {req.driverPhone})
                      </span>
                    </div>
                  )}

                  {req.certifiedNetWeightTons && (
                    <div className="text-[11px] font-mono text-[#2b641e] flex items-center gap-2">
                      <Scale className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        Certified Net Weight: {req.certifiedNetWeightTons} Tons ({req.weighbridgeName})
                      </span>
                    </div>
                  )}
                </div>

                {/* Buyer Quick Action Controls */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {req.status === "coordinating" && (
                    <button
                      onClick={() => setDispatchModalOrder(req)}
                      className="btn-editorial-primary text-xs py-2 px-3.5 flex items-center gap-1.5"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>{language === "te" ? "వాహనం పంపించండి" : "Assign Transport"}</span>
                    </button>
                  )}

                  {req.status === "in_transit" && (
                    <button
                      onClick={() => setWeighbridgeModalOrder(req)}
                      className="btn-editorial-primary text-xs py-2 px-3.5 flex items-center gap-1.5"
                    >
                      <Scale className="w-3.5 h-3.5" />
                      <span>{language === "te" ? "వే బ్రిడ్జ్ రికార్డ్" : "Record Weight"}</span>
                    </button>
                  )}

                  <Link
                    href={`/marketplace/orders?orderId=${req.id}`}
                    className="btn-editorial-secondary text-xs py-2 px-3 inline-flex items-center gap-1"
                  >
                    <span>{language === "te" ? "పూర్తి వివరాలు" : "Full Details"}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: Browse Verified Crop Residue Listings */}
      <div id="browse-feed" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-borderline">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-ink">
              {language === "te" ? "రైతుల వద్ద అందుబాటులో ఉన్న పంట వ్యర్థాలు" : "Browse Verified Farm Residue Feed"}
            </h2>
            <p className="text-xs text-muted">
              {language === "te"
                ? "తెలంగాణ జిల్లాల నుండి ధృవీకరించిన వరి గడ్డి, పత్తి కట్టె మరియు మొక్కజొన్న వ్యర్థాలు."
                : "Live marketplace feed across Telangana districts. Select any batch to submit a purchase request."}
            </p>
          </div>

          {/* District & Crop Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              className="text-xs border border-borderline bg-white px-2.5 py-1.5 rounded-lg focus:outline-none focus:border-ink"
            >
              <option value="all">{language === "te" ? "అన్ని పంటలు (All Crops)" : "All Crops"}</option>
              <option value="paddy">{language === "te" ? "వరి (Paddy)" : "Paddy Straw"}</option>
              <option value="cotton">{language === "te" ? "పత్తి (Cotton)" : "Cotton Stalks"}</option>
              <option value="maize">{language === "te" ? "మొక్కజొన్న (Maize)" : "Maize Stover"}</option>
            </select>

            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="text-xs border border-borderline bg-white px-2.5 py-1.5 rounded-lg focus:outline-none focus:border-ink"
            >
              <option value="all">{language === "te" ? "అన్ని జిల్లాలు (All Districts)" : "All Districts"}</option>
              <option value="Siddipet">Siddipet (సిద్దిపేట)</option>
              <option value="Warangal">Warangal (వరంగల్)</option>
              <option value="Karimnagar">Karimnagar (కరీంనగర్)</option>
              <option value="Nalgonda">Nalgonda (నల్గొండ)</option>
            </select>
          </div>
        </div>

        {/* Listings Feed Cards */}
        {filteredListings.length === 0 ? (
          <div className="card-editorial p-10 text-center text-xs text-muted bg-white border border-borderline rounded-3xl">
            {language === "te"
              ? "ఎంచుకున్న ఫిల్టర్‌కు సరిపోయే వ్యర్థాలు అందుబాటులో లేవు."
              : "No residue listings found matching this crop or district filter."}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredListings.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-3xl p-6 border border-borderline shadow-xs hover:border-ink transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-[10px] uppercase bg-mint/50 text-ink px-2 py-0.5 rounded border border-[#b6c7a6]">
                      {item.cropType.toUpperCase()}
                    </span>
                    <span className="text-muted text-[11px] flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-cobalt" />
                      {item.district}
                    </span>
                  </div>

                  <h4 className="font-semibold text-base text-ink line-clamp-1">{item.cropLabel}</h4>

                  <div className="p-3 rounded-xl bg-paper border border-borderline space-y-1.5 text-xs text-muted">
                    <div className="flex justify-between">
                      <span>{language === "te" ? "లభ్యత:" : "Available:"}</span>
                      <strong className="text-ink font-mono">{item.quantityTons} Tons</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>{language === "te" ? "తేమ శాతం:" : "Moisture:"}</span>
                      <span className="text-ink font-mono">{item.moisturePct}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{language === "te" ? "సిద్ధమైన తేదీ:" : "Ready Date:"}</span>
                      <span className="text-ink font-mono">{item.readyDate}</span>
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between pt-1">
                    <span className="text-xs text-muted">{language === "te" ? "రైతు ధర:" : "Farmer Asking:"}</span>
                    <div className="text-right">
                      <span className="text-2xl font-bold font-mono text-ink">₹{item.pricePerTonExFarm}</span>
                      <span className="text-xs text-muted font-sans ml-0.5">/ton</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setActiveListingForModal(item);
                    setOrderQuantity(item.quantityTons);
                    setOrderPrice(item.pricePerTonExFarm);
                  }}
                  className="btn-editorial-primary w-full text-xs py-2.5 flex items-center justify-center gap-1.5"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{language === "te" ? "కొనుగోలు అభ్యర్థన పంపండి" : "Submit Purchase Request"}</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 3: Buyer Procurement Profile & Preferences */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-borderline shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-borderline">
          <div>
            <h3 className="font-semibold text-base text-ink">
              {language === "te" ? "కొనుగోలుదారు ప్రొఫైల్ & వివరాలు" : "Buyer Procurement Profile & Preferences"}
            </h3>
            <p className="text-xs text-muted">
              {language === "te"
                ? "మీ పరిశ్రమ పేరు, స్థానం మరియు కొనుగోలు ప్రాధాన్యతలను అప్‌డేట్ చేయండి."
                : "Manage company entity name, plant facility address, target demand, and default offer tariffs."}
            </p>
          </div>
          {!isEditingProfile && (
            <button
              onClick={() => setIsEditingProfile(true)}
              className="btn-editorial-secondary text-xs py-2 px-3.5 flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>{language === "te" ? "సవరించండి" : "Edit Profile"}</span>
            </button>
          )}
        </div>

        {isEditingProfile ? (
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-muted font-medium block">
                  {language === "te" ? "సంస్థ పేరు:" : "Company / Entity Name:"}
                </label>
                <input
                  type="text"
                  value={editCompanyName}
                  onChange={(e) => setEditCompanyName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-borderline bg-white text-ink font-medium focus:outline-none focus:border-ink"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-muted font-medium block">
                  {language === "te" ? "ప్లాంట్ స్థానం (తెలంగాణ):" : "Facility Location (Telangana):"}
                </label>
                <input
                  type="text"
                  value={editFacilityLocation}
                  onChange={(e) => setEditFacilityLocation(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-borderline bg-white text-ink font-medium focus:outline-none focus:border-ink"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-muted font-medium block">
                  {language === "te" ? "డిఫాల్ట్ ఆఫర్ ధర (₹/టన్ను):" : "Default Offer Price (₹/Ton):"}
                </label>
                <input
                  type="number"
                  value={editOfferedPrice}
                  onChange={(e) => setEditOfferedPrice(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl border border-borderline bg-white text-ink font-mono font-medium focus:outline-none focus:border-ink"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-muted font-medium block">
                  {language === "te" ? "కనీస లాట్ పరిమాణం (టన్నులు):" : "Minimum Batch Requirement (Tons):"}
                </label>
                <input
                  type="number"
                  value={editMinTons}
                  onChange={(e) => setEditMinTons(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl border border-borderline bg-white text-ink font-mono font-medium focus:outline-none focus:border-ink"
                  required
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-muted font-medium block">
                  {language === "te" ? "సంప్రదింపు అధికారి వివరాలు:" : "Authorized Procurement Desk Contact:"}
                </label>
                <input
                  type="text"
                  value={editContact}
                  onChange={(e) => setEditContact(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-borderline bg-white text-ink font-medium focus:outline-none focus:border-ink"
                  required
                />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button type="submit" className="btn-editorial-primary text-xs py-2 px-5 flex items-center gap-1.5">
                <Save className="w-3.5 h-3.5" />
                <span>{language === "te" ? "భద్రపరచండి" : "Save Changes"}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="btn-editorial-secondary text-xs py-2 px-4"
              >
                {language === "te" ? "రద్దు" : "Cancel"}
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs">
            <div className="p-4 rounded-2xl bg-paper border border-borderline space-y-1">
              <span className="text-[10px] uppercase font-mono text-muted block">Facility Hub</span>
              <strong className="text-ink text-sm block">{profile.facilityLocation}</strong>
              <span className="text-muted text-[11px] block">{profile.district} District, Telangana</span>
            </div>

            <div className="p-4 rounded-2xl bg-paper border border-borderline space-y-1">
              <span className="text-[10px] uppercase font-mono text-muted block">Accepted Feedstock</span>
              <strong className="text-ink text-sm block">{profile.acceptedCrops.join(", ").toUpperCase()}</strong>
              <span className="text-muted text-[11px] block">Ex-farm pickup preference</span>
            </div>

            <div className="p-4 rounded-2xl bg-paper border border-borderline space-y-1">
              <span className="text-[10px] uppercase font-mono text-muted block">Benchmark Tariff</span>
              <strong className="text-ink text-sm font-mono block">₹{profile.offeredPricePerTon} / ton</strong>
              <span className="text-muted text-[11px] block">TSREDCO / Industrial Benchmark</span>
            </div>
          </div>
        )}
      </div>

      {/* MODAL: Submit Purchase Request */}
      {activeListingForModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 border border-borderline shadow-xl space-y-5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-borderline">
              <h3 className="font-semibold text-base text-ink">
                {language === "te" ? "కొనుగోలు అభ్యర్థన సమర్పించండి" : "Submit Purchase Request"}
              </h3>
              <button
                onClick={() => setActiveListingForModal(null)}
                className="text-muted hover:text-ink text-sm font-mono"
              >
                ✕
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-paper border border-borderline text-xs space-y-1">
              <span className="font-bold text-ink block">{activeListingForModal.cropLabel}</span>
              <span className="text-muted block">
                Farmer: {activeListingForModal.farmerName} • {activeListingForModal.district}
              </span>
              <span className="text-muted block font-mono">
                Farmer Asking: ₹{activeListingForModal.pricePerTonExFarm}/ton (Available: {activeListingForModal.quantityTons} Tons)
              </span>
            </div>

            <form onSubmit={handleSubmitPurchaseRequest} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-muted font-medium block">
                  {language === "te" ? "అభ్యర్థించిన పరిమాణం (టన్నులు):" : "Requested Quantity (Tons):"}
                </label>
                <input
                  type="number"
                  min="1"
                  max={activeListingForModal.quantityTons}
                  step="0.5"
                  value={orderQuantity}
                  onChange={(e) => setOrderQuantity(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl border border-borderline bg-white text-ink font-mono font-medium focus:outline-none focus:border-ink"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-muted font-medium block">
                  {language === "te" ? "మీ ఆఫర్ ధర (₹/టన్ను):" : "Proposed Off-take Price (₹/Ton):"}
                </label>
                <input
                  type="number"
                  step="50"
                  value={orderPrice}
                  onChange={(e) => setOrderPrice(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl border border-borderline bg-white text-ink font-mono font-medium focus:outline-none focus:border-ink"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-muted font-medium block">
                  {language === "te" ? "లక్ష్య సేకరణ తేదీ:" : "Target Collection Date:"}
                </label>
                <input
                  type="date"
                  value={orderDate}
                  onChange={(e) => setOrderDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-borderline bg-white text-ink font-medium focus:outline-none focus:border-ink"
                  required
                />
              </div>

              <div className="p-3 rounded-xl bg-[#fcfcfb] border border-borderline text-[11px] text-muted flex justify-between items-center font-mono">
                <span>Total Contract Value:</span>
                <strong className="text-sm text-ink">₹{(orderQuantity * orderPrice).toLocaleString()}</strong>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button type="submit" className="btn-editorial-primary flex-1 text-xs py-2.5">
                  {language === "te" ? "అభ్యర్థనను పంపండి" : "Confirm & Send to Farmer"}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveListingForModal(null)}
                  className="btn-editorial-secondary text-xs py-2.5 px-4"
                >
                  {language === "te" ? "రద్దు" : "Cancel"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Assign Transport Vehicle */}
      {dispatchModalOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 border border-borderline shadow-xl space-y-5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-borderline">
              <h3 className="font-semibold text-base text-ink">
                {language === "te" ? "రవాణా వాహనాన్ని కేటాయించండి" : "Assign Transport Vehicle"}
              </h3>
              <button
                onClick={() => setDispatchModalOrder(null)}
                className="text-muted hover:text-ink text-sm font-mono"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmDispatch} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-muted font-medium block">Vehicle Registration Number:</label>
                <input
                  type="text"
                  value={truckNumber}
                  onChange={(e) => setTruckNumber(e.target.value)}
                  placeholder="e.g. TS 10 UB 4821"
                  className="w-full p-2.5 rounded-xl border border-borderline bg-white text-ink font-mono font-medium focus:outline-none focus:border-ink"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-muted font-medium block">Authorized Driver Name:</label>
                <input
                  type="text"
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  placeholder="e.g. S. Anjaneyulu"
                  className="w-full p-2.5 rounded-xl border border-borderline bg-white text-ink font-medium focus:outline-none focus:border-ink"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-muted font-medium block">Driver Phone Number:</label>
                <input
                  type="text"
                  value={driverPhone}
                  onChange={(e) => setDriverPhone(e.target.value)}
                  placeholder="e.g. +91 99890 12345"
                  className="w-full p-2.5 rounded-xl border border-borderline bg-white text-ink font-mono font-medium focus:outline-none focus:border-ink"
                  required
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button type="submit" className="btn-editorial-primary flex-1 text-xs py-2.5">
                  Confirm Dispatch Schedule
                </button>
                <button
                  type="button"
                  onClick={() => setDispatchModalOrder(null)}
                  className="btn-editorial-secondary text-xs py-2.5 px-4"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Record Weighbridge Weight */}
      {weighbridgeModalOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 border border-borderline shadow-xl space-y-5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-borderline">
              <h3 className="font-semibold text-base text-ink">
                {language === "te" ? "ధర్మకాంటా నెట్ బరువు నమోదు" : "Record Certified Weighbridge Weight"}
              </h3>
              <button
                onClick={() => setWeighbridgeModalOrder(null)}
                className="text-muted hover:text-ink text-sm font-mono"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRecordWeight} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-muted font-medium block">Certified Weighbridge Name:</label>
                <input
                  type="text"
                  value={wbName}
                  onChange={(e) => setWbName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-borderline bg-white text-ink font-medium focus:outline-none focus:border-ink"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-muted font-medium block">Certified Net Weight (Tons):</label>
                <input
                  type="number"
                  step="0.01"
                  value={netWeight}
                  onChange={(e) => setNetWeight(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-borderline bg-white text-ink font-mono font-medium focus:outline-none focus:border-ink"
                  required
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button type="submit" className="btn-editorial-primary flex-1 text-xs py-2.5">
                  Complete Contract Settlement
                </button>
                <button
                  type="button"
                  onClick={() => setWeighbridgeModalOrder(null)}
                  className="btn-editorial-secondary text-xs py-2.5 px-4"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
