import { useEffect, useState } from "react";
import { SessionContext } from "./session";
import {
  fetchCurrentUser,
  loginRequest,
  logoutRequest,
} from "../services/api";

export default function SessionProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoadingSession, setIsLoadingSession] = useState(true);

  useEffect(() => {
    let active = true;
    fetchCurrentUser()
      .then((data) => {
        if (active) setUser(data.user || null);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setIsLoadingSession(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function login(credentials) {
    const data = await loginRequest(credentials);
    setUser(data.user || null);
    return data.user;
  }

  async function logout() {
    await logoutRequest();
    setUser(null);
  }

  const value = {
    user,
    setUser,
    isLoadingSession,
    login,
    logout,
  };

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}