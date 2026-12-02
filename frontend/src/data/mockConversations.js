// TEMPORARY MOCK DATA (Messages)
// Shaped like the database tables chat_thread and chat_message:
//   thread  -> thread_id, listing_id (empty for a "Beestie Roommate Match"),
//              the two people, created_at
//   message -> sender_id, message_text, sent_at, is_read
// BACKEND PLACEHOLDER: replace getThreadsForUser() with an API call.
// All names and messages are made up.

// The ids of the first four match the mock users in data/mockUsers.js.
const PEOPLE = {
  "mock-seeker-1": {
    id: "mock-seeker-1",
    name: "test 1",
    role: "seeker",
    isVerified: true,
    avatarKey: "honey-bee",
  },
  "mock-seeker-2": {
    id: "mock-seeker-2",
    name: "new seeker",
    role: "seeker",
    isVerified: false,
    avatarKey: "early-bird",
  },
  "mock-keeper-sharer-1": {
    id: "mock-keeper-sharer-1",
    name: "keeper tester",
    role: "keeper",
    isVerified: true,
    avatarKey: "honey-bee",
  },
  "mock-keeper-lessor-1": {
    id: "mock-keeper-lessor-1",
    name: "lessor tester",
    role: "keeper",
    isVerified: true,
    avatarKey: null,
  },
  "mock-beestie-1": {
    id: "mock-beestie-1",
    name: "Mika Dela Cruz",
    role: "seeker",
    isVerified: true,
    avatarKey: "night-owl",
  },
  "mock-beestie-2": {
    id: "mock-beestie-2",
    name: "Jon Santos",
    role: "seeker",
    isVerified: true,
    avatarKey: "coffee-fueled",
  },
};

const MOCK_THREADS = [
  {
    id: 101,
    listingId: null, // Beestie Roommate Match
    participantIds: ["mock-seeker-1", "mock-keeper-sharer-1"],
    createdAt: "2026-12-01T08:00:00",
    messages: [],
  },
  {
    id: 102,
    listingId: null,
    participantIds: ["mock-seeker-1", "mock-beestie-1"],
    createdAt: "2026-12-01T09:00:00",
    messages: [
      {
        id: 1,
        senderId: "mock-beestie-1",
        text: "Hi! I saw your profile. Are you still looking for a roommate near Anonas?",
        sentAt: "2026-12-01T09:12:00",
        isRead: false,
      },
      {
        id: 2,
        senderId: "mock-seeker-1",
        text: "Hello! Yes, my budget is around 3,000 to 4,500 a month.",
        sentAt: "2026-12-01T09:20:00",
        isRead: true,
      },
      {
        id: 3,
        senderId: "mock-beestie-1",
        text: "Nice, that works for me. I study at night, so I hope that is okay.",
        sentAt: "2026-12-01T09:31:00",
        isRead: false,
      },
    ],
  },
  {
    id: 103,
    listingId: 1003, // about the listing "Bedspacer 4pax"
    participantIds: ["mock-seeker-1", "mock-keeper-sharer-1"],
    createdAt: "2026-11-30T16:00:00",
    messages: [
      {
        id: 4,
        senderId: "mock-seeker-1",
        text: "testing",
        sentAt: "2026-11-30T16:05:00",
        isRead: true,
      },
    ],
  },
  {
    id: 104,
    listingId: null,
    participantIds: ["mock-seeker-1", "mock-beestie-2"],
    createdAt: "2026-11-30T10:00:00",
    messages: [],
  },
  {
    id: 105,
    listingId: 1002, // about "Futura Centro Female Bedspacer"
    participantIds: ["mock-seeker-1", "mock-keeper-lessor-1"],
    createdAt: "2026-11-29T13:00:00",
    messages: [
      {
        id: 5,
        senderId: "mock-seeker-1",
        text: "Hello! Is the bedspace still available?",
        sentAt: "2026-11-29T13:10:00",
        isRead: true,
      },
      {
        id: 6,
        senderId: "mock-keeper-lessor-1",
        text: "Yes, it is still available. When would you like to visit?",
        sentAt: "2026-11-29T14:02:00",
        isRead: true,
      },
    ],
  },
];

// Every conversation this person takes part in, with the people filled in.
export function getThreadsForUser(userId) {
  return MOCK_THREADS.filter((thread) =>
    thread.participantIds.includes(userId),
  ).map((thread) =>
    structuredClone({
      ...thread,
      participants: thread.participantIds.map((id) => PEOPLE[id]),
    }),
  );
}
