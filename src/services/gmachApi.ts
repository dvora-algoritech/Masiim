// src/services/gmachApi.ts
import axios, { type AxiosInstance, AxiosError } from "axios";
import { gmachAuth } from "./gmachAuth";

const GMACH_API_URL = import.meta.env.VITE_GMACH_API_URL;

export const gmachApi: AxiosInstance = axios.create({
  baseURL: GMACH_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000,
});

// Add auth interceptor
gmachApi.interceptors.request.use(
  (config) => {
    const token = gmachAuth.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle responses
gmachApi.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      gmachAuth.clearTokens();
      // Dispatch custom event for auth state change
      window.dispatchEvent(new CustomEvent("gmach-auth-expired"));
    }
    return Promise.reject(error);
  }
);

// API helper functions
export const gmachApiService = {
  // Get current user profile
  getMyUser: async () => {
    const response = await gmachApi.get("/users/me");
    return response.data;
  },

  // Get user's loans
  getLoans: async () => {
    const response = await gmachApi.get("/loans");
    return response.data;
  },

  // Get user's deposits
  getDeposits: async () => {
    const response = await gmachApi.get("/deposits");
    return response.data;
  },

  // Get user's donations
  getDonations: async () => {
    const response = await gmachApi.get("/donations");
    return response.data;
  },

  // Get user's guarantees
  getGuarantees: async () => {
    const response = await gmachApi.get("/guarantees");
    return response.data;
  },

  // Get user's inquiries
  getInquiries: async () => {
    const response = await gmachApi.get("/inquiries");
    return response.data;
  },
};