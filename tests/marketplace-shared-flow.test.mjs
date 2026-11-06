import test from "node:test";
import assert from "node:assert/strict";
import {
  getMarketplaceListings,
  addMarketplaceListing,
  createMarketplaceOrder,
  getMarketplaceOrders,
  updateMarketplaceOrder,
  applyPrivacyMask,
} from "../src/lib/marketplace-store.ts";

test("End-to-End Shared Marketplace Workflow: Farmer & Buyer Synchronization", async () => {
  // 1. Farmer creates a new residue listing
  const farmerListing = await addMarketplaceListing({
    farmerName: "K. Malla Reddy (Farmer)",
    cropType: "paddy",
    cropLabel: "Paddy Straw Bales (Super Fine)",
    form: "baled_round",
    quantityTons: 15.0,
    pricePerTonExFarm: 1950,
    district: "Siddipet",
    mandal: "Gajwel",
    village: "Mutrajpally",
    surveyNumber: "Sy. No. 248/A",
  });

  assert.ok(farmerListing.id, "Farmer listing must have an ID");
  assert.equal(farmerListing.quantityTons, 15.0);

  // 2. Buyer views shared listings feed
  const allListings = await getMarketplaceListings();
  const foundInFeed = allListings.find((l) => l.id === farmerListing.id);
  assert.ok(foundInFeed, "Newly created farmer listing must appear in the shared feed for buyers");

  // 3. Buyer submits a purchase request
  const newOrder = await createMarketplaceOrder({
    listingId: farmerListing.id,
    cropType: "paddy",
    listingCrop: farmerListing.cropLabel,
    quantityTons: 10.0,
    agreedPricePerTon: 1950,
    farmerName: farmerListing.farmerName,
    buyerName: "Kakatiya Green Bio-Energy Ltd",
    district: farmerListing.district,
  });

  assert.ok(newOrder.id, "Created order must have an ID");
  assert.equal(newOrder.status, "submitted");
  assert.equal(newOrder.totalAmountInr, 10.0 * 1950);

  // 4. Location Privacy Masking Check
  const buyerMaskedView = applyPrivacyMask(newOrder, "buyer");
  assert.ok(
    buyerMaskedView.farmCoordinates.surveyNumber.includes("Protected"),
    "Survey number must be masked for buyer while order is in 'submitted' status"
  );
  assert.ok(
    buyerMaskedView.farmCoordinates.village.includes("Protected Location"),
    "Village location must be masked for buyer while order is in 'submitted' status"
  );

  const farmerView = applyPrivacyMask(newOrder, "farmer");
  assert.equal(
    farmerView.farmCoordinates.surveyNumber,
    "Sy. No. 248/A",
    "Farmer must always see their own unmasked survey number"
  );

  // 5. Farmer accepts the purchase request
  const acceptedOrder = await updateMarketplaceOrder(newOrder.id, {
    status: "accepted",
    actorRole: "farmer",
    actorName: "K. Malla Reddy",
    note: "Farmer accepted offer. Farm survey address and gates released.",
  });

  assert.ok(acceptedOrder);
  assert.equal(acceptedOrder.status, "accepted");

  // 6. Verified Location Unmasking after Acceptance
  const buyerUnmaskedView = applyPrivacyMask(acceptedOrder, "buyer");
  assert.equal(
    buyerUnmaskedView.farmCoordinates.surveyNumber,
    "Sy. No. 248/A",
    "Exact survey coordinates must unmask for buyer once the farmer accepts"
  );

  // 7. Buyer dispatches transport vehicle
  const dispatchedOrder = await updateMarketplaceOrder(newOrder.id, {
    status: "coordinating",
    actorRole: "buyer",
    actorName: "Kakatiya Green Bio-Energy Desk",
    vehicleNumber: "TS 10 UB 9922",
    driverName: "B. Venkatesh",
    driverPhone: "+91 98490 11223",
  });

  assert.ok(dispatchedOrder);
  assert.equal(dispatchedOrder.status, "coordinating");
  assert.equal(dispatchedOrder.vehicleNumber, "TS 10 UB 9922");
  assert.equal(dispatchedOrder.driverName, "B. Venkatesh");

  // 8. Weighbridge electronic weight certification
  const completedOrder = await updateMarketplaceOrder(newOrder.id, {
    status: "completed",
    actorRole: "buyer",
    actorName: "Weighbridge Station #02",
    weighbridgeName: "Rajiv Gandhi Certified Agro Weighbridge",
    certifiedNetWeightTons: 10.2,
  });

  assert.ok(completedOrder);
  assert.equal(completedOrder.status, "completed");
  assert.equal(completedOrder.certifiedNetWeightTons, 10.2);
  assert.equal(completedOrder.weighbridgeName, "Rajiv Gandhi Certified Agro Weighbridge");

  // 9. Full Audit Trail Verification
  assert.ok(completedOrder.auditHistory.length >= 4, "All status changes must be logged in audit trail");
  const statuses = completedOrder.auditHistory.map((a) => a.status);
  assert.ok(statuses.includes("submitted"), "Audit must include submitted");
  assert.ok(statuses.includes("accepted"), "Audit must include accepted");
  assert.ok(statuses.includes("coordinating"), "Audit must include coordinating");
  assert.ok(statuses.includes("completed"), "Audit must include completed");
});
