import axios from "axios";
import Cookies from "js-cookie";
import { API_BASE_URL } from "./constants";
import type {
  ApiResponse,
  User,
  Link,
  Pagination,
  CreateLinkData,
  UpdateLinkData,
  LinksQuery,
  DashboardStats,
  LinkAnalytics,
  UserAnalytics,
} from "@/types";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to attach token
api.interceptors.request.use((config) => {
  const token = Cookies.get("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = Cookies.get("refreshToken");
        const res = await axios.post(`${API_BASE_URL}/auth/refresh-token`, {
          refreshToken,
        });

        const { accessToken, refreshToken: newRefreshToken } = res.data.data;

        Cookies.set("accessToken", accessToken, { expires: 1 });
        Cookies.set("refreshToken", newRefreshToken, { expires: 7 });

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        Cookies.remove("accessToken");
        Cookies.remove("refreshToken");
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

// ─── AUTH ──────────────────────────────────────────────────────

export const authApi = {
  register: async (data: { name: string; email: string; password: string }) => {
    const res = await api.post<
      ApiResponse<{ user: User; accessToken: string; refreshToken: string }>
    >("/auth/register", data);
    return res.data;
  },

  login: async (data: { email: string; password: string }) => {
    const res = await api.post<
      ApiResponse<{ user: User; accessToken: string; refreshToken: string }>
    >("/auth/login", data);
    return res.data;
  },

  logout: async () => {
    const res = await api.post<ApiResponse<null>>("/auth/logout");
    return res.data;
  },

  getMe: async () => {
    const res = await api.get<ApiResponse<User>>("/auth/me");
    return res.data;
  },

  updateProfile: async (data: { name?: string; avatar?: string }) => {
    const res = await api.patch<ApiResponse<User>>("/auth/profile", data);
    return res.data;
  },

  changePassword: async (data: {
    currentPassword: string;
    newPassword: string;
  }) => {
    const res = await api.post<ApiResponse<null>>(
      "/auth/change-password",
      data,
    );
    return res.data;
  },

  refreshToken: async (refreshToken: string) => {
    const res = await api.post<
      ApiResponse<{ accessToken: string; refreshToken: string }>
    >("/auth/refresh-token", { refreshToken });
    return res.data;
  },
};

// ─── LINKS ────────────────────────────────────────────────────

export const linksApi = {
  create: async (data: CreateLinkData) => {
    const res = await api.post<ApiResponse<Link>>("/links", data);
    return res.data;
  },

  getAll: async (query: LinksQuery = {}) => {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        params.append(key, String(value));
      }
    });
    const res = await api.get<
      ApiResponse<{ links: Link[]; pagination: Pagination }>
    >(`/links?${params.toString()}`);
    return res.data;
  },

  getById: async (id: string) => {
    const res = await api.get<ApiResponse<Link>>(`/links/${id}`);
    return res.data;
  },

  update: async (id: string, data: UpdateLinkData) => {
    const res = await api.patch<ApiResponse<Link>>(`/links/${id}`, data);
    return res.data;
  },

  delete: async (id: string) => {
    const res = await api.delete<ApiResponse<null>>(`/links/${id}`);
    return res.data;
  },

  bulkDelete: async (ids: string[]) => {
    const res = await api.post<ApiResponse<{ deletedCount: number }>>(
      "/links/bulk-delete",
      { ids },
    );
    return res.data;
  },

  getTags: async () => {
    const res =
      await api.get<ApiResponse<{ tag: string; count: number }[]>>(
        "/links/tags",
      );
    return res.data;
  },
};

// ─── ANALYTICS ────────────────────────────────────────────────

export const analyticsApi = {
  getDashboard: async () => {
    const res = await api.get<ApiResponse<DashboardStats>>(
      "/analytics/dashboard",
    );
    return res.data;
  },

  getUserAnalytics: async (period = "7d") => {
    const res = await api.get<ApiResponse<UserAnalytics>>(
      `/analytics/overview?period=${period}`,
    );
    return res.data;
  },

  getLinkAnalytics: async (linkId: string, period = "7d") => {
    const res = await api.get<ApiResponse<LinkAnalytics>>(
      `/analytics/link/${linkId}?period=${period}`,
    );
    return res.data;
  },
};

export default api;
