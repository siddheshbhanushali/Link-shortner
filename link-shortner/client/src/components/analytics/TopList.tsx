import Card from "@/components/ui/Card";
import type { AnalyticsItem } from "@/types";

interface TopListProps {
  title: string;
  data: AnalyticsItem[];
  icon?: React.ReactNode;
}

export default function TopList({ title, data, icon }: TopListProps) {
  const maxCount = data[0]?.count || 1;

  return (
    <Card>
      <div className="flex items-center gap-2 mb-4">
        {icon}
        <h3 className="text-sm font-medium text-zinc-300">{title}</h3>
      </div>
      {data.length === 0 ? (
        <p className="text-sm text-zinc-500 py-4 text-center">No data yet</p>
      ) : (
        <div className="space-y-3">
          {data.map((item, i) => (
            <div key={i}>
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-zinc-300 truncate mr-2">
                  {item.name || "Unknown"}
                </span>
                <span className="text-zinc-500 shrink-0">{item.count}</span>
              </div>
              <div className="w-full bg-zinc-800 rounded-full h-1.5">
                <div
                  className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500"
                  style={{
                    width: `${(item.count / maxCount) * 100}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
