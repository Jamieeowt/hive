// Turns one listing (from mockListings.js) into the starting values of
// ListingForm, so the edit form is already filled in.
// The form keeps numbers as text, which is why String(...) is used.
export function listingToFormValues(listing) {
  return {
    propertyName: listing.property.name,
    title: listing.title,
    purpose: listing.purpose,
    furnish: listing.furnish,
    noTenant: String(listing.noTenant),
    monthlyRent: String(listing.monthlyRent),
    assocDues: String(listing.assocDues),
    advanceMonths: String(listing.advanceMonths),
    depositMonths: String(listing.depositMonths),
    waterIncluded: listing.waterIncluded,
    electricityIncluded: listing.electricityIncluded,
    wifiIncluded: listing.wifiIncluded,
    isLongTerm: listing.isLongTerm,
    description: listing.description,
    inclusions: [...listing.inclusions],
    houseRules: [...listing.houseRules],
  };
}
