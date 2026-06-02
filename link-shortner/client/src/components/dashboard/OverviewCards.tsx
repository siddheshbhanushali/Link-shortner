import Card from "@/components/ui/Card";
import { formatNumber } from "@/lib/utils";
import {
  FiLink,
  FiMousePointer,
  FiActivity,
  FiAlertCircle,
} from "react-icons/fi";

interface OverviewCardsProps {
  overview: {
    totalLinks: number;
    totalClicks: number;
    activeLinks: number;
    expiredLinks: number;
  };
}

export default function OverviewCards({ overview }: OverviewCardsProps) {
  const cards = [
    {
      label: "Total Links",
      value: formatNumber(overview.totalLinks),
      icon: <FiLink className="w-5 h-5" />,
      color: "text-indigo-400",
      bg: "bg-indigo-500/10",
    },
    {
      label: "Total Clicks",
      value: formatNumber(overview.totalClicks),
      icon: <FiMousePointer className="w-5 h-5" />,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Active Links",
      value: formatNumber(overview.activeLinks),
      icon: <FiActivity className="w-5 h-5" />,
      color: "text-sky-400",
      bg: "bg-sky-500/10",
    },
    {
      label: "Expired Links",
      value: formatNumber(overview.expiredLinks),
      icon: <FiAlertCircle className="w-5 h-5" />,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card key={card.label}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-zinc-500 mb-1">{card.label}</p>
              <p className="text-2xl font-bold text-white">{card.value}</p>
            </div>
            <div className={`${card.bg} ${card.color} p-3 rounded-xl`}>
              {card.icon}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
