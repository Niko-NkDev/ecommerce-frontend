import { createContext, useState, useEffect, useContext } from "react";
import type { ReactNode } from "react";

/* ============================
   1️⃣  Tipos
============================ */

interface AuthContextType {
  user: { token: string } | null;
  login: (token: string) => void;
  logout: () => void;
}

interface AuthProviderProps {
  children: ReactNode;
}

/* ============================
   2️⃣  Crear Contexto
============================ */

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

/* ============================
   3️⃣  Provider, es el componente que envuelve a toda la app y provee el contexto
============================ */

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<{ token: string } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      setUser({ token });
    }
  }, []);

  const login = (token: string) => {
    localStorage.setItem("token", token);
    setUser({ token });
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

/* ============================
   4️⃣  Custom Hook Seguro
============================ */

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
};
