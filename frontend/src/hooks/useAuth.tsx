import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { api, User } from "../lib/api";

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isAdmin: boolean;
}

const Ctx = createContext<AuthCtx>(null!);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("zytolga_token");
    if (!token) { setLoading(false); return; }
    api.auth.me()
      .then(setUser)
      .catch(() => localStorage.removeItem("zytolga_token"))
      .finally(() => setLoading(false));
  }, []);

  const login = async (username: string, password: string) => {
    const { token, user } = await api.auth.login(username, password);
    localStorage.setItem("zytolga_token", token);
    setUser(user);
  };

  const logout = async () => {
    await api.auth.logout().catch(() => {});
    localStorage.removeItem("zytolga_token");
    setUser(null);
  };

  return (
    <Ctx.Provider value={{ user, loading, login, logout, isAdmin: user?.role === "admin" }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
