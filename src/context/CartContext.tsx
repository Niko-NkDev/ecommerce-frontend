import { createContext, useEffect, useState, useContext } from "react";
import type { ReactNode } from "react";
import api from "../services/api";
import { useAuth } from "./AuthContext";

type CartContextType = {
  count: number;
  cartId: number | null;
  refresh: () => Promise<void>;
  addItem: (productId: number, quantity?: number) => Promise<void>;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [count, setCount] = useState(0);
  const [cartId, setCartId] = useState<number | null>(null);

  const refresh = async () => {
    if (!user) {
      setCount(0);
      setCartId(null);
      return;
    }
    try {
      // Obtener carrito del usuario actual
      const res = await api.get<{ id: number; items: Array<{ quantity: number; product: { id: number } }> }>("/carts");
      const cart = res.data;
      setCartId(cart.id);
      const total = (cart.items ?? []).reduce((acc, item) => acc + (item.quantity ?? 1), 0);
      setCount(total);
    } catch (e) {
      const status =
        e && typeof e === "object" && "response" in e
          ? (e as any).response?.status
          : undefined;
      if (status === 404) {
        // Crear carrito si no existe aún
        try {
          const created = await api.post<{ id: number }>("/carts");
          setCartId(created.data.id);
          setCount(0);
          return;
        } catch (err) {
          console.error("No se pudo crear el carrito", err);
        }
      }
      console.error("No se pudo cargar el carrito", e);
    }
  };

  const addItem = async (productId: number, quantity: number = 1) => {
    if (!user) throw new Error("Debe iniciar sesión");
    let cid = cartId;
    if (!cid) {
      // Crear carrito para el usuario si no existe
      const created = await api.post<{ id: number }>("/carts");
      cid = created.data.id;
      setCartId(cid);
    }
    await api.post("/cart-items", { cartId: cid, productId, quantity });
    setCount((prev) => prev + quantity);
  };

  useEffect(() => {
    // Cuando cambia el usuario (login/logout), refrescar conteo
    void refresh();
  }, [user?.token]);

  return (
    <CartContext.Provider value={{ count, cartId, refresh, addItem }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextType {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
