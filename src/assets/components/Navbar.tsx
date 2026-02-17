import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();

  return (
    <nav className="navbar navbar-expand-lg bg-body-tertiary">
      <div className="container">
        <Link to="/" className={`navbar-brand ${styles.brand}`}>
          <span className="material-symbols-outlined">storefront</span>
          <span className="ms-1">Ecommerce</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarContent"
          aria-controls="navbarContent"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarContent">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <NavLink to="/cart" className="nav-link position-relative">
                <span className="material-symbols-outlined">shopping_cart</span>
                <span className="ms-1">Carrito</span>
                {count > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill text-bg-primary">
                    {count}
                    <span className="visually-hidden">items en el carrito</span>
                  </span>
                )}
              </NavLink>
            </li>
          </ul>

          <div className="d-flex gap-2">
            {!user ? (
              <Link to="/login" className="btn btn-outline-primary">
                <span className="material-symbols-outlined">login</span>
                <span className="ms-1">Entrar</span>
              </Link>
            ) : (
              <button className="btn btn-outline-danger" onClick={logout}>
                <span className="material-symbols-outlined">logout</span>
                <span className="ms-1">Salir</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
