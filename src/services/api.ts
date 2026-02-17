import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000",
});

// Interceptor para agregar el token de autenticación a cada solicitud
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Interceptor para manejar errores de respuesta
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Manejar error de autenticación, por ejemplo, redirigir al login
      console.error("Error de autenticación");
    }
    return Promise.reject(error);
  }
);

export default api;
