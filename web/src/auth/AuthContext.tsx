import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { restoreSession, setSessionExpiredHandler, setToken } from "../api/client";
import * as api from "../api/endpoints";

// "checking" lasts until we know whether the browser already has a session.
type Session = "checking" | "signedOut" | "signedIn" | "expired";

interface AuthContextValue {
  session: Session;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode })
{
  const [session, setSession] = useState<Session>("checking");

  function endSession(reason: Session)
  {
    setToken(null);
    setSession(reason);
  }

  useEffect(() =>
  {
    setSessionExpiredHandler(() => endSession("expired"));

    restoreSession()
      .then((isSignedIn) => setSession(isSignedIn ? "signedIn" : "signedOut"))
      .catch(() => setSession("signedOut"));
  }, []);

  async function login(username: string, password: string)
  {
    const { token } = await api.login(username, password);
    setToken(token);
    setSession("signedIn");
  }

  // Only signs out here once the server confirms, otherwise the cookie would
  // quietly sign the next person back in.
  async function logout()
  {
    await api.logout();
    endSession("signedOut");
  }

  async function changePassword(currentPassword: string, newPassword: string)
  {
    const { token } = await api.changePassword(currentPassword, newPassword);
    setToken(token);
  }

  return (
    <AuthContext.Provider value={{ session, login, logout, changePassword }}>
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
