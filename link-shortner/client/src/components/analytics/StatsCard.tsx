import Card from "@/components/ui/Card";
import { formatNumber } from "@/lib/utils";

interface StatsCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
}

export default function StatsCard({ label, value, icon }: StatsCardProps) {
  return (
    <Card>
      <div className="flex items-center gap-3">
        <div className="text-zinc-500">{icon}</div>
        <div>
          <p className="text-xs text-zinc-500">{label}</p>
          <p className="text-xl font-bold text-white">{formatNumber(value)}</p>
        </div>
      </div>
    </Card>
  );
}
