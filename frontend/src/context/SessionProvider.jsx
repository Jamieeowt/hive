import { useState } from "react";
import { SessionContext } from "./session";
import { MOCK_USERS, DEFAULT_MOCK_USER_KEY } from "../data/mockUsers";

// TEMPORARY: remembers which mock user the dev switcher picked, so a page
// refresh does not reset it. Removed when real login exists.
const STORAGE_KEY = "hive-dev-mock-user";

function readStoredKey() {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    return stored && Object.hasOwn(MOCK_USERS, stored)
      ? stored
      : DEFAULT_MOCK_USER_KEY;
  } catch {
    return DEFAULT_MOCK_USER_KEY;
  }
}

export default function SessionProvider({ children }) {
  const [mockUserKey, setKey] = useState(readStoredKey);

  function setMockUserKey(key) {
    if (!Object.hasOwn(MOCK_USERS, key)) return;

    setKey(key);

    try {
      sessionStorage.setItem(STORAGE_KEY, key);
    } catch {
      // Storage unavailable: the switch still works until refresh.
    }
  }

  function logout() {
    // BACKEND PLACEHOLDER: call the real logout endpoint here once it exists.
    // For now the Navbar just sends the user back to the login page.
  }

  const value = {
    user: MOCK_USERS[mockUserKey], // BACKEND PLACEHOLDER: real user goes here
    mockUserKey,
    setMockUserKey,
    logout,
  };

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}
