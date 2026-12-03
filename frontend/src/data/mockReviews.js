// TEMPORARY MOCK DATA (Phase 2)
// Three sample tenant reviews. The database also stores a proof document and
// a verification status (Pending / Verified / Unverified). Pending and
// Unverified reviews are shown with an "Unverified" label. Only "Verified"
// reviews count toward a listing's rating (same as hives_hub.php).
// BACKEND PLACEHOLDER: replace with API data. All names and comments are made up.

export const MOCK_REVIEWS = [
  {
    id: 1,
    listingId: 1003,
    reviewerName: "Ana R.",
    rating: 5,
    tenantStatus: "Current", // "Current" | "Past" | "None"
    verificationStatus: "Verified", // "Pending" | "Verified" | "Unverified"
    comment:
      "Quiet building and the Keeper replies quickly. The aircon works well.",
    createdAt: "2026-11-20",
  },
  {
    id: 2,
    listingId: 1003,
    reviewerName: "Miguel T.",
    rating: 4,
    tenantStatus: "Past",
    verificationStatus: "Pending", // shown as "Unverified" on the page
    comment:
      "Walkable to PUP and fair for the price. Water pressure can be low in the morning.",
    createdAt: "2026-11-12",
  },
  {
    id: 3,
    listingId: 1002,
    reviewerName: "Lea C.",
    rating: 3,
    tenantStatus: "Current",
    verificationStatus: "Verified",
    comment:
      "Clean room, but the bedspace is small. The dues are on the high side.",
    createdAt: "2026-11-05",
  },
];

export function getReviewsForListing(listingId) {
  return MOCK_REVIEWS.filter(
    (review) => review.listingId === Number(listingId),
  );
}

// Average rating from verified reviews only.
export function getRatingSummary(listingId) {
  const verified = getReviewsForListing(listingId).filter(
    (review) => review.verificationStatus === "Verified",
  );

  if (verified.length === 0) return { average: 0, count: 0 };

  const total = verified.reduce((sum, review) => sum + review.rating, 0);
  return { average: total / verified.length, count: verified.length };
}
