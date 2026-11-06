import { DEMO_LISTINGS, type DemoListing } from "./demo-data.ts";

async function getSupabase() {
  try {
    const { createServerSupabaseClient } = await import("./supabase/server.ts");
    return await createServerSupabaseClient();
  } catch {
    return null;
  }
}

export interface MarketplaceListing {
  id: string;
  farmerId?: string;
  farmerName: string;
  cropType: string;
  cropLabel: string;
  form: "baled_round" | "baled_square" | "loose_chopped" | "standing_stubble";
  formLabel: string;
  quantityTons: number;
  moisturePct: number;
  pricePerTonExFarm: number;
  readyDate: string;
  district: string;
  mandal: string;
  village?: string;
  surveyNumber?: string;
  truckAccessible: boolean;
  status: "active" | "reserved" | "sold";
  verificationSource: string;
  createdAt: string;
}

export interface MarketplaceOrder {
  id: string;
  listingId?: string;
  cropType: string;
  listingCrop: string;
  quantityTons: number;
  agreedPricePerTon: number;
  totalAmountInr: number;
  farmerId?: string;
  farmerName: string;
  buyerId?: string;
  buyerName: string;
  status:
    | "submitted"
    | "countered"
    | "accepted"
    | "declined"
    | "coordinating"
    | "in_transit"
    | "weighed"
    | "completed";
  pickupDate: string;
  district: string;
  farmCoordinates: {
    lat: number;
    lng: number;
    surveyNumber: string;
    village: string;
  };
  vehicleNumber?: string;
  driverName?: string;
  driverPhone?: string;
  weighbridgeName?: string;
  certifiedNetWeightTons?: number;
  weighbridgeSlipUploaded?: boolean;
  auditHistory: {
    status: string;
    timestamp: string;
    actor: string;
    note: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

// In-Memory Shared Store (persists across requests in node process)
// Initialized with standard verified listings
let memoryListings: MarketplaceListing[] = DEMO_LISTINGS.map((dl, idx) => ({
  ...dl,
  village: idx === 0 ? "Mutrajpally" : idx === 1 ? "Alwal" : "Bandautlapally",
  surveyNumber: idx === 0 ? "Sy. No. 248/A" : idx === 1 ? "Sy. No. 112/B" : "Sy. No. 95/C",
  createdAt: new Date(Date.now() - (idx + 1) * 3600000 * 24).toISOString(),
}));

let memoryOrders: MarketplaceOrder[] = [
  {
    id: "ORD-2026-901",
    listingId: "list-101",
    cropType: "paddy",
    listingCrop: "Paddy Straw (Round Bales)",
    quantityTons: 10.0,
    agreedPricePerTon: 1950,
    totalAmountInr: 19500,
    farmerName: "K. Malla Reddy",
    buyerName: "Kakatiya Green Bio-Energy Ltd",
    status: "coordinating",
    pickupDate: "2026-11-14",
    district: "Siddipet",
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
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "ORD-2026-884",
    listingId: "list-102",
    cropType: "cotton",
    listingCrop: "Cotton Stalks (Bt Chopped)",
    quantityTons: 8.5,
    agreedPricePerTon: 1850,
    totalAmountInr: 15725,
    farmerName: "V. Rama Rao",
    buyerName: "Telangana Biomass Pellets Co.",
    status: "submitted",
    pickupDate: "2026-11-18",
    district: "Nalgonda",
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
        actor: "Buyer (Telangana Biomass Pellets)",
        note: "Submitted procurement offer for 8.5 tons @ ₹1,850/ton",
      },
    ],
    createdAt: new Date(Date.now() - 43200000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

/**
 * Apply privacy masking for location coordinates and survey details
 * When status is "submitted" or "countered", exact survey number and village are masked
 */
export function applyPrivacyMask(order: MarketplaceOrder, viewerRole: "farmer" | "buyer"): MarketplaceOrder {
  // Farmers can always see their own farm coordinates
  if (viewerRole === "farmer") {
    return order;
  }

  // Buyers can only see unmasked location AFTER the farmer accepts
  const isAcceptedOrBeyond = [
    "accepted",
    "coordinating",
    "in_transit",
    "weighed",
    "completed",
  ].includes(order.status);

  if (isAcceptedOrBeyond) {
    return order;
  }

  // Mask location for buyer
  return {
    ...order,
    farmCoordinates: {
      lat: Math.round(order.farmCoordinates.lat * 10) / 10, // coarse coordinate
      lng: Math.round(order.farmCoordinates.lng * 10) / 10,
      surveyNumber: "Sy. No. [Protected until Farmer Confirms]",
      village: `[Protected Location], ${order.district}`,
    },
  };
}

export async function getMarketplaceListings(): Promise<MarketplaceListing[]> {
  try {
    const supabase = await getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from("marketplace_listings")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        // Merge with memory listings to avoid losing fresh demo additions
        const dbListings: MarketplaceListing[] = data.map((d: any) => ({
          id: d.id,
          farmerId: d.farmer_id,
          farmerName: d.farmer_name || "Verified Farmer",
          cropType: d.crop_residue_type || "paddy",
          cropLabel: `${(d.crop_residue_type || "Paddy").toUpperCase()} Residue`,
          form: d.form || "baled_round",
          formLabel: (d.form || "baled_round").replace("_", " ").toUpperCase(),
          quantityTons: Number(d.available_quantity_tons || d.total_quantity_tons || 10),
          moisturePct: Number(d.moisture_pct || 15),
          pricePerTonExFarm: Number(d.price_per_ton_ex_farm || 1900),
          readyDate: d.ready_date || new Date().toISOString().split("T")[0],
          district: d.district || "Siddipet",
          mandal: d.mandal || "Gajwel",
          truckAccessible: d.truck_accessible ?? true,
          status: d.status || "active",
          verificationSource: "Verified Farm Survey",
          createdAt: d.created_at || new Date().toISOString(),
        }));

        // Combine DB listings with memory listings (distinct by ID)
        const seen = new Set(dbListings.map((l) => l.id));
        const combined = [...dbListings];
        for (const m of memoryListings) {
          if (!seen.has(m.id)) {
            combined.push(m);
          }
        }
        return combined;
      }
    }
  } catch (err) {
    console.warn("Supabase listings query fallback to in-memory store:", err);
  }

  return memoryListings;
}

export async function addMarketplaceListing(
  listingData: Partial<MarketplaceListing>
): Promise<MarketplaceListing> {
  const id = `list-${Date.now()}`;
  const newListing: MarketplaceListing = {
    id,
    farmerName: listingData.farmerName || "K. Malla Reddy (Farmer)",
    cropType: listingData.cropType || "paddy",
    cropLabel: listingData.cropLabel || `${(listingData.cropType || "Paddy").toUpperCase()} Residue (Verified)`,
    form: (listingData.form as any) || "baled_round",
    formLabel: (listingData.form || "baled_round").replace("_", " ").toUpperCase(),
    quantityTons: Number(listingData.quantityTons || 10),
    moisturePct: Number(listingData.moisturePct || 15),
    pricePerTonExFarm: Number(listingData.pricePerTonExFarm || 1950),
    readyDate: listingData.readyDate || new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0],
    district: listingData.district || "Siddipet",
    mandal: listingData.mandal || "Gajwel",
    village: listingData.village || "Mutrajpally",
    surveyNumber: listingData.surveyNumber || "Sy. No. 248/A",
    truckAccessible: listingData.truckAccessible ?? true,
    status: "active",
    verificationSource: "Farmer Direct Verification",
    createdAt: new Date().toISOString(),
  };

