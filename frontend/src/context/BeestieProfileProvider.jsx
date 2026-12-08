import { useEffect, useState } from "react";
import { BeestieProfileContext } from "./beestieProfile";
import { useSession } from "./session";
import { fetchBeestiesData } from "../services/api";

export default function BeestieProfileProvider({ children }) {
  const { user } = useSession();
  const userId = user?.id ?? null;
  const [loaded, setLoaded] = useState({ userId: null, profile: null });

  useEffect(() => {
    if (!userId) return;
    let active = true;

    fetchBeestiesData()
      .then((data) => {
        if (active) {
          setLoaded({ userId, profile: data.myProfile || null });
        }
      })
      .catch(() => {
        if (active) {
          setLoaded({ userId, profile: null });
        }
      });

    return () => {
      active = false;
    };
  }, [userId]);

  function saveProfile(profile) {
    if (!userId) return;
    setLoaded({ userId, profile });
  }

  const value = {
    profile: loaded.userId === userId ? loaded.profile : null,
    saveProfile,
  };

  return (
    <BeestieProfileContext.Provider value={value}>
      {children}
    </BeestieProfileContext.Provider>
  );
}