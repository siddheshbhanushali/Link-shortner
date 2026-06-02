import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { timeAgo } from "@/lib/utils";
import type { Click } from "@/types";
import { FiMonitor, FiSmartphone, FiTablet, FiGlobe } from "react-icons/fi";

interface RecentClicksProps {
  clicks: Click[];
}

const deviceIcon = (device: string) => {
  switch (device) {
    case "mobile":
      return <FiSmartphone className="w-4 h-4" />;
    case "tablet":
      return <FiTablet className="w-4 h-4" />;
    case "desktop":
      return <FiMonitor className="w-4 h-4" />;
    default:
      return <FiGlobe className="w-4 h-4" />;
  }
};

export default function RecentClicks({ clicks }: RecentClicksProps) {
  return (
    <Card>
      <h3 className="text-sm font-medium text-zinc-300 mb-4">Recent Clicks</h3>
      {clicks.length === 0 ? (
        <p className="text-sm text-zinc-500 py-4 text-center">
          No clicks recorded yet
        </p>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {clicks.map((click) => (
            <div
              key={click._id}
              className="flex items-center justify-between py-2 border-b border-zinc-800 last:border-0"
            >
              <div className="flex items-center gap-3">
                <div className="text-zinc-500">{deviceIcon(click.device)}</div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-zinc-200">
                      {click.browser}
                    </span>
                    <span className="text-xs text-zinc-600">•</span>
                    <span className="text-sm text-zinc-400">{click.os}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-500">
                      {click.city}, {click.country}
                    </span>
                    {click.isUnique && <Badge variant="info">Unique</Badge>}
                  </div>
                </div>
              </div>
              <span className="text-xs text-zinc-500 shrink-0">
                {timeAgo(click.createdAt)}
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
