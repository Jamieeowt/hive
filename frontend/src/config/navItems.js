// List that decides what each kind of user can see and open.
//
// roles                  - who gets this item at all.
// keeperNeedsSharerListing - Keepers only get it if they posted as a Sharer.
// requiresVerification   - the item is visible but LOCKED (padlock) until the
//                          user's account is verified.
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
    keeperNeedsSharerListing: true,
    requiresVerification: true,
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
    requiresVerification: true,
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

// Does this kind of user get this item at all? (role rules only)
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

// Is the item visible but locked because the account is not verified yet?
export function isItemLocked(user, item) {
  if (!user || !item) return false;
  return Boolean(item.requiresVerification) && !user.isVerified;
}

export function getNavItemsForUser(user) {
  return NAV_ITEMS.filter((item) => canUserAccess(user, item));
}
