// src/services/auth.api.ts
import api, { API_BASE_URL } from "./api.config";
import { clearToken } from "../utils/auth";

/**
 * Redirect user to Google OAuth (NestJS)
 */
export const redirectToGoogleOAuth = (): void => {
  window.location.href = `${API_BASE_URL}/auth/google`;
};

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface AuthCheckResponse {
  authenticated: boolean;
  user: AuthUser;
}

/**
 * Check if current JWT token is valid
 */
export const checkAuth = async (): Promise<AuthCheckResponse> => {
  const response = await api.get<AuthCheckResponse>("/auth/check");
  return response.data;
};

/**
 * Get current user info
 */
export const getCurrentUser = async (): Promise<AuthUser> => {
  const response = await api.get<AuthUser>("/auth/me");
  return response.data;
};

/**
 * Logout (invalidate session and clear token)
 */
export const logout = async (): Promise<void> => {
  try {
    await api.post("/auth/logout");
  } finally {
    // Always clear token, even if logout request fails
    clearToken();
    window.location.href = "/";
  }
};
