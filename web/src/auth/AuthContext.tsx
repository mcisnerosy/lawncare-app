import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { setSessionExpiredHandler, setToken } from "../api/client";
import * as api from "../api/endpoints";

type Session = "signedOut" | "signedIn" | "expired";

interface AuthContextValue {
  session: Session;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode })
{
  const [session, setSession] = useState<Session>("signedOut");

  function endSession(reason: Session)
  {
    setToken(null);
    setSession(reason);
  }

  useEffect(() => setSessionExpiredHandler(() => endSession("expired")), []);

  async function login(username: string, password: string)
  {
    const response = await api.login(username, password);
    setToken(response.token);
    setSession("signedIn");
  }

  return (
    <AuthContext.Provider value={{ session, login, logout: () => endSession("signedOut") }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue
{
  const context = useContext(AuthContext);

  if (!context)
  {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
