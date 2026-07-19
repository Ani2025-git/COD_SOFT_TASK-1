import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("jobboard_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Root of the API (without /api) — useful for building absolute resume URLs
export const SERVER_ORIGIN = API_URL.replace(/\/api\/?$/, "");

export default api;
