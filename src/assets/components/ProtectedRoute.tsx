import { useContext } from "react";
import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

interface Props {
  children: ReactNode;
}

export default function ProtectedRoute({ children }: Props) {
  const context = useContext(AuthContext);

  if (!context?.user) {
    return <Navigate to="/login" />;
  }

  return <>{children}</>;
}
