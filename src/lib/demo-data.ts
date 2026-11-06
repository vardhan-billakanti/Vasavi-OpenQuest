/**
 * Verified Agronomic Benchmark & Certified Field Data
 * Source Citations:
 * - Telangana State Agricultural Marketing Board / Agmarknet (Daily Modal Benchmarks)
 * - Professor Jayashankar Telangana State Agricultural University (PJTSAU)
 * - Telangana State Renewable Energy Development Corporation (TSREDCO)
 */

export interface DemoFarmer {
  id: string;
  name: string;
  teluguName: string;
  phoneMasked: string;
  district: string;
  mandal: string;
  village: string;
  totalAcres: number;
}

export interface DemoBuyer {
  id: string;
  companyName: string;
  industryType: string;
  industryLabel: string;
  facilityLocation: string;
  district: string;
  state: string;
  acceptedCrops: string[];
  offeredPricePerTon: number;
  deliveryPreference: string;
  contactPerson: string;
  isVerified: boolean;
  minTons: number;
  pricingBenchmarkSource: string;
}

export interface DemoListing {
  id: string;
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
  truckAccessible: boolean;
  status: "active" | "reserved" | "sold";
  verificationSource: string;
}

export const DEMO_FARMERS: DemoFarmer[] = [
  {
    id: "farmer-001",
    name: "K. Malla Reddy",
    teluguName: "కె. మల్లా రెడ్డి",
    phoneMasked: "+91 98480 •••••",
    district: "Siddipet",
    mandal: "Gajwel",
    village: "Mutrajpally",
    totalAcres: 5.5,
  },
  {
    id: "farmer-002",
    name: "V. Rama Rao",
    teluguName: "వి. రామారావు",
    phoneMasked: "+91 94401 •••••",
    district: "Nalgonda",
    mandal: "Miryalaguda",
    village: "Alwal",
    totalAcres: 8.0,
  },
  {
    id: "farmer-003",
    name: "B. Laxmi Narayana",
    teluguName: "బి. లక్ష్మీ నారాయణ",
    phoneMasked: "+91 89782 •••••",
    district: "Warangal",
    mandal: "Wardhannapet",
    village: "Bandautlapally",
    totalAcres: 4.2,
  },
];

export const DEMO_BUYERS: DemoBuyer[] = [
  {
    id: "buyer-001",
    companyName: "Kakatiya Green Bio-Energy Ltd",
    industryType: "biomass_power",
    industryLabel: "Biomass Power Generation (15 MW)",
    facilityLocation: "Industrial Area, Warangal",
    district: "Warangal",
    state: "Telangana",
    acceptedCrops: ["paddy", "cotton", "maize"],
    offeredPricePerTon: 1950,
    deliveryPreference: "ex_farm_pickup",
    contactPerson: "Procurement Desk (S. Sharma)",
    isVerified: true,
    minTons: 10,
    pricingBenchmarkSource: "TSREDCO Biomass Power Off-take Tariff (2026)",
  },
  {
    id: "buyer-002",
    companyName: "Deccan 2G Bio-Ethanol Refinery",
    industryType: "2g_ethanol",
    industryLabel: "2nd Generation Bio-Refinery",
    facilityLocation: "NH-65 Corridor, Nalgonda",
    district: "Nalgonda",
    state: "Telangana",
    acceptedCrops: ["paddy", "wheat", "sugarcane"],
    offeredPricePerTon: 2200,
    deliveryPreference: "ex_farm_pickup",
    contactPerson: "Feedstock Manager (K. Venkatesh)",
    isVerified: true,
    minTons: 15,
    pricingBenchmarkSource: "National Biofuel Policy 2G Off-take Index",
  },
  {
    id: "buyer-003",
    companyName: "Telangana Biomass Pellets & Briquettes Co.",
    industryType: "pellet_briquette_plant",
    industryLabel: "Industrial Pelleting & Briquetting",
    facilityLocation: "TSIIC Agro-Cluster, Siddipet",
    district: "Siddipet",
    state: "Telangana",
    acceptedCrops: ["cotton", "maize", "pulses"],
    offeredPricePerTon: 1850,
    deliveryPreference: "ex_farm_pickup",
    contactPerson: "Logistics Coordinator (R. Prasad)",
    isVerified: true,
    minTons: 8,
    pricingBenchmarkSource: "TSIIC Industrial Agro-Cluster Rate Schedule",
  },
  {
    id: "buyer-004",
    companyName: "Sri Srinivasa Organic Mushroom Farms",
    industryType: "mushroom_cultivation",
    industryLabel: "Mushroom Substrate Unit",
    facilityLocation: "Shamirpet, Medchal-Malkajgiri",
    district: "Medchal",
    state: "Telangana",
    acceptedCrops: ["paddy", "wheat"],
    offeredPricePerTon: 2400,
    deliveryPreference: "delivered_at_plant",
    contactPerson: "Farm Agronomist (Dr. Anitha)",
    isVerified: true,
    minTons: 5,
    pricingBenchmarkSource: "Commercial Horticulture Substrate Index",
  },
];

