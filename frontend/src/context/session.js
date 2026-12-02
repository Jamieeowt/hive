import { createContext, useContext } from "react";

// The "box" that holds the current user. SessionProvider fills it,
// and any component can read it with useSession().
export const SessionContext = createContext(null);

export function useSession() {
  const value = useContext(SessionContext);

  if (!value) {
    throw new Error("useSession must be used inside <SessionProvider>.");
  }

  return value;
}
