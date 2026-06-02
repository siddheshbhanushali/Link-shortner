"use client";

import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { truncateUrl, timeAgo } from "@/lib/utils";
import { REDIRECT_BASE_URL } from "@/lib/constants";
import type { Link } from "@/types";
import { useRouter } from "next/navigation";

interface RecentLinksTableProps {
  links: Link[];
}

export default function RecentLinksTable({ links }: RecentLinksTableProps) {
  const router = useRouter();

  return (
    <Card>
      <h3 className="text-sm font-medium text-zinc-300 mb-4">
        Recently Created
      </h3>
      {links.length === 0 ? (
        <p className="text-sm text-zinc-500 py-4 text-center">No links yet</p>
      ) : (
        <div className="space-y-3">
          {links.map((link) => (
            <div
              key={link._id}
              className="flex items-center justify-between py-2 border-b border-zinc-800 last:border-0 hover:bg-zinc-800/30 cursor-pointer rounded px-2 -mx-2"
              onClick={() => router.push(`/links/${link._id}`)}
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm text-indigo-400 truncate">
                  {REDIRECT_BASE_URL}/{link.shortCode}
                </p>
                <p className="text-xs text-zinc-500 truncate">
                  {truncateUrl(link.originalUrl, 50)}
                </p>
              </div>
              <div className="flex items-center gap-3 ml-4">
                <Badge
                  variant={link.status === "active" ? "success" : "danger"}
                >
                  {link.status}
                </Badge>
                <span className="text-xs text-zinc-500 whitespace-nowrap">
                  {timeAgo(link.createdAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
