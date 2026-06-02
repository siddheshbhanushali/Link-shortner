"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import {
  truncateUrl,
  timeAgo,
  copyToClipboard,
  formatNumber,
} from "@/lib/utils";
import { REDIRECT_BASE_URL } from "@/lib/constants";
import type { Link } from "@/types";
import toast from "react-hot-toast";
import {
  FiCopy,
  FiExternalLink,
  FiBarChart2,
  FiTrash2,
  FiMousePointer,
  FiCalendar,
  FiLock,
} from "react-icons/fi";

interface LinkCardProps {
  link: Link;
  onDelete: (id: string) => void;
}

export default function LinkCard({ link, onDelete }: LinkCardProps) {
  const router = useRouter();
  const [isCopied, setIsCopied] = useState(false);
  const shortUrl = `${REDIRECT_BASE_URL}/${link.shortCode}`;

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await copyToClipboard(shortUrl);
    setIsCopied(true);
    toast.success("Copied to clipboard!");
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <Card hover onClick={() => router.push(`/links/${link._id}`)}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-sm font-medium text-indigo-400 truncate">
              {shortUrl}
            </h3>
            {link.expiresAt && (
              <FiCalendar
                className="w-3.5 h-3.5 text-amber-400 shrink-0"
                title="Has expiration"
              />
            )}
            {link.status !== "active" && (
              <Badge variant="danger">{link.status}</Badge>
            )}
          </div>
          <p className="text-sm text-zinc-500 truncate">
            {truncateUrl(link.originalUrl, 60)}
          </p>
          {link.title && (
            <p className="text-xs text-zinc-400 mt-1">{link.title}</p>
          )}
          <div className="flex items-center gap-4 mt-2">
            <span className="text-xs text-zinc-500 flex items-center gap-1">
              <FiMousePointer className="w-3 h-3" />
              {formatNumber(link.totalClicks)} clicks
            </span>
            <span className="text-xs text-zinc-600">
              {timeAgo(link.createdAt)}
            </span>
            {link.tags?.length > 0 && (
              <div className="flex gap-1">
                {link.tags.slice(0, 3).map((tag) => (
                  <Badge key={tag} variant="default">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            title="Copy link"
          >
            <FiCopy className="w-4 h-4" />
            {isCopied ? "Copied!" : "Copy"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              window.open(shortUrl, "_blank");
            }}
            title="Open link"
          >
            <FiExternalLink className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/links/${link._id}`);
            }}
            title="Analytics"
          >
            <FiBarChart2 className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(link._id);
            }}
            title="Delete"
            className="text-red-400 hover:text-red-300"
          >
            <FiTrash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
