export interface User {
  _id: string;
  name: string;
  email: string;
  avatar: string;
  totalLinks: number;
  totalClicks: number;
  createdAt: string;
  updatedAt: string;
}

export interface Link {
  _id: string;
  originalUrl: string;
  shortCode: string;
  shortUrl: string;
  customAlias: string | null;
  title: string;
  description: string;
  tags: string[];
  user: string;
  status: "active" | "inactive" | "expired";
  expiresAt: string | null;
  totalClicks: number;
  uniqueClicks: number;
  lastClickedAt: string | null;
  qrCode: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Click {
  _id: string;
  browser: string;
  os: string;
  device: string;
  country: string;
  city: string;
  referer: string;
  isUnique: boolean;
  createdAt: string;
  ip: string;
}

export interface Pagination {
  page: number;
  limit: number;
  totalPages: number;
  totalCount: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ApiResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data: T;
}

export interface CreateLinkData {
  originalUrl: string;
  customAlias?: string;
  title?: string;
  description?: string;
  tags?: string[];
  expiresAt?: string | null;
  password?: string | null;
}

export interface UpdateLinkData {
  title?: string;
  description?: string;
  tags?: string[];
  status?: "active" | "inactive";
  expiresAt?: string | null;
  originalUrl?: string;
}

export interface LinksQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  tag?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface DashboardStats {
  overview: {
    totalLinks: number;
    totalClicks: number;
    activeLinks: number;
    expiredLinks: number;
  };
  clicksTrend: ChartDataPoint[];
  recentLinks: Link[];
  topLinks: Link[];
}

export interface ChartDataPoint {
  date: string;
  totalClicks: number;
  uniqueClicks: number;
}

export interface AnalyticsItem {
  name: string;
  count: number;
}

export interface LinkAnalytics {
  link: {
    _id: string;
    shortCode: string;
    originalUrl: string;
    title: string;
    totalClicks: number;
    uniqueClicks: number;
    createdAt: string;
  };
  period: string;
  summary: {
    totalClicks: number;
    uniqueClicks: number;
  };
  clicksOverTime: ChartDataPoint[];
  browsers: AnalyticsItem[];
  os: AnalyticsItem[];
  devices: AnalyticsItem[];
  countries: AnalyticsItem[];
  cities: AnalyticsItem[];
  referrers: AnalyticsItem[];
  recentClicks: Click[];
}

export interface UserAnalytics {
  period: string;
  clicksOverTime: ChartDataPoint[];
  browsers: AnalyticsItem[];
  os: AnalyticsItem[];
  devices: AnalyticsItem[];
  countries: AnalyticsItem[];
  referrers: AnalyticsItem[];
  topLinks: {
    _id: string;
    shortCode: string;
    originalUrl: string;
    title: string;
    clicks: number;
  }[];
}
