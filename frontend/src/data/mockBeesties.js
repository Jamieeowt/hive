// TEMPORARY MOCK DATA (Phase 3)
// Other people's public Beestie profiles. All names and bios are made up.
// BACKEND PLACEHOLDER: replace with an API call.
//
// status: "Sharer" (a Keeper with a Sharer room) or "Seeker"
// sharerListingId: the listing to open from "View Their Sharer Room"

export const MOCK_BEESTIES = [
  {
    id: "beestie-1",
    userId: "mock-keeper-sharer-1",
    displayName: "keeper t.",
    username: "keepertester",
    status: "Sharer",
    sex: "Female",
    isVerified: true,
    isPublic: true,
    avatarId: "honey-bee",
    rentMin: 2500,
    rentMax: 4500,
    preferredSex: "Any",
    bio: "hehe",
    sharerListingId: 1003,
  },
  {
    id: "beestie-2",
    userId: "mock-seeker-faith",
    displayName: "Kierstien F.",
    username: "FTH2123",
    status: "Seeker",
    sex: "Female",
    isVerified: true,
    isPublic: true,
    avatarId: "early-bird",
    rentMin: 2500,
    rentMax: 4500,
    preferredSex: "Female",
    bio: "hello im faith",
    sharerListingId: null,
  },
  {
    id: "beestie-3",
    userId: "mock-seeker-jenn",
    displayName: "Jenn C.",
    username: "jedel12",
    status: "Seeker",
    sex: "Female",
    isVerified: true,
    isPublic: true,
    avatarId: "pup-iskolar",
    rentMin: 2000,
    rentMax: 4000,
    preferredSex: "Female",
    // On purpose: script-like text from the prototype's security test.
    // React shows it as harmless plain text. It must never run.
    bio: "<script>alert('XSS')</script><img src=x onerror=alert(1)>",
    sharerListingId: null,
  },
  {
    id: "beestie-4",
    userId: "mock-seeker-marco",
    displayName: "Marco L.",
    username: "marcol",
    status: "Seeker",
    sex: "Male",
    isVerified: false, // COR not approved yet
    isPublic: true,
    avatarId: "night-owl",
    rentMin: 3000,
    rentMax: 5000,
    preferredSex: "Any",
    bio: "Night owl, CCIS student. Looking near El Pueblo. I study late and keep the place tidy.",
    sharerListingId: null,
  },
];
