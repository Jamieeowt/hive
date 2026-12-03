// Small pure helpers for conversations (no React), easy to test.

export function getOtherPerson(thread, viewerId) {
  return (
    thread.participants.find((person) => person.id !== viewerId) ??
    thread.participants[0]
  );
}

export function isBeestieThread(thread) {
  return !thread.listingId;
}

export function getLastActivityTime(thread) {
  const last = thread.messages[thread.messages.length - 1];
  return new Date(last ? last.sentAt : thread.createdAt).getTime();
}

// Newest activity first.
export function sortThreads(threads) {
  return [...threads].sort(
    (a, b) => getLastActivityTime(b) - getLastActivityTime(a),
  );
}

export function countUnread(thread, viewerId) {
  return thread.messages.filter(
    (message) => message.senderId !== viewerId && !message.isRead,
  ).length;
}

// Returns a new list where messages from the other person in this thread are
// marked as read.
export function markThreadRead(threads, threadId, viewerId) {
  return threads.map((thread) =>
    thread.id === threadId
      ? {
          ...thread,
          messages: thread.messages.map((message) =>
            message.senderId !== viewerId
              ? { ...message, isRead: true }
              : message,
          ),
        }
      : thread,
  );
}

// "(Beestie)", "(Keeper)" or "(Seeker)" shown next to a name in the list.
export function getListLabel(thread, other) {
  if (isBeestieThread(thread)) return "Beestie";
  return other.role === "keeper" ? "Keeper" : "Seeker";
}

// "PUP Seeker" or "Keeper" shown in the chat header.
export function getRoleText(person) {
  return person.role === "keeper" ? "Keeper" : "PUP Seeker";
}

// Last-message preview, or null when nothing was sent yet.
export function getPreview(thread, viewerId) {
  const last = thread.messages[thread.messages.length - 1];
  if (!last) return null;
  return `${last.senderId === viewerId ? "You: " : ""}${last.text}`;
}
