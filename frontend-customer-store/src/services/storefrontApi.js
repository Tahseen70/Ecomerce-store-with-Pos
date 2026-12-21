import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

const storefrontApi = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

storefrontApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("customer_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

export default storefrontApi;
