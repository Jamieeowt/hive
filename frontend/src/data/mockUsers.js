
// TEMPORARY MOCK DATA (Phase 1)
// These fake users stand in for the real logged-in user until the backend
// login is connected. Nothing here is real account data.

export const MOCK_USERS = {
  guest: {
    id: "mock-guest",
    username: "Guest",
    email: "",
    firstName: "Guest",
    lastName: "",
    contactNo: "",
    sex: "",
    role: "guest",
    isVerified: false,
    hasUploadedDocument: false,
    hasSharerListing: false,
  },

  seeker: {
    id: "mock-seeker-1",
    username: "test1",
    email: "test1@example.com",
    firstName: "test",
    lastName: "1",
    contactNo: "",
    sex: "Female",
    role: "seeker",
    isVerified: true,
    hasUploadedDocument: true,
    hasSharerListing: false,
  },

  // Seeker waiting for admin verification.
  seekerUnverified: {
    id: "mock-seeker-2",
    username: "newseeker",
    email: "newseeker@example.com",
    firstName: "new",
    lastName: "seeker",
    contactNo: "09123456789",
    sex: "Female",
    role: "seeker",
    isVerified: false,
    hasUploadedDocument: true,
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
    hasUploadedDocument: true,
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
    isVerified: false,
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
    hasUploadedDocument: true,
    hasSharerListing: true,
  },

  // Temporary administrator account for frontend testing.
  admin: {
    id: "mock-admin-1",
    username: "administrator",
    email: "admin@example.com",
    firstName: "Hive",
    lastName: "Administrator",
    contactNo: "",
    sex: "",
    role: "admin",
    isVerified: true,
    hasUploadedDocument: false,
    hasSharerListing: false,
  },
};

export const DEFAULT_MOCK_USER_KEY = "seeker";

// Labels shown in the temporary dev role switcher.
export const MOCK_USER_OPTIONS = [
  { key: "guest", label: "Guest (not logged in)" },
  { key: "seeker", label: "Seeker" },
  { key: "seekerUnverified", label: "Seeker (not verified yet)" },
  { key: "keeperLessor", label: "Keeper (Lessor only)" },
  { key: "keeperSharer", label: "Keeper (has Sharer listing)" },
  { key: "admin", label: "Administrator" },
];
