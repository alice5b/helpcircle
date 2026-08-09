import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api } from "../services/api";
import { AppUser } from "../types";

interface CurrentUserContextValue {
  user: AppUser | null;
  loading: boolean;
  loginAsDemo: () => Promise<void>;
  setUserFromAuth: (user: AppUser, token: string) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const CurrentUserContext = createContext<CurrentUserContextValue | undefined>(undefined);

export function CurrentUserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadStoredUser() {
    const userId = localStorage.getItem("helpcircle_user_id");
    if (!userId) {
      setLoading(false);
      return;
    }
    try {
      const data = await api.get<{ success: boolean; user: AppUser }>(`/users/${userId}`);
      setUser(data.user);
    } catch {
      localStorage.removeItem("helpcircle_user_id");
      localStorage.removeItem("helpcircle_token");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStoredUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loginAsDemo() {
    // Pull the seeded demo users and become the first one ("Alice") for this session.
    const data = await api.get<{ success: boolean; users: AppUser[] }>(`/users?community=KIET Campus`);
    const demoUser = data.users.find((u) => u.isDemo) || data.users[0];
    if (demoUser) {
      localStorage.setItem("helpcircle_user_id", demoUser._id);
      setUser(demoUser);
    }
  }

  function setUserFromAuth(newUser: AppUser, token: string) {
    localStorage.setItem("helpcircle_user_id", newUser._id);
    localStorage.setItem("helpcircle_token", token);
    setUser(newUser);
  }

  function logout() {
    localStorage.removeItem("helpcircle_user_id");
    localStorage.removeItem("helpcircle_token");
    setUser(null);
  }

  async function refreshUser() {
    if (!user) return;
    try {
      const data = await api.get<{ success: boolean; user: AppUser }>(`/users/${user._id}`);
      setUser(data.user);
    } catch {
      // silent: keep last known user state rather than breaking the UI
    }
  }

  return (
    <CurrentUserContext.Provider value={{ user, loading, loginAsDemo, setUserFromAuth, logout, refreshUser }}>
      {children}
    </CurrentUserContext.Provider>
  );
}

export function useCurrentUser() {
  const ctx = useContext(CurrentUserContext);
  if (!ctx) throw new Error("useCurrentUser must be used within CurrentUserProvider");
  return ctx;
}
