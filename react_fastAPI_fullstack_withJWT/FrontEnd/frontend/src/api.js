import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000",
});

// Request interceptor

api.interceptors.request.use((config) => {

  const token = localStorage.getItem("access_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});


// Response interceptor

api.interceptors.response.use(

  (response) => response,

  (error) => {

    if (
      error.response?.status === 401 &&
      error.config?.url !== "/login"
    ) {

      localStorage.removeItem("access_token");

      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

export default api;