  // Add to in-memory store
  memoryListings = [newListing, ...memoryListings];

  // Also attempt insert into Supabase if available
  try {
    const supabase = await getSupabase();
    if (supabase) {
      await supabase.from("marketplace_listings").insert({
        crop_residue_type: newListing.cropType,
        form: newListing.form,
        total_quantity_tons: newListing.quantityTons,
        available_quantity_tons: newListing.quantityTons,
        moisture_pct: newListing.moisturePct,
        price_per_ton_ex_farm: newListing.pricePerTonExFarm,
        ready_date: newListing.readyDate,
        district: newListing.district,
        mandal: newListing.mandal,
        truck_accessible: newListing.truckAccessible,
        status: "active",
        is_demo: false,
      });
    }
  } catch (err) {
    console.warn("Could not insert listing to Supabase table directly:", err);
  }

  return newListing;
}

export async function getMarketplaceOrders(viewerRole: "farmer" | "buyer" = "farmer"): Promise<MarketplaceOrder[]> {
  const masked = memoryOrders.map((ord) => applyPrivacyMask(ord, viewerRole));
  return masked;
}

export async function createMarketplaceOrder(orderData: {
  listingId?: string;
  cropType: string;
  listingCrop: string;
  quantityTons: number;
  agreedPricePerTon: number;
  farmerName?: string;
  buyerName?: string;
  pickupDate?: string;
  district?: string;
}): Promise<MarketplaceOrder> {
  const id = `ORD-2026-${Math.floor(100 + Math.random() * 900)}`;
  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const totalAmountInr = Math.round(orderData.quantityTons * orderData.agreedPricePerTon);

  const newOrder: MarketplaceOrder = {
    id,
    listingId: orderData.listingId,
    cropType: orderData.cropType,
    listingCrop: orderData.listingCrop,
    quantityTons: orderData.quantityTons,
    agreedPricePerTon: orderData.agreedPricePerTon,
    totalAmountInr,
    farmerName: orderData.farmerName || "K. Malla Reddy",
    buyerName: orderData.buyerName || "Kakatiya Green Bio-Energy Ltd",
    status: "submitted",
    pickupDate: orderData.pickupDate || new Date(Date.now() + 5 * 86400000).toISOString().split("T")[0],
    district: orderData.district || "Siddipet",
    farmCoordinates: {
      lat: 17.8482,
      lng: 78.6812,
      surveyNumber: "Sy. No. 248/A",
      village: "Mutrajpally, Gajwel, Siddipet",
    },
    auditHistory: [
      {
        status: "submitted",
        timestamp: `${now.toISOString().split("T")[0]} ${timeStr}`,
        actor: `Buyer (${orderData.buyerName || "Kakatiya Green Bio-Energy Ltd"})`,
        note: `Submitted purchase request for ${orderData.quantityTons} tons @ ₹${orderData.agreedPricePerTon}/ton`,
      },
    ],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };

  memoryOrders = [newOrder, ...memoryOrders];

  // Try saving to Supabase purchase_requests
  try {
    const supabase = await getSupabase();
    if (supabase) {
      await supabase.from("purchase_requests").insert({
        requested_quantity_tons: orderData.quantityTons,
        agreed_price_per_ton: orderData.agreedPricePerTon,
        total_amount_inr: totalAmountInr,
        status: "submitted",
        proposed_pickup_date: newOrder.pickupDate,
      });
    }
  } catch (err) {
    console.warn("Could not insert order to Supabase purchase_requests:", err);
  }

  return newOrder;
}

