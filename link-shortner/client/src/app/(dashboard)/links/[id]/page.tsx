"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { linksApi, analyticsApi } from "@/lib/api";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Spinner from "@/components/ui/Spinner";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ClicksChart from "@/components/analytics/ClicksChart";
import TopList from "@/components/analytics/TopList";
import DevicePieChart from "@/components/analytics/DevicePieChart";
import RecentClicks from "@/components/analytics/RecentClicks";
import { PERIODS, REDIRECT_BASE_URL } from "@/lib/constants";
import {
  copyToClipboard,
  formatDate,
  formatNumber,
  truncateUrl,
} from "@/lib/utils";
import type { Link, LinkAnalytics } from "@/types";
import toast from "react-hot-toast";
import { QRCodeSVG } from "qrcode.react";
import {
  FiArrowLeft,
  FiCopy,
  FiExternalLink,
  FiTrash2,
  FiEdit3,
  FiMousePointer,
  FiUsers,
  FiGlobe,
  FiMonitor,
  FiChrome,
} from "react-icons/fi";

export default function LinkDetailPage() {
  const params = useParams();
  const router = useRouter();
  const linkId = params.id as string;

  const [link, setLink] = useState<Link | null>(null);
  const [analytics, setAnalytics] = useState<LinkAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [period, setPeriod] = useState("7d");
  const [showDelete, setShowDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    status: "",
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [linkRes, analyticsRes] = await Promise.all([
          linksApi.getById(linkId),
          analyticsApi.getLinkAnalytics(linkId, period),
        ]);
        setLink(linkRes.data);
        setAnalytics(analyticsRes.data);
        setEditForm({
          title: linkRes.data.title || "",
          description: linkRes.data.description || "",
          status: linkRes.data.status,
        });
      } catch {
        toast.error("Failed to load link details");
        router.push("/links");
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [linkId, period, router]);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await linksApi.delete(linkId);
      toast.success("Link deleted");
      router.push("/links");
    } catch {
      toast.error("Failed to delete link");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await linksApi.update(linkId, editForm);
      setLink(res.data);
      setIsEditing(false);
      toast.success("Link updated");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!link || !analytics) return null;

  const shortUrl = `${REDIRECT_BASE_URL}/${link.shortCode}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => router.push("/links")}>
          <FiArrowLeft className="w-4 h-4" />
          Back
        </Button>
      </div>

      {/* Link Info */}
      <Card>
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="flex-1 min-w-0">
            {isEditing ? (
              <div className="space-y-3">
                <Input
                  label="Title"
                  value={editForm.title}
                  onChange={(e) =>
                    setEditForm({ ...editForm, title: e.target.value })
                  }
                />
                <Input
                  label="Description"
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm({ ...editForm, description: e.target.value })
                  }
                />
                <Select
                  label="Status"
                  options={[
                    { label: "Active", value: "active" },
                    { label: "Inactive", value: "inactive" },
                  ]}
                  value={editForm.status}
                  onChange={(e) =>
                    setEditForm({ ...editForm, status: e.target.value })
                  }
                />
                <div className="flex gap-2 pt-2">
                  <Button size="sm" onClick={handleSave} isLoading={isSaving}>
                    Save Changes
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setIsEditing(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 mb-2">
                  <h1 className="text-xl font-bold text-white">
                    {link.title || link.shortCode}
                  </h1>
                  <Badge
                    variant={link.status === "active" ? "success" : "danger"}
                  >
                    {link.status}
                  </Badge>
                </div>

                <div
                  className="flex items-center gap-2 mb-1 cursor-pointer group"
                  onClick={() => {
                    copyToClipboard(shortUrl);
                    toast.success("Copied!");
                  }}
                >
                  <span className="text-indigo-400 font-medium">
                    {shortUrl}
                  </span>
                  <FiCopy className="w-4 h-4 text-zinc-500 group-hover:text-indigo-400" />
                </div>

                <p className="text-sm text-zinc-500 mb-3">
                  {truncateUrl(link.originalUrl, 80)}
                </p>

                {link.description && (
                  <p className="text-sm text-zinc-400 mb-3">
                    {link.description}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500">
                  <span>Created {formatDate(link.createdAt)}</span>
                  {link.expiresAt && (
                    <span>Expires {formatDate(link.expiresAt)}</span>
                  )}
                  {link.tags?.map((tag) => (
                    <Badge key={tag} variant="default">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="flex flex-col items-center gap-3">
            <div className="bg-white p-3 rounded-xl">
              <QRCodeSVG value={shortUrl} size={120} />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(shortUrl, "_blank")}
              >
                <FiExternalLink className="w-4 h-4" />
                Open
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditing(!isEditing)}
              >
                <FiEdit3 className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-red-400"
                onClick={() => setShowDelete(true)}
              >
                <FiTrash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
              <FiMousePointer className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-zinc-500">Total Clicks</p>
              <p className="text-xl font-bold text-white">
                {formatNumber(link.totalClicks)}
              </p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
              <FiUsers className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-zinc-500">Unique Clicks</p>
              <p className="text-xl font-bold text-white">
                {formatNumber(link.uniqueClicks)}
              </p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-sky-500/10 rounded-lg text-sky-400">
              <FiGlobe className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-zinc-500">Top Country</p>
              <p className="text-xl font-bold text-white">
                {analytics.countries[0]?.name || "N/A"}
              </p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/10 rounded-lg text-amber-400">
              <FiChrome className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-zinc-500">Top Browser</p>
              <p className="text-xl font-bold text-white">
                {analytics.browsers[0]?.name || "N/A"}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Period Selector */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">Analytics</h2>
        <Select
          options={PERIODS}
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="w-40"
        />
      </div>

      {/* Charts */}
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

      <RecentClicks clicks={analytics.recentClicks} />

      <ConfirmDialog
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        title="Delete Link"
        message="Are you sure? All analytics data will be permanently lost."
        isLoading={isDeleting}
      />
    </div>
  );
}
