"use client";

import React, { useState, Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/components/AppContext";
import { ResidueTabNav } from "@/components/ResidueTabNav";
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
  Leaf,
} from "lucide-react";

function MarketplaceContent() {
  const { language, activeRole } = useApp();
  const searchParams = useSearchParams();

  const [selectedCrop, setSelectedCrop] = useState<string>("all");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("all");
  const [activeTab, setActiveTab] = useState<"listings" | "buyer_rfqs">("listings");
  const [showCreateModal, setShowCreateModal] = useState<boolean>(searchParams.get("action") === "new_listing");

  const [newCrop, setNewCrop] = useState(searchParams.get("crop") || "paddy");
  const [newTons, setNewTons] = useState(searchParams.get("tons") || "4.0");
  const [newPrice, setNewPrice] = useState(searchParams.get("price") || "1950");
  const [newForm, setNewForm] = useState("baled_round");
  const [newDistrict, setNewDistrict] = useState("Siddipet");

  const [listings, setListings] = useState<DemoListing[]>(DEMO_LISTINGS);
  const [purchaseRequestNotice, setPurchaseRequestNotice] = useState<string | null>(null);

  React.useEffect(() => {
    fetch("/api/marketplace/listings")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          setListings(data.data);
        }
      })
      .catch((err) => console.warn("Failed to load listings:", err));
  }, []);

  const filteredListings = useMemo(() => {
    return listings.filter((l) => {
      if (selectedCrop !== "all" && l.cropType !== selectedCrop) return false;
      if (selectedDistrict !== "all" && l.district !== selectedDistrict) return false;
      return true;
    });
  }, [listings, selectedCrop, selectedDistrict]);

  const filteredBuyers = useMemo(() => {
    return DEMO_BUYERS.filter((b) => {
      if (selectedCrop !== "all" && !b.acceptedCrops.includes(selectedCrop)) return false;
      if (selectedDistrict !== "all" && b.district !== selectedDistrict) return false;
      return true;
    });
  }, [selectedCrop, selectedDistrict]);

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      farmerName: "K. Malla Reddy (You)",
      cropType: newCrop,
      cropLabel: `${newCrop.toUpperCase()} Residue (Verified)`,
      form: newForm,
      quantityTons: Number(newTons),
      moisturePct: 15.0,
      pricePerTonExFarm: Number(newPrice),
      readyDate: new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0],
      district: newDistrict,
      mandal: "Gajwel",
      village: "Mutrajpally",
      surveyNumber: "Sy. No. 248/A",
      truckAccessible: true,
      verificationSource: "Farmer Direct Verification",
    };

    try {
      const res = await fetch("/api/marketplace/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setListings([data.data, ...listings]);
      } else {
        const fallback = {
          ...payload,
          id: `list-${Date.now()}`,
          form: newForm as any,
          formLabel: newForm.replace("_", " ").toUpperCase(),
          status: "active" as const,
        };
        setListings([fallback, ...listings]);
      }
    } catch {
      const fallback = {
        ...payload,
        id: `list-${Date.now()}`,
        form: newForm as any,
        formLabel: newForm.replace("_", " ").toUpperCase(),
        status: "active" as const,
      };
      setListings([fallback, ...listings]);
    }
    setShowCreateModal(false);
  };

  const handleInitiateRequest = async (listing: DemoListing) => {
    try {
      await fetch("/api/marketplace/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: listing.id,
          cropType: listing.cropType,
          listingCrop: listing.cropLabel,
          quantityTons: listing.quantityTons,
          agreedPricePerTon: listing.pricePerTonExFarm,
          farmerName: listing.farmerName,
          buyerName: "Kakatiya Green Bio-Energy Ltd",
          district: listing.district,
        }),
      });
    } catch (err) {
      console.warn("Error creating order:", err);
    }
    setPurchaseRequestNotice(
      `Purchase request for ${listing.quantityTons} tons of ${listing.cropLabel} submitted to farmer. Awaiting confirmation.`
    );
    setTimeout(() => {
      setPurchaseRequestNotice(null);
    }, 6000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-7 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-mint text-ink border border-[#b6c7a6]">
              {activeRole === "buyer" ? (
                <Building2 className="w-3.5 h-3.5 text-cobalt" />
              ) : (
                <Leaf className="w-3.5 h-3.5 text-cobalt" />
              )}
              <span>
                {activeRole === "buyer"
                  ? (language === "te" ? "కొనుగోలుదారు సేకరణ" : "Buyer Procurement")
                  : (language === "te" ? "పంట వ్యర్థాల నిర్వహణ" : "Crop Residue Management")}
              </span>
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-ink">
            {language === "te" ? "పంట వ్యర్థాల మార్కెట్" : "Biomass Marketplace"}
          </h1>
          <p className="text-xs sm:text-sm text-muted max-w-2xl font-normal leading-relaxed">
            {language === "te"
              ? "ధృవీకరించిన కొనుగోలుదారులతో కనెక్ట్ అవ్వండి. ఒప్పందం ఖరారయ్యే వరకు మీ వివరాలు గోప్యంగా ఉంటాయి."
              : "Connect directly with verified buyers for surplus crop residue. Details remain private until orders are confirmed."}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {activeRole === "buyer" ? (
            <Link
              href="/buyer"
              className="btn-editorial-primary text-xs h-10 inline-flex items-center gap-2"
            >
              <Building2 className="w-4 h-4" />
              <span>{language === "te" ? "కొనుగోలుదారు పోర్టల్" : "Buyer Dashboard"}</span>
            </Link>
          ) : (
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-editorial-primary text-xs h-10 inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{language === "te" ? "కొత్త లిస్టింగ్" : "Create Listing"}</span>
            </button>
          )}
          <Link
            href="/marketplace/orders"
            className="btn-editorial-secondary text-xs h-10 inline-flex items-center gap-1.5"
          >
            <Truck className="w-3.5 h-3.5 text-muted" />
            <span>{language === "te" ? "ఆర్డర్లు & రవాణా" : "Orders & Logistics"}</span>
          </Link>
        </div>
      </div>

      {/* Show ResidueTabNav for Farmer Role */}
      {activeRole !== "buyer" && (
        <ResidueTabNav language={language} activeTab="marketplace" />
      )}

      {/* Privacy Guarantee Note */}
      <div className="card-editorial p-3.5 flex items-center justify-between gap-4 text-xs bg-[#fbfbf9]">
        <div className="flex items-center gap-2 text-ink">
          <ShieldCheck className="w-4 h-4 text-ink flex-shrink-0" />
          <span className="text-[#41413f]">
            {language === "te"
              ? "గోప్యతా రక్షణ: రైతు ఫోన్ నంబర్ మరియు ఖచ్చితమైన స్థానం కొనుగోలు ఒప్పందం పూర్తయిన తర్వాతే డ్రైవర్‌కు కనిపిస్తాయి."
              : "Privacy Protection: Precise farm coordinates and contact details are revealed only after an order is confirmed."}
          </span>
        </div>
        <span className="hidden sm:inline-block font-mono text-[10px] border border-borderline px-2 py-0.5 bg-white text-muted">
          Privacy Protected
        </span>
      </div>

      {purchaseRequestNotice && (
        <div className="card-editorial p-4 border-ink bg-white text-xs text-ink flex items-center gap-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0" />
          <span>{purchaseRequestNotice}</span>
        </div>
      )}

      {/* Filter and Tab Strip */}
      <div className="card-editorial p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Toggle between Farmer Listings & Buyer RFQs */}
        <div className="flex items-center border border-borderline p-0.5 w-full sm:w-auto">
          <button
            onClick={() => setActiveTab("listings")}
            className={`flex-1 sm:flex-none px-4 py-1.5 text-xs font-medium transition-colors ${
              activeTab === "listings"
                ? "bg-ink text-white font-semibold"
                : "text-muted hover:text-ink"
            }`}
          >
            🌾 Farmer Listings ({filteredListings.length})
          </button>
          <button
            onClick={() => setActiveTab("buyer_rfqs")}
            className={`flex-1 sm:flex-none px-4 py-1.5 text-xs font-medium transition-colors ${
              activeTab === "buyer_rfqs"
                ? "bg-ink text-white font-semibold"
                : "text-muted hover:text-ink"
            }`}
          >
            🏭 Buyer Requirements ({filteredBuyers.length})
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 w-full sm:w-auto text-xs">
          <select
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
            className="p-2 border border-borderline bg-white text-ink font-medium focus:border-ink focus:outline-none"
          >
            <option value="all">All Crops (అన్ని పంటలు)</option>
            <option value="paddy">Paddy Straw (వరి)</option>
            <option value="cotton">Cotton Stalks (పత్తి)</option>
            <option value="maize">Maize Stover (మొక్కజొన్న)</option>
          </select>

          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="p-2 border border-borderline bg-white text-ink font-medium focus:border-ink focus:outline-none"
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
        <>
          {filteredListings.length === 0 ? (
            <div className="card-editorial p-12 text-center space-y-4 bg-white border border-borderline">
              <div className="w-12 h-12 rounded-full bg-paper border border-borderline flex items-center justify-center mx-auto text-muted">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-semibold text-base text-ink">
                  {language === "te" ? "ఈ విభాగంలో పంట వ్యర్థాల లిస్టింగ్‌లు లేవు" : "No active residue listings found"}
                </h3>
                <p className="text-xs text-muted max-w-md mx-auto">
                  {language === "te"
                    ? "ఎంచుకున్న పంట లేదా జిల్లాకు ప్రస్తుతం లిస్టింగ్‌లు అందుబాటులో లేవు. మీ పంట వ్యర్థాలను అమ్మకానికి ఉంచడానికి కొత్త లిస్టింగ్ నమోదు చేయండి."
                    : "There are currently no active listings matching this crop or district. You can create a new listing to offer your crop residue to verified buyers."}
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="btn-editorial-primary text-xs h-9 inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{language === "te" ? "కొత్త లిస్టింగ్ నమోదు చేయండి" : "Create New Listing"}</span>
                </button>
                {(selectedCrop !== "all" || selectedDistrict !== "all") && (
                  <button
                    onClick={() => { setSelectedCrop("all"); setSelectedDistrict("all"); }}
                    className="btn-editorial-secondary text-xs h-9 inline-flex items-center"
                  >
                    <span>{language === "te" ? "ఫిల్టర్లు తొలగించండి" : "Reset Filters"}</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredListings.map((listing) => (
                <div
                  key={listing.id}
                  className="card-editorial p-6 sm:p-7 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 bg-mint text-ink font-medium">
                        {listing.formLabel}
                      </span>
                      <span className="text-[10px] font-mono text-muted">
                        {listing.verificationSource || "Verified Listing"}
                      </span>
                    </div>

                    <h3 className="font-semibold text-base text-ink">
                      {listing.cropLabel}
                    </h3>

                    <div className="space-y-1.5 text-xs text-muted bg-[#fcfcfb] border border-borderline p-3.5">
                      <div className="flex justify-between">
                        <span>Available Quantity:</span>
                        <span className="font-mono font-bold text-ink">{listing.quantityTons} Tons</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Moisture Level:</span>
                        <span className="font-mono text-ink">{listing.moisturePct}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Ready Date:</span>
                        <span className="font-mono text-ink">{listing.readyDate}</span>
                      </div>
                      <div className="flex justify-between items-center pt-1 border-t border-borderline text-[11px]">
                        <span className="flex items-center gap-1 text-muted">
                          <MapPin className="w-3 h-3 text-muted" />
                          {listing.mandal}, {listing.district}
                        </span>
                        <span className="text-[10px] font-mono text-muted">GPS Masked</span>
                      </div>
                    </div>

                    <div className="pt-2 flex items-baseline justify-between">
                      <div>
                        <span className="text-xs text-muted block">Ex-Farmgate Price:</span>
                        <span className="text-[10px] font-mono text-muted">TS Biomass Benchmark</span>
                      </div>
                      <span className="text-2xl font-bold text-ink font-mono">
                        ₹{listing.pricePerTonExFarm}
                        <span className="text-xs font-normal text-muted">/ton</span>
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-borderline">
                    <button
                      onClick={() => handleInitiateRequest(listing)}
                      className="btn-editorial-primary w-full h-11 text-xs"
                    >
                      Send Purchase Request
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Tab 2: Buyer Requirements (RFQs) */}
      {activeTab === "buyer_rfqs" && (
        <>
          {filteredBuyers.length === 0 ? (
            <div className="card-editorial p-12 text-center space-y-4 bg-white border border-borderline">
              <div className="w-12 h-12 rounded-full bg-paper border border-borderline flex items-center justify-center mx-auto text-muted">
                <Building2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-semibold text-base text-ink">
                  {language === "te" ? "కొనుగోలు డిమాండ్లు ఏవీ అందుబాటులో లేవు" : "No buyer requirements found"}
                </h3>
                <p className="text-xs text-muted max-w-md mx-auto">
                  {language === "te"
                    ? "ఎంచుకున్న ప్రమాణాలకు సరిపోయే పరిశ్రమల డిమాండ్లు లేవు. అన్ని పంటలు లేదా అన్ని జిల్లాలను ఎంచుకుని ప్రయత్నించండి."
                    : "No industrial buyers are currently procuring for the selected filter. Try selecting 'All Crops' or 'All Districts' to view active regional off-takers."}
                </p>
              </div>
              <div className="pt-2">
                <button
                  onClick={() => { setSelectedCrop("all"); setSelectedDistrict("all"); }}
                  className="btn-editorial-secondary text-xs h-9 inline-flex items-center"
                >
                  <span>{language === "te" ? "ఫిల్టర్లు తొలగించండి" : "Reset Filters"}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredBuyers.map((buyer) => (
                <div
                  key={buyer.id}
                  className="card-editorial p-6 sm:p-7 space-y-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-ink" />
                        <h3 className="font-semibold text-base text-ink">
                          {buyer.companyName}
                        </h3>
                      </div>
                      <span className="text-xs text-muted block">
                        {buyer.industryLabel}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 bg-white border border-borderline text-ink">
                      Verified Buyer
                    </span>
                  </div>

                  <div className="bg-[#fcfcfb] border border-borderline p-4 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted">Facility Location:</span>
                      <span className="font-medium text-ink">{buyer.facilityLocation}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Accepted Feedstocks:</span>
                      <span className="font-semibold text-ink capitalize">
                        {buyer.acceptedCrops.join(", ")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Minimum Lot Size:</span>
                      <span className="font-mono text-ink">{buyer.minTons} Tons</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Collection Model:</span>
                      <span className="font-medium text-ink capitalize">
                        {buyer.deliveryPreference.replace("_", " ")}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 flex items-baseline justify-between">
                    <div>
                      <span className="text-xs text-muted block">Contract Rate:</span>
                      <span className="text-[10px] font-mono text-muted">{buyer.pricingBenchmarkSource || "TS State Off-take Benchmark"}</span>
                    </div>
                    <span className="text-2xl font-bold text-ink font-mono">
                      ₹{buyer.offeredPricePerTon}
                      <span className="text-xs font-normal text-muted">/ton ex-farm</span>
                    </span>
                  </div>

                  <Link
                    href={`/marketplace/orders?buyerId=${buyer.id}&price=${buyer.offeredPricePerTon}`}
                    className="btn-editorial-primary w-full h-11 text-xs inline-flex items-center justify-center gap-1.5"
                  >
                    <span>Initiate Supply Contract</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* New Listing Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="card-editorial p-6 sm:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-editorial space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-borderline">
              <h3 className="font-semibold text-base text-ink">
                Create Residue Sale Listing
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-muted hover:text-ink font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateListing} className="space-y-4 text-xs">
              <div>
                <label className="text-muted block mb-1 font-medium">Crop Type:</label>
                <select
                  value={newCrop}
                  onChange={(e) => setNewCrop(e.target.value)}
                  className="w-full p-2.5 border border-borderline bg-white text-ink font-medium focus:border-ink focus:outline-none"
                >
                  <option value="paddy">Paddy Straw (వరి)</option>
                  <option value="cotton">Cotton Stalks (పత్తి)</option>
                  <option value="maize">Maize Stover (మొక్కజొన్న)</option>
                  <option value="wheat">Wheat Straw (గోధుమ)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-muted block mb-1 font-medium">Quantity (Tons):</label>
                  <input
                    type="number"
                    step="0.5"
                    value={newTons}
                    onChange={(e) => setNewTons(e.target.value)}
                    className="w-full p-2.5 border border-borderline bg-white text-ink font-mono font-medium focus:border-ink focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="text-muted block mb-1 font-medium">Price (₹/ton ex-farm):</label>
                  <input
                    type="number"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full p-2.5 border border-borderline bg-white text-ink font-mono font-medium focus:border-ink focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-muted block mb-1 font-medium">Residue Physical Form:</label>
                <select
                  value={newForm}
                  onChange={(e) => setNewForm(e.target.value)}
                  className="w-full p-2.5 border border-borderline bg-white text-ink font-medium focus:border-ink focus:outline-none"
                >
                  <option value="baled_round">Round Bales (120-140 kg)</option>
                  <option value="baled_square">Square High Density Bales</option>
                  <option value="loose_chopped">Loose Chopped Biomass</option>
                </select>
              </div>

              <div>
                <label className="text-muted block mb-1 font-medium">District:</label>
                <select
                  value={newDistrict}
                  onChange={(e) => setNewDistrict(e.target.value)}
                  className="w-full p-2.5 border border-borderline bg-white text-ink font-medium focus:border-ink focus:outline-none"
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
                  className="btn-editorial-primary w-full h-11"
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
    <Suspense fallback={<div className="p-12 text-center text-muted font-mono text-xs">Loading Marketplace...</div>}>
      <MarketplaceContent />
    </Suspense>
  );
}
