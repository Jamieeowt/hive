// TEMPORARY MOCK DATA (Phase 2)
// Field names follow the database (listing, property, keeper, inclusions...)
// so swapping in real API data later is easy.
// BACKEND PLACEHOLDER: replace MOCK_LISTINGS with an API call.
//
// "photos" is empty on purpose: a placeholder picture is shown until real
// photo URLs are available. When photos exist, put the image URLs here with
// the primary (cover) photo first.

export const MOCK_LISTINGS = [
  {
    id: 1001,
    title: "Covent Garden 4pax",
    purpose: "Sharer",
    status: "Available",
    isFeatured: false, // set by an admin in the backend
    description:
      "Shared unit with a pool view. Looking for tidy, quiet roommates who study at PUP.",
    property: {
      name: "Covent Garden",
      address: "Santol St., Sta. Mesa, Manila",
      housingType: "Condominium",
    },
    monthlyRent: 3000,
    assocDues: 500,
    advanceMonths: 2,
    depositMonths: 1,
    waterIncluded: false,
    electricityIncluded: false,
    wifiIncluded: false,
    noTenant: 4,
    isLongTerm: true,
    furnish: "Semi-furnished",
    inclusions: ["Bed", "Electric Fan"],
    houseRules: ["Visitors allowed"],
    photos: [],
    keeper: {
      id: "mock-keeper-other-1",
      name: "Dana Reyes",
      isVerified: false,
      contactNo: "09123456782",
    },
  },
  {
    id: 1002,
    title: "Futura Centro Female Bedspacer",
    purpose: "Lessor",
    status: "Available",
    isFeatured: false, // set by an admin in the backend
    description: "Bedspace for female students. Close to the Anonas gate.",
    property: {
      name: "Futura Centro",
      address: "Anonas St., Sta. Mesa, Manila",
      housingType: "Condominium",
    },
    monthlyRent: 5000,
    assocDues: 1500,
    advanceMonths: 1,
    depositMonths: 1,
    waterIncluded: false,
    electricityIncluded: false,
    wifiIncluded: true,
    noTenant: 2,
    isLongTerm: true,
    furnish: "Furnished",
    inclusions: ["Aircon", "Bed", "Study Table", "Water Heater"],
    houseRules: ["Cooking allowed", "Visitors allowed"],
    photos: [],
    keeper: {
      id: "mock-keeper-lessor-1",
      name: "lessor tester",
      isVerified: true,
      contactNo: "09123456780",
    },
  },
  {
    id: 1003,
    title: "Bedspacer 4pax",
    purpose: "Sharer",
    status: "Available",
    isFeatured: false, // set by an admin in the backend
    description:
      "Bedspace in a shared four-person unit. Fully furnished and ready to move in.",
    property: {
      name: "El Pueblo Condominium",
      address: "Anonas St., Sta. Mesa, Manila",
      housingType: "Condominium",
    },
    monthlyRent: 4000,
    assocDues: 1000,
    advanceMonths: 2,
    depositMonths: 1,
    waterIncluded: false,
    electricityIncluded: false,
    wifiIncluded: false,
    noTenant: 4,
    isLongTerm: true,
    furnish: "Furnished",
    inclusions: [
      "Aircon",
      "Bed",
      "Electric Fan",
      "Induction Cooker",
      "Refrigerator",
    ],
    houseRules: ["Cooking allowed", "Visitors allowed"],
    photos: [],
    keeper: {
      id: "mock-keeper-sharer-1",
      name: "keeper tester",
      isVerified: true,
      contactNo: "09123456781",
    },
  },
];

// BACKEND PLACEHOLDER: replace with an API call like GET /listings/:id.
export function getListingById(id) {
  return MOCK_LISTINGS.find((listing) => listing.id === Number(id));
}
