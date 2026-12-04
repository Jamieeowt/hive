import { SessionContext } from "./session";
import { MOCK_USERS, DEFAULT_MOCK_USER_KEY } from "../data/mockUsers";
import { logoutRequest } from "../services/mockApi";

export default function SessionProvider({ children }) {
  async function logout() {
    // BACKEND PLACEHOLDER: replace logoutRequest (services/mockApi.js) with
    // the real logout request. If it throws, the Log Out buttons show an error.
    await logoutRequest();
  }

  const value = {
    user: MOCK_USERS[DEFAULT_MOCK_USER_KEY], // BACKEND PLACEHOLDER: real user goes here
    logout,
  };

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}
