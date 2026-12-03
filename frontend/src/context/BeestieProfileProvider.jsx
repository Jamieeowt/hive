import { useState } from "react";
import { BeestieProfileContext } from "./beestieProfile";
import { useSession } from "./session";

// TEMPORARY: keeps each mock user's profile in the browser (sessionStorage).
// BACKEND PLACEHOLDER: replace with API calls (load and save the profile).
const STORAGE_KEY = "hive-dev-beestie-profiles";

function readProfiles() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export default function BeestieProfileProvider({ children }) {
  const { user } = useSession();
  const [profiles, setProfiles] = useState(readProfiles);

  function saveProfile(profile) {
    const next = { ...profiles, [user.id]: profile };
    setProfiles(next);

    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage unavailable: the profile still works until refresh.
    }
  }

  const value = {
    // null means this user has not set up a profile yet.
    profile: Object.hasOwn(profiles, user.id) ? profiles[user.id] : null,
    saveProfile,
  };

  return (
    <BeestieProfileContext.Provider value={value}>
      {children}
    </BeestieProfileContext.Provider>
  );
}