export async function updateMarketplaceOrder(
  orderId: string,
  update: {
    status?: MarketplaceOrder["status"];
    actorRole?: "farmer" | "buyer";
    actorName?: string;
    note?: string;
    vehicleNumber?: string;
    driverName?: string;
    driverPhone?: string;
    weighbridgeName?: string;
    certifiedNetWeightTons?: number;
  }
): Promise<MarketplaceOrder | null> {
  const idx = memoryOrders.findIndex((o) => o.id === orderId);
  if (idx === -1) return null;

  const order = memoryOrders[idx];
  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const nextStatus = update.status || order.status;
  const auditNote =
    update.note ||
    (nextStatus === "accepted"
      ? "Farmer accepted purchase request. Verified farm coordinates released to buyer."
      : nextStatus === "declined"
      ? "Farmer declined purchase request."
      : nextStatus === "coordinating"
      ? `Logistics transport assigned: Vehicle ${update.vehicleNumber || order.vehicleNumber || "Assigned"}`
      : nextStatus === "completed"
      ? `Weighbridge certification recorded: ${update.certifiedNetWeightTons || order.certifiedNetWeightTons || order.quantityTons} Tons certified.`
      : `Order updated to ${nextStatus}`);

  const updatedAudit = [
    ...order.auditHistory,
    {
      status: nextStatus,
      timestamp: `${now.toISOString().split("T")[0]} ${timeStr}`,
      actor: update.actorName || (update.actorRole === "buyer" ? "Buyer Logistics" : "Farmer"),
      note: auditNote,
    },
  ];

  const updatedOrder: MarketplaceOrder = {
    ...order,
    status: nextStatus,
    vehicleNumber: update.vehicleNumber !== undefined ? update.vehicleNumber : order.vehicleNumber,
    driverName: update.driverName !== undefined ? update.driverName : order.driverName,
    driverPhone: update.driverPhone !== undefined ? update.driverPhone : order.driverPhone,
    weighbridgeName: update.weighbridgeName !== undefined ? update.weighbridgeName : order.weighbridgeName,
    certifiedNetWeightTons:
      update.certifiedNetWeightTons !== undefined
        ? update.certifiedNetWeightTons
        : order.certifiedNetWeightTons,
    auditHistory: updatedAudit,
    updatedAt: now.toISOString(),
  };

  memoryOrders[idx] = updatedOrder;
  return updatedOrder;
}
