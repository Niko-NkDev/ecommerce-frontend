import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "./Register.module.css";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const isValidEmail = (value: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(value);
  };

  const passwordStrength = useMemo(() => {
    let score = 0;
    if (password.length >= 6) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[a-z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    const percent = Math.min(100, score * 20);
    const label = score <= 2 ? "Baja" : score <= 4 ? "Media" : "Alta";
    const barClass = score <= 2 ? "bg-danger" : score <= 4 ? "bg-warning" : "bg-success";
    return { score, percent, label, barClass };
  }, [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setEmailError(null);
    if (!isValidEmail(email)) {
      setEmailError("Email inválido");
      return;
    }
    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return;
    }
    if (!(/[A-Za-z]/.test(password) && /\d/.test(password))) {
      setError("La contraseña debe incluir al menos una letra y un número");
      return;
    }
    if (password !== confirm) {
      setError("Las contraseñas no coinciden");
      return;
    }
    setLoading(true);
    try {
      await api.post("/auth/register", { name, email, password });
      // Auto-login tras registro
      const res = await api.post<{ access_token: string }>("/auth/login", { email, password });
      login(res.data.access_token);
      navigate("/");
    } catch (e: any) {
      const msg = e?.response?.data?.message || "No se pudo registrar";
      setError(Array.isArray(msg) ? msg[0] : msg);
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
                <h1 className="h4 mb-3 text-center">Registro</h1>
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="name">Nombre</label>
                    <input id="name" className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="email">Email</label>
                    <input
                      id="email"
                      type="email"
                      className={`form-control ${emailError ? "is-invalid" : ""}`}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onBlur={() => setEmailError(isValidEmail(email) ? null : "Email inválido")}
                      required
                    />
                    {emailError && <div className="invalid-feedback">{emailError}</div>}
                  </div>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="password">Contraseña</label>
                    <div className="input-group">
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        className="form-control"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        aria-describedby="passwordHelp"
                      />
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label="Mostrar/ocultar contraseña"
                      >
                        <span className="material-symbols-outlined">{showPassword ? "visibility_off" : "visibility"}</span>
                      </button>
                    </div>
                    <small id="passwordHelp" className="form-text text-muted">Al menos 6 caracteres</small>
                    <div className="progress mt-2" style={{ height: 6 }}>
                      <div className={`progress-bar ${passwordStrength.barClass}`} style={{ width: `${passwordStrength.percent}%` }}></div>
                    </div>
                    <small className="d-block mt-1 text-muted">Seguridad: {passwordStrength.label}</small>
                  </div>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="confirm">Confirmar contraseña</label>
                    <div className="input-group">
                      <input
                        id="confirm"
                        type={showConfirm ? "text" : "password"}
                        className="form-control"
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => setShowConfirm((v) => !v)}
                        aria-label="Mostrar/ocultar confirmación"
                      >
                        <span className="material-symbols-outlined">{showConfirm ? "visibility_off" : "visibility"}</span>
                      </button>
                    </div>
                  </div>
                  {error && <div className="alert alert-danger" role="alert">{error}</div>}
                  <button className="btn btn-primary w-100" type="submit" disabled={loading}>
                    {loading ? "Registrando..." : "Registrarse"}
                  </button>
                </form>
                <p className="text-center mt-3 mb-0">
                  ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
