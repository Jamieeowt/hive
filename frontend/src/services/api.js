async function parseResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.ok === false) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }
  return data;
}

export async function fetchCurrentUser() {
  const res = await fetch("/api/me.php", { credentials: "include" });
  return parseResponse(res);
}

export async function loginRequest({
  username,
  password,
  rememberMe,
  turnstileToken,
}) {
  const res = await fetch("/api/login.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ username, password, rememberMe, turnstileToken }),
  });
  return parseResponse(res);
}

export async function signupRequest(payload) {
  const formData = new FormData();
  formData.append("account_type", payload.accountType);
  formData.append("first_name", payload.firstName);
  formData.append("last_name", payload.lastName);
  formData.append("username", payload.username);
  formData.append("email", payload.email);
  formData.append("contact_no", payload.contactNo);
  formData.append("sex", payload.sex);
  formData.append("password", payload.password);
  formData.append("terms_accepted", "yes");
  formData.append("turnstileToken", payload.turnstileToken || "");

  if (payload.accountType === "seeker" && payload.document) {
    formData.append("cor_file", payload.document);
  } else if (payload.accountType === "keeper") {
    formData.append("valid_id_type", payload.validIdType || "");
    if (payload.document) {
      formData.append("valid_id_file", payload.document);
    }
  }

  const res = await fetch("/api/signup.php", {
    method: "POST",
    credentials: "include",
    body: formData,
  });
  return parseResponse(res);
}

export async function logoutRequest() {
  const res = await fetch("/api/logout.php", {
    method: "POST",
    credentials: "include",
  });
  return parseResponse(res);
}

export async function fetchListings() {
  const res = await fetch("/api/listings.php", { credentials: "include" });
  const data = await parseResponse(res);
  return data.listings || [];
}

export async function fetchListingById(listingId) {
  const res = await fetch(
    `/api/room_details.php?id=${encodeURIComponent(listingId)}`,
    { credentials: "include" },
  );
  if (res.status === 404) return null;
  const data = await parseResponse(res);
  if (!data.listing) return null;
  return {
    ...data.listing,
    reviews: data.reviews || [],
  };
}

export async function submitReview({
  listingId,
  rating,
  tenantStatus,
  comment,
  proofFile,
}) {
  const formData = new FormData();
  formData.append("listingId", listingId);
  formData.append("rating", rating);
  formData.append("tenantStatus", tenantStatus || "None");
  formData.append("comment", comment);
  if (proofFile) {
    formData.append("proofFile", proofFile);
  }

  const res = await fetch("/api/reviews.php", {
    method: "POST",
    credentials: "include",
    body: formData,
  });
  return parseResponse(res);
}

export async function submitReport({ listingId, reason, details }) {
  const res = await fetch("/api/reports.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ listingId, reason, details }),
  });
  return parseResponse(res);
}

function buildListingFormData(listing, listingId = null) {
  const formData = new FormData();
  if (listingId !== null) {
    formData.append("listingId", listingId);
  }
  formData.append("propertyName", listing.propertyName);
  formData.append("housingType", listing.housingType);
  formData.append("address", listing.address);
  formData.append("title", listing.title);
  formData.append("purpose", listing.purpose);
  formData.append("furnish", listing.furnish);
  formData.append("noTenant", listing.noTenant);
  formData.append("monthlyRent", listing.monthlyRent);
  formData.append("assocDues", listing.assocDues);
  formData.append("advanceMonths", listing.advanceMonths);
  formData.append("depositMonths", listing.depositMonths);
  formData.append("waterIncluded", listing.waterIncluded ? "1" : "0");
  formData.append(
    "electricityIncluded",
    listing.electricityIncluded ? "1" : "0",
  );
  formData.append("wifiIncluded", listing.wifiIncluded ? "1" : "0");
  formData.append("isLongTerm", listing.isLongTerm ? "1" : "0");
  formData.append("description", listing.description || "");
  formData.append("inclusions", JSON.stringify(listing.inclusions || []));
  formData.append("houseRules", JSON.stringify(listing.houseRules || []));

  for (const file of listing.photos || []) {
    formData.append("photos[]", file);
  }
  return formData;
}

export async function submitListing(listing) {
  const res = await fetch("/api/post_listing.php", {
    method: "POST",
    credentials: "include",
    body: buildListingFormData(listing),
  });
  return parseResponse(res);
}

export async function fetchMyListings() {
  const res = await fetch("/api/my_listings.php", { credentials: "include" });
  const data = await parseResponse(res);
  return data.listings || [];
}

export async function updateListingStatus({ listingId, status }) {
  const res = await fetch("/api/my_listings.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ listingId, status }),
  });
  return parseResponse(res);
}

export async function updateListing({ listingId, listing }) {
  const res = await fetch("/api/edit_listing.php", {
    method: "POST",
    credentials: "include",
    body: buildListingFormData(listing, listingId),
  });
  return parseResponse(res);
}

// --- Settings ---
export async function fetchAccount() {
  const res = await fetch("/api/settings.php", { credentials: "include" });
  const data = await parseResponse(res);
  return data.user;
}

export async function updateProfile({ firstName, lastName, sex }) {
  const res = await fetch("/api/settings.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ firstName, lastName, sex }),
  });
  return parseResponse(res);
}

export async function reuploadVerificationDocument({ idType = "", file }) {
  const formData = new FormData();
  formData.append("reupload_verification", "1");
  if (idType) {
    formData.append("id_type", idType);
  }
  formData.append("id_document", file);

  const res = await fetch("/api/settings.php", {
    method: "POST",
    credentials: "include",
    body: formData,
  });
  return parseResponse(res);
}

// --- Find a Beestie ---
export async function fetchBeestiesData() {
  const res = await fetch("/api/beesties.php", { credentials: "include" });
  return parseResponse(res);
}

export async function fetchBeesties() {
  const data = await fetchBeestiesData();
  return data.beesties || [];
}

export async function saveBeestieProfile(profile) {
  const res = await fetch("/api/beesties.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(profile),
  });
  return parseResponse(res);
}

// --- Messages ---
export async function fetchConversations() {
  const res = await fetch("/api/messages.php", { credentials: "include" });
  const data = await parseResponse(res);
  return data.threads || [];
}

export async function startConversation({ listingId = null, otherUserId }) {
  const res = await fetch("/api/messages.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ action: "start", listingId, otherUserId }),
  });
  return parseResponse(res);
}

export async function sendMessage({ threadId, text }) {
  const res = await fetch("/api/messages.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ action: "send", threadId, text }),
  });
  return parseResponse(res);
}

export async function markConversationRead(threadId) {
  const res = await fetch("/api/messages.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ action: "read", threadId }),
  });
  return parseResponse(res);
}
// --- BuzzBot AI Assistant ---
export async function sendBuzzBotMessage({ message }) {
  const res = await fetch("/api/buzzbot.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ action: "send", message }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    throw new Error(data.error || "Failed to reach BuzzBot. Please try again.");
  }
  return data;
}

export async function clearBuzzBotChat() {
  await fetch("/api/buzzbot.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ action: "clear" }),
  }).catch(() => {});
}