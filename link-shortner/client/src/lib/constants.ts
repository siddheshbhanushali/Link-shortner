export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api/v1";

export const REDIRECT_BASE_URL =
  process.env.NEXT_PUBLIC_REDIRECT_URL || "http://localhost:5001";

export const PERIODS = [
  { label: "Last 24 hours", value: "24h" },
  { label: "Last 7 days", value: "7d" },
  { label: "Last 30 days", value: "30d" },
  { label: "Last 90 days", value: "90d" },
  { label: "Last year", value: "1y" },
  { label: "All time", value: "all" },
];

export const SORT_OPTIONS = [
  { label: "Newest first", value: "createdAt:desc" },
  { label: "Oldest first", value: "createdAt:asc" },
  { label: "Most clicks", value: "totalClicks:desc" },
  { label: "Least clicks", value: "totalClicks:asc" },
  { label: "Recently clicked", value: "lastClickedAt:desc" },
  { label: "Title A-Z", value: "title:asc" },
];
