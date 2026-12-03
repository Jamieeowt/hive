// Date/time helpers for chat messages.
// Accepts ISO text such as "2026-12-01T14:35:00" (read as local time).

function toDate(isoText) {
  const date = new Date(isoText);
  return Number.isNaN(date.getTime()) ? null : date;
}

// "Dec 1"
export function formatShortDate(isoText) {
  const date = toDate(isoText);
  if (!date) return "";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// "2:35 PM"
export function formatTime(isoText) {
  const date = toDate(isoText);
  if (!date) return "";
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

// "Nov 30, 2026" (used for the day dividers inside a chat)
export function formatDayLabel(isoText) {
  const date = toDate(isoText);
  if (!date) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// "2026-11-30" - used to detect when a new day starts in a chat.
export function dayKey(isoText) {
  const date = toDate(isoText);
  if (!date) return "";
  return date.toLocaleDateString("en-CA");
}
