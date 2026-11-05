"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/components/AppContext";
import { DEMO_LISTINGS, DEMO_BUYERS, DemoListing, DemoBuyer } from "@/lib/demo-data";
import {
  ShoppingBag,
  Building2,
  Filter,
  Plus,
  ArrowRight,
  ShieldCheck,
  MapPin,
  Calendar,
  CheckCircle2,
  Tag,
  Truck,
  Eye,
  EyeOff,
  AlertCircle,
} from "lucide-react";

function MarketplaceContent() {
  const { language, activeRole } = useApp();
  const searchParams = useSearchParams();

  const [selectedCrop, setSelectedCrop] = useState<string>("all");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("all");
  const [activeTab, setActiveTab] = useState<"listings" | "buyer_rfqs">("listings");
  const [showCreateModal, setShowCreateModal] = useState<boolean>(searchParams.get("action") === "new_listing");

  // New listing form state
  const [newCrop, setNewCrop] = useState(searchParams.get("crop") || "paddy");
  const [newTons, setNewTons] = useState(searchParams.get("tons") || "4.0");
  const [newPrice, setNewPrice] = useState(searchParams.get("price") || "1950");
  const [newForm, setNewForm] = useState("baled_round");
  const [newDistrict, setNewDistrict] = useState("Siddipet");
  const [isListingCreated, setIsListingCreated] = useState(false);

  const [listings, setListings] = useState<DemoListing[]>(DEMO_LISTINGS);
  const [purchaseRequestNotice, setPurchaseRequestNotice] = useState<string | null>(null);

  const filteredListings = listings.filter((l) => {
    if (selectedCrop !== "all" && l.cropType !== selectedCrop) return false;
    if (selectedDistrict !== "all" && l.district !== selectedDistrict) return false;
    return true;
  });

  const filteredBuyers = DEMO_BUYERS.filter((b) => {
    if (selectedCrop !== "all" && !b.acceptedCrops.includes(selectedCrop)) return false;
    if (selectedDistrict !== "all" && b.district !== selectedDistrict) return false;
    return true;
  });

  const handleCreateListing = (e: React.FormEvent) => {
    e.preventDefault();
    const created: DemoListing = {
      id: `list-${Date.now()}`,
      farmerName: "K. Malla Reddy (You)",
      cropType: newCrop,
      cropLabel: `${newCrop.toUpperCase()} Residue (Verified)`,
      form: newForm as any,
      formLabel: newForm.replace("_", " ").toUpperCase(),
      quantityTons: Number(newTons),
      moisturePct: 15.0,
      pricePerTonExFarm: Number(newPrice),
      readyDate: new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0],
      district: newDistrict,
      mandal: "Gajwel",
      truckAccessible: true,
      status: "active",
      isDemo: true,
    };
    setListings([created, ...listings]);
    setIsListingCreated(true);
    setShowCreateModal(false);
  };

  const handleInitiateRequest = (listing: DemoListing) => {
    setPurchaseRequestNotice(`Purchase request for ${listing.quantityTons} tons of ${listing.cropLabel} submitted to farmer. Awaiting confirmation.`);
    setTimeout(() => {
      setPurchaseRequestNotice(null);
    }, 6000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800">
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Core Journey: Step 5 of 7 — Residue Marketplace</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {language === "te" ? "వ్యర్థాల క్రయవిక్రయ మార్కెట్ (Marketplace)" : "Residue Exchange & Buyer Matching"}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {language === "te"
              ? "ధృవీకరించిన కొనుగోలుదారులతో కనెక్ట్ అవ్వండి. గోప్యతా రక్షణతో ఖచ్చితమైన స్థానం సురక్షితంగా ఉంటుంది."
              : "Direct connection between verified biomass buyers and farmers. Farm survey locations are privacy-masked until orders are confirmed."}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4" />
            <span>{language === "te" ? "కొత్త లిస్టింగ్ సృష్టించండి" : "Create Residue Listing"}</span>
          </button>

          <Link
            href="/marketplace/orders"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 font-bold text-xs border border-slate-300 dark:border-slate-700 transition-all"
          >
            <Truck className="w-4 h-4 text-emerald-500" />
            <span>{language === "te" ? "ఆర్డర్లు & రవాణా" : "Orders & Logistics"}</span>
          </Link>
        </div>
      </div>

      {/* Privacy Guarantee Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-4 border border-slate-800 flex items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>
            <strong>Zero-Leak Privacy Gate:</strong> Farmer telephone numbers and exact GPS coordinates are masked behind secure tokens. Coordinates are only revealed to authorized collection drivers once an agreement is confirmed.
          </span>
        </div>
        <span className="hidden sm:inline-block text-[11px] bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full">
          Masked Mode Active
        </span>
      </div>

      {purchaseRequestNotice && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 p-4 rounded-2xl text-xs flex items-center gap-3 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
          <span>{purchaseRequestNotice}</span>
        </div>
      )}

      {/* Filter and Tab Strip */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Toggle between Farmer Listings & Buyer RFQs */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-full sm:w-auto">
          <button
            onClick={() => setActiveTab("listings")}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === "listings"
                ? "bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-sm"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            🌾 Farmer Residue Listings ({filteredListings.length})
          </button>
          <button
            onClick={() => setActiveTab("buyer_rfqs")}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === "buyer_rfqs"
                ? "bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-sm"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            🏭 Buyer Requirements & RFQs ({filteredBuyers.length})
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
            className="text-xs font-medium p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Crops (అన్ని పంటలు)</option>
            <option value="paddy">Paddy Straw (వరి)</option>
            <option value="cotton">Cotton Stalks (పత్తి)</option>
            <option value="maize">Maize Stover (మొక్కజొన్న)</option>
          </select>

          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="text-xs font-medium p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Districts (అన్ని జిల్లాలు)</option>
            <option value="Siddipet">Siddipet</option>
            <option value="Warangal">Warangal</option>
            <option value="Nalgonda">Nalgonda</option>
            <option value="Medchal">Medchal</option>
          </select>
        </div>
      </div>

      {/* Tab 1: Farmer Residue Listings */}
      {activeTab === "listings" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredListings.map((listing) => (
            <div
              key={listing.id}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    {listing.formLabel}
                  </span>
                  <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    [Simulated Demo]
                  </span>
                </div>

                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  {listing.cropLabel}
                </h3>

                <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl">
                  <div className="flex justify-between">
                    <span>Available Quantity:</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {listing.quantityTons} Tons
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Moisture Level:</span>
                    <span className="font-mono text-slate-900 dark:text-white">{listing.moisturePct}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Ready Date:</span>
                    <span className="font-mono text-slate-900 dark:text-white">{listing.readyDate}</span>
                  </div>
                  <div className="flex justify-between items-center pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                    <span className="flex items-center gap-1 text-[11px] text-slate-500">
                      <MapPin className="w-3 h-3 text-emerald-500" />
                      {listing.mandal}, {listing.district}
                    </span>
                    <span className="text-[10px] text-slate-400 italic">GPS Masked</span>
                  </div>
                </div>

                <div className="pt-2 flex items-baseline justify-between">
                  <span className="text-xs text-slate-500">Ex-Farmgate Price:</span>
                  <span className="text-xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
                    ₹{listing.pricePerTonExFarm}
                    <span className="text-xs font-normal text-slate-400">/ton</span>
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => handleInitiateRequest(listing)}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all hover:scale-[1.01]"
                >
                  Send Purchase Request
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Buyer Requirements (RFQs) */}
      {activeTab === "buyer_rfqs" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredBuyers.map((buyer) => (
            <div
              key={buyer.id}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <h3 className="font-bold text-base text-slate-900 dark:text-white">
                      {buyer.companyName}
                    </h3>
                  </div>
                  <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium block">
                    {buyer.industryLabel}
                  </span>
                </div>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-semibold">
                  Verified Buyer
                </span>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Facility Location:</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">{buyer.facilityLocation}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Accepted Feedstocks:</span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400 capitalize">
                    {buyer.acceptedCrops.join(", ")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Minimum Lot Size:</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">{buyer.minTons} Tons</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Collection Model:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                    {buyer.deliveryPreference.replace("_", " ")}
                  </span>
                </div>
              </div>

              <div className="pt-2 flex items-baseline justify-between">
                <span className="text-xs text-slate-500">Contract Offered Rate:</span>
                <span className="text-xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
                  ₹{buyer.offeredPricePerTon}
                  <span className="text-xs font-normal text-slate-400">/ton ex-farm</span>
                </span>
              </div>

              <Link
                href={`/marketplace/orders?buyerId=${buyer.id}&price=${buyer.offeredPricePerTon}`}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all"
              >
                <span>Initiate Supply Contract</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}

      {/* New Listing Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Create Residue Sale Listing
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateListing} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Crop Type:</label>
                <select
                  value={newCrop}
                  onChange={(e) => setNewCrop(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="paddy">Paddy Straw (వరి)</option>
                  <option value="cotton">Cotton Stalks (పత్తి)</option>
                  <option value="maize">Maize Stover (మొక్కజొన్న)</option>
                  <option value="wheat">Wheat Straw (గోధుమ)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Quantity (Tons):</label>
                  <input
                    type="number"
                    step="0.5"
                    value={newTons}
                    onChange={(e) => setNewTons(e.target.value)}
                    className="w-full text-xs font-mono p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Price (₹/ton ex-farm):</label>
                  <input
                    type="number"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full text-xs font-mono p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Residue Physical Form:</label>
                <select
                  value={newForm}
                  onChange={(e) => setNewForm(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="baled_round">Round Bales (120-140 kg)</option>
                  <option value="baled_square">Square High Density Bales</option>
                  <option value="loose_chopped">Loose Chopped Biomass</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">District:</label>
                <select
                  value={newDistrict}
                  onChange={(e) => setNewDistrict(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="Siddipet">Siddipet</option>
                  <option value="Warangal">Warangal</option>
                  <option value="Nalgonda">Nalgonda</option>
                  <option value="Medchal">Medchal</option>
                </select>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all"
                >
                  Publish Listing to Verified Buyers
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MarketplacePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-400">Loading Marketplace...</div>}>
      <MarketplaceContent />
    </Suspense>
  );
}
