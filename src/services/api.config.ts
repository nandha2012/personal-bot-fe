// src/services/api.config.ts
import axios from "axios";
import type {
  AxiosError,
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { getToken, clearToken } from "../utils/auth";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * REQUEST INTERCEPTOR
 */
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const requestId = crypto.randomUUID();

  config.headers.set("X-Request-Id", requestId);

  // Add Authorization header if token exists
  const token = getToken();
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }

  if (import.meta.env.DEV) {
    console.log(
      `[API →] ${config.method?.toUpperCase()} ${config.url}`,
      config.data ?? "",
    );
  }

  return config;
});

/**
 * RESPONSE INTERCEPTOR
 */
api.interceptors.response.use(
  (response: AxiosResponse) => {
    if (import.meta.env.DEV) {
      console.log(`[API ←] ${response.config.url}`, response.data);
    }
    return response;
  },
  (error: AxiosError<unknown>) => {
    const status = error.response?.status;

    if (status === 401) {
      console.warn("Unauthorized. Clearing token and redirecting to login.");
      clearToken();
      window.location.href = "/";
      return;
    }

    if (status === 403) {
      console.error("Forbidden.");
    }

    if (status && status >= 500) {
      console.error("Server error.");
    }

    return Promise.reject({
      status,
      message:
        (error.response?.data as { message?: string })?.message || error.message || "Unexpected error",
    });
  },
);

export default api;
