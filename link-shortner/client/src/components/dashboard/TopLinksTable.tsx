"use client";

import Card from "@/components/ui/Card";
import { truncateUrl, formatNumber } from "@/lib/utils";
import { REDIRECT_BASE_URL } from "@/lib/constants";
import type { Link } from "@/types";
import { useRouter } from "next/navigation";

interface TopLinksTableProps {
  links: Link[];
}

export default function TopLinksTable({ links }: TopLinksTableProps) {
  const router = useRouter();

  return (
    <Card>
      <h3 className="text-sm font-medium text-zinc-300 mb-4">
        Top Performing Links
      </h3>
      {links.length === 0 ? (
        <p className="text-sm text-zinc-500 py-4 text-center">
          No links yet. Create your first short link!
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
              {links.map((link) => (
                <tr
                  key={link._id}
                  className="hover:bg-zinc-800/30 cursor-pointer"
                  onClick={() => router.push(`/links/${link._id}`)}
                >
                  <td className="py-3">
                    <span className="text-indigo-400">
                      {REDIRECT_BASE_URL}/{link.shortCode}
                    </span>
                  </td>
                  <td className="py-3 text-zinc-400">
                    {truncateUrl(link.originalUrl, 40)}
                  </td>
                  <td className="py-3 text-right font-medium text-white">
                    {formatNumber(link.totalClicks)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
