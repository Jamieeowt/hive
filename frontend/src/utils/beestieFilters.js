// Filtering rules for the Beestie Hub.
import { parseBudget } from "./listingFilters";

export const DEFAULT_BEESTIE_FILTERS = {
  keyword: "",
  status: "",
  budgetMin: "",
  budgetMax: "",
  sex: "",
  verifiedOnly: false,
  mutualOnly: false,
};

// Does someone who prefers "preferredSex" accept a person of "sex"?
function acceptsSex(preferredSex, sex) {
  return preferredSex === "Any" || preferredSex === sex;
}

// Mutual match = they accept my sex AND I accept their sex.
export function isMutualMatch(myProfile, mySex, beestie) {
  return (
    acceptsSex(beestie.preferredSex, mySex) &&
    acceptsSex(myProfile.preferredSex, beestie.sex)
  );
}

export function filterBeesties(beesties, filters, myProfile, mySex) {
  const min = parseBudget(filters.budgetMin);
  const max = parseBudget(filters.budgetMax);
  const keyword = filters.keyword.trim().toLowerCase();

  return beesties.filter((beestie) => {
    // Private profiles never show in the hub.
    if (!beestie.isPublic) return false;

    if (keyword) {
      const text =
        `${beestie.displayName} ${beestie.username} ${beestie.bio}`.toLowerCase();
      if (!text.includes(keyword)) return false;
    }

    if (filters.status && beestie.status !== filters.status) return false;
    if (filters.sex && beestie.sex !== filters.sex) return false;

    // Budget: the two rent ranges must overlap.
    if (min !== null && beestie.rentMax < min) return false;
    if (max !== null && beestie.rentMin > max) return false;

    if (filters.verifiedOnly && !beestie.isVerified) return false;

    if (
      filters.mutualOnly &&
      myProfile &&
      !isMutualMatch(myProfile, mySex, beestie)
    ) {
      return false;
    }

    return true;
  });
}

export function countActiveBeestieFilters(filters) {
  let count = 0;
  if (filters.keyword.trim()) count += 1;
  if (filters.status) count += 1;
  if (filters.budgetMin !== "" || filters.budgetMax !== "") count += 1;
  if (filters.sex) count += 1;
  if (filters.verifiedOnly) count += 1;
  if (filters.mutualOnly) count += 1;
  return count;
}
