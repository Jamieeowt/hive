// BACKEND PLACEHOLDER: later these should come from the API so there is only
// one source of truth. If the backend lists change, update this file.

export const HOUSING_TYPES = ["Apartment", "Condominium"];

export const ALLOWED_LOCATIONS = [
  {
    name: "El Pueblo Condominium",
    address: "Anonas St., Sta. Mesa, Manila",
    housingType: "Condominium",
    group: "Condominiums",
  },
  {
    name: "Futura Centro",
    address: "Anonas St., Sta. Mesa, Manila",
    housingType: "Condominium",
    group: "Condominiums",
  },
  {
    name: "Silk Residences",
    address: "Ramon Magsaysay Blvd., Sta. Mesa, Manila",
    housingType: "Condominium",
    group: "Condominiums",
  },
  {
    name: "Covent Garden",
    address: "Santol St., Sta. Mesa, Manila",
    housingType: "Condominium",
    group: "Condominiums",
  },
  {
    name: "Maui Oasis",
    address: "Anonas St., Sta. Mesa, Manila",
    housingType: "Condominium",
    group: "Condominiums",
  },
  {
    name: "Anonas Street",
    address: "Sta. Mesa, Manila",
    housingType: "Apartment",
    group: "Streets",
  },
  {
    name: "Teresa Street",
    address: "Sta. Mesa, Manila",
    housingType: "Apartment",
    group: "Streets",
  },
];

export const LOCATION_GROUPS = ["Condominiums", "Streets"];

export const PURPOSES = ["Lessor", "Sharer"];

export const FURNISHING_OPTIONS = [
  "Unfurnished",
  "Semi-furnished",
  "Furnished",
];

export const INCLUSION_OPTIONS = [
  "Aircon",
  "Bed",
  "Electric Fan",
  "Induction Cooker",
  "Refrigerator",
  "Study Table",
  "Water Heater",
];

export const HOUSE_RULE_OPTIONS = [
  "Cooking allowed",
  "Pets allowed",
  "Visitors allowed",
];

export const LISTING_STATUSES = [
  "Available",
  "Occupied",
  "Removed",
  "Taken Down",
];

export const RATING_OPTIONS = [
  { value: "4", label: "4 stars & above" },
  { value: "3", label: "3 stars & above" },
  { value: "2", label: "2 stars & above" },
  { value: "1", label: "1 star & above" },
];

export const PURPOSE_FILTER_LABELS = {
  Lessor: "Lessor (Whole Unit / Landlord)",
  Sharer: "Sharer (Looking for Roommate)",
};

// report reasons
export const REPORT_REASONS = [
  "Suspected Scam / Fake Listing",
  "Misleading Rent or Fees",
  "Unit Already Occupied",
  "Inappropriate Content",
];

// review options
export const REVIEW_RATING_OPTIONS = [
  { value: "5", label: "5 ★ - Excellent" },
  { value: "4", label: "4 ★ - Good" },
  { value: "3", label: "3 ★ - Average" },
  { value: "2", label: "2 ★ - Poor" },
  { value: "1", label: "1 ★ - Terrible" },
];

export const RESIDENCY_OPTIONS = [
  { value: "Current", label: "Current Tenant" },
  { value: "Past", label: "Past Tenant" },
];

// Options for the Find a Beestie! pages
export const ROOMMATE_SEX_OPTIONS = [
  { value: "Any", label: "Any (Open to All)" },
  { value: "Female", label: "Female" },
  { value: "Male", label: "Male" },
  { value: "Non-binary/Other", label: "Non-binary/Other" },
];

export const BEESTIE_STATUS_OPTIONS = [
  { value: "", label: "All (Seekers & Sharers)" },
  { value: "Seeker", label: "Seekers only" },
  { value: "Sharer", label: "Sharers only (Has Sharer Room)" },
];

// "Purpose" choices in the Post a Room form
export const PURPOSE_FORM_LABELS = {
  Lessor: "Lessor (Renting out a room/unit)",
  Sharer: "Sharer (Looking for a roommate)",
};
