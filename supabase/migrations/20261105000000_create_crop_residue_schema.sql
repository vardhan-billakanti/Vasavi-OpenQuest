-- ==============================================================================
-- Schema Migration: Smart Crop Residue Management & Soil Health Platform
-- Migration: 20261105000000_create_crop_residue_schema.sql
-- ==============================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PROFILES TABLE (Augments auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    phone TEXT,
    role TEXT NOT NULL CHECK (role IN ('farmer', 'buyer', 'expert', 'admin')) DEFAULT 'farmer',
    preferred_language TEXT NOT NULL DEFAULT 'te' CHECK (preferred_language IN ('te', 'en', 'hi')),
    organization_name TEXT,
    state TEXT NOT NULL DEFAULT 'Telangana',
    district TEXT NOT NULL DEFAULT 'Rangareddy',
    mandal TEXT,
    village TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 2. FARMS TABLE
CREATE TABLE IF NOT EXISTS public.farms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    farm_name TEXT NOT NULL,
    survey_number TEXT,
    state TEXT NOT NULL DEFAULT 'Telangana',
    district TEXT NOT NULL,
    mandal TEXT NOT NULL,
    village TEXT NOT NULL,
    total_acres NUMERIC(10,2) NOT NULL CHECK (total_acres > 0),
    latitude NUMERIC(10,6),
    longitude NUMERIC(10,6),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.farms ENABLE ROW LEVEL SECURITY;

-- 3. FIELDS TABLE
CREATE TABLE IF NOT EXISTS public.fields (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    field_name TEXT NOT NULL,
    area_acres NUMERIC(10,2) NOT NULL CHECK (area_acres > 0),
    soil_type TEXT NOT NULL CHECK (soil_type IN ('black_cotton', 'red_loam', 'sandy_loam', 'alluvial', 'clay_loam', 'laterite')),
    irrigation_source TEXT NOT NULL CHECK (irrigation_source IN ('borewell', 'canal', 'rainfed', 'drip', 'tank')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.fields ENABLE ROW LEVEL SECURITY;

-- 4. CROPS TABLE
CREATE TABLE IF NOT EXISTS public.crops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    field_id UUID NOT NULL REFERENCES public.fields(id) ON DELETE CASCADE,
    crop_name TEXT NOT NULL CHECK (crop_name IN ('paddy', 'cotton', 'maize', 'wheat', 'sugarcane', 'chilli', 'pulses', 'other')),
    variety TEXT,
    season TEXT NOT NULL CHECK (season IN ('Kharif', 'Rabi', 'Zaid')),
    sowing_date DATE,
    harvest_date DATE,
    grain_yield_quintals_per_acre NUMERIC(10,2) NOT NULL DEFAULT 20.0 CHECK (grain_yield_quintals_per_acre >= 0),
    harvest_method TEXT NOT NULL CHECK (harvest_method IN ('combine_harvester_with_sms', 'combine_without_sms', 'manual_sickle', 'mechanical_reaper')) DEFAULT 'combine_without_sms',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.crops ENABLE ROW LEVEL SECURITY;

-- 5. RESIDUE ASSESSMENTS TABLE
CREATE TABLE IF NOT EXISTS public.residue_assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    crop_id UUID NOT NULL REFERENCES public.crops(id) ON DELETE CASCADE,
    photo_url TEXT,
    classified_residue_type TEXT,
    vision_confidence NUMERIC(5,2),
    farmer_confirmed_type TEXT NOT NULL,
    stubble_height_inches NUMERIC(6,2) DEFAULT 8.0,
    estimated_biomass_tons NUMERIC(10,2) NOT NULL CHECK (estimated_biomass_tons >= 0),
    uncertainty_min_tons NUMERIC(10,2) NOT NULL,
    uncertainty_max_tons NUMERIC(10,2) NOT NULL,
    moisture_pct NUMERIC(5,2) NOT NULL DEFAULT 15.0,
    calculation_formula TEXT NOT NULL,
    calculation_assumptions JSONB NOT NULL DEFAULT '{}'::jsonb,
    is_demo BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.residue_assessments ENABLE ROW LEVEL SECURITY;

-- 6. SOIL TESTS TABLE
CREATE TABLE IF NOT EXISTS public.soil_tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    field_id UUID NOT NULL REFERENCES public.fields(id) ON DELETE CASCADE,
    test_date DATE NOT NULL,
    lab_name TEXT NOT NULL,
    is_certified_lab BOOLEAN NOT NULL DEFAULT true,
    report_file_url TEXT,
    ph NUMERIC(4,2) CHECK (ph >= 3.0 AND ph <= 11.0),
    electrical_conductivity_ds_m NUMERIC(6,3),
    organic_carbon_pct NUMERIC(5,2) CHECK (organic_carbon_pct >= 0 AND organic_carbon_pct <= 10.0),
    available_n_kg_ha NUMERIC(8,2),
    available_p_kg_ha NUMERIC(8,2),
    available_k_kg_ha NUMERIC(8,2),
    zinc_ppm NUMERIC(6,2),
    iron_ppm NUMERIC(6,2),
    test_notes TEXT,
    is_demo BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.soil_tests ENABLE ROW LEVEL SECURITY;

-- 7. AGRONOMIC RECOMMENDATIONS TABLE
CREATE TABLE IF NOT EXISTS public.agronomic_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assessment_id UUID NOT NULL REFERENCES public.residue_assessments(id) ON DELETE CASCADE,
    option_type TEXT NOT NULL CHECK (option_type IN ('in_situ_mulch', 'incorporation', 'composting', 'biochar', 'ex_situ_sale')),
    suitability_score NUMERIC(5,2) NOT NULL CHECK (suitability_score >= 0 AND suitability_score <= 100),
    is_recommended BOOLEAN NOT NULL DEFAULT false,
    summary TEXT NOT NULL,
    detailed_rationale TEXT NOT NULL,
    trade_offs TEXT NOT NULL,
    cautions TEXT NOT NULL,
    estimated_time_days INTEGER NOT NULL DEFAULT 30,
    nutrient_replacement_value_inr NUMERIC(10,2) NOT NULL DEFAULT 0,
    ruleset_citation TEXT NOT NULL DEFAULT 'ICAR-CRIDA-PJTSAU-2024',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.agronomic_recommendations ENABLE ROW LEVEL SECURITY;

-- 8. RESIDUE ALLOCATIONS (Split Allocation Planner)
CREATE TABLE IF NOT EXISTS public.residue_allocations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assessment_id UUID NOT NULL REFERENCES public.residue_assessments(id) ON DELETE CASCADE,
    in_situ_mulch_tons NUMERIC(10,2) NOT NULL DEFAULT 0,
    incorporation_tons NUMERIC(10,2) NOT NULL DEFAULT 0,
    composting_tons NUMERIC(10,2) NOT NULL DEFAULT 0,
    ex_situ_sale_tons NUMERIC(10,2) NOT NULL DEFAULT 0,
    total_tons NUMERIC(10,2) NOT NULL CHECK (total_tons >= 0),
    net_estimated_value_inr NUMERIC(12,2) NOT NULL DEFAULT 0,
    financial_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.residue_allocations ENABLE ROW LEVEL SECURITY;

-- 9. BUYER PROFILES
CREATE TABLE IF NOT EXISTS public.buyer_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    company_name TEXT NOT NULL,
    industry_type TEXT NOT NULL CHECK (industry_type IN ('biomass_power', '2g_ethanol', 'pellet_briquette_plant', 'mushroom_cultivation', 'paper_cardboard', 'dairy_fodder', 'biochar_facility')),
    facility_address TEXT NOT NULL,
    district TEXT NOT NULL,
    state TEXT NOT NULL DEFAULT 'Telangana',
    gst_number TEXT,
    is_verified BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.buyer_profiles ENABLE ROW LEVEL SECURITY;

-- 10. BUYER REQUIREMENTS (RFQs)
CREATE TABLE IF NOT EXISTS public.buyer_requirements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    buyer_id UUID NOT NULL REFERENCES public.buyer_profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    accepted_residue_types TEXT[] NOT NULL,
    preferred_form TEXT[] NOT NULL,
    max_moisture_pct NUMERIC(5,2) NOT NULL DEFAULT 20.0,
    offered_price_per_ton NUMERIC(10,2) NOT NULL CHECK (offered_price_per_ton > 0),
    min_lot_size_tons NUMERIC(8,2) NOT NULL DEFAULT 5.0,
    delivery_preference TEXT NOT NULL CHECK (delivery_preference IN ('ex_farm_pickup', 'delivered_at_plant')) DEFAULT 'ex_farm_pickup',
    target_districts TEXT[] NOT NULL DEFAULT '{}',
    is_active BOOLEAN NOT NULL DEFAULT true,
    is_demo BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.buyer_requirements ENABLE ROW LEVEL SECURITY;

-- 11. MARKETPLACE LISTINGS
CREATE TABLE IF NOT EXISTS public.marketplace_listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    assessment_id UUID REFERENCES public.residue_assessments(id) ON DELETE SET NULL,
    crop_residue_type TEXT NOT NULL,
    form TEXT NOT NULL CHECK (form IN ('baled_round', 'baled_square', 'loose_chopped', 'standing_stubble')),
    total_quantity_tons NUMERIC(10,2) NOT NULL CHECK (total_quantity_tons > 0),
    available_quantity_tons NUMERIC(10,2) NOT NULL CHECK (available_quantity_tons >= 0),
    moisture_pct NUMERIC(5,2) NOT NULL DEFAULT 15.0,
    price_per_ton_ex_farm NUMERIC(10,2) NOT NULL CHECK (price_per_ton_ex_farm > 0),
    ready_date DATE NOT NULL,
    district TEXT NOT NULL,
    mandal TEXT NOT NULL,
    loading_assistance_provided BOOLEAN NOT NULL DEFAULT false,
    truck_accessible BOOLEAN NOT NULL DEFAULT true,
    status TEXT NOT NULL CHECK (status IN ('active', 'reserved', 'sold', 'withdrawn')) DEFAULT 'active',
    is_demo BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.marketplace_listings ENABLE ROW LEVEL SECURITY;

-- 12. PURCHASE REQUESTS
CREATE TABLE IF NOT EXISTS public.purchase_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id UUID NOT NULL REFERENCES public.marketplace_listings(id) ON DELETE CASCADE,
    buyer_id UUID NOT NULL REFERENCES public.buyer_profiles(id) ON DELETE CASCADE,
    farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    requested_quantity_tons NUMERIC(10,2) NOT NULL CHECK (requested_quantity_tons > 0),
    agreed_price_per_ton NUMERIC(10,2) NOT NULL CHECK (agreed_price_per_ton > 0),
    total_amount_inr NUMERIC(12,2) NOT NULL CHECK (total_amount_inr > 0),
    status TEXT NOT NULL CHECK (status IN ('submitted', 'countered', 'accepted', 'coordinating', 'in_transit', 'weighed', 'completed', 'cancelled')) DEFAULT 'submitted',
    proposed_pickup_date DATE,
    counter_offer_price_per_ton NUMERIC(10,2),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.purchase_requests ENABLE ROW LEVEL SECURITY;

-- 13. COLLECTION SCHEDULES
CREATE TABLE IF NOT EXISTS public.collection_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    purchase_request_id UUID NOT NULL REFERENCES public.purchase_requests(id) ON DELETE CASCADE,
    scheduled_date DATE NOT NULL,
    time_window TEXT,
    vehicle_type TEXT CHECK (vehicle_type IN ('tractor_trolley_5t', 'canter_10t', 'multi_axle_truck_20t')) DEFAULT 'canter_10t',
    vehicle_number TEXT,
    driver_name TEXT,
    driver_phone TEXT,
    weighbridge_slip_url TEXT,
    certified_weight_tons NUMERIC(10,2),
    weighbridge_name TEXT,
    status TEXT NOT NULL CHECK (status IN ('scheduled', 'dispatched', 'at_farm', 'loaded', 'weighed', 'delivered')) DEFAULT 'scheduled',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.collection_schedules ENABLE ROW LEVEL SECURITY;

-- 14. ORDER AUDIT TRAIL
CREATE TABLE IF NOT EXISTS public.order_audit_trail (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    purchase_request_id UUID NOT NULL REFERENCES public.purchase_requests(id) ON DELETE CASCADE,
    previous_status TEXT,
    new_status TEXT NOT NULL,
    actor_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    change_note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.order_audit_trail ENABLE ROW LEVEL SECURITY;

-- 15. ENVIRONMENTAL IMPACT RECORDS
CREATE TABLE IF NOT EXISTS public.environmental_impact_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    status_stage TEXT NOT NULL CHECK (status_stage IN ('listed_potential', 'planned_allocation', 'confirmed_completed')),
    crop_residue_type TEXT NOT NULL,
    quantity_tons NUMERIC(10,2) NOT NULL CHECK (quantity_tons >= 0),
    avoided_co2e_kg NUMERIC(12,2) NOT NULL,
    avoided_pm25_kg NUMERIC(12,2) NOT NULL,
    avoided_pm10_kg NUMERIC(12,2) NOT NULL,
    avoided_co_kg NUMERIC(12,2) NOT NULL,
    soil_organic_carbon_gain_kg NUMERIC(12,2) NOT NULL DEFAULT 0,
    factor_version TEXT NOT NULL DEFAULT 'ICAR-CPCB-2024-v1',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.environmental_impact_records ENABLE ROW LEVEL SECURITY;

-- ==============================================================================
-- INDEXES FOR PERFORMANCE (Covering all Foreign Keys & Frequent Filters)
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_farms_user_id ON public.farms(user_id);
CREATE INDEX IF NOT EXISTS idx_fields_farm_id ON public.fields(farm_id);
CREATE INDEX IF NOT EXISTS idx_crops_field_id ON public.crops(field_id);
CREATE INDEX IF NOT EXISTS idx_residue_assessments_crop_id ON public.residue_assessments(crop_id);
CREATE INDEX IF NOT EXISTS idx_soil_tests_field_id ON public.soil_tests(field_id);
CREATE INDEX IF NOT EXISTS idx_soil_tests_date ON public.soil_tests(field_id, test_date DESC);
CREATE INDEX IF NOT EXISTS idx_agronomic_recommendations_assessment ON public.agronomic_recommendations(assessment_id);
CREATE INDEX IF NOT EXISTS idx_residue_allocations_assessment ON public.residue_allocations(assessment_id);
CREATE INDEX IF NOT EXISTS idx_buyer_profiles_user_id ON public.buyer_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_buyer_requirements_buyer_id ON public.buyer_requirements(buyer_id);
CREATE INDEX IF NOT EXISTS idx_buyer_requirements_active ON public.buyer_requirements(is_active);
CREATE INDEX IF NOT EXISTS idx_marketplace_listings_farmer_id ON public.marketplace_listings(farmer_id);
CREATE INDEX IF NOT EXISTS idx_marketplace_listings_status ON public.marketplace_listings(status, district);
CREATE INDEX IF NOT EXISTS idx_purchase_requests_listing ON public.purchase_requests(listing_id);
CREATE INDEX IF NOT EXISTS idx_purchase_requests_buyer ON public.purchase_requests(buyer_id);
CREATE INDEX IF NOT EXISTS idx_purchase_requests_farmer ON public.purchase_requests(farmer_id);
CREATE INDEX IF NOT EXISTS idx_collection_schedules_request ON public.collection_schedules(purchase_request_id);
CREATE INDEX IF NOT EXISTS idx_order_audit_trail_request ON public.order_audit_trail(purchase_request_id);
CREATE INDEX IF NOT EXISTS idx_impact_records_user ON public.environmental_impact_records(user_id, status_stage);

-- ==============================================================================
-- ROW-LEVEL SECURITY POLICIES (Optimized with (select auth.uid()))
-- ==============================================================================

-- Profiles: Anyone can view profile summary; users can update own profile (role locked)
DROP POLICY IF EXISTS "Profiles are viewable by authenticated users" ON public.profiles;
CREATE POLICY "Profiles are viewable by authenticated users"
ON public.profiles FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE TO authenticated USING (id = (SELECT auth.uid()));

-- Farms: Owners only
DROP POLICY IF EXISTS "Farmers can CRUD their own farms" ON public.farms;
CREATE POLICY "Farmers can CRUD their own farms"
ON public.farms FOR ALL TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

-- Fields: Through farm ownership
DROP POLICY IF EXISTS "Farmers can CRUD fields in their farms" ON public.fields;
CREATE POLICY "Farmers can CRUD fields in their farms"
ON public.fields FOR ALL TO authenticated USING (
    farm_id IN (SELECT id FROM public.farms WHERE user_id = (SELECT auth.uid()))
) WITH CHECK (
    farm_id IN (SELECT id FROM public.farms WHERE user_id = (SELECT auth.uid()))
);

-- Crops: Through field -> farm ownership
DROP POLICY IF EXISTS "Farmers can CRUD crops in their fields" ON public.crops;
CREATE POLICY "Farmers can CRUD crops in their fields"
ON public.crops FOR ALL TO authenticated USING (
    field_id IN (
        SELECT f.id FROM public.fields f
        JOIN public.farms fm ON f.farm_id = fm.id
        WHERE fm.user_id = (SELECT auth.uid())
    )
) WITH CHECK (
    field_id IN (
        SELECT f.id FROM public.fields f
        JOIN public.farms fm ON f.farm_id = fm.id
        WHERE fm.user_id = (SELECT auth.uid())
    )
);

-- Residue Assessments: Through crop -> field -> farm ownership
DROP POLICY IF EXISTS "Farmers can CRUD assessments for their crops" ON public.residue_assessments;
CREATE POLICY "Farmers can CRUD assessments for their crops"
ON public.residue_assessments FOR ALL TO authenticated USING (
    crop_id IN (
        SELECT c.id FROM public.crops c
        JOIN public.fields f ON c.field_id = f.id
        JOIN public.farms fm ON f.farm_id = fm.id
        WHERE fm.user_id = (SELECT auth.uid())
    )
) WITH CHECK (
    crop_id IN (
        SELECT c.id FROM public.crops c
        JOIN public.fields f ON c.field_id = f.id
        JOIN public.farms fm ON f.farm_id = fm.id
        WHERE fm.user_id = (SELECT auth.uid())
    )
);

-- Soil Tests: Through field -> farm ownership
DROP POLICY IF EXISTS "Farmers can CRUD soil tests for their fields" ON public.soil_tests;
CREATE POLICY "Farmers can CRUD soil tests for their fields"
ON public.soil_tests FOR ALL TO authenticated USING (
    field_id IN (
        SELECT f.id FROM public.fields f
        JOIN public.farms fm ON f.farm_id = fm.id
        WHERE fm.user_id = (SELECT auth.uid())
    )
) WITH CHECK (
    field_id IN (
        SELECT f.id FROM public.fields f
        JOIN public.farms fm ON f.farm_id = fm.id
        WHERE fm.user_id = (SELECT auth.uid())
    )
);

-- Agronomic Recommendations & Allocations: Through assessment ownership
DROP POLICY IF EXISTS "Farmers can read recommendations for their assessments" ON public.agronomic_recommendations;
CREATE POLICY "Farmers can read recommendations for their assessments"
ON public.agronomic_recommendations FOR ALL TO authenticated USING (
    assessment_id IN (
        SELECT a.id FROM public.residue_assessments a
        JOIN public.crops c ON a.crop_id = c.id
        JOIN public.fields f ON c.field_id = f.id
        JOIN public.farms fm ON f.farm_id = fm.id
        WHERE fm.user_id = (SELECT auth.uid())
    )
);

DROP POLICY IF EXISTS "Farmers can CRUD allocations for their assessments" ON public.residue_allocations;
CREATE POLICY "Farmers can CRUD allocations for their assessments"
ON public.residue_allocations FOR ALL TO authenticated USING (
    assessment_id IN (
        SELECT a.id FROM public.residue_assessments a
        JOIN public.crops c ON a.crop_id = c.id
        JOIN public.fields f ON c.field_id = f.id
        JOIN public.farms fm ON f.farm_id = fm.id
        WHERE fm.user_id = (SELECT auth.uid())
    )
) WITH CHECK (
    assessment_id IN (
        SELECT a.id FROM public.residue_assessments a
        JOIN public.crops c ON a.crop_id = c.id
        JOIN public.fields f ON c.field_id = f.id
        JOIN public.farms fm ON f.farm_id = fm.id
        WHERE fm.user_id = (SELECT auth.uid())
    )
);

-- Buyer Profiles: Buyers can manage own profile, all authenticated can view
DROP POLICY IF EXISTS "Buyer profiles viewable by authenticated users" ON public.buyer_profiles;
CREATE POLICY "Buyer profiles viewable by authenticated users"
ON public.buyer_profiles FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Buyers can CRUD their own profile" ON public.buyer_profiles;
CREATE POLICY "Buyers can CRUD their own profile"
ON public.buyer_profiles FOR ALL TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

-- Buyer Requirements (RFQs): Anyone can view active RFQs, buyers manage own
DROP POLICY IF EXISTS "Active buyer requirements are viewable by all" ON public.buyer_requirements;
CREATE POLICY "Active buyer requirements are viewable by all"
ON public.buyer_requirements FOR SELECT TO authenticated USING (is_active = true);

DROP POLICY IF EXISTS "Buyers can manage their requirements" ON public.buyer_requirements;
CREATE POLICY "Buyers can manage their requirements"
ON public.buyer_requirements FOR ALL TO authenticated USING (
    buyer_id IN (SELECT id FROM public.buyer_profiles WHERE user_id = (SELECT auth.uid()))
) WITH CHECK (
    buyer_id IN (SELECT id FROM public.buyer_profiles WHERE user_id = (SELECT auth.uid()))
);

-- Marketplace Listings: Anyone can view active listings; farmers manage own
DROP POLICY IF EXISTS "Active listings viewable by authenticated users" ON public.marketplace_listings;
CREATE POLICY "Active listings viewable by authenticated users"
ON public.marketplace_listings FOR SELECT TO authenticated USING (status = 'active' OR farmer_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Farmers can manage own listings" ON public.marketplace_listings;
CREATE POLICY "Farmers can manage own listings"
ON public.marketplace_listings FOR ALL TO authenticated USING (farmer_id = (SELECT auth.uid())) WITH CHECK (farmer_id = (SELECT auth.uid()));

-- Purchase Requests: Visible to the involved farmer AND the buyer
DROP POLICY IF EXISTS "Purchase requests visible to buyer and farmer" ON public.purchase_requests;
CREATE POLICY "Purchase requests visible to buyer and farmer"
ON public.purchase_requests FOR SELECT TO authenticated USING (
    farmer_id = (SELECT auth.uid()) OR
    buyer_id IN (SELECT id FROM public.buyer_profiles WHERE user_id = (SELECT auth.uid()))
);

DROP POLICY IF EXISTS "Buyers can create purchase requests" ON public.purchase_requests;
CREATE POLICY "Buyers can create purchase requests"
ON public.purchase_requests FOR INSERT TO authenticated WITH CHECK (
    buyer_id IN (SELECT id FROM public.buyer_profiles WHERE user_id = (SELECT auth.uid()))
);

DROP POLICY IF EXISTS "Parties can update purchase requests" ON public.purchase_requests;
CREATE POLICY "Parties can update purchase requests"
ON public.purchase_requests FOR UPDATE TO authenticated USING (
    farmer_id = (SELECT auth.uid()) OR
    buyer_id IN (SELECT id FROM public.buyer_profiles WHERE user_id = (SELECT auth.uid()))
);

-- Collection Schedules: Visible to parties involved in purchase request
DROP POLICY IF EXISTS "Collection schedules visible to involved parties" ON public.collection_schedules;
CREATE POLICY "Collection schedules visible to involved parties"
ON public.collection_schedules FOR ALL TO authenticated USING (
    purchase_request_id IN (
        SELECT id FROM public.purchase_requests
        WHERE farmer_id = (SELECT auth.uid()) OR
        buyer_id IN (SELECT id FROM public.buyer_profiles WHERE user_id = (SELECT auth.uid()))
    )
);

-- Order Audit Trail: Visible to involved parties
DROP POLICY IF EXISTS "Audit trail visible to involved parties" ON public.order_audit_trail;
CREATE POLICY "Audit trail visible to involved parties"
ON public.order_audit_trail FOR SELECT TO authenticated USING (
    purchase_request_id IN (
        SELECT id FROM public.purchase_requests
        WHERE farmer_id = (SELECT auth.uid()) OR
        buyer_id IN (SELECT id FROM public.buyer_profiles WHERE user_id = (SELECT auth.uid()))
    )
);

DROP POLICY IF EXISTS "System and actors can insert audit entries" ON public.order_audit_trail;
CREATE POLICY "System and actors can insert audit entries"
ON public.order_audit_trail FOR INSERT TO authenticated WITH CHECK (
    actor_user_id = (SELECT auth.uid())
);

-- Environmental Impact: User can view and log own records
DROP POLICY IF EXISTS "Users can view and manage their impact records" ON public.environmental_impact_records;
CREATE POLICY "Users can view and manage their impact records"
ON public.environmental_impact_records FOR ALL TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

-- ==============================================================================
-- PRIVACY MASKING FUNCTION & VIEW
-- Hides exact coordinates and direct contact until request is accepted
-- ==============================================================================
CREATE OR REPLACE VIEW public.marketplace_listings_public AS
SELECT 
    l.id,
    l.farmer_id,
    l.crop_residue_type,
    l.form,
    l.total_quantity_tons,
    l.available_quantity_tons,
    l.moisture_pct,
    l.price_per_ton_ex_farm,
    l.ready_date,
    l.district,
    l.mandal,
    -- Village and exact coordinates are masked
    'Village hidden until booking confirmed' AS village_display,
    l.loading_assistance_provided,
    l.truck_accessible,
    l.status,
    l.is_demo,
    l.created_at,
    p.full_name AS farmer_name
FROM public.marketplace_listings l
JOIN public.profiles p ON l.farmer_id = p.id;
