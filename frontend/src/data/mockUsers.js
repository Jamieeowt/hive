// TEMPORARY MOCK DATA (Phase 1)
// These fake users stand in for the real logged-in user until the backend
// login is connected. Nothing here is real account data.
//
// isVerified: false means the person's COR / valid ID has not been approved
// yet. BACKEND PLACEHOLDER: the real value will come from the API.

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

  seekerUnverified: {
    id: "mock-seeker-2",
    username: "test2",
    email: "test2@example.com",
    firstName: "test",
    lastName: "2",
    contactNo: "",
    sex: "Female",
    role: "seeker",
    isVerified: false, // COR / Student ID not approved yet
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

  keeperLessorUnverified: {
    id: "mock-keeper-lessor-2",
    username: "newlessor",
    email: "newlessor@example.com",
    firstName: "new",
    lastName: "lessor",
    contactNo: "09123456783",
    sex: "Female",
    role: "keeper",
    isVerified: false, // valid ID not approved yet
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
  { key: "seekerUnverified", label: "Seeker (unverified)" },
  { key: "keeperLessor", label: "Keeper (Lessor only)" },
  { key: "keeperLessorUnverified", label: "Keeper (Lessor, unverified)" },
  { key: "keeperSharer", label: "Keeper (has Sharer listing)" },
];
