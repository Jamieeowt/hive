// filtering rules for the Hives Hub.

export const DEFAULT_FILTERS = {
  location: "",
  housingType: "",
  purpose: "",
  budgetMin: "",
  budgetMax: "",
  furnishing: "",
  minRating: "",
  inclusions: [],
  houseRules: [],
};

const APARTMENT_ONLY_STREETS = ["anonas", "teresa"];

export function matchesLocationFilter(listing, selectedLocation) {
  if (!selectedLocation) return true;

  const prop = listing.property || {};
  const propName = String(prop.name || "").trim().toLowerCase();
  const propAddress = String(prop.address || "").trim().toLowerCase();
  const propArea = String(prop.area || "").trim().toLowerCase();
  const housingType = String(prop.housingType || "").trim().toLowerCase();
  const selectedLower = String(selectedLocation).trim().toLowerCase();

  const haystack = `${propName} ${propAddress} ${propArea}`;

  const isApartmentStreet = APARTMENT_ONLY_STREETS.some((street) =>
    selectedLower.includes(street),
  );

  if (isApartmentStreet) {
    if (housingType !== "apartment") return false;

    return APARTMENT_ONLY_STREETS.some(
      (street) => selectedLower.includes(street) && haystack.includes(street),
    );
  }

  return haystack.includes(selectedLower);
}

export function parseBudget(value) {
  if (value === "" || value === null || value === undefined) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function validateBudget(filters) {
  const min = parseBudget(filters.budgetMin);
  const max = parseBudget(filters.budgetMax);

  if ((min !== null && min < 0) || (max !== null && max < 0)) {
    return "Budget cannot be a negative number.";
  }

  if (min !== null && max !== null && min > max) {
    return "Minimum budget cannot be higher than the maximum.";
  }

  return "";
}

export function filterListings(listings, filters) {
  const min = parseBudget(filters.budgetMin);
  const max = parseBudget(filters.budgetMax);
  const minRating = filters.minRating ? Number(filters.minRating) : 0;

  return (
    listings
      .filter((listing) => {
        if (listing.status !== "Available") return false;

        if (!matchesLocationFilter(listing, filters.location)) {
          return false;
        }
        if (
          filters.housingType &&
          listing.property.housingType !== filters.housingType
        ) {
          return false;
        }
        if (filters.purpose && listing.purpose !== filters.purpose)
          return false;
        if (filters.furnishing && listing.furnish !== filters.furnishing) {
          return false;
        }

        if (min !== null && listing.monthlyRent < min) return false;
        if (max !== null && listing.monthlyRent > max) return false;

        if (
          minRating &&
          (listing.rating.count === 0 || listing.rating.average < minRating)
        ) {
          return false;
        }

        if (
          !filters.inclusions.every((item) => listing.inclusions.includes(item))
        ) {
          return false;
        }
        if (
          !filters.houseRules.every((rule) => listing.houseRules.includes(rule))
        ) {
          return false;
        }

        return true;
      })
      // Same order as the backend: featured first, then newest.
      .sort(
        (a, b) => Number(b.isFeatured) - Number(a.isFeatured) || b.id - a.id,
      )
  );
}

export function countActiveFilters(filters) {
  let count = 0;
  if (filters.location) count += 1;
  if (filters.housingType) count += 1;
  if (filters.purpose) count += 1;
  if (filters.budgetMin !== "" || filters.budgetMax !== "") count += 1;
  if (filters.furnishing) count += 1;
  if (filters.minRating) count += 1;
  count += filters.inclusions.length;
  count += filters.houseRules.length;
  return count;
}