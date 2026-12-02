import { createContext, useContext } from "react";

// holds the logged-in user's own Beestie profile
export const BeestieProfileContext = createContext(null);

export function useBeestieProfile() {
  const value = useContext(BeestieProfileContext);

  if (!value) {
    throw new Error(
      "useBeestieProfile must be used inside <BeestieProfileProvider>.",
    );
  }

  return value;
}
