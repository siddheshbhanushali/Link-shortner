"use client";

import { useState, useEffect } from "react";
import { analyticsApi } from "@/lib/api";
import Spinner from "@/components/ui/Spinner";
import OverviewCards from "@/components/dashboard/OverviewCards";
import ClicksChart from "@/components/analytics/ClicksChart";
import TopLinksTable from "@/components/dashboard/TopLinksTable";
import RecentLinksTable from "@/components/dashboard/RecentLinksTable";
import type { DashboardStats } from "@/types";
import toast from "react-hot-toast";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await analyticsApi.getDashboard();
        setStats(res.data);
      } catch {
        toast.error("Failed to load dashboard");
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-zinc-500 mt-1">Overview of your link performance</p>
      </div>

      <OverviewCards overview={stats.overview} />

      <ClicksChart data={stats.clicksTrend} title="Clicks (Last 7 Days)" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopLinksTable links={stats.topLinks} />
        <RecentLinksTable links={stats.recentLinks} />
      </div>
    </div>
  );
}
