"use client";

import { useState, useEffect } from "react";
import { analyticsApi } from "@/lib/api";
import Spinner from "@/components/ui/Spinner";
import Select from "@/components/ui/Select";
import Card from "@/components/ui/Card";
import ClicksChart from "@/components/analytics/ClicksChart";
import TopList from "@/components/analytics/TopList";
import DevicePieChart from "@/components/analytics/DevicePieChart";
import { PERIODS, REDIRECT_BASE_URL } from "@/lib/constants";
import { formatNumber, truncateUrl } from "@/lib/utils";
import type { UserAnalytics } from "@/types";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { FiGlobe, FiMonitor, FiChrome, FiExternalLink } from "react-icons/fi";

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<UserAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [period, setPeriod] = useState("7d");
  const router = useRouter();

  useEffect(() => {
    const fetchAnalytics = async () => {
      setIsLoading(true);
      try {
        const res = await analyticsApi.getUserAnalytics(period);
        setAnalytics(res.data);
      } catch {
        toast.error("Failed to load analytics");
      } finally {
        setIsLoading(false);
      }
    };
    fetchAnalytics();
  }, [period]);

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!analytics) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Analytics</h1>
          <p className="text-zinc-500 mt-1">
            Overall performance across all your links
          </p>
        </div>
        <Select
          options={PERIODS}
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="w-48"
        />
      </div>

      <ClicksChart data={analytics.clicksOverTime} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <TopList
          title="Browsers"
          data={analytics.browsers}
          icon={<FiChrome className="w-4 h-4 text-zinc-500" />}
        />
        <TopList
          title="Operating Systems"
          data={analytics.os}
          icon={<FiMonitor className="w-4 h-4 text-zinc-500" />}
        />
        <DevicePieChart data={analytics.devices} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <TopList
          title="Countries"
          data={analytics.countries}
          icon={<FiGlobe className="w-4 h-4 text-zinc-500" />}
        />
        <TopList
          title="Referrers"
          data={analytics.referrers}
          icon={<FiExternalLink className="w-4 h-4 text-zinc-500" />}
        />
      </div>

      {/* Top Links Table */}
      <Card>
        <h3 className="text-sm font-medium text-zinc-300 mb-4">
          Top Links ({period})
        </h3>
        {analytics.topLinks.length === 0 ? (
          <p className="text-sm text-zinc-500 py-4 text-center">
            No click data for this period
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-zinc-500 text-left">
                  <th className="pb-3 font-medium">Short Link</th>
                  <th className="pb-3 font-medium">Original URL</th>
                  <th className="pb-3 font-medium text-right">Clicks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {analytics.topLinks.map((link) => (
                  <tr
                    key={link._id}
                    className="hover:bg-zinc-800/30 cursor-pointer"
                    onClick={() => router.push(`/links/${link._id}`)}
                  >
                    <td className="py-3 text-indigo-400">
                      {REDIRECT_BASE_URL}/{link.shortCode}
                    </td>
                    <td className="py-3 text-zinc-400">
                      {truncateUrl(link.originalUrl, 40)}
                    </td>
                    <td className="py-3 text-right font-medium text-white">
                      {formatNumber(link.clicks)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