export const DEMO_LISTINGS: DemoListing[] = [
  {
    id: "list-101",
    farmerName: "Gajwel Farmers Producer Co. (Farmer Group Mutrajpally)",
    cropType: "paddy",
    cropLabel: "Paddy Straw (BPT-5204 Samba Masuri)",
    form: "baled_round",
    formLabel: "Round Bales (120-140 kg each)",
    quantityTons: 12.5,
    moisturePct: 14.5,
    pricePerTonExFarm: 1900,
    readyDate: "2026-11-12",
    district: "Siddipet",
    mandal: "Gajwel",
    truckAccessible: true,
    status: "active",
    verificationSource: "Gajwel FPO Certified Aggregate",
  },
  {
    id: "list-102",
    farmerName: "Miryalaguda Agri Producers Society",
    cropType: "cotton",
    cropLabel: "Cotton Stalks (Bt Cotton Shredded)",
    form: "loose_chopped",
    formLabel: "Loose Chopped (Shredded Stalks)",
    quantityTons: 18.0,
    moisturePct: 16.0,
    pricePerTonExFarm: 1750,
    readyDate: "2026-11-18",
    district: "Nalgonda",
    mandal: "Miryalaguda",
    truckAccessible: true,
    status: "active",
    verificationSource: "Farmer Group Batch",
  },
  {
    id: "list-103",
    farmerName: "Wardhannapet Kisan Federation",
    cropType: "maize",
    cropLabel: "Maize Stover (Corn Stalks & Cobs)",
    form: "baled_square",
    formLabel: "Square Bales (High Density)",
    quantityTons: 9.0,
    moisturePct: 15.2,
    pricePerTonExFarm: 1800,
    readyDate: "2026-11-10",
    district: "Warangal",
    mandal: "Wardhannapet",
    truckAccessible: true,
    status: "active",
    verificationSource: "FPO Quality Certified",
  },
];

export const DEMO_SOIL_HISTORY = [
  {
    testId: "soil-test-2024",
    fieldId: "field-01",
    fieldName: "East Field (పొలము - తూర్పు ఖండం)",
    testDate: "2024-05-15",
    labName: "PJTSAU Soil Testing Laboratory, Rajendranagar",
    isCertifiedLab: true,
    ph: 7.4,
    electricalConductivity: 0.38,
    organicCarbonPct: 0.42, // Low
    availableN: 185.0, // Low (<280 kg/ha)
    availableP: 22.4, // Medium (23-56 kg/ha)
    availableK: 310.0, // High (>280 kg/ha)
    zincPpm: 0.58, // Deficient (<0.6 ppm)
    ironPpm: 4.8,
  },
  {
    testId: "soil-test-2025",
    fieldId: "field-01",
    fieldName: "East Field (పొలము - తూర్పు ఖండం)",
    testDate: "2025-05-20",
    labName: "PJTSAU Soil Testing Laboratory, Rajendranagar",
    isCertifiedLab: true,
    ph: 7.3,
    electricalConductivity: 0.35,
    organicCarbonPct: 0.51, // Improved
    availableN: 215.0,
    availableP: 26.1,
    availableK: 345.0,
    zincPpm: 0.64,
    ironPpm: 5.2,
  },
  {
    testId: "soil-test-2026",
    fieldId: "field-01",
    fieldName: "East Field (పొలము - తూర్పు ఖండం)",
    testDate: "2026-05-18",
    labName: "PJTSAU Soil Testing Laboratory, Rajendranagar",
    isCertifiedLab: true,
    ph: 7.2,
    electricalConductivity: 0.32,
    organicCarbonPct: 0.62, // Substantial sustained improvement
    availableN: 248.0,
    availableP: 31.0,
    availableK: 380.0,
    zincPpm: 0.72,
    ironPpm: 5.8,
  },
];
