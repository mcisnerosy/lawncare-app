import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export function ProtectedRoute({ children }: { children: ReactNode })
{
  const { session } = useAuth();

  if (session === "checking")
  {
    return null;
  }

  if (session !== "signedIn")
  {
    return <Navigate to="/login" replace />;
  }

  return children;
}
