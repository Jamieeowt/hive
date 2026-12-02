// TEMPORARY MOCK DATA (Phase 1)
// These fake users stand in for the real logged-in user until the backend
// login is connected. Nothing here is real account data.

export const MOCK_USERS = {
  seeker: {
    id: "mock-seeker-1",
    username: "test1",
    email: "test1@example.com",
    firstName: "test",
    lastName: "1",
    contactNo: "",
    sex: "Female",
    role: "seeker", // "seeker" | "keeper"
    isVerified: true,
    // Only meaningful for keepers. Later this will be worked out from the
    // keeper's posted listings (a listing with purpose "Sharer").
    hasSharerListing: false,
  },

  keeperLessor: {
    id: "mock-keeper-lessor-1",
    username: "lessortester",
    email: "lessortester@example.com",
    firstName: "lessor",
    lastName: "tester",
    contactNo: "09123456780",
    sex: "Female",
    role: "keeper",
    isVerified: true,
    hasSharerListing: false,
  },

  keeperSharer: {
    id: "mock-keeper-sharer-1",
    username: "keepertester",
    email: "keepertester@example.com",
    firstName: "keeper",
    lastName: "tester",
    contactNo: "09123456781",
    sex: "Female",
    role: "keeper",
    isVerified: true,
    hasSharerListing: true,
  },
};

export const DEFAULT_MOCK_USER_KEY = "seeker";

// Labels shown in the temporary dev role switcher.
export const MOCK_USER_OPTIONS = [
  { key: "seeker", label: "Seeker" },
  { key: "keeperLessor", label: "Keeper (Lessor only)" },
  { key: "keeperSharer", label: "Keeper (has Sharer listing)" },
];
