import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { getToken, type Role } from "@/lib/session";

export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  return getToken(role) ? <>{children}</> : <Navigate to={`/${role}/login`} replace />;
}
