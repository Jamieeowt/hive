// List that decides what each kind of user can see and open.
export const NAV_ITEMS = [
  {
    key: "hives",
    label: "Hives Hub",
    to: "/hives",
    roles: ["seeker", "keeper"],
  },
  {
    key: "beesties",
    label: "Find a Beestie!",
    to: "/beesties",
    roles: ["seeker", "keeper"],
    // Keepers only get this if they posted a listing as a Sharer.
    keeperNeedsSharerListing: true,
  },
  {
    key: "post-room",
    label: "Post a Room",
    to: "/post-room",
    roles: ["keeper"],
  },
  {
    key: "my-listings",
    label: "My Listings",
    to: "/my-listings",
    roles: ["keeper"],
  },
  {
    key: "messages",
    label: "Messages",
    to: "/messages",
    roles: ["seeker", "keeper"],
  },
  {
    key: "settings",
    label: "Settings",
    to: "/settings",
    roles: ["seeker", "keeper"],
  },
];

export function findNavItem(key) {
  return NAV_ITEMS.find((item) => item.key === key);
}

export function canUserAccess(user, item) {
  if (!user || !item) return false;
  if (!item.roles.includes(user.role)) return false;

  if (
    item.keeperNeedsSharerListing &&
    user.role === "keeper" &&
    !user.hasSharerListing
  ) {
    return false;
  }

  return true;
}

export function getNavItemsForUser(user) {
  return NAV_ITEMS.filter((item) => canUserAccess(user, item));
}
