import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { login as apiLogin, logout as apiLogout, refreshSession, setLogoutHandler, type AuthUser } from "./lib/api";

interface AuthCtx { user: AuthUser | null; loading: boolean; login: (email: string, password: string) => Promise<void>; logout: () => Promise<void> }
const Ctx = createContext<AuthCtx | null>(null);

export const useAuth = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used inside <AuthProvider>");
  return c;
};
/** For screens that only render when logged in. */
export const useUser = () => {
  const { user } = useAuth();
  if (!user) throw new Error("not authenticated");
  return user;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLogoutHandler(() => setUser(null));
    refreshSession().then(setUser).finally(() => setLoading(false)); // restore the session after a page reload
  }, []);

  return (
    <Ctx.Provider value={{
      user, loading,
      login: async (email, password) => setUser(await apiLogin(email, password)),
      logout: async () => { await apiLogout(); setUser(null); },
    }}>{children}</Ctx.Provider>
  );
}
