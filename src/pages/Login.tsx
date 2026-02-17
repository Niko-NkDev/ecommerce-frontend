import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import styles from "./Login.module.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await api.post<{ access_token: string }>("/auth/login", {
        email,
        password,
      });
      login(res.data.access_token);
      navigate("/");
    } catch (err) {
      setError("Credenciales inválidas");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-sm-10 col-md-7 col-lg-5">
            <div className={`card ${styles.cardShadow}`}>
              <div className="card-body p-4">
                <h1 className="h4 mb-3 text-center">Iniciar sesión</h1>

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="email">
                      Email
                    </label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <span className="material-symbols-outlined ${styles.icon}">mail</span>
                      </span>
                      <input
                        id="email"
                        type="email"
                        className="form-control"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label" htmlFor="password">
                      Contraseña
                    </label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <span className="material-symbols-outlined ${styles.icon}">lock</span>
                      </span>
                      <input
                        id="password"
                        type="password"
                        className="form-control"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="alert alert-danger" role="alert">
                      {error}
                    </div>
                  )}

                  <button className="btn btn-primary w-100" type="submit" disabled={loading}>
                    {loading ? "Entrando..." : "Entrar"}
                  </button>
                </form>

                <p className="text-center mt-3 mb-0">
                  ¿No tienes cuenta? <Link to="/register">Regístrate</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
