import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { restoreSession, setSessionExpiredHandler, setToken } from "../api/client";
import * as api from "../api/endpoints";
import type { AccessToken, Role } from "../api/types";

// "checking" lasts until we know whether the browser already has a session.
type Session = "checking" | "signedOut" | "signedIn" | "expired";

interface AuthContextValue {
  session: Session;
  // Only decides which screens to show. The API checks the role on every request.
  role: Role | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  acceptInvitation: (token: string, password: string, username: string | null) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode })
{
  const [session, setSession] = useState<Session>("checking");
  const [role, setRole] = useState<Role | null>(null);

  function startSession(accessToken: AccessToken)
  {
    setToken(accessToken.token);
    setRole(accessToken.role);
    setSession("signedIn");
  }

  function endSession(reason: Session)
  {
    setToken(null);
    setRole(null);
    setSession(reason);
  }

  useEffect(() =>
  {
    setSessionExpiredHandler(() => endSession("expired"));

    restoreSession()
      .then((restoredRole) =>
      {
        setRole(restoredRole);
        setSession(restoredRole ? "signedIn" : "signedOut");
      })
      .catch(() => setSession("signedOut"));
  }, []);

  async function login(username: string, password: string)
  {
    startSession(await api.login(username, password));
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
    startSession(await api.changePassword(currentPassword, newPassword));
  }

  async function acceptInvitation(token: string, password: string, username: string | null)
  {
    startSession(await api.acceptInvitation(token, password, username));
  }

  return (
    <AuthContext.Provider value={{ session, role, login, logout, changePassword, acceptInvitation }}>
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
