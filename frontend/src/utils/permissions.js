// One place that answers "is this user allowed to do this?"
// FRONTEND MOCK ONLY: the backend must enforce these rules for real.

// Actions that need a verified account.
const VERIFIED_ONLY_ACTIONS = ["message", "report", "review"];

// can(user, "message") -> true / false
export function can(user, action) {
  if (!user) return false;
  if (VERIFIED_ONLY_ACTIONS.includes(action)) return user.isVerified === true;
  return true;
}

// Text for the red warning badge, or null when the user is verified.
export function getUnverifiedLabel(user) {
  if (!user || user.isVerified) return null;
  return user.role === "keeper" ? "Unverified Keeper" : "Unverified Seeker";
}
