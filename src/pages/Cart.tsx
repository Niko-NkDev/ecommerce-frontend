import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useCart } from "../context/CartContext";

type CartItemDto = {
  id: number;
  quantity: number;
  product: { id: number; name: string; price: number; imageUrl?: string };
};

type CartDto = {
  id: number;
  items: CartItemDto[];
  total: number;
};

export default function Cart() {
  const [cart, setCart] = useState<CartDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { refresh } = useCart();

  const loadCart = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<CartDto>("/carts");
      setCart(res.data);
    } catch (e) {
      setError("No se pudo cargar el carrito");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCart();
  }, []);

  const updateQuantity = async (itemId: number, quantity: number) => {
    try {
      await api.patch(`/cart-items/${itemId}`, { quantity });
      await loadCart();
      await refresh();
    } catch {
      setError("No se pudo actualizar el item");
    }
  };

  const removeItem = async (itemId: number) => {
    try {
      await api.delete(`/cart-items/${itemId}`);
      await loadCart();
      await refresh();
    } catch {
      setError("No se pudo eliminar el item");
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h4 mb-0">Carrito</h1>
        <Link className="btn btn-outline-secondary" to="/">
          <span className="material-symbols-outlined">arrow_back</span>
          <span className="ms-1">Seguir comprando</span>
        </Link>
      </div>

      {loading && <p className="text-muted">Cargando carrito...</p>}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {!loading && cart && cart.items.length === 0 && (
        <div className="alert alert-info" role="alert">
          Tu carrito está vacío.
        </div>
      )}

      {!loading && cart && cart.items.length > 0 && (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Producto</th>
                <th style={{ width: 180 }}>Cantidad</th>
                <th style={{ width: 140 }}>Precio</th>
                <th style={{ width: 140 }}>Subtotal</th>
                <th style={{ width: 80 }}></th>
              </tr>
            </thead>
            <tbody>
              {cart.items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <div>
                        <div className="fw-semibold">{item.product.name}</div>
                        <small className="text-muted">ID: {item.product.id}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="input-group">
                      <button
                        className="btn btn-outline-secondary"
                        onClick={() => updateQuantity(item.id, Math.max(0, item.quantity - 1))}
                        title="Disminuir"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        className="form-control text-center"
                        value={item.quantity}
                        min={0}
                        onChange={(e) => updateQuantity(item.id, Math.max(0, Number(e.target.value)))}
                      />
                      <button
                        className="btn btn-outline-secondary"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        title="Aumentar"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td>${Number(item.product.price).toFixed(2)}</td>
                  <td>${(Number(item.product.price) * item.quantity).toFixed(2)}</td>
                  <td>
                    <button className="btn btn-outline-danger btn-sm" onClick={() => removeItem(item.id)}>
                      <span className="material-symbols-outlined">delete</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="d-flex justify-content-end">
            <div className="card" style={{ minWidth: 280 }}>
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <span>Total</span>
                  <strong>${Number(cart.total).toFixed(2)}</strong>
                </div>
                <button className="btn btn-primary w-100 mt-3">Proceder al pago</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
