import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import styles from "./Products.module.css";
import api from "../services/api";
import { useCart } from "../context/CartContext";

type Product = {
    id: number;
    name: string;
    description: string;
    price: number;
    imageUrl?: string;
};

export default function Products() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { addItem } = useCart();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [addingIds, setAddingIds] = useState<Set<number>>(new Set());

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await api.get<Product[]>("/products");
                setProducts(res.data);
            } catch (err) {
                setError("No se pudieron cargar los productos");
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    return (
        <div className="container py-4">
            <div className={styles.header}>
                <h1 className="h4 mb-0">Productos</h1>
                <div className="d-flex gap-2">
                    <Link className="btn btn-outline-secondary" to="/cart">
                        <span className="material-symbols-outlined">shopping_cart</span>
                        <span className="ms-1">Carrito</span>
                    </Link>
                </div>
            </div>

            {success && (
                <div className="alert alert-success mt-3" role="alert">
                    {success}
                </div>
            )}

            {loading && <p className="text-muted mt-3">Cargando productos...</p>}
            {error && (
                <div className="alert alert-danger mt-3" role="alert">
                    {error}
                </div>
            )}

            {!loading && !error && (
                <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 g-3 mt-2">
                    {products.map((p) => (
                        <div key={p.id} className="col">
                            <div className="card h-100">
                                {p.imageUrl && (
                                    <img src={p.imageUrl} className="card-img-top" alt={p.name} />
                                )}
                                <div className="card-body">
                                    <h5 className="card-title">{p.name}</h5>
                                    <p className="card-text text-muted">{p.description}</p>
                                </div>
                                <div className="card-footer d-flex justify-content-between align-items-center">
                                    <span className="fw-semibold">${Number(p.price).toFixed(2)}</span>
                                    <button
                                        className="btn btn-sm btn-primary"
                                        disabled={addingIds.has(p.id)}
                                        onClick={async () => {
                                            if (!user) {
                                                navigate("/login");
                                                return;
                                            }
                                            setAddingIds((prev) => new Set(prev).add(p.id));
                                            setSuccess(null);
                                            try {
                                                await addItem(p.id, 1);
                                                setSuccess(`Añadido "${p.name}" al carrito`);
                                            } catch (e) {
                                                setError("No se pudo añadir al carrito");
                                            } finally {
                                                setAddingIds((prev) => {
                                                    const next = new Set(prev);
                                                    next.delete(p.id);
                                                    return next;
                                                });
                                            }
                                        }}
                                    >
                                        <span className="material-symbols-outlined">add_shopping_cart</span>
                                        <span className="ms-1">{addingIds.has(p.id) ? "Añadiendo..." : "Añadir"}</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
