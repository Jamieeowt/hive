// TEMPORARY - pretends to talk to the server so pages can show their
// "loading", "sending" and "saved" states. Nothing is saved anywhere.
// BACKEND PLACEHOLDER: replace each function with a real request when the
// backend team provides the endpoints. services/api.js stays empty until then.

import { getThreadsForUser } from "../data/mockConversations";

function fakeDelay(ms = 700) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ----- Messages -----

// Backend tables: chat_thread + chat_message.
export async function fetchConversations(userId) {
  await fakeDelay(450);
  return getThreadsForUser(userId);
}

// Backend table chat_message: thread_id, sender_id, message_text.
export async function sendMessage({ threadId, text }) {
  void threadId;
  void text;
  await fakeDelay(250);
  return { ok: true };
}

// ----- Settings -----

// Backend table user: first_name, last_name, sex are the editable fields.
export async function updateProfile({ firstName, lastName, sex }) {
  void firstName;
  void lastName;
  void sex;
  await fakeDelay(600);
  return { ok: true };
}

// ----- Room Details -----

// Backend `report` table: listing_id, reporter_id, reason (text).
// One report per person per listing.
export async function submitReport({ listingId, reason, details }) {
  void listingId;
  void reason;
  void details;
  await fakeDelay();
  return { ok: true };
}

// Backend `review` table: listing_id, reviewer_id, rating (1-5), comment,
// proof_document_url, tenant_status (Current / Past). New reviews start as
// "Pending" until an admin verifies the proof. One review per person per listing.
export async function submitReview({
  listingId,
  rating,
  tenantStatus,
  comment,
  proofFile,
}) {
  void listingId;
  void rating;
  void tenantStatus;
  void comment;
  void proofFile;
  await fakeDelay();
  return { ok: true };
}

// ----- Post a Room -----

// BACKEND PLACEHOLDER: the real request must send the photos as files
// (multipart form data). Nothing is saved here.
// listing.photos is a list of File objects; the first one is the cover photo.
export async function submitListing(listing) {
  void listing;
  await fakeDelay(900);
  return { ok: true };
}
